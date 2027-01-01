// Python from zero, made easier to learn: what you'll be able to do (obj), the idea in plain
// words first (lead), a small example traced step by step (ex0), common mistakes (pit) and
// check-yourself questions with one right answer (chk).
{
const tr = (head, rows) => `<table class="trace"><tr>${head.map(h => `<th>${h}</th>`).join("")}</tr>${rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join("")}</tr>`).join("")}</table>`;

MORE({id:"py.start",
obj:["Say what a program, the interpreter and a function are in one sentence each","Write a function that takes inputs and <b>returns</b> a result instead of printing it","Read an error message and find the line it points to"],
lead:`<p>A program is a recipe. The computer follows it exactly, one line at a time from the top, and never guesses what you meant. Python is the language the recipe is written in, and the <b>interpreter</b> is the cook that reads it.</p>
<p>Almost everything you write in an interview is a <b>function</b>: a named recipe that takes some inputs and hands back one result with <code>return</code>. Think of a vending machine: you put in a coin and a button number, and it gives you a snack. It doesn't announce the snack on a loudspeaker; it hands it to you. <code>print</code> is the loudspeaker; <code>return</code> is handing it over. Tests check what you hand back.</p>`,
ex0:[{t:"Tracing a tiny program line by line",h:`<p>Follow the computer: each line runs in order, and names remember values. Here is what is stored after each line.</p>${tr(["Line","What runs","Names after it"],[["1","price = 4","price=4"],["2","qty = 3","price=4, qty=3"],["3","total = price * qty","…, total=12"],["4","print(total)","shows 12"]])}`,code:R`price = 4
qty = 3
total = price * qty
print(total)

def line_total(price, qty):     # the same steps, packaged as a function
    return price * qty          # hand the result back

print(line_total(4, 3))         # 12
print(line_total(2.5, 2))       # 5.0`,run:true}],
pit:["Using <code>print</code> instead of <code>return</code> in a function: the tests receive <code>None</code>.","Forgetting the colon after <code>def f(x)</code> or mis-indenting the body: Python uses indentation to see which lines belong to the function.","Calling a function before the line that defines it has run."],
chk:[{k:"out",q:`What does this print?<pre><code>x = 2
x = x + 3
print(x * 2)</code></pre>`,a:"10",why:"x becomes 5 on line 2, and 5 * 2 is 10."},
{k:"pick",q:"A test calls <code>f(3)</code> and gets <code>None</code>. The most likely cause?",o:["The function prints the answer instead of returning it","The function is defined below the line that calls it","The function was written for text but gets a number"],a:0,why:"A function with no <code>return</code> gives back <code>None</code>. Printing shows text but hands nothing back."}]});

MORE({id:"py.vars",
obj:["Store values in variables and explain that a name points at a value","Use the arithmetic operators, especially <code>//</code> and <code>%</code>","Spot the common type surprises (<code>/</code> gives a float, <code>0.1 + 0.2</code>)"],
lead:`<p>A variable is a <b>label stuck on a value</b>, not a box. <code>age = 30</code> puts the label <i>age</i> on the number 30. Move the label (<code>age = 31</code>) and it now points at 31.</p>
<p>Every value has a <b>type</b>: whole numbers (<code>int</code>), decimals (<code>float</code>), text (<code>str</code>), true/false (<code>bool</code>) and <code>None</code> for "nothing". The type decides what you can do: you can add two numbers, and you can join two strings, but adding a number to a string is an error.</p>
<p>Two operators do a surprising amount of interview work: <code>//</code> (divide and round down) and <code>%</code> (just the remainder). Together they split a number into parts: 125 minutes is <code>125 // 60</code> = 2 hours and <code>125 % 60</code> = 5 minutes.</p>`,
ex0:[{t:"Splitting a number into digits with // and %",h:`<p>Peel off the last digit with <code>% 10</code>, then drop it with <code>// 10</code>. Repeat until nothing is left.</p>${tr(["n","n % 10 (last digit)","n // 10 (the rest)"],[["472","2","47"],["47","7","4"],["4","4","0"]])}`,code:R`n = 472
digits = []
while n > 0:
    digits.append(n % 10)   # last digit
    n = n // 10             # drop it
print(digits)               # [2, 7, 4]: last digit first
print(sum(digits))          # 13`,run:true}],
pit:["Expecting <code>7 / 2</code> to be 3: it's 3.5. Use <code>//</code> for whole-number division.","Comparing floats with <code>==</code>: <code>0.1 + 0.2 == 0.3</code> is False. Use <code>math.isclose</code> or round.","Using a name before giving it a value (NameError), or mixing <code>\"5\" + 3</code> (TypeError)."],
chk:[{k:"val",q:"What is <code>17 // 5</code>?",a:"3",why:"// divides and throws away the remainder: 17 = 3 × 5 + 2."},
{k:"val",q:"What is <code>17 % 5</code>?",a:"2",why:"% gives the remainder of the division: 17 − 15 = 2."},
{k:"out",q:`What does this print?<pre><code>a = 5
b = a
a = 9
print(b)</code></pre>`,a:"5",why:"b was pointed at the value 5. Moving the label a to 9 doesn't move b."}]});

MORE({id:"py.control",
obj:["Write if / elif / else chains that pick exactly one branch","Combine conditions with <code>and</code>, <code>or</code>, <code>not</code> and know what short-circuiting means","Order conditions so the most specific case is checked first"],
lead:`<p>Programs make decisions the way you do at a crossroads: check the signs in order and take the <b>first</b> road that matches. Python checks <code>if</code>, then each <code>elif</code>, top to bottom, runs the first block whose condition is true, and skips the rest. <code>else</code> catches everything left over.</p>
<p>Because only the first match runs, <b>order matters</b>. If you check <code>score >= 60</code> before <code>score >= 90</code>, a score of 95 stops at the first test and never gets an A. Put the narrowest condition first.</p>`,
ex0:[{t:"Which branch runs? Tracing a grade",h:`<p>For <code>score = 75</code> Python checks each condition until one is true:</p>${tr(["Condition","For 75","Result"],[["score >= 90","False","skip"],["score >= 60","True","grade = \"pass\", stop"],["else","not checked","-"]])}`,code:R`def grade(score):
    if score >= 90:
        return "A"
    elif score >= 60:
        return "pass"
    else:
        return "fail"

for s in (95, 75, 40, 90, 60):
    print(s, grade(s))`,run:true}],
pit:["Writing <code>if x = 5</code> (assignment) instead of <code>if x == 5</code> (comparison).","Putting a broad condition before a narrow one so the narrow branch can never run.","Writing <code>if x == 1 or 2</code>: it's always true. Write <code>x == 1 or x == 2</code> or <code>x in (1, 2)</code>."],
chk:[{k:"out",q:`What does this print?<pre><code>x = 15
if x > 10:
    print("big")
elif x > 5:
    print("medium")
else:
    print("small")</code></pre>`,a:"big",why:"The first true condition wins; the elif is never checked."},
{k:"pick",q:"Which condition is True for every value of x?",o:["<code>x == 1 or 2</code>","<code>x == 1 or x == 2</code>","<code>x in (1, 2)</code>"],a:0,why:"<code>or 2</code> is checked on its own, and 2 counts as true, so the whole condition is always true."}]});

