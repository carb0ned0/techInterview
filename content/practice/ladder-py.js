// Ladder problems for the Python-from-zero lessons: each lesson gets a Warm-up (Easy), a Core
// (Medium) and a Challenge (Hard). These fill the missing steps.

// ---------- py.start ----------
P({id:"lp1",tp:"pyl",c:"py.start",t:"Fewest coins for an amount",d:"M",pr:1,p:`Coins come in <code>[200, 100, 50, 20, 10, 5, 2, 1]</code> (pence). Return a dict of how many of each coin make <code>amount</code> using the fewest coins, taking the biggest coin first. Leave out coins you don't use.`,
sig:"make_change(amount)",st:R`def make_change(amount):
    pass`,
T:[["make_change(388)","{200: 1, 100: 1, 50: 1, 20: 1, 10: 1, 5: 1, 2: 1, 1: 1}"],["make_change(7)","{5: 1, 2: 1}"],["make_change(0)","{}"],["make_change(200)","{200: 1}"]],
h:["For each coin from largest to smallest: count = amount // coin, then amount = amount % coin."],
sol:R`COINS = [200, 100, 50, 20, 10, 5, 2, 1]

def make_change(amount):
    out = {}
    for coin in COINS:
        if amount >= coin:
            out[coin] = amount // coin
            amount %= coin
    return out`,
why:`Greedy change works for these coins; with odd coin sets (like 1, 3, 4) it fails, which is a good follow-up to mention.`,
w:["Subtract one coin at a time in a loop.","Use // to take as many of a coin as fit and % for what's left.",["Go from the largest coin","Take amount // coin of it","Keep amount % coin","Skip coins with a count of 0"],"Including coins with 0 in the result."]});

P({id:"lp2",tp:"pyl",c:"py.start",t:"Print a neat price table",d:"H",pr:2,p:`Return a list of lines showing <code>items</code> (a list of <code>(name, price)</code>) as a table: names left-aligned and padded to the longest name, then two spaces, then prices with 2 decimals, right-aligned to the widest price. Add a final line <code>TOTAL</code> in the same format. Use f-string formatting such as <code>f"{x:&lt;10}"</code> and <code>f"{y:&gt;8.2f}"</code>.`,
sig:"price_table(items)",st:R`def price_table(items):
    pass`,
T:[["price_table([('tea', 2.5), ('cake', 3.25)])","['tea    2.50', 'cake   3.25', 'TOTAL  5.75']"],["price_table([('sandwich', 12), ('ok', 0.5)])","['sandwich  12.00', 'ok         0.50', 'TOTAL     12.50']"],["price_table([])","['TOTAL  0.00']"]],
h:["Add the TOTAL row first, then compute the name width (max len of names) and the price width (max len of f'{p:.2f}')."],
sol:R`def price_table(items):
    rows = list(items) + [("TOTAL", sum(p for _, p in items))]
    nw = max(len(n) for n, _ in rows)
    pw = max(len(f"{p:.2f}") for _, p in rows)
    return [f"{n:<{nw}}  {p:>{pw}.2f}" for n, p in rows]`,
why:`Formatting output exactly is a common first task in practical rounds, and f-string width specifiers save a lot of manual padding.`,
w:["Pad with spaces by hand.","Find the widest name and price, then use f-string alignment.",["Append the total row","Compute both widths","Format each row with < and > alignment"],"Computing the widths before adding the TOTAL row."]});

// ---------- py.vars ----------
P({id:"lp3",tp:"pyl",c:"py.vars",t:"Seconds to a clock string",d:"M",pr:1,p:`Return <code>seconds</code> as <code>"H:MM:SS"</code> (hours not padded, minutes and seconds with two digits). Use <code>//</code> and <code>%</code>.`,
sig:"clock(seconds)",st:R`def clock(seconds):
    pass`,
T:[["clock(3723)","'1:02:03'"],["clock(59)","'0:00:59'"],["clock(0)","'0:00:00'"],["clock(86399)","'23:59:59'"],["clock(90061)","'25:01:01'"]],
h:["hours = s // 3600; minutes = s % 3600 // 60; secs = s % 60; format with :02d."],
sol:R`def clock(seconds):
    h = seconds // 3600
    m = seconds % 3600 // 60
    s = seconds % 60
    return f"{h}:{m:02d}:{s:02d}"`,
why:`Splitting a quantity into units with // and % comes up in time, money and grid indexing problems.`,
w:["Subtract 3600 in a loop.","// gives whole units, % gives what's left.",["Hours = // 3600","Minutes from the remainder","Seconds = % 60","Pad with :02d"],"Forgetting to pad: 1:2:3 instead of 1:02:03."]});

P({id:"lp4",tp:"pyl",c:"py.vars",t:"Add two big numbers written as strings",d:"H",pr:2,p:`Add two non-negative integers given as digit strings and return the sum as a string, <b>without</b> converting the whole strings with <code>int()</code>. Work digit by digit from the right with a carry, as you did at school.`,
sig:"add_strings(a, b)",st:R`def add_strings(a, b):
    pass`,
T:[["add_strings('11', '123')","'134'"],["add_strings('456', '77')","'533'"],["add_strings('0', '0')","'0'"],["add_strings('999', '1')","'1000'"],["add_strings('12345678901234567890', '98765432109876543210')","'111111111011111111100'"]],
h:["i, j point at the last digits; total = digit_a + digit_b + carry; keep total % 10, carry = total // 10."],
sol:R`def add_strings(a, b):
    i, j, carry, out = len(a) - 1, len(b) - 1, 0, []
    while i >= 0 or j >= 0 or carry:
        total = carry
        if i >= 0:
            total += ord(a[i]) - ord("0"); i -= 1
        if j >= 0:
            total += ord(b[j]) - ord("0"); j -= 1
        out.append(str(total % 10))
        carry = total // 10
    return "".join(reversed(out))`,
why:`Column addition practises // and % on a real algorithm, and it's how big-number libraries start.`,
w:["int(a) + int(b) (not allowed here).","School addition: right to left, keep the carry.",["Point at the last digits","Add digits and carry","Write total % 10, carry total // 10","Reverse at the end"],"Forgetting the final carry (999 + 1)."]});

