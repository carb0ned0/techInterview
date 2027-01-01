// Problem bank part B: binary search, sorting & intervals, linked lists, trees, heaps, graphs
{
// ---------- BINARY SEARCH ----------
P({id:"bs1",tp:"bsearch",t:"Binary search",d:"E",pr:1,lc:"binary-search",p:`Sorted list. Return the index of target or −1. Must be O(log n).`,
sig:"binary_search(nums, target)",T:[["binary_search([-1, 0, 3, 5, 9, 12], 9)","4"],["binary_search([-1, 0, 3, 5, 9, 12], 2)","-1"],["binary_search([5], 5)","0"],["binary_search([], 1)","-1"]],
h:[`lo = 0, hi = len − 1; while lo &lt;= hi: mid = (lo + hi) // 2.`,`Too small → lo = mid + 1; too big → hi = mid − 1.`],
sol:R`def binary_search(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1`,why:`Halving each step → O(log n). Memorise this template exactly; off-by-one bugs live here.`});
P({id:"bs2",tp:"bsearch",t:"Search insert position",d:"E",pr:2,lc:"search-insert-position",p:`Return the index of target, or where it would be inserted to keep order.`,
sig:"search_insert(nums, target)",T:[["search_insert([1, 3, 5, 6], 5)","2"],["search_insert([1, 3, 5, 6], 2)","1"],["search_insert([1, 3, 5, 6], 7)","4"],["search_insert([1, 3, 5, 6], 0)","0"]],
h:[`Standard binary search; when the loop ends, <code>lo</code> is the insert position.`],
sol:R`def search_insert(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return lo`,why:`Knowing what lo means after the loop is the key insight. (bisect.bisect_left does this.)`});
P({id:"bs3",tp:"bsearch",t:"First and last position",d:"M",pr:2,lc:"find-first-and-last-position-of-element-in-sorted-array",p:`Return [first index, last index] of target, or [−1, −1].`,
sig:"search_range(nums, target)",T:[["search_range([5, 7, 7, 8, 8, 10], 8)","[3, 4]"],["search_range([5, 7, 7, 8, 8, 10], 6)","[-1, -1]"],["search_range([], 0)","[-1, -1]"]],
h:[`Run binary search twice: once that keeps going LEFT on a match, once that keeps going RIGHT.`],
sol:R`def search_range(nums, target):
    def find(go_left):
        lo, hi, ans = 0, len(nums) - 1, -1
        while lo <= hi:
            mid = (lo + hi) // 2
            if nums[mid] == target:
                ans = mid
                if go_left:
                    hi = mid - 1
                else:
                    lo = mid + 1
            elif nums[mid] < target:
                lo = mid + 1
            else:
                hi = mid - 1
        return ans
    return [find(True), find(False)]`,why:`O(log n). "Keep searching after a match" is a reusable trick.`});
P({id:"bs4",tp:"bsearch",t:"Search in rotated sorted array",d:"M",pr:2,lc:"search-in-rotated-sorted-array",p:`A sorted list was rotated (e.g. [4,5,6,7,0,1,2]). Find target in O(log n).`,
sig:"search_rotated(nums, target)",T:[["search_rotated([4, 5, 6, 7, 0, 1, 2], 0)","4"],["search_rotated([4, 5, 6, 7, 0, 1, 2], 3)","-1"],["search_rotated([1], 0)","-1"],["search_rotated([3, 1], 1)","1"]],
h:[`At any mid, one half is properly sorted. Check if target lies inside that sorted half.`],
sol:R`def search_rotated(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[lo] <= nums[mid]:                 # left half sorted
            if nums[lo] <= target < nums[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        else:                                     # right half sorted
            if nums[mid] < target <= nums[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return -1`,why:`O(log n). Talk through "which half is sorted?" out loud.`});
P({id:"bs5",tp:"bsearch",t:"Minimum in rotated sorted array",d:"M",pr:3,lc:"find-minimum-in-rotated-sorted-array",p:`Return the minimum of a rotated sorted list (distinct values).`,
sig:"find_min(nums)",T:[["find_min([3, 4, 5, 1, 2])","1"],["find_min([4, 5, 6, 7, 0, 1, 2])","0"],["find_min([11, 13, 15, 17])","11"]],
h:[`If nums[mid] > nums[hi], the minimum is to the right of mid; otherwise it's at mid or left.`],
sol:R`def find_min(nums):
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] > nums[hi]:
            lo = mid + 1
        else:
            hi = mid
    return nums[lo]`,why:`Note <code>while lo &lt; hi</code> and <code>hi = mid</code> — a second binary-search template.`});
P({id:"bs6",tp:"bsearch",t:"Square root (integer)",d:"E",pr:3,lc:"sqrtx",p:`Return ⌊√x⌋ without ** or math.sqrt.`,
sig:"my_sqrt(x)",T:[["my_sqrt(4)","2"],["my_sqrt(8)","2"],["my_sqrt(0)","0"],["my_sqrt(1)","1"],["my_sqrt(2147395599)","46339"]],
h:[`Binary search for the biggest m with m*m &lt;= x.`],
sol:R`def my_sqrt(x):
    lo, hi, ans = 0, x, 0
    while lo <= hi:
        mid = (lo + hi) // 2
        if mid * mid <= x:
            ans = mid
            lo = mid + 1
        else:
            hi = mid - 1
    return ans`,why:`"Binary search on the answer" — a powerful idea.`});
P({id:"bs7",tp:"bsearch",t:"Search a 2D matrix",d:"M",pr:3,lc:"search-a-2d-matrix",p:`Each row sorted, and each row starts after the previous row ends. Find target.`,
sig:"search_matrix(matrix, target)",T:[["search_matrix([[1,3,5,7],[10,11,16,20],[23,30,34,60]], 3)","True"],["search_matrix([[1,3,5,7],[10,11,16,20],[23,30,34,60]], 13)","False"]],
h:[`Pretend it's one long sorted list: index i → row i // cols, col i % cols.`],
sol:R`def search_matrix(matrix, target):
    rows, cols = len(matrix), len(matrix[0])
    lo, hi = 0, rows * cols - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        val = matrix[mid // cols][mid % cols]
        if val == target:
            return True
        if val < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return False`,why:`O(log(rows·cols)). The index-mapping trick is reusable.`});
P({id:"bs8",tp:"bsearch",t:"Koko eating bananas",d:"M",pr:3,lc:"koko-eating-bananas",p:`Piles of bananas, h hours. Each hour Koko eats up to k bananas from one pile. Minimum k to finish in h hours?`,
sig:"min_eating_speed(piles, h)",T:[["min_eating_speed([3, 6, 7, 11], 8)","4"],["min_eating_speed([30, 11, 23, 4, 20], 5)","30"],["min_eating_speed([30, 11, 23, 4, 20], 6)","23"]],
h:[`Binary search on k from 1 to max(piles).`,`Hours for speed k: sum of ceil(p / k) = <code>(p + k - 1) // k</code>.`],
sol:R`def min_eating_speed(piles, h):
    lo, hi = 1, max(piles)
    while lo < hi:
        k = (lo + hi) // 2
        hours = sum((p + k - 1) // k for p in piles)
        if hours <= h:
            hi = k            # fast enough, try slower
        else:
            lo = k + 1
    return lo`,why:`Binary search on the answer: O(n log max).`});

// ---------- SORTING & INTERVALS ----------
P({id:"in1",tp:"sort",t:"Merge intervals",d:"M",pr:1,lc:"merge-intervals",p:`Merge all overlapping intervals. Intervals that only touch, like [1, 4] and [4, 5], count as overlapping.`,
sig:"merge_intervals(intervals)",T:[["merge_intervals([[1,3],[2,6],[8,10],[15,18]])","[[1, 6], [8, 10], [15, 18]]"],["merge_intervals([[1,4],[4,5]])","[[1, 5]]"],["merge_intervals([[1,4],[0,4]])","[[0, 4]]"]],
h:[`Sort by start.`,`If the next starts before (or at) the last merged end, extend the end; else start a new one.`],
sol:R`def merge_intervals(intervals):
    intervals.sort(key=lambda iv: iv[0])
    merged = []
    for start, end in intervals:
        if merged and start <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])
    return merged`,why:`Sort + one pass: O(n log n). One of the most asked medium problems.`});
P({id:"in2",tp:"sort",t:"Insert interval",d:"M",pr:2,lc:"insert-interval",p:`Insert a new interval into a sorted, non-overlapping list and merge if needed. Intervals that only touch, like [1, 2] and [2, 5], are merged too.`,
sig:"insert_interval(intervals, new)",T:[["insert_interval([[1,3],[6,9]], [2,5])","[[1, 5], [6, 9]]"],["insert_interval([[1,2],[3,5],[6,7],[8,10],[12,16]], [4,8])","[[1, 2], [3, 10], [12, 16]]"],["insert_interval([], [5,7])","[[5, 7]]"]],
h:[`Three phases: intervals entirely before, overlapping ones (merge into new), entirely after.`],
sol:R`def insert_interval(intervals, new):
    out = []
    i, n = 0, len(intervals)
    start, end = new
    while i < n and intervals[i][1] < start:          # before
        out.append(intervals[i]); i += 1
    while i < n and intervals[i][0] <= end:           # overlapping
        start = min(start, intervals[i][0])
        end = max(end, intervals[i][1])
        i += 1
    out.append([start, end])
    out.extend(intervals[i:])                         # after
    return out`,why:`O(n). Clear phases make it easy to explain.`});
P({id:"in3",tp:"sort",t:"Meeting rooms (can attend all?)",d:"E",pr:2,lc:"meeting-rooms",p:`Can one person attend every meeting (no overlaps)?`,
sig:"can_attend_meetings(intervals)",T:[["can_attend_meetings([[0,30],[5,10],[15,20]])","False"],["can_attend_meetings([[7,10],[2,4]])","True"],["can_attend_meetings([])","True"]],
h:[`Sort by start; check each meeting starts after the previous ends.`],
sol:R`def can_attend_meetings(intervals):
    intervals.sort()
    for i in range(1, len(intervals)):
        if intervals[i][0] < intervals[i - 1][1]:
            return False
    return True`,why:`O(n log n).`});
P({id:"in4",tp:"sort",t:"Meeting rooms II (rooms needed)",d:"M",pr:1,lc:"meeting-rooms-ii",p:`Minimum number of rooms so all meetings can happen. A room is free again the moment its meeting ends: [1, 5] and [5, 8] fit in one room.`,
sig:"min_meeting_rooms(intervals)",T:[["min_meeting_rooms([[0,30],[5,10],[15,20]])","2"],["min_meeting_rooms([[7,10],[2,4]])","1"],["min_meeting_rooms([[1,5],[2,6],[3,7]])","3"],["min_meeting_rooms([])","0"]],
h:[`Sort by start. Keep a min-heap of end times of rooms in use.`,`If the earliest-ending room is free (end &lt;= start), reuse it (heappop).`],
sol:R`import heapq

def min_meeting_rooms(intervals):
    intervals.sort()
    ends = []                                # min-heap of end times
    for start, end in intervals:
        if ends and ends[0] <= start:
            heapq.heappop(ends)              # that room is free now
        heapq.heappush(ends, end)
    return len(ends)`,why:`Sort + heap: O(n log n). Explain the heap as "the room that frees up first".`});
P({id:"in5",tp:"sort",t:"Non-overlapping intervals",d:"M",pr:3,lc:"non-overlapping-intervals",p:`Minimum intervals to remove so the rest don't overlap.`,
sig:"erase_overlap_intervals(intervals)",T:[["erase_overlap_intervals([[1,2],[2,3],[3,4],[1,3]])","1"],["erase_overlap_intervals([[1,2],[1,2],[1,2]])","2"],["erase_overlap_intervals([[1,2],[2,3]])","0"]],
h:[`Greedy: sort by END. Keep an interval if it starts after the last kept end.`],
sol:R`def erase_overlap_intervals(intervals):
    intervals.sort(key=lambda iv: iv[1])
    kept_end = float("-inf")
    removed = 0
    for start, end in intervals:
        if start >= kept_end:
            kept_end = end
        else:
            removed += 1
    return removed`,why:`Classic greedy: finishing earliest leaves the most room.`});
P({id:"so1",tp:"sort",t:"Sort colors (Dutch flag)",d:"M",pr:3,lc:"sort-colors",p:`Sort a list of 0s, 1s and 2s in one pass, in place. Return it.`,
sig:"sort_colors(nums)",T:[["sort_colors([2, 0, 2, 1, 1, 0])","[0, 0, 1, 1, 2, 2]"],["sort_colors([2, 0, 1])","[0, 1, 2]"],["sort_colors([1])","[1]"]],
h:[`Three pointers: low (next 0 spot), mid (current), high (next 2 spot).`],
sol:R`def sort_colors(nums):
    low, mid, high = 0, 0, len(nums) - 1
    while mid <= high:
        if nums[mid] == 0:
            nums[low], nums[mid] = nums[mid], nums[low]
            low += 1; mid += 1
        elif nums[mid] == 1:
            mid += 1
        else:
            nums[mid], nums[high] = nums[high], nums[mid]
            high -= 1                    # don't move mid: re-check swapped value
    return nums`,why:`One pass O(n). (Counting sort also works: count 0/1/2 then rewrite.)`});
P({id:"so2",tp:"sort",t:"Implement merge sort",d:"M",pr:2,p:`Write merge sort (don't use sorted()). Interviewers sometimes ask you to implement a sort.`,
sig:"merge_sort(nums)",T:[["merge_sort([5, 2, 4, 1])","[1, 2, 4, 5]"],["merge_sort([])","[]"],["merge_sort([3, 3, 1])","[1, 3, 3]"],["merge_sort([9, -2, 7, 0, 5, 3])","[-2, 0, 3, 5, 7, 9]"]],
h:[`Base case: length &lt;= 1 is already sorted.`,`Split in half, sort each half recursively, merge the two sorted halves.`],
sol:R`def merge_sort(nums):
    if len(nums) <= 1:
        return nums
    mid = len(nums) // 2
    left = merge_sort(nums[:mid])
    right = merge_sort(nums[mid:])
    out, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i]); i += 1
        else:
            out.append(right[j]); j += 1
    return out + left[i:] + right[j:]`,why:`O(n log n) always, O(n) space, stable. Quick sort: O(n log n) average, O(n²) worst.`});
P({id:"so3",tp:"sort",t:"Sort people by age, then name",d:"E",pr:1,p:`Given (name, age) tuples, sort by age ascending, then by name. Custom sort keys come up constantly in real code.`,
sig:"sort_people(people)",T:[["sort_people([('Tom', 30), ('Ana', 25), ('Bo', 30)])","[('Ana', 25), ('Bo', 30), ('Tom', 30)]"],["sort_people([])","[]"]],
h:[`<code>sorted(items, key=lambda p: (p[1], p[0]))</code> — sort by a tuple.`],
sol:R`def sort_people(people):
    return sorted(people, key=lambda p: (p[1], p[0]))

# descending age: key=lambda p: (-p[1], p[0])`,why:`Tuple keys sort by first item, then second. Negate numbers for descending.`});
P({id:"so4",tp:"sort",t:"Implement quick sort",d:"M",pr:3,p:`Write quick sort (any version).`,
sig:"quick_sort(nums)",T:[["quick_sort([5, 2, 4, 1])","[1, 2, 4, 5]"],["quick_sort([])","[]"],["quick_sort([3, 3, 1, 3])","[1, 3, 3, 3]"]],
h:[`Pick a pivot; split into less / equal / greater; recurse on less and greater.`],
sol:R`def quick_sort(nums):
    if len(nums) <= 1:
        return nums
    pivot = nums[len(nums) // 2]
    less = [x for x in nums if x < pivot]
    equal = [x for x in nums if x == pivot]
    greater = [x for x in nums if x > pivot]
    return quick_sort(less) + equal + quick_sort(greater)`,why:`Average O(n log n). This readable version uses extra space; in-place uses partitioning.`});

// ---------- LINKED LISTS ----------
const LLH = `# Already defined for you: ListNode(val, next), build([1,2,3]) -> head, to_list(head) -> [1,2,3]\n`;
P({id:"ll1",tp:"ll",pre:"ll",t:"Reverse a linked list",d:"E",pr:1,lc:"reverse-linked-list",p:`Reverse the list and return the new head.`,
st:LLH+R`def reverse_list(head):
    pass`,T:[["to_list(reverse_list(build([1, 2, 3, 4, 5])))","[5, 4, 3, 2, 1]"],["to_list(reverse_list(build([1, 2])))","[2, 1]"],["to_list(reverse_list(build([])))","[]"]],
h:[`Three pointers: prev, cur, next.`,`Each step: save next, point cur back to prev, move prev and cur forward.`],
sol:R`def reverse_list(head):
    prev, cur = None, head
    while cur:
        nxt = cur.next        # 1. remember the rest
        cur.next = prev       # 2. flip the arrow
        prev = cur            # 3. step forward
        cur = nxt
    return prev`,why:`O(n), O(1). THE linked-list question. Draw the arrows while explaining.`});
P({id:"ll2",tp:"ll",pre:"ll",t:"Merge two sorted linked lists",d:"E",pr:1,lc:"merge-two-sorted-lists",p:`Merge two sorted lists into one sorted list.`,
st:LLH+R`def merge_two_lists(l1, l2):
    pass`,T:[["to_list(merge_two_lists(build([1, 2, 4]), build([1, 3, 4])))","[1, 1, 2, 3, 4, 4]"],["to_list(merge_two_lists(build([]), build([])))","[]"],["to_list(merge_two_lists(build([]), build([0])))","[0]"]],
h:[`Use a dummy head node so you never special-case the first node.`],
sol:R`def merge_two_lists(l1, l2):
    dummy = tail = ListNode()
    while l1 and l2:
        if l1.val <= l2.val:
            tail.next, l1 = l1, l1.next
        else:
            tail.next, l2 = l2, l2.next
        tail = tail.next
    tail.next = l1 or l2
    return dummy.next`,why:`The dummy-node trick is worth naming out loud.`});
P({id:"ll3",tp:"ll",pre:"ll",t:"Linked list cycle",d:"E",pr:2,lc:"linked-list-cycle",p:`Return True if the list loops back on itself.`,
st:LLH+R`def has_cycle(head):
    pass`,T:[["has_cycle(build_cycle([3, 2, 0, -4], 1))","True","cycle back to index 1"],["has_cycle(build_cycle([1, 2], 0))","True","cycle back to index 0"],["has_cycle(build([1]))","False"]],
h:[`Tortoise and hare: slow moves 1, fast moves 2. If they meet, there's a cycle.`],
sol:R`def has_cycle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return True
    return False`,why:`O(n), O(1) space. (A set of visited nodes also works but uses O(n) space.)`});
P({id:"ll4",tp:"ll",pre:"ll",t:"Middle of the linked list",d:"E",pr:2,lc:"middle-of-the-linked-list",p:`Return the middle node (the second middle if even length).`,
st:LLH+R`def middle_node(head):
    pass`,T:[["to_list(middle_node(build([1, 2, 3, 4, 5])))","[3, 4, 5]"],["to_list(middle_node(build([1, 2, 3, 4, 5, 6])))","[4, 5, 6]"]],
h:[`Fast/slow pointers: when fast reaches the end, slow is in the middle.`],
sol:R`def middle_node(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
    return slow`,why:`One pass, O(1) space.`});
P({id:"ll5",tp:"ll",pre:"ll",t:"Remove Nth node from end",d:"M",pr:2,lc:"remove-nth-node-from-end-of-list",p:`Remove the n-th node from the end; return the head.`,
st:LLH+R`def remove_nth_from_end(head, n):
    pass`,T:[["to_list(remove_nth_from_end(build([1, 2, 3, 4, 5]), 2))","[1, 2, 3, 5]"],["to_list(remove_nth_from_end(build([1]), 1))","[]"],["to_list(remove_nth_from_end(build([1, 2]), 1))","[1]"]],
h:[`Dummy node. Move fast n steps ahead, then move both until fast hits the end.`],
sol:R`def remove_nth_from_end(head, n):
    dummy = ListNode(0, head)
    slow = fast = dummy
    for _ in range(n):
        fast = fast.next
    while fast.next:
        slow = slow.next
        fast = fast.next
    slow.next = slow.next.next
    return dummy.next`,why:`Gap of n between pointers → one pass. Dummy handles deleting the head.`});
P({id:"ll6",tp:"ll",pre:"ll",t:"Palindrome linked list",d:"E",pr:3,lc:"palindrome-linked-list",p:`Does the list read the same both ways?`,
st:LLH+R`def is_palindrome_list(head):
    pass`,T:[["is_palindrome_list(build([1, 2, 2, 1]))","True"],["is_palindrome_list(build([1, 2]))","False"],["is_palindrome_list(build([1]))","True"]],
h:[`Simple: copy values to a Python list and compare with its reverse.`,`O(1) space follow-up: find middle, reverse second half, compare.`],
sol:R`def is_palindrome_list(head):
    vals = []
    while head:
        vals.append(head.val)
        head = head.next
    return vals == vals[::-1]`,why:`O(n) space version first; then describe the O(1) version.`});
P({id:"ll7",tp:"ll",pre:"ll",t:"Remove duplicates from sorted list",d:"E",pr:3,lc:"remove-duplicates-from-sorted-list",p:`Delete duplicates so each value appears once.`,
st:LLH+R`def delete_duplicates(head):
    pass`,T:[["to_list(delete_duplicates(build([1, 1, 2])))","[1, 2]"],["to_list(delete_duplicates(build([1, 1, 2, 3, 3])))","[1, 2, 3]"],["to_list(delete_duplicates(build([])))","[]"]],
h:[`If cur.val == cur.next.val, skip the next node; otherwise move on.`],
sol:R`def delete_duplicates(head):
    cur = head
    while cur and cur.next:
        if cur.val == cur.next.val:
            cur.next = cur.next.next
        else:
            cur = cur.next
    return head`,why:`O(n).`});
P({id:"ll8",tp:"ll",pre:"ll",t:"Add two numbers",d:"M",pr:2,lc:"add-two-numbers",p:`Digits are stored in reverse order (342 = 2→4→3). Return the sum as a list.`,
st:LLH+R`def add_two_numbers(l1, l2):
    pass`,T:[["to_list(add_two_numbers(build([2, 4, 3]), build([5, 6, 4])))","[7, 0, 8]"],["to_list(add_two_numbers(build([0]), build([0])))","[0]"],["to_list(add_two_numbers(build([9,9,9,9,9,9,9]), build([9,9,9,9])))","[8, 9, 9, 9, 0, 0, 0, 1]"]],
h:[`School addition with a carry. Dummy head for the result.`],
sol:R`def add_two_numbers(l1, l2):
    dummy = tail = ListNode()
    carry = 0
    while l1 or l2 or carry:
        total = carry
        if l1:
            total += l1.val; l1 = l1.next
        if l2:
            total += l2.val; l2 = l2.next
        carry, digit = divmod(total, 10)
        tail.next = ListNode(digit)
        tail = tail.next
    return dummy.next`,why:`<code>while l1 or l2 or carry</code> handles uneven lengths and the final carry.`});

// ---------- TREES ----------
const TRH = `# Already defined: TreeNode(val, left, right), build_tree([3,9,20,None,None,15,7]) -> root (level order), tree_to_list(root)\n`;
P({id:"tr1",tp:"tree",pre:"tree",t:"Maximum depth of binary tree",d:"E",pr:1,lc:"maximum-depth-of-binary-tree",p:`Return the number of levels.`,
st:TRH+R`def max_depth(root):
    pass`,T:[["max_depth(build_tree([3, 9, 20, None, None, 15, 7]))","3"],["max_depth(build_tree([1, None, 2]))","2"],["max_depth(build_tree([]))","0"]],
h:[`Empty tree → 0. Otherwise 1 + the deeper of the two subtrees.`],
sol:R`def max_depth(root):
    if not root:
        return 0
    return 1 + max(max_depth(root.left), max_depth(root.right))`,why:`The template of all tree recursion: handle None, recurse left and right, combine.`});
P({id:"tr2",tp:"tree",pre:"tree",t:"Invert binary tree",d:"E",pr:1,lc:"invert-binary-tree",p:`Mirror the tree (swap every left and right child). Return the root.`,
st:TRH+R`def invert_tree(root):
    pass`,T:[["tree_to_list(invert_tree(build_tree([4, 2, 7, 1, 3, 6, 9])))","[4, 7, 2, 9, 6, 3, 1]"],["tree_to_list(invert_tree(build_tree([2, 1, 3])))","[2, 3, 1]"],["tree_to_list(invert_tree(build_tree([])))","[]"]],
h:[`Swap the children, then invert each child.`],
sol:R`def invert_tree(root):
    if root:
        root.left, root.right = invert_tree(root.right), invert_tree(root.left)
    return root`,why:`O(n). Famous for being short.`});
P({id:"tr3",tp:"tree",pre:"tree",t:"Same tree",d:"E",pr:2,lc:"same-tree",p:`Are two trees identical in shape and values?`,
st:TRH+R`def is_same_tree(p, q):
    pass`,T:[["is_same_tree(build_tree([1, 2, 3]), build_tree([1, 2, 3]))","True"],["is_same_tree(build_tree([1, 2]), build_tree([1, None, 2]))","False"],["is_same_tree(build_tree([]), build_tree([]))","True"]],
h:[`Both None → True. One None → False. Values differ → False. Else recurse both sides.`],
sol:R`def is_same_tree(p, q):
    if not p and not q:
        return True
    if not p or not q or p.val != q.val:
        return False
    return is_same_tree(p.left, q.left) and is_same_tree(p.right, q.right)`,why:`O(n).`});
P({id:"tr4",tp:"tree",pre:"tree",t:"Symmetric tree",d:"E",pr:2,lc:"symmetric-tree",p:`Is the tree a mirror of itself?`,
st:TRH+R`def is_symmetric(root):
    pass`,T:[["is_symmetric(build_tree([1, 2, 2, 3, 4, 4, 3]))","True"],["is_symmetric(build_tree([1, 2, 2, None, 3, None, 3]))","False"]],
h:[`Helper mirror(a, b): a.left mirrors b.right and a.right mirrors b.left.`],
sol:R`def is_symmetric(root):
    def mirror(a, b):
        if not a and not b:
            return True
        if not a or not b or a.val != b.val:
            return False
        return mirror(a.left, b.right) and mirror(a.right, b.left)
    return mirror(root.left, root.right) if root else True`,why:`Like same-tree with crossed sides.`});
P({id:"tr5",tp:"tree",pre:"tree",t:"Level order traversal",d:"M",pr:1,lc:"binary-tree-level-order-traversal",p:`Return the values level by level: [[3], [9, 20], [15, 7]].`,
st:TRH+R`def level_order(root):
    pass`,T:[["level_order(build_tree([3, 9, 20, None, None, 15, 7]))","[[3], [9, 20], [15, 7]]"],["level_order(build_tree([1]))","[[1]]"],["level_order(build_tree([]))","[]"]],
h:[`BFS with a deque. Each round, process exactly <code>len(queue)</code> nodes = one level.`],
sol:R`from collections import deque

def level_order(root):
    if not root:
        return []
    out, q = [], deque([root])
    while q:
        level = []
        for _ in range(len(q)):          # one full level
            node = q.popleft()
            level.append(node.val)
            if node.left:
                q.append(node.left)
            if node.right:
                q.append(node.right)
        out.append(level)
    return out`,why:`The BFS template. Many tree questions are this with a tweak.`});
P({id:"tr6",tp:"tree",pre:"tree",t:"Inorder traversal",d:"E",pr:2,lc:"binary-tree-inorder-traversal",p:`Return values in left → root → right order.`,
st:TRH+R`def inorder(root):
    pass`,T:[["inorder(build_tree([1, None, 2, 3]))","[1, 3, 2]"],["inorder(build_tree([]))","[]"],["inorder(build_tree([2, 1, 3]))","[1, 2, 3]"]],
h:[`Recursive helper that visits left, appends root, visits right.`],
sol:R`def inorder(root):
    out = []
    def visit(node):
        if node:
            visit(node.left)
            out.append(node.val)
            visit(node.right)
    visit(root)
    return out
# preorder: root, left, right   postorder: left, right, root`,why:`Inorder of a BST gives sorted order — used in many BST questions.`});
P({id:"tr7",tp:"tree",pre:"tree",t:"Path sum",d:"E",pr:2,lc:"path-sum",p:`Is there a root-to-leaf path whose values add up to target?`,
st:TRH+R`def has_path_sum(root, target):
    pass`,T:[["has_path_sum(build_tree([5,4,8,11,None,13,4,7,2,None,None,None,1]), 22)","True"],["has_path_sum(build_tree([1, 2, 3]), 5)","False"],["has_path_sum(build_tree([]), 0)","False"]],
h:[`Subtract the node value as you go down. At a leaf, check if what's left equals its value.`],
sol:R`def has_path_sum(root, target):
    if not root:
        return False
    if not root.left and not root.right:
        return root.val == target
    rest = target - root.val
    return has_path_sum(root.left, rest) or has_path_sum(root.right, rest)`,why:`Leaf check is the trap.`});
P({id:"tr8",tp:"tree",pre:"tree",t:"Diameter of binary tree",d:"E",pr:2,lc:"diameter-of-binary-tree",p:`Length (in edges) of the longest path between any two nodes.`,
st:TRH+R`def diameter(root):
    pass`,T:[["diameter(build_tree([1, 2, 3, 4, 5]))","3"],["diameter(build_tree([1, 2]))","1"]],
h:[`At each node, the best path through it = height(left) + height(right). Track the max while computing heights.`],
sol:R`def diameter(root):
    best = 0
    def height(node):
        nonlocal best
        if not node:
            return 0
        l, r = height(node.left), height(node.right)
        best = max(best, l + r)
        return 1 + max(l, r)
    height(root)
    return best`,why:`Compute one thing (height), track another (best) on the way — a common trick.`});
P({id:"tr9",tp:"tree",pre:"tree",t:"Validate BST",d:"M",pr:2,lc:"validate-binary-search-tree",p:`Is it a valid binary search tree (left &lt; node &lt; right everywhere)?`,
st:TRH+R`def is_valid_bst(root):
    pass`,T:[["is_valid_bst(build_tree([2, 1, 3]))","True"],["is_valid_bst(build_tree([5, 1, 4, None, None, 3, 6]))","False"],["is_valid_bst(build_tree([5, 4, 6, None, None, 3, 7]))","False","3 is in the right subtree of 5"]],
h:[`Checking only parent-child is not enough (test 3). Pass down allowed (low, high) bounds.`],
sol:R`def is_valid_bst(root):
    def ok(node, low, high):
        if not node:
            return True
        if not (low < node.val < high):
            return False
        return ok(node.left, low, node.val) and ok(node.right, node.val, high)
    return ok(root, float("-inf"), float("inf"))`,why:`The trap is the grandchild case. Bounds fix it.`});
P({id:"tr10",tp:"tree",pre:"tree",t:"Lowest common ancestor (BST)",d:"M",pr:2,lc:"lowest-common-ancestor-of-a-binary-search-tree",p:`Return the lowest node that has both p and q as descendants (a node can be its own descendant).`,
st:TRH+R`def lowest_common_ancestor(root, p, q):
    pass`,setup:R`def _lca(vals, a, b):
    root = build_tree(vals)
    return lowest_common_ancestor(root, find(root, a), find(root, b)).val`,
T:[["_lca([6,2,8,0,4,7,9,None,None,3,5], 2, 8)","6","p=2, q=8"],["_lca([6,2,8,0,4,7,9,None,None,3,5], 2, 4)","2","p=2, q=4"],["_lca([2, 1], 2, 1)","2"]],
h:[`Both smaller than root → go left. Both bigger → go right. Otherwise root is the split point.`],
sol:R`def lowest_common_ancestor(root, p, q):
    node = root
    while node:
        if p.val < node.val and q.val < node.val:
            node = node.left
        elif p.val > node.val and q.val > node.val:
            node = node.right
        else:
            return node`,why:`Uses BST ordering: O(height).`});
P({id:"tr11",tp:"tree",pre:"tree",t:"Kth smallest in a BST",d:"M",pr:3,lc:"kth-smallest-element-in-a-bst",p:`Return the k-th smallest value (1-indexed).`,
st:TRH+R`def kth_smallest(root, k):
    pass`,T:[["kth_smallest(build_tree([3, 1, 4, None, 2]), 1)","1"],["kth_smallest(build_tree([5, 3, 6, 2, 4, None, None, 1]), 3)","3"]],
h:[`Inorder traversal of a BST is sorted. Stop at the k-th visit.`],
sol:R`def kth_smallest(root, k):
    stack, node = [], root
    while stack or node:
        while node:
            stack.append(node)
            node = node.left
        node = stack.pop()
        k -= 1
        if k == 0:
            return node.val
        node = node.right`,why:`Iterative inorder — worth knowing in case recursion depth is a concern.`});
P({id:"tr12",tp:"tree",pre:"tree",t:"Right side view",d:"M",pr:2,lc:"binary-tree-right-side-view",p:`Values visible when looking at the tree from the right (last node of each level).`,
st:TRH+R`def right_side_view(root):
    pass`,T:[["right_side_view(build_tree([1, 2, 3, None, 5, None, 4]))","[1, 3, 4]"],["right_side_view(build_tree([1, None, 3]))","[1, 3]"],["right_side_view(build_tree([]))","[]"]],
h:[`Level order (BFS); take the last value of each level.`],
sol:R`from collections import deque

def right_side_view(root):
    if not root:
        return []
    out, q = [], deque([root])
    while q:
        for _ in range(len(q)):
            node = q.popleft()
            last = node.val                 # ends as the rightmost value
            if node.left:
                q.append(node.left)
            if node.right:
                q.append(node.right)
        out.append(last)
    return out`,why:`Level-order template with one tweak.`});
P({id:"tr13",tp:"tree",pre:"tree",t:"Balanced binary tree",d:"E",pr:3,lc:"balanced-binary-tree",p:`True if, at every node, left and right heights differ by at most 1.`,
st:TRH+R`def is_balanced(root):
    pass`,T:[["is_balanced(build_tree([3, 9, 20, None, None, 15, 7]))","True"],["is_balanced(build_tree([1, 2, 2, 3, 3, None, None, 4, 4]))","False"],["is_balanced(build_tree([]))","True"]],
h:[`Height helper that returns −1 if a subtree is already unbalanced.`],
sol:R`def is_balanced(root):
    def height(node):
        if not node:
            return 0
        l, r = height(node.left), height(node.right)
        if l == -1 or r == -1 or abs(l - r) > 1:
            return -1
        return 1 + max(l, r)
    return height(root) != -1`,why:`O(n): one pass instead of recomputing heights.`});
P({id:"tr14",tp:"tree",pre:"tree",t:"Search in a BST",d:"E",pr:3,lc:"search-in-a-binary-search-tree",p:`Return the subtree rooted at the node with value val (or None).`,
st:TRH+R`def search_bst(root, val):
    pass`,T:[["tree_to_list(search_bst(build_tree([4, 2, 7, 1, 3]), 2))","[2, 1, 3]"],["tree_to_list(search_bst(build_tree([4, 2, 7, 1, 3]), 5))","[]"]],
h:[`Smaller → go left, bigger → go right.`],
sol:R`def search_bst(root, val):
    while root and root.val != val:
        root = root.left if val < root.val else root.right
    return root`,why:`O(height).`});
P({id:"tr15",tp:"tree",pre:"tree",t:"Insert into a BST",d:"M",pr:3,lc:"insert-into-a-binary-search-tree",p:`Insert val (not already present) as a new leaf and return the root. The nodes already in the tree stay where they are.`,
st:TRH+R`def insert_bst(root, val):
    pass`,T:[["tree_to_list(insert_bst(build_tree([4, 2, 7, 1, 3]), 5))","[4, 2, 7, 1, 3, 5]"],["tree_to_list(insert_bst(build_tree([]), 5))","[5]"]],
h:[`Empty spot → create the node there. Otherwise recurse to the correct side.`],
sol:R`def insert_bst(root, val):
    if not root:
        return TreeNode(val)
    if val < root.val:
        root.left = insert_bst(root.left, val)
    else:
        root.right = insert_bst(root.right, val)
    return root`,why:`Recursion returns the (possibly new) subtree root.`});

// ---------- HEAPS ----------
P({id:"hp1",tp:"heap",t:"Kth largest element",d:"M",pr:1,lc:"kth-largest-element-in-an-array",p:`Return the k-th largest number.`,
sig:"find_kth_largest(nums, k)",T:[["find_kth_largest([3, 2, 1, 5, 6, 4], 2)","5"],["find_kth_largest([3, 2, 3, 1, 2, 4, 5, 5, 6], 4)","4"],["find_kth_largest([1], 1)","1"]],
h:[`Keep a min-heap of size k: push each number; if size &gt; k, pop the smallest.`,`At the end, the heap's top (smallest of the k largest) is the answer.`],
sol:R`import heapq

def find_kth_largest(nums, k):
    heap = []
    for x in nums:
        heapq.heappush(heap, x)
        if len(heap) > k:
            heapq.heappop(heap)       # drop the smallest
    return heap[0]`,why:`O(n log k). Simple alternative: sorted(nums)[-k] is O(n log n). Say both.`});
P({id:"hp2",tp:"heap",t:"K closest points to origin",d:"M",pr:1,lc:"k-closest-points-to-origin",p:`Return the k points closest to (0, 0).`,
sig:"k_closest(points, k)",T:[["k_closest([[1, 3], [-2, 2]], 1)","[[-2, 2]]"],["k_closest([[3, 3], [5, -1], [-2, 4]], 2)","[[3, 3], [-2, 4]]"]],norm:"lambda v: sorted(v)",
h:[`Distance² = x² + y² (no need for sqrt).`,`<code>heapq.nsmallest(k, points, key=...)</code>`],
sol:R`import heapq

def k_closest(points, k):
    return heapq.nsmallest(k, points, key=lambda p: p[0] ** 2 + p[1] ** 2)

# manual version with a max-heap of size k (negate distances):
def k_closest_manual(points, k):
    heap = []
    for x, y in points:
        heapq.heappush(heap, (-(x * x + y * y), x, y))
        if len(heap) > k:
            heapq.heappop(heap)
    return [[x, y] for _, x, y in heap]`,why:`O(n log k). Python heaps are min-heaps; negate to get a max-heap.`});
P({id:"hp3",tp:"heap",t:"Last stone weight",d:"E",pr:2,lc:"last-stone-weight",p:`Smash the two heaviest stones each turn (difference survives). Return the last weight or 0.`,
sig:"last_stone_weight(stones)",T:[["last_stone_weight([2, 7, 4, 1, 8, 1])","1"],["last_stone_weight([1])","1"],["last_stone_weight([2, 2])","0"]],
h:[`Max-heap via negative numbers.`],
sol:R`import heapq

def last_stone_weight(stones):
    heap = [-s for s in stones]
    heapq.heapify(heap)
    while len(heap) > 1:
        a = -heapq.heappop(heap)
        b = -heapq.heappop(heap)
        if a != b:
            heapq.heappush(heap, -(a - b))
    return -heap[0] if heap else 0`,why:`The negation trick for max-heaps.`});
P({id:"hp4",tp:"heap",t:"Kth largest in a stream",d:"E",pr:3,lc:"kth-largest-element-in-a-stream",p:`Class <code>KthLargest(k, nums)</code> with <code>add(val)</code> returning the current k-th largest.`,
st:R`import heapq

class KthLargest:
    def __init__(self, k, nums):
        pass

    def add(self, val):
        pass`,setup:R`def _kl():
    kl = KthLargest(3, [4, 5, 8, 2])
    return [kl.add(3), kl.add(5), kl.add(10), kl.add(9), kl.add(4)]`,
T:[["_kl()","[4, 5, 5, 8, 8]","k=3, nums [4,5,8,2], add 3,5,10,9,4"]],
h:[`Keep a min-heap of the k largest seen so far.`],
sol:R`import heapq

class KthLargest:
    def __init__(self, k, nums):
        self.k = k
        self.heap = []
        for x in nums:
            self.add(x)

    def add(self, val):
        heapq.heappush(self.heap, val)
        if len(self.heap) > self.k:
            heapq.heappop(self.heap)
        return self.heap[0]`,why:`Each add is O(log k).`});
P({id:"hp5",tp:"heap",t:"Merge k sorted lists",d:"H",pr:2,lc:"merge-k-sorted-lists",p:`Merge k sorted Python lists into one sorted list.`,
sig:"merge_k_sorted(lists)",T:[["merge_k_sorted([[1, 4, 5], [1, 3, 4], [2, 6]])","[1, 1, 2, 3, 4, 4, 5, 6]"],["merge_k_sorted([])","[]"],["merge_k_sorted([[], [1]])","[1]"]],
h:[`Heap holds (value, list index, element index) — the front of each list.`,`Pop the smallest, push the next element from the same list.`],
sol:R`import heapq

def merge_k_sorted(lists):
    heap = [(lst[0], i, 0) for i, lst in enumerate(lists) if lst]
    heapq.heapify(heap)
    out = []
    while heap:
        val, i, j = heapq.heappop(heap)
        out.append(val)
        if j + 1 < len(lists[i]):
            heapq.heappush(heap, (lists[i][j + 1], i, j + 1))
    return out`,why:`O(N log k) where N = total items.`});
P({id:"hp6",tp:"heap",t:"Find median from data stream",d:"H",pr:3,lc:"find-median-from-data-stream",p:`Class <code>MedianFinder</code>: <code>add_num(x)</code> and <code>find_median()</code>.`,
st:R`import heapq

class MedianFinder:
    def __init__(self):
        pass

    def add_num(self, num):
        pass

    def find_median(self):
        pass`,setup:R`def _mf():
    m = MedianFinder(); m.add_num(1); m.add_num(2); a = m.find_median()
    m.add_num(3); b = m.find_median(); m.add_num(-5); c = m.find_median()
    return [a, b, c]`,
T:[["_mf()","[1.5, 2, 1.5]","add 1,2 · median · add 3 · median · add -5 · median"]],
h:[`Two heaps: a max-heap for the lower half, a min-heap for the upper half. Keep sizes balanced.`],
sol:R`import heapq

class MedianFinder:
    def __init__(self):
        self.low = []     # max-heap (negated)
        self.high = []    # min-heap

    def add_num(self, num):
        heapq.heappush(self.low, -num)
        heapq.heappush(self.high, -heapq.heappop(self.low))   # move largest low to high
        if len(self.high) > len(self.low):
            heapq.heappush(self.low, -heapq.heappop(self.high))

    def find_median(self):
        if len(self.low) > len(self.high):
            return -self.low[0]
        return (-self.low[0] + self.high[0]) / 2`,why:`O(log n) add, O(1) median. Good to know; rarely asked.`});
P({id:"hp7",tp:"heap",t:"Top K frequent words",d:"M",pr:2,lc:"top-k-frequent-words",p:`Return the k most frequent words, most frequent first; ties alphabetical.`,
sig:"top_k_words(words, k)",T:[["top_k_words(['i','love','leetcode','i','love','coding'], 2)","['i', 'love']"],["top_k_words(['the','day','is','sunny','the','the','the','sunny','is','is'], 4)","['the', 'is', 'sunny', 'day']"]],
h:[`Counter, then sort by (−count, word).`],
sol:R`from collections import Counter

def top_k_words(words, k):
    counts = Counter(words)
    return sorted(counts, key=lambda w: (-counts[w], w))[:k]`,why:`O(n log n); heapq.nsmallest with the same key gives O(n log k).`});

// ---------- GRAPHS ----------
P({id:"g1",tp:"graph",t:"Number of islands",d:"M",pr:1,lc:"number-of-islands",p:`Grid of "1" (land) and "0" (water). Count the islands (connected up/down/left/right). The most famous graph question.`,
sig:"num_islands(grid)",T:[["num_islands([['1','1','1','1','0'],['1','1','0','1','0'],['1','1','0','0','0'],['0','0','0','0','0']])","1"],["num_islands([['1','1','0','0','0'],['1','1','0','0','0'],['0','0','1','0','0'],['0','0','0','1','1']])","3"],["num_islands([['0']])","0"]],
h:[`Scan every cell. When you find land, count +1 and "sink" the whole island (DFS/BFS turning "1" into "0").`],
sol:R`def num_islands(grid):
    rows, cols = len(grid), len(grid[0])
    def sink(r, c):
        stack = [(r, c)]
        while stack:
            r, c = stack.pop()
            if 0 <= r < rows and 0 <= c < cols and grid[r][c] == "1":
                grid[r][c] = "0"                     # mark visited
                stack.extend([(r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)])
    count = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == "1":
                count += 1
                sink(r, c)
    return count`,why:`O(rows × cols). Iterative DFS avoids recursion-depth limits on big grids — mention that.`});
P({id:"g2",tp:"graph",t:"Flood fill",d:"E",pr:2,lc:"flood-fill",p:`Paint-bucket: recolour the connected region containing (sr, sc). Cells connect up, down, left and right, not diagonally.`,
sig:"flood_fill(image, sr, sc, color)",T:[["flood_fill([[1,1,1],[1,1,0],[1,0,1]], 1, 1, 2)","[[2, 2, 2], [2, 2, 0], [2, 0, 1]]"],["flood_fill([[0,0,0],[0,0,0]], 0, 0, 0)","[[0, 0, 0], [0, 0, 0]]"]],
h:[`If the new colour equals the old one, return immediately (or you'll loop forever).`],
sol:R`def flood_fill(image, sr, sc, color):
    old = image[sr][sc]
    if old == color:
        return image
    rows, cols = len(image), len(image[0])
    stack = [(sr, sc)]
    while stack:
        r, c = stack.pop()
        if 0 <= r < rows and 0 <= c < cols and image[r][c] == old:
            image[r][c] = color
            stack.extend([(r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)])
    return image`,why:`Same DFS shape as islands. Note the trap in test 2.`});
P({id:"g3",tp:"graph",t:"Max area of island",d:"M",pr:2,lc:"max-area-of-island",p:`Grid of 0/1 numbers. Return the size of the largest island. Cells connect up, down, left and right, not diagonally.`,
sig:"max_area_of_island(grid)",T:[["max_area_of_island([[0,0,1,0,0,0,0,1,0,0,0,0,0],[0,0,0,0,0,0,0,1,1,1,0,0,0],[0,1,1,0,1,0,0,0,0,0,0,0,0],[0,1,0,0,1,1,0,0,1,0,1,0,0],[0,1,0,0,1,1,0,0,1,1,1,0,0],[0,0,0,0,0,0,0,0,0,0,1,0,0],[0,0,0,0,0,0,0,1,1,1,0,0,0],[0,0,0,0,0,0,0,1,1,0,0,0,0]])","6"],["max_area_of_island([[0,0,0,0,0,0,0,0]])","0"]],
h:[`Islands template, but the sink function returns how many cells it sank.`],
sol:R`def max_area_of_island(grid):
    rows, cols = len(grid), len(grid[0])
    def area(r, c):
        if r < 0 or r >= rows or c < 0 or c >= cols or grid[r][c] != 1:
            return 0
        grid[r][c] = 0
        return 1 + area(r + 1, c) + area(r - 1, c) + area(r, c + 1) + area(r, c - 1)
    return max((area(r, c) for r in range(rows) for c in range(cols)), default=0)`,why:`Recursive DFS version for comparison.`});
P({id:"g4",tp:"graph",t:"Rotting oranges",d:"M",pr:1,lc:"rotting-oranges",p:`0 empty, 1 fresh, 2 rotten. Each minute rot spreads to the neighbours: the cells directly up, down, left and right. Minutes until none fresh, or −1 if impossible.`,
sig:"oranges_rotting(grid)",T:[["oranges_rotting([[2,1,1],[1,1,0],[0,1,1]])","4"],["oranges_rotting([[2,1,1],[0,1,1],[1,0,1]])","-1"],["oranges_rotting([[0,2]])","0"]],
h:[`Multi-source BFS: start the queue with ALL rotten oranges at once.`,`Count fresh oranges; each BFS round is one minute.`],
sol:R`from collections import deque

def oranges_rotting(grid):
    rows, cols = len(grid), len(grid[0])
    q = deque()
    fresh = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == 2:
                q.append((r, c))
            elif grid[r][c] == 1:
                fresh += 1
    minutes = 0
    while q and fresh:
        for _ in range(len(q)):                    # one minute
            r, c = q.popleft()
            for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nr, nc = r + dr, c + dc
                if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 1:
                    grid[nr][nc] = 2
                    fresh -= 1
                    q.append((nr, nc))
        minutes += 1
    return -1 if fresh else minutes`,why:`BFS = "spreading in rounds". O(rows × cols).`});
P({id:"g5",tp:"graph",t:"Course schedule (can finish?)",d:"M",pr:2,lc:"course-schedule",p:`prerequisites[i] = [a, b] means take b before a. Can you finish all n courses (no cycles)?`,
sig:"can_finish(n, prerequisites)",T:[["can_finish(2, [[1, 0]])","True"],["can_finish(2, [[1, 0], [0, 1]])","False"],["can_finish(3, [])","True"]],
h:[`Topological sort (Kahn's algorithm): count incoming edges; start with courses that have 0.`,`Taking a course reduces its dependents' counts. If you take all n, no cycle.`],
sol:R`from collections import defaultdict, deque

def can_finish(n, prerequisites):
    graph = defaultdict(list)
    indegree = [0] * n
    for course, pre in prerequisites:
        graph[pre].append(course)
        indegree[course] += 1
    q = deque(i for i in range(n) if indegree[i] == 0)
    taken = 0
    while q:
        c = q.popleft()
        taken += 1
        for nxt in graph[c]:
            indegree[nxt] -= 1
            if indegree[nxt] == 0:
                q.append(nxt)
    return taken == n`,why:`Topological sort, O(V + E). Real-world: build systems, task dependencies.`});
P({id:"g6",tp:"graph",t:"Course schedule II (an order)",d:"M",pr:3,lc:"course-schedule-ii",p:`prerequisites[i] = [a, b] means take b before a. Return a valid order to take all n courses (any valid order is accepted), or [] if impossible.`,
sig:"find_order(n, prerequisites)",setup:R`def _valid(n, pre):
    order = find_order(n, pre)
    if len(order) != n:
        return order
    pos = {c: i for i, c in enumerate(order)}
    return all(pos[b] < pos[a] for a, b in pre)`,
T:[["_valid(2, [[1, 0]])","True","n=2, [[1,0]] gives a valid order"],["_valid(4, [[1,0],[2,0],[3,1],[3,2]])","True","n=4 gives a valid order"],["find_order(2, [[1, 0], [0, 1]])","[]"]],
h:[`Same as can_finish, but record the order courses are taken.`],
sol:R`from collections import defaultdict, deque

def find_order(n, prerequisites):
    graph = defaultdict(list)
    indegree = [0] * n
    for course, pre in prerequisites:
        graph[pre].append(course)
        indegree[course] += 1
    q = deque(i for i in range(n) if indegree[i] == 0)
    order = []
    while q:
        c = q.popleft()
        order.append(c)
        for nxt in graph[c]:
            indegree[nxt] -= 1
            if indegree[nxt] == 0:
                q.append(nxt)
    return order if len(order) == n else []`,why:`Kahn's algorithm again.`});
P({id:"g7",tp:"graph",t:"Shortest path in a binary matrix",d:"M",pr:3,lc:"shortest-path-in-binary-matrix",p:`Shortest clear path (0 cells, 8 directions) from top-left to bottom-right, counting cells. −1 if none.`,
sig:"shortest_path(grid)",T:[["shortest_path([[0,1],[1,0]])","2"],["shortest_path([[0,0,0],[1,1,0],[1,1,0]])","4"],["shortest_path([[1,0,0],[1,1,0],[1,1,0]])","-1"]],
h:[`Shortest path in an unweighted grid = BFS.`],
sol:R`from collections import deque

def shortest_path(grid):
    n = len(grid)
    if grid[0][0] or grid[n - 1][n - 1]:
        return -1
    q = deque([(0, 0, 1)])
    grid[0][0] = 1                                  # visited
    while q:
        r, c, d = q.popleft()
        if r == n - 1 and c == n - 1:
            return d
        for dr in (-1, 0, 1):
            for dc in (-1, 0, 1):
                nr, nc = r + dr, c + dc
                if 0 <= nr < n and 0 <= nc < n and grid[nr][nc] == 0:
                    grid[nr][nc] = 1
                    q.append((nr, nc, d + 1))
    return -1`,why:`BFS finds the shortest path first in unweighted graphs. Mark visited when you ENQUEUE.`});
P({id:"g8",tp:"graph",t:"Connected components",d:"M",pr:2,lc:"number-of-connected-components-in-an-undirected-graph",p:`n nodes, undirected edges. How many connected groups?`,
sig:"count_components(n, edges)",T:[["count_components(5, [[0, 1], [1, 2], [3, 4]])","2"],["count_components(5, [[0, 1], [1, 2], [2, 3], [3, 4]])","1"],["count_components(3, [])","3"]],
h:[`Build an adjacency list (both directions). DFS from each unvisited node; count starts.`],
sol:R`from collections import defaultdict

def count_components(n, edges):
    graph = defaultdict(list)
    for a, b in edges:
        graph[a].append(b)
        graph[b].append(a)
    seen = set()
    count = 0
    for start in range(n):
        if start in seen:
            continue
        count += 1
        stack = [start]
        seen.add(start)
        while stack:
            node = stack.pop()
            for nb in graph[node]:
                if nb not in seen:
                    seen.add(nb)
                    stack.append(nb)
    return count`,why:`Adjacency list + visited set: the base of every graph question.`});
P({id:"g9",tp:"graph",t:"Find if path exists",d:"E",pr:2,lc:"find-if-path-exists-in-graph",p:`Is there a path from source to destination? The edges are undirected: each one can be used both ways.`,
sig:"valid_path(n, edges, source, destination)",T:[["valid_path(3, [[0,1],[1,2],[2,0]], 0, 2)","True"],["valid_path(6, [[0,1],[0,2],[3,5],[5,4],[4,3]], 0, 5)","False"],["valid_path(1, [], 0, 0)","True"]],
h:[`BFS or DFS from source; return True if you reach destination.`],
sol:R`from collections import defaultdict, deque

def valid_path(n, edges, source, destination):
    graph = defaultdict(list)
    for a, b in edges:
        graph[a].append(b)
        graph[b].append(a)
    seen = {source}
    q = deque([source])
    while q:
        node = q.popleft()
        if node == destination:
            return True
        for nb in graph[node]:
            if nb not in seen:
                seen.add(nb)
                q.append(nb)
    return False`,why:`The plainest BFS.`});
P({id:"g10",tp:"graph",t:"Word ladder",d:"H",pr:3,lc:"word-ladder",p:`Change one letter at a time (each step must be in <code>word_list</code>). Length of the shortest sequence from begin to end, or 0.`,
sig:"ladder_length(begin, end, word_list)",T:[["ladder_length('hit', 'cog', ['hot','dot','dog','lot','log','cog'])","5"],["ladder_length('hit', 'cog', ['hot','dot','dog','lot','log'])","0"]],
h:[`BFS where neighbours are words one letter different.`,`Try every position × every letter a–z and check membership in a set.`],
sol:R`from collections import deque

def ladder_length(begin, end, word_list):
    words = set(word_list)
    if end not in words:
        return 0
    q = deque([(begin, 1)])
    seen = {begin}
    while q:
        word, steps = q.popleft()
        if word == end:
            return steps
        for i in range(len(word)):
            for ch in "abcdefghijklmnopqrstuvwxyz":
                nxt = word[:i] + ch + word[i + 1:]
                if nxt in words and nxt not in seen:
                    seen.add(nxt)
                    q.append((nxt, steps + 1))
    return 0`,why:`"Shortest number of steps" → BFS, even when the graph is implicit.`});
P({id:"g11",tp:"graph",t:"Network delay time (Dijkstra)",d:"M",pr:4,lc:"network-delay-time",p:`times[i] = [from, to, minutes]. Signal starts at k. How long until all n nodes receive it (−1 if never)?`,
sig:"network_delay_time(times, n, k)",T:[["network_delay_time([[2,1,1],[2,3,1],[3,4,1]], 4, 2)","2"],["network_delay_time([[1,2,1]], 2, 1)","1"],["network_delay_time([[1,2,1]], 2, 2)","-1"]],
h:[`Dijkstra: a min-heap of (time, node). Pop the closest; skip if already finalised.`],
sol:R`import heapq
from collections import defaultdict

def network_delay_time(times, n, k):
    graph = defaultdict(list)
    for u, v, w in times:
        graph[u].append((v, w))
    dist = {}
    heap = [(0, k)]
    while heap:
        d, node = heapq.heappop(heap)
        if node in dist:
            continue
        dist[node] = d
        for nb, w in graph[node]:
            if nb not in dist:
                heapq.heappush(heap, (d + w, nb))
    return max(dist.values()) if len(dist) == n else -1`,why:`Weighted shortest path → Dijkstra, O(E log V). Rare, but good to recognise.`});
}