MORE({id:"py.loops",
obj:["Repeat work with <code>for</code> over a list or <code>range</code>, and with <code>while</code> until a condition changes","Use <code>enumerate</code>, <code>zip</code>, <code>break</code> and <code>continue</code>","Trace a loop by hand with a table of values"],
lead:`<p>A loop says "do this for each one". <code>for item in things</code> takes the items one at a time; <code>range(5)</code> gives the numbers 0, 1, 2, 3, 4 (it stops <i>before</i> 5). <code>while</code> keeps going as long as a condition is true, so something inside must change or it never stops.</p>
<p>The best way to understand a loop is to <b>trace it</b>: write a small table with one row per round and one column per variable. Interviewers love it when you do this out loud, because it catches off-by-one mistakes before you run anything.</p>`,
ex0:[{t:"Tracing a running total",h:`<p>Sum the numbers 3, 1, 4. One row per round of the loop:</p>${tr(["Round","x","total after"],[["start","-","0"],["1","3","3"],["2","1","4"],["3","4","8"]])}`,code:R`total = 0
for x in [3, 1, 4]:
    total += x
    print("added", x, "total is", total)
print(total)          # 8

for i, ch in enumerate("abc"):     # index and item together
    print(i, ch)`,run:true}],
pit:["Off by one: <code>range(1, n)</code> stops at n − 1. Use <code>range(1, n + 1)</code> to include n.","Changing a list while looping over it: build a new list instead.","A <code>while</code> loop whose condition never becomes false (forgot to update the counter)."],
chk:[{k:"out",q:`What does this print?<pre><code>print(list(range(2, 8, 2)))</code></pre>`,a:"[2, 4, 6]",why:"Start at 2, step by 2, and stop before 8."},
{k:"val",q:`How many times does the body run?<pre><code>i = 0
while i < 10:
    i += 3</code></pre>`,a:"4",why:"i goes 0 → 3 → 6 → 9 → 12. The body runs at 0, 3, 6 and 9: four times."},
{k:"out",q:`What does this print?<pre><code>for x in [1, 2, 3, 4]:
    if x == 3:
        break
    print(x, end=" ")</code></pre>`,a:"1 2",why:"break leaves the loop as soon as x is 3, so only 1 and 2 are printed."}]});

MORE({id:"py.functions",
obj:["Define functions with parameters, defaults and a return value","Explain local and global scope","Avoid the mutable default argument trap"],
lead:`<p>A function is a <b>named, reusable recipe</b>. You write the steps once and call it as many times as you need with different inputs. Inputs are <b>parameters</b>; the result comes back with <code>return</code>, and the function stops right there.</p>
<p>Names created inside a function are <b>local</b>: they exist only while that call runs and can't clash with names elsewhere. That's what lets you write <code>total</code> in ten different functions without them interfering. If you need a value outside, return it.</p>`,
ex0:[{t:"What happens during a call",h:`<p>Calling <code>area(3, 4)</code> creates fresh local names, runs the body, and hands back one value:</p>${tr(["Step","Local names","Note"],[["call area(3, 4)","w=3, h=4","parameters get the arguments"],["result = w * h","w=3, h=4, result=12",""],["return result","-","locals disappear; 12 is handed back"]])}`,code:R`def area(w, h=1):          # h has a default
    result = w * h
    return result

print(area(3, 4))          # 12
print(area(5))             # 5: h defaults to 1
print(area(h=2, w=6))      # 12: keywords in any order`,run:true}],
pit:["<code>def f(items=[])</code>: the same list is reused by every call. Use <code>items=None</code> and create the list inside.","Code after <code>return</code> never runs.","Assigning to a global name inside a function creates a new local one instead. If you also read it there first, as in <code>count += 1</code>, you get an UnboundLocalError."],
chk:[{k:"out",q:`What does this print?<pre><code>def f(x):
    x = x * 2
    return x + 1
y = 5
print(f(y), y)</code></pre>`,a:"11 5",why:"Inside f, x is a local name: f returns 11, and y outside is still 5."},
{k:"out",q:`What does this print?<pre><code>def add(item, bag=[]):
    bag.append(item)
    return bag
add(1)
print(add(2))</code></pre>`,a:"[1, 2]",why:"The default list is created once and shared by every call, so it remembers 1 from the first call."}]});

