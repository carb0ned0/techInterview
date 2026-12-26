// Practice for Python from zero (py.*): runnable problems (P with c: lesson id) and
// PRAC(lesson, {x: written exercises [title, task, worked answer], lc: LeetCode slugs}).

// ---------- py.start ----------
P({id:"py1",tp:"pyl",c:"py.start",t:"Greeting",d:"E",pr:2,p:`Return the string <code>"Hello, NAME!"</code> for the given name. If the name is empty, use <code>"World"</code>.`,
sig:"greet(name)",T:[["greet('Asha')","'Hello, Asha!'"],["greet('')","'Hello, World!'"],["greet('Bo')","'Hello, Bo!'"]],
h:[`An f-string builds text: <code>f"Hello, {name}!"</code>.`,`An empty string is "falsy": <code>name or "World"</code>.`],
sol:R`def greet(name):
    return f"Hello, {name or 'World'}!"`,why:`Return values instead of printing them: tests (and callers) can use a returned value.`,
w:["","Build the text with an f-string, and swap in a default when the name is empty.",["who = name if name else \"World\".","return f\"Hello, {who}!\"."],"Return the string; don't print it."]});
P({id:"py2",tp:"pyl",c:"py.start",t:"Seconds to a clock",d:"E",pr:2,p:`Turn a number of seconds into <code>"H:MM:SS"</code>. Minutes and seconds always have two digits.`,
sig:"clock(seconds)",T:[["clock(0)","'0:00:00'"],["clock(59)","'0:00:59'"],["clock(3661)","'1:01:01'"],["clock(86399)","'23:59:59'"]],
h:[`<code>//</code> divides and drops the remainder; <code>%</code> gives the remainder.`,`<code>f"{m:02d}"</code> pads to two digits.`],
sol:R`def clock(seconds):
    h = seconds // 3600
    m = seconds % 3600 // 60
    s = seconds % 60
    return f"{h}:{m:02d}:{s:02d}"`,why:`// and % split a number into units: the same trick turns cents into dollars or a flat index into (row, col).`,
w:["","Peel off the hours, then the minutes, then the seconds with integer division and remainder.",["h = seconds // 3600.","m = (seconds % 3600) // 60.","s = seconds % 60.","Format with :02d for two digits."],"Forgetting the zero padding gives 1:1:1 instead of 1:01:01."]});

// ---------- py.vars ----------
P({id:"py3",tp:"pyl",c:"py.vars",t:"Celsius to Fahrenheit",d:"E",pr:2,p:`Convert Celsius to Fahrenheit (F = C × 9 / 5 + 32), rounded to 1 decimal place.`,
sig:"to_f(c)",T:[["to_f(0)","32.0"],["to_f(100)","212.0"],["to_f(-40)","-40.0"],["to_f(36.6)","97.9"]],
h:[`<code>/</code> always gives a float in Python 3.`,`<code>round(x, 1)</code>.`],
sol:R`def to_f(c):
    return round(c * 9 / 5 + 32, 1)`,why:`Arithmetic order follows maths rules: * and / before +.`,
w:["","Apply the formula and round once at the end.",["f = c * 9 / 5 + 32.","return round(f, 1)."],"Round only the final answer, not the steps."]});
P({id:"py4",tp:"pyl",c:"py.vars",t:"Swap without a temp",d:"E",pr:3,p:`Return the pair <code>(a, b)</code> swapped, as a tuple, using Python's multiple assignment.`,
sig:"swap(a, b)",T:[["swap(1, 2)","(2, 1)"],["swap('x', 'y')","('y', 'x')"],["swap(0, 0)","(0, 0)"]],
h:[`<code>a, b = b, a</code> swaps in one line.`],
sol:R`def swap(a, b):
    a, b = b, a
    return a, b`,why:`The right side is built as a tuple first, then unpacked into the names on the left.`,
w:["","Python evaluates the whole right side first, so a, b = b, a needs no temporary variable.",["a, b = b, a.","return a, b."],""]});

