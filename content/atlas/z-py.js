// Python from zero, in the lesson layout: the opening problem (hook), Test yourself
// (multiple choice mixed with "what does this print?" and code questions), the Learn exercise (exr),
// summary and glossary, and the best video found for each lesson (vbest) with more from the same teacher.
var TEACH = Object.assign(typeof TEACH !== "undefined" ? TEACH : {}, {
  "CS50": { w: "Harvard's CS50 courses, taught by David J. Malan, are among the most respected free introductions to programming anywhere.",
    l: [["CS50's Introduction to Programming with Python", "https://cs50.harvard.edu/python/", "the whole free course: lectures, notes and problem sets"],
        ["CS50P lecture 0 notes", "https://cs50.harvard.edu/python/notes/0/", "functions and variables, written up with every example"]] },
  "Reducible": { w: "carefully animated computer-science explainers in the style of 3Blue1Brown, focused on building real intuition for algorithms.",
    l: [["Reducible on YouTube", "https://www.youtube.com/@Reducible", "more visual explainers on recursion, graphs and algorithms"]] },
  "NeetCode": { w: "Navdeep Singh, a former Google engineer whose free roadmap and video solutions are among the most used interview resources.",
    l: [["The NeetCode roadmap", "https://neetcode.io/roadmap", "problems grouped by pattern, in the order to learn them"]] },
});
{
MORE({id:"py.start",
hook:{s:`<p>You're asked to write a function that greets someone, so you write <code>def greet(name): print("Hello, " + name)</code>. When you run it, "Hello, Ana" appears on the screen, exactly right. Yet every test fails with <code>got None</code>.</p>`,
 q:`If the right text appears on the screen, why do the tests say your function gave back nothing?`,
 a:`what a program is, how Python runs your file from top to bottom, and the difference between showing a value (<code>print</code>) and handing it back (<code>return</code>), which is what every interview problem expects.`},
mcq:[["A test calls <code>f(3)</code> and gets <code>None</code>. What's the most likely cause?",["The function prints the answer instead of returning it","The function is defined below the line that calls it","The function was written for text but gets a number"],0,"A function with no <code>return</code> gives back None. Printing shows text on the screen but hands nothing back to the caller."],
 ["How does Python run your file?",["Functions first, then all other lines","From top to bottom, one statement at a time","From the function named main, if there is one"],1,"The interpreter executes statements in order. A function's body runs only when the function is called."],
 ["What does indentation do in Python?",["It makes the code easier to read, but changes nothing","It decides which lines belong to a block of code","It tells Python in which order the lines have to run"],1,"Python uses indentation (4 spaces by convention) as grammar. The lines indented under a <code>def</code>, <code>if</code> or <code>for</code> are its body."],
 ["Which of these is a syntax error, found before anything runs?",["Forgetting the colon in <code>def greet(name)</code>","Dividing a number by zero","Using a variable name with a spelling mistake"],0,"Syntax errors break the grammar, so Python refuses to start. Division by zero and unknown names are runtime errors: they happen only when that line runs."],
 {k:"out",code:R`x = 2
x = x + 3
print(x * 2)
print(2 + 3 * 4, (2 + 3) * 4)`,a:"10\n14 20",why:"Line 2 moves x from 2 to 5, so the first print shows 10. Multiplication happens before addition, like in maths, unless brackets say otherwise."},
 {k:"out",code:R`def shout(word):
    print(word.upper())

def loud(word):
    return word.upper()

a = shout("hi")
b = loud("yo")
print(a, b)`,a:"HI\nNone YO",why:"<code>shout</code> prints HI while it runs but returns nothing, so <code>a</code> is None. <code>loud</code> returns the text, so <code>b</code> holds YO. Tests check what is returned."},
 {k:"val",q:"What does <code>clock(3725)</code> return?",code:R`def clock(seconds):
    h = seconds // 3600
    m = seconds % 3600 // 60
    s = seconds % 60
    return f"{h}:{m:02d}:{s:02d}"

answer = clock(3725)`,a:["1:02:05"],ev:"answer",why:"3725 seconds is 1 hour (3600) with 125 left over: 2 minutes and 5 seconds. <code>:02d</code> pads to two digits."},
 {k:"pick",q:"What happens when this file runs?",code:R`print("start")
total = 10
print(totl + 1)
print("end")`,o:["Nothing prints: Python finds the mistake first","\"start\" is printed, then a NameError on line 3","\"start\" and \"end\" are both printed"],a:1,why:"The misspelling is only discovered when line 3 runs, so line 1 has already printed. The error stops the program, so \"end\" never appears. Read the last line of the error message first: it names the problem. The line above it shows where."}],
sum:`<p>A program is a list of exact instructions, and Python runs them <b>top to bottom</b>, one statement at a time. Values (numbers, text) get <b>names</b> (variables); <b>indentation</b> marks which lines belong to a block; <code>#</code> starts a comment. A <b>function</b> packages steps you can reuse: it takes inputs (parameters) and hands back a result with <code>return</code>.</p><p><code>print</code> only shows text on the screen; <code>return</code> gives the value back to whoever called the function, which is what tests and interviewers check. When something goes wrong, read the error's last line first: it names the kind of error and says what was wrong. The line above it says where. Syntax errors stop the program before it starts; runtime errors happen when the faulty line runs.</p>`,
gl:[["program","A list of instructions the computer follows in order."],["interpreter","The program that reads your Python and runs it, statement by statement."],["variable","A name that refers to a value."],["function","A named, reusable block of code with inputs (parameters) and an output (return value)."],["return value","What a function hands back to its caller; None if it has no <code>return</code>."],["syntax error","Code that breaks Python's grammar, reported before anything runs."],["runtime error","An error that happens while a line runs, such as NameError or ZeroDivisionError."]],
exr:"xa12",
vbest:{y:"JP7ITIXGpHk",t:"CS50P - Lecture 0 - Functions, Variables",c:"CS50",m:"1:45:38"},
vmore:[["CS50P lecture 0 notes","https://cs50.harvard.edu/python/notes/0/","the same lecture as written notes, to look things up quickly"],["CS50's Introduction to Programming with Python","https://cs50.harvard.edu/python/","the full free course, with problem sets that check your code"]]});

MORE({id:"py.vars",
hook:{s:`<p>An app splits a bill of 7 pounds between 2 friends and shows that each owes 3.5. The "whole pounds each" screen shows 3 and "left over" shows 1. Then a discount check adds 0.1 + 0.2, compares the result with 0.3, and decides they're different.</p>`,
 q:`Why does Python give three kinds of answer for division, and why isn't 0.1 + 0.2 equal to 0.3?`,
 a:`how variables name values, the core types (int, float, str, bool, None), and the operators, especially <code>/</code>, <code>//</code> and <code>%</code>, along with the float surprises to watch out for.`},
mcq:[["What is <code>7 / 2</code> in Python?",["3","3.5","4"],1,"<code>/</code> always gives a float. Use <code>//</code> for whole-number (floor) division: <code>7 // 2</code> is 3."],
 ["What is <code>-7 // 2</code>?",["-3","-4","-3.5"],1,"<code>//</code> rounds down towards minus infinity, not towards zero. So −3.5 becomes −4."],
 ["How should you check whether two floats are equal?",["With <code>a == b</code>, as for whole numbers","With <code>math.isclose(a, b)</code>","With <code>int(a) == int(b)</code>"],1,"Floats are stored in binary, so 0.1 + 0.2 is 0.30000000000000004. Compare with a tolerance: use <code>math.isclose</code>, or check that the difference is tiny."],
 ["You write <code>x = 5</code> and then <code>x = \"five\"</code>. What happens?",["TypeError: x was created as an int","It works: x now refers to a string","It works, but x still holds 5"],1,"Python is dynamically typed: values have types, names don't. A name can be moved to a value of any type."],
 {k:"out",code:R`a = 5
b = a
a = 9
print(b)
a, b = b, a
print(a, b)`,a:"5\n5 9",why:"<code>b = a</code> points b at the value 5; moving the name a to 9 doesn't move b. Then the swap exchanges them in one step: a becomes 5 and b becomes 9."},
 {k:"out",code:R`print(17 // 5, 17 % 5, divmod(17, 5))
print(-7 // 2, -7 % 2)
print(True + True, 2 ** 10)`,a:"3 2 (3, 2)\n-4 1\n2 1024",why:"17 = 3 × 5 + 2, and <code>divmod</code> returns both parts. −7 // 2 floors to −4, which leaves a remainder of 1. True counts as 1 in arithmetic, and <code>**</code> is power."},
 {k:"val",q:"What is <code>answer</code>?",code:R`n = 4096
digits = []
while n > 0:
    digits.append(n % 10)
    n //= 10
answer = digits`,a:["[6, 9, 0, 4]","6, 9, 0, 4"],ev:"answer",why:"<code>n % 10</code> takes the last digit and <code>n //= 10</code> removes it, so the digits come out from right to left: 6, 9, 0, 4."},
 {k:"pick",q:"Which line raises a TypeError?",code:R`age = 30
name = "Ana"
line = name + " is " + age
print(line)`,o:["line 1","line 2","line 3","line 4"],a:2,why:"You can't add a str and an int. Convert first (<code>str(age)</code>) or use an f-string: <code>f\"{name} is {age}\"</code>."}],
sum:`<p>A <b>variable</b> is a name that points at a value; assignment moves the name, and the value keeps its own type. The core types are <b>int</b> (whole numbers of any size), <b>float</b> (decimals, stored approximately), <b>str</b> (text), <b>bool</b> (True/False, which act as 1 and 0) and <b>None</b> (no value). Names can be swapped in one step: <code>a, b = b, a</code>.</p><p>Division has three faces: <code>/</code> always gives a float, <code>//</code> floors (−7 // 2 is −4), and <code>%</code> gives the remainder. <code>n % 10</code> and <code>n // 10</code> peel digits off a number, a trick that appears in many problems. Never compare floats with <code>==</code>, and don't mix strings and numbers without converting.</p>`,
gl:[["int","A whole number; Python ints have no size limit."],["float","A decimal number stored in binary, so some values are approximate."],["str","Text; immutable (it can't be changed in place)."],["bool","True or False; they behave like 1 and 0 in arithmetic."],["None","The value meaning \"nothing here\"."],["floor division (//)","Division rounded down to a whole number."],["modulo (%)","The remainder after division."],["dynamic typing","Names have no fixed type; the value they point at does."]],
exr:"xa13",
vbest:{y:"khKv-8q7YmY",t:"Python Tutorial for Beginners 3: Integers and Floats - Working with Numeric Data",c:"Corey Schafer",m:"11:55"},
vmore:[["Python Tutorial for Beginners 2: Strings","https://www.youtube.com/watch?v=k9TUPpGqYTo","the text type, from the same series"],["CS50P lecture 0 notes","https://cs50.harvard.edu/python/notes/0/","variables, ints, floats and strings written up, with examples"]]});

MORE({id:"py.control",
hook:{s:`<p>A grading function checks <code>if score &gt;= 60: grade = "pass"</code> first and <code>elif score &gt;= 90: grade = "A"</code> second. A student who scored 97 gets "pass". In another file, <code>if day == "Sat" or "Sun":</code> decides that every day of the week is the weekend.</p>`,
 q:`Why do these conditions misbehave, when each line looks reasonable on its own?`,
 a:`how if / elif / else picks exactly one branch, why the order of the checks matters, how <code>and</code>, <code>or</code> and <code>not</code> combine (and short-circuit), and how to write clear guard clauses.`},
mcq:[["Which condition is True for <b>every</b> value of x?",["<code>x == 1 or 2</code>","<code>x == 1 or x == 2</code>","<code>x in (1, 2)</code>"],0,"<code>or 2</code> is checked on its own, and 2 counts as true, so the whole condition is always true."],
 ["How many branches of an if / elif / else chain can run?",["Every branch whose condition is true","Exactly one: the first true one, or else","At least two"],1,"Python checks top to bottom and runs only the first branch whose condition is true; <code>else</code> runs if none were."],
 ["Why is <code>if node and node.val &gt; 0:</code> safe when node can be None?",["<code>and</code> stops at a false left side, so <code>node.val</code> isn't read","An error inside an <code>if</code> condition counts as false","Reading <code>None.val</code> gives None, and <code>None &gt; 0</code> counts as False"],0,"<code>and</code> short-circuits: it stops at the first false value. That's why the guard goes first."],
 ["Which values count as false in an <code>if</code>?",["0, \"\", [], None","Only False","Every negative number"],0,"Zero, empty strings and containers, None and False are all falsy. So <code>if not items:</code> checks for an empty list."],
 {k:"out",code:R`def label(score):
    if score >= 60:
        return "pass"
    elif score >= 90:
        return "A"
    return "fail"

print(label(97), label(59))`,a:"pass fail",why:"97 ≥ 60 is true, so the first branch wins and the <code>&gt;= 90</code> check never runs. Put the narrower condition first."},
 {k:"out",code:R`items = []
print("empty" if not items else "has items")
name = "" or "guest"
print(name, 0 < 5 <= 5, 3 < 2 < 10)`,a:"empty\nguest True False",why:"An empty list is falsy. <code>\"\" or \"guest\"</code> gives the first truthy value. Chained comparisons mean <code>0 &lt; 5 and 5 &lt;= 5</code> (true) and <code>3 &lt; 2 and 2 &lt; 10</code> (false)."},
 {k:"val",q:"What does <code>tax(50000)</code> return?",code:R`BANDS = [(0, 10000, 0.0), (10000, 40000, 0.2), (40000, 100000, 0.4)]

def tax(income):
    total = 0
    for low, high, rate in BANDS:
        if income > low:
            total += (min(income, high) - low) * rate
    return round(total, 2)

answer = tax(50000)`,a:["10000.0","10000"],ev:"answer",why:"Only the part inside each band is taxed at its rate: 10,000 × 0 + 30,000 × 0.2 + 10,000 × 0.4 = 0 + 6,000 + 4,000."},
 {k:"pick",q:"Which year does this function get wrong?",code:R`def is_leap(year):
    if year % 4 == 0:
        return True
    elif year % 100 == 0:
        return False
    elif year % 400 == 0:
        return True
    return False`,o:["2024","1900","2000","2023"],a:1,why:"1900 is divisible by 4, so the first branch returns True before the century rule is checked. 1900 wasn't a leap year. Check the most specific rule (400) first, then 100, then 4."}],
sum:`<p><code>if</code> / <code>elif</code> / <code>else</code> checks conditions from top to bottom and runs <b>only the first</b> true branch. So order matters: put narrow conditions before broad ones, and handle edge cases first with a <b>guard clause</b> (<code>if not nums: return 0</code>). Indentation decides which lines belong to each branch.</p><p>Combine conditions with <code>and</code>, <code>or</code> and <code>not</code>; they <b>short-circuit</b>, which makes <code>node and node.val</code> safe. Remember truthiness (0, empty and None are false), chained comparisons (<code>0 &lt;= i &lt; n</code>), the one-line form <code>a if cond else b</code>, and the classic trap <code>x == 1 or 2</code>.</p>`,
gl:[["condition","An expression that is true or false, checked by if or while."],["branch","One block of an if / elif / else chain."],["guard clause","An early return that handles an edge case before the main logic."],["short-circuit","Stopping the evaluation of <code>and</code> / <code>or</code> as soon as the answer is known."],["truthy / falsy","Whether a value counts as true or false in a condition."],["chained comparison","A comparison like <code>0 &lt;= i &lt; n</code>, meaning both parts hold."]],
exr:"xa14",
vbest:{y:"DZwmZ8Usvnk",t:"Python Tutorial for Beginners 6: Conditionals and Booleans - If, Else, and Elif Statements",c:"Corey Schafer",m:"16:28"},
vmore:[["CS50P lecture 1 notes: conditionals","https://cs50.harvard.edu/python/notes/1/","if, elif, else, and, or and match, written up with examples"]]});

MORE({id:"py.loops",
hook:{s:`<p>You need the total of 1 to 10, so you write <code>for i in range(1, 10)</code>, and the answer comes out as 45 instead of 55. Then you remove the odd numbers from a list while looping over it, and some odd numbers survive. Neither loop raised an error.</p>`,
 q:`How do you write loops that visit exactly what you mean, and stop when you mean them to?`,
 a:`for loops over lists and ranges, while loops that run until a condition changes, the helpers <code>enumerate</code> and <code>zip</code>, <code>break</code> and <code>continue</code>, and how to trace a loop by hand to catch off-by-one errors.`},
mcq:[["What does <code>range(1, 10)</code> give?",["1 to 10","1 to 9","0 to 9"],1,"The stop value is excluded. Use <code>range(1, 11)</code>, or <code>range(1, n + 1)</code>, to include the end."],
 ["You need both the index and the value of each item. Which loop?",["<code>for i, x in range(len(nums))</code>","<code>for i, x in enumerate(nums)</code>","<code>for i, x in nums.items()</code>"],1,"<code>enumerate</code> yields (index, item) pairs, which you unpack in the loop header."],
 ["Removing items from a list while looping over that same list…",["raises a RuntimeError when the size changes","can skip some items, without any error","is safe, because the loop works on a copy"],1,"The loop's position moves on while the items shift left, so the item after each removed one is skipped. A dict would raise an error here, a list doesn't. Use <code>[x for x in nums if keep(x)]</code>."],
 ["What does <code>continue</code> do?",["Leaves the loop and goes on with the code after it","Skips the rest of this round and starts the next one","Starts the whole loop again from its first item"],1,"<code>break</code> leaves the loop completely; <code>continue</code> only skips the current round."],
 {k:"out",code:R`for x in [1, 2, 3, 4, 5]:
    if x == 2:
        continue
    if x == 4:
        break
    print(x, end=" ")
print()
print(list(range(2, 8, 2)), list(range(5, 0, -2)))`,a:"1 3\n[2, 4, 6] [5, 3, 1]",why:"2 is skipped by <code>continue</code> and the loop stops at 4, so only 1 and 3 print. Ranges stop before the stop value, counting up or down by the step."},
 {k:"out",code:R`nums = [1, 3, 5, 6]
for x in nums:
    if x % 2 == 1:
        nums.remove(x)
print(nums)`,a:"[3, 6]",why:"Removing 1 shifts 3 into position 0, but the loop moves on to position 1, which is now 5. So 3 is never checked. Build a new list instead of changing the one you're looping over."},
 {k:"val",q:"How many times does the loop body run? (That's the value of <code>count</code>.)",code:R`i = 0
count = 0
while i < 10:
    count += 1
    i += 3`,a:"4",ev:"count",why:"i goes 0, 3, 6, 9 (body runs each time), then 12, which fails the test. Four runs."},
 {k:"pick",q:"What is <code>pairs</code>?",code:R`names = ["ann", "bob", "cy"]
ages = [31, 25]
pairs = list(zip(names, ages))`,o:["<code>[('ann', 31), ('bob', 25)]</code>","<code>[('ann', 31), ('bob', 25), ('cy', None)]</code>","An error, because the lists have different lengths"],a:0,why:"<code>zip</code> stops at the shorter sequence, quietly dropping \"cy\". Use <code>itertools.zip_longest</code> if you need every item."}],
sum:`<p>A <code>for</code> loop visits each item of a sequence; <code>range(start, stop, step)</code> produces numbers and always <b>stops before</b> <code>stop</code>. <code>enumerate</code> gives index and item together, <code>zip</code> walks several sequences side by side (stopping at the shortest), and <code>reversed</code> goes backwards. A <code>while</code> loop repeats until its condition is false, so something inside it must make progress.</p><p><code>break</code> leaves a loop and <code>continue</code> skips to the next round. Don't add or remove items from a list you're looping over; build a new one. When a loop gives the wrong answer, trace it by hand with a small table of values: most loop bugs are off-by-one errors at the start or end.</p>`,
gl:[["iteration","One pass through a loop's body."],["range","A sequence of numbers from start up to (not including) stop, by step."],["enumerate","A helper that yields (index, item) pairs."],["zip","A helper that pairs items from several sequences, stopping at the shortest."],["break / continue","Leave the loop entirely / skip to the next iteration."],["off-by-one error","A loop that runs one time too many or too few."],["infinite loop","A while loop whose condition never becomes false."]],
exr:"xa15",
vbest:{y:"6iF8Xb7Z3wQ",t:"Python Tutorial for Beginners 7: Loops and Iterations - For/While Loops",c:"Corey Schafer",m:"10:14"},
vmore:[["CS50P lecture 2 notes: loops","https://cs50.harvard.edu/python/notes/2/","for, while, range, break and continue, written up with exercises"]]});

MORE({id:"py.functions",
hook:{s:`<p>A helper <code>def add_tag(tag, tags=[])</code> appends a tag and returns the list. The first call returns <code>['urgent']</code>. The second call, for a completely different ticket, returns <code>['urgent', 'billing']</code>. Nobody passed the first list in.</p>`,
 q:`Where did the first ticket's tag come from?`,
 a:`how functions take parameters and return values, how defaults and keyword arguments work (and why a mutable default is shared between calls), where names live (scope), and how functions can be passed around and returned like any other value.`},
mcq:[["What does a function without a <code>return</code> statement give back?",["0","None","An error"],1,"Every call returns something; without <code>return</code> it's None."],
 ["Why write <code>def f(items=None)</code> rather than <code>def f(items=[])</code>?",["A new list would be built for every call, which is slow","The same default list would be shared by every call","Python doesn't accept a list as a default value"],1,"Defaults are evaluated once, when <code>def</code> runs. Use None as a marker and make a new list inside the function."],
 ["In <code>def total(*nums, scale=1)</code>, what is <code>nums</code> inside the function?",["A dict from argument names to their values","A tuple of the positional arguments","The first of the positional arguments"],1,"<code>*nums</code> collects any number of positional arguments into a tuple (<code>**</code> would collect named ones into a dict). Because <code>scale</code> comes after it, it can only be passed by keyword."],
 ["In which order does Python look up a name used inside a function?",["Built-in, Global, Enclosing, Local","Local, Enclosing, Global, Built-in","Local, Global, Enclosing, Built-in"],1,"The LEGB rule: the function's own names, then enclosing functions, then the module, then built-ins like <code>len</code>."],
 {k:"out",code:R`def f(x):
    x = x * 2
    return x + 1

y = 5
print(f(y), y)`,a:"11 5",why:"Inside f, x is a local name. Rebinding it doesn't touch y. f returns 11 and y is still 5."},
 {k:"out",code:R`def add(item, bag=[]):
    bag.append(item)
    return bag

add(1)
print(add(2))
print(add(3, []))`,a:"[1, 2]\n[3]",why:"The default list is created once and shared, so it still holds 1 when 2 is added. Passing a fresh list avoids the shared default."},
 {k:"val",q:"What is <code>answer</code>?",code:R`def compose(*fs):
    def run(x):
        for f in reversed(fs):
            x = f(x)
        return x
    return run

inc = lambda x: x + 1
dbl = lambda x: x * 2
answer = (compose(inc, dbl)(5), compose(dbl, inc)(5))`,a:["(11, 12)","11, 12","11 12"],ev:"answer",why:"compose applies right to left. <code>compose(inc, dbl)(5)</code> is inc(dbl(5)) = 11; <code>compose(dbl, inc)(5)</code> is dbl(inc(5)) = 12. Functions are values: they can be passed in and returned."},
 {k:"pick",q:"What happens when <code>show()</code> runs?",code:R`x = 10
def show():
    print(x)
    x = 5
show()`,o:["It prints 10, the global value","It prints None, as x isn't set yet","It raises an UnboundLocalError"],a:2,why:"Because <code>show</code> assigns to x, x is local for the whole function, so the print reads a local that has no value yet. Use a different name, pass x in, or (rarely) declare <code>global x</code>."}],
sum:`<p>A function is defined with <code>def name(params):</code> and hands a result back with <code>return</code> (or None without it). Parameters can have <b>defaults</b>, callers can pass <b>keyword arguments</b>, and <code>*args</code> / <code>**kwargs</code> collect extra positional and keyword arguments. Default values are created <b>once</b>, so never use a mutable default like <code>[]</code>: use None and create the list inside.</p><p>Names are looked up by the <b>LEGB</b> rule: local, enclosing, global, built-in. Assigning to a name inside a function makes it local everywhere in that function. Functions are values too: you can pass them (like <code>key=</code> in <code>sorted</code>), store them in dicts, and return them from other functions, which is how closures and decorators work.</p>`,
gl:[["parameter / argument","The name in the definition / the value passed in a call."],["default argument","A value used when the caller leaves a parameter out; evaluated once."],["keyword argument","An argument passed by name, like <code>scale=10</code>."],["*args / **kwargs","Collect extra positional arguments (a tuple) and keyword arguments (a dict)."],["scope (LEGB)","Where a name is looked up: local, enclosing, global, built-in."],["closure","An inner function that remembers names from the function that created it."],["lambda","A small unnamed function written as one expression."]],
exr:"xa16",
vbest:{y:"9Os0o3wzS_I",t:"Python Tutorial for Beginners 8: Functions",c:"Corey Schafer",m:"21:48"},
vmore:[["Python Tutorial: Variable Scope - the LEGB rule (Corey Schafer)","https://www.youtube.com/watch?v=QVdf0LgmICw","scope, global and nonlocal in depth"],["CS50P lecture 0 notes","https://cs50.harvard.edu/python/notes/0/","defining functions, parameters and return values"]]});

MORE({id:"py.lists",
hook:{s:`<p>You build a 3 × 3 game board with <code>board = [[" "] * 3] * 3</code>. A player marks the top-left square with <code>board[0][0] = "X"</code>, and an X appears in the first square of every row.</p>`,
 q:`Why did one assignment change three rows?`,
 a:`how lists store items by position, indexing and slicing (including negative indexes), which list operations are fast and which are slow, how to build a grid safely, and when to use a tuple instead.`},
mcq:[["Which of these is O(n), slow for a long list?",["<code>a.append(x)</code>","<code>a[len(a) // 2] = x</code>","<code>a.insert(0, x)</code>"],2,"Inserting at the front moves every existing item one place to the right. Use <code>collections.deque</code> when you need a fast front."],
 ["What does <code>a.sort()</code> return?",["The same list, which is now sorted","Only <code>None</code>: it sorts <code>a</code> in place","A sorted copy, while <code>a</code> stays the same"],1,"So <code>a = a.sort()</code> loses your list. Use <code>sorted(a)</code> when you want a new list back."],
 ["Why can a tuple <code>(r, c)</code> be a dict key when a list <code>[r, c]</code> can't?",["Dict keys are stored as text, and only tuples convert to it","A tuple can't change, so its hash stays the same","A list has no fixed order, so two lists can't be compared"],1,"A key must never change, or the dict couldn't find it again. Tuples of hashable items are perfect for grid positions."],
 ["Which builds a 2 × 3 grid whose rows are independent?",["<code>[[0] * 3] * 2</code>","<code>[[0] * 3 for _ in range(2)]</code>","<code>[[0 for _ in range(3)]] * 2</code>"],1,"The comprehension makes a new inner list for each row. Multiplying the outer list repeats a reference to one row."],
 {k:"out",code:R`bad = [[0] * 3] * 2
bad[0][0] = 9
good = [[0] * 3 for _ in range(2)]
good[0][0] = 9
print(bad)
print(good)`,a:"[[9, 0, 0], [9, 0, 0]]\n[[9, 0, 0], [0, 0, 0]]",why:"<code>[row] * 2</code> stores the same row object twice, so changing it shows up in both places. The comprehension builds two separate rows."},
 {k:"out",code:R`a = [10, 20, 30, 40, 50]
print(a[1:3], a[-2:], a[::2])
print(a[::-1][:2], a[10:])`,a:"[20, 30] [40, 50] [10, 30, 50]\n[50, 40] []",why:"Slices stop before the end index; negative indexes count from the end; a step of 2 takes every other item; <code>[::-1]</code> reverses. A slice past the end is just empty, not an error."},
 {k:"val",q:"What is <code>answer</code>?",code:R`a = [4, 9, 2, 9]
best = max(range(len(a)), key=lambda i: a[i])
a.pop()
a.insert(1, best)
answer = (best, a)`,a:["(1, [4, 1, 9, 2])"],ev:"answer",why:"<code>max</code> over the indexes, compared by their values, gives the index of the first largest item: 1. <code>pop()</code> removes the last 9, and <code>insert(1, 1)</code> puts a 1 at position 1, shifting the rest right."},
 {k:"pick",q:"What does the last line print?",code:R`a = [3, 1, 2]
b = a
b.append(9)
print(a)`,o:["[3, 1, 2]","[3, 1, 2, 9]","[9, 3, 1, 2]"],a:1,why:"<code>b = a</code> doesn't copy: both names refer to one list. Use <code>a[:]</code> or <code>list(a)</code> for a copy."}],
sum:`<p>A list is an ordered, changeable sequence. Index from 0 (<code>a[0]</code>) or from the end (<code>a[-1]</code>); slice with <code>a[start:stop:step]</code>, which stops before <code>stop</code> and always makes a new list. Appending, popping from the end and indexing are <b>O(1)</b>; inserting or popping at the front, searching with <code>in</code> and slicing are <b>O(n)</b>; sorting is O(n log n). <code>a.sort()</code> sorts in place and returns None; <code>sorted(a)</code> returns a new list.</p><p>Assigning a list to another name doesn't copy it. Build grids with a comprehension, never <code>[[0] * c] * r</code>. A <b>tuple</b> is a fixed sequence: it can't change, so it can be a dict key or set item, ideal for coordinates like <code>(r, c)</code>.</p>`,
gl:[["index","An item's position, starting at 0; negative indexes count from the end."],["slice","A sub-list <code>a[start:stop:step]</code>; stop is excluded, and the result is a copy."],["mutable","Can be changed in place, as lists can."],["tuple","An immutable sequence, written <code>(1, 2)</code>."],["hashable","Usable as a dict key or set item, because its value can't change."],["in place","Changing the existing object instead of making a new one."],["shallow copy","A new outer list that shares the same inner items."]],
exr:"xa17",
vbest:{y:"W8KRzm-HUcc",t:"Python Tutorial for Beginners 4: Lists, Tuples, and Sets",c:"Corey Schafer",m:"29:05"},
vmore:[["Python Tutorial: Slicing Lists and Strings (Corey Schafer)","https://www.youtube.com/watch?v=ajrtAuDg3yw","slicing in depth, including steps and negative indexes"]]});

MORE({id:"py.dicts",
hook:{s:`<p>You have 100,000 order records and need to know which customers ordered more than once. Your first version calls <code>orders.count(c)</code> for every customer, and it runs for minutes. A colleague rewrites it with a dictionary and it finishes before you can blink.</p>`,
 q:`What makes a dictionary so much faster than searching a list, and when should you reach for one?`,
 a:`dicts (key → value, with near-instant lookups) and sets (unique items, near-instant membership tests): counting, grouping, the safe ways to read missing keys, set algebra, and the habit of using them whenever you'd otherwise search a list again.`},
mcq:[["What happens with <code>d[\"b\"]</code> when the key \"b\" isn't there?",["It returns None","It raises a KeyError","It adds \"b\" with the value None"],1,"Square brackets demand the key. <code>d.get(\"b\", default)</code> lets you choose what a missing key gives back, and <code>\"b\" in d</code> checks first."],
 ["What is <code>{}</code>?",["An empty set","An empty dict","A syntax error"],1,"Braces with nothing inside make a dict. An empty set is written <code>set()</code>."],
 ["Which of these can be a dict key?",["<code>[1, 2]</code>","<code>(1, 2)</code>","<code>{1, 2}</code>"],1,"Keys must be hashable (unchangeable): strings, numbers and tuples of those. Lists and sets can change, so they can't be keys."],
 ["What's the average cost of <code>x in some_set</code>?",["O(1)","O(n)","O(log n)"],0,"Sets and dicts are hash tables: Python jumps straight to where the item would be instead of scanning."],
 {k:"out",code:R`d = {"a": 1}
d["b"] = d.get("b", 0) + 5
d["a"] += 1
print(d)`,a:"{'a': 2, 'b': 5}",why:"<code>get</code> returns 0 for the missing key b, so b becomes 5; a goes from 1 to 2. This get-plus-one line is the standard way to count."},
 {k:"out",code:R`a, b = {1, 2, 3}, {2, 3, 4}
print(sorted(a | b), sorted(a & b), sorted(a - b))
print(len(set("mississippi")))`,a:"[1, 2, 3, 4] [2, 3] [1]\n4",why:"Union, intersection and difference. A set keeps one copy of each value, so \"mississippi\" has 4 distinct letters: m, i, s and p."},
 {k:"val",q:"What is <code>answer</code>?",code:R`by_letter = {}
for w in ["apple", "bean", "avocado", "beet", "corn"]:
    by_letter.setdefault(w[0], []).append(w)
answer = (len(by_letter), by_letter["b"])`,a:["(3, ['bean', 'beet'])"],ev:"answer",why:"The first letter is the key, so there are three groups: a, b and c. <code>setdefault</code> creates the empty list the first time a key is seen and returns it, so <code>append</code> always has a list to add to."},
 {k:"pick",q:"What happens when this runs?",code:R`stock = {"apple": 0, "pear": 3, "fig": 0}
for name in stock:
    if stock[name] == 0:
        del stock[name]`,o:["<code>stock</code> becomes <code>{'pear': 3}</code> without any error","A RuntimeError stops it after the first delete","Only \"apple\" is deleted, and no error appears"],a:1,why:"The error says \"dictionary changed size during iteration\": you can't add or remove keys while looping over a dict. Loop over a copy (<code>for name in list(stock)</code>) or build a new dict with a comprehension."}],
sum:`<p>A <b>dict</b> maps keys to values and finds a key in O(1) on average, because it's a hash table. Keys must be hashable (strings, numbers, tuples). Read safely with <code>d.get(k, default)</code>; count with <code>d[k] = d.get(k, 0) + 1</code> or <code>Counter</code>; group with <code>setdefault(k, []).append(x)</code> or <code>defaultdict(list)</code>; loop with <code>for k, v in d.items()</code>. Dicts keep insertion order.</p><p>A <b>set</b> holds unique items with O(1) membership and supports union <code>|</code>, intersection <code>&amp;</code> and difference <code>-</code>. Whenever you catch yourself searching a list again and again, reach for a dict or set: that single habit solves a large share of easy and medium problems. Don't change a dict's size while looping over it.</p>`,
gl:[["dict","A mapping from keys to values with fast lookup by key."],["set","An unordered collection of unique items with fast membership tests."],["key / value","What you look up by / what you get back."],["hash table","The structure behind dicts and sets: a key's hash decides where it's stored."],["KeyError","The error raised when a dict key is missing and you use <code>d[key]</code>."],["defaultdict","A dict that creates a default value (like an empty list) for missing keys."],["Counter","A dict subclass that counts items, with <code>most_common</code>."]],
exr:"xa18",
vbest:{y:"daefaLgNkw0",t:"Python Tutorial for Beginners 5: Dictionaries - Working with Key-Value Pairs",c:"Corey Schafer",m:"9:59"},
vmore:[["Python Tutorial for Beginners 4: Lists, Tuples, and Sets (Corey Schafer)","https://www.youtube.com/watch?v=W8KRzm-HUcc","the sets section covers union, intersection and difference"],["collections in the Python docs","https://docs.python.org/3/library/collections.html","Counter and defaultdict, with examples"]]});

MORE({id:"py.strings",
hook:{s:`<p>A sign-up form stores names exactly as typed: <code>"  ada LOVELACE "</code>, <code>"Ada  Lovelace"</code> and <code>"ada lovelace"</code>. The database now thinks they're three different people. Meanwhile, a report builder that adds 50,000 lines with <code>report += line</code> is mysteriously slow.</p>`,
 q:`How do you clean, compare and build text reliably, and fast?`,
 a:`strings as immutable sequences: indexing and slicing, the everyday methods (strip, split, join, lower, replace), character codes with ord and chr, and building text with a list and <code>join</code>.`},
mcq:[["<code>s = \"cat\"</code>, then <code>s[0] = \"b\"</code>. What happens?",["It works: s is now \"bat\"","TypeError: strings can't be changed","IndexError: positions start at 1"],1,"Strings are immutable. Build a new one: <code>s = \"b\" + s[1:]</code>."],
 ["How do <code>\"a  b\".split(\" \")</code> and <code>\"a  b\".split()</code> differ?",["<code>split(\" \")</code> cuts at each of the two spaces, <code>split()</code> doesn't cut at all","<code>split(\" \")</code> cuts at each of the two spaces, <code>split()</code> takes them as one gap","<code>split(\" \")</code> takes the two spaces as one gap, <code>split()</code> cuts at each of them"],1,"The text has two spaces between a and b. <code>split(\" \")</code> gives <code>['a', '', 'b']</code>, with an empty string for the place between them. Plain <code>split()</code> gives <code>['a', 'b']</code>: it splits on any run of whitespace and ignores spaces at the ends, which is usually what you want for words."],
 ["What's the fast way to build a long string from many pieces?",["Start with <code>s = \"\"</code> and repeat <code>s += piece</code>","Put them in a list, then call <code>\"\".join(parts)</code>","Put them in a list, then call <code>str(parts)</code>"],1,"Each <code>+=</code> may copy the whole string so far, which can add up to O(n²). <code>join</code> builds the result once."],
 ["What is <code>ord(\"c\") - ord(\"a\")</code>?",["2","3","\"b\""],0,"Character codes for letters are consecutive, so this maps a–z to 0–25: handy for 26-slot count arrays and shifts."],
 {k:"out",code:R`print("a,b,,c".split(","))
print("-".join(["x", "y", "z"]))
print("Python"[1:4], "Python"[::-1])`,a:"['a', 'b', '', 'c']\nx-y-z\nyth nohtyP",why:"Splitting on a comma keeps the empty piece between two commas; <code>join</code> puts the separator between pieces; slices of strings work just like slices of lists."},
 {k:"out",code:R`names = ["  ada LOVELACE ", "Ada  Lovelace", "ada lovelace"]
clean = {" ".join(n.split()).title() for n in names}
print(clean)`,a:"{'Ada Lovelace'}",why:"<code>split()</code> then <code>\" \".join</code> trims and squeezes the spaces, and <code>title()</code> fixes the case. All three become the same string, so the set holds one name."},
 {k:"val",q:"What is <code>answer</code>?",code:R`def letter_counts(s):
    counts = [0] * 26
    for ch in s.lower():
        if "a" <= ch <= "z":
            counts[ord(ch) - ord("a")] += 1
    return counts

c = letter_counts("Hello, World")
answer = (c[ord("l") - ord("a")], sum(c))`,a:["(3, 10)"],ev:"answer",why:"<code>ord(ch) - ord(\"a\")</code> turns each letter into a slot from 0 to 25. There are three l's (two in hello, one in world), and 10 letters in all: the comma and the space are skipped."},
 {k:"pick",q:"What is <code>shift(\"y\", 3)</code>?",code:R`def shift(ch, k):
    return chr((ord(ch) - ord("a") + k) % 26 + ord("a"))`,o:["\"b\"","\"|\"","\"a\""],a:0,why:"y is letter 24; 24 + 3 = 27, and 27 % 26 = 1, which is b. The <code>% 26</code> wraps past z back to a."}],
sum:`<p>A string is an <b>immutable</b> sequence of characters: index and slice it like a list, but to change it you build a new one. The everyday methods are <code>strip</code>, <code>split</code> (on any whitespace by default), <code>join</code>, <code>lower</code>/<code>upper</code>, <code>replace</code>, <code>startswith</code>, <code>find</code> and the <code>is…</code> checks such as <code>isalnum</code>. f-strings format values: <code>f"{x:.2f}"</code>.</p><p>Normalise text before comparing it (trim, squeeze spaces, fix case). Build long strings with a list of pieces and one <code>"".join(parts)</code>, not repeated <code>+=</code>. <code>ord</code> and <code>chr</code> turn letters into numbers and back, which powers count arrays, shifts and many classic string problems.</p>`,
gl:[["string","An immutable sequence of characters."],["immutable","Can't be changed in place; operations return new objects."],["split / join","Break a string into a list of parts / glue a list of strings together with a separator."],["strip","Remove whitespace (or given characters) from both ends."],["ord / chr","Convert a character to its number code / a code back to a character."],["f-string","A string literal with <code>{expressions}</code> filled in, like <code>f\"{name}!\"</code>."]],
exr:"xa19",
vbest:{y:"k9TUPpGqYTo",t:"Python Tutorial for Beginners 2: Strings - Working with Textual Data",c:"Corey Schafer",m:"21:12"},
vmore:[["Python Tutorial: Slicing Lists and Strings (Corey Schafer)","https://www.youtube.com/watch?v=ajrtAuDg3yw","slicing with steps and negative indexes"],["Python Tutorial: String Formatting (Corey Schafer)","https://www.youtube.com/watch?v=vTX3IwquFkc","f-strings and format specs for numbers, padding and dates"]]});

MORE({id:"py.comprehension",
hook:{s:`<p>Your teammate's code takes eight lines: create an empty list, loop, check a condition, square the number, append it. In review someone replaces it with <code>[x * x for x in nums if x % 2 == 0]</code>. A week later another teammate writes a three-level comprehension that nobody on the team can read.</p>`,
 q:`When does a one-line comprehension make code clearer, and when does it make it worse?`,
 a:`list, dict and set comprehensions, filters versus choices (where the <code>if</code> goes), nested comprehensions and their loop order, and generator expressions that compute results without building a list.`},
mcq:[["Where does a <b>filter</b> go in a comprehension?",["At the front: <code>[x if cond for x in xs]</code>","At the end: <code>[x for x in xs if cond]</code>","Anywhere"],1,"A filter drops items and goes at the end. A choice between two values (<code>a if c else b</code>) goes at the front and keeps every item."],
 ["In <code>[c for row in grid for c in row]</code>, which loop is the outer one?",["The first one: <code>for row in grid</code>","The second one: <code>for c in row</code>"],0,"The for clauses run in the same order as nested loops written out: the first one is outermost."],
 ["Why write <code>sum(x * x for x in nums)</code> rather than <code>sum([x * x for x in nums])</code>?",["It adds the numbers in parallel, which is faster","It makes one value at a time and never builds the list","It can be used again later, while the list is gone"],1,"Same result, but the generator expression uses constant memory. It can be used only once, which is fine inside sum, any, all, max and min."],
 ["Which is NOT a good use of a comprehension?",["<code>[x * x for x in nums]</code>","<code>[print(x) for x in nums]</code>","<code>{w: len(w) for w in words}</code>"],1,"Comprehensions are for building values. For side effects like printing, use a plain loop."],
 {k:"out",code:R`print([n // 2 for n in range(5) if n % 2 == 0])
print([x if x > 1 else 0 for x in [1, 2, 3]])`,a:"[0, 1, 2]\n[0, 2, 3]",why:"The first keeps only even n (0, 2, 4) and halves them. The second chooses a value for every item; nothing is filtered out."},
 {k:"out",code:R`grid = [[1, 2, 3], [4, 5, 6]]
print([x for row in grid for x in row if x % 2])
print([list(col) for col in zip(*grid)])
print({w: len(w) for w in ["hi", "hey", "hi"]})`,a:"[1, 3, 5]\n[[1, 4], [2, 5], [3, 6]]\n{'hi': 2, 'hey': 3}",why:"Flatten row by row, keeping odd numbers; <code>zip(*grid)</code> pairs up the columns (a transpose); in a dict comprehension a repeated key just overwrites itself."},
 {k:"val",q:"What is <code>answer</code>?",code:R`prices = {"tea": 2.5, "cake": 4.0, "bun": 1.2}
answer = sorted((p, n) for n, p in prices.items() if p < 3)`,a:["[(1.2, 'bun'), (2.5, 'tea')]"],ev:"answer",why:"The generator yields a (price, name) tuple for each item under 3, so cake is dropped. Tuples sort by their first item, so the cheapest comes first."},
 {k:"pick",q:"What are <code>total</code> and <code>again</code>?",code:R`squares = (x * x for x in range(4))
total = sum(squares)
again = sum(squares)`,o:["14 and 14","14 and 0","0 and 14"],a:1,why:"A generator can be used only once. The first sum consumes 0 + 1 + 4 + 9 = 14; the second finds nothing left. Use a list if you need the values twice."}],
sum:`<p>A comprehension builds a collection in one expression: read it as "<i>expression</i> for <i>item</i> in <i>items</i> if <i>condition</i>". Lists use <code>[...]</code>, sets <code>{...}</code> and dicts <code>{k: v ...}</code>. A <b>filter</b> (<code>if</code> at the end) drops items; a <b>choice</b> (<code>a if c else b</code> at the front) transforms every item. Several for clauses nest in the order you'd write the loops.</p><p>A <b>generator expression</b> <code>(... for ...)</code> produces values lazily, one at a time, so <code>sum</code>, <code>any</code>, <code>all</code> and <code>max</code> can work on huge inputs without building a list; it can be used only once. Keep comprehensions short: when one stops fitting on a line, a plain loop is clearer.</p>`,
gl:[["list comprehension","<code>[expr for x in xs if cond]</code>: builds a list in one expression."],["dict / set comprehension","The same idea with <code>{k: v for ...}</code> or <code>{x for ...}</code>."],["filter","An <code>if</code> at the end of a comprehension that drops items."],["conditional expression","<code>a if cond else b</code>: picks one of two values."],["generator expression","<code>(expr for x in xs)</code>: a lazy, one-use stream of values."],["lazy evaluation","Computing each value only when it's asked for."],["walrus operator","<code>:=</code> gives a value a name in the middle of an expression. <code>[y for x in xs if (y := f(x)) &gt; 0]</code> works out <code>f(x)</code> only once per item."]],
exr:"xa20",
vbest:{y:"3dt4OGnU5sM",t:"Python Tutorial: Comprehensions - How they work and why you should be using them",c:"Corey Schafer",m:"18:29"},
vmore:[["Python Tutorial: Generators (Corey Schafer)","https://www.youtube.com/watch?v=bD05uGo_sVI","how generator expressions and generator functions save memory"]]});

MORE({id:"py.errors",
hook:{s:`<p>A script reads 10,000 lines of prices from a CSV file. On line 7,412 someone typed <code>"12,50"</code> instead of <code>12.50</code>. The script crashes with a ValueError, and the 7,411 good rows are lost. Your quick fix, wrapping everything in <code>try: ... except: pass</code>, makes the crash vanish, and also silently hides a typo in your own code for weeks.</p>`,
 q:`How do you handle bad data without crashing, and without hiding real bugs?`,
 a:`how exceptions work: reading tracebacks from the bottom up, catching specific exceptions with try / except / else / finally, raising your own with helpful messages, and collecting errors so one bad record doesn't stop the rest.`},
mcq:[["Which exception does <code>{\"a\": 1}[\"b\"]</code> raise?",["IndexError","KeyError","ValueError"],1,"Looking up a missing dict key raises KeyError. IndexError is for list positions, ValueError for a right type with a bad value (like <code>int(\"x\")</code>)."],
 ["Why is a bare <code>except:</code> a bad idea?",["It catches the error, but the program still stops","It catches everything, so your own typos stay hidden","It doesn't run, because an error name is missing"],1,"It even catches Ctrl+C. Name the exceptions you expect and can handle; let everything else crash loudly so you can fix it."],
 ["When does the <code>else</code> block of a try statement run?",["After the try block, whether or not it failed","Only if the try block raised no exception","Only if the exception matched no <code>except</code> line"],1,"<code>else</code> is for code that should run only on success. <code>finally</code> is the one that always runs, for cleanup."],
 ["Where do you start reading a traceback?",["At the top, because the first call there caused the error","At the bottom, because the last line names the error","At any line, because each one is a separate error"],1,"The bottom line gives the error type and message, and the lines just above it show where it happened. The frames further up show the chain of calls that led there."],
 {k:"out",code:R`try:
    x = 1 / 0
except ZeroDivisionError:
    x = -1
finally:
    x += 10
print(x)`,a:"9",why:"The division fails, so the except sets x to −1. finally always runs and adds 10."},
 {k:"out",code:R`def safe_div(a, b):
    try:
        return a / b
    except ZeroDivisionError:
        return None
    finally:
        print("checked", b)

print(safe_div(6, 3), safe_div(1, 0))`,a:"checked 3\nchecked 0\n2.0 None",why:"<code>finally</code> runs even when the try or except block returns, just before the function actually hands its value back. Both calls finish (printing their \"checked\" lines) before the outer print shows the two results."},
 {k:"val",q:"What is <code>answer</code>?",code:R`def set_age(age):
    if not isinstance(age, int):
        raise TypeError("age must be an int")
    if age < 0:
        raise ValueError("age cannot be negative")
    return age

results = []
for a in [30, -1, "5"]:
    try:
        results.append(set_age(a))
    except (TypeError, ValueError) as e:
        results.append(type(e).__name__ + ": " + str(e))
answer = results`,a:["[30, 'ValueError: age cannot be negative', 'TypeError: age must be an int']"],ev:"answer",why:"Each bad value raises a different, clearly worded exception. Catching both types inside the loop records the message and moves on, so one bad value doesn't stop the rest."},
 {k:"pick",q:"What does this print?",code:R`try:
    print("A")
except ValueError:
    print("B")
else:
    print("C")
finally:
    print("D")`,o:["A C D","A B D","A D","A B C D"],a:0,why:"Nothing goes wrong, so the except is skipped, the else runs (success) and finally runs (always)."}],
sum:`<p>An <b>exception</b> is Python's way of saying an operation can't be done. Uncaught, it stops the program and prints a <b>traceback</b>: read it from the bottom (error type and message), then the line above (where it happened). Common ones: IndexError, KeyError, ValueError, TypeError, ZeroDivisionError.</p><p>Handle what you expect with <code>try</code> / <code>except SpecificError</code>; use <code>else</code> for success-only code and <code>finally</code> for cleanup. Never use a bare <code>except:</code> or <code>except: pass</code>, which hide real bugs. Raise your own errors with clear messages (<code>raise ValueError("bad age")</code>). When processing many records, put the try inside the loop and collect the problems, so one bad line doesn't stop the rest.</p>`,
gl:[["exception","An object signalling that something went wrong; it travels up the calls until caught."],["traceback","The report printed for an uncaught exception: the calls that led to it, error last."],["try / except","Run code, and handle a named exception if it happens."],["else / finally","Run only if no exception happened / run no matter what."],["raise","Signal an exception yourself, usually with a helpful message."],["EAFP","\"Easier to ask forgiveness than permission\": try the operation and handle failure, rather than checking first."]],
exr:"xa21",
vbest:{y:"NIWwJbo-9_8",t:"Python Tutorial: Using Try/Except Blocks for Error Handling",c:"Corey Schafer",m:"10:34"},
vmore:[["CS50P - Lecture 3 - Exceptions","https://www.youtube.com/watch?v=LW7g1169v7w","Harvard's lecture on exceptions, with input validation examples"],["CS50P lecture 3 notes","https://cs50.harvard.edu/python/notes/3/","the same lecture as written notes"]]});

MORE({id:"py.modules",
hook:{s:`<p>You're testing some dice code, so you save your script as <code>random.py</code>. Your other script in the same folder, which has worked for weeks, now crashes on its first line, <code>import random</code>, with <i>AttributeError: module 'random' has no attribute 'randint'</i>.</p>`,
 q:`Where does Python look when you write <code>import</code>, and how should you split code into files that share it safely?`,
 a:`how imports work: Python searches your script's folder first, then the standard library, then installed packages. This lesson covers the three ways to import, the standard library modules worth knowing by name, and the <code>if __name__ == "__main__"</code> guard that stops code from running when its file is imported.`},
mcq:[["Which import style keeps it clearest where a name came from?",["<code>from math import *</code>, then <code>sqrt(9)</code>","<code>import math</code>, then <code>math.sqrt(9)</code>","<code>from math import sqrt as s</code>, then <code>s(9)</code>"],1,"A star import fills your file with names nobody can trace, and can silently replace your own names. For one or two names, <code>from math import sqrt</code> is clear too: the name stays the same and the import line says where it's from."],
 ["What does <code>if __name__ == \"__main__\":</code> do?",["Runs its block only when you run the file directly","Runs its block only if a function called main exists","Runs its block before all other lines of the file run"],0,"When you run a file, its <code>__name__</code> is \"__main__\"; when it's imported, <code>__name__</code> is the module's name, so the guarded block is skipped."],
 ["You saved your own file as <code>json.py</code> next to your script. What does <code>import json</code> load?",["The standard json module, because built-in names win","Your json.py, because the script's folder comes first","The standard module, with your functions added to it"],1,"Your file hides the real module. Never name files after standard modules (random, json, math, statistics…)."],
 ["Which standard module handles calendar dates and the days between them?",["math","datetime","statistics"],1,"<code>datetime.date</code> parses ISO dates with <code>fromisoformat</code>, and subtracting two dates gives a timedelta with <code>.days</code>."],
 {k:"out",code:R`import math
from collections import Counter as C
print(math.floor(7 / 2), math.gcd(12, 18))
print(C("banana").most_common(1))`,a:"3 6\n[('a', 3)]",why:"<code>import math</code> keeps the module name as a prefix; <code>as C</code> gives an imported name a shorter alias. 7 / 2 is 3.5, floored to 3; the greatest common divisor of 12 and 18 is 6; a appears 3 times in banana."},
 {k:"out",code:R`from datetime import date, timedelta
d = date(2024, 2, 28) + timedelta(days=2)
print(d, d.weekday())
print((date(2024, 3, 1) - date(2024, 1, 1)).days)`,a:"2024-03-01 4\n60",why:"2024 is a leap year, so two days after 28 February is 1 March (29 February comes in between). <code>weekday()</code> counts Monday as 0, and 1 March 2024 was a Friday: 4. January has 31 days and February 29, so 60 days."},
 {k:"val",q:"What is <code>answer</code>?",code:R`import itertools
pairs = list(itertools.combinations("abc", 2))
answer = (len(pairs), pairs[0], len(list(itertools.permutations("abc", 2))))`,a:["(3, ('a', 'b'), 6)"],ev:"answer",why:"Combinations ignore order: ab, ac, bc. Permutations count ab and ba separately, so there are 3 × 2 = 6. itertools saves you writing these loops by hand."},
 {k:"pick",q:"This is <code>helpers.py</code>. Another file runs <code>import helpers</code>. What gets printed?",code:R`print("loading", __name__)

def double(x):
    return 2 * x

if __name__ == "__main__":
    print(double(21))`,o:["loading helpers","loading __main__, then 42","loading helpers, then 42","Nothing"],a:0,why:"Top-level code runs on import, so the first print happens, and <code>__name__</code> is the module's name, helpers. The guarded block only runs when helpers.py itself is run."}],
sum:`<p>Any <code>.py</code> file is a <b>module</b>, and a folder of modules is a <b>package</b>. <code>import math</code> keeps a prefix (<code>math.sqrt</code>); <code>from math import sqrt</code> brings in one name; <code>import numpy as np</code> adds an alias. Avoid <code>from x import *</code>. Python searches your script's folder first, so never name a file after a standard module. Top-level code in a module runs the first time it's imported, which is why scripts put their "run me" code under <code>if __name__ == "__main__":</code>.</p><p>The standard library comes with Python, ready to import. For interviews, know collections, heapq, bisect, itertools, functools and math. For everyday work, add datetime, json, csv, re, pathlib and statistics. Third-party packages come from PyPI with pip or uv, ideally inside a virtual environment (next lessons).</p>`,
gl:[["module","A .py file whose names other code can import."],["package","A folder of modules that can be imported as a group."],["standard library","The modules that ship with Python, such as math, datetime, collections and json."],["alias","A shorter name given at import time: <code>import numpy as np</code>."],["__name__","A module's name; it is \"__main__\" when the file is run directly."],["shadowing","Your own file or variable hiding a module or name with the same name."]],
exr:"xa22",
vbest:{y:"CqvZ3vGoGs0",t:"Python Tutorial for Beginners 9: Import Modules and Exploring The Standard Library",c:"Corey Schafer",m:"21:57"},
vmore:[["Python Tutorial: if __name__ == '__main__' (Corey Schafer)","https://www.youtube.com/watch?v=sugvnHA7ElY","the main guard explained with two small files"],["Modules in the Python tutorial","https://docs.python.org/3/tutorial/modules.html","how imports, packages and the module search path work"],["CS50P lecture 4 notes: Libraries","https://cs50.harvard.edu/python/notes/4/","Harvard's notes on modules, the standard library and packages"]]});

MORE({id:"py.sorting",
hook:{s:`<p>Your app's release page lists versions in this order: 1.10.0, 1.2.0, 1.9.0, so the newest release shows up first by accident. On the same site, the leaderboard shows players with equal scores in an order that looks random, and a support ticket asks why "bob" sorts after "Zoe".</p>`,
 q:`How do you tell Python exactly what order you want?`,
 a:`sorting with <code>sorted()</code> and <code>.sort()</code>, key functions (including tuple keys for several rules and negative numbers for a descending field), <code>reverse</code>, why a stable sort matters, and using the same key idea with <code>min</code> and <code>max</code>.`},
mcq:[["You want words longest first, with ties in alphabetical order. Which works?",["<code>key=len, reverse=True</code>","<code>key=lambda w: (-len(w), w)</code>","<code>key=lambda w: (len(w), w), reverse=True</code>"],1,"Negating the length makes only that field descending. reverse=True flips every field, so ties would come out in reverse alphabetical order (or, with key=len alone, in their original order)."],
 ["What does it mean that Python's sort is <b>stable</b>?",["It takes equally long for any input","It keeps the order of items with equal keys","It sorts a copy and leaves the list as it was"],1,"Stability lets you sort by a secondary rule first and the main rule second, and it makes ties predictable."],
 ["Why does <code>sorted([\"1.10\", \"1.9\"])</code> put \"1.10\" first?",["Text is compared character by character, and \"1\" &lt; \"9\"","The text is read as numbers, and 1.10 is less than 1.9","Longer strings come before shorter ones in a sort"],0,"The first two characters are the same; at the third, \"1\" comes before \"9\". Compare versions as tuples of numbers instead: <code>key=lambda v: tuple(int(x) for x in v.split(\".\"))</code>."],
 ["You need only the oldest person in a list of (name, age) pairs. What's best?",["<code>sorted(people, key=...)[-1]</code>","<code>max(people, key=lambda p: p[1])</code>","Sort in place, then take the first item"],1,"max with a key is a single O(n) pass; sorting is O(n log n) work you don't need."],
 {k:"out",code:R`words = ["pear", "fig", "apple", "kiwi"]
print(sorted(words, key=len))
print(sorted(words, key=lambda w: (-len(w), w)))`,a:"['fig', 'pear', 'kiwi', 'apple']\n['apple', 'kiwi', 'pear', 'fig']",why:"By length alone, pear and kiwi tie at 4 and keep their original order (stable). With the tuple key, longer words come first and the tie is broken alphabetically."},
 {k:"out",code:R`data = [("b", 2), ("a", 2), ("c", 1)]
data.sort(key=lambda p: p[1])
print(data)
print(sorted("Banana", key=str.lower))`,a:"[('c', 1), ('b', 2), ('a', 2)]\n['a', 'a', 'a', 'B', 'n', 'n']",why:"Sorting by the number keeps b before a, as in the input. <code>key=str.lower</code> compares letters ignoring case but returns them unchanged, so the capital B sits among the b's."},
 {k:"val",q:"What is <code>answer</code>?",code:R`people = [("ana", 31), ("ben", 25), ("cy", 31), ("dee", 25)]
by_age = sorted(people, key=lambda p: p[1], reverse=True)
answer = [name for name, age in by_age]`,a:["['ana', 'cy', 'ben', 'dee']"],ev:"answer",why:"Oldest first. reverse=True still keeps the sort stable: ana stays before cy, and ben before dee, as they were in the input."},
 {k:"pick",q:"What does this print?",code:R`nums = [5, -7, 3, -1]
print(max(nums, key=abs), min(nums, key=abs))`,o:["5 -7","-7 -1","7 1","-1 -7"],a:1,why:"The key decides the comparison, but the original item is returned: −7 has the largest absolute value and −1 the smallest."}],
sum:`<p><code>sorted(items)</code> returns a new list; <code>items.sort()</code> sorts in place and returns None. Both take <code>key=</code>, a function that turns each item into the value to compare, and <code>reverse=True</code>. Return a <b>tuple</b> from the key to sort by several rules in order, and negate a number to make just that field descending: <code>key=lambda p: (-p.score, p.name)</code>. <code>min</code>, <code>max</code> and <code>heapq.nsmallest</code> accept the same key.</p><p>Python's sort (Timsort) is O(n log n) and <b>stable</b>: equal items keep their original order. For a descending field you can't negate (such as strings), sort twice, least important rule first. Compare numbers stored as text as numbers (versions as tuples of ints), and fix case with <code>key=str.lower</code>.</p>`,
gl:[["key function","A function that maps each item to the value it should be sorted by."],["stable sort","A sort that keeps equal items in their original order."],["in place","Changing the list itself; <code>.sort()</code> works this way and returns None."],["tuple key","A key that returns a tuple, so items compare by the first field, then the next."],["lambda","A small unnamed function, written <code>lambda x: expression</code>."],["Timsort","The O(n log n), stable algorithm behind Python's sort; fast on nearly sorted data."]],
exr:"xa23",
vbest:{y:"D3JvDWO-BY4",t:"Python Tutorial: Sorting Lists, Tuples, and Objects",c:"Corey Schafer",m:"12:08"},
vmore:[["Sorting Techniques (Python docs)","https://docs.python.org/3/howto/sorting.html","key functions, stability and sorting by several fields, with examples"]]});

MORE({id:"py.collections",
hook:{s:`<p>Your breadth-first search over a 1,000 × 1,000 maze uses <code>queue.pop(0)</code> and takes minutes. Your "top 10 scores" feature sorts a million scores every time a new one arrives. Both are fixed by changing a single line to use a container that's already in Python's standard library.</p>`,
 q:`Which ready-made container fixes each problem, and why is it so much faster?`,
 a:`the interview toolkit: Counter for counting, defaultdict for grouping, deque for queues, heapq for the smallest (or largest) items, bisect for binary search in a sorted list, and what each one's main operations cost.`},
mcq:[["A BFS takes items from the front of a queue. Which is O(1)?",["<code>list.pop(0)</code>","<code>deque.popleft()</code>","<code>list.remove(x)</code>"],1,"<code>list.pop(0)</code> shifts every remaining item left, so it's O(n). A deque is built for fast work at both ends."],
 ["heapq gives you a min-heap. How do you get a max-heap?",["Pass <code>reverse=True</code> to <code>heappush</code> and <code>heappop</code>","Push −x instead of x, and negate again when you pop","Read the last item of the heap as the largest"],1,"The smallest negated value is the largest original value. A heap only promises that its first item is the smallest, so the last one needn't be the largest. For tuples, negate the field you rank by."],
 ["In a list maintained with heapq, what is <code>heap[0]</code>?",["The largest item","The smallest item","The item pushed last"],1,"Only the first position is guaranteed: it's always the minimum. The rest is not fully sorted."],
 ["When does <code>bisect</code> give correct answers?",["On any list, because it sorts a copy first","Only on a list that's already sorted","Only on a list that has no duplicates"],1,"bisect is binary search: O(log n), but only if the list is sorted. <code>insort</code> keeps it sorted as you insert (the insert itself is O(n))."],
 {k:"out",code:R`from collections import deque, defaultdict
q = deque([1, 2, 3])
q.append(4)
q.appendleft(0)
print(q.popleft(), q.pop(), list(q))
g = defaultdict(list)
g["a"].append(1)
print(dict(g), g["zzz"])`,a:"0 4 [1, 2, 3]\n{'a': [1]} []",why:"A deque adds and removes at both ends. A defaultdict creates the default (here an empty list) the moment a missing key is read: <code>g[\"a\"]</code> needed no setup, and <code>g[\"zzz\"]</code> returns, and stores, an empty list."},
 {k:"out",code:R`import heapq, bisect
h = [5, 1, 8, 3]
heapq.heapify(h)
print(heapq.heappop(h), heapq.heappop(h), heapq.nlargest(2, [5, 1, 8, 3]))
a = [1, 3, 3, 7]
print(bisect.bisect_left(a, 3), bisect.bisect_right(a, 3), bisect.bisect_left(a, 4))`,a:"1 3 [8, 5]\n1 3 3",why:"Pops come out smallest first. <code>bisect_left</code> gives the first position for the value (before equal items), <code>bisect_right</code> the position after them; 4 would go at index 3, before the 7."},
 {k:"val",q:"What is <code>answer</code>?",code:R`import heapq
tasks = [(2, "write"), (1, "fix"), (3, "rest"), (1, "test")]
heapq.heapify(tasks)
answer = [heapq.heappop(tasks)[1] for _ in range(len(tasks))]`,a:["['fix', 'test', 'write', 'rest']"],ev:"answer",why:"Tuples compare by the first item, then the second, so priority 1 comes first and the tie is broken by name (fix before test). <code>range(len(tasks))</code> is worked out once, when there are still 4 items."},
 {k:"pick",q:"What does this print?",code:R`from collections import Counter
a = Counter("aabc")
b = Counter("abd")
print(sorted((a - b).elements()), (a + b)["a"])`,o:["['a', 'c'] 3","['a', 'c', 'd'] 3","['a'] 2"],a:0,why:"Subtracting counters removes counts and drops anything that falls to zero or below: one a and one c are left. Adding them gives 2 + 1 = 3 a's."}],
sum:`<p>Match the problem to the tool. Counting: <code>Counter</code> (with <code>most_common</code>). Grouping: <code>defaultdict(list)</code>. A queue or BFS: <code>deque</code>, with O(1) <code>append</code> and <code>popleft</code>. The k smallest or largest items, or "always take the most urgent": <code>heapq</code>, where push and pop are O(log n) and <code>heap[0]</code> is the minimum (push −x for a max-heap). Searching a sorted list: <code>bisect</code>, in O(log n).</p><p>Also worth knowing: <code>functools.cache</code> remembers results of a recursive function (dynamic programming for free), <code>itertools</code> generates combinations and permutations, and <code>OrderedDict</code> with <code>move_to_end</code> makes an LRU cache easy. Replacing a list with the right container often turns an O(n²) solution into O(n log n) or O(n).</p>`,
gl:[["Counter","A dict that counts items; <code>most_common(k)</code> gives the top k."],["defaultdict","A dict that creates a default value for a missing key on first access."],["deque","A double-ended queue with O(1) adds and removes at both ends."],["heap","A tree kept in a list where the smallest item is always at index 0."],["heapq","The module that turns a plain list into a min-heap: heappush, heappop, heapify."],["bisect","Binary search in a sorted list: <code>bisect_left</code> and <code>bisect_right</code> give insertion points."],["memoisation","Storing results of calls so repeated calls are instant, as <code>functools.cache</code> does."]],
exr:"xa24",
vbest:{y:"0K_eZGS5NsU",t:"Python for Coding Interviews - Everything you need to Know",c:"NeetCode",m:"26:18"},
vmore:[["collections in the Python docs","https://docs.python.org/3/library/collections.html","Counter, defaultdict, deque, OrderedDict and namedtuple"],["heapq in the Python docs","https://docs.python.org/3/library/heapq.html","the heap functions, with a priority-queue recipe"]]});

MORE({id:"py.recursion",
hook:{s:`<p>A shop's product categories nest inside each other: Electronics → Computers → Laptops → Gaming, and some branches go even deeper. You need the total number of products. You write a loop, then a loop inside that loop, then a third, and realise you have no idea how deep the next branch goes.</p>`,
 q:`How can one short function handle a structure of any depth?`,
 a:`recursion: a <b>base case</b> that answers directly and a <b>recursive case</b> that calls the same function on something smaller, trusting that smaller call to be right. You'll also trace the call stack and learn when to add memoisation or switch to a loop.`},
mcq:[["What happens if a recursive function has no base case (or never reaches it)?",["It returns None once the input can't get smaller","It calls itself until Python raises a RecursionError","It runs on until you stop it, like an endless loop"],1,"Every call takes stack space, and Python stops at its recursion limit. Each call must move toward the base case."],
 ["Naive <code>fib(n) = fib(n - 1) + fib(n - 2)</code> is very slow because…",["every recursive call copies the whole call stack","it computes the same values again and again","it goes deeper than Python's recursion limit"],1,"fib(30) makes over a million calls. With memoisation (<code>@cache</code>), each n is computed once."],
 ["Roughly how deep can Python recurse by default?",["About 100 levels","About 1,000 levels","Without limit"],1,"The default limit is 1,000. For deeper problems, use a loop with your own stack (a list)."],
 ["\"Trust the recursion\" means you assume…",["the call on the smaller input gives the right answer","the recursion will end, even without a base case","the calls stay below Python's recursion limit"],0,"Then you only have to answer two questions: what's the answer for the smallest input, and how do I build my answer from the smaller one?"],
 {k:"out",code:R`def countdown(n):
    if n == 0:
        print("go")
        return
    print(n)
    countdown(n - 1)
    print("back", n)

countdown(2)`,a:"2\n1\ngo\nback 1\nback 2",why:"Each call prints on the way down, waits for the smaller call to finish, then prints \"back\" on the way up. The deepest call finishes first, so the \"back\" lines come out in reverse order."},
 {k:"out",code:R`from functools import cache
calls = 0

@cache
def fib(n):
    global calls
    calls += 1
    return n if n < 2 else fib(n - 1) + fib(n - 2)

print(fib(30), calls)`,a:"832040 31",why:"With <code>@cache</code>, each value from fib(0) to fib(30) is computed once (31 calls); every repeat is answered from the cache. Without it, fib(30) would take about 2.7 million calls."},
 {k:"val",q:"What is <code>answer</code>?",code:R`def depth(items):
    if not isinstance(items, list):
        return 0
    return 1 + max((depth(x) for x in items), default=0)

answer = (depth([1, [2, [3]], []]), depth([]), depth(7))`,a:["(3, 1, 0)"],ev:"answer",why:"A non-list has depth 0 (the base case). A list is one level plus its deepest item: [3] is 1, [2, [3]] is 2, so the outer list is 3. An empty list is 1 level with nothing inside (<code>default=0</code>)."},
 {k:"pick",q:"What does this print?",code:R`def mystery(s):
    if len(s) <= 1:
        return s
    return mystery(s[1:]) + s[0]

print(mystery("abc"))`,o:["abc","cba","bca","cab"],a:1,why:"Each call puts its first letter after the result for the rest: mystery(\"c\") is c, mystery(\"bc\") is cb, mystery(\"abc\") is cba. It reverses the string."}],
sum:`<p>A recursive function calls itself on a smaller input. It always has two parts: a <b>base case</b> (the smallest input, answered directly, which stops the recursion) and a <b>recursive case</b> (call yourself on something smaller and combine the result). Trust that the smaller call works and focus only on combining. Recursion fits self-similar data such as nested lists, folders, trees and branching choices like generating every combination.</p><p>Each call waits on the <b>call stack</b> until the calls below it return, and Python allows about 1,000 levels. If the same calls repeat (as in Fibonacci), add <code>@functools.cache</code>. If the depth could be huge, switch to a loop with an explicit stack. Always check that every path reaches the base case.</p>`,
gl:[["recursion","A function solving a problem by calling itself on a smaller version of it."],["base case","The input answered directly, without another recursive call."],["recursive case","The step that calls the function on a smaller input and uses the result."],["call stack","The pile of calls waiting for their inner calls to return."],["RecursionError","Raised when calls go deeper than Python's limit (about 1,000)."],["memoisation","Caching results so repeated calls with the same arguments are instant."],["backtracking","Recursion that tries a choice, explores it, then undoes it to try the next."]],
exr:"xa25",
vbest:{y:"ngCos392W4w",t:"5 Simple Steps for Solving Any Recursive Problem",c:"Reducible",m:"21:03"},
vmore:[["Towers of Hanoi: A Complete Recursive Visualization (Reducible)","https://www.youtube.com/watch?v=rf6uf3jNjbo","a classic recursion, animated step by step"],["MIT 6.0001 Lecture 6: Recursion and Dictionaries (MIT OpenCourseWare)","https://www.youtube.com/watch?v=WPSeyjX1-4s","a university lecture on recursion with Python examples"]]});

MORE({id:"py.files",
hook:{s:`<p>A nightly script adds the day's sales to <code>sales.csv</code> by opening it with <code>open("sales.csv", "w")</code>. Every morning the file holds only the previous day's rows, and a month of history is gone. On top of that, a customer named <code>"Smith, John"</code> splits into two columns, because the script reads lines with <code>line.split(",")</code>.</p>`,
 q:`How do you read and write files without losing data, and parse CSV and JSON properly?`,
 a:`<code>with open(...)</code> and the file modes, reading line by line so even huge files fit in memory, encodings, the json module (dumps/loads for strings, dump/load for files), and the csv module, which handles commas and quotes inside fields so you never split on commas by hand.`},
mcq:[["What does mode <code>\"w\"</code> do to a file that already exists?",["Keeps its text and adds new text at the end","Erases it first, then writes from the start","Raises an error, so nothing is overwritten"],1,"Use \"a\" to append, and \"x\" to create a new file that must not already exist."],
 ["Why write <code>with open(path, encoding=\"utf-8\") as f:</code>?",["The whole file is loaded first, and its encoding is detected","The file gets closed, and text reads the same on every computer","The file is created if missing, and errors are skipped"],1,"Without with, an exception can leave the file open (and unsaved writes unflushed). Without an explicit encoding, accented text can break on some systems."],
 ["How would you total a column in a 50 GB log file?",["Read it with <code>f.read()</code>, then split the text into lines","Loop with <code>for line in f:</code> and keep a running total","Call <code>f.readlines()</code> and loop over the list"],1,"Iterating over the file reads one line at a time, so memory stays tiny however big the file is."],
 ["What's the difference between <code>json.dumps</code> and <code>json.dump</code>?",["<code>dumps</code> returns a string, <code>dump</code> writes to an open file","<code>dumps</code> saves several objects, <code>dump</code> saves only one","<code>dumps</code> writes text, <code>dump</code> writes a binary file"],0,"The s stands for string. Likewise, <code>loads</code> parses a string and <code>load</code> reads from a file."],
 {k:"out",code:R`import json
text = json.dumps({"ok": True, "n": None, "tags": ("a", "b")})
print(text)
back = json.loads(text)
print(back["tags"], back["ok"])`,a:"{\"ok\": true, \"n\": null, \"tags\": [\"a\", \"b\"]}\n['a', 'b'] True",why:"JSON spells True and None as true and null and always uses double quotes. It has no tuples, so the tuple becomes a JSON array and comes back as a list."},
 {k:"out",code:R`import csv, io
data = io.StringIO('name,city\n"Smith, John",Leeds\nAda,York\n')
for row in csv.DictReader(data):
    print(row["name"], "|", row["city"])
print('"Smith, John",Leeds'.split(","))`,a:"Smith, John | Leeds\nAda | York\n['\"Smith', ' John\"', 'Leeds']",why:"The csv module understands quoted fields, so the comma inside the name stays part of it. A plain split breaks the name in two and keeps the quote marks. <code>io.StringIO</code> makes a string behave like an open file."},
 {k:"val",q:"What is <code>answer</code>?",code:R`import io
f = io.StringIO("10\n\n25\nx\n5\n")
total = 0
for line in f:
    line = line.strip()
    if line.isdigit():
        total += int(line)
answer = total`,a:["40"],ev:"answer",why:"Looping over a file gives one line at a time, each ending in a newline, which <code>strip</code> removes. The blank line and \"x\" aren't digits, so only 10 + 25 + 5 are added."},
 {k:"pick",q:"What does this print?",code:R`import io
buf = io.StringIO()
buf.write("a")
buf.write("b\n")
buf.write("c")
print(buf.getvalue().splitlines())`,o:["['a', 'b', 'c']","['ab', 'c']","['ab\\n', 'c']"],a:1,why:"<code>write</code> adds exactly what you give it, with no newline of its own, so \"a\" and \"b\" share a line. <code>splitlines</code> removes the line endings."}],
sum:`<p>Open files with <code>with open(path, mode, encoding="utf-8") as f:</code> so they're always closed. The modes are "r" (read), "w" (write, which <b>erases first</b>), "a" (append) and "x" (create new), with "b" added for bytes. Read with <code>for line in f:</code> to stream any size of file, or <code>f.read()</code> for small ones. <code>f.write</code> doesn't add newlines. <code>pathlib.Path</code> builds paths that work on every system.</p><p>For structured data use the right module. <b>json</b>: <code>dumps</code>/<code>loads</code> for strings, <code>dump</code>/<code>load</code> for files; it maps to dicts, lists, strings, numbers, booleans and None. <b>csv</b>: <code>csv.reader</code> or <code>csv.DictReader</code>, never <code>split(",")</code>; every value comes back as a string, so convert numbers yourself. A typical practical task is read, clean, aggregate and write a report, all streamed line by line.</p>`,
gl:[["file mode","How a file is opened: \"r\" read, \"w\" write (erases), \"a\" append, \"x\" create, plus \"b\" for bytes."],["context manager","The <code>with</code> statement, which sets something up and always cleans it up (here, closing the file)."],["encoding","How text is turned into bytes; use \"utf-8\" for text files."],["JSON","A text format for nested data: objects, arrays, strings, numbers, true/false and null."],["CSV","Comma-separated values: rows of fields, with quotes around fields that contain commas."],["streaming","Processing data piece by piece (line by line) instead of loading it all at once."]],
exr:"xa26",
vbest:{y:"Uh2ebFW8OYM",t:"Python Tutorial: File Objects - Reading and Writing to Files",c:"Corey Schafer",m:"24:33"},
vmore:[["Python Tutorial: CSV Module - How to Read, Parse, and Write CSV Files (Corey Schafer)","https://www.youtube.com/watch?v=q5uM4VKywbA","reader, DictReader and writing CSV files"],["Python Tutorial: Working with JSON Data using the json Module (Corey Schafer)","https://www.youtube.com/watch?v=9N6a-VLBa2I","loading, changing and saving JSON"],["Reading and Writing Files (Python tutorial)","https://docs.python.org/3/tutorial/inputoutput.html","the official guide to open, modes and json"]]});

MORE({id:"py.venv",
hook:{s:`<p>Your project works on your laptop. A teammate clones it and runs <code>pip install requests</code>, which picks up a newer major version, and the app crashes on startup because a function it uses no longer exists. Meanwhile another project on your own laptop needs the old version, and upgrading for one breaks the other.</p>`,
 q:`How do you give each project exactly the packages, and the versions, it needs?`,
 a:`how pip installs packages from PyPI, why each project gets its own virtual environment (made with venv or uv), how to read requirement specifiers like <code>&gt;=2.31,&lt;3</code>, what pyproject.toml and lock files are for, and why versions must be compared as numbers rather than text.`},
mcq:[["What is a virtual environment?",["A virtual machine with its own small operating system","A folder with a project's own Python and packages","A file with the names of all packages a project needs"],1,"Activating it makes <code>python</code> and <code>pip</code> point into that folder, so installs affect only this project."],
 ["Which file pins every package, including the dependencies of your dependencies, to an exact version?",["The project file, <code>pyproject.toml</code>","A lock file, such as <code>uv.lock</code>","The settings file, <code>.venv/pyvenv.cfg</code>"],1,"pyproject.toml lists what you depend on, often as ranges. The lock file (or a fully pinned requirements.txt) records exactly what was installed, so every machine and CI run gets the same versions."],
 ["Why run <code>python -m pip install …</code> rather than plain <code>pip install …</code>?",["It creates a virtual environment for the package first","It uses the pip that belongs to that exact Python","It updates pip itself before installing the package"],1,"With several Pythons on one machine, a bare <code>pip</code> may belong to a different one, a classic \"I installed it but it says module not found\"."],
 ["Which versions does <code>requests&gt;=2.31,&lt;3</code> accept?",["Version 2.31 and its bug-fix releases, such as 2.31.1","Versions from 2.31 up to, but not including, 3","Versions from 2.31 up to and including 3"],1,"Every comma-separated clause must hold. Capping below the next major version avoids breaking changes."],
 {k:"out",code:R`print("10.0" > "9.0", (10, 0) > (9, 0))
print(sorted(["1.10", "1.9", "1.2"]))
print(sorted(["1.10", "1.9", "1.2"], key=lambda v: tuple(map(int, v.split(".")))))`,a:"False True\n['1.10', '1.2', '1.9']\n['1.2', '1.9', '1.10']",why:"Strings compare character by character, and \"1\" < \"9\", so as text 10.0 looks older than 9.0. Turning each version into a tuple of ints compares the parts as numbers, which is what package tools do."},
 {k:"out",code:R`import sys
in_venv = sys.prefix != sys.base_prefix
print(type(in_venv).__name__, sys.version_info >= (3, 8))`,a:"bool True",why:"Inside a virtual environment, <code>sys.prefix</code> points to the environment's folder while <code>sys.base_prefix</code> still points to the Python it was made from, so comparing them tells you whether one is active. <code>sys.version_info</code> is a tuple, so it compares with (3, 8) part by part."},
 {k:"val",q:"What is <code>answer</code>?",code:R`text = """# web
flask==3.0.0

Requests==2.31.0
flask==3.0.0
"""
pins = {}
for line in text.splitlines():
    line = line.strip()
    if line and not line.startswith("#"):
        name, ver = line.split("==")
        pins[name.lower()] = ver
answer = pins`,a:["{'flask': '3.0.0', 'requests': '2.31.0'}"],ev:"answer",why:"Comments and blank lines are skipped. Package names are case-insensitive, so they're lowercased, and the repeated flask line just sets the same key again."},
 {k:"pick",q:"You run these commands in a new project folder (macOS or Linux). Where does requests end up?",code:R`python -m venv .venv
source .venv/bin/activate
python -m pip install requests`,o:["In the system Python, shared by every project","In .venv, used only by this project","Nowhere: venv blocks pip"],a:1,why:"Activating puts .venv's python first on your PATH, so <code>python -m pip</code> installs into the environment. On Windows the activate line is <code>.venv\\Scripts\\activate</code>. With uv, <code>uv venv</code> and <code>uv add requests</code> do the same job faster."}],
sum:`<p><b>pip</b> installs packages from PyPI. Installing everything into one global Python makes projects fight over versions, so each project gets a <b>virtual environment</b>: <code>python -m venv .venv</code>, activate it, then <code>python -m pip install …</code> installs only there. Don't commit the .venv folder; commit the files that let anyone rebuild it.</p><p><code>pyproject.toml</code> is the standard project file: metadata, your direct dependencies (often ranges such as <code>requests&gt;=2.31,&lt;3</code>) and tool settings. A <b>lock file</b> (uv.lock, or a fully pinned requirements.txt from <code>pip freeze</code>) records the exact version of every package so installs are repeatable. <b>uv</b> is a fast all-in-one tool (<code>uv venv</code>, <code>uv add</code>, <code>uv run</code>). Compare versions as tuples of numbers, never as strings.</p>`,
gl:[["PyPI","The Python Package Index, where pip and uv download packages from."],["pip","Python's standard package installer."],["virtual environment","A per-project folder with its own interpreter and installed packages."],["pyproject.toml","The standard file describing a project and its dependencies."],["lock file","A file pinning the exact version of every installed package, including indirect ones."],["version specifier","A rule like <code>==1.2</code>, <code>&gt;=2.31,&lt;3</code> or <code>~=1.4</code> that says which versions are acceptable."],["uv","A fast tool that creates environments, installs packages and manages lock files."]],
exr:"xa27",
vbest:{y:"AMdG7IjgSPM",t:"Python Tutorial: UV - A Faster, All-in-One Package Manager to Replace Pip and Venv",c:"Corey Schafer",m:"27:02"},
vmore:[["Python Tutorial: virtualenv and why you should use virtual environments (Corey Schafer)","https://www.youtube.com/watch?v=N5vscPTWKOk","the problem venvs solve, shown step by step"],["Python Tutorial: pip - An in-depth look at the package management system (Corey Schafer)","https://www.youtube.com/watch?v=U2ZN104hIcc","installing, upgrading, freezing and requirements files"],["Virtual Environments and Packages (Python tutorial)","https://docs.python.org/3/tutorial/venv.html","the official guide to venv and pip"],["uv documentation","https://docs.astral.sh/uv/","getting started with uv projects, lock files and uv run"]]});

MORE({id:"py.classes",
hook:{s:`<p>Your game tracks players with three parallel lists: <code>names[i]</code>, <code>scores[i]</code> and <code>lives[i]</code>. A teammate sorts <code>names</code> alphabetically for the leaderboard and forgets the other two lists. Now every player shows somebody else's score, and nothing crashed to warn you.</p>`,
 q:`How do you keep each thing's data, and the operations on it, together so this can't happen?`,
 a:`classes: defining your own type with <code>__init__</code> and attributes, methods and what <code>self</code> means, a readable <code>__repr__</code>, properties for computed values, class versus instance attributes, and a first look at inheritance with <code>super()</code>.`},
mcq:[["What does <code>__init__</code> do?",["Defines which methods the class has","Sets the starting attributes of a new object","Creates the class when the file is loaded"],1,"<code>Player(\"ana\")</code> creates an empty object, then runs <code>__init__</code> with that object as self and \"ana\" as the next argument."],
 ["Inside <code>__init__</code> you write <code>score = 0</code> instead of <code>self.score = 0</code>. What happens?",["Python adds the missing <code>self.</code> because it's in a method","It's a local variable, so the object gets no score","The score is shared by every object of the class"],1,"Attributes live on the object, so they must be set through self. The local variable disappears when <code>__init__</code> ends, and later <code>p.score</code> raises AttributeError."],
 ["Why give a class a <code>__repr__</code>?",["So that two objects with equal values count as equal","So that printing an object shows readable text","So that an object can be saved to a file and loaded"],1,"Without one you see something like <code>&lt;__main__.Player object at 0x…&gt;</code>; with one, <code>Player('ana', 3)</code>. That makes debugging and test failures far easier to read."],
 ["After <code>class Savings(Account):</code>, what does Savings have?",["An empty body, until you call <code>super()</code>","Account's methods, which it can use or override","A shared Account object that it passes calls to"],1,"Inheritance reuses the parent's behaviour: the child can keep a method, replace it, or extend it with <code>super()</code>. If it defines its own <code>__init__</code>, it should call <code>super().__init__(...)</code> so the parent's setup still runs."],
 {k:"out",code:R`class Dog:
    tricks = []

    def __init__(self, name):
        self.name = name

    def learn(self, trick):
        self.tricks.append(trick)

a, b = Dog("rex"), Dog("fido")
a.learn("sit")
print(b.tricks, a.tricks is b.tricks)`,a:"['sit'] True",why:"<code>tricks</code> is a class attribute: one list shared by every Dog. Create per-object lists in <code>__init__</code> (<code>self.tricks = []</code>)."},
 {k:"out",code:R`class Temp:
    def __init__(self, c):
        self.c = c

    @property
    def f(self):
        return self.c * 9 / 5 + 32

    def __repr__(self):
        return f"Temp({self.c})"

t = Temp(100)
t.c = 0
print(t, t.f)`,a:"Temp(0) 32.0",why:"A property is computed each time you read it, so it always matches the current Celsius value. <code>print</code> uses <code>__repr__</code> because the class has no <code>__str__</code>."},
 {k:"val",q:"What is <code>answer</code>?",code:R`class Animal:
    def __init__(self, name):
        self.name = name

    def speak(self):
        return f"{self.name} makes a sound"

class Cat(Animal):
    def speak(self):
        return super().speak() + " (meow)"

answer = [x.speak() for x in [Animal("Generic"), Cat("Tom")]]`,a:["['Generic makes a sound', 'Tom makes a sound (meow)']"],ev:"answer",why:"Cat inherits Animal's <code>__init__</code>, overrides <code>speak</code>, and calls the parent's version with <code>super()</code> before adding to it. Each object runs the method of its own class."},
 {k:"pick",q:"What does this print?",code:R`class Counter:
    def __init__(self):
        self.n = 0

    def inc(self):
        self.n += 1

c1 = Counter()
c2 = c1
c2.inc()
c3 = Counter()
print(c1.n, c3.n)`,o:["1 0","0 0","1 1","0 1"],a:0,why:"<code>c2 = c1</code> is a second name for the same object, so its count is 1. <code>c3</code> is a brand-new object with its own n of 0."}],
sum:`<p>A <b>class</b> defines a new type: the data each object holds (<b>attributes</b>) and what it can do (<b>methods</b>). Calling the class creates an <b>instance</b> and runs <code>__init__</code>, which sets attributes on <code>self</code>, the object being set up. Methods are functions defined in the class; <code>acc.deposit(5)</code> is really <code>Account.deposit(acc, 5)</code>. Add <code>__repr__</code> for readable output and <code>@property</code> for values computed from other attributes.</p><p>Attributes set on self belong to one object; attributes written in the class body are shared by all of them, so never put a mutable list there by accident. <b>Inheritance</b> (<code>class Savings(Account)</code>) reuses and specialises behaviour, and <code>super()</code> calls the parent's version. Use a class when data and the rules that change it belong together; a plain dict or a dataclass is enough for simple records.</p>`,
gl:[["class","A blueprint defining the attributes and methods of a type."],["instance","One object made from a class."],["attribute","A value stored on an object, like <code>self.balance</code>."],["method","A function defined in a class, called on an instance."],["self","The instance a method was called on; always the first parameter."],["__repr__","A special method returning the text shown when an object is printed or inspected."],["property","A method used like an attribute, computed each time it's read."],["inheritance","Making a class that reuses and extends another class's behaviour."]],
exr:"xa28",
vbest:{y:"ZDa-Z5JzLYM",t:"Python OOP Tutorial 1: Classes and Instances",c:"Corey Schafer",m:"15:24"},
vmore:[["Python OOP Tutorial 2: Class Variables (Corey Schafer)","https://www.youtube.com/watch?v=BJ-VvGyQxho","class versus instance attributes, and the shared-list trap"],["Python OOP Tutorial 4: Inheritance - Creating Subclasses (Corey Schafer)","https://www.youtube.com/watch?v=RSl87lqOXDE","subclasses, overriding and super()"],["Classes (Python tutorial)","https://docs.python.org/3/tutorial/classes.html","the official introduction to classes"]]});
}