// ---------- py.control ----------
P({id:"lp5",tp:"pyl",c:"py.control",t:"Days in a month, with leap years",d:"M",pr:1,p:`Return the number of days in <code>month</code> (1–12) of <code>year</code>. February has 29 days in a leap year: divisible by 4, except centuries, which must be divisible by 400. Return <code>None</code> for a month outside 1–12.`,
sig:"days_in_month(year, month)",st:R`def days_in_month(year, month):
    pass`,
T:[["days_in_month(2024, 2)","29"],["days_in_month(2023, 2)","28"],["days_in_month(1900, 2)","28"],["days_in_month(2000, 2)","29"],["days_in_month(2023, 4)","30"],["days_in_month(2023, 12)","31"],["days_in_month(2023, 13)","None"]],
h:["Check the invalid month first, then February, then the 30-day months (4, 6, 9, 11)."],
sol:R`def is_leap(y):
    return y % 4 == 0 and (y % 100 != 0 or y % 400 == 0)

def days_in_month(year, month):
    if not 1 <= month <= 12:
        return None
    if month == 2:
        return 29 if is_leap(year) else 28
    if month in (4, 6, 9, 11):
        return 30
    return 31`,
why:`The leap-year rule is a compact lesson in ordering and combining conditions.`,
w:["A 12-branch if chain.","Handle the special cases (invalid, February, 30-day months), then default to 31.",["Reject bad months","February uses the leap rule","Four months have 30","Everything else has 31"],"Writing the leap rule as y % 4 == 0 only (1900 wasn't a leap year)."]});

P({id:"lp6",tp:"pyl",c:"py.control",t:"Progressive income tax",d:"H",pr:2,p:`Tax is charged in bands: 0% on the first 10,000; 20% on the part from 10,000 to 40,000; 40% on the part from 40,000 to 100,000; 45% on everything above 100,000. Return the tax on <code>income</code>, rounded to 2 decimals. Only the part of the income inside a band is taxed at that band's rate.`,
sig:"tax(income)",st:R`def tax(income):
    pass`,
T:[["tax(5000)","0.0"],["tax(10000)","0.0"],["tax(25000)","3000.0"],["tax(40000)","6000.0"],["tax(60000)","14000.0"],["tax(150000)","52500.0"]],
h:["For each band (low, high, rate): taxed = max(0, min(income, high) − low)."],
sol:R`BANDS = [(0, 10_000, 0.0), (10_000, 40_000, 0.20), (40_000, 100_000, 0.40), (100_000, float("inf"), 0.45)]

def tax(income):
    total = 0
    for low, high, rate in BANDS:
        if income > low:
            total += (min(income, high) - low) * rate
    return round(total, 2)`,
why:`A table of bands plus one loop replaces a tangle of nested ifs, and changing the rules means editing data, not code.`,
w:["Nested ifs for each income range with hand-computed totals.","Loop over the bands; tax only the slice of income inside each.",["Write the bands as data","For each band above which income reaches","Tax min(income, high) − low at the band's rate","Round once at the end"],"Taxing the whole income at the top rate."]});

// ---------- py.loops ----------
P({id:"lp7",tp:"pyl",c:"py.loops",t:"FizzBuzz with your own rules",d:"M",pr:1,p:`Return a list for the numbers 1 to <code>n</code>. <code>rules</code> is a list of <code>(divisor, word)</code>. For each number, join the words of every rule whose divisor divides it, in rule order; if none apply, use the number as a string.`,
sig:"fizz(n, rules)",st:R`def fizz(n, rules):
    pass`,
T:[["fizz(15, [(3, 'Fizz'), (5, 'Buzz')])[-6:]","['Buzz', '11', 'Fizz', '13', '14', 'FizzBuzz']"],["fizz(7, [(2, 'Ho'), (7, 'Ha')])","['1', 'Ho', '3', 'Ho', '5', 'Ho', 'Ha']"],["fizz(3, [])","['1', '2', '3']"],["fizz(0, [(3, 'Fizz')])","[]"]],
h:["For each i: word = ''.join(w for d, w in rules if i % d == 0) or str(i)."],
sol:R`def fizz(n, rules):
    out = []
    for i in range(1, n + 1):
        word = "".join(w for d, w in rules if i % d == 0)
        out.append(word or str(i))
    return out`,
why:`Moving the rules into data shows you can generalise a well-known problem instead of hard-coding it.`,
w:["Separate if branches for 15, 3 and 5.","Build the word from every matching rule; fall back to the number.",["Loop 1..n","Collect matching words in order","Use the number if empty"],"range(n) starts at 0 and misses n."]});

