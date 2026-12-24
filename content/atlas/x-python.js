// More for the Python lessons (basics and deep dive): deeper notes, runnable worked examples,
// extra questions and follow-ups, and new lessons on files, classes and virtual environments.
{
MORE({id:"py.start",
deep:`<p><b>What happens when you run a Python file:</b> the interpreter reads your source, compiles it to bytecode (simple instructions for Python's virtual machine), and executes those instructions one by one. You don't need to manage memory or compile by hand, which is why Python is popular for interviews: the code reads almost like pseudocode.</p>
<p><b>The building blocks</b> of every program are the same in every language: values and variables, decisions (if), repetition (loops), grouping (functions), and collections (lists, dicts). The next lessons cover each in turn.</p>`,
ex:[{t:"Your first program: input, processing, output",code:R`# A program takes data in, works on it, and produces a result.
name = "Ada"                      # a value stored in a variable
scores = [72, 88, 95]             # a list of values
average = sum(scores) / len(scores)
print("Hello,", name)
print(f"Average score: {average:.1f}")   # f-string formatting, 1 decimal place
if average >= 80:
    print("Great work!")
else:
    print("Keep practising.")`,run:true}],
q:[{q:"What is the difference between a syntax error and a runtime error?",a:`<p>A <b>syntax error</b> means the code isn't valid Python (a missing colon or bracket); it's caught before anything runs. A <b>runtime error</b> (exception) happens while the program runs, for example dividing by zero or using a key that isn't in a dict. Logic errors are a third kind: the program runs but gives the wrong answer.</p>`,
 f:[["Which kind of error is hardest to find?","Logic errors, because nothing crashes. Tests and tracing with concrete examples are how you find them."]]}],
fx:{}});

MORE({id:"py.vars",
deep:`<p><b>Variables are names, not boxes.</b> <code>x = [1, 2]</code> creates a list object and makes the name x refer to it. <code>y = x</code> makes y refer to the <i>same</i> object. This matters as soon as objects are mutable (see the names lesson in the Python deep dive).</p>
<p><b>Core types:</b> <code>int</code> (unbounded size), <code>float</code> (64-bit IEEE 754, so 0.1 + 0.2 ≠ 0.3 exactly), <code>bool</code> (a subclass of int: True == 1), <code>str</code> (immutable Unicode text), <code>None</code> (the absence of a value).</p>
<p><b>Operators worth knowing:</b> <code>//</code> floor division (rounds toward −∞: −7 // 2 == −4), <code>%</code> modulo (result has the sign of the divisor in Python: −7 % 2 == 1), <code>**</code> power, <code>divmod(a, b)</code> returns both.</p>`,
ex:[{t:"Division, modulo and float surprises",code:R`print(7 // 2, -7 // 2)      # 3 -4   (floor, not truncation)
print(7 % 3, -7 % 3)        # 1 2    (sign follows the divisor)
print(divmod(17, 5))        # (3, 2)
print(0.1 + 0.2 == 0.3)     # False
import math
print(math.isclose(0.1 + 0.2, 0.3))   # True: compare floats with a tolerance
print(2 ** 100)             # ints never overflow in Python
print(True + True)          # 2: bool is a subclass of int
a, b = 1, 2
a, b = b, a                 # swap via tuple packing/unpacking
print(a, b)`,run:true}],
q:[{q:"How do you get the last digit of a number, and remove it?",a:`<p><code>n % 10</code> gives the last digit and <code>n // 10</code> removes it (for non-negative n). Repeating both in a loop processes digits one by one, as in reversing a number or summing its digits.</p>`,
 f:[["How do you handle negative numbers?","Work with abs(n) and restore the sign at the end, because Python's % and // round toward negative infinity."]]}],
fx:{2:[["How does a, b = b, a work under the hood?","The right side builds a tuple (b, a) first, then unpacks it into a and b, so no temporary variable is needed."]]}});

MORE({id:"py.control",
deep:`<p><b>Truthiness:</b> in an if, these count as false: <code>False</code>, <code>None</code>, <code>0</code>, <code>0.0</code>, empty string, empty list/dict/set/tuple. Almost everything else is true. So <code>if not items:</code> checks for an empty list.</p>
<p><b>Chained comparisons:</b> <code>0 &lt;= r &lt; rows</code> is valid and reads naturally, useful for grid bounds checks. <b>Conditional expression:</b> <code>x = a if cond else b</code>. <b>match</b> (Python 3.10+) does structural pattern matching, handy for parsing commands.</p>`,
ex:[{t:"Grid bounds with chained comparisons and guard clauses",code:R`def neighbours(grid, r, c):
    if not grid:                       # guard clause: handle the edge case first
        return []
    rows, cols = len(grid), len(grid[0])
    out = []
    for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        nr, nc = r + dr, c + dc
        if 0 <= nr < rows and 0 <= nc < cols:   # chained comparison
            out.append((nr, nc))
    return out

print(neighbours([[1, 2], [3, 4]], 0, 0))   # [(1, 0), (0, 1)]
print(neighbours([], 0, 0))

def describe(cmd):
    match cmd.split():
        case ["go", direction]: return f"moving {direction}"
        case ["quit"]: return "bye"
        case _: return "unknown"
print(describe("go north"), describe("quit"), describe("dance"))`,run:true}],
q:[{q:"What's the difference between 'and'/'or' in Python and && / || in other languages?",a:`<p>They short-circuit the same way, but return one of the operands rather than a strict boolean: <code>a or b</code> returns a if a is truthy, else b. So <code>name = given or "anonymous"</code> sets a default. <code>a and b</code> returns a if a is falsy, else b.</p>`,
 f:[["When is 'x or default' a bug?","When a valid value is falsy, such as 0 or an empty string: count = user_count or 10 replaces a real 0 with 10. Use 'x if x is not None else default' instead."]]}],
fx:{1:[["Rewrite a deeply nested if as guard clauses.","Invert each condition and return early: 'if not user: return None', 'if not user.active: return None', then the main logic at the top level, unindented."]]}});

MORE({id:"py.loops",
deep:`<p><b>Loop helpers you'll use constantly:</b> <code>enumerate(seq)</code> for index and value, <code>zip(a, b)</code> to walk two sequences together (stops at the shorter), <code>reversed(seq)</code>, <code>range(start, stop, step)</code> (stop is excluded), and <code>itertools</code> for product, permutations, combinations, accumulate and pairwise.</p>
<p><b>while loops</b> suit "repeat until a condition", such as two pointers moving toward each other or binary search. <code>break</code> leaves the loop; <code>continue</code> skips to the next iteration.</p>`,
ex:[{t:"enumerate, zip, reversed and a while loop",code:R`names = ["ann", "bob", "cy"]
ages = [31, 25, 40]
for i, name in enumerate(names, start=1):
    print(i, name)
for name, age in zip(names, ages):
    print(f"{name} is {age}")
for x in reversed(range(3)):
    print(x, end=" ")
print()

# while: two pointers meeting in the middle (palindrome check)
def is_pal(s):
    i, j = 0, len(s) - 1
    while i < j:
        if s[i] != s[j]:
            return False
        i, j = i + 1, j - 1
    return True
print(is_pal("racecar"), is_pal("abca"))

# for ... else: the else runs only if the loop didn't break
for n in [3, 5, 7]:
    if n % 2 == 0:
        print("found even"); break
else:
    print("no even numbers")`,run:true}],
q:[{q:"How do you loop over a dictionary's keys and values together?",a:`<p><code>for key, value in d.items():</code>. Iterating a dict directly gives keys; <code>d.values()</code> gives values. Since Python 3.7, dicts keep insertion order, so iteration order is predictable.</p>`,
 f:[["Can you add keys to a dict while looping over it?","No: changing a dict's size during iteration raises RuntimeError. Loop over list(d.items()) or build a new dict."]]}],
fx:{1:[["How do you safely remove items while looping?","Build a new list with a comprehension ([x for x in a if keep(x)]), or iterate backwards by index when deleting in place."]],2:[["Give a real use for for ... else.","Searching: loop over candidates and break when found; the else block handles 'not found' without a flag variable."]]}});

MORE({id:"py.functions",
deep:`<p><b>Scope rule (LEGB):</b> a name is looked up in the Local scope, then Enclosing functions, then Global (module), then Built-ins. Assigning to a name inside a function makes it local unless you declare <code>global</code> or <code>nonlocal</code>.</p>
<p><b>Parameter kinds:</b> positional, keyword, defaults, <code>*args</code> (extra positional as a tuple), <code>**kwargs</code> (extra keyword as a dict), keyword-only after <code>*</code>, positional-only before <code>/</code>. Functions are objects: you can pass them as arguments (e.g. <code>key=</code> in sorted), return them, and store them in dicts.</p>`,
ex:[{t:"Defaults, *args, **kwargs and functions as values",code:R`def greet(name, greeting="Hello", *, shout=False):   # shout is keyword-only
    msg = f"{greeting}, {name}!"
    return msg.upper() if shout else msg

print(greet("Ada"), greet("Ada", "Hi"), greet("Ada", shout=True))

def total(*nums, **opts):
    s = sum(nums)
    return round(s, opts.get("digits", 0))
print(total(1.25, 2.5, 3.333, digits=2))

ops = {"+": lambda a, b: a + b, "*": lambda a, b: a * b}
print(ops["*"](6, 7))

def counter():
    count = 0
    def inc():
        nonlocal count          # without this, count += 1 would raise UnboundLocalError
        count += 1
        return count
    return inc
c = counter(); c(); c()
print(c())`,run:true}],
q:[{q:"Why does this raise UnboundLocalError? x = 1; def f(): print(x); x = 2",a:`<p>Because x is assigned somewhere inside f, Python treats x as local for the whole function. The print runs before the local x is assigned, so the local name is unbound. Fix it with <code>global x</code> (rarely good style) or by using a different name or passing x in.</p>`,
 f:[["What's the difference between global and nonlocal?","global refers to a module-level name; nonlocal refers to a name in the nearest enclosing function scope, used in closures."]]}],
fx:{2:[["How do you pass a list as separate positional arguments?","Unpack it with a star: f(*items). A dict unpacks into keyword arguments with f(**options)."]]}});

MORE({id:"py.lists",
deep:`<p><b>List operations and their costs:</b> index and assign O(1); <code>append</code>/<code>pop()</code> O(1) amortised; <code>insert(0, x)</code>/<code>pop(0)</code> O(n); <code>x in lst</code> O(n); slicing O(k); <code>sort</code> O(n log n); <code>lst[::-1]</code> O(n) new list; <code>lst.reverse()</code> in place.</p>
<p><b>Slicing</b> <code>a[start:stop:step]</code> never raises for out-of-range indices and always makes a shallow copy. Negative indices count from the end: <code>a[-1]</code> is the last item. <b>Tuples</b> are immutable and hashable (if their contents are), so they work as dict keys, e.g. a grid cell <code>(r, c)</code>.</p>`,
ex:[{t:"Slicing, the 2-D list trap, and a list used as a stack",code:R`a = [10, 20, 30, 40, 50]
print(a[1:3], a[-2:], a[::2], a[::-1])

bad = [[0] * 3] * 3          # three references to ONE row
bad[0][0] = 1
print(bad)                   # [[1,0,0],[1,0,0],[1,0,0]]
good = [[0] * 3 for _ in range(3)]
good[0][0] = 1
print(good)

pairs = {")": "(", "]": "[", "}": "{"}
stack, ok = [], True
for ch in "({[]})":
    if ch in "({[":
        stack.append(ch)
    elif not stack or stack.pop() != pairs[ch]:
        ok = False                    # nothing open, or the wrong kind
        break
print("balanced" if ok and not stack else "not balanced")`,run:true}],
q:[{q:"How do you find the index of the maximum element in a list?",a:`<p><code>max(range(len(a)), key=a.__getitem__)</code> or <code>a.index(max(a))</code> (two passes but very readable). In interviews, a single explicit loop tracking the best index is also fine and makes tie-breaking clear.</p>`,
 f:[["Which index does a.index(max(a)) return when there are ties?","The first occurrence of the maximum."]]}],
fx:{2:[["Why does [0] * 3 work fine for a 1-D list?","Integers are immutable, so sharing references is harmless: assigning a[0] = 1 rebinds that slot rather than mutating a shared object."]]}});

MORE({id:"py.dicts",
deep:`<p><b>Dict methods you'll use:</b> <code>d.get(k, default)</code>, <code>d.setdefault(k, [])</code>, <code>d.items()</code>, <code>d.pop(k, default)</code>, <code>k in d</code> (checks keys), dict comprehensions, and merging with <code>d1 | d2</code> (3.9+). Keys must be hashable: str, int, tuple of hashables, frozenset. Lists and dicts can't be keys.</p>
<p><b>Sets</b> support fast membership and set algebra: <code>a | b</code> union, <code>a &amp; b</code> intersection, <code>a - b</code> difference, <code>a ^ b</code> symmetric difference.</p>`,
ex:[{t:"Counting, grouping and set algebra",code:R`from collections import defaultdict, Counter
words = ["eat", "tea", "tan", "ate", "nat", "bat"]

groups = defaultdict(list)
for w in words:
    groups["".join(sorted(w))].append(w)
print(list(groups.values()))

freq = {}
for ch in "mississippi":
    freq[ch] = freq.get(ch, 0) + 1
print(freq, Counter("mississippi").most_common(2))

a, b = {1, 2, 3}, {2, 3, 4}
print(a | b, a & b, a - b, a ^ b)
print({x: x * x for x in range(5)})`,run:true}],
q:[{q:"How would you invert a dictionary (values become keys)?",a:`<p>If values are unique and hashable: <code>{v: k for k, v in d.items()}</code>. If values can repeat, map each value to a list of keys with a defaultdict(list).</p>`,
 f:[["What happens with duplicate values in the comprehension version?","Later keys overwrite earlier ones silently, so information is lost."]]}],
fx:{1:[["What is a frozenset for?","An immutable, hashable set, so it can be a dict key or an element of another set."]],2:[["defaultdict versus dict.get: when do you prefer each?","defaultdict when you're building up containers (lists, counts) in a loop; get when you only read with a fallback and don't want missing keys inserted."]]}});

MORE({id:"py.strings",
deep:`<p><b>Common string methods:</b> <code>split()</code> (on whitespace by default), <code>"sep".join(parts)</code>, <code>strip()</code>, <code>lower()</code>/<code>upper()</code>, <code>startswith</code>/<code>endswith</code>, <code>find</code> (−1 if absent) versus <code>index</code> (raises), <code>replace</code>, <code>isalnum</code>/<code>isdigit</code>/<code>isalpha</code>, <code>ord(ch)</code>/<code>chr(n)</code> for character codes. f-strings format values: <code>f"{x:.2f}"</code>, <code>f"{n:05d}"</code>, <code>f"{name!r}"</code>.</p>`,
ex:[{t:"Character arithmetic and building strings efficiently",code:R`def caesar(s, k):
    out = []
    for ch in s:
        if ch.isalpha():
            base = ord("a") if ch.islower() else ord("A")
            out.append(chr((ord(ch) - base + k) % 26 + base))
        else:
            out.append(ch)
    return "".join(out)          # O(n) total, unlike repeated +=

print(caesar("Hello, World!", 3))
print(caesar(caesar("Hello, World!", 3), -3))

counts = [0] * 26                # fixed-size letter counts
for ch in "anagram":
    counts[ord(ch) - ord("a")] += 1
print(counts[:3])
print(" ".join(reversed("the sky is blue".split())))`,run:true}],
q:[{q:"Reverse the words in a sentence, collapsing multiple spaces.",a:`<p><code>" ".join(reversed(s.split()))</code>. split() with no argument splits on any run of whitespace and drops empty strings, which handles leading, trailing and repeated spaces.</p>`,
 f:[["How would you do it in place if the string were a mutable character array?","Reverse the whole array, then reverse each word; O(n) time and O(1) extra space."]]}],
fx:{}});

MORE({id:"py.comprehension",
deep:`<p>Comprehensions build lists, dicts and sets from an iterable with an optional filter: <code>[f(x) for x in xs if cond(x)]</code>. They can nest: <code>[(r, c) for r in range(R) for c in range(C)]</code> loops r on the outside. A <b>generator expression</b> <code>(f(x) for x in xs)</code> is lazy: it produces one value at a time, using O(1) memory, ideal inside <code>sum</code>, <code>any</code>, <code>all</code>, <code>max</code>.</p>
<p>Keep comprehensions short. If you need multiple conditions and transformations, a plain loop is clearer.</p>`,
ex:[{t:"List, dict, set and generator comprehensions",code:R`nums = [3, 8, 1, 9, 4]
print([x * 2 for x in nums if x % 2])          # filter + transform
print({x: x % 3 for x in nums})                # dict
print({len(w) for w in ["a", "bb", "cc"]})      # set
print(sum(x * x for x in range(1_000_000)))    # generator: no big list in memory
print(any(x > 8 for x in nums), all(x > 0 for x in nums))
matrix = [[1, 2, 3], [4, 5, 6]]
print([list(row) for row in zip(*matrix)])     # transpose
print([x for row in matrix for x in row])      # flatten`,run:true}],
q:[{q:"Flatten a list of lists with a comprehension. In what order do the for clauses run?",a:`<p><code>[x for row in rows for x in row]</code>. The clauses read left to right like nested loops written top to bottom: the first for is the outer loop.</p>`,
 f:[["How else can you flatten one level?","itertools.chain.from_iterable(rows), which is lazy and fast."]]},
 {q:"Why is any(x > 0 for x in big_list) better than any([x > 0 for x in big_list])?",a:`<p>The generator version stops at the first true value and never builds a list. The list version evaluates every element and allocates a full list before any() starts.</p>`,
 f:[["Can you iterate a generator twice?","No. It's exhausted after one pass; create a new one or store the values in a list."]]}],
fx:{0:[["What does the walrus operator := add to comprehensions?","It lets you compute a value once and both filter on it and keep it: [y for x in xs if (y := f(x)) > 0]."]]}});

MORE({id:"py.errors",
deep:`<p><b>try / except / else / finally:</b> code in <code>else</code> runs only if no exception occurred; <code>finally</code> always runs (cleanup). Catch the most specific exception you can handle (<code>KeyError</code>, <code>ValueError</code>), and let others propagate. Raise your own with <code>raise ValueError("reason")</code>, and define custom exceptions by subclassing <code>Exception</code>.</p>
<p><b>EAFP vs LBYL:</b> Python style often prefers "easier to ask forgiveness than permission" (try the operation, catch the failure) over "look before you leap" (check first), especially when the check could race with the operation, as with files.</p>`,
ex:[{t:"Specific exceptions, else/finally and a custom error",code:R`class InsufficientFunds(Exception):
    pass

def withdraw(balance, amount):
    if amount <= 0:
        raise ValueError("amount must be positive")
    if amount > balance:
        raise InsufficientFunds(f"need {amount - balance} more")
    return balance - amount

for amt in [30, 500, -5]:
    try:
        new = withdraw(100, amt)
    except InsufficientFunds as e:
        print("declined:", e)
    except ValueError as e:
        print("bad input:", e)
    else:
        print("ok, new balance", new)
    finally:
        print("  (logged attempt for", amt, ")")`,run:true}],
q:[{q:"What's the difference between raise and raise e inside an except block?",a:`<p>A bare <code>raise</code> re-raises the current exception with its original traceback, which is what you usually want after logging. <code>raise NewError(...) from e</code> wraps it in a new exception and keeps the cause chained, which is useful when translating low-level errors into domain errors.</p>`,
 f:[["Why not catch Exception everywhere?","It hides bugs (a typo raising NameError gets swallowed) and makes failures silent. Catch broad exceptions only at program boundaries, log them, and re-raise or report."]]}],
fx:{0:[["What does a bare except: catch that except Exception: doesn't?","KeyboardInterrupt and SystemExit, so a bare except can stop Ctrl+C from ending the program."]]}});

CON({id:"py.files",d:"py",lv:1,after:"py.errors",n:"Files, JSON and CSV: reading and writing data",
eli5:`A program forgets everything when it stops. Files are its notebook: write things down, close the notebook, and read them back tomorrow.`,
body:`<p>Use <code>with open(path, mode, encoding="utf-8") as f:</code> so the file is closed even if an error occurs. Modes: <code>"r"</code> read, <code>"w"</code> write (truncates), <code>"a"</code> append, <code>"x"</code> create (fails if it exists), add <code>"b"</code> for bytes.</p>
<ul><li><b>Read:</b> <code>f.read()</code> (whole file), <code>for line in f:</code> (line by line, memory-friendly for big files), <code>f.readlines()</code>.</li>
<li><b>Write:</b> <code>f.write(text)</code>; it doesn't add newlines for you.</li>
<li><b>Paths:</b> <code>pathlib.Path</code> joins paths portably (<code>Path("data") / "x.txt"</code>) and has helpers like <code>read_text</code>, <code>exists</code>, <code>glob</code>.</li>
<li><b>JSON:</b> <code>json.dumps(obj)</code> / <code>json.loads(text)</code> for strings, <code>json.dump</code>/<code>json.load</code> for files. Maps to dicts, lists, str, numbers, bool, None.</li>
<li><b>CSV:</b> <code>csv.reader</code>/<code>csv.DictReader</code> handle quoting and commas inside fields; don't split on "," by hand.</li></ul>
<p>Practical interview rounds often ask you to parse a log or data file, aggregate it, and print a report. Streaming line by line keeps memory at O(1) for huge files.</p>`,
keys:["Always use with open(...) and an explicit encoding.","Iterate lines for big files instead of read().","json for structured data; csv module for CSV, never split(',').","pathlib for paths."],
q:[{q:"How would you find the 10 most frequent IP addresses in a 50 GB log file?",a:`<p>Stream the file line by line (never load it all), extract the IP from each line, and count with a Counter. Then <code>counter.most_common(10)</code> (heap-based, O(n log k)). If the number of distinct IPs doesn't fit in memory, hash-partition the lines into smaller files by IP, count each partition separately, and merge the top 10s.</p>`,
 f:[["Why is iterating 'for line in f' memory-efficient?","The file object is an iterator that reads buffered chunks and yields one line at a time, so memory stays roughly constant regardless of file size."],["How would you parallelise it?","Split the file into byte ranges aligned to line boundaries, count each range in a separate process, then merge the Counters (Counter supports +)."]]},
 {q:"What's the difference between json.dump and json.dumps?",a:`<p><code>dumps</code> returns a JSON string; <code>dump</code> writes JSON to a file object. Likewise <code>loads</code> parses a string and <code>load</code> reads from a file.</p>`,
 f:[["What Python types can't be serialised to JSON directly?","Sets, tuples (become lists), datetime, bytes and custom objects. Convert them first or pass default= to json.dumps."]]},
 {q:"Why specify encoding='utf-8' when opening text files?","a":`<p>Without it, Python uses the platform default, which differs between systems (historically cp1252 on Windows), so the same code can fail or garble non-ASCII text on another machine.</p>`,
 f:[["What error do you get reading bytes that aren't valid in the chosen encoding?","UnicodeDecodeError. You can pass errors='replace' to substitute a marker character, at the cost of losing data."]]}],
ex:[{t:"Parse a log, aggregate, write JSON",code:R`import json, io
from collections import Counter

# In a real program this would be: with open("access.log", encoding="utf-8") as f:
log = io.StringIO("""10.0.0.1 GET /home 200
10.0.0.2 GET /login 500
10.0.0.1 POST /login 200
10.0.0.3 GET /home 404
10.0.0.1 GET /cart 200
""")

by_ip, errors = Counter(), Counter()
for line in log:                       # streams one line at a time
    parts = line.split()
    if len(parts) != 4:
        continue                       # skip malformed lines
    ip, method, path, status = parts
    by_ip[ip] += 1
    if status.startswith("5"):
        errors[path] += 1

report = {"top_ips": by_ip.most_common(2), "server_errors": dict(errors)}
text = json.dumps(report, indent=2)
print(text)
print(json.loads(text)["top_ips"][0])`,run:true},
{t:"CSV with DictReader",code:R`import csv, io
data = io.StringIO('name,city,score\nAda,"London, UK",91\nLin,Paris,84\n')
rows = list(csv.DictReader(data))      # handles the quoted comma correctly
print(rows[0])
print(max(rows, key=lambda r: int(r["score"]))["name"])`,run:true}],
rel:{c:["py.errors","py.dicts","py.collections"]}});

MORE({id:"py.modules",
deep:`<p>A <b>module</b> is a .py file; a <b>package</b> is a directory of modules (usually with <code>__init__.py</code>). <code>import x</code> runs x's top-level code once and caches it in <code>sys.modules</code>. Python finds modules via <code>sys.path</code>: the script's directory, then installed packages. Prefer <code>import module</code> or <code>from module import name</code>; avoid <code>from module import *</code>, which hides where names come from.</p>
<p>The standard library is large: <code>collections</code>, <code>itertools</code>, <code>functools</code>, <code>heapq</code>, <code>bisect</code>, <code>math</code>, <code>random</code>, <code>datetime</code>, <code>json</code>, <code>re</code>, <code>pathlib</code>, <code>dataclasses</code>, <code>typing</code>, <code>unittest</code>. Knowing it saves writing code in interviews.</p>`,
ex:[{t:"Useful standard-library one-liners",code:R`import itertools, functools, math, bisect, random
print(list(itertools.combinations("abc", 2)))
print(list(itertools.accumulate([1, 2, 3, 4])))        # prefix sums
print(functools.reduce(lambda a, b: a * b, [1, 2, 3, 4]))
print(math.gcd(12, 18), math.lcm(4, 6), math.comb(5, 2))
print(bisect.bisect_left([1, 3, 5, 7], 5))
random.seed(1); print(random.sample(range(10), 3))

@functools.lru_cache(maxsize=None)
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)
print(fib(80))`,run:true}],
q:[{q:"What is a circular import and how do you fix it?",a:`<p>Module A imports B while B imports A; whichever loads second sees a half-initialised module and fails with ImportError or AttributeError. Fix by moving the shared code into a third module, importing inside the function that needs it, or restructuring so dependencies point one way.</p>`,
 f:[["Why does importing inside a function work around it?","The import runs when the function is called, by which time both modules have finished loading."]]},
 {q:"What does __init__.py do in a package?","a":`<p>It marks a directory as a regular package and runs when the package is imported, so it can expose a clean API (<code>from .core import Engine</code>) or set package-level values. Since Python 3.3, directories without it can still be imported as namespace packages.</p>`,
 f:[["What's the difference between absolute and relative imports?","Absolute: from myapp.utils import x (from the project root). Relative: from .utils import x (from the current package). Absolute imports are usually clearer."]]}],
fx:{0:[["Why would a module have test code under that check?","So running the file directly executes its demo or tests, while importing it from elsewhere doesn't."]]}});

CON({id:"py.venv",d:"py",lv:1,after:"py.modules",n:"Packages and virtual environments: pip, venv, uv",
eli5:`Each project gets its own toolbox. If one project needs hammer version 2 and another needs version 3, separate toolboxes stop them fighting over the same hammer.`,
body:`<p><b>pip</b> installs packages from the Python Package Index (PyPI). Installing everything globally means projects conflict over versions, so each project gets a <b>virtual environment</b>: a folder with its own Python and its own site-packages.</p>
<pre><code class="sh">python -m venv .venv          # create
source .venv/bin/activate     # activate (Windows: .venv\\Scripts\\activate)
pip install requests          # installs into .venv only
pip freeze > requirements.txt # record exact versions
pip install -r requirements.txt</code></pre>
<p><b>Modern tooling:</b> <code>pyproject.toml</code> is the standard project file (metadata, dependencies, tool settings). <b>uv</b> is a fast all-in-one tool that creates environments, resolves and locks dependencies (<code>uv add</code>, <code>uv run</code>, <code>uv.lock</code>). Poetry and pip-tools are alternatives. <b>Lock files</b> pin every transitive dependency so every machine and CI run installs exactly the same versions.</p>`,
keys:["One virtual environment per project.","Direct dependencies in pyproject.toml; exact versions in a lock file.","Don't commit .venv; do commit the lock file.","python -m pip ensures you use the pip of the active interpreter."],
q:[{q:"Why use a virtual environment instead of installing packages globally?",a:`<p>Isolation: each project can use its own package versions without breaking others, the system Python stays clean, and the environment can be recreated exactly from a requirements or lock file on another machine or in CI.</p>`,
 f:[["How does activation work?","It prepends the venv's bin directory to PATH, so 'python' and 'pip' resolve to the venv's copies. You can skip activation by calling .venv/bin/python directly."]]},
 {q:"What's the difference between requirements in pyproject.toml and a lock file?",a:`<p>pyproject.toml lists direct dependencies with ranges (<code>requests&gt;=2.31</code>) describing what's compatible. A lock file records the exact resolved versions (and hashes) of every package, including transitive ones, so installs are reproducible.</p>`,
 f:[["Why are lock files important for security?","Pinned versions with hashes stop a compromised new release or a tampered download from silently entering your build; upgrades happen deliberately."]]},
 {q:"A teammate says 'it works on my machine'. What environment differences would you check?",a:`<p>Python version, package versions (compare lock files or pip freeze), OS-specific dependencies, environment variables and config files, and whether they're running inside the venv at all. Containers (Docker) remove most of these differences.</p>`,
 f:[["How does Docker help?","The image packages the OS libraries, Python version and dependencies together, so every machine runs the same environment."]]}],
ex:[{t:"A minimal pyproject.toml",lang:"toml",code:R`[project]
name = "ratelimiter"
version = "0.1.0"
requires-python = ">=3.11"
dependencies = [
  "fastapi>=0.110",
  "redis>=5",
]

[project.optional-dependencies]
dev = ["pytest>=8", "ruff"]

[tool.ruff]
line-length = 100`,after:`<p>With uv: <code>uv sync</code> creates <code>.venv</code> and installs from the lock file; <code>uv run pytest</code> runs inside it.</p>`}],
rel:{c:["py.modules","swe.cli","cloud.docker"]}});

MORE({id:"py.sorting",
deep:`<p><code>sorted(iterable)</code> returns a new list; <code>list.sort()</code> sorts in place and returns None (a common bug: <code>x = x.sort()</code>). Both accept <code>key=</code> (a function computing the comparison value) and <code>reverse=True</code>. Python uses <b>Timsort</b>: O(n log n) worst case, O(n) on already-sorted data, and stable.</p>
<p>To sort by several criteria, return a tuple from the key: <code>key=lambda p: (-p.score, p.name)</code> sorts by score descending, then name ascending. For criteria you can't negate (strings descending), sort twice, least important first, relying on stability.</p>`,
ex:[{t:"Multi-key sorts and custom comparators",code:R`from functools import cmp_to_key
people = [("bo", 90), ("al", 85), ("cy", 90), ("di", 70)]
print(sorted(people, key=lambda p: (-p[1], p[0])))   # score desc, name asc

words = ["banana", "Apple", "cherry"]
print(sorted(words), sorted(words, key=str.lower))

# Largest number from digits: needs a comparator, not a key
def cmp(a, b):
    return -1 if a + b > b + a else (1 if a + b < b + a else 0)
nums = [3, 30, 34, 5, 9]
print("".join(sorted(map(str, nums), key=cmp_to_key(cmp))))   # 9534330`,run:true}],
q:[{q:"Sort intervals by start time, and for equal starts, longer intervals first.",a:`<p><code>intervals.sort(key=lambda iv: (iv[0], -iv[1]))</code>. The tuple sorts by start ascending, then by end descending (negated), which puts the longer interval first for equal starts.</p>`,
 f:[["Why might that order matter?","In 'remove covered intervals', processing the longer interval first means any later interval with the same start is covered and can be counted in one pass."]]}],
fx:{1:[["Give an example where stability matters.","Sort orders by date, then sort by customer: within each customer, orders stay in date order. That's how multi-pass sorts work."]]}});

MORE({id:"py.collections",
deep:`<p><b>heapq</b> is a min-heap on a plain list: <code>heappush</code>, <code>heappop</code> O(log n), <code>heapify</code> O(n), <code>nlargest</code>/<code>nsmallest</code>. For a max-heap, push negated values. Push tuples <code>(priority, counter, item)</code> so ties never compare the items themselves.</p>
<p><b>bisect</b> finds insertion points in a sorted list in O(log n): <code>bisect_left</code> (first position ≥ x), <code>bisect_right</code> (first position &gt; x). Insertion with <code>insort</code> is still O(n) because elements shift.</p>
<p><b>OrderedDict</b> has <code>move_to_end</code> and <code>popitem(last=False)</code>, making an LRU cache trivial. <b>namedtuple</b> gives lightweight records with named fields.</p>`,
ex:[{t:"Counter, deque, heapq and bisect in one place",code:R`from collections import Counter, deque, OrderedDict
import heapq, bisect

print(Counter("hello world").most_common(3))
q = deque([1, 2, 3]); q.appendleft(0); q.append(4); print(q.popleft(), q.pop(), q)
window = deque(maxlen=3)
for x in range(6): window.append(x)
print(list(window))                       # keeps only the last 3

h = []
for task, pri in [("write", 3), ("test", 1), ("ship", 2)]:
    heapq.heappush(h, (pri, task))
print([heapq.heappop(h)[1] for _ in range(3)])
print(heapq.nlargest(2, [5, 1, 9, 3]))

a = [1, 3, 3, 3, 7]
print(bisect.bisect_left(a, 3), bisect.bisect_right(a, 3))   # count of 3s = 4 - 1

lru = OrderedDict()
for k in "abcab": lru[k] = True; lru.move_to_end(k)
lru.popitem(last=False); print(list(lru))`,run:true}],
q:[{q:"How do you count how many values in a sorted list fall in [lo, hi]?",a:`<p><code>bisect_right(a, hi) - bisect_left(a, lo)</code>: two O(log n) searches.</p>`,
 f:[["What if the list changes often?","Repeated insort is O(n) per insert; use a balanced structure such as sortedcontainers.SortedList (O(log n)) or a Fenwick tree over value ranks."]]}],
fx:{1:[["What is deque.popleft's complexity versus list.pop(0)?","deque.popleft is O(1); list.pop(0) is O(n) because every remaining element shifts left."]]}});

MORE({id:"py.recursion",
deep:`<p><b>How to write any recursive function:</b> (1) define exactly what the function returns for an input, in words; (2) handle the smallest inputs directly (base cases); (3) assume the function already works for smaller inputs (the "leap of faith") and combine those results. Each call gets its own frame on the call stack with its own local variables; Python's default limit is about 1,000 frames.</p>
<p>Recursion shines on self-similar structures: trees, nested lists, divide and conquer, and generating combinations. Anything recursive can be made iterative with an explicit stack.</p>`,
ex:[{t:"Three recursions: sum of nested lists, power set, and the same with a stack",code:R`def deep_sum(x):
    if isinstance(x, int):          # base case
        return x
    return sum(deep_sum(y) for y in x)   # trust the smaller calls
print(deep_sum([1, [2, [3, 4]], [], 5]))

def subsets(nums):
    if not nums:
        return [[]]
    rest = subsets(nums[1:])
    return rest + [[nums[0]] + s for s in rest]
print(subsets([1, 2, 3]))

def deep_sum_iter(x):
    total, stack = 0, [x]
    while stack:
        cur = stack.pop()
        if isinstance(cur, int):
            total += cur
        else:
            stack.extend(cur)
    return total
print(deep_sum_iter([1, [2, [3, 4]], [], 5]))`,run:true}],
q:[{q:"What happens on the call stack when factorial(3) runs?",a:`<p>factorial(3) pushes a frame and calls factorial(2), which calls factorial(1), the base case, returning 1. Then frames pop in reverse: factorial(2) returns 2 × 1 = 2, factorial(3) returns 3 × 2 = 6. At the deepest point there are 3 frames, so the space is O(n).</p>`,
 f:[["Does Python optimise tail recursion?","No. Python deliberately doesn't do tail-call optimisation, so even tail-recursive functions use O(depth) stack."]]}],
fx:{1:[["How many calls does naive fib(30) make?","About 2.7 million (it grows like φⁿ, roughly 1.6ⁿ), versus 31 distinct subproblems with memoisation."]]}});

CON({id:"py.classes",d:"py",lv:1,after:"py.recursion",n:"Classes from zero: bundling data with behaviour",
eli5:`A class is a cookie cutter; objects are the cookies. The cutter says every cookie has a shape and a flavour; each cookie has its own flavour.`,
body:`<p>A <b>class</b> defines a new type: the data each object holds (<b>attributes</b>) and what it can do (<b>methods</b>). <code>__init__</code> runs when you create an object and sets its starting attributes on <code>self</code>, which is the object being created or used.</p>
<pre><code class="py">class Account:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance
    def deposit(self, amount):
        self.balance += amount

acc = Account("Ada")    # calls __init__
acc.deposit(50)         # same as Account.deposit(acc, 50)</code></pre>
<p><b>Why classes:</b> they keep related data and operations together, hide details behind methods (encapsulation), and let you model real things in LLD interviews (a ParkingLot has Floors, which have Spots). <b>Inheritance</b> (<code>class Savings(Account)</code>) reuses and specialises behaviour; <code>super().__init__(...)</code> calls the parent's initialiser.</p>
<p>For the full story (class vs instance attributes, classmethods, properties, dunder methods, dataclasses), continue with the Python deep dive and the LLD chapters.</p>`,
keys:["self is the object a method was called on.","__init__ sets up a new object's attributes.","Methods are functions that live on the class.","Inherit to specialise; compose to combine."],
q:[{q:"What is self, and why must it be the first parameter of a method?",a:`<p>Calling <code>obj.method(x)</code> is translated to <code>Class.method(obj, x)</code>, so the method receives the object as its first argument. By convention that parameter is named self. It's how the method reads and changes that particular object's attributes.</p>`,
 f:[["What happens if you forget self in a method definition?","Calling obj.method() raises TypeError: the method takes 0 positional arguments but 1 was given."]]},
 {q:"When would you use a class instead of a dict to hold data?",a:`<p>When the data has a fixed shape and behaviour belongs with it: methods that keep it valid (a balance can't go negative), clearer attribute access, type hints and IDE help. A dict suits ad-hoc, dynamic keys. For plain records, a <code>@dataclass</code> gives you a class with almost no boilerplate.</p>`,
 f:[["What does @dataclass generate for you?","__init__, __repr__ and __eq__ from the annotated fields, plus optional ordering (order=True) and immutability (frozen=True)."]]},
 {q:"What's the difference between a class and an instance?",a:`<p>The class is the blueprint (one object describing the type); instances are the individual objects created from it, each with their own attribute values. <code>Account</code> is the class; <code>Account("Ada")</code> and <code>Account("Lin")</code> are two instances.</p>`,
 f:[["Where are methods stored: on the class or on each instance?","On the class. Instances look them up through the class, so methods aren't copied per object."]]}],
ex:[{t:"A small class with validation, inheritance and a readable repr",code:R`class Account:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("deposit must be positive")
        self.balance += amount

    def withdraw(self, amount):
        if amount > self.balance:
            raise ValueError("insufficient funds")
        self.balance -= amount

    def __repr__(self):
        return f"{type(self).__name__}({self.owner!r}, {self.balance})"

class Savings(Account):
    def __init__(self, owner, balance=0, rate=0.02):
        super().__init__(owner, balance)     # reuse the parent's setup
        self.rate = rate

    def add_interest(self):
        self.deposit(round(self.balance * self.rate, 2))

a = Account("Ada", 100); a.deposit(50); a.withdraw(30)
s = Savings("Lin", 1000); s.add_interest()
print(a, s)
try:
    a.withdraw(1000)
except ValueError as e:
    print("error:", e)`,run:true}],
rel:{c:["pydeep.oop","pydeep.typing","lld.oop"]}});

MORE({id:"pydeep.names",
deep:`<p><b>Assignment never copies.</b> It binds a name to an object. Function arguments work the same way ("pass by object reference"): the function gets a new name for the same object, so mutating it (<code>lst.append</code>) is visible to the caller, but rebinding the parameter (<code>lst = []</code>) is not.</p>
<p><b>Copies:</b> <code>a[:]</code>, <code>list(a)</code>, <code>a.copy()</code> and <code>copy.copy</code> are shallow (new outer container, same inner objects). <code>copy.deepcopy</code> recursively copies nested objects. <b>Identity</b>: <code>id(x)</code> and <code>is</code> compare objects, <code>==</code> compares values.</p>`,
ex:[{t:"Aliasing, rebinding versus mutating, shallow versus deep",code:R`import copy
def mutate(lst):  lst.append(99)
def rebind(lst):  lst = [0]           # only changes the local name

a = [1, 2]
mutate(a); rebind(a)
print(a)                               # [1, 2, 99]

grid = [[1, 2], [3, 4]]
shallow = grid[:]                      # new outer list, same rows
deep = copy.deepcopy(grid)
grid[0][0] = 100
print(shallow[0][0], deep[0][0])       # 100 1

x = [1, 2]; y = x; z = [1, 2]
print(x is y, x is z, x == z)          # True False True`,run:true}],
q:[{q:"Why is using a list as a default argument dangerous, in terms of names and objects?",a:`<p>The default object is created once, when the def statement runs, and the same object is reused on every call. Mutating it (appending) changes the default for all future calls. Use <code>None</code> as the default and create a new list inside the function.</p>`,
 f:[["Is a tuple default argument safe?","Yes, because tuples are immutable (as long as they don't contain mutable objects you then mutate)."]]}],
fx:{1:[["What would the result look like if you appended path instead of path[:]?","Every stored entry would be the same list object, which ends up empty after backtracking undoes all choices, so the result is a list of empty lists."]],2:[["Why can repeated s = s + 'x' in a loop be O(n²)?","Each concatenation builds a new string, copying all previous characters. CPython sometimes optimises in-place appends, but you shouldn't rely on it; use list and join."]]}});

MORE({id:"pydeep.oop",
deep:`<p><b>Properties</b> let you expose an attribute while running code on get/set: <code>@property def area(self)</code>, with a <code>@area.setter</code> for validation. <b>Name mangling</b>: <code>__secret</code> becomes <code>_Class__secret</code> to avoid clashes in subclasses; a single underscore <code>_internal</code> is the convention for "private". <b>Abstract base classes</b> (<code>abc.ABC</code>, <code>@abstractmethod</code>) define interfaces that subclasses must implement, and <b>Protocols</b> (typing) describe interfaces structurally ("duck typing" checked by type checkers).</p>`,
ex:[{t:"Property, classmethod constructor, abstract base class and MRO",code:R`from abc import ABC, abstractmethod
import math

class Shape(ABC):
    @abstractmethod
    def area(self): ...
    def describe(self):
        return f"{type(self).__name__} with area {self.area():.2f}"

class Circle(Shape):
    def __init__(self, r): self.r = r
    @property
    def r(self): return self._r
    @r.setter
    def r(self, value):
        if value <= 0: raise ValueError("radius must be positive")
        self._r = value
    @classmethod
    def from_diameter(cls, d): return cls(d / 2)
    def area(self): return math.pi * self.r ** 2

print(Circle.from_diameter(4).describe())
try: Shape()
except TypeError as e: print("can't instantiate:", e)

class A:
    def hi(self): return "A"
class B(A):
    def hi(self): return "B>" + super().hi()
class C(A):
    def hi(self): return "C>" + super().hi()
class D(B, C): pass
print(D().hi(), [k.__name__ for k in D.__mro__])   # B>C>A`,run:true}],
q:[{q:"Composition or inheritance: how do you decide?",a:`<p>Use inheritance for a true "is-a" relationship where the subclass can be used anywhere the parent is expected (Liskov substitution). Use composition ("has-a") to combine behaviours: a Car has an Engine. Composition is more flexible (swap parts at runtime, avoid deep hierarchies) and is the default recommendation in design interviews.</p>`,
 f:[["What's the fragile base class problem?","Changes to a parent class can silently break subclasses that depend on its internal behaviour, which is a risk deep inheritance trees amplify."]]}],
fx:{1:[["Give a real use of @classmethod.","Alternative constructors such as dict.fromkeys or datetime.fromtimestamp, or a from_json(cls, data) that also works for subclasses because it calls cls(...)."]],2:[["Why does super() in the example's B call C, not A?","super() follows the MRO of the actual object's class (D: D, B, C, A), not B's own parent, so cooperative methods each run once."]]}});

MORE({id:"pydeep.dunder",
deep:`<p>Dunder methods plug your classes into Python syntax: <code>__len__</code> → len(), <code>__getitem__</code> → indexing and iteration, <code>__contains__</code> → in, <code>__iter__</code>/<code>__next__</code> → for loops, <code>__eq__</code>/<code>__lt__</code> → comparisons (with <code>functools.total_ordering</code> filling in the rest), <code>__hash__</code> → dict keys and sets, <code>__call__</code> → calling an object like a function, <code>__enter__</code>/<code>__exit__</code> → with blocks, <code>__add__</code> → +.</p>
<p>If you define <code>__eq__</code>, Python sets <code>__hash__</code> to None unless you define it too. Equal objects must have equal hashes, and the fields you hash must not change while the object is in a set or dict.</p>`,
ex:[{t:"A Vector class that works with +, ==, abs, len, in, sorting and as a dict key",code:R`from functools import total_ordering
import math

@total_ordering
class Vec:
    def __init__(self, x, y): self.x, self.y = x, y
    def __repr__(self): return f"Vec({self.x}, {self.y})"
    def __add__(self, o): return Vec(self.x + o.x, self.y + o.y)
    def __mul__(self, k): return Vec(self.x * k, self.y * k)
    def __abs__(self): return math.hypot(self.x, self.y)
    def __eq__(self, o): return (self.x, self.y) == (o.x, o.y)
    def __hash__(self): return hash((self.x, self.y))
    def __lt__(self, o): return abs(self) < abs(o)
    def __iter__(self): yield self.x; yield self.y

v = Vec(3, 4) + Vec(1, 1) * 2
print(v, abs(Vec(3, 4)), list(v))
print(sorted([Vec(5, 5), Vec(1, 0), Vec(2, 2)]))
print({Vec(1, 2): "a"}[Vec(1, 2)], Vec(1, 2) <= Vec(2, 2))
x, y = Vec(7, 8)          # unpacking works because of __iter__
print(x, y)`,run:true}],
q:[{q:"What does __call__ let you do, and when is it useful?",a:`<p>It makes instances callable like functions: <code>obj(args)</code> runs <code>obj.__call__(args)</code>. Useful for function-like objects that keep state, such as a rate limiter, a memoiser, or a strategy object in a design.</p>`,
 f:[["How is that different from a closure?","Both hold state with behaviour. A class with __call__ is more explicit, can have several methods and is easier to inspect; a closure is lighter for one function."]]}],
fx:{0:[["Which one does print use, and which does the REPL show?","print uses __str__ (falling back to __repr__); the REPL and containers (a list of objects) show __repr__."]]}});

MORE({id:"pydeep.decorators",
deep:`<p>A decorator is a function that takes a function and returns a replacement: <code>@timer</code> above <code>def f</code> means <code>f = timer(f)</code>. Use <code>functools.wraps</code> in the wrapper so the decorated function keeps its name and docstring. Decorators with arguments (<code>@retry(times=3)</code>) are a function returning a decorator, so they have three levels of nesting. Common built-ins: <code>@property</code>, <code>@classmethod</code>, <code>@staticmethod</code>, <code>@functools.lru_cache</code>, <code>@functools.cache</code>, <code>@dataclass</code>.</p>`,
ex:[{t:"Timer, retry-with-arguments and a closure counter",code:R`import functools, time, random

def timer(fn):
    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        t = time.perf_counter()
        result = fn(*args, **kwargs)
        print(f"{fn.__name__} took {time.perf_counter() - t:.4f}s")
        return result
    return wrapper

def retry(times):
    def decorator(fn):
        @functools.wraps(fn)
        def wrapper(*args, **kwargs):
            for attempt in range(1, times + 1):
                try:
                    return fn(*args, **kwargs)
                except ConnectionError as e:
                    print(f"attempt {attempt} failed: {e}")
            raise ConnectionError("gave up")
        return wrapper
    return decorator

@timer
def slow_sum(n): return sum(range(n))

random.seed(3)
@retry(times=4)
def flaky():
    if random.random() < 0.6: raise ConnectionError("timeout")
    return "ok"

print(slow_sum(1_000_000), slow_sum.__name__)
print(flaky())`,run:true}],
q:[{q:"Why use functools.wraps in a decorator?",a:`<p>Without it, the decorated function's <code>__name__</code>, <code>__doc__</code> and signature become the wrapper's, which breaks debugging, logging, documentation tools and frameworks that inspect functions. wraps copies that metadata and sets <code>__wrapped__</code> to the original.</p>`,
 f:[["In what order do stacked decorators apply?","Bottom-up: @a above @b above def f means f = a(b(f)). When called, a's wrapper runs first."]]}],
fx:{}});

MORE({id:"pydeep.generators",
deep:`<p>A function with <code>yield</code> returns a generator: calling it runs nothing until you iterate. Each <code>next()</code> runs until the next yield, then pauses with all local state intact. Generators compute values lazily, so you can process huge or infinite sequences in O(1) memory and build pipelines (read lines → parse → filter → aggregate) where each stage pulls from the previous one. <code>yield from sub()</code> delegates to another generator.</p>
<p>The iterator protocol underneath: an iterable has <code>__iter__</code> returning an iterator; an iterator has <code>__next__</code> and raises <code>StopIteration</code> when done.</p>`,
ex:[{t:"A lazy pipeline and an infinite generator",code:R`import itertools

def read_lines():                       # pretend this streams a huge file
    for i in range(1, 11):
        yield f"user{i % 3},{i * 10}"

def parse(lines):
    for line in lines:
        name, amount = line.split(",")
        yield name, int(amount)

def big_only(rows, threshold):
    for name, amt in rows:
        if amt >= threshold:
            yield name, amt

pipeline = big_only(parse(read_lines()), 50)   # nothing has run yet
print(list(pipeline))

def fib():
    a, b = 0, 1
    while True:
        yield a
        a, b = b, a + b
print(list(itertools.islice(fib(), 12)))

def flatten(x):
    for item in x:
        if isinstance(item, list): yield from flatten(item)
        else: yield item
print(list(flatten([1, [2, [3, [4]]], 5])))`,run:true}],
q:[{q:"When would you choose a generator over returning a list?",a:`<p>When the sequence is large or infinite, when the consumer may stop early (searching), or when you're building a streaming pipeline. Return a list when the caller needs random access, the length, or to iterate several times.</p>`,
 f:[["What happens if you call len() on a generator?","TypeError: generators have no length because values are produced on demand."]]}],
fx:{0:[["Can a generator receive values?","Yes, with send(): x = yield value receives what the caller sends. This is the basis of older coroutine designs."]]}});

MORE({id:"pydeep.context",
deep:`<p>A context manager guarantees setup and cleanup around a block: <code>__enter__</code> runs on entry (its return value goes to <code>as</code>), and <code>__exit__</code> runs on exit even if an exception occurred. If <code>__exit__</code> returns True, the exception is suppressed. The easy way to write one is <code>@contextlib.contextmanager</code> on a generator: code before <code>yield</code> is setup, after is cleanup (inside try/finally). Uses: files, locks, database transactions, temporary settings, timing.</p>`,
ex:[{t:"Two ways to write a context manager",code:R`import contextlib, time

class Timer:
    def __enter__(self):
        self.start = time.perf_counter()
        return self
    def __exit__(self, exc_type, exc, tb):
        self.elapsed = time.perf_counter() - self.start
        print(f"block took {self.elapsed:.4f}s; error: {exc_type.__name__ if exc_type else None}")
        return False                     # don't swallow exceptions

with Timer():
    sum(range(500_000))

@contextlib.contextmanager
def transaction(db):
    snapshot = dict(db)
    try:
        yield db
    except Exception:
        db.clear(); db.update(snapshot)   # roll back on error
        print("rolled back")
        raise

db = {"alice": 100, "bob": 50}
try:
    with transaction(db) as t:
        t["alice"] -= 70
        t["bob"] += 70
        raise RuntimeError("network failed mid-transfer")
except RuntimeError:
    pass
print(db)`,run:true}],
q:[{q:"Write a context manager that temporarily changes the working directory.",a:`<p>With contextlib: save <code>os.getcwd()</code>, <code>os.chdir(new)</code>, then <code>yield</code> inside try, and <code>os.chdir(old)</code> in finally so the directory is restored even on error. (Python 3.11 adds <code>contextlib.chdir</code>.)</p>`,
 f:[["Why is the try/finally essential in a @contextmanager generator?","If the with block raises, the exception is thrown into the generator at the yield; without finally, the cleanup code after yield would never run."]]}],
fx:{0:[["What happens to a file if an exception occurs inside 'with open(...)'?","__exit__ still runs and closes the file, then the exception continues propagating."]]}});

MORE({id:"pydeep.gil",
deep:`<p>The <b>Global Interpreter Lock</b> in CPython lets only one thread execute Python bytecode at a time. It simplifies memory management (reference counts don't need fine-grained locks) but means CPU-bound pure-Python code doesn't speed up with threads. Threads still help for I/O-bound work because the GIL is released while waiting on network or disk, and many C extensions (NumPy, compression) release it during heavy computation.</p>
<p><b>The free-threaded build:</b> since Python 3.13 there is an optional build without the GIL (PEP 703), officially supported from 3.14 but not the default. It allows true parallel threads, with some single-thread overhead, and requires extensions to be thread-safe.</p>`,
ex:[{t:"Threads don't speed up CPU-bound pure Python (on a GIL build)",code:R`import time, threading

def work(n=2_000_000):
    s = 0
    for i in range(n):
        s += i
    return s

t = time.perf_counter(); work(); work()
print(f"sequential: {time.perf_counter() - t:.2f}s")

t = time.perf_counter()
ths = [threading.Thread(target=work) for _ in range(2)]
for th in ths: th.start()
for th in ths: th.join()
print(f"two threads: {time.perf_counter() - t:.2f}s  (about the same: the GIL serialises bytecode)")`,after:`<p>Run this on your own machine: the in-browser Python has no real threads.</p>`}],
q:[{q:"If the GIL exists, why do you still need locks in multithreaded Python?",a:`<p>The GIL protects the interpreter's internals, not your program's logic. A thread can be switched out between bytecodes, so <code>counter += 1</code> (read, add, write) can interleave with another thread and lose updates. Use <code>threading.Lock</code> for shared mutable state, or queues to pass data.</p>`,
 f:[["Which operations are effectively atomic under the GIL?","Single bytecode operations such as list.append or dict[key] = value on built-in types, but relying on that is fragile; use a lock or queue when in doubt."]]}],
fx:{1:[["How would you parallelise the image resizing in practice?","concurrent.futures.ProcessPoolExecutor with map over the file list, using roughly one worker per CPU core; I/O (reading/writing files) overlaps naturally."]]}});

MORE({id:"pydeep.threads",
deep:`<p><b>Choosing a concurrency model:</b></p>
<table><tr><th>Work type</th><th>Use</th><th>Why</th></tr>
<tr><td>Many network calls / waits</td><td>asyncio (or threads)</td><td>Thousands of concurrent waits, cheap context switches</td></tr>
<tr><td>Some blocking I/O, existing sync libraries</td><td>ThreadPoolExecutor</td><td>GIL released during I/O; simple</td></tr>
<tr><td>CPU-heavy pure Python</td><td>ProcessPoolExecutor / multiprocessing</td><td>Separate interpreters, true parallelism</td></tr>
<tr><td>Numeric work</td><td>NumPy / vectorise</td><td>C code releases the GIL and is much faster</td></tr></table>
<p><code>concurrent.futures</code> gives the same interface for threads and processes: <code>submit</code> returns a Future; <code>map</code> and <code>as_completed</code> collect results.</p>`,
ex:[{t:"A thread pool for I/O-bound tasks with a lock for shared state",code:R`from concurrent.futures import ThreadPoolExecutor, as_completed
import threading, time

lock = threading.Lock()
done = 0

def fetch(url):
    global done
    time.sleep(0.2)                  # stands in for a network call
    with lock:                       # protect shared state
        done += 1
    return url, len(url)

urls = [f"https://example.com/page/{i}" for i in range(8)]
t = time.perf_counter()
with ThreadPoolExecutor(max_workers=8) as pool:
    futures = [pool.submit(fetch, u) for u in urls]
    for f in as_completed(futures):
        url, size = f.result()
print(f"{done} fetched in {time.perf_counter() - t:.2f}s (sequential would take ~1.6s)")`,run:false,norun:true,after:`<p>Run this on your own machine; the in-browser Python has no real threads.</p>`}],
q:[{q:"What is a race condition? Show one in Python.",a:`<p>When the result depends on the timing of threads. Two threads each doing <code>balance = balance + 1</code> 100,000 times may end with less than 200,000 because one thread's read-add-write interleaves with the other's and overwrites it. Wrapping the update in <code>with lock:</code> makes it atomic.</p>`,
 f:[["What's a deadlock, and how do you avoid it?","Two threads each hold a lock the other needs and wait forever. Avoid it by always acquiring locks in the same global order, holding locks briefly, or using timeouts."]]}],
fx:{1:[["Why is passing large data between processes slow?","Arguments and results are pickled and copied between processes. Use shared memory (multiprocessing.shared_memory), memory-mapped files, or send only small references such as file paths."]]}});

MORE({id:"pydeep.async",
deep:`<p><b>Key ideas:</b> <code>async def</code> defines a coroutine; calling it returns a coroutine object that runs only when awaited or scheduled. <code>await</code> pauses the coroutine until the awaited thing finishes, letting the event loop run others. <code>asyncio.gather</code> runs several concurrently; <code>asyncio.TaskGroup</code> (3.11+) does it with structured error handling; <code>asyncio.Semaphore</code> limits concurrency; <code>asyncio.timeout</code> cancels slow work.</p>
<p><b>The golden rule:</b> never call blocking code (time.sleep, requests.get, heavy CPU loops) inside a coroutine; it freezes the whole loop. Use async libraries (httpx, aiohttp, asyncpg) or <code>asyncio.to_thread</code> for blocking calls.</p>`,
ex:[{t:"Concurrent coroutines with gather, a semaphore and a timeout",code:R`import asyncio, time

async def fetch(i, sem):
    async with sem:                     # at most 3 at a time
        await asyncio.sleep(0.3)        # non-blocking wait (a network call)
        return i * i

async def slow():
    await asyncio.sleep(5)

async def main():
    sem = asyncio.Semaphore(3)
    t = time.perf_counter()
    results = await asyncio.gather(*(fetch(i, sem) for i in range(9)))
    print(results, f"{time.perf_counter() - t:.1f}s")   # ~0.9s: 3 batches of 3
    try:
        await asyncio.wait_for(slow(), timeout=0.5)
    except asyncio.TimeoutError:
        print("slow() timed out and was cancelled")

asyncio.run(main())`,run:false,norun:false,after:`<p>The browser runner already has an event loop, so <code>asyncio.run</code> may not work there; try it locally.</p>`}],
q:[{q:"What happens if you call time.sleep(2) inside an async function?",a:`<p>It blocks the event loop's thread for 2 seconds, so no other coroutine can make progress: every concurrent request stalls. Use <code>await asyncio.sleep(2)</code>, or move blocking work to a thread with <code>await asyncio.to_thread(fn)</code>.</p>`,
 f:[["How would you detect accidental blocking calls?","Run asyncio in debug mode (PYTHONASYNCIODEBUG=1 or loop.set_debug(True)), which logs callbacks that take longer than a threshold."]]}],
fx:{0:[["What's the difference between a coroutine and a Task?","A coroutine is the paused function object; a Task wraps it and schedules it on the event loop so it runs concurrently without being awaited immediately."]]}});

MORE({id:"pydeep.typing",
deep:`<p><b>Type hints</b> document intent and let tools (mypy, pyright, your editor) catch bugs before running. Common forms: <code>list[int]</code>, <code>dict[str, float]</code>, <code>int | None</code>, <code>Callable[[int], str]</code>, <code>Iterable[T]</code>, <code>TypeVar</code> and generics, <code>Literal["asc", "desc"]</code>, <code>TypedDict</code> for dict shapes, and <code>Protocol</code> for structural interfaces.</p>
<p><b>dataclass options:</b> <code>frozen=True</code> (immutable and hashable), <code>order=True</code> (comparison by fields), <code>slots=True</code> (less memory), <code>field(default_factory=list)</code> for mutable defaults, <code>__post_init__</code> for validation. Pydantic adds runtime validation and parsing, popular with FastAPI.</p>`,
ex:[{t:"Dataclasses with validation, frozen value objects and a Protocol",code:R`from dataclasses import dataclass, field
from typing import Protocol

@dataclass(frozen=True)
class Money:
    amount: int        # in cents, to avoid float errors
    currency: str = "USD"
    def __add__(self, other: "Money") -> "Money":
        assert self.currency == other.currency
        return Money(self.amount + other.amount, self.currency)

@dataclass
class Order:
    id: str
    items: list[Money] = field(default_factory=list)   # not items=[] !
    def __post_init__(self):
        if not self.id:
            raise ValueError("id required")
    def total(self) -> Money:
        return sum(self.items, Money(0))

class Notifier(Protocol):
    def send(self, msg: str) -> None: ...

class EmailNotifier:                    # no inheritance needed: matches the Protocol
    def send(self, msg: str) -> None:
        print("email:", msg)

def checkout(order: Order, n: Notifier) -> None:
    n.send(f"order {order.id} total {order.total().amount / 100:.2f}")

o = Order("A1", [Money(1999), Money(501)])
checkout(o, EmailNotifier())
print(o, {Money(5): "hashable because frozen"})`,run:true}],
q:[{q:"What's the difference between an abstract base class and a Protocol?",a:`<p>An ABC requires explicit inheritance (nominal typing) and can enforce implementation at instantiation time. A Protocol matches any class with the right methods, without inheritance (structural typing), checked by static type checkers. Protocols fit Python's duck typing and third-party classes you can't modify.</p>`,
 f:[["Can a Protocol be checked at runtime?","Only if decorated with @runtime_checkable, and then isinstance checks just the method names, not the signatures."]]}],
fx:{1:[["What would you model as a frozen dataclass in an LLD interview?","Value objects such as Money, Coordinates or a Ticket ID: things defined by their values, safe to share and usable as dict keys."]]}});

MORE({id:"pydeep.pytest",
deep:`<p><b>pytest essentials:</b> tests are functions named <code>test_*</code> using plain <code>assert</code>. <b>Fixtures</b> (<code>@pytest.fixture</code>) provide setup objects by naming them as parameters; <b>parametrize</b> runs one test over many inputs; <code>pytest.raises</code> checks exceptions; <code>tmp_path</code> gives a temporary directory; <code>monkeypatch</code> and <code>unittest.mock</code> replace dependencies. Aim for fast, isolated unit tests, plus a few integration tests at the boundaries.</p>`,
ex:[{t:"A pytest file: fixtures, parametrize, raises and a mock",lang:"py",norun:true,code:R`# test_cart.py   (run with: pytest -q)
import pytest
from unittest.mock import Mock
from cart import Cart, checkout

@pytest.fixture
def cart():
    c = Cart()
    c.add("apple", price=50, qty=3)
    return c

def test_total(cart):
    assert cart.total() == 150

@pytest.mark.parametrize("qty, expected", [(1, 50), (10, 450), (100, 4000)])
def test_bulk_discount(qty, expected):
    c = Cart(); c.add("apple", price=50, qty=qty)
    assert c.total() == expected

def test_negative_qty_rejected():
    with pytest.raises(ValueError):
        Cart().add("apple", price=50, qty=-1)

def test_checkout_charges_once(cart):
    gateway = Mock()
    gateway.charge.return_value = {"status": "ok"}
    checkout(cart, gateway)
    gateway.charge.assert_called_once_with(amount=150)`}],
q:[{q:"What makes a unit test good?",a:`<p>It's fast, deterministic, isolated (no network, no shared state between tests), tests behaviour rather than implementation details, has a clear name describing the scenario, and fails with a message that tells you what broke. Arrange–Act–Assert is a useful structure.</p>`,
 f:[["What's the risk of mocking too much?","Tests pass while the real integration is broken, and they break whenever internals change. Mock at system boundaries (network, clock, payment API), not your own small functions."]]}],
fx:{0:[["How do you test code that depends on the current time?","Inject the clock (pass a now() function or use a library like freezegun), so tests control time deterministically."]]}});

MORE({id:"pydeep.memory",
deep:`<p>Every CPython object has a reference count; when it drops to zero the object is freed immediately. Reference cycles (a ↔ b) never reach zero, so a <b>generational garbage collector</b> periodically finds unreachable cycles. Small integers (−5 to 256) and some strings are cached ("interned"), which is why <code>is</code> sometimes appears to work for equal numbers; never rely on it. <code>sys.getsizeof</code> shows an object's own size; <code>tracemalloc</code> finds where memory is allocated; <code>__slots__</code> removes the per-instance dict to save memory for many small objects.</p>`,
ex:[{t:"Reference counts, cycles, and __slots__ savings",code:R`import sys, gc

a = []
print(sys.getrefcount(a) - 1)        # references (minus the temporary argument)
b = a
print(sys.getrefcount(a) - 1)

class Node:
    def __init__(self): self.other = None
x, y = Node(), Node()
x.other, y.other = y, x               # a cycle
del x, y
print("unreachable objects collected:", gc.collect() >= 2)

class P:
    def __init__(self, x, y): self.x, self.y = x, y
class S:
    __slots__ = ("x", "y")
    def __init__(self, x, y): self.x, self.y = x, y
p, s = P(1, 2), S(1, 2)
print(sys.getsizeof(p) + sys.getsizeof(p.__dict__), "bytes vs", sys.getsizeof(s), "bytes")`,run:true}],
q:[{q:"How would you find a memory leak in a long-running Python service?",a:`<p>Watch process memory over time to confirm growth, then use <code>tracemalloc</code> snapshots taken minutes apart and compare them to see which lines allocate the growing memory. Common causes: caches without limits, global lists that only grow, objects kept alive by references in callbacks or closures, and cycles involving objects with <code>__del__</code> in older versions.</p>`,
 f:[["How do you bound a cache?","functools.lru_cache(maxsize=N), or an OrderedDict-based LRU, or a TTL cache, so old entries are evicted."]]},
 {q:"Why might a Python program not return memory to the operating system after freeing objects?","a":`<p>CPython's small-object allocator (pymalloc) keeps freed memory in its own pools ("arenas") for reuse, and an arena can only be released when every object in it is gone. Fragmentation can keep arenas alive, so the process size stays high even though Python can reuse that memory internally.</p>`,
 f:[["How can you work around it for a batch job?","Run memory-heavy work in a child process (multiprocessing), which returns all memory to the OS when it exits."]]}]});

MORE({id:"pydeep.bytecode",
deep:`<p>CPython compiles source to bytecode (cached in <code>__pycache__/*.pyc</code>) and a loop in C (the evaluation loop) executes it on a stack machine. <code>dis.dis(f)</code> shows the instructions. Since 3.11, the specialising adaptive interpreter rewrites hot instructions into faster type-specific versions (for example, adding two ints), which made Python roughly 25% faster on average; 3.13 added an experimental JIT. Local variable access is faster than global lookups because locals live in an array indexed by position.</p>`,
ex:[{t:"Look at bytecode and see why locals are faster",code:R`import dis, time

def f(a, b):
    return a + b * 2
dis.dis(f)

N = 200_000                                     # kept small so the browser runner stays under its step limit
def use_global():
    total = 0
    for i in range(N): total += len("x")      # 'len' is looked up globally each time
    return total
def use_local():
    total, ln = 0, len                          # bind to a local once
    for i in range(N): total += ln("x")
    return total
for fn in (use_global, use_local):
    t = time.perf_counter(); fn(); print(fn.__name__, round(time.perf_counter() - t, 3))`,run:true}],
q:[{q:"Why is code inside a function usually faster than the same code at module level?",a:`<p>Inside a function, local variables are stored in a fixed array and accessed by index (LOAD_FAST). At module level, every variable is a global, looked up in a dict by name (LOAD_GLOBAL / LOAD_NAME), which is slower.</p>`,
 f:[["What are the main ways to make Python code faster?","Better algorithms first; then built-ins and the standard library (written in C); vectorise with NumPy; cache results; use PyPy, Cython or a Rust/C extension for hot loops; and profile with cProfile before optimising."]]}]});
}
