// Build-ups for the Python-from-zero lessons: one small program per lesson, written in parts.
// Each part adds a function; its tests keep the earlier parts' tests.

SER("bpy.start", {c:"py.start", tp:"pyl", sn:"A tiny receipt printer"}, [
{id:"bpy-start-1",d:"E",t:"Price of one line",p:`Write <code>line_total(price, qty)</code> that <b>returns</b> the price times the quantity, rounded to 2 decimals.`,
sig:"line_total(price, qty)",st:R`def line_total(price, qty):
    pass`,
T:[["line_total(2.5, 4)","10.0"],["line_total(0.1, 3)","0.3"],["line_total(9.99, 0)","0.0"]],
h:["return round(price * qty, 2)"],
sol:R`def line_total(price, qty):
    return round(price * qty, 2)`,
w:["print the answer (the tests get None).","Return the rounded product.",["Multiply","Round to 2","Return"],"0.1 * 3 is 0.30000000000000004 without rounding."]},
{id:"bpy-start-2",d:"E",t:"Receipt lines",p:`Write <code>receipt_lines(items)</code>. <code>items</code> is a list of <code>(name, price, qty)</code>. Return a list of strings like <code>"tea x2 = 5.0"</code>, using <code>line_total</code>.`,
sig:"receipt_lines(items)",st:R`def receipt_lines(items):
    pass`,
T:[["receipt_lines([('tea', 2.5, 2), ('cake', 3.25, 1)])","['tea x2 = 5.0', 'cake x1 = 3.25']"],["receipt_lines([])","[]"],["receipt_lines([('pen', 1.2, 3), ('pad', 4.0, 1), ('clip', 0.1, 10)])", "['pen x3 = 3.6', 'pad x1 = 4.0', 'clip x10 = 1.0']"]],
h:["f\"{name} x{qty} = {line_total(price, qty)}\" for each item."],
sol:R`def receipt_lines(items):
    return [f"{name} x{qty} = {line_total(price, qty)}" for name, price, qty in items]`,
w:["Build strings with +.","An f-string per item, using line_total.",["Loop items","Format each line"],"Recomputing price * qty instead of reusing line_total."]},
{id:"bpy-start-3",d:"M",t:"Print the whole receipt",p:`Write <code>receipt(items, tax_rate)</code> returning the item lines, then <code>"subtotal = …"</code>, <code>"tax = …"</code> and <code>"total = …"</code>, each rounded to 2 decimals. The subtotal adds up the line totals (already rounded), the tax is <code>subtotal × tax_rate</code>, and the total adds the rounded subtotal and the rounded tax. Show all three as decimals: with no items the subtotal is <code>0.0</code>, not <code>0</code>.`,
sig:"receipt(items, tax_rate)",st:R`def receipt(items, tax_rate):
    pass`,
T:[["receipt([('tea', 2.5, 2), ('cake', 3.25, 1)], 0.2)","['tea x2 = 5.0', 'cake x1 = 3.25', 'subtotal = 8.25', 'tax = 1.65', 'total = 9.9']"],["receipt([], 0.1)","['subtotal = 0.0', 'tax = 0.0', 'total = 0.0']"],["receipt([('pen', 2.0, 5)], 0)", "['pen x5 = 10.0', 'subtotal = 10.0', 'tax = 0.0', 'total = 10.0']"]],
h:["subtotal = round(sum(line_total(p, q) for _, p, q in items) * 1.0, 2) (the * 1.0 keeps it a float for an empty list)."],
sol:R`def receipt(items, tax_rate):
    subtotal = round(sum(line_total(p, q) for _, p, q in items) * 1.0, 2)
    tax = round(subtotal * tax_rate, 2)
    return receipt_lines(items) + [f"subtotal = {subtotal}", f"tax = {tax}", f"total = {round(subtotal + tax, 2)}"]`,
w:["One long function.","Use line_total and receipt_lines, then add three lines.",["Subtotal","Tax","Total","Join the lists"],"Rounding only at the very end can show 0.30000000000000004."]}]);

SER("bpy.vars", {c:"py.vars", tp:"pyl", sn:"A temperature converter"}, [
{id:"bpy-vars-1",d:"E",t:"A weather reading in Fahrenheit",p:`Write <code>c_to_f(c)</code> = c × 9 / 5 + 32, rounded to 1 decimal.`,
sig:"c_to_f(c)",st:R`def c_to_f(c):
    pass`,
T:[["c_to_f(100)","212.0"],["c_to_f(-40)","-40.0"],["c_to_f(37)","98.6"]],
h:["round(c * 9 / 5 + 32, 1)"],
sol:R`def c_to_f(c):
    return round(c * 9 / 5 + 32, 1)`,
w:["Look it up in a table.","Apply the formula; mind the order of operations.",["Multiply by 9 / 5","Add 32","Round"],"Writing c * 9 / 5 + 32 as c * (9 / 5 + 32)."]},
{id:"bpy-vars-2",d:"E",t:"Fahrenheit to Celsius",p:`Write <code>f_to_c(f)</code> = (f − 32) × 5 / 9, rounded to 1 decimal.`,
sig:"f_to_c(f)",st:R`def f_to_c(f):
    pass`,
T:[["f_to_c(212)","100.0"],["f_to_c(98.6)","37.0"],["f_to_c(c_to_f(21))","21.0"]],
h:["Brackets matter: (f − 32) first."],
sol:R`def f_to_c(f):
    return round((f - 32) * 5 / 9, 1)`,
w:["Guess.","Undo the steps of c_to_f in reverse order.",["Subtract 32","Multiply by 5 / 9","Round"],"f − 32 * 5 / 9 without brackets."]},
{id:"bpy-vars-3",d:"M",t:"Convert any temperature unit",p:`Write <code>convert(value, frm, to)</code> for units <code>"C"</code>, <code>"F"</code> and <code>"K"</code> (Kelvin = Celsius + 273.15). Convert to Celsius first, then to the target. Round only the result, to 2 decimals (<code>f_to_c</code> and <code>c_to_f</code> from before round to 1 decimal, too early for this). Return <code>None</code> for an unknown unit.`,
sig:"convert(value, frm, to)",st:R`def convert(value, frm, to):
    pass`,
T:[["convert(0, 'C', 'K')","273.15"],["convert(212, 'F', 'K')","373.15"],["convert(300, 'K', 'F')","80.33"],["convert(5, 'C', 'C')","5"],["convert(5, 'C', 'X')","None"]],
h:["Two small steps: anything → C, then C → anything. Don't reuse the 1-decimal functions here (they round too early)."],
sol:R`def convert(value, frm, to):
    to_c = {"C": lambda v: v, "F": lambda v: (v - 32) * 5 / 9, "K": lambda v: v - 273.15}
    from_c = {"C": lambda c: c, "F": lambda c: c * 9 / 5 + 32, "K": lambda c: c + 273.15}
    if frm not in to_c or to not in from_c:
        return None
    return round(from_c[to](to_c[frm](value)), 2)`,
w:["Write all 6 pairs.","Go through one middle unit (Celsius): 3 + 3 rules instead of 6.",["Check units","Convert to C","Convert from C","Round"],"Rounding in the middle step loses precision."]}]);

