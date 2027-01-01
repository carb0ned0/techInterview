// More runnable practice for Python internals (pydeep.*) and how languages work (lang.*).

// ---------- pydeep ----------
P({id:"zp1",tp:"pyl",c:"pydeep.names",t:"Closures in a loop: the late-binding trap",d:"M",pr:2,p:`Write <code>make_multipliers(n)</code> returning a list of <code>n</code> functions where the i-th function multiplies its argument by i. The naive <code>[lambda x: x * i for i in range(n)]</code> makes every function use the <b>last</b> i, because closures look names up when called. Fix it (default argument or a factory function).`,
sig:"make_multipliers(n)",
T:[["[f(10) for f in make_multipliers(4)]","[0, 10, 20, 30]"],["make_multipliers(0)","[]"],["make_multipliers(3)[1](7)","7"]],
h:["lambda x, i=i: x * i binds the current i at definition time."],
sol:R`def make_multipliers(n):
    return [lambda x, i=i: x * i for i in range(n)]`,
why:`Names in Python are looked up when the code runs, not when it's written. This trap shows up in callbacks, button handlers and loops that create tasks.`,
w:["A plain lambda in a comprehension.","Capture the current value: a default argument is evaluated when the function is created.",["Notice all functions share the variable i","Bind i as a default argument","Test each function"],"functools.partial also works; a plain closure over i does not."]});

P({id:"zp2",tp:"pyl",c:"pydeep.oop",t:"A bank account: properties, class methods and invariants",d:"M",pr:2,p:`Write class <code>Account</code>: <code>Account(owner, balance=0)</code>; a read-only property <code>balance</code>; <code>deposit(x)</code> and <code>withdraw(x)</code> that raise <code>ValueError</code> for non-positive amounts and <code>withdraw</code> raises <code>ValueError</code> if it would go negative; a class method <code>from_string("alice:120")</code>; a class attribute counting accounts created (<code>Account.count</code>); and <code>__repr__</code> giving <code>Account('alice', 120)</code>.`,
sig:"Account",st:R`class Account:
    pass`,
setup:R`def tries(f):
    try:
        f()
        return "ok"
    except ValueError:
        return "ValueError"
    except AttributeError:
        return "AttributeError"

def flow():
    a = Account.from_string("alice:120")
    a.deposit(30)
    a.withdraw(50)
    return repr(a)

def errors():
    a = Account("bob")
    return [tries(lambda: a.withdraw(1)), tries(lambda: a.deposit(0)), tries(lambda: setattr(a, "balance", 5))]

def created(n):
    before = Account.count
    for i in range(n):
        Account(str(i))
    return Account.count - before`,
T:[["flow()","\"Account('alice', 100)\""],["errors()","['ValueError', 'ValueError', 'AttributeError']"],["created(3)","3"]],
h:["Store the value in self._balance and expose it with @property without a setter."],
sol:R`class Account:
    count = 0

    def __init__(self, owner, balance=0):
        self.owner = owner
        self._balance = balance
        Account.count += 1

    @property
    def balance(self):
        return self._balance

    def deposit(self, x):
        if x <= 0:
            raise ValueError("amount must be positive")
        self._balance += x

    def withdraw(self, x):
        if x <= 0:
            raise ValueError("amount must be positive")
        if x > self._balance:
            raise ValueError("insufficient funds")
        self._balance -= x

    @classmethod
    def from_string(cls, s):
        owner, bal = s.split(":")
        return cls(owner, int(bal))

    def __repr__(self):
        return f"Account({self.owner!r}, {self._balance})"`,
why:`Properties protect invariants (no one can set a negative balance), class methods give alternative constructors, and class attributes are shared by every instance.`,
w:["A plain attribute anyone can overwrite.","Keep state private, expose it read-only, and validate in the methods that change it.",["__init__ stores owner and _balance","@property balance","Validate deposit and withdraw","from_string as @classmethod","repr with !r"],"Using self.count += 1 creates an instance attribute instead of updating the class."]});

P({id:"zp3",tp:"pyl",c:"pydeep.dunder",t:"Money that sorts, hashes and adds",d:"M",pr:2,p:`Write class <code>Money(amount_cents, currency)</code> that stores them as attributes <code>amount</code> and <code>currency</code>, with: <code>==</code> and <code>hash</code> based on both fields (so it works in sets and as dict keys); <code>&lt;</code> for the same currency (raise <code>ValueError</code> for different currencies); <code>+</code> for the same currency; <code>sum()</code> support (so <code>0 + Money</code> works via <code>__radd__</code>); and <code>repr</code> like <code>Money(1250, 'EUR')</code>.`,
sig:"Money",st:R`class Money:
    pass`,
T:[["repr(sum([Money(500, 'EUR'), Money(750, 'EUR')]))","\"Money(1250, 'EUR')\""],["len({Money(1, 'USD'), Money(1, 'USD'), Money(1, 'EUR')})","2"],["[m.amount for m in sorted([Money(9, 'USD'), Money(2, 'USD'), Money(5, 'USD')])]","[2, 5, 9]"],["Money(1, 'USD') == Money(1, 'EUR')","False"]],
h:["__radd__ should treat 0 as the start value of sum()."],
sol:R`class Money:
    def __init__(self, amount, currency):
        self.amount, self.currency = amount, currency

    def __eq__(self, other):
        return isinstance(other, Money) and (self.amount, self.currency) == (other.amount, other.currency)

    def __hash__(self):
        return hash((self.amount, self.currency))

    def _check(self, other):
        if self.currency != other.currency:
            raise ValueError("currency mismatch")

    def __lt__(self, other):
        self._check(other)
        return self.amount < other.amount

    def __add__(self, other):
        self._check(other)
        return Money(self.amount + other.amount, self.currency)

    def __radd__(self, other):
        if other == 0:
            return self
        return self.__add__(other)

    def __repr__(self):
        return f"Money({self.amount}, {self.currency!r})"`,
why:`Dunder methods let your objects work with Python's built-ins: sorted needs __lt__, sets need __eq__ and __hash__, sum needs __radd__. Defining __eq__ without __hash__ makes objects unhashable.`,
w:["Converting to floats and tuples everywhere.","Implement the protocol each built-in uses.",["__eq__ and __hash__ together","__lt__ with a currency check","__add__ returns a new Money","__radd__ handles sum's 0"],"Store cents as integers; floats lose pennies."]});

