// The exercises that were written for the guided lessons (content/learn). They are part of the arena, so they load with the page;
// the lessons themselves are fetched when they are opened.

// Warm-ups
P({id:"lw1",tp:"warm",t:"Count the even numbers (fill the blanks)",d:"E",pr:2,kind:"fill",
p:`Return how many numbers in <code>nums</code> are even. The loop is written for you: fill in the two blanks.`,
sig:"count_evens(nums)",T:[["count_evens([3, 8, 5, 2, 10])","3"],["count_evens([])","0"],["count_evens([1, 3])","0"],["count_evens([0, -2, 4])","3"]],
st:R`def count_evens(nums):
    count = ___
    for x in nums:
        if x % 2 == ___:
            count += 1
    return count`,
h:[`A counter starts at nothing.`,`An even number leaves no remainder when divided by 2.`],
sol:R`def count_evens(nums):
    count = 0
    for x in nums:
        if x % 2 == 0:
            count += 1
    return count`,why:`Start at 0, add 1 for each match. O(n) time, O(1) space.`});
P({id:"lw2",tp:"warm",t:"Fix the total",d:"E",pr:2,kind:"bug",
p:`<code>total(nums)</code> should return the sum of the list. It's wrong for every test. Find the one-character bug.`,
sig:"total(nums)",T:[["total([1, 2, 3])","6"],["total([])","0"],["total([-4, 4])","0"],["total([10])","10"]],
st:R`def total(nums):
    s = 1
    for x in nums:
        s += x
    return s`,
h:[`What should the running total be before you've looked at anything?`],
sol:R`def total(nums):
    s = 0
    for x in nums:
        s += x
    return s`,why:`A sum starts at 0 (a product would start at 1).`});
P({id:"lw3",tp:"warm",t:"Fix the biggest number",d:"E",pr:1,kind:"bug",
p:`<code>biggest(nums)</code> should return the largest number in a non-empty list. It passes some tests and fails others. Why?`,
sig:"biggest(nums)",T:[["biggest([3, 9, 2])","9"],["biggest([7])","7"],["biggest([-5, -2, -9])","-2"],["biggest([-1])","-1"]],
st:R`def biggest(nums):
    best = 0
    for x in nums:
        if x > best:
            best = x
    return best`,
h:[`Try it with only negative numbers.`,`Start the note with a real value from the list.`],
sol:R`def biggest(nums):
    best = nums[0]
    for x in nums:
        if x > best:
            best = x
    return best`,why:`Starting at 0 invents a number that isn't in the list. Start with nums[0].`});
P({id:"lw4",tp:"warm",t:"Where is the smallest?",d:"E",pr:2,
p:`Return the <b>index</b> of the smallest number. If it appears more than once, return the first index.`,
sig:"index_of_smallest(nums)",T:[["index_of_smallest([4, 2, 7, 2])","1"],["index_of_smallest([5])","0"],["index_of_smallest([-1, -3, 0])","1"],["index_of_smallest([9, 8, 7, 6])","3"]],
h:[`Keep two notes: the best value and where you found it. Or keep only the index.`,`Use <code>&lt;</code>, not <code>&lt;=</code>, so you keep the first one.`],
sol:R`def index_of_smallest(nums):
    best_i = 0
    for i in range(1, len(nums)):
        if nums[i] < nums[best_i]:
            best_i = i
    return best_i`,why:`"Best so far" can be an index. Strict < keeps the first of equal values.`});
P({id:"lw5",tp:"warm",t:"Add up the digits (fill the blanks)",d:"E",pr:2,kind:"fill",
p:`Return the sum of the digits of a non-negative whole number. <code>1005</code> → 1 + 0 + 0 + 5 = 6.`,
sig:"digit_sum(n)",T:[["digit_sum(123)","6"],["digit_sum(0)","0"],["digit_sum(9)","9"],["digit_sum(1005)","6"]],
st:R`def digit_sum(n):
    total = 0
    while n > 0:
        total += n % ___
        n = n // ___
    return total`,
h:[`<code>n % 10</code> is the last digit. <code>n // 10</code> chops it off.`],
sol:R`def digit_sum(n):
    total = 0
    while n > 0:
        total += n % 10
        n = n // 10
    return total`,why:`Peel digits from the right with % 10 and // 10. O(number of digits).`});
P({id:"lw6",tp:"warm",t:"Predict: what does the loop print?",d:"E",pr:2,kind:"trace",
p:`Work this out on paper, one line at a time. Then return the number it prints.<pre>x = 0
for i in range(1, 5):
    if i % 2 == 1:
        x += i
    else:
        x -= 1
print(x)</pre>`,
sig:"answer()",T:[["answer()","2"]],
st:R`def answer():
    # write a table: i, is it odd?, x after
    return ___`,
h:[`range(1, 5) gives 1, 2, 3, 4.`,`x goes 1, 0, 3, 2.`],
sol:R`def answer():
    return 2`,why:`i=1 → x=1, i=2 → x=0, i=3 → x=3, i=4 → x=2. Tracing by hand is a real interview skill.`});
P({id:"lw7",tp:"warm",t:"Collatz steps",d:"M",pr:3,
p:`Start from a positive whole number <code>n</code>. If it's even, halve it. If it's odd, make it <code>3n + 1</code>. Return how many steps it takes to reach 1.`,
sig:"collatz_steps(n)",T:[["collatz_steps(1)","0"],["collatz_steps(6)","8"],["collatz_steps(7)","16"],["collatz_steps(27)","111"]],
h:[`You don't know how many steps in advance, so use <code>while n != 1:</code>.`],
sol:R`def collatz_steps(n):
    steps = 0
    while n != 1:
        n = n // 2 if n % 2 == 0 else 3 * n + 1
        steps += 1
    return steps`,why:`A while loop with a counter. Use // so the number stays a whole number.`});