SER("bpy.control", {c:"py.control", tp:"pyl", sn:"A speeding-fine calculator"}, [
{id:"bpy-control-1",d:"E",t:"How far over the limit?",p:`Write <code>over(speed, limit)</code>: how many km/h over the limit, or 0 if not over.`,
sig:"over(speed, limit)",st:R`def over(speed, limit):
    pass`,
T:[["over(58, 50)","8"],["over(45, 50)","0"],["over(50, 50)","0"]],
h:["max(0, speed − limit)"],
sol:R`def over(speed, limit):
    return max(0, speed - limit)`,
w:["if / else.","max with 0.",["Subtract","Clamp at 0"],"Returning negative numbers."]},
{id:"bpy-control-2",d:"E",t:"Speeding fine bands",p:`Write <code>fine(speed, limit)</code>: 0 if not over; 100 if up to 10 over; 200 if up to 20 over; otherwise 500. Check the bands in the right order.`,
sig:"fine(speed, limit)",st:R`def fine(speed, limit):
    pass`,
T:[["fine(50, 50)","0"],["fine(60, 50)","100"],["fine(61, 50)","200"],["fine(75, 50)","500"]],
h:["d = over(speed, limit); if d == 0 … elif d <= 10 … elif d <= 20 … else."],
sol:R`def fine(speed, limit):
    d = over(speed, limit)
    if d == 0:
        return 0
    elif d <= 10:
        return 100
    elif d <= 20:
        return 200
    return 500`,
w:["Separate ifs that can overlap.","An if / elif chain from smallest to largest.",["Compute d","Check bands in order"],"Checking d <= 20 before d <= 10."]},
{id:"bpy-control-3",d:"M",t:"Fines in school zones",p:`Write <code>total_fine(speed, limit, school=False, previous=0)</code>: start from <code>fine</code>; double it in a school zone; then add 50 for each previous offence, but only if there is a fine at all. Cap the total at 1,000.`,
sig:"total_fine(speed, limit, school=False, previous=0)",st:R`def total_fine(speed, limit, school=False, previous=0):
    pass`,
T:[["total_fine(60, 50)","100"],["total_fine(60, 50, school=True)","200"],["total_fine(80, 50, True, 3)","1000"],["total_fine(45, 50, True, 9)","0"],["total_fine(65, 50, previous=2)","300"]],
h:["f = fine(...); if f == 0 return 0; if school: f *= 2; f += 50 * previous; return min(f, 1000)."],
sol:R`def total_fine(speed, limit, school=False, previous=0):
    f = fine(speed, limit)
    if f == 0:
        return 0
    if school:
        f *= 2
    f += 50 * previous
    return min(f, 1000)`,
w:["Nested ifs for every combination.","Apply the rules one after another.",["Base fine","No fine → 0","Double for school","Add repeats","Cap"],"Adding the repeat charge when there is no fine."]}]);

SER("bpy.loops", {c:"py.loops", tp:"pyl", sn:"Number stats without built-ins"}, [
{id:"bpy-loops-1",d:"E",t:"Write your own sum",p:`Write <code>my_sum(nums)</code> with a loop and a running total (don't use <code>sum</code>).`,
sig:"my_sum(nums)",st:R`def my_sum(nums):
    pass`,
T:[["my_sum([3, 1, 4])","8"],["my_sum([])","0"],["my_sum([-2, 2, 5])","5"]],
h:["total = 0; for x in nums: total += x"],
sol:R`def my_sum(nums):
    total = 0
    for x in nums:
        total += x
    return total`,
w:["sum().","A running total.",["Start at 0","Add each item","Return"],"Starting the total at the first item breaks on empty lists."]},
{id:"bpy-loops-2",d:"E",t:"Write your own max",p:`Write <code>my_max(nums)</code> without <code>max</code>. Return <code>None</code> for an empty list. Start from the first item, not from 0.`,
sig:"my_max(nums)",st:R`def my_max(nums):
    pass`,
T:[["my_max([3, 9, 2])","9"],["my_max([-5, -2, -9])","-2"],["my_max([])","None"]],
h:["best = nums[0]; for x in nums[1:]: if x > best: best = x"],
sol:R`def my_max(nums):
    if not nums:
        return None
    best = nums[0]
    for x in nums[1:]:
        if x > best:
            best = x
    return best`,
w:["max().","Keep the best seen so far.",["Empty → None","Start at nums[0]","Replace when bigger"],"Starting at 0 fails for all-negative lists."]},
{id:"bpy-loops-3",d:"M",t:"Smallest, largest and mean in one loop",p:`Write <code>stats(nums)</code> returning <code>(smallest, largest, mean)</code> computed in a <b>single</b> loop, with the mean rounded to 2 decimals. Return <code>None</code> for an empty list.`,
sig:"stats(nums)",st:R`def stats(nums):
    pass`,
T:[["stats([3, 9, 2, 6])","(2, 9, 5.0)"],["stats([5])","(5, 5, 5.0)"],["stats([])","None"]],
h:["Track lo, hi and total together as you loop."],
sol:R`def stats(nums):
    if not nums:
        return None
    lo = hi = nums[0]
    total = 0
    for x in nums:
        if x < lo: lo = x
        if x > hi: hi = x
        total += x
    return (lo, hi, round(total / len(nums), 2))`,
w:["Three separate passes.","Track three values in one loop.",["Empty → None","lo, hi from the first item","Update all three per item","Mean at the end"],"Dividing by zero for empty input."]}]);

