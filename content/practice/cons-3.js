// Constraints for problems, Trees, graphs, heaps and dynamic programming (second half), Advanced algorithms, and OOP and design patterns. One line each: "problem id: limit | limit" (see cons-1.js).
CNS(`
gr7: 1 ≤ len(nums) ≤ 10⁴ | 0 ≤ nums[i] ≤ 1000 | the last index can always be reached
gr8: 1 ≤ len(s) ≤ 500 | s has only lowercase letters
gr9: 0 ≤ len(points) ≤ 10⁵ | start ≤ end, and both can be negative
gr10: 1 ≤ len(people) ≤ 5 × 10⁴ | nobody weighs more than limit
gr11: 1 ≤ len(s) ≤ 100 | s has only ( ) and *
gr12: 1 ≤ len(ratings) ≤ 2 × 10⁴ | 0 ≤ ratings[i] ≤ 2 × 10⁴
bdsa-greedy-1: 0 ≤ len(meetings) ≤ 10⁵ | start < end
bdsa-greedy-2: 0 ≤ len(meetings) ≤ 10⁵ | start < end
bdsa-greedy-3: 1 ≤ len(a) ≤ 10⁴ | 0 ≤ a[i] ≤ 1000
xb34: 1 ≤ len(a) ≤ 10⁴ | start < end in every talk | the coins are ones where greedy works
in1: 1 ≤ len(intervals) ≤ 10⁴ | start ≤ end | intervals can come in any order
in2: 0 ≤ len(intervals) ≤ 10⁴ | intervals is sorted by start and nothing in it overlaps
in3: 0 ≤ len(intervals) ≤ 10⁴ | start < end | a meeting can start when another one ends
in4: 0 ≤ len(intervals) ≤ 10⁴ | start < end
in5: 1 ≤ len(intervals) ≤ 10⁵ | start < end | intervals that only touch don't overlap
lx32: 1 ≤ len(schedules) ≤ 50 | start < end | each person's list is sorted and has no overlaps
bdsa-intervals-1: 0 ≤ len(iv) ≤ 10⁴ | start ≤ end | intervals can come in any order
bdsa-intervals-2: 0 ≤ len(iv) ≤ 10⁴ | start ≤ end
bdsa-intervals-3: 0 ≤ len(iv) ≤ 10⁴ | day_start < day_end | busy intervals can overlap and go past the day
xb35: 0 ≤ len(iv) ≤ 10⁴ | start < end | intervals can come in any order
dp1: 1 ≤ n ≤ 45
dp2: 0 ≤ len(nums) ≤ 100 | 0 ≤ nums[i] ≤ 400
dp3: 1 ≤ len(coins) ≤ 12 | 0 ≤ amount ≤ 10⁴ | every coin is ≥ 1 and can be used many times
dp4: 2 ≤ len(cost) ≤ 1000 | 0 ≤ cost[i] ≤ 999
dp6: 1 ≤ len(nums) ≤ 2500 | −10⁴ ≤ nums[i] ≤ 10⁴
dp7: 1 ≤ len(s) ≤ 300 | 1 ≤ len(word_dict) ≤ 1000 | a word can be used many times
dp11: 1 ≤ len(s) ≤ 100 | s has only digits | s can have or start with 0
dp12: 1 ≤ len(nums) ≤ 2 × 10⁴ | −10 ≤ nums[i] ≤ 10
lx33: 0 ≤ len(s) ≤ 3 × 10⁴ | s has only ( and )
bdsa-dp-1: 0 ≤ n ≤ 1000
bdsa-dp-2: 1 ≤ len(cost) ≤ 1000 | 0 ≤ cost[i] ≤ 1000
bdsa-dp-3: 0 ≤ len(a) ≤ 10⁴ | a[i] ≥ 0
xb36: 0 ≤ n ≤ 1000 | 0 ≤ amount ≤ 10⁴ | steps and coins are ≥ 1 | 0 ≤ len(a) ≤ 10⁴
mb1: 1 ≤ len(nums) ≤ 3 × 10⁴, always odd | use O(1) extra memory
mb2: −2³¹ ≤ n ≤ 2³¹ − 1
mb3: 0 ≤ n ≤ 2³² − 1
mb9: 0 ≤ n ≤ 10⁵
lx16: 0 ≤ n ≤ 16
lx35: 1 ≤ len(nums) ≤ 10⁴ | 0 ≤ nums[i] ≤ 10⁹
bdsa-bits-1: 0 ≤ n ≤ 2⁶³
bdsa-bits-2: −2³¹ ≤ n ≤ 2³¹
bdsa-bits-3: 1 ≤ len(a) ≤ 10⁵, always odd | a can have negative numbers | use O(1) extra memory
xb38: 0 ≤ x ≤ 2³¹ | 0 ≤ k ≤ 31 | nums has the numbers from 0 to len(nums), except one
g1: 1 ≤ rows, columns ≤ 300 | every cell is "1" or "0"
g3: 1 ≤ rows, columns ≤ 30 | every cell is 0 or 1
g4: 1 ≤ rows, columns ≤ 10 | every cell is 0, 1 or 2
mx1: 1 ≤ n ≤ 20 | change the matrix you get, don't build another one
mx2: 1 ≤ rows, columns ≤ 10
mx3: 1 ≤ rows, columns ≤ 200
mx4: 1 ≤ rows, columns ≤ 1000
mx5: 1 ≤ n ≤ 100 | the matrix is square
mx6: 0 ≤ n ≤ 30
mx7: 1 ≤ rows, columns ≤ 20
mx8: the board is 9 × 9 | every cell is a digit from 1 to 9 or "." | the board doesn't have to be solvable
mx9: 1 ≤ rows, columns ≤ 25 | every cell is 0 or 1 | all cells change at the same time
mx10: 1 ≤ rows, columns ≤ 300 | O(rows + columns) expected
mx11: 1 ≤ rows, columns ≤ 100
lx36: 1 ≤ rows, columns ≤ 40 | every cell is 0 or 1 | 0 ≤ k ≤ rows × columns
bdsa-matrix-1: the matrix can be empty | every row has the same length
bdsa-matrix-2: the matrix can be empty | every row has the same length
bdsa-matrix-3: 1 ≤ rows, columns ≤ 50 | (r, c) is inside the matrix | don't change m
xb39: 1 ≤ rows, columns ≤ 100 | every row has the same length | grid cells are 0 or 1
mb4: −2³¹ ≤ x ≤ 2³¹ − 1
mb5: 0 ≤ a, b ≤ 10⁹ | a and b aren't both 0
mb6: 0 ≤ n ≤ 5 × 10⁶
mb7: 1 ≤ n ≤ 2³¹ − 1
mb8: 1 ≤ n ≤ 2³¹ − 1
mb10: 1 ≤ num ≤ 3999
mb11: 0 ≤ n ≤ 10⁹
lx37: 0 ≤ n ≤ 10⁹
bdsa-math-1: 0 ≤ a, b ≤ 10⁹ | a and b aren't both 0
bdsa-math-2: 0 ≤ len(nums) ≤ 100 | 1 ≤ nums[i] ≤ 1000
bdsa-math-3: 0 ≤ n ≤ 10⁶
xb40: 1 ≤ a, b ≤ 10⁹ | 0 ≤ n ≤ 10⁶ | 0 ≤ e ≤ 10¹⁸ | m ≥ 2
zm18: 0 ≤ len(s) ≤ 5 × 10⁴ | 0 ≤ k ≤ 50
zm19: 0 ≤ len(temps) ≤ 10⁵ | "warmer" means strictly higher
lx39: 0 ≤ len(s) ≤ 10⁴ | 1 ≤ len(words) ≤ 5000 | all words have the same length; words can repeat
lx46: desc is a short sentence and isn't empty | upper and lower case count the same
bdsa-patterns-1: 1 ≤ len(a) ≤ 10⁵ | a isn't sorted | the two items must be at different positions
bdsa-patterns-2: 1 ≤ len(a) ≤ 10⁵ | every a[i] is 0 or 1 | 0 ≤ k ≤ len(a)
bdsa-patterns-3: 1 ≤ len(a) ≤ 10⁵ | a can have one or more zeros
xb42: 0 ≤ len(a), len(s) ≤ 10⁵ | for pair_sorted, a is sorted
dx3: 1 ≤ n ≤ 10⁵ | 1 ≤ nums[i] ≤ n | don't change nums; use O(1) extra memory
dx4: 1 ≤ len(f) ≤ 10⁵ | every value of f is also a key
lx9: 0 ≤ len(nxt) ≤ 10⁵ | start can be a node that points nowhere
lx40: 1 ≤ len(nums) ≤ 5000 | −1000 ≤ nums[i] ≤ 1000 | nums[i] is never 0
bdsa-fastslow-1: 0 ≤ n ≤ 2³¹ − 1
bdsa-fastslow-2: 1 ≤ n ≤ 2³¹ − 1
bdsa-fastslow-3: 1 ≤ n ≤ 2³¹ − 1
xb43: 0 ≤ len(nxt) ≤ 10⁵ | cycle_length and middle get a list that fits them | use O(1) extra memory
dx5: 1 ≤ k ≤ len(nums) ≤ 10⁵ | nums can have duplicates
dx6: 1 ≤ len(nums) ≤ 10⁵ | nums can have duplicates
lx10: 0 ≤ p < len(a) ≤ 10⁵ | a can have duplicates
lx41: 1 ≤ len(nums) ≤ 5 × 10⁴ | 0 ≤ nums[i] ≤ 5000 | an answer always exists; any valid one is fine
bdsa-quickselect-1: 0 ≤ len(a) ≤ 10⁵ | pivot doesn't have to be in a
bdsa-quickselect-2: 1 ≤ k ≤ len(a) ≤ 10⁵ | a can have duplicates
bdsa-quickselect-3: 1 ≤ k ≤ len(points) ≤ 10⁴ | coordinates can be negative
xb44: 1 ≤ len(nums) ≤ 10⁵ | nums can have duplicates | 1 ≤ k ≤ len(nums) for kth_smallest
g7: 1 ≤ n ≤ 100 | the grid is n × n and every cell is 0 or 1
g10: 1 ≤ len(begin) ≤ 10 | 1 ≤ len(word_list) ≤ 5000 | all words have the same length and only lowercase letters
g11: 1 ≤ k ≤ n ≤ 100 | 1 ≤ len(times) ≤ 6000 | minutes are ≥ 0 | nodes are 1 to n
lx4: the graph has up to 10⁴ nodes | src is a node of the graph
bdsa-dijkstra-1: 0 ≤ len(edges) ≤ 10⁴ | minutes are ≥ 0
bdsa-dijkstra-2: 0 ≤ len(edges) ≤ 10⁴ | minutes are ≥ 0 | src can be a place without roads
bdsa-dijkstra-3: 0 ≤ len(edges) ≤ 10⁴ | minutes are ≥ 0 | src can equal dst
xb30: 0 ≤ len(edges) ≤ 10⁴ | minutes are ≥ 0 | dst can be out of reach
dx9: 1 ≤ n ≤ 100 | cities are 0 to n − 1 | 0 ≤ k < n | 0 < price ≤ 10⁴
dx10: 1 ≤ n ≤ 100 | cities are 0 to n − 1 | distances are ≥ 1
lx12: every edge's u and v is an index of dist | weights can be negative
lx42: 1 ≤ n ≤ 50 | the grid is n × n | all times are different, from 0 to n² − 1
bdsa-shortest-1: 1 ≤ n ≤ 500 | 0 ≤ len(edges) ≤ 5000 | weights can be negative, but there's no negative cycle
bdsa-shortest-2: 1 ≤ n ≤ 500 | 0 ≤ len(edges) ≤ 5000 | the graph doesn't have to be connected
bdsa-shortest-3: 1 ≤ n ≤ 100 | 0 ≤ src, dst < n | k ≥ 0 | prices are ≥ 0
xb46: 1 ≤ n ≤ 500 | 0 ≤ src, dst < n | k ≥ 0 | weights can be negative
ad3: 1 ≤ n ≤ 200 | the matrix is n × n; every cell is 0 or 1 | a city is always connected to itself
ad4: 3 ≤ len(edges) ≤ 1000 | nodes are 1 to n | the graph is connected, without repeated edges
ad8: 1 ≤ len(eqs) ≤ 500 | every equation has 4 characters | variables are single lowercase letters
lx5: 1 ≤ n ≤ 10⁵ | 0 ≤ len(pairs) ≤ 10⁵ | pairs can repeat
lx31: 1 ≤ R, C ≤ 10⁴ | 1 ≤ len(adds) ≤ 10⁴ | the same position can be added twice
bdsa-unionfind-1: 1 ≤ n ≤ 10⁵ | 0 ≤ len(pairs) ≤ 10⁵
bdsa-unionfind-2: 1 ≤ n ≤ 10⁵ | 0 ≤ len(edges) ≤ 10⁵
bdsa-unionfind-3: 1 ≤ n ≤ 10⁵ | 0 ≤ len(logs) ≤ 10⁵ | logs can come in any order
xb31: 1 ≤ n ≤ 10⁵ | 0 ≤ a, b, x < n
dx11: 1 ≤ len(points) ≤ 1000 | coordinates can be negative | all points are different
dx12: 1 ≤ n ≤ 10⁴ | 0 ≤ len(edges) ≤ 10⁵ | nodes are 0 to n − 1
lx13: 1 ≤ n ≤ 10⁴ | nodes are 0 to n − 1
lx43: 2 ≤ n ≤ 100 | 1 ≤ len(edges) ≤ 200 | the graph is connected
bdsa-mst-1: 1 ≤ n ≤ 10⁴ | 0 ≤ len(edges) ≤ 10⁵ | nodes are 0 to n − 1
bdsa-mst-2: 1 ≤ n ≤ 10⁴ | 0 ≤ len(edges) ≤ 10⁵ | all weights are different
bdsa-mst-3: 1 ≤ len(points) ≤ 1000 | coordinates can be negative
xb47: 1 ≤ n ≤ 10⁴ | 0 ≤ len(edges) ≤ 10⁵ | the graph can be disconnected
ad1: 1 ≤ len(word), len(prefix) ≤ 2000 | only lowercase letters | up to 3 × 10⁴ calls
ad2: 1 ≤ len(products) ≤ 1000 | 1 ≤ len(search_word) ≤ 1000 | all products are different
ad5: 1 ≤ len(word) ≤ 25 | words have lowercase letters; searches can have "." too | up to 10⁴ calls
ad7: 1 ≤ rows, columns ≤ 12 | 1 ≤ len(words) ≤ 3 × 10⁴ | all words are different, up to 10 letters
lx6: 1 ≤ len(words) ≤ 10⁴ | prefix can be empty: then every word counts
bdsa-trie-1: 0 ≤ len(words) ≤ 10⁴ | words have only lowercase letters
bdsa-trie-2: 0 ≤ len(words) ≤ 10⁴ | words have only lowercase letters
bdsa-trie-3: 0 ≤ len(roots) ≤ 1000 | words are separated by one space
xb32: 1 ≤ len(words) ≤ 10⁴ | words have only lowercase letters | prefix can be empty
dx13: 1 ≤ len(text) ≤ 10⁵ | 0 ≤ len(pattern) ≤ 10⁵ | pattern can be longer than text
dx14: 1 ≤ len(s) ≤ 10⁵ | s has only A, C, G and T
lx14: 1 ≤ len(text) ≤ 10⁴ | p can be longer than text
lx44: 0 ≤ len(s) ≤ 5 × 10⁴ | s has only lowercase letters
bdsa-strmatch-1: 0 ≤ len(p) ≤ 10⁵
bdsa-strmatch-2: 0 ≤ len(text), len(p) ≤ 10⁵ | p can be longer than text
bdsa-strmatch-3: 1 ≤ len(s) ≤ 10⁴
xb48: 0 ≤ len(text), len(p) ≤ 10⁵ | p can be longer than text
dp5: 1 ≤ m, n ≤ 100
dp8: 1 ≤ len(a), len(b) ≤ 1000 | both have only lowercase letters
dp9: 0 ≤ len(a), len(b) ≤ 500 | both have only lowercase letters
lx7: 1 ≤ rows, columns ≤ 100 | 0 ≤ grid[r][c] ≤ 1000
lx34: 0 ≤ len(s) ≤ 20 | 1 ≤ len(p) ≤ 20 | every * has a character before it
bdsa-dp2-1: 0 ≤ len(a), len(b) ≤ 1000
bdsa-dp2-2: 0 ≤ len(a), len(b) ≤ 500
bdsa-dp2-3: 0 ≤ len(a), len(b) ≤ 100 | 0 ≤ len(c) ≤ 200
xb37: 1 ≤ rows, columns ≤ 200 | 0 ≤ len(a), len(b) ≤ 1000 | nums and target are ≥ 0
dp10: 1 ≤ len(weights) ≤ 100, and values has the same length | 0 ≤ capacity ≤ 10⁴ | weights are ≥ 1
dp13: 1 ≤ len(nums) ≤ 200 | 1 ≤ nums[i] ≤ 100
dx15: 0 ≤ amount ≤ 5000 | 1 ≤ len(coins) ≤ 300 | all coins are different and ≥ 1
dx16: 1 ≤ len(nums) ≤ 20 | 0 ≤ nums[i] ≤ 1000 | −1000 ≤ target ≤ 1000
lx15: 1 ≤ len(coins) ≤ 100 | 0 ≤ amount ≤ 10⁴ | every coin is ≥ 1
lx45: 1 ≤ n ≤ 100 | 0 ≤ min_profit ≤ 100 | 1 ≤ len(group) ≤ 100, and profit has the same length
bdsa-knapsack-1: 0 ≤ len(items) ≤ 100 | 0 ≤ cap ≤ 10⁴ | weights are ≥ 1
bdsa-knapsack-2: 0 ≤ len(items) ≤ 100 | 0 ≤ cap ≤ 10⁴ | there is only one best choice
bdsa-knapsack-3: 0 ≤ len(a) ≤ 200 | 1 ≤ a[i] ≤ 100
xb49: 0 ≤ len(items) ≤ 100 | 0 ≤ cap, amount ≤ 10⁴ | weights and coins are ≥ 1
hp6: −10⁵ ≤ num ≤ 10⁵ | up to 5 × 10⁴ calls | find_median is only called after a number was added
dx7: 1 ≤ k ≤ len(nums) ≤ 10⁵ | nums can have duplicates and negative numbers
dx8: 1 ≤ k ≤ 10⁵ | 0 ≤ w ≤ 10⁹ | 1 ≤ len(profits) ≤ 10⁵, and capital has the same length | 0 ≤ profits[i], capital[i]
lx11: 0 ≤ len(stream) ≤ 10⁴
lx17: 0 ≤ len(tasks) ≤ 10⁵ | enqueue_time ≥ 0 | duration ≥ 1
bdsa-twoheaps-1: 0 ≤ len(stream) ≤ 10⁵
bdsa-twoheaps-2: 0 ≤ len(stream) ≤ 10⁵
bdsa-twoheaps-3: 0 ≤ len(stream) ≤ 10⁵ | factor > 0
xb45: 1 ≤ len(stream) ≤ 10⁵ | k ≥ 0 | w ≥ 0
ad6: 1 ≤ len(nums) ≤ 3 × 10⁴ | −100 ≤ nums[i] ≤ 100 | 0 ≤ l ≤ r < len(nums) | up to 3 × 10⁴ calls
ad9: 1 ≤ len(nums) ≤ 10⁵ | −10⁴ ≤ nums[i] ≤ 10⁴
dx1: 1 ≤ len(nums) ≤ 10⁵ | 0 ≤ l ≤ r < len(nums) | up to 10⁵ calls
dx2: 1 ≤ n ≤ 10⁵ | 1 ≤ len(ops) ≤ 10⁵ | 0 ≤ l ≤ r < n
lx8: 1 ≤ i ≤ n ≤ 10⁹
lx38: 0 ≤ len(nums) ≤ 5 × 10⁴ | nums can have duplicates and negative numbers
bdsa-segtree-1: 0 ≤ len(a) ≤ 10⁵ | positions in the tree start at 1
bdsa-segtree-2: 0 ≤ i < len(tree) ≤ 10⁵
bdsa-segtree-3: 1 ≤ len(a) ≤ 10⁵ | 0 ≤ len(ops) ≤ 10⁵ | 0 ≤ l ≤ r < len(a)
xb41: 1 ≤ n ≤ 10⁵ | 0 ≤ l ≤ r < n | 0 ≤ len(a) ≤ 10⁵
o1: amount can be 0 or negative: then deposit raises an error | the balance never goes below 0
o2: w, h and r are > 0
blld-oop-2: yearly and rate are > 0 | a person missing from hours worked 0 hours
blld-oop-3: rate > 0 | a manager can have no reports
xc1: d can be negative: then an error is raised | load ≥ 0
ld2: prices are ≥ 0 | a rule is a function that gets the items | there can be no rules
ld3: sender is any object with a send method
blld-solid-1: text has at least a header line | every row has as many values as the header
blld-solid-2: rows can be empty | all rows have the same keys | fmt can be one that isn't known
blld-solid-3: source has read(), sink has write(text), and formatter is a function
xc2: fmt is the name of a registered format | rows can hold any values
zl1: 0 ≤ len(lines) ≤ 1000 | every line is one relation: class, arrow, class | class names are one word
zl2: cls is a dataclass
lo27: src is valid Python
blld-uml-1: 0 ≤ len(lines) ≤ 1000 | class names are one word
blld-uml-2: up to 1000 edges | inheritance never goes in a circle
blld-uml-3: up to 1000 edges | cls can be a class that owns nothing
xc3: titles and shelf names are strings | mb > 0
ld4: movers can be an empty list | weapon is one object with an attack method
zl3: steps can be empty | words has at least one word
lo22: formatters can be empty | sender is any object with a send method
lo28: 1 ≤ steps ≤ 1000 | an entity can miss some components
blld-composition-1: damage ≥ 0 | block ≥ 0 | weapon and armor can be None
blld-composition-2: hp > 0 | weapon and armor can be None
blld-composition-3: bonus ≥ 0 | max_rounds ≥ 1
xc4: 0 ≤ charge ≤ 100
ld5: name can be one that isn't registered
ld6: select can be missing: then the query uses * | where can be called many times or never
lo1: spec is a name, a colon and the numbers | the name can be one that isn't known
lo29: m can be a method that isn't allowed | setters can be called in any order
blld-creational-1: key is a string | get can ask for a key that was never set
blld-creational-2: name can be one that isn't registered | rows aren't empty
blld-creational-3: changes only names attributes that obj has
xc5: name can be one that isn't registered | table is a string that isn't empty
zl4: 0 ≤ len(routes) ≤ 1000 | minutes, km, turns and toll are ≥ 0
lo23: 1 ≤ len(products) ≤ 1000 | strategy can be a name that isn't known
blld-strategy-1: 1 ≤ len(routes) ≤ 1000 | minutes and km are > 0
blld-strategy-2: 1 ≤ len(routes) ≤ 1000 | strategy is a name or a function
blld-strategy-3: 1 ≤ len(routes) ≤ 1000 | every name in weights is a known strategy
xc6: prices are ≥ 0 | strategy is a function or a name; the name can be one that isn't known
ld8: an event can have no subscribers | a handler takes one argument, the data
zl5: price > 0 | a symbol can have no subscribers
lo2: fn is a function that takes the text | there can be no subscribers
lo31: priority is an int; higher runs first | an event can have no handlers
blld-observer-1: price > 0 | there can be no subscribers
blld-observer-2: limit > 0 | prices are > 0
blld-observer-3: n ≥ 1 | prices of different symbols can be mixed
xc7: a subscriber can unsubscribe while the event is being published
zl9: 0 ≤ len(cases) ≤ 1000 | the same triple can appear twice
zl10: due is a date as text, like "2024-05-01" | the id can be one that doesn't exist
blld-approach-1: due and today are day numbers ≥ 0 | priority is 1, 2 or 3
blld-approach-2: add can get a title that is already there | complete can get a title that doesn't exist
blld-approach-3: every ≥ 1 | titles don't have # in them
xc12: capacity ≥ 1 | title can be a class that doesn't exist
ld15: 0 ≤ len(spots) ≤ 1000 | size is "S", "M" or "L" | now is in minutes; a vehicle never leaves before the time it was parked
zl12: 0 ≤ minutes ≤ 10⁵ | vehicle can be one that isn't known: then an error is raised
lo5: 0 ≤ len(spots) ≤ 10⁵ | occupied is True or False
lo37: floors have only S, M and L | kind is "moto", "car" or "bus"
blld-parking-1: kwh ≥ 0 | kw > 0
blld-parking-2: 0 ≤ len(cars) ≤ 1000 | cars are sorted by arrival | at least one charger
blld-parking-3: every plate is in leaves | price, idle_per_min and grace are ≥ 0
xc14: size is "S", "M" or "L" | now never goes back | pricing is a function
ld16: copies ≥ 1 | a member can hold up to 3 books | a book is never given back before the day it was borrowed
zl13: copies ≥ 0 for every title | title is always one the library knows
`);