P({id:"lw8",tp:"warm",t:"Pascal's triangle row",d:"M",pr:3,
p:`Return row <code>k</code> of Pascal's triangle (row 0 is <code>[1]</code>). Each number is the sum of the two numbers above it.`,
sig:"pascal_row(k)",T:[["pascal_row(0)","[1]"],["pascal_row(1)","[1, 1]"],["pascal_row(4)","[1, 4, 6, 4, 1]"],["pascal_row(6)","[1, 6, 15, 20, 15, 6, 1]"]],
h:[`Build row by row. The new row is 1, then the sums of neighbours, then 1.`],
sol:R`def pascal_row(k):
    row = [1]
    for _ in range(k):
        row = [1] + [row[i] + row[i + 1] for i in range(len(row) - 1)] + [1]
    return row`,why:`Each row comes from the one before it. O(k²) time.`});
P({id:"lw9",tp:"warm",t:"Running sum",d:"E",pr:2,
p:`Return a new list where item <code>i</code> is the sum of <code>nums[0]</code> up to <code>nums[i]</code>.`,
sig:"running_sum(nums)",T:[["running_sum([1, 2, 3, 4])","[1, 3, 6, 10]"],["running_sum([])","[]"],["running_sum([5])","[5]"],["running_sum([3, -1, 2])","[3, 2, 4]"]],
h:[`Keep a running total and append it after each step.`],
sol:R`def running_sum(nums):
    out, total = [], 0
    for x in nums:
        total += x
        out.append(total)
    return out`,why:`The running note, saved at every step. This is called a prefix sum and comes back in Arrays & hashing.`});

// Arrays & hashing
P({id:"la1",tp:"arrays",t:"Seen it before? (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Return <code>True</code> if any value appears at least twice, otherwise <code>False</code>. Use a set as your "seen" notebook.`,
sig:"has_duplicate(nums)",T:[["has_duplicate([1, 2, 3, 1])","True"],["has_duplicate([1, 2, 3])","False"],["has_duplicate([])","False"],["has_duplicate([5, 5])","True"]],
st:R`def has_duplicate(nums):
    seen = ___
    for x in nums:
        if x in ___:
            return True
        seen.add(x)
    return False`,
h:[`An empty set is <code>set()</code>. (<code>{}</code> is an empty dict!)`],
sol:R`def has_duplicate(nums):
    seen = set()
    for x in nums:
        if x in seen:
            return True
        seen.add(x)
    return False`,why:`Check, then remember. O(n) time, O(n) space.`});
P({id:"la2",tp:"arrays",t:"Fix the pair finder",d:"E",pr:1,kind:"bug",
p:`Return the indices of the two different positions whose values add up to <code>target</code> (there's exactly one answer). The code works for the first test but not the others. Two lines are in the wrong order.`,
sig:"pair_indices(nums, target)",norm:"lambda v: sorted(v)",T:[["pair_indices([2, 7, 11, 15], 9)","[0, 1]"],["pair_indices([3, 2, 4], 6)","[1, 2]"],["pair_indices([3, 3], 6)","[0, 1]"],["pair_indices([1, 5, 9], 10)","[0, 2]"]],
st:R`def pair_indices(nums, target):
    seen = {}
    for i, x in enumerate(nums):
        seen[x] = i
        if target - x in seen:
            return [seen[target - x], i]
    return []`,
h:[`With [3, 2, 4] and target 6, what happens at the very first number?`,`A number must not pair with itself: look first, store after.`],
sol:R`def pair_indices(nums, target):
    seen = {}
    for i, x in enumerate(nums):
        if target - x in seen:
            return [seen[target - x], i]
        seen[x] = i
    return []`,why:`Storing first lets 3 find "itself" when target is 6. Check before you store.`});
P({id:"la3",tp:"arrays",t:"Most frequent value (fill the blanks)",d:"E",pr:2,kind:"fill",
p:`Return the value that appears most often. If there's a tie, return the smallest of the tied values.`,
sig:"most_frequent(nums)",T:[["most_frequent([1, 3, 3, 2, 1, 3])","3"],["most_frequent([4])","4"],["most_frequent([2, 1, 2, 1])","1"],["most_frequent([5, 5, 6])","5"]],
st:R`def most_frequent(nums):
    counts = {}
    for x in nums:
        counts[x] = counts.get(x, ___) + 1
    best = None
    for x, c in counts.items():
        if best is None or c > counts[best] or (c == counts[best] and x < best):
            best = ___
    return best`,
h:[`<code>get(x, 0)</code> means "the count, or 0 if x is new".`,`When a value wins, it becomes the new best.`],
sol:R`def most_frequent(nums):
    counts = {}
    for x in nums:
        counts[x] = counts.get(x, 0) + 1
    best = None
    for x, c in counts.items():
        if best is None or c > counts[best] or (c == counts[best] and x < best):
            best = x
    return best`,why:`Count in one pass, then pick the best in a second pass over the counts. O(n).`});
P({id:"la4",tp:"arrays",t:"Answer many range sums",d:"E",pr:2,kind:"build",
p:`<code>queries</code> is a list of <code>(i, j)</code> pairs. For each one, return the sum of <code>nums[i]</code> through <code>nums[j]</code> (both included). Build a prefix-sum list once so each query is one subtraction.`,
sig:"range_sums(nums, queries)",T:[["range_sums([1, 2, 3, 4], [(0, 1), (1, 3), (2, 2)])","[3, 9, 3]"],["range_sums([5], [(0, 0)])","[5]"],["range_sums([-1, 2, -3], [(0, 2), (1, 2)])","[-2, -1]"],["range_sums([], [])","[]"]],
h:[`Step 1: <code>prefix = [0]</code>, then append the running total.`,`Step 2: sum of i..j = <code>prefix[j + 1] - prefix[i]</code>.`],
sol:R`def range_sums(nums, queries):
    prefix = [0]
    for x in nums:
        prefix.append(prefix[-1] + x)
    return [prefix[j + 1] - prefix[i] for i, j in queries]`,why:`O(n) to build, then O(1) per query instead of O(n).`});
