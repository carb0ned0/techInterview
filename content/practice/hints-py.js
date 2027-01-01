// Python from zero: each lesson's exercise (fill the blanks / fix the bug) and constraints for some of the lessons'
// existing problems. The hints are in content/hints/.
{
// ---------- exercises (one per lesson, shown inline in Learn) ----------
P({id:"xa12",tp:"pyl",c:"py.start",t:"Functions that return (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Three small functions that <b>return</b> their results (nothing is printed). <code>greet(name)</code> gives <code>"Hello, NAME!"</code>, or <code>"Hello, World!"</code> for an empty name. <code>line_total(price, qty)</code> is price × quantity rounded to 2 decimals. <code>describe(name, price, qty)</code> builds a receipt line like <code>"tea x2 = 5.0"</code> using <code>line_total</code>. Fill the blanks.`,
sig:"greet(name) / line_total(price, qty) / describe(name, price, qty)",
st:R`def greet(name):
    if name == "":
        name = ___
    return "Hello, " + name + ___

def line_total(price, qty):
    return round(price * qty, ___)

def describe(name, price, qty):
    return f"{name} x{qty} = {___}"`,
T:[["greet('Ana')","'Hello, Ana!'"],["greet('')","'Hello, World!'"],["line_total(2.5, 2)","5.0"],["line_total(0.1, 3)","0.3"],["describe('tea', 2.5, 2)","'tea x2 = 5.0'"],["describe('bun', 1.2, 3)","'bun x3 = 3.6'"]],
h:["What name should an empty string be replaced with?","The greeting ends with a punctuation mark.","Reuse the function you already wrote."],
sol:R`def greet(name):
    if name == "":
        name = "World"
    return "Hello, " + name + "!"

def line_total(price, qty):
    return round(price * qty, 2)

def describe(name, price, qty):
    return f"{name} x{qty} = {line_total(price, qty)}"`,
why:`Each function returns its result so other code (and the tests) can use it. <code>describe</code> reuses <code>line_total</code> instead of repeating the calculation: that's what functions are for.`,
w:["Print the results inside each function.","Return values, and build bigger functions from smaller ones.",["greet: default for empty, then join the parts","line_total: multiply, round to 2","describe: f-string that calls line_total"],"Using print instead of return, so the caller receives None."]});

P({id:"xa13",tp:"pyl",c:"py.vars",t:"Division, remainders and floats (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>split_bill(total_pence, people)</code> returns <code>(pence each, pence left over)</code> as whole numbers. <code>clock(seconds)</code> returns <code>"H:MM:SS"</code>. <code>close_enough(a, b)</code> compares two floats safely: they count as equal if they differ by less than <code>1e-9</code>. Fill the blanks.`,
sig:"split_bill(total_pence, people) / clock(seconds) / close_enough(a, b)",
st:R`def split_bill(total_pence, people):
    return (total_pence ___ people, total_pence ___ people)

def clock(seconds):
    h = seconds // 3600
    m = seconds % 3600 // ___
    s = seconds ___ 60
    return f"{h}:{m:02d}:{s:02d}"

def close_enough(a, b):
    return abs(a - b) < ___`,
T:[["split_bill(700, 2)","(350, 0)"],["split_bill(1000, 3)","(333, 1)"],["clock(3725)","'1:02:05'"],["clock(59)","'0:00:59'"],["close_enough(0.1 + 0.2, 0.3)","True"],["close_enough(0.1, 0.2)","False"]],
h:["Whole-number division and its remainder are two different operators.","There are 60 seconds in a minute.","Use the tolerance given in the problem."],
sol:R`def split_bill(total_pence, people):
    return (total_pence // people, total_pence % people)

def clock(seconds):
    h = seconds // 3600
    m = seconds % 3600 // 60
    s = seconds % 60
    return f"{h}:{m:02d}:{s:02d}"

def close_enough(a, b):
    return abs(a - b) < 1e-9`,
why:`<code>//</code> and <code>%</code> always come as a pair: how many whole groups, and what's left. Floats can't represent 0.1 exactly, so equality checks need a tolerance.`,
w:["Use / everywhere and compare floats with ==.","Floor division plus remainder for whole numbers; a tolerance for floats.",["Share = total // people, rest = total % people","Minutes = (seconds % 3600) // 60","Seconds = seconds % 60","Floats: abs(a − b) < 1e-9"],"Using / for the bill, which gives 333.333… instead of whole pence."]});

P({id:"xa14",tp:"pyl",c:"py.control",t:"Speeding fines and the weekend (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`<code>fine(speed, limit)</code> should give 0 if you're not over the limit, 100 for up to 10 km/h over, 200 for up to 20 over, and 500 for more. <code>is_weekend(day)</code> should be True only for <code>"Sat"</code> and <code>"Sun"</code>. There are <b>two bugs</b>.`,
sig:"fine(speed, limit) / is_weekend(day)",
st:R`def fine(speed, limit):
    over = speed - limit
    if over <= 20:
        return 200
    elif over <= 10:
        return 100
    elif over <= 0:
        return 0
    return 500

def is_weekend(day):
    return day == "Sat" or "Sun"`,
T:[["fine(50, 50)","0"],["fine(45, 50)","0"],["fine(58, 50)","100"],["fine(65, 50)","200"],["fine(90, 50)","500"],["is_weekend('Sun')","True"],["is_weekend('Mon')","False"]],
h:["Only the first true branch runs: which check catches 5 km/h over?","What does <code>or \"Sun\"</code> evaluate to on its own?"],
sol:R`def fine(speed, limit):
    over = speed - limit
    if over <= 0:
        return 0
    elif over <= 10:
        return 100
    elif over <= 20:
        return 200
    return 500

def is_weekend(day):
    return day in ("Sat", "Sun")`,
why:`Both bugs are about how Python reads conditions: an if / elif chain stops at the first true test, and <code>or</code> joins two separate conditions, not two possible values.`,
w:["Write the bands in any order and trust Python to pick the best one.","Order checks from narrowest to broadest, and compare against each value explicitly.",["≤ 0 → 0","≤ 10 → 100","≤ 20 → 200","else 500","day in (\"Sat\", \"Sun\")"],"Writing x == a or b, which is always true."]});

P({id:"xa15",tp:"pyl",c:"py.loops",t:"Loops that count, total and stop (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>stats(nums)</code> returns <code>(smallest, largest, mean rounded to 2)</code> in one loop, or None for an empty list. <code>digital_root(n)</code> keeps adding the digits of n until one digit is left (38 → 11 → 2). <code>countdown(n)</code> returns <code>[n, n − 1, …, 1]</code>. Fill the blanks.`,
sig:"stats(nums) / digital_root(n) / countdown(n)",
st:R`def stats(nums):
    if not nums:
        return None
    lo = hi = nums[___]
    total = 0
    for x in nums:
        if x < lo:
            lo = x
        if x > hi:
            hi = x
        total += ___
    return (lo, hi, round(total / len(nums), 2))

def digital_root(n):
    while n >= ___:
        total = 0
        while n > 0:
            total += n % 10
            n //= 10
        n = ___
    return n

def countdown(n):
    return list(range(n, ___, -1))`,
T:[["stats([3, 1, 4, 1, 5])","(1, 5, 2.8)"],["stats([])","None"],["stats([-2])","(-2, -2, -2.0)"],["digital_root(38)","2"],["digital_root(7)","7"],["countdown(3)","[3, 2, 1]"],["countdown(0)","[]"]],
h:["Start the smallest and largest at a real item.","The outer loop stops at a single digit.","range stops before its stop value."],
sol:R`def stats(nums):
    if not nums:
        return None
    lo = hi = nums[0]
    total = 0
    for x in nums:
        if x < lo:
            lo = x
        if x > hi:
            hi = x
        total += x
    return (lo, hi, round(total / len(nums), 2))

def digital_root(n):
    while n >= 10:
        total = 0
        while n > 0:
            total += n % 10
            n //= 10
        n = total
    return n

def countdown(n):
    return list(range(n, 0, -1))`,
why:`A for loop with running values covers most "go through the list once" problems; a while loop fits "repeat until"; and range's excluded stop is the usual source of off-by-one errors.`,
w:["Call min, max and sum separately and guess the range.","One for loop updating three trackers; a while loop that repeats until one digit remains.",["lo = hi = nums[0]","Update lo, hi and total for each x","While n ≥ 10: replace n with its digit sum","range(n, 0, −1) counts down to 1"],"Starting lo and hi at 0, which is wrong for all-positive or all-negative lists."]});

P({id:"xa16",tp:"pyl",c:"py.functions",t:"Defaults, returns and functions that make functions (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`<code>add_tag(tag, tags=None)</code> should add a tag to the list it's given, or to a <b>new</b> list when none is given. <code>calc("3 + 4")</code> should return the result using <code>apply</code>. <code>multiplier(k)</code> should return a <b>function</b> that multiplies its argument by k. There are <b>three bugs</b>.`,
sig:"add_tag(tag, tags=None) / calc(expr) / multiplier(k)",
st:R`def add_tag(tag, tags=[]):
    tags.append(tag)
    return tags

def apply(op, a, b):
    if op == "+": return a + b
    if op == "-": return a - b
    if op == "*": return a * b
    if op == "/": return a / b if b != 0 else None
    return None

def calc(expr):
    a, op, b = expr.split()
    apply(op, float(a), float(b))

def multiplier(k):
    def times(x):
        return x * k
    return times()`,
T:[["add_tag('a')","['a']"],["add_tag('b')","['b']"],["add_tag('c', ['x'])","['x', 'c']"],["calc('3 + 4')","7.0"],["calc('6 / 4')","1.5"],["multiplier(3)(5)","15"],["apply('%', 1, 2) is None","True"]],
h:["Call add_tag twice without a list: what does the second call return?","Does calc hand anything back?","Should multiplier return the function or the result of calling it?"],
sol:R`def add_tag(tag, tags=None):
    if tags is None:
        tags = []
    tags.append(tag)
    return tags

def apply(op, a, b):
    if op == "+": return a + b
    if op == "-": return a - b
    if op == "*": return a * b
    if op == "/": return a / b if b != 0 else None
    return None

def calc(expr):
    a, op, b = expr.split()
    return apply(op, float(a), float(b))

def multiplier(k):
    def times(x):
        return x * k
    return times`,
why:`Three function basics in one place: defaults are evaluated once, a result must be returned to be used, and a function name without brackets is the function itself, which you can return and call later.`,
w:["Assume a default [] is fresh for every call.","Use None as the default marker, always return results, and return functions without calling them.",["tags=None, then create [] inside","return apply(...)","return times (no brackets)"],"The shared mutable default, which leaks data between calls."]});

// ---------- constraints for the lessons' existing problems ----------
// py.start
PX("py2",{cons:["0 ≤ seconds < 10⁷"]});
PX("lp1",{cons:["0 ≤ amount ≤ 10⁶"]});
PX("lp2",{cons:["0 ≤ len(items) ≤ 100"]});
// py.vars
PX("lp3",{cons:["0 ≤ seconds < 10⁷"]});
PX("lp4",{cons:["1 ≤ len(a), len(b) ≤ 10⁴","No leading zeros except for \"0\""]});
// py.control
PX("py5",{cons:["score is an int"]});
PX("lp5",{cons:["year ≥ 1"]});
PX("lp6",{cons:["0 ≤ income ≤ 10⁹"]});
// py.loops
PX("py7",{cons:["0 ≤ n ≤ 10⁴"]});
PX("py8",{cons:["0 ≤ n ≤ 10¹⁸"]});
PX("lp7",{cons:["0 ≤ n ≤ 10⁴","Divisors are positive"]});
PX("lp8",{cons:["Up to 100 × 100"]});

// ---------- exercises, lessons 6-10 ----------
P({id:"xa17",tp:"pyl",c:"py.lists",t:"Grids, slices and sorted copies (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`<code>make_grid(rows, cols, fill)</code> should build a grid whose rows are <b>independent</b> lists (<code>set_cell</code>, which is correct, changes one cell). <code>last_n(a, n)</code> should return the last n items (an empty list when n is 0). <code>sorted_copy(a)</code> should return a sorted <b>new</b> list and leave <code>a</code> alone. There are <b>three bugs</b>.`,
sig:"make_grid(rows, cols, fill) / last_n(a, n) / sorted_copy(a)",
st:R`def make_grid(rows, cols, fill):
    return [[fill] * cols] * rows

def set_cell(grid, r, c, value):
    grid[r][c] = value
    return grid

def last_n(a, n):
    return a[-n:]

def sorted_copy(a):
    return a.sort()`,
T:[["set_cell(make_grid(2, 2, 0), 0, 0, 9)","[[9, 0], [0, 0]]"],["make_grid(1, 3, '.')","[['.', '.', '.']]"],["last_n([1, 2, 3, 4], 2)","[3, 4]"],["last_n([1, 2, 3], 0)","[]"],["sorted_copy([3, 1, 2])","[1, 2, 3]"],["(lambda a: (sorted_copy(a), a)[1])([3, 1, 2])","[3, 1, 2]"]],
h:["Set one cell in a fresh grid: how many rows change?","What is <code>-0</code>, and what does <code>a[0:]</code> give?","What does <code>list.sort()</code> return?"],
sol:R`def make_grid(rows, cols, fill):
    return [[fill] * cols for _ in range(rows)]

def set_cell(grid, r, c, value):
    grid[r][c] = value
    return grid

def last_n(a, n):
    return a[len(a) - n:]

def sorted_copy(a):
    return sorted(a)`,
why:`Three list traps that catch everyone once: repeated rows share one object, <code>-0</code> is just 0 so a negative slice can grab the whole list, and in-place methods like <code>sort</code> return None.`,
w:["Write the grid as [[fill] * cols] * rows because it looks right when printed.","Make every row a new object, compute slice starts from the length, and use functions that return new lists when the caller's list must stay unchanged.",["a comprehension builds independent rows","slice from len(a) - n","sorted(a) instead of a.sort()"],"Checking the grid only by printing it: the shared rows look identical until you change one."]});

P({id:"xa18",tp:"pyl",c:"py.dicts",t:"Counting, sharing and seen-sets (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>count(items)</code> returns a dict item → how many times it appears. <code>most_common(items)</code> returns the item with the highest count (None for an empty list). <code>shared(a, b)</code> returns the sorted values found in both lists, without repeats. <code>has_pair(nums, target)</code> says whether two different positions add up to target, in one pass. Fill the blanks.`,
sig:"count(items) / most_common(items) / shared(a, b) / has_pair(nums, target)",
st:R`def count(items):
    counts = {}
    for x in items:
        counts[x] = counts.___(x, 0) + 1
    return counts

def most_common(items):
    counts = count(items)
    return max(counts, key=counts.___) if counts else None

def shared(a, b):
    return sorted(set(a) ___ set(b))

def has_pair(nums, target):
    seen = ___
    for x in nums:
        if target - x in seen:
            return True
        seen.add(x)
    return False`,
T:[["count('abca')","{'a': 2, 'b': 1, 'c': 1}"],["most_common([3, 1, 3, 2])","3"],["most_common([])","None"],["shared([1, 2, 3, 2], [2, 3, 4])","[2, 3]"],["has_pair([2, 7, 11], 9)","True"],["has_pair([1, 2], 5)","False"],["has_pair([3], 6)","False"]],
h:["Which dict method reads a key but gives a default when it's missing?","<code>max</code> needs a function that turns a key into its count.","Which set operator keeps only what's in both?"],
sol:R`def count(items):
    counts = {}
    for x in items:
        counts[x] = counts.get(x, 0) + 1
    return counts

def most_common(items):
    counts = count(items)
    return max(counts, key=counts.get) if counts else None

def shared(a, b):
    return sorted(set(a) & set(b))

def has_pair(nums, target):
    seen = set()
    for x in nums:
        if target - x in seen:
            return True
        seen.add(x)
    return False`,
why:`Counting with get, picking the top key with <code>max(d, key=d.get)</code>, set intersection, and a "seen" set that turns a pair search from O(n²) into one O(n) pass: four dict and set moves you'll use constantly.`,
w:["Search the list again for every item (list.count, or a double loop).","Remember what you've seen in a dict or set, so each check is O(1).",["counts.get(x, 0) + 1","max(counts, key=counts.get)","set(a) & set(b)","seen = set(), checked before adding"],"Writing seen = {}: that's an empty dict, not a set, and it has no add method."]});

P({id:"xa19",tp:"pyl",c:"py.strings",t:"Clean names, initials and a letter shift (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`<code>normalise(name)</code> should trim the ends, squeeze inner runs of spaces to one, and title-case the words. <code>initials(name)</code> should return the uppercase first letters of the words. <code>shift(word, k)</code> should move each lowercase letter k places along the alphabet, wrapping from z back to a. There are <b>three bugs</b>.`,
sig:"normalise(name) / initials(name) / shift(word, k)",
st:R`def normalise(name):
    return " ".join(name.split(" ")).title()

def initials(name):
    return "".join(w[0] for w in name.split()).upper

def shift(word, k):
    return "".join(chr(ord(ch) + k) for ch in word)`,
T:[["normalise('  ada   LOVELACE ')","'Ada Lovelace'"],["normalise('grace hopper')","'Grace Hopper'"],["initials('ada lovelace')","'AL'"],["initials('alan mathison turing')","'AMT'"],["shift('abc', 1)","'bcd'"],["shift('xyz', 3)","'abc'"],["shift('hello', 26)","'hello'"]],
h:["What does <code>\"a  b\".split(\" \")</code> give?","Is <code>upper</code> being called?","What comes after z in the character table?"],
sol:R`def normalise(name):
    return " ".join(name.split()).title()

def initials(name):
    return "".join(w[0] for w in name.split()).upper()

def shift(word, k):
    return "".join(chr((ord(ch) - ord("a") + k) % 26 + ord("a")) for ch in word)`,
why:`<code>split()</code> versus <code>split(\" \")</code>, a method used without calling it, and the <code>ord</code>/<code>chr</code>/<code>% 26</code> wrap are three of the most common string slips.`,
w:["Split on \" \" and add k straight to the character code.","Let split() handle messy whitespace, call every method you mean to run, and wrap letters with % 26 after shifting them to 0–25.",["name.split() with no argument",".upper() with brackets","(ord(ch) - ord('a') + k) % 26 + ord('a')"],"Testing only tidy input: the bugs show up with double spaces and letters near z."]});

P({id:"xa20",tp:"pyl",c:"py.comprehension",t:"Filters, choices and nested loops (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Five one-liners. <code>long_words(words, n)</code>: the words longer than n, in uppercase. <code>labels(nums)</code>: "even" or "odd" for every number. <code>pairs(a, b)</code>: every (x, y) with x from a and y from b, x changing slowest. <code>index_of(words)</code>: a dict word → its last position. <code>total_len(words)</code>: the total length of all the words, without building a list. Fill the blanks.`,
sig:"long_words(words, n) / labels(nums) / pairs(a, b) / index_of(words) / total_len(words)",
st:R`def long_words(words, n):
    return [w.upper() for w in words ___ len(w) > n]

def labels(nums):
    return ["even" ___ x % 2 == 0 else "odd" for x in nums]

def pairs(a, b):
    return [(x, y) for x in a for y ___ b]

def index_of(words):
    return {w: i for i, w in ___(words)}

def total_len(words):
    return sum(len(w) ___ w in words)`,
T:[["long_words(['hi', 'hello', 'hey'], 2)","['HELLO', 'HEY']"],["labels([1, 2, 3])","['odd', 'even', 'odd']"],["pairs([1, 2], 'ab')","[(1, 'a'), (1, 'b'), (2, 'a'), (2, 'b')]"],["index_of(['a', 'b', 'a'])","{'a': 2, 'b': 1}"],["total_len(['ab', 'cde'])","5"],["total_len([])","0"]],
h:["A filter goes at the end and starts with which word?","A choice between two values reads \"A if condition else B\".","Which built-in gives you (position, item) pairs?"],
sol:R`def long_words(words, n):
    return [w.upper() for w in words if len(w) > n]

def labels(nums):
    return ["even" if x % 2 == 0 else "odd" for x in nums]

def pairs(a, b):
    return [(x, y) for x in a for y in b]

def index_of(words):
    return {w: i for i, w in enumerate(words)}

def total_len(words):
    return sum(len(w) for w in words)`,
why:`Filter versus choice, nested for clauses in loop order, a dict comprehension with enumerate, and a generator expression inside sum: the whole comprehension toolkit in five lines.`,
w:["Put every if at the front, or every if at the end.","Ask whether the if removes items (filter, at the end) or picks between two values (choice, at the front with else).",["filter: ... for w in words if ...","choice: \"even\" if ... else \"odd\"","second for clause: for y in b","enumerate gives (i, w)","sum(len(w) for w in words)"],"Writing a filter with an else, or a choice without one: both are syntax errors."]});

P({id:"xa21",tp:"pyl",c:"py.errors",t:"Catch the right error, keep going, raise properly (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`<code>safe_ratio(a, b)</code> should return a / b, or None when b is 0. <code>parse_all(items)</code> should return the items that are whole numbers, as ints, <b>skipping</b> bad ones instead of stopping. <code>check_age(age)</code> should <b>raise</b> ValueError("age cannot be negative") for a negative age; <code>describe_age</code> (correct) turns that into a message. There are <b>three bugs</b>.`,
sig:"safe_ratio(a, b) / parse_all(items) / check_age(age)",
st:R`def safe_ratio(a, b):
    try:
        return a / b
    except ValueError:
        return None

def parse_all(items):
    out = []
    try:
        for s in items:
            out.append(int(s))
    except ValueError:
        pass
    return out

def check_age(age):
    if age < 0:
        return ValueError("age cannot be negative")
    return age

def describe_age(age):
    try:
        return f"age {check_age(age)}"
    except ValueError as e:
        return f"error: {e}"`,
T:[["safe_ratio(6, 3)","2.0"],["safe_ratio(1, 0)","None"],["parse_all(['1', 'x', '3'])","[1, 3]"],["parse_all([])","[]"],["describe_age(30)","'age 30'"],["describe_age(-2)","'error: age cannot be negative'"]],
h:["Which exception does dividing by zero raise?","Where is the try in parse_all, and what happens to the loop when it fails?","Does <code>return</code> of an exception object stop anything?"],
sol:R`def safe_ratio(a, b):
    try:
        return a / b
    except ZeroDivisionError:
        return None

def parse_all(items):
    out = []
    for s in items:
        try:
            out.append(int(s))
        except ValueError:
            continue
    return out

def check_age(age):
    if age < 0:
        raise ValueError("age cannot be negative")
    return age

def describe_age(age):
    try:
        return f"age {check_age(age)}"
    except ValueError as e:
        return f"error: {e}"`,
why:`Name the exception that really happens, put the try around the smallest piece that can fail (inside the loop, so one bad item doesn't stop the rest), and use <code>raise</code>, not <code>return</code>, to signal an error.`,
w:["Wrap everything in one big try and guess the exception type.","Find the exact exception each line can raise, catch it as close to that line as possible, and raise your own errors.",["except ZeroDivisionError","try inside the for loop, continue on failure","raise ValueError(...) instead of return"],"A try around a whole loop: the first bad item silently throws away everything after it."]});

// py.lists
PX("py11",{cons:["0 ≤ len(nums) ≤ 10⁴","0 ≤ k ≤ 10⁹"]});
PX("py12",{cons:["0 ≤ len(items) ≤ 10⁴","1 ≤ n"]});
PX("lp10",{cons:["0 ≤ len(a) ≤ 10⁴","0 ≤ k ≤ 10⁹"]});
PX("lp11",{cons:["2 ≤ len(nums) ≤ 10⁵","the products fit in a normal integer","no division"]});
// py.dicts
PX("py13",{cons:["0 ≤ len(d) ≤ 10⁴","keys are comparable, values hashable"]});
PX("py14",{cons:["0 ≤ len(a), len(b) ≤ 10⁴"]});
PX("lp12",{cons:["0 ≤ number of lines ≤ 10³","each line ≤ 200 characters","the query has no punctuation"]});
PX("h6",{cons:["1 ≤ len(strs) ≤ 10⁴","0 ≤ len(strs[i]) ≤ 100","lowercase letters"]});
PX("h3",{cons:["0 ≤ len(nums) ≤ 10⁵","−10⁹ ≤ nums[i] ≤ 10⁹"]});
// py.strings
PX("py15",{cons:["0 ≤ len(s) ≤ 10⁴","words separated by single spaces"]});
PX("py16",{cons:["0 ≤ len(s) ≤ 10⁵"]});
PX("lp13",{cons:["0 ≤ len(s) ≤ 10⁵","letters only in s; counts can have several digits"]});
PX("w3",{cons:["1 ≤ len(s) ≤ 10⁴"]});
PX("h4",{cons:["1 ≤ len(s), len(t) ≤ 5·10⁴","lowercase letters"]});
PX("t1",{cons:["1 ≤ len(s) ≤ 2·10⁵","printable ASCII"]});
// py.comprehension
PX("py17",{cons:["0 ≤ len(nums) ≤ 10⁴"]});
PX("py18",{cons:["0 ≤ len(text) ≤ 10⁴"]});
PX("py19",{cons:["0 ≤ total items ≤ 10⁴"]});
PX("lp14",{cons:["0 ≤ total items ≤ 10⁴"]});
PX("lp15",{cons:["matrices up to 50 × 50","rectangular (all rows the same length)"]});
// py.errors
PX("lp16",{cons:["0 ≤ number of lines ≤ 10⁴"]});

// ---------- exercises, lessons 11-17 ----------
P({id:"xa22",tp:"pyl",c:"py.modules",t:"Import what you need (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Four small functions built from standard library modules. <code>hypot(a, b)</code> is the length of the long side of a right triangle, √(a² + b²). <code>letter_counts(word)</code> returns a dict letter → count using Counter. <code>due_date(start, days)</code> returns the ISO date that many days after start. The file ends with the usual guard so its demo only runs when the file is run directly. Fill the blanks.`,
sig:"hypot(a, b) / letter_counts(word) / due_date(start, days)",
st:R`import math
from collections import ___
from datetime import date, ___

def hypot(a, b):
    return math.___(a * a + b * b)

def letter_counts(word):
    return dict(Counter(word))

def due_date(start, days):
    return (date.fromisoformat(start) + timedelta(days=days)).___()

if __name__ == ___:
    print(hypot(3, 4))`,
T:[["hypot(3, 4)","5.0"],["hypot(0, 0)","0.0"],["letter_counts('aab')","{'a': 2, 'b': 1}"],["due_date('2024-02-27', 3)","'2024-03-01'"],["due_date('2024-12-31', 1)","'2025-01-01'"]],
h:["Which collections class counts things?","Which datetime class represents a length of time?","What is <code>__name__</code> when a file is run directly?"],
sol:R`import math
from collections import Counter
from datetime import date, timedelta

def hypot(a, b):
    return math.sqrt(a * a + b * b)

def letter_counts(word):
    return dict(Counter(word))

def due_date(start, days):
    return (date.fromisoformat(start) + timedelta(days=days)).isoformat()

if __name__ == "__main__":
    print(hypot(3, 4))`,
why:`The standard library already has counting, square roots and calendar arithmetic (leap years and month ends included). Importing them is shorter and safer than writing your own, and the main guard keeps demo code from running on import.`,
w:["Write the date maths by hand, counting days in each month.","Import exactly the names you need and let datetime handle the calendar.",["from collections import Counter","from datetime import date, timedelta","math.sqrt","date.isoformat()","if __name__ == \"__main__\":"],"Forgetting that 2024 is a leap year: timedelta gets 27 Feb + 3 days right automatically."]});

P({id:"xa23",tp:"pyl",c:"py.sorting",t:"Keys, ties and in-place sorts (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`<code>by_length(words)</code> should return the words longest first, with ties in <b>alphabetical</b> order. <code>top_scorer(scores)</code> takes a dict name → score and should return the name with the <b>highest score</b>. <code>oldest_first(people)</code> takes (name, age) pairs and should return them oldest first, keeping equal ages in their original order. There are <b>three bugs</b>.`,
sig:"by_length(words) / top_scorer(scores) / oldest_first(people)",
st:R`def by_length(words):
    return sorted(words, key=len, reverse=True)

def top_scorer(scores):
    return sorted(scores)[-1]

def oldest_first(people):
    people = people.sort(key=lambda p: -p[1])
    return people`,
T:[["by_length(['bb', 'a', 'ccc', 'aa'])","['ccc', 'aa', 'bb', 'a']"],["by_length([])","[]"],["top_scorer({'ana': 3, 'zed': 1})","'ana'"],["top_scorer({'b': 5, 'a': 9})","'a'"],["oldest_first([('a', 30), ('b', 40)])","[('b', 40), ('a', 30)]"],["oldest_first([('x', 5), ('y', 7), ('z', 5)])","[('y', 7), ('x', 5), ('z', 5)]"]],
h:["With reverse=True, in what order do two words of the same length come out?","What does sorting a dict sort?","What does <code>list.sort()</code> return?"],
sol:R`def by_length(words):
    return sorted(words, key=lambda w: (-len(w), w))

def top_scorer(scores):
    return max(scores, key=scores.get)

def oldest_first(people):
    people.sort(key=lambda p: -p[1])
    return people`,
why:`A tuple key with a negated number gives mixed directions; a key function turns "sort the names" into "sort by score"; and <code>.sort()</code> returns None. Stability keeps equal ages in order with no extra work.`,
w:["Reach for reverse=True and assign the result of .sort().","Say the order as rules (\"longest first, then A to Z\") and turn each rule into one field of a tuple key.",["key=lambda w: (-len(w), w)","max(scores, key=scores.get)","people.sort(...) then return people"],"reverse=True looks right until two items tie: it reverses every field, or leaves ties in input order."]});

P({id:"xa24",tp:"pyl",c:"py.collections",t:"Pick the right container (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Each function uses one standard library tool. <code>top_two(words)</code>: the two most frequent words. <code>process(items)</code>: handle items first come, first served, returning the order. <code>k_smallest(nums, k)</code>: the k smallest numbers in increasing order. <code>rank(sorted_scores, x)</code>: how many scores in the sorted list are <b>strictly below</b> x. Fill the blanks.`,
sig:"top_two(words) / process(items) / k_smallest(nums, k) / rank(sorted_scores, x)",
st:R`from collections import Counter, deque
import heapq, bisect

def top_two(words):
    return [w for w, _ in Counter(words).___(2)]

def process(items):
    q = deque(items)
    order = []
    while q:
        order.append(q.___())
    return order

def k_smallest(nums, k):
    return heapq.___(k, nums)

def rank(sorted_scores, x):
    return bisect.___(sorted_scores, x)`,
T:[["top_two(['a', 'b', 'a', 'c', 'b', 'a'])","['a', 'b']"],["process([3, 1, 2])","[3, 1, 2]"],["k_smallest([5, 1, 8, 3], 2)","[1, 3]"],["k_smallest([], 3)","[]"],["rank([10, 20, 20, 30], 20)","1"],["rank([10, 20], 99)","2"]],
h:["Which Counter method returns (item, count) pairs, biggest first?","Which deque method takes from the front?","For \"strictly below\", should the insertion point go before or after equal values?"],
sol:R`from collections import Counter, deque
import heapq, bisect

def top_two(words):
    return [w for w, _ in Counter(words).most_common(2)]

def process(items):
    q = deque(items)
    order = []
    while q:
        order.append(q.popleft())
    return order

def k_smallest(nums, k):
    return heapq.nsmallest(k, nums)

def rank(sorted_scores, x):
    return bisect.bisect_left(sorted_scores, x)`,
why:`Counting, a FIFO queue, top-k and binary search are four ready-made tools. Knowing their names (and that bisect_left counts the items strictly below) saves writing and debugging them yourself.`,
w:["Sort everything, or use list.pop(0), for each of these.","Match each job to its container: count → Counter, queue → deque, k smallest → heapq, position in a sorted list → bisect.",["Counter.most_common(2)","deque.popleft()","heapq.nsmallest(k, nums)","bisect.bisect_left(a, x)"],"bisect_right counts items ≤ x, one off when x itself is in the list."]});

P({id:"xa25",tp:"pyl",c:"py.recursion",t:"Base cases and returns (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`<code>total(nums)</code> should return the sum of a list (0 for an empty list). <code>count_down(n)</code> should return <code>[n, n − 1, …, 1]</code> (an empty list for 0). <code>power(x, n)</code> should return x to the power n (n ≥ 0) by halving n, in O(log n) calls. All three are recursive. There are <b>three bugs</b>.`,
sig:"total(nums) / count_down(n) / power(x, n)",
st:R`def total(nums):
    if len(nums) == 1:
        return nums[0]
    return nums[0] + total(nums[1:])

def count_down(n):
    if n == 0:
        return []
    [n] + count_down(n - 1)

def power(x, n):
    if n == 0:
        return 1
    half = power(x, n // 2)
    return half * half`,
T:[["total([1, 2, 3])","6"],["total([])","0"],["count_down(3)","[3, 2, 1]"],["count_down(0)","[]"],["power(2, 10)","1024"],["power(3, 5)","243"],["power(5, 0)","1"]],
h:["What does total do with an empty list?","What does count_down give back in its recursive case?","What happens to the leftover factor when n is odd?"],
sol:R`def total(nums):
    if not nums:
        return 0
    return nums[0] + total(nums[1:])

def count_down(n):
    if n == 0:
        return []
    return [n] + count_down(n - 1)

def power(x, n):
    if n == 0:
        return 1
    half = power(x, n // 2)
    return half * half * (x if n % 2 else 1)`,
why:`Three classic recursion slips: a base case that isn't the smallest input, a recursive result that's computed but not returned, and a divide-in-half step that forgets the odd remainder.`,
w:["Pick the base case that feels natural (one item) and assume the recursion returns by itself.","Ask: what is the smallest possible input, does every path return a value, and does the smaller call cover all of the input?",["base case: empty list returns 0","return [n] + count_down(n - 1)","odd n: half * half * x"],"Testing only \"normal\" inputs: the empty list and odd exponents are where these bugs show."]});

P({id:"xa26",tp:"pyl",c:"py.files",t:"Lines, JSON and CSV (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Four helpers for text data. <code>count_lines(text)</code> counts the non-blank lines, reading the text as a file. <code>to_json(record)</code> turns a dict into a JSON string with sorted keys. <code>from_json(text)</code> parses a JSON string. <code>column(text, name)</code> returns one column of CSV text (with a header row) as a list, handling quoted fields. Fill the blanks.`,
sig:"count_lines(text) / to_json(record) / from_json(text) / column(text, name)",
st:R`import csv, io, json

def count_lines(text):
    f = io.StringIO(text)
    return sum(1 for line in f if line.___())

def to_json(record):
    return json.___(record, sort_keys=True)

def from_json(text):
    return json.___(text)

def column(text, name):
    return [row[name] for row in csv.___(io.StringIO(text))]`,
T:[["count_lines('a\\n\\n  \\nb\\n')","2"],["to_json({'b': 1, 'a': True})","'{\"a\": true, \"b\": 1}'"],["from_json('{\"x\": [1, null]}')","{'x': [1, None]}"],["column('name,city\\n\"Smith, J\",Leeds\\nAda,York\\n', 'name')","['Smith, J', 'Ada']"],["column('n\\n', 'n')","[]"]],
h:["A blank line still contains \"\\n\". What removes it?","Which json function returns a string, and which parses one?","Which csv reader gives each row as a dict keyed by the header?"],
sol:R`import csv, io, json

def count_lines(text):
    f = io.StringIO(text)
    return sum(1 for line in f if line.strip())

def to_json(record):
    return json.dumps(record, sort_keys=True)

def from_json(text):
    return json.loads(text)

def column(text, name):
    return [row[name] for row in csv.DictReader(io.StringIO(text))]`,
why:`Iterating over a file-like object, the json string functions and csv.DictReader cover most data-reading tasks, and the csv module copes with quoted commas that a plain split would break.`,
w:["Split the text on newlines and commas by hand.","Treat text as a file (io.StringIO) and let json and csv do the parsing.",["line.strip() filters blank lines","json.dumps / json.loads","csv.DictReader keyed by the header"],"A field like \"Smith, J\" contains a comma: splitting by hand breaks it in two."]});

P({id:"xa27",tp:"pyl",c:"py.venv",t:"Compare versions as numbers (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`Helpers for package versions like "2.31.0". <code>vtuple(v)</code> should turn a version into a tuple of <b>ints</b>. <code>newest(versions)</code> should return the highest version. <code>allowed(version, low, high)</code> should say whether low ≤ version &lt; high (the upper bound is <b>excluded</b>, as in <code>&gt;=2.31,&lt;3</code>). There are <b>three bugs</b>.`,
sig:"vtuple(v) / newest(versions) / allowed(version, low, high)",
st:R`def vtuple(v):
    return tuple(v.split("."))

def newest(versions):
    return max(versions)

def allowed(version, low, high):
    return vtuple(low) <= vtuple(version) <= vtuple(high)`,
T:[["vtuple('2.31.0')","(2, 31, 0)"],["newest(['1.9', '1.10', '1.2'])","'1.10'"],["newest(['3.0'])","'3.0'"],["allowed('2.31.0', '2.31', '3')","True"],["allowed('3.0', '2.0', '3.0')","False"],["allowed('10.0', '9.0', '11.0')","True"]],
h:["What type are the parts after <code>split</code>?","How does <code>max</code> compare two strings?","Should a version equal to high be allowed?"],
sol:R`def vtuple(v):
    return tuple(int(x) for x in v.split("."))

def newest(versions):
    return max(versions, key=vtuple)

def allowed(version, low, high):
    return vtuple(low) <= vtuple(version) < vtuple(high)`,
why:`Version strings must be compared as numbers, part by part; tuples of ints do exactly that. And an upper bound like &lt;3 is exclusive, which is how specifiers avoid the next major version and its breaking changes.`,
w:["Compare the version strings directly.","Turn every version into a tuple of ints once, then compare tuples.",["tuple(int(x) for x in v.split('.'))","max(versions, key=vtuple)","low <= v < high"],"It looks right with single-digit versions; it fails as soon as one part reaches 10."]});

P({id:"xa28",tp:"pyl",c:"py.classes",t:"An account class and a subclass (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`<code>Account(owner, balance=0)</code> should store both values; <code>deposit(amount)</code> adds to the balance and returns the new balance; the repr looks like <code>Account('ben', 0)</code>. <code>Savings(owner, balance=0, rate=0.02)</code> is an Account that also has a rate, and <code>add_interest()</code> deposits balance × rate (rounded to 2 decimals). There are <b>three bugs</b>.`,
sig:"Account(owner, balance=0) / Savings(owner, balance=0, rate=0.02)",
st:R`class Account:
    def __init__(self, owner, balance=0):
        self.owner = owner
        balance = balance

    def deposit(amount):
        self.balance += amount
        return self.balance

    def __repr__(self):
        return f"Account({self.owner!r}, {self.balance})"

class Savings(Account):
    def __init__(self, owner, balance=0, rate=0.02):
        self.rate = rate

    def add_interest(self):
        return self.deposit(round(self.balance * self.rate, 2))`,
T:[["Account('ana', 5).deposit(7)","12"],["repr(Account('ben'))","\"Account('ben', 0)\""],["Savings('cy', 100).add_interest()","102.0"],["Savings('cy', 100, 0.1).rate","0.1"],["repr(Savings('dee', 50))","\"Account('dee', 50)\""]],
h:["Where does <code>balance = balance</code> store the value?","What is the first parameter of every method?","Does Savings ever run Account's setup?"],
sol:R`class Account:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance

    def deposit(self, amount):
        self.balance += amount
        return self.balance

    def __repr__(self):
        return f"Account({self.owner!r}, {self.balance})"

class Savings(Account):
    def __init__(self, owner, balance=0, rate=0.02):
        super().__init__(owner, balance)
        self.rate = rate

    def add_interest(self):
        return self.deposit(round(self.balance * self.rate, 2))`,
why:`The three most common class mistakes: setting a local variable instead of an attribute, forgetting self in a method, and a subclass __init__ that never runs the parent's.`,
w:["Write methods like ordinary functions and assume a subclass gets its parent's setup automatically.","Everything the object keeps goes on self, every method takes self first, and a subclass __init__ calls super().__init__.",["self.balance = balance","def deposit(self, amount)","super().__init__(owner, balance)"],"A subclass that defines __init__ replaces the parent's completely, so without super() its attributes are never set."]});

// py.modules
PX("lp18",{cons:["0 ≤ len(xs) ≤ 10⁴"]});
// py.sorting
PX("so3",{cons:["0 ≤ len(people) ≤ 10⁴"]});
PX("hp7",{cons:["1 ≤ len(words) ≤ 10⁴","1 ≤ k ≤ number of distinct words"]});
// py.collections
PX("py26",{cons:["1 ≤ k ≤ len(nums) ≤ 10⁵"]});
PX("lp20",{cons:["up to 10⁴ calls","t strictly increasing"]});
// py.recursion
PX("lp21",{cons:["0 ≤ n ≤ 8"]});
PX("w7",{cons:["0 ≤ n ≤ 20"]});
PX("w8",{cons:["0 ≤ n ≤ 30"]});
PX("bt1",{cons:["−100 < x < 100","−2³¹ ≤ n ≤ 2³¹ − 1","x ≠ 0 when n < 0"]});
}