MORE({id:"py.lists",
obj:["Create, index, slice and change lists","Know which list operations are fast (O(1)) and which are slow (O(n))","Choose between a list and a tuple"],
lead:`<p>A list is a <b>numbered row of items</b>, like seats in a cinema: seat 0, seat 1, seat 2. You can read or change any seat instantly if you know its number (<code>a[2]</code>), and adding at the end (<code>append</code>) is instant too.</p>
<p>What's slow is anything that has to <b>shuffle everyone along</b>: inserting or removing at the front moves every other item, and searching (<code>x in a</code>) checks seats one by one. When an interviewer asks "can we do better?", replacing a slow list operation with a dict, set or deque is often the answer.</p>`,
ex0:[{t:"Slicing, traced",h:`<p><code>a = [10, 20, 30, 40, 50]</code>. A slice <code>a[i:j]</code> starts at i and stops <i>before</i> j:</p>${tr(["Slice","Seats taken","Result"],[["a[1:3]","1, 2","[20, 30]"],["a[:2]","0, 1","[10, 20]"],["a[-2:]","3, 4","[40, 50]"],["a[::-1]","all, backwards","[50, 40, 30, 20, 10]"]])}`,code:R`a = [10, 20, 30, 40, 50]
print(a[1:3], a[:2], a[-2:], a[::-1])
a.append(60)          # fast: add at the end
a[0] = 5              # fast: change by index
print(a, len(a))
grid = [[0] * 3 for _ in range(2)]   # 2 rows, 3 columns, each row its own list
grid[0][1] = 7
print(grid)`,run:true}],
pit:["<code>[[0] * 3] * 2</code> makes two references to the <i>same</i> row: changing one changes both.","<code>a.sort()</code> returns None; <code>a = a.sort()</code> loses your list. Use <code>sorted(a)</code> for a new list.","Index out of range: the last index is <code>len(a) - 1</code>, not <code>len(a)</code>."],
chk:[{k:"out",q:`What does <code>print([1, 2, 3, 4, 5][1:4])</code> print?`,a:"[2, 3, 4]",why:"Start at index 1, stop before index 4."},
{k:"out",q:`What does this print?<pre><code>a = [3, 1, 2]
b = a
b.append(9)
print(a)</code></pre>`,a:"[3, 1, 2, 9]",why:"b = a doesn't copy: both names point at the same list."},
{k:"pick",q:"Which is O(n) (slow for a long list)?",o:["<code>a.append(x)</code>","<code>a[len(a) // 2] = x</code>","<code>a.insert(0, x)</code>"],a:2,why:"Inserting at the front moves every existing item one place to the right."}]});

MORE({id:"py.dicts",
obj:["Store and look up values by key with a dict","Count things with <code>counts[k] = counts.get(k, 0) + 1</code>","Use sets to remove duplicates and test membership fast"],
lead:`<p>A dict is a <b>phone book</b>: you look up a name (the key) and get the number (the value) straight away, without reading every entry. That instant lookup, on average O(1), is why dicts solve so many interview problems.</p>
<p>A set is a dict with keys only: a bag of <b>unique</b> items where "is x in here?" is instant. Whenever you catch yourself thinking "I'd have to search the list again", reach for a dict or a set.</p>`,
ex0:[{t:"Counting letters, traced",h:`<p>Count the letters of <code>"banana"</code>. Each step looks up the current count (0 if missing) and adds one:</p>${tr(["Letter","counts after"],[["b","{b:1}"],["a","{b:1, a:1}"],["n","{b:1, a:1, n:1}"],["a","{b:1, a:2, n:1}"],["n","{b:1, a:2, n:2}"],["a","{b:1, a:3, n:2}"]])}`,code:R`counts = {}
for ch in "banana":
    counts[ch] = counts.get(ch, 0) + 1
print(counts)                 # {'b': 1, 'a': 3, 'n': 2}

seen = set()
for x in [3, 1, 3, 2, 1]:
    if x in seen:
        print("repeat:", x)
    seen.add(x)`,run:true}],
pit:["<code>d[key]</code> on a missing key raises KeyError: use <code>d.get(key, default)</code> or check <code>key in d</code>.","Lists can't be dict keys or set items (they can change); use a tuple.","Changing a dict's size while looping over it: loop over <code>list(d)</code> instead."],
chk:[{k:"out",q:`What does this print?<pre><code>d = {"a": 1}
d["b"] = d.get("b", 0) + 5
d["a"] += 1
print(d)</code></pre>`,a:"{'a': 2, 'b': 5}",why:"get returns 0 for the missing key b, so b becomes 5; a goes from 1 to 2."},
{k:"val",q:"What is <code>len(set([1, 2, 2, 3, 3, 3]))</code>?",a:"3",why:"A set keeps one copy of each value: {1, 2, 3}."}]});

MORE({id:"py.strings",
obj:["Index, slice and loop over strings","Use the common methods: split, join, strip, lower, replace","Build strings efficiently with a list and <code>''.join</code>"],
lead:`<p>A string is a <b>row of characters</b>, so everything you learned about indexing and slicing lists works on it: <code>s[0]</code> is the first character, <code>s[::-1]</code> is the string reversed.</p>
<p>The one big difference: strings are <b>immutable</b>, so you can never change a character in place. Every "change" (<code>upper()</code>, <code>replace()</code>) gives you a <i>new</i> string. That's also why adding to a string in a loop can be slow; collect the pieces in a list and <code>join</code> them once at the end.</p>`,
ex0:[{t:"split and join, traced",h:`<p>Turn <code>"  hello   big world "</code> into <code>"World Big Hello"</code>:</p>${tr(["Step","Code","Value"],[["1","s.split()","['hello', 'big', 'world']"],["2","[w.capitalize() for w in …]","['Hello', 'Big', 'World']"],["3","…[::-1]","['World', 'Big', 'Hello']"],["4","' '.join(…)","'World Big Hello'"]])}`,code:R`s = "  hello   big world "
words = s.split()                      # splits on any run of spaces, drops the ends
words = [w.capitalize() for w in words]
print(" ".join(words[::-1]))           # World Big Hello
print("banana".count("a"), "banana".find("n"), "Hi".lower())`,run:true}],
pit:["<code>s[0] = 'x'</code> fails: strings can't be changed. Build a new one.","<code>s.split(' ')</code> keeps empty strings for double spaces; plain <code>s.split()</code> doesn't.","<code>s += piece</code> inside a long loop can be O(n²); use a list and <code>''.join</code>."],
chk:[{k:"out",q:`What does <code>print("-".join(["x", "y", "z"]))</code> print?`,a:"x-y-z",why:"join puts the separator between the pieces."},
{k:"out",q:`What does <code>print("a,b,,c".split(","))</code> print?`,a:"['a', 'b', '', 'c']",why:"Splitting on a comma keeps the empty piece between the two commas."},
{k:"val",q:"What is <code>'Python'[1:4]</code>?",a:["yth","'yth'"],why:"Characters at indexes 1, 2 and 3."}]});