P({id:"la5",tp:"arrays",t:"Subarray sum equals K",d:"M",pr:2,lc:"subarray-sum-equals-k",
p:`Count how many contiguous subarrays (unbroken slices) add up to exactly <code>k</code>. Numbers can be negative.`,
sig:"subarray_sum(nums, k)",T:[["subarray_sum([1, 1, 1], 2)","2"],["subarray_sum([1, 2, 3], 3)","2"],["subarray_sum([1, -1, 0], 0)","3"],["subarray_sum([3], 3)","1"],["subarray_sum([], 0)","0"]],
h:[`A slice sums to k when <code>prefix_now - prefix_earlier == k</code>.`,`So ask: "how many earlier prefixes equal <code>prefix_now - k</code>?" Keep their counts in a dict, starting with <code>{0: 1}</code>.`],
sol:R`def subarray_sum(nums, k):
    count, total = 0, 0
    seen = {0: 1}               # prefix value -> how many times
    for x in nums:
        total += x
        count += seen.get(total - k, 0)
        seen[total] = seen.get(total, 0) + 1
    return count`,why:`Prefix sums + "have I seen the partner?" (Two Sum on prefixes). O(n) time and space.`});
P({id:"la6",tp:"arrays",t:"First missing positive",d:"H",pr:3,lc:"first-missing-positive",
p:`Return the smallest positive whole number (1, 2, 3…) that is <b>not</b> in the list.`,
sig:"first_missing_positive(nums)",T:[["first_missing_positive([1, 2, 0])","3"],["first_missing_positive([3, 4, -1, 1])","2"],["first_missing_positive([7, 8, 9, 11, 12])","1"],["first_missing_positive([1])","2"],["first_missing_positive([])","1"]],
h:[`A set makes "is 1 here? is 2 here?" instant.`,`Expert version: the answer is at most n + 1, so you can use the list itself as the notebook (O(1) extra space).`],
sol:R`def first_missing_positive(nums):
    seen = set(nums)
    i = 1
    while i in seen:
        i += 1
    return i`,why:`O(n) with a set. The in-place version swaps each value v into index v − 1, then scans for the first mismatch.`});
P({id:"la7",tp:"arrays",t:"Longest balanced 0/1 slice",d:"M",pr:3,lc:"contiguous-array",
p:`<code>nums</code> holds only 0s and 1s. Return the length of the longest contiguous slice with as many 0s as 1s.`,
sig:"longest_balanced(nums)",T:[["longest_balanced([0, 1])","2"],["longest_balanced([0, 1, 0])","2"],["longest_balanced([0, 0, 1, 0, 0, 0, 1, 1])","6"],["longest_balanced([])","0"],["longest_balanced([1, 1, 1])","0"]],
h:[`Turn every 0 into −1. Now "balanced" means "sums to 0".`,`If the same running total appears twice, the slice between them sums to 0. Remember the <b>first</b> index of each total.`],
sol:R`def longest_balanced(nums):
    first = {0: -1}
    total = best = 0
    for i, x in enumerate(nums):
        total += 1 if x == 1 else -1
        if total in first:
            best = max(best, i - first[total])
        else:
            first[total] = i
    return best`,why:`Prefix sums again, but the dict stores the earliest index to get the longest slice.`});

// Strings
P({id:"ls1",tp:"strings",t:"Title case (fill the blanks)",d:"E",pr:2,kind:"fill",
p:`Return the words of <code>s</code> with the first letter of each word in capitals and the rest in lowercase, joined by single spaces. Extra spaces disappear.`,
sig:"title_case(s)",T:[["title_case('hello world')","'Hello World'"],["title_case('  PYTHON is FUN ')","'Python Is Fun'"],["title_case('')","''"],["title_case('a')","'A'"]],
st:R`def title_case(s):
    words = s.___()
    out = []
    for w in words:
        out.append(w[0].upper() + w[1:].___())
    return " ".___(out)`,
h:[`<code>split()</code> with no argument splits on any run of spaces and drops empty pieces.`,`Then <code>lower()</code>, and finally <code>join</code> the pieces.`],
sol:R`def title_case(s):
    words = s.split()
    out = []
    for w in words:
        out.append(w[0].upper() + w[1:].lower())
    return " ".join(out)`,why:`split → change each piece → join. The most common string recipe.`});
P({id:"ls2",tp:"strings",t:"Fix the palindrome check",d:"E",pr:1,kind:"bug",
p:`A sentence is a palindrome if it reads the same backwards once you ignore case and everything that isn't a letter or digit. This version is too strict. Fix it.`,
sig:"is_clean_palindrome(s)",T:[["is_clean_palindrome('racecar')","True"],["is_clean_palindrome('Race car')","True"],["is_clean_palindrome('A man, a plan, a canal: Panama')","True"],["is_clean_palindrome('hello')","False"]],
st:R`def is_clean_palindrome(s):
    return s == s[::-1]`,
h:[`Clean first: keep <code>ch.lower()</code> for every <code>ch</code> where <code>ch.isalnum()</code>.`],
sol:R`def is_clean_palindrome(s):
    clean = [ch.lower() for ch in s if ch.isalnum()]
    return clean == clean[::-1]`,why:`Normalise the input first (case, punctuation), then compare. O(n) time and space.`});
P({id:"ls3",tp:"strings",t:"Secret code: Caesar shift (fill the blanks)",d:"E",pr:2,kind:"fill",
p:`Shift every lowercase letter forward by <code>k</code> places, wrapping from z back to a. Leave everything else as it is.`,
sig:"caesar(s, k)",T:[["caesar('abc', 1)","'bcd'"],["caesar('xyz', 3)","'abc'"],["caesar('hi there!', 13)","'uv gurer!'"],["caesar('', 5)","''"]],
st:R`def caesar(s, k):
    out = []
    for ch in s:
        if "a" <= ch <= "z":
            pos = ord(ch) - ord("a")          # a=0 ... z=25
            out.append(chr((pos + k) % ___ + ord("a")))
        else:
            out.append(ch)
    return "".___(out)`,
h:[`There are 26 letters, so wrap with % 26.`,`Glue the list back with "".join(...).`],
sol:R`def caesar(s, k):
    out = []
    for ch in s:
        if "a" <= ch <= "z":
            pos = ord(ch) - ord("a")
            out.append(chr((pos + k) % 26 + ord("a")))
        else:
            out.append(ch)
    return "".join(out)`,why:`ord/chr turn letters into numbers and back. % wraps around.`});
