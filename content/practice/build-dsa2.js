// Build-ups for the DSA lessons (part 2 of 2).

SER("bdsa.unionfind", {c:"dsa.unionfind", tp:"advanced", sn:"Friend groups"}, [
{id:"bdsa-unionfind-1",d:"E",t:"List the friend groups",p:`People are 0..n − 1. Write <code>groups(n, pairs)</code> with a union-find (parent list, <code>find</code> with path halving): return the groups as sorted lists, the list of groups sorted.`,
sig:"groups(n, pairs)",st:R`def groups(n, pairs):
    pass`,
T:[["groups(5, [(0, 1), (3, 4)])","[[0, 1], [2], [3, 4]]"],["groups(2, [])","[[0], [1]]"],["groups(4, [(0, 1), (2, 3), (3, 0)])","[[0, 1, 2, 3]]"]],
h:["Union all pairs, then bucket each person by find(person)."],
sol:R`def groups(n, pairs):
    parent = list(range(n))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    for a, b in pairs:
        parent[find(a)] = find(b)
    buckets = {}
    for p in range(n):
        buckets.setdefault(find(p), []).append(p)
    return sorted(buckets.values())`,
w:["DFS over a friendship graph.","Union-find, then bucket by leader.",["parent[i] = i","Union pairs","Group by find"],"Bucketing by parent[p] instead of find(p) (parents may not be leaders yet)."]},
{id:"bdsa-unionfind-2",d:"M",t:"The connection that makes a loop",p:`Write <code>redundant(n, edges)</code>: edges are added in order between people 0..n − 1. Return the first edge whose two ends are already connected (it would make a cycle), or <code>None</code>.`,
sig:"redundant(n, edges)",st:R`def redundant(n, edges):
    pass`,
T:[["redundant(3, [(0, 1), (1, 2), (0, 2)])","(0, 2)"],["redundant(5, [(0, 1), (1, 2), (2, 3), (1, 3), (1, 4)])","(1, 3)"],["redundant(3, [(0, 1)])","None"]],
h:["If find(a) == find(b) before the union, that edge is redundant."],
sol:R`def redundant(n, edges):
    parent = list(range(n))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    for a, b in edges:
        ra, rb = find(a), find(b)
        if ra == rb:
            return (a, b)
        parent[ra] = rb
    return None`,
w:["Remove each edge and test for a cycle.","Union-find: a union of already-joined people is the cycle edge.",["Find both leaders","Same → redundant","Else union"],"Checking after the union (always equal)."]},
{id:"bdsa-unionfind-3",d:"M",t:"When did everyone connect?",p:`Write <code>all_connected_at(n, logs)</code>: logs are <code>(time, a, b)</code>, not sorted. Return the earliest time when all n people are in one group, or −1.`,
sig:"all_connected_at(n, logs)",st:R`def all_connected_at(n, logs):
    pass`,
T:[["all_connected_at(4, [(5, 0, 1), (1, 2, 3), (9, 1, 2), (7, 0, 2)])","7"],["all_connected_at(3, [(1, 0, 1)])","-1"],["all_connected_at(1, [])","0"]],
h:["Sort logs by time; count successful unions; when groups reach 1, return that time."],
sol:R`def all_connected_at(n, logs):
    parent = list(range(n))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    count = n
    if count == 1:
        return 0
    for t, a, b in sorted(logs):
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[ra] = rb
            count -= 1
            if count == 1:
                return t
    return -1`,
w:["Rebuild groups after each log.","Sort by time and count groups as they merge.",["Sort logs","Union, decrementing the count","Return when the count hits 1"],"Not sorting the logs by time first."]}]);

SER("bdsa.trie", {c:"dsa.trie", tp:"advanced", sn:"An autocomplete box"}, [
{id:"bdsa-trie-1",d:"E",t:"Build a trie",p:`Write <code>build_trie(words)</code>: nested dicts, one level per letter, with the key <code>"$"</code> set to <code>True</code> on the node where a word ends. Also write <code>has_word(trie, w)</code>.`,
sig:"has_word(trie, w)",st:R`def build_trie(words):
    pass

def has_word(trie, w):
    pass`,
T:[["has_word(build_trie(['car', 'cart']), 'car')","True"],["has_word(build_trie(['car', 'cart']), 'ca')","False"],["build_trie(['ab'])","{'a': {'b': {'$': True}}}"],["has_word(build_trie([]), '')","False"]],
h:["node = node.setdefault(ch, {}) for each letter; then node['$'] = True."],
sol:R`def build_trie(words):
    root = {}
    for w in words:
        node = root
        for ch in w:
            node = node.setdefault(ch, {})
        node["$"] = True
    return root

def has_word(trie, w):
    node = trie
    for ch in w:
        if ch not in node:
            return False
        node = node[ch]
    return "$" in node`,
w:["A set of words (no prefix queries).","Nested dicts, with an end marker.",["Walk or create each letter","Mark the end","Search must end on a marker"],"Treating any reachable node as a word ('ca')."]},
{id:"bdsa-trie-2",d:"M",t:"Autocomplete suggestions",p:`Write <code>suggest(words, prefix)</code>: up to 3 words starting with prefix, in alphabetical order. Walk to the prefix node, then DFS its children in sorted order, stopping after 3.`,
sig:"suggest(words, prefix)",st:R`def suggest(words, prefix):
    pass`,
T:[["suggest(['mobile', 'mouse', 'moneypot', 'monitor', 'mousepad'], 'mo')","['mobile', 'moneypot', 'monitor']"],["suggest(['mobile', 'mouse', 'moneypot', 'monitor', 'mousepad'], 'mou')","['mouse', 'mousepad']"],["suggest(['a'], 'b')","[]"]],
h:["DFS(node, word): if '$' in node, record word; then for ch in sorted(k for k in node if k != '$')."],
sol:R`def suggest(words, prefix):
    node = build_trie(words)
    for ch in prefix:
        if ch not in node:
            return []
        node = node[ch]
    out = []
    def dfs(n, word):
        if len(out) == 3:
            return
        if "$" in n:
            out.append(word)
        for ch in sorted(k for k in n if k != "$"):
            dfs(n[ch], word + ch)
    dfs(node, prefix)
    return out`,
w:["Filter all words with startswith, then sort.","Walk to the prefix, DFS in letter order.",["Walk the prefix","DFS sorted children","Stop at 3"],"Visiting children in insertion order instead of sorted."]},
{id:"bdsa-trie-3",d:"M",t:"Replace words by their roots",p:`Write <code>replace_roots(roots, sentence)</code>: replace each word in the sentence by the shortest root that is a prefix of it (if any). Walk each word in the trie of roots and stop at the first end marker.`,
sig:"replace_roots(roots, sentence)",st:R`def replace_roots(roots, sentence):
    pass`,
T:[["replace_roots(['cat', 'bat', 'rat'], 'the cattle was rattled by the battery')","'the cat was rat by the bat'"],["replace_roots(['a', 'aa'], 'aaaa b')","'a b'"],["replace_roots([], 'hi there')","'hi there'"]],
h:["For each word, walk letters; if '$' in node, use word[:i + 1]."],
sol:R`def replace_roots(roots, sentence):
    trie = build_trie(roots)
    out = []
    for w in sentence.split():
        node, rep = trie, w
        for i, ch in enumerate(w):
            if ch not in node:
                break
            node = node[ch]
            if "$" in node:
                rep = w[:i + 1]
                break
        out.append(rep)
    return " ".join(out)`,
w:["For each word, try every root with startswith.","Walk the root trie; the first end marker is the shortest root.",["Trie of roots","Walk each word","Stop at the first marker"],"Taking the longest root instead of the shortest."]}]);

