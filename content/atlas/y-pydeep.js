// Python in depth, in the lesson layout: the opening problem (hook), objectives, level names (lvn),
// common mistakes, multiple-choice questions (mcq), the Learn exercise (exr), summary and glossary,
// and the best video found for each lesson (vbest) with more from the same teacher.
{
MORE({id:"pydeep.names",
hook:{s:`<p>You copy a list of shopping lists so you can try out changes: <code>plan_b = plan_a</code>. You add "milk" to the first list in <code>plan_b</code>, and it also appears in <code>plan_a</code>. You never touched <code>plan_a</code>.</p>`,
 q:`How can changing one variable change another one you never touched?`,
 a:`in Python a variable is a name for an object, not a box with a copy inside. You'll learn when two names share one object, which objects can change, and how to make real copies.`},
obj:["Explain why assignment and argument passing never copy an object","Predict when a change through one name shows up through another (mutable versus immutable)","Choose between no copy, a shallow copy and a deep copy, and spot the classic aliasing bugs"],
lvn:["Names and objects","Copy it right","Aliasing traps"],
pit:["Writing <code>b = a</code> and expecting a copy.","Using a shallow copy (<code>a[:]</code>, <code>list(a)</code>) on nested lists, then changing an inner list.","Building a grid with <code>[[0] * 3] * 3</code>: all three rows are the same list.","Using <code>is</code> to compare values (<code>x is 1000</code>); use <code>==</code>."],
mcq:[["After <code>a = [1, 2]; b = a; b.append(3)</code>, what is <code>a</code>?",["<code>[1, 2]</code>","<code>[1, 2, 3]</code>","An error"],1,"<code>b = a</code> makes <code>b</code> a second name for the same list, so appending through <code>b</code> changes the one list both names point at."],
 ["After <code>x = 5; y = x; y += 1</code>, what is <code>x</code>?",["5","6"],0,"Ints are immutable. <code>y += 1</code> makes a new int 6 and points <code>y</code> at it; <code>x</code> still points at 5."],
 ["Which of these makes an independent copy of <code>grid = [[1, 2], [3, 4]]</code>, where changing <code>copy[0][0]</code> leaves <code>grid</code> alone?",["<code>grid[:]</code>","<code>list(grid)</code>","<code>copy.deepcopy(grid)</code>","<code>grid.copy()</code>"],2,"The other three are shallow: a new outer list holding the same inner lists. Only <code>deepcopy</code> copies the inner lists too."],
 ["A function does <code>def f(lst): lst = []</code>. You call <code>f(nums)</code>. What happens to <code>nums</code>?",["It becomes empty","Nothing: only the local name changes","It raises an error"],1,"Rebinding the parameter points the local name at a new list. The caller's list is untouched. Mutating it (<code>lst.clear()</code>) would change it."],
 ["<code>row = [0] * 3; grid = [row] * 3; grid[0][0] = 1</code>. What is <code>grid</code>?",["<code>[[1, 0, 0], [0, 0, 0], [0, 0, 0]]</code>","<code>[[1, 0, 0], [1, 0, 0], [1, 0, 0]]</code>"],1,"<code>[row] * 3</code> repeats the reference, so all three rows are one list. Build rows separately: <code>[[0] * 3 for _ in range(3)]</code>."],
 ["What does <code>a is b</code> check?",["That the values are equal","That both names point at the same object","That both have the same type"],1,"<code>is</code> compares identity (the same object, the same <code>id()</code>). <code>==</code> compares values."],
 ["Why is <code>def add(item, bag=[])</code> a bug?",["Lists can't be default values","The default list is created once and shared by every call","It makes the function slow"],1,"Defaults are evaluated once, when <code>def</code> runs. Every call that relies on the default appends to the same list. Use <code>bag=None</code> and create the list inside."],
 ["Stretch: in backtracking you do <code>res.append(path)</code> and later undo choices with <code>path.pop()</code>. What ends up in <code>res</code>?",["Every path you found","Many references to the same list, usually empty at the end","Only the last path"],1,"You stored the same list object each time. Append a snapshot, <code>path[:]</code>, instead."]],
sum:`<p>A Python variable is a <b>name</b> that points at an <b>object</b>. Assignment and passing arguments only add names; they never copy. That's harmless for immutable objects (numbers, strings, tuples), because they can't change. With mutable objects (lists, dicts, sets, most of your own objects), every name sees every change.</p><p>When you need independence, copy. A shallow copy (<code>a[:]</code>, <code>list(a)</code>, <code>a.copy()</code>) is enough for a flat list. Nested data needs <code>copy.deepcopy</code> or a copy at every level. Most "Python bugs" in interviews (mutable defaults, the repeated-row grid, backtracking results) are aliasing bugs.</p>`,
gl:[["name (variable)","A label that refers to an object. Several names can refer to one object."],["object","The actual value in memory, with a type and an identity."],["mutable / immutable","Whether an object can change in place (list, dict, set) or not (int, str, tuple)."],["alias","A second name for the same object."],["shallow copy","A new outer container holding the same inner objects."],["deep copy","A copy that recursively copies every nested object."],["identity","Which object a name refers to: compared with <code>is</code>, shown by <code>id()</code>."]],
exr:"xpd1",
vbest:{y:"_AEJHKGk9ns",t:"Facts and Myths about Python names and values (PyCon 2015)",c:"Ned Batchelder",m:"25:20",ne:1}});

MORE({id:"pydeep.oop",
hook:{s:`<p>Your program tracks bank accounts as dicts: <code>{"owner": "ana", "balance": 50}</code>. One day a function sets <code>acct["balance"] = -900</code>, another misspells the key as <code>"balence"</code>, and the code that charges fees is copied into five places.</p>`,
 q:`How do you keep data and the rules about that data together, so nobody can break them by accident?`,
 a:`a class bundles state (attributes) with behaviour (methods). You'll learn how to define one, protect its state with properties, share code with inheritance, and when to use class methods and static methods.`},
obj:["Define a class with <code>__init__</code>, instance attributes and methods, and explain what <code>self</code> is","Tell class attributes from instance attributes, and use <code>@property</code>, <code>@classmethod</code> and <code>@staticmethod</code> for the right jobs","Reuse behaviour with inheritance and <code>super()</code>, and explain the method resolution order"],
lvn:["Build a class","Protect and share","Design with classes"],
pit:["Forgetting <code>self</code> as the first parameter, or forgetting <code>self.</code> when setting an attribute.","Putting a mutable value (<code>items = []</code>) as a class attribute: every instance shares it.","Calling the parent's <code>__init__</code> by name instead of <code>super().__init__(...)</code>, which breaks with multiple inheritance."],
mcq:[["Inside a method, what is <code>self</code>?",["The class","The object the method was called on","A keyword that Python reserves"],1,"<code>acct.deposit(5)</code> is <code>Account.deposit(acct, 5)</code>: the object is passed in as the first argument, named <code>self</code> by convention."],
 ["A class has <code>items = []</code> at class level, and <code>add</code> does <code>self.items.append(x)</code>. Two objects each add one item. How many items does each see?",["1 each","2 each"],1,"There's one list, on the class, and both objects find it there. Create <code>self.items = []</code> in <code>__init__</code> instead."],
 ["When is <code>@classmethod</code> the right choice?",["For a helper that needs neither the class nor the object","For an alternative constructor, such as <code>Date.from_string(s)</code>","To make an attribute read-only"],1,"A class method receives the class (<code>cls</code>), so <code>cls(...)</code> builds the right type, even for subclasses."],
 ["What does <code>@property</code> let you do?",["Run code when an attribute is read, while callers still write <code>obj.balance</code>","Make a method private","Share an attribute between all objects"],0,"A property looks like an attribute to the caller but runs a method. Without a setter it's read-only."],
 ["<code>class Square(Rect): def __init__(self, s): super().__init__(s, s)</code>. What does <code>super().__init__(s, s)</code> do?",["Creates a second object","Runs <code>Rect.__init__</code> on this same object","Nothing: Square already has an <code>__init__</code>"],1,"<code>super()</code> finds the next class in the MRO (here <code>Rect</code>) and calls its method on the current object."],
 ["What does a single leading underscore (<code>self._balance</code>) mean in Python?",["The attribute is truly private","A convention: internal, don't touch from outside","Python renames it automatically"],1,"Python has no enforced privacy. One underscore is a signal to other programmers. Two underscores trigger name mangling, which is about avoiding clashes."],
 ["Stretch: <code>obj.x</code> is read. In what order does Python look?",["Class, then instance","Instance first, then its class, then parent classes in MRO order","Only the instance"],1,"Instance attributes shadow class attributes, which is why assigning <code>obj.x = 1</code> hides the class attribute for that one object."]],
sum:`<p>A <b>class</b> is a blueprint; each <b>object</b> made from it has its own attributes (set on <code>self</code> in <code>__init__</code>) and shares the class's methods. Class attributes are shared by every object, so keep mutable state per instance.</p><p>Guard state with <b>properties</b> and validation in the methods that change it. Use a <b>class method</b> for alternative constructors and a <b>static method</b> for a helper that only belongs in the class's namespace. <b>Inheritance</b> reuses behaviour; <code>super()</code> calls the next class in the method resolution order.</p>`,
gl:[["class","A blueprint that defines attributes and methods."],["instance (object)","One thing made from a class, with its own attribute values."],["<code>self</code>","The instance a method is working on, passed in automatically."],["class attribute","An attribute on the class, shared by all instances."],["property","A method that's read like an attribute, used for computed or read-only values."],["inheritance","A class that reuses and extends another class's behaviour."],["MRO","Method resolution order: the order Python searches classes for an attribute."]],
exr:"xpd2",
vbest:{y:"HTLu2DFOdTg",t:"Python's Class Development Toolkit (PyCon 2013)",c:"Raymond Hettinger",m:"45:56"}});

MORE({id:"pydeep.dunder",
hook:{s:`<p>You write a <code>Money</code> class. Then you try <code>a + b</code>, <code>sorted(prices)</code>, <code>print(price)</code> and <code>{price: "lunch"}</code>. Each one fails or prints something like <code>&lt;Money object at 0x7f…&gt;</code>, though the same code works fine for ints and strings.</p>`,
 q:`How do built-in operators and functions like <code>+</code>, <code>len()</code> and <code>sorted()</code> know what to do with your own objects?`,
 a:`every operator and built-in calls a special "dunder" method. You'll learn which method each one calls, and how to implement them so your objects behave like built-in types.`},
obj:["Map Python syntax to the dunder method it calls (<code>+</code> → <code>__add__</code>, <code>len()</code> → <code>__len__</code>, …)","Implement <code>__repr__</code>, <code>__eq__</code>/<code>__hash__</code> and <code>__lt__</code> so objects print, compare, sort and work as dict keys","Use reflected operators (<code>__radd__</code>) and return <code>NotImplemented</code> for types you don't support"],
lvn:["Speak Python","Feel built-in","Full protocols"],
pit:["Defining <code>__eq__</code> without <code>__hash__</code>: the class becomes unhashable and can't go in sets or be a dict key.","Raising <code>TypeError</code> yourself for an unknown type instead of returning <code>NotImplemented</code>, which stops Python from trying the other operand.","Forgetting <code>__radd__</code>, so <code>sum(items)</code> fails on <code>0 + item</code>.","Making <code>__repr__</code> vague; it should show what's inside."],
mcq:[["Which method does <code>len(box)</code> call?",["<code>box.len()</code>","<code>box.__len__()</code>","<code>box.__size__()</code>"],1,"Built-ins call dunder methods: <code>len(x)</code> → <code>x.__len__()</code>."],
 ["You define <code>__eq__</code> on a class but not <code>__hash__</code>. What happens?",["Objects hash by identity, as before","Instances become unhashable: they can't go in a set","Python generates a hash from <code>__eq__</code>"],1,"Defining <code>__eq__</code> sets <code>__hash__</code> to <code>None</code>, because equal objects must have equal hashes. Define both, using the same fields."],
 ["<code>3 * v</code> where <code>v</code> is your <code>Vector</code>. Which method finally runs?",["<code>int.__mul__</code> succeeds","<code>Vector.__rmul__</code>, after <code>int.__mul__</code> returns NotImplemented","<code>Vector.__mul__</code>"],1,"Python asks the left operand first. When it returns <code>NotImplemented</code>, Python tries the right operand's reflected method."],
 ["Which method makes your objects work with <code>sorted()</code> and <code>heapq</code>?",["<code>__lt__</code>","<code>__sort__</code>","<code>__order__</code>"],0,"Sorting and heaps only need less-than. <code>functools.total_ordering</code> can fill in the rest."],
 ["What's the difference between <code>__repr__</code> and <code>__str__</code>?",["None: they're aliases","<code>__repr__</code> is the unambiguous developer view; <code>__str__</code> is the readable user view","<code>__str__</code> is for lists only"],1,"Containers and the REPL use <code>__repr__</code>; <code>print</code> uses <code>__str__</code>, falling back to <code>__repr__</code>."],
 ["<code>sum([m1, m2])</code> fails for your <code>Money</code> class, though <code>m1 + m2</code> works. Why?",["sum only works on numbers","sum starts from 0, so it computes <code>0 + m1</code>, which needs <code>__radd__</code>","Money needs <code>__sum__</code>"],1,"Handle <code>0</code> in <code>__radd__</code> (return self) and the rest goes through <code>__add__</code>."],
 ["Stretch: what should <code>__add__</code> return when given a type it can't add?",["<code>None</code>","Raise <code>TypeError</code>","<code>NotImplemented</code>"],2,"<code>NotImplemented</code> lets Python try the other operand's reflected method, and raises the right TypeError if neither works."]],
sum:`<p>Python's syntax is a set of method calls: <code>a + b</code> runs <code>a.__add__(b)</code>, <code>len(x)</code> runs <code>x.__len__()</code>, <code>for v in x</code> runs <code>__iter__</code>, <code>x[k]</code> runs <code>__getitem__</code>. This is the <b>data model</b>.</p><p>Give every class a useful <code>__repr__</code>. Define <code>__eq__</code> and <code>__hash__</code> together, from the same fields. Add <code>__lt__</code> to sort. Return <code>NotImplemented</code> for unsupported types, and add the reflected method (<code>__radd__</code>, <code>__rmul__</code>) when the other operand might come first.</p>`,
gl:[["dunder method","A method with double underscores, like <code>__len__</code>, that Python calls for syntax or a built-in."],["data model","The set of dunder methods that defines how objects behave with Python's syntax."],["<code>__repr__</code>","The developer-facing text for an object, used by the REPL and containers."],["<code>__hash__</code>","Returns the number used to place an object in sets and dicts."],["reflected operator","The right-hand version (<code>__radd__</code>) Python tries when the left operand can't handle the operation."],["<code>NotImplemented</code>","A value an operator method returns to say \"I don't handle this type\"."]],
exr:"xpd3",
vbest:{y:"cKPlPJyQrt4",t:"So you want to be a Python expert? (PyData Seattle 2017)",c:"James Powell",m:"1:54:11"}});

MORE({id:"pydeep.decorators",
hook:{s:`<p>Your boss asks you to log how long each of 30 functions takes. You could paste the same five timing lines into all 30, and then change all 30 when the format changes.</p>`,
 q:`How can you add the same extra behaviour to many functions without editing any of them?`,
 a:`functions are objects, so a function can take another function and return a wrapped version. You'll learn closures (functions that remember values) and decorators (the <code>@</code> syntax that wraps a function in one line).`},
obj:["Explain closures: an inner function that remembers variables from the function that created it","Write a decorator with a <code>*args, **kwargs</code> wrapper that returns the result and keeps metadata with <code>functools.wraps</code>","Write decorators that take arguments, and recognise where decorators are used in real code (caching, retries, routes)"],
lvn:["Functions as values","Wrap it","Decorator factories"],
pit:["Forgetting to <code>return</code> the result inside the wrapper, so every decorated function returns None.","Writing the wrapper with fixed parameters instead of <code>*args, **kwargs</code>.","Leaving out <code>@functools.wraps(fn)</code>, so the function's name and docstring become the wrapper's.","Changing a closure variable without <code>nonlocal</code>, which raises UnboundLocalError."],
mcq:[["What does <code>@timed</code> on the line above <code>def work():</code> mean?",["<code>work = timed(work)</code>","<code>timed = work(timed)</code>","Call <code>timed</code> every time Python starts"],0,"The decorator line is shorthand for replacing the function with whatever the decorator returns."],
 ["<code>def make(n): return lambda x: x * n</code>. What is <code>make(3)(5)</code>?",["8","15","An error, because <code>n</code> is gone"],1,"The lambda is a closure: it keeps a reference to <code>n</code> from the call that created it, even after <code>make</code> returned."],
 ["A decorated function now always returns None. The most likely cause?",["The wrapper calls <code>fn(*args, **kwargs)</code> but doesn't return its result","Decorators can't return values","Missing <code>functools.wraps</code>"],0,"The wrapper replaces the function, so it must return what the original returns."],
 ["What does <code>functools.wraps(fn)</code> do?",["Makes the wrapper faster","Copies the original's name, docstring and other metadata onto the wrapper","Caches the results"],1,"Without it, <code>work.__name__</code> would be <code>'wrapper'</code>, which confuses logs, debuggers and frameworks."],
 ["To write <code>@retry(3)</code>, how many nested functions do you need?",["One","Two","Three: <code>retry</code> returns a decorator, which returns a wrapper"],2,"<code>retry(3)</code> runs first and must return the real decorator; that decorator receives the function and returns the wrapper."],
 ["Inside a closure you write <code>count += 1</code> on a variable from the outer function. What do you need?",["Nothing","<code>nonlocal count</code>","<code>global count</code>"],1,"Assigning makes the name local unless you declare it <code>nonlocal</code>; reading it alone needs no declaration."],
 ["Stretch: <code>fs = [lambda: i for i in range(3)]</code>. What is <code>[f() for f in fs]</code>?",["<code>[0, 1, 2]</code>","<code>[2, 2, 2]</code>"],1,"Closures look up <code>i</code> when called, and by then the loop has finished at 2. Bind it early: <code>lambda i=i: i</code>."]],
sum:`<p>Functions are objects: you can pass them, return them and store them. A <b>closure</b> is an inner function that keeps the outer function's variables alive. A <b>decorator</b> is a function that takes a function and returns a replacement, usually a wrapper that does something before and after calling the original.</p><p>A good wrapper takes <code>*args, **kwargs</code>, returns the original's result and uses <code>@functools.wraps</code>. A decorator with arguments adds one more level of nesting. You meet decorators daily: <code>@functools.cache</code>, <code>@property</code>, <code>@app.get("/")</code>, <code>@pytest.mark.parametrize</code>.</p>`,
gl:[["first-class function","A function treated as a value: passed, returned, stored."],["closure","An inner function that remembers variables from its enclosing scope."],["<code>nonlocal</code>","Lets an inner function assign to a variable of the enclosing function."],["decorator","A function that takes a function and returns a new one, applied with <code>@</code>."],["wrapper","The inner function a decorator returns, which calls the original."],["decorator factory","A function that takes settings and returns a decorator, like <code>retry(3)</code>."]],
exr:"xpd4",
vbest:{y:"FsAPt_9Bf3U",t:"Python Tutorial: Decorators - Dynamically Alter The Functionality Of Your Functions",c:"Corey Schafer",m:"30:28"},
vmore:[["Programming Terms: Closures (video)","https://www.youtube.com/watch?v=swU3c34d2NQ","watch this first if closures are new"],["Decorators With Arguments (video)","https://www.youtube.com/watch?v=KlBPCzcQNU8","the extra level of nesting, step by step"]]});

MORE({id:"pydeep.generators",
hook:{s:`<p>A log file is 40 GB. You write <code>lines = open(path).readlines()</code> to count the errors, and your laptop runs out of memory before the count even starts.</p>`,
 q:`How do you process a huge or endless stream of data without loading it all at once?`,
 a:`an iterator hands out one item at a time, and a generator function (<code>yield</code>) makes writing iterators easy. You'll learn how <code>for</code> loops really work, how generators pause and resume, and how to chain them into pipelines.`},
obj:["Explain the iterator protocol: <code>iter()</code>, <code>next()</code> and <code>StopIteration</code>, and what a <code>for</code> loop does with them","Write generator functions with <code>yield</code> and generator expressions, and predict when their code runs","Chain generators into memory-light pipelines, and remember that a generator can be used only once"],
lvn:["One at a time","Yield it","Lazy pipelines"],
pit:["Looping over the same generator twice: the second loop gets nothing.","Calling a generator function and expecting its body to run; nothing happens until you call <code>next()</code> or loop.","Converting a big stream to a list (<code>list(gen)</code>) and losing the memory saving.","Using <code>return value</code> in a generator to send back data; it only ends the generator."],
mcq:[["What does calling a function that contains <code>yield</code> return?",["The first yielded value","A generator object; the body hasn't started","A list of all yielded values"],1,"The body runs only when you ask for the next value, and pauses again at each <code>yield</code>."],
 ["<code>g = (x * x for x in range(3))</code>. What are <code>list(g)</code> and then <code>list(g)</code> again?",["<code>[0, 1, 4]</code> and <code>[0, 1, 4]</code>","<code>[0, 1, 4]</code> and <code>[]</code>"],1,"A generator is single-use. Once exhausted it stays empty; create a new one to iterate again."],
 ["What signals that an iterator has no more items?",["It returns None","It raises <code>StopIteration</code>","It returns False"],1,"<code>next()</code> raises <code>StopIteration</code>; a <code>for</code> loop catches it and stops."],
 ["Why is <code>sum(x * x for x in range(10**8))</code> fine on memory while <code>sum([x * x for x in range(10**8)])</code> is not?",["Generators are compiled to C","The generator makes one value at a time instead of building a 10⁸-item list","There's no difference"],1,"The list comprehension builds the whole list first; the generator expression feeds sum one value at a time, in constant memory."],
 ["What does <code>yield from other</code> do?",["Yields the iterable <code>other</code> as one item","Yields every item of <code>other</code>, one by one","Returns from the generator"],1,"It delegates to another iterable, the same as <code>for x in other: yield x</code> (plus extras for coroutines)."],
 ["A generator has an infinite <code>while True: yield n</code> loop. How do you take the first 5 values safely?",["<code>list(gen)[:5]</code>","<code>itertools.islice(gen, 5)</code>"],1,"<code>list(gen)</code> never finishes. <code>islice</code> asks for exactly five values and stops."],
 ["Stretch: what does <code>for x in obj</code> call first on <code>obj</code>?",["<code>obj.__next__()</code>","<code>iter(obj)</code>, which calls <code>obj.__iter__()</code>","<code>len(obj)</code>"],1,"The loop gets an iterator with <code>iter()</code>, then calls <code>next()</code> on it repeatedly. That's why lists (iterables, not iterators) work in loops."]],
sum:`<p>An <b>iterable</b> can give you an <b>iterator</b> (<code>iter()</code>); an iterator gives one item per <code>next()</code> and raises <code>StopIteration</code> at the end. <code>for</code> loops do exactly this.</p><p>A <b>generator</b> function uses <code>yield</code> to produce values lazily: it pauses at each yield and keeps its local state. Generator expressions <code>(… for …)</code> are the one-line form. Generators use constant memory, can be infinite, chain into pipelines, and can be consumed only once.</p>`,
gl:[["iterable","Anything you can loop over; <code>iter()</code> gives an iterator for it."],["iterator","An object that returns the next item on <code>next()</code> and raises <code>StopIteration</code> at the end."],["generator","An iterator made by a function that uses <code>yield</code>."],["<code>yield</code>","Hands a value to the caller and pauses the function until the next request."],["lazy evaluation","Computing values only when they're needed."],["generator expression","<code>(expr for x in items)</code>: a generator written in one line."]],
exr:"xpd5",
vbest:{y:"bD05uGo_sVI",t:"Python Tutorial: Generators - How to use them and the benefits you receive",c:"Corey Schafer",m:"11:14"},
vmore:[["Iterators and Iterables (video)","https://www.youtube.com/watch?v=jTYiNjvnHZY","the protocol underneath every generator"]]});

MORE({id:"pydeep.context",
hook:{s:`<p>Your script opens a file, writes half the data, and then hits an error. The file is never closed, the last writes never reach the disk, and after a few hundred runs the server says "too many open files".</p>`,
 q:`How do you make sure cleanup (closing, unlocking, rolling back) always happens, even when something goes wrong?`,
 a:`the <code>with</code> statement runs setup on entry and guaranteed cleanup on exit. You'll learn how it works (<code>__enter__</code>/<code>__exit__</code>), how to write your own with a class or <code>@contextmanager</code>, and when to suppress exceptions.`},
obj:["Explain what <code>with</code> guarantees, and rewrite a try/finally as a <code>with</code> block","Write a context manager as a class with <code>__enter__</code> and <code>__exit__</code>, including what <code>__exit__</code> receives and what its return value means","Write one with <code>contextlib.contextmanager</code>, using try/finally around the <code>yield</code>"],
lvn:["Open and close","Write your own","Restore anything"],
pit:["In a <code>@contextmanager</code>, putting the cleanup after <code>yield</code> without try/finally: it's skipped when the block raises.","Returning <code>True</code> from <code>__exit__</code> by accident, which silently swallows every exception.","Using the object outside the <code>with</code> block, after it has been closed."],
mcq:[["What does <code>with open(path) as f:</code> guarantee?",["The file is read fully","<code>f.close()</code> runs when the block ends, even if an exception is raised","The file exists"],1,"The file object's <code>__exit__</code> closes it however the block ends."],
 ["In <code>with Thing() as t:</code>, what is <code>t</code>?",["The <code>Thing</code> object, always","Whatever <code>__enter__</code> returns","The return value of <code>__exit__</code>"],1,"Often <code>__enter__</code> returns <code>self</code>, but it can return anything (an open connection, a transaction, a value)."],
 ["What arguments does <code>__exit__</code> receive?",["None","The exception type, value and traceback (all None if no exception)","Only the exception message"],1,"That's how a context manager can react to errors, for example rolling back a transaction."],
 ["<code>__exit__</code> returns <code>True</code>. What happens to an exception raised inside the block?",["It's re-raised","It's suppressed: execution continues after the <code>with</code>","The program exits"],1,"A truthy return value suppresses the exception. Return False or None to let it propagate."],
 ["In a <code>@contextmanager</code> function, where does the body of the <code>with</code> block run?",["Before the function starts","At the <code>yield</code>","After the function returns"],1,"Code before <code>yield</code> is setup, the block runs at the yield, and code after it is cleanup."],
 ["Why wrap the <code>yield</code> in try/finally inside a <code>@contextmanager</code>?",["It's faster","So the cleanup runs even if the block raises","It's required syntax"],1,"An exception in the block is raised at the yield; without finally, the code after yield never runs."],
 ["Stretch: which is the best fit for a context manager?",["Sorting a list","Holding a lock for a critical section","Adding two numbers"],1,"Anything with paired setup and cleanup fits: files, locks, transactions, temporary settings, timers."]],
sum:`<p><code>with</code> pairs setup with guaranteed cleanup. Python calls <code>__enter__</code> at the start (its return value is bound by <code>as</code>) and <code>__exit__</code> at the end, whether the block finishes normally or raises. <code>__exit__</code> sees the exception and can suppress it by returning True, which you should do only on purpose.</p><p>For most custom managers, use <code>@contextlib.contextmanager</code>: setup, <code>yield</code> inside <code>try</code>, cleanup in <code>finally</code>. Use them for files, locks, database transactions, connections and temporary changes.</p>`,
gl:[["context manager","An object that defines setup and cleanup for a <code>with</code> block."],["<code>__enter__</code>","Runs when the block starts; its return value goes to the <code>as</code> name."],["<code>__exit__</code>","Runs when the block ends, with the exception details, if any."],["<code>contextlib.contextmanager</code>","A decorator that turns a generator with one <code>yield</code> into a context manager."],["suppress","Stop an exception from propagating, by returning True from <code>__exit__</code>."]],
exr:"xpd6",
vbest:{y:"-aKFBoZpiqA",t:"Python Tutorial: Context Managers - Efficiently Managing Resources",c:"Corey Schafer",m:"20:37"},
vmore:[["mCoding: the ins and outs of context managers and try-finally (video)","https://www.youtube.com/watch?v=LBJlGwJ899Y","a second, deeper take on the same topic"]]});

MORE({id:"pydeep.gil",
hook:{s:`<p>A report takes 8 minutes of pure number crunching. Your laptop has 8 cores, so you split the work across 8 threads, expecting 1 minute. It still takes about 8 minutes, and the CPU monitor shows only one core busy.</p>`,
 q:`Why don't Python threads make number-crunching code faster, and what does?`,
 a:`standard CPython has a Global Interpreter Lock that lets only one thread run Python code at a time. You'll learn what the GIL is, why it exists, when it matters (CPU-bound) and when it doesn't (I/O-bound), and what to use instead.`},
obj:["Explain what the GIL is and why CPython has it (simple, fast reference counting)","Tell CPU-bound from I/O-bound work, and predict whether threads will help","Pick the right tool: threads or asyncio for waiting, processes (or C extensions) for computing, and estimate speedup with Amdahl's law"],
lvn:["What the lock is","Pick the right tool","Predict the speedup"],
pit:["Using threads to speed up pure-Python computation.","Thinking the GIL makes your own code thread-safe: <code>x += 1</code> can still lose updates between threads.","Assuming 8 workers make anything 8 times faster; the serial part limits the speedup."],
mcq:[["What does the GIL do in standard CPython?",["Lets only one thread execute Python bytecode at a time","Stops programs from using more than one process","Makes Python code run on the GPU"],0,"It's one lock around the interpreter. Threads take turns running Python code."],
 ["Which task gets faster with threads, despite the GIL?",["Calculating primes in a pure-Python loop","Downloading 50 web pages","Sorting a huge list in Python"],1,"Waiting for the network releases the GIL, so other threads run while one waits."],
 ["You need to speed up CPU-heavy pure-Python code on 8 cores. What do you use?",["More threads","<code>multiprocessing</code> or <code>ProcessPoolExecutor</code>","<code>asyncio</code>"],1,"Each process has its own interpreter and its own GIL, so they really run in parallel."],
 ["Why does CPython have a GIL at all?",["To make reference counting simple and safe without locking every object","Because Python is interpreted","To stop infinite loops"],0,"Every object has a reference count updated constantly; one global lock is far cheaper than a lock per object."],
 ["Does the GIL make <code>counter += 1</code> safe from lost updates between threads?",["Yes","No: it's several bytecode steps, and a thread switch can happen between them"],1,"Read, add and store are separate steps. Use a <code>threading.Lock</code> around shared updates."],
 ["Why can NumPy use several cores from one Python process?",["NumPy removes the GIL for the whole program","Its heavy loops run in C and release the GIL while they work","It secretly uses processes"],1,"C extensions can release the GIL during long computations that don't touch Python objects."],
 ["Stretch: 90% of a job can run in parallel. By Amdahl's law, what's the best possible speedup with unlimited workers?",["10×","90×","Unlimited"],0,"Speedup is at most 1 / (1 − p) = 1 / 0.1 = 10. The serial 10% never gets faster."]],
sum:`<p>The <b>Global Interpreter Lock</b> lets only one thread run Python bytecode at a time in standard CPython. It keeps reference counting simple and fast, and C extensions can release it.</p><p>So: <b>I/O-bound</b> work (network, disk, waiting) speeds up with threads or asyncio, because waiting releases the GIL. <b>CPU-bound</b> pure-Python work needs processes, or libraries like NumPy that compute in C. The GIL doesn't make your code thread-safe, and the serial part of any job caps the speedup (Amdahl's law). Free-threaded CPython builds without the GIL exist as an opt-in.</p>`,
gl:[["GIL","Global Interpreter Lock: allows one thread at a time to run Python bytecode in CPython."],["CPU-bound","Limited by computation; the processor is the bottleneck."],["I/O-bound","Limited by waiting for disk, network or other devices."],["thread","A sequence of execution inside a process, sharing its memory."],["process","A running program with its own memory and, in CPython, its own GIL."],["Amdahl's law","Speedup = 1 / ((1 − p) + p / n): the serial part limits parallel gains."],["free-threaded build","An opt-in CPython build without the GIL."]],
exr:"xpd7",
vbest:{y:"yBX89xUmnyk",t:"Python's Global Interpreter Lock (GIL): Concurrency, Threading, & Multitasking",c:"Real Python",m:"13:04"}});

MORE({id:"pydeep.threads",
hook:{s:`<p>Your service must call 3 slow APIs per request, then resize an uploaded photo. Done one after another it takes 4 seconds. Python offers <code>threading</code>, <code>multiprocessing</code> and <code>asyncio</code>, and each blog post says a different one is "the answer".</p>`,
 q:`Which kind of concurrency fits which job, and how do you avoid the bugs that come with sharing data?`,
 a:`threads share memory and suit blocking I/O, processes give real parallel CPU work, and asyncio juggles thousands of waits on one thread. You'll learn to pick one, use <code>concurrent.futures</code>, and protect shared state from race conditions and deadlocks.`},
obj:["Compare threading, multiprocessing and asyncio on parallelism, memory sharing, cost and best use","Explain race conditions (lost updates) and deadlocks, and how locks and lock ordering prevent them","Use <code>concurrent.futures</code> pools and estimate how long a batch of tasks takes with a given number of workers"],
lvn:["Which tool when","Share safely","Schedule the work"],
pit:["Updating shared data from several threads without a lock.","Taking two locks in different orders in different threads, which can deadlock.","Calling a blocking function (<code>time.sleep</code>, <code>requests.get</code>) inside async code, which freezes every task.","Starting a process per tiny task: process start-up and pickling cost more than the work."],
mcq:[["Which option runs CPU-heavy Python code on several cores at once?",["threading","multiprocessing","asyncio"],1,"Separate processes have separate interpreters and GILs, so they truly run in parallel."],
 ["Two threads each do <code>x = x + 1</code> once, starting from <code>x = 0</code>, with no lock. What can <code>x</code> end as?",["Always 2","1 or 2","Always 1"],1,"If both read 0 before either writes, one update is lost. That's a race condition."],
 ["Thread A holds lock 1 and waits for lock 2; thread B holds lock 2 and waits for lock 1. What is this?",["A race condition","A deadlock","Starvation"],1,"Each waits forever for the other. Always taking locks in the same global order prevents it."],
 ["How does asyncio decide when to switch between tasks?",["The OS interrupts at any moment","Only at <code>await</code> points","After every line"],1,"Switching is cooperative, so code between awaits runs without interruption; a blocking call stalls everything."],
 ["How do processes share data compared with threads?",["Processes share memory directly","Processes have separate memory, so data is pickled and sent between them","There's no difference"],1,"That separation is safer but costs time to copy data, so give processes big chunks of work."],
 ["5 tasks of 1 second each run on a <code>ThreadPoolExecutor(2)</code>. If they're all I/O waits, about how long does it take?",["1 s","3 s","5 s"],1,"Two run at a time: 1 s, 1 s, then the last one alone: 3 rounds of about 1 second."],
 ["Stretch: why is a <code>with lock:</code> block better than <code>lock.acquire()</code> … <code>lock.release()</code>?",["It's faster","It always releases the lock, even if the code inside raises","It allows two threads in at once"],1,"An exception between acquire and release would leave the lock held forever; <code>with</code> releases it in every case."]],
sum:`<p><b>Threads</b> share one process's memory: cheap to share data, but you need locks, and the GIL stops parallel CPU work. <b>Processes</b> run in parallel with separate memory: ideal for CPU-heavy work in big chunks. <b>asyncio</b> runs many coroutines on one thread, switching only at <code>await</code>: the lightest option for thousands of network waits.</p><p>Shared mutable state leads to <b>race conditions</b>; protect it with a lock held in a <code>with</code> block. Taking locks in inconsistent orders leads to <b>deadlocks</b>. <code>concurrent.futures</code> gives the same pool interface for threads and processes, so start there.</p>`,
gl:[["concurrency","Several tasks in progress at once, taking turns."],["parallelism","Several tasks running at the same instant on different cores."],["race condition","A bug where the result depends on how threads interleave."],["lock (mutex)","Lets only one thread at a time into a critical section."],["deadlock","Tasks waiting on each other forever, so none can continue."],["thread pool","A fixed group of worker threads that run submitted tasks."],["coroutine","A function that can pause at <code>await</code> and resume later."]],
exr:"xpd8",
vbest:{y:"Bv25Dwe84g0",t:"Thinking about Concurrency (keynote)",c:"Raymond Hettinger",m:"52:01"},
vmore:[["Corey Schafer: Python Threading Tutorial (video)","https://www.youtube.com/watch?v=IEEhzQoKtQU","hands-on with ThreadPoolExecutor"],["Corey Schafer: Python Multiprocessing Tutorial (video)","https://www.youtube.com/watch?v=fKl2JW_qrso","the process version of the same code"]]});

MORE({id:"pydeep.async",
hook:{s:`<p>A price checker visits 1,000 shop websites. Each request spends about 1 second waiting for the network, so one at a time takes 17 minutes, while your CPU sits idle 99% of the time.</p>`,
 q:`How can one thread keep a thousand slow network requests in flight at once?`,
 a:`with <code>async</code>/<code>await</code>, a task pauses while it waits and an event loop runs other tasks in the meantime. You'll learn coroutines, the event loop, <code>asyncio.gather</code>, limiting concurrency with a semaphore, and the one rule: never block the loop.`},
obj:["Explain what <code>async def</code>, <code>await</code> and the event loop do, and why it's concurrency without parallelism","Run coroutines concurrently with <code>asyncio.gather</code> and limit how many run at once with <code>asyncio.Semaphore</code>","Spot blocking calls in async code, and predict the order tasks finish in"],
lvn:["Await it","Run many at once","Build the loop"],
pit:["Calling a coroutine without <code>await</code>: it never runs, and Python warns \"coroutine was never awaited\".","Using <code>time.sleep</code> or a blocking HTTP library inside a coroutine, which freezes every task.","Awaiting tasks one by one in a loop when you meant to run them together with <code>gather</code>.","Firing 10,000 requests at once with no limit and getting rate-limited or out of sockets."],
mcq:[["What does calling <code>fetch()</code> do when <code>fetch</code> is an <code>async def</code> function?",["Runs it to the end","Returns a coroutine object; nothing runs until it's awaited or scheduled","Starts a new thread"],1,"Coroutines are lazy, like generators. <code>await fetch()</code> or <code>asyncio.create_task(fetch())</code> actually runs it."],
 ["Three coroutines each <code>await asyncio.sleep(1)</code>, run with <code>asyncio.gather</code>. About how long does it take?",["1 second","3 seconds"],0,"While one waits, the loop runs the others, so the waits overlap."],
 ["Inside a coroutine you call <code>time.sleep(2)</code>. What happens?",["Only this task pauses","Every task on the loop freezes for 2 seconds","Python converts it to asyncio.sleep"],1,"<code>time.sleep</code> blocks the thread, and the loop runs on that thread. Use <code>await asyncio.sleep(2)</code>."],
 ["What is <code>asyncio.Semaphore(10)</code> used for?",["Running 10 threads","Letting at most 10 tasks into a section at once","Retrying 10 times"],1,"<code>async with sem:</code> around the request caps concurrency, which protects servers and your own resources."],
 ["Does asyncio make CPU-heavy code faster?",["Yes, it uses all cores","No: it's one thread, so it only helps when tasks spend time waiting"],1,"It's concurrency, not parallelism. For CPU work use processes, or <code>asyncio.to_thread</code>/executors for blocking calls."],
 ["Where can the event loop switch to another task?",["Anywhere","Only at an <code>await</code> on something that isn't ready yet"],1,"That's why async code has fewer race conditions than threads: code between awaits isn't interrupted."],
 ["Stretch: tasks waiting 3 s, 1 s and 2 s are gathered. In what order do they finish?",["3 s, 1 s, 2 s (the order given)","1 s, 2 s, 3 s"],1,"They wait at the same time, so the shortest wait finishes first. <code>gather</code> still returns results in the order you passed them."]],
sum:`<p><code>async def</code> defines a <b>coroutine</b>; <code>await</code> marks a point where it can pause while something it needs isn't ready. The <b>event loop</b> runs one coroutine until it awaits, then switches to another that's ready, so many waits overlap on a single thread.</p><p>Use <code>asyncio.gather</code> to run coroutines together, <code>asyncio.Semaphore</code> to cap how many run at once, and <code>asyncio.run(main())</code> as the entry point. Never block the loop: use async libraries, or <code>asyncio.to_thread</code> for blocking calls. It shines for network servers, scrapers and chat apps; it doesn't speed up CPU work.</p>`,
gl:[["coroutine","A function defined with <code>async def</code> that can pause at <code>await</code>."],["<code>await</code>","Pauses the coroutine until the awaited thing is done, letting others run."],["event loop","The scheduler that runs coroutines and resumes them when what they wait for is ready."],["task","A coroutine scheduled to run on the loop (<code>asyncio.create_task</code>)."],["<code>asyncio.gather</code>","Runs several awaitables concurrently and collects their results in order."],["semaphore","A counter that limits how many tasks can be inside a section at once."]],
exr:"xpd9",
vbest:{y:"ftmdDlwMwwQ",t:"Intro to async Python | Writing a Web Crawler",c:"mCoding",m:"14:23"}});

MORE({id:"pydeep.typing",
hook:{s:`<p>A function <code>def ship(order, express)</code> is called with <code>ship("A17", "no")</code>. It runs, treats the non-empty string <code>"no"</code> as true, and ships express. You also write the same 20 lines of <code>__init__</code>, <code>__repr__</code> and <code>__eq__</code> for every small data class.</p>`,
 q:`How do you say what types your code expects, catch mistakes before running, and stop writing boilerplate classes?`,
 a:`type hints document the types and let tools check them, and <code>@dataclass</code> writes the boilerplate methods for you. You'll learn the hint syntax, what is (and isn't) checked at runtime, and how to use dataclasses safely.`},
obj:["Write type hints for variables, parameters and return values, including <code>list[int]</code>, <code>dict[str, int]</code>, <code>X | None</code> and unions","Explain that hints aren't enforced at runtime, and which tools do use them (mypy, pyright, Pydantic, dataclasses)","Use <code>@dataclass</code> with defaults, <code>field(default_factory=list)</code>, <code>frozen=True</code> and <code>order=True</code>"],
lvn:["Label the types","Dataclasses","Check hints yourself"],
pit:["Expecting Python to raise an error when a hint is wrong at runtime.","Writing <code>items: list = []</code> in a dataclass: Python refuses it; use <code>field(default_factory=list)</code>.","Forgetting that <code>Optional[int]</code> means <code>int | None</code>, not \"the argument is optional\".","Treating <code>True</code> as a valid <code>int</code> when validating: bool is a subclass of int."],
mcq:[["<code>def add(a: int, b: int) -> int</code> is called as <code>add(\"x\", \"y\")</code>. What happens?",["TypeError from the hint","It returns <code>\"xy\"</code>: hints aren't checked when the code runs"],1,"Hints are metadata. A static checker like mypy would flag the call before you run it."],
 ["What does <code>Optional[str]</code> mean?",["The parameter can be left out","The value is a <code>str</code> or <code>None</code>"],1,"It's the same as <code>str | None</code>. Whether the parameter has a default is a separate question."],
 ["Which methods does <code>@dataclass</code> generate by default?",["<code>__init__</code>, <code>__repr__</code> and <code>__eq__</code>","Only <code>__init__</code>","<code>__hash__</code> and <code>__lt__</code>"],0,"<code>order=True</code> adds comparisons, and <code>frozen=True</code> makes it immutable and hashable."],
 ["How do you give a dataclass field an empty list as its default?",["<code>tags: list = []</code>","<code>tags: list = field(default_factory=list)</code>"],1,"A plain <code>[]</code> would be shared by every instance, so dataclasses refuse it. The factory makes a new list per object."],
 ["What does <code>frozen=True</code> do?",["Makes the class faster","Assigning a field after creation raises an error, and instances become hashable"],1,"Frozen dataclasses are safe as dict keys and set members."],
 ["Which tool checks type hints without running your code?",["pytest","mypy (or pyright)","pip"],1,"Static type checkers read the hints and report mismatches. Pydantic is different: it validates data at runtime."],
 ["Stretch: why is <code>isinstance(True, int)</code> True?",["A bug in Python","<code>bool</code> is a subclass of <code>int</code>"],1,"<code>True == 1</code> and <code>False == 0</code>. A strict validator must check for bool first."]],
sum:`<p><b>Type hints</b> (<code>name: str</code>, <code>-> float</code>, <code>list[int]</code>, <code>X | None</code>) document what your code expects. Python doesn't enforce them at runtime; static checkers (mypy, pyright) and your editor use them to catch mistakes early, and libraries like Pydantic and FastAPI read them to validate data.</p><p><b>Dataclasses</b> turn annotated class attributes into fields and generate <code>__init__</code>, <code>__repr__</code> and <code>__eq__</code>. Use <code>field(default_factory=…)</code> for mutable defaults, <code>frozen=True</code> for immutable hashable values, and <code>order=True</code> to sort.</p>`,
gl:[["type hint","An annotation that says which type a value should have."],["static type checker","A tool (mypy, pyright) that checks hints without running the code."],["<code>Optional[X]</code>","Shorthand for <code>X | None</code>."],["union","A value that may be one of several types: <code>int | str</code>."],["dataclass","A class whose boilerplate methods are generated from its annotated fields."],["<code>default_factory</code>","A function a dataclass calls to make a fresh default for each instance."],["frozen","A dataclass whose fields can't be reassigned, which makes it hashable."]],
exr:"xpd10",
vbest:{y:"vBH6GRJ1REM",t:"Python dataclasses will save you HOURS, also featuring attrs",c:"mCoding",m:"8:50"},
vmore:[["Corey Schafer: Type Hints, from basic annotations to advanced generics (video)","https://www.youtube.com/watch?v=RwH2UzC2rIo","the full tour of the hint syntax"]]});

MORE({id:"pydeep.pytest",
hook:{s:`<p>You fix a bug in the discount code on Friday. On Monday, customers report that the free-shipping rule broke. Nobody noticed, because checking every rule by hand after each change takes an hour, so nobody does it.</p>`,
 q:`How do you know, in seconds, that a change didn't break something that used to work?`,
 a:`automated tests check your code's promises every time you run them. You'll learn to write tests with pytest: plain asserts, testing for errors, running a table of cases with <code>parametrize</code>, fixtures for setup, and how to choose cases that actually catch bugs.`},
obj:["Write pytest tests with plain <code>assert</code>, Arrange-Act-Assert structure and descriptive names","Test errors with <code>pytest.raises</code>, many inputs with <code>@pytest.mark.parametrize</code>, and shared setup with fixtures","Choose test cases that catch real bugs (edges, boundaries, each rule), and replace slow or external parts with fakes"],
lvn:["Assert it","Cases that catch bugs","Build a test runner"],
pit:["Testing only the happy path, so the edge cases ship broken.","One huge test that checks ten things: when it fails you don't know which.","Tests that depend on each other's order or on shared state.","Calling the real network, clock or database in unit tests, so they're slow and flaky."],
mcq:[["How does pytest find your tests by default?",["Any function in any file","Functions named <code>test_*</code> in files named <code>test_*.py</code> or <code>*_test.py</code>"],1,"Follow the naming convention and pytest collects them automatically."],
 ["How do you check that <code>withdraw(-5)</code> raises ValueError?",["<code>assert withdraw(-5) == ValueError</code>","<code>with pytest.raises(ValueError): withdraw(-5)</code>"],1,"The test passes only if that exception is raised inside the block."],
 ["What is <code>@pytest.mark.parametrize</code> for?",["Running one test function over a table of inputs and expected outputs","Running tests in parallel","Skipping slow tests"],0,"Each row becomes its own test case, reported separately."],
 ["What is a fixture?",["A test that always passes","A function that provides setup (an object, a temp file, a database) to the tests that ask for it by name"],1,"Tests list the fixture as a parameter, and pytest builds it for each test (or per module/session if you choose)."],
 ["<code>is_palindrome</code> should ignore case. Which test case would catch a version that forgot?",["<code>'abba'</code>","<code>'Abba'</code>","<code>'abc'</code>"],1,"Only an input with mixed case distinguishes the buggy version from the correct one."],
 ["Your function calls a payment API. How should a unit test handle that?",["Call the real API","Replace the client with a fake or mock that returns canned responses"],1,"Unit tests should be fast and repeatable; a few separate integration tests can use the provider's sandbox."],
 ["Stretch: what's the main point of the Arrange-Act-Assert pattern?",["Speed","Each test sets up its data, does one thing, then checks the outcome, so it's easy to read and to tell what failed"],1,"Clear structure makes failures obvious and keeps tests independent."]],
sum:`<p>A test is a small function that checks one promise your code makes. With <b>pytest</b> you write plain functions named <code>test_…</code> using <code>assert</code>, and run them all with one command.</p><p>Use <code>pytest.raises</code> for expected errors, <code>parametrize</code> for tables of cases, and <b>fixtures</b> for setup. Good tests are fast, independent and focused on behaviour; good test cases target edges, boundaries and each rule separately, because those are where bugs live. Replace slow or external parts (network, clock, database) with fakes.</p>`,
gl:[["unit test","A small, fast test of one piece of behaviour."],["assertion","A check that must be true, or the test fails."],["<code>pytest.raises</code>","A context manager that passes only if the block raises the given exception."],["parametrize","Running one test over many input/expected rows."],["fixture","Reusable setup that pytest provides to tests by parameter name."],["mock / fake","A stand-in for a real dependency that returns controlled results."],["edge case","An input at the boundary of what the code handles: empty, zero, one item, the maximum."]],
exr:"xpd11",
vbest:{y:"EgpLj86ZHFQ",t:"Please Learn How To Write Tests in Python… • Pytest Tutorial",c:"Tech With Tim",m:"33:10"},
vmore:[["anthonywritescode: pytest fixtures, everything you need to know (video)","https://www.youtube.com/watch?v=ScEQRKwUePI","from a pytest core developer"]]});

MORE({id:"pydeep.memory",
hook:{s:`<p>A web service's memory grows by 50 MB an hour until it's restarted every night. Python is supposed to manage memory for you, so where is it going?</p>`,
 q:`When does Python free an object, and how can a program still leak memory?`,
 a:`CPython frees most objects the moment nothing refers to them (reference counting), and a separate collector handles groups that refer to each other (cycles). You'll learn both, and why "leaks" in Python are almost always objects you're still accidentally holding on to.`},
obj:["Explain reference counting: what raises and lowers an object's count, and that it's freed at zero","Explain why reference cycles need the cyclic garbage collector, and identify which objects are in a cycle","Find the real causes of Python memory growth (caches, globals, listeners) and the tools to investigate (<code>tracemalloc</code>, <code>__slots__</code>, weak references)"],
lvn:["Count the references","Cycles and the collector","Find the leak"],
pit:["Thinking <code>del x</code> deletes the object; it only removes one name.","Unbounded caches or lists at module level that grow forever.","Assuming freed memory goes straight back to the operating system; Python often keeps it for reuse."],
mcq:[["When is an object freed in CPython?",["When the function ends","When its reference count drops to zero (or the cycle collector finds it unreachable)","Only when gc.collect() is called"],1,"Most objects go the moment the last reference disappears."],
 ["What does <code>del a</code> do when <code>b = a</code> also exists?",["Frees the object","Removes the name <code>a</code>; the object lives on, because <code>b</code> still refers to it"],1,"<code>del</code> removes a name, which lowers the count by one."],
 ["<code>a.other = b</code> and <code>b.other = a</code>, then both names are deleted. What frees them?",["Reference counting, immediately","The cyclic garbage collector, later","Nothing, ever"],1,"Each still has a count of 1 from the other, so refcounting can't free them; the cycle collector finds unreachable cycles."],
 ["Which is the most common cause of growing memory in a Python service?",["The GIL","Objects kept reachable by accident: a growing cache, a global list, listeners never removed","Reference counting bugs in CPython"],1,"If something still refers to an object, it's not garbage. Bound your caches."],
 ["What does <code>__slots__</code> do?",["Makes a class thread-safe","Fixes the set of attributes, so instances skip the per-object dict and use less memory"],1,"Useful when you create millions of small objects."],
 ["Which tool shows where in your code memory was allocated?",["<code>tracemalloc</code>","<code>dis</code>","<code>timeit</code>"],0,"Take snapshots before and after, and compare the biggest differences by line."],
 ["Stretch: what is a weak reference for?",["Referring to an object without keeping it alive, for example in a cache","Making references faster"],0,"<code>weakref</code> lets the object be freed when nothing else needs it."]],
sum:`<p>Every CPython object has a <b>reference count</b>: names, list slots, attributes and arguments pointing at it. When the count hits zero the object is freed immediately. <b>Reference cycles</b> keep counts above zero, so a <b>generational garbage collector</b> periodically finds groups no longer reachable from your program and frees them.</p><p>Memory "leaks" in Python are almost always objects you still reference: unbounded caches, module-level lists, closures and listeners. Investigate with <code>tracemalloc</code>; shrink many small objects with <code>__slots__</code>; break unwanted ownership with <code>weakref</code>.</p>`,
gl:[["reference count","How many references point at an object."],["reference cycle","Objects that refer to each other, so their counts never reach zero."],["garbage collector (gc)","CPython's collector that finds and frees unreachable cycles."],["generations","Groups of objects by age; young ones are checked most often."],["<code>__slots__</code>","A fixed attribute list that saves memory per instance."],["weak reference","A reference that doesn't keep the object alive."],["<code>tracemalloc</code>","A standard-library tool that tracks where memory was allocated."]],
exr:"xpd12",
vbest:{y:"F6u5rhUQ6dU",t:"Memory Management in Python - The Basics (PyCon 2016)",c:"Nina Zakharenko",m:"27:01"}});

MORE({id:"pydeep.bytecode",
hook:{s:`<p>Two versions of the same function: one uses a global variable inside a loop, one copies it into a local first. The second is noticeably faster, though the code looks almost identical.</p>`,
 q:`What does Python actually do with your source code, and why do small changes affect speed?`,
 a:`CPython compiles your code to bytecode, a list of small instructions, then a virtual machine runs them using a stack. You'll learn the pipeline (source → tree → bytecode → VM), read bytecode with <code>dis</code>, and build a tiny stack machine yourself.`},
obj:["Describe CPython's pipeline: tokens, AST, bytecode (cached in .pyc) and the stack-based virtual machine","Read simple bytecode from <code>dis</code> and explain why local variable access is cheaper than global","Work with Python's own AST (<code>ast</code> module) and execute stack-machine instructions by hand or in code"],
lvn:["Read the steps","Walk the tree","Build a VM"],
pit:["Thinking Python is interpreted line by line from the source; it runs compiled bytecode.","Expecting .pyc files to make code run faster; they only skip recompiling on import.","Assuming bytecode is stable between Python versions; it changes often."],
mcq:[["What runs when you execute a Python script in CPython?",["The source text, read line by line","Bytecode compiled from the source, executed by a virtual machine","Native machine code compiled ahead of time"],1,"Source becomes an AST, then bytecode, which the VM loop executes."],
 ["What is in a <code>.pyc</code> file?",["Encrypted source","Cached bytecode for a module, so it doesn't need recompiling on the next import","Machine code"],1,"It saves compile time, not run time."],
 ["What does <code>dis.dis(func)</code> show?",["The function's source","The bytecode instructions of the function","Its memory use"],1,"Use it to see what an expression really compiles to."],
 ["CPython's VM is stack-based. What does <code>BINARY_OP (+)</code> do?",["Adds two registers","Pops two values off the stack, adds them, pushes the result"],1,"Most instructions push values, pop them or both."],
 ["Why is reading a local variable usually faster than a global?",["Locals are stored in a fixed array slot; globals need a dictionary lookup","Globals are compressed"],0,"<code>LOAD_FAST</code> indexes an array; <code>LOAD_GLOBAL</code> searches the module dict (with caching in newer versions)."],
 ["Which module turns source code into a syntax tree you can inspect?",["<code>ast</code>","<code>dis</code>","<code>inspect</code>"],0,"<code>ast.parse(src)</code> returns the tree; linters and formatters are built on it."],
 ["Stretch: what did Python 3.11 add that made it much faster?",["A JIT compiler enabled by default","A specialising adaptive interpreter that rewrites hot instructions for the types it actually sees"],1,"The specialising interpreter is on in every build; an experimental JIT came later as an option."]],
sum:`<p>CPython turns source into <b>tokens</b>, then an <b>AST</b> (syntax tree), then <b>bytecode</b>: small instructions like <code>LOAD_FAST</code>, <code>BINARY_OP</code> and <code>RETURN_VALUE</code>. Bytecode for imported modules is cached in <code>__pycache__/*.pyc</code>. A <b>stack-based virtual machine</b> runs it: instructions push and pop values on a stack.</p><p><code>dis</code> shows bytecode and <code>ast</code> shows the tree. This explains real performance facts: locals beat globals, function calls cost something, and since 3.11 the interpreter specialises hot instructions. Other implementations, like PyPy, use a JIT.</p>`,
gl:[["AST","Abstract syntax tree: the code's structure as a tree of nodes."],["bytecode","The low-level instructions CPython's VM executes."],["virtual machine","The interpreter loop that executes bytecode."],["stack machine","A VM whose instructions work by pushing and popping a stack of values."],["<code>.pyc</code>","A cached file of compiled bytecode."],["<code>dis</code>","The module that disassembles bytecode into readable instructions."],["JIT","Just-in-time compilation of hot code to machine code while the program runs."]],
exr:"xpd13",
vbest:{y:"cSSpnq362Bk",t:"A Bit about Bytes: Understanding Python Bytecode (PyCon 2018)",c:"James Bennett",m:"29:45"}});

// One more interview question each, for the question drill.
MORE({id:"pydeep.generators",q:[{q:"What does <code>yield from</code> do, and what happens if you iterate a generator twice?",a:`<p><code>yield from sub()</code> hands control to another generator (or any iterable): every value it yields goes straight to your caller, and its return value becomes the value of the <code>yield from</code> expression. A generator can be used only once: after it's exhausted, iterating it again gives nothing, so make a new one (call the function again) or store the results in a list if you need them twice.</p>`}]});
MORE({id:"pydeep.context",q:[{q:"What does <code>__exit__</code> receive, and when should it return True?",a:`<p><code>__exit__(exc_type, exc, tb)</code> gets the exception's class, the exception object and the traceback, or three <code>None</code>s if the block finished normally. Returning True tells Python the exception was handled and must not propagate. Do that only for exceptions you deliberately handle (like <code>contextlib.suppress</code> does); returning True by accident silently hides bugs.</p>`}]});
MORE({id:"pydeep.async",q:[{q:"How do you limit an async scraper to 10 requests at a time?",a:`<p>Create <code>sem = asyncio.Semaphore(10)</code> and wrap each request in <code>async with sem:</code>. Start all tasks with <code>asyncio.gather</code> (or a <code>TaskGroup</code>); at most 10 are inside the block at once and the rest wait for a slot. Without a limit you can exhaust sockets, hit rate limits, or overload the server.</p>`}]});
MORE({id:"pydeep.pytest",q:[{q:"What are pytest fixtures, and how do they differ from setUp methods?",a:`<p>A fixture is a function decorated with <code>@pytest.fixture</code> that builds something a test needs (an object, a temp directory, a database connection). A test asks for it by naming it as a parameter, and pytest creates it, optionally with a scope (function, module, session) and teardown code after a <code>yield</code>. Unlike one big <code>setUp</code>, each test gets only what it asks for, and fixtures can depend on other fixtures.</p>`}]});
MORE({id:"pydeep.bytecode",q:[{q:"How would you see what bytecode a function compiles to, and why might you look?",a:`<p>Call <code>dis.dis(func)</code> (or iterate <code>dis.get_instructions(func)</code>). You'd look to understand why one version of some code is faster (for example, a global lookup inside a loop versus a local), to see what a construct really does (like how <code>a += 1</code> isn't atomic), or out of curiosity about how Python works. Bytecode changes between Python versions, so don't depend on exact instructions.</p>`}]});

// Test yourself: output and code-reading questions mixed in with the multiple choice above.
MORE({id:"pydeep.names",mcq:[
{k:"out",code:R`x = 1
def f():
    x = 2
    def g():
        nonlocal x
        x += 1
    g()
    return x
print(f(), x)`,a:"3 1",why:"<code>nonlocal x</code> in <code>g</code> rebinds the <code>x</code> of <code>f</code> (2 → 3). The global <code>x</code> is never touched, so it stays 1."},
{k:"out",code:R`a = [1, 2]
b = a
b += [3]
c = a[:]
c.append(4)
print(a, b is a, c is a)`,a:"[1, 2, 3] True False",why:"<code>b += [3]</code> extends the same list in place, so <code>a</code> sees it and <code>b</code> is still <code>a</code>. <code>a[:]</code> makes a new list, so appending to <code>c</code> leaves <code>a</code> alone."},
{k:"pick",q:"Calling <code>bump()</code> raises an error. Which one?",code:R`count = 0
def bump():
    count += 1
    return count`,o:["NameError: name 'count' is not defined","UnboundLocalError: count is used before it gets a value","No error: it returns 1","TypeError"],a:1,why:"Because <code>bump</code> assigns to <code>count</code>, the compiler makes <code>count</code> local for the whole function. Reading it before the assignment raises <code>UnboundLocalError</code>. Fix it with <code>global count</code> or by passing the value in."},
{k:"val",q:"How many entries does <code>funcs</code> end with, and what does <code>funcs[0]()</code> return?",code:R`funcs = []
for i in range(3):
    funcs.append(lambda: i)
answer = (len(funcs), funcs[0]())`,a:["(3, 2)","3, 2","3 2"],ev:"answer",why:"Three lambdas are stored, but each looks up <code>i</code> when it is <i>called</i>, not when it is made. By then the loop has finished with <code>i == 2</code>. Use <code>lambda i=i: i</code> to capture the value."}]});
MORE({id:"pydeep.oop",mcq:[
{k:"out",code:R`class A:
    def hi(self): return "A"
class B(A):
    def hi(self): return "B" + super().hi()
class C(A):
    def hi(self): return "C" + super().hi()
class D(B, C):
    pass
print(D().hi())`,a:"BCA",why:"The MRO of <code>D</code> is D, B, C, A. <code>super()</code> in <code>B</code> means \"the next class after B in the instance's MRO\", which is C, not A. So the calls go B → C → A."},
{k:"out",code:R`class Counter:
    total = 0
    def __init__(self):
        self.total += 1
a = Counter(); b = Counter()
print(Counter.total, a.total, b.total)`,a:"0 1 1",why:"<code>self.total += 1</code> reads the class attribute (0) and then <i>assigns</i> to the instance, creating an instance attribute. The class attribute is never changed. Write <code>Counter.total += 1</code> to share the count."},
{k:"val",q:"What is <code>D.__mro__</code>, written as class names separated by commas?",code:R`class A: pass
class B(A): pass
class C(A): pass
class D(B, C): pass
answer = ", ".join(k.__name__ for k in D.__mro__)`,a:["D, B, C, A, object","D,B,C,A,object"],ev:"answer",why:"C3 linearisation keeps each class before its parents and keeps the order of the bases (B before C). A comes after both of its children, and <code>object</code> is always last."},
{k:"pick",q:"What does the last line print?",code:R`class Temp:
    def __init__(self, c): self._c = c
    @property
    def f(self): return self._c * 9 / 5 + 32
t = Temp(100)
t._c = 0
print(t.f)`,o:["212.0","32.0","AttributeError","0"],a:1,why:"A property is computed each time it is read, so it uses the current <code>_c</code> (0): 0 × 9 / 5 + 32 = 32.0. Nothing is cached."}]});
MORE({id:"pydeep.dunder",mcq:[
{k:"out",code:R`class V:
    def __init__(self, x): self.x = x
    def __add__(self, o): return V(self.x + o.x)
    def __radd__(self, o): return V(self.x + o)
    def __repr__(self): return f"V({self.x})"
print(V(1) + V(2), sum([V(1), V(2)]))`,a:"V(3) V(3)",why:"<code>V(1) + V(2)</code> calls <code>__add__</code>. <code>sum</code> starts from 0, and <code>0 + V(1)</code> fails for int, so Python tries <code>V(1).__radd__(0)</code>, which gives V(1). Then V(1) + V(2) uses <code>__add__</code>."},
{k:"out",code:R`class P:
    def __init__(self, n): self.n = n
    def __eq__(self, o): return self.n == o.n
print(P(1) == P(1), P(1) in [P(1)])
try:
    {P(1)}
except TypeError:
    print("unhashable")`,a:"True True\nunhashable",why:"Defining <code>__eq__</code> without <code>__hash__</code> sets <code>__hash__</code> to None, so instances can't go in a set or be dict keys. <code>in</code> on a list only needs <code>==</code>, so it still works."},
{k:"pick",q:"Which method should you add so that <code>len(b)</code> works?",code:R`class Bag:
    def __init__(self): self.items = []
    def add(self, x): self.items.append(x)
b = Bag(); b.add(1)
print(len(b))`,o:["def len(self): return len(self.items)","def __len__(self): return len(self.items)","def __size__(self): return len(self.items)","def count(self): return len(self.items)"],a:1,why:"<code>len(obj)</code> calls <code>type(obj).__len__(obj)</code>. A method named plain <code>len</code> is just an ordinary method; Python never looks for it."},
{k:"val",q:"What does <code>bool(Box([]))</code> return?",code:R`class Box:
    def __init__(self, items): self.items = items
    def __len__(self): return len(self.items)`,a:"False",ev:"bool(Box([]))",why:"With no <code>__bool__</code>, Python falls back to <code>__len__</code>: a length of 0 is falsy. That's why empty containers are false."}]});
MORE({id:"pydeep.decorators",mcq:[
{k:"out",code:R`def shout(f):
    def wrapper(*a):
        return f(*a).upper() + "!"
    return wrapper
def twice(f):
    def wrapper(*a):
        return f(*a) * 2
    return wrapper
@shout
@twice
def hi(name): return "hi " + name
print(hi("bo"))`,a:"HI BOHI BO!",why:"Decorators apply bottom-up: <code>hi = shout(twice(hi))</code>. <code>twice</code> runs first, giving \"hi bohi bo\", then <code>shout</code> uppercases it and adds one \"!\"."},
{k:"out",code:R`calls = []
def log(f):
    calls.append("decorating " + f.__name__)
    def w(): calls.append("calling"); return f()
    return w
@log
def go(): return 1
print(len(calls))
go(); go()
print(calls)`,a:"1\n['decorating go', 'calling', 'calling']",why:"The decorator body runs once, when the <code>def</code> is executed. Only the wrapper runs on each call."},
{k:"val",q:"What is <code>add.__name__</code> after decorating?",code:R`def deco(f):
    def wrapper(*a, **k): return f(*a, **k)
    return wrapper
@deco
def add(a, b): return a + b`,a:"wrapper",ev:"add.__name__",why:"The name <code>add</code> now refers to <code>wrapper</code>, so its metadata is wrapper's. Put <code>@functools.wraps(f)</code> on <code>wrapper</code> to copy over the name, docstring and signature info."},
{k:"pick",q:"<code>@retry(3)</code> should call the function up to 3 times. Which line is wrong?",code:R`def retry(n):                  # line 1
    def deco(f):               # line 2
        def w(*a):             # line 3
            for _ in range(n):
                try: return f(*a)
                except ValueError: pass
            raise ValueError("gave up")
        return w               # line 8
    return w                   # line 9`,o:["line 1","line 3","line 8","line 9"],a:3,why:"A decorator factory returns the decorator: line 9 must be <code>return deco</code>. As written it raises NameError because <code>w</code> only exists inside <code>deco</code>."}]});
MORE({id:"pydeep.generators",mcq:[
{k:"out",code:R`def gen():
    print("start")
    yield 1
    print("middle")
    yield 2
g = gen()
print("made")
print(next(g))
print(list(g))`,a:"made\nstart\n1\nmiddle\n[2]",why:"Calling <code>gen()</code> runs none of the body. The first <code>next</code> runs up to the first <code>yield</code>; <code>list</code> resumes from there and collects what's left."},
{k:"out",code:R`squares = (x * x for x in range(4))
print(sum(squares))
print(sum(squares))`,a:"14\n0",why:"A generator can only be consumed once. The first <code>sum</code> uses up 0 + 1 + 4 + 9 = 14; the second sees an empty generator and returns 0."},
{k:"val",q:"What is the value of <code>result</code>?",code:R`def inner():
    yield 1
    yield 2
    return "done"
def outer():
    r = yield from inner()
    yield r
result = list(outer())`,a:["[1, 2, 'done']","[1, 2, done]"],ev:"result",why:"<code>yield from</code> passes inner's values through, and its value is inner's <code>return</code> value. <code>outer</code> then yields that too."},
{k:"pick",q:"Which line makes this use O(n) memory instead of O(1)?",code:R`def total_size(path):
    with open(path) as f:                  # line 2
        sizes = [len(l) for l in f]        # line 3
        return sum(sizes)                  # line 4`,o:["line 2","line 3","line 4","none: it is already O(1)"],a:1,why:"The list comprehension stores every length before summing. <code>sum(len(l) for l in f)</code> streams the lines one at a time instead."}]});
MORE({id:"pydeep.context",mcq:[
{k:"out",code:R`class Tag:
    def __init__(self, n): self.n = n
    def __enter__(self): print("<" + self.n + ">"); return self
    def __exit__(self, *e): print("</" + self.n + ">")
with Tag("a"), Tag("b"):
    print("hi")`,a:"<a>\n<b>\nhi\n</b>\n</a>",why:"Several managers in one <code>with</code> nest left to right: entered a then b, exited in reverse (b then a), like a stack."},
{k:"out",code:R`class Quiet:
    def __enter__(self): return self
    def __exit__(self, t, e, tb):
        print("exit", t.__name__ if t else None)
        return t is KeyError
with Quiet():
    {}["x"]
print("after")`,a:"exit KeyError\nafter",why:"<code>__exit__</code> gets the exception and returns True for KeyError, so the exception is swallowed and the program carries on."},
{k:"val",q:"What is <code>log</code> after this runs?",code:R`from contextlib import contextmanager
log = []
@contextmanager
def step(name):
    log.append("in " + name)
    try:
        yield
    finally:
        log.append("out " + name)
try:
    with step("x"):
        raise ValueError
except ValueError:
    log.append("caught")`,a:["['in x', 'out x', 'caught']"],ev:"log",why:"The exception is raised inside the generator at the <code>yield</code>; the <code>finally</code> runs (\"out x\") and the exception keeps going, to be caught outside."},
{k:"pick",q:"What's wrong with this context manager?",code:R`from contextlib import contextmanager
@contextmanager
def opened(path):
    f = open(path)
    yield f
    f.close()`,o:["It must return f, not yield it","If the with-block raises, f.close() never runs","contextmanager needs a class","Nothing"],a:1,why:"An exception in the block is raised at the <code>yield</code>, skipping the line after it. Wrap the yield in <code>try:</code> / <code>finally: f.close()</code>."}]});
MORE({id:"pydeep.gil",mcq:[
{k:"val",q:"Ignoring overhead, about how many seconds does this take with 4 threads, given the GIL?",code:R`# each job is pure-Python number crunching that takes 1 s on one core
jobs = 4
threads = 4`,a:["4","4 s","4 seconds"],why:"Pure-Python bytecode only runs in one thread at a time under the GIL, so 4 one-second CPU jobs still take about 4 s with threads. Use processes for CPU-bound work."},
{k:"val",q:"And roughly how long with 4 threads if each job is instead 1 s spent waiting on a network reply?",code:R`# each job: send a request, wait ~1 s for the reply, done
jobs = 4
threads = 4`,a:["1","1 s","1 second"],why:"A thread releases the GIL while it waits on I/O, so the four waits overlap: about 1 s in total. That's why threads still help for I/O-bound work."},
{k:"out",code:R`import sys
print(sys.getswitchinterval())`,a:"0.005",why:"CPython asks the thread holding the GIL to let go every 5 ms (the switch interval) so other threads get a turn. That's why threads interleave even in pure-Python code, and why unprotected read-then-write code can lose updates."},
{k:"out",code:R`n = 0
def work():
    global n
    for _ in range(3):
        tmp = n
        n = tmp + 1
work(); work()
print(n)`,a:"6",why:"Run one after the other, it's correct. With threads, the read <code>tmp = n</code> and the write could interleave and lose updates, because the GIL can switch threads between bytecodes. The GIL does not make your read-then-write atomic."}]});
MORE({id:"pydeep.threads",mcq:[
{k:"out",code:R`import queue
q = queue.Queue()
for x in [3, 1, 2]:
    q.put(x)
print(q.get(), q.qsize())
pq = queue.PriorityQueue()
for x in [3, 1, 2]:
    pq.put(x)
print(pq.get(), pq.qsize())`,a:"3 2\n1 2",why:"<code>Queue</code> is first-in first-out, so 3 comes out first. <code>PriorityQueue</code> always hands back the smallest item."},
{k:"out",code:R`import threading
lock = threading.RLock()
def outer():
    with lock:
        return inner()
def inner():
    with lock:
        return "ok"
print(outer())`,a:"ok",why:"An <code>RLock</code> can be acquired again by the thread that already holds it. With a plain <code>Lock</code> this would deadlock, because <code>inner</code> waits for a lock its own thread holds."},
{k:"pick",q:"Two threads run <code>transfer(a, b)</code> and <code>transfer(b, a)</code> at the same time. Which change prevents a deadlock?",code:R`def transfer(src, dst, amt):
    with src.lock:
        with dst.lock:
            src.bal -= amt
            dst.bal += amt`,o:["Use RLock instead of Lock","Always take the two locks in a fixed order (for example by account id)","Add time.sleep(0) between the two with lines","Make bal a global"],a:1,why:"Deadlock needs a cycle: thread 1 holds a and waits for b, thread 2 holds b and waits for a. Taking locks in one global order (lower id first) makes a cycle impossible."},
{k:"val",q:"How many results does <code>pool.map</code> return, and in what order? (Write the list.)",code:R`from concurrent.futures import ThreadPoolExecutor
def sq(x): return x * x
# with ThreadPoolExecutor(4) as pool:
#     out = list(pool.map(sq, [3, 1, 2]))
out = list(map(sq, [3, 1, 2]))  # same result, without starting threads`,a:"[9, 1, 4]",ev:"out",why:"<code>Executor.map</code> returns results in the order of the inputs, whatever order they finish in. Use <code>as_completed</code> if you want them as they finish."}]});
MORE({id:"pydeep.async",mcq:[
{k:"out",code:R`import asyncio
async def job(name, delay, log):
    await asyncio.sleep(delay)
    log.append(name)
async def main():
    log = []
    await asyncio.gather(job("a", 0.02, log), job("b", 0.01, log))
    print(log)
asyncio.run(main())`,a:"['b', 'a']",why:"Both jobs start together; b's sleep ends first, so it appends first. <code>gather</code> runs them concurrently (its <i>return values</i> would still be in argument order)."},
{k:"out",code:R`import asyncio
async def f():
    return 5
c = f()
print(type(c).__name__)
print(asyncio.run(c))`,a:"coroutine\n5",why:"Calling an <code>async def</code> function runs nothing: it returns a coroutine object. Something must await it (here <code>asyncio.run</code>) to get the 5."},
{k:"pick",q:"This handler makes the whole server freeze for 2 seconds. Which line is the cause?",code:R`import time, asyncio
async def handle(req):            # line 2
    data = await fetch(req)       # line 3
    time.sleep(2)                 # line 4
    return data                   # line 5`,o:["line 2","line 3","line 4","line 5"],a:2,why:"<code>time.sleep</code> blocks the only thread, so the event loop can't run anything else. Use <code>await asyncio.sleep(2)</code>, or move blocking work to <code>asyncio.to_thread</code>."},
{k:"val",q:"About how long (in seconds) does <code>main()</code> take?",code:R`import asyncio
async def wait(s): await asyncio.sleep(s)
async def main():
    await wait(1)
    await wait(1)
    await asyncio.gather(wait(1), wait(1))`,a:["3","3 s","3 seconds"],why:"Awaiting one after another runs them in sequence (1 + 1); <code>gather</code> runs its two together (1). Total about 3 s."}]});
MORE({id:"pydeep.typing",mcq:[
{k:"out",code:R`def double(x: int) -> int:
    return x * 2
print(double("ab"))
print(double.__annotations__["x"].__name__)`,a:"abab\nint",why:"Annotations are not checked at run time: Python happily runs <code>\"ab\" * 2</code>. They're stored in <code>__annotations__</code>, and tools like mypy check them before you run."},
{k:"out",code:R`from dataclasses import dataclass, field
@dataclass
class Cart:
    owner: str
    items: list = field(default_factory=list)
a = Cart("x"); b = Cart("y")
a.items.append(1)
print(b.items, a == Cart("x", [1]))`,a:"[] True",why:"<code>default_factory</code> builds a new list per instance, so b's list is empty. The dataclass <code>__eq__</code> compares fields, so equal values mean equal objects."},
{k:"pick",q:"mypy rejects this. Why?",code:R`from typing import Optional
def find(names: list[str], n: str) -> Optional[int]:
    return names.index(n) if n in names else None
pos = find(["a"], "a")
print(pos + 1)`,o:["list[str] is invalid","pos might be None, and None + 1 is an error","Optional needs two arguments","index returns a str"],a:1,why:"<code>Optional[int]</code> means int or None. You must check <code>if pos is not None:</code> before doing arithmetic; mypy narrows the type after the check."},
{k:"val",q:"Which field name raises the error when this class is defined?",code:R`from dataclasses import dataclass
@dataclass
class User:
    name: str = "anon"
    age: int`,a:["age"],why:"A field without a default can't follow one with a default, just like function parameters. The dataclass raises TypeError about <code>age</code>. Reorder the fields, or give age a default."}]});
MORE({id:"pydeep.pytest",mcq:[
{k:"out",code:R`cases = [(2, 4), (3, 9), (4, 15)]
def square(x): return x * x
failed = [x for x, want in cases if square(x) != want]
print(len(cases), failed)`,a:"3 [4]",why:"This mimics <code>@pytest.mark.parametrize</code>: three separate test cases, and only the one with a wrong expected value (4 → 15) fails. Each case is reported on its own."},
{k:"val",q:"What does the last line print?",code:R`import pytest
def parse(s):
    if not s: raise ValueError("empty")
    return int(s)
with pytest.raises(ValueError) as e:
    parse("")
print(str(e.value))`,a:"empty",why:"<code>pytest.raises</code> passes the test only if the block raises that exception; <code>e.value</code> is the exception object, so you can check its message too."},
{k:"pick",q:"Why does this test always pass, even when <code>total</code> is broken?",code:R`def test_total():
    result = total([1, 2, 3])
    result == 6`,o:["Tests need a return value","The comparison isn't asserted, so its result is thrown away","pytest only runs classes","6 should be a string"],a:1,why:"Without <code>assert</code>, the expression is computed and discarded, and a test that doesn't raise counts as passed. Write <code>assert result == 6</code>."},
{k:"val",q:"How many times does the fixture body run for these three tests?",code:R`import pytest
@pytest.fixture(scope="module")
def db():
    print("connect")
    return {}
def test_a(db): pass
def test_b(db): pass
def test_c(): pass`,a:["1","once"],why:"A module-scoped fixture is built once per module and shared by every test that asks for it. <code>test_c</code> doesn't ask, so it doesn't matter. The default scope (function) would build it twice."}]});
MORE({id:"pydeep.memory",mcq:[
{k:"out",code:R`a = 256; b = 256
c = [1]; d = [1]
print(a is b, c is d, c == d)`,a:"True False True",why:"CPython caches small ints (−5 to 256), so both names point at one object. Two list displays always build two separate lists: equal, but not the same object. Use <code>==</code> for values."},
{k:"out",code:R`import weakref
class Node: pass
n = Node()
r = weakref.ref(n)
print(r() is n)
del n
print(r())`,a:"True\nNone",why:"A weak reference doesn't keep the object alive. Once the last strong reference goes, CPython frees it at once (refcount 0) and the weakref returns None."},
{k:"val",q:"After the last line, how many of these objects are still reachable from the program? (Before the garbage collector runs, they are still in memory.)",code:R`class N: pass
a = N(); b = N()
a.other = b
b.other = a
del a, b`,a:["0","zero","none"],why:"Nothing in the program can reach them, but each still has a reference from the other, so reference counting alone can't free them. The cycle collector (<code>gc</code>) finds and frees such cycles."},
{k:"pick",q:"Which version uses the least memory for a million points?",code:R`class A:
    def __init__(self, x, y): self.x, self.y = x, y
class B:
    __slots__ = ("x", "y")
    def __init__(self, x, y): self.x, self.y = x, y`,o:["A, because it has no __slots__","B, because __slots__ removes the per-instance __dict__","They use the same","Neither can hold a million"],a:1,why:"Without <code>__slots__</code> every instance carries its own dict. Slots store the attributes in fixed places, which saves a lot per object (and you can't add other attributes)."}]});
MORE({id:"pydeep.bytecode",mcq:[
{k:"out",code:R`def f(a, b):
    c = a + b
    return c
print(f.__code__.co_varnames, f.__code__.co_argcount)`,a:"('a', 'b', 'c') 2",why:"The code object lists local variable names (arguments first) and how many are arguments. Locals live in a fixed array, which is why local lookups are fast."},
{k:"out",code:R`import dis
def g():
    return len([])
names = [i.opname for i in dis.get_instructions(g)]
print("LOAD_GLOBAL" in names, "RETURN_VALUE" in names)`,a:"True True",why:"<code>len</code> isn't a local, so it's looked up with <code>LOAD_GLOBAL</code> (globals, then builtins). Every function ends in <code>RETURN_VALUE</code>. Exact instruction names vary between versions, but these two are stable."},
{k:"val",q:"True or False: the number 42 is stored in the function's <code>co_consts</code>?",code:R`def f():
    return 42`,a:["True"],ev:"42 in f.__code__.co_consts",why:"Constants a function uses live in its code object's <code>co_consts</code> tuple, and <code>LOAD_CONST</code> pushes them by index. They're built once, at compile time, not on every call."},
{k:"pick",q:"Why is <code>fast</code> usually quicker than <code>slow</code>?",code:R`import math
def slow(xs):
    return [math.sqrt(x) for x in xs]
def fast(xs, sqrt=math.sqrt):
    return [sqrt(x) for x in xs]`,o:["sqrt is compiled differently","sqrt is a local: one LOAD_FAST instead of a global lookup plus an attribute lookup per item","fast uses less memory","They compile to the same bytecode"],a:1,why:"In <code>slow</code>, every item does a global lookup for <code>math</code> and an attribute lookup for <code>sqrt</code>. Binding it to a local turns that into one fast array read."}]});
MORE({id:"pydeep.pytest",mcq:[{k:"out",code:R`def check(x):
    try:
        assert x > 0, "must be positive"
        return "pass"
    except AssertionError as e:
        return "fail: " + str(e)
print(check(1), "|", check(-1))`,a:"pass | fail: must be positive",why:"A failing <code>assert</code> raises <code>AssertionError</code> carrying the message after the comma. That exception is exactly what pytest catches to mark a test failed; it also rewrites asserts to show the values that didn't match."}]});
}