MORE({id:"py.comprehension",
obj:["Read and write list, dict and set comprehensions","Add a filter with <code>if</code>","Know when a plain loop is clearer"],
lead:`<p>A comprehension is a <b>loop folded into one line</b> that builds a collection. <code>[x * x for x in nums]</code> reads as "x squared, for each x in nums". Add a condition at the end to keep only some items: <code>[x for x in nums if x > 0]</code>.</p>
<p>Read it in three parts: <i>what to keep</i> (x * x), <i>where it comes from</i> (for x in nums), <i>which ones</i> (if …). If it doesn't fit comfortably on one line, a normal loop is clearer, and clarity wins in interviews.</p>`,
ex0:[{t:"The loop a comprehension replaces",h:`<p>These two produce the same list. The comprehension is the loop with the parts rearranged:</p>${tr(["Loop part","Comprehension part"],[["result = []","[ … ]"],["for x in nums:","for x in nums"],["if x % 2 == 1:","if x % 2 == 1"],["result.append(x * x)","x * x (at the front)"]])}`,code:R`nums = [1, 2, 3, 4, 5]
result = []
for x in nums:
    if x % 2 == 1:
        result.append(x * x)
print(result)
print([x * x for x in nums if x % 2 == 1])      # same thing
print({w: len(w) for w in ["hi", "there"]})     # dict comprehension`,run:true}],
pit:["Putting <code>if/else</code> in the wrong place: a filter goes at the end; a choice goes at the front (<code>[a if c else b for x in xs]</code>).","Nesting order: <code>[c for row in grid for c in row]</code> runs the outer loop first.","Using a comprehension only for side effects (<code>[print(x) for x in xs]</code>): use a loop."],
chk:[{k:"out",q:`What does <code>print([n // 2 for n in range(5) if n % 2 == 0])</code> print?`,a:"[0, 1, 2]",why:"The even n are 0, 2, 4, and halving them gives 0, 1, 2."},
{k:"out",q:`What does <code>print([x if x > 1 else 0 for x in [1, 2, 3]])</code> print?`,a:"[0, 2, 3]",why:"The if/else at the front chooses a value for every item; nothing is filtered out."}]});

MORE({id:"py.errors",
obj:["Read a traceback from the bottom up","Catch specific exceptions with try / except and raise your own","Choose between checking first and trying first"],
lead:`<p>An exception is Python <b>raising its hand</b> to say "I can't do this": dividing by zero, a missing dict key, text that isn't a number. If nobody handles it, the program stops and prints a <b>traceback</b>. Read it from the bottom: the last line names the problem, and the line above shows where.</p>
<p><code>try</code> / <code>except</code> lets you handle an error you expect, like a user typing "abc" where a number should go. Catch only the specific error you expect (<code>except ValueError</code>), never everything: catching everything hides real bugs.</p>`,
ex0:[{t:"Which lines run? try / except / else / finally",h:`<p>Two runs of the same code, one with good input and one with bad:</p>${tr(["Input","try","except","else","finally"],[["\"42\"","int() works","skipped","runs","runs"],["\"abc\"","int() raises ValueError","runs","skipped","runs"]])}`,code:R`def parse(text):
    try:
        value = int(text)
    except ValueError:
        print("not a number:", text)
        value = 0
    else:
        print("parsed", value)
    finally:
        print("done with", text)
    return value

print(parse("42"))
print(parse("abc"))`,run:true}],
pit:["A bare <code>except:</code> catches everything, even typos in your own code. Name the exception. The one good place for <code>except Exception</code> is the outermost loop of a program: it logs the error with its traceback and goes on with the next job.","Catching an error and silently ignoring it (<code>except: pass</code>) makes bugs invisible.","Reading the top of the traceback first: the useful line is at the bottom."],
chk:[{k:"out",q:`What does this print?<pre><code>try:
    x = 1 / 0
except ZeroDivisionError:
    x = -1
finally:
    x += 10
print(x)</code></pre>`,a:"9",why:"The except sets x to −1, and finally always runs and adds 10."},
{k:"pick",q:"Which exception does <code>{'a': 1}['b']</code> raise?",o:["IndexError","KeyError","ValueError"],a:1,why:"Looking up a missing dict key raises KeyError."}]});

MORE({id:"py.modules",
obj:["Import modules three ways and know when to use each","Name the standard library modules interviews use most","Explain what <code>if __name__ == \"__main__\"</code> does"],
lead:`<p>A module is just a <b>Python file you can borrow from</b>. Python ships with a large standard library (the "batteries included") so you rarely start from nothing: <code>collections</code> for counters and queues, <code>heapq</code> for priority queues, <code>math</code>, <code>itertools</code>, <code>datetime</code>, <code>json</code>, <code>re</code>.</p>
<p>In interviews, knowing that <code>Counter</code> or <code>heapq</code> exists can turn twenty lines into two. Say what the tool does under the hood (a dict, a binary heap) so the interviewer knows you're not hiding the algorithm.</p>`,
ex0:[{t:"Three ways to import",h:`${tr(["Style","You write","Good for"],[["import math","math.sqrt(9)","clear where names come from"],["from collections import Counter","Counter(s)","one or two names used a lot"],["import itertools as it","it.combinations(a, 2)","long module names"]])}`,code:R`import math
from collections import Counter
import itertools as it

print(math.sqrt(16), math.gcd(12, 18))
print(Counter("mississippi").most_common(2))
print(list(it.combinations([1, 2, 3], 2)))`,run:true}],
pit:["Naming your own file <code>random.py</code> or <code>json.py</code>: it hides the real module.","<code>from module import *</code> fills your file with unknown names.","Forgetting that code at the top level of a module runs when it's imported."],
chk:[{k:"pick",q:"Which module gives you a ready-made min-heap?",o:["collections","heapq","bisect"],a:1,why:"heapq turns a list into a binary min-heap with heappush and heappop."},
{k:"out",q:`What does this print?<pre><code>from collections import Counter
print(Counter("aab")["a"])</code></pre>`,a:"2",why:"Counter counts each character: a appears twice."}]});