P({id:"ls4",tp:"strings",t:"Predict: slicing",d:"E",pr:2,kind:"trace",
p:`What does this print? Work it out by hand, then return it as a string.<pre>s = "interview"
print(s[2:5] + s[-1] + s[::4])</pre>`,
sig:"answer()",T:[["answer()","'terwirw'"]],
st:R`def answer():
    # write the indexes under the letters: i=0 n=1 t=2 ...
    return ___`,
h:[`s[2:5] is indexes 2, 3, 4.`,`s[::4] takes indexes 0, 4, 8.`],
sol:R`def answer():
    return "terwirw"`,why:`"ter" + "w" + "irw". Slices stop before the end index; a step of 4 jumps.`});
P({id:"ls5",tp:"strings",t:"Encode and decode a list of strings",d:"M",pr:3,lc:"encode-and-decode-strings",
p:`Write <code>encode(strs)</code>, which turns a list of strings into <b>one</b> string, and <code>decode(s)</code>, which turns it back. The strings can contain any character, including <code>#</code> and digits.`,
sig:"encode(strs)",T:[["decode(encode(['hello', 'world']))","['hello', 'world']"],["decode(encode(['', '#', '4#ab']))","['', '#', '4#ab']"],["decode(encode([]))","[]"],["decode(encode(['a b', '12#34']))","['a b', '12#34']"]],
st:R`def encode(strs):
    pass

def decode(s):
    pass`,
h:[`A separator alone fails, because the text could contain it.`,`Write each string's length first: <code>"5#hello5#world"</code>. Read the number up to #, then take exactly that many characters.`],
sol:R`def encode(strs):
    return "".join(f"{len(w)}#{w}" for w in strs)

def decode(s):
    out, i = [], 0
    while i < len(s):
        j = s.index("#", i)
        n = int(s[i:j])
        out.append(s[j + 1:j + 1 + n])
        i = j + 1 + n
    return out`,why:`Length-prefixing makes the format unambiguous whatever the content. O(total length).`});
P({id:"ls6",tp:"strings",t:"Text to number (simple atoi)",d:"M",pr:3,lc:"string-to-integer-atoi",
p:`Turn text into a whole number: skip leading spaces, read an optional + or −, then read digits until something else appears. No digits → 0. Clamp the result to the range −2³¹ … 2³¹ − 1.`,
sig:"my_atoi(s)",T:[["my_atoi('42')","42"],["my_atoi('   -42')","-42"],["my_atoi('4193 with words')","4193"],["my_atoi('words 987')","0"],["my_atoi('-91283472332')","-2147483648"],["my_atoi('+1')","1"],["my_atoi('')","0"]],
h:[`Use an index <code>i</code> and move it forward step by step: spaces, sign, digits.`,`Build the number with <code>n = n * 10 + int(ch)</code>.`],
sol:R`def my_atoi(s):
    i, n, sign = 0, 0, 1
    while i < len(s) and s[i] == " ":
        i += 1
    if i < len(s) and s[i] in "+-":
        sign = -1 if s[i] == "-" else 1
        i += 1
    while i < len(s) and s[i].isdigit():
        n = n * 10 + int(s[i])
        i += 1
    return max(-2**31, min(2**31 - 1, sign * n))`,why:`A tiny parser: walk an index through phases. Edge cases are the whole point here.`});

// Two pointers
P({id:"lt1",tp:"two",t:"Pair sum on a sorted list (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>nums</code> is sorted from small to big. Return <code>True</code> if two different positions add up to <code>target</code>. Use no extra memory.`,
sig:"has_pair_sum(nums, target)",T:[["has_pair_sum([1, 3, 4, 6, 8, 11], 10)","True"],["has_pair_sum([1, 2, 5], 10)","False"],["has_pair_sum([], 0)","False"],["has_pair_sum([-3, -1, 0, 2, 4], 1)","True"],["has_pair_sum([5, 5], 10)","True"]],
st:R`def has_pair_sum(nums, target):
    L, R = 0, len(nums) - 1
    while L < R:
        s = nums[L] + nums[R]
        if s == target:
            return True
        elif s < target:
            ___ += 1          # need a bigger sum
        else:
            ___ -= 1          # need a smaller sum
    return False`,
h:[`Which pointer makes the sum bigger when it moves?`],
sol:R`def has_pair_sum(nums, target):
    L, R = 0, len(nums) - 1
    while L < R:
        s = nums[L] + nums[R]
        if s == target:
            return True
        elif s < target:
            L += 1
        else:
            R -= 1
    return False`,why:`Too small → move L to a bigger number. Too big → move R to a smaller one. O(n) time, O(1) space.`});
P({id:"lt2",tp:"two",t:"Fix the closest pair",d:"M",pr:2,kind:"bug",
p:`<code>nums</code> is sorted. Return the sum of two numbers that is closest to <code>target</code>. The pointers move the wrong way. Fix it.`,
sig:"closest_pair_sum(nums, target)",T:[["closest_pair_sum([1, 3, 4, 7, 10], 15)","14"],["closest_pair_sum([1, 2], 5)","3"],["closest_pair_sum([-4, -1, 1, 2], 1)","1"],["closest_pair_sum([0, 0, 0], 1)","0"]],
st:R`def closest_pair_sum(nums, target):
    L, R = 0, len(nums) - 1
    best = nums[L] + nums[R]
    while L < R:
        s = nums[L] + nums[R]
        if abs(s - target) < abs(best - target):
            best = s
        if s < target:
            R -= 1
        else:
            L += 1
    return best`,
h:[`If the sum is too small, which move can make it bigger?`],
sol:R`def closest_pair_sum(nums, target):
    L, R = 0, len(nums) - 1
    best = nums[L] + nums[R]
    while L < R:
        s = nums[L] + nums[R]
        if abs(s - target) < abs(best - target):
            best = s
        if s < target:
            L += 1
        else:
            R -= 1
    return best`,why:`The direction rule is the whole algorithm: smaller sum → L moves right.`});
