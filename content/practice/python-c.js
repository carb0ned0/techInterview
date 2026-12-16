// Practice for Python in depth (pydeep.*) and languages & compilers (lang.*).

// ---------- pydeep.names ----------
P({id:"pd1",tp:"pyl",c:"pydeep.names",t:"Deep copy a nested structure",d:"M",pr:2,p:`Write your own <code>deep_copy(x)</code> for nested lists and dicts (values are ints, strings, lists or dicts). Changing the copy must never change the original. Don't use the copy module.`,
sig:"deep_copy(x)",
setup:R`def indep():
    a = {"k": [1, {"z": [2]}]}
    b = deep_copy(a)
    b["k"][1]["z"].append(3)
    return a, b`,
T:[["deep_copy([1, [2, 3]])","[1, [2, 3]]"],["indep()","({'k': [1, {'z': [2]}]}, {'k': [1, {'z': [2, 3]}]})"],["deep_copy({})","{}"],["deep_copy('s')","'s'"]],
h:[`Lists: build a new list of deep copies of each item. Dicts: same for each value.`,`Immutable values (int, str) can be returned as they are.`],
sol:R`def deep_copy(x):
    if isinstance(x, list):
        return [deep_copy(v) for v in x]
    if isinstance(x, dict):
        return {k: deep_copy(v) for k, v in x.items()}
    return x`,why:`Assignment copies a reference; list(x) or x.copy() copy one level; only a deep copy duplicates every level.`,
w:["b = a.copy() copies only the top level: inner lists are still shared.","Recurse: a new list or dict at every level, sharing only immutable values.",["List → [deep_copy(v) for v in x].","Dict → {k: deep_copy(v) for k, v in x.items()}.","Anything else (int, str) → return x."],"Strings and ints are immutable, so sharing them is safe."]});
PRAC("pydeep.names", {q:[
["Predict the output: <code>a = [1, 2]; b = a; b.append(3); print(a)</code>. Then explain it with the words \"name\" and \"object\".", "<code>[1, 2, 3]</code>. Assignment never copies: <code>b = a</code> makes the name b refer to the same list object as a. Mutating the object through either name is visible through both."],
["What's the difference between <code>==</code> and <code>is</code>? When is <code>is</code> correct?", "<code>==</code> compares values (calls __eq__); <code>is</code> checks whether two names refer to the very same object. Use <code>is</code> for singletons: <code>x is None</code>, <code>x is True</code>. Never use it to compare numbers or strings."],
["A function receives a list and calls <code>items.append(0)</code>. Another does <code>items = items + [0]</code>. What does the caller see in each case?", "The first mutates the caller's list, so the caller sees the 0. The second creates a new list and rebinds the local name only; the caller's list is unchanged. Python passes references to objects (\"call by sharing\")."],
["Shallow vs deep copy: when is a shallow copy (<code>list(x)</code>, <code>x[:]</code>, <code>dict.copy()</code>) enough?", "When the items are immutable (numbers, strings, tuples of immutables). If items are lists or dicts you plan to change, the copies share them, so use <code>copy.deepcopy</code>."],
["Why does <code>x = 5; y = x; y += 1</code> leave x as 5, but the same with lists changes both?", "Integers are immutable: <code>y += 1</code> creates a new int object and rebinds y. Lists are mutable and <code>+=</code> on a list extends it in place, so both names still see the same, changed list."],
]});

// ---------- pydeep.oop ----------
P({id:"pd2",tp:"pyl",c:"pydeep.oop",t:"Shapes with inheritance",d:"E",pr:2,p:`Create a base class <code>Shape</code> with <code>area()</code> raising NotImplementedError and <code>describe()</code> returning "NAME with area A" (A rounded to 2 decimals). Subclasses <code>Circle(r)</code> and <code>Square(s)</code> implement area. NAME is the class name.`,
st:R`import math

class Shape:
    pass

class Circle(Shape):
    pass

class Square(Shape):
    pass`,
setup:R`def abstract():
    try:
        Shape().area(); return False
    except NotImplementedError:
        return True`,
T:[["Square(3).describe()","'Square with area 9'"],["Circle(1).describe()","'Circle with area 3.14'"],["abstract()","True"],["[round(s.area(), 1) for s in [Circle(2), Square(2)]]","[12.6, 4]"]],
h:[`<code>type(self).__name__</code> gives the class name.`,`describe() lives in Shape and calls self.area(): each subclass supplies its own.`],
sol:R`import math

class Shape:
    def area(self):
        raise NotImplementedError

    def describe(self):
        return f"{type(self).__name__} with area {round(self.area(), 2)}"

class Circle(Shape):
    def __init__(self, r):
        self.r = r

    def area(self):
        return math.pi * self.r ** 2

class Square(Shape):
    def __init__(self, s):
        self.s = s

    def area(self):
        return self.s * self.s`,why:`Polymorphism: describe() is written once and works for every subclass, including ones added later.`,
w:["","Put the shared behaviour (describe) in the base class; each subclass overrides area.",["Shape.area raises NotImplementedError.","Shape.describe uses type(self).__name__ and self.area().","Circle and Square store their sizes and implement area."],"round(9, 2) stays an int, which prints as 9."]});
PRAC("pydeep.oop", {q:[
["Explain the four OOP pillars using one example: a payment system.", "Encapsulation: a Payment hides its card number and exposes charge(). Abstraction: callers just call pay() without knowing gateway details. Inheritance: CardPayment and UPIPayment share a Payment base. Polymorphism: checkout calls payment.pay() and the right subclass runs."],
["What does <code>super().__init__(...)</code> do and what breaks if you forget it?", "It runs the parent class's initialiser so the parent's attributes are set up. Forget it and those attributes never exist, so a later method using them raises AttributeError."],
["What's the difference between <code>@staticmethod</code>, <code>@classmethod</code> and a normal method?", "A normal method gets the instance (self). A classmethod gets the class (cls), often used for alternative constructors like <code>Date.from_string(s)</code>. A staticmethod gets neither: it's a plain function kept in the class for organisation."],
["Python has no <code>private</code> keyword. How do developers signal and protect internal attributes?", "A single underscore (<code>_balance</code>) means \"internal, don't touch\" by convention. A double underscore (<code>__balance</code>) triggers name mangling to avoid clashes in subclasses. Properties expose controlled read/write access."],
["What is the MRO and why does it matter with multiple inheritance?", "The method resolution order is the order Python searches classes for an attribute (see <code>Class.__mro__</code>). With multiple inheritance it follows the C3 algorithm so each class appears once and parents come after children; super() follows the MRO, which makes cooperative mixins work."],
]});

// ---------- pydeep.dunder ----------
P({id:"pd3",tp:"pyl",c:"pydeep.dunder",t:"A Vector with operators",d:"M",pr:2,p:`<code>Vector(x, y)</code> supporting <code>+</code>, <code>-</code>, multiplication by a number (<code>v * 3</code> and <code>3 * v</code>), <code>==</code>, <code>abs(v)</code> (length), and <code>repr</code> "Vector(1, 2)".`,
st:R`class Vector:
    def __init__(self, x, y):
        self.x, self.y = x, y`,
T:[["repr(Vector(1, 2) + Vector(3, 4))","'Vector(4, 6)'"],["repr(Vector(5, 5) - Vector(1, 2))","'Vector(4, 3)'"],["repr(3 * Vector(1, 2)) + repr(Vector(1, 2) * 2)","'Vector(3, 6)Vector(2, 4)'"],["abs(Vector(3, 4))","5.0"],["Vector(1, 1) == Vector(1, 1)","True"]],
h:[`<code>__add__</code>, <code>__sub__</code>, <code>__mul__</code>, <code>__rmul__</code> (for 3 * v), <code>__eq__</code>, <code>__abs__</code>, <code>__repr__</code>.`],
sol:R`import math

class Vector:
    def __init__(self, x, y):
        self.x, self.y = x, y

    def __add__(self, o):
        return Vector(self.x + o.x, self.y + o.y)

    def __sub__(self, o):
        return Vector(self.x - o.x, self.y - o.y)

    def __mul__(self, k):
        return Vector(self.x * k, self.y * k)

    __rmul__ = __mul__

    def __eq__(self, o):
        return isinstance(o, Vector) and (self.x, self.y) == (o.x, o.y)

    def __abs__(self):
        return math.hypot(self.x, self.y)

    def __repr__(self):
        return f"Vector({self.x}, {self.y})"`,why:`Dunder methods let your objects work with Python's operators and built-ins.`,
w:["","Each operator maps to a dunder method; 3 * v asks the int first, then falls back to Vector.__rmul__.",["__add__ / __sub__ return new Vectors.","__mul__ scales; __rmul__ = __mul__.","__eq__ compares coordinates; __abs__ uses math.hypot; __repr__ formats."],"Without __rmul__, 3 * v raises TypeError."]});
PRAC("pydeep.dunder", {q:[
["What's the difference between <code>__str__</code> and <code>__repr__</code>?", "<code>__repr__</code> is for developers: unambiguous, ideally valid code to recreate the object (shown in the REPL and debuggers). <code>__str__</code> is for users (used by print and str()). If only __repr__ exists, str() falls back to it."],
["If you define <code>__eq__</code>, why might your objects stop working as dict keys?", "Defining __eq__ sets <code>__hash__</code> to None, making instances unhashable. Equal objects must have equal hashes, so define <code>__hash__</code> from the same immutable fields, or use <code>@dataclass(frozen=True)</code>."],
["Which dunder methods make an object work with <code>len()</code>, <code>in</code>, indexing and for-loops?", "<code>__len__</code>, <code>__contains__</code>, <code>__getitem__</code> (and <code>__setitem__</code>), and <code>__iter__</code> returning an iterator (an object with <code>__next__</code>). Defining __getitem__ alone also makes simple iteration work."],
["What does <code>__call__</code> enable? Give a real use.", "Instances become callable like functions: <code>obj(x)</code>. Useful for objects that hold configuration or state but are used as a function, like a rate limiter <code>limiter(user)</code> or a model wrapper."],
["What do <code>__enter__</code> and <code>__exit__</code> do?", "They make an object a context manager for the with statement: __enter__ runs at the start (its return value is bound by <code>as</code>), __exit__ runs at the end, even on exceptions, and can suppress the exception by returning True."],
]});

