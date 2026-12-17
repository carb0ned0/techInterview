// Python from zero: each lesson's exercise (fill the blanks / fix the bug) and 3-level hints for the
// lessons' existing problems: what you need to know, how it connects to this problem, then the plan.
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
hz:["A function hands back a value with <code>return</code>. Strings join with <code>+</code>; an f-string puts the value of any expression inside <code>{}</code>; <code>round(x, n)</code> rounds to n decimals.","The empty-name case swaps in a default before building the text, and the text needs its final \"!\". Money is rounded to 2 decimals. The receipt line shouldn't repeat the maths: it calls <code>line_total</code> inside the f-string.","Blanks: <code>\"World\"</code>, <code>\"!\"</code>, <code>2</code>, and <code>line_total(price, qty)</code>."],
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
hz:["<code>//</code> divides and drops the remainder; <code>%</code> gives the remainder. Floats are approximate, so compare them with a small tolerance instead of <code>==</code>.","Each person's share is the floor division and the leftover is the remainder. In the clock, the seconds left after removing hours are split into minutes (divide by 60) and seconds (remainder after 60). Two floats are close when the size of their difference is tiny.","Blanks: <code>//</code> and <code>%</code>; then <code>60</code> and <code>%</code>; then <code>1e-9</code>."],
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
hz:["An if / elif chain runs only the first branch whose condition is true, so narrower conditions must come before broader ones. In <code>a or b</code>, each side is a separate condition, and a non-empty string is always truthy.","<code>over &lt;= 20</code> is also true for 5 over and for 0 over, so it swallows every smaller case. <code>day == \"Sat\" or \"Sun\"</code> means <code>(day == \"Sat\") or \"Sun\"</code>, which is truthy for any day.","Check the bands from smallest to largest (≤ 0, then ≤ 10, then ≤ 20, else 500). Compare day with both names: <code>day in (\"Sat\", \"Sun\")</code>."],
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
hz:["Track running values (smallest, largest, total) while a for loop visits each item; start them from a real item, not 0. A while loop repeats until its condition fails. <code>range(start, stop, -1)</code> counts down and excludes stop.","Both trackers start at the first item. Each round adds the current item to the total. Digital root repeats while n has two or more digits, replacing n with its digit sum. To include 1 when counting down, the stop must be one below it.","Blanks: <code>0</code>, <code>x</code>, <code>10</code>, <code>total</code>, and <code>0</code>."],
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
hz:["Default values are created once, when <code>def</code> runs. A function without <code>return</code> gives back None. A function is a value: writing its name refers to it, adding <code>()</code> calls it.","The shared default list keeps tags from earlier calls. <code>calc</code> computes the answer and then throws it away. <code>multiplier</code> calls the inner function with no argument instead of handing the function back.","Make the default <code>None</code> and create a new list inside when it's None; put <code>return</code> in front of the <code>apply(...)</code> call; return <code>times</code> without brackets."],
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