SER("bpy.functions", {c:"py.functions", tp:"pyl", sn:"A small calculator"}, [
{id:"bpy-functions-1",d:"E",t:"One calculator operation",p:`Write <code>apply(op, a, b)</code> for <code>op</code> in <code>"+", "-", "*", "/"</code>. Return <code>None</code> for division by zero or an unknown operator.`,
sig:"apply(op, a, b)",st:R`def apply(op, a, b):
    pass`,
T:[["apply('+', 2, 3)","5"],["apply('/', 7, 2)","3.5"],["apply('/', 1, 0)","None"],["apply('^', 2, 3)","None"]],
h:["An if / elif chain, or a dict of small functions."],
sol:R`def apply(op, a, b):
    if op == "+": return a + b
    if op == "-": return a - b
    if op == "*": return a * b
    if op == "/": return a / b if b != 0 else None
    return None`,
w:["eval (unsafe).","Branch on the operator.",["Handle each op","Guard division by zero","Default None"],"Crashing on 1 / 0."]},
{id:"bpy-functions-2",d:"M",t:"Read and calculate \"3 + 4\"",p:`Write <code>calc(expr)</code> for a string like <code>"3 + 4"</code>: numbers and operator separated by spaces. Numbers can be decimals. Use <code>apply</code>.`,
sig:"calc(expr)",st:R`def calc(expr):
    pass`,
T:[["calc('3 + 4')","7.0"],["calc('2.5 * 4')","10.0"],["calc('9 / 0')","None"]],
h:["a, op, b = expr.split(); return apply(op, float(a), float(b))."],
sol:R`def calc(expr):
    a, op, b = expr.split()
    return apply(op, float(a), float(b))`,
w:["Character-by-character parsing.","split() into three tokens.",["Split","Convert numbers","Reuse apply"],"Passing strings to apply ('3' + '4' is '34')."]},
{id:"bpy-functions-3",d:"M",t:"Calculate a chain, left to right",p:`Write <code>calc_chain(expr, start=0)</code> for <code>"3 + 4 * 2"</code>: apply each operator <b>left to right</b> (like a simple pocket calculator, no precedence): ((3 + 4) × 2) = 14. If the expression is empty, return <code>start</code>. Return <code>None</code> as soon as any step gives None.`,
sig:"calc_chain(expr, start=0)",st:R`def calc_chain(expr, start=0):
    pass`,
T:[["calc_chain('3 + 4 * 2')","14.0"],["calc_chain('10 / 4 - 1')","1.5"],["calc_chain('')","0"],["calc_chain('', start=7)","7"],["calc_chain('1 / 0 + 5')","None"]],
h:["tokens = expr.split(); value = float(tokens[0]); then step through (op, number) pairs two at a time."],
sol:R`def calc_chain(expr, start=0):
    tokens = expr.split()
    if not tokens:
        return start
    value = float(tokens[0])
    for i in range(1, len(tokens), 2):
        value = apply(tokens[i], value, float(tokens[i + 1]))
        if value is None:
            return None
    return value`,
w:["Precedence parsing (not needed).","Fold the tokens from left to right.",["Split","Start with the first number","Apply each (op, number)","Stop on None"],"A mutable default like start=[] (use a number or None)."]}]);

SER("bpy.lists", {c:"py.lists", tp:"pyl", sn:"A to-do list"}, [
{id:"bpy-lists-1",d:"E",t:"Add a to-do without duplicates",p:`Write <code>add(todos, item)</code> that returns a <b>new</b> list with the item added at the end, unless it's already there (then return a copy unchanged). Don't modify the original list.`,
sig:"add(todos, item)",st:R`def add(todos, item):
    pass`,
setup:R`def unchanged():
    t = ["a"]
    add(t, "b")
    return t`,
T:[["add(['milk'], 'eggs')","['milk', 'eggs']"],["add(['milk'], 'milk')","['milk']"],["unchanged()","['a']"]],
h:["return todos + [item] if item not in todos else todos[:]"],
sol:R`def add(todos, item):
    return todos[:] if item in todos else todos + [item]`,
w:["todos.append(item) changes the caller's list.","Build a new list with +.",["Check membership","Return a new list"],"Using append, which modifies the original."]},
{id:"bpy-lists-2",d:"E",t:"Tick off a to-do",p:`Write <code>complete(todos, item)</code> returning a new list without that item (all copies). If it isn't there, return a copy.`,
sig:"complete(todos, item)",st:R`def complete(todos, item):
    pass`,
T:[["complete(['a', 'b', 'c'], 'b')","['a', 'c']"],["complete(['a'], 'z')","['a']"],["complete(['x', 'y', 'x'], 'x')","['y']"]],
h:["[t for t in todos if t != item]"],
sol:R`def complete(todos, item):
    return [t for t in todos if t != item]`,
w:["remove() deletes only the first copy and modifies the list.","Filter into a new list.",["Keep items that aren't item"],"list.remove raises ValueError when the item is missing."]},
{id:"bpy-lists-3",d:"M",t:"Move a to-do up",p:`Write <code>move_up(todos, item)</code>: return a new list with the item swapped with the one before it. If it's first or missing, return a copy.`,
sig:"move_up(todos, item)",st:R`def move_up(todos, item):
    pass`,
T:[["move_up(['a', 'b', 'c'], 'c')","['a', 'c', 'b']"],["move_up(['a', 'b'], 'a')","['a', 'b']"],["move_up(['a'], 'q')","['a']"]],
h:["i = todos.index(item); swap positions i − 1 and i in a copy."],
sol:R`def move_up(todos, item):
    out = todos[:]
    if item in out:
        i = out.index(item)
        if i > 0:
            out[i - 1], out[i] = out[i], out[i - 1]
    return out`,
w:["Rebuild the list by hand.","Copy, find the index, swap.",["Copy","Find the index","Swap with i − 1 if i > 0"],"Swapping with index −1 when the item is first."]}]);

SER("bpy.dicts", {c:"py.dicts", tp:"pyl", sn:"A word-frequency report"}, [
{id:"bpy-dicts-1",d:"E",t:"Count words in a text",p:`Write <code>word_counts(text)</code>: lowercase the text, split on spaces, strip <code>.,!?</code> from each word's ends, skip empty words, and return a dict word → count.`,
sig:"word_counts(text)",st:R`def word_counts(text):
    pass`,
T:[["word_counts('The cat, the hat.')","{'the': 2, 'cat': 1, 'hat': 1}"],["word_counts('')","{}"],["word_counts('Go! go go?')","{'go': 3}"]],
h:["counts[w] = counts.get(w, 0) + 1"],
sol:R`def word_counts(text):
    counts = {}
    for w in text.lower().split():
        w = w.strip(".,!?")
        if w:
            counts[w] = counts.get(w, 0) + 1
    return counts`,
w:["text.count for each word.","One pass with dict.get.",["Lowercase and split","Strip punctuation","Count"],"Forgetting to lowercase makes 'The' and 'the' different."]},
{id:"bpy-dicts-2",d:"M",t:"The most common words in a text",p:`Write <code>top_words(text, k)</code>: the k most common words, most common first, ties alphabetical.`,
sig:"top_words(text, k)",st:R`def top_words(text, k):
    pass`,
T:[["top_words('b a b c a b', 2)","['b', 'a']"],["top_words('x y z', 2)","['x', 'y']"],["top_words('', 3)","[]"]],
h:["sorted(counts, key=lambda w: (-counts[w], w))[:k]"],
sol:R`def top_words(text, k):
    counts = word_counts(text)
    return sorted(counts, key=lambda w: (-counts[w], w))[:k]`,
w:["Find the max k times.","Sort keys by (−count, word).",["Count","Sort","Slice"],"Sorting by count ascending."]},
{id:"bpy-dicts-3",d:"M",t:"A word report",p:`Write <code>report(text, k)</code>: lines like <code>"b: 3"</code> for the top k words, then a final line <code>"(N distinct words)"</code>.`,
sig:"report(text, k)",st:R`def report(text, k):
    pass`,
T:[["report('b a b c a b', 2)","['b: 3', 'a: 2', '(3 distinct words)']"],["report('', 1)","['(0 distinct words)']"],["report('up down up', 1)", "['up: 2', '(2 distinct words)']"]],
h:["Reuse word_counts and top_words; len(counts) gives the distinct count."],
sol:R`def report(text, k):
    counts = word_counts(text)
    lines = [f"{w}: {counts[w]}" for w in top_words(text, k)]
    return lines + [f"({len(counts)} distinct words)"]`,
w:["Recount everything.","Use word_counts and top_words.",["Counts","Top words","Format lines","Add the summary"],"Forgetting the summary line."]}]);