P({id:"lt3",tp:"two",t:"Common items of two sorted lists (fill the blanks)",d:"E",pr:2,kind:"fill",
p:`Both lists are sorted. Return the items they have in common, in order. Repeats count: <code>[1, 1, 2]</code> and <code>[1, 1]</code> share <code>[1, 1]</code>.`,
sig:"common_sorted(a, b)",T:[["common_sorted([1, 2, 4, 5], [2, 3, 5])","[2, 5]"],["common_sorted([], [1])","[]"],["common_sorted([1, 1, 2], [1, 1])","[1, 1]"],["common_sorted([1, 2], [3, 4])","[]"]],
st:R`def common_sorted(a, b):
    i = j = 0
    out = []
    while i < len(a) and j < len(b):
        if a[i] == b[j]:
            out.append(a[i])
            i += 1
            j += 1
        elif a[i] < b[j]:
            ___ += 1
        else:
            ___ += 1
    return out`,
h:[`Move the pointer that's on the smaller value: it can't match anything later in the other list.`],
sol:R`def common_sorted(a, b):
    i = j = 0
    out = []
    while i < len(a) and j < len(b):
        if a[i] == b[j]:
            out.append(a[i])
            i += 1
            j += 1
        elif a[i] < b[j]:
            i += 1
        else:
            j += 1
    return out`,why:`Two pointers, one per list, both moving forward. O(n + m), the same idea as merging.`});
P({id:"lt4",tp:"two",t:"Predict: reader and writer",d:"E",pr:2,kind:"trace",
p:`What does this print? Trace <code>w</code>, <code>r</code> and the list by hand, then return the same tuple <code>(w, nums)</code>.<pre>nums = [0, 1, 0, 3, 12]
w = 0
for r in range(len(nums)):
    if nums[r] != 0:
        nums[w], nums[r] = nums[r], nums[w]
        w += 1
print(w, nums)</pre>`,
sig:"answer()",T:[["answer()","(3, [1, 3, 12, 0, 0])"]],
st:R`def answer():
    return (___, ___)`,
h:[`Every non-zero is swapped to position w, then w moves on.`],
sol:R`def answer():
    return (3, [1, 3, 12, 0, 0])`,why:`This is "move zeroes": non-zeros keep their order at the front, zeros drift to the back.`});
P({id:"lt5",tp:"two",t:"3Sum closest",d:"M",pr:2,lc:"3sum-closest",
p:`Return the sum of three numbers (at different positions) that is closest to <code>target</code>. There's exactly one closest sum.`,
sig:"three_sum_closest(nums, target)",T:[["three_sum_closest([-1, 2, 1, -4], 1)","2"],["three_sum_closest([0, 0, 0], 1)","0"],["three_sum_closest([1, 1, 1, 0], -100)","2"],["three_sum_closest([1, 2, 4, 8, 16], 13)","13"]],
h:[`Sort. Fix the first number with a loop, then squeeze the rest with two pointers.`],
sol:R`def three_sum_closest(nums, target):
    nums = sorted(nums)
    best = nums[0] + nums[1] + nums[2]
    for i in range(len(nums) - 2):
        L, R = i + 1, len(nums) - 1
        while L < R:
            s = nums[i] + nums[L] + nums[R]
            if abs(s - target) < abs(best - target):
                best = s
            if s < target:
                L += 1
            elif s > target:
                R -= 1
            else:
                return s
    return best`,why:`Sort O(n log n), then n squeezes of O(n): O(n²) total.`});
P({id:"lt6",tp:"two",t:"Trapping rain water",d:"H",pr:3,lc:"trapping-rain-water",
p:`<code>height</code> gives the heights of walls 1 unit wide. After rain, how many units of water are trapped between them?`,
sig:"trap(height)",T:[["trap([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1])","6"],["trap([4, 2, 0, 3, 2, 5])","9"],["trap([])","0"],["trap([3])","0"],["trap([1, 2, 3])","0"]],
h:[`Water above a spot = min(tallest wall on its left, tallest on its right) − its height.`,`Two pointers: the side with the smaller "tallest so far" is the limit, so settle that side and move it inward.`],
sol:R`def trap(height):
    L, R = 0, len(height) - 1
    left_max = right_max = water = 0
    while L < R:
        if height[L] < height[R]:
            left_max = max(left_max, height[L])
            water += left_max - height[L]
            L += 1
        else:
            right_max = max(right_max, height[R])
            water += right_max - height[R]
            R -= 1
    return water`,why:`The lower side's max decides the water there, whatever lies in between. O(n) time, O(1) space.`});
P({id:"lt7",tp:"two",t:"Sort the colours (0s, 1s, 2s)",d:"M",pr:3,lc:"sort-colors",
p:`<code>nums</code> holds only 0, 1 and 2. Sort it <b>in place</b> in one pass without calling sort, and return it.`,
sig:"sort_colors(nums)",T:[["sort_colors([2, 0, 2, 1, 1, 0])","[0, 0, 1, 1, 2, 2]"],["sort_colors([2, 0, 1])","[0, 1, 2]"],["sort_colors([])","[]"],["sort_colors([1])","[1]"],["sort_colors([2, 2, 0])","[0, 2, 2]"]],
h:[`Three pointers: <code>low</code> (next spot for 0), <code>mid</code> (reader), <code>high</code> (next spot for 2).`,`When you swap a 2 to the back, don't move mid: the swapped-in value hasn't been checked yet.`],
sol:R`def sort_colors(nums):
    low, mid, high = 0, 0, len(nums) - 1
    while mid <= high:
        if nums[mid] == 0:
            nums[low], nums[mid] = nums[mid], nums[low]
            low += 1
            mid += 1
        elif nums[mid] == 1:
            mid += 1
        else:
            nums[mid], nums[high] = nums[high], nums[mid]
            high -= 1
    return nums`,why:`The Dutch national flag partition: one pass, O(1) space. It's the same partition idea inside quicksort.`});