P({id:"lp8",tp:"pyl",c:"py.loops",t:"Read a grid in spiral order",d:"H",pr:2,p:`Return the values of a rectangular grid in spiral order: along the top row left to right, down the right column, along the bottom row right to left, up the left column, then the same for the inner rectangle, and so on. An empty grid gives <code>[]</code>.`,
sig:"spiral(grid)",st:R`def spiral(grid):
    pass`,
T:[["spiral([[1, 2, 3], [4, 5, 6], [7, 8, 9]])","[1, 2, 3, 6, 9, 8, 7, 4, 5]"],["spiral([[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]])","[1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7]"],["spiral([[1], [2], [3]])","[1, 2, 3]"],["spiral([])","[]"],["spiral([[1, 2]])","[1, 2]"]],
h:["Keep four borders top, bottom, left, right. Walk each side, then move that border inwards; stop when they cross."],
sol:R`def spiral(grid):
    out = []
    if not grid:
        return out
    top, bottom, left, right = 0, len(grid) - 1, 0, len(grid[0]) - 1
    while top <= bottom and left <= right:
        for c in range(left, right + 1):
            out.append(grid[top][c])
        top += 1
        for r in range(top, bottom + 1):
            out.append(grid[r][right])
        right -= 1
        if top <= bottom:
            for c in range(right, left - 1, -1):
                out.append(grid[bottom][c])
            bottom -= 1
        if left <= right:
            for r in range(bottom, top - 1, -1):
                out.append(grid[r][left])
            left += 1
    return out`,
why:`Spiral order tests careful loop bounds; the two "still inside?" checks are where most bugs hide.`,
w:["Simulate with a direction and a visited grid.","Four shrinking borders, one loop per side.",["Walk the top row, move top down","Walk the right column, move right left","Bottom row backwards if rows remain","Left column upwards if columns remain"],"Repeating values in a single row or column because the checks are missing."]});

// ---------- py.functions ----------
P({id:"lp9",tp:"pyl",c:"py.functions",t:"Functions that make functions",d:"H",pr:2,p:`Write three small tools. <code>multiplier(k)</code> returns a function that multiplies its argument by k. <code>compose(*fs)</code> returns a function that applies the functions <b>right to left</b>: <code>compose(f, g)(x) == f(g(x))</code> (with no functions, it returns x unchanged). <code>repeat(f, n)</code> returns a function that applies f n times.`,
sig:"compose(*fs)",st:R`def multiplier(k):
    pass

def compose(*fs):
    pass

def repeat(f, n):
    pass`,
T:[["multiplier(3)(7)","21"],["compose(multiplier(2), lambda x: x + 1)(5)","12"],["compose(lambda x: x + 1, multiplier(2))(5)","11"],["compose()(42)","42"],["repeat(multiplier(2), 10)(1)","1024"],["repeat(str.upper, 0)('abc')","'abc'"]],
h:["Define an inner function that uses the outer function's arguments, and return it without calling it."],
sol:R`def multiplier(k):
    def times(x):
        return x * k
    return times

def compose(*fs):
    def run(x):
        for f in reversed(fs):
            x = f(x)
        return x
    return run

def repeat(f, n):
    def run(x):
        for _ in range(n):
            x = f(x)
        return x
    return run`,
why:`Returning functions (closures) underpins decorators, callbacks and the key= arguments you pass to sort.`,
w:["Write a separate function for each k.","An inner function remembers the outer variables (a closure).",["multiplier: inner function uses k","compose: apply fs in reverse order","repeat: loop n times"],"Returning times(x) (a call) instead of times (the function)."]});

// ---------- py.lists ----------
P({id:"lp10",tp:"pyl",c:"py.lists",t:"Rotate a list to the right",d:"M",pr:1,p:`Return a new list with the items of <code>a</code> moved <code>k</code> places to the right (items falling off the end come back at the front). <code>k</code> can be larger than the length; an empty list stays empty.`,
sig:"rotate(a, k)",st:R`def rotate(a, k):
    pass`,
T:[["rotate([1, 2, 3, 4, 5], 2)","[4, 5, 1, 2, 3]"],["rotate([1, 2, 3], 3)","[1, 2, 3]"],["rotate([1, 2, 3], 7)","[3, 1, 2]"],["rotate([], 4)","[]"],["rotate([9], 0)","[9]"]],
h:["k = k % len(a), then join the last k items with the rest."],
sol:R`def rotate(a, k):
    if not a:
        return []
    k %= len(a)
    return a[-k:] + a[:-k] if k else a[:]`,
why:`The k % n step and the k == 0 slice trap are both classic list-slicing lessons.`,
w:["Move the last item to the front k times: O(n·k).","Reduce k with %, then two slices.",["Handle empty","k %= len(a)","Return a[-k:] + a[:-k]"],"With k == 0, a[-0:] is the whole list, so you'd get it twice."]});

P({id:"lp11",tp:"pyl",c:"py.lists",t:"Product of all the other numbers",d:"H",pr:2,p:`Return a list where position i holds the product of every number in <code>nums</code> <b>except</b> <code>nums[i]</code>, without using division, in O(n). Hint at the idea: the answer is (product of everything to the left) × (product of everything to the right).`,
sig:"product_except_self(nums)",st:R`def product_except_self(nums):
    pass`,
T:[["product_except_self([1, 2, 3, 4])","[24, 12, 8, 6]"],["product_except_self([-1, 1, 0, -3, 3])","[0, 0, 9, 0, 0]"],["product_except_self([5, 6])","[6, 5]"],["product_except_self([2, 0, 0])","[0, 0, 0]"]],
h:["First pass left to right fills out[i] with the product of everything before i; second pass right to left multiplies in the product of everything after i."],
sol:R`def product_except_self(nums):
    n = len(nums)
    out = [1] * n
    left = 1
    for i in range(n):
        out[i] = left
        left *= nums[i]
    right = 1
    for i in range(n - 1, -1, -1):
        out[i] *= right
        right *= nums[i]
    return out`,
why:`Prefix and suffix products are a standard trick; division would also break on zeros.`,
w:["For each i multiply all others: O(n²).","Answer = prefix product × suffix product.",["Fill prefix products","Multiply in suffix products going backwards","No division needed"],"Using division, which fails when the list contains 0."]});