// ---------- pydeep.decorators ----------
P({id:"pd4",tp:"pyl",c:"pydeep.decorators",t:"A counting decorator",d:"M",pr:1,p:`Write a decorator <code>count_calls</code> that wraps a function, counts how many times it was called (stored as <code>wrapper.calls</code>), and keeps the original function's name (<code>functools.wraps</code>).`,
sig:"count_calls(fn)",
setup:R`def demo():
    @count_calls
    def add(a, b):
        return a + b
    add(1, 2); add(3, 4)
    return add(5, 6), add.calls, add.__name__`,
T:[["demo()","(11, 3, 'add')"],["count_calls(len)('abc')","3"],["(lambda f: (f(), f(), f.calls))(count_calls(lambda: 0))","(0, 0, 2)"]],
h:[`Define <code>wrapper(*args, **kwargs)</code> inside, increment <code>wrapper.calls</code>, call fn and return its result.`,`Decorate wrapper with <code>@functools.wraps(fn)</code>.`],
sol:R`import functools

def count_calls(fn):
    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        wrapper.calls += 1
        return fn(*args, **kwargs)
    wrapper.calls = 0
    return wrapper`,why:`A decorator is a function that takes a function and returns a new one. *args/**kwargs make it work for any signature.`,
w:["","Return an inner wrapper that does the extra work, then calls the original with the same arguments.",["def wrapper(*args, **kwargs): wrapper.calls += 1; return fn(*args, **kwargs).","Set wrapper.calls = 0 and add @functools.wraps(fn).","Return wrapper."],"Without functools.wraps, the decorated function's __name__ becomes 'wrapper'."]});
P({id:"pd5",tp:"pyl",c:"pydeep.decorators",t:"Retry decorator with arguments",d:"M",pr:2,p:`<code>retry(times)</code> returns a decorator that calls the function up to <code>times</code> times, retrying when it raises ValueError, and re-raises the last error if all attempts fail.`,
sig:"retry(times)",
setup:R`def flaky(fail_first):
    state = {"n": 0}
    @retry(3)
    def go():
        state["n"] += 1
        if state["n"] <= fail_first:
            raise ValueError("boom")
        return state["n"]
    try:
        return go()
    except ValueError:
        return "gave up after " + str(state["n"])`,
T:[["flaky(0)","1"],["flaky(2)","3"],["flaky(5)","'gave up after 3'"]],
h:[`Three levels: retry(times) → decorator(fn) → wrapper(*args, **kwargs).`,`Loop <code>for attempt in range(times)</code>; on the last attempt, let the error escape.`],
sol:R`import functools

def retry(times):
    def decorator(fn):
        @functools.wraps(fn)
        def wrapper(*args, **kwargs):
            for attempt in range(times):
                try:
                    return fn(*args, **kwargs)
                except ValueError:
                    if attempt == times - 1:
                        raise
        return wrapper
    return decorator`,why:`A decorator that takes arguments is a function that returns a decorator. Real retries also wait (with backoff) between attempts.`,
w:["","Add one more layer: retry(times) returns the decorator, which returns the wrapper.",["def retry(times): def decorator(fn): def wrapper(...).","In wrapper: for attempt in range(times): try: return fn(...).","except ValueError: if it's the last attempt, raise."],"Catch only the error you mean to retry; a bare except would retry real bugs too."]});
PRAC("pydeep.decorators", {q:[
["What is a closure? Show a tiny example.", "A function that remembers variables from the scope where it was created, even after that scope finished. <code>def make_adder(n): return lambda x: x + n</code>; <code>add5 = make_adder(5)</code>; <code>add5(2)</code> is 7: the lambda remembers n."],
["What does <code>@decorator</code> above a function actually do?", "It's shorthand for <code>f = decorator(f)</code> right after the def. The name now refers to whatever the decorator returned, usually a wrapper that runs extra code around the original."],
["Name four real uses of decorators.", "Logging and timing calls, caching results (<code>functools.cache</code>), checking permissions in web frameworks (<code>@login_required</code>), retries, registering routes (<code>@app.get(\"/\")</code>), and marking tests (<code>@pytest.mark.parametrize</code>)."],
["Why use <code>nonlocal</code> in a closure? When do you not need it?", "To <b>reassign</b> a variable from the enclosing scope (e.g. a counter <code>count += 1</code>). Without nonlocal, assignment creates a new local name. Mutating a container (appending to a list) doesn't need it."],
["What's the late-binding closure gotcha in <code>[lambda: i for i in range(3)]</code>?", "All three lambdas return 2: they look up i when called, and by then the loop has finished with i = 2. Bind the current value with a default: <code>lambda i=i: i</code>."],
]});

// ---------- pydeep.generators ----------
P({id:"pd6",tp:"pyl",c:"pydeep.generators",t:"Fibonacci generator",d:"E",pr:2,p:`Write a generator <code>fib()</code> that yields Fibonacci numbers forever (0, 1, 1, 2, 3, …). The tests take a few values with <code>itertools.islice</code>.`,
sig:"fib()",setup:R`from itertools import islice`,
T:[["list(islice(fib(), 8))","[0, 1, 1, 2, 3, 5, 8, 13]"],["next(fib())","0"],["list(islice(fib(), 50))[-1]","7778742049"]],
h:[`<code>a, b = 0, 1</code>, then loop forever: <code>yield a; a, b = b, a + b</code>.`],
sol:R`def fib():
    a, b = 0, 1
    while True:
        yield a
        a, b = b, a + b`,why:`Generators produce values lazily, so an infinite sequence costs O(1) memory.`,
w:["","yield pauses the function and hands back a value; the next request resumes right after the yield.",["a, b = 0, 1.","while True: yield a; a, b = b, a + b."],"Returning a list can't represent an infinite sequence."]});
P({id:"pd7",tp:"pyl",c:"pydeep.generators",t:"Batch any iterable",d:"M",pr:2,p:`Write a generator <code>batched(iterable, n)</code> yielding lists of up to n items. It must work on any iterable, including another generator, without converting it to a list first.`,
sig:"batched(iterable, n)",
T:[["list(batched(range(7), 3))","[[0, 1, 2], [3, 4, 5], [6]]"],["list(batched([], 2))","[]"],["list(batched((x * x for x in range(4)), 2))","[[0, 1], [4, 9]]"]],
h:[`Fill a list; when it reaches n, yield it and start a new one.`,`Yield the leftover at the end if it's not empty.`],
sol:R`def batched(iterable, n):
    batch = []
    for item in iterable:
        batch.append(item)
        if len(batch) == n:
            yield batch
            batch = []
    if batch:
        yield batch`,why:`Streaming in batches is how you process huge files or database results in constant memory.`,
w:["Converting to a list and slicing works, but loads everything into memory.","Collect items one at a time and yield each full batch.",["batch = [].","For each item: append; if len(batch) == n, yield it and reset.","After the loop, yield the leftover if non-empty."],"Don't yield an empty final batch."]});
PRAC("pydeep.generators", {q:[
["What's the difference between an iterable and an iterator?", "An iterable can produce an iterator (has <code>__iter__</code>): lists, strings, dicts. An iterator produces values one at a time with <code>__next__</code> and remembers its position; once exhausted it stays empty. A for-loop calls iter() on the iterable, then next() until StopIteration."],
["A generator is consumed in one loop, and a second loop over it prints nothing. Why?", "Generators are iterators: they're single-use. After the first loop exhausts it, there's nothing left. Recreate it (call the generator function again) or store the values in a list if you need them twice."],
["Why does <code>sum(x * x for x in range(10**8))</code> barely use memory while the list version uses gigabytes?", "The generator expression produces one value at a time and sum adds it immediately; the list comprehension builds all 100 million values first."],
["What does <code>yield from</code> do?", "It delegates to another iterable: <code>yield from sub()</code> yields every value of sub() as if you'd looped over it, and passes send()/throw() through. Handy for recursive generators like walking a tree."],
["Design a log-processing pipeline with generators: read lines → keep errors → extract the service name → count. Why is this a good fit?", "<code>lines = (l for l in open(p))</code>; <code>errs = (l for l in lines if 'ERROR' in l)</code>; <code>svcs = (l.split()[2] for l in errs)</code>; <code>Counter(svcs)</code>. Each stage is lazy, so the file streams through in constant memory, and each stage is small and testable."],
]});