// Sliding window
P({id:"lsw1",tp:"window",t:"Best k-day total (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Return the largest sum of any <code>k</code> neighbouring numbers. Slide the window instead of re-adding.`,
sig:"max_window_sum(nums, k)",T:[["max_window_sum([2, 1, 5, 1, 3, 2], 3)","9"],["max_window_sum([5], 1)","5"],["max_window_sum([1, 2, 3], 3)","6"],["max_window_sum([-1, -2, -3, -4], 2)","-3"]],
st:R`def max_window_sum(nums, k):
    total = sum(nums[:k])          # the first window
    best = total
    for R in range(k, len(nums)):
        total += nums[R] - nums[R - ___]   # one in, one out
        best = max(best, ___)
    return best`,
h:[`The number leaving is exactly k places behind the one entering.`],
sol:R`def max_window_sum(nums, k):
    total = sum(nums[:k])
    best = total
    for R in range(k, len(nums)):
        total += nums[R] - nums[R - k]
        best = max(best, total)
    return best`,why:`Each slide is O(1), so the whole thing is O(n) instead of O(n·k).`});
P({id:"lsw2",tp:"window",t:"Fix the moving averages",d:"E",pr:2,kind:"bug",
p:`Return the average of every window of size <code>k</code>, from left to right. The last window is always missing. Fix it.`,
sig:"window_averages(nums, k)",T:[["window_averages([1, 3, 2, 6, -1, 4, 1, 8, 2], 5)","[2.2, 2.8, 2.4, 3.6, 2.8]"],["window_averages([4, 4], 1)","[4.0, 4.0]"],["window_averages([1, 2, 3], 3)","[2.0]"]],
st:R`def window_averages(nums, k):
    out = []
    total = sum(nums[:k])
    out.append(total / k)
    for R in range(k, len(nums) - 1):
        total += nums[R] - nums[R - k]
        out.append(total / k)
    return out`,
h:[`range(a, b) stops <b>before</b> b. Which index should R reach last?`],
sol:R`def window_averages(nums, k):
    out = []
    total = sum(nums[:k])
    out.append(total / k)
    for R in range(k, len(nums)):
        total += nums[R] - nums[R - k]
        out.append(total / k)
    return out`,why:`A classic off-by-one: the window's right edge must reach len(nums) − 1, so the range ends at len(nums).`});
P({id:"lsw3",tp:"window",t:"Predict: best pair of neighbours",d:"E",pr:2,kind:"trace",
p:`What does this print?<pre>nums = [3, -1, 4, -2, 5]
k = 2
best = max(sum(nums[i:i + k]) for i in range(len(nums) - k + 1))
print(best)</pre>`,
sig:"answer()",T:[["answer()","3"]],
st:R`def answer():
    # list every window of 2 and its sum
    return ___`,
h:[`Windows: [3, −1], [−1, 4], [4, −2], [−2, 5].`],
sol:R`def answer():
    return 3`,why:`Sums 2, 3, 2, 3 → the best is 3. range(len − k + 1) is the number of windows.`});
P({id:"lsw4",tp:"window",t:"Longest slice with at most two kinds of letter",d:"M",pr:2,lc:"longest-substring-with-at-most-two-distinct-characters",
p:`Return the length of the longest substring that uses at most 2 different characters.`,
sig:"longest_two_distinct(s)",T:[["longest_two_distinct('eceba')","3"],["longest_two_distinct('ccaabbb')","5"],["longest_two_distinct('')","0"],["longest_two_distinct('a')","1"],["longest_two_distinct('abcabc')","2"]],
h:[`Keep counts of the letters in the window. While there are more than 2 kinds, shrink from the left (and delete a letter when its count hits 0).`],
sol:R`def longest_two_distinct(s):
    counts = {}
    L = best = 0
    for R, ch in enumerate(s):
        counts[ch] = counts.get(ch, 0) + 1
        while len(counts) > 2:
            counts[s[L]] -= 1
            if counts[s[L]] == 0:
                del counts[s[L]]
            L += 1
        best = max(best, R - L + 1)
    return best`,why:`A grow/shrink window with a count dict. Each letter enters and leaves once: O(n).`});
P({id:"lsw5",tp:"window",t:"Longest slice under a limit (fill the blanks)",d:"E",pr:2,kind:"fill",
p:`All numbers are ≥ 0. Return the length of the longest slice whose sum is at most <code>limit</code>.`,
sig:"longest_at_most(nums, limit)",T:[["longest_at_most([1, 2, 1, 0, 1, 1, 0], 4)","5"],["longest_at_most([3, 1, 2, 1], 3)","2"],["longest_at_most([5, 6], 4)","0"],["longest_at_most([], 3)","0"],["longest_at_most([1, 1, 1, 1], 10)","4"]],
st:R`def longest_at_most(nums, limit):
    L = total = best = 0
    for R in range(len(nums)):
        total += nums[R]              # grow on the right
        while total > limit:          # too much? shrink from the left
            total -= nums[___]
            L += 1
        best = max(best, R - L + ___)
    return best`,
h:[`The number leaving is the one at the left edge.`,`A window from L to R (both included) holds R − L + 1 numbers.`],
sol:R`def longest_at_most(nums, limit):
    L = total = best = 0
    for R in range(len(nums)):
        total += nums[R]
        while total > limit:
            total -= nums[L]
            L += 1
        best = max(best, R - L + 1)
    return best`,why:`Grow right, shrink left while invalid, record when valid. O(n).`});
P({id:"lsw6",tp:"window",t:"Sliding window maximum",d:"H",pr:3,lc:"sliding-window-maximum",
p:`Return the largest number in each window of size <code>k</code> as the window slides from left to right.`,
sig:"max_sliding_window(nums, k)",T:[["max_sliding_window([1, 3, -1, -3, 5, 3, 6, 7], 3)","[3, 3, 5, 5, 6, 7]"],["max_sliding_window([1], 1)","[1]"],["max_sliding_window([9, 8, 7, 6], 2)","[9, 8, 7]"],["max_sliding_window([1, 2, 3, 4], 4)","[4]"]],
h:[`Keep a deque of <b>indexes</b> whose values are decreasing. The front is always the max.`,`Before adding i, pop smaller values from the back (they can never be a max again). Pop the front if it has left the window.`],
sol:R`from collections import deque

def max_sliding_window(nums, k):
    dq, out = deque(), []
    for i, x in enumerate(nums):
        while dq and nums[dq[-1]] <= x:
            dq.pop()
        dq.append(i)
        if dq[0] <= i - k:
            dq.popleft()
        if i >= k - 1:
            out.append(nums[dq[0]])
    return out`,why:`A monotonic deque: each index is pushed and popped at most once, so O(n) instead of O(n·k).`});