// ---------- py.dicts ----------
P({id:"lp12",tp:"pyl",c:"py.dicts",t:"A tiny search engine",d:"H",pr:2,p:`Write <code>build_index(lines)</code> that maps each lowercase word to the <b>set</b> of line numbers (starting at 1) where it appears (words are split on spaces, with <code>.,!?</code> stripped from their ends). Then write <code>search(index, query)</code> that returns the sorted line numbers containing <b>all</b> words of the query (lowercased). An empty query returns <code>[]</code>.`,
sig:"search(index, query)",st:R`def build_index(lines):
    pass

def search(index, query):
    pass`,
setup:R`DOC = ["The cat sat.", "A dog and a cat!", "The dog ran, the cat hid.", "Nothing here"]`,
T:[["search(build_index(DOC), 'cat')","[1, 2, 3]"],["search(build_index(DOC), 'the cat')","[1, 3]"],["search(build_index(DOC), 'DOG cat')","[2, 3]"],["search(build_index(DOC), 'bird')","[]"],["sorted(build_index(DOC)['the'])","[1, 3]"],["search(build_index(DOC), '')","[]"]],
h:["index.setdefault(word, set()).add(line_no). For a query, intersect the sets with &."],
sol:R`def build_index(lines):
    index = {}
    for no, line in enumerate(lines, 1):
        for w in line.lower().split():
            w = w.strip(".,!?")
            if w:
                index.setdefault(w, set()).add(no)
    return index

def search(index, query):
    words = query.lower().split()
    if not words:
        return []
    result = set(index.get(words[0], set()))
    for w in words[1:]:
        result &= index.get(w, set())
    return sorted(result)`,
why:`An inverted index (word → places it appears) is how search engines work, built from a dict of sets.`,
w:["For each query, scan every line.","Build word → set of lines once; answer queries by set intersection.",["Lowercase and strip punctuation","setdefault to a set","Intersect the sets for all query words","Sort the result"],"Using a list instead of a set, so repeated words add duplicate line numbers."]});

// ---------- py.strings ----------
P({id:"lp13",tp:"pyl",c:"py.strings",t:"Run-length encoding, both ways",d:"H",pr:2,p:`Write <code>encode(s)</code> that replaces each run of the same character with its count and the character (<code>"aaabcc"</code> → <code>"3a1b2c"</code>), and <code>decode(t)</code> that reverses it. Counts can have more than one digit (<code>"12x"</code> is twelve x's). Characters are letters only.`,
sig:"encode(s)",st:R`def encode(s):
    pass

def decode(t):
    pass`,
T:[["encode('aaabcc')","'3a1b2c'"],["encode('')","''"],["encode('z' * 12 + 'y')","'12z1y'"],["decode('3a1b2c')","'aaabcc'"],["decode('12x1y')","'xxxxxxxxxxxxy'"],["all(decode(encode(w)) == w for w in ['abc', 'aabbaa', 'q', 'mississippi'])","True"]],
h:["encode: walk the string counting how long each run is. decode: collect digits into a number until a letter appears."],
sol:R`def encode(s):
    out, i = [], 0
    while i < len(s):
        j = i
        while j < len(s) and s[j] == s[i]:
            j += 1
        out.append(f"{j - i}{s[i]}")
        i = j
    return "".join(out)

def decode(t):
    out, num = [], ""
    for ch in t:
        if ch.isdigit():
            num += ch
        else:
            out.append(ch * int(num))
            num = ""
    return "".join(out)`,
why:`Run-length coding practises both directions of string building, and multi-digit counts catch the common one-digit assumption.`,
w:["Count each character's total (wrong: runs, not totals).","Two pointers mark each run; decoding accumulates digits.",["encode: find each run's end","append count + char","decode: gather digits","repeat the letter int(num) times"],"Reading only one digit, so '12x' decodes as 'x' repeated 1 then 2."]});

// ---------- py.comprehension ----------
P({id:"lp14",tp:"pyl",c:"py.comprehension",t:"Even numbers from a grid, in one line",d:"M",pr:1,p:`Return every even number from a grid (a list of rows), row by row, squared. Write it as a single list comprehension with two <code>for</code> parts and an <code>if</code>.`,
sig:"even_squares(grid)",st:R`def even_squares(grid):
    pass`,
T:[["even_squares([[1, 2, 3], [4, 5, 6]])","[4, 16, 36]"],["even_squares([[1, 3], [5]])","[]"],["even_squares([])","[]"],["even_squares([[0, -2], [], [7, 8]])","[0, 4, 64]"]],
h:["[x * x for row in grid for x in row if x % 2 == 0]: the loops go in the same order as nested for statements."],
sol:R`def even_squares(grid):
    return [x * x for row in grid for x in row if x % 2 == 0]`,
why:`Two-level comprehensions read in the same order as the nested loops they replace; getting that order right is the whole skill.`,
w:["Nested loops with append.","One comprehension: outer loop first, then inner, then the filter.",["for row in grid","for x in row","if x is even","keep x * x"],"Writing the inner loop first."]});