SER("bdsa.back", {c:"dsa.back", tp:"back", sn:"A puzzle solver"}, [
{id:"bdsa-back-1",d:"E",t:"Every order of the items",p:`Write <code>perms(a)</code>: all orderings of distinct items, sorted. Build them by choosing an unused item at each position and undoing the choice afterwards.`,
sig:"perms(a)",st:R`def perms(a):
    pass`,
T:[["perms([1, 2, 3])","[[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]"],["perms([])","[[]]"],["len(perms(list(range(6))))","720"]],
h:["path.append(x); go(); path.pop() — with a used set."],
sol:R`def perms(a):
    out, path, used = [], [], set()
    def go():
        if len(path) == len(a):
            out.append(path[:])
            return
        for x in a:
            if x not in used:
                used.add(x); path.append(x)
                go()
                path.pop(); used.remove(x)
    go()
    return sorted(out)`,
w:["itertools.permutations (fine, but hides the idea).","Choose, explore, un-choose.",["Base: full path","Try each unused item","Undo after recursing"],"Appending path itself instead of a copy."]},
{id:"bdsa-back-2",d:"E",t:"Choose k of n",p:`Write <code>combos(n, k)</code>: all k-number combinations of 1..n, each increasing, in sorted order. Pass a start number so you never go backwards.`,
sig:"combos(n, k)",st:R`def combos(n, k):
    pass`,
T:[["combos(4, 2)","[[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]]"],["combos(3, 3)","[[1, 2, 3]]"],["combos(2, 0)","[[]]"]],
h:["go(start, path): for x in range(start, n + 1): go(x + 1, path + [x])."],
sol:R`def combos(n, k):
    out = []
    def go(start, path):
        if len(path) == k:
            out.append(path)
            return
        for x in range(start, n + 1):
            go(x + 1, path + [x])
    go(1, [])
    return out`,
w:["All subsets, keep size k.","Only pick numbers after the last one picked.",["Base: size k","Loop from start","Recurse with x + 1"],"Starting each loop at 1 gives repeats like [2, 1]."]},
{id:"bdsa-back-3",d:"M",t:"N queens",p:`Write <code>queens(n)</code>: how many ways to place n queens on an n × n board so none attack each other. Place one per row; track used columns and both diagonals (r − c and r + c) in sets.`,
sig:"queens(n)",st:R`def queens(n):
    pass`,
T:[["queens(4)","2"],["queens(1)","1"],["queens(3)","0"],["queens(6)","4"]],
h:["go(r): if r == n count 1; for c: if c, r − c, r + c are all free, mark them, recurse, unmark."],
sol:R`def queens(n):
    cols, d1, d2 = set(), set(), set()
    def go(r):
        if r == n:
            return 1
        total = 0
        for c in range(n):
            if c in cols or r - c in d1 or r + c in d2:
                continue
            cols.add(c); d1.add(r - c); d2.add(r + c)
            total += go(r + 1)
            cols.remove(c); d1.remove(r - c); d2.remove(r + c)
        return total
    return go(0)`,
w:["Try every placement of n queens: huge.","One queen per row; prune with three sets.",["Row by row","Skip attacked squares","Mark, recurse, unmark"],"Checking only columns, not diagonals."]}]);

SER("bdsa.greedy", {c:"dsa.greedy", tp:"greedy", sn:"A room booking planner"}, [
{id:"bdsa-greedy-1",d:"E",t:"Most meetings in one room",p:`Write <code>max_meetings(meetings)</code>: meetings are <code>(start, end)</code>; a meeting can start when the previous one ends. Return how many fit in one room: sort by end time and take each meeting that starts at or after the last chosen end.`,
sig:"max_meetings(meetings)",st:R`def max_meetings(meetings):
    pass`,
T:[["max_meetings([(1, 3), (2, 4), (3, 5)])","2"],["max_meetings([])","0"],["max_meetings([(1, 10), (2, 3), (4, 5), (6, 7)])","3"]],
h:["sorted by end; if start >= last_end: take it."],
sol:R`def max_meetings(meetings):
    count, last = 0, float("-inf")
    for s, e in sorted(meetings, key=lambda m: m[1]):
        if s >= last:
            count += 1
            last = e
    return count`,
w:["Try all subsets.","Earliest end first leaves the most room.",["Sort by end","Take if it starts at or after the last end"],"Sorting by start picks a long early meeting."]},
{id:"bdsa-greedy-2",d:"M",t:"How many meeting rooms?",p:`Write <code>rooms_needed(meetings)</code>: the fewest rooms so every meeting gets one. A meeting can start in a room at the moment the previous one there ends. Sweep: sort starts and ends separately and walk them like two pointers.`,
sig:"rooms_needed(meetings)",st:R`def rooms_needed(meetings):
    pass`,
T:[["rooms_needed([(0, 30), (5, 10), (15, 20)])","2"],["rooms_needed([(7, 10), (2, 4)])","1"],["rooms_needed([])","0"],["rooms_needed([(1, 5), (5, 9)])","1"]],
h:["If the next start is before the earliest end, open a room; otherwise a room frees up (move the end pointer)."],
sol:R`def rooms_needed(meetings):
    starts = sorted(s for s, _ in meetings)
    ends = sorted(e for _, e in meetings)
    rooms = best = j = 0
    for s in starts:
        while j < len(ends) and ends[j] <= s:
            rooms -= 1
            j += 1
        rooms += 1
        best = max(best, rooms)
    return best`,
w:["Check every time point.","Sweep the sorted starts and ends.",["Sort starts and ends","Free rooms whose meetings ended","Open a room","Track the max"],"Treating a meeting ending at 5 and one starting at 5 as overlapping."]},
{id:"bdsa-greedy-3",d:"M",t:"Fewest jumps to the end",p:`Write <code>min_jumps(a)</code>: from index 0, you can jump up to a[i] steps forward. Return the fewest jumps to reach the last index (assume it's reachable). Greedy by "levels": track the farthest reach of the current jump.`,
sig:"min_jumps(a)",st:R`def min_jumps(a):
    pass`,
T:[["min_jumps([2, 3, 1, 1, 4])","2"],["min_jumps([0])","0"],["min_jumps([1, 1, 1, 1])","3"],["min_jumps([5, 1, 1, 1, 1])","1"]],
h:["For i in range(n − 1): far = max(far, i + a[i]); if i == end: jumps += 1; end = far."],
sol:R`def min_jumps(a):
    jumps = end = far = 0
    for i in range(len(a) - 1):
        far = max(far, i + a[i])
        if i == end:
            jumps += 1
            end = far
    return jumps`,
w:["BFS or DP over indexes: O(n²).","Each jump covers a range; the next range ends at the farthest reach.",["Track farthest reach","At the end of a range, jump"],"Looping to the last index counts an extra jump."]}]);

SER("bdsa.intervals", {c:"dsa.intervals", tp:"sort", sn:"A calendar"}, [
{id:"bdsa-intervals-1",d:"E",t:"Merge overlapping bookings",p:`Write <code>merge(iv)</code>: merge overlapping or touching intervals <code>(start, end)</code>; return them sorted.`,
sig:"merge(iv)",st:R`def merge(iv):
    pass`,
T:[["merge([(1, 3), (2, 6), (8, 10), (15, 18)])","[(1, 6), (8, 10), (15, 18)]"],["merge([(1, 4), (4, 5)])","[(1, 5)]"],["merge([])","[]"]],
h:["Sort; if start <= last end, extend; else start a new interval."],
sol:R`def merge(iv):
    out = []
    for s, e in sorted(iv):
        if out and s <= out[-1][1]:
            out[-1] = (out[-1][0], max(out[-1][1], e))
        else:
            out.append((s, e))
    return out`,
w:["Compare every pair repeatedly.","Sort by start and sweep once.",["Sort","Extend or append"],"Forgetting max() when one interval contains another."]},
{id:"bdsa-intervals-2",d:"E",t:"Add a booking to a calendar",p:`Write <code>insert(iv, new)</code>: insert one interval into a list and return the merged, sorted result.`,
sig:"insert(iv, new)",st:R`def insert(iv, new):
    pass`,
T:[["insert([(1, 3), (6, 9)], (2, 5))","[(1, 5), (6, 9)]"],["insert([], (5, 7))","[(5, 7)]"],["insert([(1, 2), (3, 5), (6, 7), (8, 10)], (4, 8))","[(1, 2), (3, 10)]"]],
h:["Use merge: merge(iv + [new])."],
sol:R`def insert(iv, new):
    return merge(list(iv) + [new])`,
w:["Write a special-case loop.","Reuse merge on the list plus the new item.",["Append","Merge"],"Mutating the caller's list with append."]},
{id:"bdsa-intervals-3",d:"M",t:"Free slots between bookings",p:`Write <code>free_slots(iv, day_start, day_end)</code>: the free gaps between day_start and day_end, given the busy intervals (which may stick out of the day or lie completely outside it).`,
sig:"free_slots(iv, day_start, day_end)",st:R`def free_slots(iv, day_start, day_end):
    pass`,
T:[["free_slots([(10, 11), (9, 10), (13, 15)], 9, 17)","[(11, 13), (15, 17)]"],["free_slots([], 9, 17)","[(9, 17)]"],["free_slots([(8, 18)], 9, 17)","[]"],["free_slots([(12, 20)], 9, 17)","[(9, 12)]"]],
h:["cur = day_start; for each merged (s, e): if s > cur, add (cur, min(s, day_end)); cur = max(cur, e)."],
sol:R`def free_slots(iv, day_start, day_end):
    out, cur = [], day_start
    for s, e in merge(iv):
        if s > cur and cur < day_end:
            out.append((cur, min(s, day_end)))
        cur = max(cur, e)
    if cur < day_end:
        out.append((cur, day_end))
    return out`,
w:["Check every minute.","Merge, then read the gaps.",["Merge","Gap before each busy block","Gap after the last"],"Forgetting the free time after the last meeting."]}]);

