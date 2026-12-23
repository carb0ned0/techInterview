// Data structures and algorithms: each lesson's exercise (fill the blanks / fix the bugs) and
// 3-level hints for every existing problem (what to know, how it connects, the plan).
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
hz:["A list is one block: to insert in the middle, every later item moves one slot right, starting from the back so nothing is overwritten. One pass can carry a running value (the lowest price so far). Values in 1..n can be used as indexes into the list itself.","<code>insert_at</code>: the loop must stop when j reaches i, because slot i gets x. <code>best_gain</code>: compare today's price with the cheapest earlier price, then update the cheapest. <code>missing</code>: seeing value v makes slot v − 1 negative (keep using <code>abs</code> when reading, because the value may already be marked); slots still positive at the end are the missing values.","Blanks, in order: the stop index i; the running low; <code>min</code>; the negated value at k; and the comparison \"greater than\" 0."],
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
hz:["A dict answers \"have I seen this?\" in O(1). The key you choose decides what counts as \"the same\". <code>.get(key, default)</code> returns the default for a key that isn't there yet.","In <code>two_sum</code>, the order of storing and checking matters: if x is stored first, it can find itself as its own complement. Anagrams share their sorted letters, so that's the key that groups them. A count should be 0 before the first occurrence, so the first one makes it 1.","Move <code>seen[x] = i</code> after the check; use <code>\"\".join(sorted(w))</code> as the key; use 0 as the default in <code>.get</code>."],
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
hz:["<code>ord(ch) - ord(\"a\")</code> maps a lowercase letter to 0–25. Two pointers from the ends compare characters without building a reversed copy. Strings are immutable, so build output as a list of pieces and join once.","For anagrams, the letters of a add and the letters of b subtract; equal letter counts cancel out exactly. The palindrome loop skips non-alphanumeric characters on either side, then compares the lowercase forms. In <code>compress</code>, j runs to the end of the current run, so its length is the distance from i.","Blanks: <code>ord(y)</code>; 0; <code>lower</code>; <code>j - i</code>; the empty string <code>\"\"</code>."],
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
hz:["On sorted data, the left pointer moves to bigger values and the right pointer to smaller ones. A reader/writer pair moves in the same direction: the reader visits everything, the writer marks where the next kept item goes.","The loop must stop when the pointers meet, or one item is added to itself. If the sum is too small, the left value can't be in any answer, so the left pointer moves right (and the other way round when too big). In <code>dedupe</code>, advancing the writer for every item counts duplicates too.","Use <code>i &lt; j</code>; swap the two moves (too small → <code>i += 1</code>, too big → <code>j -= 1</code>); indent <code>w += 1</code> inside the <code>if</code>."],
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
hz:["A fixed window adds the entering item and subtracts the leaving one. A variable window grows on the right every step and shrinks from the left while it breaks the rule. A dict of counts tracks which characters are inside; a key whose count hits 0 must be deleted so <code>len(counts)</code> stays the number of distinct characters.","When item i enters a size-k window, item i − k leaves. In <code>longest_k_distinct</code>, shrink until there are at most k distinct characters (a loop, not one step), then record the window's length. In <code>shortest_at_least</code> the record happens inside the shrink loop, because every window that reaches t is a candidate; then drop the leftmost item.","Blanks: <code>i - k</code>; <code>while</code>; <code>s[left]</code>; <code>right - left + 1</code>; <code>left</code>."],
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
hz:["A prefix list holds running totals, starting at 0, so any range sum is a difference of two of them. A dict can count how often each running total has appeared. A difference array records where a change starts and where it stops.","<code>pre[i]</code> is the sum of a[0..i − 1], so a[i..j] is pre[j + 1] − pre[i]. A subarray ending here sums to k exactly when some earlier running total equals the current total minus k; the empty prefix (total 0) has been seen once before you start. An update on l..r adds v at l and cancels it right after r.","Blanks: 0; <code>j + 1</code>; 1; <code>run - k</code>; <code>r + 1</code>."],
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
hz:["A stack matches each closer with the most recent unclosed opener. Popping an empty list raises an error. A min stack stores, with every value, the minimum of everything at or below it.","A closer with nothing on the stack is an error, so check for an empty stack before popping. At the end, any opener still on the stack was never closed. The top entry (the last one) holds the minimum of the whole stack; the first entry only knows about itself.","Make the check <code>if not stack or stack.pop() != pairs[ch]</code>; return <code>not stack</code>; read the minimum from <code>self.items[-1][1]</code>."],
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
hz:["A monotonic stack keeps the items still waiting for an answer; a new item pops every item it answers. Storing indexes gives both the value (look it up) and distances.","In <code>wait_days</code> the stack holds days still waiting for a warmer one; today pops each colder waiting day j and its wait is i − j, then today waits too. In <code>largest_rect</code> a bar is popped when a bar no taller arrives; its rectangle spans from just after the bar below it on the stack (or from 0 if the stack is empty) up to i − 1.","Blanks: <code>&lt;</code>; <code>pop</code>; <code>i - j</code>; <code>i</code>; <code>0</code>."],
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
hz:["Two stacks make a queue because popping everything from one stack onto another reverses the order, putting the oldest item on top. A deque of timestamps can track a sliding time window: drop old ones from the front, then the length is the count.","The transfer must pop from the end of the inbox (its top), not the front. The queue's size counts both lists. For the window (t − window, t], a timestamp equal to t − window has expired, so the drop condition must include equality.","Use <code>self.inbox.pop()</code> in the transfer loop; return <code>len(self.inbox) + len(self.outbox)</code>; drop while <code>self.times[0] &lt;= t - self.window</code>."],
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
hz:["Each node has a <code>next</code> pointer; changing pointers in the wrong order loses the rest of the list. Fast and slow pointers find the middle. A dummy node before the head means the first node can be removed like any other.","Reversal: remember <code>cur.next</code>, point cur back at prev, then move both one step forward (cur goes to the saved node). The middle loop runs while fast can take two steps. Removal looks one node ahead from a cursor that starts at the dummy, and only moves when nothing was removed.","Blanks: <code>next</code>; <code>prev</code>; <code>nxt</code>; <code>next</code>; <code>dummy</code>."],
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
hz:["A recursive function needs a base case and a step that calls itself on a smaller input. Fast power halves n; nested lists are flattened by flattening each inner list; subsets of a list are built from the subsets of the list without its first item.","For odd n, n // 2 + n // 2 is n − 1, so one factor of x is missing. A nested list is flattened by calling the same function on it and extending the output. The only subset of an empty list is the empty list; every subset of a either skips a[0] (those are <code>rest</code>) or includes it (each of <code>rest</code> with a[0] added).","Blanks: <code>1</code>; <code>x</code>; <code>flatten</code>; <code>[]</code>; <code>rest</code>."],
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
hz:["Merge sort splits, sorts both halves and merges them; a merge is stable when ties are taken from the left half. Insertion sort slides an item left while the item before it is bigger, all the way to index 0 if needed.","On equal keys the left item came first in the input, so the comparison must take the left item when keys are equal. After the merge loop either half can have leftovers, so both must be appended. The insertion loop must keep going while j ≥ 0, otherwise nothing is ever placed before index 1.","Use <code>&lt;=</code> in the merge comparison; return <code>out + left[i:] + right[j:]</code>; loop <code>while j &gt;= 0 and a[j] &gt; item</code>."],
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
hz:["Binary search keeps a range that still contains the answer and halves it. The \"first index where a condition is true\" template uses a half-open range [lo, hi) and stops when lo == hi. Binary search on the answer applies the same template to possible speeds with a yes/no check.","In lower_bound, a[mid] &lt; x means mid and everything before it are too small, so lo moves past mid; otherwise mid might be the first good index, so hi moves to mid (not past it). Values ≤ hi_v are exactly those before lower_bound(a, hi_v + 1) for integers. A speed is good when its total hours are at most h, and any faster speed is good too.","Blanks: <code>len(a)</code>; <code>mid + 1</code>; <code>mid</code>; <code>hi_v + 1</code>; <code>&lt;=</code>."],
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
hz:["Tree recursion: answer for None, ask both children, combine. BFS with a queue visits level by level. A DFS can return one value (the height) while updating another (the best path) on the side.","An empty subtree has height 0, and a node adds 1 to its taller child. Processing exactly as many nodes as the queue holds when the round starts gives one level. The longest path that turns at a node has length (height of left) + (height of right) in edges.","Blanks: <code>0</code>; <code>right</code>; <code>len(q)</code>; <code>l + r</code>."],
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
p:`Binary search tree helpers (<code>TreeNode</code>, <code>build_tree</code> and <code>tree_to_list</code> are provided). <code>insert(root, v)</code> puts smaller values to the left and others to the right, and returns the root. <code>contains(root, v)</code> walks down without recursion. <code>is_valid(root)</code> checks the BST rule for every node by passing (low, high) bounds down. The code has three bugs. Find and fix them.`,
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
hz:["The BST rule: everything in the left subtree is smaller than the node and everything in the right subtree is bigger. Insert and search follow one path down; validation passes the allowed range (low, high) down to each subtree.","Insert must attach the new right subtree to <code>root.right</code>. Search goes left when v is smaller than the node. When validating, going left tightens the upper bound to the node's value, and going right tightens the lower bound to it; keeping (low, high) for the right side lets values smaller than an ancestor slip through.","Assign <code>root.right = insert(root.right, v)</code>; walk <code>root.left if v &lt; root.val else root.right</code>; recurse right with <code>is_valid(root.right, root.val, high)</code>."],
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