P({id:"lp15",tp:"pyl",c:"py.comprehension",t:"Matrix transpose and multiply with comprehensions",d:"H",pr:2,p:`Write <code>transpose(m)</code> (rows become columns) and <code>matmul(a, b)</code> (matrix product: entry [i][j] is the sum of a[i][k] × b[k][j]). Use comprehensions. Return <code>None</code> from matmul if the shapes don't fit (columns of a ≠ rows of b). Transposing an empty matrix gives <code>[]</code>.`,
sig:"matmul(a, b)",st:R`def transpose(m):
    pass

def matmul(a, b):
    pass`,
T:[["transpose([[1, 2, 3], [4, 5, 6]])","[[1, 4], [2, 5], [3, 6]]"],["matmul([[1, 2], [3, 4]], [[5, 6], [7, 8]])","[[19, 22], [43, 50]]"],["matmul([[1, 2, 3]], [[1], [2], [3]])","[[14]]"],["matmul([[1, 2]], [[1, 2]])","None"],["transpose([])","[]"]],
h:["transpose: [[row[j] for row in m] for j in range(len(m[0]))]. matmul: zip each row of a with each column of b (a column of b is a row of transpose(b))."],
sol:R`def transpose(m):
    if not m:
        return []
    return [[row[j] for row in m] for j in range(len(m[0]))]

def matmul(a, b):
    if not a or not b or len(a[0]) != len(b):
        return None
    cols = transpose(b)
    return [[sum(x * y for x, y in zip(row, col)) for col in cols] for row in a]`,
why:`Reusing transpose inside matmul turns a triple loop into a readable two-level comprehension.`,
w:["Three nested loops with index arithmetic.","Columns of b are rows of transpose(b); each entry is a dot product.",["Write transpose","Check the shapes","Dot each row of a with each column of b"],"Mixing up the order of the comprehension's loops, which transposes the result."]});

// ---------- py.errors ----------
P({id:"lp16",tp:"pyl",c:"py.errors",t:"Parse records, collecting every error",d:"H",pr:2,p:`Each line is <code>"name,age,email"</code>. Write <code>parse_record(line)</code> that returns <code>(name, age, email)</code> or raises <code>ValueError</code> with one of these messages: <code>"expected 3 fields"</code>, <code>"empty name"</code>, <code>"bad age"</code> (not a whole number from 0 to 150), <code>"bad email"</code> (must contain exactly one @ with text on both sides). Strip the spaces around each field first. Then <code>parse_all(lines)</code> returns <code>(records, errors)</code> where errors is a list of <code>(line_number, message)</code> (starting at 1); one bad line must not stop the others.`,
sig:"parse_all(lines)",st:R`def parse_record(line):
    pass

def parse_all(lines):
    pass`,
T:[["parse_record('Ana,31,ana@x.io')","('Ana', 31, 'ana@x.io')"],["parse_all(['Ana,31,ana@x.io', 'Bo,abc,bo@x.io', ',20,c@x.io', 'Di,40,di.x.io', 'Ed,200,e@x.io', 'just one'])","([('Ana', 31, 'ana@x.io')], [(2, 'bad age'), (3, 'empty name'), (4, 'bad email'), (5, 'bad age'), (6, 'expected 3 fields')])"],["parse_all([])","([], [])"],["parse_all([' Cy , 7 , cy@k.org '])","([('Cy', 7, 'cy@k.org')], [])"]],
h:["Check the conditions in order and raise ValueError('…'). In parse_all, wrap each call in try / except ValueError as e and record str(e)."],
sol:R`def parse_record(line):
    parts = [p.strip() for p in line.split(",")]
    if len(parts) != 3:
        raise ValueError("expected 3 fields")
    name, age, email = parts
    if not name:
        raise ValueError("empty name")
    if not age.isdigit() or not 0 <= int(age) <= 150:
        raise ValueError("bad age")
    user, at, host = email.partition("@")
    if email.count("@") != 1 or not user or not host:
        raise ValueError("bad email")
    return (name, int(age), email)

def parse_all(lines):
    records, errors = [], []
    for no, line in enumerate(lines, 1):
        try:
            records.append(parse_record(line))
        except ValueError as e:
            errors.append((no, str(e)))
    return records, errors`,
why:`"Validate one, catch per item, keep going" is how real import jobs work: a single bad row shouldn't throw away a thousand good ones.`,
w:["Return None for bad lines and lose the reason.","Raise specific errors in the parser; catch them per line in the caller.",["Split and strip","Check fields in order, raising with a message","Catch ValueError per line","Record (line number, message)"],"Catching Exception (hides real bugs) instead of ValueError."]});

// ---------- py.modules ----------
P({id:"lp17",tp:"pyl",c:"py.modules",t:"Days between two dates",d:"M",pr:1,p:`Use the <code>datetime</code> module. Write <code>days_between(a, b)</code> for dates written <code>"YYYY-MM-DD"</code>, returning how many days b is after a (negative if before), and <code>weekday(a)</code> returning the day's English name, like <code>"Monday"</code>.`,
sig:"days_between(a, b)",st:R`def days_between(a, b):
    pass

def weekday(a):
    pass`,
T:[["days_between('2024-01-01', '2024-03-01')","60"],["days_between('2023-01-01', '2023-03-01')","59"],["days_between('2024-05-10', '2024-05-01')","-9"],["weekday('2024-01-01')","'Monday'"],["weekday('2000-02-29')","'Tuesday'"]],
h:["date.fromisoformat(s) parses the string; subtracting two dates gives a timedelta with .days."],
sol:R`from datetime import date

NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]

def days_between(a, b):
    return (date.fromisoformat(b) - date.fromisoformat(a)).days

def weekday(a):
    return NAMES[date.fromisoformat(a).weekday()]`,
why:`Date arithmetic is full of traps (leap years, month lengths); the standard library has already solved them.`,
w:["Count days per month by hand.","Parse with datetime and subtract.",["fromisoformat both dates","Subtract to get a timedelta","Use .days","weekday() gives 0 for Monday"],"Writing your own leap-year logic and getting February wrong."]});