// ---------- pydeep.context ----------
P({id:"pd8",tp:"pyl",c:"pydeep.context",t:"A timing-free context manager",d:"M",pr:2,p:`Write a class <code>Recorder</code> usable as <code>with Recorder(log) as r:</code>. On enter it appends "start" to the list log; on exit it appends "end", or "error: MESSAGE" if a ValueError happened, and it <b>suppresses</b> ValueErrors only.`,
st:R`class Recorder:
    def __init__(self, log):
        self.log = log`,
setup:R`def ok():
    log = []
    with Recorder(log):
        log.append("work")
    return log

def fails():
    log = []
    with Recorder(log):
        raise ValueError("bad")
    return log

def other():
    log = []
    try:
        with Recorder(log):
            raise KeyError("k")
    except KeyError:
        log.append("caught outside")
    return log`,
T:[["ok()","['start', 'work', 'end']"],["fails()","['start', 'error: bad']"],["other()","['start', 'end', 'caught outside']"]],
h:[`<code>__exit__(self, exc_type, exc, tb)</code> gets the exception details (all None if no error).`,`Return True from __exit__ to suppress the exception.`],
sol:R`class Recorder:
    def __init__(self, log):
        self.log = log

    def __enter__(self):
        self.log.append("start")
        return self

    def __exit__(self, exc_type, exc, tb):
        if exc_type is not None and issubclass(exc_type, ValueError):
            self.log.append("error: " + str(exc))
            return True
        self.log.append("end")
        return False`,why:`__exit__ always runs, which is why with-blocks are used for files, locks and transactions.`,
w:["","__enter__ runs at the start; __exit__ always runs at the end and receives any exception.",["__enter__: log 'start', return self.","__exit__: if exc_type is a ValueError, log 'error: …' and return True (suppress).","Otherwise log 'end' and return False (let other errors propagate)."],"Returning True for every exception would hide real bugs."]});
PRAC("pydeep.context", {q:[
["What problem do context managers solve? Name three standard ones.", "They guarantee cleanup code runs even if an error happens. Examples: <code>open()</code> closes files, <code>threading.Lock()</code> releases locks, <code>sqlite3</code> connections commit/rollback transactions, <code>decimal.localcontext()</code>, <code>unittest.mock.patch</code>."],
["Rewrite this with a context manager and explain what bug it fixes: <code>lock.acquire(); do_work(); lock.release()</code>.", "<code>with lock: do_work()</code>. If do_work raises, the original never releases the lock and every other thread waits forever (deadlock). The with-block releases it no matter what."],
["How does <code>@contextlib.contextmanager</code> work?", "You write a generator: code before <code>yield</code> is the setup, the yielded value is bound by <code>as</code>, and code after yield is the cleanup. Wrap the yield in try/finally so cleanup runs on errors too."],
["When should <code>__exit__</code> return True?", "Only when you deliberately want to swallow the exception (like <code>contextlib.suppress(FileNotFoundError)</code>). Usually return False/None so errors propagate to the caller."],
["Give a real use for your own context manager in a backend service.", "A database transaction: begin on enter, commit on normal exit, roll back on exception. Others: temporarily changing a setting and restoring it, timing a block and logging the duration, acquiring and releasing a distributed lock."],
]});

// ---------- pydeep.gil ----------
P({id:"pd9",tp:"pyl",c:"pydeep.gil",t:"Pick the concurrency tool",d:"E",pr:3,p:`Given a list of task descriptions as dicts with <code>kind</code> ("cpu" or "io") and <code>count</code> (how many run at once), return the best tool for each: "multiprocessing" for CPU-bound work, "asyncio" for I/O-bound work with more than 100 concurrent tasks, otherwise "threads".`,
sig:"pick_tool(tasks)",
T:[["pick_tool([{'kind': 'cpu', 'count': 4}])","['multiprocessing']"],["pick_tool([{'kind': 'io', 'count': 10000}, {'kind': 'io', 'count': 8}])","['asyncio', 'threads']"],["pick_tool([])","[]"]],
h:[`One rule per case, checked in order.`],
sol:R`def pick_tool(tasks):
    out = []
    for t in tasks:
        if t["kind"] == "cpu":
            out.append("multiprocessing")
        elif t["count"] > 100:
            out.append("asyncio")
        else:
            out.append("threads")
    return out`,why:`With the GIL, threads don't speed up pure-Python CPU work; processes do. I/O waits release the GIL, so threads or asyncio help there.`,
w:["","CPU-bound → separate processes (each has its own GIL). I/O-bound → threads, or asyncio when there are thousands of waits.",["Loop over tasks.","cpu → 'multiprocessing'; io with count > 100 → 'asyncio'; else 'threads'."],""]});
PRAC("pydeep.gil", {q:[
["What is the GIL in one sentence, and why does CPython have it?", "The Global Interpreter Lock lets only one thread execute Python bytecode at a time in a process. It makes reference counting and the interpreter's internals simple and fast without fine-grained locks everywhere."],
["Your image-resizing script uses 8 threads but runs no faster than 1. Why, and what do you change?", "Resizing in pure Python is CPU-bound, and the GIL lets only one thread run Python code at a time. Use <code>multiprocessing</code> / <code>ProcessPoolExecutor</code> (one interpreter per core), or a library like Pillow/NumPy whose C code releases the GIL."],
["Why do threads still help for downloading 100 web pages?", "While a thread waits for the network it releases the GIL, so other threads run. The work is mostly waiting, so overlapping the waits gives a big speedup."],
["Does the GIL mean you never need locks in Python?", "No. The GIL protects the interpreter, not your logic. <code>counter += 1</code> is several bytecode steps, and a thread switch in between loses updates. Use <code>threading.Lock</code> for shared mutable state."],
["What is changing about the GIL in recent Python versions?", "PEP 703 added an optional free-threaded build (Python 3.13+, marked experimental, then supported in 3.14) where the GIL can be disabled so threads run Python in parallel. Most code still uses the default build, and C extensions must support it."],
]});

// ---------- pydeep.threads ----------
P({id:"pd10",tp:"pyl",c:"pydeep.threads",t:"Lost updates simulator",d:"M",pr:2,p:`Two threads each run <code>x = x + 1</code> as two steps: READ (copy x into its own register) then WRITE (set x to register + 1). Given a schedule like ["A", "B", "A", "B"] saying which thread takes its next step, return the final x (starting from 0). Each thread does its steps in order, once.`,
sig:"final_value(schedule)",
T:[["final_value(['A', 'A', 'B', 'B'])","2"],["final_value(['A', 'B', 'A', 'B'])","1","both read 0: one update is lost"],["final_value(['B', 'A', 'B', 'A'])","1"],["final_value(['B', 'B', 'A', 'A'])","2"]],
h:[`Keep, per thread, which step comes next (0 = read, 1 = write) and its register.`],
sol:R`def final_value(schedule):
    x = 0
    step = {"A": 0, "B": 0}
    reg = {}
    for t in schedule:
        if step[t] == 0:
            reg[t] = x
        else:
            x = reg[t] + 1
        step[t] += 1
    return x`,why:`This is a race condition: the result depends on timing. A lock makes READ+WRITE one indivisible step.`,
w:["","Simulate exactly what each thread does: read into its own register, then write register + 1.",["x = 0; step = {'A': 0, 'B': 0}; reg = {}.","For each thread in the schedule: if its step is 0, reg[t] = x; else x = reg[t] + 1.","Advance that thread's step. Return x."],"If both threads read before either writes, one increment is lost."]});
PRAC("pydeep.threads", {q:[
["Compare threads, processes and asyncio in one table row each: what runs in parallel, memory, best for.", "Threads: share memory, one runs Python at a time (GIL), good for blocking I/O. Processes: separate memory, true parallelism, good for CPU-heavy work but costlier to start and to pass data. asyncio: one thread, cooperative switching at <code>await</code>, best for thousands of concurrent I/O waits."],
["What does <code>ThreadPoolExecutor</code> give you over creating <code>Thread</code> objects by hand?", "A fixed pool of reusable worker threads, a simple <code>submit()/map()</code> API, Futures to collect results and exceptions, and automatic cleanup with a with-block. It also caps concurrency so you don't start 10,000 threads."],
["Why is passing data to a process slower than to a thread?", "Processes don't share memory, so arguments and results are pickled, sent through a pipe and unpickled. Threads just pass references. Send large data once, or use shared memory."],
["How do you safely share a counter between threads? Between processes?", "Threads: protect it with a <code>threading.Lock</code> (or use a <code>queue.Queue</code> to collect results). Processes: <code>multiprocessing.Value</code> with its lock, a Manager, or better, have each process return a partial result and combine them at the end."],
["A web scraper must fetch 50,000 URLs politely (at most 20 at a time). Sketch an asyncio design.", "An <code>asyncio.Semaphore(20)</code> limits concurrency; each task does <code>async with sem: await session.get(url)</code> using an async HTTP client; <code>asyncio.gather</code> or a TaskGroup runs them; add timeouts and retries with backoff, and write results as they arrive."],
]});