// ---------- py.control ----------
P({id:"py5",tp:"pyl",c:"py.control",t:"Grade from a score",d:"E",pr:2,p:`Return a letter grade: 90+ → "A", 80+ → "B", 70+ → "C", 60+ → "D", otherwise "F". Scores outside 0–100 return "invalid".`,
sig:"grade(score)",T:[["grade(95)","'A'"],["grade(80)","'B'"],["grade(79)","'C'"],["grade(60)","'D'"],["grade(12)","'F'"],["grade(101)","'invalid'"],["grade(-1)","'invalid'"]],
h:[`Check the invalid range first.`,`Then test from the highest grade down with elif: the first true branch wins.`],
sol:R`def grade(score):
    if score < 0 or score > 100:
        return "invalid"
    if score >= 90:
        return "A"
    elif score >= 80:
        return "B"
    elif score >= 70:
        return "C"
    elif score >= 60:
        return "D"
    return "F"`,why:`Order matters in an if/elif chain: check the most specific (or strictest) condition first.`,
w:["","Reject bad input first, then check thresholds from highest to lowest so each elif only needs one comparison.",["If score < 0 or score > 100 → \"invalid\".","score ≥ 90 → A, elif ≥ 80 → B, and so on.","Fall through to \"F\"."],"Checking ≥ 60 first would give everyone above 60 a D."]});
P({id:"py6",tp:"pyl",c:"py.control",t:"Leap year",d:"E",pr:2,p:`A year is a leap year if it is divisible by 4, except years divisible by 100, unless they are also divisible by 400.`,
sig:"is_leap(year)",T:[["is_leap(2024)","True"],["is_leap(1900)","False"],["is_leap(2000)","True"],["is_leap(2023)","False"]],
h:[`Divisible by n means <code>year % n == 0</code>.`,`Combine with <code>and</code> / <code>or</code>.`],
sol:R`def is_leap(year):
    return year % 4 == 0 and (year % 100 != 0 or year % 400 == 0)`,why:`Turning a rule with exceptions into one boolean expression is a common interview warm-up.`,
w:["","Divisible by 4 AND (not divisible by 100 OR divisible by 400).",["return year % 4 == 0 and (year % 100 != 0 or year % 400 == 0)."],"Test 1900 (not leap) and 2000 (leap)."]});

// ---------- py.loops ----------
P({id:"py7",tp:"pyl",c:"py.loops",t:"FizzBuzz list",d:"E",pr:1,p:`Return a list for 1..n: "Fizz" for multiples of 3, "Buzz" for multiples of 5, "FizzBuzz" for both, otherwise the number as a string.`,
sig:"fizzbuzz(n)",T:[["fizzbuzz(5)","['1', '2', 'Fizz', '4', 'Buzz']"],["fizzbuzz(15)[-1]","'FizzBuzz'"],["fizzbuzz(0)","[]"],["len(fizzbuzz(30))","30"]],
h:[`<code>for i in range(1, n + 1)</code>.`,`Check "both" (divisible by 15) first.`],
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
    return out`,why:`The classic screening problem. It tests loops, modulo and the order of conditions.`,
w:["","Loop 1..n and pick the word with an if/elif chain, checking the combined case first.",["range(1, n + 1) includes n.","i % 15 == 0 → FizzBuzz; elif % 3 → Fizz; elif % 5 → Buzz; else str(i)."],"range(n) starts at 0 and stops at n − 1."]});
P({id:"py8",tp:"pyl",c:"py.loops",t:"Digits sum until one digit",d:"E",pr:2,p:`Keep adding the digits of n until a single digit remains. 38 → 3 + 8 = 11 → 1 + 1 = 2.`,
sig:"digital_root(n)",T:[["digital_root(38)","2"],["digital_root(0)","0"],["digital_root(9)","9"],["digital_root(99999)","9"]],
h:[`A while loop: while n ≥ 10.`,`Digits: <code>n % 10</code> is the last one, <code>n //= 10</code> drops it.`],
sol:R`def digital_root(n):
    while n >= 10:
        total = 0
        while n:
            total += n % 10
            n //= 10
        n = total
    return n`,why:`while is for "repeat until a condition changes"; for is for "do this for each item". (There's also a maths shortcut: 1 + (n − 1) % 9.)`,
w:["","An outer while repeats the summing; an inner while peels off digits.",["While n ≥ 10: total = 0.","Inner loop: total += n % 10; n //= 10.","n = total."],"0 must return 0."]});

