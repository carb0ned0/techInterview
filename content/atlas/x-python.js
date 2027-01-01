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
 f:[["Which kind of error is hardest to find?","Logic errors, because nothing crashes. Tests and tracing with concrete examples are how you find them."]]}]});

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
fx:{2:[["Now three values should move on by one: a to b, b to c, and c to a. How do you write that?","<code>a, b, c = c, a, b</code>. With 1, 2, 3 you get 3, 1, 2. It works because Python reads the whole right side before it changes the first name. With three separate lines, <code>a = c</code> would overwrite the old a before b gets it, and in the end all three would be 3. That's why you'd need an extra name there."]]}});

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
fx:{1:[["You turn <code>if age >= 18 and has_ticket:</code> into a guard clause. What does its condition look like?","<code>if age &lt; 18 or not has_ticket: return</code>. The guard asks the opposite question: who may not come in? So each part is turned round, and the <code>and</code> becomes an <code>or</code>, because one missing thing is enough to be sent away. If you leave the <code>and</code>, an adult without a ticket gets in."]]}});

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
fx:{1:[["You remove every 2 in such a loop, and your test with [1, 2, 3, 2] passes. Why, and which test would fail?","Because the item that's skipped, the 3, would have stayed anyway. You only see the bug when two items that have to go stand next to each other: from <code>[1, 2, 2, 3]</code>, the loop leaves <code>[1, 2, 3]</code>. The smallest test that finds it is <code>[2, 2]</code>. So don't test only with lists in which every case stands alone."]],2:[["The list is empty, so the loop has no round at all. Does the <code>else</code> block run?",R`Yes. Without a round there was no <code>break</code>, and that's all Python looks at. For a search it's what you want: in an empty list, nothing was found. The word misleads people, because it sounds as if it belonged to an <code>if</code>. Read it as "no break", and every case is clear.`]]}});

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
fx:{1:[["You count how often the same group of friends plays together. The order of the names doesn't matter. What is the key?","<code>frozenset(names)</code>: a set that can't change, so it can be a key. It's the same for Ana and Ben as for Ben and Ana. A normal set can't be a key, because it could change later. With a tuple, each order would be a key of its own, so sort first: <code>tuple(sorted(names))</code>. That's even better if two friends have the same name, because a set keeps equal names only once."]],2:[["Why do you write <code>defaultdict(list)</code>, and not <code>defaultdict([])</code>?","Because every new key needs a list of its own. With one finished list, all keys would share it: what you append for Ana would show up for Ben too. So you hand over <code>list</code> itself, and the dict calls it each time a key is missing. In the same way, <code>int</code> makes a 0. <code>defaultdict([])</code> stops at once with a TypeError, because a list can't be called."]]}});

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
 f:[["How would you do it in place if the string were a mutable character array?","Reverse the whole array, then reverse each word; O(n) time and O(1) extra space."]]}]});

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
 f:[["None of the numbers is positive. Which version is better now?","Still the generator, but only because of the memory. Neither can stop early now, so both look at every number. The list version can even be quicker, because a generator costs a little extra for every value. But with ten million numbers, the list of results takes about 90 MB, and the generator needs almost nothing."]]}],
fx:{0:[["The values never end: 1, 2, 3 and so on for ever. Can both of them handle that?","Only the generator, because it computes nothing before somebody asks. <code>squares = (x * x for x in itertools.count(1))</code> is no problem. The list would grow until the memory is full. But whoever reads has to know when to stop: <code>next(s for s in squares if s > 1000)</code> gives 1024 and is done, while <code>sum(squares)</code> never comes back."]]}});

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
q:[{q:"What's the difference between raise and raise e inside an except block?",a:`<p>A bare <code>raise</code> re-raises the current exception with its original traceback, which is what you usually want after logging. <code>raise e</code> raises the same exception too, but adds its own line to the traceback: one more line to read, and no new information. <code>raise NewError(...) from e</code> is a different thing: it wraps the exception in a new one and keeps the cause chained, which is useful when translating low-level errors into domain errors.</p>`,
 f:[["You write <code>raise NewError(…)</code> and leave out <code>from e</code>. Is the first error lost?",R`No. Python remembers it, and the traceback shows both, with this line in between: "During handling of the above exception, another exception occurred". That sounds as if your handler had a mistake of its own. With <code>from e</code>, the line says that the first error was the direct cause of the second. And <code>from None</code> leaves the first one out, for example when it would only confuse the reader.`]]}],