SER("bdsa.dp", {c:"dsa.dp", tp:"dp", sn:"Step-by-step counting"}, [
{id:"bdsa-dp-1",d:"E",t:"Ways to climb the stairs",p:`Write <code>ways(n)</code>: the number of ways to climb n stairs taking 1 or 2 steps at a time. Use two variables, not recursion.`,
sig:"ways(n)",st:R`def ways(n):
    pass`,
T:[["ways(1)","1"],["ways(5)","8"],["ways(0)","1"],["ways(40)","165580141"]],
h:["a, b = 1, 1; repeat n times: a, b = b, a + b."],
sol:R`def ways(n):
    a, b = 1, 1
    for _ in range(n):
        a, b = b, a + b
    return a`,
w:["Plain recursion: exponential.","ways(n) = ways(n − 1) + ways(n − 2), kept in two variables.",["Base: 1 way for 0 stairs","Roll forward n times"],"ways(0) is 1 (do nothing), not 0."]},
{id:"bdsa-dp-2",d:"E",t:"The cheapest climb",p:`Write <code>min_cost(cost)</code>: step i costs cost[i]. You may start on step 0 or 1, and climb 1 or 2 steps. Return the cheapest cost to get past the top.`,
sig:"min_cost(cost)",st:R`def min_cost(cost):
    pass`,
T:[["min_cost([10, 15, 20])","15"],["min_cost([1, 100, 1, 1, 1, 100, 1, 1, 100, 1])","6"],["min_cost([5])","0"]],
h:["best[i] = cost[i] + min(best[i − 1], best[i − 2]); answer = min of the last two."],
sol:R`def min_cost(cost):
    a = b = 0
    for c in cost:
        a, b = b, c + min(a, b)
    return min(a, b)`,
w:["Try all step patterns.","Each step's best comes from the two before it.",["Roll two values","Add this step's cost","Answer: cheaper of the last two"],"Returning only the last value (you can step past from either of the last two)."]},
{id:"bdsa-dp-3",d:"M",t:"Best haul without neighbours",p:`Write <code>rob(a)</code>: the most money from houses in a row when you can't take two neighbours.`,
sig:"rob(a)",st:R`def rob(a):
    pass`,
T:[["rob([1, 2, 3, 1])","4"],["rob([2, 7, 9, 3, 1])","12"],["rob([])","0"],["rob([5])","5"]],
h:["take = skip + x; skip = max(old take, old skip)."],
sol:R`def rob(a):
    take = skip = 0
    for x in a:
        take, skip = skip + x, max(take, skip)
    return max(take, skip)`,
w:["All non-adjacent subsets.","Two states per house: took it or skipped it.",["take = skip + x","skip = best so far","Answer = max"],"Updating take before computing the new skip with the old take."]}]);

SER("bdsa.dp2", {c:"dsa.dp2", tp:"dp", sn:"Comparing two strings"}, [
{id:"bdsa-dp2-1",d:"M",t:"What do two texts have in common?",p:`Write <code>lcs(a, b)</code>: the length of the longest sequence of characters appearing in both strings in order (not necessarily together). Fill a (len(a) + 1) × (len(b) + 1) table.`,
sig:"lcs(a, b)",st:R`def lcs(a, b):
    pass`,
T:[["lcs('abcde', 'ace')","3"],["lcs('abc', 'def')","0"],["lcs('', 'x')","0"]],
h:["Equal chars: dp[i][j] = dp[i − 1][j − 1] + 1; else max of top and left."],
sol:R`def lcs(a, b):
    dp = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[-1][-1]`,
w:["All subsequences: exponential.","dp over prefixes of both strings.",["Table of zeros","Match → diagonal + 1","Else best of top/left"],"Indexing a[i] instead of a[i − 1] with the padded table."]},
{id:"bdsa-dp2-2",d:"M",t:"Fewest edits between two texts",p:`Write <code>edit_distance(a, b)</code>: the fewest single-character inserts, deletes or replacements turning a into b.`,
sig:"edit_distance(a, b)",st:R`def edit_distance(a, b):
    pass`,
T:[["edit_distance('horse', 'ros')","3"],["edit_distance('', 'abc')","3"],["edit_distance('same', 'same')","0"]],
h:["First row/column = 0..n; equal chars copy the diagonal; else 1 + min(top, left, diagonal)."],
sol:R`def edit_distance(a, b):
    m, n = len(a), len(b)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1):
        dp[i][0] = i
    for j in range(n + 1):
        dp[0][j] = j
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1]
            else:
                dp[i][j] = 1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
    return dp[m][n]`,
w:["Try all edit sequences.","Same table shape as LCS, three moves.",["Edges are 0..n","Match → diagonal","Else 1 + min of three"],"Leaving the first row and column at 0."]},
{id:"bdsa-dp2-3",d:"H",t:"Is it an interleaving?",p:`Write <code>is_interleave(a, b, c)</code>: can c be made by merging a and b while keeping each one's letters in order? <code>dp[i][j]</code> = can the first i letters of a and j of b make the first i + j of c.`,
sig:"is_interleave(a, b, c)",st:R`def is_interleave(a, b, c):
    pass`,
T:[["is_interleave('aabcc', 'dbbca', 'aadbbcbcac')","True"],["is_interleave('aabcc', 'dbbca', 'aadbbbaccc')","False"],["is_interleave('', '', '')","True"],["is_interleave('a', '', 'b')","False"]],
h:["dp[i][j] = (dp[i − 1][j] and a[i − 1] == c[i + j − 1]) or (dp[i][j − 1] and b[j − 1] == c[i + j − 1])."],
sol:R`def is_interleave(a, b, c):
    m, n = len(a), len(b)
    if m + n != len(c):
        return False
    dp = [[False] * (n + 1) for _ in range(m + 1)]
    dp[0][0] = True
    for i in range(m + 1):
        for j in range(n + 1):
            if i and dp[i - 1][j] and a[i - 1] == c[i + j - 1]:
                dp[i][j] = True
            if j and dp[i][j - 1] and b[j - 1] == c[i + j - 1]:
                dp[i][j] = True
    return dp[m][n]`,
w:["Recursion trying both strings at each step (exponential without memo).","2-D table over how much of each string is used.",["Length check","dp[0][0] = True","Come from a or from b"],"Skipping the length check."]}]);