// ---------- pydeep.async ----------
P({id:"pd11",tp:"pyl",c:"pydeep.async",t:"A tiny event loop",d:"H",pr:2,p:`Tasks are generators: each <code>yield</code> means "I'm waiting, let someone else run". Write <code>run_all(tasks)</code> that runs them round-robin (one step each in turn) until all finish, and returns the list of task names in the order they <b>finished</b>. Each task is a (name, generator) pair.`,
sig:"run_all(tasks)",
setup:R`def worker(steps):
    for _ in range(steps):
        yield`,
T:[["run_all([('a', worker(3)), ('b', worker(1)), ('c', worker(2))])","['b', 'c', 'a']"],["run_all([])","[]"],["run_all([('x', worker(0)), ('y', worker(0))])","['x', 'y']"]],
h:[`Keep a deque of (name, gen). Pop one, call <code>next(gen)</code>.`,`If it raises StopIteration, it finished; otherwise put it at the back.`],
sol:R`from collections import deque

def run_all(tasks):
    ready = deque(tasks)
    done = []
    while ready:
        name, gen = ready.popleft()
        try:
            next(gen)
            ready.append((name, gen))
        except StopIteration:
            done.append(name)
    return done`,why:`This is how asyncio works underneath: coroutines pause at await, and a loop resumes whichever is ready.`,
w:["","A queue of paused tasks: resume one, and if it pauses again, send it to the back.",["ready = deque(tasks).","Pop a task; try next(gen) and append it back.","On StopIteration, record the name as finished."],"A task with zero steps finishes on its first next() call."]});
PRAC("pydeep.async", {q:[
["What happens if you call <code>time.sleep(5)</code> inside an async function?", "It blocks the whole event loop thread for 5 seconds: no other coroutine runs. Use <code>await asyncio.sleep(5)</code>, and run unavoidable blocking calls in a thread with <code>await asyncio.to_thread(fn)</code>."],
["What does <code>await</code> actually do?", "It pauses the current coroutine until the awaited thing (a coroutine, task or future) is done, giving control back to the event loop so other tasks can run meanwhile. When the result is ready, the loop resumes the coroutine right after the await."],
["Calling an async function <code>fetch()</code> without await does nothing. Why?", "Calling it just creates a coroutine object; nothing runs until it's awaited or scheduled with <code>asyncio.create_task()</code>. Python warns \"coroutine was never awaited\"."],
["How do you run three requests concurrently and wait for all, and what if one fails?", "<code>await asyncio.gather(a(), b(), c())</code> runs them concurrently and returns results in order. By default the first exception propagates (others keep running); pass <code>return_exceptions=True</code> to collect errors, or use a <code>TaskGroup</code>, which cancels the rest when one fails."],
["When is asyncio the wrong choice?", "For CPU-heavy work (it's single-threaded, so it doesn't add parallelism), when your libraries are all blocking with no async version, or for a simple script where threads or plain code are easier to read."],
]});

// ---------- pydeep.typing ----------
P({id:"pd12",tp:"pyl",c:"pydeep.typing",t:"Dataclass inventory",d:"E",pr:2,p:`Define a <code>@dataclass Item</code> with <code>name: str</code>, <code>price: float</code>, <code>qty: int = 0</code>, plus a <code>total</code> property. Then write <code>inventory_value(items: list[Item]) -> float</code>.`,
st:R`from dataclasses import dataclass

@dataclass
class Item:
    pass

def inventory_value(items):
    pass`,
T:[["inventory_value([Item('pen', 1.5, 4), Item('pad', 3.0, 2)])","12.0"],["Item('x', 2.0)","Item(name='x', price=2.0, qty=0)"],["Item('a', 1.0, 3) == Item('a', 1.0, 3)","True"],["inventory_value([])","0"]],
h:[`Fields are class-level annotations: <code>name: str</code>.`,`The dataclass writes __init__, __repr__ and __eq__ for you.`],
sol:R`from dataclasses import dataclass

@dataclass
class Item:
    name: str
    price: float
    qty: int = 0

    @property
    def total(self) -> float:
        return self.price * self.qty

def inventory_value(items: list[Item]) -> float:
    return sum(i.total for i in items)`,why:`Dataclasses remove boilerplate; type hints document intent and let tools like mypy catch bugs before running.`,
w:["","Annotated class attributes become dataclass fields; the decorator generates __init__, __repr__ and __eq__.",["Declare name: str, price: float, qty: int = 0.","Add a total property: price * qty.","inventory_value sums item.total."],"Fields with defaults must come after fields without."]});
PRAC("pydeep.typing", {q:[
["Do type hints make Python check types at runtime?", "No. CPython ignores them when running (apart from storing them). Static checkers like mypy or pyright and your editor use them to catch mistakes before you run. Libraries like Pydantic read them to validate data at runtime."],
["Write a type hint for: a function taking a list of user dicts and returning an optional user.", "<code>def find(users: list[dict[str, Any]], uid: int) -&gt; dict[str, Any] | None:</code>. Better: define a <code>User</code> dataclass or TypedDict and return <code>User | None</code>."],
["What's the difference between a dataclass, a NamedTuple and a Pydantic model?", "Dataclass: a convenient mutable (or frozen) class, no validation. NamedTuple: an immutable tuple with named fields. Pydantic model: validates and converts input data at runtime (great for API requests and config)."],
["Why is <code>@dataclass(frozen=True)</code> useful?", "Instances become immutable and hashable, so they can be dict keys or set members, and nobody can change them by accident after creation."],
["What does <code>field(default_factory=list)</code> solve?", "It's the dataclass version of the mutable default bug: <code>tags: list = []</code> would be shared by all instances (dataclasses actually refuse it). default_factory calls list() for each new instance."],
]});

// ---------- pydeep.pytest ----------
P({id:"pd13",tp:"pyl",c:"pydeep.pytest",t:"Write tests that catch bugs",d:"M",pr:1,p:`Write <code>check(is_palindrome)</code>: a set of tests for a function that should return True for palindromes, ignoring case and spaces. Return True if the function passes all your tests, False otherwise. The grader runs your check on one correct and several buggy versions.`,
sig:"check(is_palindrome)",
setup:R`def good(s):
    t = s.replace(" ", "").lower()
    return t == t[::-1]
def no_case(s):
    t = s.replace(" ", "")
    return t == t[::-1]
def no_space(s):
    t = s.lower()
    return t == t[::-1]
def always(s):
    return True
def first_last(s):
    t = s.replace(" ", "").lower()
    return t[:1] == t[-1:]`,
T:[["check(good)","True"],["check(no_case)","False"],["check(no_space)","False"],["check(always)","False"],["check(first_last)","False"]],
h:[`Include cases that must be False, not just True ones.`,`Think: mixed case ("Racecar"), spaces ("never odd or even"), a near-miss ("abca").`],
sol:R`def check(is_palindrome):
    cases = [
        ("racecar", True),
        ("Racecar", True),
        ("never odd or even", True),
        ("", True),
        ("ab", False),
        ("abca", False),
        ("hello", False),
    ]
    return all(is_palindrome(s) == want for s, want in cases)`,why:`Good tests cover normal cases, edge cases and inputs that must fail. A test suite that only checks happy paths passes broken code.`,
w:["","Think like a bug hunter: for each rule (case, spaces, the whole string), add a case that a buggy version would get wrong.",["True cases: 'racecar', 'Racecar' (case), 'never odd or even' (spaces), ''.","False cases: 'ab', 'abca' (same first and last letter), 'hello'.","Return all(f(s) == want ...)."],"Without False cases, 'always return True' passes."]});
PRAC("pydeep.pytest", {q:[
["What makes a good unit test? Give four properties.", "Fast (milliseconds), isolated (no shared state or real network), deterministic (same result every run), and focused (tests one behaviour, with a name that says what). It should fail for one clear reason."],
["Explain fixtures in pytest with an example.", "A fixture is a function marked <code>@pytest.fixture</code> that sets up something tests need, like a temp database or a client. Tests receive it by naming it as a parameter. Code after <code>yield</code> in the fixture runs as teardown."],
["How would you test a function that calls an external payment API?", "Don't hit the real API in unit tests. Inject the client as a parameter or use <code>unittest.mock.patch</code> / a fake object that returns canned responses, including failures and timeouts. Keep a few integration tests against a sandbox environment."],
["What does <code>@pytest.mark.parametrize</code> do and why use it?", "It runs one test function with several sets of inputs and expected outputs, each reported as its own test. You cover many cases without copy-pasting, and failures show exactly which input broke."],
["Your test passes locally but fails in CI sometimes. List likely causes.", "Dependence on time or timezone, random values without a fixed seed, test order (shared global state), real network calls, race conditions in async/threaded code, or different environment versions. Make tests deterministic and isolated."],
]});