fx:{0:[["A library raises ten kinds of errors. How do you catch them without a long list?","Look for their common parent class. Most libraries have one, such as <code>sqlite3.Error</code> or <code>requests.RequestException</code>. If you catch that, you get all the errors that the library defines. A misspelt name in your own code is a <code>NameError</code>, so it still comes through, and that's what you want. But look twice at the rest: a typo in your SQL is a <code>sqlite3.Error</code> too."]]}});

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
 f:[["What Python types can't be serialised to JSON directly?","Sets, datetime, bytes and custom objects. Convert them first or pass default= to json.dumps. A tuple works, but it comes back as a list."]]},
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
deep:`<p>A <b>module</b> is a .py file; a <b>package</b> is a directory of modules (usually with <code>__init__.py</code>). <code>import x</code> runs x's top-level code once and caches it in <code>sys.modules</code>. Python finds modules via <code>sys.path</code>: the script's directory, then the standard library, then installed packages. Prefer <code>import module</code> or <code>from module import name</code>; avoid <code>from module import *</code>, which hides where names come from.</p>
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
fx:{0:[["You start <code>app.py</code>, and another of your files says <code>import app</code>. How often does the code in <code>app.py</code> run?","Twice, except for the part under this check. The file that you start is stored under the name <code>__main__</code>, not under <code>app</code>. So the import finds no module <code>app</code> that's loaded already, and runs the file once more. Now its variables exist twice: a list that you fill in one copy stays empty in the other. So put what both need into a third file."]]}});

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
q:[{q:"Why use a virtual environment instead of installing packages globally?",a:R`<p>Because two projects may need different versions of the same library, and one Python can hold only one of them at a time. With a virtual environment, each project has its own folder of packages. An update for one project can't break another, and the system's Python stays untouched. If something goes wrong, I throw the folder away and build it again.</p>
<p>The environment alone doesn't make that repeatable. If <code>requirements.txt</code> says <code>flask&gt;=3.0</code>, pip takes the newest version that fits, and next month that may be another one. The packages that Flask brings along aren't even named there. A <b>lock file</b> lists all of them with their exact versions, so a colleague's laptop and the CI server get the same ones.</p>`,
 f:[["How does activation work?","It prepends the venv's bin directory to PATH, so 'python' and 'pip' resolve to the venv's copies. You can skip activation by calling .venv/bin/python directly."]]},
 {q:"What's the difference between requirements in pyproject.toml and a lock file?",a:R`<p><code>pyproject.toml</code> says what your project <b>can work with</b>: the packages you use directly, usually as ranges such as <code>requests&gt;=2.31,&lt;3</code>. A lock file says what was <b>really chosen</b>: the exact version of every package, including those that your packages need, often with a hash. So every machine installs the same set.</p>
<p>A <code>requirements.txt</code> can be either of the two. Written by hand with ranges, it's a wish list. Made with <code>pip freeze</code>, it's close to a lock file.</p>
<p>For an application that you deploy, commit both files. A library that others install should ask for ranges, because exact versions would clash with what their other packages need.</p>`,f:[["Why are lock files important for security?","Pinned versions with hashes stop a compromised new release or a tampered download from silently entering your build; upgrades happen deliberately."]]},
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

# Largest number from digits: easiest with a comparator
def cmp(a, b):
    return -1 if a + b > b + a else (1 if a + b < b + a else 0)