SER("bpy.strings", {c:"py.strings", tp:"pyl", sn:"A text cleaner"}, [
{id:"bpy-strings-1",d:"E",t:"Tidy the spaces",p:`Write <code>tidy(s)</code>: remove spaces at the ends and turn every run of whitespace inside into one space.`,
sig:"tidy(s)",st:R`def tidy(s):
    pass`,
T:[["tidy('  hello    big   world ')","'hello big world'"],["tidy('')","''"],["tidy('a\\tb\\n c')","'a b c'"]],
h:["' '.join(s.split())"],
sol:R`def tidy(s):
    return " ".join(s.split())`,
w:["replace('  ', ' ') in a loop.","split() with no argument splits on any whitespace run.",["split()","join with one space"],"split(' ') keeps empty strings."]},
{id:"bpy-strings-2",d:"E",t:"Headline capitals",p:`Write <code>headline(s)</code>: tidy the text, then capitalise every word except the small words <code>a, an, the, of, and, in</code> (which stay lowercase), but always capitalise the first word.`,
sig:"headline(s)",st:R`def headline(s):
    pass`,
T:[["headline('the lord   of the rings')","'The Lord of the Rings'"],["headline('A TALE of two cities')","'A Tale of Two Cities'"],["headline('')","''"]],
h:["Lowercase each word; capitalise it unless it's small and not the first."],
sol:R`SMALL = {"a", "an", "the", "of", "and", "in"}

def headline(s):
    words = tidy(s).lower().split()
    return " ".join(w if i and w in SMALL else w.capitalize() for i, w in enumerate(words))`,
w:["s.title() capitalises the small words too.","Decide per word with enumerate.",["Tidy and lowercase","For each word: small and not first → keep","Else capitalize"],"Forgetting to lowercase first ('TALE' stays shouty)."]},
{id:"bpy-strings-3",d:"M",t:"Turn a title into a URL slug",p:`Write <code>slug(s)</code>: lowercase, keep only letters, digits and spaces (drop everything else), tidy the spaces, then join words with <code>-</code>.`,
sig:"slug(s)",st:R`def slug(s):
    pass`,
T:[["slug('Hello, World!')","'hello-world'"],["slug('  Python 3.12: What is New?  ')","'python-312-what-is-new'"],["slug('!!!')","''"]],
h:["''.join(c for c in s.lower() if c.isalnum() or c == ' '), then tidy, then replace spaces."],
sol:R`def slug(s):
    kept = "".join(c for c in s.lower() if c.isalnum() or c == " ")
    return tidy(kept).replace(" ", "-")`,
w:["Many replace calls.","Filter characters, then reuse tidy.",["Lowercase","Keep letters, digits, spaces","Tidy","Spaces to -"],"Replacing spaces before tidying gives double dashes."]}]);

SER("bpy.comprehension", {c:"py.comprehension", tp:"pyl", sn:"A grade book"}, [
{id:"bpy-comprehension-1",d:"E",t:"Average marks per student",p:`<code>grades</code> maps a name to a list of marks. Write <code>averages(grades)</code> returning a dict name → average rounded to 1 decimal, using a dict comprehension. Skip students with no marks.`,
sig:"averages(grades)",st:R`def averages(grades):
    pass`,
setup:R`G = {"ana": [90, 85, 77], "bo": [55, 61], "cy": [], "di": [70]}`,
T:[["averages(G)","{'ana': 84.0, 'bo': 58.0, 'di': 70.0}"],["averages({})","{}"],["averages({'x': [1, 2]})","{'x': 1.5}"]],
h:["{n: round(sum(m) / len(m), 1) for n, m in grades.items() if m}"],
sol:R`def averages(grades):
    return {n: round(sum(m) / len(m), 1) for n, m in grades.items() if m}`,
w:["A loop with a new dict.","Dict comprehension with a filter.",["For each name and marks","Skip empty","Average and round"],"Dividing by zero for empty mark lists."]},
{id:"bpy-comprehension-2",d:"E",t:"Who passed?",p:`Write <code>passed(grades, cut)</code>: sorted list of names whose average is at least <code>cut</code>. Use a list comprehension over <code>averages(grades)</code>.`,
sig:"passed(grades, cut)",st:R`def passed(grades, cut):
    pass`,
T:[["passed(G, 60)","['ana', 'di']"],["passed(G, 100)","[]"],["passed({'zoe': [50, 50], 'al': [49]}, 50)", "['zoe']"]],
h:["sorted(n for n, a in averages(grades).items() if a >= cut)"],
sol:R`def passed(grades, cut):
    return sorted(n for n, a in averages(grades).items() if a >= cut)`,
w:["Loop and append.","A filtered comprehension.",["Get averages","Keep those ≥ cut","Sort"],"Recomputing averages by hand."]},
{id:"bpy-comprehension-3",d:"M",t:"Letter grades for a class",p:`Write <code>letters(grades)</code>: dict name → letter, where the average is A (≥ 85), B (≥ 70), C (≥ 55) or F. Use a dict comprehension with a small helper function.`,
sig:"letters(grades)",st:R`def letters(grades):
    pass`,
T:[["letters(G)","{'ana': 'B', 'bo': 'C', 'di': 'B'}"],["letters({'z': [85, 85]})","{'z': 'A'}"],["letters({'x': [100], 'y': [0, 10]})", "{'x': 'A', 'y': 'F'}"]],
h:["Write letter(avg) with if / elif, then {n: letter(a) for n, a in averages(grades).items()}."],
sol:R`def letter(avg):
    if avg >= 85: return "A"
    if avg >= 70: return "B"
    if avg >= 55: return "C"
    return "F"

def letters(grades):
    return {n: letter(a) for n, a in averages(grades).items()}`,
w:["A long conditional expression inside the comprehension.","Move the decision into a named helper.",["Write letter()","Comprehension over averages"],"Cramming nested if/else into the comprehension makes it unreadable."]}]);