// ---------- pydeep.memory ----------
P({id:"pd14",tp:"pyl",c:"pydeep.memory",t:"Reference counting",d:"M",pr:3,p:`Simulate reference counting. Operations: ("new", name, obj) creates obj with that name pointing at it; ("alias", new, old) makes new point at the same object; ("del", name) removes a name. Return the objects freed (refcount reached 0), in order.`,
sig:"freed(ops)",
T:[["freed([('new', 'a', 'X'), ('del', 'a')])","['X']"],["freed([('new', 'a', 'X'), ('alias', 'b', 'a'), ('del', 'a')])","[]"],["freed([('new', 'a', 'X'), ('alias', 'b', 'a'), ('del', 'a'), ('del', 'b'), ('new', 'c', 'Y')])","['X']"],["freed([('new', 'a', 'X'), ('new', 'a', 'Y')])","['X']","rebinding a name drops its old object"]],
h:[`Track name → object and object → count.`,`When a name is rebound or deleted, decrement its old object's count.`],
sol:R`def freed(ops):
    names, count, out = {}, {}, []
    def drop(name):
        obj = names.pop(name, None)
        if obj is None:
            return
        count[obj] -= 1
        if count[obj] == 0:
            out.append(obj)
    for op in ops:
        if op[0] == "new":
            drop(op[1])
            names[op[1]] = op[2]
            count[op[2]] = count.get(op[2], 0) + 1
        elif op[0] == "alias":
            obj = names[op[2]]
            drop(op[1])
            names[op[1]] = obj
            count[obj] += 1
        else:
            drop(op[1])
    return out`,why:`CPython frees an object the moment its reference count hits zero. The cycle collector handles objects that refer to each other.`,
w:["","Keep two dicts: which object each name points to, and how many names point to each object.",["new: drop the name's old object, point it at obj, count[obj] += 1.","alias: look up old's object, drop new's old object, point new at it, count += 1.","del: drop the name. Whenever a count hits 0, record the object."],"Rebinding a name (new on an existing name) also drops a reference."]});
PRAC("pydeep.memory", {q:[
["How does CPython decide when to free an object?", "Every object has a reference count. Assigning, storing in a container or passing as an argument increases it; when a name goes away or is rebound it decreases. At zero the object is freed immediately. A separate cyclic garbage collector finds groups of objects that only reference each other."],
["Why can't reference counting alone free <code>a = []; a.append(a); del a</code>?", "The list contains a reference to itself, so its count never reaches zero even though nothing outside can reach it. The generational cycle collector (gc module) detects and frees such cycles."],
["Name three ways a Python program can \"leak\" memory despite garbage collection.", "1) Caches or global lists that grow forever. 2) Unbounded <code>functools.lru_cache</code> on methods (it keeps self alive). 3) Closures or callbacks registered and never removed, keeping big objects reachable. Use weakref, bounded caches, or tracemalloc to find them."],
["What does <code>sys.getsizeof([1, 2, 3])</code> tell you, and what doesn't it?", "The size of the list object itself (header plus pointer array), not the integers it points to. For total memory, sum the contents too (or use tools like pympler/tracemalloc)."],
["What are <code>__slots__</code> and when do they help?", "Declaring <code>__slots__ = (\"x\", \"y\")</code> removes each instance's __dict__, storing attributes in fixed slots. It saves memory (often 40–50%) when you create millions of small objects, at the cost of not being able to add arbitrary attributes."],
]});

// ---------- pydeep.bytecode ----------
P({id:"pd15",tp:"pyl",c:"pydeep.bytecode",t:"A stack machine",d:"M",pr:2,p:`Run a tiny bytecode program like CPython's VM does. Instructions: ("PUSH", n), ("ADD",), ("SUB",), ("MUL",), ("DUP",), ("JUMP_IF_ZERO", target) (pops; jumps to instruction index target if the value was 0). Return the top of the stack at the end.`,
sig:"run_vm(code)",
T:[["run_vm([('PUSH', 2), ('PUSH', 3), ('ADD',), ('PUSH', 4), ('MUL',)])","20"],["run_vm([('PUSH', 10), ('PUSH', 4), ('SUB',)])","6"],["run_vm([('PUSH', 7), ('DUP',), ('ADD',)])","14"],["run_vm([('PUSH', 5), ('PUSH', 0), ('JUMP_IF_ZERO', 4), ('PUSH', 99), ('PUSH', 1), ('ADD',)])","6"]],
h:[`Keep a list as the stack and a program counter pc.`,`For SUB, the second value popped is the left operand.`],
sol:R`def run_vm(code):
    stack, pc = [], 0
    while pc < len(code):
        op, *args = code[pc]
        pc += 1
        if op == "PUSH":
            stack.append(args[0])
        elif op == "DUP":
            stack.append(stack[-1])
        elif op == "JUMP_IF_ZERO":
            if stack.pop() == 0:
                pc = args[0]
        else:
            b, a = stack.pop(), stack.pop()
            stack.append(a + b if op == "ADD" else a - b if op == "SUB" else a * b)
    return stack[-1]`,why:`CPython compiles your code to bytecode for a stack machine like this one; dis.dis(fn) shows it.`,
w:["","A loop with a program counter reads one instruction at a time and pushes or pops a stack.",["stack = [], pc = 0.","Read code[pc]; pc += 1.","PUSH/DUP push; arithmetic pops b then a and pushes a op b.","JUMP_IF_ZERO pops and sets pc = target if the value was 0."],"Order matters for SUB: pop b first, then a, and compute a − b."]});
PRAC("pydeep.bytecode", {q:[
["What happens between saving <code>app.py</code> and the computer running it?", "CPython reads the source, tokenises and parses it into an AST, compiles the AST to bytecode (cached as .pyc in __pycache__ for imported modules), and its virtual machine loop executes the bytecode instructions one by one on a value stack."],
["How do you see the bytecode of a function, and what would <code>dis.dis(lambda a, b: a + b)</code> roughly show?", "<code>import dis; dis.dis(fn)</code>. It shows LOAD_FAST a, LOAD_FAST b, BINARY_OP (+), RETURN_VALUE (names vary slightly by version)."],
["Why is a local variable faster to access than a global in Python?", "Locals are stored in a fixed array and accessed by index (LOAD_FAST). Globals need a dictionary lookup (LOAD_GLOBAL), and built-ins a second lookup if not found. In tight loops, binding a global to a local helps a little."],
["What did the specialising adaptive interpreter (Python 3.11+) change?", "The VM watches which types an instruction actually sees and replaces it with a specialised faster version (e.g. adding two ints), falling back if types change. This made typical code 10–60% faster without changing the language."],
["Is Python compiled or interpreted?", "Both: source is compiled to bytecode, which is interpreted by the VM. CPython doesn't compile to machine code ahead of time (PyPy uses a JIT; CPython 3.13 added an experimental JIT)."],
]});

// ---------- lang.interpreter ----------
P({id:"lg1",tp:"pyl",c:"lang.interpreter",t:"Evaluate reverse Polish notation",d:"M",pr:1,lc:"evaluate-reverse-polish-notation",p:`Evaluate an expression in reverse Polish notation, e.g. ["2", "1", "+", "3", "*"] = (2 + 1) × 3 = 9. Division truncates toward zero.`,
sig:"eval_rpn(tokens)",
T:[["eval_rpn(['2', '1', '+', '3', '*'])","9"],["eval_rpn(['4', '13', '5', '/', '+'])","6"],["eval_rpn(['7', '-2', '/'])","-3"],["eval_rpn(['5'])","5"]],
h:[`A number → push. An operator → pop two (right first), push the result.`,`Truncating division: <code>int(a / b)</code>.`],
sol:R`def eval_rpn(tokens):
    st = []
    for t in tokens:
        if t in "+-*/" and len(t) == 1:
            b, a = st.pop(), st.pop()
            if t == "+": st.append(a + b)
            elif t == "-": st.append(a - b)
            elif t == "*": st.append(a * b)
            else: st.append(int(a / b))
        else:
            st.append(int(t))
    return st[0]`,why:`Interpreters evaluate expressions with a stack; RPN needs no parentheses or precedence rules.`,
w:["","Numbers wait on a stack; each operator combines the top two.",["For each token: if it's an operator, pop b then a and push a op b.","Otherwise push int(token).","Return the only value left."],"'-2' is a number, not an operator: check length 1. Use int(a / b), not //, to truncate toward zero."]});
PRAC("lang.interpreter", {q:[
["Explain compiled vs interpreted with a restaurant analogy, then say why the line is blurry today.", "Compiled: the whole recipe book is translated into the chef's language before opening (fast service, slow prep). Interpreted: a translator reads each instruction as the chef cooks (flexible, slower). Blurry because Python compiles to bytecode, Java compiles to bytecode then JITs to machine code, and JavaScript engines JIT-compile hot code."],
["What is a JIT compiler and why does it make JavaScript fast?", "A just-in-time compiler watches the program run, finds hot code paths and compiles them to optimised machine code using the types it actually saw. V8 does this for JavaScript, which is why it runs far faster than a pure interpreter."],
["Why is C usually faster than Python for a tight numeric loop?", "C is compiled ahead of time to machine code with fixed types, so <code>a + b</code> is one CPU instruction. Python must check types, look up the operation and box results as objects for every step."],
["Name a trade-off you get in return for an interpreter's slowness.", "Faster development: no compile step, an interactive REPL, dynamic features (eval, monkey-patching), easier portability (the same .py runs anywhere with an interpreter), and better error messages at runtime."],
["How do Python libraries like NumPy get C-like speed?", "Their heavy loops are written in C (or Fortran) and run on whole arrays at once (vectorisation), so Python only makes a few calls instead of millions of tiny operations."],
]});