SER("bdsa.bits", {c:"dsa.bits", tp:"math", sn:"A bit toolkit"}, [
{id:"bdsa-bits-1",d:"E",t:"Count set bits",p:`Write <code>count_bits(n)</code> for n ≥ 0 without <code>bin</code>: repeatedly clear the lowest set bit with <code>n &amp;= n − 1</code> and count.`,
sig:"count_bits(n)",st:R`def count_bits(n):
    pass`,
T:[["count_bits(11)","3"],["count_bits(0)","0"],["count_bits(2 ** 31 - 1)","31"]],
h:["while n: n &= n − 1; c += 1"],
sol:R`def count_bits(n):
    c = 0
    while n:
        n &= n - 1
        c += 1
    return c`,
w:["Check all 32 bits.","Each n & (n − 1) removes one set bit.",["Loop while n","Clear lowest bit","Count"],"Using n − 1 alone (that's not a bit clear)."]},
{id:"bdsa-bits-2",d:"E",t:"Power of two?",p:`Write <code>is_pow2(n)</code>: true if n is a positive power of two. A power of two has exactly one set bit.`,
sig:"is_pow2(n)",st:R`def is_pow2(n):
    pass`,
T:[["is_pow2(16)","True"],["is_pow2(18)","False"],["is_pow2(0)","False"],["is_pow2(1)","True"]],
h:["n > 0 and n & (n − 1) == 0"],
sol:R`def is_pow2(n):
    return n > 0 and n & (n - 1) == 0`,
w:["Divide by 2 repeatedly.","One set bit: n & (n − 1) is zero.",["Positive","Clear the lowest bit → zero"],"Forgetting n > 0 (0 passes the bit test)."]},
{id:"bdsa-bits-3",d:"M",t:"The lonely number",p:`Write <code>single(a)</code>: every number appears twice except one; find it in O(1) space with XOR (x ^ x = 0, x ^ 0 = x).`,
sig:"single(a)",st:R`def single(a):
    pass`,
T:[["single([4, 1, 2, 1, 2])","4"],["single([7])","7"],["single([-3, 5, 5])","-3"]],
h:["r = 0; for x in a: r ^= x"],
sol:R`def single(a):
    r = 0
    for x in a:
        r ^= x
    return r`,
w:["Count with a dict (O(n) space).","Pairs cancel under XOR.",["Start at 0","XOR everything"],"Starting r at a[0] and XORing a[0] again."]}]);

SER("bdsa.matrix", {c:"dsa.matrix", tp:"matrix", sn:"A tiny image editor"}, [
{id:"bdsa-matrix-1",d:"E",t:"Transpose a matrix",p:`Write <code>transpose(m)</code>: rows become columns, for any rectangular matrix.`,
sig:"transpose(m)",st:R`def transpose(m):
    pass`,
T:[["transpose([[1, 2, 3], [4, 5, 6]])","[[1, 4], [2, 5], [3, 6]]"],["transpose([[7]])","[[7]]"],["transpose([])","[]"]],
h:["[[row[c] for row in m] for c in range(len(m[0]))]"],
sol:R`def transpose(m):
    if not m:
        return []
    return [[row[c] for row in m] for c in range(len(m[0]))]`,
w:["Swap in place (only works for squares).","Build each new row from one column.",["Loop columns","Collect that column from every row"],"Swapping m[r][c] and m[c][r] twice undoes itself."]},
{id:"bdsa-matrix-2",d:"E",t:"Rotate an image 90° clockwise",p:`Write <code>rotate(m)</code>: rotate an image 90° clockwise. Transposing and then reversing each row does it.`,
sig:"rotate(m)",st:R`def rotate(m):
    pass`,
T:[["rotate([[1, 2], [3, 4]])","[[3, 1], [4, 2]]"],["rotate([[1, 2, 3], [4, 5, 6]])","[[4, 1], [5, 2], [6, 3]]"],["rotate([])","[]"]],
h:["[row[::-1] for row in transpose(m)]"],
sol:R`def rotate(m):
    return [row[::-1] for row in transpose(m)]`,
w:["Compute new[c][R − 1 − r] by index.","Transpose, then mirror each row.",["Transpose","Reverse rows"],"Reversing the row order instead gives a counter-clockwise turn."]},
{id:"bdsa-matrix-3",d:"M",t:"Paint bucket fill",p:`Write <code>flood(m, r, c, color)</code>: return a copy where the 4-connected region of cells with the same value as m[r][c] is recoloured. Use BFS or an explicit stack.`,
sig:"flood(m, r, c, color)",st:R`def flood(m, r, c, color):
    pass`,
T:[["flood([[1, 1, 1], [1, 1, 0], [1, 0, 1]], 1, 1, 2)","[[2, 2, 2], [2, 2, 0], [2, 0, 1]]"],["flood([[0, 0], [0, 0]], 0, 0, 0)","[[0, 0], [0, 0]]"],["flood([[5]], 0, 0, 9)","[[9]]"]],
h:["If the old colour equals the new one, return a copy right away (else you loop forever)."],
sol:R`def flood(m, r, c, color):
    m = [row[:] for row in m]
    old = m[r][c]
    if old == color:
        return m
    stack = [(r, c)]
    while stack:
        i, j = stack.pop()
        if 0 <= i < len(m) and 0 <= j < len(m[0]) and m[i][j] == old:
            m[i][j] = color
            stack += [(i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)]
    return m`,
w:["Recursive DFS (can hit the recursion limit on big images).","Stack-based fill.",["Copy","Same colour → done","Pop, check bounds and colour, paint, push neighbours"],"Not handling old == new (infinite loop)."]}]);

SER("bdsa.math", {c:"dsa.math", tp:"math", sn:"Number tools"}, [
{id:"bdsa-math-1",d:"E",t:"GCD with Euclid's algorithm",p:`Write <code>gcd(a, b)</code> with Euclid's algorithm (no math.gcd): replace (a, b) by (b, a % b) until b is 0.`,
sig:"gcd(a, b)",st:R`def gcd(a, b):
    pass`,
T:[["gcd(48, 18)","6"],["gcd(7, 0)","7"],["gcd(17, 5)","1"]],
h:["while b: a, b = b, a % b"],
sol:R`def gcd(a, b):
    while b:
        a, b = b, a % b
    return a`,
w:["Try every divisor down from min(a, b).","Euclid: gcd(a, b) = gcd(b, a mod b).",["Loop while b","Swap with the remainder"],"Updating a before computing a % b."]},
{id:"bdsa-math-2",d:"E",t:"Least common multiple of a list",p:`Write <code>lcm_all(nums)</code>: the smallest positive number divisible by all of them (1 for an empty list), using lcm(a, b) = a × b // gcd(a, b).`,
sig:"lcm_all(nums)",st:R`def lcm_all(nums):
    pass`,
T:[["lcm_all([4, 6])","12"],["lcm_all([2, 3, 5, 7])","210"],["lcm_all([])","1"],["lcm_all(list(range(1, 11)))","2520"]],
h:["r = 1; for x in nums: r = r * x // gcd(r, x)"],
sol:R`def lcm_all(nums):
    r = 1
    for x in nums:
        r = r * x // gcd(r, x)
    return r`,
w:["Count up until something divides all.","Fold the pairwise lcm.",["Start at 1","Combine with each number"],"Multiplying everything together (that's a multiple, not the least)."]},
{id:"bdsa-math-3",d:"M",t:"Primes up to n",p:`Write <code>primes_upto(n)</code>: all primes ≤ n with the Sieve of Eratosthenes. Start crossing out at p × p.`,
sig:"primes_upto(n)",st:R`def primes_upto(n):
    pass`,
T:[["primes_upto(20)","[2, 3, 5, 7, 11, 13, 17, 19]"],["primes_upto(1)","[]"],["len(primes_upto(10000))","1229"]],
h:["is_p = [True] * (n + 1); for p from 2 while p * p <= n: if is_p[p]: mark p*p, p*p + p, … False."],
sol:R`def primes_upto(n):
    if n < 2:
        return []
    is_p = [True] * (n + 1)
    is_p[0] = is_p[1] = False
    p = 2
    while p * p <= n:
        if is_p[p]:
            for m in range(p * p, n + 1, p):
                is_p[m] = False
        p += 1
    return [i for i, ok in enumerate(is_p) if ok]`,
w:["Trial division for every number: O(n√n).","The sieve: O(n log log n).",["All True","Cross out multiples from p²","Collect survivors"],"Forgetting 0 and 1 are not prime."]}]);