MORE({id:"py.sorting",
obj:["Sort with <code>sorted()</code> and <code>.sort()</code>, ascending and descending","Sort by a computed key, including several keys with a tuple","Explain what a stable sort is and why it helps"],
lead:`<p>Sorting by "something about each item" is where <code>key=</code> comes in. You give Python a small function that turns each item into the value to sort by: <code>key=len</code> sorts words by length, <code>key=lambda p: p[1]</code> sorts pairs by their second item.</p>
<p>To sort by several things (score high to low, then name A to Z) return a <b>tuple</b>: Python compares the first part, and only looks at the second when the first is a tie. Negate a number to flip just that part: <code>key=lambda p: (-p.score, p.name)</code>.</p>`,
ex0:[{t:"Sorting by score, then name, traced",h:`<p>Each item becomes its key; Python sorts the keys and carries the items along.</p>${tr(["Item","key = (-score, name)"],[["(\"cy\", 90)","(-90, \"cy\")"],["(\"ana\", 95)","(-95, \"ana\")"],["(\"bo\", 90)","(-90, \"bo\")"]])}<p>Sorted keys: (-95, ana), (-90, bo), (-90, cy), so the order is ana, bo, cy.</p>`,code:R`people = [("cy", 90), ("ana", 95), ("bo", 90)]
print(sorted(people, key=lambda p: (-p[1], p[0])))
words = ["kiwi", "fig", "pear", "apple"]
print(sorted(words, key=len))              # kiwi and pear tie on length and keep their input order (stable)
print(sorted(words, key=lambda w: (len(w), w)))`,run:true}],
pit:["<code>a = a.sort()</code> sets a to None. <code>.sort()</code> changes the list and returns nothing.","Using <code>reverse=True</code> when only one of several keys should be descending: negate that key instead.","Sorting when you only need the top k: <code>heapq.nsmallest</code> is O(n log k)."],
chk:[{k:"out",q:`What does <code>print(sorted(["bb", "a", "ccc"], key=len, reverse=True))</code> print?`,a:"['ccc', 'bb', 'a']",why:"Sorted by length, longest first."},
{k:"out",q:`What does this print?<pre><code>xs = [3, 1, 2]
ys = xs.sort()
print(ys)</code></pre>`,a:"None",why:".sort() sorts xs in place and returns None."}]});

MORE({id:"py.collections",
obj:["Pick the right tool: Counter, defaultdict, deque, heapq or bisect","Say the cost of each tool's main operations","Use a heap to get the smallest (or largest) items"],
lead:`<p>These five tools are the interview <b>toolbox</b>. Each one replaces a slow or fiddly pattern with a fast, well-known one:</p>
<ul><li><b>Counter</b>: counting things. <b>defaultdict(list)</b>: grouping things.</li><li><b>deque</b>: a queue where adding or removing at <i>either</i> end is O(1) (a list is O(n) at the front).</li><li><b>heapq</b>: always get the smallest item next, in O(log n) per push or pop.</li><li><b>bisect</b>: binary search in a sorted list, O(log n).</li></ul>
<p>Learn the shape of each; recognising "this is a heap problem" is half the solution.</p>`,
ex0:[{t:"A heap, traced",h:`<p><code>heapq</code> keeps the smallest item at index 0. Push 5, 1, 4, then pop twice:</p>${tr(["Operation","Smallest (heap[0])","Returned"],[["push 5","5",""],["push 1","1",""],["push 4","1",""],["pop","4","1"],["pop","5","4"]])}`,code:R`import heapq
from collections import deque, defaultdict
h = []
for x in (5, 1, 4):
    heapq.heappush(h, x)
print(heapq.heappop(h), heapq.heappop(h))   # 1 4

q = deque([1, 2, 3]); q.appendleft(0); q.pop()
print(q)                                     # deque([0, 1, 2])

groups = defaultdict(list)
for w in ["ant", "bee", "ape"]:
    groups[w[0]].append(w)
print(dict(groups))`,run:true}],
pit:["heapq is a <b>min</b>-heap: push negated values for a max-heap.","<code>list.pop(0)</code> in a BFS loop is O(n): use <code>deque.popleft()</code>.","bisect only works on a list that is already sorted."],
chk:[{k:"pick",q:"You need the 3 largest numbers from a million. Which is best?",o:["Sort everything and take the last 3","Keep a min-heap of size 3","Use a deque"],a:1,why:"A size-3 heap is O(n log 3), roughly O(n), and uses tiny memory."},
{k:"out",q:`What does this print?<pre><code>import bisect
print(bisect.bisect_left([1, 3, 3, 7], 3))</code></pre>`,a:"1",why:"bisect_left returns the first position where 3 could go: index 1."}]});

MORE({id:"py.recursion",
obj:["Write a recursive function with a base case and a smaller recursive call","Trace a recursion with a call stack table","Say when recursion depth becomes a problem"],
lead:`<p>Recursion is solving a problem by <b>trusting a smaller version of yourself</b>. To count the people in a queue, ask the person behind you how many are behind them, and add one. They do the same, until the last person says "zero". That last answer is the <b>base case</b>; everyone else adds one on the way back.</p>
<p>Every recursive function needs both parts: a base case that stops, and a call on a <i>smaller</i> input. Forget either and it never finishes: Python stops it with a RecursionError.</p>`,
ex0:[{t:"factorial(3), traced",h:`<p>Calls go down until the base case, then the answers come back up:</p>${tr(["Call","Waits for","Returns"],[["factorial(3)","3 * factorial(2)","3 * 2 = 6"],["factorial(2)","2 * factorial(1)","2 * 1 = 2"],["factorial(1)","base case","1"]])}`,code:R`def factorial(n):
    if n <= 1:                 # base case
        return 1
    return n * factorial(n - 1)   # smaller problem

print(factorial(3), factorial(10))

def count_down(n):
    if n == 0:
        print("liftoff")
        return
    print(n)
    count_down(n - 1)
count_down(3)`,run:true}],
pit:["No base case, or a call that doesn't get smaller: RecursionError.","Recomputing the same calls again and again (naive Fibonacci): add memoisation with <code>@cache</code>.","Very deep recursion (about 1,000+ levels in Python): use a loop and your own stack."],
chk:[{k:"val",q:`What does <code>f(4)</code> return?<pre><code>def f(n):
    if n == 0:
        return 0
    return n + f(n - 1)</code></pre>`,a:"10",why:"4 + 3 + 2 + 1 + 0 = 10."},
{k:"val",q:`How many times is <code>g</code> called in total for <code>g(3)</code>, counting the first call?<pre><code>def g(n):
    if n == 0:
        return
    g(n - 1)</code></pre>`,a:"4",why:"g(3), g(2), g(1), g(0): four calls."}]});

