// ==== dsa.ll ====
HZ("xb21",
"Each node has a <code>next</code> pointer; changing pointers in the wrong order loses the rest of the list. Fast and slow pointers find the middle. A dummy node before the head means the first node can be removed like any other.",
"Reversal: remember <code>cur.next</code>, point cur back at prev, then move both one step forward (cur goes to the saved node). The middle loop runs while fast can take two steps. Removal looks one node ahead from a cursor that starts at the dummy, and only moves when nothing was removed.",
"Blanks: <code>next</code>; <code>prev</code>; <code>nxt</code>; <code>next</code>; <code>dummy</code>.");
HZ("ll1",
"In-place reversal with prev, cur and a saved next pointer.",
"Flip one arrow at a time, but save cur.next first, or you lose the rest of the list.",
"prev = None, cur = head; while cur: nxt = cur.next; cur.next = prev; prev = cur; cur = nxt. Return prev.");
HZ("ll4",
"Fast and slow pointers.",
"When fast has moved twice as far as slow and reaches the end, slow is at the middle (the second middle for even lengths with this loop condition).",
"slow = fast = head; while fast and fast.next: slow = slow.next; fast = fast.next.next. Return slow.");
HZ("bdsa-ll-1",
"Walking a linked list: follow <code>.next</code> until <code>None</code>.",
"Each step visits one node, so count the steps.",
"n = 0; while head: n += 1; head = head.next. Return n.");
HZ("ll14",
"Two pointers that switch lists when they reach the end.",
"Pointer p walks A then B; pointer q walks B then A. Both travel len(A) + len(B), so they line up and meet at the first shared node, or both reach None together.",
"p, q = a, b; while p is not q: p = p.next if p else b; q = q.next if q else a. Return p.");
HZ("bdsa-ll-2",
"In-place reversal with three pointers: prev, cur and a saved next.",
"For each node: remember the rest of the list, point the node back at prev, then step both pointers forward. At the end prev is the new head.",
"prev, cur = None, head; while cur: nxt = cur.next; cur.next = prev; prev, cur = cur, nxt. Return prev.");
HZ("ll3",
"Floyd's fast and slow pointers.",
"In a list without a cycle, fast reaches None. In a cycle, fast gains one step per round on slow, so it must land on slow.",
"slow = fast = head; while fast and fast.next: move slow 1 and fast 2; if slow is fast, return True. Return False.");
HZ("ll7",
"Pointer rewiring on a sorted list: duplicates sit next to each other.",
"If the next node has the same value, skip it by pointing past it; only move forward when the next value is different.",
"cur = head; while cur and cur.next: if equal, cur.next = cur.next.next; else cur = cur.next. Return head.");
HZ("ll9",
"A dummy head so that removing the first node is no special case.",
"Look one node ahead: if cur.next has the value, unlink it (and don't move, because the new next must be checked too); otherwise move forward.",
"dummy → head; cur = dummy; while cur.next: if cur.next.val == val, cur.next = cur.next.next; else cur = cur.next. Return dummy.next.");
HZ("ll2",
"A dummy head and a tail pointer to build the merged list; two pointers into the inputs.",
"Repeatedly attach the smaller front node and advance that list. When one list runs out, attach the rest of the other as it is.",
"dummy = tail = ListNode(); while l1 and l2: attach the smaller, advance it and tail; tail.next = l1 or l2. Return dummy.next.");
HZ("ll5",
"Two pointers with a fixed gap, and a dummy head (the head itself might be removed).",
"If fast starts n nodes ahead of slow, then when fast reaches the last node, slow is just before the node to remove.",
"dummy → head; slow = fast = dummy; move fast n times; move both until fast.next is None; slow.next = slow.next.next. Return dummy.next.");
HZ("ll10",
"Two chains built in place: one for odd positions, one for even, joined at the end.",
"Each odd node should point to the node after the next even one, and each even node to the node after the next odd one. Remember where the even chain starts.",
"odd = head, even = head.next, even_head = even; while even and even.next: odd.next = even.next; odd = odd.next; even.next = odd.next; even = even.next. odd.next = even_head.");
HZ("ll8",
"Column addition with a carry, building the result with a dummy head.",
"The digits are already least significant first, so walk both lists together, adding digit + digit + carry; keep going while either list or the carry remains.",
"dummy = tail; carry = 0; while l1 or l2 or carry: total = carry + available digits; carry, digit = divmod(total, 10); append a node with digit. Return dummy.next.");
HZ("ll12",
"Three linked-list basics combined: find the middle, reverse the second half, merge two lists alternately.",
"L0 → Ln → L1 → Ln−1… is the first half interleaved with the reversed second half.",
"Find the middle with slow/fast; cut after slow and reverse the rest; then alternately link one node from the first half and one from the reversed half.");
HZ("ll11",
"The list's length, k % n, and turning the list into a ring and cutting it.",
"Rotating right by k makes the node n − k from the start the new head. Joining the tail to the head and breaking the ring just before that node does it.",
"Find n and the tail; k %= n (return head if 0); tail.next = head; walk n − k − 1 steps to new_tail; new_head = new_tail.next; new_tail.next = None. Return new_head.");
HZ("ll13",
"Merge sort on a linked list: split at the middle (slow/fast), sort each half recursively, merge two sorted lists.",
"Splitting is O(n) with fast/slow pointers, merging is O(n) with a dummy head, and there are log n levels, so O(n log n).",
"Base case: 0 or 1 node. Find the middle (fast starts at head.next so slow stops before the middle); cut; sort both halves; merge them with a dummy tail.");
HZ("ll6",
"Copy the values into a list and compare with its reverse (or reverse the second half for O(1) memory).",
"A palindrome reads the same forwards and backwards, which is easy to check on a Python list.",
"Walk the list collecting values; return vals == vals[::-1].");
HZ("bdsa-ll-3",
"Fast and slow pointers find the middle; the given reverse flips the second half.",
"After reversing from the middle, walking from the head and from the reversed half compares the list's first half with its second half backwards.",
"Move slow one and fast two until fast ends; b = reverse(slow); compare a = head and b node by node while b; any mismatch → False. Return True.");
HZ("lx24",
"Reversing a section of a linked list in place, with a dummy head and a pointer to the node before each group.",
"For each group: first check that k nodes exist (otherwise stop). Reverse those k nodes, pointing the group's old first node at the node after the group, then link the node before the group to the group's new first node (the old k-th).",
"dummy → head; group_prev = dummy; loop: walk k steps to find kth (return dummy.next if you run out); reverse from group_prev.next up to kth.next; reconnect; group_prev = the old first node of the group.");
// ==== dsa.recursion ====
HZ("xb22",
"A recursive function needs a base case and a step that calls itself on a smaller input. Fast power halves n; nested lists are flattened by flattening each inner list; subsets of a list are built from the subsets of the list without its first item.",
"For odd n, n // 2 + n // 2 is n − 1, so one factor of x is missing. A nested list is flattened by calling the same function on it and extending the output. The only subset of an empty list is the empty list; every subset of a either skips a[0] (those are <code>rest</code>) or includes it (each of <code>rest</code> with a[0] added).",
"Blanks: <code>1</code>; <code>x</code>; <code>flatten</code>; <code>[]</code>; <code>rest</code>.");
HZ("bdsa-recursion-1",
"Divide and conquer on the exponent: x^n = (x^(n/2))² for even n.",
"Compute the half power once and reuse it; an odd n needs one more factor of x. The recursion depth is about log₂ n.",
"If n == 0 return 1; half = power(x, n // 2); return half * half, times x if n is odd.");
HZ("bdsa-recursion-2",
"Recursion on a nested structure; <code>isinstance(item, list)</code>.",
"A list's flat form is the flat forms of its items joined in order; a non-list item is its own flat form.",
"out = []; for item: if it's a list, out.extend(flatten(item)); else out.append(item). Return out.");
HZ("zm17",
"Recursion on nested lists: <code>isinstance(x, list)</code> tells you when to recurse.",
"Flattening: a value is added as it is; a list is flattened by the same function and its result is appended. Depth: a list is one deeper than its deepest inner list (and depth 1 if it has none).",
"flatten: loop, extend with flatten(x) for lists, append otherwise. depth: return 1 + max(depth of each inner list, default 0).");
HZ("bt1",
"x^n = (x^(n/2))² for even n, with one extra factor of x for odd n, so each call halves n: O(log n). A negative power is 1 over the positive power.",
"Handle negative n first by inverting. Then recurse on n // 2 once, square the result, and multiply by x once more if n is odd. The base case is n = 0, which gives 1.",
"If n < 0 return 1 / my_pow(x, −n). If n is 0 return 1.0. Compute half = my_pow(x, n // 2); return half × half, times x if n is odd.");
HZ("bdsa-recursion-3",
"Include/exclude recursion: every item is either in the subset or not.",
"A helper walks the items by index carrying the chosen items; at the end of the list one complete subset is ready. Two branches per item give 2ⁿ subsets.",
"go(i, chosen): if i == len(a), record chosen; else go(i + 1, chosen + [a[i]]) and go(i + 1, chosen). Start with go(0, []) and return the sorted results.");
HZ("lx25",
"Backtracking over the positions between digits, carrying the value so far and the last operand; no leading zeros.",
"* binds tighter than + and −. If you remember the last term added (last), then appending \"* n\" changes the value to value − last + last × n, and the new last is last × n. Plus and minus set last to +n or −n.",
"go(i, expr, value, last): at the end, record expr if value == target. Otherwise take each number s = num[i:j] (stop if it has a leading zero); at i = 0 just start with it; else recurse with +, − and * updating value and last. Return the sorted results.");
// ==== dsa.sort ====
HZ("xb23",
"Merge sort splits, sorts both halves and merges them; a merge is stable when ties are taken from the left half. Insertion sort slides an item left while the item before it is bigger, all the way to index 0 if needed.",
"On equal keys the left item came first in the input, so the comparison must take the left item when keys are equal. After the merge loop either half can have leftovers, so both must be appended. The insertion loop must keep going while j ≥ 0, otherwise nothing is ever placed before index 1.",
"Use <code>&lt;=</code> in the merge comparison; return <code>out + left[i:] + right[j:]</code>; loop <code>while j &gt;= 0 and a[j] &gt; item</code>.");
HZ("bdsa-sort-1",
"Two pointers, one per sorted list.",
"Take the smaller front item each time; on a tie take from a first, which keeps the merge stable. When one list runs out, the rest of the other is already sorted.",
"i = j = 0; while both have items, append the smaller (a on ties) and advance it; return out + a[i:] + b[j:].");
HZ("lx2",
"Insertion sort: grow a sorted prefix by sliding each new item left past bigger items.",
"Every time a bigger item moves one place right to make room, that's one shift; the item is then dropped into the gap. Copy the input first.",
"a = copy; for i from 1: key = a[i]; j = i − 1; while j ≥ 0 and a[j] &gt; key: a[j + 1] = a[j], j −= 1, shifts += 1; a[j + 1] = key. Return (a, shifts).");
HZ("so1",
"Dutch national flag partition with three pointers: low, mid, high.",
"Before low everything is 0, between low and mid is 1, after high is 2. A 0 at mid swaps to low; a 2 swaps to high, and mid stays because the swapped-in value hasn't been checked.",
"While mid ≤ high: 0 → swap(low, mid), low += 1, mid += 1; 1 → mid += 1; 2 → swap(mid, high), high −= 1.");
HZ("bdsa-sort-2",
"Merge sort: recursion plus the given merge.",
"Lists of length 0 or 1 are sorted. Otherwise sort both halves recursively and merge them.",
"If len(a) ≤ 1 return a copy; mid = len // 2; return merge(merge_sort(a[:mid]), merge_sort(a[mid:])).");
HZ("bdsa-sort-3",
"Counting with a dict and sorting with a tuple key.",
"\"Most frequent first, then by value\" is the key (−count, value). Every copy of a value has the same key, so copies stay together.",
"Count the values; return sorted(a, key=lambda x: (−count[x], x)).");
HZ("so4",
"Quicksort: pick a pivot, partition into smaller, equal and larger, sort the parts recursively.",
"Equal items go in their own group, so they are never sorted again; this also handles duplicates. A middle pivot avoids the worst case on sorted input.",
"If len ≤ 1 return; pivot = middle item; build less, equal, greater with comprehensions; return quick_sort(less) + equal + quick_sort(greater).");
HZ("so2",
"Merge sort: split in half, sort each half recursively, merge two sorted lists.",
"A list of 0 or 1 items is already sorted. Merging two sorted halves with two pointers is O(n), and there are log n levels.",
"If len ≤ 1 return it; sort nums[:mid] and nums[mid:]; merge by repeatedly taking the smaller front item; append the leftovers.");
HZ("lx26",
"The pigeonhole principle and bucket sort: with n numbers spread over [lo, hi], some gap is at least (hi − lo)/(n − 1).",
"Make buckets of width size = max(1, (hi − lo) // (n − 1)). The largest gap can't be inside a bucket (that gap is smaller than the guaranteed one), so it's between one bucket's max and the next non-empty bucket's min. Only each bucket's min and max matter.",
"Handle n &lt; 2 and lo == hi; put each x in bucket (x − lo) // size keeping (min, max); walk the buckets in order, best = max(best, this min − previous max).");
// ==== dsa.bsearch ====
HZ("xb24",
"Binary search keeps a range that still contains the answer and halves it. The \"first index where a condition is true\" template uses a half-open range [lo, hi) and stops when lo == hi. Binary search on the answer applies the same template to possible speeds with a yes/no check.",
"In lower_bound, a[mid] &lt; x means mid and everything before it are too small, so lo moves past mid; otherwise mid might be the first good index, so hi moves to mid (not past it). Values ≤ hi_v are exactly those before lower_bound(a, hi_v + 1) for integers. A speed is good when its total hours are at most h, and any faster speed is good too.",
"Blanks: <code>len(a)</code>; <code>mid + 1</code>; <code>mid</code>; <code>hi_v + 1</code>; <code>&lt;=</code>.");
HZ("bs1",
"Classic binary search on a sorted list with a closed range [lo, hi].",
"Compare the middle with the target: equal → found; smaller → the target can only be to the right; bigger → to the left.",
"lo, hi = 0, n − 1; while lo ≤ hi: mid; return mid on a match; lo = mid + 1 or hi = mid − 1. Return −1.");
HZ("bdsa-bsearch-1",
"The half-open binary search template over [lo, hi).",
"If a[mid] &lt; x, mid and everything before it are too small (lo = mid + 1); otherwise mid could be the answer (hi = mid). When lo == hi, that's the first index with a[i] ≥ x.",
"lo, hi = 0, len(a); while lo &lt; hi: mid = (lo + hi) // 2; move lo or hi as above. Return lo.");
HZ("bdsa-bsearch-2",
"Two lower bounds give a count: the number of values in a range of a sorted list.",
"Values ≥ lo start at lower_bound(a, lo). Values ≤ hi end before lower_bound(a, hi + 1) for integers. The difference is how many lie between.",
"Return lower_bound(a, hi + 1) − lower_bound(a, lo).");
HZ("bs6",
"Binary search on the answer: mid × mid ≤ x is true up to ⌊√x⌋ and false after.",
"Search the range 0..x for the largest mid whose square is at most x, remembering the best one found.",
"lo, hi = 0, x; while lo ≤ hi: mid; if mid² ≤ x: ans = mid, lo = mid + 1; else hi = mid − 1. Return ans.");
HZ("bs2",
"Binary search; when the target is missing, lo ends at its insert position.",
"When the loop ends, every index below lo holds a smaller value and every index from lo holds a bigger one, so lo is where the target belongs.",
"Standard search returning mid on a match; after the loop return lo. (Same as bisect_left.)");
HZ("bs9",
"Binary search on a slope: compare nums[mid] with nums[mid + 1].",
"If the next value is bigger, you're on a rising slope, and a peak must exist to the right (the edge counts as −∞). Otherwise a peak is at mid or to its left.",
"lo, hi = 0, n − 1; while lo &lt; hi: mid; if nums[mid] &lt; nums[mid + 1]: lo = mid + 1 else hi = mid. Return lo.");
HZ("bs5",
"Binary search comparing the middle with the right end.",
"If nums[mid] &gt; nums[hi], the drop (and the minimum) is to the right of mid; otherwise the minimum is at mid or to its left.",
"lo, hi = 0, n − 1; while lo &lt; hi: mid; if nums[mid] &gt; nums[hi]: lo = mid + 1 else hi = mid. Return nums[lo].");
HZ("bs8",
"Binary search on the answer (the speed) with a monotonic check.",
"At speed k a pile p takes ⌈p / k⌉ hours, so the total hours only go down as k grows. Find the smallest k whose total fits in h. The range is 1..max(piles).",
"lo, hi = 1, max(piles); while lo &lt; hi: k = mid; hours = sum((p + k − 1) // k); if hours ≤ h: hi = k else lo = k + 1. Return lo.");
HZ("bs11",
"Binary search on pairs: before the single element, pairs start at even indexes; after it, at odd ones.",
"Look at an even index mid (subtract 1 if mid is odd). If nums[mid] == nums[mid + 1], the pairs are still aligned and the single one is to the right; otherwise it's at mid or to the left.",
"lo, hi = 0, n − 1; while lo &lt; hi: mid (made even); if nums[mid] == nums[mid + 1]: lo = mid + 2 else hi = mid. Return nums[lo].");
HZ("bs7",
"Treat the matrix as one sorted list of rows × cols items.",
"Index k in that list is row k // cols, column k % cols, so a normal binary search works without building the list.",
"lo, hi = 0, rows × cols − 1; while lo ≤ hi: mid; val = matrix[mid // cols][mid % cols]; compare and move. Return False if not found.");
HZ("bdsa-bsearch-3",
"Binary search on the answer with a greedy feasibility check.",
"A capacity works if loading greedily in order needs at most days trucks, and any bigger capacity works too. The answer lies between max(weights) (each parcel must fit) and sum(weights).",
"fits(cap): count trucks, starting a new one when the next parcel won't fit. Search lo = max, hi = sum: if fits(mid), hi = mid, else lo = mid + 1. Return lo.");
HZ("bs3",
"Two binary searches: one for the first occurrence, one for the last.",
"When you find the target, record it and keep searching: to the left for the first one, to the right for the last one.",
"find(go_left): normal search, but on a match set ans = mid and move hi = mid − 1 (or lo = mid + 1). Return [find(True), find(False)].");
HZ("bs4",
"Binary search where at least one half (lo..mid or mid..hi) is always sorted.",
"Find the sorted half by comparing nums[lo] with nums[mid]. If the target lies inside that half's range, search there; otherwise search the other half.",
"While lo ≤ hi: match → return mid; if nums[lo] ≤ nums[mid]: target in [nums[lo], nums[mid]) → hi = mid − 1 else lo = mid + 1; else: target in (nums[mid], nums[hi]] → lo = mid + 1 else hi = mid − 1.");
HZ("bs10",
"Binary search on the answer with a greedy check of how many days a capacity needs.",
"Bigger capacity never needs more days, so the check is monotonic. The capacity must be at least the heaviest package and never needs more than the total.",
"days_needed(cap): fill each day in order, starting a new day when the next package won't fit. Search lo = max(weights), hi = sum(weights) for the smallest cap with days_needed ≤ days.");
HZ("bs12",
"Per key, timestamps arrive in increasing order, so each key's list is sorted; <code>bisect_right</code> finds the latest timestamp ≤ t.",
"Keep two parallel lists per key (times and values). bisect_right(times, t) − 1 is the index of the last time ≤ t; −1 means nothing that early.",
"set: append the timestamp and value. get: i = bisect_right(times[key], t) − 1; return values[key][i] if i ≥ 0 else \"\".");
HZ("bs13",
"Binary search on how many items to take from the shorter array to form the left half of the merged order.",
"If you take i from a and j = half − i from b, the split is correct when a_left ≤ b_right and b_left ≤ a_right. If a_left is too big, take fewer from a; if b_left is too big, take more. Use ±infinity at the edges.",
"Make a the shorter array; half = (m + n + 1) // 2; binary search i in [0, m]; once the split is valid, the median is max(a_left, b_left) for odd totals, else the average of that and min(a_right, b_right).");
// ==== dsa.monostack ====
HZ("xb19",
"A monotonic stack keeps the items still waiting for an answer; a new item pops every item it answers. Storing indexes gives both the value (look it up) and distances.",
"In <code>wait_days</code> the stack holds days still waiting for a warmer one; today pops each colder waiting day j and its wait is i − j, then today waits too. In <code>largest_rect</code> a bar is popped when a bar no taller arrives; its rectangle spans from just after the bar below it on the stack (or from 0 if the stack is empty) up to i − 1.",
"Blanks: <code>&lt;</code>; <code>pop</code>; <code>i - j</code>; <code>i</code>; <code>0</code>.");
HZ("lk3",
"A monotonic stack: each new value pops every smaller value from the top before being pushed.",
"Trace it: 5 → [5]; 2 → [5, 2]; 8 pops 2 and 5 → [8]; 1 → [8, 1].",
"The printed stack is [8, 1], so return [8, 1].");
HZ("bdsa-monostack-1",
"A monotonic stack of indexes still waiting for a bigger value.",
"A new value answers every waiting index whose value is smaller (pop them, set their answer); then it waits itself. Unanswered indexes keep −1.",
"out = [−1] * n; for (i, x): while stack and a[top] &lt; x: out[pop()] = x; push i. Return out.");
HZ("sk3",
"Next greater element with a monotonic stack over nums2, stored in a dict.",
"nums1's values all appear in nums2, so compute each nums2 value's next greater once and look them up.",
"nxt = {}; for x in nums2: while stack and top &lt; x: nxt[pop()] = x; push x. Return [nxt.get(x, −1) for x in nums1].");
HZ("bdsa-monostack-2",
"The same stack of waiting indexes; the answer is a distance, so indexes are essential.",
"When day i pops day j (because it's warmer), day j waited i − j days.",
"out = [0] * n; for (i, x): while stack and t[top] &lt; x: j = pop(), out[j] = i − j; push i. Return out.");
HZ("lk4",
"A stack of indexes still waiting for a bigger number to their right.",
"Each new number answers all waiting indexes with smaller values; then it waits too. Anything still waiting at the end has no answer (−1).",
"ans = [−1] * n; for (i, x): while st and nums[st[-1]] &lt; x: ans[st.pop()] = x; st.append(i).");
HZ("sk1",
"A monotonic stack of indexes whose temperatures are decreasing (days still waiting).",
"Today pops every waiting day that is colder; for each, the wait is today's index minus theirs.",
"out = [0] * n; for (i, t): while stack and temps[top] &lt; t: j = pop(), out[j] = i − j; push i.");
HZ("lk8",
"A monotonic stack of indexes with increasing heights, plus a height-0 sentinel at the end.",
"When bar i is lower than the top, the top bar's rectangle can't go further right. Its left edge is just after the bar now below it on the stack (or 0 if the stack is empty), so width = i − left.",
"For (i, h) over heights + [0]: while stack and heights[top] ≥ h: pop top, left = new top + 1 (or 0), best = max(best, height × (i − left)); push i.");
HZ("bdsa-monostack-3",
"A stack of (start index, height) with increasing heights, and a 0 sentinel at the end.",
"When a lower bar arrives, each taller bar on the stack can't extend further right; its rectangle runs from its start to i − 1. The new bar can extend left to the start of the last bar it popped.",
"For (i, x) over h + [0]: start = i; while top height ≥ x: pop (j, height), best = max(best, height × (i − j)), start = j; push (start, x). Return best.");
HZ("lt6",
"Two pointers from both ends with the highest wall seen from each side (or a monotonic stack).",
"Water above a cell is min(max to its left, max to its right) − its height. If the left wall is lower than the right one, the left side's max is the limiting one, so the left cell can be settled now.",
"L, R at the ends; while L &lt; R: if height[L] &lt; height[R], update left_max, add left_max − height[L], L += 1; else the same on the right. Return water.");
// ==== dsa.tree ====
HZ("xb25",
"Tree recursion: answer for None, ask both children, combine. BFS with a queue visits level by level. A DFS can return one value (the height) while updating another (the best path) on the side.",
"An empty subtree has height 0, and a node adds 1 to its taller child. Processing exactly as many nodes as the queue holds when the round starts gives one level. The longest path that turns at a node has length (height of left) + (height of right) in edges.",
"Blanks: <code>0</code>; <code>right</code>; <code>len(q)</code>; <code>l + r</code>.");
HZ("tr1",
"Recursive depth: None has depth 0.",
"A node's depth is one more than its deeper subtree.",
"Return 0 for None, otherwise 1 + max(depth of left, depth of right).");
HZ("tr2",
"Recursion that changes the tree: swap the two children at every node.",
"Invert both subtrees and attach them on the opposite sides.",
"If root: root.left, root.right = invert(root.right), invert(root.left). Return root.");
HZ("bdsa-tree-1",
"Tree recursion: an empty tree has height 0, and a node is one taller than its taller child.",
"Ask both children for their height and combine.",
"If root is None return 0; return 1 + max(height(left), height(right)).");
HZ("tr3",
"Recursion on two trees at once.",
"Two trees are equal when both are empty, or both roots have the same value and the left subtrees are equal and the right subtrees are equal.",
"Both None → True; one None or different values → False; else return same(p.left, q.left) and same(p.right, q.right).");
HZ("tr7",
"Recursion that passes the remaining target down to the children.",
"Subtract the node's value on the way down. Only at a leaf (no children) do you check whether the remainder matches.",
"None → False; leaf → root.val == target; else recurse on both children with target − root.val and return either.");
HZ("tr4",
"Compare the tree with its own mirror using a two-node recursion.",
"Two subtrees mirror each other when their roots match, the outside pair (a.left, b.right) mirrors and the inside pair (a.right, b.left) mirrors.",
"mirror(a, b): both None → True; one None or values differ → False; else mirror(a.left, b.right) and mirror(a.right, b.left). Call it on the root's children.");
HZ("tr13",
"Bottom-up height computation that also reports imbalance (−1 as a signal).",
"Computing heights from the bottom lets every node check |left − right| ≤ 1 in O(1), so the whole check is O(n). Once a subtree is unbalanced, pass −1 up.",
"height(node): None → 0; l, r = children; if either is −1 or |l − r| &gt; 1, return −1; else 1 + max(l, r). Balanced if the root's result isn't −1.");
HZ("tr6",
"Inorder traversal: left subtree, node, right subtree.",
"A small recursive helper appends values to one shared list in that order.",
"visit(node): if node: visit(left), append node.val, visit(right). Return the list. (Iteratively: a stack, going left as far as possible.)");
HZ("tr8",
"One DFS returning heights and updating a best path length.",
"The longest path that turns at a node is left height + right height (edges). Keep the best over all nodes.",
"height(node): None → 0; l, r = heights of children; best = max(best, l + r); return 1 + max(l, r).");
HZ("bdsa-tree-2",
"BFS with a deque, one level per round.",
"At the start of each round the queue holds one whole level; summing exactly len(queue) nodes gives that level's sum while their children join the queue.",
"If empty return []; q = deque([root]); while q: s = 0; for _ in range(len(q)): pop, add the value, push the children; append s.");
HZ("bdsa-tree-3",
"A DFS that returns the height and updates a best-so-far diameter.",
"The longest path that turns at a node uses the left height plus the right height (in edges). Every node is visited once.",
"best = 0; h(node): None → 0; l, r = h(left), h(right); best = max(best, l + r); return 1 + max(l, r). Call h(root), return best.");
HZ("tr12",
"BFS level by level: the right side view is the last node of each level.",
"Process exactly one level per round, left child before right child; the last value seen in a round is the rightmost.",
"For each level: loop len(q) times, popping and pushing children, remember the last value; append it.");
HZ("tr5",
"BFS with a deque, taking len(queue) nodes per round.",
"Each round empties exactly the current level while adding the next one, so the values collected in a round form one level.",
"If empty return []; while q: level = []; for _ in range(len(q)): pop, record, push children; append level.");
HZ("lx27",
"Greedy post-order DFS where each node reports a state to its parent: 0 = needs watching, 1 = has a camera, 2 = watched without a camera.",
"Place cameras as high as possible: leaves never get one; a node gets a camera only if a child needs watching. A child with a camera means this node is watched. None counts as watched, so leaves report \"needs watching\".",
"dfs(None) = 2; l, r = children; if either is 0: count += 1, return 1; if either is 1: return 2; else return 0. If the root returns 0, add one camera.");
// ==== dsa.bst ====
HZ("xb26",
"The BST rule: everything in the left subtree is smaller than the node and everything in the right subtree is bigger. Insert and search follow one path down; validation passes the allowed range (low, high) down to each subtree.",
"Insert must attach the new right subtree to <code>root.right</code>. Search goes left when v is smaller than the node. When validating, going left tightens the upper bound to the node's value, and going right tightens the lower bound to it; keeping (low, high) for the right side lets values smaller than an ancestor slip through.",
"Assign <code>root.right = insert(root.right, v)</code>; walk <code>root.left if v &lt; root.val else root.right</code>; recurse right with <code>is_valid(root.right, root.val, high)</code>.");
HZ("tr14",
"BST search: compare and move left or right.",
"Each comparison discards a whole subtree, so the walk is O(h).",
"While root and root.val != val: root = root.left if val &lt; root.val else root.right. Return root (the subtree, or None).");
HZ("bdsa-bst-1",
"Recursive BST insert: compare and go left or right until an empty spot.",
"An empty subtree is replaced by the new node; otherwise insert into the correct side and reattach the result.",
"None → TreeNode(v); if v &lt; root.val: root.left = insert(root.left, v) else root.right = insert(root.right, v). Return root.");
HZ("bdsa-bst-2",
"Repeated inserts build a BST; searching follows one path with a loop.",
"Insert values one by one starting from an empty tree. To search, move left or right by comparing until you find v or fall off the tree.",
"from_values: root = None; for v: root = insert(root, v). contains: while root: equal → True; root = left if v &lt; root.val else right. Return False.");
HZ("tr9",
"Validation with bounds passed down the tree.",
"Every node must lie strictly between the bounds set by its ancestors: going left tightens the upper bound, going right tightens the lower bound.",
"ok(node, low, high): None → True; if not low &lt; val &lt; high → False; return ok(left, low, val) and ok(right, val, high). Start with (−inf, inf).");
HZ("tr15",
"Recursive BST insert: the new value always ends up as a leaf.",
"Walk the side the value belongs on; when you reach None, that's where the new node goes. Reassigning the child on the way back keeps the links right.",
"None → TreeNode(val); smaller → root.left = insert(root.left, val); else root.right = insert(root.right, val). Return root.");
HZ("tr10",
"The BST ordering tells you which side both nodes are on.",
"If p and q are both smaller than the node, their LCA is in the left subtree; both bigger, in the right; otherwise the node splits them (or is one of them), so it's the LCA.",
"node = root; loop: both smaller → node = left; both bigger → node = right; else return node.");
HZ("tr11",
"Inorder traversal of a BST gives sorted values; stop at the k-th.",
"An explicit stack lets you stop early instead of collecting every value.",
"Push lefts; pop a node; decrement k; if it hits 0 return the value; move to the right child; repeat.");
HZ("bdsa-bst-3",
"Iterative inorder traversal with an explicit stack visits a BST's values in sorted order.",
"Go left as far as possible pushing nodes; pop one (that's the next smallest), count it, then continue with its right subtree.",
"stack, node = [], root; while stack or node: push lefts; node = pop; k −= 1; if k == 0 return node.val; node = node.right.");
HZ("lx28",
"An inorder walk of a BST is sorted; swapping two values creates one or two \"drops\" in that order.",
"If the swapped values are neighbours in sorted order there's one drop (both values are in it); otherwise there are two, and the swapped values are the first value of the first drop and the second value of the last drop.",
"Collect the inorder values; for each i where vals[i] &gt; vals[i + 1]: set first (once) to vals[i] and second to vals[i + 1]. Return (min, max) of the two.");
// ==== dsa.heap ====
HZ("xb27",
"<code>heapq</code> keeps the smallest item at index 0; push and pop are O(log n) and <code>heapify</code> is O(n). A min-heap capped at k items keeps the k largest seen so far. Tuples compare item by item, which gives tiebreaks for free.",
"In <code>k_largest</code>, whenever the heap grows past k, the smallest is popped, so what remains are the k largest. In <code>merge_k</code>, the heap holds the current front of each list; after taking the smallest, the next item of the same list (position j + 1) takes its place. For \"most urgent first\", store −urgency so the biggest urgency is the smallest key; equal keys then compare by name.",
"Blanks: <code>k</code>; <code>heapify</code>; <code>j + 1</code>; <code>-urgency</code>.");
HZ("bdsa-heap-1",
"<code>heapq.heapify</code> builds a min-heap in O(n); <code>heappop</code> removes the smallest.",
"After heapifying a copy, popping k times gives the k smallest in increasing order. Don't pop more than the heap holds.",
"h = copy of a; heapify(h); return [heappop(h) for _ in range(min(k, len(h)))].");
HZ("hp3",
"A max-heap via negated values.",
"Each turn takes the two heaviest stones; if they differ, the difference goes back. Repeat until at most one stone is left.",
"heap = negatives; heapify; while len &gt; 1: pop a and b (negate back); if a != b push −(a − b). Return −heap[0] or 0.");
HZ("hp4",
"A min-heap capped at k items: its root is the k-th largest.",
"Each new value is pushed; if the heap grows past k, the smallest is popped, so the heap always holds the k largest values seen.",
"__init__: store k and add each starting number. add(val): heappush; if len &gt; k, heappop; return heap[0].");
HZ("hp12",
"Counting characters and ordering by count (Counter.most_common, or bucket sort by frequency).",
"Each character should appear as one block of all its copies, blocks ordered by decreasing count.",
"Return \"\".join(ch * n for ch, n in Counter(s).most_common()).");
HZ("hp8",
"Counting task frequencies; the most frequent task decides the frame.",
"The most frequent task (count top) needs top − 1 gaps of length n between its runs, giving (top − 1) × (n + 1) slots plus one slot for each task tied at the top count. If there are more tasks than that, no idling is needed.",
"top = max count; tied = tasks with that count; return max(len(tasks), (top − 1) * (n + 1) + tied).");
HZ("hp1",
"A min-heap capped at k items keeps the k largest seen so far.",
"Push every number; whenever the heap holds more than k, pop the smallest. At the end the root is the k-th largest.",
"For each x: heappush; if len &gt; k: heappop. Return heap[0]. (Quickselect gives O(n) on average.)");
HZ("hp10",
"A heap over the rows: each row is sorted, so it works like merging k sorted lists.",
"Start with the first element of every row. Popping k − 1 times, each time pushing the next element of the same row, leaves the k-th smallest on top.",
"heap = (row[0], r, 0) for each row; heapify; repeat k − 1 times: pop (v, r, c), push (m[r][c + 1], r, c + 1) if it exists. Return heap[0][0].");
HZ("hp11",
"A greedy choice with a min-heap (like Huffman coding).",
"Every join adds the lengths of both sticks, and sticks joined early are paid for again in every later join. So always join the two shortest sticks.",
"heapify; while more than one stick: pop the two smallest, add their sum to the cost, push the sum. Return the cost.");
HZ("bdsa-heap-2",
"A heap holding one (value, list index, position) entry per non-empty list.",
"The smallest remaining value overall is always the front of some list, so the heap of fronts gives it in O(log k). After taking it, that list's next item becomes its new front.",
"Heapify the first entry of each list; while the heap has entries: pop (v, i, j), output v, push (lists[i][j + 1], i, j + 1) if it exists.");
HZ("hp2",
"Squared distance x² + y² (no square root needed) and a heap (or <code>heapq.nsmallest</code> with a key).",
"Keep the k closest: a max-heap of size k (push negated distances) evicts the farthest whenever it grows past k.",
"Return heapq.nsmallest(k, points, key = x² + y²), or push (−dist, x, y) and pop when the heap has more than k entries.");
HZ("hp9",
"A max-heap of (−count, char) and holding back the character just used.",
"Always place the most frequent remaining character that isn't the one just placed. Keep it out of the heap for one step, then push it back. If the heap runs dry while a character is held back, it's impossible.",
"heap of (−count, ch); loop: pop the top, append it, push back the held one, hold this one if it has copies left. If the output is shorter than s, return \"\".");
HZ("hp7",
"Counter counts words. Sorting with the key (−count, word) puts the most frequent first and breaks ties alphabetically. A heap can find the top k in O(n log k).",
"Count first, then order the distinct words by frequency descending and name ascending, and take the first k. (With a heap of size k you'd avoid sorting everything, but you'd need care with the tie order.)",
"Count the words; sort the distinct words by (minus count, word); return the first k.");
HZ("bdsa-heap-3",
"A simulation with a min-heap of waiting jobs keyed by (priority, arrival, name).",
"At each time step, first move every job that has arrived by now into the heap, then run (pop) the best one. If nothing is waiting, time still advances. Sorting the jobs by arrival lets you add them with one pointer.",
"Sort jobs by arrival; t = 0; while jobs remain: push arrivals with arrival ≤ t as (priority, arrival, name); if the heap isn't empty, pop and record the name; t += 1.");
HZ("hp5",
"A heap of (value, list index, position) for the front of each list.",
"The next smallest overall is the smallest front; after taking it, push the next item from the same list. The index in the tuple also breaks ties between equal values.",
"Heapify the first item of each non-empty list; repeatedly pop (v, i, j), append v, push the next item of list i if any.");