P({id:"zp4",tp:"pyl",c:"pydeep.context",t:"A context manager that sets a value and always restores it",d:"M",pr:2,p:`Write <code>override(obj, name, value)</code>, a context manager that sets <code>obj.name = value</code> on entry and restores the old value on exit, even if an exception is raised inside the block. If the object itself didn't have the attribute before (not in <code>obj.__dict__</code>, even if its class has one), delete it from the object on exit. <code>with override(...) as v</code> gives <code>v</code> the new value. Use <code>contextlib.contextmanager</code> and <code>try/finally</code>.`,
sig:"override(obj, name, value)",
setup:R`class Config:
    debug = False
    def __init__(self):
        self.level = 1

def demo():
    c = Config()
    seen = []
    with override(c, "level", 5):
        seen.append(c.level)
    seen.append(c.level)
    try:
        with override(c, "level", 9):
            raise KeyError
    except KeyError:
        pass
    seen.append(c.level)
    with override(c, "extra", "x"):
        seen.append(c.extra)
    seen.append(hasattr(c, "extra"))
    return seen

def class_attr():
    c = Config()
    with override(c, "debug", True):
        inside = c.debug
    return [inside, c.debug, "debug" in c.__dict__]

def yielded():
    c = Config()
    with override(c, "level", 3) as v:
        pass
    return [v, c.level]`,
T:[["demo()","[5, 1, 1, 'x', False]"],["class_attr()","[True, False, False]"],["yielded()","[3, 1]"]],
h:["Remember whether the attribute was in obj.__dict__; restore or delete in finally."],
sol:R`from contextlib import contextmanager

_MISSING = object()

@contextmanager
def override(obj, name, value):
    old = obj.__dict__.get(name, _MISSING)
    setattr(obj, name, value)
    try:
        yield value
    finally:
        if old is _MISSING:
            delattr(obj, name)
        else:
            setattr(obj, name, old)`,
why:`try/finally inside a context manager is how files get closed, locks get released and test patches get undone, whatever goes wrong in the block.`,
w:["Setting and resetting by hand around the code.","Save the old state, yield, and restore in finally.",["Record the old value or a sentinel","Set the new value","yield inside try","Restore or delete in finally"],"Checking hasattr would see class attributes and leave an instance copy behind."]});

P({id:"zp5",tp:"pyl",c:"pydeep.gil",t:"Amdahl's law: how much can more cores help?",d:"E",pr:2,p:`If a fraction <code>p</code> of a program can run in parallel, the speedup on <code>n</code> workers is <code>1 / ((1 - p) + p / n)</code>. Write <code>speedup(p, n)</code> rounded to 2 decimals, and <code>workers_for(p, target)</code>: the smallest n that reaches the target speedup, or <code>None</code> if it can never be reached (with p &gt; 0 the speedup comes closer and closer to <code>1 / (1 - p)</code>, but never gets there; in Python <code>1 / (1 - 0.9)</code> comes out a little above 10, and a target of 10 still gives <code>None</code>). A target of 1 is reached by one worker, whatever p is. With the GIL, CPU-bound Python threads have p ≈ 0, which is why they don't speed up.`,
sig:"speedup(p, n)",st:R`def speedup(p, n):
    pass

def workers_for(p, target):
    pass`,
T:[["[speedup(0.9, n) for n in (1, 2, 4, 8, 1000)]","[1.0, 1.82, 3.08, 4.71, 9.91]"],["speedup(0.0, 16)","1.0"],["workers_for(0.9, 5)","9"],["workers_for(0.5, 2)","None"],["workers_for(0.95, 12)","29"]],
h:["One worker gives a speedup of 1. If target ≥ 1/(1-p) it is unreachable; otherwise count n up until the speedup reaches the target."],
sol:R`def _s(p, n):
    return 1 / ((1 - p) + p / n)

def speedup(p, n):
    return round(_s(p, n), 2)

def workers_for(p, target):
    if target <= 1:
        return 1
    if target * (1 - p) >= 1 - 1e-12:      # at or past the limit; the tiny margin is for rounding
        return None
    n = 1
    while _s(p, n) < target:
        n += 1
    return n`,
why:`The serial part dominates: with 90% parallel code you never get more than 10× however many cores you add. Interviewers ask this when you suggest "just add threads".`,
w:["Assuming n workers give n times the speed.","The serial fraction caps the speedup at 1 / (1 - p).",["Write the formula","Check the limit first","Increase n until the target is met"],"Without the limit check the loop never ends."]});