nums = [3, 30, 34, 5, 9]
print("".join(sorted(map(str, nums), key=cmp_to_key(cmp))))   # 9534330`,run:true}],
q:[{q:"Sort intervals by start time, and for equal starts, longer intervals first.",a:`<p><code>intervals.sort(key=lambda iv: (iv[0], -iv[1]))</code>. The tuple sorts by start ascending, then by end descending (negated), which puts the longer interval first for equal starts.</p>`,
 f:[["Why might that order matter?","In 'remove covered intervals', processing the longer interval first means any later interval with the same start is covered and can be counted in one pass."]]}]});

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
fx:{1:[["You may only use lists, no <code>deque</code>. Can BFS still be O(V + E)?","Yes, with two lists: one for the current level, one for the next. Go through the current level with a normal <code>for</code> loop, and append each new neighbour to the other list. When the level is done, the other list becomes the current one. Nothing is ever taken from the front, so nothing has to move. And the number of rounds is the distance from the start."]]}});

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
q:[{q:"What happens on the call stack when factorial(3) runs?",a:`<p>factorial(3) pushes a frame and calls factorial(2), which calls factorial(1), the base case, returning 1. Then frames pop in reverse: factorial(2) returns 2 × 1 = 2, factorial(3) returns 3 × 2 = 6. At the deepest point there are 3 frames, so the space is O(n).</p>`}],
fx:{1:[["<code>fib(40)</code> takes half a minute on your computer. How long does <code>fib(50)</code> take?","About an hour. Each step from n to n + 1 makes the work about 1.62 times as big, because <code>fib(n + 1)</code> also has to do <code>fib(n - 1)</code> again. Ten steps multiply it by about 120. So a computer that's twice as fast hardly helps: in the same half minute, it gets only to <code>fib(41)</code>. With the loop, <code>fib(50)</code> is about 50 additions."]]}});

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
q:[{q:"A function with <code>@cache</code> returns a list. The first call is right, later calls return something else, and nobody has changed the function. Why?",a:R`<p>Because every caller gets the same list, not a copy of it. <code>@cache</code> keeps the one object that the first call returned, and hands it out again and again. If somebody changes it, everybody sees the change.</p>
<pre><code>@cache
def best_players(team):
    return ["Mia", "Raj", "Ana"]  # the best one first

page = best_players("reds")
page.sort()                       # this page wants A to Z
best_players("reds")              # ['Ana', 'Mia', 'Raj']</code></pre>
<p>I'd return a <b>tuple</b>. Nobody can change it by mistake, and a page that wants another order gets a new list of its own with <code>sorted(best_players("reds"))</code>. If it has to be a list, I hand out a copy each time. That costs O(n) for each call, but it's usually still much cheaper than working everything out again.</p>`,f:[["Does this only happen with <code>@cache</code>?","No, it happens with every function that hands out a list which it still needs itself. Say <code>team.players()</code> returns the team's own list. Then anybody can write <code>team.players().clear()</code>, and the team is empty, without a single check. The cure is the same: return a tuple or a copy."],["Why didn't the tests notice it?","Each test called the function once and looked at the result. The bug needs two callers, and a change in between. So a test for it changes the result of the first call, calls again, and checks that the second answer is still right."]]}],
fx:{1:[["You never use <code>append</code>, but call <code>go(path + [x])</code>. Do you still need the copy?","No. <code>path + [x]</code> builds a new list for each call, and nobody changes it afterwards. So you may store it as it is, and there's nothing to undo either. The price: every call copies the path so far, also the calls that never lead to a solution. With <code>append</code> and <code>pop</code>, you copy only when you've found one."]],2:[["Why can repeated s = s + 'x' in a loop be O(n²)?","Each concatenation builds a new string, copying all previous characters. CPython sometimes optimises in-place appends, but you shouldn't rely on it; use list and join."]]}});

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
q:[{q:"Your class inherits from <code>dict</code>, and its own <code>__setitem__</code>, the method behind <code>d[k] = v</code>, refuses wrong values. A wrong one still gets in. How?",a:R`<p>Through another door, for example <code>update()</code>. Say only 0 to 10 points are allowed. With <code>points["reds"] = 80</code>, Python calls my method, and that raises an error. But <code>points.update(reds=80)</code> writes the 80 without a word: this built-in method puts the value straight into the table and doesn't ask mine. It's the same with <code>setdefault</code>, and with <code>Points(reds=80)</code>.</p>
<p>If I've written the parent in Python myself, it can be different: when its <code>add_all</code> calls <code>self.add</code>, my version of <code>add</code> runs. So it depends on how the parent works inside, and from outside I can't see that.</p>
<p>That's why I don't inherit here. My class <b>has</b> a dict, <code>self._points</code>, and one method that checks each value and puts it in. Then there's only one door. The price: the few other methods that callers need, I write myself.</p>`,f:[["Your object has to behave like a whole dict. What do you do then?","I inherit from <code>collections.UserDict</code>, which is made for this. There, <code>update</code>, <code>setdefault</code> and the constructor all use my <code>__setitem__</code>. I still test every way in: even in Python 3.14, <code>|=</code> goes past my check here too. And it isn't a real <code>dict</code>, so <code>json.dumps</code> wants <code>dict(points)</code>."],["When is it fine to inherit from <code>dict</code>?","When I only add something, and no rule depends on what gets in. <code>defaultdict</code> is like that: a normal dict, only a missing key gets a start value. Python even has a method for exactly this, <code>__missing__</code>. In a subclass, <code>d[key]</code> calls it when the key isn't there."]]}],
fx:{1:[["Your <code>from_string</code> ends with <code>return Date(y, m, d)</code>, not with <code>cls(y, m, d)</code>. When do you notice?",R`Only when somebody writes a subclass. <code>Holiday.from_string("2026-12-24")</code> then gives back a plain <code>Date</code>, and the first call of a method that only <code>Holiday</code> has ends with an AttributeError. All the tests for <code>Date</code> stay green. With <code>cls(y, m, d)</code>, you get an object of the class on which the method was called.`]],2:[["B inherits from A. What does Python say if you write <code>class X(A, B)</code>?","It refuses, with a TypeError: there's no consistent method resolution order. Two rules contradict each other. You name A first, so A has to come before B. But a class always comes before its own parent, so B has to come before A. With <code>class X(B, A)</code>, both rules agree, and the order is X, B, A. So name the more special class first."]]}});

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
    def __eq__(self, o): return (self.x, self.y) == (o.x, o.y) if isinstance(o, Vec) else NotImplemented
    def __hash__(self): return hash((self.x, self.y))
    def __lt__(self, o): return (abs(self), self.x, self.y) < (abs(o), o.x, o.y)   # by length, then x and y, to agree with __eq__
    def __iter__(self): yield self.x; yield self.y