P({id:"lp18",tp:"pyl",c:"py.modules",t:"Find outliers with the statistics module",d:"H",pr:2,p:`Use <code>statistics.mean</code> and <code>statistics.pstdev</code>. Return the values in <code>xs</code> whose distance from the mean is more than <code>z</code> standard deviations, in their original order. If there are fewer than 2 values or the standard deviation is 0, return <code>[]</code>.`,
sig:"outliers(xs, z=2)",st:R`def outliers(xs, z=2):
    pass`,
T:[["outliers([10, 12, 11, 13, 12, 95])","[95]"],["outliers([1, 2, 3, 4, 100, -100], z=1)","[100, -100]"],["outliers([5, 5, 5])","[]"],["outliers([7])","[]"],["outliers([1, 2, 3, 4, 5])","[]"]],
h:["m = mean(xs); s = pstdev(xs); keep x when abs(x − m) > z * s."],
sol:R`import statistics

def outliers(xs, z=2):
    if len(xs) < 2:
        return []
    m = statistics.mean(xs)
    s = statistics.pstdev(xs)
    if s == 0:
        return []
    return [x for x in xs if abs(x - m) > z * s]`,
why:`Knowing the standard library's statistics helpers saves writing (and debugging) your own mean and deviation code.`,
w:["Compute mean and deviation by hand.","Use statistics.mean and pstdev, then filter.",["Guard short input","Compute mean and pstdev","Guard zero deviation","Keep values far from the mean"],"Dividing by a zero deviation."]});

// ---------- py.sorting ----------
P({id:"lp19",tp:"pyl",c:"py.sorting",t:"Reorder log lines",d:"H",pr:2,p:`Each log is <code>"id rest"</code>. Letter-logs (rest is words) come first, sorted by their rest, then by id when the rest is the same. Digit-logs (rest is digits and spaces) come after, in their original order. Return the reordered list.`,
sig:"reorder_logs(logs)",st:R`def reorder_logs(logs):
    pass`,
T:[["reorder_logs(['d1 8 1 5 1', 'l1 art can', 'd2 3 6', 'l2 own kit dig', 'l3 art zero'])","['l1 art can', 'l3 art zero', 'l2 own kit dig', 'd1 8 1 5 1', 'd2 3 6']"],["reorder_logs(['a1 9 2 3 1', 'g1 act car', 'zo4 4 7', 'ab1 off key dog', 'a8 act zoo', 'a2 act car'])","['a2 act car', 'g1 act car', 'a8 act zoo', 'ab1 off key dog', 'a1 9 2 3 1', 'zo4 4 7']"],["reorder_logs([])","[]"],["reorder_logs(['x 1', 'y 2'])","['x 1', 'y 2']"]],
h:["Split each log once: ident, rest = log.split(' ', 1). Sort letter-logs by key (rest, ident); keep digit-logs as they are."],
sol:R`def reorder_logs(logs):
    letters, digits = [], []
    for log in logs:
        ident, rest = log.split(" ", 1)
        (digits if rest[0].isdigit() else letters).append((rest, ident, log))
    letters.sort(key=lambda t: (t[0], t[1]))
    return [t[2] for t in letters] + [t[2] for t in digits]`,
why:`Multi-part sort keys and keeping one group in input order (stability) are both tested here.`,
w:["A custom comparison with many cases.","Split into two groups; sort one by a tuple key.",["Split id from rest","Separate letter and digit logs","Sort letters by (rest, id)","Append digits unchanged"],"Sorting digit-logs too, which breaks their original order."]});

// ---------- py.collections ----------
P({id:"lp20",tp:"pyl",c:"py.collections",t:"Count recent requests with a deque",d:"M",pr:1,p:`Build <code>RecentCounter()</code> with <code>ping(t)</code>: record a request at time <code>t</code> (milliseconds, always increasing) and return how many requests happened in the last 3,000 ms, inclusive: in <code>[t − 3000, t]</code>. Old requests should be thrown away so memory stays small.`,
sig:"RecentCounter()",st:R`class RecentCounter:
    def __init__(self):
        pass

    def ping(self, t):
        pass`,
setup:R`def pings(times):
    rc = RecentCounter()
    return [rc.ping(t) for t in times]`,
T:[["pings([1, 100, 3001, 3002])","[1, 2, 3, 3]"],["pings([10])","[1]"],["pings([0, 3000, 3001, 6001, 9002])","[1, 2, 2, 2, 1]"]],
h:["Append t to a deque, then popleft while the oldest is below t − 3000."],
sol:R`from collections import deque

class RecentCounter:
    def __init__(self):
        self.q = deque()

    def ping(self, t):
        self.q.append(t)
        while self.q[0] < t - 3000:
            self.q.popleft()
        return len(self.q)`,
why:`A deque as a sliding time window is the basis of rate limiters and moving averages.`,
w:["Keep every time in a list and count matches each ping: O(n) per ping.","Old times only ever leave from the front: a deque.",["Append the new time","Pop from the left while too old","Return the length"],"Using list.pop(0), which is O(n)."]});