// ---------- lang.compiler ----------
P({id:"lg2",tp:"pyl",c:"lang.compiler",t:"Tokenise an expression",d:"M",pr:2,p:`Split an arithmetic expression into tokens: numbers (as ints), names (letters/underscores/digits, not starting with a digit), and single-character symbols + - * / ( ) =. Skip spaces.`,
sig:"tokenize(src)",
T:[["tokenize('x = 3 + 42*y')","['x', '=', 3, '+', 42, '*', 'y']"],["tokenize('(a1+b_2)')","['(', 'a1', '+', 'b_2', ')']"],["tokenize('')","[]"],["tokenize('7')","[7]"]],
h:[`Walk with an index i. Digit → read all digits. Letter or _ → read the whole name. Otherwise a symbol.`],
sol:R`def tokenize(src):
    out, i = [], 0
    while i < len(src):
        ch = src[i]
        if ch.isspace():
            i += 1
        elif ch.isdigit():
            j = i
            while j < len(src) and src[j].isdigit():
                j += 1
            out.append(int(src[i:j])); i = j
        elif ch.isalpha() or ch == "_":
            j = i
            while j < len(src) and (src[j].isalnum() or src[j] == "_"):
                j += 1
            out.append(src[i:j]); i = j
        else:
            out.append(ch); i += 1
    return out`,why:`The lexer (tokeniser) is a compiler's first stage; the parser then builds a tree from the tokens.`,
w:["","Scan left to right; the first character tells you what kind of token starts here, then read all of it.",["Spaces: skip.","Digit: read digits, append int.","Letter/_: read letters, digits and _, append the name.","Anything else: one-character symbol."],"Names can contain digits after the first character (a1)."]});
P({id:"lg3",tp:"pyl",c:"lang.compiler",t:"Calculator with precedence",d:"H",pr:2,lc:"basic-calculator-ii",p:`Evaluate a string with non-negative integers, + - * / and parentheses, respecting precedence. Division truncates toward zero. (Write a recursive-descent parser: expr → term (+|- term)*, term → factor (*|/ factor)*, factor → number | ( expr ).)`,
sig:"calc(s)",
T:[["calc('3+2*2')","7"],["calc('(1+2)*3')","9"],["calc(' 14 / 3 - 1 ')","3"],["calc('2*(3+(4-1))')","12"]],
h:[`Tokenise first (numbers and symbols).`,`Each grammar rule becomes a function that consumes tokens from a shared position.`],
sol:R`def calc(s):
    toks, i = [], 0
    while i < len(s):
        if s[i].isdigit():
            j = i
            while j < len(s) and s[j].isdigit():
                j += 1
            toks.append(int(s[i:j])); i = j
        elif s[i] != " ":
            toks.append(s[i]); i += 1
        else:
            i += 1
    pos = [0]
    def peek():
        return toks[pos[0]] if pos[0] < len(toks) else None
    def take():
        pos[0] += 1
        return toks[pos[0] - 1]
    def factor():
        t = take()
        if t == "(":
            v = expr(); take()
            return v
        return t
    def term():
        v = factor()
        while peek() in ("*", "/"):
            op, r = take(), factor()
            v = v * r if op == "*" else int(v / r)
        return v
    def expr():
        v = term()
        while peek() in ("+", "-"):
            op, r = take(), term()
            v = v + r if op == "+" else v - r
        return v
    return expr()`,why:`Recursive descent turns a grammar directly into code; precedence comes from which rule calls which.`,
w:["","Write one function per grammar rule. Lower-precedence rules call higher-precedence ones, so * binds tighter than +.",["Tokenise into ints and symbols.","factor: a number, or '(' expr ')'.","term: factor, then loop over * and /.","expr: term, then loop over + and −."],"Use int(a / b) to truncate toward zero."]});
PRAC("lang.compiler", {q:[
["List the main stages of a compiler and what each produces.", "Lexing (characters → tokens), parsing (tokens → abstract syntax tree), semantic analysis (type checking, name resolution), intermediate representation and optimisation, and code generation (machine code or bytecode). Linking then joins the pieces into a program."],
["What is an abstract syntax tree? Draw (in words) the AST for <code>a + b * 2</code>.", "A tree of the program's structure without punctuation. Root: + with left child a, right child *; the * node has children b and 2. The tree shape encodes precedence. Python's <code>ast.parse</code> shows real ones."],
["What's the difference between a syntax error and a type error, in terms of compiler stages?", "A syntax error is caught by the parser: the tokens don't match the grammar (a missing bracket). A type error is caught in semantic analysis (in static languages) or at runtime (in Python): the structure is fine but the operation doesn't make sense for those types."],
["Name two optimisations compilers do.", "Constant folding (computing <code>60 * 60</code> at compile time), dead-code elimination, inlining small functions, loop-invariant code motion (moving unchanged work out of loops), register allocation."],
["Where do compiler ideas show up in everyday engineering work?", "Linters and formatters (they parse code into ASTs), template engines, SQL query planners, regular expression engines, config/DSL parsers, transpilers like TypeScript and Babel, and code-mod tools."],
]});

// ---------- lang.typing ----------
P({id:"lg4",tp:"pyl",c:"lang.typing",t:"Runtime schema check",d:"M",pr:2,p:`Check a dict against a schema of field → type (int, str, float, bool, list). Return a sorted list of error strings: "missing: f" for absent fields and "f: expected T" for wrong types (use the type's __name__). Note: bool is a subclass of int, but True must not count as an int.`,
sig:"validate(data, schema)",
T:[["validate({'id': 1, 'name': 'a'}, {'id': int, 'name': str})","[]"],["validate({'id': '1'}, {'id': int, 'name': str})","['id: expected int', 'missing: name']"],["validate({'id': True}, {'id': int})","['id: expected int']"],["validate({'ok': True, 'tags': []}, {'ok': bool, 'tags': list})","[]"]],
h:[`Check <code>type(v) is t</code> for bool vs int, or special-case bool.`],
sol:R`def validate(data, schema):
    errors = []
    for field, t in schema.items():
        if field not in data:
            errors.append("missing: " + field)
            continue
        v = data[field]
        ok = isinstance(v, t) and not (isinstance(v, bool) and t is not bool)
        if not ok:
            errors.append(f"{field}: expected {t.__name__}")
    return sorted(errors)`,why:`Dynamic languages check types at runtime, so data coming from outside (JSON, forms) needs validation, which is what Pydantic automates.`,
w:["","For each schema field: is it present, and is the value the right type (with bool treated as its own type)?",["Missing field → 'missing: f'.","Wrong type → 'f: expected T'. Reject bools unless the schema says bool.","Return the sorted errors."],"isinstance(True, int) is True in Python."]});
PRAC("lang.typing", {q:[
["Place Python, JavaScript, Java and C on two axes: static/dynamic and strong/weak.", "Python: dynamic, strong (\"1\" + 1 is an error). JavaScript: dynamic, weak (\"1\" + 1 is \"11\"). Java: static, strong. C: static, weak-ish (implicit conversions, casts between pointer types)."],
["What do you gain and lose with static typing?", "Gain: many bugs caught before running, better editor autocomplete and refactoring, types as documentation, sometimes speed. Lose: more upfront ceremony, slower prototyping, and sometimes fighting the type system for valid code."],
["What is type inference? Give an example language.", "The compiler works out types you didn't write: in Rust, Go, Kotlin, TypeScript or modern Java (<code>var x = 5;</code>), x is known to be an int. You get static checking without writing every type."],
["What is duck typing?", "\"If it walks like a duck and quacks like a duck, it's a duck\": code cares whether an object has the needed methods, not its declared class. Any object with a <code>read()</code> method can be used where a file is expected. Python's Protocols let static checkers understand this."],
["Why did TypeScript and Python type hints become so popular in large codebases?", "As codebases and teams grow, the cost of runtime type bugs and unclear interfaces grows too. Gradual typing adds checking and documentation without rewriting the code in another language, and you can adopt it file by file."],
]});

// ---------- lang.paradigms ----------
P({id:"lg5",tp:"pyl",c:"lang.paradigms",t:"Compose and pipe",d:"M",pr:2,p:`Write <code>pipe(*fns)</code> that returns a function applying fns left to right: <code>pipe(f, g)(x) == g(f(x))</code>. With no functions it returns the input unchanged. Don't use loops: use <code>functools.reduce</code>.`,
sig:"pipe(*fns)",
T:[["pipe(lambda x: x + 1, lambda x: x * 2)(3)","8"],["pipe()(5)","5"],["pipe(str.strip, str.upper, len)('  hi ')","2"]],
h:[`<code>reduce(lambda acc, f: f(acc), fns, x)</code>.`],
sol:R`from functools import reduce

def pipe(*fns):
    return lambda x: reduce(lambda acc, f: f(acc), fns, x)`,why:`Functional style builds behaviour by combining small pure functions instead of mutating state.`,
w:["","Start with the input and feed it through each function in turn: that's a fold (reduce).",["Return lambda x: reduce(lambda acc, f: f(acc), fns, x)."],"With no functions, reduce just returns the starting value x."]});
PRAC("lang.paradigms", {q:[
["Solve \"sum the squares of the even numbers\" in procedural, functional and OOP styles (in words or code).", "Procedural: a loop with an accumulator and an if. Functional: <code>sum(x*x for x in nums if x % 2 == 0)</code> or map/filter/reduce, no mutation. OOP: a <code>NumberList</code> class with a <code>sum_even_squares()</code> method encapsulating the data. Same result; different organisation."],
["What is a pure function, and why are pure functions easier to test?", "Its output depends only on its inputs and it has no side effects (no I/O, no changing globals or arguments). Tests just check input → output, with no setup or mocking, and results can be cached or run in parallel safely."],
["What does immutability buy you in concurrent code?", "Data that can't change can be shared between threads without locks: no race conditions on it. Changes create new values instead, which is why functional languages and patterns are popular for concurrency."],
["Is Python object-oriented or functional?", "Multi-paradigm. Everything is an object and classes are central, but functions are first-class values, and it has lambdas, comprehensions, map/filter, functools and itertools. Good Python mixes styles: classes for stateful components, pure functions for transformations."],
["What's declarative programming? Give two examples you already use.", "You describe what you want, not how to compute it. SQL (\"SELECT name FROM users WHERE age > 30\"), HTML/CSS, regular expressions, React's UI as a function of state, Terraform configs."],
]});