// ---------- py.functions ----------
P({id:"py9",tp:"pyl",c:"py.functions",t:"Default arguments done right",d:"M",pr:1,p:`<code>add_item(item, bucket=None)</code> appends item to bucket and returns it. If no bucket is given, start a <b>new</b> empty list each call. (The tests call it twice without a bucket.)`,
sig:"add_item(item, bucket=None)",T:[["add_item(1)","[1]"],["(add_item(1), add_item(2))[1]","[2]"],["add_item(3, [1, 2])","[1, 2, 3]"]],
h:[`Never use a mutable default like <code>bucket=[]</code>: it's created once and shared by every call.`,`Use None as the default, then create the list inside.`],
sol:R`def add_item(item, bucket=None):
    if bucket is None:
        bucket = []
    bucket.append(item)
    return bucket`,why:`The mutable default argument trap is a favourite Python interview question.`,
w:["The obvious version, def add_item(item, bucket=[]), returns [1] then [1, 2]: the default list is shared.","Default values are evaluated once, when def runs. Use None as a marker and make a fresh list inside the function.",["If bucket is None: bucket = [].","Append and return."],"Use 'is None', not 'not bucket': an empty list passed in on purpose should still be used."]});
P({id:"py10",tp:"pyl",c:"py.functions",t:"Flexible sum",d:"E",pr:2,p:`<code>total(*nums, scale=1)</code> returns the sum of any number of arguments multiplied by scale.`,
sig:"total(*nums, scale=1)",T:[["total(1, 2, 3)","6"],["total()","0"],["total(1, 2, scale=10)","30"],["total(*[4, 5])","9"]],
h:[`<code>*nums</code> collects extra positional arguments into a tuple.`,`Arguments after *nums must be passed by name.`],
sol:R`def total(*nums, scale=1):
    return sum(nums) * scale`,why:`*args and keyword-only arguments make flexible, readable APIs.`,
w:["","*nums gathers all positional arguments into a tuple; scale becomes keyword-only.",["return sum(nums) * scale."],""]});

// ---------- py.lists ----------
P({id:"py11",tp:"pyl",c:"py.lists",t:"Rotate a list",d:"E",pr:2,p:`Return a new list rotated right by k places: [1, 2, 3, 4, 5], k = 2 → [4, 5, 1, 2, 3]. k can be larger than the length.`,
sig:"rotate(nums, k)",T:[["rotate([1, 2, 3, 4, 5], 2)","[4, 5, 1, 2, 3]"],["rotate([1, 2, 3], 3)","[1, 2, 3]"],["rotate([1, 2], 5)","[2, 1]"],["rotate([], 3)","[]"]],
h:[`Slicing: <code>nums[-k:] + nums[:-k]</code>.`,`Use k % len(nums), and handle the empty list.`],
sol:R`def rotate(nums, k):
    if not nums:
        return []
    k %= len(nums)
    return nums[-k:] + nums[:-k] if k else nums[:]`,why:`Slices make many list problems one-liners. Watch out: nums[-0:] is the whole list.`,
w:["Pop the last element and insert it at the front k times: O(n·k).","Rotating right by k moves the last k elements to the front. Two slices do it.",["If the list is empty, return [].","k %= len(nums).","Return nums[-k:] + nums[:-k] (when k is 0, a copy of nums)."],"nums[-0:] is the whole list, so k = 0 needs its own case."]});
P({id:"py12",tp:"pyl",c:"py.lists",t:"Chunk a list",d:"E",pr:2,p:`Split a list into chunks of size n (the last chunk may be shorter).`,
sig:"chunks(items, n)",T:[["chunks([1, 2, 3, 4, 5], 2)","[[1, 2], [3, 4], [5]]"],["chunks([], 3)","[]"],["chunks([1, 2, 3], 3)","[[1, 2, 3]]"]],
h:[`<code>range(0, len(items), n)</code> gives the start of each chunk.`],
sol:R`def chunks(items, n):
    return [items[i:i + n] for i in range(0, len(items), n)]`,why:`Batching (sending 100 records at a time) is everyday backend work.`,
w:["","Step through the start positions 0, n, 2n, … and slice from each.",["Return [items[i:i + n] for i in range(0, len(items), n)]."],"Slicing past the end is safe in Python: it just stops."]});

