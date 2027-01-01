// Problem bank part D: more practice for the thinner topics (matrix, heap, greedy, binary search,
// linked lists, backtracking, advanced structures and maths). Every problem has tests and a reference solution.
{
const LLD = `# Already defined for you: ListNode(val, next), build([1,2,3]) -> head, to_list(head) -> [1,2,3]\n`;

// ---------- MATRIX ----------
P({id:"mx6",tp:"matrix",t:"Pascal's triangle",d:"E",pr:2,lc:"pascals-triangle",p:`Return the first <code>n</code> rows of Pascal's triangle. Each number is the sum of the two numbers above it.`,
sig:"pascal(n)",T:[["pascal(5)","[[1], [1, 1], [1, 2, 1], [1, 3, 3, 1], [1, 4, 6, 4, 1]]"],["pascal(1)","[[1]]"],["pascal(0)","[]"]],
h:[`Each row starts and ends with 1.`,`Middle values: row[i] = prev[i - 1] + prev[i].`],
sol:R`def pascal(n):
    rows = []
    for r in range(n):
        row = [1] * (r + 1)
        for i in range(1, r):
            row[i] = rows[-1][i - 1] + rows[-1][i]
        rows.append(row)
    return rows`,why:`O(n²) time and output size. A gentle warm-up for 2-D indexing.`});
P({id:"mx7",tp:"matrix",t:"Toeplitz matrix",d:"E",pr:3,lc:"toeplitz-matrix",p:`A matrix is Toeplitz if every top-left to bottom-right diagonal has the same values. Return True or False.`,
sig:"is_toeplitz(m)",T:[["is_toeplitz([[1,2,3,4],[5,1,2,3],[9,5,1,2]])","True"],["is_toeplitz([[1,2],[2,2]])","False"],["is_toeplitz([[7]])","True"],["is_toeplitz([[1,2,3]])","True"]],
h:[`Every cell (except the first row and column) must equal the cell up and to the left.`],
sol:R`def is_toeplitz(m):
    for r in range(1, len(m)):
        for c in range(1, len(m[0])):
            if m[r][c] != m[r - 1][c - 1]:
                return False
    return True`,why:`O(rows × cols). Comparing with a neighbour avoids walking each diagonal separately.`});
P({id:"mx8",tp:"matrix",t:"Valid Sudoku",d:"M",pr:2,lc:"valid-sudoku",p:`Given a 9×9 board of digits and "." for empty cells, return True if no row, column or 3×3 box contains a repeated digit. (It need not be solvable.)`,
sig:"valid_sudoku(board)",setup:R`_good = ["53..7....","6..195...",".98....6.","8...6...3","4..8.3..1","7...2...6",".6....28.","...419..5","....8..79"]
_bad_box = ["83..7....","6..195...",".98....6.","8...6...3","4..8.3..1","7...2...6",".6....28.","...419..5","....8..79"]
_bad_row = ["53..7..5.","6..195...",".98....6.","8...6...3","4..8.3..1","7...2...6",".6....28.","...419..5","....8..79"]
_rows = lambda b: [list(r) for r in b]`,
T:[["valid_sudoku(_rows(_good))","True","the classic example board"],["valid_sudoku(_rows(_bad_box))","False","two 8s in the top-left box and first column"],["valid_sudoku(_rows(_bad_row))","False","two 5s in the first row"],["valid_sudoku([['.'] * 9 for _ in range(9)])","True","an empty board"]],
h:[`Keep a set for each row, each column and each box.`,`The box index is (r // 3) * 3 + c // 3.`],
sol:R`def valid_sudoku(board):
    seen = set()
    for r in range(9):
        for c in range(9):
            v = board[r][c]
            if v == ".":
                continue
            keys = (("row", r, v), ("col", c, v), ("box", r // 3, c // 3, v))
            if any(k in seen for k in keys):
                return False
            seen.update(keys)
    return True`,why:`One pass, one set of tagged keys. O(81) = O(1) for a fixed board.`});
P({id:"mx9",tp:"matrix",t:"Game of Life (one step)",d:"M",pr:3,lc:"game-of-life",p:`Cells are 1 (alive) or 0 (dead). Return the next generation: a live cell with 2 or 3 live neighbours survives; a dead cell with exactly 3 becomes alive; all others die or stay dead. Neighbours include diagonals.`,
sig:"game_of_life(board)",T:[["game_of_life([[0,1,0],[0,0,1],[1,1,1],[0,0,0]])","[[0, 0, 0], [1, 0, 1], [0, 1, 1], [0, 1, 0]]"],["game_of_life([[1,1],[1,0]])","[[1, 1], [1, 1]]"],["game_of_life([[0,1,0],[0,1,0],[0,1,0]])","[[0, 0, 0], [1, 1, 1], [0, 0, 0]]","the blinker flips"]],
h:[`Count neighbours using the OLD board, not cells you've already updated.`,`Simplest: build a new board. In place: encode transitions (e.g. 2 = was alive, now dead).`],
sol:R`def game_of_life(board):
    rows, cols = len(board), len(board[0])
    def live_neighbours(r, c):
        return sum(board[r + dr][c + dc]
                   for dr in (-1, 0, 1) for dc in (-1, 0, 1)
                   if (dr or dc) and 0 <= r + dr < rows and 0 <= c + dc < cols)
    nxt = [[0] * cols for _ in range(rows)]
    for r in range(rows):
        for c in range(cols):
            n = live_neighbours(r, c)
            nxt[r][c] = 1 if n == 3 or (board[r][c] and n == 2) else 0
    return nxt`,why:`O(rows × cols × 8). Follow-up: in place with state encoding, or an infinite board stored as a set of live cells.`});
P({id:"mx10",tp:"matrix",t:"Search a 2D matrix II",d:"M",pr:2,lc:"search-a-2d-matrix-ii",p:`Each row is sorted left to right and each column top to bottom. Return True if <code>target</code> is in the matrix.`,
sig:"search_matrix_ii(m, target)",setup:R`_m = [[1,4,7,11,15],[2,5,8,12,19],[3,6,9,16,22],[10,13,14,17,24],[18,21,23,26,30]]`,
T:[["search_matrix_ii(_m, 5)","True"],["search_matrix_ii(_m, 20)","False"],["search_matrix_ii(_m, 30)","True"],["search_matrix_ii([[-5]], -5)","True"],["search_matrix_ii([[1, 2]], 3)","False"]],
h:[`Start at the top-right corner.`,`If the value is too big, move left (the whole column below is bigger too). If too small, move down.`],
sol:R`def search_matrix_ii(m, target):
    r, c = 0, len(m[0]) - 1
    while r < len(m) and c >= 0:
        v = m[r][c]
        if v == target:
            return True
        if v > target:
            c -= 1
        else:
            r += 1
    return False`,why:`O(rows + cols): each step discards a row or a column. Ask why the top-left corner doesn't work (both directions increase).`});
P({id:"mx11",tp:"matrix",t:"Diagonal traverse",d:"M",pr:3,lc:"diagonal-traverse",p:`Return all elements in zigzag diagonal order: up-right along the first diagonal, down-left along the next, and so on.`,
sig:"diagonal_order(m)",T:[["diagonal_order([[1,2,3],[4,5,6],[7,8,9]])","[1, 2, 4, 7, 5, 3, 6, 8, 9]"],["diagonal_order([[1,2],[3,4]])","[1, 2, 3, 4]"],["diagonal_order([[1,2,3]])","[1, 2, 3]"]],
h:[`Cells on the same anti-diagonal share r + c.`,`Group by r + c, then reverse every even-numbered group.`],
sol:R`def diagonal_order(m):
    groups = {}
    for r in range(len(m)):
        for c in range(len(m[0])):
            groups.setdefault(r + c, []).append(m[r][c])
    out = []
    for d in range(len(m) + len(m[0]) - 1):
        g = groups[d]
        out.extend(reversed(g) if d % 2 == 0 else g)
    return out`,why:`O(rows × cols). The r + c grouping trick turns a fiddly walk into simple bookkeeping.`});

// ---------- HEAP ----------
P({id:"hp8",tp:"heap",t:"Task scheduler",d:"M",pr:2,lc:"task-scheduler",p:`Tasks are letters; each takes one unit of time. The same task needs at least <code>n</code> units between runs (idle time allowed). Return the minimum total time.`,
sig:"least_interval(tasks, n)",T:[["least_interval(['A','A','A','B','B','B'], 2)","8"],["least_interval(['A','A','A','B','B','B'], 0)","6"],["least_interval(['A','A','A','A','A','A','B','C','D','E','F','G'], 2)","16"],["least_interval(['A','B','C','D'], 3)","4"]],
h:[`The most frequent task decides the frame: (max_count - 1) gaps of size n + 1, plus the tasks tied for the max.`,`The answer can't be less than len(tasks).`],
sol:R`from collections import Counter

def least_interval(tasks, n):
    counts = Counter(tasks).values()
    top = max(counts)
    tied = sum(1 for c in counts if c == top)
    return max(len(tasks), (top - 1) * (n + 1) + tied)`,why:`O(len(tasks)). A max-heap simulation also works and is easier to derive in an interview; mention both.`});
P({id:"hp9",tp:"heap",t:"Reorganize string",d:"M",pr:2,lc:"reorganize-string",p:`Rearrange <code>s</code> so no two adjacent characters are equal. Return any valid arrangement, or "" if impossible.`,
sig:"reorganize(s)",setup:R`from collections import Counter
def _check(s, out):
    if out == "": return "impossible"
    ok = Counter(out) == Counter(s) and all(a != b for a, b in zip(out, out[1:]))
    return "valid" if ok else "invalid: " + out`,
T:[["_check('aab', reorganize('aab'))","'valid'"],["_check('aaab', reorganize('aaab'))","'impossible'"],["_check('aaabbc', reorganize('aaabbc'))","'valid'"],["_check('a', reorganize('a'))","'valid'"]],
h:[`Always place the most frequent remaining character that differs from the last one placed.`,`Max-heap of (-count, char). Pop one, place it, and push back the previously held character.`],
sol:R`import heapq
from collections import Counter

def reorganize(s):
    heap = [(-c, ch) for ch, c in Counter(s).items()]
    heapq.heapify(heap)
    out, held = [], None
    while heap:
        c, ch = heapq.heappop(heap)
        out.append(ch)
        if held:
            heapq.heappush(heap, held)
            held = None
        if c + 1 < 0:
            held = (c + 1, ch)          # can't reuse it immediately
    return "".join(out) if not held else ""`,why:`O(n log k). Impossible exactly when one character appears more than (n + 1) // 2 times.`});
P({id:"hp10",tp:"heap",t:"Kth smallest in a sorted matrix",d:"M",pr:3,lc:"kth-smallest-element-in-a-sorted-matrix",p:`Rows and columns of an n×n matrix are sorted ascending. Return the k-th smallest element (1-based).`,
sig:"kth_smallest(m, k)",T:[["kth_smallest([[1,5,9],[10,11,13],[12,13,15]], 8)","13"],["kth_smallest([[-5]], 1)","-5"],["kth_smallest([[1,2],[1,3]], 2)","1"],["kth_smallest([[1,2],[1,3]], 4)","3"]],
h:[`Like merging sorted lists: put the first element of each row in a min-heap.`,`Pop k - 1 times, each time pushing the next element from the same row.`],
sol:R`import heapq

def kth_smallest(m, k):
    heap = [(row[0], r, 0) for r, row in enumerate(m)]
    heapq.heapify(heap)
    for _ in range(k - 1):
        v, r, c = heapq.heappop(heap)
        if c + 1 < len(m[r]):
            heapq.heappush(heap, (m[r][c + 1], r, c + 1))
    return heap[0][0]`,why:`O(k log n). Alternative: binary search on the value range, counting elements ≤ mid: O(n log(range)).`});
P({id:"hp11",tp:"heap",t:"Minimum cost to connect sticks",d:"M",pr:3,lc:"minimum-cost-to-connect-sticks",p:`Joining sticks of lengths a and b costs a + b and makes one stick of length a + b. Return the minimum total cost to join all sticks into one.`,
sig:"connect_sticks(sticks)",T:[["connect_sticks([2, 4, 3])","14"],["connect_sticks([1, 8, 3, 5])","30"],["connect_sticks([5])","0"],["connect_sticks([1, 1, 1, 1])","8"]],
h:[`Greedy: always join the two shortest sticks.`,`A min-heap gives the two shortest quickly.`],
sol:R`import heapq

def connect_sticks(sticks):
    heapq.heapify(sticks)
    cost = 0
    while len(sticks) > 1:
        a = heapq.heappop(sticks)
        b = heapq.heappop(sticks)
        cost += a + b
        heapq.heappush(sticks, a + b)
    return cost`,why:`O(n log n). The same idea builds Huffman codes: short items get merged (counted) most often.`});
P({id:"hp12",tp:"heap",t:"Sort characters by frequency",d:"M",pr:3,lc:"sort-characters-by-frequency",p:`Return <code>s</code> with characters sorted by decreasing frequency (characters with equal frequency may appear in any order, but each character's copies must be together).`,
sig:"frequency_sort(s)",setup:R`from collections import Counter
def _ok(s, out):
    groups = []
    for ch in out:
        if not groups or groups[-1][0] != ch: groups.append([ch, 0])
        groups[-1][1] += 1
    counts = [g[1] for g in groups]
    return Counter(out) == Counter(s) and len(groups) == len(set(out)) and counts == sorted(counts, reverse=True)`,
T:[["_ok('tree', frequency_sort('tree'))","True"],["_ok('cccaaa', frequency_sort('cccaaa'))","True"],["_ok('Aabb', frequency_sort('Aabb'))","True"],["frequency_sort('')","''"]],
h:[`Count with Counter, then most_common() gives characters by frequency.`],
sol:R`from collections import Counter

def frequency_sort(s):
    return "".join(ch * n for ch, n in Counter(s).most_common())`,why:`O(n log k) with sorting, or O(n) with bucket sort by count. A heap works too: say which you'd pick and why.`});

// ---------- GREEDY ----------
P({id:"gr8",tp:"greedy",t:"Partition labels",d:"M",pr:2,lc:"partition-labels",p:`Split <code>s</code> into as many parts as possible so each letter appears in at most one part. Return the sizes of the parts.`,
sig:"partition_labels(s)",T:[["partition_labels('ababcbacadefegdehijhklij')","[9, 7, 8]"],["partition_labels('eccbbbbdec')","[10]"],["partition_labels('abc')","[1, 1, 1]"]],
h:[`Record the last index of every letter.`,`Walk the string, extending the current part's end to the last index of each letter you see; when i reaches the end, cut.`],
sol:R`def partition_labels(s):
    last = {ch: i for i, ch in enumerate(s)}
    sizes, start, end = [], 0, 0
    for i, ch in enumerate(s):
        end = max(end, last[ch])
        if i == end:
            sizes.append(end - start + 1)
            start = i + 1
    return sizes`,why:`O(n) time, O(1) extra space (26 letters). Same "extend the reach" idea as jump game and merging intervals.`});
P({id:"gr9",tp:"greedy",t:"Minimum arrows to burst balloons",d:"M",pr:2,lc:"minimum-number-of-arrows-to-burst-balloons",p:`Each balloon spans [start, end] on a line. An arrow shot at x bursts every balloon with start ≤ x ≤ end. Return the minimum number of arrows.`,
sig:"min_arrows(points)",T:[["min_arrows([[10,16],[2,8],[1,6],[7,12]])","2"],["min_arrows([[1,2],[3,4],[5,6],[7,8]])","4"],["min_arrows([[1,2],[2,3],[3,4],[4,5]])","2"],["min_arrows([])","0"]],
h:[`Sort by end. Shoot at the end of the first balloon; it bursts everything that starts at or before that point.`],
sol:R`def min_arrows(points):
    arrows, shot = 0, None
    for start, end in sorted(points, key=lambda p: p[1]):
        if shot is None or start > shot:
            arrows += 1
            shot = end
    return arrows`,why:`O(n log n). Sorting by end is the classic interval-scheduling greedy (same as non-overlapping intervals).`});
P({id:"gr10",tp:"greedy",t:"Boats to save people",d:"M",pr:2,lc:"boats-to-save-people",p:`Each boat carries at most two people with total weight ≤ <code>limit</code>. Return the minimum number of boats.`,
sig:"num_boats(people, limit)",T:[["num_boats([1, 2], 3)","1"],["num_boats([3, 2, 2, 1], 3)","3"],["num_boats([3, 5, 3, 4], 5)","4"],["num_boats([5, 1, 4, 2], 6)","2"]],
h:[`Sort. Pair the heaviest person with the lightest if they fit; otherwise the heaviest goes alone.`,`Two pointers from both ends.`],
sol:R`def num_boats(people, limit):
    people.sort()
    i, j, boats = 0, len(people) - 1, 0
    while i <= j:
        if people[i] + people[j] <= limit:
            i += 1
        j -= 1
        boats += 1
    return boats`,why:`O(n log n). The heaviest person must go in some boat; giving them the lightest partner never hurts.`});
P({id:"gr11",tp:"greedy",t:"Valid parenthesis string with wildcards",d:"M",pr:3,lc:"valid-parenthesis-string",p:`<code>s</code> contains "(", ")" and "*", where "*" can be "(", ")" or empty. Return True if it can be valid.`,
sig:"check_valid_string(s)",T:[["check_valid_string('()')","True"],["check_valid_string('(*)')","True"],["check_valid_string('(*))')","True"],["check_valid_string('((*')","False"],["check_valid_string(')*(')","False"]],
h:[`Track a range [lo, hi] of possible open-bracket counts.`,`"(" raises both; ")" lowers both; "*" lowers lo and raises hi. Clamp lo at 0; if hi drops below 0, fail.`],
sol:R`def check_valid_string(s):
    lo = hi = 0
    for ch in s:
        if ch == "(":
            lo, hi = lo + 1, hi + 1
        elif ch == ")":
            lo, hi = lo - 1, hi - 1
        else:
            lo, hi = lo - 1, hi + 1
        if hi < 0:
            return False
        lo = max(lo, 0)
    return lo == 0`,why:`O(n), O(1). Tracking a range of states instead of branching turns exponential search into a linear scan.`});
P({id:"gr12",tp:"greedy",t:"Candy",d:"H",pr:3,lc:"candy",p:`Children stand in a line with ratings. Each gets at least one candy, and a child with a higher rating than a neighbour gets more than that neighbour. Return the minimum total.`,
sig:"candy(ratings)",T:[["candy([1, 0, 2])","5"],["candy([1, 2, 2])","4"],["candy([1, 3, 4, 5, 2])","11"],["candy([5])","1"]],
h:[`Two passes. Left to right: if higher than the left neighbour, left + 1.`,`Right to left: if higher than the right neighbour, take max(current, right + 1).`],
sol:R`def candy(ratings):
    n = len(ratings)
    c = [1] * n
    for i in range(1, n):
        if ratings[i] > ratings[i - 1]:
            c[i] = c[i - 1] + 1
    for i in range(n - 2, -1, -1):
        if ratings[i] > ratings[i + 1]:
            c[i] = max(c[i], c[i + 1] + 1)
    return sum(c)`,why:`O(n). Each pass satisfies one side's constraint; taking the max keeps both.`});

// ---------- BINARY SEARCH ----------
P({id:"bs9",tp:"bsearch",t:"Find a peak element",d:"M",pr:2,lc:"find-peak-element",p:`A peak is strictly greater than its neighbours (outside the array counts as −∞). Adjacent values differ. Return the index of any peak in O(log n).`,
sig:"find_peak(nums)",setup:R`def _is_peak(nums, i):
    left = nums[i - 1] if i > 0 else float("-inf")
    right = nums[i + 1] if i + 1 < len(nums) else float("-inf")
    return 0 <= i < len(nums) and nums[i] > left and nums[i] > right`,
T:[["_is_peak([1, 2, 3, 1], find_peak([1, 2, 3, 1]))","True"],["_is_peak([1, 2, 1, 3, 5, 6, 4], find_peak([1, 2, 1, 3, 5, 6, 4]))","True"],["_is_peak([1], find_peak([1]))","True"],["_is_peak([3, 2, 1], find_peak([3, 2, 1]))","True"]],
h:[`Compare nums[mid] with nums[mid + 1]. If it's going up, a peak lies to the right.`,`Otherwise a peak is at mid or to its left.`],
sol:R`def find_peak(nums):
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] < nums[mid + 1]:
            lo = mid + 1
        else:
            hi = mid
    return lo`,why:`O(log n). Binary search doesn't need a sorted array, only a rule that tells you which half must contain an answer.`});
P({id:"bs10",tp:"bsearch",t:"Capacity to ship packages within D days",d:"M",pr:2,lc:"capacity-to-ship-packages-within-d-days",p:`Packages must ship in order; each day the ship carries a contiguous group whose total weight ≤ capacity. Return the least capacity that ships everything within <code>days</code>.`,
sig:"ship_within_days(weights, days)",T:[["ship_within_days([1,2,3,4,5,6,7,8,9,10], 5)","15"],["ship_within_days([3,2,2,4,1,4], 3)","6"],["ship_within_days([1,2,3,1,1], 4)","3"],["ship_within_days([10], 1)","10"]],
h:[`Binary search on the answer: capacity between max(weights) and sum(weights).`,`For a capacity, greedily count days needed. If ≤ days, try smaller.`],
sol:R`def ship_within_days(weights, days):
    def days_needed(cap):
        d, load = 1, 0
        for w in weights:
            if load + w > cap:
                d += 1
                load = 0
            load += w
        return d
    lo, hi = max(weights), sum(weights)
    while lo < hi:
        mid = (lo + hi) // 2
        if days_needed(mid) <= days:
            hi = mid
        else:
            lo = mid + 1
    return lo`,why:`O(n log(sum)). "Binary search on the answer" pattern, same as Koko eating bananas.`});
P({id:"bs11",tp:"bsearch",t:"Single element in a sorted array",d:"M",pr:3,lc:"single-element-in-a-sorted-array",p:`Every element appears exactly twice except one. The array is sorted. Find the single one in O(log n).`,
sig:"single_non_duplicate(nums)",T:[["single_non_duplicate([1,1,2,3,3,4,4,8,8])","2"],["single_non_duplicate([3,3,7,7,10,11,11])","10"],["single_non_duplicate([5])","5"],["single_non_duplicate([1,1,2])","2"]],
h:[`Before the single element, pairs start at even indexes. After it, at odd indexes.`,`Make mid even; if nums[mid] == nums[mid + 1], the single is to the right.`],
sol:R`def single_non_duplicate(nums):
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if mid % 2 == 1:
            mid -= 1
        if nums[mid] == nums[mid + 1]:
            lo = mid + 2
        else:
            hi = mid
    return nums[lo]`,why:`O(log n). XOR of everything is O(n): mention it, then show the binary search the question asks for.`});
P({id:"bs12",tp:"bsearch",t:"Time-based key-value store",d:"M",pr:2,lc:"time-based-key-value-store",p:`Class <code>TimeMap</code>: <code>set(key, value, timestamp)</code> (timestamps for a key arrive increasing) and <code>get(key, timestamp)</code> returning the value with the largest timestamp ≤ the given one, or "".`,
st:R`class TimeMap:
    def __init__(self):
        pass

    def set(self, key, value, timestamp):
        pass

    def get(self, key, timestamp):
        pass`,setup:R`def _tm():
    t = TimeMap(); t.set("foo", "bar", 1)
    a = t.get("foo", 1); b = t.get("foo", 3)
    t.set("foo", "bar2", 4)
    return [a, b, t.get("foo", 4), t.get("foo", 5), t.get("foo", 0), t.get("nope", 9)]`,
T:[["_tm()","['bar', 'bar', 'bar2', 'bar2', '', '']","set/get sequence"]],
h:[`Per key, keep parallel lists of timestamps and values (already sorted).`,`bisect_right(times, t) - 1 is the latest timestamp ≤ t.`],
sol:R`import bisect
from collections import defaultdict

class TimeMap:
    def __init__(self):
        self.times = defaultdict(list)
        self.values = defaultdict(list)

    def set(self, key, value, timestamp):
        self.times[key].append(timestamp)
        self.values[key].append(value)

    def get(self, key, timestamp):
        i = bisect.bisect_right(self.times[key], timestamp) - 1
        return self.values[key][i] if i >= 0 else ""`,why:`set O(1), get O(log n). This is how versioned stores answer "value as of time t".`});
P({id:"bs13",tp:"bsearch",t:"Median of two sorted arrays",d:"H",pr:4,lc:"median-of-two-sorted-arrays",p:`Return the median of two sorted arrays in O(log(min(m, n))).`,
sig:"find_median_sorted(a, b)",T:[["find_median_sorted([1, 3], [2])","2"],["find_median_sorted([1, 2], [3, 4])","2.5"],["find_median_sorted([], [1])","1"],["find_median_sorted([1, 2, 3, 4, 5], [6, 7, 8, 9, 10, 11])","6"]],
h:[`Binary search a cut in the shorter array; the cut in the other array is then fixed so the left halves have (m + n + 1) // 2 elements.`,`A cut is right when maxLeftA ≤ minRightB and maxLeftB ≤ minRightA.`],
sol:R`def find_median_sorted(a, b):
    if len(a) > len(b):
        a, b = b, a
    m, n = len(a), len(b)
    half = (m + n + 1) // 2
    lo, hi = 0, m
    inf = float("inf")
    while True:
        i = (lo + hi) // 2           # elements taken from a
        j = half - i                 # elements taken from b
        a_left = a[i - 1] if i > 0 else -inf
        a_right = a[i] if i < m else inf
        b_left = b[j - 1] if j > 0 else -inf
        b_right = b[j] if j < n else inf
        if a_left <= b_right and b_left <= a_right:
            if (m + n) % 2:
                return max(a_left, b_left)
            return (max(a_left, b_left) + min(a_right, b_right)) / 2
        if a_left > b_right:
            hi = i - 1
        else:
            lo = i + 1`,why:`O(log min(m, n)). Start with the O(m + n) merge in an interview, then explain the partition idea.`});

// ---------- LINKED LISTS ----------
P({id:"ll9",tp:"ll",pre:"ll",t:"Remove linked list elements",d:"E",pr:2,lc:"remove-linked-list-elements",p:`Remove every node whose value equals <code>val</code>. Return the new head.`,
st:LLD+R`def remove_elements(head, val):
    pass`,T:[["to_list(remove_elements(build([1, 2, 6, 3, 4, 5, 6]), 6))","[1, 2, 3, 4, 5]"],["to_list(remove_elements(build([7, 7, 7]), 7))","[]"],["to_list(remove_elements(build([]), 1))","[]"]],
h:[`A dummy node before the head means removing the head is no special case.`],
sol:R`def remove_elements(head, val):
    dummy = ListNode(0, head)
    cur = dummy
    while cur.next:
        if cur.next.val == val:
            cur.next = cur.next.next
        else:
            cur = cur.next
    return dummy.next`,why:`O(n), O(1). The dummy-node trick removes edge cases in most list problems.`});
P({id:"ll10",tp:"ll",pre:"ll",t:"Odd even linked list",d:"M",pr:3,lc:"odd-even-linked-list",p:`Group nodes at odd positions (1st, 3rd, …) followed by nodes at even positions, keeping relative order. O(1) extra space.`,
st:LLD+R`def odd_even_list(head):
    pass`,T:[["to_list(odd_even_list(build([1, 2, 3, 4, 5])))","[1, 3, 5, 2, 4]"],["to_list(odd_even_list(build([2, 1, 3, 5, 6, 4, 7])))","[2, 3, 6, 7, 1, 5, 4]"],["to_list(odd_even_list(build([])))","[]"]],
h:[`Keep two chains: odd and even. Remember the even head to attach at the end.`],
sol:R`def odd_even_list(head):
    if not head:
        return head
    odd, even = head, head.next
    even_head = even
    while even and even.next:
        odd.next = even.next
        odd = odd.next
        even.next = odd.next
        even = even.next
    odd.next = even_head
    return head`,why:`O(n), O(1). Weaving two pointers is a common list-rewiring pattern.`});
P({id:"ll11",tp:"ll",pre:"ll",t:"Rotate list",d:"M",pr:2,lc:"rotate-list",p:`Rotate the list to the right by <code>k</code> places.`,
st:LLD+R`def rotate_right(head, k):
    pass`,T:[["to_list(rotate_right(build([1, 2, 3, 4, 5]), 2))","[4, 5, 1, 2, 3]"],["to_list(rotate_right(build([0, 1, 2]), 4))","[2, 0, 1]"],["to_list(rotate_right(build([]), 3))","[]"],["to_list(rotate_right(build([1, 2]), 0))","[1, 2]"]],
h:[`Find the length and tail. k %= length.`,`Make it a ring (tail.next = head), then break it after length - k nodes.`],
sol:R`def rotate_right(head, k):
    if not head:
        return head
    n, tail = 1, head
    while tail.next:
        tail = tail.next
        n += 1
    k %= n
    if k == 0:
        return head
    tail.next = head                  # ring
    new_tail = head
    for _ in range(n - k - 1):
        new_tail = new_tail.next
    new_head = new_tail.next
    new_tail.next = None
    return new_head`,why:`O(n), O(1). k can exceed the length: always reduce it with modulo.`});
P({id:"ll12",tp:"ll",pre:"ll",t:"Reorder list",d:"M",pr:2,lc:"reorder-list",p:`Reorder L0→L1→…→Ln into L0→Ln→L1→Ln−1→… in place. Return the head.`,
st:LLD+R`def reorder_list(head):
    pass`,T:[["to_list(reorder_list(build([1, 2, 3, 4])))","[1, 4, 2, 3]"],["to_list(reorder_list(build([1, 2, 3, 4, 5])))","[1, 5, 2, 4, 3]"],["to_list(reorder_list(build([1])))","[1]"]],
h:[`Three known steps: find the middle (slow/fast), reverse the second half, merge the two halves alternately.`],
sol:R`def reorder_list(head):
    if not head or not head.next:
        return head
    slow, fast = head, head
    while fast.next and fast.next.next:
        slow, fast = slow.next, fast.next.next
    prev, cur = None, slow.next       # reverse second half
    slow.next = None
    while cur:
        cur.next, prev, cur = prev, cur, cur.next
    first, second = head, prev
    while second:
        n1, n2 = first.next, second.next
        first.next, second.next = second, n1
        first, second = n1, n2
    return head`,why:`O(n), O(1). Combines three building blocks: middle, reverse, merge. Interviewers love it for that.`});
P({id:"ll13",tp:"ll",pre:"ll",t:"Sort a linked list",d:"M",pr:3,lc:"sort-list",p:`Sort the list in O(n log n) time.`,
st:LLD+R`def sort_list(head):
    pass`,T:[["to_list(sort_list(build([4, 2, 1, 3])))","[1, 2, 3, 4]"],["to_list(sort_list(build([-1, 5, 3, 4, 0])))","[-1, 0, 3, 4, 5]"],["to_list(sort_list(build([])))","[]"],["to_list(sort_list(build([2, 2, 1])))","[1, 2, 2]"]],
h:[`Merge sort suits lists: split at the middle (slow/fast), sort each half, merge.`],
sol:R`def sort_list(head):
    if not head or not head.next:
        return head
    slow, fast = head, head.next
    while fast and fast.next:
        slow, fast = slow.next, fast.next.next
    right = slow.next
    slow.next = None
    left, right = sort_list(head), sort_list(right)
    dummy = tail = ListNode()
    while left and right:
        if left.val <= right.val:
            tail.next, left = left, left.next
        else:
            tail.next, right = right, right.next
        tail = tail.next
    tail.next = left or right
    return dummy.next`,why:`O(n log n), O(log n) recursion. Merge sort needs no random access, which is why it beats quicksort on lists.`});
P({id:"ll14",tp:"ll",pre:"ll",t:"Intersection of two linked lists",d:"E",pr:2,lc:"intersection-of-two-linked-lists",p:`Two lists may join and share a tail. Return the first shared node, or None.`,
st:LLD+R`def get_intersection(a, b):
    pass`,setup:R`def _joined(xs, ys, shared):
    tail = build(shared)
    a, b = build(xs), build(ys)
    def attach(h):
        if not h: return tail
        cur = h
        while cur.next: cur = cur.next
        cur.next = tail
        return h
    return attach(a), attach(b), tail
def _run(xs, ys, shared):
    a, b, tail = _joined(xs, ys, shared)
    node = get_intersection(a, b)
    return node is tail and (node.val if node else None)`,
T:[["_run([4, 1], [5, 6, 1], [8, 4, 5])","8"],["_run([1, 9, 1], [3], [2, 4])","2"],["_run([2, 6, 4], [1, 5], [])","None"]],
h:[`Walk two pointers; when one reaches the end, restart it at the other list's head.`,`Both travel len(a) + len(b) steps and meet at the join (or both reach None).`],
sol:R`def get_intersection(a, b):
    p, q = a, b
    while p is not q:
        p = p.next if p else b
        q = q.next if q else a
    return p`,why:`O(m + n), O(1). Compare nodes by identity (is), not by value.`});

// ---------- BACKTRACKING ----------
P({id:"bt9",tp:"back",t:"Subsets II (with duplicates)",d:"M",pr:2,lc:"subsets-ii",p:`<code>nums</code> may contain duplicates. Return all distinct subsets.`,
sig:"subsets_with_dup(nums)",norm:"lambda v: sorted(sorted(x) for x in v)",T:[["subsets_with_dup([1, 2, 2])","[[], [1], [1, 2], [1, 2, 2], [2], [2, 2]]"],["subsets_with_dup([0])","[[], [0]]"],["subsets_with_dup([2, 2, 2])","[[], [2], [2, 2], [2, 2, 2]]"]],
h:[`Sort first so duplicates sit together.`,`At each depth, skip nums[i] if it equals nums[i - 1] and i > start.`],
sol:R`def subsets_with_dup(nums):
    nums.sort()
    out, path = [], []
    def go(start):
        out.append(path[:])
        for i in range(start, len(nums)):
            if i > start and nums[i] == nums[i - 1]:
                continue
            path.append(nums[i])
            go(i + 1)
            path.pop()
    go(0)
    return out`,why:`O(n · 2ⁿ). "Sort, then skip equal siblings" is the standard way to avoid duplicate results.`});
P({id:"bt10",tp:"back",t:"Combination sum II",d:"M",pr:2,lc:"combination-sum-ii",p:`Each number in <code>candidates</code> may be used once. Return all unique combinations that sum to <code>target</code>.`,
sig:"combination_sum2(candidates, target)",norm:"lambda v: sorted(sorted(x) for x in v)",T:[["combination_sum2([10, 1, 2, 7, 6, 1, 5], 8)","[[1, 1, 6], [1, 2, 5], [1, 7], [2, 6]]"],["combination_sum2([2, 5, 2, 1, 2], 5)","[[1, 2, 2], [5]]"],["combination_sum2([3], 2)","[]"]],
h:[`Sort; recurse with i + 1 (each used once); skip equal siblings; stop early when a candidate exceeds the remainder.`],
sol:R`def combination_sum2(candidates, target):
    candidates.sort()
    out, path = [], []
    def go(start, remain):
        if remain == 0:
            out.append(path[:])
            return
        for i in range(start, len(candidates)):
            if i > start and candidates[i] == candidates[i - 1]:
                continue
            if candidates[i] > remain:
                break
            path.append(candidates[i])
            go(i + 1, remain - candidates[i])
            path.pop()
    go(0, target)
    return out`,why:`Exponential worst case, but sorting enables both deduplication and pruning.`});
P({id:"bt11",tp:"back",t:"Palindrome partitioning",d:"M",pr:3,lc:"palindrome-partitioning",p:`Split <code>s</code> so every piece is a palindrome. Return all such partitions.`,
sig:"partition(s)",norm:"lambda v: sorted(v)",T:[["partition('aab')","[['a', 'a', 'b'], ['aa', 'b']]"],["partition('a')","[['a']]"],["partition('aba')","[['a', 'b', 'a'], ['aba']]"]],
h:[`Choose the first piece s[start:end] if it's a palindrome, then recurse on the rest.`],
sol:R`def partition(s):
    out, path = [], []
    def go(start):
        if start == len(s):
            out.append(path[:])
            return
        for end in range(start + 1, len(s) + 1):
            piece = s[start:end]
            if piece == piece[::-1]:
                path.append(piece)
                go(end)
                path.pop()
    go(0)
    return out`,why:`O(n · 2ⁿ). Follow-up: precompute an is_palindrome table with DP to avoid re-checking.`});
P({id:"bt12",tp:"back",t:"N-Queens (count solutions)",d:"H",pr:3,lc:"n-queens-ii",p:`Place n queens on an n×n board so none attack each other. Return the number of solutions.`,
sig:"total_n_queens(n)",T:[["total_n_queens(4)","2"],["total_n_queens(1)","1"],["total_n_queens(6)","4"],["total_n_queens(8)","92"]],
h:[`Place one queen per row. Track used columns, and the two diagonals by r - c and r + c.`],
sol:R`def total_n_queens(n):
    cols, d1, d2 = set(), set(), set()
    def go(r):
        if r == n:
            return 1
        count = 0
        for c in range(n):
            if c in cols or r - c in d1 or r + c in d2:
                continue
            cols.add(c); d1.add(r - c); d2.add(r + c)
            count += go(r + 1)
            cols.remove(c); d1.remove(r - c); d2.remove(r + c)
        return count
    return go(0)`,why:`Exponential, but the diagonal sets prune heavily. The r - c / r + c trick is the key insight to say out loud.`});
P({id:"bt13",tp:"back",t:"Permutations II (with duplicates)",d:"M",pr:3,lc:"permutations-ii",p:`Return all distinct permutations of <code>nums</code>, which may contain duplicates.`,
sig:"permute_unique(nums)",norm:"lambda v: sorted(v)",T:[["permute_unique([1, 1, 2])","[[1, 1, 2], [1, 2, 1], [2, 1, 1]]"],["permute_unique([1, 2, 3])","[[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]"],["permute_unique([2, 2])","[[2, 2]]"]],
h:[`Use a Counter of remaining values instead of positions: each level picks a distinct value.`],
sol:R`from collections import Counter

def permute_unique(nums):
    left = Counter(nums)
    out, path = [], []
    def go():
        if len(path) == len(nums):
            out.append(path[:])
            return
        for v in list(left):
            if left[v] == 0:
                continue
            left[v] -= 1
            path.append(v)
            go()
            path.pop()
            left[v] += 1
    go()
    return out`,why:`Choosing among distinct values (not positions) makes duplicates impossible by construction.`});

// ---------- ADVANCED ----------
P({id:"ad5",tp:"advanced",t:"Add and search words (wildcard trie)",d:"M",pr:2,lc:"design-add-and-search-words-data-structure",p:`Class <code>WordDictionary</code>: <code>add_word(word)</code> and <code>search(word)</code>, where "." in a search matches any letter.`,
st:R`class WordDictionary:
    def __init__(self):
        pass

    def add_word(self, word):
        pass

    def search(self, word):
        pass`,setup:R`def _wd():
    d = WordDictionary()
    for w in ("bad", "dad", "mad"): d.add_word(w)
    return [d.search(q) for q in ("pad", "bad", ".ad", "b..", "b.", "...", "....")]`,
T:[["_wd()","[False, True, True, True, False, True, False]","add bad, dad, mad, then search"]],
h:[`A trie of dicts. On ".", try every child recursively.`,`Mark word ends with a special key such as "$".`],
sol:R`class WordDictionary:
    def __init__(self):
        self.root = {}

    def add_word(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node["$"] = True

    def search(self, word):
        def go(node, i):
            if i == len(word):
                return "$" in node
            ch = word[i]
            if ch == ".":
                return any(go(child, i + 1) for k, child in node.items() if k != "$")
            return ch in node and go(node[ch], i + 1)
        return go(self.root, 0)`,why:`add O(L); search O(L) without wildcards, worse with many dots. Tries make prefix-shaped queries cheap.`});
P({id:"ad6",tp:"advanced",t:"Range sum with updates (Fenwick tree)",d:"M",pr:3,lc:"range-sum-query-mutable",p:`Class <code>NumArray(nums)</code> with <code>update(i, val)</code> and <code>sum_range(l, r)</code> (inclusive), both in O(log n).`,
st:R`class NumArray:
    def __init__(self, nums):
        pass

    def update(self, i, val):
        pass

    def sum_range(self, l, r):
        pass`,setup:R`def _na():
    a = NumArray([1, 3, 5])
    x = a.sum_range(0, 2); a.update(1, 2)
    b = NumArray([5, -1, 2, 7, 0, 4])
    y = b.sum_range(1, 4); b.update(3, -3)
    return [x, a.sum_range(0, 2), y, b.sum_range(1, 4), b.sum_range(0, 0)]`,
T:[["_na()","[9, 8, 8, -2, 5]","queries and updates on two arrays"]],
h:[`A Fenwick (binary indexed) tree stores partial sums; i & -i finds the lowest set bit.`,`update adds the difference; sum_range(l, r) = prefix(r) - prefix(l - 1).`],
sol:R`class NumArray:
    def __init__(self, nums):
        self.n = len(nums)
        self.nums = [0] * self.n
        self.tree = [0] * (self.n + 1)
        for i, v in enumerate(nums):
            self.update(i, v)

    def _add(self, i, delta):
        i += 1
        while i <= self.n:
            self.tree[i] += delta
            i += i & -i

    def _prefix(self, i):           # sum of nums[0..i]
        i += 1
        s = 0
        while i > 0:
            s += self.tree[i]
            i -= i & -i
        return s

    def update(self, i, val):
        self._add(i, val - self.nums[i])
        self.nums[i] = val

    def sum_range(self, l, r):
        return self._prefix(r) - (self._prefix(l - 1) if l else 0)`,why:`O(log n) each. A segment tree also works and supports min/max; a Fenwick tree is shorter for sums.`});
P({id:"ad7",tp:"advanced",t:"Word search II (trie + DFS)",d:"H",pr:3,lc:"word-search-ii",p:`Return every word from <code>words</code> that can be traced on the board through adjacent cells without reusing a cell. Adjacent means up, down, left or right, not diagonal.`,
sig:"find_words(board, words)",norm:"lambda v: sorted(v)",T:[["find_words([['o','a','a','n'],['e','t','a','e'],['i','h','k','r'],['i','f','l','v']], ['oath','pea','eat','rain'])","['eat', 'oath']"],["find_words([['a','b'],['c','d']], ['abcb'])","[]"],["find_words([['a','b'],['c','d']], ['ab', 'abdc', 'ad'])","['ab', 'abdc']"]],
h:[`Put all words in a trie. DFS from each cell, following trie edges, so all words are searched at once.`,`Store the full word at its end node; remove it once found to avoid duplicates.`],
sol:R`def find_words(board, words):
    root = {}
    for w in words:
        node = root
        for ch in w:
            node = node.setdefault(ch, {})
        node["$"] = w
    rows, cols, found = len(board), len(board[0]), []
    def dfs(r, c, node):
        ch = board[r][c]
        nxt = node.get(ch)
        if not nxt:
            return
        if "$" in nxt:
            found.append(nxt.pop("$"))
        board[r][c] = "#"
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols and board[nr][nc] != "#":
                dfs(nr, nc, nxt)
        board[r][c] = ch
    for r in range(rows):
        for c in range(cols):
            dfs(r, c, root)
    return found`,why:`Much faster than running word search once per word: the trie shares prefixes across all words.`});
P({id:"ad8",tp:"advanced",t:"Satisfiability of equality equations",d:"M",pr:3,lc:"satisfiability-of-equality-equations",p:`Equations look like "a==b" or "a!=b" (single lowercase letters). Return True if variables can be assigned so all hold.`,
sig:"equations_possible(eqs)",T:[["equations_possible(['a==b', 'b!=a'])","False"],["equations_possible(['b==a', 'a==b'])","True"],["equations_possible(['a==b', 'b==c', 'a==c'])","True"],["equations_possible(['a==b', 'b!=c', 'c==a'])","False"],["equations_possible(['c==c', 'b==d', 'x!=z'])","True"]],
h:[`First union all "==" pairs. Then check every "!=" pair is in different groups.`],
sol:R`def equations_possible(eqs):
    parent = {}
    def find(x):
        parent.setdefault(x, x)
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    for e in eqs:
        if e[1] == "=":
            parent[find(e[0])] = find(e[3])
    return all(find(e[0]) != find(e[3]) for e in eqs if e[1] == "!")`,why:`Near O(n). Two passes: build groups from equalities, then validate inequalities.`});
P({id:"ad9",tp:"advanced",t:"Count smaller numbers after self",d:"H",pr:4,lc:"count-of-smaller-numbers-after-self",p:`For each index i, count how many elements to its right are smaller than nums[i].`,
sig:"count_smaller(nums)",T:[["count_smaller([5, 2, 6, 1])","[2, 1, 1, 0]"],["count_smaller([-1])","[0]"],["count_smaller([-1, -1])","[0, 0]"],["count_smaller([3, 2, 2, 6, 1])","[3, 1, 1, 1, 0]"]],
h:[`Walk from right to left, inserting values into a structure that counts "how many seen so far are smaller".`,`Compress values to ranks, then use a Fenwick tree: query(rank - 1), then add(rank).`],
sol:R`def count_smaller(nums):
    ranks = {v: i + 1 for i, v in enumerate(sorted(set(nums)))}
    tree = [0] * (len(ranks) + 1)
    def add(i):
        while i < len(tree):
            tree[i] += 1
            i += i & -i
    def query(i):
        s = 0
        while i > 0:
            s += tree[i]
            i -= i & -i
        return s
    out = []
    for v in reversed(nums):
        out.append(query(ranks[v] - 1))
        add(ranks[v])
    return out[::-1]`,why:`O(n log n). Merge sort with index tracking also works. Brute force O(n²) is the starting point to mention.`});

// ---------- MATHS ----------
P({id:"mb8",tp:"math",t:"Happy number",d:"E",pr:2,lc:"happy-number",p:`Replace n by the sum of the squares of its digits repeatedly. n is happy if this reaches 1. Return True or False.`,
sig:"is_happy(n)",T:[["is_happy(19)","True"],["is_happy(2)","False"],["is_happy(1)","True"],["is_happy(7)","True"]],
h:[`Unhappy numbers loop forever. Detect the cycle with a set (or slow/fast pointers).`],
sol:R`def is_happy(n):
    seen = set()
    while n != 1 and n not in seen:
        seen.add(n)
        n = sum(int(d) ** 2 for d in str(n))
    return n == 1`,why:`Cycle detection on a sequence: the same idea as linked list cycle. Floyd's algorithm gives O(1) space.`});
P({id:"mb9",tp:"math",t:"Counting bits",d:"E",pr:2,lc:"counting-bits",p:`Return a list where entry i is the number of 1 bits in i, for 0 ≤ i ≤ n.`,
sig:"count_bits(n)",T:[["count_bits(2)","[0, 1, 1]"],["count_bits(5)","[0, 1, 1, 2, 1, 2]"],["count_bits(0)","[0]"]],
h:[`bits[i] = bits[i >> 1] + (i & 1): drop the last bit, then add it back.`],
sol:R`def count_bits(n):
    bits = [0] * (n + 1)
    for i in range(1, n + 1):
        bits[i] = bits[i >> 1] + (i & 1)
    return bits`,why:`O(n): a tiny DP over bit patterns. bin(i).count("1") is O(n log n) and fine to mention first.`});
P({id:"mb10",tp:"math",t:"Integer to Roman",d:"M",pr:3,lc:"integer-to-roman",p:`Convert 1 ≤ num ≤ 3999 to a Roman numeral.`,
sig:"int_to_roman(num)",T:[["int_to_roman(3)","'III'"],["int_to_roman(58)","'LVIII'"],["int_to_roman(1994)","'MCMXCIV'"],["int_to_roman(3999)","'MMMCMXCIX'"]],
h:[`Greedy with a table that includes the subtractive pairs (900 CM, 400 CD, 90 XC, 40 XL, 9 IX, 4 IV).`],
sol:R`def int_to_roman(num):
    table = [(1000, "M"), (900, "CM"), (500, "D"), (400, "CD"), (100, "C"), (90, "XC"),
             (50, "L"), (40, "XL"), (10, "X"), (9, "IX"), (5, "V"), (4, "IV"), (1, "I")]
    out = []
    for value, sym in table:
        count, num = divmod(num, value)
        out.append(sym * count)
    return "".join(out)`,why:`O(1) (bounded input). Putting the special cases in the table keeps the logic trivial.`});
P({id:"mb11",tp:"math",t:"Factorial trailing zeroes",d:"M",pr:3,lc:"factorial-trailing-zeroes",p:`Return how many trailing zeros n! has, without computing n!.`,
sig:"trailing_zeroes(n)",T:[["trailing_zeroes(3)","0"],["trailing_zeroes(5)","1"],["trailing_zeroes(25)","6"],["trailing_zeroes(100)","24"],["trailing_zeroes(0)","0"]],
h:[`Each zero comes from 2 × 5, and 2s are plentiful, so count the 5s.`,`Numbers like 25 contribute two 5s: add n // 5 + n // 25 + n // 125 + …`],
sol:R`def trailing_zeroes(n):
    count = 0
    while n:
        n //= 5
        count += n
    return count`,why:`O(log n). Reasoning about prime factors avoids enormous numbers.`});
}