// ---------- py.recursion ----------
P({id:"lp21",tp:"pyl",c:"py.recursion",t:"All balanced bracket strings",d:"H",pr:2,p:`Return every string of <code>n</code> pairs of balanced round brackets, sorted. For n = 2: <code>["(())", "()()"]</code>. Build them recursively: you may add "(" while you have some left, and ")" only while it would close an open one.`,
sig:"brackets(n)",st:R`def brackets(n):
    pass`,
T:[["brackets(1)","['()']"],["brackets(2)","['(())', '()()']"],["brackets(3)","['((()))', '(()())', '(())()', '()(())', '()()()']"],["len(brackets(5))","42"],["brackets(0)","['']"]],
h:["Recurse with (current string, opens used, closes used). Base case: length is 2n."],
sol:R`def brackets(n):
    out = []
    def build(s, opened, closed):
        if len(s) == 2 * n:
            out.append(s)
            return
        if opened < n:
            build(s + "(", opened + 1, closed)
        if closed < opened:
            build(s + ")", opened, closed + 1)
    build("", 0, 0)
    return sorted(out)`,
why:`Generating only valid strings (instead of all 2²ⁿ and filtering) is the core idea of backtracking.`,
w:["Generate all strings of brackets and filter the balanced ones.","Only ever add a bracket that keeps the string valid.",["Base case: full length","Add '(' if any left","Add ')' if it closes one","Collect and sort"],"Allowing ')' when nothing is open."]});

// ---------- py.files ----------
P({id:"lp22",tp:"pyl",c:"py.files",t:"Summarise a CSV as JSON",d:"H",pr:2,p:`<code>text</code> is CSV with a header row <code>category,amount</code>. Return a JSON string (keys sorted, no extra spaces needed beyond json's defaults) mapping each category to <code>{"count": n, "total": t}</code>, with totals rounded to 2 decimals. Skip rows whose amount isn't a number. Use the <code>csv</code> and <code>json</code> modules.`,
sig:"summarise(text)",st:R`def summarise(text):
    pass`,
T:[["summarise('category,amount\\nfood,3.5\\ntravel,10\\nfood,1.25\\n')","'{\"food\": {\"count\": 2, \"total\": 4.75}, \"travel\": {\"count\": 1, \"total\": 10.0}}'"],["summarise('category,amount\\nfood,abc\\nfood,2\\n')","'{\"food\": {\"count\": 1, \"total\": 2.0}}'"],["summarise('category,amount\\n')","'{}'"]],
h:["csv.DictReader(io.StringIO(text)); try float(row['amount']) except ValueError: continue; json.dumps(result, sort_keys=True)."],
sol:R`import csv, io, json

def summarise(text):
    out = {}
    for row in csv.DictReader(io.StringIO(text)):
        try:
            amount = float(row["amount"])
        except ValueError:
            continue
        s = out.setdefault(row["category"], {"count": 0, "total": 0})
        s["count"] += 1
        s["total"] = round(s["total"] + amount, 2)
    return json.dumps(out, sort_keys=True)`,
why:`Reading one format and writing another, while skipping bad rows, is the daily work of data scripts.`,
w:["Split lines on commas by hand.","DictReader gives a dict per row; json.dumps writes the result.",["Read rows with DictReader","Convert amount, skipping bad ones","Accumulate count and total per category","dumps with sort_keys"],"Letting one bad amount crash the whole summary."]});

// ---------- py.venv ----------
P({id:"lp23",tp:"pyl",c:"py.venv",t:"Split a requirement line",d:"E",pr:1,p:`A requirements line looks like <code>"requests>=2.31"</code>, <code>"flask==3.0.0"</code> or just <code>"rich"</code>. Return <code>(name, operator, version)</code>, with empty strings when there's no version. Operators to recognise: <code>==</code>, <code>&gt;=</code>, <code>&lt;=</code>, <code>~=</code>, <code>!=</code>, <code>&gt;</code>, <code>&lt;</code>. Strip spaces.`,
sig:"parse_req(line)",st:R`def parse_req(line):
    pass`,
T:[["parse_req('requests>=2.31')","('requests', '>=', '2.31')"],["parse_req('flask == 3.0.0')","('flask', '==', '3.0.0')"],["parse_req('rich')","('rich', '', '')"],["parse_req('numpy<2')","('numpy', '<', '2')"],["parse_req('django~=4.2')","('django', '~=', '4.2')"]],
h:["Check the two-character operators before the one-character ones, and split on the first one found."],
sol:R`OPS = ["==", ">=", "<=", "~=", "!=", ">", "<"]

def parse_req(line):
    line = line.replace(" ", "")
    for op in OPS:
        if op in line:
            name, version = line.split(op, 1)
            return (name, op, version)
    return (line, "", "")`,
why:`Order matters when one token is a prefix of another: check ">=" before ">".`,
w:["Split on any symbol character.","Try the operators longest first.",["Remove spaces","Look for each operator in order","Split once","No operator means no version"],"Checking '>' before '>=' splits 'a>=1' into 'a' and '=1'."]});

P({id:"lp24",tp:"pyl",c:"py.venv",t:"Does a version satisfy the requirement?",d:"H",pr:2,p:`Write <code>satisfies(version, spec)</code>. The spec is one or more comma-separated clauses like <code>"&gt;=2.30,&lt;3"</code>; every clause must hold. Operators: <code>==, !=, &gt;=, &lt;=, &gt;, &lt;</code>, and <code>~=X.Y</code> meaning <code>&gt;=X.Y</code> and <code>&lt;(X+1)</code>. Compare versions as tuples of numbers, padding with zeros (<code>"3" == "3.0.0"</code>).`,
sig:"satisfies(version, spec)",st:R`def satisfies(version, spec):
    pass`,
T:[["satisfies('2.31.0', '>=2.30,<3')","True"],["satisfies('3.0', '>=2.30,<3')","False"],["satisfies('10.0', '>9.9')","True"],["satisfies('3', '==3.0.0')","True"],["satisfies('4.2.7', '~=4.2')","True"],["satisfies('5.0', '~=4.2')","False"],["satisfies('1.0', '!=1.0.0')","False"]],
h:["Turn versions into tuples of ints without the zeros at the end, then compare with the operator. Split ~= into two clauses."],
sol:R`import operator

OPS = {"==": operator.eq, "!=": operator.ne, ">=": operator.ge, "<=": operator.le, ">": operator.gt, "<": operator.lt}

def vt(v):
    t = [int(x) for x in v.split(".")]
    while t and t[-1] == 0:      # "3.0.0" and "3" become the same tuple
        t.pop()
    return tuple(t)

def satisfies(version, spec):
    v = vt(version)
    for clause in spec.replace(" ", "").split(","):
        if clause.startswith("~="):
            base = clause[2:]
            major = int(base.split(".")[0])
            if not (v >= vt(base) and v < vt(str(major + 1))):
                return False
            continue
        for op in ("==", "!=", ">=", "<=", ">", "<"):
            if clause.startswith(op):
                if not OPS[op](v, vt(clause[len(op):])):
                    return False
                break
    return True`,
why:`Comparing versions as text is a real bug ("10.0" < "9.9"); tuples of numbers compare correctly.`,
w:["Compare the strings directly.","Convert to padded tuples of ints and use the operator module.",["Parse the version","Split the spec into clauses","Handle ~= as two bounds","Every clause must pass"],"Not padding: (3,) != (3, 0, 0)."]});