v = Vec(3, 4) + Vec(1, 1) * 2
print(v, abs(Vec(3, 4)), list(v))
print(sorted([Vec(5, 5), Vec(1, 0), Vec(2, 2)]))
print({Vec(1, 2): "a"}[Vec(1, 2)], Vec(1, 2) <= Vec(2, 2))
x, y = Vec(7, 8)          # unpacking works because of __iter__
print(x, y)`,run:true}],
q:[{q:"What does __call__ let you do, and when is it useful?",a:`<p>It makes instances callable like functions: <code>obj(args)</code> runs <code>obj.__call__(args)</code>. Useful for function-like objects that keep state, such as a rate limiter, a memoiser, or a strategy object in a design.</p>`,
 f:[["How is that different from a closure?","Both hold state with behaviour. A class with __call__ is more explicit, can have several methods and is easier to inspect; a closure is lighter for one function."]]},
 {q:R`A colleague wants <code>Money(5, "EUR") == 5</code> to be true, so that the tests get shorter. Do you build that?`,a:R`<p>No, because <code>==</code> comes with two promises, and here I can't keep both.</p>
<p>The first: equal things have the same hash. Usually, the hash is made from amount and currency. Then <code>5 in prices</code> is true for a list with five euros in it, but false for a set. That I could repair, with a hash of the amount alone.</p>
<p>The second I can't repair: if two things equal a third, they equal each other. Five euros and five dollars would both be equal to 5, but not to each other. A set of all three would then have one member or two, depending on the order.</p>
<p>And five what? Euros or cents? The test gets shorter, but not clearer.</p>
<p>So <code>Money</code> only equals <code>Money</code>. For everything else, <code>__eq__</code> returns <code>NotImplemented</code>, and the comparison with 5 gives <code>False</code>. For short tests, I write a small helper: <code>assert total == eur(5)</code>.</p>`,f:[["<code>1 == 1.0</code> is true as well. Why is that all right?","Because both promises are kept. 1 and 1.0 are the same number, and Python gives them the same hash. So a set with <code>1</code> and <code>1.0</code> has only one member, in any order. But a 5 without a currency isn't the same thing as five euros: a part of the information is missing."],[R`And what should <code>Money(5, "EUR") &lt; Money(5, "USD")</code> give?`,"An error, because there's no answer without an exchange rate. With <code>==</code>, I can honestly say no: they aren't equal. But if <code>&lt;</code> said <code>False</code>, <code>sorted()</code> would go through without a complaint, and the result would depend on the order before. So I raise a <code>ValueError</code> that names both currencies."]]}],
fx:{0:[["Your class <code>User</code> has a password. What does that mean for <code>__repr__</code>?","The password mustn't be in it. <code>__repr__</code> turns up where you don't expect it: in log lines, in the output of a failed test, in every list that's printed. A dataclass puts all its fields in, the password too, unless you write <code>password: str = field(repr=False)</code>. Show what helps you to find the object again, such as its id."]]}});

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
 f:[["In what order do stacked decorators apply?","Bottom-up: @a above @b above def f means f = a(b(f)). When called, a's wrapper runs first."]]},
 {q:"Your <code>@timer</code> is right for every function except <code>load_page</code>. There it says 0.0000 seconds, but the page takes two. Why?",a:R`<p>Because <code>load_page</code> is probably an <code>async def</code>. Calling such a function doesn't run its body. It only makes a coroutine, an object that runs later, when somebody awaits it. Making it takes far less than a millisecond, and my wrapper measures just that. The two seconds pass at the <code>await</code>, when the wrapper has long finished.</p>
