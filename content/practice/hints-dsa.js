// Data structures and algorithms: each lesson's exercise (fill the blanks / fix the bugs). The hints are in
// content/hints/.
{
// ---------- exercises (one per lesson, shown inline in Learn) ----------
P({id:"xb12",tp:"arrays",c:"dsa.arrays",t:"Shift, carry, mark (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Three small array jobs. <code>insert_at(a, i, x)</code> inserts x at index i <b>by hand</b>: grow the list by one, shift items right starting from the back, then write x. <code>best_gain(prices)</code> returns the best profit from buying on one day and selling on a later day (0 if prices only fall), in one pass. <code>missing(nums)</code>: nums has n values, each in 1..n, some repeated; return the values from 1..n that are absent, using the list itself as the notebook (make <code>nums[v - 1]</code> negative to mark v as seen). Fill the blanks.`,
sig:"insert_at(a, i, x) / best_gain(prices) / missing(nums)",
st:R`def insert_at(a, i, x):
    a.append(None)
    for j in range(len(a) - 1, ___, -1):
        a[j] = a[j - 1]
    a[i] = x
    return a

def best_gain(prices):
    low = prices[0]
    best = 0
    for p in prices[1:]:
        best = max(best, p - ___)
        low = ___(low, p)
    return best

def missing(nums):
    for x in nums:
        k = abs(x) - 1
        if nums[k] > 0:
            nums[k] = ___
    return [i + 1 for i in range(len(nums)) if nums[i] ___ 0]`,
T:[["insert_at([1, 2, 4], 2, 3)","[1, 2, 3, 4]"],["insert_at([5], 0, 9)","[9, 5]"],["insert_at([1, 2], 2, 3)","[1, 2, 3]"],["best_gain([7, 1, 5, 3, 6, 4])","5"],["best_gain([5, 4, 3])","0"],["missing([4, 3, 2, 7, 8, 2, 3, 1])","[5, 6]"],["missing([1, 1])","[2]"]],
h:["Shifting stops just after the insertion point.","Profit is today's price minus the lowest price before today.","A value that is still positive was never marked."],
sol:R`def insert_at(a, i, x):
    a.append(None)
    for j in range(len(a) - 1, i, -1):
        a[j] = a[j - 1]
    a[i] = x
    return a

def best_gain(prices):
    low = prices[0]
    best = 0
    for p in prices[1:]:
        best = max(best, p - low)
        low = min(low, p)
    return best

def missing(nums):
    for x in nums:
        k = abs(x) - 1
        if nums[k] > 0:
            nums[k] = -nums[k]
    return [i + 1 for i in range(len(nums)) if nums[i] > 0]`,
why:`Inserting by hand shows why it's O(n): every later item moves. <code>best_gain</code> is the one-pass running-value pattern, and <code>missing</code> shows how the array can record facts about its own values in O(1) extra memory.`,
w:["Try every buy/sell pair, and keep a separate set for seen values.","One pass with a running minimum; use signs in the list itself as seen-marks.",["shift from the back down to i, then write x","profit = price − lowest so far, then update the lowest","for each value v, make nums[v − 1] negative","positions still positive are the missing values"],"Reading nums[k] after it was negated without <code>abs</code>, which gives a negative index."]});

P({id:"xb13",tp:"arrays",c:"dsa.hashing",t:"Fix the hash-map helpers",d:"E",pr:1,kind:"bug",
p:`Three dict helpers. <code>two_sum(nums, target)</code> returns <code>[i, j]</code> (i &lt; j) for two <i>different</i> positions whose values add up to target, or None. <code>group_anagrams(words)</code> groups words that are anagrams, in order of first appearance (each group keeps the input order). <code>word_counts(text)</code> returns a dict of word → count for the space-separated words. The code has three bugs. Find and fix them.`,
sig:"two_sum(nums, target) / group_anagrams(words) / word_counts(text)",
st:R`def two_sum(nums, target):
    seen = {}
    for i, x in enumerate(nums):
        seen[x] = i
        if target - x in seen:
            return [seen[target - x], i]
    return None

def group_anagrams(words):
    groups = {}
    for w in words:
        key = w
        groups.setdefault(key, []).append(w)
    return list(groups.values())

def word_counts(text):
    counts = {}
    for w in text.split():
        counts[w] = counts.get(w, 1) + 1
    return counts`,
T:[["two_sum([3, 2, 4], 6)","[1, 2]"],["two_sum([3, 3], 6)","[0, 1]"],["two_sum([1, 2], 10)","None"],["group_anagrams(['eat', 'tea', 'tan', 'ate', 'nat', 'bat'])","[['eat', 'tea', 'ate'], ['tan', 'nat'], ['bat']]"],["word_counts('a b a')","{'a': 2, 'b': 1}"],["word_counts('')","{}"]],
h:["Can a number be paired with itself?","Anagrams must produce the same key.","What should a new word's count start from?"],
sol:R`def two_sum(nums, target):
    seen = {}
    for i, x in enumerate(nums):
        if target - x in seen:
            return [seen[target - x], i]
        seen[x] = i
    return None

def group_anagrams(words):
    groups = {}
    for w in words:
        key = "".join(sorted(w))
        groups.setdefault(key, []).append(w)
    return list(groups.values())

def word_counts(text):
    counts = {}
    for w in text.split():
        counts[w] = counts.get(w, 0) + 1
    return counts`,
why:`Check-then-store, choosing the right key, and counting with a 0 default are the three habits behind most hash-map problems.`,
w:["Nested loops over pairs, and comparing every word with every other.","One dict per job: complements for two_sum, sorted letters for anagrams, counts for words.",["check for the complement before storing x","key anagrams by their sorted letters","start counts at 0"],"Storing before checking: [3, 2, 4] with target 6 then pairs the 3 with itself."]});

P({id:"xb14",tp:"strings",c:"dsa.strings",t:"Count, squeeze, join (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>is_anagram(a, b)</code> for lowercase words uses one 26-slot count: +1 for each letter of a, −1 for each letter of b. <code>is_palindrome(s)</code> ignores case and anything that isn't a letter or digit, using two pointers and no copy. <code>compress(s)</code> run-length encodes: <code>"aaabcc"</code> → <code>"a3b1c2"</code>, building the pieces in a list. Fill the blanks.`,
sig:"is_anagram(a, b) / is_palindrome(s) / compress(s)",
st:R`def is_anagram(a, b):
    if len(a) != len(b):
        return False
    count = [0] * 26
    for x, y in zip(a, b):
        count[ord(x) - ord("a")] += 1
        count[___ - ord("a")] -= 1
    return all(c == ___ for c in count)

def is_palindrome(s):
    i, j = 0, len(s) - 1
    while i < j:
        if not s[i].isalnum():
            i += 1
        elif not s[j].isalnum():
            j -= 1
        elif s[i].lower() != s[j].___():
            return False
        else:
            i, j = i + 1, j - 1
    return True

def compress(s):
    out = []
    i = 0
    while i < len(s):
        j = i
        while j < len(s) and s[j] == s[i]:
            j += 1
        out.append(s[i] + str(___))
        i = j
    return ___.join(out)`,
T:[["is_anagram('listen', 'silent')","True"],["is_anagram('rat', 'car')","False"],["is_anagram('ab', 'abc')","False"],["is_palindrome('A man, a plan, a canal: Panama')","True"],["is_palindrome('race a car')","False"],["compress('aaabcc')","'a3b1c2'"],["compress('')","''"]],
h:["Letter y needs its slot number too.","Anagrams leave every slot at zero.","A run from i up to (not including) j has j − i letters."],
sol:R`def is_anagram(a, b):
    if len(a) != len(b):
        return False
    count = [0] * 26
    for x, y in zip(a, b):
        count[ord(x) - ord("a")] += 1
        count[ord(y) - ord("a")] -= 1
    return all(c == 0 for c in count)

def is_palindrome(s):
    i, j = 0, len(s) - 1
    while i < j:
        if not s[i].isalnum():
            i += 1
        elif not s[j].isalnum():
            j -= 1
        elif s[i].lower() != s[j].lower():
            return False
        else:
            i, j = i + 1, j - 1
    return True

def compress(s):
    out = []
    i = 0
    while i < len(s):
        j = i
        while j < len(s) and s[j] == s[i]:
            j += 1
        out.append(s[i] + str(j - i))
        i = j
    return "".join(out)`,
why:`Counting in 26 slots, comparing from both ends, and building with a list plus one join are the three core string tools, each O(n).`,
w:["Sort both strings, reverse a cleaned copy, and build the result with +=.","Count letters once, walk two pointers inward, and join pieces once.",["+1 for a's letter, −1 for b's letter, all zero at the end","skip non-alphanumerics, compare lowercase","measure each run as j − i","join the pieces with an empty separator"],"Forgetting the length check, so 'ab' and 'abc' look like anagrams after zip stops early."]});

P({id:"xb15",tp:"two",c:"dsa.two",t:"Fix the two-pointer helpers",d:"E",pr:1,kind:"bug",
p:`<code>has_pair(a, t)</code>: a is sorted; return True if two <i>different</i> positions add up to t, using pointers from both ends. <code>dedupe(a)</code>: a is sorted; move the distinct values to the front in place with a reader and a writer, and return how many there are (k), so <code>a[:k]</code> holds them. The code has three bugs. Find and fix them.`,
sig:"has_pair(a, t) / dedupe(a)",
st:R`def has_pair(a, t):
    i, j = 0, len(a) - 1
    while i <= j:
        s = a[i] + a[j]
        if s == t:
            return True
        if s < t:
            j -= 1
        else:
            i += 1
    return False

def dedupe(a):
    if not a:
        return 0
    w = 1
    for r in range(1, len(a)):
        if a[r] != a[r - 1]:
            a[w] = a[r]
        w += 1
    return w`,
T:[["has_pair([1, 3, 4, 6, 9], 10)","True"],["has_pair([1, 3, 4, 6, 9], 2)","False"],["has_pair([1, 2, 4], 8)","False"],["has_pair([2, 5], 7)","True"],["has_pair([1, 2, 3, 10], 5)","True"],["dedupe([1, 1, 2, 3, 3])","3"],["(lambda a: a[:dedupe(a)])([0, 0, 1, 1, 1, 2])","[0, 1, 2]"],["dedupe([])","0"]],
h:["Should one item be allowed to pair with itself?","A sum that's too small needs a bigger value: which pointer finds one?","The writer only moves when something is written."],
sol:R`def has_pair(a, t):
    i, j = 0, len(a) - 1
    while i < j:
        s = a[i] + a[j]
        if s == t:
            return True
        if s < t:
            i += 1
        else:
            j -= 1
    return False

def dedupe(a):
    if not a:
        return 0
    w = 1
    for r in range(1, len(a)):
        if a[r] != a[r - 1]:
            a[w] = a[r]
            w += 1
    return w`,
why:`Each pointer move must throw away a candidate that can't be in the answer, and the pointers must stay on different items. The writer advances only when it writes, which is what makes the filter in place.`,
w:["Two nested loops for pairs; a new list for the distinct values.","Squeeze from both ends; read everything, write only new values.",["loop while i < j","too small → move left pointer right; too big → move right pointer left","write a[r] when it differs from the previous value","advance the writer only after writing"],"Using i <= j: then has_pair([1, 2, 4], 8) wrongly finds 4 + 4."]});

P({id:"xb16",tp:"window",c:"dsa.window",t:"Slide, grow, shrink (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>max_sum_k(a, k)</code>: the largest sum of k neighbouring items (a fixed window; assume 1 ≤ k ≤ len(a)). <code>longest_k_distinct(s, k)</code>: the length of the longest substring with at most k different characters (a variable window with counts). <code>shortest_at_least(a, t)</code>: for positive numbers, the length of the shortest window with sum ≥ t, or 0 if none. Fill the blanks.`,
sig:"max_sum_k(a, k) / longest_k_distinct(s, k) / shortest_at_least(a, t)",
st:R`def max_sum_k(a, k):
    s = sum(a[:k])
    best = s
    for i in range(k, len(a)):
        s += a[i] - a[___]
        best = max(best, s)
    return best

def longest_k_distinct(s, k):
    counts = {}
    left = best = 0
    for right, ch in enumerate(s):
        counts[ch] = counts.get(ch, 0) + 1
        ___ len(counts) > k:
            counts[s[left]] -= 1
            if counts[s[left]] == 0:
                del counts[___]
            left += 1
        best = max(best, ___)
    return best

def shortest_at_least(a, t):
    left = total = 0
    best = len(a) + 1
    for right, x in enumerate(a):
        total += x
        while total >= t:
            best = min(best, right - left + 1)
            total -= a[___]
            left += 1
    return best if best <= len(a) else 0`,
T:[["max_sum_k([2, 1, 5, 1, 3, 2], 3)","9"],["max_sum_k([-1, -2, -3], 1)","-1"],["longest_k_distinct('eceba', 2)","3"],["longest_k_distinct('aabbcc', 1)","2"],["longest_k_distinct('abaccc', 2)","4"],["shortest_at_least([2, 3, 1, 2, 4, 3], 7)","2"],["shortest_at_least([1, 1, 1], 5)","0"]],
h:["The item leaving a size-k window is k places behind the new one.","One removal from the left may not be enough.","The window [left, right] holds right − left + 1 items."],
sol:R`def max_sum_k(a, k):
    s = sum(a[:k])
    best = s
    for i in range(k, len(a)):
        s += a[i] - a[i - k]
        best = max(best, s)
    return best

def longest_k_distinct(s, k):
    counts = {}
    left = best = 0
    for right, ch in enumerate(s):
        counts[ch] = counts.get(ch, 0) + 1
        while len(counts) > k:
            counts[s[left]] -= 1
            if counts[s[left]] == 0:
                del counts[s[left]]
            left += 1
        best = max(best, right - left + 1)
    return best

def shortest_at_least(a, t):
    left = total = 0
    best = len(a) + 1
    for right, x in enumerate(a):
        total += x
        while total >= t:
            best = min(best, right - left + 1)
            total -= a[left]
            left += 1
    return best if best <= len(a) else 0`,
why:`The three shapes of sliding window: fixed size, "longest" (shrink while invalid, record after) and "shortest" (shrink while valid, record inside). Each item enters and leaves once, so all three are O(n).`,
w:["Re-add every window from scratch, or try every (start, end) pair.","Keep the window's state and update it as the edges move.",["fixed: add a[i], subtract a[i − k]","longest: grow, shrink while too many distinct, then record","shortest: grow, and while the sum is big enough, record and shrink","delete a character from the counts when it reaches 0"],"Leaving zero-count keys in the dict, so len(counts) overstates the distinct characters."]});

P({id:"xb17",tp:"arrays",c:"dsa.prefix",t:"Totals, ranges and updates (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>build(a)</code> returns the prefix list: one longer than a, starting with 0. <code>range_sum(pre, i, j)</code> returns the sum of <code>a[i..j]</code> (both ends included) in O(1). <code>count_sum(a, k)</code> counts the contiguous subarrays summing to exactly k (numbers may be negative). <code>apply_updates(n, updates)</code> starts from n zeros, applies every <code>(l, r, v)</code> as "add v to positions l..r", and returns the final list, using a difference array. Fill the blanks.`,
sig:"build(a) / range_sum(pre, i, j) / count_sum(a, k) / apply_updates(n, updates)",
st:R`def build(a):
    pre = [___]
    for x in a:
        pre.append(pre[-1] + x)
    return pre

def range_sum(pre, i, j):
    return pre[___] - pre[i]

def count_sum(a, k):
    seen = {0: ___}
    run = count = 0
    for x in a:
        run += x
        count += seen.get(___, 0)
        seen[run] = seen.get(run, 0) + 1
    return count

def apply_updates(n, updates):
    diff = [0] * (n + 1)
    for l, r, v in updates:
        diff[l] += v
        diff[___] -= v
    out, run = [], 0
    for i in range(n):
        run += diff[i]
        out.append(run)
    return out`,
T:[["build([3, 1, 4])","[0, 3, 4, 8]"],["range_sum(build([3, 1, 4, 1, 5]), 1, 3)","6"],["range_sum(build([3, 1, 4, 1, 5]), 0, 0)","3"],["count_sum([1, 1, 1], 2)","2"],["count_sum([1, -1, 0], 0)","3"],["apply_updates(5, [(0, 2, 5), (1, 4, 2)])","[5, 7, 7, 2, 2]"],["apply_updates(3, [])","[0, 0, 0]"]],
h:["The sum of the first 0 items is 0.","pre[i] covers items 0..i − 1, so a range ending at j needs pre[j + 1].","An earlier running sum equal to run − k marks the start of a subarray summing to k."],
sol:R`def build(a):
    pre = [0]
    for x in a:
        pre.append(pre[-1] + x)
    return pre

def range_sum(pre, i, j):
    return pre[j + 1] - pre[i]

def count_sum(a, k):
    seen = {0: 1}
    run = count = 0
    for x in a:
        run += x
        count += seen.get(run - k, 0)
        seen[run] = seen.get(run, 0) + 1
    return count

def apply_updates(n, updates):
    diff = [0] * (n + 1)
    for l, r, v in updates:
        diff[l] += v
        diff[r + 1] -= v
    out, run = [], 0
    for i in range(n):
        run += diff[i]
        out.append(run)
    return out`,
why:`One O(n) pass of running totals makes every range sum O(1); the same totals plus a dict count subarrays with a target sum (negatives included); and the difference array is the same idea backwards, turning range updates into two O(1) marks.`,
w:["Add up every range from scratch, and loop over every position for each update.","Precompute running totals; answer ranges by subtraction; count earlier totals in a dict.",["pre starts at 0","a[i..j] = pre[j + 1] − pre[i]","seed the dict with {0: 1} and look up run − k","mark +v at l and −v at r + 1, then prefix-sum"],"Using pre[j] instead of pre[j + 1], which drops the last item of the range."]});

P({id:"xb18",tp:"stack",c:"dsa.stack",t:"Fix the bracket checker and the min stack",d:"E",pr:1,kind:"bug",
p:`<code>balanced(s)</code> returns True if every bracket <code>()[]{}</code> in s is closed by the right kind in the right order (other characters are ignored). <code>MinStack</code> has <code>push(x)</code>, <code>pop()</code> (returns the value) and <code>get_min()</code>, all O(1); each entry stores the value and the minimum at the time it was pushed. The code has three bugs. Find and fix them.`,
sig:"balanced(s) / class MinStack",
st:R`def balanced(s):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in s:
        if ch in "([{":
            stack.append(ch)
        elif ch in pairs:
            if stack.pop() != pairs[ch]:
                return False
    return True

class MinStack:
    def __init__(self):
        self.items = []

    def push(self, x):
        m = x if not self.items else min(x, self.items[-1][1])
        self.items.append((x, m))

    def pop(self):
        return self.items.pop()[0]

    def get_min(self):
        return self.items[0][1]`,
setup:R`def _mins(vals, pops):
    s = MinStack()
    out = []
    for v in vals:
        s.push(v)
        out.append(s.get_min())
    for _ in range(pops):
        s.pop()
        out.append(s.get_min())
    return out`,
T:[["balanced('a(b[c]{d}e)f')","True"],["balanced('((')","False"],["balanced(')(')","False"],["balanced('(]')","False"],["_mins([3, 1, 2], 1)","[3, 1, 1, 1]"],["_mins([5, 4, 6, 2], 2)","[5, 4, 4, 2, 4, 4]"]],
h:["What happens when a closer arrives and the stack is empty?","Openers left over at the end mean the string isn't balanced.","Which entry knows the minimum of the whole current stack?"],
sol:R`def balanced(s):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in s:
        if ch in "([{":
            stack.append(ch)
        elif ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
    return not stack

class MinStack:
    def __init__(self):
        self.items = []

    def push(self, x):
        m = x if not self.items else min(x, self.items[-1][1])
        self.items.append((x, m))

    def pop(self):
        return self.items.pop()[0]

    def get_min(self):
        return self.items[-1][1]`,
why:`Stack code fails at its edges: popping when empty and forgetting what's left at the end. Storing the running minimum with each entry is the standard way to answer extra questions about a stack in O(1).`,
w:["Count brackets with integers, and scan the whole stack for its minimum.","A stack of openers for matching; (value, min so far) pairs for the min stack.",["guard the pop with an empty check","return True only if the stack ends empty","read the minimum from the top entry"],"Returning True at the end, so '((' counts as balanced."]});

P({id:"xb19",tp:"stack",c:"dsa.monostack",t:"Wait for warmer, find the rectangle (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>wait_days(t)</code>: for each day, how many days until a strictly warmer one (0 if never). <code>largest_rect(h)</code>: the largest rectangle area inside a histogram of bars of width 1. Both keep a stack of <b>indexes</b>; a sentinel bar of height 0 at the end of the histogram flushes the stack. Fill the blanks.`,
sig:"wait_days(t) / largest_rect(h)",
st:R`def wait_days(t):
    out = [0] * len(t)
    stack = []
    for i, x in enumerate(t):
        while stack and t[stack[-1]] ___ x:
            j = stack.___()
            out[j] = ___
        stack.append(___)
    return out

def largest_rect(h):
    stack, best = [], 0
    for i, x in enumerate(h + [0]):
        while stack and h[stack[-1]] >= x:
            top = h[stack.pop()]
            left = stack[-1] + 1 if stack else ___
            best = max(best, top * (i - left))
        stack.append(i)
    return best`,
T:[["wait_days([73, 74, 75, 71, 69, 72, 76, 73])","[1, 1, 4, 2, 1, 1, 0, 0]"],["wait_days([30, 30, 31])","[2, 1, 0]"],["wait_days([])","[]"],["largest_rect([2, 1, 5, 6, 2, 3])","10"],["largest_rect([2, 4])","4"],["largest_rect([3, 3, 3])","9"]],
h:["A day is answered by a strictly warmer day.","The wait is the distance between the two indexes.","If nothing is left below a popped bar, its rectangle reaches back to index 0."],
sol:R`def wait_days(t):
    out = [0] * len(t)
    stack = []
    for i, x in enumerate(t):
        while stack and t[stack[-1]] < x:
            j = stack.pop()
            out[j] = i - j
        stack.append(i)
    return out

def largest_rect(h):
    stack, best = [], 0
    for i, x in enumerate(h + [0]):
        while stack and h[stack[-1]] >= x:
            top = h[stack.pop()]
            left = stack[-1] + 1 if stack else 0
            best = max(best, top * (i - left))
        stack.append(i)
    return best`,
why:`Both are the same move: an item waits on the stack until a later item settles its answer, and each index is pushed and popped once, so both run in O(n).`,
w:["For every day, look ahead; for every bar, expand left and right. Both O(n²).","Keep waiting indexes on a stack; whatever a new item pops has found its answer.",["pop while the waiting day is colder","the wait is i − j","a popped bar spans from just after the new top to i − 1","the 0 sentinel empties the stack at the end"],"Using ≤ in wait_days, so a day of equal temperature counts as warmer."]});

P({id:"xb20",tp:"practical",c:"dsa.queue",t:"Fix the two-stack queue and the rate limiter",d:"E",pr:1,kind:"bug",
p:`<code>TwoStackQueue</code> is a FIFO queue made of two lists used as stacks: <code>push(x)</code> adds to the inbox; <code>pop()</code> returns the oldest item, refilling the outbox from the inbox only when the outbox is empty; <code>size()</code> returns how many items are queued. <code>Limiter(limit, window)</code> allows a request at time t if fewer than <code>limit</code> requests were allowed in the window <code>(t − window, t]</code>; rejected requests don't count. The code has three bugs. Find and fix them.`,
sig:"class TwoStackQueue / class Limiter",
st:R`from collections import deque

class TwoStackQueue:
    def __init__(self):
        self.inbox, self.outbox = [], []

    def push(self, x):
        self.inbox.append(x)

    def pop(self):
        if not self.outbox:
            while self.inbox:
                self.outbox.append(self.inbox.pop(0))
        return self.outbox.pop()

    def size(self):
        return len(self.inbox)

class Limiter:
    def __init__(self, limit, window):
        self.limit, self.window = limit, window
        self.times = deque()

    def allow(self, t):
        while self.times and self.times[0] < t - self.window:
            self.times.popleft()
        if len(self.times) < self.limit:
            self.times.append(t)
            return True
        return False`,
setup:R`def _q(ops):
    q = TwoStackQueue()
    out = []
    for op in ops:
        if op == "pop":
            out.append(q.pop())
        elif op == "size":
            out.append(q.size())
        else:
            q.push(op)
    return out

def _lim(limit, window, times):
    L = Limiter(limit, window)
    return [L.allow(t) for t in times]`,
T:[["_q([1, 2, 3, 'pop', 'pop', 4, 'pop', 'pop'])","[1, 2, 3, 4]"],["_q([1, 2, 'pop', 'size'])","[1, 1]"],["_q(['size'])","[0]"],["_lim(2, 10, [1, 5, 9, 11, 15])","[True, True, False, True, True]"],["_lim(1, 5, [0, 5, 10])","[True, True, True]"],["_lim(3, 100, [1, 2, 3, 4])","[True, True, True, False]"]],
h:["Moving items from one stack to the other should reverse them.","Items in the outbox are still in the queue.","A request exactly window seconds old is outside (t − window, t]."],
sol:R`from collections import deque

class TwoStackQueue:
    def __init__(self):
        self.inbox, self.outbox = [], []

    def push(self, x):
        self.inbox.append(x)

    def pop(self):
        if not self.outbox:
            while self.inbox:
                self.outbox.append(self.inbox.pop())
        return self.outbox.pop()

    def size(self):
        return len(self.inbox) + len(self.outbox)

class Limiter:
    def __init__(self, limit, window):
        self.limit, self.window = limit, window
        self.times = deque()

    def allow(self, t):
        while self.times and self.times[0] <= t - self.window:
            self.times.popleft()
        if len(self.times) < self.limit:
            self.times.append(t)
            return True
        return False`,
why:`The two-stack queue works because each item is reversed exactly once (amortised O(1)); the limiter is the time-window deque pattern, where the boundary condition decides whether an event exactly window seconds old still counts.`,
w:["Use list.pop(0) for the queue and keep every timestamp forever.","Reverse the inbox into the outbox only when needed; keep only in-window timestamps in a deque.",["transfer with inbox.pop() (the top)","size counts both stacks","expire timestamps ≤ t − window","append t only when the request is allowed"],"Popping from the front of the inbox while pushing onto the outbox, which un-reverses the order."]});

P({id:"xb21",tp:"ll",c:"dsa.ll",t:"Reverse, find the middle, remove (fill the blanks)",d:"E",pr:1,kind:"fill",pre:"ll",
p:`Three linked-list basics (<code>ListNode</code>, <code>build</code> and <code>to_list</code> are provided). <code>reverse(head)</code> reverses the list in place and returns the new head. <code>middle(head)</code> returns the middle node (the second one for an even length) with fast and slow pointers. <code>remove_all(head, val)</code> deletes every node with value val, using a dummy head, and returns the new head. Fill the blanks.`,
sig:"reverse(head) / middle(head) / remove_all(head, val)",
st:R`def reverse(head):
    prev, cur = None, head
    while cur:
        nxt = cur.___
        cur.next = ___
        prev, cur = cur, ___
    return prev

def middle(head):
    slow = fast = head
    while fast and fast.___:
        slow, fast = slow.next, fast.next.next
    return slow

def remove_all(head, val):
    dummy = ListNode(0, head)
    cur = ___
    while cur.next:
        if cur.next.val == val:
            cur.next = cur.next.next
        else:
            cur = cur.next
    return dummy.next`,
T:[["to_list(reverse(build([1, 2, 3, 4])))","[4, 3, 2, 1]"],["to_list(reverse(build([])))","[]"],["middle(build([1, 2, 3, 4, 5])).val","3"],["middle(build([1, 2, 3, 4])).val","3"],["to_list(remove_all(build([6, 1, 6, 6, 2, 6]), 6))","[1, 2]"],["to_list(remove_all(build([7, 7]), 7))","[]"]],
h:["Save the rest of the list before you flip the arrow.","Fast moves two steps, so it needs a next node to step through.","Start from the node before the head."],
sol:R`def reverse(head):
    prev, cur = None, head
    while cur:
        nxt = cur.next
        cur.next = prev
        prev, cur = cur, nxt
    return prev

def middle(head):
    slow = fast = head
    while fast and fast.next:
        slow, fast = slow.next, fast.next.next
    return slow

def remove_all(head, val):
    dummy = ListNode(0, head)
    cur = dummy
    while cur.next:
        if cur.next.val == val:
            cur.next = cur.next.next
        else:
            cur = cur.next
    return dummy.next`,
why:`Reversal with a saved next pointer, fast and slow pointers, and the dummy head are the three techniques behind nearly every linked-list problem.`,
w:["Copy values into a Python list, work there, and rebuild the nodes.","Rewire pointers in place, in an order that never loses the rest.",["save nxt, flip cur.next to prev, advance","fast moves two, slow one, while fast and fast.next","start the cursor at a dummy node","advance only when no node was removed"],"Advancing the cursor after a removal, which skips the node that just moved up."]});

P({id:"xb22",tp:"back",c:"dsa.recursion",t:"Power, flatten, subsets (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Three recursive functions. <code>power(x, n)</code> for n ≥ 0 in O(log n) calls: compute <code>power(x, n // 2)</code> once and square it, with one extra factor x when n is odd. <code>flatten(items)</code> returns every non-list value of a nested list, in order. <code>subsets(a)</code> returns all subsets of the list a: the subsets without <code>a[0]</code>, followed by the same subsets with <code>a[0]</code> added in front. Fill the blanks.`,
sig:"power(x, n) / flatten(items) / subsets(a)",
st:R`def power(x, n):
    if n == 0:
        return ___
    half = power(x, n // 2)
    if n % 2 == 0:
        return half * half
    return half * half * ___

def flatten(items):
    out = []
    for x in items:
        if isinstance(x, list):
            out.extend(___(x))
        else:
            out.append(x)
    return out

def subsets(a):
    if not a:
        return [___]
    rest = subsets(a[1:])
    return rest + [[a[0]] + s for s in ___]`,
T:[["power(2, 10)","1024"],["power(3, 0)","1"],["power(5, 3)","125"],["flatten([1, [2, [3, [4]], 5], [], 6])","[1, 2, 3, 4, 5, 6]"],["flatten([])","[]"],["subsets([1, 2])","[[], [2], [1], [1, 2]]"],["len(subsets([1, 2, 3, 4]))","16"]],
h:["Anything to the power 0 is 1.","An odd n needs one more x than the two halves give.","The empty list has exactly one subset: the empty one."],
sol:R`def power(x, n):
    if n == 0:
        return 1
    half = power(x, n // 2)
    if n % 2 == 0:
        return half * half
    return half * half * x

def flatten(items):
    out = []
    for x in items:
        if isinstance(x, list):
            out.extend(flatten(x))
        else:
            out.append(x)
    return out

def subsets(a):
    if not a:
        return [[]]
    rest = subsets(a[1:])
    return rest + [[a[0]] + s for s in rest]`,
why:`Each function trusts the recursive call on a smaller input: half the exponent, an inner list, the list without its first item. The base cases (power 0, the empty list) are where the recursion stops.`,
w:["Loops: multiply n times, use a manual stack for nesting, count in binary for subsets.","Define the answer in terms of the same question on a smaller input.",["power: base 1; square the half; times x if n is odd","flatten: recurse into inner lists","subsets: base [[]]; rest, plus rest with a[0] added"],"Returning [] instead of [[]] for the empty list, which makes every subsets result empty."]});

P({id:"xb23",tp:"sort",c:"dsa.sort",t:"Fix the stable merge sort and insertion sort",d:"E",pr:1,kind:"bug",
p:`<code>merge_sort_by(a, key)</code> returns a new list sorted by <code>key(item)</code>, and must be <b>stable</b> (items with equal keys keep their original order). <code>insertion_sort(a)</code> returns a new sorted list by sliding each item left past bigger items. The code has three bugs. Find and fix them.`,
sig:"merge_sort_by(a, key) / insertion_sort(a)",
st:R`def merge_sort_by(a, key):
    if len(a) <= 1:
        return a[:]
    mid = len(a) // 2
    left, right = merge_sort_by(a[:mid], key), merge_sort_by(a[mid:], key)
    out, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if key(left[i]) < key(right[j]):
            out.append(left[i]); i += 1
        else:
            out.append(right[j]); j += 1
    return out + left[i:]

def insertion_sort(a):
    a = a[:]
    for i in range(1, len(a)):
        item, j = a[i], i - 1
        while j > 0 and a[j] > item:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = item
    return a`,
T:[["merge_sort_by([5, 2, 4, 1, 3], lambda x: x)","[1, 2, 3, 4, 5]"],["merge_sort_by([('a', 2), ('b', 1), ('c', 2), ('d', 1)], lambda p: p[1])","[('b', 1), ('d', 1), ('a', 2), ('c', 2)]"],["merge_sort_by([], lambda x: x)","[]"],["insertion_sort([3, 1, 2])","[1, 2, 3]"],["insertion_sort([2, 1])","[1, 2]"],["insertion_sort([1, 2, 3])","[1, 2, 3]"]],
h:["On equal keys, which side came first in the original list?","When the loop stops, one half may still have items.","Index 0 must be compared too."],
sol:R`def merge_sort_by(a, key):
    if len(a) <= 1:
        return a[:]
    mid = len(a) // 2
    left, right = merge_sort_by(a[:mid], key), merge_sort_by(a[mid:], key)
    out, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if key(left[i]) <= key(right[j]):
            out.append(left[i]); i += 1
        else:
            out.append(right[j]); j += 1
    return out + left[i:] + right[j:]

def insertion_sort(a):
    a = a[:]
    for i in range(1, len(a)):
        item, j = a[i], i - 1
        while j >= 0 and a[j] > item:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = item
    return a`,
why:`Stability comes from one character (<code>&lt;=</code> takes ties from the left), the merge must keep both leftovers, and insertion sort's loop must be able to reach the front. These are exactly the details interviewers check when you write a sort by hand.`,
w:["Call sorted() and hope it matches.","Merge with ties from the left; slide items left down to index 0.",["take from the left half when keys are equal","append the leftovers of both halves","loop while j ≥ 0"],"Using < in the merge: the output is sorted but equal keys swap order, so it isn't stable."]});

P({id:"xb24",tp:"bsearch",c:"dsa.bsearch",t:"Lower bound, ranges, slowest speed (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>lower_bound(a, x)</code>: in sorted a, the first index i with <code>a[i] &gt;= x</code> (len(a) if there's none), using the half-open loop <code>lo, hi = 0, len(a)</code>. <code>count_in_range(a, lo_v, hi_v)</code>: how many values v in sorted integer list a have lo_v ≤ v ≤ hi_v, using two lower bounds. <code>min_speed(piles, h)</code>: the smallest whole speed k (bananas per hour, one pile at a time, a pile of p takes ⌈p / k⌉ hours) that finishes all piles within h hours: binary search on the answer. Fill the blanks.`,
sig:"lower_bound(a, x) / count_in_range(a, lo_v, hi_v) / min_speed(piles, h)",
st:R`def lower_bound(a, x):
    lo, hi = 0, ___
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] < x:
            lo = ___
        else:
            hi = ___
    return lo

def count_in_range(a, lo_v, hi_v):
    return lower_bound(a, ___) - lower_bound(a, lo_v)

def min_speed(piles, h):
    lo, hi = 1, max(piles)
    while lo < hi:
        k = (lo + hi) // 2
        hours = sum((p + k - 1) // k for p in piles)
        if hours ___ h:
            hi = k
        else:
            lo = k + 1
    return lo`,
T:[["lower_bound([1, 3, 3, 5], 3)","1"],["lower_bound([1, 3, 3, 5], 6)","4"],["lower_bound([], 1)","0"],["count_in_range([1, 2, 2, 3, 5, 8], 2, 5)","4"],["count_in_range([1, 2, 3], 4, 9)","0"],["min_speed([3, 6, 7, 11], 8)","4"],["min_speed([30, 11, 23, 4, 20], 5)","30"]],
h:["The answer can be len(a), so hi starts there.","If a[mid] is too small, the answer is after mid; otherwise mid could be the answer.","Fast enough means the hours fit within h."],
sol:R`def lower_bound(a, x):
    lo, hi = 0, len(a)
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] < x:
            lo = mid + 1
        else:
            hi = mid
    return lo

def count_in_range(a, lo_v, hi_v):
    return lower_bound(a, hi_v + 1) - lower_bound(a, lo_v)

def min_speed(piles, h):
    lo, hi = 1, max(piles)
    while lo < hi:
        k = (lo + hi) // 2
        hours = sum((p + k - 1) // k for p in piles)
        if hours <= h:
            hi = k
        else:
            lo = k + 1
    return lo`,
why:`One template (first index where a monotonic condition becomes true) covers lower bound, range counting and searching an answer space; only the condition changes.`,
w:["Scan the list, and try every speed from 1 upward.","Halve a half-open range with a monotonic yes/no condition.",["hi starts at len(a)","too small → lo = mid + 1, else hi = mid","count = lower_bound(hi_v + 1) − lower_bound(lo_v)","speed is good when hours ≤ h"],"Writing hi = mid − 1 in this template, which can skip the answer."]});

P({id:"xb25",tp:"tree",c:"dsa.tree",t:"Height, levels, diameter (fill the blanks)",d:"E",pr:1,kind:"fill",pre:"tree",
p:`Three binary tree functions (<code>TreeNode</code>, <code>build_tree</code> and <code>tree_to_list</code> are provided; nodes have <code>val</code>, <code>left</code>, <code>right</code>). <code>height(root)</code>: the number of nodes on the longest root-to-leaf path (0 if empty). <code>level_order(root)</code>: the values level by level, as a list of lists. <code>diameter(root)</code>: the number of edges on the longest path between any two nodes, found in one DFS. Fill the blanks.`,
sig:"height(root) / level_order(root) / diameter(root)",
st:R`from collections import deque

def height(root):
    if root is None:
        return ___
    return 1 + max(height(root.left), height(root.___))

def level_order(root):
    if root is None:
        return []
    out, q = [], deque([root])
    while q:
        level = []
        for _ in range(___):
            node = q.popleft()
            level.append(node.val)
            if node.left:
                q.append(node.left)
            if node.right:
                q.append(node.right)
        out.append(level)
    return out

def diameter(root):
    best = 0
    def h(node):
        nonlocal best
        if node is None:
            return 0
        l, r = h(node.left), h(node.right)
        best = max(best, ___)
        return 1 + max(l, r)
    h(root)
    return best`,
T:[["height(build_tree([3, 9, 20, None, None, 15, 7]))","3"],["height(build_tree([]))","0"],["level_order(build_tree([3, 9, 20, None, None, 15, 7]))","[[3], [9, 20], [15, 7]]"],["level_order(build_tree([1, 2, None, 3]))","[[1], [2], [3]]"],["diameter(build_tree([1, 2, 3, 4, 5]))","3"],["diameter(build_tree([1, 2, None, 3, None, 4]))","3"]],
h:["An empty tree has no nodes.","At the start of a round, the queue holds exactly one level.","The longest path through a node goes down both sides."],
sol:R`from collections import deque

def height(root):
    if root is None:
        return 0
    return 1 + max(height(root.left), height(root.right))

def level_order(root):
    if root is None:
        return []
    out, q = [], deque([root])
    while q:
        level = []
        for _ in range(len(q)):
            node = q.popleft()
            level.append(node.val)
            if node.left:
                q.append(node.left)
            if node.right:
                q.append(node.right)
        out.append(level)
    return out

def diameter(root):
    best = 0
    def h(node):
        nonlocal best
        if node is None:
            return 0
        l, r = h(node.left), h(node.right)
        best = max(best, l + r)
        return 1 + max(l, r)
    h(root)
    return best`,
why:`Height is the basic "combine the children" recursion, level order is BFS with one round per level, and the diameter shows how to compute a second answer during the same O(n) DFS.`,
w:["Collect all root-to-leaf paths and compare them.","Recurse for facts about subtrees; use a queue for levels.",["None has height 0","take len(q) nodes per round","best path through a node = left height + right height","return 1 + max(l, r) upward"],"Measuring the diameter in nodes instead of edges, which is off by one."]});

P({id:"xb26",tp:"tree",c:"dsa.bst",t:"Fix the BST insert, search and validator",d:"E",pr:1,kind:"bug",pre:"tree",
p:`Binary search tree helpers (<code>TreeNode</code>, <code>build_tree</code> and <code>tree_to_list</code> are provided). <code>insert(root, v)</code> puts smaller values to the left and others to the right, and returns the root. <code>contains(root, v)</code> walks down without recursion. <code>is_valid(root)</code> checks the BST rule for every node by passing (low, high) bounds down. The code has three bugs. Find and fix them. <code>is_valid</code> returns False when a value appears twice.`,
sig:"insert(root, v) / contains(root, v) / is_valid(root)",
st:R`def insert(root, v):
    if root is None:
        return TreeNode(v)
    if v < root.val:
        root.left = insert(root.left, v)
    else:
        root.left = insert(root.right, v)
    return root

def contains(root, v):
    while root:
        if v == root.val:
            return True
        root = root.right if v < root.val else root.left
    return False

def is_valid(root, low=float("-inf"), high=float("inf")):
    if root is None:
        return True
    if not (low < root.val < high):
        return False
    return is_valid(root.left, low, root.val) and is_valid(root.right, low, high)`,
T:[["tree_to_list(insert(build_tree([4, 2, 7]), 5))","[4, 2, 7, None, None, 5]"],["tree_to_list(insert(None, 1))","[1]"],["contains(build_tree([4, 2, 7, 1, 3]), 3)","True"],["contains(build_tree([4, 2, 7, 1, 3]), 5)","False"],["is_valid(build_tree([2, 1, 3]))","True"],["is_valid(build_tree([5, 4, 8, None, None, 3, 9]))","False"],["is_valid(build_tree([5, 1, 4, None, None, 3, 6]))","False"]],
h:["The result of inserting into the right subtree must be stored on the right.","Smaller values are in the left subtree.","Everything in the right subtree must also be bigger than this node."],
sol:R`def insert(root, v):
    if root is None:
        return TreeNode(v)
    if v < root.val:
        root.left = insert(root.left, v)
    else:
        root.right = insert(root.right, v)
    return root

def contains(root, v):
    while root:
        if v == root.val:
            return True
        root = root.left if v < root.val else root.right
    return False

def is_valid(root, low=float("-inf"), high=float("inf")):
    if root is None:
        return True
    if not (low < root.val < high):
        return False
    return is_valid(root.left, low, root.val) and is_valid(root.right, root.val, high)`,
why:`All three bugs break the same rule from different directions: where a value goes, which way a search turns, and the range a subtree is allowed. The bounds version is what makes validation correct for nodes deep in the tree.`,
w:["Compare each node only with its children, and search both sides.","Follow one path using the ordering; pass the allowed range down.",["store the inserted subtree on the correct side","smaller → go left","left: (low, node); right: (node, high)"],"Checking only parent/child pairs, which accepts a 3 deep in the right subtree of 5."]});
}
