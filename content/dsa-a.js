// Problem bank part A: warm-ups, arrays & hashing, strings, two pointers, sliding window, stacks
{
// ---------- WARM-UPS ----------
P({id:"w1",tp:"warm",t:"Count the vowels",d:"E",pr:2,p:`Return how many vowels (a, e, i, o, u) are in <code>s</code>, ignoring case.`,
sig:"count_vowels(s)",T:[["count_vowels('hello')","2"],["count_vowels('AEIOU')","5"],["count_vowels('')","0"],["count_vowels('xyz')","0"]],
h:[`Loop with <code>for ch in s.lower():</code>`,`Check <code>if ch in "aeiou":</code>`],
sol:R`def count_vowels(s):
    count = 0
    for ch in s.lower():
        if ch in "aeiou":
            count += 1
    return count`,why:`One loop: O(n) time, O(1) space.`});
P({id:"w2",tp:"warm",t:"Largest number without max()",d:"E",pr:2,p:`Return the largest number in a non-empty list. Do not use <code>max()</code>.`,
sig:"find_max(nums)",T:[["find_max([3, 1, 4])","4"],["find_max([-5, -2, -9])","-2"],["find_max([7])","7"]],
h:[`Start with <code>best = nums[0]</code>, not 0 — look at test 2.`],
sol:R`def find_max(nums):
    best = nums[0]          # NOT 0: breaks when everything is negative
    for x in nums:
        if x > best:
            best = x
    return best`,why:`The "running best" pattern in its simplest form.`});
P({id:"w3",tp:"warm",t:"Reverse the words",d:"E",pr:2,p:`Return the sentence with the order of words reversed.`,
sig:"reverse_words(s)",T:[["reverse_words('I love code')","'code love I'"],["reverse_words('hello')","'hello'"],["reverse_words('a b c d')","'d c b a'"]],
h:[`<code>s.split()</code> → list, <code>[::-1]</code> reverses, <code>" ".join()</code> glues.`],
sol:R`def reverse_words(s):
    return " ".join(s.split()[::-1])`,why:`split / reverse / join — three built-ins to memorise.`});
P({id:"w4",tp:"warm",t:"Count every character",d:"E",pr:1,p:`Return a dictionary mapping each character to how many times it appears.`,
sig:"char_count(s)",T:[["char_count('aab')","{'a': 2, 'b': 1}"],["char_count('')","{}"],["char_count('banana')","{'b': 1, 'a': 3, 'n': 2}"]],
h:[`The magic line: <code>counts[ch] = counts.get(ch, 0) + 1</code>`],
sol:R`def char_count(s):
    counts = {}
    for ch in s:
        counts[ch] = counts.get(ch, 0) + 1
    return counts`,why:`The single most important line in this course.`});
P({id:"w5",tp:"warm",t:"Sum of even numbers",d:"E",pr:3,p:`Return the sum of the even numbers in <code>nums</code>.`,
sig:"sum_evens(nums)",T:[["sum_evens([1, 2, 3, 4])","6"],["sum_evens([])","0"],["sum_evens([-2, 5, 8])","6"]],
h:[`Even means <code>x % 2 == 0</code>.`],
sol:R`def sum_evens(nums):
    total = 0
    for x in nums:
        if x % 2 == 0:
            total += x
    return total`,why:`Loop + modulo + accumulator.`});
P({id:"w6",tp:"warm",t:"FizzBuzz",d:"E",pr:1,lc:"fizz-buzz",p:`Return a list of strings for 1..n: "Fizz" if divisible by 3, "Buzz" if by 5, "FizzBuzz" if by both, else the number as a string. The most famous warm-up of all.`,
sig:"fizzbuzz(n)",T:[["fizzbuzz(3)","['1', '2', 'Fizz']"],["fizzbuzz(5)","['1', '2', 'Fizz', '4', 'Buzz']"],["fizzbuzz(15)[-1]","'FizzBuzz'"],["fizzbuzz(0)","[]"]],
h:[`Check 15 (both) FIRST, otherwise 3 catches it.`,`<code>str(i)</code> turns a number into text.`],
sol:R`def fizzbuzz(n):
    out = []
    for i in range(1, n + 1):
        if i % 15 == 0:
            out.append("FizzBuzz")
        elif i % 3 == 0:
            out.append("Fizz")
        elif i % 5 == 0:
            out.append("Buzz")
        else:
            out.append(str(i))
    return out`,why:`The trap is the order of the checks. O(n).`});
P({id:"w7",tp:"warm",t:"Factorial",d:"E",pr:2,p:`Return n! = 1 × 2 × … × n (0! is 1). Try it with a loop, then with recursion.`,
sig:"factorial(n)",T:[["factorial(0)","1"],["factorial(5)","120"],["factorial(10)","3628800"]],
h:[`Loop: start <code>result = 1</code>, multiply by 2..n.`,`Recursion: <code>if n &lt;= 1: return 1</code> then <code>return n * factorial(n - 1)</code>.`],
sol:R`def factorial(n):
    result = 1
    for i in range(2, n + 1):
        result *= i
    return result

# recursive version
def factorial_rec(n):
    if n <= 1:              # base case: stop!
        return 1
    return n * factorial_rec(n - 1)`,why:`Recursion = a function calling itself on a smaller problem, plus a base case to stop.`});
P({id:"w8",tp:"warm",t:"Fibonacci",d:"E",pr:1,lc:"fibonacci-number",p:`fib(0)=0, fib(1)=1, fib(n)=fib(n-1)+fib(n-2). Return fib(n). It must be fast for n = 30.`,
sig:"fib(n)",T:[["fib(0)","0"],["fib(1)","1"],["fib(10)","55"],["fib(30)","832040"]],
h:[`Keep two variables: the previous two numbers. <code>a, b = b, a + b</code>`],
sol:R`def fib(n):
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return a`,why:`O(n). The naive recursive version is O(2^n) — say why (it recomputes the same values) and that memoization fixes it. This is your first taste of dynamic programming.`});
P({id:"w9",tp:"warm",t:"Is it prime?",d:"E",pr:2,p:`Return True if <code>n</code> is a prime number.`,
sig:"is_prime(n)",T:[["is_prime(1)","False"],["is_prime(2)","True"],["is_prime(17)","True"],["is_prime(21)","False"],["is_prime(97)","True"]],
h:[`Numbers below 2 are not prime.`,`Only test divisors while <code>i * i &lt;= n</code>.`],
sol:R`def is_prime(n):
    if n < 2:
        return False
    i = 2
    while i * i <= n:
        if n % i == 0:
            return False
        i += 1
    return True`,why:`O(√n): if n has a divisor bigger than √n, it also has one smaller.`});
P({id:"w10",tp:"warm",t:"Second largest",d:"E",pr:2,p:`Return the second largest DISTINCT number, or None if there isn't one.`,
sig:"second_largest(nums)",T:[["second_largest([3, 1, 4, 4])","3"],["second_largest([5, 5])","None"],["second_largest([2, 9])","2"],["second_largest([-1, -3, -2])","-2"]],
h:[`Track <code>first</code> and <code>second</code>, both starting at <code>None</code>.`,`Skip numbers equal to <code>first</code>.`],
sol:R`def second_largest(nums):
    first = second = None
    for x in nums:
        if first is None or x > first:
            second = first
            first = x
        elif x != first and (second is None or x > second):
            second = x
    return second`,why:`One pass, O(n). The simple version <code>sorted(set(nums))[-2]</code> is O(n log n) — mention both.`});
P({id:"w11",tp:"warm",t:"Reverse a number",d:"E",pr:3,p:`Reverse the digits of an integer, keeping the sign.`,
sig:"reverse_number(n)",T:[["reverse_number(123)","321"],["reverse_number(-45)","-54"],["reverse_number(120)","21"],["reverse_number(0)","0"]],
h:[`Work with <code>abs(n)</code>, then put the sign back.`,`Last digit: <code>n % 10</code>; drop it: <code>n // 10</code>.`],
sol:R`def reverse_number(n):
    sign = -1 if n < 0 else 1
    n = abs(n)
    result = 0
    while n > 0:
        result = result * 10 + n % 10
        n //= 10
    return sign * result`,why:`Digit-by-digit maths. Shortcut: <code>int(str(abs(n))[::-1])</code>.`});

// ---------- ARRAYS & HASHING ----------
P({id:"h1",tp:"arrays",t:"Two Sum",d:"E",pr:1,lc:"two-sum",p:`Return the indices of the two numbers that add up to <code>target</code>. Exactly one answer; you may not use the same element twice.`,
sig:"two_sum(nums, target)",T:[["two_sum([2, 7, 11, 15], 9)","[0, 1]"],["two_sum([3, 2, 4], 6)","[1, 2]"],["two_sum([3, 3], 6)","[0, 1]"],["two_sum([-3, 4, 3, 90], 0)","[0, 2]"]],norm:"lambda v: sorted(v)",
h:[`partner = target − x. Have you seen the partner before?`,`Check <code>if partner in seen</code> BEFORE storing <code>seen[x] = i</code>.`],
sol:R`def two_sum(nums, target):
    seen = {}                       # number -> index
    for i, x in enumerate(nums):
        partner = target - x
        if partner in seen:
            return [seen[partner], i]
        seen[x] = i
    return []`,why:`O(n) time, O(n) space. Say: "I trade memory for speed — the dictionary makes each lookup O(1)."`});
P({id:"h2",tp:"arrays",t:"First unique character",d:"E",pr:1,lc:"first-unique-character-in-a-string",p:`Return the index of the first character that appears exactly once, or −1.`,
sig:"first_uniq_char(s)",T:[["first_uniq_char('leetcode')","0"],["first_uniq_char('loveleetcode')","2"],["first_uniq_char('aabb')","-1"]],
h:[`Two passes: count everything, then walk again in order.`],
sol:R`def first_uniq_char(s):
    counts = {}
    for ch in s:
        counts[ch] = counts.get(ch, 0) + 1
    for i, ch in enumerate(s):
        if counts[ch] == 1:
            return i
    return -1`,why:`Two O(n) passes. The second pass preserves order — that's the trick.`});
P({id:"h3",tp:"arrays",t:"Contains duplicate",d:"E",pr:1,lc:"contains-duplicate",p:`Return True if any value appears at least twice.`,
sig:"contains_duplicate(nums)",T:[["contains_duplicate([1, 2, 3, 1])","True"],["contains_duplicate([1, 2, 3, 4])","False"],["contains_duplicate([])","False"]],
h:[`Keep a <code>set()</code> of what you've seen.`],
sol:R`def contains_duplicate(nums):
    seen = set()
    for x in nums:
        if x in seen:
            return True
        seen.add(x)
    return False
# one-liner: return len(set(nums)) != len(nums)`,why:`O(n). Mention the one-liner too.`});
P({id:"h4",tp:"arrays",t:"Valid anagram",d:"E",pr:1,lc:"valid-anagram",p:`Return True if <code>t</code> uses exactly the same letters as <code>s</code>, the same number of times.`,
sig:"is_anagram(s, t)",T:[["is_anagram('anagram', 'nagaram')","True"],["is_anagram('rat', 'car')","False"],["is_anagram('a', 'ab')","False"]],
h:[`Different lengths → False.`,`Count s, subtract for t; going below zero → False.`],
sol:R`def is_anagram(s, t):
    if len(s) != len(t):
        return False
    counts = {}
    for ch in s:
        counts[ch] = counts.get(ch, 0) + 1
    for ch in t:
        if counts.get(ch, 0) == 0:
            return False
        counts[ch] -= 1
    return True
# also: Counter(s) == Counter(t)   or   sorted(s) == sorted(t)  (O(n log n))`,why:`O(n). Explain why the sorted() version is slower.`});
P({id:"h5",tp:"arrays",t:"Majority element",d:"E",pr:2,lc:"majority-element",p:`Return the element that appears more than n/2 times (it always exists).`,
sig:"majority_element(nums)",T:[["majority_element([3, 2, 3])","3"],["majority_element([2, 2, 1, 1, 1, 2, 2])","2"],["majority_element([5])","5"]],
h:[`Count as you go; return when a count passes <code>len(nums) // 2</code>.`],
sol:R`def majority_element(nums):
    counts = {}
    for x in nums:
        counts[x] = counts.get(x, 0) + 1
        if counts[x] > len(nums) // 2:
            return x`,why:`O(n). O(1)-space trick: Boyer–Moore voting — name it if asked.`});
P({id:"h6",tp:"arrays",t:"Group anagrams",d:"M",pr:1,lc:"group-anagrams",p:`Group words that are anagrams of each other. Any order.`,
sig:"group_anagrams(strs)",T:[["group_anagrams(['eat','tea','tan','ate','nat','bat'])","[['bat'], ['nat', 'tan'], ['ate', 'eat', 'tea']]"],["group_anagrams([''])","[['']]"],["group_anagrams(['a'])","[['a']]"]],norm:"lambda g: sorted(sorted(x) for x in g)",
h:[`Anagrams are identical once sorted: "eat" → "aet". Use that as a dict key.`,`<code>defaultdict(list)</code>`],
sol:R`from collections import defaultdict

def group_anagrams(strs):
    groups = defaultdict(list)
    for word in strs:
        key = "".join(sorted(word))     # "eat" -> "aet"
        groups[key].append(word)
    return list(groups.values())`,why:`O(n · k log k). Big idea: choose a key that is equal for things that belong together.`});
P({id:"h7",tp:"arrays",t:"Ransom note",d:"E",pr:2,lc:"ransom-note",p:`Can you build <code>ransom_note</code> from letters of <code>magazine</code> (each letter used once)?`,
sig:"can_construct(ransom_note, magazine)",T:[["can_construct('a', 'b')","False"],["can_construct('aa', 'ab')","False"],["can_construct('aa', 'aab')","True"]],
h:[`Count the magazine, then spend letters on the note.`],
sol:R`from collections import Counter

def can_construct(ransom_note, magazine):
    have = Counter(magazine)
    for ch in ransom_note:
        if have[ch] == 0:
            return False
        have[ch] -= 1
    return True`,why:`Same shape as anagram: count one side, spend on the other.`});
P({id:"a1",tp:"arrays",t:"Top K frequent elements",d:"M",pr:1,lc:"top-k-frequent-elements",p:`Return the <code>k</code> most frequent numbers (any order). Very common at Amazon.`,
sig:"top_k_frequent(nums, k)",T:[["top_k_frequent([1, 1, 1, 2, 2, 3], 2)","[1, 2]"],["top_k_frequent([1], 1)","[1]"],["top_k_frequent([4, 4, 5, 5, 5, 6], 1)","[5]"]],norm:"lambda v: sorted(v)",
h:[`Count with <code>Counter</code>.`,`<code>Counter.most_common(k)</code> returns (value, count) pairs.`],
sol:R`from collections import Counter

def top_k_frequent(nums, k):
    counts = Counter(nums)
    return [x for x, _ in counts.most_common(k)]

# Interview follow-up — O(n) "bucket sort" version:
def top_k_bucket(nums, k):
    counts = Counter(nums)
    buckets = [[] for _ in range(len(nums) + 1)]   # index = frequency
    for x, c in counts.items():
        buckets[c].append(x)
    out = []
    for c in range(len(buckets) - 1, 0, -1):
        for x in buckets[c]:
            out.append(x)
            if len(out) == k:
                return out
    return out`,why:`most_common uses a heap: O(n log k). Bucket sort gives O(n). Mention heapq.nlargest as a third option.`});
P({id:"a2",tp:"arrays",t:"Product of array except self",d:"M",pr:2,lc:"product-of-array-except-self",p:`Return a list where item i is the product of every number except nums[i]. No division, O(n).`,
sig:"product_except_self(nums)",T:[["product_except_self([1, 2, 3, 4])","[24, 12, 8, 6]"],["product_except_self([-1, 1, 0, -3, 3])","[0, 0, 9, 0, 0]"],["product_except_self([2, 3])","[3, 2]"]],
h:[`answer[i] = (product of everything LEFT of i) × (product of everything RIGHT of i).`,`One pass left→right storing left products, one pass right→left multiplying right products.`],
sol:R`def product_except_self(nums):
    n = len(nums)
    out = [1] * n
    left = 1
    for i in range(n):              # out[i] = product of items left of i
        out[i] = left
        left *= nums[i]
    right = 1
    for i in range(n - 1, -1, -1):  # multiply by product of items right of i
        out[i] *= right
        right *= nums[i]
    return out`,why:`Prefix/suffix products. O(n) time, O(1) extra space besides the output.`});
P({id:"a3",tp:"arrays",t:"Longest consecutive sequence",d:"M",pr:2,lc:"longest-consecutive-sequence",p:`Return the length of the longest run of consecutive integers (in any order in the list). O(n).`,
sig:"longest_consecutive(nums)",T:[["longest_consecutive([100, 4, 200, 1, 3, 2])","4"],["longest_consecutive([0, 3, 7, 2, 5, 8, 4, 6, 0, 1])","9"],["longest_consecutive([])","0"]],
h:[`Put everything in a set.`,`Only start counting from x if <code>x - 1</code> is NOT in the set (x is the start of a run).`],
sol:R`def longest_consecutive(nums):
    s = set(nums)
    best = 0
    for x in s:
        if x - 1 not in s:          # x starts a run
            length = 1
            while x + length in s:
                length += 1
            best = max(best, length)
    return best`,why:`Each number is visited at most twice → O(n). Sorting would be O(n log n).`});
P({id:"a4",tp:"arrays",t:"Intersection of two arrays",d:"E",pr:2,lc:"intersection-of-two-arrays",p:`Return the unique values present in both lists.`,
sig:"intersection(nums1, nums2)",T:[["intersection([1, 2, 2, 1], [2, 2])","[2]"],["intersection([4, 9, 5], [9, 4, 9, 8, 4])","[4, 9]"],["intersection([1], [2])","[]"]],norm:"lambda v: sorted(v)",
h:[`Sets have <code>&amp;</code> (intersection).`],
sol:R`def intersection(nums1, nums2):
    return list(set(nums1) & set(nums2))`,why:`O(n + m).`});
P({id:"a5",tp:"arrays",t:"Missing number",d:"E",pr:2,lc:"missing-number",p:`The list holds n distinct numbers from 0..n with one missing. Return it.`,
sig:"missing_number(nums)",T:[["missing_number([3, 0, 1])","2"],["missing_number([0, 1])","2"],["missing_number([9, 6, 4, 2, 3, 5, 7, 0, 1])","8"]],
h:[`Sum of 0..n is <code>n * (n + 1) // 2</code>.`],
sol:R`def missing_number(nums):
    n = len(nums)
    return n * (n + 1) // 2 - sum(nums)`,why:`O(n) time, O(1) space. (XOR trick also works.)`});
P({id:"a6",tp:"arrays",t:"Isomorphic strings",d:"E",pr:3,lc:"isomorphic-strings",p:`Return True if characters of s can be replaced to get t (consistent one-to-one mapping).`,
sig:"is_isomorphic(s, t)",T:[["is_isomorphic('egg', 'add')","True"],["is_isomorphic('foo', 'bar')","False"],["is_isomorphic('paper', 'title')","True"],["is_isomorphic('badc', 'baba')","False"]],
h:[`Two dictionaries: s→t and t→s. Any conflict → False.`],
sol:R`def is_isomorphic(s, t):
    s_to_t, t_to_s = {}, {}
    for a, b in zip(s, t):
        if s_to_t.get(a, b) != b or t_to_s.get(b, a) != a:
            return False
        s_to_t[a] = b
        t_to_s[b] = a
    return True`,why:`Two maps guarantee one-to-one. O(n).`});
P({id:"a7",tp:"arrays",t:"Find disappeared numbers",d:"E",pr:3,lc:"find-all-numbers-disappeared-in-an-array",p:`Numbers are in 1..n (n = length). Return those that never appear, in any order.`,
sig:"find_disappeared(nums)",T:[["find_disappeared([4, 3, 2, 7, 8, 2, 3, 1])","[5, 6]"],["find_disappeared([1, 1])","[2]"]],norm:"lambda v: sorted(v)",
h:[`Set of what's present, then check 1..n.`],
sol:R`def find_disappeared(nums):
    present = set(nums)
    return [i for i in range(1, len(nums) + 1) if i not in present]`,why:`O(n). Follow-up for O(1) space: mark seen indexes negative.`});
P({id:"a8",tp:"arrays",t:"Plus one",d:"E",pr:3,lc:"plus-one",p:`A number is stored as a list of digits. Add one and return the new list.`,
sig:"plus_one(digits)",T:[["plus_one([1, 2, 3])","[1, 2, 4]"],["plus_one([9])","[1, 0]"],["plus_one([9, 9])","[1, 0, 0]"]],
h:[`Walk from the end: a 9 becomes 0 and carries; anything else just +1 and return.`],
sol:R`def plus_one(digits):
    for i in range(len(digits) - 1, -1, -1):
        if digits[i] < 9:
            digits[i] += 1
            return digits
        digits[i] = 0
    return [1] + digits`,why:`Handles the carry chain; all 9s → new leading 1.`});
P({id:"a9",tp:"arrays",t:"Rotate array",d:"M",pr:2,lc:"rotate-array",p:`Rotate the list to the right by k steps and return it.`,
sig:"rotate(nums, k)",T:[["rotate([1, 2, 3, 4, 5, 6, 7], 3)","[5, 6, 7, 1, 2, 3, 4]"],["rotate([-1, -100, 3, 99], 2)","[3, 99, -1, -100]"],["rotate([1, 2], 5)","[2, 1]"]],
h:[`k can be bigger than the length: use <code>k %= len(nums)</code>.`,`Slices: last k items + the rest.`],
sol:R`def rotate(nums, k):
    if not nums:
        return nums
    k %= len(nums)
    nums[:] = nums[-k:] + nums[:-k] if k else nums
    return nums`,why:`O(n). The in-place O(1)-space trick: reverse all, reverse first k, reverse the rest.`});
P({id:"a10",tp:"arrays",t:"Word pattern",d:"E",pr:3,lc:"word-pattern",p:`Does the sentence follow the letter pattern (one-to-one)?`,
sig:"word_pattern(pattern, s)",T:[["word_pattern('abba', 'dog cat cat dog')","True"],["word_pattern('abba', 'dog cat cat fish')","False"],["word_pattern('aaaa', 'dog cat cat dog')","False"],["word_pattern('abba', 'dog dog dog dog')","False"]],
h:[`Same idea as isomorphic strings, with words.`,`Different counts of letters and words → False.`],
sol:R`def word_pattern(pattern, s):
    words = s.split()
    if len(words) != len(pattern):
        return False
    p_to_w, w_to_p = {}, {}
    for p, w in zip(pattern, words):
        if p_to_w.get(p, w) != w or w_to_p.get(w, p) != p:
            return False
        p_to_w[p] = w
        w_to_p[w] = p
    return True`,why:`Two dictionaries again. O(n).`});

// ---------- STRINGS ----------
P({id:"st1",tp:"strings",t:"Longest common prefix",d:"E",pr:2,lc:"longest-common-prefix",p:`Return the longest prefix shared by all words.`,
sig:"longest_common_prefix(strs)",T:[["longest_common_prefix(['flower', 'flow', 'flight'])","'fl'"],["longest_common_prefix(['dog', 'racecar', 'car'])","''"],["longest_common_prefix(['a'])","'a'"]],
h:[`Start with the first word as the prefix; chop letters off until every word starts with it.`],
sol:R`def longest_common_prefix(strs):
    if not strs:
        return ""
    prefix = strs[0]
    for word in strs[1:]:
        while not word.startswith(prefix):
            prefix = prefix[:-1]
    return prefix`,why:`O(total characters).`});
P({id:"st2",tp:"strings",t:"Is subsequence",d:"E",pr:2,lc:"is-subsequence",p:`Return True if s appears in t in order (not necessarily next to each other).`,
sig:"is_subsequence(s, t)",T:[["is_subsequence('abc', 'ahbgdc')","True"],["is_subsequence('axc', 'ahbgdc')","False"],["is_subsequence('', 'abc')","True"]],
h:[`One pointer in s; walk through t and advance it on a match.`],
sol:R`def is_subsequence(s, t):
    i = 0
    for ch in t:
        if i < len(s) and s[i] == ch:
            i += 1
    return i == len(s)`,why:`Two pointers, O(len t).`});
P({id:"st3",tp:"strings",t:"Reverse vowels",d:"E",pr:3,lc:"reverse-vowels-of-a-string",p:`Reverse only the vowels in the string.`,
sig:"reverse_vowels(s)",T:[["reverse_vowels('hello')","'holle'"],["reverse_vowels('leetcode')","'leotcede'"],["reverse_vowels('xyz')","'xyz'"]],
h:[`Turn the string into a list; two pointers from both ends that stop on vowels and swap.`],
sol:R`def reverse_vowels(s):
    vowels = set("aeiouAEIOU")
    chars = list(s)
    l, r = 0, len(chars) - 1
    while l < r:
        if chars[l] not in vowels:
            l += 1
        elif chars[r] not in vowels:
            r -= 1
        else:
            chars[l], chars[r] = chars[r], chars[l]
            l += 1
            r -= 1
    return "".join(chars)`,why:`Strings are immutable → list, swap, join.`});
P({id:"st4",tp:"strings",t:"Roman to integer",d:"E",pr:2,lc:"roman-to-integer",p:`Convert a Roman numeral to a number.`,
sig:"roman_to_int(s)",T:[["roman_to_int('III')","3"],["roman_to_int('LVIII')","58"],["roman_to_int('MCMXCIV')","1994"]],
h:[`If a symbol is smaller than the next one (IV, IX), subtract it; otherwise add.`],
sol:R`def roman_to_int(s):
    val = {"I": 1, "V": 5, "X": 10, "L": 50, "C": 100, "D": 500, "M": 1000}
    total = 0
    for i, ch in enumerate(s):
        if i + 1 < len(s) and val[ch] < val[s[i + 1]]:
            total -= val[ch]
        else:
            total += val[ch]
    return total`,why:`Lookup dict + one pass.`});
P({id:"st5",tp:"strings",t:"Find the first occurrence",d:"E",pr:3,lc:"find-the-index-of-the-first-occurrence-in-a-string",p:`Return the index of the first occurrence of <code>needle</code> in <code>haystack</code>, or −1. Don't use <code>.find()</code>.`,
sig:"str_str(haystack, needle)",T:[["str_str('sadbutsad', 'sad')","0"],["str_str('leetcode', 'leeto')","-1"],["str_str('hello', 'll')","2"]],
h:[`Compare slices <code>haystack[i:i + len(needle)]</code>.`],
sol:R`def str_str(haystack, needle):
    n = len(needle)
    for i in range(len(haystack) - n + 1):
        if haystack[i:i + n] == needle:
            return i
    return -1`,why:`O(n·m). Name KMP as the O(n+m) algorithm if asked.`});
P({id:"st6",tp:"strings",t:"String compression",d:"E",pr:1,p:`Run-length encode: "aabcccccaaa" → "a2b1c5a3". Classic phone-screen question.`,
sig:"compress(s)",T:[["compress('aabcccccaaa')","'a2b1c5a3'"],["compress('')","''"],["compress('a')","'a1'"],["compress('abc')","'a1b1c1'"]],
h:[`Walk the string; count while the next char is the same; append char + count.`,`Don't forget the last group after the loop.`],
sol:R`def compress(s):
    if not s:
        return ""
    out = []
    count = 1
    for i in range(1, len(s)):
        if s[i] == s[i - 1]:
            count += 1
        else:
            out.append(s[i - 1] + str(count))
            count = 1
    out.append(s[-1] + str(count))     # the last group
    return "".join(out)`,why:`O(n). Building a list and joining is faster than += on strings.`});
P({id:"st7",tp:"strings",t:"Valid palindrome II",d:"E",pr:3,lc:"valid-palindrome-ii",p:`Can s become a palindrome by deleting at most one character?`,
sig:"valid_palindrome(s)",T:[["valid_palindrome('aba')","True"],["valid_palindrome('abca')","True"],["valid_palindrome('abc')","False"]],
h:[`Two pointers. On the first mismatch, try skipping left OR skipping right.`],
sol:R`def valid_palindrome(s):
    def is_pal(l, r):
        while l < r:
            if s[l] != s[r]:
                return False
            l += 1
            r -= 1
        return True
    l, r = 0, len(s) - 1
    while l < r:
        if s[l] != s[r]:
            return is_pal(l + 1, r) or is_pal(l, r - 1)
        l += 1
        r -= 1
    return True`,why:`O(n): one main pass + at most one extra check.`});
P({id:"st8",tp:"strings",t:"Longest palindromic substring",d:"M",pr:2,lc:"longest-palindromic-substring",p:`Return the longest palindromic substring (any one if tied).`,
sig:"longest_palindrome(s)",T:[["longest_palindrome('babad') in ('bab', 'aba')","True"],["longest_palindrome('cbbd')","'bb'"],["longest_palindrome('a')","'a'"],["longest_palindrome('forgeeksskeegfor')","'geeksskeeg'"]],
h:[`Every palindrome has a centre. Expand outward from each centre.`,`Two kinds of centre: a letter (odd length) and a gap between letters (even).`],
sol:R`def longest_palindrome(s):
    best = ""
    def expand(l, r):
        while l >= 0 and r < len(s) and s[l] == s[r]:
            l -= 1
            r += 1
        return s[l + 1:r]
    for i in range(len(s)):
        for cand in (expand(i, i), expand(i, i + 1)):   # odd, even
            if len(cand) > len(best):
                best = cand
    return best`,why:`Expand-around-centre: O(n²) time, O(1) space.`});
P({id:"st9",tp:"strings",t:"Palindrome number",d:"E",pr:3,lc:"palindrome-number",p:`Return True if the integer reads the same backwards.`,
sig:"is_palindrome_number(x)",T:[["is_palindrome_number(121)","True"],["is_palindrome_number(-121)","False"],["is_palindrome_number(10)","False"]],
h:[`Easiest: compare <code>str(x)</code> with its reverse.`],
sol:R`def is_palindrome_number(x):
    s = str(x)
    return s == s[::-1]`,why:`Follow-up "without converting to string": reverse the digits with % and //.`});
P({id:"st10",tp:"strings",t:"String rotation",d:"E",pr:3,lc:"rotate-string",p:`Is s2 a rotation of s1? ("waterbottle" → "erbottlewat")`,
sig:"is_rotation(s1, s2)",T:[["is_rotation('waterbottle', 'erbottlewat')","True"],["is_rotation('abc', 'acb')","False"],["is_rotation('ab', 'abc')","False"]],
h:[`Every rotation of s1 appears inside s1 + s1.`],
sol:R`def is_rotation(s1, s2):
    return len(s1) == len(s2) and s2 in s1 + s1`,why:`A famous one-liner trick.`});
P({id:"st11",tp:"strings",t:"Add binary",d:"E",pr:3,lc:"add-binary",p:`Add two binary strings and return the binary sum.`,
sig:"add_binary(a, b)",T:[["add_binary('11', '1')","'100'"],["add_binary('1010', '1011')","'10101'"],["add_binary('0', '0')","'0'"]],
h:[`Walk from the right with a carry, like school addition.`],
sol:R`def add_binary(a, b):
    i, j, carry = len(a) - 1, len(b) - 1, 0
    out = []
    while i >= 0 or j >= 0 or carry:
        total = carry
        if i >= 0:
            total += int(a[i]); i -= 1
        if j >= 0:
            total += int(b[j]); j -= 1
        out.append(str(total % 2))
        carry = total // 2
    return "".join(reversed(out))
# shortcut: bin(int(a, 2) + int(b, 2))[2:]`,why:`Manual carry addition — the same shape as "add two numbers" on linked lists.`});
P({id:"st12",tp:"strings",t:"Length of last word",d:"E",pr:3,lc:"length-of-last-word",p:`Return the length of the last word (ignore trailing spaces).`,
sig:"length_of_last_word(s)",T:[["length_of_last_word('Hello World')","5"],["length_of_last_word('   fly me   to   the moon  ')","4"],["length_of_last_word('a')","1"]],
h:[`<code>s.split()</code> ignores extra spaces.`],
sol:R`def length_of_last_word(s):
    return len(s.split()[-1])`,why:`Know your built-ins.`});
P({id:"st13",tp:"strings",t:"Most common word",d:"E",pr:1,lc:"most-common-word",p:`Return the most frequent word not in <code>banned</code>. Ignore case and punctuation (!?',;.). An Amazon favourite.`,
sig:"most_common_word(paragraph, banned)",T:[["most_common_word('Bob hit a ball, the hit BALL flew far after it was hit.', ['hit'])","'ball'"],["most_common_word('a.', [])","'a'"],["most_common_word('a, a, a, a, b,b,b,c, c', ['a'])","'b'"]],
h:[`Replace punctuation with spaces, lowercase, split.`,`Counter of the words not in a banned SET.`],
sol:R`from collections import Counter

def most_common_word(paragraph, banned):
    for ch in "!?',;.":
        paragraph = paragraph.replace(ch, " ")
    banned = set(banned)
    words = [w for w in paragraph.lower().split() if w not in banned]
    return Counter(words).most_common(1)[0][0]`,why:`Text cleaning + hashmap counting: exactly what real tooling code does.`});
P({id:"st14",tp:"strings",t:"Reorder log files",d:"M",pr:2,lc:"reorder-data-in-log-files",p:`Each log is "identifier rest". Letter-logs come first, sorted by content then identifier; digit-logs keep their original order after them. A classic Amazon question.`,
sig:"reorder_log_files(logs)",T:[["reorder_log_files(['dig1 8 1 5 1','let1 art can','dig2 3 6','let2 own kit dig','let3 art zero'])","['let1 art can', 'let3 art zero', 'let2 own kit dig', 'dig1 8 1 5 1', 'dig2 3 6']"],["reorder_log_files(['a1 9 2 3 1','g1 act car','zo4 4 7','ab1 off key dog','a8 act zoo'])","['g1 act car', 'a8 act zoo', 'ab1 off key dog', 'a1 9 2 3 1', 'zo4 4 7']"]],
h:[`<code>log.split(" ", 1)</code> gives [identifier, rest].`,`Sort letter-logs by the tuple (rest, identifier).`],
sol:R`def reorder_log_files(logs):
    letters, digits = [], []
    for log in logs:
        ident, rest = log.split(" ", 1)
        if rest[0].isdigit():
            digits.append(log)
        else:
            letters.append((rest, ident, log))
    letters.sort()                       # by rest, then ident
    return [log for _, _, log in letters] + digits`,why:`Sorting by a tuple key. O(n log n).`});

// ---------- TWO POINTERS ----------
P({id:"t1",tp:"two",t:"Valid palindrome",d:"E",pr:1,lc:"valid-palindrome",p:`True if s reads the same both ways, considering only letters/digits and ignoring case.`,
sig:"is_palindrome(s)",T:[["is_palindrome('A man, a plan, a canal: Panama')","True"],["is_palindrome('race a car')","False"],["is_palindrome(' ')","True"]],
h:[`Pointers at both ends; skip non-alphanumeric with <code>isalnum()</code>; compare lowercase.`],
sol:R`def is_palindrome(s):
    l, r = 0, len(s) - 1
    while l < r:
        if not s[l].isalnum():
            l += 1
        elif not s[r].isalnum():
            r -= 1
        elif s[l].lower() != s[r].lower():
            return False
        else:
            l += 1
            r -= 1
    return True`,why:`O(n) time, O(1) space. Simpler O(n)-space version: clean then compare with reverse.`});
P({id:"t2",tp:"two",t:"Reverse a list in place",d:"E",pr:2,lc:"reverse-string",p:`Reverse <code>chars</code> in place by swapping (no [::-1]). Return it.`,
sig:"reverse_string(chars)",T:[["reverse_string(list('hello'))","list('olleh')"],["reverse_string(['a'])","['a']"],["reverse_string([])","[]"]],
h:[`Swap ends, walk inward: <code>a[l], a[r] = a[r], a[l]</code>`],
sol:R`def reverse_string(chars):
    l, r = 0, len(chars) - 1
    while l < r:
        chars[l], chars[r] = chars[r], chars[l]
        l += 1
        r -= 1
    return chars`,why:`Python swap in one line.`});
P({id:"t3",tp:"two",t:"Move zeroes",d:"E",pr:1,lc:"move-zeroes",p:`Move all 0s to the end keeping the order of the rest, in place. Return the list.`,
sig:"move_zeroes(nums)",T:[["move_zeroes([0, 1, 0, 3, 12])","[1, 3, 12, 0, 0]"],["move_zeroes([0])","[0]"],["move_zeroes([1, 2])","[1, 2]"]],
h:[`Reader/writer pointers; swap non-zeros forward.`],
sol:R`def move_zeroes(nums):
    write = 0
    for read in range(len(nums)):
        if nums[read] != 0:
            nums[write], nums[read] = nums[read], nums[write]
            write += 1
    return nums`,why:`O(n), one pass.`});
P({id:"t4",tp:"two",t:"Remove duplicates from sorted list",d:"E",pr:2,lc:"remove-duplicates-from-sorted-array",p:`In place, make the first k items the unique values; return k.`,
sig:"remove_duplicates(nums)",T:[["remove_duplicates([1, 1, 2])","2"],["remove_duplicates([0,0,1,1,1,2,2,3,3,4])","5"],["(lambda a: a[:remove_duplicates(a)])([0,0,1,1,1,2,2,3,3,4])","[0, 1, 2, 3, 4]","first k items after the call"],["remove_duplicates([])","0"]],
h:[`Sorted → duplicates sit next to each other. Compare with the previous item.`],
sol:R`def remove_duplicates(nums):
    if not nums:
        return 0
    write = 1
    for read in range(1, len(nums)):
        if nums[read] != nums[read - 1]:
            nums[write] = nums[read]
            write += 1
    return write`,why:`"Sorted" in the question → think two pointers.`});
P({id:"t5",tp:"two",t:"Two Sum II (sorted)",d:"M",pr:2,lc:"two-sum-ii-input-array-is-sorted",p:`Sorted list. Return the 1-based positions of two numbers adding to target, O(1) extra space.`,
sig:"two_sum_sorted(numbers, target)",T:[["two_sum_sorted([2, 7, 11, 15], 9)","[1, 2]"],["two_sum_sorted([2, 3, 4], 6)","[1, 3]"],["two_sum_sorted([-1, 0], -1)","[1, 2]"]],norm:"lambda v: sorted(v)",
h:[`Too small → move left up. Too big → move right down.`],
sol:R`def two_sum_sorted(numbers, target):
    l, r = 0, len(numbers) - 1
    while l < r:
        total = numbers[l] + numbers[r]
        if total == target:
            return [l + 1, r + 1]
        if total < target:
            l += 1
        else:
            r -= 1
    return []`,why:`Compare with Two Sum: sorted input lets you drop the dictionary.`});
P({id:"t6",tp:"two",t:"Merge two sorted lists",d:"E",pr:1,lc:"merge-sorted-array",p:`Return one sorted list containing both inputs. No sorted().`,
sig:"merge_sorted(a, b)",T:[["merge_sorted([1, 3, 5], [2, 4])","[1, 2, 3, 4, 5]"],["merge_sorted([], [1])","[1]"],["merge_sorted([1, 1], [1])","[1, 1, 1]"]],
h:[`A pointer in each; take the smaller front; add leftovers at the end.`],
sol:R`def merge_sorted(a, b):
    i = j = 0
    out = []
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            out.append(a[i]); i += 1
        else:
            out.append(b[j]); j += 1
    out.extend(a[i:])
    out.extend(b[j:])
    return out`,why:`O(n + m). The merge step of merge sort.`});
P({id:"t7",tp:"two",t:"3Sum",d:"M",pr:2,lc:"3sum",p:`Return all unique triplets that sum to 0.`,
sig:"three_sum(nums)",T:[["three_sum([-1, 0, 1, 2, -1, -4])","[[-1, -1, 2], [-1, 0, 1]]"],["three_sum([0, 1, 1])","[]"],["three_sum([0, 0, 0])","[[0, 0, 0]]"]],norm:"lambda r: sorted(sorted(t) for t in r)",
h:[`Sort first. Fix one number, then run Two Sum II on the rest.`,`Skip equal neighbours to avoid duplicate triplets.`],
sol:R`def three_sum(nums):
    nums.sort()
    out = []
    for i in range(len(nums)):
        if i > 0 and nums[i] == nums[i - 1]:
            continue                       # skip duplicate first numbers
        l, r = i + 1, len(nums) - 1
        while l < r:
            total = nums[i] + nums[l] + nums[r]
            if total < 0:
                l += 1
            elif total > 0:
                r -= 1
            else:
                out.append([nums[i], nums[l], nums[r]])
                l += 1
                while l < r and nums[l] == nums[l - 1]:
                    l += 1                 # skip duplicate second numbers
    return out`,why:`Sort + two pointers: O(n²). Brute force is O(n³).`});
P({id:"t8",tp:"two",t:"Container with most water",d:"M",pr:2,lc:"container-with-most-water",p:`Pick two lines to hold the most water: area = width × shorter height.`,
sig:"max_area(height)",T:[["max_area([1, 8, 6, 2, 5, 4, 8, 3, 7])","49"],["max_area([1, 1])","1"],["max_area([4, 3, 2, 1, 4])","16"]],
h:[`Start with the widest pair. Always move the SHORTER line inward — moving the taller can never help.`],
sol:R`def max_area(height):
    l, r = 0, len(height) - 1
    best = 0
    while l < r:
        best = max(best, (r - l) * min(height[l], height[r]))
        if height[l] < height[r]:
            l += 1
        else:
            r -= 1
    return best`,why:`O(n). Be ready to explain why moving the shorter side is safe.`});
P({id:"t9",tp:"two",t:"Squares of a sorted array",d:"E",pr:2,lc:"squares-of-a-sorted-array",p:`Return the squares of a sorted list, also sorted. O(n).`,
sig:"sorted_squares(nums)",T:[["sorted_squares([-4, -1, 0, 3, 10])","[0, 1, 9, 16, 100]"],["sorted_squares([-7, -3, 2, 3, 11])","[4, 9, 9, 49, 121]"]],
h:[`The biggest square is at one of the two ends. Fill the answer from the back.`],
sol:R`def sorted_squares(nums):
    n = len(nums)
    out = [0] * n
    l, r = 0, n - 1
    for pos in range(n - 1, -1, -1):
        if abs(nums[l]) > abs(nums[r]):
            out[pos] = nums[l] ** 2; l += 1
        else:
            out[pos] = nums[r] ** 2; r -= 1
    return out`,why:`O(n) instead of O(n log n) for sort-after-squaring.`});
P({id:"t10",tp:"two",t:"Remove element",d:"E",pr:3,lc:"remove-element",p:`Remove all copies of <code>val</code> in place; return k = number kept.`,
sig:"remove_element(nums, val)",T:[["remove_element([3, 2, 2, 3], 3)","2"],["(lambda a: sorted(a[:remove_element(a, 2)]))([0,1,2,2,3,0,4,2])","[0, 0, 1, 3, 4]","kept items"]],
h:[`Reader/writer: copy items that are not val.`],
sol:R`def remove_element(nums, val):
    write = 0
    for x in nums:
        if x != val:
            nums[write] = x
            write += 1
    return write`,why:`Reader/writer pattern.`});

// ---------- SLIDING WINDOW ----------
P({id:"r1",tp:"window",t:"Best time to buy and sell stock",d:"E",pr:1,lc:"best-time-to-buy-and-sell-stock",p:`Buy one day, sell a later day. Max profit (or 0).`,
sig:"max_profit(prices)",T:[["max_profit([7, 1, 5, 3, 6, 4])","5"],["max_profit([7, 6, 4, 3, 1])","0"],["max_profit([2, 4, 1])","2"]],
h:[`Running note 1: cheapest price so far. Note 2: best profit if I sell today.`],
sol:R`def max_profit(prices):
    cheapest = float("inf")
    best = 0
    for p in prices:
        cheapest = min(cheapest, p)
        best = max(best, p - cheapest)
    return best`,why:`O(n). Brute force (every pair) is O(n²) — say it first.`});
P({id:"r2",tp:"window",t:"Maximum subarray (Kadane)",d:"M",pr:1,lc:"maximum-subarray",p:`Largest sum of any contiguous run.`,
sig:"max_subarray(nums)",T:[["max_subarray([-2, 1, -3, 4, -1, 2, 1, -5, 4])","6"],["max_subarray([1])","1"],["max_subarray([5, 4, -1, 7, 8])","23"],["max_subarray([-3, -1, -2])","-1"]],
h:[`At each x: extend the current run or start fresh at x? <code>cur = max(x, cur + x)</code>`],
sol:R`def max_subarray(nums):
    cur = best = nums[0]
    for x in nums[1:]:
        cur = max(x, cur + x)
        best = max(best, cur)
    return best`,why:`Kadane's algorithm — say the name. O(n), O(1).`});
P({id:"r3",tp:"window",t:"Max consecutive ones",d:"E",pr:2,lc:"max-consecutive-ones",p:`Length of the longest streak of 1s.`,
sig:"max_consecutive_ones(nums)",T:[["max_consecutive_ones([1, 1, 0, 1, 1, 1])","3"],["max_consecutive_ones([1, 0, 1, 1, 0, 1])","2"],["max_consecutive_ones([0])","0"]],
h:[`Current streak + best streak; a 0 resets current.`],
sol:R`def max_consecutive_ones(nums):
    best = cur = 0
    for x in nums:
        if x == 1:
            cur += 1
            best = max(best, cur)
        else:
            cur = 0
    return best`,why:`Simplest current-vs-best.`});
P({id:"r4",tp:"window",t:"Longest substring without repeating characters",d:"M",pr:1,lc:"longest-substring-without-repeating-characters",p:`Length of the longest substring with no repeated characters.`,
sig:"length_of_longest_substring(s)",T:[["length_of_longest_substring('abcabcbb')","3"],["length_of_longest_substring('bbbbb')","1"],["length_of_longest_substring('pwwkew')","3"],["length_of_longest_substring('')","0"],["length_of_longest_substring('abba')","2"]],
h:[`Remember the last index of each char in a dict.`,`On a repeat INSIDE the window (index ≥ left), jump left past it.`],
sol:R`def length_of_longest_substring(s):
    last_seen = {}
    left = 0
    best = 0
    for right, ch in enumerate(s):
        if ch in last_seen and last_seen[ch] >= left:
            left = last_seen[ch] + 1
        last_seen[ch] = right
        best = max(best, right - left + 1)
    return best`,why:`Hashmap + window. O(n). A must-know medium.`});
P({id:"sw1",tp:"window",t:"Maximum average subarray",d:"E",pr:2,lc:"maximum-average-subarray-i",p:`Max average of any k consecutive numbers (fixed-size window).`,
sig:"find_max_average(nums, k)",T:[["find_max_average([1, 12, -5, -6, 50, 3], 4)","12.75"],["find_max_average([5], 1)","5.0"]],
h:[`Sum the first k. Then slide: add the new right item, subtract the item that fell off the left.`],
sol:R`def find_max_average(nums, k):
    window = sum(nums[:k])
    best = window
    for i in range(k, len(nums)):
        window += nums[i] - nums[i - k]
        best = max(best, window)
    return best / k`,why:`Fixed window: O(n) instead of recomputing each sum (O(n·k)).`});
P({id:"sw2",tp:"window",t:"Minimum size subarray sum",d:"M",pr:2,lc:"minimum-size-subarray-sum",p:`Shortest contiguous run with sum ≥ target (0 if none). All numbers positive.`,
sig:"min_subarray_len(target, nums)",T:[["min_subarray_len(7, [2, 3, 1, 2, 4, 3])","2"],["min_subarray_len(4, [1, 4, 4])","1"],["min_subarray_len(11, [1, 1, 1, 1, 1, 1, 1, 1])","0"]],
h:[`Grow right; WHILE the sum is big enough, record length and shrink from the left.`],
sol:R`def min_subarray_len(target, nums):
    left = total = 0
    best = float("inf")
    for right, x in enumerate(nums):
        total += x
        while total >= target:
            best = min(best, right - left + 1)
            total -= nums[left]
            left += 1
    return 0 if best == float("inf") else best`,why:`Variable window. Each item enters and leaves once → O(n).`});
P({id:"sw3",tp:"window",t:"Longest repeating character replacement",d:"M",pr:3,lc:"longest-repeating-character-replacement",p:`You may change up to k letters. Longest run of one repeated letter you can get?`,
sig:"character_replacement(s, k)",T:[["character_replacement('ABAB', 2)","4"],["character_replacement('AABABBA', 1)","4"]],
h:[`Window is valid if (window length − count of its most common letter) ≤ k.`],
sol:R`def character_replacement(s, k):
    counts = {}
    left = best = max_freq = 0
    for right, ch in enumerate(s):
        counts[ch] = counts.get(ch, 0) + 1
        max_freq = max(max_freq, counts[ch])
        while (right - left + 1) - max_freq > k:
            counts[s[left]] -= 1
            left += 1
        best = max(best, right - left + 1)
    return best`,why:`Window + counts. O(n).`});
P({id:"sw4",tp:"window",t:"Permutation in string",d:"M",pr:3,lc:"permutation-in-string",p:`Does s2 contain any rearrangement of s1 as a substring?`,
sig:"check_inclusion(s1, s2)",T:[["check_inclusion('ab', 'eidbaooo')","True"],["check_inclusion('ab', 'eidboaoo')","False"],["check_inclusion('abc', 'ab')","False"]],
h:[`Fixed window of size len(s1). Compare letter counts.`],
sol:R`from collections import Counter

def check_inclusion(s1, s2):
    k = len(s1)
    need = Counter(s1)
    window = Counter(s2[:k])
    if window == need:
        return True
    for i in range(k, len(s2)):
        window[s2[i]] += 1
        window[s2[i - k]] -= 1
        if window[s2[i - k]] == 0:
            del window[s2[i - k]]
        if window == need:
            return True
    return False`,why:`Fixed window + counts. O(n · 26).`});
P({id:"sw5",tp:"window",t:"Find all anagrams in a string",d:"M",pr:2,lc:"find-all-anagrams-in-a-string",p:`Return the start indexes of every anagram of p inside s.`,
sig:"find_anagrams(s, p)",T:[["find_anagrams('cbaebabacd', 'abc')","[0, 6]"],["find_anagrams('abab', 'ab')","[0, 1, 2]"],["find_anagrams('a', 'ab')","[]"]],norm:"lambda v: sorted(v)",
h:[`Same as permutation-in-string, but collect every match.`],
sol:R`from collections import Counter

def find_anagrams(s, p):
    k = len(p)
    need = Counter(p)
    window = Counter()
    out = []
    for i, ch in enumerate(s):
        window[ch] += 1
        if i >= k:
            old = s[i - k]
            window[old] -= 1
            if window[old] == 0:
                del window[old]
        if window == need:
            out.append(i - k + 1)
    return out`,why:`O(n). Shows you can reuse a pattern.`});
P({id:"sw6",tp:"window",t:"Max consecutive ones III",d:"M",pr:3,lc:"max-consecutive-ones-iii",p:`You may flip at most k zeros. Longest run of 1s?`,
sig:"longest_ones(nums, k)",T:[["longest_ones([1,1,1,0,0,0,1,1,1,1,0], 2)","6"],["longest_ones([0,0,1,1,0,0,1,1,1,0,1,1,0,0,0,1,1,1,1], 3)","10"]],
h:[`Window may contain at most k zeros. Too many → shrink left.`],
sol:R`def longest_ones(nums, k):
    left = zeros = best = 0
    for right, x in enumerate(nums):
        if x == 0:
            zeros += 1
        while zeros > k:
            if nums[left] == 0:
                zeros -= 1
            left += 1
        best = max(best, right - left + 1)
    return best`,why:`Variable window, O(n).`});

// ---------- STACK & QUEUE ----------
P({id:"s1",tp:"stack",t:"Valid parentheses",d:"E",pr:1,lc:"valid-parentheses",p:`True if every bracket is closed by the right type in the right order.`,
sig:"is_valid(s)",T:[["is_valid('()')","True"],["is_valid('()[]{}')","True"],["is_valid('(]')","False"],["is_valid('([)]')","False"],["is_valid('{[]}')","True"],["is_valid('(')","False"],["is_valid(']')","False"]],
h:[`Push openers. On a closer: stack empty or wrong top → False; else pop.`,`At the end the stack must be empty.`],
sol:R`def is_valid(s):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in s:
        if ch in pairs:
            if not stack or stack[-1] != pairs[ch]:
                return False
            stack.pop()
        else:
            stack.append(ch)
    return not stack`,why:`O(n). One of the most asked easy questions anywhere.`});
P({id:"s2",tp:"stack",t:"Baseball game",d:"E",pr:2,lc:"baseball-game",p:`Ops: a number (record), "+" (sum of last two), "D" (double last), "C" (remove last). Return the total.`,
sig:"cal_points(operations)",T:[["cal_points(['5','2','C','D','+'])","30"],["cal_points(['5','-2','4','C','D','9','+','+'])","27"],["cal_points(['1','C'])","0"]],
h:[`"last" → stack. Numbers come as strings: <code>int(op)</code>.`],
sol:R`def cal_points(operations):
    stack = []
    for op in operations:
        if op == "+":
            stack.append(stack[-1] + stack[-2])
        elif op == "D":
            stack.append(stack[-1] * 2)
        elif op == "C":
            stack.pop()
        else:
            stack.append(int(op))
    return sum(stack)`,why:`Readable branching on a stack.`});
P({id:"s3",tp:"stack",t:"Remove adjacent duplicates",d:"E",pr:2,lc:"remove-all-adjacent-duplicates-in-string",p:`Repeatedly delete two equal neighbouring letters. Return the result.`,
sig:"remove_adjacent(s)",T:[["remove_adjacent('abbaca')","'ca'"],["remove_adjacent('azxxzy')","'ay'"],["remove_adjacent('aa')","''"]],
h:[`Same as top of stack → pop, else push.`],
sol:R`def remove_adjacent(s):
    stack = []
    for ch in s:
        if stack and stack[-1] == ch:
            stack.pop()
        else:
            stack.append(ch)
    return "".join(stack)`,why:`O(n). The stack does the "repeatedly" for free.`});
P({id:"s4",tp:"stack",t:"Min stack",d:"M",pr:1,lc:"min-stack",p:`Class <code>MinStack</code> with push, pop, top, get_min — all O(1).`,
st:R`class MinStack:
    def __init__(self):
        pass

    def push(self, val):
        pass

    def pop(self):
        pass

    def top(self):
        pass

    def get_min(self):
        pass`,
setup:R`def _ms1():
    m = MinStack(); m.push(-2); m.push(0); m.push(-3)
    a = m.get_min(); m.pop()
    return [a, m.top(), m.get_min()]
def _ms2():
    m = MinStack(); m.push(5); m.push(5); m.push(7); m.pop(); m.pop()
    return [m.top(), m.get_min()]`,
T:[["_ms1()","[-3, 0, -2]","push -2,0,-3 · get_min · pop · top · get_min"],["_ms2()","[5, 5]","push 5,5,7 · pop · pop · top · get_min"]],
h:[`Store pairs: (value, min so far).`],
sol:R`class MinStack:
    def __init__(self):
        self.stack = []              # (value, min so far)

    def push(self, val):
        m = val if not self.stack else min(val, self.stack[-1][1])
        self.stack.append((val, m))

    def pop(self):
        self.stack.pop()

    def top(self):
        return self.stack[-1][0]

    def get_min(self):
        return self.stack[-1][1]`,why:`Each plate remembers the minimum beneath it.`});
P({id:"sk1",tp:"stack",t:"Daily temperatures",d:"M",pr:2,lc:"daily-temperatures",p:`For each day, how many days until a warmer one (0 if never)?`,
sig:"daily_temperatures(temps)",T:[["daily_temperatures([73, 74, 75, 71, 69, 72, 76, 73])","[1, 1, 4, 2, 1, 1, 0, 0]"],["daily_temperatures([30, 40, 50, 60])","[1, 1, 1, 0]"],["daily_temperatures([30, 60, 90])","[1, 1, 0]"]],
h:[`Monotonic stack of indexes waiting for a warmer day.`,`When today is warmer than the top, pop it and record the distance.`],
sol:R`def daily_temperatures(temps):
    out = [0] * len(temps)
    stack = []                         # indexes, temps decreasing
    for i, t in enumerate(temps):
        while stack and temps[stack[-1]] < t:
            j = stack.pop()
            out[j] = i - j
        stack.append(i)
    return out`,why:`Monotonic stack: O(n). Pattern for any "next greater/smaller" question.`});
P({id:"sk2",tp:"stack",t:"Evaluate reverse Polish notation",d:"M",pr:2,lc:"evaluate-reverse-polish-notation",p:`Evaluate tokens like ["2","1","+","3","*"] → 9. Division truncates toward zero.`,
sig:"eval_rpn(tokens)",T:[["eval_rpn(['2','1','+','3','*'])","9"],["eval_rpn(['4','13','5','/','+'])","6"],["eval_rpn(['10','6','9','3','+','-11','*','/','*','17','+','5','+'])","22"]],
h:[`Numbers → push. Operator → pop b, pop a, push a op b.`,`Truncate toward zero: <code>int(a / b)</code>.`],
sol:R`def eval_rpn(tokens):
    stack = []
    for tok in tokens:
        if tok in "+-*/" and len(tok) == 1:
            b = stack.pop()
            a = stack.pop()
            if tok == "+": stack.append(a + b)
            elif tok == "-": stack.append(a - b)
            elif tok == "*": stack.append(a * b)
            else: stack.append(int(a / b))
        else:
            stack.append(int(tok))
    return stack[0]`,why:`Order matters: the first pop is the RIGHT operand.`});
P({id:"sk3",tp:"stack",t:"Next greater element I",d:"E",pr:3,lc:"next-greater-element-i",p:`For each x in nums1, find the next greater number to its right in nums2 (−1 if none).`,
sig:"next_greater_element(nums1, nums2)",T:[["next_greater_element([4, 1, 2], [1, 3, 4, 2])","[-1, 3, -1]"],["next_greater_element([2, 4], [1, 2, 3, 4])","[3, -1]"]],
h:[`Monotonic stack over nums2 builds a dict: value → next greater.`],
sol:R`def next_greater_element(nums1, nums2):
    nxt = {}
    stack = []
    for x in nums2:
        while stack and stack[-1] < x:
            nxt[stack.pop()] = x
        stack.append(x)
    return [nxt.get(x, -1) for x in nums1]`,why:`O(n + m).`});
P({id:"sk4",tp:"stack",t:"Simplify path",d:"M",pr:3,lc:"simplify-path",p:`Simplify a Unix path ("/a/./b/../../c/" → "/c").`,
sig:"simplify_path(path)",T:[["simplify_path('/home/')","'/home'"],["simplify_path('/../')","'/'"],["simplify_path('/home//foo/')","'/home/foo'"],["simplify_path('/a/./b/../../c/')","'/c'"]],
h:[`Split on "/". ".." pops, "." and "" are ignored, anything else is pushed.`],
sol:R`def simplify_path(path):
    stack = []
    for part in path.split("/"):
        if part == "..":
            if stack:
                stack.pop()
        elif part and part != ".":
            stack.append(part)
    return "/" + "/".join(stack)`,why:`Stack = folder history. Practical and common.`});
P({id:"sk5",tp:"stack",t:"Decode string",d:"M",pr:2,lc:"decode-string",p:`"3[a2[c]]" → "accaccacc". Nested repeats.`,
sig:"decode_string(s)",T:[["decode_string('3[a]2[bc]')","'aaabcbc'"],["decode_string('3[a2[c]]')","'accaccacc'"],["decode_string('2[abc]3[cd]ef')","'abcabccdcdcdef'"]],
h:[`On "[" push (current string, current number) and reset.`,`On "]" pop (prev, n) and set current = prev + current * n.`],
sol:R`def decode_string(s):
    stack = []
    cur, num = "", 0
    for ch in s:
        if ch.isdigit():
            num = num * 10 + int(ch)
        elif ch == "[":
            stack.append((cur, num))
            cur, num = "", 0
        elif ch == "]":
            prev, n = stack.pop()
            cur = prev + cur * n
        else:
            cur += ch
    return cur`,why:`Stack remembers the context outside each bracket. Amazon favourite.`});
P({id:"sk6",tp:"stack",t:"Queue using two stacks",d:"E",pr:2,lc:"implement-queue-using-stacks",p:`Class <code>MyQueue</code> with push, pop, peek, empty — using only two stacks (lists with append/pop).`,
st:R`class MyQueue:
    def __init__(self):
        pass

    def push(self, x):
        pass

    def pop(self):
        pass

    def peek(self):
        pass

    def empty(self):
        pass`,
setup:R`def _q():
    q = MyQueue(); q.push(1); q.push(2)
    a = q.peek(); b = q.pop(); q.push(3)
    return [a, b, q.pop(), q.pop(), q.empty()]`,
T:[["_q()","[1, 1, 2, 3, True]","push 1,2 · peek · pop · push 3 · pop · pop · empty"]],
h:[`Push onto <code>inbox</code>. When <code>outbox</code> is empty, pour everything from inbox into it (this reverses the order).`],
sol:R`class MyQueue:
    def __init__(self):
        self.inbox, self.outbox = [], []

    def push(self, x):
        self.inbox.append(x)

    def _move(self):
        if not self.outbox:
            while self.inbox:
                self.outbox.append(self.inbox.pop())

    def pop(self):
        self._move()
        return self.outbox.pop()

    def peek(self):
        self._move()
        return self.outbox[-1]

    def empty(self):
        return not self.inbox and not self.outbox`,why:`Amortised O(1). In real Python, use <code>collections.deque</code> for queues.`});
P({id:"sk7",tp:"stack",t:"Backspace string compare",d:"E",pr:3,lc:"backspace-string-compare",p:`"#" is a backspace. Are the two typed strings equal?`,
sig:"backspace_compare(s, t)",T:[["backspace_compare('ab#c', 'ad#c')","True"],["backspace_compare('ab##', 'c#d#')","True"],["backspace_compare('a#c', 'b')","False"]],
h:[`Build each final string with a stack.`],
sol:R`def backspace_compare(s, t):
    def build(text):
        st = []
        for ch in text:
            if ch == "#":
                if st:
                    st.pop()
            else:
                st.append(ch)
        return st
    return build(s) == build(t)`,why:`O(n). A helper function keeps it clean.`});
}