// ---------- py.dicts ----------
P({id:"py13",tp:"pyl",c:"py.dicts",t:"Invert a dictionary",d:"E",pr:2,p:`Return a dict mapping each value to a <b>sorted list</b> of the keys that had it.`,
sig:"invert(d)",T:[["invert({'a': 1, 'b': 2, 'c': 1})","{1: ['a', 'c'], 2: ['b']}"],["invert({})","{}"],["invert({'x': 'y'})","{'y': ['x']}"]],
h:[`<code>out.setdefault(v, []).append(k)</code>.`,`Sort each list at the end.`],
sol:R`def invert(d):
    out = {}
    for k, v in d.items():
        out.setdefault(v, []).append(k)
    for v in out:
        out[v].sort()
    return out`,why:`Values can repeat, so the inverse maps to lists. Grouping like this is everywhere in data code.`,
w:["","Values may repeat, so each value maps to a list of keys.",["Loop over d.items().","out.setdefault(v, []).append(k).","Sort each list."],"A plain out[v] = k would keep only the last key."]});
P({id:"py14",tp:"pyl",c:"py.dicts",t:"Common and unique",d:"E",pr:2,p:`Given two lists, return a tuple of three sorted lists: items in both, items only in the first, items only in the second (no duplicates).`,
sig:"compare(a, b)",T:[["compare([1, 2, 3], [2, 3, 4])","([2, 3], [1], [4])"],["compare([], [1])","([], [], [1])"],["compare([1, 1, 2], [1])","([1], [2], [])"]],
h:[`Sets: <code>&amp;</code> intersection, <code>-</code> difference.`],
sol:R`def compare(a, b):
    sa, sb = set(a), set(b)
    return sorted(sa & sb), sorted(sa - sb), sorted(sb - sa)`,why:`Set operations replace nested loops: O(n + m) instead of O(n × m).`,
w:["Nested loops comparing every pair: O(n × m).","Turn both into sets and use set algebra.",["sa, sb = set(a), set(b).","Both: sa & sb. Only a: sa − sb. Only b: sb − sa.","Sort each."],"Sets have no order, so sort before returning."]});

// ---------- py.strings ----------
P({id:"py15",tp:"pyl",c:"py.strings",t:"Title case a sentence",d:"E",pr:2,p:`Capitalise the first letter of each word and lower-case the rest. Words are separated by single spaces.`,
sig:"title_case(s)",T:[["title_case('hello world')","'Hello World'"],["title_case('pYTHON is FUN')","'Python Is Fun'"],["title_case('')","''"]],
h:[`<code>s.split(" ")</code>, then build each word with <code>w[:1].upper() + w[1:].lower()</code>.`],
sol:R`def title_case(s):
    return " ".join(w[:1].upper() + w[1:].lower() for w in s.split(" "))`,why:`Strings are immutable: you build new ones. w[:1] is safe on empty strings where w[0] would crash.`,
w:["","Split into words, rebuild each word, join them back.",["words = s.split(\" \").","Each word: w[:1].upper() + w[1:].lower().","\" \".join(...)."],"w[0] crashes on an empty word; w[:1] doesn't."]});
P({id:"py16",tp:"pyl",c:"py.strings",t:"Run-length encoding",d:"M",pr:2,p:`Compress runs of the same character: "aaabcc" → "a3b1c2".`,
sig:"rle(s)",T:[["rle('aaabcc')","'a3b1c2'"],["rle('')","''"],["rle('abc')","'a1b1c1'"],["rle('zzzzzzzzzzzz')","'z12'"]],
h:[`Walk the string, counting while the character stays the same.`,`Collect pieces in a list and join at the end.`],
sol:R`def rle(s):
    out, i = [], 0
    while i < len(s):
        j = i
        while j < len(s) and s[j] == s[i]:
            j += 1
        out.append(s[i] + str(j - i))
        i = j
    return "".join(out)`,why:`Building a list then join() is O(n); repeated += on a string can be O(n²).`,
w:["","Find each run with two indexes: i marks the start, j walks to the end of the run.",["i = 0.","j = i; advance j while s[j] == s[i].","Append s[i] + str(j − i); set i = j.","Join the pieces."],"Counts can have more than one digit (z12)."]});