P({id:"zp6",tp:"pyl",c:"pydeep.threads",t:"Find a deadlock in a wait-for graph",d:"M",pr:2,p:`<code>holds</code> maps each thread to the locks it holds; <code>waits</code> maps a thread to the lock it is waiting for. Thread A waits for B if A wants a lock B holds. Write <code>deadlocked(holds, waits)</code> returning the sorted list of threads that are part of a cycle in this wait-for graph (empty if no deadlock).`,
sig:"deadlocked(holds, waits)",
T:[["deadlocked({'T1': ['a'], 'T2': ['b']}, {'T1': 'b', 'T2': 'a'})","['T1', 'T2']"],["deadlocked({'T1': ['a'], 'T2': ['b'], 'T3': ['c']}, {'T1': 'b', 'T2': 'c'})","[]"],["deadlocked({'A': ['x'], 'B': ['y'], 'C': ['z'], 'D': []}, {'A': 'y', 'B': 'z', 'C': 'x', 'D': 'x'})","['A', 'B', 'C']"]],
h:["Each thread waits for at most one other thread, so follow the chain and see if you return to a thread already on the current path."],
sol:R`def deadlocked(holds, waits):
    owner = {lock: t for t, locks in holds.items() for lock in locks}
    nxt = {t: owner.get(lock) for t, lock in waits.items()}
    in_cycle = set()
    for start in nxt:
        path, t = [], start
        while t is not None and t not in path:
            path.append(t)
            t = nxt.get(t)
        if t is not None:
            in_cycle.update(path[path.index(t):])
    return sorted(in_cycle)`,
why:`A deadlock is a cycle of threads each waiting for a lock the next one holds. Acquiring locks in one global order makes such a cycle impossible.`,
w:["Guessing from logs.","Build the wait-for graph and look for a cycle.",["Map each lock to its owner","Map each waiting thread to the owner it waits on","Follow chains and detect repeats","Collect threads on cycles"],"D waits on the cycle but is not part of it."]});

P({id:"zp7",tp:"pyl",c:"pydeep.async",t:"How long do requests take with a concurrency limit?",d:"M",pr:2,p:`With <code>asyncio.gather</code> and an <code>asyncio.Semaphore(limit)</code>, at most <code>limit</code> requests run at once and each new one starts as soon as a slot frees, in list order. Write <code>total_time(durations, limit)</code> returning when the last request finishes (0 if there are no requests), and <code>finish_times(durations, limit)</code> returning each request's finish time in input order.`,
sig:"total_time(durations, limit)",st:R`def finish_times(durations, limit):
    pass

def total_time(durations, limit):
    pass`,
T:[["finish_times([3, 1, 2, 4, 1], 2)","[3, 1, 3, 7, 4]"],["total_time([3, 1, 2, 4, 1], 2)","7"],["total_time([5, 5, 5], 10)","5"],["total_time([1, 1, 1, 1], 1)","4"],["total_time([], 3)","0"]],
h:["Keep a min-heap of the times slots become free; each request starts at heappop()."],
sol:R`import heapq

def finish_times(durations, limit):
    free = [0] * min(limit, len(durations))
    heapq.heapify(free)
    out = []
    for d in durations:
        start = heapq.heappop(free)
        out.append(start + d)
        heapq.heappush(free, start + d)
    return out

def total_time(durations, limit):
    return max(finish_times(durations, limit), default=0)`,
why:`Async code overlaps waiting, but a semaphore caps how much. Estimating the total time with a limit is how you pick a sensible concurrency for an API with rate limits.`,
w:["Assuming everything runs at once, or one at a time.","Simulate slots with a heap of free-at times.",["Heap with limit zeros","Pop the earliest free slot","Finish = start + duration","Push the slot back"],"With more slots than requests, don't create empty slots you never use."]});

P({id:"zp8",tp:"pyl",c:"pydeep.typing",t:"Check a value against a type hint at runtime",d:"H",pr:2,p:`Write <code>check(value, hint)</code> supporting: plain classes (<code>int, str, float, bool</code>), <code>list[X]</code>, <code>dict[K, V]</code>, <code>tuple[X, Y]</code> (fixed length), <code>X | None</code> / <code>Optional[X]</code> and <code>Union</code>. Return True or False. Note bool is a subclass of int: treat <code>check(True, int)</code> as False. Use <code>typing.get_origin</code> and <code>typing.get_args</code>.`,
sig:"check(value, hint)",
T:[["check([1, 2, 3], list[int])","True"],["check([1, 'a'], list[int])","False"],["check({'a': [1.5]}, dict[str, list[float]])","True"],["[check(None, int | None), check('x', Optional[int]), check(('a', 2), tuple[str, int]), check(True, int)]","[True, False, True, False]"]],
setup:R`from typing import Optional, Union`,
h:["Union and X | None have origin typing.Union or types.UnionType: any(check(value, a) for a in args)."],
sol:R`import types
import typing

def check(value, hint):
    origin, args = typing.get_origin(hint), typing.get_args(hint)
    if hint is None or hint is type(None):
        return value is None
    if origin in (typing.Union, types.UnionType):
        return any(check(value, a) for a in args)
    if origin is list:
        return isinstance(value, list) and all(check(v, args[0]) for v in value)
    if origin is dict:
        return isinstance(value, dict) and all(check(k, args[0]) and check(v, args[1]) for k, v in value.items())
    if origin is tuple:
        return isinstance(value, tuple) and len(value) == len(args) and all(check(v, a) for v, a in zip(value, args))
    if hint is int and isinstance(value, bool):
        return False
    return isinstance(value, hint)`,
why:`Type hints aren't enforced by Python; libraries like pydantic walk them at runtime exactly like this to validate API input.`,
w:["isinstance(value, list[int]), which raises TypeError.","Split a hint into origin and args and recurse.",["Handle None","Handle unions","Handle list, dict, tuple recursively","Fall back to isinstance"],"Optional[int] is Union[int, None]; NoneType appears in the args."]});

