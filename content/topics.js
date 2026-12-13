// DSA topic metadata: priority, triggers, ELI5, key ideas, template
const TOPICS=[
{id:"warm",n:"Warm-ups & basics",pr:1,hrs:1,old:null,
trig:"Simple loops, counting, max/min, reversing — the very first question is often one of these.",
eli5:`These are push-ups. Each one is a single loop with one variable you update. If you can do these without looking anything up, your hands stop shaking for the real problem.`,
ideas:["One loop, one variable to update (count, best, total).","Start a max with <code>nums[0]</code> or <code>float('-inf')</code>, never 0.","<code>//</code> integer divide, <code>%</code> remainder — digits of a number: <code>n % 10</code>, <code>n //= 10</code>.","Return, don't print."],
tpl:R`def solve(nums):
    best = nums[0]            # or count = 0 / total = 0
    for x in nums:
        if x > best:          # update rule
            best = x
    return best`},
{id:"arrays",n:"Arrays & hashing",pr:1,hrs:3,old:"hash",
trig:`"seen before", "duplicate", "count", "frequency", "anagram", "pair that sums to", "group"`,
eli5:`A dictionary is a cloakroom: give the ticket, get the coat instantly. Whenever you think "I'd have to search the list again", put things in a dict or set.`,
ideas:["Count with <code>d[x] = d.get(x, 0) + 1</code> or <code>Counter</code>.","Two Sum shape: check for the partner <b>before</b> storing yourself.","Group things by a key: <code>defaultdict(list)</code>, key = sorted word / tuple of counts.","Set for O(1) membership; <code>len(set(nums)) != len(nums)</code> → duplicates.","Prefix sums: <code>prefix[i+1] = prefix[i] + nums[i]</code>; subarray sum = difference."],
tpl:R`from collections import defaultdict, Counter
counts = Counter(nums)                 # frequency
seen = {}                              # value -> index
for i, x in enumerate(nums):
    if target - x in seen:
        return [seen[target - x], i]
    seen[x] = i
groups = defaultdict(list)
for w in words:
    groups["".join(sorted(w))].append(w)`},
{id:"strings",n:"Strings",pr:1,hrs:2,old:null,
trig:`"palindrome", "reverse", "substring", "prefix", "parse", "words", "characters"`,
eli5:`A string is a list of letters glued shut: you can read any letter but not change one. To "change" it, build a list of pieces and <code>"".join()</code> them at the end.`,
ideas:["<code>s.lower()</code>, <code>s.split()</code>, <code>\" \".join(words)</code>, <code>s[::-1]</code>, <code>ch.isalnum()</code>, <code>ch.isdigit()</code>.","Build strings with a list + join (string += in a loop is O(n²)).","Character counts → <code>Counter(s)</code>; compare counts for anagrams.","Two pointers from both ends for palindromes.","<code>ord(ch) - ord('a')</code> maps a–z to 0–25."],
tpl:R`def is_palindrome(s):
    clean = [ch.lower() for ch in s if ch.isalnum()]
    return clean == clean[::-1]

parts = []
for ch in s:
    parts.append(ch.upper())
result = "".join(parts)`},
{id:"two",n:"Two pointers",pr:1,hrs:2,old:"two",
trig:`"sorted array", "palindrome", "in place", "move to end", "merge", "pair/triplet with sum", "container"`,
eli5:`Two kids walk toward each other from both ends of a bench. Each step, one kid moves based on a simple rule. They meet in the middle: one pass, O(n).`,
ideas:["Opposite ends (<code>l, r = 0, len-1</code>) on sorted data or palindromes.","Slow/fast writer pointer for in-place removal: <code>nums[w] = x; w += 1</code>.","Sort first (O(n log n)) to unlock two pointers, e.g. 3Sum.","Skip duplicates with <code>while l &lt; r and nums[l] == nums[l-1]</code>."],
tpl:R`l, r = 0, len(nums) - 1
while l < r:
    total = nums[l] + nums[r]
    if total == target:
        return [l, r]
    elif total < target:
        l += 1
    else:
        r -= 1`},
{id:"window",n:"Sliding window",pr:2,hrs:2,old:"run",
trig:`"longest/shortest substring/subarray", "at most k", "consecutive", "window of size k", "max profit"`,
eli5:`A magnifying glass sliding along a ruler. Grow the right edge; when the window breaks the rule, shrink from the left until it's valid again. Every item enters and leaves once: O(n).`,
ideas:["Fixed size k: add right, remove <code>nums[i-k]</code>.","Variable size: <code>for r ...: add; while invalid: remove l; l += 1; update best</code>.","Track window contents with a dict/Counter.","Running best (Kadane, stock): keep the best so far while scanning once."],
tpl:R`def longest(s):
    seen = {}
    l = best = 0
    for r, ch in enumerate(s):
        seen[ch] = seen.get(ch, 0) + 1
        while seen[ch] > 1:              # window invalid -> shrink
            seen[s[l]] -= 1
            l += 1
        best = max(best, r - l + 1)
    return best`},
{id:"stack",n:"Stacks & queues",pr:1,hrs:2,old:"stack",
trig:`"brackets", "valid parentheses", "undo", "most recent", "next greater", "evaluate expression", "remove adjacent"`,
eli5:`A stack of plates: you only touch the top. Last in, first out. A queue is a line at a shop: first in, first out (use <code>deque</code>).`,
ideas:["Stack = list: <code>append</code>, <code>pop()</code>, peek <code>st[-1]</code>; check <code>if st</code> before popping.","Matching brackets: push openers, pop on closers, map closer → opener.","Monotonic stack for \"next greater/warmer\": pop while current beats the top.","Queue: <code>from collections import deque</code>; <code>append</code>, <code>popleft</code>."],
tpl:R`pairs = {")": "(", "]": "[", "}": "{"}
st = []
for ch in s:
    if ch in pairs:
        if not st or st.pop() != pairs[ch]:
            return False
    else:
        st.append(ch)
return not st

# next greater (monotonic stack of indices)
res, st = [-1] * len(nums), []
for i, x in enumerate(nums):
    while st and nums[st[-1]] < x:
        res[st.pop()] = x
    st.append(i)`},
{id:"practical",n:"Practical / real-world coding",pr:1,hrs:2,old:null,
trig:`Support/tooling teams love these: parse logs, count status codes, flatten JSON, validate input, rate limit.`,
eli5:`These are "work-like" problems: a messy text or dictionary comes in, you clean it, count it and return a summary. Same tools (split, dict, Counter, sort) — just more real.`,
ideas:["<code>line.split()</code> / <code>line.split(\",\")</code> then pick fields by index.","<code>Counter.most_common(k)</code>; sort with <code>key=lambda kv: (-kv[1], kv[0])</code> for ties.","Recursion for nested dicts (flatten, deep get).","Validate defensively: empty strings, missing keys (<code>d.get</code>), bad formats → return False/None, don't crash.","Classes with a deque for time windows (moving average, rate limiter, hit counter)."],
tpl:R`from collections import Counter
def top_errors(lines, k):
    counts = Counter()
    for line in lines:
        parts = line.split()
        if len(parts) < 3:          # skip malformed lines
            continue
        if parts[2].startswith("5"):
            counts[parts[1]] += 1
    return [path for path, _ in counts.most_common(k)]`},
{id:"oopcode",n:"OOP coding (design + code)",pr:1,hrs:3,old:null,
trig:`"design a class", "implement X with get/put", "LRU", "tic-tac-toe", "bank account", "parking system" — the bridge between coding and LLD.`,
eli5:`You write a small class with a few methods that the interviewer calls in order. Choose the right data structure inside (dict, deque, list) and keep each method short.`,
ideas:["Decide the fields in <code>__init__</code> first; methods just read/update them.","LRU = <code>OrderedDict</code> + <code>move_to_end</code> + <code>popitem(last=False)</code>.","Validate inputs and raise <code>ValueError</code> with a clear message.","Use a dict of strategies/handlers instead of long if/elif chains."],
tpl:R`from collections import OrderedDict
class LRUCache:
    def __init__(self, capacity):
        self.cap = capacity
        self.data = OrderedDict()
    def get(self, key):
        if key not in self.data:
            return -1
        self.data.move_to_end(key)
        return self.data[key]
    def put(self, key, value):
        self.data[key] = value
        self.data.move_to_end(key)
        if len(self.data) > self.cap:
            self.data.popitem(last=False)`},
{id:"sort",n:"Sorting & intervals",pr:2,hrs:2,old:null,
trig:`"intervals", "meetings", "merge overlapping", "schedule", "sort by", "custom order"`,
eli5:`Line up meetings by start time. Now you only compare each meeting with the one just before it — sorting turns a messy problem into a simple walk.`,
ideas:["<code>intervals.sort(key=lambda x: x[0])</code> then merge if <code>start &lt;= last_end</code>.","Custom sort: <code>key=lambda p: (-p[0], p[1])</code>.","Meeting rooms II: min-heap of end times.","Know merge sort (divide, sort halves, merge) — O(n log n)."],
tpl:R`def merge(intervals):
    intervals.sort(key=lambda x: x[0])
    out = []
    for s, e in intervals:
        if out and s <= out[-1][1]:
            out[-1][1] = max(out[-1][1], e)
        else:
            out.append([s, e])
    return out`},
{id:"ll",n:"Linked lists",pr:2,hrs:2,old:null,
trig:`"linked list", "node.next", "reverse list", "cycle", "middle", "merge lists"`,
eli5:`A treasure hunt: each clue (node) tells you where the next clue is. You can only walk forward. Reversing = turning every arrow around one at a time.`,
ideas:["Dummy node removes head special-cases: <code>dummy = ListNode(); tail = dummy</code>.","Reverse: <code>nxt = cur.next; cur.next = prev; prev = cur; cur = nxt</code>.","Fast/slow pointers: middle, cycle detection, n-th from end.","Always check <code>while cur</code> / <code>while fast and fast.next</code>."],
tpl:R`def reverse(head):
    prev, cur = None, head
    while cur:
        nxt = cur.next
        cur.next = prev
        prev, cur = cur, nxt
    return prev

slow = fast = head
while fast and fast.next:
    slow, fast = slow.next, fast.next.next   # slow = middle`},
{id:"tree",n:"Trees & BST",pr:2,hrs:3,old:null,
trig:`"tree", "root", "depth", "level order", "BST", "ancestor", "path sum", "invert"`,
eli5:`A family tree. Most tree answers are: "ask my left child, ask my right child, combine their answers". That's recursion — trust the children to do their part.`,
ideas:["Base case first: <code>if not root: return 0</code> (or None/True).","DFS recursion: combine <code>f(root.left)</code> and <code>f(root.right)</code>.","BFS level order: <code>deque([root])</code>, loop <code>for _ in range(len(q))</code> per level.","BST: left &lt; node &lt; right; in-order traversal gives sorted order.","Validate BST by passing (low, high) bounds down."],
tpl:R`def max_depth(root):
    if not root:
        return 0
    return 1 + max(max_depth(root.left), max_depth(root.right))

from collections import deque
def level_order(root):
    if not root: return []
    q, out = deque([root]), []
    while q:
        level = []
        for _ in range(len(q)):
            node = q.popleft()
            level.append(node.val)
            if node.left: q.append(node.left)
            if node.right: q.append(node.right)
        out.append(level)
    return out`},
{id:"bsearch",n:"Binary search",pr:2,hrs:1.5,old:null,
trig:`"sorted", "find position", "O(log n)", "minimum that works", "rotated", "first/last occurrence"`,
eli5:`Guess a number 1–100: you say 50, they say "higher" — you just threw away half. Repeat. 100 → 7 guesses.`,
ideas:["<code>while lo &lt;= hi: mid = (lo + hi) // 2</code>.","Move <code>lo = mid + 1</code> or <code>hi = mid - 1</code> — never just <code>mid</code> in this template (infinite loop!).","Search on the answer: \"smallest k such that condition(k)\".","Rotated array: one half is always sorted; check which."],
tpl:R`def search(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1          # lo = insertion position`},
{id:"heap",n:"Heaps / priority queue",pr:2,hrs:1.5,old:null,
trig:`"top k", "k largest/smallest", "k closest", "median", "merge k sorted", "schedule by priority"`,
eli5:`A heap is a box that always hands you the smallest item first, in O(log n). Keep only k items in it and you have the top k.`,
ideas:["<code>import heapq</code>: <code>heappush(h, x)</code>, <code>heappop(h)</code>, <code>h[0]</code> = smallest.","Max-heap: push <code>-x</code>.","Top k largest: min-heap of size k, pop when size &gt; k.","Push tuples <code>(priority, item)</code>; ties compare the next field.","<code>heapq.nlargest(k, nums)</code> is fine to use."],
tpl:R`import heapq
def k_largest(nums, k):
    h = []
    for x in nums:
        heapq.heappush(h, x)
        if len(h) > k:
            heapq.heappop(h)      # drop the smallest
    return sorted(h, reverse=True)`},
{id:"graph",n:"Graphs (BFS / DFS)",pr:2,hrs:3,old:null,
trig:`"grid", "islands", "connected", "neighbours", "shortest path", "prerequisites", "network", "rotting"`,
eli5:`Spilled paint on a grid: it spreads to every touching cell. DFS spreads deep first (like a maze runner), BFS spreads in rings (shortest steps). Mark cells as visited so you don't paint twice.`,
ideas:["Grid neighbours: <code>for dr, dc in [(1,0),(-1,0),(0,1),(0,-1)]</code> + bounds check.","Always keep a <code>visited</code> set (or mark the grid).","BFS with <code>deque</code> gives shortest path in unweighted graphs.","Adjacency list: <code>graph = defaultdict(list)</code>.","Topological sort (course schedule): in-degree counts + queue."],
tpl:R`from collections import deque
def bfs(grid, sr, sc):
    rows, cols = len(grid), len(grid[0])
    q = deque([(sr, sc, 0)])
    seen = {(sr, sc)}
    while q:
        r, c, d = q.popleft()
        for dr, dc in [(1, 0), (-1, 0), (0, 1), (0, -1)]:
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols and (nr, nc) not in seen and grid[nr][nc] != "#":
                seen.add((nr, nc))
                q.append((nr, nc, d + 1))`},
{id:"js",n:"JavaScript coding",pr:2,hrs:2,old:null,
trig:`If they say "solve it in JavaScript" or the team is frontend/Node: Map/Set, closures, flatten, debounce, deep clone, event emitter.`,
eli5:`Same ideas as Python, different words: <code>dict</code> → <code>Map</code>, <code>list</code> → array, <code>len(x)</code> → <code>x.length</code>, <code>None</code> → <code>null</code>. Plus a few JS-only favourites (closures, <code>this</code>, promises).`,
ideas:["<code>const</code> by default, <code>let</code> if it changes, never <code>var</code>.","<code>===</code> not <code>==</code>.","Map: <code>m.get/set/has</code>; object keys are strings.","Array: <code>push, pop, shift, slice, map, filter, reduce, includes</code>.","Closures: an inner function remembers variables from where it was created."],
tpl:`function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return [];
}`},
{id:"dp",n:"Dynamic programming",pr:3,hrs:3,old:null,
trig:`"number of ways", "minimum cost", "maximum sum/profit", "can you reach/make", "longest increasing/common"`,
eli5:`Write answers to small questions on sticky notes so you never solve the same small question twice. Big answer = combine a couple of sticky notes.`,
ideas:["Define <code>dp[i]</code> in words first (\"ways to reach step i\").","Find the recurrence (<code>dp[i] = dp[i-1] + dp[i-2]</code>).","Base cases, then loop in the right order.","Often you only need the last two values → O(1) space.","2-D: grid paths, edit distance, LCS: <code>dp[i][j]</code> from neighbours."],
tpl:R`def climb(n):
    if n <= 2:
        return n
    a, b = 1, 2                 # dp[1], dp[2]
    for _ in range(3, n + 1):
        a, b = b, a + b
    return b

def coin_change(coins, amount):
    dp = [0] + [float("inf")] * amount
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a:
                dp[a] = min(dp[a], dp[a - c] + 1)
    return dp[amount] if dp[amount] != float("inf") else -1`},
{id:"back",n:"Recursion & backtracking",pr:3,hrs:2,old:null,
trig:`"all subsets", "all permutations", "all combinations", "generate", "word search", "n-queens"`,
eli5:`Exploring a maze: at each fork, try one path; if it dead-ends, step back (undo) and try the next. "Choose → explore → un-choose".`,
ideas:["Recursion needs a base case and a smaller sub-problem.","Backtracking: <code>path.append(x); dfs(...); path.pop()</code>.","Save a <b>copy</b>: <code>res.append(path[:])</code>.","Pass a start index to avoid reusing earlier items in combinations."],
tpl:R`def subsets(nums):
    res, path = [], []
    def dfs(i):
        if i == len(nums):
            res.append(path[:])
            return
        path.append(nums[i])     # choose
        dfs(i + 1)               # explore
        path.pop()               # un-choose
        dfs(i + 1)               # skip
    dfs(0)
    return res`},
{id:"greedy",n:"Greedy",pr:3,hrs:1,old:null,
trig:`"maximum number of", "minimum number of", "can you reach the end", "jump", "gas station", "assign"`,
eli5:`At each step take the choice that looks best right now and never look back. Works when a local best choice can't hurt later — say why it's safe.`,
ideas:["Often sort first, then take greedily.","Jump game: track the farthest index reachable.","Prove-ish: \"taking the earliest finishing meeting leaves the most room\"."],
tpl:R`def can_jump(nums):
    far = 0
    for i, x in enumerate(nums):
        if i > far:
            return False
        far = max(far, i + x)
    return True`},
{id:"matrix",n:"Matrix / 2-D grids",pr:3,hrs:1,old:null,
trig:`"matrix", "rotate image", "spiral", "set zeroes", "2-D grid", "search a 2-D matrix"`,
eli5:`A matrix is a list of rows. <code>grid[r][c]</code> = row r, column c. Most tricks are about walking it in a clever order.`,
ideas:["<code>rows, cols = len(g), len(g[0])</code>.","Transpose: <code>g[i][j], g[j][i] = g[j][i], g[i][j]</code> for j &gt; i.","Rotate 90° clockwise = transpose + reverse each row.","Spiral: shrink top/bottom/left/right boundaries."],
tpl:R`def rotate(m):
    n = len(m)
    for i in range(n):
        for j in range(i + 1, n):
            m[i][j], m[j][i] = m[j][i], m[i][j]
    for row in m:
        row.reverse()`},
{id:"math",n:"Math & bit tricks",pr:4,hrs:1,old:null,
trig:`"power of two", "single number", "count bits", "gcd", "prime", "digits"`,
eli5:`Little number tricks. XOR (<code>^</code>) cancels pairs: <code>a ^ a = 0</code>, so XOR everything and the odd one out remains.`,
ideas:["<code>n &amp; (n - 1)</code> drops the lowest set bit; power of two if result is 0.","<code>bin(n).count('1')</code> counts bits.","gcd: <code>while b: a, b = b, a % b</code>.","Digits: <code>n % 10</code>, <code>n //= 10</code>."],
tpl:R`def single_number(nums):
    x = 0
    for n in nums:
        x ^= n
    return x`},
{id:"advanced",n:"Trie & union-find",pr:4,hrs:1.5,old:null,
trig:`"prefix", "autocomplete", "dictionary of words" (trie); "connected groups", "redundant edge" (union-find)`,
eli5:`Trie: a tree of letters — words sharing a start share a branch. Union-find: everyone points to a team captain; joining teams = make one captain report to the other.`,
ideas:["Trie node: <code>children = {}</code>, <code>end = False</code>.","Union-find: <code>find</code> with path compression, <code>union</code> returns False if already joined."],
tpl:R`parent = list(range(n))
def find(x):
    while parent[x] != x:
        parent[x] = parent[parent[x]]
        x = parent[x]
    return x
def union(a, b):
    ra, rb = find(a), find(b)
    if ra == rb:
        return False
    parent[ra] = rb
    return True`}
];
