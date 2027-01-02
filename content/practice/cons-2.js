// Constraints for problems, Core patterns (second half), Python in depth, and Trees, graphs, heaps and dynamic programming (first half). One line each: "problem id: limit | limit" (see cons-1.js).
CNS(`
lt7: 0 ≤ len(nums) ≤ 10⁵ | every number is 0, 1 or 2 | use O(1) extra memory
lx20: 1 ≤ len(a), len(b), len(c) ≤ 10⁵ | all three lists are sorted
bdsa-two-1: 2 ≤ len(a) ≤ 10⁵ | a is sorted, duplicates allowed
bdsa-two-2: 0 ≤ len(a) ≤ 10⁵ | a is sorted, duplicates allowed
bdsa-two-3: 0 ≤ len(a) ≤ 1000 | a can have duplicates and negative numbers
xb15: 0 ≤ len(a) ≤ 10⁵ | a is sorted
r1: 1 ≤ len(prices) ≤ 10⁵ | 0 ≤ prices[i] ≤ 10⁴
r2: 1 ≤ len(nums) ≤ 10⁵ | −10⁴ ≤ nums[i] ≤ 10⁴ | nums can be all negative
r3: 1 ≤ len(nums) ≤ 10⁵ | every nums[i] is 0 or 1
r4: 0 ≤ len(s) ≤ 5 × 10⁴ | s can have letters, digits, symbols and spaces
sw1: 1 ≤ k ≤ len(nums) ≤ 10⁵ | −10⁴ ≤ nums[i] ≤ 10⁴
sw2: 1 ≤ target ≤ 10⁹ | 1 ≤ len(nums) ≤ 10⁵ | 1 ≤ nums[i] ≤ 10⁴
sw3: 0 ≤ len(s) ≤ 10⁵ | s has only capital letters | 0 ≤ k ≤ 10⁵
sw4: 1 ≤ len(s1), len(s2) ≤ 10⁴ | both have only lowercase letters | s1 can be longer than s2
sw5: 1 ≤ len(s), len(p) ≤ 3 × 10⁴ | both have only lowercase letters
sw6: 1 ≤ len(nums) ≤ 10⁵ | every nums[i] is 0 or 1 | 0 ≤ k ≤ 10⁵
lsw1: 1 ≤ k ≤ len(nums) ≤ 10⁵ | nums can have negative numbers
lsw2: 1 ≤ k ≤ len(nums) ≤ 10⁵
lsw4: 0 ≤ len(s) ≤ 10⁵
lsw5: 0 ≤ len(nums) ≤ 10⁵ | 0 ≤ nums[i] ≤ 10⁴ | 0 ≤ limit ≤ 10⁹
lsw6: 1 ≤ k ≤ len(nums) ≤ 10⁵ | −10⁴ ≤ nums[i] ≤ 10⁴
lsw7: 1 ≤ len(s), len(t) ≤ 10⁵ | both have only letters; case matters | if there is an answer, it's the only one of that length
bdsa-window-1: 1 ≤ k ≤ len(a) ≤ 10⁵ | a can have negative numbers
bdsa-window-2: 0 ≤ len(s) ≤ 10⁵
bdsa-window-3: 1 ≤ len(a) ≤ 10⁵ | 1 ≤ a[i] ≤ 10⁴ | t ≥ 1
xb16: 1 ≤ len(a), len(s) ≤ 10⁵ | 1 ≤ k ≤ len(a) | for shortest_at_least, every number in a is positive
a2: 2 ≤ len(nums) ≤ 10⁵ | −30 ≤ nums[i] ≤ 30 | nums can have one or more zeros
la4: 0 ≤ len(nums), len(queries) ≤ 10⁵ | 0 ≤ i ≤ j < len(nums)
la5: 0 ≤ len(nums) ≤ 2 × 10⁴ | −1000 ≤ nums[i] ≤ 1000 | −10⁷ ≤ k ≤ 10⁷
la7: 0 ≤ len(nums) ≤ 10⁵ | every nums[i] is 0 or 1
lx21: 1 ≤ rows, columns ≤ 100 | −1000 ≤ m[r][c] ≤ 1000
bdsa-prefix-1: 0 ≤ len(a) ≤ 10⁵ | a can have negative numbers
bdsa-prefix-2: 0 ≤ i ≤ j < len(a) ≤ 10⁵ | pre is one longer than a and starts with 0
bdsa-prefix-3: 0 ≤ len(a) ≤ 10⁵ | a can have negative numbers and zeros
xb17: 0 ≤ len(a) ≤ 10⁵ | 0 ≤ i ≤ j < len(a) | 1 ≤ n ≤ 10⁵, 0 ≤ len(updates) ≤ 10⁵
s1: 1 ≤ len(s) ≤ 10⁴ | s has only ( ) [ ] { }
s2: 1 ≤ len(operations) ≤ 1000 | every operation is valid when it comes
s3: 1 ≤ len(s) ≤ 10⁵ | s has only lowercase letters
s4: up to 3 × 10⁴ calls | pop, top and get_min are only called when the stack isn't empty | values can be negative and can repeat
sk4: 1 ≤ len(path) ≤ 3000 | path starts with /
sk5: 1 ≤ len(s) ≤ 30; the decoded string is at most 10⁵ long | s is always valid, and counts can have several digits
sk7: 1 ≤ len(s), len(t) ≤ 10⁵ | lowercase letters and # only | # on empty text does nothing
lk1: 0 ≤ len(ops) ≤ 10⁵
lk2: 0 ≤ len(s) ≤ 10⁵ | s has only ( ) [ ] { }
lk5: 1 ≤ len(rocks) ≤ 10⁴ | −1000 ≤ rocks[i] ≤ 1000 | rocks[i] is never 0
lx22: 0 ≤ rows, columns ≤ 200 | every row has the same length
bdsa-stack-1: 0 ≤ len(s) ≤ 10⁵ | s can have other characters too
bdsa-stack-2: 0 ≤ len(s) ≤ 10⁵ | s can have other characters too
bdsa-stack-3: 1 ≤ len(tokens) ≤ 10⁴ | the expression is always valid | no division by zero
xb18: 0 ≤ len(s) ≤ 10⁵ | up to 10⁵ calls | pop and get_min are only called when the stack isn't empty
sk6: up to 100 calls | pop and peek are only called when the queue isn't empty
pc8: 1 ≤ size ≤ 1000 | up to 10⁴ calls to next
pc9: max_requests ≥ 1 | window_seconds ≥ 1 | t never goes back from one call to the next
oc6: up to 10⁵ calls | times never go back | several hits can have the same time
lk6: 0 ≤ len(times) ≤ 10⁴ | times is sorted, without duplicates
lk7: 1 ≤ start ≤ 10⁴ | 1 ≤ target ≤ 10⁴
lx23: 1 ≤ len(nums) ≤ 10⁵ | −10⁵ ≤ nums[i] ≤ 10⁵ | 1 ≤ k ≤ 10⁹
bdsa-queue-1: 0 ≤ len(names) ≤ 10⁵ | 0 ≤ k ≤ 10⁵
bdsa-queue-2: 0 ≤ len(names) ≤ 1000 | 1 ≤ k ≤ 1000 | names are unique
bdsa-queue-3: 1 ≤ k ≤ len(a) ≤ 10⁵ | a can have negative numbers
xb20: up to 10⁵ calls | limit ≥ 1 and window ≥ 1 | t never goes back from one call to the next
ll1: 0 to 5000 nodes | the list can be empty (None)
ll2: 0 to 50 nodes in each list | both lists are sorted
ll3: 0 to 10⁴ nodes | use O(1) extra memory
ll4: 1 to 100 nodes
ll5: 1 to 30 nodes | n is from 1 to the number of nodes
ll6: 1 to 10⁵ nodes | each value is one digit
ll7: 0 to 300 nodes | the list is sorted
ll8: 1 to 100 nodes in each list | 0 ≤ digit ≤ 9 | no leading zeros, except the number 0 itself
ll9: 0 to 10⁴ nodes | the first nodes can have the value too
ll10: 0 to 10⁴ nodes
ll11: 0 to 500 nodes | 0 ≤ k ≤ 2 × 10⁹
ll12: 1 to 5 × 10⁴ nodes | change the links, not the values
ll13: 0 to 5 × 10⁴ nodes | −10⁵ ≤ value ≤ 10⁵
ll14: 0 to 3 × 10⁴ nodes in each list | compare nodes, not values: two different nodes can have equal values
lx24: 0 to 5000 nodes | 1 ≤ k ≤ 5000
bdsa-ll-1: 0 to 10⁵ nodes
bdsa-ll-2: 0 to 10⁵ nodes
bdsa-ll-3: 0 to 10⁵ nodes | use O(1) extra memory
xb21: 0 to 10⁵ nodes | middle gets a list with at least one node
zm17: nesting is at most 100 deep | lists can be empty
lx25: 1 ≤ len(num) ≤ 10 | num has only digits | a number in an expression can't start with 0, except 0 itself
bdsa-recursion-1: 0 ≤ n ≤ 10⁵ | x can be negative
bdsa-recursion-2: nesting is at most 100 deep | lists can be empty
bdsa-recursion-3: 0 ≤ len(a) ≤ 10 | the items are different
xb22: 0 ≤ n ≤ 10⁵ | nesting is at most 100 deep | 0 ≤ len(a) ≤ 10
so1: 1 ≤ len(nums) ≤ 10⁵ | every number is 0, 1 or 2 | use O(1) extra memory
so2: 0 ≤ len(nums) ≤ 5 × 10⁴ | nums can have duplicates and negative numbers
so4: 0 ≤ len(nums) ≤ 5 × 10⁴ | nums can have duplicates
lx2: 0 ≤ len(a) ≤ 1000
lx26: 1 ≤ len(nums) ≤ 10⁵ | 0 ≤ nums[i] ≤ 10⁹
bdsa-sort-1: 0 ≤ len(a), len(b) ≤ 10⁵ | both lists are sorted
bdsa-sort-2: 0 ≤ len(a) ≤ 10⁵
bdsa-sort-3: 0 ≤ len(a) ≤ 10⁵
xb23: 0 ≤ len(a) ≤ 10⁵ for merge_sort_by, up to 1000 for insertion_sort | key takes one item and returns something you can compare
bs1: 0 ≤ len(nums) ≤ 10⁵ | nums is sorted, without duplicates
bs2: 1 ≤ len(nums) ≤ 10⁴ | nums is sorted, without duplicates
bs3: 0 ≤ len(nums) ≤ 10⁵ | nums is sorted, duplicates allowed | O(log n) expected
bs4: 1 ≤ len(nums) ≤ 5000 | all numbers are different
bs5: 1 ≤ len(nums) ≤ 5000 | all numbers are different | the rotation can be 0
bs6: 0 ≤ x ≤ 2³¹
bs7: 1 ≤ rows, columns ≤ 100 | O(log(rows × columns)) expected
bs8: 1 ≤ len(piles) ≤ 10⁴ | len(piles) ≤ h ≤ 10⁹ | 1 ≤ piles[i] ≤ 10⁹
bs9: 1 ≤ len(nums) ≤ 1000 | neighbours are never equal | with several peaks, any one is fine
bs10: 1 ≤ days ≤ len(weights) ≤ 5 × 10⁴ | 1 ≤ weights[i] ≤ 500
bs11: 1 ≤ len(nums) ≤ 10⁵, always odd | nums is sorted
bs12: up to 2 × 10⁵ calls | timestamps of one key only go up | key can be one that was never set
bs13: 0 ≤ len(a), len(b) ≤ 1000, not both empty | both lists are sorted
bdsa-bsearch-1: 0 ≤ len(a) ≤ 10⁵ | a is sorted, duplicates allowed
bdsa-bsearch-2: 0 ≤ len(a) ≤ 10⁵ | a is sorted, duplicates allowed
bdsa-bsearch-3: 1 ≤ len(weights) ≤ 5 × 10⁴ | 1 ≤ weights[i] ≤ 500 | 1 ≤ days ≤ 5 × 10⁴
xb24: 0 ≤ len(a) ≤ 10⁵ | a is sorted, duplicates allowed | len(piles) ≤ h
xpd1: grid has at least one row | the inner lists hold numbers
bpd-names-1: every call returns new objects, also the inner list and dict
bpd-names-2: values can be numbers, strings, lists or dicts | don't change base or override
bpd-names-3: values can be numbers, strings, lists or dicts | get is only called with keys that exist
xpd2: names, sounds and breeds are strings
bpd-oop-1: title and author are strings that aren't empty
bpd-oop-2: limit ≥ 0 | book has checkout() and give_back() as in Book
bpd-oop-3: two books can have the same title
xpd3: 0 ≤ len(songs) ≤ 1000 | songs are strings
bpd-dunder-1: n and d are ints and can be negative | d can be 0: that raises an error
bpd-dunder-2: n and d are ints and can be negative | d can be 0: that raises an error
bpd-dunder-3: n and d are ints and can be negative | d can be 0: that raises an error
xpd4: the wrapped function can take any arguments and return any value
bpd-decorators-1: path is a string and is registered once
bpd-decorators-2: user is a dict; "roles" can be missing
bpd-decorators-3: path can be one that isn't in the table | the counted function can take any arguments
xpd5: n ≥ 0 | nums can be an endless iterator
bpd-generators-1: lines can be bad: too few parts, or empty | the message can have spaces
bpd-generators-2: entries can be endless | n ≥ 0
bpd-generators-3: entries are in time order | there can be no entries
xpd6: name is a tag name such as "b" | the block can raise an error
bpd-context-1: 1 ≤ size ≤ 1000 | release gets a name the pool gave out
bpd-context-2: 1 ≤ size ≤ 1000 | the block can raise an error
bpd-context-3: 1 ≤ size ≤ 1000 | the block can raise an error
xpd7: tasks ≥ 1 | times aren't empty and every time is ≥ 0
bpd-gil-1: cpu ≥ 0 and wait ≥ 0
bpd-gil-2: 0 ≤ len(tasks) ≤ 1000 | cpu ≥ 0 and wait ≥ 0
bpd-gil-3: 0 ≤ len(tasks) ≤ 1000 | cores ≥ 1 | threads ≥ 1
xpd8: n can be negative: then add raises an error | durations aren't empty and every one is ≥ 0 | workers ≥ 1
bpd-threads-1: jobs can be any value except None | several threads can call it at once
bpd-threads-2: 0 ≤ len(durations) ≤ 1000 | every duration is ≥ 0 | workers ≥ 1
bpd-threads-3: 0 ≤ len(plans) ≤ 100 | a thread takes each lock at most once
xpd9: 0 ≤ steps ≤ 100 | every coroutine ends
bpd-async-1: the coroutine only awaits sleep(t), with t ≥ 0
bpd-async-2: 0 ≤ len(coros) ≤ 100 | the coroutines only await sleep(t), with t ≥ 0
bpd-async-3: 0 ≤ len(coros) ≤ 100 | limit ≥ 1 | the coroutines only await sleep(t), with t ≥ 0
xpd10: priority is an int | two tasks can have the same priority
bpd-typing-1: the types are the ones given for each field
bpd-typing-2: env has only strings | names that aren't settings are ignored
bpd-typing-3: both arguments are Settings | don't change s
xpd11: rows aren't empty | the functions can raise any error
bpd-pytest-1: both values can be compared with == and shown with repr
bpd-pytest-2: 0 ≤ len(ns) ≤ 1000 | values can be things that aren't functions
bpd-pytest-3: every row is a tuple of arguments | tests without rows run once
xpd12: limit ≥ 1 | the cache drops its oldest item first
bpd-memory-1: names are unique strings | only objects that exist are used
bpd-memory-2: names are unique strings | only objects that exist are used
bpd-memory-3: names are unique strings | only objects that exist are used
xpd13: src is valid Python | code has only the instructions in the problem
bpd-bytecode-1: 0 ≤ len(code) ≤ 1000 | the stack always has enough values
bpd-bytecode-2: 0 ≤ len(code) ≤ 1000 | the stack always has enough values | a LOAD can name a variable that was never stored
bpd-bytecode-3: 0 ≤ len(code) ≤ 1000 | jump targets are from 0 to len(code) | the program can loop forever: then an error is raised
sk1: 1 ≤ len(temps) ≤ 10⁵ | 30 ≤ temps[i] ≤ 100
sk3: 0 ≤ len(nums1) ≤ len(nums2) ≤ 1000 | all numbers in nums2 are different | every number of nums1 is in nums2
lt6: 0 ≤ len(height) ≤ 2 × 10⁴ | 0 ≤ height[i] ≤ 10⁵
lk4: 0 ≤ len(nums) ≤ 10⁵ | nums can have duplicates
lk8: 0 ≤ len(heights) ≤ 10⁵ | 0 ≤ heights[i] ≤ 10⁴
bdsa-monostack-1: 0 ≤ len(a) ≤ 10⁵ | a can have duplicates
bdsa-monostack-2: 1 ≤ len(t) ≤ 10⁵ | "warmer" means strictly higher
bdsa-monostack-3: 0 ≤ len(h) ≤ 10⁵ | 0 ≤ h[i] ≤ 10⁴
xb19: 0 ≤ len(t), len(h) ≤ 10⁵ | heights are ≥ 0
tr1: 0 to 10⁴ nodes, at most 500 levels deep
tr2: 0 to 100 nodes
tr3: 0 to 100 nodes in each tree
tr4: 1 to 1000 nodes
tr5: 0 to 2000 nodes
tr6: 0 to 100 nodes
tr7: 0 to 5000 nodes, at most 500 levels deep | values and target can be negative | the path must end at a leaf
tr8: 1 to 10⁴ nodes, at most 500 levels deep | the path doesn't have to go through the root
tr12: 0 to 100 nodes
tr13: 0 to 5000 nodes, at most 500 levels deep
lx27: 0 to 1000 nodes, at most 500 levels deep | an empty tree needs 0 cameras
bdsa-tree-1: 0 to 10⁴ nodes, at most 500 levels deep
bdsa-tree-2: 0 to 10⁴ nodes | values can be negative
bdsa-tree-3: 0 to 10⁴ nodes, at most 500 levels deep | the path doesn't have to go through the root
xb25: 0 to 10⁴ nodes, at most 500 levels deep
tr9: 1 to 10⁴ nodes, at most 500 levels deep | equal values make the tree invalid
tr10: 2 to 10⁵ nodes, all with different values | p and q are different and both are in the tree
tr11: 1 ≤ k ≤ number of nodes ≤ 10⁴
tr14: 0 to 5000 nodes, all with different values
tr15: 0 to 10⁴ nodes, all with different values | at most 500 levels deep | val isn't in the tree yet
lx28: 2 to 1000 nodes, at most 500 levels deep | exactly two values were swapped
bdsa-bst-1: 0 to 10⁴ nodes, at most 500 levels deep | v can already be in the tree
bdsa-bst-2: 0 ≤ len(vals) ≤ 500
bdsa-bst-3: 1 ≤ k ≤ number of nodes ≤ 10⁴
xb26: 0 to 10⁴ nodes, at most 500 levels deep | v can already be in the tree
hp1: 1 ≤ k ≤ len(nums) ≤ 10⁵ | nums can have duplicates: they count separately
hp2: 1 ≤ k ≤ len(points) ≤ 10⁴ | −10⁴ ≤ x, y ≤ 10⁴ | any order is fine; the answer is unique
hp3: 1 ≤ len(stones) ≤ 1000 | 1 ≤ stones[i] ≤ 1000
hp4: 1 ≤ k ≤ 10⁴ | 0 ≤ len(nums) ≤ 10⁴ | after each add there are at least k numbers | up to 10⁴ calls
hp5: 0 ≤ len(lists) ≤ 10⁴ | every list is sorted; lists can be empty | at most 10⁴ numbers in all
hp8: 1 ≤ len(tasks) ≤ 10⁴ | tasks are capital letters | 0 ≤ n ≤ 100
hp9: 1 ≤ len(s) ≤ 500 | s has only lowercase letters
hp10: 1 ≤ n ≤ 300 | 1 ≤ k ≤ n² | rows and columns are sorted
hp11: 1 ≤ len(sticks) ≤ 10⁴ | 1 ≤ sticks[i] ≤ 10⁴
hp12: 0 ≤ len(s) ≤ 5 × 10⁵ | upper and lower case are different
bdsa-heap-1: 0 ≤ len(a) ≤ 10⁵ | 1 ≤ k ≤ 10⁵; k can be bigger than the list
bdsa-heap-2: 0 ≤ len(lists) ≤ 1000 | every list is sorted; lists can be empty
bdsa-heap-3: 0 ≤ len(jobs) ≤ 10⁴ | arrival ≥ 0 | there can be gaps with no job
xb27: 1 ≤ len(nums) ≤ 10⁵ | k ≥ 1 | every list is sorted; lists can be empty
g2: 1 ≤ rows, columns ≤ 50 | the start is inside the image | color can be the colour it already has
g8: 1 ≤ n ≤ 2000 | 0 ≤ len(edges) ≤ 5000 | nodes are 0 to n − 1
g9: 1 ≤ n ≤ 2 × 10⁵ | nodes are 0 to n − 1 | source can equal destination
lx29: 2 ≤ n ≤ 10⁴ | 1 ≤ len(edges) ≤ 10⁴ | the network is connected, without repeated edges
bdsa-graph-1: 0 ≤ len(edges) ≤ 10⁴ | a road joins two different places
bdsa-graph-2: 0 ≤ len(edges) ≤ 10⁴ | start can be a place without roads
bdsa-graph-3: 1 ≤ n ≤ 10⁴ | 0 ≤ len(edges) ≤ 10⁴
xb28: 1 ≤ n ≤ 10⁴ | 0 ≤ len(edges) ≤ 10⁴ | src can equal dst | every row of the grid has the same length
g5: 1 ≤ n ≤ 2000 | 0 ≤ len(prerequisites) ≤ 5000 | courses are 0 to n − 1
g6: 1 ≤ n ≤ 2000 | 0 ≤ len(prerequisites) ≤ 5000 | courses are 0 to n − 1
lx3: 0 ≤ len(edges) ≤ 10⁴ | order has every task exactly once
lx30: 1 ≤ rows, columns ≤ 200 | 0 ≤ grid[r][c] ≤ 2³¹
bdsa-topo-1: 1 ≤ n ≤ 10⁴ | 0 ≤ len(edges) ≤ 10⁴
bdsa-topo-2: 1 ≤ n ≤ 10⁴ | 0 ≤ len(edges) ≤ 10⁴ | the courses can have a cycle
bdsa-topo-3: 1 ≤ n ≤ 10⁴ | 0 ≤ len(edges) ≤ 10⁴ | the courses can have a cycle
xb29: 1 ≤ n ≤ 10⁴ | 0 ≤ len(edges) ≤ 10⁴ | the courses can have a cycle
bt2: 0 ≤ len(nums) ≤ 10 | all numbers are different | the subsets can be in any order
bt3: 1 ≤ len(nums) ≤ 6 | all numbers are different | the orderings can be in any order
bt4: 1 ≤ len(candidates) ≤ 30 | 1 ≤ target ≤ 40 | all candidates are different and ≥ 1
bt5: 0 ≤ len(digits) ≤ 4 | digits has only 2 to 9
bt6: 1 ≤ n ≤ 8 | the strings can be in any order
bt7: 1 ≤ rows, columns ≤ 6 | 1 ≤ len(word) ≤ 15 | only letters
bt8: nesting is at most 100 deep | lists can be empty
bt9: 1 ≤ len(nums) ≤ 10 | nums can have duplicates
bt10: 1 ≤ len(candidates) ≤ 100 | 1 ≤ target ≤ 30 | candidates can have duplicates
bt11: 1 ≤ len(s) ≤ 16 | s has only lowercase letters
bt12: 1 ≤ n ≤ 9
bt13: 1 ≤ len(nums) ≤ 8 | nums can have duplicates
bdsa-back-1: 0 ≤ len(a) ≤ 7 | the items are different
bdsa-back-2: 0 ≤ k ≤ n ≤ 15
bdsa-back-3: 1 ≤ n ≤ 9
xb33: 0 ≤ len(nums) ≤ 10 | all numbers in cands are different and ≥ 1 | 1 ≤ n ≤ 8
gr1: 1 ≤ len(nums) ≤ 10⁴ | 0 ≤ nums[i] ≤ 10⁵
gr2: 1 ≤ len(bed) ≤ 2 × 10⁴ | every bed[i] is 0 or 1, and no two flowers are next to each other yet | 0 ≤ n ≤ len(bed)
gr3: 0 ≤ len(greed), len(sizes) ≤ 3 × 10⁴ | a child gets at most one cookie
gr4: 1 ≤ len(gas) ≤ 10⁵, and cost has the same length | 0 ≤ gas[i], cost[i] ≤ 10⁴ | there is at most one answer
gr5: 1 ≤ len(prices) ≤ 3 × 10⁴ | 0 ≤ prices[i] ≤ 10⁴
gr6: 0 ≤ len(bills) ≤ 10⁵ | every bill is 5, 10 or 20 | you start without any change
`);