P({id:"zp9",tp:"pyl",c:"pydeep.pytest",t:"A mini parametrize: run a table of test cases",d:"E",pr:2,p:`Write <code>run_cases(fn, cases)</code>. Each case is <code>(case_id, args, expected)</code>; <code>expected</code> may be an exception class, meaning the call must raise it. Return the list of case ids that fail (wrong value, wrong exception, or no exception when one was expected).`,
sig:"run_cases(fn, cases)",
setup:R`def div(a, b):
    return a // b
CASES = [("simple", (7, 2), 3), ("neg", (-7, 2), -3), ("zero", (1, 0), ZeroDivisionError), ("wrong", (9, 3), 4), ("noraise", (4, 2), ValueError)]`,
T:[["run_cases(div, CASES)","['neg', 'wrong', 'noraise']"],["run_cases(len, [('a', ('abc',), 3), ('b', ([],), 0)])","[]"],["run_cases(int, [('bad', ('x',), ValueError), ('t', ('5',), 5)])","[]"]],
h:["isinstance(expected, type) and issubclass(expected, Exception) tells you it's an exception case."],
sol:R`def run_cases(fn, cases):
    failed = []
    for cid, args, expected in cases:
        is_exc = isinstance(expected, type) and issubclass(expected, Exception)
        try:
            got = fn(*args)
        except Exception as e:
            if not (is_exc and isinstance(e, expected)):
                failed.append(cid)
            continue
        if is_exc or got != expected:
            failed.append(cid)
    return failed`,
why:`Table-driven tests (pytest.mark.parametrize) make it cheap to add edge cases. Note -7 // 2 is -4 in Python: the test table catches that floor division rounds down.`,
w:["One test function per case.","Loop over (id, args, expected) and treat exception classes specially.",["Detect exception cases","Call inside try","Compare value or exception type","Collect failing ids"],"A call that returns normally when an exception was expected is a failure."]});

P({id:"zp10",tp:"pyl",c:"pydeep.memory",t:"Which objects need the cycle collector?",d:"M",pr:2,p:`CPython frees most objects as soon as their reference count drops to 0, but objects in a reference cycle never reach 0 and need the cycle collector. Given <code>refs</code> (object → list of objects it references), write <code>in_cycles(refs)</code> returning the sorted list of objects that are part of at least one cycle (including self-references). An object that isn't a key of <code>refs</code> references nothing.`,
sig:"in_cycles(refs)",
T:[["in_cycles({'a': ['b'], 'b': ['a'], 'c': ['a'], 'd': []})","['a', 'b']"],["in_cycles({'x': ['x'], 'y': ['x']})","['x']"],["in_cycles({'p': ['q'], 'q': ['r'], 'r': ['p', 's'], 's': ['t'], 't': []})","['p', 'q', 'r']"],["in_cycles({})","[]"]],
h:["An object is in a cycle if it can reach itself: run a DFS from each object's children."],
sol:R`def in_cycles(refs):
    def reaches(start):
        seen, stack = set(), list(refs.get(start, []))
        while stack:
            n = stack.pop()
            if n == start:
                return True
            if n not in seen:
                seen.add(n)
                stack.extend(refs.get(n, []))
        return False
    return sorted(o for o in refs if reaches(o))`,
why:`A parent that points to a child that points back to the parent (trees with parent links, callbacks capturing self) leaks until gc runs. weakref breaks such cycles.`,
w:["Assuming refcounting frees everything.","An object is in a cycle exactly when it can reach itself.",["DFS from the object's references","Return True on reaching the start","Collect matching objects"],"Start the DFS from the children, not the object, or every object 'reaches itself'."]});

P({id:"zp11",tp:"pyl",c:"pydeep.bytecode",t:"Read code as a tree: which functions does it call?",d:"M",pr:2,p:`Python compiles source to an AST before bytecode. Write <code>calls(src)</code> using the <code>ast</code> module that returns a sorted list of distinct names of called functions. For a method call like <code>obj.save()</code> use <code>"save"</code>. Ignore calls whose target is neither a name nor an attribute (e.g. <code>f()()</code>'s outer call).`,
sig:"calls(src)",
T:[["calls('x = len(items)\\nprint(sorted(x))')","['len', 'print', 'sorted']"],["calls('db.save(user)\\nuser.name.upper()')","['save', 'upper']"],["calls('a = 1 + 2')","[]"],["calls('def f():\\n    return g(h(1))\\nf()')","['f', 'g', 'h']"]],
h:["Walk with ast.walk; for ast.Call look at node.func: ast.Name → .id, ast.Attribute → .attr."],
sol:R`import ast

def calls(src):
    names = set()
    for node in ast.walk(ast.parse(src)):
        if isinstance(node, ast.Call):
            f = node.func
            if isinstance(f, ast.Name):
                names.add(f.id)
            elif isinstance(f, ast.Attribute):
                names.add(f.attr)
    return sorted(names)`,
why:`Linters, formatters, test coverage and type checkers all work on the AST. Knowing source → AST → bytecode → interpreter loop explains what "Python is compiled" really means.`,
w:["Regex for 'name('.","Parse into a tree and visit Call nodes.",["ast.parse","ast.walk","Inspect node.func","Collect and sort"],"A regex would also match 'def f(' and strings containing parentheses."]});

// ---------- lang ----------
P({id:"zp12",tp:"pyl",c:"lang.interpreter",t:"A tiny interpreter: let and print",d:"M",pr:2,p:`Write <code>run(program)</code> for a language with one statement per line: <code>let NAME = EXPR</code> and <code>print EXPR</code>. An EXPR is integers (also negative ones such as <code>-2</code>) and names, separated by <code>+</code>, <code>-</code> or <code>*</code>, evaluated left to right (no precedence), tokens separated by spaces. Return the list of printed values. Raise <code>NameError</code> for an unknown name. Blank lines are ignored.`,
setup:R`def error(f, *a):
    try:
        f(*a)
    except Exception as e:
        return type(e).__name__
    return "no error"`,
sig:"run(program)",
T:[["run('let x = 2\\nlet y = x * 5\\nprint y - 1\\nprint x + y + 3')","[9, 15]"],["run('print 2 + 3 * 4')","[20]"],["run('')","[]"],["run('let a = 1\\nlet a = a + a\\nlet a = a + a\\nprint a')","[4]"]],
h:["Evaluate tokens pairwise: value = apply(op, value, next operand)."],
sol:R`def run(program):
    env, out = {}, []

    def val(tok):
        if tok.lstrip("-").isdigit():
            return int(tok)
        if tok not in env:
            raise NameError(tok)
        return env[tok]

    def ev(tokens):
        v = val(tokens[0])
        for op, tok in zip(tokens[1::2], tokens[2::2]):
            b = val(tok)
            v = v + b if op == "+" else v - b if op == "-" else v * b
        return v

    for line in program.splitlines():
        t = line.split()
        if not t:
            continue
        if t[0] == "let":
            env[t[1]] = ev(t[3:])
        elif t[0] == "print":
            out.append(ev(t[1:]))
    return out`,
why:`Every interpreter has the same core: read a statement, evaluate expressions against an environment of names, perform the effect. Python's own loop does this over bytecode.`,
w:["Using eval().","Keep an environment dict; evaluate each line's expression with it.",["Split into lines and tokens","let: evaluate and store","print: evaluate and record","Look names up in env"],"Without precedence, 2 + 3 * 4 is 20, not 14."]});