MORE({id:"py.files",
obj:["Read and write text files safely with <code>with open(...)</code>","Convert between Python objects and JSON","Read CSV rows as dicts and total a column"],
lead:`<p>Programs need to remember things after they stop, and files are the simplest way. <code>with open(path) as f:</code> opens the file and <b>closes it for you</b> when the block ends, even if something goes wrong in the middle.</p>
<p>Two text formats cover most data you'll meet: <b>JSON</b> (nested dicts and lists, the language of web APIs) and <b>CSV</b> (rows and columns, the language of spreadsheets). Python's <code>json</code> and <code>csv</code> modules turn them into ordinary dicts and lists.</p>`,
ex0:[{t:"A JSON round trip",h:`${tr(["Step","Code","Result type"],[["Python → text","json.dumps(obj)","str"],["text → Python","json.loads(text)","dict / list"],["file write","json.dump(obj, f)","file on disk"],["file read","json.load(f)","dict / list"]])}`,code:R`import json, io, csv
order = {"id": 7, "items": ["tea", "cake"], "paid": True}
text = json.dumps(order)
print(text)                          # true, not True, in JSON
back = json.loads(text)
print(back == order, back["items"][1])

rows = io.StringIO("name,amount\nana,3\nbo,4\n")   # stands in for a CSV file
print(sum(int(r["amount"]) for r in csv.DictReader(rows)))`,run:true}],
pit:["Opening with mode <code>\"w\"</code> erases the file first; use <code>\"a\"</code> to append.","CSV values are always strings: convert with <code>int()</code> or <code>float()</code>.","Forgetting <code>encoding=\"utf-8\"</code>, so accented text breaks on some computers."],
chk:[{k:"out",q:`What does <code>print(json.dumps({"ok": True, "n": None}))</code> print?`,a:`{"ok": true, "n": null}`,why:"JSON spells them true and null, and always uses double quotes."},
{k:"pick",q:"Which mode adds to the end of an existing file?",o:["\"w\"","\"a\"","\"r\""],a:1,why:"\"a\" appends; \"w\" starts the file over."}]});

MORE({id:"py.venv",
obj:["Explain why each project gets its own virtual environment","Create, activate and install into a venv","Read a requirement like <code>requests>=2.31,<3</code>"],
lead:`<p>Two projects on your laptop might need different versions of the same library. Installed globally, they'd fight. A <b>virtual environment</b> is a private folder of packages for one project, so each project gets exactly the versions it needs.</p>
<p>The habit is three commands: create (<code>python -m venv .venv</code>), activate, then <code>pip install</code>. Record what you installed (<code>requirements.txt</code> or <code>pyproject.toml</code>) so a teammate, or a server, can rebuild the same environment.</p>`,
ex0:[{t:"Reading version requirements",h:`${tr(["Requirement","Means","2.31.0 ok?"],[["requests==2.31.0","exactly that version","yes"],["requests>=2.31","2.31 or newer","yes"],["requests>=2,<3","any 2.x","yes"],["requests~=2.30","2.30 up to (not incl.) 3.0","yes"]])}`,code:R`def parse_version(v):
    return tuple(int(x) for x in v.split("."))

print(parse_version("2.31.0") >= parse_version("2.31"))   # True
print(parse_version("10.0") > parse_version("9.9"))       # True: compare numbers, not text
print("10.0" > "9.9")                                      # False: text comparison is wrong`,run:true}],
pit:["Installing packages globally with <code>sudo pip</code>: use a venv.","Committing the <code>.venv</code> folder to Git: commit the requirements file instead.","Comparing versions as strings: <code>\"10.0\" < \"9.9\"</code> as text."],
chk:[{k:"pick",q:"What should you commit to Git so others can rebuild your environment?",o:["The whole <code>.venv</code> folder with its packages","<code>requirements.txt</code> or <code>pyproject.toml</code>","The <code>activate</code> script from <code>.venv/bin</code>"],a:1,why:"The file lists the packages; the venv itself is rebuilt from it on each machine."},
{k:"out",q:`What does <code>print((1, 10) > (1, 9))</code> print?`,a:"True",why:"Tuples compare item by item as numbers: 10 > 9."}]});