// ---------- py.classes ----------
P({id:"lp25",tp:"oopcode",c:"py.classes",t:"A Stack class",d:"M",pr:1,p:`Build <code>Stack()</code> with <code>push(x)</code>, <code>pop()</code> (removes and returns the top; raises <code>IndexError("empty stack")</code> when empty), <code>peek()</code> (returns the top without removing, or <code>None</code>), <code>len(stack)</code> via <code>__len__</code>, and <code>__repr__</code> returning <code>"Stack([1, 2])"</code> (bottom to top).`,
sig:"Stack()",st:R`class Stack:
    def __init__(self):
        pass`,
setup:R`def demo():
    s = Stack()
    s.push(1); s.push(2); s.push(3)
    a = s.pop()
    return (a, s.peek(), len(s), repr(s))
def empty_pop():
    try:
        Stack().pop()
    except IndexError as e:
        return str(e)`,
T:[["demo()","(3, 2, 2, 'Stack([1, 2])')"],["Stack().peek()","None"],["empty_pop()","'empty stack'"],["len(Stack())","0"]],
h:["Store items in a list attribute; the end of the list is the top."],
sol:R`class Stack:
    def __init__(self):
        self._items = []

    def push(self, x):
        self._items.append(x)

    def pop(self):
        if not self._items:
            raise IndexError("empty stack")
        return self._items.pop()

    def peek(self):
        return self._items[-1] if self._items else None

    def __len__(self):
        return len(self._items)

    def __repr__(self):
        return f"Stack({self._items})"`,
why:`Wrapping a list in a class with a small, clear interface is the first step of object-oriented design.`,
w:["Use a bare list everywhere.","Hide the list inside a class and expose only stack operations.",["Store a list","push/pop at the end","peek safely","Add __len__ and __repr__"],"Popping from the front (O(n)) instead of the end."]});

P({id:"lp26",tp:"oopcode",c:"py.classes",t:"A 2D vector with operators",d:"H",pr:2,p:`Build <code>Vec(x, y)</code> that supports <code>v + w</code>, <code>v - w</code>, <code>v * k</code> and <code>k * v</code> (scale by a number), <code>v == w</code> (<code>False</code> when the other value isn't a <code>Vec</code>), <code>abs(v)</code> (length), <code>v.dot(w)</code>, and <code>repr(v)</code> as <code>"Vec(1, 2)"</code>. Use the special methods <code>__add__</code>, <code>__sub__</code>, <code>__mul__</code>, <code>__rmul__</code>, <code>__eq__</code>, <code>__abs__</code>, <code>__repr__</code>.`,
sig:"Vec(x, y)",st:R`class Vec:
    def __init__(self, x, y):
        pass`,
T:[["repr(Vec(1, 2) + Vec(3, 4))","'Vec(4, 6)'"],["repr(Vec(5, 5) - Vec(1, 2))","'Vec(4, 3)'"],["repr(Vec(1, -2) * 3)","'Vec(3, -6)'"],["repr(2 * Vec(1, 2))","'Vec(2, 4)'"],["abs(Vec(3, 4))","5.0"],["Vec(1, 2) == Vec(1, 2)","True"],["Vec(1, 2).dot(Vec(3, 4))","11"],["Vec(1, 2) == (1, 2)","False"]],
h:["Each operator method returns a new Vec. __rmul__ handles k * v by calling __mul__. __eq__ should return False for non-Vec objects."],
sol:R`import math

class Vec:
    def __init__(self, x, y):
        self.x, self.y = x, y

    def __add__(self, o):
        return Vec(self.x + o.x, self.y + o.y)

    def __sub__(self, o):
        return Vec(self.x - o.x, self.y - o.y)

    def __mul__(self, k):
        return Vec(self.x * k, self.y * k)

    __rmul__ = __mul__

    def __eq__(self, o):
        return isinstance(o, Vec) and (self.x, self.y) == (o.x, o.y)

    def __abs__(self):
        return math.hypot(self.x, self.y)

    def dot(self, o):
        return self.x * o.x + self.y * o.y

    def __repr__(self):
        return f"Vec({self.x}, {self.y})"`,
why:`Special ("dunder") methods let your own classes work with Python's operators, which is how libraries like fractions and datetime feel built in.`,
w:["Methods named add(), sub() called by hand.","Implement the special methods so operators work.",["__init__ stores x, y","Operators return new Vecs","__rmul__ for k * v","__eq__ checks the type"],"Forgetting __rmul__, so 2 * v raises TypeError."]});