P({id:"zp13",tp:"pyl",c:"lang.typing",t:"Infer the type of a literal",d:"M",pr:2,p:`Write <code>infer(value)</code> returning a type string like a type checker would: <code>int, float, str, bool, None</code>; lists as <code>list[T]</code> where T is the sorted <code>|</code>-union of element types (<code>list[Never]</code> if empty); dicts as <code>dict[K, V]</code> the same way (<code>dict[Never, Never]</code> if empty).`,
sig:"infer(value)",
T:[["infer([1, 2, 3])","'list[int]'"],["infer([1, 'a', None])","'list[None | int | str]'"],["infer({'a': [1.5], 'b': []})","'dict[str, list[Never] | list[float]]'"],["infer([])","'list[Never]'"],["infer(True)","'bool'"]],
h:["Recurse on each element and join the sorted set of results with ' | '."],
sol:R`def infer(value):
    if value is None:
        return "None"
    if isinstance(value, list):
        return "list[" + union(infer(v) for v in value) + "]"
    if isinstance(value, dict):
        return "dict[" + union(infer(k) for k in value) + ", " + union(infer(v) for v in value.values()) + "]"
    return type(value).__name__

def union(types):
    s = sorted(set(types))
    return " | ".join(s) if s else "Never"`,
why:`Static type checkers (mypy, TypeScript) infer types from literals the same way and then check every use. This is the difference between static and dynamic typing in practice.`,
w:["Returning type(value).__name__ for everything.","Infer element types recursively and union them.",["Base types by name","list: union of element types","dict: union of keys and of values","Empty → Never"],"Union of list[int] and list[Never] stays two different strings here; real checkers simplify further."]});

P({id:"zp14",tp:"pyl",c:"lang.paradigms",t:"Functional style: curry any function",d:"M",pr:2,p:`Write <code>curry(f, n)</code> that turns a function of <code>n</code> arguments into one you can call with any number of arguments at a time until it has <code>n</code>: <code>curry(add3, 3)(1)(2)(3) == curry(add3, 3)(1, 2)(3) == add3(1, 2, 3)</code>. Don't mutate shared state: each partial call returns a new function.`,
sig:"curry(f, n)",
setup:R`def add3(a, b, c):
    return a + b + c

def reuse():
    c = curry(add3, 3)
    inc = c(10)
    return [inc(1)(1), inc(2, 2), c(1, 1, 1)]`,
T:[["curry(add3, 3)(1)(2)(3)","6"],["reuse()","[12, 14, 3]"],["curry(lambda a, b: a * b, 2)(6)(7)","42"]],
h:["Return a function that collects args; when it has n, call f, otherwise return curry of the rest."],
sol:R`def curry(f, n):
    def take(*have):
        if len(have) >= n:
            return f(*have[:n])
        return lambda *more: take(*have, *more)
    return take`,
why:`Functional programming builds behaviour from small pure functions. Currying and partial application let you configure a function once (inc = add(10)) and reuse it.`,
w:["Storing arguments in a list on the function object, which leaks between calls.","Each call returns a new closure holding the arguments so far.",["Collect args in a closure","Call f once there are enough","Otherwise return a new closure"],"Mutable shared state makes inc(1) affect inc(2)."]});

P({id:"zp15",tp:"pyl",c:"lang.memory",t:"An arena (bump) allocator with alignment",d:"M",pr:2,p:`Write class <code>Arena(size)</code> with <code>alloc(n, align=8)</code> returning the offset of a new block (rounded up to a multiple of <code>align</code>) or <code>None</code> if it doesn't fit, <code>used()</code> (bytes up to the end of the last block) and <code>reset()</code> which frees everything at once. Arenas are how compilers and games allocate many short-lived objects quickly.`,
sig:"Arena",st:R`class Arena:
    pass`,
setup:R`def steps(size, reqs, reset_at=None):
    a = Arena(size)
    out = []
    for i, r in enumerate(reqs):
        if i == reset_at:
            a.reset()
        out.append(a.alloc(*r))
    return out + [a.used()]`,
T:[["steps(64, [(5,), (4, 4), (1,), (16, 16)])","[0, 8, 16, 32, 48]"],["steps(16, [(10,), (10,), (6, 2)])","[0, None, 10, 16]"],["steps(8, [(8,), (8,)], reset_at=1)","[0, 0, 8]"]],
h:["start = (top + align - 1) // align * align."],
sol:R`class Arena:
    def __init__(self, size):
        self.size, self.top = size, 0

    def alloc(self, n, align=8):
        start = (self.top + align - 1) // align * align
        if start + n > self.size:
            return None
        self.top = start + n
        return start

    def used(self):
        return self.top

    def reset(self):
        self.top = 0`,
why:`Stack and arena allocation are just "move a pointer"; general heap allocation needs free lists and can fragment. Alignment exists because CPUs read aligned data faster (or only aligned data).`,
w:["A free list for every allocation.","Keep one top pointer and round it up to the alignment.",["Round up the start","Check it fits","Advance top","reset sets top to 0"],"Forgetting the alignment padding when checking whether it fits."]});