// ---------- 3-level hints and constraints for the lessons' existing problems ----------
// py.start
PX("py1",{hz:[
"An f-string puts values inside text: <code>f\"Hello, {name}!\"</code>. An empty string is falsy, so <code>name or \"World\"</code> picks \"World\" when name is empty.",
"The only special case is the empty name; otherwise the name goes straight into the greeting. Return the string rather than printing it.",
"Return <code>f\"Hello, {name or 'World'}!\"</code>, or use an if to replace an empty name first."]});
PX("py2",{cons:["0 ≤ seconds < 10⁷"],hz:[
"<code>//</code> gives whole units and <code>%</code> the remainder. An hour is 3600 seconds, a minute 60. <code>f\"{m:02d}\"</code> pads to two digits.",
"Hours are the seconds // 3600. What's left after the hours (seconds % 3600) splits into minutes (// 60), and the last remainder (% 60) is the seconds.",
"Compute h, m and s with those three expressions and return <code>f\"{h}:{m:02d}:{s:02d}\"</code>."]});
PX("lp1",{cons:["0 ≤ amount ≤ 10⁶"],hz:[
"Greedy change: take as many of the biggest coin as fit, then move to the next. <code>amount // coin</code> is how many fit; <code>amount % coin</code> is what's left.",
"Loop over the coins from biggest to smallest; only coins that fit at least once go into the dict, and the amount shrinks to the remainder each time.",
"For each coin in the list: if amount ≥ coin, store <code>amount // coin</code> under that coin and set <code>amount %= coin</code>. Return the dict."]});
PX("lp2",{cons:["1 ≤ len(items) ≤ 100"],hz:[
"f-strings can align and pad: <code>f\"{s:&lt;10}\"</code> left-aligns in 10 characters, <code>f\"{x:&gt;8.2f}\"</code> right-aligns a number with 2 decimals. The width itself can be a variable: <code>{s:&lt;{w}}</code>.",
"Add the TOTAL row first, so the widths account for it. The name width is the longest name; the price width is the longest price once formatted with 2 decimals.",
"rows = items + [(\"TOTAL\", sum of prices)]; compute both widths with <code>max</code>; return one f-string per row with the name padded left, two spaces, and the price padded right."]});
PX("bpy-start-1",{hz:[
"<code>*</code> multiplies; <code>round(x, 2)</code> rounds to 2 decimals and returns the result.",
"The function only needs one expression: the product of price and quantity, rounded.",
"Return <code>round(price * qty, 2)</code>."]});
PX("bpy-start-2",{hz:[
"A list comprehension builds a list from a loop in one line; tuple unpacking (<code>for name, price, qty in items</code>) names the parts of each item.",
"Each output line is an f-string with the name, the quantity and the line's total, which line_total from part 1 already computes.",
"Keep line_total. Return <code>[f\"{name} x{qty} = {line_total(price, qty)}\" for name, price, qty in items]</code>."]});
PX("bpy-start-3",{hz:[
"Build bigger results from the functions you already have; <code>sum</code> of a generator adds up values; lists join with <code>+</code>.",
"The subtotal is the sum of the line totals, the tax is the subtotal times the rate, and the total adds them, each rounded to 2 decimals. The item lines come from receipt_lines.",
"Keep parts 1 and 2. Compute subtotal, tax and total; return <code>receipt_lines(items) + [three f-strings]</code>."]});
// py.vars
PX("py3",{hz:[
"Arithmetic follows the usual order: multiply and divide before adding. <code>round(x, 1)</code> rounds to one decimal.",
"Apply the formula F = C × 9 / 5 + 32 to the input, then round the result.",
"Return <code>round(c * 9 / 5 + 32, 1)</code>."]});
PX("py4",{hz:[
"Python can assign several names at once: <code>a, b = b, a</code> builds the right-hand tuple first, then unpacks it.",
"Because the right side is evaluated before anything is assigned, no temporary variable is needed.",
"Swap with one multiple assignment and return <code>a, b</code> (a tuple)."]});
PX("lp3",{cons:["0 ≤ seconds < 10⁷"],hz:[
"<code>//</code> and <code>%</code> split a number into whole units and a remainder. 3600 seconds make an hour and 60 make a minute. <code>:02d</code> pads to two digits.",
"First take out the hours; the remainder after hours gives the minutes; the remainder after minutes gives the seconds.",
"h = seconds // 3600, m = seconds % 3600 // 60, s = seconds % 60; return the f-string with minutes and seconds padded."]});
PX("lp4",{cons:["1 ≤ len(a), len(b) ≤ 10⁴","No leading zeros except for \"0\""],hz:[
"School addition works right to left with a carry. A digit character becomes a number with <code>ord(ch) - ord(\"0\")</code>. <code>total % 10</code> is the digit to write and <code>total // 10</code> the carry.",
"Use one index into each string, starting at the last digit. Keep looping while either string has digits left or a carry remains; a finished string contributes 0.",
"i, j at the ends, carry 0, out []; loop while i ≥ 0 or j ≥ 0 or carry: add carry and the available digits, append total % 10, set carry; reverse out and join it."]});
PX("bpy-vars-1",{hz:[
"Arithmetic operators follow the maths order; <code>round(x, 1)</code> rounds to one decimal.",
"Apply c × 9 / 5 + 32 and round.",
"Return <code>round(c * 9 / 5 + 32, 1)</code>."]});
PX("bpy-vars-2",{hz:[
"Brackets change the order of operations: subtract first, then multiply and divide.",
"The reverse formula is (f − 32) × 5 / 9, rounded to one decimal.",
"Keep c_to_f. Add f_to_c returning <code>round((f - 32) * 5 / 9, 1)</code>."]});
PX("bpy-vars-3",{hz:[
"Converting through a common unit (Celsius) means you need only \"to Celsius\" and \"from Celsius\" for each unit, not every pair. A dict of small functions (lambdas) can hold them.",
"Look up how to turn the source unit into Celsius, then how to turn Celsius into the target. If either unit isn't in the tables, return None.",
"Keep parts 1 and 2. Build a to_c dict and a from_c dict of lambdas; check both units exist; return <code>round(from_c[to](to_c[frm](value)), 2)</code>."]});
// py.control
PX("py5",{cons:["score is an int"],hz:[
"An if / elif chain stops at the first true condition, so checking from the highest band down means each later check only sees lower scores.",
"Handle the invalid range first (a guard clause), then test 90, 80, 70 and 60 in that order, with \"F\" for anything left.",
"If score is outside 0–100 return \"invalid\"; then return \"A\", \"B\", \"C\" or \"D\" for ≥ 90, ≥ 80, ≥ 70, ≥ 60; otherwise \"F\"."]});
PX("py6",{hz:[
"<code>year % 4 == 0</code> tests divisibility. The rule has an exception (centuries) and an exception to the exception (every 400 years).",
"A year is a leap year when it's divisible by 4 and, in addition, either not a century or divisible by 400.",
"Return <code>year % 4 == 0 and (year % 100 != 0 or year % 400 == 0)</code>."]});
PX("lp5",{cons:["year ≥ 1"],hz:[
"Use a guard clause for an invalid month. Leap years: divisible by 4, except centuries, which must be divisible by 400. <code>month in (4, 6, 9, 11)</code> checks a group in one go.",
"After the guard, February is the only month that depends on the year; four months have 30 days and the rest have 31.",
"Return None if not 1 ≤ month ≤ 12; if month == 2 return 29 or 28 using an is_leap helper; return 30 for April, June, September and November; otherwise 31."]});
PX("lp6",{cons:["0 ≤ income ≤ 10⁹"],hz:[
"Progressive tax charges each band's rate only on the slice of income inside that band. A list of (low, high, rate) tuples describes the bands.",
"For each band the income reaches (income &gt; low), the taxed slice runs from low up to the smaller of income and high.",
"Loop over the bands; when income &gt; low add <code>(min(income, high) - low) * rate</code>; return the total rounded to 2 decimals."]});
PX("bpy-control-1",{hz:[
"<code>max(0, x)</code> returns x, or 0 if x is negative.",
"How far over is the speed minus the limit, but never below zero.",
"Return <code>max(0, speed - limit)</code>."]});
PX("bpy-control-2",{hz:[
"An if / elif chain runs only the first true branch, so the bands must be checked from smallest to largest.",
"Use over from part 1, then: 0 means no fine, up to 10 means 100, up to 20 means 200, anything more 500.",
"Keep over. Add fine: d = over(speed, limit); return 0, 100, 200 or 500 with an if / elif chain in that order."]});
PX("bpy-control-3",{hz:[
"Guard clauses handle the \"nothing to do\" case first. <code>min(x, cap)</code> limits a value.",
"Start from fine; if it's 0 return 0 straight away (no extras without a fine). Otherwise double it in a school zone, then add 50 for each previous offence, and cap at 1,000.",
"Keep parts 1 and 2. Add total_fine: f = fine(...); return 0 if f == 0; double if school; add 50 × previous; return <code>min(f, 1000)</code>."]});
// py.loops
PX("py7",{cons:["1 ≤ n ≤ 10⁴"],hz:[
"<code>i % 3 == 0</code> tests divisibility; a number divisible by both 3 and 5 is divisible by 15. <code>range(1, n + 1)</code> includes n.",
"Check the \"both\" case first, because an if / elif chain stops at the first match.",
"Loop i from 1 to n; append \"FizzBuzz\", \"Fizz\", \"Buzz\" or <code>str(i)</code> using the checks 15, 3, 5; return the list."]});
PX("py8",{cons:["0 ≤ n ≤ 10¹⁸"],hz:[
"<code>n % 10</code> is the last digit and <code>n //= 10</code> removes it. A while loop repeats until a condition fails.",
"Two loops: the inner one adds up the digits of n; the outer one repeats that while n still has two or more digits.",
"While n ≥ 10: set total to 0, add digits with the inner loop until n is 0, then set n = total. Return n."]});
PX("lp7",{cons:["1 ≤ n ≤ 10⁴","Divisors are positive"],hz:[
"<code>\"\".join(...)</code> glues strings together; a generator expression can pick the words whose divisor divides i. An empty string is falsy.",
"For each number, collect the words of every matching rule in order; if none match, the joined word is empty, so <code>word or str(i)</code> falls back to the number.",
"Loop i from 1 to n; <code>word = \"\".join(w for d, w in rules if i % d == 0)</code>; append <code>word or str(i)</code>; return the list."]});
PX("lp8",{cons:["Up to 100 × 100"],hz:[
"Keep four boundaries: top, bottom, left, right. Each lap walks the outer ring of the remaining rectangle and then shrinks the boundaries inward.",
"Walk the top row, then the right column, then (if a row remains) the bottom row backwards, then (if a column remains) the left column upwards. The checks stop single rows or columns being visited twice.",
"Return [] for an empty grid; loop while top ≤ bottom and left ≤ right doing the four walks with <code>range</code>, moving top down, right left, bottom up and left right after each."]});
PX("bpy-loops-1",{hz:[
"A running total starts at 0 and grows inside a for loop.",
"Visit each number once and add it to the total; an empty list leaves the total at 0.",
"total = 0; for each x add it; return total."]});
PX("bpy-loops-2",{hz:[
"Track the best value seen so far; start it at a real item so all-negative lists work.",
"Guard the empty list first (return None). Then start with the first item and replace it whenever a bigger one appears.",
"Keep my_sum. Add my_max: if not nums return None; best = nums[0]; loop over the rest updating best; return best."]});
PX("bpy-loops-3",{hz:[
"One loop can update several running values at once: smallest, largest and total.",
"Start smallest and largest at the first item and the total at 0; after the loop, the mean is total / length, rounded to 2 decimals.",
"Keep parts 1 and 2. Add stats: None for empty; lo = hi = nums[0]; for each x update lo, hi and total; return <code>(lo, hi, round(total / len(nums), 2))</code>."]});
// py.functions
PX("py9",{hz:[
"Default values are evaluated once, when <code>def</code> runs, so a default <code>[]</code> would be shared by every call. <code>None</code> is the usual \"not given\" marker.",
"Use None as the default; inside the function, if bucket is None, create a fresh list. Then append and return as normal.",
"<code>def add_item(item, bucket=None)</code>; if bucket is None: bucket = []; append item; return bucket."]});
PX("py10",{hz:[
"<code>*nums</code> collects any number of positional arguments into a tuple. A parameter after it, like <code>scale=1</code>, must be passed by keyword.",
"The tuple can be summed directly; multiply the sum by scale.",
"Return <code>sum(nums) * scale</code>."]});
PX("lp9",{hz:[
"A function can define another function and return it; the inner function remembers the outer function's variables (a closure). <code>*fs</code> collects any number of functions.",
"multiplier returns an inner function using k. compose returns a function that runs the functions from last to first, feeding each result into the next. repeat returns a function that applies f n times in a loop.",
"Write each as an outer function containing <code>def run(x)</code>: multiplier returns x * k; compose loops over <code>reversed(fs)</code> updating x; repeat loops n times updating x. Each outer function returns run."]});
PX("bpy-functions-1",{hz:[
"A chain of ifs with early returns maps each operator to its operation; a function with no matching branch should return None explicitly.",
"Division needs a guard: if b is 0, return None instead of dividing. Any other operator symbol also returns None.",
"One <code>if op == ...: return ...</code> per operator, with <code>a / b if b != 0 else None</code> for division, and <code>return None</code> at the end."]});
PX("bpy-functions-2",{hz:[
"<code>\"3 + 4\".split()</code> gives <code>[\"3\", \"+\", \"4\"]</code>; <code>float(\"2.5\")</code> converts text to a number.",
"Unpack the three tokens, convert both numbers, and let apply from part 1 do the arithmetic.",
"Keep apply. Add calc: <code>a, op, b = expr.split()</code>; return <code>apply(op, float(a), float(b))</code>."]});
PX("bpy-functions-3",{hz:[
"After splitting, numbers are at even positions and operators at odd positions. <code>range(1, len(tokens), 2)</code> visits the operators.",
"Keep a running value starting with the first number; for each operator, combine the running value with the number after it using apply. Stop with None as soon as a step fails; an empty expression returns start.",
"Keep parts 1 and 2. Add calc_chain: split; return start if empty; value = float(tokens[0]); loop over operator positions updating value with apply and returning None if it's None; return value."]});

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
hz:["Multiplying a list repeats references to the same objects. Slices take <code>a[start:stop]</code>, and a missing stop means \"to the end\". <code>a.sort()</code> sorts in place and returns None; <code>sorted(a)</code> returns a new list.","<code>[row] * rows</code> stores one row object several times, so setting a cell changes every row. With n = 0, <code>a[-0:]</code> is <code>a[0:]</code>, the whole list. <code>sorted_copy</code> returns None and also changes the caller's list.","Build the grid with a comprehension that makes a new row for each index; start the slice at <code>len(a) - n</code> (which is safe for 0); return <code>sorted(a)</code>."],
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
hz:["<code>d.get(k, default)</code> reads a key safely. A bound method like <code>counts.get</code> is itself a function you can pass around. Sets have <code>&amp;</code> (both), <code>|</code> (either) and <code>-</code> (only the left). An empty set is <code>set()</code>, because <code>{}</code> is an empty dict.","Counting uses get with a default of 0. To find the key with the biggest value, <code>max</code> compares keys by <code>counts.get(key)</code>. Shared values are the intersection of two sets. has_pair needs an empty set that grows as you go, so each number checks only the ones before it.","Blanks: <code>get</code>, <code>get</code>, <code>&amp;</code>, and <code>set()</code>."],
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
hz:["<code>split()</code> with no argument splits on any run of whitespace and ignores the ends; <code>split(\" \")</code> splits on every single space and keeps empty strings. A method needs <code>()</code> to run. <code>ord</code> and <code>chr</code> convert letters to codes and back, and <code>%</code> wraps a number into a range.","normalise keeps the empty pieces, so the extra spaces survive. initials returns the method object instead of the uppercase string. shift adds k to the code but never wraps, so z plus 3 lands on punctuation.","Use plain <code>split()</code> in normalise; add brackets to call <code>upper</code>; in shift, turn each letter into 0–25, add k, take <code>% 26</code>, then add <code>ord(\"a\")</code> back."],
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
hz:["A comprehension reads <i>expression</i> <code>for</code> <i>item</i> <code>in</code> <i>items</i> <code>if</code> <i>condition</i>. A conditional expression is <code>a if cond else b</code>. Several for clauses nest left to right. <code>enumerate</code> yields (index, item). Brackets-free <code>(... for ...)</code> inside a call is a generator expression.","long_words drops items, so it needs a filter. labels keeps every item and chooses a value, so its <code>if</code> sits at the front with an <code>else</code>. pairs is just a second for clause, which needs its <code>in</code>. index_of needs positions, and a later duplicate overwrites the earlier one. total_len passes a generator straight to sum.","Blanks: <code>if</code>, <code>if</code>, <code>in</code>, <code>enumerate</code>, and <code>for</code>."],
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
hz:["An except clause only catches the exception types it names. When an exception jumps out of a loop, the loop is over. <code>raise</code> signals an error; returning an exception object just hands back an ordinary value.","safe_ratio names the wrong exception, so dividing by zero still crashes. parse_all wraps the whole loop, so the first bad item ends it. check_age gives the error back as a normal value, so describe_age prints it as if it were an age.","Catch ZeroDivisionError; move the try inside the loop around the single <code>int(s)</code> call and skip that item on failure; change <code>return</code> to <code>raise</code> in check_age."],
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
PX("py11",{cons:["0 ≤ len(nums) ≤ 10⁴","0 ≤ k ≤ 10⁹"],hz:[
"Slices make new lists: <code>a[-k:]</code> is the last k items and <code>a[:-k]</code> everything before them. <code>k % len(a)</code> removes the full turns that change nothing.",
"Rotating right by k moves the last k items to the front. Rotating by the length (or a multiple) gives the same list, so reduce k first. Watch the empty list (you can't take % 0) and k = 0 (since <code>a[-0:]</code> is the whole list).",
"Return [] for an empty list; reduce k with % len; if k is 0 return a copy, otherwise return the last k items joined to the rest."]});
PX("py12",{cons:["0 ≤ len(items) ≤ 10⁴","1 ≤ n"],hz:[
"<code>range(0, len(items), n)</code> counts 0, n, 2n, …, the start of each chunk. A slice past the end just stops early, without an error.",
"Each chunk is the slice from a start index to start + n. The last slice may be shorter, which is exactly what's wanted.",
"Loop over the chunk starts with a step of n and collect <code>items[start:start + n]</code> for each, for example in a list comprehension."]});
PX("lp10",{cons:["0 ≤ len(a) ≤ 10⁴","0 ≤ k ≤ 10⁹"],hz:[
"Negative slices count from the end: <code>a[-k:]</code> is the last k items. <code>%</code> wraps a big k into the range 0 … len − 1. <code>a[:]</code> is a copy.",
"Items that fall off the right come back at the front, so the answer is the tail followed by the head. Rotating by a multiple of the length changes nothing, which is why k is reduced first. The empty list and k = 0 need their own handling.",
"If a is empty return []. Set k to k % len(a). If k is 0 return a copy; otherwise join the last k items with the first len − k items."]});
PX("lp11",{cons:["2 ≤ len(nums) ≤ 10⁵","the products fit in a normal integer","no division"],hz:[
"A prefix product is the product of everything before a position; a suffix product is the product of everything after it. Both can be built in one pass each, keeping a running product.",
"The answer at i is (product left of i) × (product right of i). Store the left products in the output list on a forward pass, then multiply in the right products on a backward pass, so no division is needed (and zeros cause no trouble).",
"Start the output as all 1s. Forward: keep a running left product, write it to position i, then multiply in nums[i]. Backward: keep a running right product, multiply it into position i, then multiply in nums[i]. Return the output."]});
PX("bpy-lists-1",{hz:[
"<code>x in a</code> checks membership. <code>a + [x]</code> builds a new list; <code>a[:]</code> copies. <code>append</code> would change the original, which the task forbids.",
"There are only two cases: the item is already there (return an unchanged copy) or it isn't (return a new list with it on the end). Either way the caller's list must stay untouched.",
"If the item is in todos, return a copy; otherwise return todos plus a one-item list."]});
PX("bpy-lists-2",{hz:[
"A list comprehension with a filter (<code>[t for t in todos if ...]</code>) builds a new list keeping only the items you want.",
"Completing removes <b>every</b> copy of the item, and when the item is missing nothing is removed, so a filter that keeps everything not equal to it covers both cases. <code>list.remove</code> would only drop the first copy and change the original.",
"Keep part 1. Add complete: return a new list of the todos that are not equal to the item."]});
PX("bpy-lists-3",{hz:[
"<code>a.index(x)</code> gives the position of the first x. Python swaps two items in one line: <code>a[i], a[j] = a[j], a[i]</code>.",
"Work on a copy so the original isn't changed. Find the item's position; only swap if it exists and isn't already first (position 0 has nobody before it).",
"Keep parts 1 and 2. Add move_up: copy the list; if the item is in it, find its index i; if i is above 0, swap positions i − 1 and i; return the copy."]});
// py.dicts
PX("py13",{cons:["0 ≤ len(d) ≤ 10⁴","keys are comparable, values hashable"],hz:[
"<code>d.items()</code> gives (key, value) pairs. <code>setdefault(k, [])</code> returns the list stored at k, creating an empty one first if needed.",
"Several keys can share a value, so each new key maps to a <b>list</b> of old keys. Walk the pairs and add each old key to the list for its value; sort the lists at the end.",
"Make an empty result dict; for each key and value, append the key to the list at result[value] (created on first use); then sort every list and return the dict."]});
PX("py14",{cons:["0 ≤ len(a), len(b) ≤ 10⁴"],hz:[
"Converting to sets removes duplicates. <code>&amp;</code> is \"in both\", <code>-</code> is \"in the left but not the right\". <code>sorted</code> turns a set into a sorted list.",
"All three answers are set operations on the same two sets: the intersection, a minus b, and b minus a. Sorting each makes the order predictable.",
"Build a set from each list, then return a tuple of the three sorted results: both, only the first, only the second."]});
PX("lp12",{cons:["0 ≤ number of lines ≤ 10³","each line ≤ 200 characters"],hz:[
"An inverted index maps each word to the set of places it appears. <code>enumerate(lines, 1)</code> numbers lines from 1. <code>strip(\".,!?\")</code> removes punctuation from the ends. Set intersection <code>&amp;</code> keeps what's in all sets.",
"Building: for every word on every line (lowercased and stripped), add the line number to that word's set. Searching: a line matches only if it contains every query word, which is the intersection of their sets; a word that's not in the index gives an empty set, so the result becomes empty.",
"build_index: for each numbered line, for each cleaned non-empty word, add the line number to index[word] (created as an empty set). search: lowercase and split the query; return [] if empty; start from a copy of the first word's set and intersect with each other word's set (empty if missing); return it sorted."]});
PX("bpy-dicts-1",{hz:[
"<code>text.lower().split()</code> gives the words. <code>w.strip(\".,!?\")</code> removes punctuation from the ends only. <code>counts[w] = counts.get(w, 0) + 1</code> counts.",
"Each word has to be cleaned the same way before it's counted, or \"Hi\" and \"hi!\" would be different keys. Stripping can leave an empty string (a lone \"!\"), which should be skipped.",
"Lowercase and split the text; for each word strip the punctuation; if anything is left, add one to its count; return the counts dict."]});
PX("bpy-dicts-2",{hz:[
"<code>sorted(d, key=...)</code> sorts the keys. A key that returns a tuple sorts by the first item, then the second. Negating a number reverses its order.",
"You want highest count first and, for equal counts, alphabetical order. The sort key <code>(-count, word)</code> does both at once. Then take the first k.",
"Keep part 1. Add top_words: get the counts, sort the words by (minus their count, the word), and return the first k."]});
PX("bpy-dicts-3",{hz:[
"An f-string like <code>f\"{w}: {n}\"</code> builds each line. <code>len(d)</code> is the number of keys, here the distinct words.",
"Reuse both earlier parts: top_words gives the order, word_counts gives each number and the distinct total. The report is a list of lines with one extra line at the end.",
"Keep parts 1 and 2. Add report: get the counts; make a line \"word: count\" for each of the top k words; append \"(N distinct words)\" using the size of the counts; return the list."]});
PX("h6",{cons:["1 ≤ len(strs) ≤ 10⁴","0 ≤ len(strs[i]) ≤ 100","lowercase letters"],hz:[
"Two words are anagrams when they contain the same letters the same number of times, so they become identical when their letters are sorted. A dict of lists (or <code>defaultdict(list)</code>) groups items by a key.",
"Use a signature that all anagrams share, such as the sorted letters joined into a string (or a tuple of 26 counts), as the dict key. Each word goes into the list for its signature, so every group is collected in one pass.",
"Make a dict from signature to list; for each word compute its signature and append the word to that list; return the dict's values as a list."]});
PX("h3",{cons:["1 ≤ len(nums) ≤ 10⁵","−10⁹ ≤ nums[i] ≤ 10⁹"],hz:[
"A set answers \"have I seen this?\" in O(1) on average, and it stores each value only once.",
"Walk the numbers keeping a set of those seen so far. The moment a number is already in the set, you've found a repeat. (Alternatively, a list with repeats is longer than its set.)",
"Make an empty set; for each number, return True if it's in the set, otherwise add it; after the loop return False."]});
// py.strings
PX("py15",{cons:["0 ≤ len(s) ≤ 10⁴","words separated by single spaces"],hz:[
"<code>w[:1]</code> is the first character, or \"\" for an empty word, so it never fails. <code>upper()</code> and <code>lower()</code> return new strings. <code>\" \".join(...)</code> glues the words back together.",
"Each word becomes its first letter uppercased plus the rest lowercased. Splitting on a single space and joining with one keeps the spacing exactly as it was.",
"Split on \" \"; for each word build first-letter-upper + rest-lower; join the results with single spaces."]});
PX("py16",{cons:["0 ≤ len(s) ≤ 10⁵"],hz:[
"A run is a block of the same character in a row. Two indexes, i at the start of a run and j moving right while the character matches, measure it: the run length is j − i.",
"Process the string run by run: from i, push j forward while s[j] equals s[i], record the character and the count, then jump i to j. Collect pieces in a list and join once at the end to stay O(n).",
"Start i at 0 and an empty list; while i is inside the string, move j from i to the end of the run, append character + str(length), set i to j; return the joined list."]});
PX("lp13",{cons:["0 ≤ len(s) ≤ 10⁵","letters only in s; counts can have several digits"],hz:[
"Encoding scans runs with two indexes. Decoding has to read a number that may have several digits: collect digits in a string until you hit a letter, then <code>int</code> it. <code>ch * n</code> repeats a character.",
"encode is the run scan, writing count then character. decode walks the text: digits extend the current number, and a letter ends it, so append the letter repeated that many times and reset the number.",
"encode: scan runs, append f\"{length}{char}\" for each, join. decode: keep a digit buffer; for each character, if it's a digit add it to the buffer, otherwise append char × int(buffer) and clear the buffer; join and return."]});
PX("bpy-strings-1",{hz:[
"<code>s.split()</code> with no argument splits on any run of whitespace and ignores whitespace at the ends.",
"Splitting that way gives exactly the words; joining them with a single space rebuilds the text with clean spacing.",
"Return the words from split(), joined with one space."]});
PX("bpy-strings-2",{hz:[
"<code>enumerate</code> gives each word's position, so you can treat the first word differently. <code>capitalize()</code> uppercases the first letter and lowercases the rest. A set makes the small-word check fast.",
"Tidy and lowercase first. Then every word is capitalised except small words, and only when they're not first: position 0 is always capitalised.",
"Keep part 1. Define the set of small words. headline: tidy, lowercase and split; for each (i, word), keep it lowercase if i > 0 and it's small, else capitalise; join with spaces."]});
PX("bpy-strings-3",{hz:[
"<code>c.isalnum()</code> is True for letters and digits. <code>\"\".join(...)</code> rebuilds a string from kept characters. <code>replace(\" \", \"-\")</code> swaps spaces for dashes.",
"Order matters: lowercase, drop every character that isn't a letter, digit or space, then tidy (dropping punctuation can leave double spaces), and only then turn spaces into dashes.",
"Keep parts 1 and 2. slug: lowercase; keep only alphanumeric characters and spaces; tidy the result; replace the spaces with \"-\"."]});
PX("w3",{cons:["1 ≤ len(s) ≤ 10⁴"],hz:[
"<code>split()</code> gives the words (ignoring extra spaces), <code>[::-1]</code> reverses a list, and <code>\" \".join</code> rebuilds the sentence.",
"Only the order of the words changes, not the letters inside them, so work on the list of words rather than the characters.",
"Split into words, reverse the list, join with single spaces."]});
PX("h4",{cons:["1 ≤ len(s), len(t) ≤ 5·10⁴","lowercase letters"],hz:[
"Anagrams have the same letter counts. A dict (or Counter, or a 26-slot list) counts letters in O(n). Different lengths can never be anagrams.",
"Count the letters of s, then walk t and use them up: if t needs a letter that has run out (count 0 or missing), they're not anagrams. With equal lengths, never running out means every count ends at exactly 0.",
"If the lengths differ return False; count s's letters; for each letter of t, return False if its count is 0, otherwise subtract 1; return True."]});
PX("t1",{cons:["1 ≤ len(s) ≤ 2·10⁵","printable ASCII"],hz:[
"Two pointers, one from each end, can compare characters moving inward. <code>isalnum()</code> picks out letters and digits; <code>lower()</code> ignores case.",
"Skip anything that isn't a letter or digit on either side, then compare the two characters case-insensitively. A mismatch means no; if the pointers meet, it's a palindrome. This avoids building a cleaned copy.",
"Set left to 0 and right to the end; while left < right: move left past non-alphanumerics, move right past non-alphanumerics, return False if the lowercase characters differ, otherwise step both inward; return True."]});
// py.comprehension
PX("py17",{cons:["0 ≤ len(nums) ≤ 10⁴"],hz:[
"A list comprehension <code>[expr for x in xs if cond]</code> builds a list; the if at the end filters. <code>x % 2</code> is 1 (truthy) for odd numbers.",
"Keep only the odd numbers (a filter) and square each kept one (the expression). The order is preserved automatically.",
"Return a comprehension that squares x for every x in nums where x is odd."]});
PX("py18",{cons:["0 ≤ len(text) ≤ 10⁴"],hz:[
"A dict comprehension <code>{key: value for ...}</code> builds a dict. If a key appears twice, the later value just overwrites the earlier one.",
"Split the text into words, use the lowercased word as the key and its length as the value. Repeated words collapse into one key, which gives \"distinct\" for free.",
"Return a dict comprehension mapping w.lower() to len(w) for every w in text.split()."]});
PX("py19",{cons:["0 ≤ total items ≤ 10⁴"],hz:[
"A comprehension can have several for clauses; they nest in the order written, so the first is the outer loop.",
"Row by row means the outer loop goes over the rows and the inner loop over the items in each row; the expression is just the item.",
"Return [x for row in grid for x in row]."]});
PX("lp14",{cons:["0 ≤ total items ≤ 10⁴"],hz:[
"Nested comprehensions read like nested loops, outer first; the filter if comes after the for clauses.",
"Go over rows, then numbers in each row, keep the even ones, and square them. Everything fits in one comprehension: expression, two for parts, one if.",
"Return a comprehension of x * x for row in grid for x in row if x is even."]});
PX("lp15",{cons:["matrices up to 50 × 50","rectangular (all rows the same length)"],hz:[
"Transposing swaps rows and columns: the new row j is the old column j. Entry [i][j] of a product is the dot product of row i of a with column j of b. <code>zip</code> pairs two sequences item by item.",
"Matrix multiplication only works when a's column count equals b's row count, so check the shapes first (and empty inputs). Transposing b turns its columns into rows, so each entry becomes a sum over zip(row, column).",
"transpose: for each column index j build [row[j] for each row] (empty matrix gives []). matmul: return None if either is empty or the shapes don't fit; transpose b; for each row of a and each column of b, sum the products of paired items."]});
PX("bpy-comprehension-1",{hz:[
"<code>d.items()</code> gives (name, marks). A dict comprehension can filter with an if at the end. An empty list is falsy. <code>round(x, 1)</code> rounds to one decimal.",
"Each student's average is sum ÷ count, but an empty list would divide by zero, so the filter must skip students with no marks.",
"Return a dict comprehension mapping each name to round(sum(marks) / len(marks), 1), keeping only students whose marks list is non-empty."]});
PX("bpy-comprehension-2",{hz:[
"<code>sorted</code> accepts a generator expression directly, so you don't need an extra list. A filter keeps only matching items.",
"Reuse averages from part 1 instead of recomputing; keep the names whose average reaches the cut (at least, so ≥), then sort them.",
"Keep part 1. Add passed: return sorted names from averages(grades).items() whose average is ≥ cut."]});
PX("bpy-comprehension-3",{hz:[
"A small helper function keeps a comprehension readable. Checking thresholds from highest to lowest lets each if return early.",
"The letter depends only on the average, so put the threshold logic in its own function and call it inside a dict comprehension over the averages.",
"Keep parts 1 and 2. Write letter(avg) returning A, B, C or F by checking 85, 70, 55 in that order. letters: a dict comprehension mapping each name to letter(its average)."]});
// py.errors
PX("py20",{hz:[
"<code>int(\"x\")</code> raises ValueError. <code>try</code> / <code>except ValueError</code> catches just that one error and lets anything else surface.",
"Converting either works (return the number) or raises ValueError (return the default). Catching only ValueError keeps unexpected bugs visible.",
"Try to return int(text); in an except ValueError block, return default."]});
PX("py21",{hz:[
"<code>raise ValueError(\"message\")</code> signals bad input with a clear message. <code>isinstance(q, int)</code> checks the type.",
"Check the rules in order: quantity must be an int and above 0, and price can't be negative. Any failure raises with its own message; if everything passes, return quantity × price. The tests' check function catches the error and shows the message.",
"Read quantity and price; raise ValueError if quantity isn't a positive int; raise ValueError if price < 0; otherwise return their product."]});
PX("lp16",{cons:["0 ≤ number of lines ≤ 10⁴"],hz:[
"A function can raise ValueError with a message, and the caller reads it with <code>except ValueError as e</code> and <code>str(e)</code>. <code>enumerate(lines, 1)</code> numbers from 1. <code>str.partition(\"@\")</code> splits at the first @.",
"Split the work in two. parse_record validates one line and raises on the first problem, checked in the order the task lists. parse_all loops over the lines with the try <b>inside</b> the loop, so a bad line is recorded as (line number, message) and the loop carries on.",
"parse_record: split on commas and strip; check field count, empty name, age (digits and 0–150), and email (exactly one @ with text both sides), raising the matching message; return (name, int age, email). parse_all: for each numbered line, try to append the parsed record, and on ValueError append (number, message); return both lists."]});
PX("bpy-errors-1",{hz:[
"<code>int(\"2.5\")</code> raises ValueError but <code>float(\"2.5\")</code> works. You can raise a new ValueError with your own message inside an except block.",
"Try the stricter conversion first (int), then fall back to float; if both fail, raise with the original text in the message. Strip the spaces first, but report the text exactly as given.",
"Strip the text; try to return int of it; if that fails try to return float of it; if that fails too, raise ValueError(\"not a number: \" + the original text)."]});
PX("bpy-errors-2",{hz:[
"Catching an exception raised by another function works the same way as catching a built-in one.",
"read_or is a thin wrapper: call to_number, and if it raises ValueError, hand back the default instead.",
"Keep part 1. Add read_or: try to return to_number(s); on ValueError return default."]});
PX("bpy-errors-3",{hz:[
"<code>enumerate</code> gives each item's index. <code>except ValueError as e</code> gives you the error, and <code>str(e)</code> its message.",
"The try must be inside the loop: then each bad value is caught, recorded as (index, message), and the loop moves on to the next item.",
"Keep parts 1 and 2. Add read_all: two empty lists; for each index and item, try to append to_number(item) to numbers, and on ValueError append (index, message) to problems; return both."]});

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
hz:["<code>from module import Name</code> brings one name into your file. collections has Counter; datetime has date (a calendar day) and timedelta (a span of time). math has square roots. A date turns back into \"YYYY-MM-DD\" text with one method. A file run directly has <code>__name__</code> set to \"__main__\".","letter_counts uses Counter, so it must be imported; due_date adds a timedelta, so that must be imported too. hypot needs the square root function from math. The date result has to become an ISO string, and the guard compares <code>__name__</code> with the main-module name.","Blanks: <code>Counter</code>, <code>timedelta</code>, <code>sqrt</code>, <code>isoformat</code>, and <code>\"__main__\"</code>."],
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
hz:["A key function decides what's compared; a tuple key compares field by field, and negating a number reverses just that field. Sorting or iterating a dict uses its keys. <code>max(d, key=d.get)</code> finds the key with the biggest value. <code>.sort()</code> works in place and returns None. Python's sort is stable.","by_length's reverse flag only flips the length order; ties keep their input order instead of becoming alphabetical. top_scorer sorts the names alphabetically and never looks at the scores. oldest_first stores the None that <code>sort</code> returns.","Use a key of (minus length, word) without reverse; return the name with the largest score using max and the dict's get; sort the list in place (or use sorted) and return the list itself."],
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
hz:["Counter has a method for the top k items. A deque removes from the front in O(1) with one method and from the back with <code>pop</code>. heapq has helpers for the n smallest and n largest items. bisect gives the insertion point in a sorted list: <code>bisect_left</code> before equal values, <code>bisect_right</code> after them.","top_two only needs the two most common pairs. First come, first served means taking from the front. k_smallest wants the smallest values in order. The number of scores strictly below x is exactly the position where x would go before any equal scores.","Blanks: <code>most_common</code>, <code>popleft</code>, <code>nsmallest</code>, and <code>bisect_left</code>."],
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
hz:["A recursive function needs a base case for the <b>smallest</b> input and a recursive case that returns something built from a smaller call. A function without <code>return</code> gives back None. Integer division drops the remainder: 5 // 2 is 2.","total's base case is a one-item list, so an empty list skips it and fails on <code>nums[0]</code>. count_down builds the right list in its recursive case and then throws it away. power squares the half result, which is right for even n, but for odd n one factor of x is lost (3⁵ is 3² · 3² · 3).","Make the base case the empty list (return 0); add <code>return</code> before the list expression; when n is odd, multiply the squared half by x once more."],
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
hz:["Each line read from a file ends with a newline, so a blank line isn't an empty string until you strip it. In the json module, the function names ending in s work on strings. csv.reader gives lists; csv.DictReader gives dicts keyed by the header row and handles quoted commas.","count_lines keeps a line only if something is left after removing whitespace. to_json goes from Python to a JSON string; from_json goes the other way. column looks each row up by the column name, so it needs the reader that uses the header.","Blanks: <code>strip</code>, <code>dumps</code>, <code>loads</code>, and <code>DictReader</code>."],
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
hz:["<code>split</code> returns strings, and strings compare character by character, so \"10\" &lt; \"9\". Converting each part with int makes tuples compare as numbers. <code>max</code> accepts a key function. Python chains comparisons: <code>a &lt;= b &lt; c</code>.","vtuple leaves the parts as text, so every comparison built on it is alphabetical. newest compares the raw strings instead of their number tuples. allowed lets the upper bound itself through, but the spec says high is excluded.","Convert each part with int; give max the key vtuple; make the second comparison a strict less-than."],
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
hz:["Attributes live on the object, so they're set through <code>self.</code>. Python passes the object as the first argument of every method, which is why it must be in the parameter list. A subclass's own <code>__init__</code> replaces the parent's unless it calls <code>super().__init__(...)</code>.","Account's <code>__init__</code> assigns a local variable, so the object never gets a balance. deposit has no self, so the call receives two arguments for one parameter. Savings sets its rate but skips the parent's setup, so owner and balance are missing.","Store the balance on self; add self as deposit's first parameter; call the parent's initialiser with owner and balance at the start of Savings' <code>__init__</code>."],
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
PX("py22",{hz:[
"<code>date.fromisoformat(\"2024-01-31\")</code> parses an ISO date. Subtracting two dates gives a timedelta, and its <code>.days</code> is the difference. <code>abs</code> makes it non-negative.",
"Let datetime handle month lengths and leap years: parse both strings, subtract, and read the days. The order of the dates shouldn't matter, so take the absolute value.",
"Import date; parse both inputs; return the absolute value of (second − first).days."]});
PX("py23",{hz:[
"<code>Counter(items)</code> counts; <code>most_common(n)</code> returns the n most common (item, count) pairs, and equal counts keep the order items were first seen.",
"Lowercase the text and split it into words, then let Counter do the counting and the ranking. The tie rule in the task is exactly Counter's own behaviour.",
"Import Counter; return Counter of the lowercased, split words, then most_common(n)."]});
PX("lp17",{hz:[
"<code>date.fromisoformat</code> parses \"YYYY-MM-DD\". Subtracting dates gives a timedelta with <code>.days</code> (negative if the second is earlier). <code>weekday()</code> is 0 for Monday up to 6 for Sunday.",
"days_between keeps the sign, so it's simply (b − a).days. For weekday, a list of day names indexed by <code>weekday()</code> turns the number into the English name.",
"Make a list of names Monday…Sunday. days_between: parse both and return (b − a).days. weekday: parse the date and return the name at its weekday() index."]});
PX("lp18",{cons:["0 ≤ len(xs) ≤ 10⁴"],hz:[
"<code>statistics.mean</code> is the average; <code>statistics.pstdev</code> is the population standard deviation, a measure of typical distance from the mean. A list comprehension keeps the original order.",
"An outlier is further than z standard deviations from the mean, so compare |x − mean| with z × stdev. Two edge cases come first: under 2 values there's nothing to compare, and a standard deviation of 0 means every value is the same.",
"Return [] if there are fewer than 2 values; compute the mean and pstdev; return [] if the stdev is 0; otherwise keep each x whose distance from the mean is greater than z × stdev."]});
PX("bpy-modules-1",{hz:[
"<code>date.fromisoformat</code> parses the text. A date has <code>.day</code>, <code>.month</code> (1–12) and <code>.year</code>. An f-string formats them, and a list of month names indexed by month − 1 gives \"Mar\".",
"parse is a one-line wrapper. fmt builds the text from the date's parts: day as a plain number (no padding), then the short month name, then the year.",
"Write a list of 12 three-letter month names. parse returns date.fromisoformat(s). fmt returns f\"{day} {MONTHS[month - 1]} {year}\"."]});
PX("bpy-modules-2",{hz:[
"Adding <code>timedelta(days=n)</code> to a date moves it n days (negative n goes back), handling month and year ends. <code>isoformat()</code> turns a date back into \"YYYY-MM-DD\".",
"Reuse parse from part 1, add the timedelta, and convert the result back to text.",
"Keep part 1. Import timedelta. add_days returns (parse(s) + timedelta(days=n)).isoformat()."]});
PX("bpy-modules-3",{hz:[
"<code>weekday()</code> is 5 for Saturday and 6 for Sunday, so a working day has weekday() below 5.",
"Start from the day <b>after</b> s (strictly after), then keep stepping one day forward while you're on a weekend. At most two steps are ever needed.",
"Keep parts 1 and 2. next_workday: take the date one day after s; while its weekday is 5 or more, move one more day; return it as ISO text."]});
// py.sorting
PX("py24",{hz:[
"<code>sorted(..., key=...)</code> sorts by whatever the key returns. A tuple key sorts by its first item, then the second; negating a number reverses just that field.",
"High score first means negating the score; ties alphabetical means the name comes second in the tuple, ascending. Then keep only the names.",
"Sort the pairs by (minus score, name) and return the list of names in that order."]});
PX("py25",{hz:[
"As strings, \"1.10\" &lt; \"1.2\" because characters compare one at a time. A tuple of ints like (1, 10, 0) compares as numbers.",
"Use a key that turns each version into a tuple of numbers; Python's tuple comparison then does the rest, including different lengths.",
"Return sorted(vs) with a key that splits on \".\" and converts each part to int, as a tuple."]});
PX("lp19",{hz:[
"<code>s.split(\" \", 1)</code> splits only at the first space, giving the id and the rest. <code>str.isdigit()</code> tells digit-logs apart. Python's sort is stable.",
"Separate the logs into letter-logs and digit-logs first. Only letter-logs are sorted, by (rest, id); digit-logs keep their original order, so just append them afterwards.",
"Loop over the logs, splitting each into id and rest and putting it in one of two lists by whether rest starts with a digit; sort the letter list by (rest, id); return the letter logs followed by the digit logs."]});
PX("bpy-sorting-1",{hz:[
"Sorting a dict sorts its keys. A key function can look up each key's value: <code>key=lambda p: (-scores[p], p)</code>.",
"Highest score first means negating the score; for ties, the name sorts alphabetically as the second field.",
"Return the dict's keys sorted by (minus their score, the name)."]});
PX("bpy-sorting-2",{hz:[
"<code>enumerate(items, 1)</code> numbers items from 1. Remembering the previous score lets you tell whether the current one ties with it.",
"\"Competition ranking\" (1, 1, 3): walk the ranked names; when the score changes, the position jumps to the current count; when it's the same as the previous score, the position stays.",
"Keep part 1. positions: walk the ranked names with a counter from 1, keeping the previous score and current position; when the score differs from the previous one, set the position to the counter; append (position, name, score); return the list."]});
PX("bpy-sorting-3",{hz:[
"A filter in a comprehension keeps only items that pass a test.",
"positions from part 2 already gives tied players the same position, so \"in the top n, including ties\" is simply every entry whose position is ≤ n.",
"Keep parts 1 and 2. top: return the names from positions(scores) whose position is at most n."]});
PX("so3",{cons:["0 ≤ len(people) ≤ 10⁴"],hz:[
"A sort key can return a tuple; Python compares the first items and only looks at the second to break ties.",
"Age is the main rule and name the tie-break, both ascending, so the key is (age, name). For descending age, you'd negate the age.",
"Return people sorted with a key that returns (age, name) for each pair."]});
PX("hp7",{cons:["1 ≤ len(words) ≤ 10⁴","1 ≤ k ≤ number of distinct words"],hz:[
"Counter counts words. Sorting with the key (−count, word) puts the most frequent first and breaks ties alphabetically. A heap can find the top k in O(n log k).",
"Count first, then order the distinct words by frequency descending and name ascending, and take the first k. (With a heap of size k you'd avoid sorting everything, but you'd need care with the tie order.)",
"Count the words; sort the distinct words by (minus count, word); return the first k."]});
// py.collections
PX("py26",{cons:["1 ≤ k ≤ len(nums) ≤ 10⁵"],hz:[
"A deque can add and remove at both ends in O(1). Storing <b>indexes</b> lets you tell when the front has slid out of the window.",
"Keep the deque's values decreasing from front to back: before adding index i, pop from the back every index whose value is ≤ nums[i] (they can never be a maximum again). The front is then always the window's maximum; drop it once its index is i − k or earlier.",
"For each i: pop smaller-or-equal values from the back; append i; if the front index has left the window, pop it from the front; once i ≥ k − 1, record nums[front]. Return the recorded values."]});
PX("py27",{hz:[
"<code>bisect.bisect_right(a, x)</code> gives the position after any values equal to x in a sorted list. <code>list.insert(i, x)</code> puts x at position i.",
"\"After any equal values\" is exactly bisect_right. Copy the list first so the caller's list isn't changed, then insert.",
"Copy nums; find i with bisect_right; insert x at i in the copy; return (i, copy)."]});
PX("lp20",{cons:["up to 10⁴ calls","t strictly increasing"],hz:[
"A deque supports O(1) append on the right and popleft on the left, a perfect sliding time window.",
"Times always increase, so the oldest requests are at the front. After adding t, drop from the front every time earlier than t − 3000; what's left is exactly the window, and its length is the answer.",
"In __init__ create an empty deque. ping: append t; while the front is below t − 3000, popleft; return the deque's length."]});
PX("bpy-collections-1",{hz:[
"<code>deque(items)</code> builds a queue; <code>popleft()</code> takes from the front in O(1).",
"First in, first out: keep taking from the front until the queue is empty, recording each item.",
"Make a deque from the tasks and an empty list; while the deque isn't empty, append its popleft() to the list; return the list."]});
PX("bpy-collections-2",{hz:[
"heapq keeps the smallest item first. Tuples compare item by item, so (priority, arrival index, name) orders by priority, then arrival.",
"Equal priorities must keep their arrival order, and names shouldn't decide ties, so include the arrival index as the second field. Then pop everything.",
"Keep part 1. by_priority: build (priority, index, name) tuples with enumerate; heapify; pop all of them, collecting the names; return the names."]});
PX("bpy-collections-3",{hz:[
"A deque lets you take from the front and put unfinished work at the back in O(1).",
"Each turn, the front job does up to one slice of work. If it still has work left, it goes to the back with the reduced amount; otherwise it's finished and its name is recorded.",
"Keep parts 1 and 2. round_robin: make a deque of the jobs; while it isn't empty, popleft a job, subtract the slice, append it back if work remains, else add its name to the finished list; return that list."]});
// py.recursion
PX("py28",{hz:[
"<code>isinstance(x, list)</code> tells a nested list from a number. A recursive call can handle a sub-list of any depth.",
"Go through the items: a number is added directly; a list is summed by calling the same function on it, trusting that call to handle whatever is nested inside. An empty list sums to 0 naturally.",
"Start a total at 0; for each item, add deep_sum(item) if it's a list, otherwise the item itself; return the total."]});
PX("py29",{hz:[
"The base case is length 0, which has exactly one string: the empty string. Lists of strings can be built with comprehensions.",
"Every binary string of length n is \"0\" or \"1\" followed by a string of length n − 1. Putting all the \"0\" ones first keeps them in increasing order.",
"If n is 0 return [\"\"]. Otherwise get the strings of length n − 1, and return \"0\" + each of them followed by \"1\" + each of them."]});
PX("lp21",{cons:["0 ≤ n ≤ 8"],hz:[
"Backtracking builds an answer one choice at a time, through a helper that carries the partial string and the counts so far. A string is valid if you never close more brackets than you've opened.",
"At each step you can add \"(\" if fewer than n have been opened, and \")\" if fewer have been closed than opened. When the string reaches length 2n, it's complete. Those two rules alone guarantee only balanced strings are built.",
"Write a helper build(s, opened, closed): if len(s) is 2n, record s; otherwise try adding \"(\" when allowed and \")\" when allowed. Call it with an empty string and zero counts, then return the results sorted."]});
PX("bpy-recursion-1",{hz:[
"<code>folder.values()</code> gives each entry. <code>isinstance(v, dict)</code> tells a sub-folder from a file size.",
"A file adds its size; a sub-folder adds its own total, computed by calling the same function. The recursion stops naturally at folders containing only files.",
"Start at 0; for each value, add total(value) if it's a dict, otherwise the value; return the sum."]});
PX("bpy-recursion-2",{hz:[
"<code>sum</code> of a generator expression adds up one number per item.",
"Same shape as total: each file contributes 1 and each sub-folder contributes its own file count, found recursively.",
"Keep part 1. count_files returns the sum over the values of count_files(value) for dicts and 1 for files."]});
PX("bpy-recursion-3",{hz:[
"A recursive call can return a pair (size, path) or None. Build paths by joining names with \"/\", with no leading slash at the top level.",
"For each entry, work out its path. A file is a candidate (size, path); a sub-folder's best candidate comes from calling largest on it with its path. Keep whichever candidate is biggest; an empty folder gives None, which must be skipped.",
"Keep parts 1 and 2. largest: best starts as None; for each name and value, build the path; get a candidate from the recursive call (for dicts) or (value, path); if it exists and beats best, replace best; return best."]});
PX("w7",{cons:["0 ≤ n ≤ 20"],hz:[
"n! multiplies all whole numbers from 1 to n, and 0! is defined as 1. Recursively, n! = n × (n − 1)!.",
"With a loop, start from 1 and multiply in 2, 3, …, n. With recursion, the base case is n ≤ 1 (answer 1), and every other n multiplies by the answer for n − 1.",
"Loop version: result = 1, multiply by every i from 2 to n, return it. Recursive version: return 1 if n ≤ 1, otherwise n times factorial(n − 1)."]});
PX("w8",{cons:["0 ≤ n ≤ 30"],hz:[
"Naive recursion recomputes the same values exponentially many times. Either remember results (memoisation) or build up from the bottom keeping only the last two values.",
"Each Fibonacci number needs only the two before it, so you can walk forward from (0, 1), shifting the pair n times. That's O(n) time and O(1) memory.",
"Start a = 0, b = 1; repeat n times: a, b = b, a + b; return a. (Or add @cache to the recursive version.)"]});
PX("bt1",{cons:["−100 < x < 100","−2³¹ ≤ n ≤ 2³¹ − 1","x ≠ 0 when n < 0"],hz:[
"x^n = (x^(n/2))² for even n, with one extra factor of x for odd n, so each call halves n: O(log n). A negative power is 1 over the positive power.",
"Handle negative n first by inverting. Then recurse on n // 2 once, square the result, and multiply by x once more if n is odd. The base case is n = 0, which gives 1.",
"If n < 0 return 1 / my_pow(x, −n). If n is 0 return 1.0. Compute half = my_pow(x, n // 2); return half × half, times x if n is odd."]});
// py.files
PX("py30",{hz:[
"<code>with open(path, \"w\", encoding=\"utf-8\") as f:</code> opens for writing and closes automatically. <code>json.dump(obj, f)</code> writes JSON to the file; <code>json.load(f)</code> reads it back.",
"Two separate with blocks: one to write the data, and one to open the same path for reading and load it. The file is closed between them, so everything is saved before it's read.",
"Open path for writing and json.dump the data; open it again for reading and return json.load of it."]});
PX("py31",{hz:[
"<code>io.StringIO(text)</code> makes a string behave like a file. <code>csv.DictReader</code> gives each row as a dict keyed by the header. CSV values are strings, so convert with float.",
"Read the rows, and for each add its amount (as a float) to a running total for its category, using get with a default of 0.",
"Make an empty dict; for each row from DictReader over StringIO(text), add float(row amount) to the total for row category; return the dict."]});
PX("lp22",{hz:[
"csv.DictReader reads rows as dicts. <code>float()</code> raises ValueError on bad text, which you can catch to skip a row. <code>json.dumps(obj, sort_keys=True)</code> produces the string.",
"For every row with a valid amount, update that category's count and total in a dict of dicts (setdefault makes the inner dict). Round totals to 2 decimals, then turn the whole dict into JSON with sorted keys.",
"Loop over the rows; try float(amount) and skip the row on ValueError; get or create the category's {count, total}; add 1 and the amount (rounding to 2); finally return json.dumps of the dict with sort_keys=True."]});
PX("bpy-files-1",{hz:[
"<code>io.StringIO(text)</code> gives a file-like object. <code>csv.DictReader</code> reads the header and yields one dict per row. <code>list()</code> collects them.",
"The header row becomes the keys, and every other row becomes a dict. There's no parsing to do by hand.",
"Return list(csv.DictReader(io.StringIO(text)))."]});
PX("bpy-files-2",{hz:[
"Every CSV value is a string; <code>float()</code> converts it and raises ValueError on bad text. <code>d.get(k, 0) + n</code> accumulates per key.",
"Reuse rows from part 1. For each row, try to read the value column as a number, skip the row on failure, and add it to the total for that row's key column.",
"Keep part 1. totals: empty dict; for each row, try n = float(row[value]) and continue on ValueError; add n to out[row[key]]; return out."]});
PX("bpy-files-3",{hz:[
"<code>json.dumps(obj, sort_keys=True)</code> gives a JSON string with keys in order. A dict comprehension can round every value.",
"Reuse totals from part 2, round each total to 2 decimals, then serialise with sorted keys.",
"Keep parts 1 and 2. report_json: compute the totals, round each value with a dict comprehension, return json.dumps of it with sort_keys=True."]});
// py.venv
PX("py32",{hz:[
"<code>line.split(\"#\")[0]</code> drops a comment. <code>s.split(op, 1)</code> splits at the first occurrence of an operator. Order matters when one operator starts another: check \"&gt;=\" before \"&gt;\".",
"Clean the line (remove the comment and spaces), then try each operator, two-character ones first. The first one found splits the line into name and version; if none is found, the whole thing is the name with empty operator and version. Lowercase the name.",
"Strip the comment and spaces; for each operator in the order ==, &gt;=, &lt;=, ~=, !=, &gt;, &lt;: if it's in the line, split once and return (name lowercased, operator, version); otherwise return (line lowercased, \"\", \"\")."]});
PX("zm20",{hz:[
"Versions compare correctly as tuples of ints. Padding the shorter tuple with zeros makes 1.2 equal 1.2.0. The operator module has eq, ne, ge, le, gt and lt as functions.",
"Split the spec on commas and skip empty clauses; every clause must hold. For each clause, find its operator (two-character ones first), parse the version after it, pad both tuples to the same length, and apply the comparison. An empty spec has no clauses, so it accepts everything.",
"Parse the version to a tuple. For each non-empty clause, find the matching operator, parse the clause's version, pad both with zeros to equal length, and return False if the comparison fails. After all clauses, return True."]});
PX("lp23",{hz:[
"<code>in</code> checks whether an operator appears; <code>split(op, 1)</code> splits once. Check two-character operators before \"&gt;\" and \"&lt;\", or \"&gt;=\" would be read as \"&gt;\".",
"Remove spaces, then try each operator in order. The first one that appears splits the line into name and version. A line with no operator is just a name.",
"Remove spaces; for each operator in the order ==, &gt;=, &lt;=, ~=, !=, &gt;, &lt;: if present, split once and return (name, op, version). Otherwise return (line, \"\", \"\")."]});
PX("lp24",{hz:[
"Pad version tuples with zeros to a fixed length so \"3\" equals \"3.0.0\". ~=X.Y means at least X.Y and below the next major version (X + 1).",
"Every comma-separated clause must hold. Handle ~= specially by turning it into two comparisons. For the others, find the operator (longer ones first), compare the padded tuples, and fail on the first clause that doesn't hold.",
"Write a helper that parses and pads a version. For each clause: if it starts with ~=, check v ≥ base and v &lt; (major + 1), else find its operator and check the comparison; return False on any failure, True at the end."]});
PX("bpy-venv-1",{hz:[
"<code>v.split(\".\")</code> gives the parts as strings; <code>int()</code> converts each one; <code>tuple(...)</code> of a generator builds the tuple.",
"Versions compare correctly only as numbers, so every part must become an int.",
"Return a tuple of int(part) for each part of v split on \".\"."]});
PX("bpy-venv-2",{hz:[
"Tuples compare item by item. Padding with zeros (<code>t + (0,) * k</code>) makes lengths equal. <code>(x &gt; y) - (x &lt; y)</code> gives 1, 0 or −1 because True is 1 and False is 0.",
"Turn both versions into tuples, pad the shorter one so missing parts count as 0, then compare.",
"Keep part 1. compare: convert both, pad both to the longer length with zeros, and return (x &gt; y) − (x &lt; y)."]});
PX("bpy-venv-3",{hz:[
"A running \"best so far\" variable, replaced only when something is strictly greater, keeps the first of equal items.",
"Use compare from part 2 rather than comparing strings. Start with None so an empty list returns None.",
"Keep parts 1 and 2. latest: best = None; for each version, if best is None or compare(v, best) is 1, set best = v; return best."]});
// py.classes
PX("py33",{hz:[
"A class keeps state on self (here, a dict of counts set up in <code>__init__</code>). <code>max(d, key=d.get)</code> returns the key with the largest value, and the first one seen on ties, since dicts keep insertion order.",
"add increments a count with get; count reads one with a default of 0; most_common returns None for an empty tally and otherwise the key with the biggest count.",
"In __init__ create self.counts = {}. add: counts[item] = get + 1. count: return get(item, 0). most_common: None if empty, else max of counts by counts.get."]});
PX("py34",{hz:[
"<code>@property</code> makes a method readable like an attribute (r.area). <code>__repr__</code> controls how the object prints. <code>raise ValueError</code> rejects bad input in <code>__init__</code>.",
"Validate the sides first, then store them. area is computed from the sides, so it's a property. scale returns a <b>new</b> Rectangle rather than changing this one. repr uses an f-string with the two sides.",
"__init__: raise ValueError if either side ≤ 0, else store w and h. area property: w × h. scale(k): return Rectangle(w × k, h × k). __repr__: return f\"Rectangle({w}, {h})\"."]});
PX("lp25",{hz:[
"A Python list is a stack: <code>append</code> pushes, <code>pop()</code> removes the last item, <code>[-1]</code> peeks. <code>__len__</code> makes <code>len(obj)</code> work; <code>__repr__</code> controls printing.",
"Wrap a list in the class. pop must check for an empty stack and raise IndexError with the given message; peek returns None instead of failing. len and repr just report on the inner list.",
"Store self._items = []. push appends; pop raises IndexError(\"empty stack\") if empty else pops; peek returns the last item or None; __len__ returns the length; __repr__ returns f\"Stack({self._items})\"."]});
PX("lp26",{hz:[
"Operators call special methods: v + w is <code>v.__add__(w)</code>, v * k is <code>__mul__</code>, and k * v falls back to <code>v.__rmul__(k)</code>. <code>abs(v)</code> calls <code>__abs__</code>; <code>math.hypot(x, y)</code> is the length.",
"Each arithmetic method returns a <b>new</b> Vec built from the two sets of coordinates. Scaling works the same from either side, so __rmul__ can reuse __mul__. __eq__ compares coordinates (and should return False for non-Vec values).",
"Store x and y. __add__ and __sub__ combine coordinates into a new Vec; __mul__ scales both; set __rmul__ = __mul__; __eq__ compares (x, y) tuples when the other is a Vec; __abs__ returns hypot; dot returns x·x' + y·y'; __repr__ returns f\"Vec({x}, {y})\"."]});
PX("bpy-classes-1",{hz:[
"<code>__init__</code> stores values on self. A small helper method can hold a check that two methods share. <code>raise ValueError(\"...\")</code> rejects invalid input.",
"Both operations reject amounts of 0 or less with the same message, so put that check in one helper. withdraw also refuses to go below zero, and checks this <b>before</b> changing the balance.",
"Store owner and balance. Write _check(amount) that raises for amount ≤ 0. deposit: check, then add. withdraw: check, raise \"insufficient funds\" if amount > balance, then subtract."]});
PX("bpy-classes-2",{hz:[
"Lists stored on self (created in <code>__init__</code>) belong to one object. <code>{value!r}</code> in an f-string uses repr, which adds the quotes around a string.",
"Record an entry only after an operation succeeds, so put the append after the checks and the balance change. The repr shows the owner with quotes and the balance.",
"Rewrite the class with self.history = [] in __init__; append (\"deposit\", amount) or (\"withdraw\", amount) at the end of each successful method; add __repr__ returning f\"Account({self.owner!r}, {self.balance})\"."]});
PX("bpy-classes-3",{hz:[
"If a method raises, the code after the call doesn't run, and the exception continues up to the caller.",
"Withdraw first: if it fails (bad amount or not enough money) it raises before anything changes, and the deposit never happens. If it succeeds, the deposit can't fail for a positive amount. No try is needed; the error should reach the caller.",
"Keep the class from part 2. transfer: call src.withdraw(amount), then dst.deposit(amount)."]});
}
