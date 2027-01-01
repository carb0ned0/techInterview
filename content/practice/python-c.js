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

// ---------- pydeep.memory ----------
P({id:"pd14",tp:"pyl",c:"pydeep.memory",t:"Reference counting",d:"M",pr:3,p:`Simulate reference counting. Operations: ("new", name, obj) creates obj with that name pointing at it; ("alias", new, old) makes new point at the same object; ("del", name) removes a name. A name that already exists can be used again: then it no longer points at its old object. Return the objects freed (refcount reached 0), in order.`,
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

// ---------- lang.paradigms ----------
P({id:"lg5",tp:"pyl",c:"lang.paradigms",t:"Compose and pipe",d:"M",pr:2,p:`Write <code>pipe(*fns)</code> that returns a function applying fns left to right: <code>pipe(f, g)(x) == g(f(x))</code>. With no functions it returns the input unchanged. Don't use loops: use <code>functools.reduce</code>.`,
sig:"pipe(*fns)",
T:[["pipe(lambda x: x + 1, lambda x: x * 2)(3)","8"],["pipe()(5)","5"],["pipe(str.strip, str.upper, len)('  hi ')","2"]],
h:[`<code>reduce(lambda acc, f: f(acc), fns, x)</code>.`],
sol:R`from functools import reduce

def pipe(*fns):
    return lambda x: reduce(lambda acc, f: f(acc), fns, x)`,why:`Functional style builds behaviour by combining small pure functions instead of mutating state.`,
w:["","Start with the input and feed it through each function in turn: that's a fold (reduce).",["Return lambda x: reduce(lambda acc, f: f(acc), fns, x)."],"With no functions, reduce just returns the starting value x."]});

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
w:["","The struct module converts between Python values and C-style bytes using a format string.",["<code>&lt;</code> = little-endian, no padding; H = 2-byte unsigned, i = 4-byte signed, B = 1-byte unsigned.","pack: <code>struct.pack('&lt;HiB', ...)</code>; unpack: <code>struct.unpack('&lt;HiB', b)</code>."],"Without <code>&lt;</code>, Python uses native alignment and may add padding bytes."]});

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

// ---------- lang.wasm ----------
PRAC("lang.wasm", {x:[
["Choose: Wasm or JavaScript?", "For each feature of a photo-editing web app, decide whether you'd write it in JavaScript or compile it to WebAssembly, and why: (1) the toolbar and menus, (2) applying a blur filter to a 24-megapixel image, (3) saving the project to the server, (4) decoding a RAW camera file using an existing C library.", "(1) JavaScript: UI and DOM work belong there. (2) WebAssembly: tight numeric loops over millions of pixels benefit from near-native speed (or WebGPU). (3) JavaScript: it's a network call (fetch), nothing heavy. (4) WebAssembly: compile the existing C library with Emscripten instead of rewriting it, a classic Wasm use."],
]});

// ---------- lang.jvm ----------
PRAC("lang.jvm", {x:[
["Explain a stack trace", "A Java service logs: <code>java.lang.NullPointerException: Cannot invoke \"String.length()\" because \"name\" is null at com.shop.User.greet(User.java:42) at com.shop.Api.handle(Api.java:17)</code>. Explain to a junior engineer what happened, where to look first, and two ways to prevent it.", "The method greet in User.java called name.length() on line 42, but name was null. It was called from Api.handle at line 17, so look there to see where the User came from and why its name wasn't set. Prevention: validate input when creating the User (reject or default a missing name), use Optional or Kotlin's null-safe types, and add a test for the missing-name case."],
]});