SER("bdsa.segtree", {c:"dsa.segtree", tp:"advanced", sn:"Range sums with updates"}, [
{id:"bdsa-segtree-1",d:"M",t:"Build a Fenwick tree",p:`Write <code>fen_add(tree, i, delta)</code>, which changes the list <code>tree</code> in place (1-based i, climb with <code>i += i &amp; -i</code>) and <code>fen_build(a)</code> that returns a tree list of length len(a) + 1 by adding each a[i] at position i + 1.`,
sig:"fen_build(a)",st:R`def fen_add(tree, i, delta):
    pass

def fen_build(a):
    pass`,
T:[["fen_build([1, 2, 3, 4])","[0, 1, 3, 3, 10]"],["fen_build([])","[0]"],["fen_build([5, 0, 0, 0, 0, 0, 0, 0])","[0, 5, 5, 0, 5, 0, 0, 0, 5]"]],
h:["tree = [0] * (n + 1); for i, x in enumerate(a): fen_add(tree, i + 1, x)."],
sol:R`def fen_add(tree, i, delta):
    while i < len(tree):
        tree[i] += delta
        i += i & -i

def fen_build(a):
    tree = [0] * (len(a) + 1)
    for i, x in enumerate(a):
        fen_add(tree, i + 1, x)
    return tree`,
w:["Store plain prefix sums (updates cost O(n)).","Each cell covers a power-of-two block.",["Zeros","Add each value up the tree"],"0-based indexes: i & −i is 0 at index 0 and loops forever."]},
{id:"bdsa-segtree-2",d:"M",t:"Prefix sums from a Fenwick tree",p:`Write <code>fen_sum(tree, i)</code>: the sum of the first i values (climb down with <code>i -= i &amp; -i</code>).`,
sig:"fen_sum(tree, i)",st:R`def fen_sum(tree, i):
    pass`,
T:[["fen_sum(fen_build([1, 2, 3, 4]), 3)","6"],["fen_sum(fen_build([1, 2, 3, 4]), 0)","0"],["fen_sum(fen_build(list(range(100))), 100)","4950"]],
h:["s = 0; while i > 0: s += tree[i]; i -= i & -i"],
sol:R`def fen_sum(tree, i):
    s = 0
    while i > 0:
        s += tree[i]
        i -= i & -i
    return s`,
w:["Sum the original array each time.","Walk down O(log n) cells.",["Start at i","Add and drop the lowest bit"],"Stopping at i >= 0 loops forever at 0."]},
{id:"bdsa-segtree-3",d:"M",t:"Range sums with updates",p:`Write <code>process(a, ops)</code>: ops are <code>("add", i, delta)</code> (0-based) or <code>("sum", l, r)</code> (inclusive, 0-based). Return the answers of the sum operations, in order.`,
sig:"process(a, ops)",st:R`def process(a, ops):
    pass`,
T:[["process([1, 2, 3, 4, 5], [('sum', 1, 3), ('add', 2, 10), ('sum', 0, 4)])","[9, 25]"],["process([0], [('add', 0, 5), ('sum', 0, 0)])","[5]"],["process([1, 1], [])","[]"]],
h:["sum l..r = fen_sum(tree, r + 1) − fen_sum(tree, l)."],
sol:R`def process(a, ops):
    tree = fen_build(a)
    out = []
    for op, x, y in ops:
        if op == "add":
            fen_add(tree, x + 1, y)
        else:
            out.append(fen_sum(tree, y + 1) - fen_sum(tree, x))
    return out`,
w:["Update the array and sum ranges directly: O(n) per sum.","Fenwick tree: O(log n) each.",["Build","add → climb up","sum → two prefix sums"],"Mixing 0-based ops with the 1-based tree."]}]);

SER("bdsa.patterns", {c:"dsa.patterns", tp:"window", sn:"Pick the pattern"}, [
{id:"bdsa-patterns-1",d:"E",t:"Any pair with the sum?",p:`Write <code>has_pair(a, t)</code> for an <b>unsorted</b> list: true if two different items sum to t. A set of values seen so far gives O(n).`,
sig:"has_pair(a, t)",st:R`def has_pair(a, t):
    pass`,
T:[["has_pair([8, 1, 5, 3], 6)","True"],["has_pair([3], 6)","False"],["has_pair([3, 3], 6)","True"]],
h:["For x: if t − x in seen: True; seen.add(x)."],
sol:R`def has_pair(a, t):
    seen = set()
    for x in a:
        if t - x in seen:
            return True
        seen.add(x)
    return False`,
w:["All pairs: O(n²).","Unsorted + pair → hash set.",["Check the complement","Then add x"],"Adding x before checking matches x with itself."]},
{id:"bdsa-patterns-2",d:"M",t:"Longest run of 1s with k flips",p:`Write <code>longest_ones(a, k)</code>: a has 0s and 1s; you may flip at most k zeros. Return the longest run of 1s possible. Keep a window with at most k zeros.`,
sig:"longest_ones(a, k)",st:R`def longest_ones(a, k):
    pass`,
T:[["longest_ones([1, 1, 0, 0, 1, 1, 1, 0, 1], 1)","5"],["longest_ones([0, 0], 0)","0"],["longest_ones([0, 0, 1], 2)","3"]],
h:["Count zeros in the window; while zeros > k, move left."],
sol:R`def longest_ones(a, k):
    left = zeros = best = 0
    for right, x in enumerate(a):
        zeros += x == 0
        while zeros > k:
            zeros -= a[left] == 0
            left += 1
        best = max(best, right - left + 1)
    return best`,
w:["Try every window.","Longest contiguous with a limit → sliding window.",["Grow right","Shrink while too many zeros","Record the width"],"Shrinking only once instead of while."]},
{id:"bdsa-patterns-3",d:"M",t:"Product of all the others",p:`Write <code>product_except_self(a)</code>: item i is the product of all other items, without division. One pass left-to-right (prefix products), one right-to-left (suffix products).`,
sig:"product_except_self(a)",st:R`def product_except_self(a):
    pass`,
T:[["product_except_self([1, 2, 3, 4])","[24, 12, 8, 6]"],["product_except_self([0, 4, 5])","[20, 0, 0]"],["product_except_self([7, 3])","[3, 7]"]],
h:["out[i] = product of a[:i]; then multiply by the running product from the right."],
sol:R`def product_except_self(a):
    out, run = [1] * len(a), 1
    for i in range(len(a)):
        out[i] = run
        run *= a[i]
    run = 1
    for i in range(len(a) - 1, -1, -1):
        out[i] *= run
        run *= a[i]
    return out`,
w:["Total product divided by a[i] (breaks on zeros).","Prefix × suffix products.",["Left pass","Right pass"],"Using division, which fails when an item is 0."]}]);

