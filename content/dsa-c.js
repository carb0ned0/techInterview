// Problem bank part C: backtracking, DP, greedy, matrix, math, advanced, practical, class-design coding, JavaScript
{
// ---------- RECURSION & BACKTRACKING ----------
P({id:"bt1",tp:"back",t:"Pow(x, n)",d:"M",pr:3,lc:"powx-n",p:`Compute x to the power n (n may be negative) in O(log n).`,
sig:"my_pow(x, n)",T:[["my_pow(2.0, 10)","1024.0"],["round(my_pow(2.1, 3), 5)","9.261"],["my_pow(2.0, -2)","0.25"],["my_pow(5.0, 0)","1.0"]],
h:[`x^n = (x^(n/2))² — halve the problem each time.`,`Negative n: compute 1 / x^(−n).`],
sol:R`def my_pow(x, n):
    if n < 0:
        return 1 / my_pow(x, -n)
    if n == 0:
        return 1.0
    half = my_pow(x, n // 2)
    return half * half if n % 2 == 0 else half * half * x`,why:`Fast exponentiation: O(log n) recursion depth.`});
P({id:"bt2",tp:"back",t:"Subsets",d:"M",pr:2,lc:"subsets",p:`Return all possible subsets (the power set).`,
sig:"subsets(nums)",T:[["subsets([1, 2, 3])","[[], [1], [2], [1, 2], [3], [1, 3], [2, 3], [1, 2, 3]]"],["subsets([0])","[[], [0]]"]],norm:"lambda r: sorted(sorted(s) for s in r)",
h:[`For each number: two choices — include it or not.`,`Backtracking: choose → recurse → un-choose.`],
sol:R`def subsets(nums):
    out = []
    path = []
    def backtrack(i):
        if i == len(nums):
            out.append(path[:])          # copy!
            return
        path.append(nums[i])             # choose
        backtrack(i + 1)
        path.pop()                       # un-choose
        backtrack(i + 1)                 # skip
    backtrack(0)
    return out`,why:`2^n subsets. The choose/recurse/un-choose template solves every backtracking problem.`});
P({id:"bt3",tp:"back",t:"Permutations",d:"M",pr:2,lc:"permutations",p:`Return all orderings of distinct numbers.`,
sig:"permute(nums)",T:[["permute([1, 2, 3])","[[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]]"],["permute([0, 1])","[[0, 1], [1, 0]]"],["permute([1])","[[1]]"]],norm:"lambda r: sorted(r)",
h:[`Build a path; at each step try every unused number.`],
sol:R`def permute(nums):
    out, path, used = [], [], set()
    def backtrack():
        if len(path) == len(nums):
            out.append(path[:])
            return
        for x in nums:
            if x in used:
                continue
            used.add(x); path.append(x)
            backtrack()
            used.remove(x); path.pop()
    backtrack()
    return out`,why:`n! results. (itertools.permutations exists — mention it, but they want to see you write it.)`});
P({id:"bt4",tp:"back",t:"Combination sum",d:"M",pr:3,lc:"combination-sum",p:`Unique combinations of candidates (reusable) that sum to target.`,
sig:"combination_sum(candidates, target)",T:[["combination_sum([2, 3, 6, 7], 7)","[[2, 2, 3], [7]]"],["combination_sum([2, 3, 5], 8)","[[2, 2, 2, 2], [2, 3, 3], [3, 5]]"],["combination_sum([2], 1)","[]"]],norm:"lambda r: sorted(sorted(c) for c in r)",
h:[`Pass a start index so you never go backwards (avoids duplicates like [2,3] and [3,2]).`],
sol:R`def combination_sum(candidates, target):
    out, path = [], []
    def backtrack(start, remaining):
        if remaining == 0:
            out.append(path[:])
            return
        for i in range(start, len(candidates)):
            c = candidates[i]
            if c <= remaining:
                path.append(c)
                backtrack(i, remaining - c)   # i, not i + 1: reuse allowed
                path.pop()
    backtrack(0, target)
    return out`,why:`The start index is how backtracking avoids duplicate combinations.`});
P({id:"bt5",tp:"back",t:"Letter combinations of a phone number",d:"M",pr:2,lc:"letter-combinations-of-a-phone-number",p:`Digits 2–9 map to letters like an old phone keypad. Return all letter combinations.`,
sig:"letter_combinations(digits)",T:[["letter_combinations('23')","['ad','ae','af','bd','be','bf','cd','ce','cf']"],["letter_combinations('')","[]"],["letter_combinations('2')","['a', 'b', 'c']"]],norm:"lambda r: sorted(r)",
h:[`Dictionary digit → letters. Backtrack one digit at a time.`],
sol:R`def letter_combinations(digits):
    if not digits:
        return []
    keys = {"2": "abc", "3": "def", "4": "ghi", "5": "jkl",
            "6": "mno", "7": "pqrs", "8": "tuv", "9": "wxyz"}
    out = []
    def backtrack(i, path):
        if i == len(digits):
            out.append(path)
            return
        for ch in keys[digits[i]]:
            backtrack(i + 1, path + ch)
    backtrack(0, "")
    return out`,why:`Up to 4^n results.`});
P({id:"bt6",tp:"back",t:"Generate parentheses",d:"M",pr:2,lc:"generate-parentheses",p:`All valid strings with n pairs of brackets.`,
sig:"generate_parenthesis(n)",T:[["generate_parenthesis(3)","['((()))','(()())','(())()','()(())','()()()']"],["generate_parenthesis(1)","['()']"]],norm:"lambda r: sorted(r)",
h:[`Add "(" if open &lt; n. Add ")" if close &lt; open.`],
sol:R`def generate_parenthesis(n):
    out = []
    def backtrack(path, open_, close):
        if len(path) == 2 * n:
            out.append(path)
            return
        if open_ < n:
            backtrack(path + "(", open_ + 1, close)
        if close < open_:
            backtrack(path + ")", open_, close + 1)
    backtrack("", 0, 0)
    return out`,why:`Rules prune invalid branches early.`});
P({id:"bt7",tp:"back",t:"Word search",d:"M",pr:3,lc:"word-search",p:`Can the word be traced from cell to cell? Each step goes to a cell that shares a side (not diagonally), and no cell is used twice.`,
sig:"exist(board, word)",T:[["exist([['A','B','C','E'],['S','F','C','S'],['A','D','E','E']], 'ABCCED')","True"],["exist([['A','B','C','E'],['S','F','C','S'],['A','D','E','E']], 'SEE')","True"],["exist([['A','B','C','E'],['S','F','C','S'],['A','D','E','E']], 'ABCB')","False"]],
h:[`DFS from every cell. Temporarily mark a cell (e.g. "#") while it's on the path; restore afterwards.`],
sol:R`def exist(board, word):
    rows, cols = len(board), len(board[0])
    def dfs(r, c, i):
        if i == len(word):
            return True
        if r < 0 or r >= rows or c < 0 or c >= cols or board[r][c] != word[i]:
            return False
        tmp, board[r][c] = board[r][c], "#"         # choose
        found = (dfs(r + 1, c, i + 1) or dfs(r - 1, c, i + 1) or
                 dfs(r, c + 1, i + 1) or dfs(r, c - 1, i + 1))
        board[r][c] = tmp                           # un-choose
        return found
    return any(dfs(r, c, 0) for r in range(rows) for c in range(cols))`,why:`Grid DFS + backtracking.`});
P({id:"bt8",tp:"back",t:"Flatten a nested list",d:"E",pr:2,p:`[1, [2, [3, 4]], 5] → [1, 2, 3, 4, 5]. Recursion warm-up; very common in practical rounds.`,
sig:"flatten(items)",T:[["flatten([1, [2, [3, 4]], 5])","[1, 2, 3, 4, 5]"],["flatten([])","[]"],["flatten([[[]], [1]])","[1]"]],
h:[`If an item is a list (<code>isinstance(x, list)</code>), flatten it recursively and extend.`],
sol:R`def flatten(items):
    out = []
    for x in items:
        if isinstance(x, list):
            out.extend(flatten(x))
        else:
            out.append(x)
    return out`,why:`The recursion mirrors the data's shape.`});

// ---------- DYNAMIC PROGRAMMING ----------
P({id:"dp1",tp:"dp",t:"Climbing stairs",d:"E",pr:1,lc:"climbing-stairs",p:`You climb 1 or 2 steps at a time. How many ways to reach step n?`,
sig:"climb_stairs(n)",T:[["climb_stairs(2)","2"],["climb_stairs(3)","3"],["climb_stairs(5)","8"],["climb_stairs(45)","1836311903"]],
h:[`ways(n) = ways(n−1) + ways(n−2): your last move was 1 step or 2 steps.`,`It's Fibonacci. Keep only two variables.`],
sol:R`def climb_stairs(n):
    a, b = 1, 1          # ways to reach step 0 and step 1
    for _ in range(n - 1):
        a, b = b, a + b
    return b`,why:`THE intro DP problem. O(n) time, O(1) space. Explain the recurrence first.`});
P({id:"dp2",tp:"dp",t:"House robber",d:"M",pr:2,lc:"house-robber",p:`Can't rob two adjacent houses. Maximum money?`,
sig:"rob(nums)",T:[["rob([1, 2, 3, 1])","4"],["rob([2, 7, 9, 3, 1])","12"],["rob([5])","5"],["rob([])","0"]],
h:[`At each house: rob it (value + best up to two back) or skip it (best up to one back).`],
sol:R`def rob(nums):
    prev2 = prev1 = 0           # best up to i-2, best up to i-1
    for x in nums:
        prev2, prev1 = prev1, max(prev1, prev2 + x)
    return prev1`,why:`dp[i] = max(dp[i-1], dp[i-2] + nums[i]). O(n), O(1).`});
P({id:"dp3",tp:"dp",t:"Coin change",d:"M",pr:1,lc:"coin-change",p:`Fewest coins to make amount (−1 if impossible).`,
sig:"coin_change(coins, amount)",T:[["coin_change([1, 2, 5], 11)","3"],["coin_change([2], 3)","-1"],["coin_change([1], 0)","0"],["coin_change([186, 419, 83, 408], 6249)","20"]],
h:[`dp[a] = fewest coins for amount a. dp[0] = 0.`,`dp[a] = min over coins c of dp[a − c] + 1.`],
sol:R`def coin_change(coins, amount):
    INF = float("inf")
    dp = [0] + [INF] * amount
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a and dp[a - c] + 1 < dp[a]:
                dp[a] = dp[a - c] + 1
    return dp[amount] if dp[amount] != INF else -1`,why:`Bottom-up DP: O(amount × coins). Greedy (take biggest coin) FAILS for some coin sets — good to mention.`});
P({id:"dp4",tp:"dp",t:"Min cost climbing stairs",d:"E",pr:3,lc:"min-cost-climbing-stairs",p:`Pay cost[i] to step from stair i (1 or 2 steps). Start at 0 or 1. Min cost to reach the top.`,
sig:"min_cost_climbing(cost)",T:[["min_cost_climbing([10, 15, 20])","15"],["min_cost_climbing([1, 100, 1, 1, 1, 100, 1, 1, 100, 1])","6"]],
h:[`dp[i] = cost[i] + min(dp[i−1], dp[i−2]). Answer: min of the last two.`],
sol:R`def min_cost_climbing(cost):
    a, b = cost[0], cost[1]
    for c in cost[2:]:
        a, b = b, c + min(a, b)
    return min(a, b)`,why:`Same shape as climbing stairs with costs.`});
P({id:"dp5",tp:"dp",t:"Unique paths",d:"M",pr:2,lc:"unique-paths",p:`Robot at top-left of m×n grid moves only right or down. How many paths to bottom-right?`,
sig:"unique_paths(m, n)",T:[["unique_paths(3, 7)","28"],["unique_paths(3, 2)","3"],["unique_paths(1, 1)","1"]],
h:[`paths(r, c) = paths(r−1, c) + paths(r, c−1). First row/column are all 1.`],
sol:R`def unique_paths(m, n):
    row = [1] * n
    for _ in range(1, m):
        for c in range(1, n):
            row[c] += row[c - 1]      # from above (old row[c]) + from left
    return row[-1]`,why:`2D DP compressed to one row. O(m·n).`});
P({id:"dp6",tp:"dp",t:"Longest increasing subsequence",d:"M",pr:2,lc:"longest-increasing-subsequence",p:`Length of the longest strictly increasing subsequence.`,
sig:"length_of_lis(nums)",T:[["length_of_lis([10, 9, 2, 5, 3, 7, 101, 18])","4"],["length_of_lis([0, 1, 0, 3, 2, 3])","4"],["length_of_lis([7, 7, 7, 7])","1"]],
h:[`dp[i] = longest increasing subsequence ENDING at i = 1 + max(dp[j]) for j &lt; i with nums[j] &lt; nums[i].`],
sol:R`def length_of_lis(nums):
    dp = [1] * len(nums)
    for i in range(len(nums)):
        for j in range(i):
            if nums[j] < nums[i]:
                dp[i] = max(dp[i], dp[j] + 1)
    return max(dp, default=0)`,why:`O(n²). An O(n log n) version uses binary search (bisect) — name it.`});
P({id:"dp7",tp:"dp",t:"Word break",d:"M",pr:1,lc:"word-break",p:`Can s be split into dictionary words?`,
sig:"word_break(s, word_dict)",T:[["word_break('leetcode', ['leet', 'code'])","True"],["word_break('applepenapple', ['apple', 'pen'])","True"],["word_break('catsandog', ['cats','dog','sand','and','cat'])","False"]],
h:[`dp[i] = can the first i characters be split? dp[0] = True.`,`dp[i] is True if some j &lt; i has dp[j] True and s[j:i] is a word.`],
sol:R`def word_break(s, word_dict):
    words = set(word_dict)
    dp = [True] + [False] * len(s)
    for i in range(1, len(s) + 1):
        for j in range(i):
            if dp[j] and s[j:i] in words:
                dp[i] = True
                break
    return dp[len(s)]`,why:`O(n²) substring checks. Explain dp[i] in plain words first.`});
P({id:"dp8",tp:"dp",t:"Longest common subsequence",d:"M",pr:3,lc:"longest-common-subsequence",p:`Length of the longest subsequence common to both strings.`,
sig:"longest_common_subsequence(a, b)",T:[["longest_common_subsequence('abcde', 'ace')","3"],["longest_common_subsequence('abc', 'abc')","3"],["longest_common_subsequence('abc', 'def')","0"]],
h:[`dp[i][j] for prefixes a[:i], b[:j]. Match → 1 + dp[i−1][j−1]; else max(dp[i−1][j], dp[i][j−1]).`],
sol:R`def longest_common_subsequence(a, b):
    dp = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[-1][-1]`,why:`The classic 2D string DP (diff tools use this idea).`});
P({id:"dp9",tp:"dp",t:"Edit distance",d:"M",pr:3,lc:"edit-distance",p:`Minimum inserts/deletes/replaces to turn a into b.`,
sig:"min_distance(a, b)",T:[["min_distance('horse', 'ros')","3"],["min_distance('intention', 'execution')","5"],["min_distance('', 'abc')","3"]],
h:[`dp[i][j] = edits for a[:i] → b[:j]. Row 0 / column 0 are just lengths.`,`Same letter → dp[i−1][j−1]; else 1 + min(insert, delete, replace).`],
sol:R`def min_distance(a, b):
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
                dp[i][j] = 1 + min(dp[i - 1][j],      # delete
                                   dp[i][j - 1],      # insert
                                   dp[i - 1][j - 1])  # replace
    return dp[m][n]`,why:`Spell-checkers and fuzzy matching use this. O(m·n).`});
P({id:"dp10",tp:"dp",t:"0/1 knapsack",d:"M",pr:3,p:`Items with weights and values; capacity W. Max value without exceeding W (each item once).`,
sig:"knapsack(weights, values, capacity)",T:[["knapsack([1, 3, 4, 5], [1, 4, 5, 7], 7)","9"],["knapsack([10], [5], 5)","0"],["knapsack([2, 3], [3, 4], 5)","7"]],
h:[`dp[c] = best value with capacity c. For each item, loop capacity DOWNWARD so it's used once.`],
sol:R`def knapsack(weights, values, capacity):
    dp = [0] * (capacity + 1)
    for w, v in zip(weights, values):
        for c in range(capacity, w - 1, -1):     # backwards = each item once
            dp[c] = max(dp[c], dp[c - w] + v)
    return dp[capacity]`,why:`The parent of many DP problems (partition, subset sum).`});
P({id:"dp11",tp:"dp",t:"Decode ways",d:"M",pr:3,lc:"decode-ways",p:`A=1 … Z=26. How many ways to decode a digit string?`,
sig:"num_decodings(s)",T:[["num_decodings('12')","2"],["num_decodings('226')","3"],["num_decodings('06')","0"],["num_decodings('11106')","2"]],
h:[`Like climbing stairs: take 1 digit (if not "0") or 2 digits (if 10–26).`],
sol:R`def num_decodings(s):
    prev2, prev1 = 1, 1 if s and s[0] != "0" else 0
    for i in range(1, len(s)):
        cur = 0
        if s[i] != "0":
            cur += prev1
        if 10 <= int(s[i - 1:i + 1]) <= 26:
            cur += prev2
        prev2, prev1 = prev1, cur
    return prev1 if s else 0`,why:`Zeros are the trap.`});
P({id:"dp12",tp:"dp",t:"Maximum product subarray",d:"M",pr:3,lc:"maximum-product-subarray",p:`Largest product of a contiguous run.`,
sig:"max_product(nums)",T:[["max_product([2, 3, -2, 4])","6"],["max_product([-2, 0, -1])","0"],["max_product([-2, 3, -4])","24"]],
h:[`Track both the max AND min product ending here (a negative can flip min into max).`],
sol:R`def max_product(nums):
    best = hi = lo = nums[0]
    for x in nums[1:]:
        candidates = (x, hi * x, lo * x)
        hi, lo = max(candidates), min(candidates)
        best = max(best, hi)
    return best`,why:`Kadane's cousin.`});
P({id:"dp13",tp:"dp",t:"Partition equal subset sum",d:"M",pr:4,lc:"partition-equal-subset-sum",p:`Can the list be split into two parts with equal sums?`,
sig:"can_partition(nums)",T:[["can_partition([1, 5, 11, 5])","True"],["can_partition([1, 2, 3, 5])","False"]],
h:[`Odd total → False. Otherwise: is there a subset summing to total / 2? (Use a set of reachable sums.)`],
sol:R`def can_partition(nums):
    total = sum(nums)
    if total % 2:
        return False
    target = total // 2
    reachable = {0}
    for x in nums:
        reachable |= {s + x for s in reachable if s + x <= target}
    return target in reachable`,why:`Subset-sum DP with a set.`});

// ---------- GREEDY ----------
P({id:"gr1",tp:"greedy",t:"Jump game",d:"M",pr:2,lc:"jump-game",p:`nums[i] = max jump from i. Can you reach the last index?`,
sig:"can_jump(nums)",T:[["can_jump([2, 3, 1, 1, 4])","True"],["can_jump([3, 2, 1, 0, 4])","False"],["can_jump([0])","True"]],
h:[`Track the furthest index reachable so far. If i ever exceeds it, you're stuck.`],
sol:R`def can_jump(nums):
    furthest = 0
    for i, x in enumerate(nums):
        if i > furthest:
            return False
        furthest = max(furthest, i + x)
    return True`,why:`Greedy, O(n).`});
P({id:"gr2",tp:"greedy",t:"Can place flowers",d:"E",pr:3,lc:"can-place-flowers",p:`Flowers can't be adjacent. Can you plant n more?`,
sig:"can_place_flowers(bed, n)",T:[["can_place_flowers([1, 0, 0, 0, 1], 1)","True"],["can_place_flowers([1, 0, 0, 0, 1], 2)","False"],["can_place_flowers([0], 1)","True"]],
h:[`Plant greedily whenever left and right neighbours are empty (or off the edge).`],
sol:R`def can_place_flowers(bed, n):
    for i in range(len(bed)):
        left = i == 0 or bed[i - 1] == 0
        right = i == len(bed) - 1 or bed[i + 1] == 0
        if bed[i] == 0 and left and right:
            bed[i] = 1
            n -= 1
    return n <= 0`,why:`Edges are the trap.`});
P({id:"gr3",tp:"greedy",t:"Assign cookies",d:"E",pr:3,lc:"assign-cookies",p:`Child i is happy with a cookie of size ≥ greed[i]. Max happy children?`,
sig:"find_content_children(greed, sizes)",T:[["find_content_children([1, 2, 3], [1, 1])","1"],["find_content_children([1, 2], [1, 2, 3])","2"]],
h:[`Sort both. Give the smallest cookie that satisfies the least greedy child.`],
sol:R`def find_content_children(greed, sizes):
    greed.sort(); sizes.sort()
    child = 0
    for s in sizes:
        if child < len(greed) and s >= greed[child]:
            child += 1
    return child`,why:`Sort + two pointers + greedy.`});
P({id:"gr4",tp:"greedy",t:"Gas station",d:"M",pr:3,lc:"gas-station",p:`The stations lie on a circular route. Station i gives you <code>gas[i]</code>, and the way to the next one takes <code>cost[i]</code>. Return the number of the station (counting from 0) where you can start with an empty tank and get all the way round, or −1.`,
sig:"can_complete_circuit(gas, cost)",T:[["can_complete_circuit([1, 2, 3, 4, 5], [3, 4, 5, 1, 2])","3"],["can_complete_circuit([2, 3, 4], [3, 4, 3])","-1"]],
h:[`If total gas &lt; total cost → −1.`,`Running tank: if it drops below 0, the start must be after this station.`],
sol:R`def can_complete_circuit(gas, cost):
    if sum(gas) < sum(cost):
        return -1
    start = tank = 0
    for i in range(len(gas)):
        tank += gas[i] - cost[i]
        if tank < 0:
            start = i + 1
            tank = 0
    return start`,why:`O(n) greedy with a neat proof.`});
P({id:"gr5",tp:"greedy",t:"Best time to buy and sell stock II",d:"M",pr:2,lc:"best-time-to-buy-and-sell-stock-ii",p:`Unlimited transactions (one share at a time). Max profit.`,
sig:"max_profit_ii(prices)",T:[["max_profit_ii([7, 1, 5, 3, 6, 4])","7"],["max_profit_ii([1, 2, 3, 4, 5])","4"],["max_profit_ii([7, 6, 4, 3, 1])","0"]],
h:[`Collect every upward step: add price[i] − price[i−1] whenever positive.`],
sol:R`def max_profit_ii(prices):
    return sum(max(0, prices[i] - prices[i - 1]) for i in range(1, len(prices)))`,why:`Greedy: every rise is profit.`});
P({id:"gr6",tp:"greedy",t:"Lemonade change",d:"E",pr:3,lc:"lemonade-change",p:`Lemonade costs 5. Customers pay 5, 10 or 20. Can you always give change?`,
sig:"lemonade_change(bills)",T:[["lemonade_change([5, 5, 5, 10, 20])","True"],["lemonade_change([5, 5, 10, 10, 20])","False"]],
h:[`Count 5s and 10s. For 20, prefer giving 10 + 5 over 5 + 5 + 5.`],
sol:R`def lemonade_change(bills):
    fives = tens = 0
    for b in bills:
        if b == 5:
            fives += 1
        elif b == 10:
            if not fives:
                return False
            fives -= 1; tens += 1
        else:
            if tens and fives:
                tens -= 1; fives -= 1
            elif fives >= 3:
                fives -= 3
            else:
                return False
    return True`,why:`Greedy choice: spend big notes first.`});
P({id:"gr7",tp:"greedy",t:"Jump game II",d:"M",pr:3,lc:"jump-game-ii",p:`Minimum jumps to reach the last index (always reachable).`,
sig:"jump(nums)",T:[["jump([2, 3, 1, 1, 4])","2"],["jump([2, 3, 0, 1, 4])","2"],["jump([0])","0"]],
h:[`BFS by levels: current jump's range [start, end]; the next range ends at the furthest reach.`],
sol:R`def jump(nums):
    jumps = end = furthest = 0
    for i in range(len(nums) - 1):
        furthest = max(furthest, i + nums[i])
        if i == end:
            jumps += 1
            end = furthest
    return jumps`,why:`Greedy BFS in O(n).`});

// ---------- MATRIX ----------
P({id:"mx1",tp:"matrix",t:"Rotate image",d:"M",pr:2,lc:"rotate-image",p:`Rotate an n×n matrix 90° clockwise in place. Return it.`,
sig:"rotate_image(matrix)",T:[["rotate_image([[1,2,3],[4,5,6],[7,8,9]])","[[7, 4, 1], [8, 5, 2], [9, 6, 3]]"],["rotate_image([[1]])","[[1]]"]],
h:[`Transpose (swap [i][j] with [j][i]), then reverse each row.`],
sol:R`def rotate_image(matrix):
    n = len(matrix)
    for i in range(n):
        for j in range(i + 1, n):
            matrix[i][j], matrix[j][i] = matrix[j][i], matrix[i][j]
    for row in matrix:
        row.reverse()
    return matrix`,why:`Two simple steps instead of index gymnastics.`});
P({id:"mx2",tp:"matrix",t:"Spiral matrix",d:"M",pr:2,lc:"spiral-matrix",p:`Return all elements in spiral order.`,
sig:"spiral_order(matrix)",T:[["spiral_order([[1,2,3],[4,5,6],[7,8,9]])","[1, 2, 3, 6, 9, 8, 7, 4, 5]"],["spiral_order([[1,2,3,4],[5,6,7,8],[9,10,11,12]])","[1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7]"]],
h:[`Four boundaries: top, bottom, left, right. Walk one edge, shrink that boundary.`],
sol:R`def spiral_order(matrix):
    out = []
    top, bottom = 0, len(matrix) - 1
    left, right = 0, len(matrix[0]) - 1
    while top <= bottom and left <= right:
        for c in range(left, right + 1):
            out.append(matrix[top][c])
        top += 1
        for r in range(top, bottom + 1):
            out.append(matrix[r][right])
        right -= 1
        if top <= bottom:
            for c in range(right, left - 1, -1):
                out.append(matrix[bottom][c])
            bottom -= 1
        if left <= right:
            for r in range(bottom, top - 1, -1):
                out.append(matrix[r][left])
            left += 1
    return out`,why:`Boundary bookkeeping; the two inner if-checks stop double counting.`});
P({id:"mx3",tp:"matrix",t:"Set matrix zeroes",d:"M",pr:3,lc:"set-matrix-zeroes",p:`If a cell is 0, set its whole row and column to 0. Return the matrix.`,
sig:"set_zeroes(matrix)",T:[["set_zeroes([[1,1,1],[1,0,1],[1,1,1]])","[[1, 0, 1], [0, 0, 0], [1, 0, 1]]"],["set_zeroes([[0,1,2,0],[3,4,5,2],[1,3,1,5]])","[[0, 0, 0, 0], [0, 4, 5, 0], [0, 3, 1, 0]]"]],
h:[`First record which rows and columns contain zeros (sets). Then zero them.`],
sol:R`def set_zeroes(matrix):
    rows, cols = set(), set()
    for r, row in enumerate(matrix):
        for c, v in enumerate(row):
            if v == 0:
                rows.add(r); cols.add(c)
    for r in range(len(matrix)):
        for c in range(len(matrix[0])):
            if r in rows or c in cols:
                matrix[r][c] = 0
    return matrix`,why:`Don't zero while scanning — you'd spread zeros wrongly.`});
P({id:"mx4",tp:"matrix",t:"Transpose matrix",d:"E",pr:3,lc:"transpose-matrix",p:`Flip a matrix over its diagonal.`,
sig:"transpose(matrix)",T:[["transpose([[1, 2, 3], [4, 5, 6]])","[[1, 4], [2, 5], [3, 6]]"],["transpose([[1]])","[[1]]"]],
h:[`New matrix with cols rows; out[c][r] = matrix[r][c]. Or <code>zip(*matrix)</code>.`],
sol:R`def transpose(matrix):
    return [list(row) for row in zip(*matrix)]`,why:`zip(*m) is a handy idiom.`});
P({id:"mx5",tp:"matrix",t:"Matrix diagonal sum",d:"E",pr:4,lc:"matrix-diagonal-sum",p:`Sum both diagonals (count the centre once).`,
sig:"diagonal_sum(mat)",T:[["diagonal_sum([[1,2,3],[4,5,6],[7,8,9]])","25"],["diagonal_sum([[1,1,1,1],[1,1,1,1],[1,1,1,1],[1,1,1,1]])","8"],["diagonal_sum([[5]])","5"]],
h:[`Main: mat[i][i]. Anti: mat[i][n−1−i]. Subtract the centre if n is odd.`],
sol:R`def diagonal_sum(mat):
    n = len(mat)
    total = sum(mat[i][i] + mat[i][n - 1 - i] for i in range(n))
    if n % 2:
        total -= mat[n // 2][n // 2]
    return total`,why:`Index arithmetic.`});

// ---------- MATH & BITS ----------
P({id:"mb1",tp:"math",t:"Single number (XOR)",d:"E",pr:2,lc:"single-number",p:`Every number appears twice except one. Find it with O(1) extra space.`,
sig:"single_number(nums)",T:[["single_number([2, 2, 1])","1"],["single_number([4, 1, 2, 1, 2])","4"],["single_number([1])","1"]],
h:[`x ^ x = 0 and x ^ 0 = x. XOR everything.`],
sol:R`def single_number(nums):
    result = 0
    for x in nums:
        result ^= x
    return result`,why:`The famous XOR trick.`});
P({id:"mb2",tp:"math",t:"Power of two",d:"E",pr:3,lc:"power-of-two",p:`Is n a power of two?`,
sig:"is_power_of_two(n)",T:[["is_power_of_two(1)","True"],["is_power_of_two(16)","True"],["is_power_of_two(3)","False"],["is_power_of_two(0)","False"]],
h:[`Powers of two have exactly one 1-bit: <code>n &amp; (n - 1) == 0</code>.`],
sol:R`def is_power_of_two(n):
    return n > 0 and n & (n - 1) == 0`,why:`Bit trick. Loop version: keep dividing by 2.`});
P({id:"mb3",tp:"math",t:"Number of 1 bits",d:"E",pr:3,lc:"number-of-1-bits",p:`Count the 1s in the binary form of n.`,
sig:"hamming_weight(n)",T:[["hamming_weight(11)","3"],["hamming_weight(128)","1"],["hamming_weight(0)","0"]],
h:[`<code>n &amp; 1</code> is the last bit; <code>n &gt;&gt;= 1</code> drops it.`],
sol:R`def hamming_weight(n):
    count = 0
    while n:
        count += n & 1
        n >>= 1
    return count
# shortcut: bin(n).count("1")`,why:`Bit shifting basics.`});
P({id:"mb4",tp:"math",t:"Reverse integer (32-bit)",d:"M",pr:3,lc:"reverse-integer",p:`Reverse digits; return 0 if the result leaves the 32-bit signed range.`,
sig:"reverse_integer(x)",T:[["reverse_integer(123)","321"],["reverse_integer(-123)","-321"],["reverse_integer(120)","21"],["reverse_integer(1534236469)","0"]],
h:[`Reverse as a string, restore the sign, then check −2³¹ ≤ r ≤ 2³¹ − 1.`],
sol:R`def reverse_integer(x):
    sign = -1 if x < 0 else 1
    r = sign * int(str(abs(x))[::-1])
    return r if -2**31 <= r <= 2**31 - 1 else 0`,why:`Overflow checks matter in typed languages — mention that Python ints never overflow.`});
P({id:"mb5",tp:"math",t:"Greatest common divisor",d:"E",pr:3,p:`Euclid's algorithm.`,
sig:"gcd(a, b)",T:[["gcd(12, 18)","6"],["gcd(7, 5)","1"],["gcd(0, 9)","9"]],
h:[`gcd(a, b) = gcd(b, a % b); gcd(a, 0) = a.`],
sol:R`def gcd(a, b):
    while b:
        a, b = b, a % b
    return a`,why:`O(log min(a, b)). LCM = a * b // gcd(a, b).`});
P({id:"mb6",tp:"math",t:"Count primes",d:"M",pr:3,lc:"count-primes",p:`How many primes are less than n?`,
sig:"count_primes(n)",T:[["count_primes(10)","4"],["count_primes(0)","0"],["count_primes(1)","0"],["count_primes(100)","25"]],
h:[`Sieve of Eratosthenes: cross out multiples of each prime starting at p*p.`],
sol:R`def count_primes(n):
    if n < 3:
        return 0
    is_prime = [True] * n
    is_prime[0] = is_prime[1] = False
    p = 2
    while p * p < n:
        if is_prime[p]:
            for m in range(p * p, n, p):
                is_prime[m] = False
        p += 1
    return sum(is_prime)`,why:`O(n log log n). Name: Sieve of Eratosthenes.`});
P({id:"mb7",tp:"math",t:"Excel column title",d:"E",pr:4,lc:"excel-sheet-column-title",p:`1 → "A", 28 → "AB", 701 → "ZY".`,
sig:"convert_to_title(n)",T:[["convert_to_title(1)","'A'"],["convert_to_title(28)","'AB'"],["convert_to_title(701)","'ZY'"]],
h:[`Base 26 without a zero digit: subtract 1 before each step.`],
sol:R`def convert_to_title(n):
    out = []
    while n:
        n -= 1
        out.append(chr(ord("A") + n % 26))
        n //= 26
    return "".join(reversed(out))`,why:`Off-by-one base conversion.`});

// ---------- TRIE & UNION-FIND ----------
P({id:"ad1",tp:"advanced",t:"Implement a trie",d:"M",pr:3,lc:"implement-trie-prefix-tree",p:`Class <code>Trie</code> with insert(word), search(word), starts_with(prefix).`,
st:R`class Trie:
    def __init__(self):
        pass

    def insert(self, word):
        pass

    def search(self, word):
        pass

    def starts_with(self, prefix):
        pass`,setup:R`def _trie():
    t = Trie(); t.insert("apple")
    out = [t.search("apple"), t.search("app"), t.starts_with("app")]
    t.insert("app"); out.append(t.search("app"))
    return out`,
T:[["_trie()","[True, False, True, True]","insert apple · search apple · search app · starts_with app · insert app · search app"]],
h:[`Each node: a dict of children + an is_end flag.`],
sol:R`class Trie:
    def __init__(self):
        self.root = {}

    def insert(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node["$"] = True                 # end-of-word marker

    def _walk(self, s):
        node = self.root
        for ch in s:
            if ch not in node:
                return None
            node = node[ch]
        return node

    def search(self, word):
        node = self._walk(word)
        return node is not None and "$" in node

    def starts_with(self, prefix):
        return self._walk(prefix) is not None`,why:`Tries power autocomplete. O(length) per operation.`});
P({id:"ad2",tp:"advanced",t:"Search suggestions (autocomplete)",d:"M",pr:2,lc:"search-suggestions-system",p:`After each typed letter, return up to 3 products (alphabetical) starting with the typed prefix.`,
sig:"suggested_products(products, search_word)",T:[["suggested_products(['mobile','mouse','moneypot','monitor','mousepad'], 'mouse')","[['mobile','moneypot','monitor'],['mobile','moneypot','monitor'],['mouse','mousepad'],['mouse','mousepad'],['mouse','mousepad']]"],["suggested_products(['havana'], 'tatiana')","[[], [], [], [], [], [], []]"]],
h:[`Sort products. For each prefix, filter those that start with it and take 3.`,`Faster: binary search (bisect) to the first match.`],
sol:R`import bisect

def suggested_products(products, search_word):
    products.sort()
    out = []
    prefix = ""
    for ch in search_word:
        prefix += ch
        i = bisect.bisect_left(products, prefix)
        out.append([p for p in products[i:i + 3] if p.startswith(prefix)])
    return out`,why:`Sort + binary search. A trie is the other valid answer.`});
P({id:"ad3",tp:"advanced",t:"Number of provinces (union-find)",d:"M",pr:3,lc:"number-of-provinces",p:`Adjacency matrix of cities. How many connected groups?`,
sig:"find_circle_num(is_connected)",T:[["find_circle_num([[1,1,0],[1,1,0],[0,0,1]])","2"],["find_circle_num([[1,0,0],[0,1,0],[0,0,1]])","3"]],
h:[`Union-find: parent array; find with path compression; union connected pairs; count roots.`],
sol:R`def find_circle_num(is_connected):
    n = len(is_connected)
    parent = list(range(n))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]    # path compression
            x = parent[x]
        return x
    groups = n
    for i in range(n):
        for j in range(i + 1, n):
            if is_connected[i][j]:
                a, b = find(i), find(j)
                if a != b:
                    parent[a] = b
                    groups -= 1
    return groups`,why:`Union-find in 10 lines. DFS works too.`});
P({id:"ad4",tp:"advanced",t:"Redundant connection",d:"M",pr:4,lc:"redundant-connection",p:`A tree plus one extra edge. Return the edge that creates the cycle (the last such in input).`,
sig:"find_redundant_connection(edges)",T:[["find_redundant_connection([[1,2],[1,3],[2,3]])","[2, 3]"],["find_redundant_connection([[1,2],[2,3],[3,4],[1,4],[1,5]])","[1, 4]"]],
h:[`Union-find: the first edge whose two ends already share a root is the answer.`],
sol:R`def find_redundant_connection(edges):
    parent = list(range(len(edges) + 1))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    for a, b in edges:
        ra, rb = find(a), find(b)
        if ra == rb:
            return [a, b]
        parent[ra] = rb
    return []`,why:`Union-find detects cycles in undirected graphs.`});

// ---------- PRACTICAL ----------
P({id:"pc1",tp:"practical",t:"Count HTTP status codes",d:"E",pr:1,p:`Each log line looks like <code>"GET /home 200 12ms"</code>. Return a dict status → count.`,
sig:"count_status_codes(logs)",T:[["count_status_codes(['GET /a 200 5ms', 'POST /b 500 9ms', 'GET /c 200 3ms'])","{'200': 2, '500': 1}"],["count_status_codes([])","{}"]],
h:[`<code>line.split()</code> → the status is index 2.`],
sol:R`def count_status_codes(logs):
    counts = {}
    for line in logs:
        status = line.split()[2]
        counts[status] = counts.get(status, 0) + 1
    return counts`,why:`Parsing + counting: everyday work with logs.`});
P({id:"pc2",tp:"practical",t:"Top K IP addresses",d:"M",pr:1,p:`Lines look like <code>"1.1.1.1 GET /path"</code>. Return the k most frequent IPs; ties broken by IP ascending.`,
sig:"top_ips(logs, k)",T:[["top_ips(['1.1.1.1 GET /', '2.2.2.2 GET /', '1.1.1.1 POST /x', '3.3.3.3 GET /', '2.2.2.2 GET /y', '1.1.1.1 GET /z'], 2)","['1.1.1.1', '2.2.2.2']"],["top_ips(['9.9.9.9 GET /', '8.8.8.8 GET /'], 1)","['8.8.8.8']"]],
h:[`Counter of the first token; sort by (−count, ip).`],
sol:R`from collections import Counter

def top_ips(logs, k):
    counts = Counter(line.split()[0] for line in logs)
    return sorted(counts, key=lambda ip: (-counts[ip], ip))[:k]`,why:`Top-K + tie-breaking with a tuple key.`});
P({id:"pc3",tp:"practical",t:"Word frequency",d:"E",pr:1,p:`Count words case-insensitively, ignoring the punctuation . , ! ?`,
sig:"word_frequency(text)",T:[["word_frequency('Hi, hi! Bye.')","{'hi': 2, 'bye': 1}"],["word_frequency('')","{}"],["word_frequency('A a a? b')","{'a': 3, 'b': 1}"]],
h:[`Remove punctuation with replace (or str.translate), lowercase, split, count.`],
sol:R`def word_frequency(text):
    for ch in ".,!?":
        text = text.replace(ch, " ")
    counts = {}
    for w in text.lower().split():
        counts[w] = counts.get(w, 0) + 1
    return counts`,why:`Text cleaning.`});
P({id:"pc4",tp:"practical",t:"Flatten a nested dictionary",d:"M",pr:1,p:`{"a": 1, "b": {"c": 2, "d": {"e": 3}}} → {"a": 1, "b.c": 2, "b.d.e": 3}. Common with JSON/config data.`,
sig:"flatten_dict(d)",T:[["flatten_dict({'a': 1, 'b': {'c': 2, 'd': {'e': 3}}})","{'a': 1, 'b.c': 2, 'b.d.e': 3}"],["flatten_dict({})","{}"],["flatten_dict({'x': {}})","{}"]],
h:[`Recursive helper with the current key prefix.`,`<code>isinstance(v, dict)</code> → recurse; otherwise store.`],
sol:R`def flatten_dict(d, prefix=""):
    out = {}
    for key, value in d.items():
        full = f"{prefix}.{key}" if prefix else key
        if isinstance(value, dict):
            out.update(flatten_dict(value, full))
        else:
            out[full] = value
    return out`,why:`Recursion over nested data — very common in real systems work.`});
P({id:"pc5",tp:"practical",t:"Validate an email",d:"E",pr:2,p:`Rules: exactly one "@", non-empty part before it, no spaces, the domain contains a "." that isn't its first or last character.`,
sig:"is_valid_email(s)",T:[["is_valid_email('a@b.com')","True"],["is_valid_email('a@b')","False"],["is_valid_email('@b.com')","False"],["is_valid_email('a b@c.com')","False"],["is_valid_email('a@@b.com')","False"],["is_valid_email('a@.com')","False"]],
h:[`<code>s.count("@") == 1</code>, then <code>local, domain = s.split("@")</code>.`],
sol:R`def is_valid_email(s):
    if " " in s or s.count("@") != 1:
        return False
    local, domain = s.split("@")
    if not local or "." not in domain:
        return False
    return not domain.startswith(".") and not domain.endswith(".")`,why:`Rule-by-rule validation. Mention the re module for real projects.`});
P({id:"pc6",tp:"practical",t:"Group records by a field",d:"E",pr:1,p:`Given a list of dicts, group them by the value of <code>key</code>.`,
sig:"group_by(records, key)",T:[["group_by([{'team':'a','n':1},{'team':'b','n':2},{'team':'a','n':3}], 'team')","{'a': [{'team': 'a', 'n': 1}, {'team': 'a', 'n': 3}], 'b': [{'team': 'b', 'n': 2}]}"],["group_by([], 'x')","{}"]],
h:[`<code>defaultdict(list)</code>, append each record to its group.`],
sol:R`from collections import defaultdict

def group_by(records, key):
    groups = defaultdict(list)
    for r in records:
        groups[r[key]].append(r)
    return dict(groups)`,why:`Like SQL GROUP BY in Python.`});
P({id:"pc7",tp:"practical",t:"Merge two count dictionaries",d:"E",pr:2,p:`Sum values for shared keys.`,
sig:"merge_counts(d1, d2)",T:[["merge_counts({'a': 1, 'b': 2}, {'b': 3, 'c': 4})","{'a': 1, 'b': 5, 'c': 4}"],["merge_counts({}, {'x': 1})","{'x': 1}"]],
h:[`Copy d1, then add each item of d2 with .get(k, 0).`],
sol:R`def merge_counts(d1, d2):
    out = dict(d1)
    for k, v in d2.items():
        out[k] = out.get(k, 0) + v
    return out
# or: dict(Counter(d1) + Counter(d2))  (drops zero/negative values)`,why:`Don't mutate inputs: copy first.`});
P({id:"pc8",tp:"practical",t:"Moving average of a stream",d:"E",pr:2,lc:"moving-average-from-data-stream",p:`Class <code>MovingAverage(size)</code>; <code>next(val)</code> returns the average of the last <code>size</code> values.`,
st:R`from collections import deque

class MovingAverage:
    def __init__(self, size):
        pass

    def next(self, val):
        pass`,setup:R`def _ma():
    m = MovingAverage(3)
    return [round(m.next(v), 2) for v in (1, 10, 3, 5)]`,
T:[["_ma()","[1.0, 5.5, 4.67, 6.0]","size 3, next 1,10,3,5"]],
h:[`deque of the last values + a running sum; subtract what falls off.`],
sol:R`from collections import deque

class MovingAverage:
    def __init__(self, size):
        self.size = size
        self.window = deque()
        self.total = 0

    def next(self, val):
        self.window.append(val)
        self.total += val
        if len(self.window) > self.size:
            self.total -= self.window.popleft()
        return self.total / len(self.window)`,why:`O(1) per value — a sliding window inside a class.`});
P({id:"pc9",tp:"practical",t:"Rate limiter",d:"M",pr:1,p:`Class <code>RateLimiter(max_requests, window_seconds)</code>; <code>allow(t)</code> returns True if fewer than max_requests were allowed in the window (t − window, t]. Rejected requests don't count.`,
st:R`from collections import deque

class RateLimiter:
    def __init__(self, max_requests, window_seconds):
        pass

    def allow(self, t):
        pass`,setup:R`def _rl():
    rl = RateLimiter(3, 10)
    return [rl.allow(t) for t in (1, 2, 3, 4, 11, 12)]`,
T:[["_rl()","[True, True, True, False, True, True]","max 3 per 10 s; times 1,2,3,4,11,12"]],
h:[`Keep a deque of allowed timestamps. Pop from the left while <code>q[0] &lt;= t - window</code>.`],
sol:R`from collections import deque

class RateLimiter:
    def __init__(self, max_requests, window_seconds):
        self.max = max_requests
        self.window = window_seconds
        self.times = deque()

    def allow(self, t):
        while self.times and self.times[0] <= t - self.window:
            self.times.popleft()          # too old
        if len(self.times) < self.max:
            self.times.append(t)
            return True
        return False`,why:`Sliding-window log. See the Rate limiter design for the token-bucket alternative.`});
P({id:"pc10",tp:"practical",t:"Minutes between two times",d:"E",pr:2,p:`Times "HH:MM" (24h). Minutes from start to end; if end is earlier, it's the next day.`,
sig:"minutes_between(start, end)",T:[["minutes_between('09:30', '11:15')","105"],["minutes_between('23:50', '00:10')","20"],["minutes_between('10:00', '10:00')","0"]],
h:[`Convert to minutes since midnight: h * 60 + m. Use % (24 * 60) for wrap-around.`],
sol:R`def minutes_between(start, end):
    def to_min(t):
        h, m = map(int, t.split(":"))
        return h * 60 + m
    return (to_min(end) - to_min(start)) % (24 * 60)`,why:`Modulo handles midnight wrap neatly.`});
P({id:"pc11",tp:"practical",t:"Parse CSV text",d:"E",pr:2,p:`The first line holds the headers. Return a list of dicts, one per row (values as strings). An empty text gives []. An empty line, such as the one after the last line break, is not a row.`,
sig:"parse_csv(text)",T:[["parse_csv('name,age\\nAna,30\\nTom,31')","[{'name': 'Ana', 'age': '30'}, {'name': 'Tom', 'age': '31'}]"],["parse_csv('a\\n')","[]"]],
h:[`<code>text.strip().split("\\n")</code>; headers = first line split on ",".`,`<code>dict(zip(headers, values))</code>`],
sol:R`def parse_csv(text):
    lines = [l for l in text.strip().split("\n") if l]
    if not lines:
        return []
    headers = lines[0].split(",")
    return [dict(zip(headers, line.split(","))) for line in lines[1:]]
# real code: import csv; csv.DictReader(...)`,why:`zip pairs headers with values. Mention the csv module (handles quotes and commas in values).`});
P({id:"pc12",tp:"practical",t:"Safe nested lookup",d:"E",pr:2,p:`deep_get(d, "a.b.c") returns the nested value, or <code>default</code> if any key is missing.`,
sig:"deep_get(d, path, default=None)",T:[["deep_get({'a': {'b': {'c': 5}}}, 'a.b.c')","5"],["deep_get({'a': {'b': {'c': 5}}}, 'a.x')","None"],["deep_get({'a': {'b': {'c': 5}}}, 'a.b')","{'c': 5}"],["deep_get({'a': 1}, 'a.b', 0)","0"]],
h:[`Walk key by key; if the current value isn't a dict or lacks the key, return default.`],
sol:R`def deep_get(d, path, default=None):
    cur = d
    for key in path.split("."):
        if not isinstance(cur, dict) or key not in cur:
            return default
        cur = cur[key]
    return cur`,why:`Defensive coding for messy data.`});

// ---------- CLASS-DESIGN CODING ----------
P({id:"x2",tp:"oopcode",t:"LRU cache",d:"M",pr:1,lc:"lru-cache",p:`<code>LRUCache(capacity)</code> with get(key) → value or −1, and put(key, value). Evict the least recently used key when full.`,
st:R`from collections import OrderedDict

class LRUCache:
    def __init__(self, capacity):
        pass

    def get(self, key):
        pass

    def put(self, key, value):
        pass`,
setup:R`def _lru():
    c = LRUCache(2); out = []
    c.put(1, 1); c.put(2, 2); out.append(c.get(1))
    c.put(3, 3); out.append(c.get(2))
    c.put(4, 4); out.append(c.get(1)); out.append(c.get(3)); out.append(c.get(4))
    return out
def _lru2():
    c = LRUCache(1); c.put(1, 1); c.put(1, 5); out = [c.get(1)]
    c.put(2, 2); out.append(c.get(1))
    return out`,
T:[["_lru()","[1, -1, -1, 3, 4]","the LeetCode example"],["_lru2()","[5, -1]","update existing key, capacity 1"]],
h:[`OrderedDict keeps order: front = oldest, back = newest.`,`<code>move_to_end(key)</code> on every use; <code>popitem(last=False)</code> evicts.`],
sol:R`from collections import OrderedDict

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
        if key in self.data:
            self.data.move_to_end(key)
        self.data[key] = value
        if len(self.data) > self.cap:
            self.data.popitem(last=False)`,why:`O(1) both. "Without OrderedDict": dict + doubly linked list.`});
P({id:"x1",tp:"oopcode",t:"Tic-tac-toe",d:"M",pr:1,lc:"design-tic-tac-toe",p:`Classes <code>Board(n)</code>, <code>Player(name, mark)</code>, <code>Game(p1, p2, n=3)</code>. <code>game.play(r, c)</code> returns "next", "invalid move", "&lt;name&gt; wins", "draw" or "game over". After an invalid move the same player tries again. A player wins with a full row, column or diagonal, so with <code>n</code> marks.`,
st:R`class Board:
    def __init__(self, n=3):
        pass
    # place(r, c, mark) -> bool, is_full() -> bool, has_won(mark) -> bool

class Player:
    def __init__(self, name, mark):
        pass

class Game:
    def __init__(self, p1, p2, n=3):
        pass

    def play(self, r, c):
        pass`,
setup:R`def _run(moves):
    g = Game(Player("A", "X"), Player("B", "O"))
    return [g.play(r, c) for r, c in moves]`,
T:[["_run([(0,0),(1,0),(0,1),(1,1),(0,2)])","['next', 'next', 'next', 'next', 'A wins']","A takes the top row"],["_run([(0,0),(0,0),(5,5)])","['next', 'invalid move', 'invalid move']","taken cell, off board"],["_run([(0,0),(0,1),(0,2),(1,1),(1,0),(1,2),(2,1),(2,0),(2,2)])","['next', 'next', 'next', 'next', 'next', 'next', 'next', 'next', 'draw']","draw"],["_run([(0,0),(1,0),(0,1),(1,1),(0,2),(2,2)])","['next', 'next', 'next', 'next', 'A wins', 'game over']","moves after a win"]],
h:[`Board: <code>grid = [[None] * n for _ in range(n)]</code>.`,`has_won: rows, columns, both diagonals with all().`,`Game: <code>self.turn</code> 0/1, <code>self.over</code>.`],
sol:R`class Board:
    def __init__(self, n=3):
        self.n = n
        self.grid = [[None] * n for _ in range(n)]

    def place(self, r, c, mark):
        if not (0 <= r < self.n and 0 <= c < self.n) or self.grid[r][c] is not None:
            return False
        self.grid[r][c] = mark
        return True

    def is_full(self):
        return all(cell is not None for row in self.grid for cell in row)

    def has_won(self, mark):
        n, g = self.n, self.grid
        rows = any(all(g[r][c] == mark for c in range(n)) for r in range(n))
        cols = any(all(g[r][c] == mark for r in range(n)) for c in range(n))
        diag = all(g[i][i] == mark for i in range(n))
        anti = all(g[i][n - 1 - i] == mark for i in range(n))
        return rows or cols or diag or anti

class Player:
    def __init__(self, name, mark):
        self.name, self.mark = name, mark

class Game:
    def __init__(self, p1, p2, n=3):
        self.board = Board(n)
        self.players = [p1, p2]
        self.turn = 0
        self.over = False

    def play(self, r, c):
        if self.over:
            return "game over"
        p = self.players[self.turn]
        if not self.board.place(r, c, p.mark):
            return "invalid move"
        if self.board.has_won(p.mark):
            self.over = True
            return f"{p.name} wins"
        if self.board.is_full():
            self.over = True
            return "draw"
        self.turn = 1 - self.turn
        return "next"`,why:`Separation of concerns. Follow-up "O(1) win check": per-player row/col/diag counters.`});
P({id:"o1",tp:"oopcode",t:"Bank account",d:"E",pr:1,p:`<code>BankAccount(owner)</code> starting at 0. deposit(amount) raises ValueError if ≤ 0. withdraw(amount) returns False if not enough money, else subtracts and returns True. get_balance().`,
st:R`class BankAccount:
    def __init__(self, owner):
        pass

    def deposit(self, amount):
        pass

    def withdraw(self, amount):
        pass

    def get_balance(self):
        pass`,
setup:R`def _b1():
    a = BankAccount("Ana"); a.deposit(100); ok = a.withdraw(30)
    return [ok, a.get_balance()]
def _b2():
    a = BankAccount("Tom"); a.deposit(50)
    return [a.withdraw(80), a.get_balance()]
def _b3():
    a = BankAccount("Mia")
    try:
        a.deposit(-5)
        return "no error"
    except ValueError:
        return "ValueError"`,
T:[["_b1()","[True, 70]","deposit 100, withdraw 30"],["_b2()","[False, 50]","withdraw more than balance"],["_b3()","'ValueError'","deposit(-5) raises"]],
h:[`<code>self._balance = 0</code> in __init__.`,`<code>raise ValueError("message")</code>`],
sol:R`class BankAccount:
    def __init__(self, owner):
        self.owner = owner
        self._balance = 0

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("Deposit must be positive")
        self._balance += amount

    def withdraw(self, amount):
        if amount > self._balance:
            return False
        self._balance -= amount
        return True

    def get_balance(self):
        return self._balance`,why:`Encapsulation in action.`});
P({id:"o2",tp:"oopcode",t:"Shapes (abstraction + polymorphism)",d:"E",pr:2,p:`Abstract <code>Shape</code> with abstract area(); <code>Rectangle(w, h)</code>, <code>Circle(r)</code>; <code>total_area(shapes)</code>.`,
st:R`from abc import ABC, abstractmethod
import math

class Shape(ABC):
    pass

class Rectangle(Shape):
    pass

class Circle(Shape):
    pass

def total_area(shapes):
    pass`,
setup:R`def _abs():
    try:
        Shape()
        return "created"
    except TypeError:
        return "TypeError"`,
T:[["round(total_area([Rectangle(2, 3), Circle(1)]), 2)","9.14"],["Rectangle(4, 5).area()","20"],["_abs()","'TypeError'","Shape() must be abstract"]],
h:[`<code>@abstractmethod</code> above <code>def area(self)</code> in Shape.`],
sol:R`from abc import ABC, abstractmethod
import math

class Shape(ABC):
    @abstractmethod
    def area(self):
        pass

class Rectangle(Shape):
    def __init__(self, w, h):
        self.w, self.h = w, h
    def area(self):
        return self.w * self.h

class Circle(Shape):
    def __init__(self, r):
        self.r = r
    def area(self):
        return math.pi * self.r ** 2

def total_area(shapes):
    return sum(s.area() for s in shapes)`,why:`Adding Triangle needs no change to total_area (open/closed).`});
P({id:"oc1",tp:"oopcode",t:"Parking system",d:"E",pr:1,lc:"design-parking-system",p:`<code>ParkingSystem(big, medium, small)</code> slot counts. <code>add_car(car_type)</code> (1 big, 2 medium, 3 small) returns True if a slot of that type is free (and takes it).`,
st:R`class ParkingSystem:
    def __init__(self, big, medium, small):
        pass

    def add_car(self, car_type):
        pass`,setup:R`def _ps():
    p = ParkingSystem(1, 1, 0)
    return [p.add_car(1), p.add_car(2), p.add_car(3), p.add_car(1)]`,
T:[["_ps()","[True, True, False, False]","slots 1,1,0; add 1,2,3,1"]],
h:[`Store counts in a dict or list indexed by type.`],
sol:R`class ParkingSystem:
    def __init__(self, big, medium, small):
        self.free = {1: big, 2: medium, 3: small}

    def add_car(self, car_type):
        if self.free[car_type] > 0:
            self.free[car_type] -= 1
            return True
        return False`,why:`The tiny version of the parking-lot LLD. See LLD designs for the full one.`});
P({id:"oc2",tp:"oopcode",t:"Browser history",d:"M",pr:2,lc:"design-browser-history",p:`<code>BrowserHistory(homepage)</code> with visit(url), back(steps), forward(steps). Visiting clears forward history.`,
st:R`class BrowserHistory:
    def __init__(self, homepage):
        pass

    def visit(self, url):
        pass

    def back(self, steps):
        pass

    def forward(self, steps):
        pass`,setup:R`def _bh():
    b = BrowserHistory("leetcode.com")
    b.visit("google.com"); b.visit("facebook.com"); b.visit("youtube.com")
    out = [b.back(1), b.back(1), b.forward(1)]
    b.visit("linkedin.com")
    out += [b.forward(2), b.back(2), b.back(7)]
    return out`,
T:[["_bh()","['facebook.com', 'google.com', 'facebook.com', 'linkedin.com', 'google.com', 'leetcode.com']","the LeetCode example"]],
h:[`A list of pages + a current index. visit() cuts everything after the index.`],
sol:R`class BrowserHistory:
    def __init__(self, homepage):
        self.pages = [homepage]
        self.i = 0

    def visit(self, url):
        self.pages = self.pages[:self.i + 1]   # drop forward history
        self.pages.append(url)
        self.i += 1

    def back(self, steps):
        self.i = max(0, self.i - steps)
        return self.pages[self.i]

    def forward(self, steps):
        self.i = min(len(self.pages) - 1, self.i + steps)
        return self.pages[self.i]`,why:`List + index. Two stacks also work.`});
P({id:"oc3",tp:"oopcode",t:"Time-based key-value store",d:"M",pr:3,lc:"time-based-key-value-store",p:`<code>TimeMap</code>: set(key, value, t), get(key, t) returns the value with the largest timestamp ≤ t, or "".`,
st:R`class TimeMap:
    def __init__(self):
        pass

    def set(self, key, value, timestamp):
        pass

    def get(self, key, timestamp):
        pass`,setup:R`def _tm():
    tm = TimeMap(); tm.set("foo", "bar", 1)
    out = [tm.get("foo", 1), tm.get("foo", 3)]
    tm.set("foo", "bar2", 4)
    out += [tm.get("foo", 4), tm.get("foo", 5), tm.get("foo", 0), tm.get("nope", 1)]
    return out`,
T:[["_tm()","['bar', 'bar', 'bar2', 'bar2', '', '']","set/get sequence"]],
h:[`dict key → list of (timestamp, value), timestamps increasing. Binary search with bisect.`],
sol:R`import bisect
from collections import defaultdict

class TimeMap:
    def __init__(self):
        self.store = defaultdict(list)       # key -> [(t, value)]

    def set(self, key, value, timestamp):
        self.store[key].append((timestamp, value))

    def get(self, key, timestamp):
        items = self.store.get(key, [])
        i = bisect.bisect_right(items, (timestamp, chr(0x10FFFF)))
        return items[i - 1][1] if i else ""`,why:`Hashmap + binary search. O(log n) get.`});
P({id:"oc4",tp:"oopcode",t:"Logger rate limiter",d:"E",pr:2,lc:"logger-rate-limiter",p:`<code>Logger.should_print(timestamp, message)</code>: True if this message wasn't printed in the last 10 seconds. Exactly 10 seconds later it may be printed again.`,
st:R`class Logger:
    def __init__(self):
        pass

    def should_print(self, timestamp, message):
        pass`,setup:R`def _lg():
    lg = Logger()
    calls = [(1, "foo"), (2, "bar"), (3, "foo"), (8, "bar"), (10, "foo"), (11, "foo")]
    return [lg.should_print(t, m) for t, m in calls]`,
T:[["_lg()","[True, True, False, False, False, True]","foo@1 bar@2 foo@3 bar@8 foo@10 foo@11"]],
h:[`dict message → next allowed time.`],
sol:R`class Logger:
    def __init__(self):
        self.next_ok = {}

    def should_print(self, timestamp, message):
        if timestamp >= self.next_ok.get(message, 0):
            self.next_ok[message] = timestamp + 10
            return True
        return False`,why:`A one-dict class — interviewers like seeing you keep it simple.`});
P({id:"oc5",tp:"oopcode",t:"Shopping cart with coupons",d:"M",pr:1,p:`<code>Cart</code>: add(name, price, qty=1) (adding again increases qty), remove(name), total(coupon=None). Coupons: "SAVE10" = 10% off, "FLAT50" = 50 off (never below 0). Unknown coupon → ValueError. Use the Strategy pattern.`,
st:R`class Cart:
    def __init__(self):
        pass

    def add(self, name, price, qty=1):
        pass

    def remove(self, name):
        pass

    def total(self, coupon=None):
        pass`,setup:R`def _cart():
    c = Cart(); c.add("pen", 10, 3); c.add("book", 100)
    out = [c.total(), c.total("SAVE10"), c.total("FLAT50")]
    c.remove("book"); out += [c.total(), c.total("FLAT50")]
    c.add("pen", 10); out.append(c.total())
    try:
        c.total("BOGUS"); out.append("no error")
    except ValueError:
        out.append("ValueError")
    return out`,
T:[["_cart()","[130, 117.0, 80, 30, 0, 40, 'ValueError']","add/remove/coupons"]],
h:[`Items: dict name → [price, qty].`,`Coupons: dict code → function(subtotal) → new total. That dict IS the Strategy pattern.`],
sol:R`class Cart:
    COUPONS = {
        "SAVE10": lambda total: total * 0.9,
        "FLAT50": lambda total: max(0, total - 50),
    }

    def __init__(self):
        self.items = {}                     # name -> [price, qty]

    def add(self, name, price, qty=1):
        if name in self.items:
            self.items[name][1] += qty
        else:
            self.items[name] = [price, qty]

    def remove(self, name):
        self.items.pop(name, None)

    def total(self, coupon=None):
        subtotal = sum(p * q for p, q in self.items.values())
        if coupon is None:
            return subtotal
        if coupon not in self.COUPONS:
            raise ValueError("Unknown coupon")
        return self.COUPONS[coupon](subtotal)`,why:`Adding a new coupon = one new entry, no edits to total() (open/closed).`});
P({id:"oc6",tp:"oopcode",t:"Hit counter (last 5 minutes)",d:"M",pr:3,lc:"design-hit-counter",p:`<code>HitCounter</code>: hit(t), get_hits(t) = hits in the last 300 seconds (t − 300, t].`,
st:R`from collections import deque

class HitCounter:
    def __init__(self):
        pass

    def hit(self, timestamp):
        pass

    def get_hits(self, timestamp):
        pass`,setup:R`def _hc():
    h = HitCounter(); h.hit(1); h.hit(2); h.hit(3)
    a = h.get_hits(4); h.hit(300)
    return [a, h.get_hits(300), h.get_hits(301)]`,
T:[["_hc()","[3, 4, 3]","hit 1,2,3 · get 4 · hit 300 · get 300 · get 301"]],
h:[`deque of timestamps; pop old ones from the left.`],
sol:R`from collections import deque

class HitCounter:
    def __init__(self):
        self.hits = deque()

    def hit(self, timestamp):
        self.hits.append(timestamp)

    def get_hits(self, timestamp):
        while self.hits and self.hits[0] <= timestamp - 300:
            self.hits.popleft()
        return len(self.hits)`,why:`Same sliding-window-log idea as the rate limiter.`});

// ---------- JAVASCRIPT ----------
P({id:"j1",tp:"js",lang:"js",t:"Two Sum (JavaScript)",d:"E",pr:1,lc:"two-sum",p:`Same as Two Sum, in JavaScript. Use a <code>Map</code>.`,
st:`function twoSum(nums, target) {\n  // your code here\n}`,T:[["twoSum([2, 7, 11, 15], 9)","[0, 1]"],["twoSum([3, 2, 4], 6)","[1, 2]"],["twoSum([3, 3], 6)","[0, 1]"]],
h:[`<code>const seen = new Map();</code> <code>seen.has(x)</code>, <code>seen.get(x)</code>, <code>seen.set(x, i)</code>.`],
sol:`function twoSum(nums, target) {
  const seen = new Map();                 // value -> index
  for (let i = 0; i < nums.length; i++) {
    const partner = target - nums[i];
    if (seen.has(partner)) return [seen.get(partner), i];
    seen.set(nums[i], i);
  }
  return [];
}`,why:`Map is JS's hashmap. O(n).`});
P({id:"j2",tp:"js",lang:"js",t:"Valid parentheses (JavaScript)",d:"E",pr:1,lc:"valid-parentheses",p:`Bracket matching in JavaScript.`,
st:`function isValid(s) {\n  // your code here\n}`,T:[["isValid('()[]{}')","true"],["isValid('([)]')","false"],["isValid('{[]}')","true"],["isValid('(')","false"]],
h:[`Arrays are stacks: push / pop / <code>stack[stack.length - 1]</code>.`],
sol:`function isValid(s) {
  const pairs = { ")": "(", "]": "[", "}": "{" };
  const stack = [];
  for (const ch of s) {
    if (ch in pairs) {
      if (stack.pop() !== pairs[ch]) return false;
    } else {
      stack.push(ch);
    }
  }
  return stack.length === 0;
}`,why:`pop() on an empty array returns undefined, which conveniently fails the check.`});
P({id:"j3",tp:"js",lang:"js",t:"Flatten an array (deep)",d:"E",pr:1,p:`flatten([1, [2, [3, [4]]], 5]) → [1, 2, 3, 4, 5] without using .flat().`,
st:`function flatten(arr) {\n  // your code here\n}`,T:[["flatten([1, [2, [3, [4]]], 5])","[1, 2, 3, 4, 5]"],["flatten([])","[]"],["flatten([[[]], [1]])","[1]"]],
h:[`<code>Array.isArray(x)</code> → recurse and spread.`],
sol:`function flatten(arr) {
  const out = [];
  for (const x of arr) {
    if (Array.isArray(x)) out.push(...flatten(x));
    else out.push(x);
  }
  return out;
}
// built-in: arr.flat(Infinity)`,why:`Classic front-end interview warm-up.`});
P({id:"j4",tp:"js",lang:"js",t:"Chunk an array",d:"E",pr:2,p:`chunk([1, 2, 3, 4, 5], 2) → [[1, 2], [3, 4], [5]]`,
st:`function chunk(arr, size) {\n  // your code here\n}`,T:[["chunk([1, 2, 3, 4, 5], 2)","[[1, 2], [3, 4], [5]]"],["chunk([], 3)","[]"],["chunk([1, 2], 5)","[[1, 2]]"]],
h:[`Loop i by size; <code>arr.slice(i, i + size)</code>.`],
sol:`function chunk(arr, size) {
  const out = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}`,why:`slice never goes out of bounds.`});
P({id:"j5",tp:"js",lang:"js",t:"Unique values (keep order)",d:"E",pr:2,p:`unique([1, 2, 2, 3, 1]) → [1, 2, 3]`,
st:`function unique(arr) {\n  // your code here\n}`,T:[["unique([1, 2, 2, 3, 1])","[1, 2, 3]"],["unique([])","[]"],["unique(['a', 'b', 'a'])","['a', 'b']"]],
h:[`A Set keeps insertion order.`],
sol:`function unique(arr) {
  return [...new Set(arr)];
}`,why:`Know Set and spread.`});
P({id:"j6",tp:"js",lang:"js",t:"groupBy",d:"E",pr:2,p:`groupBy([6.1, 4.2, 6.3], Math.floor) → { 4: [4.2], 6: [6.1, 6.3] }`,
st:`function groupBy(arr, fn) {\n  // your code here\n}`,T:[["groupBy([6.1, 4.2, 6.3], Math.floor)","({ 4: [4.2], 6: [6.1, 6.3] })"],["groupBy(['one', 'two', 'three'], s => s.length)","({ 3: ['one', 'two'], 5: ['three'] })"]],
h:[`<code>(out[key] ??= []).push(x)</code> or a reduce.`],
sol:`function groupBy(arr, fn) {
  const out = {};
  for (const x of arr) {
    const key = fn(x);
    if (!out[key]) out[key] = [];
    out[key].push(x);
  }
  return out;
}`,why:`Object as a hashmap.`});
P({id:"j7",tp:"js",lang:"js",t:"Deep clone",d:"M",pr:2,p:`Deep-copy plain objects and arrays so changing the copy never changes the original.`,
st:`function deepClone(value) {\n  // your code here\n}`,T:[["(() => { const a = { x: [1, { y: 2 }] }; const b = deepClone(a); b.x[1].y = 9; return [a.x[1].y, b.x[1].y]; })()","[2, 9]","changing the copy leaves the original"],["deepClone([1, [2, 3]])","[1, [2, 3]]"],["deepClone(5)","5"]],
h:[`Primitives and null → return as is. Arrays → map(deepClone). Objects → copy each key recursively.`],
sol:`function deepClone(value) {
  if (value === null || typeof value !== "object") return value;
  if (Array.isArray(value)) return value.map(deepClone);
  const out = {};
  for (const key of Object.keys(value)) out[key] = deepClone(value[key]);
  return out;
}
// built-in today: structuredClone(value)`,why:`Shows you understand references vs values.`});
P({id:"j8",tp:"js",lang:"js",t:"Curry",d:"M",pr:2,p:`curry(fn) lets you call with arguments in any grouping: add(1)(2)(3), add(1, 2)(3), add(1)(2, 3).`,
st:`function curry(fn) {\n  // your code here\n}`,T:[["curry((a, b, c) => a + b + c)(1)(2)(3)","6"],["curry((a, b, c) => a + b + c)(1, 2)(3)","6"],["curry((a, b, c) => a + b + c)(1)(2, 3)","6"]],
h:[`Return a function that collects args; when it has <code>fn.length</code> of them, call fn.`],
sol:`function curry(fn) {
  return function curried(...args) {
    if (args.length >= fn.length) return fn(...args);
    return (...more) => curried(...args, ...more);
  };
}`,why:`Closures + rest/spread.`});
P({id:"j9",tp:"js",lang:"js",t:"Memoize",d:"M",pr:2,p:`memoize(fn) returns a function that caches results by argument.`,
st:`function memoize(fn) {\n  // your code here\n}`,T:[["(() => { let calls = 0; const sq = memoize(x => { calls++; return x * x; }); sq(4); sq(4); sq(5); return [sq(4), calls]; })()","[16, 2]","fn runs only for new inputs"]],
h:[`A Map inside a closure. Key: <code>JSON.stringify(args)</code>.`],
sol:`function memoize(fn) {
  const cache = new Map();
  return (...args) => {
    const key = JSON.stringify(args);
    if (!cache.has(key)) cache.set(key, fn(...args));
    return cache.get(key);
  };
}`,why:`Closures keep the cache private.`});
P({id:"j10",tp:"js",lang:"js",t:"EventEmitter (LLD in JS)",d:"M",pr:2,p:`Class <code>EventEmitter</code> with on(event, fn), off(event, fn), emit(event, ...args) → returns true if anyone listened.`,
st:`class EventEmitter {\n  // on(event, fn), off(event, fn), emit(event, ...args)\n}`,T:[["(() => { const e = new EventEmitter(); const log = []; const f = x => log.push('f' + x); e.on('a', f); e.on('a', x => log.push('g' + x)); e.emit('a', 1); e.off('a', f); const r = e.emit('a', 2); return [log, r, e.emit('zzz')]; })()","[['f1', 'g1', 'g2'], true, false]","on/emit/off"]],
h:[`<code>this.listeners = {}</code> event → array of functions.`],
sol:`class EventEmitter {
  constructor() {
    this.listeners = {};
  }
  on(event, fn) {
    (this.listeners[event] ||= []).push(fn);
    return this;
  }
  off(event, fn) {
    this.listeners[event] = (this.listeners[event] || []).filter(f => f !== fn);
    return this;
  }
  emit(event, ...args) {
    const fns = this.listeners[event] || [];
    fns.slice().forEach(fn => fn(...args));
    return fns.length > 0;
  }
}`,why:`The Observer pattern in JS — Node's own EventEmitter works like this.`});
P({id:"j11",tp:"js",lang:"js",t:"Count characters (JavaScript)",d:"E",pr:1,p:`Return an object mapping each character to its count.`,
st:`function countChars(str) {\n  // your code here\n}`,T:[["countChars('aab')","({ a: 2, b: 1 })"],["countChars('')","({})"]],
h:[`<code>out[ch] = (out[ch] || 0) + 1</code>`],
sol:`function countChars(str) {
  const out = {};
  for (const ch of str) out[ch] = (out[ch] || 0) + 1;
  return out;
}`,why:`JS version of the most important line.`});
P({id:"j12",tp:"js",lang:"js",t:"Implement Array.prototype.myMap",d:"E",pr:3,p:`Add <code>myMap</code> to all arrays, behaving like map (callback gets value, index, array).`,
st:`Array.prototype.myMap = function (callback) {\n  // "this" is the array\n};`,T:[["[1, 2, 3].myMap((x, i) => x * i)","[0, 2, 6]"],["[].myMap(x => x)","[]"],["['a'].myMap((x, i, arr) => arr.length)","[1]"]],
h:[`Loop over <code>this</code>; push <code>callback(this[i], i, this)</code>.`],
sol:`Array.prototype.myMap = function (callback) {
  const out = [];
  for (let i = 0; i < this.length; i++) out.push(callback(this[i], i, this));
  return out;
};`,why:`Tests your understanding of "this" and prototypes. Use function, not an arrow (arrows have no own this).`});
}