SER("bpy.errors", {c:"py.errors", tp:"pyl", sn:"A safe number reader"}, [
{id:"bpy-errors-1",d:"E",t:"Text to a number",p:`Write <code>to_number(s)</code>: strip spaces; return an <code>int</code> if the text is a whole number, else a <code>float</code> if it parses as one, else raise <code>ValueError("not a number: …")</code> with the original text.`,
sig:"to_number(s)",st:R`def to_number(s):
    pass`,
setup:R`def err(s):
    try:
        to_number(s)
    except ValueError as e:
        return str(e)`,
T:[["to_number(' 42 ')","42"],["to_number('3.5')","3.5"],["err('abc')","'not a number: abc'"]],
h:["try int(s) first; except ValueError: try float(s); except ValueError: raise ValueError(...)."],
sol:R`def to_number(s):
    t = s.strip()
    try:
        return int(t)
    except ValueError:
        pass
    try:
        return float(t)
    except ValueError:
        raise ValueError(f"not a number: {s}")`,
w:["Check characters by hand.","Try int, then float, then raise.",["Strip","try int","try float","raise with a message"],"A bare except hides other bugs."]},
{id:"bpy-errors-2",d:"E",t:"A default instead of a crash",p:`Write <code>read_or(s, default)</code>: like <code>to_number</code>, but returns <code>default</code> instead of raising.`,
sig:"read_or(s, default)",st:R`def read_or(s, default):
    pass`,
T:[["read_or('7', 0)","7"],["read_or('seven', 0)","0"],["read_or('', None)","None"]],
h:["try: return to_number(s) except ValueError: return default"],
sol:R`def read_or(s, default):
    try:
        return to_number(s)
    except ValueError:
        return default`,
w:["Duplicate the parsing.","Wrap to_number in try / except.",["try to_number","except ValueError → default"],"Catching Exception instead of ValueError."]},
{id:"bpy-errors-3",d:"M",t:"Read a column with bad values",p:`Write <code>read_all(items)</code> returning <code>(numbers, problems)</code>: the numbers that parsed, and a list of <code>(index, message)</code> for those that didn't. One bad value must not stop the rest.`,
sig:"read_all(items)",st:R`def read_all(items):
    pass`,
T:[["read_all(['1', 'x', ' 2.5', '', '7'])","([1, 2.5, 7], [(1, 'not a number: x'), (3, 'not a number: ')])"],["read_all([])","([], [])"],["read_all(['4', '5'])", "([4, 5], [])"]],
h:["enumerate the items; try to_number; except ValueError as e: record (i, str(e))."],
sol:R`def read_all(items):
    numbers, problems = [], []
    for i, s in enumerate(items):
        try:
            numbers.append(to_number(s))
        except ValueError as e:
            problems.append((i, str(e)))
    return numbers, problems`,
w:["Stop at the first error.","Catch per item and record the message.",["Loop with enumerate","try / except per item","Collect both lists"],"Putting the try around the whole loop stops at the first bad value."]}]);

SER("bpy.modules", {c:"py.modules", tp:"pyl", sn:"A date helper"}, [
{id:"bpy-modules-1",d:"E",t:"Parse and print a date",p:`Using <code>datetime.date</code>, write <code>parse(s)</code> for <code>"YYYY-MM-DD"</code> returning a <code>date</code>, and <code>fmt(d)</code> returning <code>"1 Mar 2024"</code> style text (day without padding, 3-letter month).`,
sig:"parse(s)",st:R`def parse(s):
    pass

def fmt(d):
    pass`,
T:[["fmt(parse('2024-03-01'))","'1 Mar 2024'"],["parse('2024-12-25').month","12"],["fmt(parse('1999-11-09'))","'9 Nov 1999'"]],
h:["date.fromisoformat(s); month names from a list ['Jan', 'Feb', …]."],
sol:R`from datetime import date

MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

def parse(s):
    return date.fromisoformat(s)

def fmt(d):
    return f"{d.day} {MONTHS[d.month - 1]} {d.year}"`,
w:["Slice the string by hand.","Let datetime parse it.",["fromisoformat","Build the text from day, month, year"],"Month index off by one."]},
{id:"bpy-modules-2",d:"E",t:"Add days to a date",p:`Write <code>add_days(s, n)</code> returning the date n days later (or earlier for negative n) as a <code>"YYYY-MM-DD"</code> string. Use <code>timedelta</code>.`,
sig:"add_days(s, n)",st:R`def add_days(s, n):
    pass`,
T:[["add_days('2024-02-28', 1)","'2024-02-29'"],["add_days('2023-02-28', 1)","'2023-03-01'"],["add_days('2024-01-01', -1)","'2023-12-31'"]],
h:["(parse(s) + timedelta(days=n)).isoformat()"],
sol:R`from datetime import timedelta

def add_days(s, n):
    return (parse(s) + timedelta(days=n)).isoformat()`,
w:["Count month lengths.","timedelta handles months and leap years.",["Parse","Add timedelta","isoformat"],"Writing your own month arithmetic."]},
{id:"bpy-modules-3",d:"M",t:"The next working day",p:`Write <code>next_workday(s)</code>: the first Monday–Friday date strictly after s, as <code>"YYYY-MM-DD"</code>. <code>weekday()</code> is 0 for Monday and 6 for Sunday.`,
sig:"next_workday(s)",st:R`def next_workday(s):
    pass`,
T:[["next_workday('2024-05-03')","'2024-05-06'"],["next_workday('2024-05-04')","'2024-05-06'"],["next_workday('2024-05-06')","'2024-05-07'"]],
h:["Add one day at a time until weekday() < 5."],
sol:R`def next_workday(s):
    d = parse(add_days(s, 1))
    while d.weekday() >= 5:
        d = parse(add_days(d.isoformat(), 1))
    return d.isoformat()`,
w:["A table of weekdays.","Step forward one day until it's a weekday.",["Start tomorrow","Skip Saturday and Sunday","Return the date"],"Returning s itself when it's already a weekday (must be strictly after)."]}]);