MORE({id:"py.classes",
obj:["Write a class with <code>__init__</code>, attributes and methods","Explain what <code>self</code> is","Add a readable <code>__repr__</code> and a property"],
lead:`<p>A class is a <b>blueprint</b>; each object made from it is one house built from that blueprint. The blueprint says what every house has (attributes: <code>owner</code>, <code>balance</code>) and what it can do (methods: <code>deposit</code>).</p>
<p><code>self</code> is "this particular object". When you write <code>acc.deposit(50)</code>, Python calls <code>Account.deposit(acc, 50)</code>, so inside the method <code>self</code> is <code>acc</code>. That's how one blueprint serves many objects without mixing up their data.</p>`,
ex0:[{t:"Two objects, one class, traced",h:`${tr(["Line","a.balance","b.balance"],[["a = Account(\"Ana\")","0","-"],["b = Account(\"Bo\", 10)","0","10"],["a.deposit(5)","5","10"],["b.deposit(1)","5","11"]])}`,code:R`class Account:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance
    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("amount must be positive")
        self.balance += amount
    def __repr__(self):
        return f"Account({self.owner!r}, {self.balance})"

a = Account("Ana"); b = Account("Bo", 10)
a.deposit(5); b.deposit(1)
print(a, b)`,run:true}],
pit:["Forgetting <code>self</code> as the first parameter of a method.","Writing <code>balance = 0</code> instead of <code>self.balance = 0</code> in <code>__init__</code>: it's a local variable that disappears.","Putting a mutable list as a class attribute, so all objects share one list."],
chk:[{k:"out",q:`What does this print?<pre><code>class C:
    def __init__(self):
        self.n = 0
    def inc(self):
        self.n += 1
        return self
c = C()
print(c.inc().inc().n)</code></pre>`,a:"2",why:"inc returns the same object, so the calls chain and n goes 0 → 1 → 2."},
{k:"pick",q:"In <code>acc.deposit(5)</code>, what is <code>self</code> inside deposit?",o:["The class Account","The object acc","The number 5"],a:1,why:"Python passes the object before the dot as the first argument."}]});
// More interview questions, so every lesson has at least four.
MORE({id:"py.start",q:[{q:"Does it matter in which order you define your functions in a Python file?",a:R`<p>Usually not. What counts is when you call them: the <code>def</code> has to run before the call. Python goes through the file from top to bottom. At a <code>def</code> it creates the function, but it doesn't run the body yet. It looks up the names in the body only when somebody calls the function.</p>
<pre><code class="py">def main():
    greet()

def greet():
    print("Hello")

main()   # prints Hello</code></pre>
<p>Here <code>main</code> uses <code>greet</code>, which comes further down. That works, because both exist when the last line runs. Move <code>main()</code> up between the two functions, and you get <code>NameError: name 'greet' is not defined</code>. That's why many files define everything first and start the program in the last line.</p>`,f:[["Your file contains only a function, and nothing appears when you run it. Is something broken?","No. The <code>def</code> creates the function, but nobody calls it. Add a call such as <code>print(add(2, 3))</code>, and you'll see the result."],["What if two functions have the same name?","Then the order matters after all: the second <code>def</code> replaces the first, and Python doesn't complain. That happens easily when you copy a function and forget to rename the copy. So if a function seems to ignore your changes, look for a second one with the same name further down."]]}]});
MORE({id:"py.control",q:[{q:"What changes if you write <code>if</code> instead of <code>elif</code> in a chain of conditions?",a:R`<p>Each <code>if</code> is a new question, so several blocks can run. In a chain of <code>if</code> and <code>elif</code>, Python stops at the first condition that is true, so at most one block runs.</p>
<pre><code class="py">if score &gt;= 90:
    grade = "A"
elif score &gt;= 60:
    grade = "pass"</code></pre>
<p>A score of 95 gets an A, and the second check is skipped. Write <code>if</code> instead of <code>elif</code>, and it's checked too. 95 is also at least 60, so "pass" replaces the A. Nothing crashes, but the result is wrong.</p>
<p>So use <code>elif</code> when only one of the blocks may run, as with grades. Use separate <code>if</code>s when several things can be true at once and each needs its own answer. A password check, for example, should report "too short" <b>and</b> "no digit", not only the first problem.</p>`,f:[["Every block ends with <code>return</code>. Does it still matter?","No. After a match the function has ended, so the later checks never run anyway. Then <code>if</code> and <code>elif</code> give the same result, and you can choose what reads better."],["To which <code>if</code> does an <code>else</code> belong?",R`Only to the last <code>if</code> above it that has the same indentation. For <code>x = 5</code> this code prints "positive" and "negative", because 5 isn't 0:<pre><code class="py">if x &gt; 0:
    print("positive")
if x == 0:
    print("zero")
else:
    print("negative")</code></pre>`]]}]});