P({id:"zp16",tp:"pyl",c:"lang.gc",t:"Reference counting: what gets freed, and what leaks?",d:"M",pr:2,p:`Simulate reference counting. <code>refs</code> maps each object to the objects it points to; <code>roots</code> is the set of objects held by variables. Write <code>refcount_free(refs, roots, drop)</code>: the variables holding the objects in <code>drop</code> go away. Free objects whose count reaches 0, then decrement what they pointed to, and so on. Return <code>(freed, leaked)</code> as sorted lists, where leaked are objects no longer reachable from any root but not freed (because of cycles). An object that nothing points to from the start is freed, too.`,
sig:"refcount_free(refs, roots, drop)",
T:[["refcount_free({'a': ['b'], 'b': ['c'], 'c': []}, {'a'}, {'a'})","(['a', 'b', 'c'], [])"],["refcount_free({'a': ['b'], 'b': ['a'], 'r': ['x'], 'x': []}, {'a', 'r'}, {'a'})","([], ['a', 'b'])"],["refcount_free({'p': ['q'], 'q': ['p', 'z'], 'z': [], 'k': ['z']}, {'p', 'k'}, {'p'})","([], ['p', 'q'])"]],
h:["Initial count = number of roots holding it + number of references to it. Use a worklist of objects at 0."],
sol:R`def refcount_free(refs, roots, drop):
    count = {o: (1 if o in roots else 0) for o in refs}
    for targets in refs.values():
        for t in targets:
            count[t] += 1
    for o in drop:
        count[o] -= 1
    freed, work = set(), [o for o in refs if count[o] == 0]
    while work:
        o = work.pop()
        if o in freed:
            continue
        freed.add(o)
        for t in refs[o]:
            count[t] -= 1
            if count[t] == 0:
                work.append(t)
    alive_roots = roots - set(drop)
    reach, stack = set(), list(alive_roots)
    while stack:
        o = stack.pop()
        if o not in reach:
            reach.add(o)
            stack.extend(refs[o])
    leaked = [o for o in refs if o not in freed and o not in reach]
    return sorted(freed), sorted(leaked)`,
why:`Refcounting frees memory immediately and predictably but can't free cycles; tracing collectors (mark and sweep) can. CPython uses both; Swift uses refcounting with weak references.`,
w:["Freeing only the dropped object.","Freeing cascades: each freed object decrements its children.",["Compute starting counts","Decrement for dropped roots","Cascade frees with a worklist","Unreachable but unfreed = leaked"],"In a cycle the counts never reach 0, so nothing in it is freed."]});

P({id:"zp17",tp:"pyl",c:"lang.c",t:"C strings in raw memory: strlen and strcpy",d:"M",pr:2,p:`In C a string is bytes ending in a 0 byte, and a pointer is just an index into memory. With <code>mem</code> a <code>bytearray</code>, write <code>c_strlen(mem, p)</code> (bytes before the first 0 starting at p), <code>c_strcpy(mem, dst, src)</code> (copy bytes including the terminating 0, return dst) and <code>c_str(mem, p)</code> returning the Python <code>str</code> (ASCII) at p.`,
sig:"c_strlen(mem, p)",st:R`def c_strlen(mem, p):
    pass

def c_strcpy(mem, dst, src):
    pass

def c_str(mem, p):
    pass`,
setup:R`def memory():
    m = bytearray(32)
    m[0:6] = b"hello\x00"
    m[8:12] = b"abc\x00"
    return m

def copy(dst, src):
    m = memory()
    r = c_strcpy(m, dst, src)
    return [c_str(m, dst), m[dst + c_strlen(m, src)], r]

def overwrite():
    m = memory()
    c_strcpy(m, 0, 8)
    return c_str(m, 0) + "|" + c_str(m, 4)`,
T:[["[c_strlen(memory(), 0), c_strlen(memory(), 8), c_strlen(memory(), 2)]","[5, 3, 3]"],["copy(16, 0)","['hello', 0, 16]"],["overwrite()","'abc|o'"]],
h:["Walk forward from p until mem[i] == 0."],
sol:R`def c_strlen(mem, p):
    n = 0
    while mem[p + n] != 0:
        n += 1
    return n

def c_strcpy(mem, dst, src):
    i = 0
    while True:
        mem[dst + i] = mem[src + i]
        if mem[src + i] == 0:
            return dst
        i += 1

def c_str(mem, p):
    return bytes(mem[p:p + c_strlen(mem, p)]).decode("ascii")`,
why:`strlen is O(n) and strcpy doesn't know the destination size: that's why C string handling is a classic source of buffer overflows, and why newer languages store the length.`,
w:["Treating C strings like Python strings.","Memory is bytes; a string is everything up to the first zero.",["Scan for the 0","Copy byte by byte including the 0","Decode the slice"],"Copying 'abc' over 'hello' leaves 'o' after the new terminator: old bytes don't disappear."]});

P({id:"zp18",tp:"pyl",c:"lang.go",t:"A Go-style buffered channel",d:"M",pr:2,p:`Write class <code>Channel(cap)</code> modelling a buffered Go channel without real blocking: <code>send(x)</code> returns True if buffered, <code>"blocked"</code> if the buffer is full, and raises <code>RuntimeError</code> if the channel is closed; <code>recv()</code> returns <code>(value, True)</code>, or <code>(None, "blocked")</code> if empty and open, or <code>(None, False)</code> if empty and closed (Go's zero value and ok=false); <code>close()</code>.`,
sig:"Channel",st:R`class Channel:
    pass`,
setup:R`def demo():
    ch = Channel(2)
    log = [ch.send(1), ch.send(2), ch.send(3), ch.recv()]
    ch.close()
    log += [ch.recv(), ch.recv()]
    try:
        ch.send(4)
    except RuntimeError:
        log.append("panic")
    return log

def one():
    ch = Channel(1)
    return [ch.recv(), ch.send("a"), ch.recv()]`,
T:[["demo()","[True, True, 'blocked', (1, True), (2, True), (None, False), 'panic']"],["one()","[(None, 'blocked'), True, ('a', True)]"],["Channel(0).send(1)","'blocked'"]],
h:["Use collections.deque for the buffer and a closed flag."],
sol:R`from collections import deque

class Channel:
    def __init__(self, cap):
        self.cap, self.buf, self.closed = cap, deque(), False

    def send(self, x):
        if self.closed:
            raise RuntimeError("send on closed channel")
        if len(self.buf) >= self.cap:
            return "blocked"
        self.buf.append(x)
        return True

    def recv(self):
        if self.buf:
            return self.buf.popleft(), True
        return (None, False) if self.closed else (None, "blocked")

    def close(self):
        self.closed = True`,
why:`Go's concurrency is built on channels: senders block when the buffer is full, receivers block when it's empty, and a closed channel still drains its buffer before reporting ok=false.`,
w:["Treating a channel like a plain list.","A bounded FIFO buffer plus a closed flag gives Go's rules.",["deque buffer","send checks closed and capacity","recv drains before reporting closed","close sets the flag"],"Receiving from a closed channel must still return buffered values first."]});