SER("bdsa.fastslow", {c:"dsa.fastslow", tp:"ll", sn:"Loop detective"}, [
{id:"bdsa-fastslow-1",d:"E",t:"Sum of squared digits",p:`Write <code>step(n)</code>: the sum of the squares of n's digits (19 → 1 + 81 = 82). This defines a "next" for every number, like a linked list.`,
sig:"step(n)",st:R`def step(n):
    pass`,
T:[["step(19)","82"],["step(0)","0"],["step(100)","1"]],
h:["while n: n, d = divmod(n, 10); s += d * d"],
sol:R`def step(n):
    s = 0
    while n:
        n, d = divmod(n, 10)
        s += d * d
    return s`,
w:["Convert to a string (fine).","divmod by 10 peels digits.",["Peel the last digit","Add its square"],"Forgetting step(0) is 0."]},
{id:"bdsa-fastslow-2",d:"E",t:"Happy numbers",p:`Write <code>is_happy(n)</code>: repeat <code>step</code>; n is happy if it reaches 1. Otherwise it loops forever. Detect the loop with fast/slow pointers (no set).`,
sig:"is_happy(n)",st:R`def is_happy(n):
    pass`,
T:[["is_happy(19)","True"],["is_happy(2)","False"],["is_happy(1)","True"],["is_happy(7)","True"]],
h:["slow = step(slow); fast = step(step(fast)); stop when they meet; happy if they met at 1."],
sol:R`def is_happy(n):
    slow, fast = n, step(n)
    while fast != 1 and slow != fast:
        slow = step(slow)
        fast = step(step(fast))
    return fast == 1`,
w:["A seen set (O(k) memory).","Floyd: the fast one reaches 1 or meets the slow one.",["slow 1 step, fast 2","Stop on 1 or meeting"],"Starting both at n: the loop condition is true at once."]},
{id:"bdsa-fastslow-3",d:"M",t:"How long is the loop?",p:`Write <code>loop_length(n)</code>: following <code>step</code> from n eventually cycles (1 → 1 is a loop of length 1). Return the cycle's length: find a meeting point, then walk once around it counting steps.`,
sig:"loop_length(n)",st:R`def loop_length(n):
    pass`,
T:[["loop_length(19)","1"],["loop_length(2)","8"],["loop_length(4)","8"]],
h:["After slow == fast, keep moving one pointer until it returns, counting."],
sol:R`def loop_length(n):
    slow, fast = step(n), step(step(n))
    while slow != fast:
        slow = step(slow)
        fast = step(step(fast))
    length, cur = 1, step(slow)
    while cur != slow:
        cur = step(cur)
        length += 1
    return length`,
w:["Store positions in a dict and subtract.","Meet inside the loop, then go around once.",["Floyd meeting","Walk around counting"],"Counting from n instead of from inside the loop."]}]);

SER("bdsa.quickselect", {c:"dsa.quickselect", tp:"sort", sn:"Finding the k-th"}, [
{id:"bdsa-quickselect-1",d:"E",t:"Three-way split around a pivot",p:`Write <code>split3(a, pivot)</code> returning <code>(less, equal, greater)</code> lists, keeping the original order inside each.`,
sig:"split3(a, pivot)",st:R`def split3(a, pivot):
    pass`,
T:[["split3([3, 1, 4, 1, 5, 9, 2], 3)","([1, 1, 2], [3], [4, 5, 9])"],["split3([], 1)","([], [], [])"],["split3([2, 2], 2)","([], [2, 2], [])"]],
h:["Three list comprehensions, or one loop."],
sol:R`def split3(a, pivot):
    return ([x for x in a if x < pivot],
            [x for x in a if x == pivot],
            [x for x in a if x > pivot])`,
w:["Sort first.","One comparison per item.",["Less","Equal","Greater"],"Dropping duplicates of the pivot."]},
{id:"bdsa-quickselect-2",d:"M",t:"k-th smallest without sorting",p:`Write <code>kth(a, k)</code> (1-based): pick a pivot (the middle item is fine), split3, and recurse only into the part that contains the k-th item.`,
sig:"kth(a, k)",st:R`def kth(a, k):
    pass`,
T:[["kth([7, 10, 4, 3, 20, 15], 3)","7"],["kth([5], 1)","5"],["kth([2, 2, 2, 1], 4)","2"],["kth(list(range(1000, 0, -1)), 500)","500"]],
h:["If k <= len(less): recurse left; elif k <= len(less) + len(equal): return pivot; else recurse right with k reduced."],
sol:R`def kth(a, k):
    pivot = a[len(a) // 2]
    less, equal, greater = split3(a, pivot)
    if k <= len(less):
        return kth(less, k)
    if k <= len(less) + len(equal):
        return pivot
    return kth(greater, k - len(less) - len(equal))`,
w:["Sort and index: O(n log n).","Recurse into one side only: O(n) on average.",["Pivot","Split","Go to the side holding k"],"Forgetting to subtract the skipped counts from k."]},
{id:"bdsa-quickselect-3",d:"M",t:"K closest points",p:`Write <code>k_closest(points, k)</code>: the k points closest to the origin. Find the k-th smallest squared distance with <code>kth</code>, then keep the points within it (ties included only until you have k). Return them sorted by (distance, point).`,
sig:"k_closest(points, k)",st:R`def k_closest(points, k):
    pass`,
T:[["k_closest([(1, 3), (-2, 2), (5, 8), (0, 1)], 2)","[(0, 1), (-2, 2)]"],["k_closest([(3, 3)], 1)","[(3, 3)]"],["k_closest([(1, 0), (0, 1), (2, 2)], 2)","[(0, 1), (1, 0)]"]],
h:["d = x * x + y * y; cut = kth(dists, k); sort the points with d <= cut by (d, point) and take k."],
sol:R`def k_closest(points, k):
    d = lambda p: p[0] * p[0] + p[1] * p[1]
    cut = kth([d(p) for p in points], k)
    near = [p for p in points if d(p) <= cut]
    return sorted(near, key=lambda p: (d(p), p))[:k]`,
w:["Sort all points: O(n log n).","Quickselect the cut-off distance: O(n) on average.",["Squared distances","k-th smallest","Filter and order"],"Using sqrt (slower, and floats can tie wrongly)."]}]);

SER("bdsa.twoheaps", {c:"dsa.twoheaps", tp:"heap", sn:"A live median"}, [
{id:"bdsa-twoheaps-1",d:"M",t:"Median of a live stream",p:`Write <code>medians(stream)</code>: after each number, the median (as a float). Keep a max-heap of the lower half (store negatives) and a min-heap of the upper half, sizes differing by at most one.`,
sig:"medians(stream)",st:R`def medians(stream):
    pass`,
T:[["medians([5, 15, 1, 3])","[5.0, 10.0, 5.0, 4.0]"],["medians([])","[]"],["medians([2, 2, 2])","[2.0, 2.0, 2.0]"],["medians([10, 1])","[10.0, 5.5]"]],
h:["Push into low, move low's max to high, and if high gets bigger, move its min back."],
sol:R`import heapq

def medians(stream):
    low, high, out = [], [], []
    for x in stream:
        heapq.heappush(low, -x)
        heapq.heappush(high, -heapq.heappop(low))
        if len(high) > len(low):
            heapq.heappush(low, -heapq.heappop(high))
        out.append(float(-low[0]) if len(low) > len(high) else (-low[0] + high[0]) / 2)
    return out`,
w:["Sort after every number.","Two heaps meeting at the middle.",["Push to low","Rebalance through high","Read the tops"],"Forgetting Python's heapq is a min-heap (negate for the max-heap)."]},
{id:"bdsa-twoheaps-2",d:"M",t:"Sums of the lower and upper half",p:`Write <code>half_sums(stream)</code>: after each number, report <code>(sum of the lower half, sum of the upper half)</code>, where the lower half holds the extra number when the count is odd. Keep a max-heap of the lower half, a min-heap of the upper half, and two running sums that change whenever a number moves between heaps.`,
sig:"half_sums(stream)",st:R`def half_sums(stream):
    pass`,
T:[["half_sums([5, 15, 1, 3])","[(5, 0), (5, 15), (6, 15), (4, 20)]"],["half_sums([])","[]"],["half_sums([4, 4])","[(4, 0), (4, 4)]"],["half_sums([10, 1, 7])","[(10, 0), (1, 10), (8, 10)]"]],
h:["Every push or pop on low changes low_sum; same for high. Update the sums at the same moment as the heaps."],
sol:R`import heapq

def half_sums(stream):
    low, high, out = [], [], []
    ls = hs = 0
    for x in stream:
        heapq.heappush(low, -x); ls += x
        y = -heapq.heappop(low); ls -= y
        heapq.heappush(high, y); hs += y
        if len(high) > len(low):
            z = heapq.heappop(high); hs -= z
            heapq.heappush(low, -z); ls += z
        out.append((ls, hs))
    return out`,
w:["Sort after every number and sum the halves: O(n² log n).","The two heaps already are the halves; keep their sums alongside.",["Balance the two halves","Adjust a sum on every push and pop","Record both sums"],"Forgetting to adjust a sum when a number moves between heaps."]},
{id:"bdsa-twoheaps-3",d:"M",t:"Flag the spikes in a stream",p:`Write <code>spikes(stream, factor)</code>: the indexes i ≥ 1 where <code>stream[i]</code> is more than <code>factor</code> times the median of everything <b>before</b> it. Use <code>medians</code>: the median before index i is <code>medians(stream)[i − 1]</code>. This is how a monitoring system flags a slow request without being fooled by one earlier outlier (a mean would be).`,
sig:"spikes(stream, factor)",st:R`def spikes(stream, factor):
    pass`,
T:[["spikes([100, 110, 95, 400, 105, 98], 2)","[3]"],["spikes([5], 2)","[]"],["spikes([10, 10, 10, 1000, 25, 30], 2)","[3, 4, 5]"],["spikes([], 3)","[]"]],
h:["m = medians(stream); return [i for i in range(1, len(stream)) if stream[i] > factor * m[i − 1]]."],
sol:R`def spikes(stream, factor):
    m = medians(stream)
    return [i for i in range(1, len(stream)) if stream[i] > factor * m[i - 1]]`,
w:["Recompute the median of stream[:i] by sorting each time: O(n² log n).","One call to medians gives every running median.",["Running medians","Compare each item with the median before it"],"Using the median including the current item hides big spikes in short streams."]}]);

