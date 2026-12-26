// Python in depth: each lesson's exercise (fill the blanks / fix the bug), the ladder problems that give
// every lesson an understand → use → think-it-through set, and 3-level hints for the older problems.
{
// ---------- exercises (one per lesson, shown inline in Learn) ----------
P({id:"xpd1",tp:"pyl",c:"pydeep.names",t:"Names, copies and the default trap (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Fill the three blanks. <code>add_item</code> must start a <b>new</b> basket on every call that doesn't pass one. <code>clone_grid</code> must return a copy where changing an inner list never changes the original. <code>same_object</code> says whether two names refer to the very same object.`,
sig:"add_item(item, basket=None)",
st:R`import copy

def add_item(item, basket=___):
    if basket is ___:
        basket = []
    basket.append(item)
    return basket

def clone_grid(grid):
    return copy.___(grid)

def same_object(a, b):
    return a ___ b`,
T:[["add_item(1)","[1]"],["add_item(2)","[2]"],["add_item(3, [1, 2])","[1, 2, 3]"],["(lambda g: (clone_grid(g)[0].append(9), g)[1])([[1], [2]])","[[1], [2]]"],["(lambda x: same_object(x, x))([1])","True"],["same_object([1], [1])","False"]],
h:["A default value is made once, when the function is defined. Use None as the marker.","Inner lists need copying too: that's a deep copy.","<code>==</code> compares values; another operator compares identity."],
hz:["Default arguments are evaluated once; <code>None</code> is the usual marker for \"not given\". <code>copy</code> has a shallow and a deep version. Python has one operator for equal values and another for the same object.","The default is <code>None</code>, and the check after it uses the identity operator to spot it. The grid holds lists inside a list, so a shallow copy would still share the inner lists.","Blanks, in order: the marker value, the same marker again, the copy function that copies every level, and the identity operator."],
sol:R`import copy

def add_item(item, basket=None):
    if basket is None:
        basket = []
    basket.append(item)
    return basket

def clone_grid(grid):
    return copy.deepcopy(grid)

def same_object(a, b):
    return a is b`,
why:`Names point at objects. A mutable default is one shared object, a shallow copy shares the inner objects, and <code>is</code> asks "same object?" while <code>==</code> asks "same value?".`});

P({id:"xpd2",tp:"pyl",c:"pydeep.oop",t:"Fix the animal classes",d:"E",pr:1,kind:"bug",
p:`Every animal should have its <b>own</b> list of sounds, and <code>Dog</code> should still get its <code>name</code> from <code>Animal</code>. This code has two bugs. Find and fix them.`,
sig:"class Animal / class Dog(Animal)",
st:R`class Animal:
    sounds = []

    def __init__(self, name):
        self.name = name

    def add_sound(self, s):
        self.sounds.append(s)
        return self.sounds

    def speak(self):
        return f"{self.name} says {' '.join(self.sounds)}"

    @property
    def label(self):
        return self.name.title()


class Dog(Animal):
    def __init__(self, name, breed):
        self.breed = breed

    def speak(self):
        return super().speak() + "!"`,
T:[["(lambda a, b: (a.add_sound('meow'), b.add_sound('moo'))[1])(Animal('cat'), Animal('cow'))","['moo']"],["Animal('tom').label","'Tom'"],["(lambda d: (d.add_sound('woof'), d.speak())[1])(Dog('rex', 'lab'))","'rex says woof!'"],["Dog('rex', 'lab').breed","'lab'"],["isinstance(Dog('a', 'b'), Animal)","True"]],
h:["A list written in the class body is shared by every instance.","A subclass <code>__init__</code> replaces the parent's: call it yourself."],
hz:["Attributes set in the class body are class attributes, shared by all instances. Attributes set on <code>self</code> in <code>__init__</code> belong to one object. A subclass's <code>__init__</code> replaces the parent's.","The shared list explains why one animal's sound shows up in another's. Dog never runs Animal's setup, so <code>self.name</code> is never set.","Make <code>sounds</code> a fresh list per object inside <code>__init__</code>, and have Dog's <code>__init__</code> call <code>super().__init__(name)</code> before setting the breed."],
sol:R`class Animal:
    def __init__(self, name):
        self.name = name
        self.sounds = []

    def add_sound(self, s):
        self.sounds.append(s)
        return self.sounds

    def speak(self):
        return f"{self.name} says {' '.join(self.sounds)}"

    @property
    def label(self):
        return self.name.title()


class Dog(Animal):
    def __init__(self, name, breed):
        super().__init__(name)
        self.breed = breed

    def speak(self):
        return super().speak() + "!"`,
why:`Per-object state belongs in <code>__init__</code>; class-level mutable values are shared. A subclass that overrides <code>__init__</code> must call <code>super().__init__</code> to run the parent's setup.`});

P({id:"xpd3",tp:"pyl",c:"pydeep.dunder",t:"A playlist that feels built-in (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Fill the blanks so a <code>Playlist</code> works with <code>len()</code>, <code>==</code> and <code>+</code>. Indexing, slicing, <code>in</code> and <code>for</code> already work through <code>__getitem__</code>. Comparing with something that isn't a Playlist should let Python fall back instead of crashing.`,
sig:"class Playlist",
st:R`class Playlist:
    def __init__(self, songs):
        self.songs = list(songs)

    def ___(self):
        return len(self.songs)

    def __getitem__(self, i):
        return self.songs[i]

    def ___(self, other):
        if not isinstance(other, Playlist):
            return ___
        return self.songs == other.songs

    def ___(self, other):
        return Playlist(self.songs + other.songs)

    def __repr__(self):
        return f"Playlist({self.songs!r})"`,
T:[["len(Playlist(['a', 'b']))","2"],["Playlist(['a']) == Playlist(['a'])","True"],["Playlist(['a']) == ['a']","False"],["Playlist(['a']) + Playlist(['b'])","Playlist(['a', 'b'])"],["'b' in Playlist(['a', 'b'])","True"],["Playlist(['a', 'b', 'c'])[1:]","['b', 'c']"],["repr(Playlist([]))","'Playlist([])'"]],
h:["<code>len(x)</code> calls <code>x.__len__()</code>, <code>==</code> calls <code>__eq__</code>, <code>+</code> calls <code>__add__</code>.","The special value that means \"I don't know how to compare with that\" is <code>NotImplemented</code>."],
hz:["Each built-in operation calls a special method: <code>len()</code>, <code>==</code> and <code>+</code> each have one. Returning a special constant from a comparison tells Python to try the other object.","Match each blank to the operation its body performs: one returns a length, one compares, one builds a new Playlist. For a non-Playlist, return the constant rather than <code>False</code>.","Blanks: <code>__len__</code>, <code>__eq__</code>, <code>NotImplemented</code>, <code>__add__</code>."],
sol:R`class Playlist:
    def __init__(self, songs):
        self.songs = list(songs)

    def __len__(self):
        return len(self.songs)

    def __getitem__(self, i):
        return self.songs[i]

    def __eq__(self, other):
        if not isinstance(other, Playlist):
            return NotImplemented
        return self.songs == other.songs

    def __add__(self, other):
        return Playlist(self.songs + other.songs)

    def __repr__(self):
        return f"Playlist({self.songs!r})"`,
why:`Python's syntax is a set of protocols: implement the method and the built-in works. <code>NotImplemented</code> lets Python try the other operand and then fall back to identity for <code>==</code>.`});

P({id:"xpd4",tp:"pyl",c:"pydeep.decorators",t:"A logging decorator factory (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>logged(log)</code> returns a decorator. The wrapped function appends its own name to <code>log</code> each time it's called, passes all its arguments through unchanged, and keeps its original name and docstring. Fill the blanks. The tests decorate <code>add(a, b=0)</code> with <code>@logged(LOG)</code>.`,
sig:"logged(log)",
st:R`import functools

def logged(log):
    def decorator(fn):
        @functools.___(fn)
        def wrapper(*args, **kwargs):
            log.append(fn.__name__)
            return fn(___, ___)
        return ___
    return decorator`,
setup:R`LOG = []

@logged(LOG)
def add(a, b=0):
    "Add two numbers."
    return a + b`,
T:[["add(2, b=3)","5"],["add(4)","4"],["add.__name__","'add'"],["add.__doc__","'Add two numbers.'"],["(LOG.clear(), add(1), add(1, 2), LOG)[3]","['add', 'add']"]],
h:["<code>functools.wraps(fn)</code> copies the name and docstring onto the wrapper.","Unpack the collected arguments back out with <code>*</code> and <code>**</code>.","The decorator must return the function that replaces the original."],
hz:["A decorator takes a function and returns a replacement. Inner functions can use the outer function's variables (a closure). <code>*args, **kwargs</code> collect any arguments; the same symbols unpack them again. <code>functools</code> has a helper that copies a function's name and docstring.","Three levels: <code>logged(log)</code> remembers the list, <code>decorator(fn)</code> remembers the function, <code>wrapper</code> runs on every call. Without the helper, <code>add.__name__</code> would be <code>'wrapper'</code>.","Blanks: <code>wraps</code>, then <code>*args</code> and <code>**kwargs</code>, then return <code>wrapper</code> (the function, not a call to it)."],
sol:R`import functools

def logged(log):
    def decorator(fn):
        @functools.wraps(fn)
        def wrapper(*args, **kwargs):
            log.append(fn.__name__)
            return fn(*args, **kwargs)
        return wrapper
    return decorator`,
why:`A decorator factory is a function that returns a decorator, so it can take settings. <code>wraps</code> keeps introspection (name, docstring) working, and <code>*args, **kwargs</code> make the wrapper fit any function.`});

P({id:"xpd5",tp:"pyl",c:"pydeep.generators",t:"Fix the lazy pipeline",d:"E",pr:1,kind:"bug",
p:`<code>countdown(n)</code> should yield n, n-1, …, 1. <code>evens(nums)</code> should be <b>lazy</b>: it must work on an endless iterator and hand out one even number at a time. <code>take</code> is correct. Find the two bugs.`,
sig:"countdown(n), evens(nums), take(n, iterable)",
st:R`def countdown(n):
    while n > 0:
        return n
        n -= 1

def evens(nums):
    return [x for x in nums if x % 2 == 0]

def take(n, iterable):
    out = []
    for x in iterable:
        if len(out) == n:
            break
        out.append(x)
    return out`,
T:[["list(countdown(3))","[3, 2, 1]"],["list(countdown(0))","[]"],["next(evens(iter([1, 2, 3, 4])))","2"],["take(3, evens(countdown(10)))","[10, 8, 6]"],["(lambda g: (list(g), list(g)))(countdown(2))","([2, 1], [])"],["(lambda it: take(2, evens(it)))(iter(range(100)))","[0, 2]"]],
h:["<code>return</code> ends the function for good; another keyword pauses it.","A list comprehension builds the whole list at once. Swap the brackets for parentheses."],
hz:["A generator function uses <code>yield</code>: each value is produced only when asked for, and the function resumes where it paused. A generator expression is the lazy cousin of a list comprehension. Generators can be used only once.","<code>countdown</code> stops after the first value because of one keyword. <code>evens</code> tries to build a whole list from an endless iterator, so it never finishes.","Change <code>return n</code> to <code>yield n</code>, and return <code>(x for x in nums if x % 2 == 0)</code> (round brackets) from <code>evens</code>."],
sol:R`def countdown(n):
    while n > 0:
        yield n
        n -= 1

def evens(nums):
    return (x for x in nums if x % 2 == 0)

def take(n, iterable):
    out = []
    for x in iterable:
        if len(out) == n:
            break
        out.append(x)
    return out`,
why:`<code>yield</code> pauses instead of finishing, and generator expressions compute on demand, so pipelines can work on endless or huge inputs with tiny memory. A spent generator gives nothing more.`});

P({id:"xpd6",tp:"pyl",c:"pydeep.context",t:"Two ways to write a context manager (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Both <code>Tag</code> (a class) and <code>tag</code> (a generator with <code>@contextmanager</code>) should write <code>&lt;b&gt;</code> when the block starts and <code>&lt;/b&gt;</code> when it ends, <b>even if the block raises</b>, and must not swallow the error. Fill the blanks.`,
sig:"class Tag / tag(out, name)",
st:R`from contextlib import contextmanager

class Tag:
    def __init__(self, out, name):
        self.out, self.name = out, name

    def ___(self):
        self.out.append(f"<{self.name}>")
        return self

    def ___(self, exc_type, exc, tb):
        self.out.append(f"</{self.name}>")
        return ___

@contextmanager
def tag(out, name):
    out.append(f"<{name}>")
    ___:
        yield
    finally:
        out.append(f"</{name}>")`,
setup:R`def run_tag(maker, fail):
    out = []
    try:
        with maker(out, "b"):
            out.append("x")
            if fail:
                raise ValueError("boom")
    except ValueError:
        out.append("raised")
    return out`,
T:[["run_tag(Tag, False)","['<b>', 'x', '</b>']"],["run_tag(Tag, True)","['<b>', 'x', '</b>', 'raised']"],["run_tag(tag, False)","['<b>', 'x', '</b>']"],["run_tag(tag, True)","['<b>', 'x', '</b>', 'raised']"]],
h:["The class protocol is two dunder methods: one for entering, one for leaving.","Returning a true value from the exit method swallows the exception.","In the generator version, the exception is raised at the <code>yield</code>."],
hz:["<code>with</code> calls one method when the block starts and another when it ends, passing in any exception. A true return value from the exit method suppresses the exception. With <code>@contextmanager</code>, the code before <code>yield</code> is the setup and the code after is the cleanup.","The exit method should report \"don't suppress\". In the generator, an exception inside the block surfaces at the <code>yield</code>, so cleanup must be protected by a block that always runs.","Blanks: <code>__enter__</code>, <code>__exit__</code>, <code>False</code>, and <code>try</code> (paired with the <code>finally</code> that's already there)."],
sol:R`from contextlib import contextmanager

class Tag:
    def __init__(self, out, name):
        self.out, self.name = out, name

    def __enter__(self):
        self.out.append(f"<{self.name}>")
        return self

    def __exit__(self, exc_type, exc, tb):
        self.out.append(f"</{self.name}>")
        return False

@contextmanager
def tag(out, name):
    out.append(f"<{name}>")
    try:
        yield
    finally:
        out.append(f"</{name}>")`,
why:`<code>__enter__</code>/<code>__exit__</code> and <code>@contextmanager</code> with <code>try/finally</code> are the same idea: setup, run the block, always clean up, and let errors through unless you mean to handle them.`});

P({id:"xpd7",tp:"pyl",c:"pydeep.gil",t:"Pick the tool, predict the time (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Fill the blanks. <code>best_tool(kind, tasks)</code> returns <code>"multiprocessing"</code> for CPU-bound work, <code>"asyncio"</code> for I/O-bound work with more than 100 tasks at once, otherwise <code>"threads"</code>. <code>threads_time(times, cpu_bound)</code> estimates how long running each task in its own thread takes: with the GIL, CPU-bound threads take turns (their times add up), while I/O waits overlap (the slowest one decides).`,
sig:"best_tool(kind, tasks), threads_time(times, cpu_bound)",
st:R`def best_tool(kind, tasks):
    if kind == "cpu":
        return "___"
    if tasks > 100:
        return "___"
    return "___"

def threads_time(times, cpu_bound):
    return ___(times) if cpu_bound else ___(times)`,
T:[["best_tool('cpu', 4)","'multiprocessing'"],["best_tool('io', 5000)","'asyncio'"],["best_tool('io', 8)","'threads'"],["threads_time([2, 3, 1], True)","6"],["threads_time([2, 3, 1], False)","3"]],
h:["Separate processes each have their own GIL.","Taking turns means the times add up; overlapping waits means the longest one wins."],
hz:["The GIL lets only one thread run Python bytecode at a time, but a thread waiting on I/O releases it. Processes have separate interpreters, so they run Python in parallel. asyncio handles huge numbers of waits on one thread cheaply.","CPU work needs real parallelism, so it needs processes. Many I/O waits suit the lightest option; a few suit threads. For the time: CPU threads run one after another, I/O threads wait at the same time.","Strings: \"multiprocessing\", \"asyncio\", \"threads\". Functions: <code>sum</code> for CPU-bound, <code>max</code> for I/O-bound."],
sol:R`def best_tool(kind, tasks):
    if kind == "cpu":
        return "multiprocessing"
    if tasks > 100:
        return "asyncio"
    return "threads"

def threads_time(times, cpu_bound):
    return sum(times) if cpu_bound else max(times)`,
why:`That's the whole decision: the GIL serialises CPU-bound threads but not I/O waits, so threads help I/O, processes help CPU, and asyncio scales waiting to thousands of tasks.`});

P({id:"xpd8",tp:"pyl",c:"pydeep.threads",t:"Fix the lock bugs",d:"E",pr:1,kind:"bug",
p:`Three bugs. <code>SafeCounter.add</code> must never leave its lock held, even when it raises. <code>lock_order</code> must return the two lock names in one global order (alphabetical), so no two threads can deadlock. <code>pool_time(durations, workers)</code> runs tasks in list order, each on the first worker to become free, and returns when <b>the last one</b> finishes.`,
sig:"SafeCounter, lock_order(a, b), pool_time(durations, workers)",
st:R`import threading

class SafeCounter:
    def __init__(self):
        self.value = 0
        self.lock = threading.Lock()

    def add(self, n):
        self.lock.acquire()
        if n < 0:
            raise ValueError("negative")
        self.value += n
        self.lock.release()

def lock_order(a, b):
    return [a, b]

def pool_time(durations, workers):
    free = [0] * workers
    for d in durations:
        i = free.index(min(free))
        free[i] += d
    return min(free)`,
setup:R`def after_error():
    c = SafeCounter()
    try:
        c.add(-1)
    except ValueError:
        pass
    return c.lock.locked()

def add_all(ns):
    c = SafeCounter()
    for n in ns:
        c.add(n)
    return c.value`,
T:[["add_all([1, 2, 3])","6"],["after_error()","False"],["lock_order('b', 'a')","['a', 'b']"],["lock_order('a', 'b')","['a', 'b']"],["pool_time([1, 1, 1, 1, 1], 2)","3"],["pool_time([4, 1, 1, 1], 2)","4"]],
h:["<code>with self.lock:</code> releases the lock however the block ends.","Every thread taking locks in the same global order makes a wait cycle impossible.","The batch is done when the busiest worker is done."],
hz:["A lock must be released on every path out of the critical section, including exceptions. Deadlock needs a cycle of threads waiting on each other's locks. A worker pool's total time is decided by the worker that finishes last.","The early <code>raise</code> skips the release. Returning the arguments as given lets two threads take the locks in opposite orders. <code>min(free)</code> is when the <b>first</b> worker becomes free, not when everything is done.","Use <code>with self.lock:</code> around the body, return <code>sorted([a, b])</code>, and return <code>max(free)</code>."],
sol:R`import threading

class SafeCounter:
    def __init__(self):
        self.value = 0
        self.lock = threading.Lock()

    def add(self, n):
        with self.lock:
            if n < 0:
                raise ValueError("negative")
            self.value += n

def lock_order(a, b):
    return sorted([a, b])

def pool_time(durations, workers):
    free = [0] * workers
    for d in durations:
        i = free.index(min(free))
        free[i] += d
    return max(free)`,
why:`<code>with lock</code> makes release automatic, a global lock order prevents deadlock, and a pool's makespan is the latest finish time. Those are the three habits that keep threaded code correct.`});

P({id:"xpd9",tp:"pyl",c:"pydeep.async",t:"Drive coroutines with your own loop (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`An event loop is just code that resumes coroutines. <code>pause()</code> hands control back to the loop. Fill the blanks so <code>worker</code> pauses after each step, and <code>run</code> resumes coroutines round-robin and returns their results in the order they finish.`,
sig:"worker(name, steps, log), run(coros)",
st:R`import types
from collections import deque

@types.coroutine
def pause():
    yield

async def worker(name, steps, log):
    for i in range(steps):
        log.append(f"{name}{i}")
        ___ pause()
    return name

def run(coros):
    ready = deque(coros)
    done = []
    while ready:
        c = ready.popleft()
        try:
            c.___(None)
        except ___ as e:
            done.append(e.value)
        else:
            ready.append(c)
    return done`,
setup:R`def demo(spec):
    log = []
    done = run([worker(n, s, log) for n, s in spec])
    return done, log`,
T:[["demo([('a', 2), ('b', 1)])","(['b', 'a'], ['a0', 'b0', 'a1'])"],["demo([('x', 1)])","(['x'], ['x0'])"],["demo([('a', 1), ('b', 3), ('c', 2)])","(['a', 'c', 'b'], ['a0', 'b0', 'c0', 'b1', 'c1', 'b2'])"],["demo([])","([], [])"]],
h:["Inside <code>async def</code>, the keyword that waits for another awaitable is <code>await</code>.","Coroutines are resumed with <code>.send(None)</code>; when one returns, Python raises <code>StopIteration</code> carrying the return value."],
hz:["A coroutine pauses at <code>await</code> and is resumed by whoever drives it. Driving is done with the coroutine's <code>send</code> method. When a coroutine returns, the driver sees an exception whose <code>.value</code> is the return value.","<code>worker</code> must await <code>pause()</code> so control goes back to the loop after each step. <code>run</code> resumes the front coroutine; if it paused again it goes to the back, if it finished its value is recorded.","Blanks: <code>await</code>, <code>send</code>, <code>StopIteration</code>."],
sol:R`import types
from collections import deque

@types.coroutine
def pause():
    yield

async def worker(name, steps, log):
    for i in range(steps):
        log.append(f"{name}{i}")
        await pause()
    return name

def run(coros):
    ready = deque(coros)
    done = []
    while ready:
        c = ready.popleft()
        try:
            c.send(None)
        except StopIteration as e:
            done.append(e.value)
        else:
            ready.append(c)
    return done`,
why:`That's asyncio's core: coroutines run until they <code>await</code> something not ready, and a loop keeps resuming the ready ones. Real loops add timers and sockets, but the switching works exactly like this.`});

P({id:"xpd10",tp:"pyl",c:"pydeep.typing",t:"Dataclasses and hints (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Fill the blanks. <code>Task</code> sorts by priority and gives every task its <b>own</b> empty tag list. <code>Point</code> can't be changed after it's made, so it can go in a set. <code>describe</code> is already annotated.`,
sig:"Task, Point, describe(t)",
st:R`from dataclasses import dataclass, field

@___(order=True)
class Task:
    priority: int
    name: str = ""
    tags: list[str] = ___(default_factory=list)

@dataclass(___=True)
class Point:
    x: int
    y: int

def describe(t: Task) -> str:
    return f"{t.name} ({t.priority})"`,
setup:R`def try_set():
    p = Point(1, 2)
    try:
        p.x = 5
    except Exception as e:
        return type(e).__name__
    return "changed"`,
T:[["[t.priority for t in sorted([Task(3), Task(1), Task(2)])]","[1, 2, 3]"],["Task(1).tags is Task(1).tags","False"],["Task(2, 'ship')","Task(priority=2, name='ship', tags=[])"],["len({Point(1, 2), Point(1, 2)})","1"],["try_set()","'FrozenInstanceError'"],["describe(Task(5, 'deploy'))","'deploy (5)'"],["describe.__annotations__","{'t': Task, 'return': str}"]],
h:["The decorator is <code>dataclass</code>; mutable defaults go through <code>field</code>.","The option that makes instances read-only is <code>frozen</code>."],
hz:["<code>@dataclass</code> turns annotated class attributes into fields and writes <code>__init__</code>, <code>__repr__</code> and <code>__eq__</code>. Options switch on more: ordering, immutability. A mutable default needs a factory so each object gets its own.","Task needs the decorator itself (with ordering on). Its tag list needs <code>field</code> with a factory. Point needs the option that blocks assignment, which also makes it hashable.","Blanks: <code>dataclass</code>, <code>field</code>, <code>frozen</code>."],
sol:R`from dataclasses import dataclass, field

@dataclass(order=True)
class Task:
    priority: int
    name: str = ""
    tags: list[str] = field(default_factory=list)

@dataclass(frozen=True)
class Point:
    x: int
    y: int

def describe(t: Task) -> str:
    return f"{t.name} ({t.priority})"`,
why:`Hints are stored in <code>__annotations__</code> and read by tools; <code>@dataclass</code> reads them to generate methods. <code>default_factory</code> avoids shared mutable defaults and <code>frozen=True</code> gives safe, hashable value objects.`});

P({id:"xpd11",tp:"pyl",c:"pydeep.pytest",t:"Fix the testing helpers",d:"E",pr:1,kind:"bug",
p:`These are tiny versions of pytest's tools. <code>raises(exc, fn, *args)</code> is True only if the call raises <code>exc</code>. <code>run_table(fn, rows)</code> runs each <code>(args, expected)</code> row and returns the indexes of failing rows. <code>fresh_cart()</code> is a fixture: every test must get its <b>own</b> empty cart. Find the three bugs.`,
sig:"raises, run_table, fresh_cart",
st:R`def raises(exc, fn, *args):
    try:
        fn(*args)
    except exc:
        return True
    return True

def run_table(fn, rows):
    failed = []
    for i, (args, expected) in enumerate(rows):
        if fn(args) != expected:
            failed.append(i)
    return failed

CART = []

def fresh_cart():
    return CART`,
T:[["raises(ValueError, int, 'x')","True"],["raises(ValueError, int, '5')","False"],["run_table(pow, [((2, 3), 8), ((2, 2), 5), ((3, 2), 9)])","[1]"],["run_table(max, [((1, 4), 4)])","[]"],["fresh_cart() is not fresh_cart()","True"],["(lambda c: (c.append('apple'), fresh_cart())[1])(fresh_cart())","[]"]],
h:["If no exception happened, the check failed.","Each row's args is a tuple: unpack it into the call.","A fixture that returns the same object every time leaks state between tests."],
hz:["A raises-check passes only when the exception happens. A parametrized test calls the function with each row's arguments spread out. Tests must not share mutable state, so fixtures build fresh objects.","Look at what <code>raises</code> returns when the call succeeds. <code>fn(args)</code> passes one tuple instead of separate arguments. <code>fresh_cart</code> hands out one shared list.","Return <code>False</code> after the try, call <code>fn(*args)</code>, and return <code>[]</code> (a new list) from <code>fresh_cart</code>."],
sol:R`def raises(exc, fn, *args):
    try:
        fn(*args)
    except exc:
        return True
    return False

def run_table(fn, rows):
    failed = []
    for i, (args, expected) in enumerate(rows):
        if fn(*args) != expected:
            failed.append(i)
    return failed

def fresh_cart():
    return []`,
why:`These are exactly <code>pytest.raises</code>, <code>@pytest.mark.parametrize</code> and fixtures in miniature: check the error really happens, run a table of cases, and give every test independent setup.`});

P({id:"xpd12",tp:"pyl",c:"pydeep.memory",t:"Watch objects being freed (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`A weak reference lets you see whether an object still exists without keeping it alive. Fill the blanks: <code>Node</code> uses <code>__slots__</code> but must still allow weak references; <code>freed_after_del</code> shows refcounting frees an object at once; <code>freed_cycle</code> shows a cycle survives until the cycle collector runs; <code>Cache</code> must never hold more than <code>limit</code> items.`,
sig:"Node, freed_after_del(), freed_cycle(), Cache",
st:R`import gc, weakref

class Node:
    __slots__ = ("name", "other", "___")

    def __init__(self, name):
        self.name = name
        self.other = None

def freed_after_del():
    n = Node("a")
    r = weakref.___(n)
    del n
    return r() is None

def freed_cycle():
    gc.disable()
    a, b = Node("a"), Node("b")
    a.other, b.other = b, a
    r = weakref.ref(a)
    del a, b
    before = r() is None
    gc.___()
    gc.enable()
    return before, r() is None

class Cache:
    def __init__(self, limit):
        self.limit, self.data = limit, {}

    def put(self, k, v):
        self.data[k] = v
        if len(self.data) > self.___:
            self.data.pop(next(iter(self.data)))`,
setup:R`def cache_keys(limit, keys):
    c = Cache(limit)
    for k in keys:
        c.put(k, k * 2)
    return list(c.data)`,
T:[["freed_after_del()","True"],["freed_cycle()","(False, True)"],["hasattr(Node('x'), '__dict__')","False"],["cache_keys(2, [1, 2, 3, 4])","[3, 4]"],["cache_keys(3, [1, 2])","[1, 2]"]],
h:["A class with <code>__slots__</code> needs the <code>__weakref__</code> slot to be weak-referenceable.","<code>weakref.ref(obj)</code> makes the weak reference; <code>gc.collect()</code> runs the cycle collector."],
hz:["CPython frees an object as soon as its reference count reaches zero, but objects in a cycle keep each other's counts above zero until the cycle collector runs. <code>weakref</code> observes objects without counting as a reference. <code>__slots__</code> removes the per-object dict, and the weakref slot with it unless you name it.","The slot name is the attribute weak references are stored in. Create the weak reference with the module's basic function. Force the collector to run with the <code>gc</code> function that does a full pass. The cache compares its size with its own setting.","Blanks: <code>__weakref__</code>, <code>ref</code>, <code>collect</code>, <code>limit</code>."],
sol:R`import gc, weakref

class Node:
    __slots__ = ("name", "other", "__weakref__")

    def __init__(self, name):
        self.name = name
        self.other = None

def freed_after_del():
    n = Node("a")
    r = weakref.ref(n)
    del n
    return r() is None

def freed_cycle():
    gc.disable()
    a, b = Node("a"), Node("b")
    a.other, b.other = b, a
    r = weakref.ref(a)
    del a, b
    before = r() is None
    gc.collect()
    gc.enable()
    return before, r() is None

class Cache:
    def __init__(self, limit):
        self.limit, self.data = limit, {}

    def put(self, k, v):
        self.data[k] = v
        if len(self.data) > self.limit:
            self.data.pop(next(iter(self.data)))`,
why:`Refcounting frees most objects instantly; cycles wait for <code>gc</code>; unbounded caches are the usual "leak". Weak references and <code>__slots__</code> are the tools for watching and trimming memory.`});

P({id:"xpd13",tp:"pyl",c:"pydeep.bytecode",t:"Look inside: bytecode, the AST and a stack machine (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Fill the blanks. <code>opnames(fn)</code> lists a function's bytecode instruction names. <code>count_nodes(src, kind)</code> counts AST nodes of a type, for example <code>ast.Call</code>. <code>run(code)</code> executes stack-machine instructions <code>("PUSH", n)</code>, <code>("ADD",)</code> and <code>("SUB",)</code>, and returns the top of the stack.`,
sig:"opnames(fn), count_nodes(src, kind), run(code)",
st:R`import ast, dis

def opnames(fn):
    return [i.opname for i in dis.___(fn)]

def count_nodes(src, kind):
    tree = ast.___(src)
    return sum(isinstance(n, kind) for n in ast.___(tree))

def run(code):
    stack = []
    for op, *arg in code:
        if op == "PUSH":
            stack.append(arg[0])
        elif op == "ADD":
            b, a = stack.pop(), stack.pop()
            stack.append(___)
        elif op == "SUB":
            b, a = stack.pop(), stack.pop()
            stack.append(a - b)
    return stack.___()`,
T:[["'BINARY_OP' in opnames(lambda a, b: a + b)","True"],["any(n.startswith('LOAD_FAST') for n in opnames(lambda x: x))","True"],["count_nodes('print(len(x))', ast.Call)","2"],["count_nodes('a = 1\\nb = a + 2', ast.Name)","3"],["run([('PUSH', 2), ('PUSH', 3), ('ADD',)])","5"],["run([('PUSH', 10), ('PUSH', 4), ('SUB',), ('PUSH', 1), ('ADD',)])","7"]],
h:["<code>dis.get_instructions(fn)</code> gives instruction objects with <code>.opname</code>.","<code>ast.parse</code> builds the tree and <code>ast.walk</code> visits every node.","The machine pops the right operand first."],
hz:["CPython compiles source to an AST, then to bytecode that a stack machine runs. The <code>dis</code> module can list instructions as objects; the <code>ast</code> module can parse source and walk every node in a tree. A stack machine pops operands and pushes results.","<code>opnames</code> needs the function that yields instruction objects. <code>count_nodes</code> needs one call to build the tree and one to visit all nodes. <code>ADD</code> pushes the sum of the two popped values; the result is whatever is left on top at the end.","Blanks: <code>get_instructions</code>, <code>parse</code>, <code>walk</code>, <code>a + b</code>, <code>pop</code>."],
sol:R`import ast, dis

def opnames(fn):
    return [i.opname for i in dis.get_instructions(fn)]

def count_nodes(src, kind):
    tree = ast.parse(src)
    return sum(isinstance(n, kind) for n in ast.walk(tree))

def run(code):
    stack = []
    for op, *arg in code:
        if op == "PUSH":
            stack.append(arg[0])
        elif op == "ADD":
            b, a = stack.pop(), stack.pop()
            stack.append(a + b)
        elif op == "SUB":
            b, a = stack.pop(), stack.pop()
            stack.append(a - b)
    return stack.pop()`,
why:`Source → AST → bytecode → stack VM. <code>ast</code> and <code>dis</code> let you see the first two steps, and a few lines of Python show how the VM runs the last.`});

// ---------- ladder problems ----------
P({id:"lpd1",tp:"pyl",c:"pydeep.names",t:"Same object, equal, or different?",d:"E",pr:1,
p:`Write <code>relation(a, b)</code> returning <code>"same object"</code> if both names refer to one object, <code>"equal"</code> if they are different objects with equal values, and <code>"different"</code> otherwise.`,
sig:"relation(a, b)",st:R`def relation(a, b):
    pass`,
cons:["a and b can be any values: numbers, strings, lists, dicts or None"],
T:[["(lambda x: relation(x, x))([1, 2])","'same object'"],["relation([1, 2], [1, 2])","'equal'"],["relation([1], [2])","'different'"],["relation(None, None)","'same object'"],["(lambda x: relation(x, x.copy()))({'a': 1})","'equal'"],["relation({'a': 1}, {'a': 2})","'different'"]],
h:["Check identity first: two names for one object are always equal too."],
hz:["Every value is an object with an identity; a name is a label pointing at one. <code>is</code> compares identity, <code>==</code> compares value.","Identical objects are always equal, so the identity check has to come first, or you'd answer \"equal\" for the same object.","Three branches in order: <code>a is b</code>, then <code>a == b</code>, then everything else."],
sol:R`def relation(a, b):
    if a is b:
        return "same object"
    if a == b:
        return "equal"
    return "different"`,
why:`<code>is</code> asks "one object?" and <code>==</code> asks "same value?". Use <code>is</code> for <code>None</code> and identity, <code>==</code> for everything else.`,
w:["Compare with == only.","Identity first, then equality.",["if a is b: same object","elif a == b: equal","else: different"],"Checking == first, which also matches the same object."]});

P({id:"lpd2",tp:"pyl",c:"pydeep.names",t:"Where do two structures share inner objects?",d:"H",pr:2,
p:`A shallow copy shares inner lists and dicts with the original, which is how changes "leak". Write <code>shared_paths(a, b)</code> that walks two nested structures in parallel and returns the paths where both hold <b>the very same</b> list or dict. A path is a tuple of indexes and keys, e.g. <code>(0,)</code> or <code>('cfg', 1)</code>. When you find a shared object, record it and don't look inside it. If <code>a is b</code>, return <code>[()]</code>. Only descend while both sides are lists (same positions, up to the shorter length) or both are dicts (keys of <code>a</code> that are also in <code>b</code>, in <code>a</code>'s order). Return paths in visiting order.`,
sig:"shared_paths(a, b)",st:R`def shared_paths(a, b):
    pass`,
cons:["Values are ints, strings, lists or dicts, nested up to 10 levels","Up to 1,000 items in total"],
T:[["(lambda a: shared_paths(a, a))([1])","[()]"],["(lambda a: shared_paths(a, a.copy()))([[1], [2], 3])","[(0,), (1,)]"],["(lambda a: shared_paths(a, __import__('copy').deepcopy(a)))([[1], {'k': [2]}])","[]"],["(lambda a: shared_paths(a, [a[0], [2]]))([[1], [2]])","[(0,)]"],["(lambda a: shared_paths(a, {'cfg': [a['cfg'][0], {}], 'x': 1}))({'cfg': [[1], {}], 'x': 1})","[('cfg', 0)]"],["shared_paths([1, 2], [1, 2])","[]"]],
h:["Recurse with the current path. At each step: identical mutable object → record; both lists → zip; both dicts → common keys."],
hz:["Shallow copies make a new outer container but reuse the same inner objects; <code>is</code> detects that. Walking two trees together is a recursive function that carries the path so far.","At each pair (x, y): if they're the same list or dict, that's a hit and you stop there. Otherwise, if both are lists, pair up items by index; if both are dicts, pair up values by the keys they share. Small ints and strings are not containers, so ignore them even if they are the same object.","Write <code>walk(x, y, path)</code>: if <code>x is y</code> and x is a list or dict, append path and return; if both lists, recurse on <code>zip</code> with <code>path + (i,)</code>; if both dicts, recurse on keys of x found in y with <code>path + (k,)</code>. Start with <code>walk(a, b, ())</code>."],
sol:R`def shared_paths(a, b):
    out = []

    def walk(x, y, path):
        if isinstance(x, (list, dict)) and x is y:
            out.append(path)
            return
        if isinstance(x, list) and isinstance(y, list):
            for i, (u, v) in enumerate(zip(x, y)):
                walk(u, v, path + (i,))
        elif isinstance(x, dict) and isinstance(y, dict):
            for k in x:
                if k in y:
                    walk(x[k], y[k], path + (k,))

    walk(a, b, ())
    return out`,
why:`This is exactly the question to ask when "changing the copy changed the original": which inner objects are shared? Shallow copies share everything below the top level; deep copies share nothing mutable.`,
w:["Compare values with ==, which can't tell copies from shared objects.","Recurse in parallel and test identity with is on containers.",["Identity hit on a list/dict → record and stop","Both lists → zip by index","Both dicts → common keys","Carry the path tuple"],"Reporting shared small ints or strings, which Python reuses and which can't be mutated anyway."]});

P({id:"lpd3",tp:"pyl",c:"pydeep.oop",t:"An org chart: inheritance and polymorphism",d:"H",pr:2,
p:`Write <code>Employee(name, salary)</code> with <code>team_cost()</code> (its salary) and <code>headcount()</code> (1). Write <code>Manager(Employee)</code> taking <code>(name, salary)</code> plus an <code>add(emp)</code> method that returns <code>self</code>, so calls chain. A manager's <code>team_cost()</code> is their salary plus the team cost of everyone they manage, and <code>headcount()</code> counts them plus everyone below, recursively. Use <code>super().__init__</code>, and let each class answer for itself (no <code>isinstance</code> checks). Also keep a class attribute <code>Employee.created</code> counting every employee and manager made.`,
sig:"class Employee / class Manager(Employee)",st:R`class Employee:
    pass

class Manager(Employee):
    pass`,
setup:R`def org():
    cto = Manager("cto", 200)
    lead = Manager("lead", 120).add(Employee("ann", 90)).add(Employee("bo", 80))
    cto.add(lead).add(Employee("cy", 100))
    return cto, lead`,
cons:["Up to 1,000 employees","The chart is a tree: nobody reports to two managers"],
T:[["Employee('a', 50).team_cost()","50"],["Manager('m', 100).team_cost()","100"],["org()[0].team_cost()","590"],["org()[1].team_cost()","290"],["org()[0].headcount()","5"],["(lambda n: (org(), Employee.created - n)[1])(Employee.created)","5"],["isinstance(Manager('m', 1), Employee)","True"]],
h:["Manager overrides team_cost and headcount, and calls them on each report, whichever class it is."],
hz:["Inheritance lets Manager reuse Employee's setup through <code>super().__init__</code>. Polymorphism means calling the same method on each object and letting its class decide what it does. A class attribute lives on the class, so <code>Employee.created += 1</code> counts every instance.","A manager's cost is their own salary plus the sum of <code>r.team_cost()</code> over their reports. A report might itself be a manager, but you don't need to check: its own <code>team_cost</code> already includes its team.","Employee: store name and salary, increment <code>Employee.created</code>, <code>team_cost</code> returns salary, <code>headcount</code> returns 1. Manager: call <code>super().__init__</code>, start <code>self.reports = []</code>, <code>add</code> appends and returns self, and the two methods add up the reports' answers."],
sol:R`class Employee:
    created = 0

    def __init__(self, name, salary):
        self.name, self.salary = name, salary
        Employee.created += 1

    def team_cost(self):
        return self.salary

    def headcount(self):
        return 1


class Manager(Employee):
    def __init__(self, name, salary):
        super().__init__(name, salary)
        self.reports = []

    def add(self, emp):
        self.reports.append(emp)
        return self

    def team_cost(self):
        return self.salary + sum(r.team_cost() for r in self.reports)

    def headcount(self):
        return 1 + sum(r.headcount() for r in self.reports)`,
why:`This is the Composite pattern: a Manager is an Employee that contains Employees, and the same method works on both. Overriding instead of type-checking keeps each class responsible for itself.`,
w:["One function with isinstance checks and manual recursion.","Override the methods in Manager and let each object answer for itself.",["Employee stores data and counts instances","Manager calls super().__init__","Manager sums its reports' answers","add returns self to chain"],"Writing self.created += 1, which creates an instance attribute instead of updating the class count."]});

P({id:"lpd4",tp:"pyl",c:"pydeep.dunder",t:"A temperature that prints, compares and sorts",d:"E",pr:1,
p:`Write <code>Temp(c)</code> holding degrees Celsius. <code>repr(Temp(21.5))</code> is <code>"Temp(21.5)"</code>, <code>str(Temp(21.5))</code> is <code>"21.5°C"</code>, two temps are <code>==</code> when their degrees are equal, and <code>&lt;</code> compares degrees so a list of temps can be sorted.`,
sig:"class Temp",st:R`class Temp:
    pass`,
cons:["c is an int or float"],
T:[["repr(Temp(21.5))","'Temp(21.5)'"],["str(Temp(21.5))","'21.5°C'"],["Temp(1) == Temp(1.0)","True"],["Temp(1) == Temp(2)","False"],["Temp(1) < Temp(2)","True"],["sorted([Temp(3), Temp(-1), Temp(2)])","[Temp(-1), Temp(2), Temp(3)]"]],
h:["__repr__ for developers, __str__ for users, __eq__ and __lt__ for comparisons. sorted() only needs __lt__."],
hz:["<code>repr()</code>, <code>str()</code>, <code>==</code> and <code>&lt;</code> each call a special method on your class. If you define <code>__repr__</code> but not <code>__str__</code>, <code>str()</code> falls back to repr.","Store the degrees on the object, then make each special method compare or format that one value. <code>sorted</code> only uses <code>&lt;</code>.","Define <code>__init__</code>, <code>__repr__</code> (returning <code>f\"Temp({self.c})\"</code>), <code>__str__</code>, <code>__eq__</code> comparing <code>self.c == other.c</code>, and <code>__lt__</code> comparing with <code>&lt;</code>."],
sol:R`class Temp:
    def __init__(self, c):
        self.c = c

    def __repr__(self):
        return f"Temp({self.c})"

    def __str__(self):
        return f"{self.c}°C"

    def __eq__(self, other):
        if not isinstance(other, Temp):
            return NotImplemented
        return self.c == other.c

    def __lt__(self, other):
        return self.c < other.c`,
why:`repr is the unambiguous developer view, str the friendly one. Defining <code>__eq__</code> and <code>__lt__</code> plugs your objects into <code>==</code>, <code>sorted</code>, <code>min</code> and <code>max</code>.`,
w:["Write a to_string() method and a compare() method.","Implement the dunder methods so built-ins work directly.",["__init__ stores c","__repr__ and __str__","__eq__ and __lt__ on c"],"Forgetting that defining __eq__ removes the default __hash__, so Temp can't go in a set unless you add one."]});

P({id:"lpd5",tp:"pyl",c:"pydeep.dunder",t:"A matrix with @, m[i, j], len and iteration",d:"H",pr:2,
p:`Write <code>Matrix(rows)</code> (a list of equal-length lists) supporting:<ul><li><code>m[i, j]</code> to read an element;</li><li><code>a @ b</code> for matrix multiplication, raising <code>ValueError</code> if the shapes don't fit;</li><li><code>len(m)</code> (the number of rows) and <code>for row in m</code> (each row as a list);</li><li><code>==</code>;</li><li><code>bool(m)</code>, False when every element is 0;</li><li><code>repr</code> like <code>Matrix([[1, 2], [3, 4]])</code>.</li></ul>`,
sig:"class Matrix",st:R`class Matrix:
    pass`,
setup:R`def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "no error"`,
cons:["1 ≤ rows, columns ≤ 50","Elements are ints"],
T:[["Matrix([[1, 2], [3, 4]])[1, 0]","3"],["Matrix([[1, 2], [3, 4]]) @ Matrix([[5], [6]])","Matrix([[17], [39]])"],["Matrix([[1, 0], [0, 1]]) @ Matrix([[2, 3], [4, 5]])","Matrix([[2, 3], [4, 5]])"],["len(Matrix([[1, 2, 3]]))","1"],["list(Matrix([[1, 2], [3, 4]]))","[[1, 2], [3, 4]]"],["bool(Matrix([[0, 0]]))","False"],["bool(Matrix([[0, 7]]))","True"],["err(lambda: Matrix([[1, 2]]) @ Matrix([[1, 2]]))","'ValueError'"],["Matrix([[1]]) == Matrix([[1]])","True"]],
h:["m[i, j] passes the tuple (i, j) to __getitem__. @ is __matmul__. bool() uses __bool__."],
hz:["Each piece of syntax maps to a special method: indexing is <code>__getitem__</code> (and <code>m[i, j]</code> passes a tuple), <code>@</code> is <code>__matmul__</code>, <code>len</code> is <code>__len__</code>, <code>for</code> uses <code>__iter__</code>, truth uses <code>__bool__</code>.","Matrix product: an (n×k) times a (k×m) gives n×m, where entry (i, j) is the sum over t of <code>a[i][t] * b[t][j]</code>. If a's column count isn't b's row count, raise. For iteration, yield copies of rows (or the rows themselves) one by one.","Implement <code>__getitem__(self, ij)</code> by unpacking <code>i, j = ij</code>; <code>__matmul__</code> with the shape check, then a nested comprehension; <code>__iter__</code> returning <code>iter(self.rows)</code>; <code>__bool__</code> using <code>any</code>; plus <code>__len__</code>, <code>__eq__</code> and <code>__repr__</code>."],
sol:R`class Matrix:
    def __init__(self, rows):
        self.rows = [list(r) for r in rows]

    def __getitem__(self, ij):
        i, j = ij
        return self.rows[i][j]

    def __matmul__(self, other):
        n, k = len(self.rows), len(self.rows[0])
        if len(other.rows) != k:
            raise ValueError("shapes don't fit")
        m = len(other.rows[0])
        return Matrix([[sum(self.rows[i][t] * other.rows[t][j] for t in range(k)) for j in range(m)] for i in range(n)])

    def __len__(self):
        return len(self.rows)

    def __iter__(self):
        return iter(self.rows)

    def __eq__(self, other):
        return isinstance(other, Matrix) and self.rows == other.rows

    def __bool__(self):
        return any(x for row in self.rows for x in row)

    def __repr__(self):
        return f"Matrix({self.rows!r})"`,
why:`NumPy works the same way: <code>@</code> and <code>a[i, j]</code> are just dunder methods. Knowing the protocol lets your own classes read like built-in types.`,
w:["Methods like get(i, j) and multiply(other).","Map each operator to its dunder method.",["__getitem__ unpacks (i, j)","__matmul__ checks shapes, then multiplies","__len__, __iter__, __bool__","__eq__ and __repr__"],"Without __bool__, Python uses __len__, so a 1×2 zero matrix would count as True."]});

P({id:"lpd6",tp:"pyl",c:"pydeep.decorators",t:"Functions are values: pass, return and combine them",d:"E",pr:1,
p:`Write three small functions. <code>apply_twice(f, x)</code> returns <code>f(f(x))</code>. <code>compose(f, g)</code> returns a <b>new function</b> that computes <code>f(g(x))</code>. <code>make_adder(n)</code> returns a function that adds <code>n</code> to its argument (a closure).`,
sig:"apply_twice(f, x), compose(f, g), make_adder(n)",st:R`def apply_twice(f, x):
    pass

def compose(f, g):
    pass

def make_adder(n):
    pass`,
cons:["f and g take one argument"],
T:[["apply_twice(lambda x: x * 3, 2)","18"],["compose(str, abs)(-5)","'5'"],["compose(len, str.split)('a b c')","3"],["make_adder(10)(5)","15"],["(lambda a, b: (a(1), b(1)))(make_adder(1), make_adder(100))","(2, 101)"],["apply_twice(make_adder(4), 0)","8"]],
h:["Define an inner function and return it without calling it."],
hz:["In Python functions are objects: you can pass them as arguments, store them and return them. An inner function remembers variables from the function it was defined in; that's a closure.","<code>compose</code> and <code>make_adder</code> don't compute anything themselves: they build and return a function that will compute later, using <code>f</code>, <code>g</code> or <code>n</code> from their enclosing scope.","<code>apply_twice</code> returns <code>f(f(x))</code>. For the other two, write <code>def inner(x): ...</code> inside and <code>return inner</code> (no brackets after it)."],
sol:R`def apply_twice(f, x):
    return f(f(x))

def compose(f, g):
    def inner(x):
        return f(g(x))
    return inner

def make_adder(n):
    def add(x):
        return x + n
    return add`,
why:`Decorators are built from exactly these two facts: functions can be passed and returned, and inner functions remember their surroundings.`,
w:["Try to call the function inside compose immediately.","Return an inner function that does the work later.",["apply_twice calls f twice","compose returns inner(x) = f(g(x))","make_adder returns a closure over n"],"Writing return inner() and returning a value instead of a function."]});

P({id:"lpd7",tp:"pyl",c:"pydeep.decorators",t:"A memoize decorator with a size limit and stats",d:"H",pr:2,
p:`Write <code>memo(maxsize)</code>, a decorator factory. The wrapped function caches results by its positional arguments, keeps at most <code>maxsize</code> results, and when full throws away the <b>least recently used</b> one (a cache hit counts as a use). Expose <code>wrapper.hits</code> and <code>wrapper.misses</code>, keep the original <code>__name__</code>, and add <code>wrapper.clear()</code> that empties the cache and resets both counters.`,
sig:"memo(maxsize)",st:R`def memo(maxsize):
    pass`,
setup:R`CALLS = []

@memo(2)
def square(x):
    CALLS.append(x)
    return x * x

def trace(xs):
    square.clear()
    CALLS.clear()
    out = [square(x) for x in xs]
    return out, list(CALLS), square.hits, square.misses`,
cons:["1 ≤ maxsize ≤ 1,000","Arguments are hashable and positional only"],
T:[["square.__name__","'square'"],["trace([2, 2, 3])","([4, 4, 9], [2, 3], 1, 2)"],["trace([1, 2, 3, 1])","([1, 4, 9, 1], [1, 2, 3, 1], 0, 4)"],["trace([1, 2, 1, 3, 1])","([1, 4, 1, 9, 1], [1, 2, 3], 2, 3)"],["trace([5, 6, 5, 7, 6])","([25, 36, 25, 49, 36], [5, 6, 7, 6], 1, 4)"]],
h:["collections.OrderedDict: move_to_end(key) on a hit, popitem(last=False) to drop the oldest."],
hz:["A decorator factory has three levels: <code>memo(maxsize)</code> → <code>decorator(fn)</code> → <code>wrapper(*args)</code>. Functions are objects, so you can attach attributes like <code>wrapper.hits</code>. An LRU cache needs an order of recent use.","Use the args tuple as the key. On a hit, mark the key as most recently used and count a hit. On a miss, call the function, store the result, count a miss, and if the cache is now over the limit, drop the least recently used key.","Keep <code>cache = OrderedDict()</code> in the decorator's scope. Hit: <code>cache.move_to_end(args)</code>. Miss: store, then <code>if len(cache) &gt; maxsize: cache.popitem(last=False)</code>. <code>clear</code> calls <code>cache.clear()</code> and zeroes both counters. Decorate the wrapper with <code>functools.wraps(fn)</code>."],
sol:R`import functools
from collections import OrderedDict

def memo(maxsize):
    def decorator(fn):
        cache = OrderedDict()

        @functools.wraps(fn)
        def wrapper(*args):
            if args in cache:
                cache.move_to_end(args)
                wrapper.hits += 1
                return cache[args]
            wrapper.misses += 1
            result = fn(*args)
            cache[args] = result
            if len(cache) > maxsize:
                cache.popitem(last=False)
            return result

        def clear():
            cache.clear()
            wrapper.hits = wrapper.misses = 0

        wrapper.hits = wrapper.misses = 0
        wrapper.clear = clear
        return wrapper
    return decorator`,
why:`This is <code>functools.lru_cache</code> in miniature: a decorator factory, a closure holding state, and an OrderedDict for recency. Interviewers like it because it combines decorators with a classic data structure.`,
w:["A plain dict that grows forever.","OrderedDict for recency, plus counters on the wrapper.",["Key = args tuple","Hit → move_to_end, hits += 1","Miss → call, store, evict oldest if over","clear() resets everything"],"Forgetting to refresh recency on a hit, which turns LRU into FIFO."]});

P({id:"lpd8",tp:"pyl",c:"pydeep.generators",t:"A lazy log pipeline that works on endless streams",d:"H",pr:2,
p:`Build three generators that chain together and never read more input than they need.<ul><li><code>parse(lines)</code> yields <code>(level, message)</code> for lines like <code>"ERROR disk full"</code> (level, a space, then the message), skipping blank lines and lines with no space.</li><li><code>only(entries, level)</code> yields the messages of entries at that level.</li><li><code>windows(items, n)</code> yields tuples of <code>n</code> consecutive items (a sliding window).</li></ul>The tests feed endless streams, so none of these may build a list of the whole input.`,
sig:"parse(lines), only(entries, level), windows(items, n)",st:R`def parse(lines):
    pass

def only(entries, level):
    pass

def windows(items, n):
    pass`,
setup:R`from itertools import islice, cycle`,
cons:["Inputs may be endless","1 ≤ n ≤ 1,000"],
T:[["list(parse(['ERROR disk full', '', 'nospace', 'INFO ok']))","[('ERROR', 'disk full'), ('INFO', 'ok')]"],["list(only(parse(['ERROR a', 'INFO b', 'ERROR c']), 'ERROR'))","['a', 'c']"],["list(windows([1, 2, 3, 4], 2))","[(1, 2), (2, 3), (3, 4)]"],["list(windows([1, 2], 3))","[]"],["list(islice(only(parse(cycle(['ERROR x', 'INFO y'])), 'ERROR'), 3))","['x', 'x', 'x']"],["list(islice(windows(only(parse(cycle(['E a', 'E b', 'I c'])), 'E'), 2), 3))","[('a', 'b'), ('b', 'a'), ('a', 'b')]"]],
h:["Each function loops over its input and yields as it goes. windows keeps a deque(maxlen=n)."],
hz:["A generator produces values one at a time with <code>yield</code>, so it can sit in a pipeline over an endless source. Each stage pulls from the previous one only when asked. <code>collections.deque(maxlen=n)</code> keeps the last n items automatically.","<code>parse</code> splits each line once on the first space and skips the bad ones. <code>only</code> filters. <code>windows</code> keeps a buffer of the last n items and yields a tuple whenever the buffer is full.","<code>parse</code>: <code>if ' ' in line: level, msg = line.split(' ', 1); yield level, msg</code>. <code>only</code>: yield msg where the level matches. <code>windows</code>: append each item to a <code>deque(maxlen=n)</code>; <code>if len(buf) == n: yield tuple(buf)</code>."],
sol:R`from collections import deque

def parse(lines):
    for line in lines:
        if " " in line:
            level, msg = line.split(" ", 1)
            yield level, msg

def only(entries, level):
    for lv, msg in entries:
        if lv == level:
            yield msg

def windows(items, n):
    buf = deque(maxlen=n)
    for x in items:
        buf.append(x)
        if len(buf) == n:
            yield tuple(buf)`,
why:`Generator pipelines are how Python processes log files, CSVs and streams bigger than memory: each stage holds one item at a time, and nothing is computed until the consumer asks.`,
w:["Read all lines into a list, then filter.","Chain generators so each pulls one item at a time.",["parse: split on first space, skip bad lines","only: filter by level","windows: deque(maxlen=n), yield when full"],"Calling list() inside a stage, which hangs forever on an endless stream."]});

P({id:"lpd9",tp:"pyl",c:"pydeep.context",t:"Write and read a file the safe way",d:"E",pr:1,
p:`Use <code>with open(...)</code> so files are always closed. <code>write_lines(path, lines)</code> writes each string on its own line (ending in a newline). <code>read_lines(path)</code> returns the lines without their trailing newlines. <code>count_words(path)</code> returns how many whitespace-separated words the file holds.`,
sig:"write_lines(path, lines), read_lines(path), count_words(path)",st:R`def write_lines(path, lines):
    pass

def read_lines(path):
    pass

def count_words(path):
    pass`,
setup:R`def roundtrip(lines):
    write_lines("/tmp/lpd9.txt", lines)
    return read_lines("/tmp/lpd9.txt"), count_words("/tmp/lpd9.txt")`,
cons:["Files hold up to 10,000 lines of text"],
T:[["roundtrip(['hello world', 'bye'])","(['hello world', 'bye'], 3)"],["roundtrip([])","([], 0)"],["roundtrip(['  a  b ', 'c'])","(['  a  b ', 'c'], 3)"],["(write_lines('/tmp/lpd9b.txt', ['x']), open('/tmp/lpd9b.txt').read())[1]","'x\\n'"]],
h:["with open(path, 'w') as f: … closes the file when the block ends, even after an error."],
hz:["A file must be closed so its data is written and the OS handle freed. <code>with open(...) as f:</code> closes it automatically when the block ends, whatever happens inside.","Writing: open in <code>\"w\"</code> mode and write each line plus <code>\"\\n\"</code>. Reading: iterate over the file or use <code>read().splitlines()</code>. Counting words: <code>split()</code> with no argument splits on any whitespace.","Three short functions, each with one <code>with open(path, mode) as f:</code> block: write <code>line + \"\\n\"</code> in a loop; return <code>f.read().splitlines()</code>; return <code>len(f.read().split())</code>."],
sol:R`def write_lines(path, lines):
    with open(path, "w") as f:
        for line in lines:
            f.write(line + "\n")

def read_lines(path):
    with open(path) as f:
        return f.read().splitlines()

def count_words(path):
    with open(path) as f:
        return len(f.read().split())`,
why:`<code>with</code> is the standard way to handle files, locks and connections: the cleanup happens on every path out of the block, including exceptions.`,
w:["f = open(...) and remember to call f.close().","with open(...) closes the file automatically.",["Write: mode 'w', line + newline","Read: splitlines()","Count: len(split())"],"Forgetting the newline when writing, which glues all lines together."]});

P({id:"lpd10",tp:"pyl",c:"pydeep.context",t:"A transaction that rolls back on error",d:"H",pr:2,
p:`Write <code>transaction(d)</code>, a context manager for a dict. Changes made inside the block stay if it finishes normally. If the block raises, <code>d</code> must go back to <b>exactly</b> what it was on entry (changed values, added keys and removed keys all restored) and the exception must still propagate. Transactions can nest: an inner failure rolls back only the inner block's changes. The dict object itself must stay the same object (other code holds references to it).`,
sig:"transaction(d)",st:R`def transaction(d):
    pass`,
setup:R`def run(d, ops, fail):
    try:
        with transaction(d):
            for k, v in ops:
                if v is None:
                    del d[k]
                else:
                    d[k] = v
            if fail:
                raise KeyError("boom")
    except KeyError:
        pass
    return d

def nested():
    d = {"a": 1}
    with transaction(d):
        d["b"] = 2
        try:
            with transaction(d):
                d["a"] = 99
                del d["b"]
                raise ValueError("inner")
        except ValueError:
            pass
        d["c"] = 3
    return d

def same_object():
    d = {"a": 1}
    before = d
    run(d, [("a", 2)], True)
    return d is before`,
cons:["Values are ints, strings, lists or dicts","The dict holds up to 10,000 keys"],
T:[["run({'a': 1}, [('a', 2), ('b', 3)], False)","{'a': 2, 'b': 3}"],["run({'a': 1, 'x': 0}, [('a', 2), ('b', 3), ('x', None)], True)","{'a': 1, 'x': 0}"],["nested()","{'a': 1, 'b': 2, 'c': 3}"],["same_object()","True"],["run({'a': [1]}, [], False)","{'a': [1]}"]],
h:["Snapshot a deep copy on entry; on error, clear the dict and update it from the snapshot, then re-raise."],
hz:["A context manager runs setup before the block and cleanup after it, and sees whether the block raised. With <code>@contextmanager</code>, the exception appears at the <code>yield</code>. Restoring must change the same dict in place, because other names point to it.","On entry, save a deep copy of the dict (so nested lists don't change under you). If the block raises, empty the dict and refill it from the saved copy, then let the exception continue. Nesting works for free, because each level keeps its own snapshot.","With <code>@contextmanager</code>: <code>snap = copy.deepcopy(d)</code>; <code>try: yield d</code>; <code>except BaseException: d.clear(); d.update(snap); raise</code>."],
sol:R`import copy
from contextlib import contextmanager

@contextmanager
def transaction(d):
    snap = copy.deepcopy(d)
    try:
        yield d
    except BaseException:
        d.clear()
        d.update(snap)
        raise`,
why:`This is how database transactions and test fixtures restore state: snapshot, run, roll back on failure. Restoring in place matters because other references to the object must see the rollback too.`,
w:["Assign a new dict to the name, which other references never see.","Snapshot on entry; on error clear and refill the same dict, then re-raise.",["deepcopy on entry","yield inside try","except: clear, update, raise"],"Swallowing the exception, so callers never learn the transaction failed."]});

P({id:"lpd11",tp:"pyl",c:"pydeep.gil",t:"Estimate the run time: serial, threads or processes",d:"M",pr:1,
p:`Each task is <code>(kind, seconds)</code>, where kind is <code>"cpu"</code> or <code>"io"</code>. Write <code>estimate(tasks, workers, tool)</code> with this simple model, rounded to 2 decimals:<ul><li><code>"serial"</code>: everything adds up.</li><li><code>"threads"</code>: because of the GIL, CPU tasks run one at a time (their seconds add up), while I/O tasks run on <code>workers</code> threads, each starting on the first free thread in list order. Both happen at once, so the answer is the larger of the two.</li><li><code>"processes"</code>: every task runs on <code>workers</code> processes, each starting on the first free one in list order; the answer is when the last one finishes.</li></ul>`,
sig:"estimate(tasks, workers, tool)",st:R`def estimate(tasks, workers, tool):
    pass`,
cons:["0 ≤ len(tasks) ≤ 1,000","1 ≤ workers ≤ 64","Seconds are positive numbers"],
T:[["estimate([('cpu', 2), ('cpu', 2)], 2, 'serial')","4"],["estimate([('cpu', 2), ('cpu', 2)], 2, 'threads')","4"],["estimate([('cpu', 2), ('cpu', 2)], 2, 'processes')","2"],["estimate([('io', 1)] * 4, 4, 'threads')","1"],["estimate([('io', 1)] * 5, 2, 'threads')","3"],["estimate([('cpu', 1), ('io', 3), ('io', 3)], 2, 'threads')","3"],["estimate([('cpu', 1.5), ('io', 0.5), ('cpu', 1)], 2, 'processes')","1.5"],["estimate([], 3, 'threads')","0"]],
h:["Write a helper makespan(times, workers): keep each worker's free-at time and give each task to the earliest-free one."],
hz:["The GIL lets only one thread run Python bytecode at a time, so CPU-bound threads take turns, but a thread waiting on I/O releases the GIL. Processes don't share a GIL. Scheduling tasks on k workers in order is a \"makespan\" calculation.","Write one helper that, for a list of durations and k workers, gives each task to the worker that becomes free first and returns the latest finish time. Serial is a sum; threads is the max of (sum of CPU times, makespan of the I/O times); processes is the makespan of all times.","<code>makespan(times, k)</code>: <code>free = [0] * k</code>; for each t, add t to <code>min(free)</code>'s slot; return <code>max(free)</code> (0 if no tasks). Then branch on <code>tool</code> and <code>round(..., 2)</code>."],
sol:R`def makespan(times, k):
    free = [0] * k
    for t in times:
        i = free.index(min(free))
        free[i] += t
    return max(free) if times else 0

def estimate(tasks, workers, tool):
    cpu = [s for k, s in tasks if k == "cpu"]
    io = [s for k, s in tasks if k == "io"]
    if tool == "serial":
        total = sum(cpu) + sum(io)
    elif tool == "threads":
        total = max(sum(cpu), makespan(io, workers))
    else:
        total = makespan([s for _, s in tasks], workers)
    return round(total, 2)`,
why:`Back-of-the-envelope models like this answer "will threads help?" before you write any code: threads only overlap the waiting, processes overlap everything but cost more to start.`,
w:["Assume threads always divide the time by the number of workers.","Model the GIL: CPU adds up under threads, I/O overlaps.",["makespan helper","serial = sum","threads = max(sum cpu, makespan io)","processes = makespan all"],"Ignoring the GIL and dividing CPU work across threads."]});

P({id:"lpd12",tp:"pyl",c:"pydeep.gil",t:"Simulate the GIL handing over between threads",d:"H",pr:2,
p:`Simulate how one GIL is shared. Each thread is a list of steps <code>("cpu", ms)</code> or <code>("io", ms)</code>, with whole milliseconds. Write <code>finish_times(threads, interval)</code> returning when each thread finishes. Rules:<ul><li>At time 0, threads whose first step is CPU queue in index order. A thread whose first step is I/O starts that I/O at time 0, without waiting in the queue. Only the thread holding the GIL runs CPU steps.</li><li>The holder runs its current CPU step for up to <code>interval</code> ms. If the step isn't finished and another thread is waiting in the queue, it goes to the back of the queue. Otherwise it keeps running.</li><li>An I/O step needs no GIL: the thread releases it straight away and rejoins the queue when the I/O ends.</li><li>When the holder gives up the GIL at time t, any threads whose I/O ended at or before t join the queue first (earliest first, then by index), then the holder if it still has steps.</li><li>If no one is ready, time jumps to the next I/O completion.</li></ul>A thread finishes when its last step ends.`,
sig:"finish_times(threads, interval)",st:R`def finish_times(threads, interval):
    pass`,
cons:["1 ≤ number of threads ≤ 20","Up to 50 steps per thread; steps alternate (never two CPU or two I/O steps in a row)","1 ≤ ms ≤ 1,000; 1 ≤ interval ≤ 100"],
T:[["finish_times([[('cpu', 10)]], 5)","[10]"],["finish_times([[('cpu', 10)], [('cpu', 10)]], 5)","[15, 20]"],["finish_times([[('io', 10)], [('io', 10)]], 5)","[10, 10]"],["finish_times([[('cpu', 4), ('io', 10)], [('cpu', 6)]], 5)","[14, 10]"],["finish_times([[('io', 3), ('cpu', 2)], [('cpu', 5)]], 5)","[7, 5]"],["finish_times([[('cpu', 3)], [('io', 1), ('cpu', 3)], [('cpu', 2)]], 2)","[7, 8, 4]"]],
h:["Keep a deque of ready threads, a list of (end_time, thread) for I/O in progress, and each thread's step index and time left in its current step."],
hz:["This is a discrete-event simulation: keep the current time, a FIFO queue of threads waiting for the GIL, and a set of threads doing I/O with their end times. A thread whose next step is I/O doesn't need the GIL. Only CPU steps compete for it.","At time 0, put threads that start with I/O straight into the I/O list and queue the others, so every queued thread has a CPU step next. Loop: if the queue is empty, jump to the earliest I/O end. Otherwise pop the front thread, run its CPU step for min(left, interval), advance the time, then move finished I/O into the queue (sorted by end time, then index), then decide where the holder goes.","After running a slice: if the step is done, advance to the next step; if the next step is I/O, it goes into the I/O list from now; if no steps are left, record the finish. If the step isn't done, it goes to the back of the queue only if someone is waiting; otherwise it keeps going. Process I/O completions before re-queuing the holder."],
sol:R`from collections import deque

def finish_times(threads, interval):
    n = len(threads)
    step = [0] * n
    left = [th[0][1] if th else 0 for th in threads]
    done = [0] * n
    ready, io = deque(), []
    t = 0

    def go(i, now):
        if step[i] == len(threads[i]):
            return
        if threads[i][step[i]][0] == "io":
            io.append((now + left[i], i))
        else:
            ready.append(i)

    def finish_step(i, now):
        done[i] = now
        step[i] += 1
        if step[i] < len(threads[i]):
            left[i] = threads[i][step[i]][1]

    def wake():
        while io and min(io)[0] <= t:
            e, i = min(io)
            io.remove((e, i))
            finish_step(i, e)
            go(i, e)

    for i in range(n):
        go(i, 0)
    while ready or io:
        if not ready:
            t = min(io)[0]
            wake()
            continue
        i = ready.popleft()
        run = min(left[i], interval)
        t += run
        left[i] -= run
        wake()
        if left[i] == 0:
            finish_step(i, t)
            go(i, t)
        elif ready:
            ready.append(i)
        else:
            ready.appendleft(i)
    return done`,
why:`CPython 3 really works like this: the GIL holder is asked to drop it after a switch interval (5 ms by default) when another thread is waiting, and blocking I/O releases it. That's why CPU-bound threads don't speed up but I/O-bound threads do.`,
w:["Add up all the CPU times and ignore the I/O.","An event loop with a ready queue, an I/O list and time slices.",["Pop the front ready thread","Run min(left, interval)","Wake finished I/O first","Re-queue, start I/O, or finish"],"Re-queuing the holder before threads whose I/O ended during its slice."]});

P({id:"lpd13",tp:"pyl",c:"pydeep.threads",t:"A bank account that's safe to share",d:"E",pr:1,
p:`Write <code>Account(balance=0)</code> with a <code>threading.Lock</code> in <code>self.lock</code>. <code>deposit(x)</code> and <code>withdraw(x)</code> change the balance while holding the lock and return the new balance. <code>withdraw</code> raises <code>ValueError</code> if there isn't enough money, and the lock must be free again afterwards. <code>balance</code> is a read-only property.`,
sig:"class Account",st:R`import threading

class Account:
    pass`,
setup:R`def after_overdraw():
    a = Account(5)
    try:
        a.withdraw(10)
    except ValueError:
        pass
    return a.balance, a.lock.locked()

def set_balance():
    a = Account(1)
    try:
        a.balance = 100
    except AttributeError:
        return "read-only"
    return "changed"`,
cons:["Amounts are positive ints"],
T:[["Account(10).deposit(5)","15"],["Account(10).withdraw(4)","6"],["after_overdraw()","(5, False)"],["set_balance()","'read-only'"],["type(Account().lock).__name__ in ('lock', 'Lock')","True"]],
h:["with self.lock: releases the lock even when the block raises."],
hz:["A lock makes a read-modify-write (read balance, compute, write back) happen as one step, so two threads can't interleave and lose an update. A property with no setter is read-only.","Every method that changes the balance should take the lock for the whole read-check-write. If the check fails, raising inside a <code>with</code> block still releases the lock.","Store <code>self._balance</code> and <code>self.lock = threading.Lock()</code>. In both methods wrap the body in <code>with self.lock:</code>. Add <code>@property def balance(self): return self._balance</code>."],
sol:R`import threading

class Account:
    def __init__(self, balance=0):
        self._balance = balance
        self.lock = threading.Lock()

    @property
    def balance(self):
        return self._balance

    def deposit(self, x):
        with self.lock:
            self._balance += x
            return self._balance

    def withdraw(self, x):
        with self.lock:
            if x > self._balance:
                raise ValueError("insufficient funds")
            self._balance -= x
            return self._balance`,
why:`The check and the update must happen under one lock, or two withdrawals could both see enough money. <code>with lock</code> guarantees release on every path.`,
w:["Change the balance without a lock.","Hold the lock across the whole check-and-update.",["Lock in __init__","with self.lock in each method","Raise inside the with block","Read-only property"],"Checking the balance before taking the lock, so another thread can change it in between."]});

P({id:"lpd14",tp:"pyl",c:"pydeep.threads",t:"Count every interleaving that loses updates",d:"H",pr:2,
p:`Two threads, A and B, each add 1 to a shared <code>x</code> (starting at 0) <code>k</code> times. Each increment is two steps: READ (copy x into the thread's own register) and WRITE (set x to register + 1). A thread does its own steps in order; the scheduler may interleave the two threads in any way. Write <code>outcomes(k)</code> returning a dict mapping each possible final value of x to how many different schedules produce it.`,
sig:"outcomes(k)",st:R`def outcomes(k):
    pass`,
cons:["1 ≤ k ≤ 4 (there are C(4k, 2k) schedules)"],
T:[["outcomes(1)","{1: 4, 2: 2}"],["sum(outcomes(2).values())","70"],["max(outcomes(3))","6"],["min(outcomes(2))","2"],["outcomes(2)[4]","6"]],
h:["Recurse over schedules: at each point either A or B takes its next step (if it has one left). Carry x and both registers."],
hz:["A race condition happens because READ and WRITE are separate steps, so another thread can write in between and one update is lost. To count schedules, explore every choice of \"which thread moves next\": a recursive search over states.","A state is (A's step count, B's step count, x, A's register, B's register). A thread's even steps are READs (register = x), odd steps are WRITEs (x = register + 1). When both threads have done 2k steps, record x.","Write <code>go(a, b, x, ra, rb)</code>: if both are at 2k, count x. If A has steps left, recurse with A's step applied (READ or WRITE depending on a % 2); same for B. Use a <code>Counter</code> and return <code>dict(sorted(...))</code>."],
sol:R`from collections import Counter

def outcomes(k):
    n = 2 * k
    out = Counter()

    def go(a, b, x, ra, rb):
        if a == n and b == n:
            out[x] += 1
            return
        if a < n:
            if a % 2 == 0:
                go(a + 1, b, x, x, rb)
            else:
                go(a + 1, b, ra + 1, ra, rb)
        if b < n:
            if b % 2 == 0:
                go(a, b + 1, x, ra, x)
            else:
                go(a, b + 1, rb + 1, ra, rb)

    go(0, 0, 0, 0, 0)
    return dict(sorted(out.items()))`,
why:`Only a small fraction of schedules give the right answer, which is why races hide in testing and appear in production. A lock makes READ+WRITE one step and leaves only the correct outcome.`,
w:["Assume the answer is always 2k.","Search every interleaving and simulate the registers.",["State: steps done, x, both registers","Even step = READ, odd = WRITE","Recurse on A and on B","Count final x"],"Sharing one register between threads instead of giving each its own."]});

P({id:"lpd15",tp:"pyl",c:"pydeep.async",t:"Predict a gather: finish order and total time",d:"E",pr:1,
p:`Several coroutines each wait for some seconds and are run together with <code>asyncio.gather</code>. Write <code>finish_order(tasks)</code> (tasks are <code>(name, seconds)</code>) returning names in the order they finish (ties keep their original order), <code>gather_time(seconds)</code> for the total time when run together, and <code>sequential_time(seconds)</code> when each is awaited one after another.`,
sig:"finish_order(tasks), gather_time(seconds), sequential_time(seconds)",st:R`def finish_order(tasks):
    pass

def gather_time(seconds):
    pass

def sequential_time(seconds):
    pass`,
cons:["0 ≤ number of tasks ≤ 1,000","Seconds are non-negative numbers"],
T:[["finish_order([('a', 3), ('b', 1), ('c', 2)])","['b', 'c', 'a']"],["finish_order([('x', 1), ('y', 1)])","['x', 'y']"],["gather_time([3, 1, 2])","3"],["sequential_time([3, 1, 2])","6"],["gather_time([])","0"]],
h:["The waits overlap: shortest first, and the total is the longest. sorted() is stable."],
hz:["With <code>gather</code>, all coroutines start right away and wait at the same time on one thread; awaiting them one by one waits for each in turn. Python's <code>sorted</code> keeps equal items in their original order.","When waits overlap, a task finishes after its own wait, so the order is by wait length and the total is the longest wait. Back-to-back waits add up.","<code>finish_order</code>: <code>[n for n, s in sorted(tasks, key=lambda t: t[1])]</code>. <code>gather_time</code>: <code>max(seconds, default=0)</code>. <code>sequential_time</code>: <code>sum(seconds)</code>."],
sol:R`def finish_order(tasks):
    return [n for n, s in sorted(tasks, key=lambda t: t[1])]

def gather_time(seconds):
    return max(seconds, default=0)

def sequential_time(seconds):
    return sum(seconds)`,
why:`This is the whole value of async in one line: concurrent waits cost the longest wait, not the sum. Note <code>gather</code> still returns results in the order you passed them in.`,
w:["Assume tasks finish in the order they were started.","Overlapping waits: order by duration, total = longest.",["Stable sort by seconds","max for gather","sum for sequential"],"Using max() on an empty list without a default."]});

P({id:"lpd16",tp:"pyl",c:"pydeep.typing",t:"Build a dataclass from untrusted data",d:"M",pr:1,
p:`Write <code>load(cls, data)</code> that builds a dataclass instance from a dict, checking types with <code>dataclasses.fields(cls)</code>. Return the instance if everything is valid; otherwise return a list of error strings, in field order, then extras sorted:<ul><li><code>"NAME: missing"</code> for a required field (one with no default and no default factory) that's absent;</li><li><code>"NAME: expected TYPE, got TYPE"</code> when the value's type doesn't match (use the type names, and treat <code>bool</code> as <b>not</b> an int);</li><li><code>"NAME: unknown field"</code> for keys the class doesn't have.</li></ul>Field types are plain classes like <code>int</code>, <code>str</code>, <code>float</code>, <code>bool</code> or <code>list</code>. An int is accepted for a float field.`,
sig:"load(cls, data)",st:R`from dataclasses import dataclass, fields, MISSING

def load(cls, data):
    pass`,
setup:R`@dataclass
class User:
    name: str
    age: int
    score: float = 0.0
    admin: bool = False`,
cons:["Field types are int, str, float, bool or list","Up to 50 fields"],
T:[["load(User, {'name': 'ann', 'age': 30})","User(name='ann', age=30, score=0.0, admin=False)"],["load(User, {'name': 'bo', 'age': 4, 'score': 7})","User(name='bo', age=4, score=7, admin=False)"],["load(User, {'age': 'old'})","['name: missing', 'age: expected int, got str']"],["load(User, {'name': 'c', 'age': True})","['age: expected int, got bool']"],["load(User, {'name': 'c', 'age': 1, 'zip': 1, 'x': 2})","['x: unknown field', 'zip: unknown field']"],["load(User, {'name': 'c', 'age': 1, 'admin': 1})","['admin: expected bool, got int']"]],
h:["f.default is MISSING and f.default_factory is MISSING → required. Check bool before int."],
hz:["Type hints aren't checked at runtime, but <code>dataclasses.fields(cls)</code> gives each field's name, type and default, so you can check data yourself. <code>bool</code> is a subclass of <code>int</code>, so <code>isinstance(True, int)</code> is True.","For each field: if the key is absent, it's an error only when the field has no default and no default factory (both are <code>MISSING</code>). If present, compare the value's type with the field type, with two special cases: bool never counts as int, and int is fine for float. Then report keys that aren't fields.","Collect errors in order. Type check: <code>ok = type(v) is f.type or (f.type is float and type(v) is int)</code>, which rules out bool-for-int because <code>type(True) is bool</code>. Return <code>cls(**data)</code> if there are no errors."],
sol:R`from dataclasses import dataclass, fields, MISSING

def load(cls, data):
    errors = []
    names = set()
    for f in fields(cls):
        names.add(f.name)
        if f.name not in data:
            if f.default is MISSING and f.default_factory is MISSING:
                errors.append(f"{f.name}: missing")
            continue
        v = data[f.name]
        ok = type(v) is f.type or (f.type is float and type(v) is int)
        if not ok:
            errors.append(f"{f.name}: expected {f.type.__name__}, got {type(v).__name__}")
    for k in sorted(set(data) - names):
        errors.append(f"{k}: unknown field")
    return errors if errors else cls(**data)`,
why:`This is what Pydantic and FastAPI do for you: read the type hints and validate incoming data at runtime. Seeing it by hand explains why hints alone never reject bad input.`,
w:["Trust the hints to reject bad data.","Read fields(cls) and check each value's type yourself.",["Missing: no default and no factory","Type: exact match, int ok for float","Unknown keys sorted","Build only if no errors"],"Using isinstance(v, int), which accepts True and False."]});

P({id:"lpd17",tp:"pyl",c:"pydeep.pytest",t:"Shrink a failing test case to the smallest one",d:"H",pr:2,
p:`Property-based testing tools (like Hypothesis) don't just find a failing input: they <b>shrink</b> it to a small one that's easy to debug. Write <code>shrink(fails, xs)</code>, where <code>fails(list)</code> returns True when the test fails and <code>xs</code> is a failing list of non-negative ints. Repeat until nothing changes: <ol><li>Removal pass: try removing one element at a time, from the left; whenever the shorter list still fails, keep it and start this pass again.</li><li>Value pass: for each position in order, try the candidates <code>0</code>, <code>v // 2</code> and <code>v - 1</code> (only those that are at least 0 and smaller than the current value v); take the first that still fails.</li></ol>Return the final list.`,
sig:"shrink(fails, xs)",st:R`def shrink(fails, xs):
    pass`,
cons:["len(xs) ≤ 30","0 ≤ values ≤ 10,000","fails(xs) is True for the input"],
T:[["shrink(lambda l: sum(l) > 10, [5, 8, 3, 9])","[2, 9]"],["shrink(lambda l: 3 in l, [1, 2, 3, 4])","[3]"],["shrink(lambda l: len(l) >= 2, [7, 9, 4])","[0, 0]"],["shrink(lambda l: any(x > 100 for x in l), [5, 500, 7])","[101]"],["shrink(lambda l: l != sorted(l), [1, 5, 2, 8])","[1, 0]"]],
h:["Write the two passes as loops that report whether they changed anything, and repeat both until neither does."],
hz:["Shrinking is a search for a smaller input that still fails. Removing elements makes the case shorter; lowering values makes it simpler. Repeating both until nothing changes reaches a point where no single step helps (a local minimum).","Removal pass: loop i over positions; build the list without i; if it fails, keep it and restart from i = 0. Value pass: for each index, try each smaller, non-negative candidate in order and keep the first that fails; note whether anything changed. Run both passes in a loop until a full round changes nothing.","Outer <code>while True</code>: <code>changed = False</code>; removal loop (set changed when you remove); value loop (set changed when you lower); <code>if not changed: return xs</code>. Use a <code>while i &lt; len(xs)</code> loop for removal, resetting <code>i = 0</code> after a success."],
sol:R`def shrink(fails, xs):
    xs = list(xs)
    while True:
        changed = False
        i = 0
        while i < len(xs):
            cand = xs[:i] + xs[i + 1:]
            if fails(cand):
                xs = cand
                changed = True
                i = 0
            else:
                i += 1
        for i in range(len(xs)):
            v = xs[i]
            for c in (0, v // 2, v - 1):
                if 0 <= c < v and fails(xs[:i] + [c] + xs[i + 1:]):
                    xs[i] = c
                    changed = True
                    break
        if not changed:
            return xs`,
why:`A failing case of [5, 500, 7] is noise; [101] tells you the bug is "values over 100". Shrinking is why property-based testing finds bugs you can actually fix.`,
w:["Return the first failing input as it is.","Alternate removal and value-lowering passes until stable.",["Removal: drop one item if it still fails, restart","Values: try 0, v//2, v-1","Repeat until no change"],"Lowering values in place while iterating, then not re-checking removals afterwards."]});

P({id:"lpd18",tp:"pyl",c:"pydeep.memory",t:"What's garbage? Objects you can't reach",d:"E",pr:1,
p:`An object is garbage when the program can no longer reach it from any variable. <code>refs</code> maps each object to the objects it refers to, and <code>roots</code> lists the objects variables refer to directly. Write <code>garbage(refs, roots)</code> returning the sorted list of objects that can't be reached from any root.`,
sig:"garbage(refs, roots)",st:R`def garbage(refs, roots):
    pass`,
cons:["Up to 10,000 objects","Every object appears as a key of refs"],
T:[["garbage({'a': ['b'], 'b': [], 'c': []}, ['a'])","['c']"],["garbage({'a': ['b'], 'b': ['a'], 'c': ['a']}, [])","['a', 'b', 'c']"],["garbage({'a': ['b'], 'b': ['c'], 'c': []}, ['a'])","[]"],["garbage({'x': ['y'], 'y': ['x'], 'z': []}, ['z'])","['x', 'y']"]],
h:["Mark everything reachable from the roots (DFS or BFS), then return the rest."],
hz:["Reachability is what decides garbage: anything reachable from a variable might still be used. Following references from the roots is a graph search. Objects in a cycle that no root reaches are garbage too, even though they refer to each other.","Start from all roots, follow references, and mark every object you visit. Everything not marked is garbage.","Use a stack: <code>seen = set(); stack = list(roots)</code>; pop, skip if seen, add, push its refs. Return <code>sorted(set(refs) - seen)</code>."],
sol:R`def garbage(refs, roots):
    seen = set()
    stack = list(roots)
    while stack:
        o = stack.pop()
        if o in seen:
            continue
        seen.add(o)
        stack.extend(refs.get(o, []))
    return sorted(set(refs) - seen)`,
why:`This is the "mark" half of mark-and-sweep, which is how CPython's cycle collector (and most other languages' collectors) decides what to free.`,
w:["Free objects nothing points to (misses cycles).","Mark from the roots; everything unmarked is garbage.",["Stack of roots","Mark and follow refs","Return the unmarked, sorted"],"Only looking for objects with no incoming references, which keeps unreachable cycles alive."]});

P({id:"lpd19",tp:"pyl",c:"pydeep.memory",t:"A cache that keeps recent items and lets the rest go",d:"H",pr:2,
p:`Write <code>ImageCache(n)</code>. It keeps <b>strong</b> references to the <code>n</code> most recently used values, and <b>weak</b> references to everything it has loaded. <code>get(key, loader)</code>:<ol><li>if the key is among the strong ones, mark it most recently used and return it;</li><li>else if a weak reference to it is still alive (some other code still holds the value), make it strong again (most recent) and return it;</li><li>else call <code>loader(key)</code>, count a load in <code>self.loads</code>, and store it strong and weak.</li></ol>Whenever there are more than <code>n</code> strong values, drop the least recently used from the strong set (its weak reference stays).`,
sig:"class ImageCache",st:R`import weakref

class ImageCache:
    pass`,
setup:R`class Img:
    def __init__(self, k):
        self.k = k

def make(k):
    return Img(k)

def demo():
    c = ImageCache(2)
    a = c.get("a", make)
    c.get("b", make)
    c.get("c", make)
    same = c.get("a", make) is a
    del a
    c.get("d", make)
    c.get("e", make)
    c.get("a", make)
    return same, c.loads

def strong_only():
    c = ImageCache(1)
    c.get("x", make)
    c.get("y", make)
    c.get("x", make)
    return c.loads

def recency():
    c = ImageCache(2)
    c.get("a", make)
    c.get("b", make)
    c.get("a", make)
    c.get("c", make)
    before = c.loads
    c.get("a", make)
    return c.loads - before`,
cons:["1 ≤ n ≤ 1,000","Values support weak references"],
T:[["strong_only()","3"],["recency()","0"],["demo()","(True, 6)"],["(lambda c: (c.get('k', make).k, c.loads))(ImageCache(3))","('k', 1)"]],
h:["OrderedDict for the strong LRU part, weakref.WeakValueDictionary for the weak part."],
hz:["A weak reference doesn't keep an object alive: once nothing else refers to it, CPython frees it immediately (its refcount hits zero) and the weak reference goes dead. Mixing a small strong LRU with weak references gives you \"keep recent things, reuse anything still in use\".","Keep two maps: an ordered strong map for recency and a weak map for everything. On a get, check strong first (refresh its recency), then weak (promote it back to strong), then load. After any insert into strong, trim it to n by dropping the oldest.","Use <code>self.strong = OrderedDict()</code>, <code>self.weak = weakref.WeakValueDictionary()</code>, <code>self.loads = 0</code>. Helper <code>_keep(key, v)</code>: put into strong, <code>move_to_end</code>, and <code>popitem(last=False)</code> while over n. For the weak step, <code>self.weak.get(key)</code> returns None once the value has been freed."],
sol:R`import weakref
from collections import OrderedDict

class ImageCache:
    def __init__(self, n):
        self.n = n
        self.strong = OrderedDict()
        self.weak = weakref.WeakValueDictionary()
        self.loads = 0

    def _keep(self, key, v):
        self.strong[key] = v
        self.strong.move_to_end(key)
        while len(self.strong) > self.n:
            self.strong.popitem(last=False)

    def get(self, key, loader):
        if key in self.strong:
            self.strong.move_to_end(key)
            return self.strong[key]
        v = self.weak.get(key)
        if v is None:
            v = loader(key)
            self.loads += 1
            self.weak[key] = v
        self._keep(key, v)
        return v`,
why:`Image viewers, game asset managers and ORMs (identity maps) use this mix: bounded memory from the strong LRU, no duplicate copies thanks to the weak map. It works because CPython frees objects the moment their refcount reaches zero.`,
w:["An unbounded dict, which leaks memory.","Strong LRU of size n plus a weak map of everything.",["Strong hit → refresh","Weak hit → promote","Miss → load, count, store both","Trim strong to n"],"Keeping the loaded value in a local variable or list inside the cache, which stops the weak reference from ever dying."]});

P({id:"lpd20",tp:"pyl",c:"pydeep.bytecode",t:"Read code as a tree: names and loops",d:"E",pr:1,
p:`Python parses source into an AST before compiling it. Using the <code>ast</code> module, write <code>assigned(src)</code> returning the sorted, distinct names that are assigned to (a <code>Name</code> node in a <code>Store</code> context), and <code>has_loop(src)</code>, True if the code contains a <code>for</code> or <code>while</code> loop anywhere.`,
sig:"assigned(src), has_loop(src)",st:R`import ast

def assigned(src):
    pass

def has_loop(src):
    pass`,
cons:["src is valid Python, up to 10,000 characters"],
T:[["assigned('x = 1\\ny = x + 2')","['x', 'y']"],["assigned('a, b = 1, 2\\nprint(a)')","['a', 'b']"],["assigned('for i in range(3):\\n    total = i')","['i', 'total']"],["assigned('print(1)')","[]"],["has_loop('x = 1')","False"],["has_loop('def f():\\n    while True:\\n        break')","True"]],
h:["ast.walk(ast.parse(src)) visits every node. Check isinstance(node, ast.Name) and isinstance(node.ctx, ast.Store)."],
hz:["<code>ast.parse</code> turns source into a tree of nodes, and <code>ast.walk</code> visits every node. A variable is an <code>ast.Name</code>; its <code>ctx</code> says whether it's being read (<code>Load</code>) or assigned (<code>Store</code>). Loops are <code>ast.For</code> and <code>ast.While</code> nodes.","Walk the whole tree once per function. For <code>assigned</code>, collect the <code>id</code> of every Name in a Store context into a set. For <code>has_loop</code>, look for any node of one of the two loop types.","<code>sorted({n.id for n in ast.walk(tree) if isinstance(n, ast.Name) and isinstance(n.ctx, ast.Store)})</code> and <code>any(isinstance(n, (ast.For, ast.While)) for n in ast.walk(tree))</code>."],
sol:R`import ast

def assigned(src):
    tree = ast.parse(src)
    return sorted({n.id for n in ast.walk(tree) if isinstance(n, ast.Name) and isinstance(n.ctx, ast.Store)})

def has_loop(src):
    return any(isinstance(n, (ast.For, ast.While)) for n in ast.walk(ast.parse(src)))`,
why:`Linters, formatters and refactoring tools all start here: parse to an AST, then walk it. The Store/Load context is how they tell definitions from uses.`,
w:["Search the text with regular expressions.","Parse to an AST and inspect node types.",["ast.parse","ast.walk every node","Name with Store ctx","For or While anywhere"],"Matching text like 'for' inside a string or comment."]});

P({id:"lpd21",tp:"pyl",c:"pydeep.bytecode",t:"Compile an expression to stack code, then run it",d:"H",pr:2,
p:`Write a tiny compiler and VM. <code>compile_expr(src)</code> parses an expression with <code>ast.parse(src, mode="eval")</code> and returns stack instructions in the order a VM runs them (post-order):<ul><li><code>("CONST", n)</code> for an int;</li><li><code>("LOAD", name)</code> for a variable;</li><li><code>("NEG",)</code> for unary minus;</li><li><code>("BIN", op)</code> with op one of <code>"+"</code>, <code>"-"</code>, <code>"*"</code>, <code>"//"</code>.</li></ul><code>run(code, env)</code> executes the instructions with variables from the dict <code>env</code> and returns the result. Raise <code>ValueError</code> for anything else in the expression.`,
sig:"compile_expr(src), run(code, env)",st:R`import ast

def compile_expr(src):
    pass

def run(code, env):
    pass`,
setup:R`def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "no error"`,
cons:["Expressions have up to 200 nodes","Only ints, names, unary minus, +, -, * and //"],
T:[["compile_expr('1 + 2 * x')","[('CONST', 1), ('CONST', 2), ('LOAD', 'x'), ('BIN', '*'), ('BIN', '+')]"],["compile_expr('-(a - 3)')","[('LOAD', 'a'), ('CONST', 3), ('BIN', '-'), ('NEG',)]"],["run(compile_expr('1 + 2 * x'), {'x': 5})","11"],["run(compile_expr('(a + b) // 2 - -c'), {'a': 7, 'b': 4, 'c': 1})","6"],["err(lambda: compile_expr('x ** 2'))","'ValueError'"],["err(lambda: compile_expr('f(1)'))","'ValueError'"]],
h:["Recurse: for BinOp, emit left, then right, then the operator. Map ast.Add → '+', etc."],
hz:["CPython compiles an AST into stack bytecode by visiting children before their parent (post-order): operands are pushed first, then the operator pops them. The VM is a loop with a stack. <code>ast.parse(src, mode=\"eval\")</code> returns an <code>Expression</code> whose <code>.body</code> is the expression tree.","Write a recursive <code>emit(node)</code>: a Constant pushes CONST, a Name pushes LOAD, a UnaryOp with USub emits its operand then NEG, a BinOp emits left, right, then BIN with the operator symbol from a lookup table. Anything else raises. The VM pops two values for BIN (right first) and one for NEG.","Use <code>OPS = {ast.Add: \"+\", ast.Sub: \"-\", ast.Mult: \"*\", ast.FloorDiv: \"//\"}</code> and look up <code>type(node.op)</code>. In <code>run</code>, keep a stack; for BIN do <code>b = pop(); a = pop()</code> and apply op. Check <code>isinstance(node.value, int)</code> for constants."],
sol:R`import ast

OPS = {ast.Add: "+", ast.Sub: "-", ast.Mult: "*", ast.FloorDiv: "//"}

def compile_expr(src):
    out = []

    def emit(n):
        if isinstance(n, ast.Constant) and type(n.value) is int:
            out.append(("CONST", n.value))
        elif isinstance(n, ast.Name):
            out.append(("LOAD", n.id))
        elif isinstance(n, ast.UnaryOp) and isinstance(n.op, ast.USub):
            emit(n.operand)
            out.append(("NEG",))
        elif isinstance(n, ast.BinOp) and type(n.op) in OPS:
            emit(n.left)
            emit(n.right)
            out.append(("BIN", OPS[type(n.op)]))
        else:
            raise ValueError("unsupported: " + type(n).__name__)

    emit(ast.parse(src, mode="eval").body)
    return out

def run(code, env):
    stack = []
    for ins in code:
        op = ins[0]
        if op == "CONST":
            stack.append(ins[1])
        elif op == "LOAD":
            stack.append(env[ins[1]])
        elif op == "NEG":
            stack.append(-stack.pop())
        else:
            b, a = stack.pop(), stack.pop()
            if ins[1] == "+":
                stack.append(a + b)
            elif ins[1] == "-":
                stack.append(a - b)
            elif ins[1] == "*":
                stack.append(a * b)
            else:
                stack.append(a // b)
    return stack.pop()`,
why:`This is a miniature of CPython's compiler: AST in, post-order stack instructions out, and a VM loop that runs them. <code>dis</code> on a real function shows the same shape (LOAD_FAST, LOAD_CONST, BINARY_OP).`,
w:["Evaluate the source with eval().","Post-order traversal of the AST emits stack code; a loop runs it.",["parse(mode='eval').body","emit children, then the operator","VM: push, pop two for BIN","Reject other node types"],"Popping the operands in the wrong order, which breaks - and //."]});

// ---------- 3-level hints and constraints for the lessons' older problems ----------
PX("pd1",{cons:["Nesting up to 50 levels deep","Up to 10,000 values in total"],hz:[
"Names point at objects; a copy that shares inner lists or dicts is shallow. A deep copy builds a new container at every level. Immutable values (ints, strings) can safely be shared.",
"The structure is recursive (lists and dicts can contain lists and dicts), so the copy is a recursive function: what you do depends on the type of the value in front of you.",
"If it's a list, return a new list of deep copies of each item; if it's a dict, a new dict mapping each key to a deep copy of its value; otherwise return the value itself."]});
PX("zp1",{cons:["0 ≤ n ≤ 100"],hz:[
"A closure stores a reference to the variable, not its value at the time. All lambdas made in one loop share the loop variable, which ends at its last value. Default argument values are evaluated once, when the function is created.",
"You need each function to capture the current value of i at the moment it's made. Either bind it as a default argument, or create each function inside another function call so each gets its own scope.",
"Return <code>[lambda x, i=i: x * i for i in range(n)]</code>, or write <code>make(i)</code> returning <code>lambda x: x * i</code> and call it for each i."]});
PX("pd2",{cons:["Sizes are positive numbers"],hz:[
"A base class holds the shared behaviour; subclasses override the part that differs. A method that \"must be overridden\" raises <code>NotImplementedError</code> in the base class. <code>type(self).__name__</code> is the actual class's name.",
"<code>describe()</code> is the same for every shape, so it lives in Shape and calls <code>self.area()</code>; Python picks the subclass's area at run time.",
"Shape: <code>area</code> raises, <code>describe</code> returns <code>f\"{type(self).__name__} with area {round(self.area(), 2)}\"</code>. Circle stores r and returns <code>math.pi * r * r</code>; Square stores s and returns <code>s * s</code>."]});
PX("zp2",{cons:["Amounts are numbers; names are non-empty strings"],hz:[
"<code>@property</code> without a setter makes an attribute read-only. A <code>@classmethod</code> receives the class and is the usual way to write an alternative constructor. Class attributes are shared by all instances.",
"Keep the real value in <code>self._balance</code>; validate amounts inside deposit and withdraw before changing anything. The counter lives on the class, so update it through the class name in <code>__init__</code>.",
"Write <code>__init__</code> (store owner and _balance, increment <code>Account.count</code>), the property, deposit and withdraw with <code>if x &lt;= 0: raise ValueError</code> and an overdraft check, and <code>from_string</code> that splits on ':' and returns <code>cls(name, int(amount))</code>."]});
PX("pd3",{cons:["Coordinates are ints or floats"],hz:[
"Operators call special methods: <code>+</code> → <code>__add__</code>, <code>-</code> → <code>__sub__</code>, <code>*</code> → <code>__mul__</code>, <code>==</code> → <code>__eq__</code>, <code>abs()</code> → <code>__abs__</code>. For <code>3 * v</code>, Python asks int first, then calls <code>v.__rmul__(3)</code>.",
"Each operation returns a new Vector built from the coordinates. Multiplication by a number scales both coordinates; <code>__rmul__</code> can simply call <code>__mul__</code>. Length is the square root of x² + y².",
"Implement <code>__add__</code>, <code>__sub__</code>, <code>__mul__</code> (number), <code>__rmul__ = __mul__</code>, <code>__eq__</code> comparing both coordinates, <code>__abs__</code> using <code>math.hypot(x, y)</code>, and <code>__repr__</code> returning <code>f\"Vector({x}, {y})\"</code>."]});
PX("zp3",{cons:["Amounts are ints (cents); currencies are 3-letter strings"],hz:[
"Objects used in sets or as dict keys need <code>__hash__</code> consistent with <code>__eq__</code>. <code>sum()</code> starts from 0, so <code>0 + Money</code> calls <code>Money.__radd__(0)</code>. Comparisons between incompatible values should raise.",
"Base equality and hash on the tuple (amount, currency). For <code>&lt;</code> and <code>+</code>, check the currencies match first. <code>__radd__</code> must treat 0 as \"nothing yet\" and return self.",
"<code>__eq__</code>: compare tuples; <code>__hash__</code>: <code>hash((self.amount, self.currency))</code>; <code>__lt__</code> and <code>__add__</code>: raise ValueError on different currencies; <code>__radd__</code>: <code>return self if other == 0 else self + other</code>; plus <code>__repr__</code>."]});
PX("pd4",{cons:["The wrapped function takes any arguments"],hz:[
"A decorator takes a function and returns a replacement. Functions are objects, so you can attach attributes to them. <code>functools.wraps</code> copies the name and docstring onto the replacement.",
"Define a wrapper inside the decorator that accepts <code>*args, **kwargs</code>, increases a counter and calls the original with the same arguments. The counter can live on the wrapper itself.",
"<code>@functools.wraps(fn)</code> above <code>def wrapper(*args, **kwargs)</code>; inside, <code>wrapper.calls += 1</code> then <code>return fn(*args, **kwargs)</code>. Set <code>wrapper.calls = 0</code> before returning wrapper."]});
PX("pd5",{cons:["1 ≤ times ≤ 100"],hz:[
"A decorator that takes arguments is a function that returns a decorator: three levels of functions. An exception can be caught, and re-raised with a bare <code>raise</code>.",
"<code>retry(times)</code> returns <code>decorator(fn)</code>, which returns <code>wrapper(*args, **kwargs)</code>. The wrapper tries the call in a loop; on ValueError it tries again, unless this was the last attempt.",
"In the wrapper: <code>for attempt in range(times): try: return fn(*args, **kwargs)</code> / <code>except ValueError: if attempt == times - 1: raise</code>. Add <code>functools.wraps(fn)</code>."]});
PX("pd6",{cons:["The tests take up to 100 values"],hz:[
"A generator function uses <code>yield</code> to hand out values one at a time; it pauses at each yield and resumes when the next value is requested, so it can run forever without using memory.",
"Each Fibonacci number is the sum of the two before it, so you only need to remember two numbers. Yield the current one, then move both forward.",
"<code>a, b = 0, 1</code>, then <code>while True: yield a; a, b = b, a + b</code>."]});
PX("pd7",{cons:["1 ≤ n ≤ 10,000","The iterable may be a generator, used only once"],hz:[
"A generator yields values as it goes, so it can consume another generator lazily. Converting the input to a list first would read everything into memory and fail on endless streams.",
"Collect items into a small buffer. When the buffer reaches n items, yield it and start a fresh one. At the end, anything left over is a final, shorter batch.",
"<code>batch = []</code>; for each x: append, and <code>if len(batch) == n: yield batch; batch = []</code>. After the loop, <code>if batch: yield batch</code>."]});
PX("pd8",{cons:["The block may raise any exception"],hz:[
"<code>with</code> calls <code>__enter__</code> at the start and <code>__exit__(exc_type, exc, tb)</code> at the end, whatever happens. If <code>__exit__</code> returns True, the exception is suppressed.",
"<code>__exit__</code> can see whether there was an error (exc_type is None if not) and what kind. Record the right message, then suppress only ValueError by returning True for that case.",
"<code>__enter__</code>: append \"start\", return self. <code>__exit__</code>: if exc_type is not None and <code>issubclass(exc_type, ValueError)</code>, append <code>f\"error: {exc}\"</code> and return True; otherwise append \"end\" and return False."]});
PX("zp4",{cons:["obj is any object that allows setting attributes"],hz:[
"<code>@contextmanager</code> turns a generator into a context manager: code before <code>yield</code> is setup, code after is cleanup. Putting the yield in <code>try/finally</code> makes cleanup run even if the block raises.",
"Before changing the attribute, remember whether it existed and what its value was. After the block, either put the old value back or delete the attribute if it didn't exist.",
"<code>had = name in obj.__dict__</code>; <code>old = getattr(obj, name, None)</code>; <code>setattr(obj, name, value)</code>; <code>try: yield</code>; <code>finally:</code> restore with setattr if had, else delattr."]});
PX("pd9",{cons:["Up to 1,000 task descriptions"],hz:[
"The GIL lets one thread run Python bytecode at a time. CPU-bound work needs separate processes to use several cores. I/O-bound work spends its time waiting, which threads or asyncio can overlap.",
"Check the rules in order: CPU work first, then I/O with very many concurrent tasks, then everything else.",
"For each task: <code>\"multiprocessing\"</code> if kind is \"cpu\", <code>\"asyncio\"</code> if count &gt; 100, else <code>\"threads\"</code>. Return the list."]});
PX("zp5",{cons:["0 ≤ p < 1","1 ≤ n, target speedup ≤ 1,000"],hz:[
"Amdahl's law: only the parallel fraction p gets faster with more workers; the serial part (1 - p) stays the same, so the speedup can never exceed 1 / (1 - p). With the GIL, CPU-bound Python threads have p ≈ 0.",
"<code>speedup</code> is the formula. For <code>workers_for</code>, first check whether the target is at or beyond the limit (then it's unreachable); otherwise try n = 1, 2, 3… until the speedup reaches the target.",
"<code>speedup = round(1 / ((1 - p) + p / n), 2)</code>. In <code>workers_for</code>: <code>if target &gt;= 1 / (1 - p): return None</code>; then loop n upward and return the first n whose unrounded speedup ≥ target."]});
PX("pd10",{cons:["The schedule has exactly 2 A's and 2 B's"],hz:[
"<code>x = x + 1</code> is not one step: a thread reads x into its own register, then writes register + 1. If another thread writes in between, one increment is lost: a race condition.",
"Simulate each thread separately: remember how many steps it has taken and what it read. Its first step reads x, its second step writes its register + 1.",
"Keep <code>step = {\"A\": 0, \"B\": 0}</code> and <code>reg = {}</code>. For each letter t in the schedule: if step[t] is 0, <code>reg[t] = x</code>, else <code>x = reg[t] + 1</code>; then step[t] += 1. Return x."]});
PX("zp6",{cons:["Up to 1,000 threads and locks"],hz:[
"A deadlock is a cycle of threads each waiting for a lock that the next one holds. Turning \"waits for lock\" into \"waits for thread\" gives a wait-for graph; a deadlock is a cycle in it.",
"First map each lock to the thread holding it. Then each waiting thread points to the holder of the lock it wants. Since each thread waits for at most one other, follow the chain from each thread and see if it loops back.",
"Build <code>holder</code> and <code>edge[t] = holder[waits[t]]</code>. For each thread, walk edges keeping the path; if you reach a thread already on the current path, every thread from there on is in the cycle. Return the sorted set."]});
PX("pd11",{cons:["Up to 1,000 tasks","Each task yields up to 1,000 times"],hz:[
"A generator pauses at each <code>yield</code> and continues when <code>next()</code> is called; when it ends, <code>next()</code> raises StopIteration. An event loop is a queue of paused tasks that it resumes one at a time.",
"Keep a queue of (name, generator). Take one from the front, run it one step. If it paused again, it goes to the back; if it finished, record its name.",
"<code>q = deque(tasks)</code>; while q: <code>name, g = q.popleft()</code>; <code>try: next(g)</code> / <code>except StopIteration: done.append(name)</code> / <code>else: q.append((name, g))</code>."]});
PX("zp7",{cons:["1 ≤ limit ≤ 1,000","Up to 10,000 requests"],hz:[
"A semaphore with limit k lets at most k coroutines run a section at once; the rest wait for a free slot. Simulating \"which slot frees first\" is a job for a min-heap.",
"Keep a heap of the times at which each of the k slots becomes free (all 0 at first). Each request, in order, starts when the earliest slot frees and holds that slot until it finishes.",
"<code>free = [0] * limit</code>; for each d: <code>start = heappop(free)</code>, <code>end = start + d</code>, record end, <code>heappush(free, end)</code>. <code>total_time</code> is the max end (0 if none)."]});
PX("pd12",{cons:["Prices are floats, quantities ints ≥ 0"],hz:[
"<code>@dataclass</code> turns annotated class attributes into fields and writes <code>__init__</code>, <code>__repr__</code> and <code>__eq__</code>. A field with a default must come after fields without one. <code>@property</code> computes a value on access.",
"Declare the three fields with their types (qty with a default of 0), add a property for price × qty, and sum that property over a list for the inventory value.",
"<code>name: str</code>, <code>price: float</code>, <code>qty: int = 0</code>; <code>@property def total(self): return self.price * self.qty</code>; <code>inventory_value</code> returns <code>sum(i.total for i in items)</code>."]});
PX("zp8",{cons:["Hints nest up to 5 levels"],hz:[
"<code>typing.get_origin(hint)</code> gives the container (list, dict, tuple, or Union) and <code>get_args(hint)</code> its parameters. Plain classes have no origin. <code>bool</code> is a subclass of <code>int</code>, so exclude it explicitly.",
"Write a recursive check: a plain class is an isinstance test (with the bool exception); a list hint checks every element against its argument; a dict checks keys and values; a tuple checks length then each position; a union passes if any option passes.",
"Branch on <code>get_origin(hint)</code>: None → isinstance (reject bool for int); list → <code>all(check(x, a))</code>; dict → keys and values; tuple → lengths equal and each matches; <code>Union</code> or <code>types.UnionType</code> → <code>any(check(value, a) for a in args)</code>."]});
PX("pd13",{cons:["The grader runs your check on 1 correct and several buggy versions"],hz:[
"A good test suite fails for every likely bug. Think about each rule in the spec (ignore case, ignore spaces, compare the whole string) and write a case that a version breaking that rule would get wrong.",
"Include true cases that need each rule (mixed case, spaces), and false cases that catch over-eager versions (a near-palindrome like \"abca\", a string that's only a palindrome if you drop letters).",
"Return <code>all([...])</code> over checks like <code>f(\"Racecar\") is True</code>, <code>f(\"never odd or even\") is True</code>, <code>f(\"abca\") is False</code>, <code>f(\"ab\") is False</code>, <code>f(\"\") is True</code>."]});
PX("zp9",{cons:["Up to 1,000 cases"],hz:[
"A parametrized test runs one check per row. An \"expected\" value that's an exception class means the call must raise it. <code>isinstance(x, type) and issubclass(x, BaseException)</code> detects an exception class.",
"For each case: if an exception is expected, the call must raise exactly that kind (catch it); if a value is expected, the call must return it without raising. Anything else is a failure.",
"Loop over (cid, args, expected). For exception cases: <code>try: fn(*args)</code> → fail; <code>except expected</code> → pass; <code>except Exception</code> → fail. For value cases: catch any exception as a failure, otherwise compare with ==."]});
PX("pd14",{cons:["Up to 10,000 operations"],hz:[
"CPython counts how many references point to each object; when the count reaches 0 the object is freed at once. Binding a name adds a reference; deleting or rebinding a name removes one.",
"Track two maps: which object each name points to, and each object's count. Whenever a name stops pointing at an object, decrease that object's count and check for zero.",
"\"new\": if the name was bound, release its old object; bind it and count +1. \"alias\": release new's old object, point new at old's object, +1. \"del\": release and remove the name. Releasing: count -1, append the object to the result if it hits 0."]});
PX("zp10",{cons:["Up to 1,000 objects"],hz:[
"Objects in a reference cycle keep each other's counts above zero, so refcounting alone never frees them; CPython's cycle collector finds them. An object is in a cycle exactly when it can reach itself by following references.",
"For each object, search from its children (not from itself) and see whether you can get back to it.",
"For each object o: DFS/BFS starting from <code>refs[o]</code> with a seen set; if you visit o, it's in a cycle. Return the sorted list of such objects."]});
PX("pd15",{cons:["Up to 10,000 instructions are executed"],hz:[
"CPython runs bytecode on a stack machine: instructions push values, pop operands and push results. A program counter says which instruction runs next, and jumps change it.",
"Loop while the program counter is inside the code. Each instruction does its stack work and normally moves pc forward by one; a jump sets pc directly. For SUB, the value popped second is the left operand.",
"<code>pc = 0</code>; while pc &lt; len(code): read op; PUSH appends; ADD/SUB/MUL pop b then a and push the result; DUP pushes the top again; JUMP_IF_ZERO pops and sets <code>pc = target</code> if it was 0, else pc += 1. Return <code>stack[-1]</code>."]});
PX("zp11",{cons:["src is valid Python, up to 10,000 characters"],hz:[
"<code>ast.parse</code> turns source into a tree; <code>ast.walk</code> visits every node. A call is an <code>ast.Call</code> node whose <code>func</code> says what's being called.",
"Visit every Call node and look at its func: a plain name (<code>ast.Name</code>) or an attribute like <code>obj.save</code> (<code>ast.Attribute</code>). Anything else is ignored. Collect the names in a set.",
"<code>for n in ast.walk(ast.parse(src))</code>: if it's a Call, add <code>n.func.id</code> for a Name or <code>n.func.attr</code> for an Attribute. Return <code>sorted(names)</code>."]});

// ---------- written walkthroughs for the exercises ----------
PX("xpd1",{w:["Use [] as the default and copy.copy for the grid.","None marks \"not given\"; deepcopy copies every level; is checks identity.",["Default None, test with is None","deepcopy for nested lists","is for identity"],"A shallow copy still shares the inner lists."]});
PX("xpd2",{w:["Keep the class-level list and hope each animal uses its own.","Per-object state in __init__; call super().__init__ from the subclass.",["Move sounds into __init__","Dog calls super().__init__(name)","Then set breed"],"Calling Animal.__init__ after setting attributes it overwrites."]});
PX("xpd3",{w:["Write len_of(), equals() and plus() methods.","Each built-in operation calls one dunder method.",["__len__ returns the length","__eq__ returns NotImplemented for other types","__add__ builds a new Playlist"],"Returning False instead of NotImplemented, which blocks Python's fallback."]});
PX("xpd4",{w:["Return wrapper() (a call) from the decorator.","Three levels; wraps keeps the name; *args/**kwargs pass everything through.",["functools.wraps(fn)","fn(*args, **kwargs)","return wrapper"],"Forgetting wraps, so add.__name__ becomes 'wrapper'."]});
PX("xpd5",{w:["Keep return and the list comprehension.","yield pauses; a generator expression is lazy.",["return → yield","[...] → (...)"],"Expecting a used-up generator to start over."]});
PX("xpd6",{w:["Return True from __exit__ so nothing breaks.","Cleanup always runs; errors still propagate.",["__enter__ and __exit__","Return False","try/finally around yield"],"Suppressing the exception by returning True."]});
PX("xpd7",{w:["Use threads for everything.","Processes for CPU, asyncio for many waits, threads for a few.",["Strings in order","sum for CPU-bound threads","max for I/O-bound threads"],"Thinking CPU-bound threads overlap."]});
PX("xpd8",{w:["Add a release() call at the end of add.","with releases on every path; a global order prevents deadlock; the batch ends at the latest finish.",["with self.lock","sorted([a, b])","max(free)"],"Releasing only on the success path."]});
PX("xpd9",{w:["Call each coroutine like a normal function.","await hands control to the loop; send resumes; StopIteration carries the result.",["await pause()","c.send(None)","except StopIteration as e"],"Catching the wrong exception, so finished coroutines crash the loop."]});
PX("xpd10",{w:["Write __init__, __repr__ and __eq__ by hand.","@dataclass generates them; field(default_factory) and frozen=True add safety.",["dataclass","field","frozen"],"Using a plain [] default, which dataclasses reject."]});
PX("xpd11",{w:["Assume the helpers are fine because they run.","Each helper must fail when the thing it checks is wrong.",["False when nothing is raised","fn(*args)","A new list per call"],"A fixture returning shared state, so tests affect each other."]});
PX("xpd12",{w:["Use sys.getrefcount and guess.","Weak references watch objects; gc.collect frees cycles; caches need a bound.",["__weakref__ slot","weakref.ref","gc.collect()","self.limit"],"Forgetting that __slots__ removes weak-reference support unless you list it."]});
PX("xpd13",{w:["Read the source text with regular expressions.","dis lists instructions, ast parses and walks, a list is the VM stack.",["dis.get_instructions","ast.parse and ast.walk","a + b","stack.pop()"],"Popping operands in the wrong order for SUB."]});
}