// ---------- hints for the existing problems ----------
// dsa.arrays
PX("bdsa-arrays-1",{hz:["A running value: one variable carried through a single pass and updated at every item.","The total after day i is the total after day i − 1 plus day i, so you never need to re-add earlier days.","Start a total at 0 and an empty output list; for each sale, add it to the total and append the total."]});
PX("bdsa-arrays-2",{hz:["Track the best index seen so far while you loop; <code>enumerate</code> gives index and value together.","An empty list has no best day, so start at −1. A later day only replaces the best if it is strictly bigger, which keeps the first one on ties.","best = −1; for each (i, x): if best is −1 or x > sales[best], set best = i. Return best."]});
PX("bdsa-arrays-3",{hz:["Prefix sums: with <code>pre = [0] + running totals</code>, the sum of items i..j is a difference of two prefix values.","A window of k days ending at day j − 1 (in 0-based days) has sum <code>pre[j] - pre[j - k]</code>, so every window costs O(1) after one pass.","Build prefix sums pre with a leading 0; for j from k to len(pre) − 1, append round((pre[j] − pre[j − k]) / k, 2)."]});
PX("h2",{hz:["Counting with a dict (or Counter), then a second pass in the original order.","You can't know a character is unique until you've seen the whole string, so count first, then look for the first count of 1.","Pass 1: count every character. Pass 2: enumerate the string and return the first index whose character has count 1; return −1 if none."]});
PX("h5",{hz:["Counting values with a dict; a majority element appears more than n // 2 times.","As soon as a value's count passes n // 2, nothing else can be the majority, so you can return immediately. (Boyer–Moore voting does it in O(1) memory.)","For each x, increase its count; if the count is now > len(nums) // 2, return x."]});
PX("h7",{hz:["A multiset of available letters: a Counter of the magazine.","Each letter of the note uses up one copy from the magazine. If a needed letter has no copies left, the note can't be built.","Count the magazine; for each letter of the note, return False if its count is 0, otherwise decrease it. Return True at the end."]});
PX("a4",{hz:["Sets remove duplicates and support intersection (<code>&amp;</code>) in about O(n + m).","\"Unique values present in both\" is exactly the intersection of the two sets.","Convert both lists to sets, intersect them, and return the result as a list."]});
PX("a5",{hz:["The sum of 0..n is n(n + 1)/2 (or use XOR).","All numbers 0..n are present except one, so the expected total minus the actual total is the missing number.","n = len(nums); return n * (n + 1) // 2 − sum(nums)."]});
PX("a6",{hz:["Two dicts can enforce a one-to-one mapping: s → t and t → s.","Each pair (a, b) must agree with any earlier mapping in both directions; a mismatch either way means two letters map to the same letter or one letter maps to two.","Zip the strings; if s_to_t has a with a value other than b, or t_to_s has b with a value other than a, return False; otherwise record both and continue. Return True."]});
PX("a7",{hz:["A set of present values gives O(1) membership checks (or mark in place by negating).","The answer is every value in 1..n that isn't in the set of values you have.","Build a set of nums; return the numbers i from 1 to n that aren't in it."]});
PX("a8",{hz:["Adding by hand: start at the last digit and carry.","A digit below 9 just goes up by one and you're done. A 9 becomes 0 and the carry moves left. If every digit was 9, a new leading 1 is needed.","Loop i from the last index down: if digits[i] &lt; 9, add 1 and return; else set it to 0. After the loop return [1] + digits."]});
PX("a9",{hz:["Rotating by k is the same as rotating by k % n; slices (or three reversals) do it.","After a right rotation by k, the last k items come first, followed by the rest.","If the list is empty return it; k %= n; if k, set nums[:] = nums[-k:] + nums[:-k]. Return nums. (In place with O(1) memory: reverse all, reverse the first k, reverse the rest.)"]});
PX("a10",{hz:["A one-to-one mapping checked with two dicts (letter → word and word → letter).","The pattern and words must have the same length, and every pair (letter, word) must agree with earlier pairs in both directions.","Split the sentence; return False if the lengths differ; for each (p, w), fail if either dict already maps it to something else, otherwise record both. Return True."]});
PX("la1",{hz:["A set remembers values seen so far with O(1) lookups.","Before adding the current value, check whether it's already in the set; if so, it's a duplicate.","Loop over nums: if x is in seen return True, else add it. Return False after the loop."]});
PX("la2",{hz:["Two Sum with a dict from value to index, filled as you go.","If the current value is stored before the check, it can match itself (3 + 3 when there's only one 3).","Check whether target − x is in seen first; only then store seen[x] = i."]});
PX("la3",{hz:["Counting with a dict, then choosing the best key by (count, value).","The winner has the biggest count; when counts tie, the smaller value wins, so the comparison needs both parts.","Count every value; walk the dict and replace best when the count is higher, or equal with a smaller value. Return best."]});
PX("la6",{hz:["A set of the values gives O(1) membership checks.","The answer is at most n + 1, so you only need to check 1, 2, 3, … until a number is missing.","Put the numbers in a set; start i at 1 and increase it while i is in the set; return i. (The O(1)-memory version places each value v at index v − 1 by swapping.)"]});
PX("lx1",{hz:["Set membership is O(1); a string can be turned into a set of its characters.","Each stone is a jewel exactly when its letter is in the jewel set (case matters).","Make a set of jewels; count the stones whose letter is in it."]});
PX("lx18",{hz:["Points on one line through a fixed point share a slope. A slope stored exactly as a reduced fraction (dy, dx) with <code>math.gcd</code> avoids float rounding.","Fix each point as an anchor and group every later point by its slope from the anchor; the biggest group plus the anchor is a line. The sign must be normalised so (1, 2) and (−1, −2) count as the same slope.","For each i: an empty dict; for each j &gt; i: dx, dy divided by their gcd, flip both signs if dx &lt; 0 (or dx is 0 and dy &lt; 0), count the pair. best = max(best, largest count + 1). Return best (or n if n ≤ 2)."]});
// dsa.hashing
PX("bdsa-hashing-1",{hz:["A dict maps each word to a count; <code>.get(w, 0)</code> handles words seen for the first time.","One pass: every occurrence adds one to that word's count.","c = {}; for each word, c[w] = c.get(w, 0) + 1; return c."]});
PX("bdsa-hashing-2",{hz:["Sorting with a key; a tuple key sorts by its first part, then breaks ties with the second.","\"Most common first, then alphabetical\" is the key (−count, word): negating the count makes bigger counts sort first.","Get the the given counts, sort the distinct words by (−c[w], w) and return the first k."]});
PX("bdsa-hashing-3",{hz:["Counts first, then a second pass in the original order.","A word is unique only if its total count is 1, which you only know after counting everything.","Count the words; loop over the list in order and return the first word with count 1; otherwise return None."]});
PX("a1",{hz:["Counting with a Counter; picking the top k by sorting, a heap, or bucket sort by frequency.","Counts can't exceed n, so you can put each value in a bucket indexed by its count and read buckets from high to low, which is O(n). <code>most_common(k)</code> is the short version.","Count the values; make n + 1 empty buckets; put each value in buckets[count]; walk counts from n down to 1, collecting values until you have k."]});
PX("a3",{hz:["A set gives O(1) checks for \"is x + 1 here?\".","Only start counting at a number that begins a run (x − 1 is not in the set). Each run is then walked once, so the whole thing is O(n).","Put the numbers in a set; for each x with x − 1 missing, count up while x + length is in the set; keep the longest length."]});
// dsa.strings
PX("lx19",{hz:["Greedy line filling, then distributing spaces with <code>divmod</code>; <code>str.ljust</code> pads on the right.","A word fits on the current line if the letters so far, one space per existing word, and the new word fit in width. For a full line, the extra spaces divided by the gaps gives an even share q, and the first r gaps get one more. The last line and one-word lines are just left-justified.","Pass 1: build lists of words per line. Pass 2: for each line, if it's the last or has one word, join with single spaces and ljust; else compute spaces = width − letters, q, r = divmod(spaces, gaps) and join with q (+1 for the first r gaps) spaces."]});
PX("bdsa-strings-1",{hz:["String methods: <code>lower</code>, <code>isalnum</code>, and <code>split()</code> with no argument (which drops all runs of spaces).","Filter the characters first (keep letters, digits and spaces), then <code>split()</code> + <code>\" \".join</code> collapses repeated spaces and trims both ends.","Lowercase, keep only alphanumeric characters and spaces, then join the split pieces with single spaces."]});
PX("bdsa-strings-2",{hz:["Two pointers from both ends compare characters without a reversed copy; reuse the given <code>normalize</code>.","Normalise and remove the spaces, then the text is a palindrome if every mirrored pair matches.","t = normalize(s) without spaces; i at 0, j at the end; while i &lt; j, return False on a mismatch, else move both inward. Return True."]});
PX("bdsa-strings-3",{hz:["A dict from a canonical key to a list of words; anagrams share their sorted letters.","The key must ignore case, punctuation and spaces, so build it from the normalised word with spaces removed, then sorted. The output needs each group sorted and the list of groups sorted.","For each word: key = sorted letters of normalize(w) without spaces; append w to groups[key]. Return sorted(sorted(g) for each group)."]});
PX("st1",{hz:["<code>str.startswith</code>, and the fact that the common prefix can only shrink.","Start with the first word as the candidate prefix; every other word may force it to get shorter.","prefix = first word; for each other word, while it doesn't start with prefix, drop the last character of prefix. Return prefix (empty input gives \"\")."]});
PX("st2",{hz:["One pointer into s, advanced while you scan t (a greedy match).","Matching each character of s at its earliest chance in t never hurts later matches.","i = 0; for each ch in t, if i &lt; len(s) and s[i] == ch, i += 1. Return i == len(s)."]});
PX("st3",{hz:["Two pointers from both ends on a list of characters (strings are immutable); a set of vowels.","Move each pointer inward until it sits on a vowel, then swap the two vowels and move both.","chars = list(s); l, r at the ends; skip non-vowels on each side; swap when both are vowels. Join and return."]});
PX("st4",{hz:["A dict of symbol values, and the subtraction rule (IV = 4, IX = 9).","A symbol smaller than the one after it is subtracted; otherwise it's added.","total = 0; for each index i, if the next symbol exists and is bigger, subtract this value, else add it. Return total."]});
PX("st5",{hz:["Slicing compares a window of the haystack with the needle.","Only start positions 0..len(haystack) − len(needle) can fit the needle.","For each start i in that range, if haystack[i:i + n] == needle return i. Return −1. (KMP makes it O(n + m).)"]});
PX("st6",{hz:["Counting runs of equal characters; building output in a list and joining once.","A run ends when the character changes; then you write the character and its count. The final run has no change after it, so write it after the loop.","count = 1; for i from 1: same as previous → count += 1, else append previous char + count and reset. Append the last run, join."]});
PX("st7",{hz:["Two pointers for palindromes, plus a helper that checks a range.","At the first mismatch, one of the two characters must be the deleted one, so try skipping the left one or the right one and check the rest.","Move l and r inward while equal; on a mismatch return is_pal(l + 1, r) or is_pal(l, r − 1). If they meet, return True."]});
PX("st8",{hz:["Expand around a centre: every palindrome mirrors around a middle character or a gap between two characters.","There are 2n − 1 centres. From each, grow outwards while the ends match; the longest found overall is the answer. That's O(n²) time and O(1) memory.","For each i, expand(i, i) and expand(i, i + 1); expand moves l left and r right while s[l] == s[r] and returns s[l + 1:r]. Keep the longest."]});
PX("st9",{hz:["A number's digits as a string, and slicing to reverse it.","A negative number can't be a palindrome (the minus sign has no mirror), and str handles that automatically.","s = str(x); return s == s[::-1]. (Without strings: reverse half of the digits arithmetically.)"]});
PX("st10",{hz:["The substring test <code>in</code>, and the trick that every rotation of s1 appears inside s1 + s1.","If s2 has the same length as s1 and appears inside s1 doubled, it's a rotation.","Return len(s1) == len(s2) and s2 in s1 + s1."]});
PX("st11",{hz:["Adding column by column from the right with a carry, as by hand.","Each column adds the two bits (if present) and the carry: the result bit is total % 2 and the new carry is total // 2. Keep going while either string has digits or a carry remains.","i, j at the ends, carry 0; loop while i ≥ 0 or j ≥ 0 or carry: add the available bits, append total % 2, update carry. Reverse and join."]});
PX("st12",{hz:["<code>split()</code> with no argument drops leading, trailing and repeated spaces.","The last word is the last element of the split list.","Return len(s.split()[-1]). (Without split: walk back past spaces, then count letters.)"]});
PX("st13",{hz:["Cleaning text (replace punctuation, lowercase), a set of banned words, and a Counter.","Turn punctuation into spaces so words separate properly, ignore banned words, and the most common of the rest is the answer.","Replace each of !?',;. with a space; lowercase and split; filter out banned; return the top word of the Counter."]});
PX("st14",{hz:["Splitting a log into (identifier, rest) with <code>split(\" \", 1)</code>, and sorting by a tuple key. Python's sort is stable.","Letter-logs sort by content, then identifier; digit-logs keep their original order, which you get by simply not sorting them.","Separate the logs: digit-logs to one list, letter-logs as (rest, ident, log) to another. Sort the letter tuples, then return their logs followed by the digit-logs."]});
PX("ls1",{hz:["<code>split()</code> to get the words, string slicing and <code>upper</code>/<code>lower</code>, and <code>join</code>.","Each word becomes its first letter in capitals plus the rest in lowercase; split/join also removes extra spaces.","Split; for each word append w[0].upper() + w[1:].lower(); join with single spaces."]});
PX("ls2",{hz:["<code>isalnum</code> keeps letters and digits; <code>lower</code> makes case not matter.","The palindrome test should run on a cleaned version: only letters and digits, all lowercase.","Build the cleaned list from the characters that are alphanumeric, lowercased; compare it with its reverse."]});
PX("ls3",{hz:["<code>ord</code>/<code>chr</code> and the modulo operator for wrapping around 26 letters.","Turn a lowercase letter into 0–25, add k, wrap with % 26, then turn it back into a letter; other characters stay as they are.","For each ch: if it's a–z, pos = ord(ch) − ord(\"a\") and append chr((pos + k) % 26 + ord(\"a\")); else append ch. Join."]});
PX("ls4",{hz:["Slicing: <code>s[a:b]</code> is a up to b − 1, negative indexes count from the end, and a step takes every k-th character.","Work out each piece separately and then glue them: s[2:5], s[−1], and s[::4] (indexes 0, 4, 8).","\"interview\": s[2:5] = \"ter\", s[−1] = \"w\", s[::4] = \"irw\". Return the joined string."]});
PX("ls5",{hz:["Length-prefix encoding: write each string's length and a separator before it.","Because the decoder reads the length first, it knows exactly how many characters to take, so # or digits inside a string can't confuse it.","encode: join len(w) + \"#\" + w for every string. decode: from position i, find the next \"#\", read the length before it, take that many characters after it, and move i past them."]});
PX("ls6",{hz:["Scanning a string with an index and building a number digit by digit (n = n * 10 + digit).","Do it in stages: skip spaces, read one optional sign, read digits until something else appears; then clamp to the 32-bit range.","i = 0; skip spaces; if s[i] is + or −, set the sign and move on; while digits, accumulate; return max(−2³¹, min(2³¹ − 1, sign * n))."]});
// dsa.two
PX("lx20",{hz:["Three pointers, one per sorted list; the spread of a choice is max − min.","To shrink the spread you must raise the minimum, so advance the pointer that points at the smallest value. Raising anything else can only grow the max.","While all three pointers are inside their lists: update best with max − min of the three values (return 0 early if it's 0), then advance the pointer holding the minimum. Return best."]});
PX("bdsa-two-1",{hz:["Two pointers from both ends of a sorted list.","Too small a sum means the left value can't be used with anything, so move left; too big means move right.","i, j at the ends; while i &lt; j: return (i, j) on a match; s &lt; t → i += 1; else j −= 1. Return None."]});
PX("bdsa-two-2",{hz:["Reader and writer pointers moving in the same direction.","In a sorted list duplicates sit together, so a value is new exactly when it differs from the last value written.","Copy the list; w = 1; for r from 1: if a[r] != a[w − 1], write a[w] = a[r] and w += 1. Return a[:w]."]});
PX("bdsa-two-3",{hz:["Sort first; then two pointers closing in from both ends find pairs for a fixed first value.","Fix a[i] and look for two values in the rest summing to t − a[i]. Skip repeated values for the first item and after each found pair, so no triplet repeats.","Sort; for each i (skipping a value equal to the previous one), squeeze lo/hi over the rest; on a match record the triple and move both pointers past duplicates. Return the list."]});
PX("t2",{hz:["Swapping in place with two pointers from the ends.","Swapping the outermost pair and moving both pointers inward reverses the list in n/2 swaps.","l = 0, r = n − 1; while l &lt; r: swap chars[l] and chars[r], l += 1, r −= 1. Return chars."]});
PX("t3",{hz:["Reader/writer pointers: the reader visits everything, the writer marks where the next non-zero goes.","Swapping each non-zero into the writer's slot keeps the non-zeros in order and pushes the zeros toward the end.","write = 0; for each read index: if nums[read] != 0, swap it with nums[write] and write += 1. Return nums."]});
PX("t4",{hz:["Reader and writer on a sorted list.","A value is new when it differs from the previous one; only then copy it to the writer's position.","If empty return 0; write = 1; for read from 1: if nums[read] != nums[read − 1], nums[write] = nums[read], write += 1. Return write."]});
PX("t5",{hz:["Two pointers from both ends on sorted input (O(1) extra space).","Too small → move left; too big → move right. The answer is 1-based.","l, r at the ends; on a match return [l + 1, r + 1]; adjust the pointer by comparing the sum with the target."]});
PX("t6",{hz:["Two pointers, one per sorted list.","Repeatedly take the smaller front item; when one list runs out, the rest of the other is already sorted.","i = j = 0; while both have items, append the smaller and advance that pointer; then extend with a[i:] and b[j:]."]});
PX("t7",{hz:["Sorting, then fix one number and two-pointer the rest; skipping duplicates.","For each first value, look for two later values summing to its negative. Equal first values, and equal values after a match, would repeat triples, so skip them.","Sort; for each i (skip if equal to nums[i − 1]): l = i + 1, r = end; move l or r by the sign of the sum; on 0, record and move l past duplicates. Return the triples."]});
PX("t8",{hz:["Two pointers from both ends; area = width × shorter height.","The shorter wall limits every container that keeps it, and those are all narrower, so it can be discarded: move the pointer at the shorter wall.","l, r at the ends; update best with (r − l) × min(height[l], height[r]); move the shorter side inward; repeat while l &lt; r."]});
PX("t9",{hz:["Two pointers from both ends; the largest square is at one of the ends of a sorted list (negatives included).","Fill the output from the back: compare absolute values at the ends and place the bigger square in the next slot from the right.","out = [0] * n; for pos from n − 1 down to 0: take the end with the bigger absolute value, square it into out[pos], move that pointer. Return out."]});
PX("t10",{hz:["Reader/writer filtering in place.","Every value not equal to val is kept by copying it to the writer's slot; the writer's final position is the count kept.","write = 0; for x in nums: if x != val, nums[write] = x and write += 1. Return write."]});
PX("lt1",{hz:["Two pointers from both ends on a sorted list.","Too small a sum needs a bigger value (move the left pointer right); too big needs a smaller one (move the right pointer left). Stop when they meet.","L, R at the ends; while L &lt; R: equal → True; smaller → L += 1; bigger → R −= 1. Return False."]});
PX("lt2",{hz:["Two pointers on sorted data, tracking the best sum by its distance to the target.","If the sum is below the target, only moving the left pointer right can bring it closer; above the target, move the right pointer left.","best = first pair sum; while L &lt; R: update best if closer; s &lt; target → L += 1, else R −= 1. Return best."]});
PX("lt3",{hz:["Two pointers, one per sorted list, like the merge step.","Equal items are common (take one from each, so repeats count correctly); otherwise the smaller one can't match anything later in the other list.","While both pointers are inside: equal → append and move both; a[i] &lt; b[j] → i += 1; else j += 1."]});
PX("lt4",{hz:["Reader (r) and writer (w) pointers: the swap moves each non-zero to the front.","Trace it: each non-zero is swapped to position w, then w grows; the zeros drift to the end.","Non-zeros 1, 3, 12 end at the front, w ends at 3, so the tuple is (3, [1, 3, 12, 0, 0])."]});
PX("lt5",{hz:["Sort, fix one number, two pointers on the rest (as in 3Sum); track the closest sum.","For a fixed first value, a sum below the target needs a bigger value (move L) and above needs a smaller one (move R). An exact match can't be beaten.","Sort; best = sum of the first three; for each i squeeze L/R, updating best when |s − target| is smaller, returning s on an exact hit. Return best."]});
PX("lt7",{hz:["Three pointers (Dutch national flag): low, mid and high.","Everything before low is 0, between low and mid is 1, after high is 2. Look at nums[mid]: 0 swaps to low, 1 stays, 2 swaps to high (and isn't advanced past, because the swapped-in value is unchecked).","low = mid = 0, high = n − 1; while mid ≤ high: 0 → swap with low, low += 1, mid += 1; 1 → mid += 1; 2 → swap with high, high −= 1. Return nums."]});
// dsa.window
PX("bdsa-window-1",{hz:["A fixed-size sliding window that keeps a running sum.","When the window moves one step, item i enters and item i − k leaves, so the sum changes by a[i] − a[i − k].","s = best = sum of the first k; for i from k: s += a[i] − a[i − k]; best = max(best, s). Return best."]});
PX("bdsa-window-2",{hz:["A variable window plus a dict of each character's last position.","When the new character was already seen inside the window, the left edge must jump just past that earlier position.","last = {}, left = 0; for each (right, ch): if ch was seen at an index ≥ left, set left to that index + 1; store last[ch] = right; best = max(best, right − left + 1)."]});
PX("bdsa-window-3",{hz:["A variable window over positive numbers: shrinking always lowers the sum.","Grow the right edge; whenever the sum reaches t, the window is a candidate, so record its length and shrink from the left to look for a shorter one.","left = 0, s = 0, best = infinity; for each x: s += x; while s ≥ t: best = min(best, length), s −= a[left], left += 1. Return 0 if best is still infinity."]});
PX("r1",{hz:["One pass carrying the cheapest price so far.","The best sale on day i uses the cheapest earlier day, so profit = price − cheapest; keep the best of those.","cheapest = infinity, best = 0; for each price: cheapest = min(cheapest, p); best = max(best, p − cheapest). Return best."]});
PX("r2",{hz:["Kadane's algorithm: the best sum of a run that ends here.","A run ending at x either extends the previous run or starts fresh at x, whichever is bigger; a negative running sum never helps.","cur = best = nums[0]; for each later x: cur = max(x, cur + x); best = max(best, cur). Return best."]});
PX("r3",{hz:["A running count that resets.","Each 1 extends the current streak; a 0 ends it.","best = cur = 0; for x: if 1, cur += 1 and update best; else cur = 0. Return best."]});
PX("r4",{hz:["A variable sliding window with a dict of last-seen positions.","A repeat inside the window means the left edge must move just past the earlier copy; the window is then repeat-free again.","last_seen = {}, left = 0; for (right, ch): if ch was seen at an index ≥ left, left = that + 1; record ch; best = max(best, right − left + 1)."]});
PX("sw1",{hz:["A fixed-size window with a running sum.","Maximising the average of k items is the same as maximising their sum, then dividing once.","window = sum of the first k; slide: add nums[i], subtract nums[i − k], track the max; return best / k."]});
PX("sw2",{hz:["A variable window over positive numbers; shortest windows record inside the shrink loop.","Once the sum reaches the target, every shrink from the left gives a shorter candidate until the sum drops below.","left = total = 0; for each x: total += x; while total ≥ target: record right − left + 1, subtract nums[left], left += 1. Return 0 if nothing was recorded."]});
PX("sw3",{hz:["A variable window with letter counts and the count of the most frequent letter.","A window is fixable when its length minus the top letter count (the letters to change) is at most k. If it isn't, shrink from the left.","For each right: count the letter, update max_freq; while length − max_freq &gt; k, remove s[left] and move left; best = max(best, length). (max_freq never needs to go down, because only a bigger value can improve the answer.)"]});
PX("sw4",{hz:["A fixed window of length len(s1) with a Counter, compared with s1's Counter.","Any rearrangement of s1 has exactly the same letter counts, so you need a window of that length whose counts match.","need = Counter(s1); window = counts of the first k letters; slide: add the new letter, remove the old one (deleting zero counts); return True when window == need."]});
PX("sw5",{hz:["A fixed window of length len(p) with a Counter.","An anagram of p is any window with the same counts as p. Slide the window over s and compare at each position.","need = Counter(p); for each i: add s[i]; if i ≥ k remove s[i − k] (delete at zero); if window == need, record i − k + 1."]});
PX("sw6",{hz:["A variable window that counts the zeros inside it.","Flipping at most k zeros means the window may contain at most k zeros; when it has more, shrink from the left.","left = zeros = best = 0; for each x: count a zero; while zeros &gt; k, move left (un-counting a zero if one leaves); best = max(best, right − left + 1)."]});
PX("lsw1",{hz:["A fixed-size window with a running total.","Moving the window one step: add the new item, subtract the one that leaves (k places back).","total = sum of the first k; for R from k: total += nums[R] − nums[R − k]; best = max(best, total)."]});
PX("lsw2",{hz:["A fixed window that records a result at each position.","There are len(nums) − k + 1 windows. The first is recorded before the loop and each slide gives the next; check that every one is appended.","Record the first average; for each R from k to the end, update the total and append total / k (the append must be inside the loop)."]});
PX("lsw3",{hz:["Slices and a generator: <code>sum(nums[i:i + k])</code> for every start i.","List the windows of size 2: [3, −1], [−1, 4], [4, −2], [−2, 5], with sums 2, 3, 2, 3.","The largest is 3, so return 3."]});
PX("lsw4",{hz:["A variable window with a dict of character counts; <code>len(counts)</code> is the number of distinct characters.","When a third kind of character enters, shrink from the left until only two kinds remain (delete a key when its count reaches 0).","For each R: count s[R]; while len(counts) &gt; 2, decrement s[L] (deleting at 0) and L += 1; best = max(best, R − L + 1)."]});
PX("lsw5",{hz:["A variable window; with non-negative numbers, shrinking never increases the sum.","Grow the window; while its sum is over the limit, drop items from the left. Every valid window is a candidate for the longest.","L = total = best = 0; for each R: total += nums[R]; while total &gt; limit, subtract nums[L], L += 1; best = max(best, R − L + 1)."]});
PX("lsw6",{hz:["A monotonic deque of indexes, values decreasing from front to back; <code>collections.deque</code>.","A smaller value behind a bigger newer one can never be a window's maximum, so pop it from the back. The front is the current maximum, unless it has slid out of the window.","For each i: pop from the back while nums[back] ≤ x; append i; pop the front if it's ≤ i − k; once i ≥ k − 1, append nums[front] to the output."]});
PX("lsw7",{hz:["A variable window with a Counter of needed characters and a count of how many are still missing.","Grow right until nothing is missing; then shrink from the left as far as possible while still valid, recording the shortest window. Removing a needed character makes it missing again.","need = Counter(t), missing = len(t); for each R: if need[ch] &gt; 0, missing −= 1; need[ch] −= 1; while missing == 0: record, then give back s[L] (if need[s[L]] becomes &gt; 0, missing += 1) and L += 1. Return the best slice or \"\"."]});
// dsa.prefix
PX("lx21",{hz:["Prefix sums plus a dict count subarrays with a target sum in O(n); a 2-D problem can be reduced to many 1-D ones.","Fix a top and a bottom row. Adding the rows between them column by column gives one array, and every sub-rectangle between those rows is a subarray of it. Counting subarrays summing to target is the 1-D prefix-sum trick.","For each top: col = zeros; for each bottom ≥ top: add row bottom into col; run the 1-D count over col (seen = {0: 1}, add seen[run − target], record run). Sum all counts. O(R² · C)."]});
PX("bdsa-prefix-1",{hz:["A prefix list: running totals with an extra 0 at the front.","Item i of the result is the sum of the first i numbers, so each new item is the previous one plus the next number.","pre = [0]; for x in a, append pre[-1] + x; return pre."]});
PX("bdsa-prefix-2",{hz:["With pre[i] = sum of the first i items, a range sum is a difference of two prefix values.","Items 0..j are pre[j + 1] and items 0..i − 1 are pre[i]; subtracting leaves a[i..j].","Return pre[j + 1] − pre[i]."]});
PX("bdsa-prefix-3",{hz:["A running sum and a dict counting how often each running sum has appeared; seed it with {0: 1}.","A subarray ending at the current position sums to k exactly when an earlier running sum equals run − k. Each such earlier sum is one subarray.","seen = {0: 1}, run = total = 0; for each x: run += x; total += seen.get(run − k, 0); seen[run] += 1. Return total."]});
PX("la4",{hz:["Prefix sums: build once in O(n), then each range sum is one subtraction.","For a query (i, j), the sum of nums[i..j] is prefix[j + 1] − prefix[i].","Build prefix starting with 0; return [prefix[j + 1] − prefix[i] for each (i, j)]."]});
PX("la5",{hz:["Prefix sums with a dict of how many times each running total has been seen (works with negative numbers).","When the running total is t, every earlier total equal to t − k starts a subarray that sums to k. Seed {0: 1} for subarrays starting at index 0.","count = total = 0, seen = {0: 1}; for x: total += x; count += seen.get(total − k, 0); seen[total] += 1. Return count."]});
PX("la7",{hz:["Turn 0 into −1 so \"equal numbers of 0s and 1s\" means \"sum 0\"; a dict of first positions of each running sum.","If the running sum is the same at positions j and i, the items between them sum to 0, which means balanced. For the longest, keep the first index where each sum appeared.","first = {0: −1}; total = 0; for (i, x): total += 1 or −1; if total in first, best = max(best, i − first[total]); else first[total] = i."]});
PX("a2",{hz:["Prefix and suffix products: the product of everything to the left times everything to the right.","out[i] = (product of nums[0..i − 1]) × (product of nums[i + 1..]). Both can be built with one pass each, carrying a running product, without division.","out = [1] * n; left = 1; forward pass: out[i] = left, left *= nums[i]. right = 1; backward pass: out[i] *= right, right *= nums[i]."]});
// dsa.stack
PX("lx22",{hz:["Largest rectangle in a histogram with a monotonic stack, and building one histogram per row.","For each row, a column's height is how many 1s stack up ending at this row (0 if this cell is 0). The largest rectangle of 1s whose bottom is this row is the largest rectangle in that histogram.","heights = zeros; for each row: update heights (+1 for '1', else 0); best = max(best, largest_in_histogram(heights)). The histogram helper uses a stack of (start, height) with a 0 sentinel."]});
PX("bdsa-stack-1",{hz:["A stack of openers and a dict from each closer to its opener.","Openers are pushed. A closer must match the top of the stack; an empty stack or a mismatch means unbalanced. Leftover openers at the end also mean unbalanced. Other characters are ignored.","For each ch: opener → push; closer → if the stack is empty or pop() isn't its pair, return False. Return not stack."]});
PX("bdsa-stack-2",{hz:["The same bracket stack, but with <code>enumerate</code> to know positions.","The first error is at the first closer that has nothing to match or the wrong opener. If the scan finishes with openers left, the error is \"at the end\", which is len(s).","Same loop with indexes: return i at the first bad closer; after the loop return len(s) if the stack isn't empty, else −1."]});
PX("bdsa-stack-3",{hz:["Reverse Polish notation is evaluated with a stack of numbers; <code>int(a / b)</code> truncates toward zero.","Numbers are pushed. An operator pops the right operand first, then the left, and pushes the result. At the end one number remains.","For each token: if it's + − * /, b = pop(), a = pop(), push a op b (int(a / b) for /); else push int(token). Return stack[0]."]});
PX("s1",{hz:["A stack of open brackets and a dict mapping each closer to its opener.","Every closer must match the most recent unmatched opener (the top). Anything left open at the end is invalid.","For each ch: closer → fail if the stack is empty or the top isn't its opener, else pop; opener → push. Return not stack."]});
PX("s2",{hz:["A stack of recorded scores; the last two are at <code>stack[-1]</code> and <code>stack[-2]</code>.","Each operation only looks at the most recent scores: + adds the last two, D doubles the last, C removes the last.","Loop over operations applying each rule to the stack (int(op) for numbers); return sum(stack)."]});
PX("s3",{hz:["A stack of kept characters.","A new character equal to the top cancels it (pop); otherwise it's pushed. Cancelling can expose a new pair, which the stack handles automatically.","For each ch: if the stack's top equals ch, pop; else push. Join the stack."]});
PX("s4",{hz:["Store extra information with each stack entry so queries stay O(1).","If every entry remembers the minimum of itself and everything below it, the top entry always knows the current minimum, even after pops.","push(val): m = val if empty else min(val, top's min); append (val, m). pop: pop. top: stack[-1][0]. get_min: stack[-1][1]."]});
PX("sk4",{hz:["Split the path on \"/\" and use a stack of directory names.","Empty parts and \".\" mean nothing; \"..\" goes up one level (pop if possible); anything else is a directory to enter (push).","For each part: \"..\" → pop if the stack isn't empty; skip \"\" and \".\"; otherwise push. Return \"/\" + \"/\".join(stack)."]});
PX("sk5",{hz:["A stack that saves the string built so far and the repeat count when a bracket opens; numbers can have several digits.","At \"[\" you start a fresh inner string, remembering the outer string and the count. At \"]\" the inner string is finished: repeat it and append it to the saved outer string.","cur = \"\", num = 0; digit → num = num*10 + d; \"[\" → push (cur, num), reset both; \"]\" → (prev, n) = pop, cur = prev + cur * n; letter → cur += ch. Return cur."]});
PX("sk7",{hz:["A stack simulates typing: a letter is pushed, a backspace pops (if there's anything to pop).","Build the final text for both strings the same way, then compare.","Helper build(text): for ch, \"#\" → pop if not empty, else push. Return build(s) == build(t). (O(1) memory: walk both strings backwards, skipping characters.)"]});
PX("lk1",{hz:["A stack of typed letters: typing pushes, undo pops the most recent.","Undo on an empty editor does nothing, so check before popping.","For each op: \"undo\" → pop if the stack isn't empty; else push the letter (op[-1]). Join at the end."]});
PX("lk2",{hz:["Bracket matching with a stack; a closer needs an opener on top.","Openers left on the stack at the end were never closed, so the final answer must check that the stack is empty.","Keep the loop; return <code>not st</code> instead of True."]});
PX("lk5",{hz:["A stack of surviving asteroids; collisions only happen when the top moves right (positive) and the new one moves left (negative).","A new left-mover keeps destroying smaller right-movers on top; it stops when it meets a bigger one (it dies) or an equal one (both die), or when there's nothing moving right on top (it survives).","For each r: alive = True; while alive and r &lt; 0 and stack top &gt; 0: compare sizes, pop and/or set alive = False. If alive, push r. Return the stack."]});
// dsa.monostack
PX("bdsa-monostack-1",{hz:["A monotonic stack of indexes still waiting for a bigger value.","A new value answers every waiting index whose value is smaller (pop them, set their answer); then it waits itself. Unanswered indexes keep −1.","out = [−1] * n; for (i, x): while stack and a[top] &lt; x: out[pop()] = x; push i. Return out."]});
PX("bdsa-monostack-2",{hz:["The same stack of waiting indexes; the answer is a distance, so indexes are essential.","When day i pops day j (because it's warmer), day j waited i − j days.","out = [0] * n; for (i, x): while stack and t[top] &lt; x: j = pop(), out[j] = i − j; push i. Return out."]});
PX("bdsa-monostack-3",{hz:["A stack of (start index, height) with increasing heights, and a 0 sentinel at the end.","When a lower bar arrives, each taller bar on the stack can't extend further right; its rectangle runs from its start to i − 1. The new bar can extend left to the start of the last bar it popped.","For (i, x) over h + [0]: start = i; while top height ≥ x: pop (j, height), best = max(best, height × (i − j)), start = j; push (start, x). Return best."]});
PX("sk1",{hz:["A monotonic stack of indexes whose temperatures are decreasing (days still waiting).","Today pops every waiting day that is colder; for each, the wait is today's index minus theirs.","out = [0] * n; for (i, t): while stack and temps[top] &lt; t: j = pop(), out[j] = i − j; push i."]});
PX("sk3",{hz:["Next greater element with a monotonic stack over nums2, stored in a dict.","nums1's values all appear in nums2, so compute each nums2 value's next greater once and look them up.","nxt = {}; for x in nums2: while stack and top &lt; x: nxt[pop()] = x; push x. Return [nxt.get(x, −1) for x in nums1]."]});
PX("lk3",{hz:["A monotonic stack: each new value pops every smaller value from the top before being pushed.","Trace it: 5 → [5]; 2 → [5, 2]; 8 pops 2 and 5 → [8]; 1 → [8, 1].","The printed stack is [8, 1], so return [8, 1]."]});
PX("lk4",{hz:["A stack of indexes still waiting for a bigger number to their right.","Each new number answers all waiting indexes with smaller values; then it waits too. Anything still waiting at the end has no answer (−1).","ans = [−1] * n; for (i, x): while st and nums[st[-1]] &lt; x: ans[st.pop()] = x; st.append(i)."]});
PX("lk8",{hz:["A monotonic stack of indexes with increasing heights, plus a height-0 sentinel at the end.","When bar i is lower than the top, the top bar's rectangle can't go further right. Its left edge is just after the bar now below it on the stack (or 0 if the stack is empty), so width = i − left.","For (i, h) over heights + [0]: while stack and heights[top] ≥ h: pop top, left = new top + 1 (or 0), best = max(best, height × (i − left)); push i."]});
PX("lt6",{hz:["Two pointers from both ends with the highest wall seen from each side (or a monotonic stack).","Water above a cell is min(max to its left, max to its right) − its height. If the left wall is lower than the right one, the left side's max is the limiting one, so the left cell can be settled now.","L, R at the ends; while L &lt; R: if height[L] &lt; height[R], update left_max, add left_max − height[L], L += 1; else the same on the right. Return water."]});
// dsa.queue
PX("lx23",{hz:["Prefix sums, and a monotonic deque of indexes with increasing prefix values (sliding windows fail with negative numbers).","A subarray (j, i] has sum pre[i] − pre[j]. For each i, the useful starts j are at the deque's front: pop them while pre[i] − pre[front] ≥ k (each gives a candidate, and later i can only be longer). Before adding i, pop from the back any index with prefix ≥ pre[i]: i is a later and lower start, so it's always better.","Build pre; for (i, p) in pre: while dq and p − pre[dq[0]] ≥ k: best = min(best, i − popleft()); while dq and pre[dq[-1]] ≥ p: pop(); append i. Return best or −1."]});
PX("bdsa-queue-1",{hz:["<code>collections.deque</code> and its O(1) <code>popleft</code>.","Serving k people means taking k from the front, or everyone if fewer are waiting.","q = deque(names); served = [q.popleft() for _ in range(min(k, len(q)))]; return served, list(q)."]});
PX("bdsa-queue-2",{hz:["A deque as a circle: <code>rotate(-n)</code> moves n people from the front to the back.","Moving the front person to the back k − 1 times then removing the front is the Josephus elimination; repeat until one remains.","If empty return None; q = deque(names); while len(q) &gt; 1: q.rotate(−(k − 1)); q.popleft(). Return q[0]."]});
PX("bdsa-queue-3",{hz:["A monotonic deque of indexes whose values decrease from front to back.","A value smaller than a newer one can never be a window's maximum again, so pop it from the back. The front is the maximum, unless its index has slid out of the window.","For (i, x): pop from the back while a[back] ≤ x; append i; if dq[0] ≤ i − k, popleft; once i ≥ k − 1, append a[dq[0]]."]});
PX("sk6",{hz:["Two stacks: an inbox for pushes and an outbox for pops; moving one onto the other reverses the order.","Only refill the outbox when it's empty, by moving everything from the inbox. Each item moves once, so every operation is amortised O(1).","push → inbox.append. pop/peek → if the outbox is empty, move all of the inbox onto it; then pop/peek the outbox. empty → both lists empty."]});
PX("lk6",{hz:["A queue (deque) of recent ping times; old ones leave from the front.","Times arrive in increasing order, so once a ping is older than t − 3000 it will never count again.","For each t: append t; while q[0] &lt; t − 3000, popleft; append len(q) to the output."]});
PX("lk7",{hz:["Breadth-first search with a queue and a seen set; each state is a number.","BFS reaches numbers in order of step count, so the first time target is taken from the queue is the fewest steps. Numbers above target can be skipped, because both moves only increase the value.","q = deque([(start, 0)]), seen = {start}; pop from the front; if x == target return d; push x + 1 and x * 2 (if ≤ target and unseen) with d + 1. Return −1."]});
PX("oc6",{hz:["A deque of hit timestamps; a sliding time window.","get_hits(t) counts hits in (t − 300, t]: drop timestamps ≤ t − 300 from the front, then the deque's length is the answer.","hit(t): append t. get_hits(t): while the front ≤ t − 300, popleft; return len(hits)."]});
PX("pc1",{hz:["Splitting a line on spaces, and counting with a dict.","The status code is the third field of each line.","For each line, status = line.split()[2]; counts[status] = counts.get(status, 0) + 1. Return counts."]});
PX("pc2",{hz:["A Counter for frequencies and sorting with a tuple key.","Count the first field (the IP) of every line. \"Most frequent first, ties by IP ascending\" is the key (−count, ip).","counts = Counter(first field of each line); return sorted(counts, key=(−counts[ip], ip))[:k]."]});
PX("pc3",{hz:["Cleaning text: replace punctuation, lowercase, split; counting with a dict.","Turning . , ! ? into spaces separates words cleanly; lowercasing makes \"Hi\" and \"hi\" one word.","Replace each punctuation mark with a space; for w in text.lower().split(): counts[w] += 1. Return counts."]});
PX("pc4",{hz:["Recursion over a dict, building dotted keys.","A value that is itself a dict is flattened with the current path as its prefix; any other value is stored under the full dotted path.","For key, value: full = prefix + \".\" + key (or key at the top level); if value is a dict, update out with flatten_dict(value, full); else out[full] = value."]});
PX("pc5",{hz:["String methods: <code>count</code>, <code>split</code>, <code>startswith</code>, <code>endswith</code>.","Check each rule in turn: no spaces, exactly one @, a non-empty local part, and a domain with a dot that isn't at either end.","Return False if \" \" in s or s.count(\"@\") != 1; split into local and domain; require local non-empty and \".\" in domain; return not domain.startswith(\".\") and not domain.endswith(\".\")."]});
PX("pc6",{hz:["Grouping with <code>defaultdict(list)</code> (or setdefault).","Each record goes into the list for its value of the given key.","groups = defaultdict(list); for r in records: groups[r[key]].append(r). Return dict(groups)."]});
PX("pc7",{hz:["Dict copying and <code>.get(key, 0)</code>.","Start from a copy of the first dict and add every count from the second; keys missing from the first start at 0.","out = dict(d1); for k, v in d2.items(): out[k] = out.get(k, 0) + v. Return out."]});
PX("pc8",{hz:["A deque holding the last size values, plus a running total.","Each new value enters the window; if the window is too big, the oldest leaves. Keeping the total up to date makes each average O(1).","next(val): append val and add it to total; if len &gt; size, subtract popleft(); return total / len(window)."]});
PX("pc9",{hz:["A deque of allowed request times; a sliding time window (t − window, t].","Before deciding, drop times that have left the window. If fewer than max remain, allow the request and record it; rejected requests aren't recorded.","allow(t): while times and times[0] ≤ t − window: popleft; if len(times) &lt; max: append t, return True; return False."]});
PX("pc10",{hz:["Converting \"HH:MM\" to minutes since midnight, and modulo for wrapping past midnight.","The difference in minutes, taken modulo 24 × 60, gives the forward distance even when the end is on the next day.","to_min(t) = h * 60 + m; return (to_min(end) − to_min(start)) % 1440."]});
PX("pc11",{hz:["Splitting text into lines and fields; <code>zip</code> pairs headers with values; <code>dict</code> builds a row.","The first line names the columns; every other line becomes one dict by pairing each header with the field in the same position.","lines = non-empty lines of the text; headers = lines[0].split(\",\"); return [dict(zip(headers, line.split(\",\"))) for each other line]."]});
PX("pc12",{hz:["Walking a nested dict one key at a time.","Split the path on dots; at every step, if the current value isn't a dict or doesn't have the key, the lookup fails and you return the default.","cur = d; for key in path.split(\".\"): if not a dict or key missing, return default; cur = cur[key]. Return cur."]});
// dsa.ll
PX("lx24",{hz:["Reversing a section of a linked list in place, with a dummy head and a pointer to the node before each group.","For each group: first check that k nodes exist (otherwise stop). Reverse those k nodes, pointing the group's old first node at the node after the group, then link the node before the group to the group's new first node (the old k-th).","dummy → head; group_prev = dummy; loop: walk k steps to find kth (return dummy.next if you run out); reverse from group_prev.next up to kth.next; reconnect; group_prev = the old first node of the group."]});
PX("bdsa-ll-1",{hz:["Walking a linked list: follow <code>.next</code> until <code>None</code>.","Each step visits one node, so count the steps.","n = 0; while head: n += 1; head = head.next. Return n."]});
PX("bdsa-ll-2",{hz:["In-place reversal with three pointers: prev, cur and a saved next.","For each node: remember the rest of the list, point the node back at prev, then step both pointers forward. At the end prev is the new head.","prev, cur = None, head; while cur: nxt = cur.next; cur.next = prev; prev, cur = cur, nxt. Return prev."]});
PX("bdsa-ll-3",{hz:["Fast and slow pointers find the middle; the given reverse flips the second half.","After reversing from the middle, walking from the head and from the reversed half compares the list's first half with its second half backwards.","Move slow one and fast two until fast ends; b = reverse(slow); compare a = head and b node by node while b; any mismatch → False. Return True."]});
PX("ll1",{hz:["In-place reversal with prev, cur and a saved next pointer.","Flip one arrow at a time, but save cur.next first, or you lose the rest of the list.","prev = None, cur = head; while cur: nxt = cur.next; cur.next = prev; prev = cur; cur = nxt. Return prev."]});
PX("ll2",{hz:["A dummy head and a tail pointer to build the merged list; two pointers into the inputs.","Repeatedly attach the smaller front node and advance that list. When one list runs out, attach the rest of the other as it is.","dummy = tail = ListNode(); while l1 and l2: attach the smaller, advance it and tail; tail.next = l1 or l2. Return dummy.next."]});
PX("ll3",{hz:["Floyd's fast and slow pointers.","In a list without a cycle, fast reaches None. In a cycle, fast gains one step per round on slow, so it must land on slow.","slow = fast = head; while fast and fast.next: move slow 1 and fast 2; if slow is fast, return True. Return False."]});
PX("ll4",{hz:["Fast and slow pointers.","When fast has moved twice as far as slow and reaches the end, slow is at the middle (the second middle for even lengths with this loop condition).","slow = fast = head; while fast and fast.next: slow = slow.next; fast = fast.next.next. Return slow."]});
PX("ll5",{hz:["Two pointers with a fixed gap, and a dummy head (the head itself might be removed).","If fast starts n nodes ahead of slow, then when fast reaches the last node, slow is just before the node to remove.","dummy → head; slow = fast = dummy; move fast n times; move both until fast.next is None; slow.next = slow.next.next. Return dummy.next."]});
PX("ll6",{hz:["Copy the values into a list and compare with its reverse (or reverse the second half for O(1) memory).","A palindrome reads the same forwards and backwards, which is easy to check on a Python list.","Walk the list collecting values; return vals == vals[::-1]."]});
PX("ll7",{hz:["Pointer rewiring on a sorted list: duplicates sit next to each other.","If the next node has the same value, skip it by pointing past it; only move forward when the next value is different.","cur = head; while cur and cur.next: if equal, cur.next = cur.next.next; else cur = cur.next. Return head."]});
PX("ll8",{hz:["Column addition with a carry, building the result with a dummy head.","The digits are already least significant first, so walk both lists together, adding digit + digit + carry; keep going while either list or the carry remains.","dummy = tail; carry = 0; while l1 or l2 or carry: total = carry + available digits; carry, digit = divmod(total, 10); append a node with digit. Return dummy.next."]});
PX("ll9",{hz:["A dummy head so that removing the first node is no special case.","Look one node ahead: if cur.next has the value, unlink it (and don't move, because the new next must be checked too); otherwise move forward.","dummy → head; cur = dummy; while cur.next: if cur.next.val == val, cur.next = cur.next.next; else cur = cur.next. Return dummy.next."]});
PX("ll10",{hz:["Two chains built in place: one for odd positions, one for even, joined at the end.","Each odd node should point to the node after the next even one, and each even node to the node after the next odd one. Remember where the even chain starts.","odd = head, even = head.next, even_head = even; while even and even.next: odd.next = even.next; odd = odd.next; even.next = odd.next; even = even.next. odd.next = even_head."]});
PX("ll11",{hz:["The list's length, k % n, and turning the list into a ring and cutting it.","Rotating right by k makes the node n − k from the start the new head. Joining the tail to the head and breaking the ring just before that node does it.","Find n and the tail; k %= n (return head if 0); tail.next = head; walk n − k − 1 steps to new_tail; new_head = new_tail.next; new_tail.next = None. Return new_head."]});
PX("ll12",{hz:["Three linked-list basics combined: find the middle, reverse the second half, merge two lists alternately.","L0 → Ln → L1 → Ln−1… is the first half interleaved with the reversed second half.","Find the middle with slow/fast; cut after slow and reverse the rest; then alternately link one node from the first half and one from the reversed half."]});
PX("ll13",{hz:["Merge sort on a linked list: split at the middle (slow/fast), sort each half recursively, merge two sorted lists.","Splitting is O(n) with fast/slow pointers, merging is O(n) with a dummy head, and there are log n levels, so O(n log n).","Base case: 0 or 1 node. Find the middle (fast starts at head.next so slow stops before the middle); cut; sort both halves; merge them with a dummy tail."]});
PX("ll14",{hz:["Two pointers that switch lists when they reach the end.","Pointer p walks A then B; pointer q walks B then A. Both travel len(A) + len(B), so they line up and meet at the first shared node, or both reach None together.","p, q = a, b; while p is not q: p = p.next if p else b; q = q.next if q else a. Return p."]});
// dsa.recursion
PX("zm17",{hz:["Recursion on nested lists: <code>isinstance(x, list)</code> tells you when to recurse.","Flattening: a value is added as it is; a list is flattened by the same function and its result is appended. Depth: a list is one deeper than its deepest inner list (and depth 1 if it has none).","flatten: loop, extend with flatten(x) for lists, append otherwise. depth: return 1 + max(depth of each inner list, default 0)."]});
PX("lx25",{hz:["Backtracking over the positions between digits, carrying the value so far and the last operand; no leading zeros.","* binds tighter than + and −. If you remember the last term added (last), then appending \"* n\" changes the value to value − last + last × n, and the new last is last × n. Plus and minus set last to +n or −n.","go(i, expr, value, last): at the end, record expr if value == target. Otherwise take each number s = num[i:j] (stop if it has a leading zero); at i = 0 just start with it; else recurse with +, − and * updating value and last. Return the sorted results."]});
PX("bdsa-recursion-1",{hz:["Divide and conquer on the exponent: x^n = (x^(n/2))² for even n.","Compute the half power once and reuse it; an odd n needs one more factor of x. The recursion depth is about log₂ n.","If n == 0 return 1; half = power(x, n // 2); return half * half, times x if n is odd."]});
PX("bdsa-recursion-2",{hz:["Recursion on a nested structure; <code>isinstance(item, list)</code>.","A list's flat form is the flat forms of its items joined in order; a non-list item is its own flat form.","out = []; for item: if it's a list, out.extend(flatten(item)); else out.append(item). Return out."]});
PX("bdsa-recursion-3",{hz:["Include/exclude recursion: every item is either in the subset or not.","A helper walks the items by index carrying the chosen items; at the end of the list one complete subset is ready. Two branches per item give 2ⁿ subsets.","go(i, chosen): if i == len(a), record chosen; else go(i + 1, chosen + [a[i]]) and go(i + 1, chosen). Start with go(0, []) and return the sorted results."]});
PX("so2",{hz:["Merge sort: split in half, sort each half recursively, merge two sorted lists.","A list of 0 or 1 items is already sorted. Merging two sorted halves with two pointers is O(n), and there are log n levels.","If len ≤ 1 return it; sort nums[:mid] and nums[mid:]; merge by repeatedly taking the smaller front item; append the leftovers."]});
// dsa.sort
PX("lx2",{hz:["Insertion sort: grow a sorted prefix by sliding each new item left past bigger items.","Every time a bigger item moves one place right to make room, that's one shift; the item is then dropped into the gap. Copy the input first.","a = copy; for i from 1: key = a[i]; j = i − 1; while j ≥ 0 and a[j] &gt; key: a[j + 1] = a[j], j −= 1, shifts += 1; a[j + 1] = key. Return (a, shifts)."]});
PX("lx26",{hz:["The pigeonhole principle and bucket sort: with n numbers spread over [lo, hi], some gap is at least (hi − lo)/(n − 1).","Make buckets of width size = max(1, (hi − lo) // (n − 1)). The largest gap can't be inside a bucket (that gap is smaller than the guaranteed one), so it's between one bucket's max and the next non-empty bucket's min. Only each bucket's min and max matter.","Handle n &lt; 2 and lo == hi; put each x in bucket (x − lo) // size keeping (min, max); walk the buckets in order, best = max(best, this min − previous max)."]});
PX("bdsa-sort-1",{hz:["Two pointers, one per sorted list.","Take the smaller front item each time; on a tie take from a first, which keeps the merge stable. When one list runs out, the rest of the other is already sorted.","i = j = 0; while both have items, append the smaller (a on ties) and advance it; return out + a[i:] + b[j:]."]});
PX("bdsa-sort-2",{hz:["Merge sort: recursion plus the given merge.","Lists of length 0 or 1 are sorted. Otherwise sort both halves recursively and merge them.","If len(a) ≤ 1 return a copy; mid = len // 2; return merge(merge_sort(a[:mid]), merge_sort(a[mid:]))."]});
PX("bdsa-sort-3",{hz:["Counting with a dict and sorting with a tuple key.","\"Most frequent first, then by value\" is the key (−count, value). Every copy of a value has the same key, so copies stay together.","Count the values; return sorted(a, key=lambda x: (−count[x], x))."]});
PX("so1",{hz:["Dutch national flag partition with three pointers: low, mid, high.","Before low everything is 0, between low and mid is 1, after high is 2. A 0 at mid swaps to low; a 2 swaps to high, and mid stays because the swapped-in value hasn't been checked.","While mid ≤ high: 0 → swap(low, mid), low += 1, mid += 1; 1 → mid += 1; 2 → swap(mid, high), high −= 1."]});
PX("so4",{hz:["Quicksort: pick a pivot, partition into smaller, equal and larger, sort the parts recursively.","Equal items go in their own group, so they are never sorted again; this also handles duplicates. A middle pivot avoids the worst case on sorted input.","If len ≤ 1 return; pivot = middle item; build less, equal, greater with comprehensions; return quick_sort(less) + equal + quick_sort(greater)."]});
// dsa.bsearch
PX("bdsa-bsearch-1",{hz:["The half-open binary search template over [lo, hi).","If a[mid] &lt; x, mid and everything before it are too small (lo = mid + 1); otherwise mid could be the answer (hi = mid). When lo == hi, that's the first index with a[i] ≥ x.","lo, hi = 0, len(a); while lo &lt; hi: mid = (lo + hi) // 2; move lo or hi as above. Return lo."]});
PX("bdsa-bsearch-2",{hz:["Two lower bounds give a count: the number of values in a range of a sorted list.","Values ≥ lo start at lower_bound(a, lo). Values ≤ hi end before lower_bound(a, hi + 1) for integers. The difference is how many lie between.","Return lower_bound(a, hi + 1) − lower_bound(a, lo)."]});
PX("bdsa-bsearch-3",{hz:["Binary search on the answer with a greedy feasibility check.","A capacity works if loading greedily in order needs at most days trucks, and any bigger capacity works too. The answer lies between max(weights) (each parcel must fit) and sum(weights).","fits(cap): count trucks, starting a new one when the next parcel won't fit. Search lo = max, hi = sum: if fits(mid), hi = mid, else lo = mid + 1. Return lo."]});
PX("bs1",{hz:["Classic binary search on a sorted list with a closed range [lo, hi].","Compare the middle with the target: equal → found; smaller → the target can only be to the right; bigger → to the left.","lo, hi = 0, n − 1; while lo ≤ hi: mid; return mid on a match; lo = mid + 1 or hi = mid − 1. Return −1."]});
PX("bs2",{hz:["Binary search; when the target is missing, lo ends at its insert position.","When the loop ends, every index below lo holds a smaller value and every index from lo holds a bigger one, so lo is where the target belongs.","Standard search returning mid on a match; after the loop return lo. (Same as bisect_left.)"]});
PX("bs3",{hz:["Two binary searches: one for the first occurrence, one for the last.","When you find the target, record it and keep searching: to the left for the first one, to the right for the last one.","find(go_left): normal search, but on a match set ans = mid and move hi = mid − 1 (or lo = mid + 1). Return [find(True), find(False)]."]});
PX("bs4",{hz:["Binary search where at least one half (lo..mid or mid..hi) is always sorted.","Find the sorted half by comparing nums[lo] with nums[mid]. If the target lies inside that half's range, search there; otherwise search the other half.","While lo ≤ hi: match → return mid; if nums[lo] ≤ nums[mid]: target in [nums[lo], nums[mid]) → hi = mid − 1 else lo = mid + 1; else: target in (nums[mid], nums[hi]] → lo = mid + 1 else hi = mid − 1."]});
PX("bs5",{hz:["Binary search comparing the middle with the right end.","If nums[mid] &gt; nums[hi], the drop (and the minimum) is to the right of mid; otherwise the minimum is at mid or to its left.","lo, hi = 0, n − 1; while lo &lt; hi: mid; if nums[mid] &gt; nums[hi]: lo = mid + 1 else hi = mid. Return nums[lo]."]});
PX("bs6",{hz:["Binary search on the answer: mid × mid ≤ x is true up to ⌊√x⌋ and false after.","Search the range 0..x for the largest mid whose square is at most x, remembering the best one found.","lo, hi = 0, x; while lo ≤ hi: mid; if mid² ≤ x: ans = mid, lo = mid + 1; else hi = mid − 1. Return ans."]});
PX("bs7",{hz:["Treat the matrix as one sorted list of rows × cols items.","Index k in that list is row k // cols, column k % cols, so a normal binary search works without building the list.","lo, hi = 0, rows × cols − 1; while lo ≤ hi: mid; val = matrix[mid // cols][mid % cols]; compare and move. Return False if not found."]});
PX("bs8",{hz:["Binary search on the answer (the speed) with a monotonic check.","At speed k a pile p takes ⌈p / k⌉ hours, so the total hours only go down as k grows. Find the smallest k whose total fits in h. The range is 1..max(piles).","lo, hi = 1, max(piles); while lo &lt; hi: k = mid; hours = sum((p + k − 1) // k); if hours ≤ h: hi = k else lo = k + 1. Return lo."]});
PX("bs9",{hz:["Binary search on a slope: compare nums[mid] with nums[mid + 1].","If the next value is bigger, you're on a rising slope, and a peak must exist to the right (the edge counts as −∞). Otherwise a peak is at mid or to its left.","lo, hi = 0, n − 1; while lo &lt; hi: mid; if nums[mid] &lt; nums[mid + 1]: lo = mid + 1 else hi = mid. Return lo."]});
PX("bs10",{hz:["Binary search on the answer with a greedy check of how many days a capacity needs.","Bigger capacity never needs more days, so the check is monotonic. The capacity must be at least the heaviest package and never needs more than the total.","days_needed(cap): fill each day in order, starting a new day when the next package won't fit. Search lo = max(weights), hi = sum(weights) for the smallest cap with days_needed ≤ days."]});
PX("bs11",{hz:["Binary search on pairs: before the single element, pairs start at even indexes; after it, at odd ones.","Look at an even index mid (subtract 1 if mid is odd). If nums[mid] == nums[mid + 1], the pairs are still aligned and the single one is to the right; otherwise it's at mid or to the left.","lo, hi = 0, n − 1; while lo &lt; hi: mid (made even); if nums[mid] == nums[mid + 1]: lo = mid + 2 else hi = mid. Return nums[lo]."]});
PX("bs12",{hz:["Per key, timestamps arrive in increasing order, so each key's list is sorted; <code>bisect_right</code> finds the latest timestamp ≤ t.","Keep two parallel lists per key (times and values). bisect_right(times, t) − 1 is the index of the last time ≤ t; −1 means nothing that early.","set: append the timestamp and value. get: i = bisect_right(times[key], t) − 1; return values[key][i] if i ≥ 0 else \"\"."]});
PX("bs13",{hz:["Binary search on how many items to take from the shorter array to form the left half of the merged order.","If you take i from a and j = half − i from b, the split is correct when a_left ≤ b_right and b_left ≤ a_right. If a_left is too big, take fewer from a; if b_left is too big, take more. Use ±infinity at the edges.","Make a the shorter array; half = (m + n + 1) // 2; binary search i in [0, m]; once the split is valid, the median is max(a_left, b_left) for odd totals, else the average of that and min(a_right, b_right)."]});
// dsa.tree
PX("lx27",{hz:["Greedy post-order DFS where each node reports a state to its parent: 0 = needs watching, 1 = has a camera, 2 = watched without a camera.","Place cameras as high as possible: leaves never get one; a node gets a camera only if a child needs watching. A child with a camera means this node is watched. None counts as watched, so leaves report \"needs watching\".","dfs(None) = 2; l, r = children; if either is 0: count += 1, return 1; if either is 1: return 2; else return 0. If the root returns 0, add one camera."]});
PX("bdsa-tree-1",{hz:["Tree recursion: an empty tree has height 0, and a node is one taller than its taller child.","Ask both children for their height and combine.","If root is None return 0; return 1 + max(height(left), height(right))."]});
PX("bdsa-tree-2",{hz:["BFS with a deque, one level per round.","At the start of each round the queue holds one whole level; summing exactly len(queue) nodes gives that level's sum while their children join the queue.","If empty return []; q = deque([root]); while q: s = 0; for _ in range(len(q)): pop, add the value, push the children; append s."]});
PX("bdsa-tree-3",{hz:["A DFS that returns the height and updates a best-so-far diameter.","The longest path that turns at a node uses the left height plus the right height (in edges). Every node is visited once.","best = 0; h(node): None → 0; l, r = h(left), h(right); best = max(best, l + r); return 1 + max(l, r). Call h(root), return best."]});
PX("tr1",{hz:["Recursive depth: None has depth 0.","A node's depth is one more than its deeper subtree.","Return 0 for None, otherwise 1 + max(depth of left, depth of right)."]});
PX("tr2",{hz:["Recursion that changes the tree: swap the two children at every node.","Invert both subtrees and attach them on the opposite sides.","If root: root.left, root.right = invert(root.right), invert(root.left). Return root."]});
PX("tr3",{hz:["Recursion on two trees at once.","Two trees are equal when both are empty, or both roots have the same value and the left subtrees are equal and the right subtrees are equal.","Both None → True; one None or different values → False; else return same(p.left, q.left) and same(p.right, q.right)."]});
PX("tr4",{hz:["Compare the tree with its own mirror using a two-node recursion.","Two subtrees mirror each other when their roots match, the outside pair (a.left, b.right) mirrors and the inside pair (a.right, b.left) mirrors.","mirror(a, b): both None → True; one None or values differ → False; else mirror(a.left, b.right) and mirror(a.right, b.left). Call it on the root's children."]});
PX("tr5",{hz:["BFS with a deque, taking len(queue) nodes per round.","Each round empties exactly the current level while adding the next one, so the values collected in a round form one level.","If empty return []; while q: level = []; for _ in range(len(q)): pop, record, push children; append level."]});
PX("tr6",{hz:["Inorder traversal: left subtree, node, right subtree.","A small recursive helper appends values to one shared list in that order.","visit(node): if node: visit(left), append node.val, visit(right). Return the list. (Iteratively: a stack, going left as far as possible.)"]});
PX("tr7",{hz:["Recursion that passes the remaining target down to the children.","Subtract the node's value on the way down. Only at a leaf (no children) do you check whether the remainder matches.","None → False; leaf → root.val == target; else recurse on both children with target − root.val and return either."]});
PX("tr8",{hz:["One DFS returning heights and updating a best path length.","The longest path that turns at a node is left height + right height (edges). Keep the best over all nodes.","height(node): None → 0; l, r = heights of children; best = max(best, l + r); return 1 + max(l, r)."]});
PX("tr12",{hz:["BFS level by level: the right side view is the last node of each level.","Process exactly one level per round, left child before right child; the last value seen in a round is the rightmost.","For each level: loop len(q) times, popping and pushing children, remember the last value; append it."]});
PX("tr13",{hz:["Bottom-up height computation that also reports imbalance (−1 as a signal).","Computing heights from the bottom lets every node check |left − right| ≤ 1 in O(1), so the whole check is O(n). Once a subtree is unbalanced, pass −1 up.","height(node): None → 0; l, r = children; if either is −1 or |l − r| &gt; 1, return −1; else 1 + max(l, r). Balanced if the root's result isn't −1."]});
// dsa.bst
PX("lx28",{hz:["An inorder walk of a BST is sorted; swapping two values creates one or two \"drops\" in that order.","If the swapped values are neighbours in sorted order there's one drop (both values are in it); otherwise there are two, and the swapped values are the first value of the first drop and the second value of the last drop.","Collect the inorder values; for each i where vals[i] &gt; vals[i + 1]: set first (once) to vals[i] and second to vals[i + 1]. Return (min, max) of the two."]});
PX("bdsa-bst-1",{hz:["Recursive BST insert: compare and go left or right until an empty spot.","An empty subtree is replaced by the new node; otherwise insert into the correct side and reattach the result.","None → TreeNode(v); if v &lt; root.val: root.left = insert(root.left, v) else root.right = insert(root.right, v). Return root."]});
PX("bdsa-bst-2",{hz:["Repeated inserts build a BST; searching follows one path with a loop.","Insert values one by one starting from an empty tree. To search, move left or right by comparing until you find v or fall off the tree.","from_values: root = None; for v: root = insert(root, v). contains: while root: equal → True; root = left if v &lt; root.val else right. Return False."]});
PX("bdsa-bst-3",{hz:["Iterative inorder traversal with an explicit stack visits a BST's values in sorted order.","Go left as far as possible pushing nodes; pop one (that's the next smallest), count it, then continue with its right subtree.","stack, node = [], root; while stack or node: push lefts; node = pop; k −= 1; if k == 0 return node.val; node = node.right."]});
PX("tr9",{hz:["Validation with bounds passed down the tree.","Every node must lie strictly between the bounds set by its ancestors: going left tightens the upper bound, going right tightens the lower bound.","ok(node, low, high): None → True; if not low &lt; val &lt; high → False; return ok(left, low, val) and ok(right, val, high). Start with (−inf, inf)."]});
PX("tr10",{hz:["The BST ordering tells you which side both nodes are on.","If p and q are both smaller than the node, their LCA is in the left subtree; both bigger, in the right; otherwise the node splits them (or is one of them), so it's the LCA.","node = root; loop: both smaller → node = left; both bigger → node = right; else return node."]});
PX("tr11",{hz:["Inorder traversal of a BST gives sorted values; stop at the k-th.","An explicit stack lets you stop early instead of collecting every value.","Push lefts; pop a node; decrement k; if it hits 0 return the value; move to the right child; repeat."]});
PX("tr14",{hz:["BST search: compare and move left or right.","Each comparison discards a whole subtree, so the walk is O(h).","While root and root.val != val: root = root.left if val &lt; root.val else root.right. Return root (the subtree, or None)."]});
PX("tr15",{hz:["Recursive BST insert: the new value always ends up as a leaf.","Walk the side the value belongs on; when you reach None, that's where the new node goes. Reassigning the child on the way back keeps the links right.","None → TreeNode(val); smaller → root.left = insert(root.left, val); else root.right = insert(root.right, val). Return root."]});
}
