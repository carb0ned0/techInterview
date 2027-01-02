// Domains: Python from zero (py), Python in depth (pydeep), Languages & compilers (lang).
{
// ================= PYTHON FROM ZERO =================
CON({id:"py.start",d:"py",lv:0,pr:1,n:"What programming is, and your first Python",
eli5:`A computer is a very fast, very obedient helper with no imagination. A program is a recipe: exact steps, in order. Python is a language for writing those recipes that reads almost like English.`,
body:`<p>A program is a list of instructions the computer runs <b>top to bottom</b>. Python runs your file line by line through the <b>interpreter</b>. <code>print()</code> shows a value; <code>#</code> starts a comment the computer ignores.</p>
<p>Three ideas carry you through everything else: <b>values</b> (numbers, text), <b>names</b> that point at values (variables), and <b>control flow</b> (choosing and repeating with <code>if</code> and loops). Functions package steps so you can reuse them.</p>
<p>In interviews you write <b>functions that return</b> a value; they don't <code>print</code> it. Practise in the editor on this page: it runs real Python in your browser.</p>`,
keys:["A program runs top to bottom, one line at a time.","Indentation (4 spaces) is part of Python's grammar: it defines blocks.","Interviews want functions that return, not print.","Error messages are help, not failure: read the last line first."],
code:R`# Your first program: change the name and press Run
name = "Ana"
print("Hello,", name)
print(2 + 3 * 4)        # 14: multiplication first, like maths

def greet(person):       # a function: reusable steps
    return "Hi " + person

print(greet("Tom"))`,
q:[{q:"What's the difference between <code>print</code> and <code>return</code> in a function?",a:R`<p><code>print</code> shows text on the screen. <code>return</code> ends the function and hands a value back to the code that called it. Only a returned value can be stored or used in the next step.</p>
<p>Take <code>total = add(2, 3)</code>. If <code>add</code> returns the sum, <code>total</code> is 5. If it only prints the sum, you see a 5 on the screen, but <code>total</code> is <code>None</code>: that's what a function without a <code>return</code> gives back. Tests in an interview check the returned value. So they would report <code>None</code>, although the screen looks right.</p>`,f:[["What happens to code after a <code>return</code> statement?","It doesn't run: return ends the function immediately (except a finally block)."],["Can a function return several values?","Yes, as a tuple: <code>return a, b</code>, then unpack with <code>x, y = f()</code>."]]},
 {q:"Is Python compiled or interpreted?",a:`<p>Both, in a sense. CPython first compiles source code to bytecode (.pyc), then its virtual machine interprets that bytecode. There's no separate ahead-of-time compile step you run yourself, which is why it's called an interpreted language.</p>`,
 f:[["Why is Python slower than C?","Dynamic typing means every operation checks types at runtime, everything is an object with overhead, and bytecode is interpreted rather than run as machine code. Libraries like NumPy are fast because their inner loops are written in C."]]}],
rel:{c:["py.vars","lang.interpreter"],dsa:["warm"]}});

CON({id:"py.vars",d:"py",lv:0,pr:1,n:"Variables, types and operators",
eli5:`A variable is a name tag you stick on a value. <code>age = 30</code> sticks the tag “age” on the number 30. Later you can move the tag to another value.`,
body:`<table><tr><th>Type</th><th>Example</th><th>Notes</th></tr>
<tr><td><code>int</code></td><td><code>42</code>, <code>-7</code></td><td>Whole numbers of any size (no overflow in Python)</td></tr>
<tr><td><code>float</code></td><td><code>3.14</code></td><td>Decimals; <code>0.1 + 0.2 != 0.3</code> exactly</td></tr>
<tr><td><code>str</code></td><td><code>"hi"</code></td><td>Text, immutable</td></tr>
<tr><td><code>bool</code></td><td><code>True</code>, <code>False</code></td><td>Results of comparisons</td></tr>
<tr><td><code>None</code></td><td><code>None</code></td><td>“Nothing here”</td></tr></table>
<p>Operators: <code>+ - * /</code> (<code>/</code> always gives a float), <code>//</code> floor division, <code>%</code> remainder, <code>**</code> power. Comparisons <code>== != &lt; &gt;</code>; logic <code>and or not</code>. Augmented assignment: <code>x += 1</code>.</p>
<p>Python is <b>dynamically typed</b>: the value has a type, the name doesn't. <code>x = 5</code> then <code>x = "five"</code> is legal.</p>`,
keys:["<code>7 / 2 = 3.5</code>, <code>7 // 2 = 3</code>, <code>7 % 2 = 1</code>, <code>-7 // 2 = -4</code> (floors down).","Digits of n: <code>n % 10</code> is the last digit, <code>n // 10</code> drops it.","Falsy values: <code>0, 0.0, '', [], {}, set(), None, False</code>.","Use <code>is</code> only for <code>None</code>; use <code>==</code> for values."],
code:R`x, y = 7, 2
print(x / y, x // y, x % y, x ** y)   # 3.5 3 1 49
print(-7 // 2, -7 % 2)                # -4 1  (floors toward minus infinity)
a, b = 1, 2
a, b = b, a                            # swap without a temp variable
print(a, b)
print(0.1 + 0.2 == 0.3, abs(0.1 + 0.2 - 0.3) < 1e-9)`,
q:[{q:"What's the difference between <code>==</code> and <code>is</code>?",a:`<p><code>==</code> checks whether two values are equal. <code>is</code> checks whether two names point to the <b>same object</b> in memory. Use <code>is</code> for <code>None</code> (<code>if x is None</code>) and <code>==</code> for everything else.</p>`,
 f:[["Why might <code>a is b</code> be True for small integers but False for big ones?","CPython caches small integers (-5 to 256) and some strings, so they're the same object. Larger ones created separately are different objects. Never rely on this: it's an implementation detail."]]},
 {q:"Why does <code>0.1 + 0.2 == 0.3</code> return False?",a:R`<p>Because a float is stored in binary, and neither 0.1 nor 0.2 has an exact form there. It's like 1/3 in our decimal numbers: 0.3333… never ends, so at some point you have to stop. Python keeps 53 binary digits and rounds. So 0.1 and 0.2 are stored a tiny bit too large, and 0.3 a tiny bit too small. The sum comes out as 0.30000000000000004, and that isn't the same as 0.3.</p>
<p>It's not a mistake in Python. JavaScript and Java give the same result, because they use the same kind of number.</p>
<p>So I don't compare such results with <code>==</code>. I ask if they are close enough: <code>math.isclose(0.1 + 0.2, 0.3)</code> is True. And where every cent has to be right, I don't use floats at all, but for example <code>decimal.Decimal</code>.</p>`,
 f:[["How should money be stored in a real system?","As integers in the smallest unit (cents) or with a decimal type, never as floats."]]},
 {q:"How do you swap two variables in Python?",a:`<p><code>a, b = b, a</code>. The right side builds a tuple first, then unpacks it into the names, so no temporary variable is needed.</p>`,f:[]}],
rel:{c:["py.control","pydeep.names"],dsa:["warm","math"]}});

CON({id:"py.control",d:"py",lv:0,pr:1,n:"Making decisions: if / elif / else",
eli5:`At a crossroads you choose a path: if it's raining, take the bus; otherwise, if it's sunny, walk; otherwise, stay home. <code>if / elif / else</code> are those crossroads in code.`,
body:`<p>Python checks conditions top to bottom and runs the <b>first</b> block whose condition is true. Indentation shows which lines belong to the block.</p>
<pre><code class="py">if score >= 90:
    grade = "A"
elif score >= 60:
    grade = "pass"
else:
    grade = "fail"</code></pre>
<p>Combine conditions with <code>and</code>, <code>or</code>, <code>not</code>; they <b>short-circuit</b> (stop as soon as the answer is known), so <code>if node and node.val &gt; 0</code> is safe. Python allows chained comparisons: <code>0 &lt;= i &lt; n</code>. The one-line form is <code>x = a if cond else b</code>.</p>`,
keys:["Only the first true branch runs.","Short-circuit: <code>a and b</code> skips b if a is falsy; useful for guarding None.","Chained comparisons: <code>0 &lt;= i &lt; n</code>.","Return early for edge cases: <code>if not nums: return 0</code>."],
code:R`def classify(n):
    if n < 0:
        return "negative"
    elif n == 0:
        return "zero"
    elif n % 2 == 0:
        return "even"
    else:
        return "odd"

for n in [-3, 0, 4, 7]:
    print(n, classify(n))
grid_ok = lambda r, c: 0 <= r < 3 and 0 <= c < 3   # chained comparison
print(grid_ok(1, 2), grid_ok(3, 0))`,
q:[{q:"What does short-circuit evaluation mean and why is it useful?",a:R`<p>Python stops at <code>and</code> or <code>or</code> as soon as the answer is certain. If <code>a</code> is falsy in <code>a and b</code>, it never looks at <code>b</code>. If <code>a</code> is truthy in <code>a or b</code>, it doesn't either.</p>
<p>That lets you write safe checks. <code>if items and items[0] &gt; 0</code> never reaches into an empty list, and <code>if node and node.left</code> doesn't crash on <code>None</code>. The order matters: with the two parts swapped, <code>items[0]</code> runs first, and an empty list raises an <code>IndexError</code>.</p>
<p>It also saves work. Put the quick check first, and the slow one only runs when it's needed.</p>`,f:[["Both functions in <code>if close_door() and close_window():</code> do a job and return True if it worked. What can go wrong?","If the door doesn't close, the window stays open, because Python never calls <code>close_window()</code>. Call both first and keep the results: <code>door = close_door()</code>, <code>window = close_window()</code>, and then ask <code>if door and window:</code>. So what comes after an <code>and</code> should only check something. A job that must always be done doesn't belong there."]]},
 {q:"What's a “guard clause” and why do interviewers like it?",a:`<p>An early return for special cases at the top of a function, e.g. <code>if not nums: return 0</code>. It handles edge cases explicitly and keeps the main logic flat and readable instead of deeply nested.</p>`,f:[]}],
rel:{c:["py.loops"],dsa:["warm"]}});

CON({id:"py.loops",d:"py",lv:0,pr:1,n:"Loops: for, while, range, break",
eli5:`A loop is “do this again for each one”: for each plate in the sink, wash it. A <code>while</code> loop is “keep going until”: keep stirring until the soup boils.`,
body:`<p><code>for x in items</code> visits each item. <code>range(n)</code> gives 0..n-1; <code>range(a, b, step)</code> stops <b>before</b> b. <code>enumerate(items)</code> gives index and item; <code>zip(a, b)</code> walks two lists together. <code>while cond</code> repeats until the condition is false; make sure something changes, or it loops forever.</p>
<p><code>break</code> leaves the loop; <code>continue</code> skips to the next round. Looping backwards: <code>range(n - 1, -1, -1)</code> or <code>reversed(items)</code>.</p>`,
keys:["<code>range(5)</code> → 0,1,2,3,4 (stops before 5).","<code>for i, x in enumerate(nums)</code> when you need the index.","Don't add/remove items from a list while looping over it; loop over a copy or build a new list.","Every while loop needs progress toward its exit."],
code:R`nums = [4, 8, 15, 16]
for i, x in enumerate(nums):
    print(i, x)
for a, b in zip("abc", [1, 2, 3]):
    print(a, b)
for i in range(len(nums) - 1, -1, -1):   # backwards
    print(nums[i], end=" ")
print()
n = 1234; digits = 0
while n > 0:                             # count digits
    n //= 10; digits += 1
print("digits:", digits)`,
q:[{q:"When would you use a <code>while</code> loop instead of a <code>for</code> loop?",a:`<p>When you don't know in advance how many iterations you need, e.g. two pointers moving toward each other, repeatedly dividing a number, or processing a queue until it's empty. A <code>for</code> loop is clearer when iterating over a known collection or range.</p>`,
 f:[["How do you avoid infinite loops?","Make sure each iteration changes the variables in the condition toward the exit, and check the boundaries with a small example."]]},
 {q:"What's wrong with removing items from a list while iterating over it?",a:`<p>Removing shifts the later items left, so the loop skips the item right after each removed one. Build a new list instead (<code>[x for x in nums if keep(x)]</code>) or iterate over a copy.</p>`,f:[]},
 {q:"What does <code>for ... else</code> do in Python?",a:`<p>The <code>else</code> block runs only if the loop finished without hitting <code>break</code>. Useful for “search, and if not found, do X”.</p>`,f:[]}],
rel:{c:["py.functions","py.comprehension"],dsa:["warm"]}});

CON({id:"py.functions",d:"py",lv:0,pr:1,n:"Functions: parameters, return, scope",
eli5:`A function is a little machine: you put things in (arguments), it does its job, and it hands something back (the return value). Once built, you can use the machine as often as you like.`,
body:`<p>Define with <code>def name(params):</code>. Parameters can have defaults (<code>def f(x, y=0)</code>), callers can use keywords (<code>f(x=1, y=2)</code>), and <code>*args</code> / <code>**kwargs</code> collect extra positional / keyword arguments.</p>
<p><b>Scope (LEGB):</b> names are looked up Local → Enclosing function → Global → Built-in. Assigning to a name inside a function makes it local unless declared <code>global</code> or <code>nonlocal</code>.</p>
<p><b>Big gotcha:</b> default values are created <b>once</b>, when the function is defined. <code>def add(x, items=[])</code> shares the same list across calls. Use <code>items=None</code> and create the list inside.</p>`,
keys:["One function, one job; name it with a verb.","Mutable default argument bug: use <code>None</code> as the default.","Functions are objects: you can pass them to other functions (e.g. <code>key=</code> in sorted).","<code>lambda x: x * 2</code> is a tiny unnamed function for one expression."],
code:R`def add_item(item, items=None):     # correct: no shared default list
    if items is None:
        items = []
    items.append(item)
    return items

print(add_item("a"), add_item("b"))   # ['a'] ['b']

def bad(item, items=[]):               # the classic bug
    items.append(item)
    return items
print(bad("a"), bad("b"))              # ['a', 'b'] ['a', 'b']  <- same list!

def total(*nums, scale=1):
    return sum(nums) * scale
print(total(1, 2, 3, scale=10))`,
q:[{q:"Explain the mutable default argument bug.",a:R`<p>A default value is made only once, when Python runs the <code>def</code> line, and not again for each call. With <code>def f(x, items=[])</code>, there's one single list. In every call that passes no list, <code>items</code> is a name for this same object. If one call appends something, the next call finds it there.</p>
<p>The cure is <code>def f(x, items=None)</code>, and inside <code>if items is None: items = []</code>. This line runs in each call, so every call without a list gets a new one.</p>
<p>It only goes wrong with objects that can change, such as a list, a dict or a set. A tuple is safe, as long as nothing changeable is in it. And the bug hides well: the first call is always right, so a test that calls the function only once doesn't find it.</p>`,
 f:[["Is a default of <code>0</code> or a string also a problem?","No: ints and strings are immutable, so they can't be changed in place."],["Where can a shared mutable default be useful on purpose?","As a simple cache between calls, though <code>functools.lru_cache</code> is the clearer tool."]]},
 {q:"Does Python pass arguments by value or by reference?",a:`<p>Neither exactly: it's “pass by object reference” (call by sharing). The function gets a reference to the same object. Mutating it (<code>lst.append</code>) is visible to the caller; rebinding the parameter (<code>lst = []</code>) isn't.</p>`,
 f:[["How do you avoid changing the caller's list?","Copy it first: <code>lst = lst[:]</code> or <code>list(lst)</code> (shallow), or <code>copy.deepcopy</code> for nested data."]]},
 {q:"What are <code>*args</code> and <code>**kwargs</code>?",a:`<p><code>*args</code> collects extra positional arguments into a tuple; <code>**kwargs</code> collects extra keyword arguments into a dict. Used in wrappers and decorators to pass arguments through.</p>`,f:[]}],
rel:{c:["pydeep.names","pydeep.decorators"],dsa:["warm"]}});

CON({id:"py.lists",d:"py",lv:0,pr:1,n:"Lists and tuples",
eli5:`A list is a row of numbered boxes. Box 0 is the first. You can add boxes at the end, look inside any box by its number, or change what's inside. A tuple is the same row but glued shut: you can look, not change.`,
body:`<table><tr><th>Operation</th><th>Code</th><th>Cost</th></tr>
<tr><td>Index / assign</td><td><code>a[i]</code>, <code>a[i] = x</code></td><td>O(1)</td></tr>
<tr><td>Append / pop end</td><td><code>a.append(x)</code>, <code>a.pop()</code></td><td>O(1)</td></tr>
<tr><td>Insert / pop front</td><td><code>a.insert(0, x)</code>, <code>a.pop(0)</code></td><td>O(n): use deque</td></tr>
<tr><td>Search</td><td><code>x in a</code>, <code>a.index(x)</code></td><td>O(n)</td></tr>
<tr><td>Slice</td><td><code>a[i:j]</code></td><td>O(j−i), makes a copy</td></tr>
<tr><td>Sort</td><td><code>a.sort()</code> / <code>sorted(a)</code></td><td>O(n log n)</td></tr></table>
<p><b>O(1)</b> means: the same few steps, however long the list is. <b>O(n)</b>: twice as many items, twice as much work. That's all you need here; the lesson on <a href="#c-method.bigo">Big-O</a> has the rest.</p>
<p>Negative indexes count from the end: <code>a[-1]</code> is the last item. Slices: <code>a[::-1]</code> reverses. 2-D grid: <code>[[0] * cols for _ in range(rows)]</code>, <b>never</b> <code>[[0] * cols] * rows</code>, which repeats the same inner list.</p>
<p>Tuples <code>(1, 2)</code> are immutable and hashable (if their items are), so they can be dict keys or set members, e.g. a grid position <code>(r, c)</code>.</p>`,
keys:["<code>[[0]*c]*r</code> bug: every row is the same list. Use a comprehension.","<code>pop(0)</code> is O(n); use <code>collections.deque</code> for queues.","Tuples of hashable items are hashable: use them as dict keys for coordinates or composite keys.","Slicing copies; <code>a[:]</code> is a shallow copy."],
code:R`grid_bad = [[0] * 3] * 2
grid_bad[0][0] = 9
print(grid_bad)            # [[9, 0, 0], [9, 0, 0]]  same row twice!
grid = [[0] * 3 for _ in range(2)]
grid[0][0] = 9
print(grid)                # [[9, 0, 0], [0, 0, 0]]
a = [5, 3, 8, 1]
print(a[-1], a[1:3], a[::-1], sorted(a), a)
seen = {(0, 1), (2, 3)}    # tuples as set members
print((0, 1) in seen)`,
q:[{q:"What's the difference between a list and a tuple? When would you use each?",a:`<p>Lists are mutable (append, change items) and used for collections that change. Tuples are immutable and slightly smaller. A tuple whose items are all hashable is hashable too, so it can be a dictionary key or a set element. Use tuples for fixed records (coordinates, returning several values) and lists for growing collections.</p>`,
 f:[["Can a tuple contain a list? Is that tuple hashable?","It can contain a list, but then it isn't hashable, because the list inside is mutable. <code>hash(([1],))</code> raises TypeError."]]},
 {q:"You delete 50,000 names from a list with a million names, each with <code>names.remove(x)</code>. It takes minutes. Why, and what's faster?",a:R`<p>Because every single <code>remove</code> goes through the whole list. First it searches from the front, then everything behind the gap moves one place forward. Together that's about a million small steps, wherever the name stands. And all that 50,000 times: O(n · m), about 50 billion steps.</p>
<p>It's faster to go through the list once and keep what stays:</p>
<pre><code>gone = set(to_delete)
names = [x for x in names if x not in gone]</code></pre>
<p>The <b>set</b> matters: with a list, each of the million questions would search through up to 50,000 names again. Now it's O(n + m), and takes less than a second.</p>
<p>Two things to watch: <code>remove</code> deletes only the first of several equal names, my version deletes all of them. And for a moment, both lists are in memory.</p>`,f:[["You only know the positions. Can you write <code>del names[i]</code> for each one?","Only from the back to the front. From the front, each <code>del</code> moves the rest, and all later positions are wrong. But it's still slow, because one <code>del</code> can move up to a million items. It's better to put the positions into a set and go through the list once with <code>enumerate</code>."],["The 50,000 names stand side by side. Does that change anything?","Yes. <code>del names[i:j]</code> cuts out the whole piece at once, so everything behind it moves only once. That's O(n), and I need no second list."]]},
 {q:"What's the bug in <code>grid = [[0] * 3] * 3</code>?",a:`<p>The outer <code>* 3</code> copies the <b>reference</b> to the same inner list three times, so changing one row changes all of them. Use <code>[[0] * 3 for _ in range(3)]</code> to create independent rows.</p>`,f:[]}],
rel:{c:["py.dicts","dsa.arrays"],dsa:["arrays"]}});

CON({id:"py.dicts",d:"py",lv:0,pr:1,n:"Dictionaries and sets",
eli5:`A dictionary is a cloakroom: hand over your ticket (the key), get your coat (the value) instantly, without searching every hook. A set is a guest list: it only tells you whether someone is on it.`,
body:`<p>Dicts map keys to values with <b>O(1) average</b> lookup, insert and delete (they're hash tables). Keys must be hashable (str, int, tuple of hashables). Since Python 3.7, dicts keep insertion order.</p>
<pre><code class="py">counts = {}
for ch in s:
    counts[ch] = counts.get(ch, 0) + 1   # the most important line in interviews</code></pre>
<p>Sets hold unique items with O(1) membership: <code>seen = set()</code>, <code>seen.add(x)</code>, <code>x in seen</code>. Set algebra: <code>a | b</code> union, <code>a &amp; b</code> intersection, <code>a - b</code> difference.</p>
<p>Whenever you think “I'd have to search the list again”, reach for a dict or set. That one habit solves a large share of the easy and medium problems.</p>`,
keys:["Count with <code>d[k] = d.get(k, 0) + 1</code> or <code>Counter</code>.","Group with <code>defaultdict(list)</code>.","<code>{}</code> is an empty dict; an empty set is <code>set()</code>.","Iterate with <code>for k, v in d.items()</code>."],
code:R`from collections import Counter, defaultdict
s = "banana"
counts = {}
for ch in s:
    counts[ch] = counts.get(ch, 0) + 1
print(counts, Counter(s).most_common(1))
groups = defaultdict(list)
for w in ["eat", "tea", "tan", "ate", "nat"]:
    groups["".join(sorted(w))].append(w)
print(list(groups.values()))
print({1, 2, 3} & {2, 3, 4}, {1, 2} | {5})`,
q:[{q:"How does a Python dictionary achieve O(1) lookups?",a:R`<p>It doesn't search, it works out where to look. A dict is a <b>hash table</b>: from the key, Python computes a number, the hash, and the hash picks a place in an array. Python compares the key that it finds there. If the place belongs to another key, it tries a few more places by a fixed rule (open addressing).</p>
<p>That stays cheap, because Python builds a bigger table well before the old one is full. So with ten keys or ten million, it's about the same few steps: O(1) on average. A list would have to go through its items one by one, O(n).</p>
<p>The O(1) is about the number of keys, not about their length. For a new text of 10,000 characters, Python has to read all of it to work out the hash.</p>`,
 f:[["What makes a key hashable? Why can't a list be a key?","It needs a <code>__hash__</code> that never changes and an <code>__eq__</code>. Lists are mutable, so their hash could change after insertion and the key would be lost; Python forbids it."],["What's the worst case?","O(n) if many keys collide into the same probe sequence, which is very rare with Python's hash and randomised string hashing."]]},
 {q:"When do you use a set instead of a list?",a:`<p>When you only care about membership or uniqueness: “have I seen this?”, removing duplicates, intersections. Membership is O(1) on a set versus O(n) on a list. Use a list when order or duplicates matter.</p>`,f:[]},
 {q:"What does <code>defaultdict</code> do?",a:`<p>It's a dict that creates a default value for missing keys using a factory, e.g. <code>defaultdict(list)</code> makes an empty list the first time you access a new key. It removes the “if key not in d: d[key] = []” boilerplate.</p>`,f:[]}],
rel:{c:["dsa.hashing","py.collections"],dsa:["arrays"],p:["w4","h1","h6","h3"]}});

CON({id:"py.strings",d:"py",lv:0,pr:1,n:"Strings",
eli5:`A string is a necklace of letters, glued shut. You can look at any bead, but to “change” one you make a new necklace.`,
body:`<p>Strings are <b>immutable</b> sequences of characters. Index and slice like lists: <code>s[0]</code>, <code>s[-1]</code>, <code>s[::-1]</code>. Useful methods: <code>lower() upper() strip() split() join() replace() startswith() find() isalnum() isdigit() isalpha()</code>. f-strings: <code>f"{name} is {age}"</code>.</p>
<p><b>Building strings:</b> <code>result += ch</code> in a loop may copy the whole string each time (O(n²) worst case). Collect pieces in a list and <code>"".join(parts)</code> at the end: O(n).</p>
<p>Characters to numbers: <code>ord('a') = 97</code>, <code>chr(97) = 'a'</code>; <code>ord(ch) - ord('a')</code> maps a–z to 0–25 (useful for 26-slot count arrays).</p>`,
keys:["Immutable: build with a list + <code>''.join()</code>.","<code>s.split()</code> splits on any whitespace; <code>' '.join(words)</code> glues.","<code>s[::-1]</code> reverses; palindrome check: compare to reverse or use two pointers.","<code>ord/chr</code> for letter arithmetic."],
code:R`s = "  Hello, World  "
print(s.strip().lower(), s.split(","))
words = "the quick brown fox".split()
print(" ".join(reversed(words)))
parts = []
for ch in "abc":
    parts.append(ch.upper() * 2)
print("".join(parts))
print([ord(c) - ord('a') for c in "az"], chr(ord('a') + 2))
clean = [c.lower() for c in "A man, a plan" if c.isalnum()]
print(clean == clean[::-1])`,
q:[{q:"Why should you avoid <code>s += x</code> in a loop to build a big string?",a:`<p>Strings are immutable, so each <code>+=</code> may create a new string and copy everything so far, O(n²) total in the worst case. Appending pieces to a list and calling <code>''.join(parts)</code> once is O(n).</p>`,
 f:[["Does CPython ever optimise <code>+=</code> on strings?","Sometimes it resizes in place when there's only one reference, but that's an implementation detail you shouldn't rely on; join is the idiomatic, guaranteed-fast way."]]},
 {q:"How do you check if two strings are anagrams?",a:`<p>Compare character counts: <code>Counter(a) == Counter(b)</code>, O(n). Or compare <code>sorted(a) == sorted(b)</code>, O(n log n). For lowercase letters only, a 26-slot count array works too.</p>`,
 f:[["What if the strings can contain Unicode or uppercase letters?","Normalise first (lower-case, maybe strip spaces), and use Counter rather than a 26-slot array."]]}],
rel:{c:["dsa.strings"],dsa:["strings"],p:["w3","h4","t1"]}});

CON({id:"py.comprehension",d:"py",lv:1,pr:2,n:"Comprehensions and generator expressions",
eli5:`A comprehension is a one-line recipe for building a list: “give me the square of each number, but only the even ones.”`,
body:`<pre><code class="py">squares = [x * x for x in nums]
evens   = [x for x in nums if x % 2 == 0]
index   = {name: i for i, name in enumerate(names)}   # dict comprehension
unique  = {w.lower() for w in words}                   # set comprehension
total   = sum(x * x for x in nums)                     # generator: no list built</code></pre>
<p>Read them left to right as “expression, for, if”. Nested: <code>[c for row in grid for c in row]</code> flattens a grid (outer loop first). Keep them short: if it doesn't fit on one line, use a normal loop.</p>`,
keys:["<code>[expr for x in items if cond]</code>.","Generator expressions in <code>sum/any/all/max</code> save memory.","Nested comprehension order = nested loop order.","Readability beats cleverness."],
code:R`nums = [1, 2, 3, 4, 5, 6]
print([x * x for x in nums if x % 2 == 0])
grid = [[1, 2], [3, 4]]
print([v for row in grid for v in row])
print({w: len(w) for w in ["hi", "hello"]})
print(any(x > 5 for x in nums), all(x > 0 for x in nums))`,
q:[{q:"What's the difference between a list comprehension and a generator expression?",a:R`<p>The list comprehension <code>[x * x for x in xs]</code> builds the whole list in memory at once. The generator expression <code>(x * x for x in xs)</code> builds nothing yet. It makes one value at a time, when something asks for it. So it needs only O(1) extra memory, however long <code>xs</code> is.</p>
<p>Use a generator when you go through the values only once, for example in <code>sum(x * x for x in xs)</code>, <code>any</code> or <code>max</code>. Use a list when you need the values again: after one pass, a generator is empty.</p>`,f:[["When would the generator be a bad choice?","When you need to iterate more than once, index into the result, or get its length."]]}],
rel:{c:["pydeep.generators"]}});

CON({id:"py.errors",d:"py",lv:1,pr:2,n:"Errors, exceptions and debugging",
eli5:`An exception is the program shouting “I can't do this!” If nobody catches the shout, the program stops. <code>try/except</code> is someone ready to catch it and decide what to do.`,
body:`<pre><code class="py">try:
    value = int(text)
except ValueError:
    value = 0              # handle the specific problem
else:
    print("parsed fine")   # runs only if no exception
finally:
    print("always runs")   # cleanup</code></pre>
<p>Catch <b>specific</b> exceptions, never a bare <code>except:</code> (it hides bugs, even Ctrl+C). Raise your own with <code>raise ValueError("bad input")</code>. Read tracebacks from the <b>bottom</b>: the last line names the error; the line above shows where.</p>
<p>Common ones: <code>IndexError</code> (off-by-one), <code>KeyError</code> (missing dict key: use <code>.get</code>), <code>TypeError</code> (wrong type, often <code>None</code>), <code>RecursionError</code> (no base case), <code>ZeroDivisionError</code>.</p>`,
keys:["Catch specific exceptions; don't swallow errors silently.","Read tracebacks bottom-up.","EAFP (“easier to ask forgiveness”) is idiomatic: try, then handle.","Use <code>finally</code> or <code>with</code> for cleanup."],
code:R`def safe_div(a, b):
    try:
        return a / b
    except ZeroDivisionError:
        return None

print(safe_div(6, 3), safe_div(1, 0))
d = {"a": 1}
print(d.get("b", "missing"))
try:
    [1, 2][5]
except IndexError as e:
    print("caught:", e)`,
q:[{q:"Why is a bare <code>except:</code> considered bad practice?",a:`<p>It catches everything, including KeyboardInterrupt, SystemExit and genuine bugs like NameError, so errors get silently hidden and debugging becomes very hard. Catch the specific exceptions you expect, or at most <code>except Exception</code> with logging.</p>`,
 f:[["What's the difference between EAFP and LBYL?","EAFP (try it and handle the exception) vs LBYL (look before you leap: check conditions first). Python favours EAFP; it also avoids race conditions like checking a file exists and it disappearing before you open it."]]}],
rel:{c:["swe.debug","pydeep.context"]}});

CON({id:"py.modules",d:"py",lv:1,pr:3,n:"Modules, imports and packages",
eli5:`A module is a toolbox in a separate file. <code>import</code> borrows the toolbox so you don't build every tool yourself.`,
body:`<p>Any <code>.py</code> file is a module; a folder of modules is a package. <code>import math</code>, <code>from collections import Counter</code>, <code>import numpy as np</code>. The standard library is huge: <code>collections, heapq, bisect, itertools, functools, math, re, datetime, json</code> cover most interview needs.</p>
<p><code>if __name__ == "__main__":</code> runs code only when the file is executed directly, not when imported. Third-party packages are installed with <code>pip</code>, ideally inside a <b>virtual environment</b> (<code>python -m venv .venv</code>) so each project has its own versions; modern tools like <code>uv</code> make this fast.</p>`,
keys:["Know the interview standard library: collections, heapq, bisect, itertools, functools.","<code>if __name__ == '__main__'</code> guards script code.","Use a virtual environment per project."],
q:[{q:`What does <code>if __name__ == "__main__":</code> do?`,a:`<p>When a file is run directly, Python sets its <code>__name__</code> to <code>"__main__"</code>; when it's imported, <code>__name__</code> is the module's name. So code under that check runs only when the file is executed as a script, not on import.</p>`,f:[]},
 {q:"Two of your files both say <code>import shop</code>. How does Python find the module, and how often does its code run?",a:`<p>Python first looks into <code>sys.modules</code>, a dict of the modules that are loaded already. If <code>shop</code> isn't there, it goes through the folders in <code>sys.path</code> in order: the folder of the script, then the standard library, then the installed packages. The first <code>shop</code> it finds wins, which is why your own <code>random.py</code> can hide the real one.</p><p>Then it runs the file from top to bottom, <b>once</b>, and keeps the module object in <code>sys.modules</code>. The second file gets the same object, and nothing runs again. So a <code>print</code> at the top of <code>shop.py</code> appears once, and both files see the same variables of the module.</p>`,f:[["You change <code>shop.py</code> while the program is running. How do you load the new version?","Restart the program: that is the safe way. <code>importlib.reload(shop)</code> runs the file again, but names that other files took with <code>from shop import price</code> still mean the old objects."]]}],
rel:{c:["py.collections","swe.semver"]}});

CON({id:"py.sorting",d:"py",lv:1,pr:1,n:"Sorting with key functions",
eli5:`Sorting people by height is easy. Sorting them by height, and if they're the same height by name, needs a rule. The <code>key</code> is that rule.`,
body:`<p><code>sorted(items)</code> returns a new list; <code>items.sort()</code> sorts in place and returns <code>None</code>. Both take <code>key=</code> (a function giving the value to sort by) and <code>reverse=True</code>.</p>
<pre><code class="py">people.sort(key=lambda p: (p.age, p.name))      # by age, then name
words.sort(key=lambda w: (-len(w), w))          # longest first, ties alphabetical
intervals.sort(key=lambda x: x[0])              # by start</code></pre>
<p>Python's sort (<b>Timsort</b>) is <b>stable</b>: equal items keep their original order, so you can sort by a secondary key first, then by the primary key. O(n log n), and O(n) on already-sorted data.</p>`,
keys:["Tuple keys sort by several fields; negate numbers to reverse one field.","<code>.sort()</code> returns None: don't write <code>x = x.sort()</code>.","Stable sort: ties keep their original order.","<code>min/max</code> also accept <code>key=</code>."],
code:R`people = [("ana", 30), ("tom", 25), ("mia", 30)]
print(sorted(people, key=lambda p: (-p[1], p[0])))   # oldest first, then name
words = ["bb", "a", "ccc", "dd"]
print(sorted(words, key=len), max(words, key=len))
from operator import itemgetter
print(sorted(people, key=itemgetter(1)))`,
q:[{q:"Sort a list of words by frequency descending, then alphabetically.",a:`<p><code>sorted(counts, key=lambda w: (-counts[w], w))</code>. Negating the count makes higher counts come first, and the word breaks ties alphabetically. O(n log n).</p>`,
 f:[["If you only need the top k, can you do better than sorting everything?","Yes: a heap of size k gives O(n log k), e.g. <code>heapq.nsmallest(k, counts, key=lambda w: (-counts[w], w))</code>."]]},
 {q:"What does it mean that Python's sort is stable, and why does it matter?",a:R`<p>Items that compare equal keep the order they had before the sort. So the result is predictable: records with the same date stay in the order in which they came in.</p>
<p>It also lets you sort by several rules in several passes, the least important rule first. Sort the players by name, and then sort the result by score. Two players with the same score are a tie in the second pass, so they keep the order from the first one: by name.</p>
<p>Often a tuple key does this in one pass. Two passes help when two strings go in opposite directions, for example the cities from A to Z, and the names in each city from Z to A. You can't put a minus in front of a string.</p>`}],
rel:{c:["dsa.sort","py.collections"],p:["so3","hp7"]}});

CON({id:"py.collections",d:"py",lv:1,pr:1,n:"The interview toolkit: Counter, deque, heapq, bisect",
eli5:`Python comes with a toolbox of special containers. Knowing which tool to grab saves you from building it yourself in the middle of an interview.`,
body:`<table><tr><th>Tool</th><th>Use for</th><th>Key operations</th></tr>
<tr><td><code>Counter</code></td><td>Counting</td><td><code>Counter(s)</code>, <code>.most_common(k)</code></td></tr>
<tr><td><code>defaultdict</code></td><td>Grouping</td><td><code>defaultdict(list)</code></td></tr>
<tr><td><code>deque</code></td><td>Queues, BFS, sliding windows</td><td><code>append, popleft</code> O(1)</td></tr>
<tr><td><code>heapq</code></td><td>Min-heap: top-k, scheduling, Dijkstra</td><td><code>heappush, heappop</code> O(log n); <code>heap[0]</code> is the min</td></tr>
<tr><td><code>bisect</code></td><td>Binary search in a sorted list</td><td><code>bisect_left(a, x)</code></td></tr>
<tr><td><code>functools.cache</code></td><td>Memoising recursion (DP)</td><td><code>@cache</code> on the function</td></tr>
<tr><td><code>itertools</code></td><td>Combinations, permutations, products</td><td><code>combinations(a, 2)</code></td></tr></table>
<p><code>heapq</code> is a <b>min</b>-heap; for a max-heap push negated values (<code>-x</code>). Python 3.14 added <code>heappush_max</code> and <code>heappop_max</code>, but an interview site may run an older version.</p>`,
keys:["BFS → deque. Top k → heapq. Count → Counter. Group → defaultdict.","Max-heap = push <code>-x</code>.","<code>@functools.cache</code> turns slow recursion into DP.","<code>bisect_left</code> = first position ≥ x."],
code:R`from collections import Counter, deque
import heapq, bisect
from functools import cache
print(Counter("mississippi").most_common(2))
q = deque([1, 2]); q.append(3); print(q.popleft(), q)
h = []
for x in [5, 1, 8, 3]: heapq.heappush(h, x)
print(heapq.heappop(h), heapq.nlargest(2, [5, 1, 8, 3]))
print(bisect.bisect_left([1, 3, 5, 7], 5))
@cache
def fib(n): return n if n < 2 else fib(n - 1) + fib(n - 2)
print(fib(80))`,
q:[{q:"How do you get the k largest elements efficiently in Python?",a:`<p>Keep a min-heap of size k: push each element, and if the heap grows past k, pop the smallest. The heap ends with the k largest. O(n log k) time, O(k) space. <code>heapq.nlargest(k, nums)</code> does this for you.</p>`,
 f:[["Why a min-heap and not a max-heap for the k largest?","The min-heap's top is the smallest of the current top k, which is exactly the one to evict when a bigger element arrives."],["What if k is close to n?","Sorting (O(n log n)) or quickselect (average O(n)) may be simpler or faster."]]},
 {q:"Why use <code>deque</code> for BFS instead of a list?",a:R`<p>BFS takes the next node from the <b>front</b> of its queue in every step. A list lies in memory as one row of pointers without gaps, with spare room only at the end. So <code>list.pop(0)</code> is O(n), because every item behind the first one moves one place forward. <code>deque.popleft()</code> is O(1), so BFS stays O(V + E). With 100,000 nodes waiting, one <code>pop(0)</code> moves 99,999 items, and one <code>popleft()</code> moves none.</p>
<p><code>appendleft()</code> is O(1) too. So a deque fits everything that adds or removes at the front: other queues, sliding windows, or the last n events with <code>deque(maxlen=n)</code>. Keep a list when you need positions, because reading <code>q[i]</code> in the middle of a deque is O(n).</p>`}],
rel:{c:["dsa.heap","dsa.queue","dsa.dp"],dsa:["heap"]}});

CON({id:"py.recursion",d:"py",lv:1,pr:1,n:"Recursion from zero",
eli5:`Russian dolls: to count the dolls, open one, and count the dolls inside it, the same job but smaller, until you reach the tiny solid doll that doesn't open. That last doll is the base case.`,
body:`<p>A recursive function calls itself on a <b>smaller</b> input. Two parts, always:</p>
<ol><li><b>Base case:</b> the smallest input, answered directly (stops the recursion).</li><li><b>Recursive case:</b> solve a smaller piece and combine.</li></ol>
<pre><code class="py">def total(nums):
    if not nums:                      # base case
        return 0
    return nums[0] + total(nums[1:])  # smaller problem</code></pre>
<p><b>Trust the recursion</b>: assume the call on the smaller input already works, and only think about how to use its answer. Each call uses stack space; Python's default limit is about 1000 deep. Trees, backtracking and DP are all built on recursion.</p>`,
keys:["Base case first; each call must move toward it.","Trust that the smaller call works (the “leap of faith”).","Recursion depth = stack space.","Add memoisation (<code>@cache</code>) when the same calls repeat."],
code:R`def countdown(n):
    if n == 0:
        print("liftoff"); return
    print(n)
    countdown(n - 1)
countdown(3)

def power(x, n):            # O(log n) fast power
    if n == 0: return 1
    half = power(x, n // 2)
    return half * half * (x if n % 2 else 1)
print(power(2, 30))`,
q:[{q:"What are the two parts of every recursive function?",a:`<p>A base case that returns without recursing, and a recursive case that calls the function on a smaller input and combines the result. Without a reachable base case you get infinite recursion and a RecursionError.</p>`,
 f:[["How do you convert recursion to iteration?","Use an explicit stack (or a queue for BFS) holding the state each call would have had, and loop until it's empty."],["What's tail recursion and does Python optimise it?","A recursive call that's the last action of the function. Some languages reuse the stack frame; Python deliberately doesn't."]]},
 {q:"Why is naive recursive Fibonacci slow and how do you fix it?",a:`<p><code>fib(n) = fib(n-1) + fib(n-2)</code> recomputes the same values exponentially many times, O(2ⁿ). Memoise with <code>@cache</code> or a dict (O(n)), or iterate with two variables (O(n) time, O(1) space).</p>`,f:[]}],
rel:{c:["dsa.recursion","dsa.back","dsa.dp"],p:["w7","w8","bt1"]}});

// ================= PYTHON IN DEPTH =================
CON({id:"pydeep.names",d:"pydeep",lv:1,pr:1,n:"Names, references, mutability and copying",
eli5:`A variable isn't a box holding a value. It's a name tag tied to a balloon. Two tags can be tied to the same balloon: pop the balloon through one tag and the other tag sees it popped too.`,
body:`<p>In Python, assignment <b>never copies</b>. <code>b = a</code> makes <code>b</code> another name for the same object. Whether that matters depends on mutability:</p>
<ul><li><b>Immutable</b> (int, float, str, tuple, frozenset): can't change; “changing” makes a new object.</li><li><b>Mutable</b> (list, dict, set, most objects): can change in place, and every name pointing at it sees the change.</li></ul>
<p><b>Copies:</b> <code>a[:]</code>, <code>list(a)</code>, <code>a.copy()</code> and <code>copy.copy</code> are <b>shallow</b>: a new outer container whose items are the same objects. <code>copy.deepcopy</code> recursively copies everything.</p>
<p>This explains the mutable default argument bug, the <code>[[0]*3]*3</code> grid bug, and the backtracking bug of appending <code>path</code> instead of <code>path[:]</code>.</p>`,
keys:["Assignment binds a name; it never copies.","Shallow copy = new outer list, same inner objects.","In backtracking, append <code>path[:]</code>, not <code>path</code>.","<code>id(x)</code> shows object identity; <code>is</code> compares it."],
code:R`import copy
a = [[1, 2], [3]]
b = a                 # same object
c = a[:]              # shallow copy
d = copy.deepcopy(a)  # deep copy
a[0].append(99)
print(b, c, d)        # b and c see 99, d doesn't
res, path = [], []
for x in [1, 2]:
    path.append(x); res.append(path)       # bug: same list twice
print(res)`,
q:[{q:"What's the difference between a shallow copy and a deep copy?",a:`<p>A shallow copy creates a new container but fills it with references to the same inner objects, so nested mutable objects are shared. A deep copy recursively copies the inner objects too, so the result is fully independent. <code>list(a)</code>, <code>a[:]</code> and <code>copy.copy</code> are shallow; <code>copy.deepcopy</code> is deep.</p>`,
 f:[["When is a shallow copy enough?","When the items are immutable (numbers, strings, tuples of immutables), e.g. copying a list of ints."],["What does deepcopy do with cycles?","It keeps a memo of objects already copied, so cycles and shared references are preserved without infinite recursion."]]},
 {q:"In backtracking, why do we append <code>path[:]</code> instead of <code>path</code>?",a:`<p><code>path</code> is one list that keeps changing as we backtrack. Appending it stores a reference, so every saved result ends up as the same final (usually empty) list. <code>path[:]</code> saves a snapshot copy at that moment.</p>`,f:[]},
 {q:`Strings are immutable. What happens with <code>s = s + "x"</code>?`,a:`<p>A new string object is created containing the old characters plus "x", and the name <code>s</code> is rebound to it. The original string is unchanged; any other name pointing to it still sees the old value.</p>`,f:[]}],
rel:{c:["py.functions","py.lists","dsa.back"]}});

CON({id:"pydeep.oop",d:"pydeep",lv:1,pr:1,n:"Classes and objects in Python",
eli5:`A class is a cookie cutter; objects are the cookies. The cutter says every cookie has a shape and a flavour; each cookie has its own flavour.`,
body:`<pre><code class="py">class Account:
    bank = "PyBank"                  # class attribute: shared by all
    def __init__(self, owner, balance=0):
        self.owner = owner            # instance attributes: per object
        self._balance = balance       # "_" = internal by convention
    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("amount must be positive")
        self._balance += amount
    @property
    def balance(self):                # read like an attribute
        return self._balance
    @classmethod
    def empty(cls, owner):            # alternative constructor
        return cls(owner, 0)
    @staticmethod
    def fee(amount):                  # no self/cls needed
        return amount * 0.01</code></pre>
<p><code>self</code> is the object the method is called on. Inheritance: <code>class Savings(Account):</code>, call the parent with <code>super().__init__(...)</code>. Python has no truly private members; <code>_x</code> is a convention and <code>__x</code> triggers name mangling.</p>`,
keys:["<code>__init__</code> sets up instance state; <code>self</code> is the instance.","Class attributes are shared; instance attributes are per object.","<code>@property</code> for computed or read-only attributes.","<code>@classmethod</code> for alternative constructors; <code>@staticmethod</code> for helpers."],
code:R`class Shape:
    def area(self): raise NotImplementedError
class Rect(Shape):
    def __init__(self, w, h): self.w, self.h = w, h
    def area(self): return self.w * self.h
class Square(Rect):
    def __init__(self, s): super().__init__(s, s)
for sh in [Rect(2, 3), Square(4)]:
    print(type(sh).__name__, sh.area())   # polymorphism
print(isinstance(Square(1), Rect))`,
q:[{q:"What's the difference between a class attribute and an instance attribute?",a:`<p>A class attribute is defined on the class and shared by all instances; an instance attribute is set on <code>self</code> and belongs to one object. Reading <code>obj.x</code> looks in the instance first, then the class (only a property of that name in the class comes before both). Assigning <code>obj.x = ...</code> creates an instance attribute that shadows the class one.</p>`,
 f:[["What's the bug with a mutable class attribute like <code>items = []</code>?","All instances share the same list, so appending through one object changes it for all. Initialise per-instance lists in <code>__init__</code>."]]},
 {q:"Explain <code>@classmethod</code> vs <code>@staticmethod</code>.",a:`<p>A classmethod receives the class (<code>cls</code>) and is typically used for alternative constructors (<code>Date.from_string(...)</code>) that also work for subclasses. A staticmethod receives neither the class nor the instance; it's just a function grouped inside the class namespace.</p>`,f:[]},
 {q:"What does <code>super()</code> do, and what is the MRO?",a:`<p><code>super()</code> calls the next class in the method resolution order, usually the parent, e.g. to reuse its <code>__init__</code>. The MRO (C3 linearisation, shown by <code>Cls.__mro__</code>) defines the order Python searches classes for a method, which matters with multiple inheritance.</p>`,f:[]}],
rel:{c:["lld.oop","pydeep.dunder"],dsa:["oopcode"]}});

CON({id:"pydeep.dunder",d:"pydeep",lv:2,pr:2,n:"Dunder (magic) methods and the data model",
eli5:`Dunder methods are secret handshakes. If your object knows the handshake <code>__len__</code>, Python's <code>len()</code> works on it; if it knows <code>__lt__</code>, it can be sorted.`,
body:`<p>Python's operators and built-ins call special methods: <code>len(x)</code> → <code>x.__len__()</code>, <code>a + b</code> → <code>a.__add__(b)</code>, <code>a &lt; b</code> → <code>__lt__</code>, <code>for v in x</code> → <code>__iter__</code>, <code>x[k]</code> → <code>__getitem__</code>, <code>print(x)</code> → <code>__str__</code>/<code>__repr__</code>, <code>with x</code> → <code>__enter__/__exit__</code>, <code>x()</code> → <code>__call__</code>.</p>
<p>Implementing <code>__eq__</code> and <code>__hash__</code> lets your objects be dict keys; <code>__lt__</code> lets them go in a heap or be sorted. <code>__repr__</code> should be unambiguous (for developers), <code>__str__</code> readable (for users).</p>`,
keys:["Operators are method calls: implement the dunder to support the operator.","If you define <code>__eq__</code>, define <code>__hash__</code> (or the object becomes unhashable).","<code>__lt__</code> makes objects work with <code>sorted</code> and <code>heapq</code>.","Always give classes a useful <code>__repr__</code>."],
code:R`import heapq
class Task:
    def __init__(self, pri, name): self.pri, self.name = pri, name
    def __lt__(self, other): return self.pri < other.pri
    def __repr__(self): return f"Task({self.pri}, {self.name!r})"
h = []
for t in [Task(3, "c"), Task(1, "a"), Task(2, "b")]:
    heapq.heappush(h, t)
print(heapq.heappop(h), h)`,
q:[{q:"What's the difference between <code>__str__</code> and <code>__repr__</code>?",a:`<p><code>__repr__</code> is the unambiguous developer representation (ideally valid code to recreate the object), used in the REPL and in containers. <code>__str__</code> is the readable user-facing form used by <code>print</code>. If only <code>__repr__</code> is defined, <code>str()</code> falls back to it.</p>`,f:[]},
 {q:"How do you make custom objects usable as dictionary keys?",a:`<p>Implement <code>__eq__</code> and a consistent <code>__hash__</code> (equal objects must have equal hashes), based on immutable fields. A frozen dataclass (<code>@dataclass(frozen=True)</code>) generates both for you.</p>`,
 f:[["What happens if a key's hash changes after insertion?","The dict can't find it any more because it looks in the wrong slot. That's why keys must be immutable in the fields used for hashing."]]}],
rel:{c:["pydeep.oop","pydeep.typing"]}});

CON({id:"pydeep.decorators",d:"pydeep",lv:2,pr:2,n:"Closures and decorators",
eli5:`A decorator is gift wrapping. The present (your function) stays the same, but the wrapping adds something on the outside: a timer, a log line, a cache.`,
body:`<p>Functions are objects, so a function can take a function and return a new one. A <b>closure</b> is an inner function that remembers variables from the enclosing scope.</p>
<pre><code class="py">import functools, time
def timed(fn):
    @functools.wraps(fn)                 # keep fn's name/docstring
    def wrapper(*args, **kwargs):
        t = time.perf_counter()
        result = fn(*args, **kwargs)
        print(fn.__name__, time.perf_counter() - t)
        return result
    return wrapper

@timed            # same as: slow = timed(slow)
def slow(): ...</code></pre>
<p>Real uses: caching (<code>@functools.cache</code>), retries, logging, authentication checks in web frameworks (<code>@app.get("/")</code>), rate limiting.</p>`,
keys:["<code>@d</code> above <code>def f</code> means <code>f = d(f)</code>.","Wrapper takes <code>*args, **kwargs</code> and returns the result.","Use <code>functools.wraps</code> to keep metadata.","Decorators with arguments need one more level of nesting."],
code:R`import functools
def retry(times):
    def deco(fn):
        @functools.wraps(fn)
        def wrapper(*a, **k):
            for i in range(times):
                try: return fn(*a, **k)
                except ValueError as e: print("attempt", i + 1, "failed:", e)
            raise RuntimeError("gave up")
        return wrapper
    return deco
calls = {"n": 0}
@retry(3)
def flaky():
    calls["n"] += 1
    if calls["n"] < 3: raise ValueError("not yet")
    return "ok"
print(flaky())`,
q:[{q:"What is a closure? Give an example.",a:R`<p>A closure is an inner function that remembers the variables of the function around it, even after that one has finished.</p><pre><code>def make_counter():
    n = 0
    def inc():
        nonlocal n
        n += 1
        return n
    return inc

a = make_counter()
b = make_counter()
print(a(), a(), b())   # 1 2 1</code></pre><p>Each call of <code>make_counter</code> creates a new <code>n</code>, so <code>a</code> and <code>b</code> count separately. <code>nonlocal</code> is needed because <code>inc</code> gives <code>n</code> a new value. For reading alone, I don't need it.</p><p>A closure can replace a small class: one method and a few values, such as a counter, a cache or a check with its settings. If I need several methods, or want to look at the values from outside, a class is clearer. Most decorators are closures too: the inner function remembers the function that it wraps.</p>`,
 f:[["What's the late-binding gotcha with closures in loops?","<code>[lambda: i for i in range(3)]</code> all return 2, because they look up i when called, not when created. Bind it with a default: <code>lambda i=i: i</code>."]]},
 {q:"Write a decorator that caches a function's results.",a:`<p>Keep a dict in the closure keyed by the arguments: <code>def memo(fn): cache = {}; @wraps(fn) def w(*a): if a not in cache: cache[a] = fn(*a); return cache[a]; return w</code>. In practice use <code>functools.lru_cache</code> or <code>functools.cache</code>.</p>`,
 f:[["What are the limits of this cache?","Arguments must be hashable, the cache grows without bound (lru_cache has maxsize), and it's not thread-safe without a lock."]]}],
rel:{c:["py.functions","pydeep.generators"]}});

CON({id:"pydeep.generators",d:"pydeep",lv:2,pr:2,n:"Iterators and generators (yield)",
eli5:`A list is a full bucket of water. A generator is a tap: it gives you one cup at a time, only when you ask, so you never need a giant bucket.`,
body:`<p>An <b>iterator</b> is any object with <code>__next__</code> (and <code>__iter__</code>); <code>for</code> loops call <code>next()</code> until <code>StopIteration</code>. A <b>generator</b> function uses <code>yield</code>: each <code>next()</code> runs until the next yield and pauses there, keeping its local state.</p>
<pre><code class="py">def read_lines(path):
    with open(path) as f:
        for line in f:
            yield line.rstrip()     # one line at a time, O(1) memory</code></pre>
<p>Uses: processing huge files or streams, infinite sequences, pipelines (<code>(x for x in ...)</code> chained), and lazy evaluation. A generator can be consumed only once. <code>yield from</code> delegates to another iterable.</p>`,
keys:["<code>yield</code> pauses and resumes the function, keeping its state.","Lazy: O(1) memory for streams.","Single-use: re-create to iterate again.","Generator expressions: <code>(x*x for x in nums)</code>."],
code:R`def fib():
    a, b = 0, 1
    while True:
        yield a
        a, b = b, a + b
import itertools
print(list(itertools.islice(fib(), 10)))
g = (x * x for x in range(3))
print(next(g), next(g), list(g), list(g))   # 0 1 [4] []  (used up)`,
q:[{q:"What's the difference between <code>return</code> and <code>yield</code>?",a:`<p><code>return</code> ends the function and sends back one value. <code>yield</code> produces a value and pauses the function, keeping its local state, so the caller can resume it with <code>next()</code> to get the next value. A function containing <code>yield</code> returns a generator object when called.</p>`,
 f:[["Why are generators memory efficient?","They produce items on demand instead of building a whole collection, so memory stays constant regardless of how many items are produced."],["How would you process a 50 GB log file in Python?","Iterate it line by line (file objects are lazy iterators), use generator pipelines to filter and transform, and aggregate into small structures like Counters, never loading the whole file."]]}],
rel:{c:["py.comprehension","pydeep.async"],dsa:["practical"]}});

CON({id:"pydeep.context",d:"pydeep",lv:2,pr:3,n:"Context managers (with)",
eli5:`<code>with</code> is a polite guest: it opens the door, does its business, and always closes the door behind it, even if something goes wrong inside.`,
body:`<p><code>with open(path) as f:</code> guarantees <code>f.close()</code> runs even if an exception happens. Any object with <code>__enter__</code> and <code>__exit__</code> works, or write one with <code>contextlib.contextmanager</code>:</p>
<pre><code class="py">import time
from contextlib import contextmanager
@contextmanager
def timer(label):
    t = time.perf_counter()
    try:
        yield
    finally:
        print(label, time.perf_counter() - t)</code></pre>
<p>Uses: files, locks (<code>with lock:</code>), database transactions (commit or roll back), temporary settings, network connections.</p>`,
keys:["<code>with</code> = guaranteed setup and cleanup.","<code>__exit__</code> runs even on exceptions.","Use for files, locks, transactions, connections."],
q:[{q:"Why use <code>with open(...)</code> instead of open and close?",a:`<p>It guarantees the file is closed even if an exception occurs in between, without writing try/finally yourself. Unclosed files leak file descriptors and may lose buffered writes.</p>`,
 f:[["How would you write your own context manager?","A class with <code>__enter__</code> (setup, returns the resource) and <code>__exit__(exc_type, exc, tb)</code> (cleanup; return True to suppress the exception), or a generator decorated with <code>@contextmanager</code> that yields once inside try/finally."]]}],
rel:{c:["py.errors","os.race"]}});

CON({id:"pydeep.gil",d:"pydeep",lv:2,pr:1,n:"The GIL",
eli5:`Imagine a kitchen with many cooks but only one knife. Only the cook holding the knife can chop. Python's GIL is that single knife: only one thread runs Python code at a time.`,
body:`<p>CPython's <b>Global Interpreter Lock</b> lets only one thread execute Python bytecode at a time. It makes reference counting simple and safe, but means threads don't speed up <b>CPU-bound</b> Python code.</p>
<ul><li><b>I/O-bound</b> work (network, disk): threads or <code>asyncio</code> work well, because the GIL is released while waiting.</li>
<li><b>CPU-bound</b> work: use <code>multiprocessing</code>/<code>ProcessPoolExecutor</code> (separate interpreters, separate GILs) or C extensions like NumPy that release the GIL.</li></ul>
<p>Python 3.13 introduced an optional <b>free-threaded</b> build (PEP 703) without the GIL, and later releases continue maturing it; the standard build still has the GIL, so the advice above holds for most code today.</p>`,
keys:["GIL: one thread runs Python bytecode at a time (in standard CPython).","I/O-bound → threads or asyncio. CPU-bound → processes.","NumPy and many C extensions release the GIL.","Free-threaded CPython exists as an opt-in build."],
q:[{q:"What is the GIL and how does it affect multithreading?",a:`<p>The Global Interpreter Lock is a mutex in CPython that allows only one thread to execute Python bytecode at a time. Threads still help for I/O-bound tasks because the GIL is released during blocking I/O, but CPU-bound Python code doesn't run in parallel across threads. For CPU parallelism use multiple processes.</p>`,
 f:[["One thread computes for a whole minute, the others wait for the network. Do the others notice?","Yes, they get slower. When a reply arrives, its thread needs the GIL again, and the computing thread normally hands it over only after about 5 milliseconds. With 20 replies one after the other, that adds up to at least 100 ms. So move the long calculation into a process of its own."],["Why does CPython have a GIL at all?","It makes memory management via reference counting simple and fast, and made C extensions easy to write. Removing it without slowing single-threaded code was hard, which is what the free-threaded work addresses."]]},
 {q:"You need to resize 10,000 images in Python. Threads, processes or asyncio?",a:`<p>Image resizing is CPU-bound, so processes: <code>ProcessPoolExecutor</code> or <code>multiprocessing.Pool</code> with about one worker per core. If the image library releases the GIL (many C-based ones do), threads can also work. If the bottleneck were downloading the images, threads or asyncio would be the right choice.</p>`,f:[]}],
rel:{c:["pydeep.threads","pydeep.async","os.process"]}});

CON({id:"pydeep.threads",d:"pydeep",lv:2,pr:2,n:"Threading vs multiprocessing vs asyncio",
eli5:`Threads are several cooks sharing one kitchen and one knife: only one can chop at a time, but the others can wait for an oven. Processes are several kitchens, each with its own knife. Asyncio is one very organised cook who starts the rice, and while it boils, chops vegetables instead of staring at the pot.`,
body:`<table><tr><th></th><th>threading</th><th>multiprocessing</th><th>asyncio</th></tr>
<tr><td>Parallel CPU?</td><td>No (GIL)</td><td>Yes</td><td>No</td></tr>
<tr><td>Best for</td><td>Blocking I/O, simple concurrency</td><td>CPU-heavy work</td><td>Thousands of concurrent network calls</td></tr>
<tr><td>Memory</td><td>Shared (needs locks)</td><td>Separate (pickle data to share)</td><td>Shared, single thread</td></tr>
<tr><td>Switching</td><td>OS pre-empts any time</td><td>OS</td><td>Only at <code>await</code></td></tr>
<tr><td>Cost</td><td>~MBs per thread</td><td>Heavy (process start)</td><td>Very light (coroutines)</td></tr></table>
<p><code>concurrent.futures</code> gives the same interface (<code>ThreadPoolExecutor</code> / <code>ProcessPoolExecutor</code>) for both, which is the easiest way to start.</p>`,
keys:["CPU-bound → processes. Many waits on I/O → asyncio or threads.","Threads share memory → protect shared state with locks.","asyncio switches only at <code>await</code>: a blocking call freezes everything.","<code>concurrent.futures</code> is the simplest API."],
code:R`from concurrent.futures import ThreadPoolExecutor
import time
def fake_io(i):
    time.sleep(0.2)       # pretend network wait
    return i * i
t = time.time()
with ThreadPoolExecutor(5) as ex:
    print(list(ex.map(fake_io, range(5))))
print("took", round(time.time() - t, 2), "s (not 1.0)")`,
q:[{q:"When would you choose asyncio over threads?",a:R`<p>When very many things wait at the same time, say 5,000 open connections. A coroutine that waits is only a small object. A thread needs a stack of its own, and the operating system has to manage it. And asyncio switches only at an <code>await</code>. Between two of them, no other task gets in, so there are fewer race conditions.</p>
<p>I choose threads if a library that I need can't do async, for example an older database driver, or if it's only about a few dozen waits. Then the code can stay as it is. For asyncio, everything that waits has to be written for it.</p>
<p>Both only help with waiting. If the work keeps the CPU busy, I take processes, because in the usual Python, the GIL lets only one thread at a time run Python code. One exception: libraries such as NumPy let go of the GIL during many long calculations, so threads can help there too.</p>`,
 f:[["What happens if you call <code>time.sleep</code> or a blocking DB driver inside an async function?","It blocks the whole event loop, so every other coroutine stalls. Use <code>await asyncio.sleep</code>, async libraries, or <code>run_in_executor</code>/<code>asyncio.to_thread</code> for blocking calls."]]},
 {q:"How do processes share data in multiprocessing?",a:`<p>They don't share memory by default. Data is passed by pickling through queues or pipes, or with explicit shared memory (<code>multiprocessing.shared_memory</code>, Value/Array) or a Manager. That serialisation cost means you should send big chunks of work, not tiny tasks.</p>`,f:[]}],
rel:{c:["pydeep.gil","pydeep.async","os.concurrency"]}});

CON({id:"pydeep.async",d:"pydeep",lv:2,pr:2,n:"async / await and the event loop",
eli5:`A waiter in a restaurant doesn't stand at the kitchen waiting for one dish. They take an order, and while the kitchen cooks, they serve other tables. The event loop is that waiter; <code>await</code> means “this will take a while, go serve someone else”.`,
body:`<pre><code class="py">import asyncio
async def fetch(i):
    await asyncio.sleep(1)       # non-blocking wait
    return i
async def main():
    results = await asyncio.gather(*(fetch(i) for i in range(100)))
    print(len(results))          # ~1 second total, not 100
asyncio.run(main())</code></pre>
<p><code>async def</code> defines a coroutine; calling it returns a coroutine object that does nothing until awaited or scheduled. The <b>event loop</b> runs one coroutine until it hits <code>await</code> on something not ready, then switches to another. It's single-threaded concurrency: perfect for network servers (FastAPI), scrapers and chat apps.</p>`,
keys:["<code>await</code> = a point where the loop may switch tasks.","<code>asyncio.gather</code> runs coroutines concurrently.","Never block inside async code; use async libraries or <code>to_thread</code>.","Concurrency without parallelism."],
q:[{q:"Explain how the asyncio event loop achieves concurrency on a single thread.",a:R`<p>By using the time in which a task only waits. A coroutine runs until it comes to an <code>await</code> and really has to wait there, for example for an answer from the network. Then it gives control back, and the event loop lets the next one run. Nobody interrupts it from outside.</p>
<p>The loop keeps a queue of tasks that can go on. The waiting it leaves to the operating system: with <code>epoll</code> on Linux or <code>kqueue</code> on a Mac, it asks which connections have news. Timers such as <code>asyncio.sleep</code> belong to the loop too. It never sleeps longer than until the next one is due.</p>
<p>Say 10,000 connections are open, and ten of them have news. The loop doesn't try them all. One call gives it exactly these ten, and their coroutines go on. If there's no news at all, the thread sleeps and needs no CPU.</p>
<p>So thousands of waits overlap, and one thread is enough.</p>`,
 f:[["Is async code faster for CPU-heavy work?","No. There's only one thread, and a CPU-heavy coroutine never awaits, so it blocks the loop. Offload CPU work to processes."],["What's the difference between concurrency and parallelism?","Concurrency is dealing with many tasks at once (interleaving); parallelism is doing many at the same instant on multiple cores."]]}],
rel:{c:["pydeep.threads","os.concurrency","web.fastapi"]}});

CON({id:"pydeep.typing",d:"pydeep",lv:2,pr:3,n:"Type hints and dataclasses",
eli5:`Type hints are labels on boxes: “this box holds a number”. Python doesn't force them, but your editor and checker tools read them and warn you before you put a shoe in the cereal box.`,
body:`<pre><code class="py">from dataclasses import dataclass, field
@dataclass(frozen=True)
class Point:
    x: int
    y: int
@dataclass
class Order:
    id: str
    items: list[str] = field(default_factory=list)   # safe mutable default
def distance(a: Point, b: Point) -> float: ...</code></pre>
<p>Hints are not enforced at runtime; tools like <b>mypy</b> or <b>pyright</b> check them, and libraries like <b>Pydantic</b> (used by FastAPI) validate data at runtime from them. Dataclasses generate <code>__init__</code>, <code>__repr__</code>, <code>__eq__</code> (and <code>__hash__</code> when frozen), which is perfect for LLD rounds.</p>`,
keys:["Hints document intent and enable static checking; they aren't enforced at runtime.","<code>@dataclass</code> removes boilerplate; <code>frozen=True</code> makes it immutable and hashable.","Use <code>field(default_factory=list)</code> for mutable defaults.","<code>Optional[X]</code> / <code>X | None</code> for values that may be None."],
q:[{q:"Does Python enforce type hints at runtime?",a:`<p>No. They're metadata for tools: static checkers (mypy, pyright), IDEs, and libraries that choose to read them (Pydantic, FastAPI, dataclasses). Passing the wrong type runs normally unless something checks it.</p>`,
 f:[["Why use them then?","They catch bugs before running, make code self-documenting, improve autocomplete, and make large codebases safer to refactor."]]},
 {q:"Why are dataclasses useful in an LLD interview?",a:`<p>They let you define entities (Ticket, Booking, User) in a few lines with a readable repr and equality for free, so your time goes into behaviour and design rather than boilerplate constructors.</p>`,f:[]}],
rel:{c:["lld.oop","lang.typing"]}});

CON({id:"pydeep.pytest",d:"pydeep",lv:2,pr:2,n:"Testing Python with pytest",
eli5:`A test is a tiny robot that checks one promise your code makes, like “adding 2 and 2 gives 4”. Run all the robots after every change, and you know straight away if you broke something.`,
body:`<pre><code class="py"># test_cart.py
import pytest
from cart import Cart
def test_total_is_zero_for_empty_cart():
    assert Cart().total() == 0
@pytest.mark.parametrize("qty,expected", [(1, 10), (3, 30)])
def test_total(qty, expected):
    c = Cart(); c.add("pen", price=10, qty=qty)
    assert c.total() == expected
def test_rejects_negative_qty():
    with pytest.raises(ValueError):
        Cart().add("pen", price=10, qty=-1)</code></pre>
<p>Run with <code>pytest</code>. Fixtures (<code>@pytest.fixture</code>) provide reusable setup; <code>unittest.mock</code> or <code>monkeypatch</code> replace slow or external dependencies (network, time). Good tests are fast, independent and test behaviour, not implementation details.</p>`,
keys:["Plain <code>assert</code>; one behaviour per test; descriptive names.","<code>parametrize</code> for many inputs; <code>pytest.raises</code> for errors.","Mock external systems (network, clock, DB) at boundaries.","Arrange-Act-Assert structure."],
q:[{q:"In a test, you replace <code>requests.post</code> with a fake. Your payment code still calls the real service. Why?",a:`<p>Because I've replaced the wrong name. <code>shop.py</code> says <code>from requests import post</code>. Since that line has run, the module has a name <code>post</code> of its own, and it still leads to the real function.</p>
<p>The rule: patch a name where it's used, not where it comes from.</p>
<pre><code>monkeypatch.setattr("shop.post", fake_post)</code></pre>
<p>If <code>shop.py</code> says <code>import requests</code> and calls <code>requests.post(…)</code>, my first try works. Then Python looks the name up again at each call.</p>
<p>Best of all is no patch: the function gets the client as a parameter, <code>def pay(order, client)</code>, and the test passes its own. Then a changed import can't break the test. And I block the network in all my tests. So if I forget a fake, the test fails, and nobody is charged.</p>`,
 f:[["What's the danger of mocking too much?","Tests pass while the real integration is broken, and tests become coupled to implementation details. Mock only at system boundaries."]]}],
rel:{c:["swe.testing","swe.tdd"]}});

CON({id:"pydeep.memory",d:"pydeep",lv:3,pr:3,n:"Python memory: reference counting and garbage collection",
eli5:`Every object keeps a count of how many name tags point to it. When the count drops to zero, nobody can reach it, so Python throws it away at once. A separate cleaner occasionally looks for groups of objects that only point to each other.`,
body:`<p>CPython frees memory mainly by <b>reference counting</b>: each object tracks how many references point to it; at zero it's freed immediately (<code>sys.getrefcount</code> shows it). Reference cycles (a → b → a) never reach zero, so a <b>generational cyclic garbage collector</b> (<code>gc</code> module) periodically finds and frees unreachable cycles; young objects are checked more often.</p>
<p>Small objects come from <b>pymalloc</b> arenas, so memory freed by Python isn't always returned to the OS immediately. Memory leaks in Python are usually objects kept reachable by accident: growing caches, global lists, closures, or listeners never removed. Tools: <code>tracemalloc</code>, <code>gc.get_objects</code>, <code>__slots__</code> to shrink many small objects.</p>`,
keys:["Refcounting frees most objects immediately.","The cyclic GC handles reference cycles.","“Leaks” are usually unintended references (caches, globals).","<code>tracemalloc</code> finds where memory is allocated; <code>__slots__</code> saves memory."],
q:[{q:"How does Python manage memory?",a:`<p>Every object has a reference count; when it drops to zero the object is freed immediately. Since reference cycles keep counts above zero, a generational garbage collector periodically detects unreachable cycles and frees them. Allocation of small objects is handled by pymalloc's pools for speed.</p>`,
 f:[["Can you rely on <code>__del__</code> to close a file or a connection?","No. CPython usually calls it as soon as the last reference is gone, but for objects in a cycle only when the collector gets to them, and at the end of the program perhaps never. Close things with a <code>with</code> block, which does it at a known moment."],["What does <code>__slots__</code> do?","It replaces the per-instance <code>__dict__</code> with fixed slots, saving memory for many small objects and preventing new attributes."]]}],
rel:{c:["lang.gc","pydeep.names"]}});

CON({id:"pydeep.bytecode",d:"pydeep",lv:3,pr:4,n:"How CPython runs your code: bytecode and the VM",
eli5:`Python first translates your code into a simpler “robot language” (bytecode), then a robot (the virtual machine) reads that list of tiny instructions one by one and carries them out.`,
body:`<p>CPython pipeline: source → tokens → AST → <b>bytecode</b> (cached in <code>__pycache__/*.pyc</code>) → executed by a <b>stack-based virtual machine</b> loop. You can inspect bytecode with the <code>dis</code> module. Since 3.11, CPython specialises instructions at runtime (“adaptive interpreter”) for big speed-ups, and newer versions add an experimental JIT.</p>
<p>Other implementations exist: <b>PyPy</b> (JIT-compiled, often much faster for pure-Python loops), and projects that compile Python-like code to machine code. Knowing this explains why local variables are faster than globals and why function calls have overhead.</p>`,
keys:["Source → AST → bytecode → VM loop.","<code>dis.dis(func)</code> shows bytecode.","3.11+ adaptive specialisation made CPython much faster.","PyPy uses a JIT; CPython is adding one."],
code:R`import dis
def add(a, b):
    return a + b
dis.dis(add)`,
q:[{q:"What happens when you run <code>python script.py</code>?",a:`<p>CPython reads the file, tokenises and parses it into an AST, compiles that into bytecode (a code object), and its virtual machine executes the bytecode instructions in a loop, managing a value stack and frames for function calls. Imported modules' bytecode is cached as .pyc files to skip recompiling.</p>`,
 f:[["You change an imported module. How does Python know that its <code>.pyc</code> file is out of date?","By default, the <code>.pyc</code> stores when the source was last changed and how big it was. On import, Python compares both with the file, and compiles again if one of them is different. That can go wrong: some tools give all files the same date, and if the size is the same too, the old bytecode goes on running. Then delete <code>__pycache__</code>."]]}],
rel:{c:["lang.interpreter","lang.compiler"]}});

// ================= LANGUAGES & COMPILERS =================
CON({id:"lang.interpreter",d:"lang",lv:0,pr:2,n:"Compiled vs interpreted languages",
eli5:`A compiled language is like translating a whole book before anyone reads it. An interpreted language is like a live interpreter translating sentence by sentence as the speaker talks.`,
body:`<p><b>Compiled</b> (C, C++, Rust, Go): a compiler translates source to machine code ahead of time, producing a fast executable for one platform. <b>Interpreted</b> (classic Python, JavaScript originally, Ruby): an interpreter executes the program directly, so it's portable and flexible but slower.</p>
<p>Most modern languages mix both: Java and C# compile to <b>bytecode</b> that a VM runs with a <b>JIT</b> (just-in-time compiler) turning hot code into machine code; JavaScript engines (V8) JIT-compile too; CPython compiles to bytecode then interprets it.</p>`,
keys:["Ahead-of-time compiled: fast, platform-specific binaries.","Interpreted: portable, flexible, slower.","Bytecode + VM + JIT is the common middle ground (Java, C#, JS)."],
q:[{q:"What's the difference between a compiler and an interpreter?",a:`<p>A compiler translates the whole program into another form (usually machine code) before running it; an interpreter reads and executes the program step by step at runtime. Compilation front-loads the work, giving faster execution and earlier error detection; interpretation gives quicker iteration and portability.</p>`,
 f:[["What is a JIT compiler?","A runtime compiler that profiles the running program and compiles frequently executed (“hot”) code paths into optimised machine code, combining interpreter flexibility with near-compiled speed."],["Is Java compiled or interpreted?","Both: javac compiles to JVM bytecode, which the JVM interprets and JIT-compiles at runtime."]]}],
rel:{c:["lang.compiler","py.start"]}});

CON({id:"lang.compiler",d:"lang",lv:1,pr:3,n:"How a compiler works",
eli5:`A compiler is a translation factory with stations: one splits sentences into words, one checks the grammar, one checks the meaning, one improves the wording, and the last writes it in the machine's language.`,
body:`<ol><li><b>Lexing:</b> characters → tokens (<code>if</code>, <code>x</code>, <code>=</code>, <code>42</code>).</li><li><b>Parsing:</b> tokens → abstract syntax tree (AST), checking grammar.</li><li><b>Semantic analysis:</b> types, scopes, “is this variable defined?”.</li><li><b>Intermediate representation (IR):</b> a simpler form, e.g. LLVM IR.</li><li><b>Optimisation:</b> constant folding, inlining, dead-code elimination, loop optimisations.</li><li><b>Code generation:</b> machine code or bytecode; then <b>linking</b> joins compiled pieces and libraries.</li></ol>
<p>LLVM is a shared backend used by Clang, Rust, Swift and many others, which is why new languages can get fast code generation “for free”.</p>`,
keys:["Lexer → parser (AST) → semantic analysis → IR → optimise → codegen → link.","LLVM is a reusable compiler backend.","Parsing interview problems (calculators, JSON) use the same ideas."],
q:[{q:"What are the main phases of a compiler?",a:`<p>Lexical analysis (tokens), parsing (syntax tree), semantic analysis (type checking, symbol resolution), intermediate code generation, optimisation, and target code generation, followed by linking.</p>`,
 f:[["What's an AST and where else is it used?","A tree representing the program's structure without punctuation details. Linters, formatters, IDE refactoring tools and Python's own <code>ast</code> module all use it."]]}],
rel:{c:["lang.interpreter","pydeep.bytecode"],p:["lk9","sk2"]}});

CON({id:"lang.typing",d:"lang",lv:1,pr:3,n:"Static vs dynamic, strong vs weak typing",
eli5:`Static typing is a teacher checking your homework before you hand it in; dynamic typing finds the mistake when someone reads it. Strong typing refuses to mix apples and oranges; weak typing quietly guesses.`,
body:`<table><tr><th></th><th>Static (checked at compile time)</th><th>Dynamic (checked at runtime)</th></tr>
<tr><td><b>Strong</b> (few implicit conversions)</td><td>Java, Rust, Go, C#</td><td>Python, Ruby</td></tr>
<tr><td><b>Weak</b> (implicit conversions)</td><td>C (some)</td><td>JavaScript (<code>"5" * 2 = 10</code>)</td></tr></table>
<p>Python is dynamically and strongly typed: <code>"5" + 2</code> raises TypeError. TypeScript and Python type hints add optional static checking to dynamic languages.</p>`,
keys:["Static vs dynamic = when types are checked.","Strong vs weak = how willing the language is to convert implicitly.","Python: dynamic + strong. JavaScript: dynamic + weak."],
q:[{q:"Is Python strongly or weakly typed? Static or dynamic?",a:`<p>Dynamically typed (variables have no declared type; types are checked at runtime) and strongly typed (it won't implicitly convert between unrelated types, e.g. <code>"1" + 1</code> is a TypeError).</p>`,
 f:[["What are the trade-offs of static typing?","Catches errors earlier, enables better tooling and performance, documents code; costs more upfront ceremony and can be less flexible for quick prototyping."]]}],
rel:{c:["pydeep.typing"]}});

CON({id:"lang.paradigms",d:"lang",lv:1,pr:3,n:"Programming paradigms: OOP, functional, procedural",
eli5:`Procedural code is a recipe of steps. OOP is a team of characters, each with their own job and belongings. Functional code is a set of machines that turn inputs into outputs without changing anything else.`,
body:`<ul><li><b>Procedural:</b> sequences of instructions and functions operating on data (C, scripts).</li>
<li><b>Object-oriented:</b> bundle data and behaviour into objects; encapsulation, inheritance, polymorphism (Java, C#, Python).</li>
<li><b>Functional:</b> pure functions, immutability, functions as values, no hidden state (Haskell, Clojure; also <code>map/filter</code>, lambdas, React's style).</li>
<li><b>Declarative:</b> say <i>what</i>, not <i>how</i> (SQL, HTML, Terraform).</li></ul>
<p>Most modern languages are multi-paradigm. Functional ideas (immutability, pure functions) make code easier to test and safer for concurrency.</p>`,
keys:["Pure function: same input → same output, no side effects.","Immutability avoids shared-state bugs.","Use the paradigm that makes the problem simplest; Python supports all three."],
q:[{q:"What is a pure function and why does it matter?",a:`<p>A function whose output depends only on its inputs and which has no side effects (no I/O, no mutation of external state). Pure functions are easy to test, cache (memoise), reason about and run in parallel.</p>`,
 f:[["Give an example of an impure function.","One that reads the current time, writes to a database, mutates a global or an argument, or uses randomness."]]}],
rel:{c:["lld.oop","pydeep.decorators"]}});

CON({id:"lang.memory",d:"lang",lv:2,pr:2,n:"Stack vs heap, and how languages manage memory",
eli5:`The stack is a pile of plates in the kitchen: quick to add and remove from the top, cleared automatically when you finish a dish. The heap is the big storeroom: anything any size, but someone has to tidy it up.`,
body:`<p><b>Stack:</b> per-thread, stores function frames (local variables, return addresses), fast LIFO allocation, freed automatically on return, limited size (stack overflow). <b>Heap:</b> shared, for objects whose size or lifetime isn't known at compile time; slower allocation and needs freeing.</p>
<p>Approaches to freeing the heap: <b>manual</b> (C <code>malloc/free</code>: fast but leaks, double frees, use-after-free bugs), <b>garbage collection</b> (Java, Go, JS: safe, with some runtime cost), <b>ownership</b> (Rust: the compiler inserts frees based on ownership and borrowing rules, so memory safety comes without a GC), and <b>reference counting</b> (Swift, and Python, which adds a small collector for objects that refer to each other).</p>`,
keys:["Stack: fast, automatic, small, per thread. Heap: flexible, shared, managed.","Manual memory → speed with risk; GC → safety with pauses; Rust ownership → safety without a GC.","Deep recursion → stack overflow."],
q:[{q:"What's the difference between stack and heap memory?",a:`<p>The stack holds function call frames and local variables, is allocated and freed automatically in LIFO order, is very fast, and is limited in size. The heap holds dynamically allocated objects that outlive a single call, is larger and more flexible, but allocation is slower and the memory must be freed by the programmer, a garbage collector or ownership rules.</p>`,
 f:[["Where do Python objects live?","In CPython, all objects live on the heap; the stack frames hold references to them."],["Can a program with a garbage collector still run out of memory?","Yes, because the collector only frees what nobody can reach any more. A global dict that saves every result stays reachable, so it grows until the memory is full. Give such a cache a limit, in Python for example with <code>@lru_cache(maxsize=1000)</code>."]]},
 {q:"How does Rust guarantee memory safety without a garbage collector?",a:`<p>Through ownership: each value has one owner and is freed when the owner goes out of scope; references are borrowed under compile-time rules (many shared readers or one mutable writer, never both, and never outliving the owner). The compiler rejects code that could cause use-after-free or data races.</p>`,f:[]}],
rel:{c:["lang.gc","os.stackheap","pydeep.memory"]},vx:["os.stackheap"]});

CON({id:"lang.gc",d:"lang",lv:2,pr:3,n:"Garbage collection",
eli5:`A garbage collector is a cleaner who walks around, finds toys no child is holding or can reach any more, and puts them away so the room doesn't overflow.`,
body:`<p>A tracing GC starts from <b>roots</b> (stack variables, globals), marks everything reachable, and frees the rest (<b>mark and sweep</b>). Refinements: <b>generational</b> GC (most objects die young, so collect the young generation often), <b>compacting/copying</b> collectors (reduce fragmentation), and <b>concurrent/incremental</b> collectors to shorten pauses (Go, modern JVM collectors like ZGC and G1).</p>
<p>Trade-off: GC removes whole classes of bugs, at the cost of CPU overhead, memory headroom and occasional pauses, which matters in latency-sensitive systems (trading, games).</p>`,
keys:["Mark from roots; sweep the unreachable.","Generational hypothesis: most objects die young.","Costs: CPU, memory overhead, pause times.","Reference counting can't free cycles alone."],
q:[{q:"How does a mark-and-sweep garbage collector work?",a:`<p>It pauses (or works alongside) the program, starts from roots such as stack references and globals, follows every reference to mark reachable objects, then sweeps the heap freeing everything not marked.</p>`,
 f:[["What's a stop-the-world pause and why does it matter?","A period where all application threads stop for the GC. Long pauses cause latency spikes in servers and stutter in games, which is why concurrent collectors exist."]]}],
rel:{c:["pydeep.memory","lang.memory"]}});

CON({id:"lang.c",d:"lang",lv:2,pr:3,n:"C and pointers: close to the machine",
eli5:`A pointer is a piece of paper with a house address written on it. You can go to the house, change what's inside, or pass the address to a friend, but if the house is demolished and you still visit, bad things happen.`,
body:`<p>C gives direct access to memory: a <b>pointer</b> holds an address; <code>*p</code> reads or writes what it points to; <code>&amp;x</code> gets x's address. Arrays are contiguous memory, and <code>a[i]</code> means <code>*(a + i)</code>. Memory from <code>malloc</code> must be <code>free</code>d exactly once.</p>
<p>Classic bugs: buffer overflows, use-after-free, null dereference, memory leaks, and undefined behaviour. These are the root of many security vulnerabilities, which is why memory-safe languages (Rust, Go, Python) are recommended for new code. Python itself (CPython) is written in C.</p>`,
keys:["Pointers = addresses; arrays = pointer arithmetic.","malloc/free: every allocation freed exactly once.","Memory bugs → security vulnerabilities.","Understanding C explains how every other language works underneath."],
q:[{q:"What is a pointer and what can go wrong with pointers?",a:`<p>A variable holding a memory address. Problems: dereferencing NULL or uninitialised pointers, using memory after it's freed (dangling pointers), freeing twice, writing past the end of a buffer, and leaking memory that's never freed.</p>`,
 f:[["You set the pointer to <code>NULL</code> after each <code>free</code>. Is the problem solved?","Only half of it. If this pointer is used again, the program usually stops at once, instead of quietly working with memory that belongs to somebody else by now. And a second <code>free(p)</code> does nothing. But a copy of the address in another variable still leads to the old place. So decide who owns each block, and only the owner frees it."]]}],
rel:{c:["lang.memory","sec.intro"]}});

CON({id:"lang.go",d:"lang",lv:2,pr:4,n:"Go: simple, fast, built for servers",
eli5:`Go is a toolbox with only the tools you really need, designed so a big team can build fast servers without arguing about style.`,
body:`<p>Go (Google, 2009) is statically typed and compiled to a single binary, with a garbage collector and very fast compiles. Its concurrency model, <b>goroutines</b> (very cheap threads managed by the runtime) and <b>channels</b> (typed pipes between goroutines), makes concurrent network services simple. It powers much cloud infrastructure: Docker, Kubernetes, Terraform, Prometheus.</p>
<p>Idioms: explicit error returns (<code>val, err := f()</code>), composition via interfaces (implemented implicitly), a standard formatter (<code>gofmt</code>).</p>`,
keys:["Goroutines + channels: “share memory by communicating”.","Single static binaries, fast compile, GC.","Cloud-native tooling is largely Go."],
q:[{q:"What makes goroutines cheaper than OS threads?",a:`<p>They start with a tiny stack (a few KB) that grows as needed, and the Go runtime multiplexes many goroutines onto a few OS threads (M:N scheduling), so creating and switching them doesn't need the kernel. You can run hundreds of thousands at once.</p>`,f:[]}],
rel:{c:["pydeep.threads","cloud.k8s"]}});

CON({id:"lang.rust",d:"lang",lv:3,pr:4,n:"Rust: memory safety without a garbage collector",
eli5:`Rust has a very strict librarian: every book has exactly one owner, you can borrow it to read with friends or borrow it alone to write in it, and the librarian checks all of this before the library even opens.`,
body:`<p>Rust offers C/C++-level performance with memory safety enforced at compile time via <b>ownership, borrowing and lifetimes</b>, preventing use-after-free, double frees and data races without a GC. It has algebraic data types (<code>enum</code>), pattern matching, <code>Result</code>/<code>Option</code> instead of exceptions and nulls, and the Cargo package manager.</p>
<p>It's used in browsers, operating systems (including parts of the Linux kernel and Windows), cloud infrastructure, and the Python tooling ecosystem (uv, Ruff, Pydantic's core, Polars are written in Rust).</p>`,
keys:["Ownership + borrowing checked at compile time.","No null, no exceptions: Option and Result.","“Fearless concurrency”: data races are compile errors.","Many fast Python tools are written in Rust."],
q:[{q:"What are Rust's borrowing rules?",a:`<p>At any time you can have either any number of immutable references or exactly one mutable reference to a value, never both, and references must not outlive the value they point to. The compiler (borrow checker) enforces this, which eliminates data races and dangling pointers.</p>`,f:[]}],
rel:{c:["lang.memory","lang.c"]}});

CON({id:"lang.wasm",d:"lang",lv:3,pr:4,n:"WebAssembly",
eli5:`WebAssembly is a universal plug for browsers: programs written in C, Rust or even Python can be packed into it and run inside a web page at near full speed.`,
body:`<p>WebAssembly (Wasm) is a compact, portable binary instruction format with a sandboxed stack-based VM, supported by all major browsers and by server runtimes (Wasmtime, WasmEdge). Languages compile to it for near-native speed in the browser: Figma, Photoshop on the web, and <b>Pyodide</b>, the Python running the exercises in this course, are all built on Wasm.</p>
<p>WASI extends it outside the browser for portable, sandboxed server-side and plugin code.</p>`,
keys:["Portable, sandboxed, near-native speed.","Many languages compile to Wasm; it complements JavaScript.","This course's Python runs on Wasm (Pyodide)."],
q:[{q:"What is WebAssembly and why would you use it?",a:`<p>A low-level binary format browsers can run safely at near-native speed. Use it to bring performance-critical code (image/video processing, games, CAD, scientific computing) or existing C/C++/Rust libraries to the web, or for portable sandboxed plugins on servers.</p>`,f:[]}],
rel:{c:["lang.compiler","web.js"]}});
}