// ---------- lang.memory ----------
P({id:"lg6",tp:"pyl",c:"lang.memory",t:"Maximum call-stack depth",d:"M",pr:3,p:`Given a trace of events "call f" and "ret", return the deepest the call stack got. Raise ValueError("unbalanced") if a "ret" happens with an empty stack or calls are left open at the end.`,
sig:"max_depth(trace)",
setup:R`def safe(trace):
    try:
        return max_depth(trace)
    except ValueError as e:
        return str(e)`,
T:[["safe(['call main', 'call f', 'ret', 'call g', 'call h', 'ret', 'ret', 'ret'])","3"],["safe([])","0"],["safe(['ret'])","'unbalanced'"],["safe(['call a'])","'unbalanced'"]],
h:[`Keep a counter (or a stack of names); track the maximum.`],
sol:R`def max_depth(trace):
    stack, best = [], 0
    for ev in trace:
        if ev.startswith("call "):
            stack.append(ev[5:])
            best = max(best, len(stack))
        else:
            if not stack:
                raise ValueError("unbalanced")
            stack.pop()
    if stack:
        raise ValueError("unbalanced")
    return best`,why:`Each call pushes a stack frame (locals, return address); deep recursion overflows a fixed-size stack.`,
w:["","Model the call stack directly: push on call, pop on return, remember the deepest point.",["For 'call f': push, update best.","For 'ret': if empty, raise ValueError; else pop.","At the end, open calls → raise; else return best."],""]});
PRAC("lang.memory", {q:[
["What lives on the stack and what lives on the heap in a language like C or Java?", "Stack: function call frames with local variables of fixed size, return addresses; allocation is just moving a pointer, freed automatically when the function returns. Heap: objects whose size or lifetime isn't known at compile time (malloc/new); slower to allocate and must be freed (manually or by GC)."],
["Why does deep recursion cause a stack overflow but a big list doesn't?", "The stack is small (often 1–8 MB per thread) and each call adds a frame. A list's elements live on the heap, which can grow to use most of the RAM."],
["What are the main memory-management strategies across languages?", "Manual (C: malloc/free), reference counting (Python, Swift), tracing garbage collection (Java, Go, JavaScript, C#), and ownership/borrowing checked at compile time (Rust). Each trades control, safety, pauses and convenience differently."],
["Name three classic memory bugs in manual memory management.", "Use-after-free (using memory after freeing it), double free, memory leaks (never freeing), buffer overflows (writing past the end of an array), and dangling pointers. They cause crashes and security holes."],
["In Python, are integers on the stack or the heap?", "All Python objects, ints included, live on the heap; local variables in a frame hold references (pointers) to them. CPython caches small ints (−5 to 256) so they're shared."],
]});

// ---------- lang.gc ----------
P({id:"lg7",tp:"pyl",c:"lang.gc",t:"Mark and sweep",d:"M",pr:2,p:`Objects reference each other as a dict obj → list of referenced objects. Given the roots (variables in scope), return the sorted list of objects a mark-and-sweep collector would free (those not reachable from any root).`,
sig:"garbage(refs, roots)",
T:[["garbage({'a': ['b'], 'b': [], 'c': ['d'], 'd': ['c']}, ['a'])","['c', 'd']","a cycle with no root is garbage"],["garbage({'a': ['b'], 'b': ['a']}, ['b'])","[]"],["garbage({'x': []}, [])","['x']"]],
h:[`Mark: DFS/BFS from every root, collecting reachable objects.`,`Sweep: everything not marked.`],
sol:R`def garbage(refs, roots):
    marked, stack = set(), list(roots)
    while stack:
        o = stack.pop()
        if o in marked:
            continue
        marked.add(o)
        stack.extend(refs.get(o, []))
    return sorted(o for o in refs if o not in marked)`,why:`Tracing collectors free cycles naturally, unlike pure reference counting; the cost is the time spent tracing.`,
w:["","Garbage = anything you can't reach from the roots. A graph search from the roots finds everything else.",["Mark: iterative DFS from every root into a set.","Sweep: return the sorted objects that weren't marked."],"Cycles (c ↔ d) are still garbage if no root reaches them."]});
PRAC("lang.gc", {q:[
["Explain mark-and-sweep in three sentences.", "Starting from the roots (globals, stack variables), the collector follows every reference and marks each object it reaches. Then it sweeps the heap and frees everything not marked. It handles cycles because reachability, not reference counts, decides."],
["What is generational garbage collection and why does it work?", "Most objects die young (temporary values). The heap is split into generations; the young generation is collected often and cheaply, and survivors are promoted to older generations that are collected rarely. Java, .NET, V8 and CPython's cycle collector use it."],
["Why do GC pauses matter for some systems, and how do modern collectors reduce them?", "A stop-the-world pause freezes the program, hurting latency for games, trading or request p99s. Concurrent and incremental collectors (Go's GC, Java's ZGC and Shenandoah) do most work alongside the program, keeping pauses to milliseconds or less."],
["Compare reference counting and tracing GC.", "Reference counting frees memory immediately and predictably but costs on every assignment and can't free cycles alone. Tracing GC has no per-assignment cost and handles cycles, but runs in bursts and can pause the program."],
["Can you have a memory leak in a garbage-collected language? Give an example.", "Yes: anything still reachable stays alive. A global cache that keeps growing, event listeners never removed, or a list of past requests kept \"for debugging\" all leak memory even with a GC."],
]});

// ---------- lang.c ----------
P({id:"lg8",tp:"pyl",c:"lang.c",t:"Pack a C struct",d:"M",pr:3,p:`A C struct <code>{ uint16 id; int32 temp; uint8 flags; }</code> is sent over the network in <b>little-endian</b> order with no padding. Write <code>pack(id, temp, flags)</code> returning the bytes, and <code>unpack(b)</code> returning the tuple. Use the <code>struct</code> module.`,
sig:"pack(id, temp, flags)",
setup:R`def both(*v):
    b = pack(*v)
    return len(b), unpack(b)`,
T:[["pack(1, -2, 3)","b'\\x01\\x00\\xfe\\xff\\xff\\xff\\x03'"],["both(65535, 100000, 255)","(7, (65535, 100000, 255))"],["both(0, 0, 0)","(7, (0, 0, 0))"]],
h:[`Format string: "&lt;" little-endian without padding, H = uint16, i = int32, B = uint8.`,`<code>struct.pack("&lt;HiB", ...)</code> and <code>struct.unpack</code>.`],
sol:R`import struct

def pack(id, temp, flags):
    return struct.pack("<HiB", id, temp, flags)

def unpack(b):
    return struct.unpack("<HiB", b)`,why:`Binary protocols and file formats are C structs on the wire; endianness and padding must match exactly.`,
w:["","The struct module converts between Python values and C-style bytes using a format string.",["'<' = little-endian, no padding; H = 2-byte unsigned, i = 4-byte signed, B = 1-byte unsigned.","pack: struct.pack('<HiB', ...); unpack: struct.unpack('<HiB', b)."],"Without '<', Python uses native alignment and may add padding bytes."]});
PRAC("lang.c", {q:[
["What is a pointer, in plain words? What does <code>*p = 5</code> do?", "A pointer is a variable holding a memory address. <code>*p = 5</code> writes 5 into the memory at that address, so whatever variable lives there changes."],
["Why is C still used for operating systems, embedded devices and databases?", "Predictable performance, direct control of memory layout, a tiny runtime, and it runs everywhere (most other languages and OSes have C interfaces). The costs are manual memory management and memory-safety bugs."],
["What is a buffer overflow and why is it a security problem?", "Writing past the end of an array (e.g. strcpy of a long input into a small buffer) overwrites neighbouring memory, possibly the return address on the stack. Attackers use it to run their own code. Bounds checks and memory-safe languages prevent it."],
["What does <code>malloc</code> return, and what must you remember to do?", "A pointer to a block of heap memory (or NULL if it failed). You must check for NULL, initialise it, and call <code>free</code> exactly once when done: forgetting leaks memory, freeing twice corrupts the heap."],
["Python is written in C. Where does that show up for a Python developer?", "CPython's objects are C structs; many libraries (NumPy, the json speedups) are C extensions; the GIL exists partly to keep C-level refcounting safe; and tools like ctypes and cffi call C libraries directly."],
]});