// ---------- py.comprehension ----------
P({id:"py17",tp:"pyl",c:"py.comprehension",t:"Squares of odds",d:"E",pr:2,p:`Return the squares of the odd numbers in the list, in order. Use a list comprehension.`,
sig:"odd_squares(nums)",T:[["odd_squares([1, 2, 3, 4, 5])","[1, 9, 25]"],["odd_squares([])","[]"],["odd_squares([2, 4])","[]"],["odd_squares([-3])","[9]"]],
h:[`<code>[expression for x in nums if condition]</code>.`],
sol:R`def odd_squares(nums):
    return [x * x for x in nums if x % 2]`,why:`A comprehension = map + filter in one readable line.`,
w:["","A comprehension maps (x * x) and filters (x is odd) in one line.",["return [x * x for x in nums if x % 2]."],"−3 % 2 is 1 in Python, so negatives work."]});
P({id:"py18",tp:"pyl",c:"py.comprehension",t:"Word lengths dict",d:"E",pr:2,p:`Return a dict mapping each distinct word (lower-cased) to its length, using a dict comprehension.`,
sig:"word_lengths(text)",T:[["word_lengths('Hi there hi')","{'hi': 2, 'there': 5}"],["word_lengths('')","{}"],["word_lengths('A bb CCC')","{'a': 1, 'bb': 2, 'ccc': 3}"]],
h:[`<code>{key: value for w in ...}</code>.`],
sol:R`def word_lengths(text):
    return {w.lower(): len(w) for w in text.split()}`,why:`Dict and set comprehensions follow the same pattern as list comprehensions.`,
w:["","A dict comprehension builds key: value pairs from each word.",["return {w.lower(): len(w) for w in text.split()}."],"Duplicate keys simply overwrite, which is fine here."]});
P({id:"py19",tp:"pyl",c:"py.comprehension",t:"Flatten a grid",d:"E",pr:3,p:`Flatten a list of lists into one list, row by row, with a nested comprehension.`,
sig:"flatten(grid)",T:[["flatten([[1, 2], [3], [4, 5]])","[1, 2, 3, 4, 5]"],["flatten([])","[]"],["flatten([[], [1]])","[1]"]],
h:[`Nested loops go in the same order as normal for-loops: <code>[x for row in grid for x in row]</code>.`],
sol:R`def flatten(grid):
    return [x for row in grid for x in row]`,why:`Read nested comprehensions left to right, exactly like nested for-loops.`,
w:["","Two for-clauses in a comprehension, in the same order as nested loops.",["return [x for row in grid for x in row]."],"Writing 'for x in row for row in grid' fails: row isn't defined yet."]});

// ---------- py.errors ----------
P({id:"py20",tp:"pyl",c:"py.errors",t:"Safe integer parse",d:"E",pr:1,p:`Return <code>int(text)</code>, or the default if the text isn't a valid integer. Only catch the error that can actually happen.`,
sig:"to_int(text, default=0)",T:[["to_int('42')","42"],["to_int('4x2')","0"],["to_int('', -1)","-1"],["to_int(' 7 ')","7"]],
h:[`<code>int()</code> raises ValueError for bad text.`,`Catch <code>ValueError</code> specifically, not every exception.`],
sol:R`def to_int(text, default=0):
    try:
        return int(text)
    except ValueError:
        return default`,why:`A bare except hides real bugs (even typos). Catch the specific exception you expect.`,
w:["","Try the conversion and catch only ValueError.",["try: return int(text).","except ValueError: return default."],"A bare except: would also swallow bugs like a NameError."]});
P({id:"py21",tp:"pyl",c:"py.errors",t:"Validate an order",d:"M",pr:2,p:`<code>validate(order)</code> raises <code>ValueError</code> with the message <code>"quantity must be a positive integer"</code> if quantity isn't an int above 0, or <code>"price cannot be negative"</code> if price is below 0 (check quantity first); otherwise returns the total (quantity × price). <code>check(order)</code> is provided by the tests and returns the error message or the total.`,
sig:"validate(order)",
setup:R`def check(order):
    try:
        return validate(order)
    except ValueError as e:
        return "error: " + str(e)`,
T:[["check({'quantity': 2, 'price': 5})","10"],["check({'quantity': 0, 'price': 5})","'error: quantity must be a positive integer'"],["check({'quantity': 1, 'price': -1})","'error: price cannot be negative'"],["check({'quantity': 1.5, 'price': 1})","'error: quantity must be a positive integer'"]],
h:[`<code>raise ValueError("quantity must be a positive integer")</code>.`,`<code>isinstance(q, int)</code> checks the type.`],
sol:R`def validate(order):
    q, p = order["quantity"], order["price"]
    if not isinstance(q, int) or q <= 0:
        raise ValueError("quantity must be a positive integer")
    if p < 0:
        raise ValueError("price cannot be negative")
    return q * p`,why:`Fail fast with a clear message at the boundary; callers decide how to handle it.`,
w:["","Check each rule in turn and raise ValueError with a clear message on the first failure.",["q, p = order['quantity'], order['price'].","If not isinstance(q, int) or q ≤ 0: raise ValueError(...).","If p < 0: raise ValueError(...).","Return q * p."],"The messages must match exactly; tests compare text."]});