SER("bpy.sorting", {c:"py.sorting", tp:"pyl", sn:"A leaderboard"}, [
{id:"bpy-sorting-1",d:"E",t:"Rank players by score",p:`<code>scores</code> maps a player to a score. Write <code>ranked(scores)</code>: player names, highest score first, ties alphabetical.`,
sig:"ranked(scores)",st:R`def ranked(scores):
    pass`,
setup:R`S = {"ana": 90, "bo": 75, "cy": 90, "di": 60, "ed": 75}`,
T:[["ranked(S)","['ana', 'cy', 'bo', 'ed', 'di']"],["ranked({})","[]"],["ranked({'a': 1, 'b': 2})","['b', 'a']"]],
h:["sorted(scores, key=lambda p: (-scores[p], p))"],
sol:R`def ranked(scores):
    return sorted(scores, key=lambda p: (-scores[p], p))`,
w:["reverse=True also reverses the names.","A tuple key with a negated score.",["key = (−score, name)","sorted"],"reverse=True puts tied names in reverse order."]},
{id:"bpy-sorting-2",d:"M",t:"Positions with ties",p:`Write <code>positions(scores)</code>: a list of <code>(position, name, score)</code> in ranked order, where equal scores share a position and the next position skips (1, 1, 3, 3, 5).`,
sig:"positions(scores)",st:R`def positions(scores):
    pass`,
T:[["positions(S)","[(1, 'ana', 90), (1, 'cy', 90), (3, 'bo', 75), (3, 'ed', 75), (5, 'di', 60)]"],["positions({'x': 1})","[(1, 'x', 1)]"],["positions({'a': 5, 'b': 5, 'c': 5, 'd': 1})", "[(1, 'a', 5), (1, 'b', 5), (1, 'c', 5), (4, 'd', 1)]"]],
h:["Walk the ranked list with its index; keep the previous score and position."],
sol:R`def positions(scores):
    out, prev, pos = [], None, 0
    for i, name in enumerate(ranked(scores), 1):
        if scores[name] != prev:
            pos, prev = i, scores[name]
        out.append((pos, name, scores[name]))
    return out`,
w:["Count how many are strictly higher for each player: O(n²).","Walk the sorted list; a new score takes the current index.",["Rank","Track the previous score","New score → position = index"],"Using pos + 1 gives 1, 1, 2 instead of 1, 1, 3."]},
{id:"bpy-sorting-3",d:"M",t:"Top n, ties included",p:`Write <code>top(scores, n)</code>: the names in the top n <b>positions</b>, including everyone tied at the cut-off (so the list can be longer than n).`,
sig:"top(scores, n)",st:R`def top(scores, n):
    pass`,
T:[["top(S, 1)","['ana', 'cy']"],["top(S, 3)","['ana', 'cy', 'bo', 'ed']"],["top(S, 0)","[]"]],
h:["Keep entries from positions() whose position ≤ n."],
sol:R`def top(scores, n):
    return [name for pos, name, sc in positions(scores) if pos <= n]`,
w:["Slice ranked(...)[:n] (drops tied players).","Filter by position instead.",["positions()","Keep pos ≤ n"],"Slicing cuts ties in half."]}]);

SER("bpy.collections", {c:"py.collections", tp:"pyl", sn:"A task scheduler"}, [
{id:"bpy-collections-1",d:"E",t:"First come, first served",p:`Write <code>fifo(tasks)</code>: tasks arrive as a list; process them in order using a <code>deque</code> (popleft) and return the order processed.`,
sig:"fifo(tasks)",st:R`def fifo(tasks):
    pass`,
T:[["fifo(['a', 'b', 'c'])","['a', 'b', 'c']"],["fifo([])","[]"],["fifo([3, 1, 2])","[3, 1, 2]"]],
h:["q = deque(tasks); while q: out.append(q.popleft())"],
sol:R`from collections import deque

def fifo(tasks):
    q, out = deque(tasks), []
    while q:
        out.append(q.popleft())
    return out`,
w:["list.pop(0) (O(n)).","deque.popleft is O(1).",["deque","popleft until empty"],"Using pop() gives last-in first-out."]},
{id:"bpy-collections-2",d:"M",t:"Most urgent task first",p:`Write <code>by_priority(tasks)</code>: tasks are <code>(priority, name)</code>; lower number = more urgent; equal priorities keep arrival order. Use <code>heapq</code> and return the processing order of names.`,
sig:"by_priority(tasks)",st:R`def by_priority(tasks):
    pass`,
T:[["by_priority([(2, 'email'), (1, 'fire'), (2, 'lunch'), (0, 'outage')])","['outage', 'fire', 'email', 'lunch']"],["by_priority([])","[]"],["by_priority([(1, 'b'), (1, 'a')])", "['b', 'a']"]],
h:["Push (priority, arrival_index, name) so ties break by arrival."],
sol:R`import heapq

def by_priority(tasks):
    h = [(p, i, name) for i, (p, name) in enumerate(tasks)]
    heapq.heapify(h)
    return [heapq.heappop(h)[2] for _ in range(len(h))]`,
w:["Sort every time a task arrives.","A heap with an arrival counter for ties.",["Add the index as a tie-breaker","heapify","pop all"],"Without the index, ties compare names alphabetically."]},
{id:"bpy-collections-3",d:"M",t:"Round-robin turns",p:`Write <code>round_robin(jobs, slice_)</code>: <code>jobs</code> is a list of <code>(name, work)</code>. Each turn the front job runs for up to <code>slice_</code> units; if it has work left it goes to the back. Return the list of names in the order they <b>finish</b>.`,
sig:"round_robin(jobs, slice_)",st:R`def round_robin(jobs, slice_):
    pass`,
T:[["round_robin([('a', 5), ('b', 2), ('c', 4)], 2)","['b', 'c', 'a']"],["round_robin([('x', 3)], 10)","['x']"],["round_robin([], 1)","[]"]],
h:["deque of [name, remaining]; popleft, subtract, append back if remaining > 0."],
sol:R`def round_robin(jobs, slice_):
    q, done = deque(jobs), []
    while q:
        name, work = q.popleft()
        work -= slice_
        if work > 0:
            q.append((name, work))
        else:
            done.append(name)
    return done`,
w:["Simulate with indexes into a list.","A deque rotating jobs to the back.",["popleft","Run a slice","Back of the queue or finished"],"Forgetting to put unfinished jobs back."]}]);