P({id:"lsw7",tp:"window",t:"Minimum window substring",d:"H",pr:3,lc:"minimum-window-substring",
p:`Return the shortest substring of <code>s</code> that contains every character of <code>t</code> (repeats included). Return <code>""</code> if there's none.`,
sig:"min_window(s, t)",T:[["min_window('ADOBECODEBANC', 'ABC')","'BANC'"],["min_window('a', 'a')","'a'"],["min_window('a', 'aa')","''"],["min_window('ab', 'b')","'b'"]],
h:[`Count what you need. Track how many characters are still "missing".`,`Grow until nothing is missing, then shrink from the left as long as it stays complete, recording the best.`],
sol:R`from collections import Counter

def min_window(s, t):
    need = Counter(t)
    missing = len(t)
    L = 0
    best = (float("inf"), 0, 0)
    for R, ch in enumerate(s):
        if need[ch] > 0:
            missing -= 1
        need[ch] -= 1
        while missing == 0:
            if R - L + 1 < best[0]:
                best = (R - L + 1, L, R + 1)
            need[s[L]] += 1
            if need[s[L]] > 0:
                missing += 1
            L += 1
    return s[best[1]:best[2]] if best[0] != float("inf") else ""`,why:`The hardest standard window: grow to valid, shrink while valid. Still O(n + m).`});

// Stacks & queues
P({id:"lk1",tp:"stack",t:"An editor with undo (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Each operation is either <code>"type x"</code> (type one letter) or <code>"undo"</code> (remove the last typed letter, if there is one). Return the final text.`,
sig:"run_editor(ops)",T:[["run_editor(['type a', 'type b', 'undo', 'type c'])","'ac'"],["run_editor(['undo', 'type x'])","'x'"],["run_editor([])","''"],["run_editor(['type a', 'undo', 'undo'])","''"]],
st:R`def run_editor(ops):
    st = []
    for op in ops:
        if op == "undo":
            if ___:              # only undo when there's something to undo
                st.___()
        else:
            st.append(op[-1])    # "type a" → "a"
    return "".join(st)`,
h:[`An empty list is falsy, so <code>if st:</code> means "if the stack isn't empty".`,`Which list method removes the last item?`],
sol:R`def run_editor(ops):
    st = []
    for op in ops:
        if op == "undo":
            if st:
                st.pop()
        else:
            st.append(op[-1])
    return "".join(st)`,why:`Undo always removes the most recent thing: last in, first out. That's a stack.`});
P({id:"lk2",tp:"stack",t:"Fix the bracket checker",d:"E",pr:1,kind:"bug",
p:`Return True if every bracket in <code>s</code> is closed by the right kind, in the right order. This version says <code>"(("</code> is fine. Fix it.`,
sig:"balanced(s)",T:[["balanced('([]{})')","True"],["balanced('((')","False"],["balanced('(]')","False"],["balanced('')","True"],["balanced(')(')","False"],["balanced('{[()]}')","True"]],
st:R`def balanced(s):
    st = []
    pairs = {')': '(', ']': '[', '}': '{'}
    for ch in s:
        if ch in '([{':
            st.append(ch)
        elif not st or st.pop() != pairs[ch]:
            return False
    return True`,
h:[`After the loop, what if some openers are still waiting on the stack?`],
sol:R`def balanced(s):
    st = []
    pairs = {')': '(', ']': '[', '}': '{'}
    for ch in s:
        if ch in '([{':
            st.append(ch)
        elif not st or st.pop() != pairs[ch]:
            return False
    return not st`,why:`Two ways to fail: a closer with nothing to match (checked in the loop) and openers never closed (checked at the end).`});
P({id:"lk3",tp:"stack",t:"Predict: the monotonic stack",d:"E",pr:2,kind:"trace",
p:`What does this print?<pre>st = []
for x in [5, 2, 8, 1]:
    while st and st[-1] < x:
        st.pop()
    st.append(x)
print(st)</pre>`,
sig:"answer()",T:[["answer()","[8, 1]"]],
st:R`def answer():
    # write the stack after each number
    return ___`,
h:[`After 5: [5]. After 2: [5, 2]. What happens when 8 arrives?`],
sol:R`def answer():
    return [8, 1]`,why:`8 is bigger than 2 and 5, so both are popped. The stack always stays in decreasing order from bottom to top.`});
P({id:"lk4",tp:"stack",t:"Next greater number (fill the blanks)",d:"M",pr:2,kind:"fill",
p:`For each number, find the first <b>bigger</b> number to its right, or -1 if there isn't one.`,
sig:"next_greater(nums)",T:[["next_greater([2, 1, 2, 4, 3])","[4, 2, 4, -1, -1]"],["next_greater([])","[]"],["next_greater([5, 4, 3])","[-1, -1, -1]"],["next_greater([1, 2, 3])","[2, 3, -1]"]],
st:R`def next_greater(nums):
    ans = [-1] * len(nums)
    st = []                          # indexes still waiting for an answer
    for i, x in enumerate(nums):
        while st and nums[st[-1]] < x:
            ans[st.pop()] = ___      # x is the answer they waited for
        st.append(___)               # now i waits too
    return ans`,
h:[`The waiting index just found its bigger number. Which one is it?`,`We store indexes on the stack, not values.`],
sol:R`def next_greater(nums):
    ans = [-1] * len(nums)
    st = []
    for i, x in enumerate(nums):
        while st and nums[st[-1]] < x:
            ans[st.pop()] = x
        st.append(i)
    return ans`,why:`Each index is pushed once and popped once: O(n) instead of checking everything to the right, O(n²).`});