MORE({id:"py.strings",q:[{q:"Two strings look the same on the screen, but <code>==</code> says <code>False</code>. How do you find the difference?",a:R`<p>I print them with <code>repr()</code>, because <code>print</code> hides what I'm looking for. <code>print(name)</code> shows Ada, but <code>print(repr(name))</code> shows <code>'Ada\n'</code>: there's a line break at the end. Lines from a file often have one, and <code>strip()</code> takes it off. A non-breaking space, for example from a web page, shows up as <code>\xa0</code>.</p>
<p>If both still look the same, I compare the lengths. An é can be one character, or an e and an accent, which makes two. <code>unicodedata.normalize("NFC", s)</code> gives both the same form. If the lengths are equal too, I look at the codes with <code>[ord(ch) for ch in name]</code>. The Cyrillic а looks exactly like the Latin a, but it's another character.</p>
<p>Once I know the reason, I clean the text in one place, where it comes into the program, and not before every comparison.</p>`,f:[["You call <code>name.strip()</code>, but the next line still prints the spaces. Why?","A string can't change, so <code>strip()</code> gives you a new one, and you threw it away. Write <code>name = name.strip()</code>. A list is different: <code>names.sort()</code> changes the list itself."],["How do you compare two names if capital letters shouldn't matter?",R`Compare <code>a.casefold() == b.casefold()</code>. It works like <code>lower()</code>, but it also knows special cases: the German "Straße" and "STRASSE" are equal then. With <code>lower()</code> they aren't.`]]}]});
MORE({id:"py.comprehension",q:[{q:"You make a generator expression from a list, and then append to that list. Does the generator see the new item?",a:R`<p>Yes, as long as you haven't read it to the end. A generator expression doesn't copy the list. It only remembers which list to read, and it fetches each value at the moment you ask for it.</p>
<p>Take <code>nums = [1, 2, 3]</code> and <code>gen = (x * 2 for x in nums)</code>. After <code>nums.append(4)</code>, <code>list(gen)</code> gives <code>[2, 4, 6, 8]</code>. A list comprehension in the same place has done its work before the append, so it stays <code>[2, 4, 6]</code>.</p>
<p>So a generator is a plan, and a list is a result. Reading late saves memory, but the data can change in between. If you need the values as they are <b>now</b>, build the list.</p>`,f:[["Where does this cause a bug in real code?","A function opens a file with <code>with</code> and returns <code>(line.strip() for line in f)</code>. When the caller starts to read, the file is closed already, and Python raises a <code>ValueError</code>. Build a list inside the <code>with</code> block instead, or <code>yield</code> the lines from there."],["What if you write <code>nums = [9]</code> instead of appending?","Then you still get <code>[2, 4, 6]</code>. The generator holds on to the old list. You only made the name <code>nums</code> point to another one, and that doesn't change the old list."]]}]});
MORE({id:"py.errors",q:[{q:"When should you raise an exception instead of returning None?",a:`<p>Raise when the caller can't sensibly continue or would easily miss the problem: invalid arguments, a missing file, a broken invariant. Return None (or a default) when "nothing found" is a normal, expected outcome, like a lookup with no match. Exceptions can't be silently ignored; a None can.</p>`},{q:"What do else and finally do in a try statement?",a:`<p><code>else</code> runs only if the try block raised nothing; it keeps the "success" code out of the try so you don't catch errors from it by accident. <code>finally</code> always runs, error or not, and is used for clean-up like closing files (though <code>with</code> usually handles that for you).</p>`}]});
MORE({id:"py.sorting",q:[{q:"Some prices in a list are <code>None</code>, and <code>sorted()</code> crashes. How do you sort the list with the missing prices at the end?",a:R`<p>With a tuple as the key: <code>sorted(prices, key=lambda p: (p is None, p))</code>.</p>
<p>The crash comes from comparing. Python has no rule that says whether <code>None</code> is smaller than 5, so it raises a <code>TypeError</code>. In the tuple, the first part is <code>False</code> for a real price and <code>True</code> for a missing one, and <code>False</code> comes before <code>True</code>. So the first part already decides between a price and a <code>None</code>. The second part only decides between two real prices. <code>[5, None, 3]</code> becomes <code>[3, 5, None]</code>.</p>
<p>What I wouldn't do is count a missing price as 0. That doesn't crash either, but then the missing ones look like the cheapest products. And if nobody needs them, I filter them out before the sort.</p>`,f:[["How do you get the highest price first, and the missing ones still at the end?","<code>sorted(prices, key=lambda p: (p is not None, p), reverse=True)</code>. <code>reverse</code> turns both parts round, so you have to turn the first part round as well. A minus in front of <code>p</code> would crash, because <code>None</code> isn't a number."],["Two prices are missing. Doesn't Python have to compare <code>None</code> with <code>None</code> then?",R`It only asks whether they're equal, and they are. Python asks "which one is smaller?" at the first place where two tuples differ, and these two don't differ anywhere. So nothing crashes, and both stand at the end.`]]}]});
MORE({id:"py.collections",q:[{q:"Your heap holds <code>(priority, task)</code> tuples. It works for weeks, then it crashes with a <code>TypeError</code>. What happened, and how do you fix it?",a:R`<p>Two tasks with the same priority were compared for the first time. Python compares tuples from left to right. As long as the priorities differ, the first part decides, and nobody looks at the task. When they're equal, Python goes on to the second part. If the tasks are dicts, it has to ask whether one dict is smaller than another, and that's a <code>TypeError</code>. Objects of your own class fail too, unless you've defined how to compare them.</p>
<p>The fix is a running number in the middle: <code>heappush(h, (priority, next(counter), task))</code>, with <code>counter = itertools.count()</code>. No two numbers are equal, so the comparison never reaches the task. And tasks with the same priority now come out in the order in which they went in.</p>
<p>The bug is easy to miss: a test in which all priorities differ never finds it. So I always test a tie.</p>`,f:[["The tasks are strings, so nothing crashes. Is everything fine then?",R`Not if the order of arrival matters. Tasks with the same priority then come out in alphabetical order, so "audit" is served before "report", even if it came later. The running number fixes that too.`],["What does the tuple look like if the highest priority should come first?","<code>(-priority, next(counter), task)</code>. Only the priority gets the minus. The counter still grows, so among equal priorities the oldest task comes out first."]]}]});
MORE({id:"py.recursion",q:[{q:"What is memoisation and when does it help a recursive function?",a:`<p>Memoisation stores the result for each input so a repeated call returns it straight away. It helps when the recursion solves the same sub-problem many times, like naive Fibonacci, which drops from exponential to O(n) with <code>@functools.cache</code>. It doesn't help when every call is on a different input.</p>`}]});
MORE({id:"py.files",q:[{q:"You need the last ten lines of an 80 GB log file. How do you get them without reading the whole file?",a:R`<p>I start at the end. A program can jump to any byte of a file. So I go to the last 4,096 bytes, read them and count the line breaks. If there aren't enough, I add the block before it. With lines of about 100 characters, one block is enough: one jump and one small read, whether the file has 80 MB or 80 GB. From the front, a drive that reads 500 MB a second would need 160 seconds.</p>
<p>The trap is the first line in my block: it's usually cut in half. So I only take it if a line break stands in front of it. And a short file may have fewer than ten lines, so I stop at its first byte.</p>
<p>For a small file, I'd write <code>deque(f, maxlen=10)</code>. It reads everything, but keeps only ten lines.</p>`,f:[[R`Why do you open the file with <code>"rb"</code> for that?`,"Because I jump to a byte, not to a letter. In UTF-8, an é usually takes two bytes, and I could land right between them. In text mode, Python doesn't even let me jump back from the end. So I cut the bytes into lines first, and turn only whole lines into text. That's safe: in UTF-8, the byte of a line break never appears inside another character."],["Somebody also wants to see each new line as soon as it's written. What do you add?","I stay at the end and try to read on again and again, with a short pause in between. There are two traps. The last line may be only half written, so I wait for its line break. And at night, the program may begin a new file with the same name. I have to notice that and open the new one. On the command line, <code>tail -F</code> does it, <code>tail -f</code> doesn't."]]}]});
MORE({id:"py.venv",q:[{q:"Two packages in the same project need different versions of one library. What do you do?",a:R`<p>I look for versions of the two packages that agree, because an environment can hold only one version of a library. A second virtual environment doesn't help as long as both packages run in the same program.</p>
<p>Say package A needs <code>urllib3&lt;2</code>, and package B needs <code>urllib3&gt;=2</code>. I try three things, in this order:</p>
<ul><li>A newer A that accepts version 2. Often the package with the old limit is the one to update.</li>
<li>An older B that still works with version 1, until A is ready.</li>
<li>If nothing fits, I replace one of the two, or run it as a separate program with its own environment.</li></ul>
<p><code>pip install --no-deps</code> isn't a way out. The installation works, but the program can crash later, when it calls something that isn't there.</p>`,f:[["You install A and then B, and pip prints a conflict but finishes. Is everything fine?","No: pip has put in the version that B wants, so A may crash now. <code>pip check</code> lists such conflicts. Name both packages in one command, and pip looks for versions that agree, or stops if there are none."],["How do you find out which package needs the library at all?",R`<code>pip show urllib3</code> lists them after "Required-by". If the installation stops, the error message also names the packages and the versions they ask for.`]]}]});
MORE({id:"py.classes",q:[{q:"An order has items and a total. Do you store the total, or make it a property?",a:`<p>I make it a property, because the total follows from the items: <code>@property def total(self): return sum(i.price for i in self.items)</code>. The caller reads <code>order.total</code> like an attribute, without brackets, and it can never be out of date. If I store it, every method that changes the items has to update it too, and one day somebody forgets.</p><p>The price is that Python adds everything up again at each read. That doesn't matter for ten items. If it were slow and read often, I'd store the result, and clear it in the one or two methods that change the items.</p>`,f:[["What happens on <code>order.total = 5</code>?","An <code>AttributeError</code>, because the property has no setter. That's what I want here: the total should only change through the items."]]}]});
}