P({id:"zp19",tp:"pyl",c:"lang.rust",t:"Rust's Result: map, and_then and unwrap_or",d:"M",pr:2,p:`Write classes <code>Ok(value)</code> and <code>Err(error)</code>, both with <code>map(f)</code> (apply f to an Ok value, leave Err unchanged), <code>and_then(f)</code> (f returns a Result; Err passes through), <code>unwrap_or(default)</code> and <code>is_ok()</code>, plus equality and a repr like <code>Ok(3)</code> / <code>Err('bad')</code>. Errors are values you must handle, not exceptions.`,
sig:"Ok",st:R`class Ok:
    pass

class Err:
    pass`,
setup:R`def parse(s):
    return Ok(int(s)) if s.strip().lstrip("-").isdigit() else Err("not a number: " + s)
def positive(n):
    return Ok(n) if n > 0 else Err("not positive")`,
T:[["[repr(parse('21').map(lambda x: x * 2)), repr(parse('x').map(lambda x: x * 2))]","['Ok(42)', \"Err('not a number: x')\"]"],["[parse('5').and_then(positive) == Ok(5), repr(parse('-5').and_then(positive)), parse('a').and_then(positive).unwrap_or(0)]","[True, \"Err('not positive')\", 0]"],["[Ok(1).is_ok(), Err(1).is_ok(), Ok(1) == Err(1)]","[True, False, False]"]],
h:["Err.map returns self; Ok.and_then returns f(self.value)."],
sol:R`class Ok:
    def __init__(self, value):
        self.value = value
    def map(self, f):
        return Ok(f(self.value))
    def and_then(self, f):
        return f(self.value)
    def unwrap_or(self, default):
        return self.value
    def is_ok(self):
        return True
    def __eq__(self, other):
        return isinstance(other, Ok) and other.value == self.value
    def __repr__(self):
        return f"Ok({self.value!r})"

class Err:
    def __init__(self, error):
        self.error = error
    def map(self, f):
        return self
    def and_then(self, f):
        return self
    def unwrap_or(self, default):
        return default
    def is_ok(self):
        return False
    def __eq__(self, other):
        return isinstance(other, Err) and other.error == self.error
    def __repr__(self):
        return f"Err({self.error!r})"`,
why:`Rust (and Go, Swift, Kotlin) make failure part of the return type, so the compiler forces you to handle it. Chaining with and_then reads top to bottom with no try/except.`,
w:["Raising and catching exceptions everywhere.","Two small classes with the same interface; Err short-circuits every step.",["Ok applies functions","Err ignores them","and_then flattens nested Results","unwrap_or gives a fallback"],"Ok.map must wrap the result again; and_then must not."]});

P({id:"zp20",tp:"pyl",c:"lang.wasm",t:"Run a tiny WebAssembly-style stack program",d:"M",pr:1,p:`WebAssembly is a stack machine with 32-bit integers. Write <code>run_wasm(code, args)</code> where <code>code</code> is a list of instructions: <code>("i32.const", n)</code>, <code>("local.get", i)</code>, <code>("local.set", i)</code>, <code>("i32.add",)</code>, <code>("i32.sub",)</code>, <code>("i32.mul",)</code>. Locals start as the args list (extended with zeros up to 4 slots). Results wrap to signed 32-bit like WASM. Return the value on top of the stack at the end (or None if empty).`,
sig:"run_wasm(code, args)",
setup:R`SQUARE_PLUS_ONE = [("local.get", 0), ("local.get", 0), ("i32.mul",), ("i32.const", 1), ("i32.add",)]
SWAP_SUB = [("local.get", 0), ("local.set", 2), ("local.get", 1), ("local.get", 2), ("i32.sub",)]`,
T:[["run_wasm(SQUARE_PLUS_ONE, [7])","50"],["run_wasm(SWAP_SUB, [3, 10])","7"],["run_wasm([('i32.const', 2147483647), ('i32.const', 1), ('i32.add',)], [])","-2147483648"],["run_wasm([('i32.const', 65536), ('i32.const', 65536), ('i32.mul',)], [])","0"],["run_wasm([], [1])","None"]],
h:["Wrap: x = (x + 2**31) % 2**32 - 2**31."],
sol:R`def wrap(x):
    return (x + 2**31) % 2**32 - 2**31

def run_wasm(code, args):
    locals_ = list(args) + [0] * max(0, 4 - len(args))
    stack = []
    for ins in code:
        op = ins[0]
        if op == "i32.const":
            stack.append(wrap(ins[1]))
        elif op == "local.get":
            stack.append(locals_[ins[1]])
        elif op == "local.set":
            locals_[ins[1]] = stack.pop()
        else:
            b, a = stack.pop(), stack.pop()
            r = a + b if op == "i32.add" else a - b if op == "i32.sub" else a * b
            stack.append(wrap(r))
    return stack[-1] if stack else None`,
why:`WASM bytecode is designed to be validated and compiled quickly by browsers. Its integers overflow like C's, unlike Python's arbitrary-size ints: 2³¹ − 1 + 1 wraps to −2³¹.`,
w:["Python ints that never overflow.","A stack machine plus a wrap to signed 32 bits after every operation.",["Locals from args","Push constants and locals","Pop two for arithmetic","Wrap every result"],"Pop order: the second pop is the left operand."]});