SER("bdsa.shortest", {c:"dsa.shortest", tp:"graph", sn:"A flight finder"}, [
{id:"bdsa-shortest-1",d:"M",t:"Bellman–Ford distances",p:`Write <code>bellman(n, edges, src)</code> for directed edges <code>(u, v, w)</code> (weights may be negative, no negative cycles): relax every edge n − 1 times and return the distance list (<code>float('inf')</code> for unreachable).`,
sig:"bellman(n, edges, src)",st:R`def bellman(n, edges, src):
    pass`,
T:[["bellman(4, [(0, 1, 4), (0, 2, 5), (1, 2, -3), (2, 3, 4)], 0)","[0, 4, 1, 5]"],["bellman(2, [], 0)[1] == float('inf')","True"],["bellman(3, [(1, 2, 1)], 0)[0]","0"]],
h:["dist[src] = 0; repeat n − 1 times: for u, v, w: if dist[u] + w < dist[v]: update."],
sol:R`def bellman(n, edges, src):
    dist = [float("inf")] * n
    dist[src] = 0
    for _ in range(n - 1):
        for u, v, w in edges:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
    return dist`,
w:["Dijkstra (wrong with negative edges).","n − 1 rounds of relaxing every edge.",["inf everywhere, 0 at src","Relax all edges n − 1 times"],"Running Dijkstra on negative weights."]},
{id:"bdsa-shortest-2",d:"M",t:"Is there a negative cycle?",p:`Write <code>has_negative_cycle(n, edges)</code>: true if any cycle has total weight below zero. Start every node at distance 0, run n − 1 rounds, then see if one more round still improves something.`,
sig:"has_negative_cycle(n, edges)",st:R`def has_negative_cycle(n, edges):
    pass`,
T:[["has_negative_cycle(3, [(0, 1, 1), (1, 2, -1), (2, 0, -1)])","True"],["has_negative_cycle(3, [(0, 1, 1), (1, 2, -1), (2, 0, 1)])","False"],["has_negative_cycle(1, [])","False"]],
h:["dist = [0] * n reaches every cycle; after n − 1 rounds, any further improvement means a negative cycle."],
sol:R`def has_negative_cycle(n, edges):
    dist = [0] * n
    for _ in range(n - 1):
        for u, v, w in edges:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
    return any(dist[u] + w < dist[v] for u, v, w in edges)`,
w:["Enumerate cycles.","An extra Bellman–Ford round that still improves.",["All zeros","n − 1 rounds","One more check"],"Starting from one source misses cycles it can't reach."]},
{id:"bdsa-shortest-3",d:"M",t:"The cheapest trip with few stops",p:`Write <code>cheapest(n, flights, src, dst, k)</code>: flights are <code>(u, v, price)</code>. Return the cheapest price using at most k stops (k + 1 flights), or −1. Run k + 1 rounds, each relaxing from a copy of the previous round.`,
sig:"cheapest(n, flights, src, dst, k)",st:R`def cheapest(n, flights, src, dst, k):
    pass`,
T:[["cheapest(5, [(0, 1, 50), (1, 2, 50), (2, 4, 50), (0, 3, 120), (3, 4, 120)], 0, 4, 1)","240"],["cheapest(5, [(0, 1, 50), (1, 2, 50), (2, 4, 50), (0, 3, 120), (3, 4, 120)], 0, 4, 2)","150"],["cheapest(3, [(0, 1, 80)], 0, 2, 5)","-1"],["cheapest(3, [(0, 1, 100), (1, 2, 100), (0, 2, 500)], 0, 2, 0)","500"],["cheapest(4, [(0, 1, 100), (1, 2, 100), (2, 0, 100), (1, 3, 600), (2, 3, 200)], 0, 3, 1)","700"]],
h:["new = dist[:]; relax from dist (old), write into new; dist = new."],
sol:R`def cheapest(n, flights, src, dst, k):
    dist = [float("inf")] * n
    dist[src] = 0
    for _ in range(k + 1):
        new = dist[:]
        for u, v, w in flights:
            if dist[u] + w < new[v]:
                new[v] = dist[u] + w
        dist = new
    return -1 if dist[dst] == float("inf") else dist[dst]`,
w:["Dijkstra ignoring the stop limit.","Round i = at most i flights, using copies.",["k + 1 rounds","Read old, write new","Answer or −1"],"Relaxing in place lets one round use several flights."]}]);

SER("bdsa.mst", {c:"dsa.mst", tp:"graph", sn:"Laying network cable"}, [
{id:"bdsa-mst-1",d:"M",t:"Cheapest network cost",p:`Write <code>mst_cost(n, edges)</code> for undirected <code>(u, v, w)</code>: sort by weight and take every edge that joins two different groups (union-find). Return the total, or −1 if the graph isn't connected.`,
sig:"mst_cost(n, edges)",st:R`def mst_cost(n, edges):
    pass`,
T:[["mst_cost(4, [(0, 1, 1), (1, 2, 2), (0, 2, 3), (2, 3, 4)])","7"],["mst_cost(3, [(0, 1, 5)])","-1"],["mst_cost(1, [])","0"]],
h:["Count edges taken; connected if it reaches n − 1."],
sol:R`def mst_cost(n, edges):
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
    return total if used == n - 1 else -1`,
w:["All spanning trees.","Cheapest edges first, skipping cycles.",["Sort by weight","Union-find","Take if it joins groups","Check n − 1 edges"],"Not checking the result is connected."]},
{id:"bdsa-mst-2",d:"M",t:"Which cables does Kruskal pick?",p:`Write <code>mst_edges(n, edges)</code>: the chosen edges as <code>(u, v, w)</code> in the order Kruskal picks them (weights in the tests are distinct, so the tree is unique).`,
sig:"mst_edges(n, edges)",st:R`def mst_edges(n, edges):
    pass`,
T:[["mst_edges(4, [(0, 1, 1), (1, 2, 2), (0, 2, 3), (2, 3, 4)])","[(0, 1, 1), (1, 2, 2), (2, 3, 4)]"],["mst_edges(2, [(0, 1, 9)])","[(0, 1, 9)]"],["mst_edges(3, [(0, 1, 3), (1, 2, 1), (0, 2, 2)])","[(1, 2, 1), (0, 2, 2)]"]],
h:["Sort the edges by weight; when an edge joins two groups, append it to the list."],
sol:R`def mst_edges(n, edges):
    parent = list(range(n))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    chosen = []
    for u, v, w in sorted(edges, key=lambda e: e[2]):
        ru, rv = find(u), find(v)
        if ru != rv:
            parent[ru] = rv
            chosen.append((u, v, w))
    return chosen`,
w:["Know only the total cost.","Record each accepted edge.",["Sort","Accept joining edges","Return them"],"Sorting by (u, v) instead of weight."]},
{id:"bdsa-mst-3",d:"M",t:"Connect all points cheaply",p:`Write <code>connect_points(points)</code>: the cheapest way to connect all points where a cable between two points costs their Manhattan distance. Use Prim's algorithm with an array of best distances (O(n²), no edge list).`,
sig:"connect_points(points)",st:R`def connect_points(points):
    pass`,
T:[["connect_points([(0, 0), (2, 2), (3, 10), (5, 2), (7, 0)])","20"],["connect_points([(3, 12), (-2, 5), (-4, 1)])","18"],["connect_points([(0, 0)])","0"]],
h:["best[i] = cheapest link from the tree to i; repeatedly add the cheapest outside point and update best."],
sol:R`def connect_points(points):
    n = len(points)
    best = [float("inf")] * n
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
                best[v] = min(best[v], d)
    return total`,
w:["Build all n² edges and run Kruskal (O(n² log n)).","Prim with a best-distance array: O(n²).",["best[0] = 0","Add the cheapest outside point","Update best for the rest"],"Using Euclidean distance instead of Manhattan."]}]);