P({id:"lk5",tp:"stack",t:"Asteroid collision",d:"M",pr:2,lc:"asteroid-collision",
p:`Each number is an asteroid: its size is the absolute value, and its sign is its direction (+ right, − left). When a right-mover meets a left-mover, the smaller one explodes; equal sizes both explode. Return what's left.`,
sig:"asteroid_collision(rocks)",T:[["asteroid_collision([5, 10, -5])","[5, 10]"],["asteroid_collision([8, -8])","[]"],["asteroid_collision([10, 2, -5])","[10]"],["asteroid_collision([-2, -1, 1, 2])","[-2, -1, 1, 2]"],["asteroid_collision([1, -2, -2, -2])","[-2, -2, -2]"]],
h:[`Only a right-mover on top of the stack can hit a new left-mover.`,`Loop while the top is positive and the new rock is negative: compare sizes, pop or destroy the new rock.`],
sol:R`def asteroid_collision(rocks):
    st = []
    for r in rocks:
        alive = True
        while alive and r < 0 and st and st[-1] > 0:
            if st[-1] < -r:
                st.pop()            # top explodes, keep checking
            elif st[-1] == -r:
                st.pop()            # both explode
                alive = False
            else:
                alive = False       # new rock explodes
        if alive:
            st.append(r)
    return st`,why:`The stack holds survivors so far. Each rock is pushed and popped at most once: O(n).`});
P({id:"lk6",tp:"stack",t:"Recent pings (a queue)",d:"E",pr:2,
p:`<code>times</code> is a list of increasing ping times in milliseconds. For each ping, return how many pings happened in the last 3000 ms, including itself (times from <code>t - 3000</code> to <code>t</code>).`,
sig:"count_recent(times)",T:[["count_recent([1, 100, 3001, 3002])","[1, 2, 3, 3]"],["count_recent([])","[]"],["count_recent([5, 5000, 9000])","[1, 1, 1]"],["count_recent([0, 3000, 3001])","[1, 2, 2]"]],
h:[`Keep a deque of times. Add the new one at the back; drop old ones from the front while they're older than t − 3000.`],
sol:R`from collections import deque

def count_recent(times):
    q, out = deque(), []
    for t in times:
        q.append(t)
        while q[0] < t - 3000:
            q.popleft()
        out.append(len(q))
    return out`,why:`Oldest leaves first: first in, first out. That's a queue (and also a sliding window!).`});
P({id:"lk7",tp:"stack",t:"Fewest steps with +1 and ×2 (BFS)",d:"M",pr:2,
p:`Starting from <code>start</code>, each step you may add 1 or double the number. Return the fewest steps to reach <code>target</code>, or -1 if it can't be reached.`,
sig:"min_ops(start, target)",T:[["min_ops(2, 9)","3"],["min_ops(3, 3)","0"],["min_ops(1, 10)","4"],["min_ops(5, 8)","3"],["min_ops(4, 1)","-1"]],
h:[`Breadth-first search: a queue of (number, steps). The first time you pop the target, that's the fewest steps.`,`Numbers never shrink, so skip anything bigger than target. Keep a "seen" set.`],
sol:R`from collections import deque

def min_ops(start, target):
    q = deque([(start, 0)])
    seen = {start}
    while q:
        x, d = q.popleft()
        if x == target:
            return d
        for nx in (x + 1, x * 2):
            if nx <= target and nx not in seen:
                seen.add(nx)
                q.append((nx, d + 1))
    return -1`,why:`A queue explores everything 1 step away, then 2 steps, … so the first hit is the shortest. This is BFS, and it powers the Graphs topic.`});
P({id:"lk8",tp:"stack",t:"Largest rectangle in a histogram",d:"H",pr:3,lc:"largest-rectangle-in-histogram",
p:`Bars of width 1 have the given heights. Return the area of the largest rectangle that fits inside the bars.`,
sig:"largest_rectangle(heights)",T:[["largest_rectangle([2, 1, 5, 6, 2, 3])","10"],["largest_rectangle([2, 4])","4"],["largest_rectangle([])","0"],["largest_rectangle([1, 1, 1, 1])","4"],["largest_rectangle([6, 2, 5, 4, 5, 1, 6])","12"]],
h:[`For each bar, the rectangle using its full height stretches until a shorter bar on each side.`,`Keep a stack of indexes with increasing heights. When a shorter bar arrives, pop: the popped bar's rectangle ends here, and starts just after the new top of the stack.`,`Add a 0-height bar at the end to flush the stack.`],
sol:R`def largest_rectangle(heights):
    st, best = [], 0
    for i, h in enumerate(heights + [0]):
        while st and heights[st[-1]] >= h:
            top = heights[st.pop()]
            left = st[-1] + 1 if st else 0
            best = max(best, top * (i - left))
        st.append(i)
    return best`,why:`A monotonic increasing stack finds, for every bar, the nearest shorter bar on both sides in one pass: O(n).`});
P({id:"lk9",tp:"stack",t:"Basic calculator",d:"H",pr:3,lc:"basic-calculator",
p:`Evaluate a string with non-negative integers, <code>+</code>, <code>-</code>, brackets and spaces. A <code>-</code> may also appear right before a bracket, e.g. <code>"-(2+3)"</code>. Don't use <code>eval</code>.`,
sig:"calculate(s)",T:[["calculate('1 + 1')","2"],["calculate(' 2-1 + 2 ')","3"],["calculate('(1+(4+5+2)-3)+(6+8)')","23"],["calculate('-(2+3)')","-5"],["calculate('10 - (3 - (2 - 1))')","8"]],
h:[`Keep a running <code>total</code> and the current <code>sign</code>. Build multi-digit numbers digit by digit.`,`On "(", push (total, sign) and start fresh. On ")", finish the inner total, then pop: total = saved_total + saved_sign × inner.`],
sol:R`def calculate(s):
    total, sign, num = 0, 1, 0
    st = []
    for ch in s:
        if ch.isdigit():
            num = num * 10 + int(ch)
        elif ch in "+-":
            total += sign * num
            num = 0
            sign = 1 if ch == "+" else -1
        elif ch == "(":
            st.append((total, sign))
            total, sign = 0, 1
        elif ch == ")":
            total += sign * num
            num = 0
            prev_total, prev_sign = st.pop()
            total = prev_total + prev_sign * total
    return total + sign * num`,why:`The stack remembers "what I was in the middle of" before each bracket, exactly like the call stack remembers a paused function.`});