P({id:"zp21",tp:"pyl",c:"lang.wasm",t:"LEB128: the variable-length integers in .wasm files",d:"M",pr:2,p:`WASM binaries store integers in unsigned LEB128: 7 bits per byte, least significant group first, high bit set on every byte except the last. Write <code>leb_encode(n)</code> returning <code>bytes</code> and <code>leb_decode(data)</code> returning <code>(value, bytes_used)</code>.`,
sig:"leb_encode(n)",st:R`def leb_encode(n):
    pass

def leb_decode(data):
    pass`,
T:[["list(leb_encode(624485))","[229, 142, 38]"],["[list(leb_encode(0)), list(leb_encode(127)), list(leb_encode(128))]","[[0], [127], [128, 1]]"],["leb_decode(bytes([229, 142, 38, 99]))","(624485, 3)"],["all(leb_decode(leb_encode(n))[0] == n for n in (1, 300, 2**32, 10**12))","True"]],
h:["Encode: take n & 0x7F, shift n >>= 7, set 0x80 if more remains."],
sol:R`def leb_encode(n):
    out = bytearray()
    while True:
        b = n & 0x7F
        n >>= 7
        if n:
            out.append(b | 0x80)
        else:
            out.append(b)
            return bytes(out)

def leb_decode(data):
    value = shift = 0
    for i, b in enumerate(data):
        value |= (b & 0x7F) << shift
        shift += 7
        if not b & 0x80:
            return value, i + 1
    raise ValueError("truncated")`,
why:`Small numbers take one byte, so binaries stay compact. The same encoding appears in Protocol Buffers (varints), DWARF debug info and Android's DEX files.`,
w:["Always using 4 bytes.","7 data bits per byte, continuation bit on top.",["Mask the low 7 bits","Shift right by 7","Set the high bit if more follows","Decode by shifting groups back"],"0 still needs one byte: 0x00."]});

P({id:"zp22",tp:"pyl",c:"lang.jvm",t:"Java's String.hashCode in Python",d:"E",pr:1,p:`Java computes <code>s[0]*31^(n-1) + s[1]*31^(n-2) + … + s[n-1]</code> using 32-bit signed arithmetic that wraps on overflow. Write <code>java_hash(s)</code> using character codes (<code>ord</code>) and return the same signed 32-bit int Java would.`,
sig:"java_hash(s)",
T:[["java_hash('a')","97"],["java_hash('hello')","99162322"],["java_hash('polygenelubricants')","-2147483648"],["java_hash('')","0"],["java_hash('Aa') == java_hash('BB')","True"]],
h:["h = (31 * h + ord(c)) & 0xFFFFFFFF each step; convert to signed at the end."],
sol:R`def java_hash(s):
    h = 0
    for c in s:
        h = (31 * h + ord(c)) & 0xFFFFFFFF
    return h - 2**32 if h >= 2**31 else h`,
why:`HashMap uses hashCode to pick a bucket. Collisions like "Aa" and "BB" are easy to construct, which is why Java 8 turns long bucket chains into balanced trees.`,
w:["Python's hash(), which is randomised per process.","Horner's rule with a 32-bit mask, then reinterpret as signed.",["h = 31*h + code","Mask to 32 bits","Convert to signed"],"Without the mask the value grows without bound and never matches Java."]});

P({id:"zp23",tp:"pyl",c:"lang.jvm",t:"Compile an expression to JVM stack bytecode",d:"H",pr:2,p:`Write <code>compile_expr(src)</code> for expressions with integer constants, single-letter variables, <code>+ - * /</code> and parentheses (tokens separated by spaces). Return JVM-style instructions: <code>"iconst N"</code>, <code>"iload X"</code>, <code>"iadd"</code>, <code>"isub"</code>, <code>"imul"</code>, <code>"idiv"</code>, in the order a stack machine would run them (postfix), respecting precedence and left associativity.`,
sig:"compile_expr(src)",
T:[["compile_expr('a + b * 2')","['iload a', 'iload b', 'iconst 2', 'imul', 'iadd']"],["compile_expr('( a + b ) * 2')","['iload a', 'iload b', 'iadd', 'iconst 2', 'imul']"],["compile_expr('8 - 3 - 2')","['iconst 8', 'iconst 3', 'isub', 'iconst 2', 'isub']"],["compile_expr('x')","['iload x']"]],
h:["Shunting-yard: pop operators of higher or equal precedence before pushing a new one."],
sol:R`PREC = {"+": 1, "-": 1, "*": 2, "/": 2}
OPS = {"+": "iadd", "-": "isub", "*": "imul", "/": "idiv"}

def compile_expr(src):
    out, ops = [], []
    for t in src.split():
        if t.isdigit():
            out.append("iconst " + t)
        elif t.isalpha():
            out.append("iload " + t)
        elif t == "(":
            ops.append(t)
        elif t == ")":
            while ops[-1] != "(":
                out.append(OPS[ops.pop()])
            ops.pop()
        else:
            while ops and ops[-1] != "(" and PREC[ops[-1]] >= PREC[t]:
                out.append(OPS[ops.pop()])
            ops.append(t)
    while ops:
        out.append(OPS[ops.pop()])
    return out`,
why:`javac turns expressions into exactly this kind of stack bytecode; the JIT later compiles hot bytecode to machine code. The same postfix order drives Python's bytecode.`,
w:["Emitting operators in source order.","Shunting-yard converts infix to postfix, which is stack-machine order.",["Operands go straight out","Operators wait on a stack by precedence","Parentheses group","Flush the stack at the end"],"Using > instead of >= makes 8 - 3 - 2 right-associative (= 7)."]});