SER("bpy.recursion", {c:"py.recursion", tp:"pyl", sn:"Folder sizes"}, [
{id:"bpy-recursion-1",d:"E",t:"Total size of a folder",p:`A folder is a dict: names map to either an int (a file's size) or another dict (a sub-folder). Write <code>total(folder)</code> returning the sum of all file sizes, at any depth.`,
sig:"total(folder)",st:R`def total(folder):
    pass`,
setup:R`DISK = {"a.txt": 10, "img": {"cat.png": 200, "old": {"dog.png": 150}}, "b.txt": 5, "empty": {}}`,
T:[["total(DISK)","365"],["total({})","0"],["total(DISK['img'])","350"]],
h:["For each value: if it's a dict, add total(value); otherwise add the value."],
sol:R`def total(folder):
    size = 0
    for v in folder.values():
        size += total(v) if isinstance(v, dict) else v
    return size`,
w:["Hand-written loops for each depth.","Recurse into sub-folders.",["Loop values","dict → recurse","int → add"],"Only handling one level of nesting."]},
{id:"bpy-recursion-2",d:"E",t:"Count files at any depth",p:`Write <code>count_files(folder)</code>: how many files (ints) there are at any depth.`,
sig:"count_files(folder)",st:R`def count_files(folder):
    pass`,
T:[["count_files(DISK)","4"],["count_files({'e': {}})","0"],["count_files({'a': 1, 'b': {'c': {'d': 5}}, 'e': 0})", "3"]],
h:["Recurse like total_size does: add 1 for a file, recurse for a folder."],
sol:R`def count_files(folder):
    return sum(count_files(v) if isinstance(v, dict) else 1 for v in folder.values())`,
w:["Flatten first.","Same recursion, counting 1 per file.",["Loop values","dict → recurse","file → 1"],"Counting folders as files."]},
{id:"bpy-recursion-3",d:"M",t:"The biggest file and its path",p:`Write <code>largest(folder, path="")</code> returning <code>(size, "path/to/file")</code> for the biggest file (paths joined with <code>/</code>), or <code>None</code> if there are no files.`,
sig:"largest(folder, path=\"\")",st:R`def largest(folder, path=""):
    pass`,
T:[["largest(DISK)","(200, 'img/cat.png')"],["largest({'e': {}})","None"],["largest({'x': {'y': {'z.bin': 1}}})","(1, 'x/y/z.bin')"]],
h:["Build each child's path; recurse for folders; keep the best (size, path)."],
sol:R`def largest(folder, path=""):
    best = None
    for name, v in folder.items():
        p = f"{path}/{name}" if path else name
        cand = largest(v, p) if isinstance(v, dict) else (v, p)
        if cand and (best is None or cand[0] > best[0]):
            best = cand
    return best`,
w:["Collect all files then search.","Recurse while carrying the path so far.",["Build child path","Recurse or make a candidate","Keep the biggest","None if empty"],"Comparing None with a tuple."]}]);

SER("bpy.files", {c:"py.files", tp:"pyl", sn:"From CSV to a JSON report"}, [
{id:"bpy-files-1",d:"E",t:"Read CSV rows",p:`Write <code>rows(text)</code> that reads CSV text (with a header) using <code>csv.DictReader</code> and returns a list of dicts. Use <code>io.StringIO</code> so the text behaves like a file.`,
sig:"rows(text)",st:R`def rows(text):
    pass`,
setup:R`CSV = "city,month,sales\nLeeds,Jan,10\nYork,Jan,7\nLeeds,Feb,12\nYork,Feb,oops\n"`,
T:[["rows(CSV)[0]","{'city': 'Leeds', 'month': 'Jan', 'sales': '10'}"],["len(rows(CSV))","4"],["rows('a,b\\n')","[]"]],
h:["list(csv.DictReader(io.StringIO(text)))"],
sol:R`import csv, io

def rows(text):
    return list(csv.DictReader(io.StringIO(text)))`,
w:["Split lines and commas yourself.","DictReader maps each row to the header names.",["Wrap text in StringIO","DictReader","list()"],"Hand-splitting breaks on quoted commas."]},
{id:"bpy-files-2",d:"M",t:"Totals from a CSV column",p:`Write <code>totals(text, key, value)</code>: sum the <code>value</code> column (as numbers) grouped by the <code>key</code> column. Skip rows whose value isn't a number.`,
sig:"totals(text, key, value)",st:R`def totals(text, key, value):
    pass`,
T:[["totals(CSV, 'city', 'sales')","{'Leeds': 22.0, 'York': 7.0}"],["totals(CSV, 'month', 'sales')","{'Jan': 17.0, 'Feb': 12.0}"],["totals('k,v\\na,1\\na,2\\nb,x\\n', 'k', 'v')", "{'a': 3.0}"]],
h:["try float(row[value]) except ValueError: continue; out[row[key]] = out.get(..., 0) + n."],
sol:R`def totals(text, key, value):
    out = {}
    for r in rows(text):
        try:
            n = float(r[value])
        except ValueError:
            continue
        out[r[key]] = out.get(r[key], 0) + n
    return out`,
w:["Crash on 'oops'.","Group with a dict; skip bad values.",["Read rows","Convert, skipping bad ones","Add to the group"],"CSV values are strings: '10' + '12' is '1012'."]},
{id:"bpy-files-3",d:"M",t:"From CSV to a JSON report",p:`Write <code>report_json(text, key, value)</code>: the totals as a JSON string with keys sorted and numbers rounded to 2 decimals.`,
sig:"report_json(text, key, value)",st:R`def report_json(text, key, value):
    pass`,
T:[["report_json(CSV, 'city', 'sales')","'{\"Leeds\": 22.0, \"York\": 7.0}'"],["report_json('city,sales\\n', 'city', 'sales')","'{}'"],["report_json('k,v\\nb,1\\na,0.333\\n', 'k', 'v')", "'{\"a\": 0.33, \"b\": 1.0}'"]],
h:["json.dumps({k: round(v, 2) for k, v in totals(...).items()}, sort_keys=True)"],
sol:R`import json

def report_json(text, key, value):
    t = totals(text, key, value)
    return json.dumps({k: round(v, 2) for k, v in t.items()}, sort_keys=True)`,
w:["Build the JSON string by hand.","json.dumps with sort_keys.",["Totals","Round","dumps"],"Hand-built JSON with single quotes is invalid."]}]);