// ---------- lang.go ----------
P({id:"lg9",tp:"pyl",c:"lang.go",t:"Fan-out, fan-in",d:"M",pr:3,p:`Go's fan-out/fan-in pattern splits work across workers and merges the results. Given jobs (numbers) and a worker count, assign jobs round-robin (job i goes to worker i % workers), let each worker square its jobs, and return the merged results sorted.`,
sig:"fan_out_in(jobs, workers)",
T:[["fan_out_in([1, 2, 3, 4], 2)","[1, 4, 9, 16]"],["fan_out_in([], 3)","[]"],["fan_out_in([5, -1], 4)","[1, 25]"]],
h:[`Build one list per worker, process each, then merge.`],
sol:R`def fan_out_in(jobs, workers):
    queues = [[] for _ in range(workers)]
    for i, j in enumerate(jobs):
        queues[i % workers].append(j)
    results = []
    for q in queues:
        results.extend(x * x for x in q)
    return sorted(results)`,why:`In Go each worker would be a goroutine reading from a channel; merging through one results channel is fan-in.`,
w:["","Distribute jobs, process each worker's share, merge everything back.",["queues = one list per worker; job i → queues[i % workers].","Square every job in every queue into results.","Return sorted(results)."],"Concurrent results arrive in any order, which is why the merge sorts."]});
PRAC("lang.go", {q:[
["What are goroutines and channels, and how do they differ from threads and locks?", "Goroutines are very cheap functions run concurrently by Go's scheduler (you can have hundreds of thousands, mapped onto a few OS threads). Channels pass values between them safely. The idea: \"share memory by communicating\" instead of guarding shared memory with locks (though Go has mutexes too)."],
["Why is Go popular for cloud infrastructure (Docker, Kubernetes, Terraform)?", "It compiles to a single static binary, starts fast, has built-in concurrency, a strong standard library for networking, simple syntax that large teams read easily, and garbage collection with low pause times."],
["How does Go handle errors, and how is that different from Python?", "Functions return an error value alongside the result (<code>v, err := f()</code>) and callers check <code>if err != nil</code>. No exceptions for normal errors; it's explicit and verbose. Python raises exceptions that propagate until caught."],
["What does Go deliberately leave out, and why?", "Classes and inheritance (it uses structs, methods and interfaces), exceptions, operator overloading, and (until 2022) generics. Simplicity was a goal: fewer ways to do things makes large codebases consistent."],
["When would you pick Go over Python for a new service?", "When you need high concurrency and throughput with low latency and memory use, easy deployment as one binary, or CPU-heavy request handling. Python wins for ML/data work, quick scripts and when its libraries are the main asset."],
]});

// ---------- lang.rust ----------
P({id:"lg10",tp:"pyl",c:"lang.rust",t:"Borrow checker lite",d:"H",pr:3,p:`Check a sequence of Rust-like operations for ownership errors. ("let", x) creates a value owned by x; ("move", x, y) moves ownership from x to y (x can't be used after); ("use", x) reads x. Return the index of the first invalid operation (using or moving a name that doesn't own a value), or -1 if all are valid.`,
sig:"first_error(ops)",
T:[["first_error([('let', 'a'), ('move', 'a', 'b'), ('use', 'b')])","-1"],["first_error([('let', 'a'), ('move', 'a', 'b'), ('use', 'a')])","2","use after move"],["first_error([('use', 'z')])","0"],["first_error([('let', 'a'), ('move', 'a', 'b'), ('move', 'b', 'a'), ('use', 'a')])","-1"]],
h:[`Keep a set of names that currently own a value.`],
sol:R`def first_error(ops):
    owners = set()
    for i, op in enumerate(ops):
        if op[0] == "let":
            owners.add(op[1])
        elif op[0] == "move":
            if op[1] not in owners:
                return i
            owners.discard(op[1])
            owners.add(op[2])
        elif op[1] not in owners:
            return i
    return -1`,why:`Rust's compiler tracks ownership like this at compile time, so use-after-free and double-free bugs can't compile.`,
w:["","Track which names own a value right now; a move transfers it, and using a non-owner is an error.",["owners = set().","let x → add x.","move x y → error if x not an owner; else remove x, add y.","use x → error if x isn't an owner. Return −1 if no errors."],""]});
PRAC("lang.rust", {q:[
["Explain Rust's ownership rules in three sentences.", "Every value has exactly one owner. When the owner goes out of scope, the value is dropped (freed). You can move ownership or borrow the value: many immutable references or one mutable reference at a time, never both."],
["How does Rust prevent data races at compile time?", "The borrowing rule (either many readers or one writer) applies across threads too, and the Send/Sync traits mark which types can be moved or shared between threads. Code that could race simply doesn't compile."],
["Why are companies rewriting parts of systems in Rust?", "About 70% of serious security bugs in big C/C++ codebases are memory-safety bugs. Rust gives C-like speed and control without a garbage collector while ruling those bugs out. Examples: parts of Android, Windows, the Linux kernel, Cloudflare and AWS services."],
["What's the main cost of Rust?", "A steep learning curve: fighting the borrow checker at first, lifetimes, slower compile times, and more upfront design. Productivity improves with experience, and the compiler catches bugs you'd otherwise debug in production."],
["Python developers use Rust indirectly every day. How?", "Tools like uv, ruff and Polars, and libraries like pydantic-core and tokenizers, are written in Rust with Python bindings (PyO3), which makes them much faster."],
]});

// ---------- lang.wasm ----------
PRAC("lang.wasm", {q:[
["What is WebAssembly in one sentence, and why was it created?", "A compact binary instruction format that browsers (and other runtimes) execute at near-native speed in a sandbox. It lets code written in C, C++, Rust and others run on the web for performance-heavy work JavaScript was slow at."],
["How does this course run Python in your browser?", "It uses Pyodide: the CPython interpreter compiled to WebAssembly. The browser downloads the .wasm file and runs real Python locally; nothing is sent to a server."],
["Does WebAssembly replace JavaScript?", "No. Wasm can't touch the page (DOM) directly; it calls into JavaScript for that. JS remains the glue and UI language, and Wasm handles heavy computation like video editing, games, CAD and image processing (Figma, Photoshop on the web)."],
["What is WASI and why does it matter outside the browser?", "The WebAssembly System Interface: a standard way for Wasm modules to use files, clocks and sockets. It lets Wasm run on servers and edge platforms as a lightweight, sandboxed, portable alternative to containers for some workloads."],
["Why is Wasm considered secure?", "Modules run in a sandbox with their own linear memory, can't access the host's memory or system calls except through functions the host explicitly provides, and the bytecode is validated before running."],
], x:[
["Choose: Wasm or JavaScript?", "For each feature of a photo-editing web app, decide whether you'd write it in JavaScript or compile it to WebAssembly, and why: (1) the toolbar and menus, (2) applying a blur filter to a 24-megapixel image, (3) saving the project to the server, (4) decoding a RAW camera file using an existing C library.", "(1) JavaScript: UI and DOM work belong there. (2) WebAssembly: tight numeric loops over millions of pixels benefit from near-native speed (or WebGPU). (3) JavaScript: it's a network call (fetch), nothing heavy. (4) WebAssembly: compile the existing C library with Emscripten instead of rewriting it, a classic Wasm use."],
]});

// ---------- lang.jvm ----------
PRAC("lang.jvm", {q:[
["What happens when you run a Java program?", "<code>javac</code> compiles .java to platform-independent bytecode (.class files). The JVM loads the classes, verifies the bytecode, interprets it at first, and its JIT compiler (HotSpot) compiles hot methods to optimised machine code while the program runs."],
["What does \"write once, run anywhere\" mean, and what makes it true?", "The same compiled bytecode runs on any OS with a JVM, because the JVM, not your program, deals with the platform. Your code never targets Windows or Linux machine code directly."],
["Name three JVM languages besides Java and why you'd pick one.", "Kotlin (concise, null-safe, the default for Android), Scala (functional programming, Spark), Clojure (a Lisp, immutable data). They all reuse the JVM's performance and the huge Java library ecosystem."],
["What is JVM warm-up and why does it matter for serverless?", "At startup the JVM interprets code and the JIT hasn't optimised anything yet, so the first requests are slow. Short-lived serverless functions may never warm up. Fixes: GraalVM native images, class-data sharing, AWS SnapStart, or a language with faster startup."],
["How is Java's memory management different from C's and Python's?", "Like Python it's garbage-collected (no free), but it uses tracing generational collectors (G1, ZGC) rather than reference counting, and objects can't be manually freed. Unlike C, there are no raw pointers or pointer arithmetic."],
], x:[
["Explain a stack trace", "A Java service logs: <code>java.lang.NullPointerException: Cannot invoke \"String.length()\" because \"name\" is null at com.shop.User.greet(User.java:42) at com.shop.Api.handle(Api.java:17)</code>. Explain to a junior engineer what happened, where to look first, and two ways to prevent it.", "The method greet in User.java called name.length() on line 42, but name was null. It was called from Api.handle at line 17, so look there to see where the User came from and why its name wasn't set. Prevention: validate input when creating the User (reject or default a missing name), use Optional or Kotlin's null-safe types, and add a test for the missing-name case."],
]});