<p>So an async function needs an async wrapper:</p>
<pre><code>@wraps(fn)
async def wrapper(*args, **kwargs):
    t = time.perf_counter()
    result = await fn(*args, **kwargs)
    print(fn.__name__, time.perf_counter() - t)
    return result</code></pre>
<p>If the decorator has to fit both kinds, it asks <code>inspect.iscoroutinefunction(fn)</code> once, and returns the right wrapper. One limit stays: if other tasks keep the event loop busy, the clock counts that time too.</p>`,f:[["Your <code>@retry</code> was written in the same way. What does it do with an async function?","It never repeats anything, and here no strange number warns you. Its <code>try</code> stands around the call, and the call goes well: it only makes a coroutine. The error comes later, at the <code>await</code>, outside the <code>try</code>. In the async version, each attempt has to call <code>fn</code> again, because a coroutine can be awaited only once."],["And if the function has a <code>yield</code> in it?","It's the same mistake: the call only makes a generator. So the wrapper becomes a generator too. It starts the clock, runs <code>yield from fn(*args, **kwargs)</code>, and stops the clock in a <code>finally</code>, because the caller may leave the loop early. But this also counts the time that the caller needs between two values."]]}]});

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
q:[{q:"When would you choose a generator over returning a list?",a:R`<p>When I don't need all the values at once. A generator makes one, hands it over and waits. With a list, all of them must be finished before I see the first.</p>
<p>That pays off in three cases:</p>
<ul>
<li>There are very many values, or endlessly many. From a file with ten million lines, only a small piece is in memory at a time.</li>
<li>The caller may stop early. Whoever looks for the first error never reads the rest.</li>
<li>Getting to the values is complicated. A generator can walk through a tree of folders, and the caller writes a plain <code>for</code> loop. If it goes into the depth first, it only has to remember the way back up, not all the files.</li>
</ul>
<p>I return a list if the caller needs the length or the item at place 5, or wants to go through it twice. A generator is used up after one round.</p>`,
 f:[["What happens if you call len() on a generator?","TypeError: generators have no length because values are produced on demand."]]}],
fx:{0:[["Can a generator receive values?","Yes, with <code>send()</code>. In <code>x = yield total</code>, the generator hands out total and pauses, and x becomes what the caller sends next. But it must be waiting at a <code>yield</code> first: call <code>next(g)</code> once, or <code>g.send(5)</code> raises a TypeError. Older libraries built their coroutines with this. Today you write <code>async</code> and <code>await</code> for that."]]}});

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
fx:{0:[[R`You said "guarantees". Is there a case in which your last lines still get lost?`,"Yes, if the whole program disappears at once: the power fails, or somebody ends it with <code>kill -9</code>. Then no line of Python runs any more, so <code>__exit__</code> doesn't either, and what was still waiting in Python's buffer is gone. For lines that mustn't get lost, call <code>f.flush()</code> and then <code>os.fsync(f.fileno())</code>. The first hands them to the operating system, the second waits until they're on the drive."]]}});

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
print(f"two threads: {time.perf_counter() - t:.2f}s  (about the same: the GIL serialises bytecode)")`,norun:true,after:`<p>Run this on your own machine: the in-browser Python has no real threads.</p>`}],
q:[{q:"If the GIL exists, why do you still need locks in multithreaded Python?",a:R`<p>Because the GIL protects Python's own data, not the logic of my program. It only makes sure that one thread at a time runs bytecode, the small steps that Python turns my code into. Between two of them, another thread can take over.</p>
<ul>
<li><code>counter += 1</code> is read, add, write. If two threads read the same old value, one addition is lost.</li>
<li><code>if key not in cache: cache[key] = load(key)</code> checks first and acts later. Two threads can both see "not there", and then both load.</li>
</ul>
<p>With the first one, I may see no error when I try it: recent versions seldom switch inside such a short line. But nothing in the language promises that, and a function call in the line brings the losses back. The second one goes wrong easily, because <code>load</code> takes time.</p>
<p>So I put a <code>threading.Lock</code> around the lines that belong together. Or the threads share nothing and pass their data on through a queue.</p>`,
 f:[["Which operations are effectively atomic under the GIL?","Single bytecode operations such as list.append or dict[key] = value on built-in types, but relying on that is fragile; use a lock or queue when in doubt."]]},
 {q:"Your service computes in eight processes, and each of them loads the same 2 GB of data. Would you switch to the Python without the GIL?",a:R`<p>I'd try it, because here there's something to gain. Eight processes hold the data eight times, so 16 GB. Eight threads share one copy.</p>
<p>But first I check three things:</p>
<ul>
<li><b>The packages.</b> If one with C code isn't ready, importing it normally switches the GIL on again, with a warning. Then the threads take turns, and I'm slower than before.</li>
<li><b>My own code.</b> Eight threads share all the data, and now really run at the same moment. So whatever two of them change, such as a cache, needs a lock.</li>
<li><b>The numbers.</b> One thread alone is a little slower (in version 3.13, a lot), and many objects take more memory. So I measure both with real requests.</li>
</ul>
<p>If the processes had hardly any data in common, I'd stay with them. When one of them crashes, the others can go on. When a thread crashes the interpreter, all eight are gone.</p>`,f:[["You stay with the usual Python. Can the eight processes still share the data?","If it's one big block of numbers, yes: all eight open the same file with <code>mmap</code>, and it's in memory only once. A dict full of Python objects is harder. On Linux, processes made with <code>fork</code> do share it at first. But reading alone changes the reference count of nearly every object, so the system copies the memory piece by piece, and much of the saving is gone."],["And for a service that mostly waits for its database?","There I'd leave it. A thread that waits lets go of the GIL anyway, so the others can go on today as well. I'd pay with slower code and new risks, and get hardly anything for it."]]}],
fx:{1:[["Image number 7,000 is damaged and can't be opened. What happens to the others?","With <code>ProcessPoolExecutor.map</code>, the error comes up when your loop gets to that result. The loop ends there, and jobs that haven't started yet are cancelled. So catch the error inside the function that resizes one image, and give back the file name with the reason. Then the rest goes on, and at the end you have 9,999 small images and one name to look at."]]}});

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
q:[{q:R`Your script prints "done", but the program doesn't end. It has started a thread that takes jobs from a queue. Why, and what do you do?`,a:R`<p>Python waits for every normal thread before it ends. My worker runs <code>while True: job = q.get()</code>. After the last job, it waits there for the next one, which never comes. So the program waits for the thread, and the thread waits for a job.</p>
<p>I tell the worker when it's over. After the last job, I put an end mark into the queue, such as <code>None</code>. When the worker gets it, it leaves its loop, and <code>worker.join()</code> waits until it has really finished. With four workers, I need four end marks, because each of them takes one.</p>
<p>The quick way is <code>daemon=True</code>: Python doesn't wait for such a thread. But then it's cut off wherever it is, perhaps in the middle of a file, and the jobs that are still in the queue are lost. That's fine for a clock on the screen, but not for saving data.</p>`,f:[["With a <code>ThreadPoolExecutor</code>, this doesn't happen. Why?","Because it does all of that for me. At the end of its <code>with</code> block, it tells the threads that no more jobs will come, lets them finish the ones that are left, and waits for them. Without <code>with</code>, the same happens when the program ends. So I only write such a thread myself if it has to keep something between the jobs, such as an open file for all the results."],["You don't know how many workers there are. How do you stop all of them?","Each worker puts the end mark back into the queue before it leaves its loop. So one mark is enough for all. From Python 3.13 on, the queue can do it itself: after <code>q.shutdown()</code>, the workers still get the jobs that are left, and then <code>q.get()</code> raises an error that tells them to stop."]]},
 {q:"A pool has four threads. Each job cuts a file into parts, gives them to the same pool and waits for them. Three files at once work, four hang for ever. Why?",a:R`<p>Because then all four threads are waiting, and nobody is left to do the work. Each job holds a thread while it waits for its parts. The parts stand in the pool's queue and wait for a free thread. So each side waits for the other. That's a deadlock, although there's no lock in my code.</p>
<p>With three files, one thread is still free. It does the parts one after the other, and everything ends well.</p>
<p>The rule: a job never waits for another job in the same pool. Either the parts get a second pool, or nobody in the pool waits at all: the main thread hands in the parts of all the files and collects the results.</p>
<p>A bigger pool only hides the bug. With 40 threads, the same can happen as soon as 40 files come at once, and a test with three files never shows it.</p>`,f:[["Does <code>result(timeout=10)</code> help?","It turns the silence into an error, and that's better: now you see that something is wrong. But the work still isn't done. And when the waiting jobs give up, their threads are free and do the parts after all, although nobody wants them any more. So it's an alarm, not a repair."],["Can the same thing happen with asyncio?","Not through the waiting alone: a task that waits at an <code>await</code> holds no thread. But a limit can bring it back. If each of four tasks holds a place in a <code>Semaphore(4)</code> and waits for subtasks that need a place in the same semaphore, nothing moves any more."]]}],
fx:{1:[["You have 100,000 tiny tasks. How do you turn them into big chunks, and how big should a chunk be?","With <code>ProcessPoolExecutor</code>, write <code>pool.map(f, data, chunksize=1000)</code>. Then it sends 100 chunks of 1,000 tasks. Without that, it sends each task alone, because its default is 1. If a chunk is too small, most of the time goes into sending. If it's too big, one process is still busy with its last chunk while the others wait. About ten chunks for each process are a good start. Then measure."]]}});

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
fx:{0:[["Does epoll also help when a coroutine reads a file from the disk?","No. For the operating system, a normal file counts as always ready. So the loop can't wait for it in the background: the read itself holds up the only thread. That's why asyncio has functions for connections, but none for files. With a small file on a fast drive, you won't notice. For a big one, or a folder on the network, use a thread: <code>await asyncio.to_thread(path.read_bytes)</code>."]]}});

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
 f:[["Can a Protocol be checked at runtime?","Only if decorated with @runtime_checkable, and then isinstance checks just the method names, not the signatures."]]},
 {q:"Your function <code>feed</code> takes a <code>list[Animal]</code>. You pass a <code>list[Dog]</code>, and the type checker complains. But every dog is an animal! Is the checker wrong?",a:R`<p>No. The danger isn't reading, it's writing. Inside, <code>feed</code> may do <code>animals.append(Cat())</code>. With a <code>list[Animal]</code>, that's allowed. But outside, somebody still holds the same list as a list of dogs, calls <code>bark()</code> on each of them, and meets a cat.</p>
<p>So every dog is an animal, but a list of dogs isn't a list of animals: you may not put every animal into it. The word for such a type is invariant.</p>
<p>If <code>feed</code> only reads, I say so in the hint: <code>animals: Sequence[Animal]</code>. A <code>Sequence</code> has no <code>append</code>, so no cat can get in, and a <code>list[Dog]</code> fits. A tuple fits too. That's a good habit for all parameters: ask only for what you need.</p>`,f:[["<code>feed([Dog(), Dog()])</code> passes, although there are only dogs in the list. Why?","Because nobody else has this list. It's made right there, so the checker may treat it as a <code>list[Animal]</code> from the start. But after <code>dogs = [Dog(), Dog()]</code>, the name <code>dogs</code> stands for a <code>list[Dog]</code>. If you want to pass it on, write <code>dogs: list[Animal] = [Dog(), Dog()]</code>."],["TypeScript lets you pass a <code>Dog[]</code> as an <code>Animal[]</code>. Who is right?","Both know the danger, they only choose differently. Python's checkers refuse the call, so you're on the safe side. TypeScript lets it pass on purpose: everyday code stays easy to write, but a cat can get among the dogs. Java lets you pass the array too, but as soon as somebody puts the cat in, you get an <code>ArrayStoreException</code>."]]}],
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
q:[{q:"Your 600 tests take 20 minutes, because each one builds its own database. How do you make them fast, and still keep them apart?",a:R`<p>I build the database once, and after each test I take back what it has changed. 600 tests in 20 minutes are 2 seconds each, and most of that is probably the building. <code>pytest --durations=10</code> lists the slowest steps, so I don't have to guess.</p>
<p>One fixture with <code>scope="session"</code> builds the database for the whole run. A second one hands it to each test inside a transaction:</p>
<pre><code>@pytest.fixture
def db(database):
    database.execute("BEGIN")
    yield database
    database.rollback()</code></pre>
<p>So each test finds the same fresh data, but a rollback usually takes milliseconds, not 2 seconds. The price is a risk: if one test gets past the rollback, all the later ones find its changes. That's why I share only the expensive thing, and build everything else fresh for each test.</p>`,f:[["The code that you test calls <code>commit()</code> itself. Does the rollback still help?","Not like this: after a commit, there's nothing left to take back, and the next test finds changed data. Some database libraries can put the test's work into a savepoint. Then the commit only ends the savepoint, and the outer transaction still takes everything back. Without that, I empty the tables after such a test."],["Could you also run the tests side by side?","Yes, with the plugin pytest-xdist: <code>pytest -n 4</code> starts four processes. The session fixture then runs in each of them, so there are four databases, and they need different names. If tests fail now that were green before, they probably share something, such as a file with a fixed name. That's annoying, but good to know."]]}],
fx:{0:[["How do you test a timeout without waiting for one, and what do you check?",R`The fake client doesn't wait: at the first call it raises a timeout error at once, at the second it answers as usual. With a mock, that's one line: <code>client.charge.side_effect = [TimeoutError(), {"status": "ok"}]</code>. Then I check what was sent. Both calls must carry the same number for this payment, because after a timeout nobody knows whether the first one went through. With two numbers, the customer could pay twice.`]]}});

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
q:[{q:"How would you find a memory leak in a long-running Python service?",a:"<p>First I make sure that it is one. After the start, a service may need more and more memory for a while. It's a leak if the memory keeps growing with the same number of requests, and <code>gc.collect()</code> doesn't bring it down.</p><p>Then I look for what grows. With <code>tracemalloc</code>, I take a snapshot now and a second one after half an hour. The comparison shows the lines of code whose memory has grown the most.</p><p>Last, I ask who still holds these objects. I follow the references back, with <code>gc.get_referrers</code> or the package <code>objgraph</code>. Usually I end at something that lives as long as the program: a cache without a limit, a global list that only grows, or a callback that nobody has removed.</p><p>If <code>tracemalloc</code> shows no growth, but the process still gets bigger, I look outside Python's own objects, for example at a library written in C.</p>",
 f:[["How do you bound a cache?","functools.lru_cache(maxsize=N), or an OrderedDict-based LRU, or a TTL cache, so old entries are evicted."]]},
 {q:"Why might a Python program not return memory to the operating system after freeing objects?","a":`<p>CPython's small-object allocator (pymalloc) keeps freed memory in its own pools ("arenas") for reuse, and an arena can only be released when every object in it is gone. Fragmentation can keep arenas alive, so the process size stays high even though Python can reuse that memory internally.</p>`,
 f:[["How can you work around it for a batch job?","Run memory-heavy work in a child process (multiprocessing), which returns all memory to the OS when it exits."]]},
 {q:"A CSV file is 500 MB. You read it with <code>list(csv.DictReader(f))</code>, and Python needs 6 GB. Where does all that come from?",a:R`<p>From the packing. Say a row has ten values with five letters each, such as <code>Italy</code>. With the commas and the line break, that's 60 bytes in the file.</p>
<p>Python makes an object of each value. In version 3.12, the text <code>Italy</code> takes 46 bytes: five for the letters, and 41 for its type, its reference count, its length and so on. Ten of them are 460. On top come 272 bytes for the row's dict, and 8 for its place in the list. That's 740 instead of 60, so twelve times the file.</p>
<p>The cure begins with a question: do I need all the rows at once? For the sales per country, I read one row at a time and keep only the sums. If I need whole columns, I keep them as numbers side by side. In an <code>array</code> or with NumPy, a price takes 8 bytes.</p>`,f:[["You turn all the numbers into <code>int</code> and <code>float</code>. How much does that save?","Less than you'd hope. An <code>int</code> still takes at least 28 bytes and a <code>float</code> 24, instead of 46 for the text, and the dict stays as big as it was. With five such columns, a row goes from 740 bytes to about 640. It only gets small when the values aren't objects of their own any more, as in an <code>array</code>."],["The column <code>country</code> has only eight different values. Can you use that?",R`Yes, because the <code>csv</code> module makes a new text in every row, even for the same word. With about eight million rows and eight countries, the word <code>Italy</code> is in memory about a million times. With <code>sys.intern(row["country"])</code>, all these rows share one object. In a test with five such columns, that saved nearly a third of the memory.`]]}]});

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