SER("bpy.venv", {c:"py.venv", tp:"pyl", sn:"A version comparer"}, [
{id:"bpy-venv-1",d:"E",t:"Version text to a tuple",p:`Write <code>vtuple(v)</code>: <code>"2.31.0"</code> → <code>(2, 31, 0)</code>.`,
sig:"vtuple(v)",st:R`def vtuple(v):
    pass`,
T:[["vtuple('2.31.0')","(2, 31, 0)"],["vtuple('10')","(10,)"],["vtuple('1.2') < vtuple('1.10')","True"]],
h:["tuple(int(x) for x in v.split('.'))"],
sol:R`def vtuple(v):
    return tuple(int(x) for x in v.split("."))`,
w:["Compare strings.","Convert each part to int.",["split('.')","int each","tuple"],"'1.10' < '1.2' as text."]},
{id:"bpy-venv-2",d:"E",t:"Compare two versions",p:`Write <code>compare(a, b)</code> returning −1, 0 or 1. Missing parts count as 0, so <code>"1.0"</code> equals <code>"1.0.0"</code>.`,
sig:"compare(a, b)",st:R`def compare(a, b):
    pass`,
T:[["compare('1.0', '1.0.0')","0"],["compare('1.2', '1.10')","-1"],["compare('2', '1.9.9')","1"]],
h:["Pad the shorter tuple with zeros, then compare."],
sol:R`def compare(a, b):
    x, y = vtuple(a), vtuple(b)
    n = max(len(x), len(y))
    x, y = x + (0,) * (n - len(x)), y + (0,) * (n - len(y))
    return (x > y) - (x < y)`,
w:["Compare unpadded tuples ((1, 0) < (1, 0, 0)).","Pad with zeros first.",["Convert","Pad","Compare"],"Not padding makes 1.0 < 1.0.0."]},
{id:"bpy-venv-3",d:"M",t:"Find the newest version",p:`Write <code>latest(versions)</code>: the newest version string (if equal ones exist, the first of them), or <code>None</code> for an empty list.`,
sig:"latest(versions)",st:R`def latest(versions):
    pass`,
T:[["latest(['1.9', '1.10', '1.2'])","'1.10'"],["latest(['2.0', '2'])","'2.0'"],["latest([])","None"]],
h:["Loop, keeping the best; replace only when compare(v, best) == 1."],
sol:R`def latest(versions):
    best = None
    for v in versions:
        if best is None or compare(v, best) == 1:
            best = v
    return best`,
w:["max(versions) compares text.","Keep the best with compare().",["Empty → None","Replace when strictly newer"],"max() picks '1.9' over '1.10'."]}]);

SER("bpy.classes", {c:"py.classes", tp:"oopcode", sn:"A bank account"}, [
{id:"bpy-classes-1",d:"E",t:"A bank account class",p:`Write a class <code>Account(owner, balance=0)</code> with <code>deposit(amount)</code> and <code>withdraw(amount)</code>. Both raise <code>ValueError("amount must be positive")</code> for amounts ≤ 0; withdraw raises <code>ValueError("insufficient funds")</code> if the balance is too low. Keep the balance in <code>self.balance</code>.`,
sig:"Account(owner, balance=0)",st:R`class Account:
    def __init__(self, owner, balance=0):
        pass`,
setup:R`def err(f, *a):
    try:
        f(*a)
    except ValueError as e:
        return str(e)
def flow():
    a = Account("ana", 10)
    a.deposit(5); a.withdraw(3)
    return a.balance`,
T:[["flow()","12"],["err(Account('bo').withdraw, 1)","'insufficient funds'"],["err(Account('bo').deposit, 0)","'amount must be positive'"]],
h:["Check the amount first in both methods, then update self.balance."],
sol:R`class Account:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance

    def _check(self, amount):
        if amount <= 0:
            raise ValueError("amount must be positive")

    def deposit(self, amount):
        self._check(amount)
        self.balance += amount

    def withdraw(self, amount):
        self._check(amount)
        if amount > self.balance:
            raise ValueError("insufficient funds")
        self.balance -= amount`,
w:["A dict and free functions.","A class holding the balance, with checks in its methods.",["__init__ stores owner and balance","Validate amounts","Update the balance"],"Forgetting self. so the balance is a local variable."]},
{id:"bpy-classes-2",d:"M",t:"An account that remembers its history",p:`Write a class <code>Account(owner, balance=0)</code> with <code>deposit(amount)</code> and <code>withdraw(amount)</code>. Both raise <code>ValueError("amount must be positive")</code> for amounts ≤ 0; withdraw raises <code>ValueError("insufficient funds")</code> if the balance is too low. Also keep <code>self.history</code>, a list of <code>("deposit", amount)</code> / <code>("withdraw", amount)</code> entries for successful operations, and add <code>__repr__</code> returning <code>"Account('ana', 12)"</code>.`,
sig:"Account(owner, balance=0)",st:R`class Account:
    def __init__(self, owner, balance=0):
        pass

    def deposit(self, amount):
        pass

    def withdraw(self, amount):
        pass

    def __repr__(self):
        pass`,
setup:R`def err(f, *a):
    try:
        f(*a)
    except ValueError as e:
        return str(e)
def flow():
    a = Account("ana", 10)
    a.deposit(5); a.withdraw(3)
    return a.balance
def hist():
    a = Account("ana", 10)
    a.deposit(5)
    err(a.withdraw, 100)
    a.withdraw(3)
    return (a.history, repr(a))`,
T:[["hist()","([('deposit', 5), ('withdraw', 3)], \"Account('ana', 12)\")"],["repr(Account('bo'))","\"Account('bo', 0)\""]],
h:["Append to self.history only after the checks pass. Use !r in the f-string to quote the owner."],
full:true,
sol:R`class Account:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance
        self.history = []

    def _check(self, amount):
        if amount <= 0:
            raise ValueError("amount must be positive")

    def deposit(self, amount):
        self._check(amount)
        self.balance += amount
        self.history.append(("deposit", amount))

    def withdraw(self, amount):
        self._check(amount)
        if amount > self.balance:
            raise ValueError("insufficient funds")
        self.balance -= amount
        self.history.append(("withdraw", amount))

    def __repr__(self):
        return f"Account({self.owner!r}, {self.balance})"`,
w:["Print a log.","Store events on the object; add __repr__.",["history list in __init__","Append after a successful change","__repr__ with !r"],"Logging a failed withdrawal."]},
{id:"bpy-classes-3",d:"M",t:"Transfer between accounts",p:`Write a function <code>transfer(src, dst, amount)</code> that withdraws from src and deposits into dst. If the withdrawal fails, neither account may change (let the ValueError propagate).`,
sig:"transfer(src, dst, amount)",st:R`def transfer(src, dst, amount):
    pass`,
setup:R`def err(f, *a):
    try:
        f(*a)
    except ValueError as e:
        return str(e)
def flow():
    a = Account("ana", 10)
    a.deposit(5); a.withdraw(3)
    return a.balance
def hist():
    a = Account("ana", 10)
    a.deposit(5)
    err(a.withdraw, 100)
    a.withdraw(3)
    return (a.history, repr(a))
def move(x, y, n):
    a, b = Account("a", x), Account("b", y)
    msg = err(transfer, a, b, n)
    return (a.balance, b.balance, msg)`,
T:[["move(10, 0, 4)","(6, 4, None)"],["move(3, 5, 4)","(3, 5, 'insufficient funds')"],["move(3, 5, -1)","(3, 5, 'amount must be positive')"]],
h:["Withdraw first: if it raises, the deposit never runs."],
sol:R`def transfer(src, dst, amount):
    src.withdraw(amount)
    dst.deposit(amount)`,
w:["Deposit first, then withdraw (can leave money created).","Withdraw first so a failure stops before anything else changes.",["withdraw from src","deposit into dst"],"Depositing first: a failed withdrawal leaves dst richer."]}]);