SER("bdsa.strmatch", {c:"dsa.strmatch", tp:"strings", sn:"A search box"}, [
{id:"bdsa-strmatch-1",d:"M",t:"KMP failure table",p:`Write <code>failure(p)</code>: f[i] = the length of the longest proper prefix of <code>p[:i + 1]</code> that is also a suffix of it.`,
sig:"failure(p)",st:R`def failure(p):
    pass`,
T:[["failure('ababaca')","[0, 0, 1, 2, 3, 0, 1]"],["failure('aaaa')","[0, 1, 2, 3]"],["failure('')","[]"],["failure('abcd')","[0, 0, 0, 0]"]],
h:["k = 0; for i from 1: while k and p[i] != p[k]: k = f[k − 1]; if equal: k += 1; f[i] = k."],
sol:R`def failure(p):
    f, k = [0] * len(p), 0
    for i in range(1, len(p)):
        while k and p[i] != p[k]:
            k = f[k - 1]
        if p[i] == p[k]:
            k += 1
        f[i] = k
    return f`,
w:["Check every prefix against every suffix: O(m³).","Reuse earlier answers to fall back: O(m).",["k = matched length","Fall back on mismatch","Extend on match"],"Starting i at 0 (f[0] is always 0)."]},
{id:"bdsa-strmatch-2",d:"M",t:"Find every match in a text",p:`Write <code>kmp_find(text, p)</code>: all start indexes of p in text (overlaps allowed, <code>[]</code> for empty p), never moving backwards in text.`,
sig:"kmp_find(text, p)",st:R`def kmp_find(text, p):
    pass`,
T:[["kmp_find('abababa', 'aba')","[0, 2, 4]"],["kmp_find('hello', 'll')","[2]"],["kmp_find('aaa', '')","[]"],["kmp_find('a' * 20, 'a' * 5)[:3]","[0, 1, 2]"]],
h:["Walk the text with k = how much of p is matched, falling back with the failure table; when k == len(p), record i − len(p) + 1 and set k = f[k − 1]."],
sol:R`def kmp_find(text, p):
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
    return out`,
w:["Naive check at each start: O(n·m).","KMP: O(n + m).",["Build the table","Scan text once","Record and fall back on a full match"],"Resetting k to 0 after a match misses overlaps."]},
{id:"bdsa-strmatch-3",d:"M",t:"Is it one block repeated?",p:`Write <code>repeated_block(s)</code>: true if s is some shorter string repeated two or more times. With L = failure(s)[-1], the answer is true when L &gt; 0 and len(s) is divisible by len(s) − L.`,
sig:"repeated_block(s)",st:R`def repeated_block(s):
    pass`,
T:[["repeated_block('abab')","True"],["repeated_block('aba')","False"],["repeated_block('abcabcabc')","True"],["repeated_block('a')","False"]],
h:["n = len(s); L = failure(s)[-1]; return L > 0 and n % (n − L) == 0."],
sol:R`def repeated_block(s):
    if not s:
        return False
    n, L = len(s), failure(s)[-1]
    return L > 0 and n % (n - L) == 0`,
w:["Try every block length that divides n.","The failure table reveals the shortest period.",["Last failure value","Period = n − L","Divides n?"],"Forgetting L > 0 (every string is 'itself once')."]}]);

SER("bdsa.knapsack", {c:"dsa.knapsack", tp:"dp", sn:"Packing a bag"}, [
{id:"bdsa-knapsack-1",d:"M",t:"Best value in a bag",p:`Write <code>best_value(items, cap)</code>: items are <code>(weight, value)</code>, each usable once; return the most value within capacity cap. Use a 1-D list and loop capacity <b>downwards</b>.`,
sig:"best_value(items, cap)",st:R`def best_value(items, cap):
    pass`,
T:[["best_value([(1, 1), (3, 4), (4, 5), (5, 7)], 7)","9"],["best_value([(5, 10)], 4)","0"],["best_value([], 10)","0"]],
h:["for w, v in items: for c from cap down to w: dp[c] = max(dp[c], dp[c − w] + v)."],
sol:R`def best_value(items, cap):
    dp = [0] * (cap + 1)
    for w, v in items:
        for c in range(cap, w - 1, -1):
            dp[c] = max(dp[c], dp[c - w] + v)
    return dp[cap]`,
w:["All subsets: O(2ⁿ).","dp[c] = best value with capacity c.",["Zeros","Each item once, capacity downwards"],"Looping upwards reuses an item (that's the unbounded version)."]},
{id:"bdsa-knapsack-2",d:"M",t:"Which items go in the bag?",p:`Write <code>chosen(items, cap)</code>: the sorted indexes of an optimal choice (the tests have one unique best). Keep the full 2-D table, then walk back: if the value changed when item i was added, item i was taken.`,
sig:"chosen(items, cap)",st:R`def chosen(items, cap):
    pass`,
T:[["chosen([(1, 1), (3, 4), (4, 5), (5, 7)], 7)","[1, 2]"],["chosen([(5, 10)], 4)","[]"],["chosen([(2, 3), (2, 3), (9, 1)], 4)","[0, 1]"]],
h:["t[i][c] = best using the first i items; walk i from n down to 1: if t[i][c] != t[i − 1][c], take item i − 1 and c −= its weight."],
sol:R`def chosen(items, cap):
    n = len(items)
    t = [[0] * (cap + 1) for _ in range(n + 1)]
    for i, (w, v) in enumerate(items, 1):
        for c in range(cap + 1):
            t[i][c] = t[i - 1][c]
            if c >= w:
                t[i][c] = max(t[i][c], t[i - 1][c - w] + v)
    out, c = [], cap
    for i in range(n, 0, -1):
        if t[i][c] != t[i - 1][c]:
            out.append(i - 1)
            c -= items[i - 1][0]
    return sorted(out)`,
w:["Track the item set inside each cell (heavy).","Keep the table and reconstruct backwards.",["2-D table","Walk back from (n, cap)","A change means taken"],"The 1-D table forgets the history you need to walk back."]},
{id:"bdsa-knapsack-3",d:"M",t:"Split into two equal halves",p:`Write <code>can_split(a)</code>: can the numbers be divided into two groups with equal sums? It's a 0/1 knapsack where the target is half the total.`,
sig:"can_split(a)",st:R`def can_split(a):
    pass`,
T:[["can_split([1, 5, 11, 5])","True"],["can_split([1, 2, 3, 5])","False"],["can_split([])","True"],["can_split([2, 2])","True"]],
h:["Odd total → False. Then reach = {0}; for x: reach |= {r + x for r in reach}; is total // 2 in reach?"],
sol:R`def can_split(a):
    total = sum(a)
    if total % 2:
        return False
    half = total // 2
    can = [True] + [False] * half
    for x in a:
        for s in range(half, x - 1, -1):
            can[s] = can[s] or can[s - x]
    return can[half]`,
w:["Try all subsets.","Subset sum to total / 2 with a boolean knapsack.",["Odd total → no","Boolean dp downwards","Check half"],"Forgetting the odd-total shortcut is also a correctness check."]}]);
