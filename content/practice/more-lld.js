// More runnable low-level design practice: one or two small classes per lesson, driven by tests.

P({id:"zl1",tp:"lld",c:"lld.uml",t:"Read a class diagram written as text",d:"E",pr:1,p:`Class diagrams are often written as text (Mermaid, PlantUML). Write <code>relations(lines)</code> for lines like <code>Car --|&gt; Vehicle</code> (inheritance), <code>Car *-- Engine</code> (composition: Car owns Engine), <code>Car o-- Driver</code> (aggregation) and <code>Car ..&gt; Map</code> (dependency). Return a dict: class → <code>{"extends": [...], "owns": [...], "has": [...], "uses": [...]}</code> with sorted lists, only for classes on the left of a line.`,
sig:"relations(lines)",
T:[["relations(['Car --|> Vehicle', 'Car *-- Engine', 'Car o-- Driver', 'Car ..> Map', 'Car *-- Wheel'])","{'Car': {'extends': ['Vehicle'], 'owns': ['Engine', 'Wheel'], 'has': ['Driver'], 'uses': ['Map']}}"],["relations(['Truck --|> Vehicle'])['Truck']['owns']","[]"],["relations([])","{}"]],
h:["Split each line into three tokens and map the arrow to a key."],
sol:R`ARROWS = {"--|>": "extends", "*--": "owns", "o--": "has", "..>": "uses"}

def relations(lines):
    out = {}
    for line in lines:
        left, arrow, right = line.split()
        rec = out.setdefault(left, {k: [] for k in ARROWS.values()})
        rec[ARROWS[arrow]].append(right)
    for rec in out.values():
        for k in rec:
            rec[k].sort()
    return out`,
why:`In an LLD interview you'll sketch classes and arrows before code. Knowing the difference between "is a" (inheritance), "owns" (composition: the part dies with the whole) and "uses" is what the diagram communicates.`,
w:["Drawing boxes without saying what the arrows mean.","Each arrow type is a different relationship; record them separately.",["Split the line","Look up the arrow","Append to the right list","Sort"],"Composition and aggregation look alike; composition means the owner creates and destroys the part."]});

P({id:"zl2",tp:"lld",c:"lld.uml",t:"Generate a class box from a dataclass",d:"M",pr:2,p:`Write <code>describe(cls)</code> for a dataclass returning <code>(name, bases, fields, methods)</code>: <code>bases</code> is the list of direct base class names other than <code>object</code>; <code>fields</code> is a list of <code>"name: type"</code> strings in declaration order (use <code>dataclasses.fields</code> and the type's <code>__name__</code>); <code>methods</code> is the sorted list of public methods defined in the class body itself (no leading underscore).`,
sig:"describe(cls)",
setup:R`from dataclasses import dataclass

@dataclass
class Item:
    sku: str
    price: int
    def total(self, qty): return self.price * qty

@dataclass
class Book(Item):
    author: str
    pages: int
    def summary(self): return self.sku
    def is_long(self): return self.pages > 400
    def _secret(self): pass`,
T:[["describe(Book)[1]","['Item']"],["len(describe(Book)[2])","4"],["describe(Item)","('Item', [], ['sku: str', 'price: int'], ['total'])"],["describe(Book)","('Book', ['Item'], ['sku: str', 'price: int', 'author: str', 'pages: int'], ['is_long', 'summary'])"]],
h:["cls.__dict__ holds only what the class body defines; check callable(v) and not k.startswith('_')."],
sol:R`import dataclasses

def describe(cls):
    bases = [b.__name__ for b in cls.__bases__ if b is not object]
    fields = [f"{f.name}: {f.type.__name__ if isinstance(f.type, type) else f.type}" for f in dataclasses.fields(cls)]
    methods = sorted(k for k, v in cls.__dict__.items() if callable(v) and not k.startswith("_"))
    return cls.__name__, bases, fields, methods`,
why:`A class box is name, attributes and operations. Generating one from code shows the mapping both ways: a diagram is a summary of the classes you will write.`,
w:["Listing everything dir() returns.","Use dataclass fields for attributes and the class's own __dict__ for its methods.",["Collect base names","Format fields with types","Filter the class body for public callables"],"dir(cls) includes inherited methods, so Book would list total too."]});

P({id:"zl3",tp:"lld",c:"lld.composition",t:"A text pipeline built from small steps",d:"E",pr:2,p:`Instead of a class hierarchy (<code>LowerTrimmedCensoredText</code>…), compose small objects. Write classes <code>Trim</code>, <code>Lower</code>, <code>Censor(words)</code> (replace each banned whole word with asterisks of the same length, case-insensitive) each with <code>apply(text)</code>, and <code>Pipeline(steps)</code> with <code>run(text)</code> applying them in order and <code>add(step)</code> returning the pipeline so calls chain.`,
sig:"Pipeline",st:R`class Trim:
    pass

class Lower:
    pass

class Censor:
    pass

class Pipeline:
    pass`,
T:[["Pipeline([Trim(), Lower()]).run('  Hello World ')","'hello world'"],["Pipeline([Trim(), Censor(['darn'])]).add(Lower()).run(' Darn it, DARN ')","'**** it, ****'"],["Pipeline([]).run(' x ')","' x '"]],
h:["Censor: re.sub(r'\\b(word)\\b', lambda m: '*' * len(m.group()), text, flags=re.I)."],
sol:R`import re

class Trim:
    def apply(self, text):
        return text.strip()

class Lower:
    def apply(self, text):
        return text.lower()

class Censor:
    def __init__(self, words):
        self.pattern = re.compile(r"\b(" + "|".join(map(re.escape, words)) + r")\b", re.I)
    def apply(self, text):
        return self.pattern.sub(lambda m: "*" * len(m.group()), text)

class Pipeline:
    def __init__(self, steps):
        self.steps = list(steps)
    def add(self, step):
        self.steps.append(step)
        return self
    def run(self, text):
        for s in self.steps:
            text = s.apply(text)
        return text`,
why:`Composition lets you combine behaviours in any order at runtime; inheritance would need a subclass for every combination.`,
w:["A subclass per combination of features.","Each step has one method; the pipeline holds a list of steps.",["Write each step class","Pipeline stores steps","run folds text through them","add returns self"],"Order matters: censoring before lowercasing must be case-insensitive."]});

P({id:"zl4",tp:"lld",c:"lld.strategy",t:"Route planner with pluggable strategies",d:"E",pr:2,p:`Routes are dicts with <code>name, minutes, km, turns, toll</code>. Write strategy classes <code>Fastest</code>, <code>Shortest</code>, <code>Simplest</code> (fewest turns, then fastest) and <code>NoTolls(inner)</code> (filters out toll routes, then delegates to another strategy), each with <code>choose(routes)</code> returning a route name (or None). Write <code>Planner(strategy)</code> with <code>plan(routes)</code> and <code>set_strategy(s)</code>.`,
sig:"Planner",st:R`class Fastest:
    pass

class Shortest:
    pass

class Simplest:
    pass

class NoTolls:
    pass

class Planner:
    pass`,
setup:R`ROUTES = [
    {"name": "highway", "minutes": 25, "km": 30, "turns": 4, "toll": True},
    {"name": "city", "minutes": 40, "km": 18, "turns": 15, "toll": False},
    {"name": "ring", "minutes": 32, "km": 26, "turns": 4, "toll": False},
]
def all_plans():
    p = Planner(Fastest())
    out = [p.plan(ROUTES)]
    for s in (Shortest(), Simplest(), NoTolls(Fastest())):
        p.set_strategy(s)
        out.append(p.plan(ROUTES))
    return out`,
T:[["all_plans()","['highway', 'city', 'highway', 'ring']"],["Planner(NoTolls(Shortest())).plan(ROUTES)","'city'"],["Planner(NoTolls(Fastest())).plan(ROUTES[:1])","None"]],
h:["Each strategy is min(routes, key=...); NoTolls filters then calls inner.choose."],
sol:R`class Fastest:
    def choose(self, routes):
        return min(routes, key=lambda r: r["minutes"])["name"] if routes else None

class Shortest:
    def choose(self, routes):
        return min(routes, key=lambda r: r["km"])["name"] if routes else None

class Simplest:
    def choose(self, routes):
        return min(routes, key=lambda r: (r["turns"], r["minutes"]))["name"] if routes else None

class NoTolls:
    def __init__(self, inner):
        self.inner = inner
    def choose(self, routes):
        return self.inner.choose([r for r in routes if not r["toll"]])

class Planner:
    def __init__(self, strategy):
        self.strategy = strategy
    def set_strategy(self, s):
        self.strategy = s
    def plan(self, routes):
        return self.strategy.choose(routes)`,
why:`Strategy swaps an algorithm without touching the code that uses it. NoTolls shows strategies can wrap other strategies too.`,
w:["if/elif on a mode string inside the planner.","Each choice rule is an object with choose(); the planner just delegates.",["One class per rule","Filter-then-delegate wrapper","Planner holds and swaps a strategy"],"Handle an empty list after filtering."]});

P({id:"zl5",tp:"lld",c:"lld.observer",t:"Price alerts with unsubscribe",d:"M",pr:2,p:`Write <code>Ticker</code> with <code>subscribe(symbol, callback)</code> returning a function that unsubscribes, and <code>update(symbol, price)</code> that calls every callback for that symbol with <code>(symbol, old, new)</code> only if the price changed (no call for the first price, which has no old value). Write <code>Alert(limit)</code>, a callable that records <code>(symbol, new)</code> in <code>self.hits</code> when the price crosses the limit in either direction. A price equal to the limit counts as above it.`,
sig:"Ticker",st:R`class Ticker:
    pass

class Alert:
    pass`,
setup:R`def scenario():
    t = Ticker()
    a, log = Alert(100), []
    t.subscribe("ACME", a)
    stop = t.subscribe("ACME", lambda s, o, n: log.append((o, n)))
    for p in (95, 99, 101, 101, 98):
        t.update("ACME", p)
    stop()
    t.update("ACME", 120)
    t.update("OTHER", 5)
    return a.hits, log`,
T:[["(lambda t, a: (t.subscribe('Z', a), t.update('Z', 50), t.update('Z', 150), t.update('Z', 160), a.hits)[-1])(Ticker(), Alert(100))","[('Z', 150)]"],["scenario()","([('ACME', 101), ('ACME', 98), ('ACME', 120)], [(95, 99), (99, 101), (101, 98)])"],["Ticker().update('X', 1)","None"]],
h:["Store callbacks in a dict of lists; the unsubscribe closure removes its callback."],
sol:R`class Ticker:
    def __init__(self):
        self.subs, self.prices = {}, {}
    def subscribe(self, symbol, cb):
        self.subs.setdefault(symbol, []).append(cb)
        return lambda: self.subs[symbol].remove(cb)
    def update(self, symbol, price):
        old = self.prices.get(symbol)
        self.prices[symbol] = price
        if old is None or old == price:
            return None
        for cb in list(self.subs.get(symbol, [])):
            cb(symbol, old, price)

class Alert:
    def __init__(self, limit):
        self.limit, self.hits = limit, []
    def __call__(self, symbol, old, new):
        if (old < self.limit) != (new < self.limit):
            self.hits.append((symbol, new))`,
why:`The ticker doesn't know who's listening, so new kinds of listeners need no changes to it. Returning an unsubscribe function avoids leaks from listeners that never detach.`,
w:["The ticker calling alert and logger code directly.","Keep a list of callbacks per topic and notify them on change.",["subscribe appends and returns a remover","update tracks old prices","Notify only on change","Alert checks for a crossing"],"Iterate over a copy of the list: a callback may unsubscribe while being notified."]});

P({id:"zl6",tp:"lld",c:"lld.decorator",t:"Stack encoding decorators around a data store",d:"M",pr:2,p:`<code>Store</code> has <code>write(data)</code> and <code>read()</code> and keeps <code>self.raw</code>. Write decorators with the same interface that wrap any store: <code>Base64(store)</code> encodes on write and decodes on read (UTF-8 text); <code>Reverse(store)</code> reverses the text. <code>Base64(Reverse(Store()))</code> must read back the original text while the innermost store holds the transformed text (always a <code>str</code>, not <code>bytes</code>).`,
sig:"Base64",st:R`class Store:
    def __init__(self):
        self.raw = None
    def write(self, data):
        self.raw = data
    def read(self):
        return self.raw

class Base64:
    pass

class Reverse:
    pass`,
setup:R`def roundtrip(make, text):
    inner = Store()
    s = make(inner)
    s.write(text)
    return s.read(), inner.raw`,
T:[["roundtrip(lambda s: Base64(Reverse(s)), 'hello')","('hello', '=8GbsVGa')"],["roundtrip(lambda s: Reverse(Base64(s)), 'hello')","('hello', 'b2xsZWg=')"],["roundtrip(lambda s: Reverse(Reverse(s)), 'abc')","('abc', 'abc')"]],
h:["Each decorator holds an inner store and transforms data on the way in and the way out."],
sol:R`import base64

class Store:
    def __init__(self):
        self.raw = None
    def write(self, data):
        self.raw = data
    def read(self):
        return self.raw

class Base64:
    def __init__(self, inner):
        self.inner = inner
    def write(self, data):
        self.inner.write(base64.b64encode(data.encode()).decode())
    def read(self):
        return base64.b64decode(self.inner.read()).decode()

class Reverse:
    def __init__(self, inner):
        self.inner = inner
    def write(self, data):
        self.inner.write(data[::-1])
    def read(self):
        return self.inner.read()[::-1]`,
why:`Decorators add behaviour (compression, encryption, logging) by wrapping, and can be stacked in any order. Java's InputStream classes are built this way.`,
w:["A store class with flags for every encoding.","Wrap a store in another object with the same interface.",["Hold the inner store","Transform on write","Undo on read","Stack them"],"The order of wrapping decides what is stored, but a correct stack always reads back the original."]});

P({id:"zl7",tp:"lld",c:"lld.state",t:"A document workflow with roles",d:"M",pr:2,p:`A document moves <code>draft → review → published</code>, and <code>review → draft</code> on rejection; <code>published → archived</code>. Write <code>Document</code> with <code>state</code> and <code>act(action, role)</code> for actions <code>submit</code> (author: draft→review), <code>approve</code> (editor: review→published), <code>reject</code> (editor: review→draft), <code>archive</code> (admin: published→archived). Return the new state, or raise <code>PermissionError</code> for the wrong role and <code>ValueError</code> for an action not allowed in this state (check the state first).`,
sig:"Document",st:R`class Document:
    pass`,
setup:R`def play(steps):
    d, out = Document(), []
    for action, role in steps:
        try:
            out.append(d.act(action, role))
        except PermissionError:
            out.append("forbidden")
        except ValueError:
            out.append("invalid")
    return out`,
T:[["play([('submit', 'author'), ('approve', 'author'), ('reject', 'editor'), ('submit', 'author'), ('approve', 'editor'), ('archive', 'admin')])","['review', 'forbidden', 'draft', 'review', 'published', 'archived']"],["play([('approve', 'editor')])","['invalid']"],["Document().state","'draft'"]],
h:["One table: (state, action) → (role, next_state)."],
sol:R`RULES = {
    ("draft", "submit"): ("author", "review"),
    ("review", "approve"): ("editor", "published"),
    ("review", "reject"): ("editor", "draft"),
    ("published", "archive"): ("admin", "archived"),
}

class Document:
    def __init__(self):
        self.state = "draft"
    def act(self, action, role):
        rule = RULES.get((self.state, action))
        if rule is None:
            raise ValueError(f"cannot {action} from {self.state}")
        need, nxt = rule
        if role != need:
            raise PermissionError(f"{action} needs {need}")
        self.state = nxt
        return nxt`,
why:`A transition table makes every legal move visible in one place and every illegal one an error, instead of booleans like is_submitted and is_approved that can contradict each other.`,
w:["Flags and nested ifs.","A table keyed by (state, action) gives the required role and next state.",["Write the table","Look up the transition","Check the role","Move to the next state"],"Check the state before the role, as the spec says."]});

P({id:"zl8",tp:"lld",c:"lld.adapter",t:"Adapt three different sensor APIs",d:"E",pr:2,p:`Your app wants <code>reading()</code> returning Celsius rounded to 1 decimal. Write adapters for three vendors: <code>FahrenheitAdapter(sensor)</code> wraps an object with <code>get_temp_f()</code>; <code>KelvinAdapter(sensor)</code> wraps an object with a <code>kelvin</code> attribute; <code>StringAdapter(sensor)</code> wraps an object whose <code>read()</code> returns text like <code>"T=21.5C"</code>.`,
sig:"FahrenheitAdapter",st:R`class FahrenheitAdapter:
    pass

class KelvinAdapter:
    pass

class StringAdapter:
    pass`,
setup:R`class F:
    def get_temp_f(self): return 98.6
class K:
    kelvin = 300.0
class S:
    def read(self): return "T=-4.25C"`,
T:[["StringAdapter(type('X', (), {'read': lambda self: 'T=0C'})()).reading()","0.0"],["[a.reading() for a in (FahrenheitAdapter(F()), KelvinAdapter(K()), StringAdapter(S()))]","[37.0, 26.9, -4.2]"],["round(sum(a.reading() for a in [KelvinAdapter(K())] * 3), 1)","80.7"]],
h:["Each adapter stores the wrapped object and converts in reading()."],
sol:R`class FahrenheitAdapter:
    def __init__(self, s):
        self.s = s
    def reading(self):
        return round((self.s.get_temp_f() - 32) * 5 / 9, 1)

class KelvinAdapter:
    def __init__(self, s):
        self.s = s
    def reading(self):
        return round(self.s.kelvin - 273.15, 1)

class StringAdapter:
    def __init__(self, s):
        self.s = s
    def reading(self):
        return round(float(self.s.read().split("=")[1].rstrip("C")), 1)`,
why:`Adapters keep vendor quirks at the edge. The rest of the code talks to one interface, so adding a fourth vendor means one new small class.`,
w:["if isinstance(sensor, ...) checks everywhere.","Wrap each foreign API in a class that exposes your interface.",["Store the wrapped object","Convert units in reading()","Use them interchangeably"],"Round once at the end, not after each step."]});

P({id:"zl9",tp:"lld",c:"lld.approach",t:"From use cases to classes",d:"E",pr:1,p:`An LLD answer starts with use cases. Given <code>(actor, verb, thing)</code> triples like <code>("member", "borrow", "book")</code>, write <code>model(cases)</code> returning <code>(entities, methods)</code>: <code>entities</code> is the sorted list of all actors and things; <code>methods</code> maps each actor to the sorted list of method names <code>verb_thing</code> it needs.`,
sig:"model(cases)",
setup:R`CASES = [("member", "borrow", "book"), ("member", "return", "book"), ("member", "search", "catalog"), ("librarian", "add", "book"), ("librarian", "block", "member"), ("member", "pay", "fine")]`,
T:[["model([('user', 'pay', 'bill')])[1]","{'user': ['pay_bill']}"],["model(CASES)","(['book', 'catalog', 'fine', 'librarian', 'member'], {'member': ['borrow_book', 'pay_fine', 'return_book', 'search_catalog'], 'librarian': ['add_book', 'block_member']})"],["model([])","([], {})"]],
h:["Collect a set of entities; append f'{verb}_{thing}' under the actor."],
sol:R`def model(cases):
    entities, methods = set(), {}
    for actor, verb, thing in cases:
        entities.update((actor, thing))
        methods.setdefault(actor, set()).add(f"{verb}_{thing}")
    return sorted(entities), {a: sorted(m) for a, m in methods.items()}`,
why:`Nouns in the use cases become candidate classes and verbs become methods. Doing this out loud keeps you from jumping to code with missing pieces.`,
w:["Starting with a class hierarchy.","List use cases; nouns are entities, verbs are behaviour.",["Collect actors and things","Turn verb + thing into a method name","Group methods by actor"],"Actors are entities too (member, librarian)."]});

P({id:"zl10",tp:"lld",c:"lld.approach",t:"A small, complete design: a to-do list",d:"M",pr:2,p:`Write <code>TaskList</code>: <code>add(title, due, tags=())</code> returning an increasing int id (1, 2, 3, …); <code>complete(id)</code> (raise <code>KeyError</code> for unknown ids); <code>pending(tag=None)</code> returning the ids of incomplete tasks, optionally with that tag, sorted by due date then id; and <code>overdue(today)</code> returning titles of incomplete tasks with <code>due &lt; today</code>, sorted by due date. Dates are ISO strings, so they sort as text.`,
sig:"TaskList",st:R`class TaskList:
    pass`,
setup:R`def demo():
    t = TaskList()
    a = t.add("pay rent", "2024-06-01", ["home"])
    b = t.add("ship v2", "2024-05-20", ["work"])
    c = t.add("dentist", "2024-05-25", ["home", "health"])
    d = t.add("review PR", "2024-05-20", ["work"])
    t.complete(b)
    return t.pending(), t.pending("home"), t.overdue("2024-05-26")`,
T:[["TaskList().add('a', '2024-01-01')","1"],["(lambda t: (t.add('x', '2024-01-01'), t.overdue('2025-01-01'))[1])(TaskList())","['x']"],["demo()","([4, 3, 1], [3, 1], ['review PR', 'dentist'])"],["TaskList().pending()","[]"]],
h:["Store tasks in a dict id → dict(title, due, tags, done)."],
sol:R`class TaskList:
    def __init__(self):
        self.tasks, self.next_id = {}, 1
    def add(self, title, due, tags=()):
        tid = self.next_id
        self.next_id += 1
        self.tasks[tid] = {"title": title, "due": due, "tags": set(tags), "done": False}
        return tid
    def complete(self, tid):
        self.tasks[tid]["done"] = True
    def pending(self, tag=None):
        ids = [i for i, t in self.tasks.items() if not t["done"] and (tag is None or tag in t["tags"])]
        return sorted(ids, key=lambda i: (self.tasks[i]["due"], i))
    def overdue(self, today):
        return [self.tasks[i]["title"] for i in self.pending() if self.tasks[i]["due"] < today]`,
why:`Small complete designs are what interviewers want in 30 minutes: clear entities, simple storage, and methods that match the use cases, before any extras.`,
w:["Designing users, sharing and notifications first.","One class with a dict of tasks covers every use case listed.",["Pick the storage","Implement each use case","Reuse pending() in overdue()"],"Two tasks due the same day are ordered by id."]});

P({id:"zl11",tp:"lld",c:"lld.concurrency",t:"A writer-preferring read-write lock",d:"H",pr:2,p:`Simulate a read-write lock. <code>acquire_read(t)</code> and <code>acquire_write(t)</code> return True if granted now, else queue the request and return False. Many readers may hold it together; a writer needs it alone. Writer preference: a new reader waits if any writer is waiting. <code>release(t)</code> releases t's hold and returns the list of threads granted as a result, in FIFO order: the next waiting writer alone, or if the queue starts with readers, all readers before the next writer.`,
sig:"RWLock",st:R`class RWLock:
    pass`,
setup:R`def run(ops):
    lk, out = RWLock(), []
    for op, t in ops:
        out.append(getattr(lk, op)(t))
    return out`,
T:[["run([('acquire_write', 'a'), ('acquire_write', 'b'), ('release', 'a'), ('release', 'b')])","[True, False, ['b'], []]"],["run([('acquire_read', 'r1'), ('acquire_read', 'r2'), ('acquire_write', 'w1'), ('acquire_read', 'r3'), ('release', 'r1'), ('release', 'r2'), ('release', 'w1')])","[True, True, False, False, [], ['w1'], ['r3']]"],["run([('acquire_write', 'w'), ('acquire_read', 'a'), ('acquire_read', 'b'), ('release', 'w')])","[True, False, False, ['a', 'b']]"]],
h:["Track readers (a set), writer (one or None) and a deque of (kind, thread)."],
sol:R`from collections import deque

class RWLock:
    def __init__(self):
        self.readers, self.writer, self.q = set(), None, deque()

    def acquire_read(self, t):
        if self.writer is None and not any(k == "w" for k, _ in self.q):
            self.readers.add(t)
            return True
        self.q.append(("r", t))
        return False

    def acquire_write(self, t):
        if self.writer is None and not self.readers:
            self.writer = t
            return True
        self.q.append(("w", t))
        return False

    def release(self, t):
        if self.writer == t:
            self.writer = None
        else:
            self.readers.discard(t)
        granted = []
        if self.writer is None and not self.readers and self.q:
            if self.q[0][0] == "w":
                self.writer = self.q.popleft()[1]
                granted.append(self.writer)
            else:
                while self.q and self.q[0][0] == "r":
                    r = self.q.popleft()[1]
                    self.readers.add(r)
                    granted.append(r)
        return granted`,
why:`Read-mostly data (caches, config) benefits from shared reads. Without writer preference, a steady stream of readers can starve writers forever.`,
w:["One mutex for everything, so reads block each other.","Shared mode for readers, exclusive for writers, plus a FIFO queue.",["Grant reads unless a writer holds or waits","Grant writes only when free","On release, wake a writer or a batch of readers"],"Granting r3 immediately would starve w1."]});

P({id:"zl12",tp:"lld",c:"lld.parking",t:"Parking fees with grace period and daily cap",d:"M",pr:2,p:`Write <code>fee(vehicle, minutes)</code>: a stay of up to 15 minutes is free; a longer stay pays for every started hour counted from the start (the first 15 minutes are then not free) at the hourly rate (<code>car</code> 3, <code>bike</code> 1, <code>truck</code> 6); each full 24 hours costs at most the daily cap (car 20, bike 8, truck 45), and the remaining part of a day is charged by the hour but also capped at the daily cap. Raise <code>ValueError</code> for an unknown vehicle.`,
sig:"fee(vehicle, minutes)",
T:[["[fee('car', m) for m in (10, 15, 16, 60, 61, 300)]","[0, 0, 3, 3, 6, 15]"],["fee('car', 24 * 60 + 120)","26"],["fee('truck', 3 * 24 * 60)","135"],["fee('bike', 600)","8"]],
h:["days, rest = divmod(minutes, 1440); charge days * cap + min(cap, ceil(rest / 60) * rate)."],
sol:R`import math

RATES = {"car": (3, 20), "bike": (1, 8), "truck": (6, 45)}

def fee(vehicle, minutes):
    if vehicle not in RATES:
        raise ValueError(vehicle)
    rate, cap = RATES[vehicle]
    if minutes <= 15:
        return 0
    days, rest = divmod(minutes, 1440)
    return days * cap + min(cap, math.ceil(rest / 60) * rate)`,
why:`Pricing rules are where parking-lot designs get real. Keeping rates in a table means a new vehicle type is one line, not a new branch.`,
w:["Charging by exact minutes.","Split into full days and the rest; cap each part.",["Free grace period","divmod by a day","Started hours times rate","Cap per day"],"60 minutes is 1 hour; 61 minutes is 2 started hours."]});

P({id:"zl13",tp:"lld",c:"lld.library",t:"Reservations: a waiting list per title",d:"M",pr:2,p:`Write <code>Library(copies)</code> where <code>copies</code> maps title → number of copies. <code>borrow(member, title)</code> returns "loaned" if a copy is free, otherwise adds the member to that title's waiting list and returns "waiting" (a member can't wait twice). <code>give_back(member, title)</code> returns the member who now gets the copy from the waiting list, or None if nobody waits.`,
sig:"Library",st:R`class Library:
    pass`,
setup:R`def demo():
    lib = Library({"Dune": 1, "Emma": 2})
    return [lib.borrow("ann", "Dune"), lib.borrow("bob", "Dune"), lib.borrow("cy", "Dune"), lib.borrow("bob", "Dune"),
            lib.give_back("ann", "Dune"), lib.give_back("bob", "Dune"), lib.give_back("cy", "Dune"),
            lib.borrow("ann", "Emma"), lib.borrow("bob", "Emma"), lib.borrow("cy", "Emma")]`,
T:[["Library({'X': 1}).borrow('a', 'X')","'loaned'"],["(lambda L: (L.borrow('a', 'X'), L.give_back('a', 'X'), L.borrow('b', 'X'))[2])(Library({'X': 1}))","'loaned'"],["demo()","['loaned', 'waiting', 'waiting', 'waiting', 'bob', 'cy', None, 'loaned', 'loaned', 'waiting']"]],
h:["Keep free counts and a deque per title; on return, hand the copy to the first waiter if any."],
sol:R`from collections import deque

class Library:
    def __init__(self, copies):
        self.free = dict(copies)
        self.wait = {t: deque() for t in copies}
    def borrow(self, member, title):
        if self.free[title] > 0:
            self.free[title] -= 1
            return "loaned"
        if member not in self.wait[title]:
            self.wait[title].append(member)
        return "waiting"
    def give_back(self, member, title):
        if self.wait[title]:
            return self.wait[title].popleft()
        self.free[title] += 1
        return None`,
why:`A returned copy goes straight to the next person in line instead of back to the shelf: that's the invariant interviewers check.`,
w:["Returning the copy to the shelf and letting anyone grab it.","A FIFO queue per title; returns serve the queue first.",["Free count per title","Queue when none free","On return, pop the queue or increase free"],"Don't queue the same member twice."]});

P({id:"zl14",tp:"lld",c:"lld.vending",t:"Vending machine states: select, pay, cancel",d:"M",pr:2,p:`Write <code>Vending(items)</code> with items mapping code → (name, price_cents, stock). <code>insert(c)</code> adds coins (only 5, 10, 25, 100 accepted; return False for others). <code>select(code)</code> returns <code>("sold out",)</code>, <code>("insufficient", missing)</code>, or <code>("dispense", name, change)</code> and resets the balance. <code>cancel()</code> returns the balance and resets it.`,
sig:"Vending",st:R`class Vending:
    pass`,
setup:R`def demo():
    v = Vending({"A1": ("chips", 65, 1), "B2": ("water", 100, 0)})
    out = [v.insert(25), v.insert(3), v.insert(25), v.select("A1"), v.insert(25), v.select("A1"), v.select("A1"), v.select("B2")]
    v.insert(100)
    out.append(v.cancel())
    out.append(v.cancel())
    return out`,
T:[["Vending({}).insert(7)","False"],["(lambda v: (v.insert(100), v.select('A'))[1])(Vending({'A': ('gum', 50, 2)}))","('dispense', 'gum', 50)"],["demo()","[True, False, True, ('insufficient', 15), True, ('dispense', 'chips', 10), ('sold out',), ('sold out',), 100, 0]"]],
h:["Check stock before money, as the spec lists sold out first."],
sol:R`class Vending:
    COINS = {5, 10, 25, 100}
    def __init__(self, items):
        self.items = {k: list(v) for k, v in items.items()}
        self.balance = 0
    def insert(self, c):
        if c not in self.COINS:
            return False
        self.balance += c
        return True
    def select(self, code):
        name, price, stock = self.items[code]
        if stock == 0:
            return ("sold out",)
        if self.balance < price:
            return ("insufficient", price - self.balance)
        self.items[code][2] -= 1
        change, self.balance = self.balance - price, 0
        return ("dispense", name, change)
    def cancel(self):
        refund, self.balance = self.balance, 0
        return refund`,
why:`The machine is a small state machine (idle, has money) over shared state (balance, stock). Getting order of checks and reset right is what the interview tests.`,
w:["Dispensing before checking stock.","Validate coins, check stock, check balance, then dispense and reset.",["Accept valid coins","Sold out first","Insufficient with the missing amount","Dispense and reset"],"Forgetting to reset the balance after dispensing gives free snacks."]});

P({id:"zl15",tp:"lld",c:"lld.locker",t:"Expire uncollected packages",d:"M",pr:2,p:`Write <code>Lockers(n)</code> with <code>deposit(pkg, day)</code> returning the lowest free locker number (from 1) or None if full; <code>pickup(locker)</code> returning the package and freeing it; and <code>expire(today, days=3)</code> that frees every locker whose package was deposited more than <code>days</code> days ago, returning the sorted list of returned packages.`,
sig:"Lockers",st:R`class Lockers:
    pass`,
setup:R`def demo():
    L = Lockers(3)
    out = [L.deposit("p1", 1), L.deposit("p2", 2), L.deposit("p3", 4), L.deposit("p4", 4), L.pickup(2)]
    out.append(L.deposit("p5", 5))
    out.append(L.expire(5))
    out.append(L.expire(9))
    return out`,
T:[["Lockers(1).deposit('x', 0)","1"],["(lambda L: (L.deposit('a', 0), L.deposit('b', 0)))(Lockers(1))","(1, None)"],["demo()","[1, 2, 3, None, 'p2', 2, ['p1'], ['p3', 'p5']]"]],
h:["Keep locker → (pkg, day); choose min(set(range(1, n + 1)) - used)."],
sol:R`class Lockers:
    def __init__(self, n):
        self.n, self.used = n, {}
    def deposit(self, pkg, day):
        free = [i for i in range(1, self.n + 1) if i not in self.used]
        if not free:
            return None
        self.used[free[0]] = (pkg, day)
        return free[0]
    def pickup(self, locker):
        return self.used.pop(locker)[0]
    def expire(self, today, days=3):
        old = [k for k, (_, d) in self.used.items() if today - d > days]
        return sorted(self.used.pop(k)[0] for k in old)`,
why:`Lockers are a resource pool with time-based cleanup. The same pattern (allocate, release, reclaim stale) appears in connection pools and leases.`,
w:["Never freeing lockers of packages nobody picks up.","Record when each locker was filled and reclaim old ones.",["Find the lowest free locker","Store package and day","Pickup frees it","Expire by age"],"Day 5 minus day 2 is 3: not more than 3 days, so it stays."]});

P({id:"zl16",tp:"lld",c:"lld.elevator",t:"Which elevator should answer a call?",d:"M",pr:2,p:`Each elevator is <code>(id, floor, direction)</code> with direction "up", "down" or "idle". Write <code>assign(elevators, call_floor, call_dir)</code>: an elevator moving toward the call in the same direction (up and below the floor, or down and above it) costs its distance; an idle one costs its distance + 1; any other costs distance + 10. Return the id with the lowest cost, ties broken by lowest id. Below and above include the call's own floor.`,
sig:"assign(elevators, call_floor, call_dir)",
setup:R`ELEVATORS = [(1, 2, "up"), (2, 9, "down"), (3, 6, "idle"), (4, 7, "up")]`,
T:[["assign(ELEVATORS, 5, 'up')","3"],["assign(ELEVATORS, 4, 'down')","3"],["assign(ELEVATORS, 8, 'down')","2"],["assign([(1, 0, 'idle')], 3, 'up')","1"]],
h:["min(elevators, key=lambda e: (cost(e), e[0]))."],
sol:R`def assign(elevators, call_floor, call_dir):
    def cost(e):
        _, floor, d = e
        dist = abs(floor - call_floor)
        toward = (d == "up" and floor <= call_floor) or (d == "down" and floor >= call_floor)
        if d == call_dir and toward:
            return dist
        if d == "idle":
            return dist + 1
        return dist + 10
    return min(elevators, key=lambda e: (cost(e), e[0]))[0]`,
why:`A cost function makes the dispatch policy explicit and easy to tune: penalise elevators going the wrong way, prefer ones already on the way.`,
w:["Always picking the nearest elevator, even if it's going away.","Score each elevator; pick the cheapest.",["Distance","Bonus for moving toward the call in its direction","Small penalty for idle","Big penalty otherwise"],"Elevator 4 is at 7 going up: it's not on its way to floor 5."]});

P({id:"zl17",tp:"lld",c:"lld.snake",t:"The snake game: move, eat, grow, crash",d:"M",pr:1,p:`Write <code>Snake(width, height, food)</code> on a grid with the snake starting at <code>[(0, 0)]</code> (head first) and <code>food</code> a list of cells appearing one at a time. Cells are <code>(row, col)</code>, and <code>(0, 0)</code> is the top left corner, so D goes to the next row and R to the next column. <code>move(d)</code> with d in "U D L R" returns the score (food eaten) or -1 if the game is over (wall or own body). After that, every further move returns -1 too. Eating food grows the snake by one. Moving into the cell the tail is leaving is allowed.`,
sig:"Snake",st:R`class Snake:
    pass`,
setup:R`def play(w, h, food, moves):
    s = Snake(w, h, food)
    return [s.move(m) for m in moves]`,
T:[["play(3, 2, [(1, 2), (0, 1)], 'RDRUL')","[0, 0, 1, 1, 2]"],["play(2, 2, [(0, 1), (1, 1), (1, 0)], 'RDLU')","[1, 2, 3, 3]"],["play(2, 2, [], 'U')","[-1]"]],
h:["Cells are (row, col): U is row - 1, R is col + 1. Pop the tail before checking body collision unless you eat."],
sol:R`from collections import deque

class Snake:
    STEP = {"U": (-1, 0), "D": (1, 0), "L": (0, -1), "R": (0, 1)}
    def __init__(self, width, height, food):
        self.w, self.h, self.food = width, height, deque(food)
        self.body, self.cells, self.score = deque([(0, 0)]), {(0, 0)}, 0
        self.over = False
    def move(self, d):
        if self.over:
            return -1
        dr, dc = self.STEP[d]
        r, c = self.body[0][0] + dr, self.body[0][1] + dc
        if not (0 <= r < self.h and 0 <= c < self.w):
            self.over = True
            return -1
        eat = self.food and self.food[0] == (r, c)
        if not eat:
            tail = self.body.pop()
            self.cells.discard(tail)
        if (r, c) in self.cells:
            self.over = True
            return -1
        self.body.appendleft((r, c))
        self.cells.add((r, c))
        if eat:
            self.food.popleft()
            self.score += 1
        return self.score`,
why:`A deque for the body plus a set for O(1) collision checks is the standard design. The subtle rule is that the tail moves away in the same tick.`,
w:["Scanning the whole body list on every move.","Deque for order, set for membership.",["Compute the new head","Check walls","Remove the tail unless eating","Check self-collision","Add the head"],"Checking collision before removing the tail wrongly kills the snake."]});

P({id:"zl18",tp:"lld",c:"lld.splitwise",t:"Split an expense equally, exactly or by percent",d:"M",pr:2,p:`Write <code>Ledger</code> with <code>add(payer, amount_cents, split)</code> where split is <code>("equal", [people])</code>, <code>("exact", {person: cents})</code> or <code>("percent", {person: pct})</code>. Shares are whole cents. Equal and percent splits give the leftover cents, one each, to the first people in the list or dict. Exact must sum to the amount and percents to 100, else raise <code>ValueError</code>. <code>balances()</code> returns a dict person → net cents (positive = is owed), omitting zeros.`,
sig:"Ledger",st:R`class Ledger:
    pass`,
setup:R`def demo():
    L = Ledger()
    L.add("ann", 1000, ("equal", ["ann", "bob", "cy"]))
    L.add("bob", 600, ("exact", {"ann": 100, "cy": 500}))
    L.add("cy", 2000, ("percent", {"ann": 50, "bob": 25, "cy": 25}))
    return L.balances()

def bad():
    try:
        Ledger().add("a", 100, ("exact", {"b": 99}))
    except ValueError:
        return "ValueError"`,
T:[["demo()","{'ann': -434, 'bob': -233, 'cy': 667}"],["bad()","'ValueError'"],["Ledger().balances()","{}"]],
h:["Turn every split into {person: share}; then payer += amount, each person -= share."],
sol:R`class Ledger:
    def __init__(self):
        self.net = {}
    def _shares(self, amount, split):
        kind, data = split
        if kind == "equal":
            base, extra = divmod(amount, len(data))
            return {p: base + (1 if i < extra else 0) for i, p in enumerate(data)}
        if kind == "exact":
            if sum(data.values()) != amount:
                raise ValueError("exact shares must add up")
            return dict(data)
        if sum(data.values()) != 100:
            raise ValueError("percent must add to 100")
        shares = {p: amount * pct // 100 for p, pct in data.items()}
        left = amount - sum(shares.values())
        return {p: s + (1 if i < left else 0) for i, (p, s) in enumerate(shares.items())}
    def add(self, payer, amount, split):
        shares = self._shares(amount, split)
        self.net[payer] = self.net.get(payer, 0) + amount
        for p, s in shares.items():
            self.net[p] = self.net.get(p, 0) - s
    def balances(self):
        return {p: v for p, v in self.net.items() if v}`,
why:`Splitwise designs are judged on handling the split types cleanly (one function per type returning shares) and on money as integer cents.`,
w:["Floats and special cases spread through the code.","Normalise every split into shares, then apply one rule.",["Compute shares per split type","Validate totals","Credit the payer, debit each share"],"1000 / 3 doesn't divide: hand out the extra cents deterministically."]});

P({id:"zl19",tp:"lld",c:"lld.movie",t:"Find the best block of seats together",d:"M",pr:2,p:`The hall is a list of strings, one per row, with "." free and "X" taken. Write <code>best_seats(hall, k)</code> returning <code>(row, first_col)</code> of the <code>k</code> adjacent free seats closest to the centre: minimise <code>|row - centre_row| + |block_middle - centre_col|</code> where centre_row = (rows - 1) / 2, centre_col = (cols - 1) / 2 and block_middle = first_col + (k - 1) / 2. Break ties by lower row, then lower column. Return None if no block fits.`,
sig:"best_seats(hall, k)",
setup:R`HALL = ["......",
        "..XX..",
        "X.....",
        "......"]`,
T:[["best_seats(HALL, 2)","(2, 2)"],["best_seats(HALL, 4)","(2, 1)"],["best_seats(['XX.X'], 2)","None"],["best_seats(['....'], 4)","(0, 0)"]],
h:["Try every (row, col) where row[col:col + k] is all free and keep the minimum score tuple."],
sol:R`def best_seats(hall, k):
    rows, cols = len(hall), len(hall[0])
    cr, cc = (rows - 1) / 2, (cols - 1) / 2
    best = None
    for r, line in enumerate(hall):
        for c in range(cols - k + 1):
            if line[c:c + k] == "." * k:
                score = (abs(r - cr) + abs(c + (k - 1) / 2 - cc), r, c)
                best = min(best, score) if best else score
    return (best[1], best[2]) if best else None`,
why:`Seat selection is a search with a scoring rule. Writing the score as a tuple (distance, row, col) handles tie-breaking for free.`,
w:["Taking the first free block.","Score every possible block and keep the best.",["Scan rows and start columns","Check k free seats","Score distance to centre","min over (score, row, col)"],"Blocks must not wrap from one row into the next."]});

P({id:"zl20",tp:"lld",c:"lld.ratelimiter",t:"Rate limits per plan with a sliding log",d:"M",pr:2,p:`Write <code>Limiter(plans)</code> where plans maps a plan name to <code>(limit, window_seconds)</code>, e.g. <code>{"free": (3, 60), "pro": (10, 60)}</code>. <code>allow(user, plan, t)</code> returns True and records the request if the user has made fewer than <code>limit</code> allowed requests in the last <code>window</code> seconds (requests at <code>t - window</code> or earlier don't count), else False.`,
sig:"Limiter",st:R`class Limiter:
    pass`,
setup:R`def run(reqs):
    L = Limiter({"free": (3, 60), "pro": (5, 60)})
    return [L.allow(u, p, t) for u, p, t in reqs]`,
T:[["run([('a', 'free', t) for t in (0, 10, 20, 30, 60, 61)])","[True, True, True, False, True, False]"],["run([('b', 'pro', t) for t in range(7)])","[True, True, True, True, True, False, False]"],["run([('a', 'free', 0), ('b', 'free', 0), ('a', 'free', 1), ('a', 'free', 2), ('b', 'free', 3)])","[True, True, True, True, True]"]],
h:["Per user keep a deque of times; pop from the left while t - first ≥ window."],
sol:R`from collections import deque

class Limiter:
    def __init__(self, plans):
        self.plans, self.logs = plans, {}
    def allow(self, user, plan, t):
        limit, window = self.plans[plan]
        log = self.logs.setdefault(user, deque())
        while log and t - log[0] >= window:
            log.popleft()
        if len(log) < limit:
            log.append(t)
            return True
        return False`,
why:`Different limits per plan is the usual product requirement. A sliding log is exact; for millions of users you'd switch to a sliding-window counter to save memory.`,
w:["One global counter for everyone.","Per-user deque of recent request times, trimmed to the window.",["Look up the plan","Trim old times","Allow if under the limit","Record allowed requests only"],"Rejected requests shouldn't be recorded, or a burst locks the user out longer."]});

P({id:"zl21",tp:"lld",c:"lld.logger",t:"Log rotation by size",d:"M",pr:2,p:`Write <code>RotatingLog(max_bytes, backups)</code> that keeps files in memory as a dict name → list of lines. <code>write(line)</code> appends to <code>"app.log"</code>; if adding the line (its length + 1 for the newline) would make the file exceed <code>max_bytes</code> and the file isn't empty, first rotate: <code>app.log.(backups-1)</code> → <code>app.log.backups</code> (the oldest is dropped), …, <code>app.log</code> → <code>app.log.1</code>. <code>files()</code> returns the dict without empty entries.`,
sig:"RotatingLog",st:R`class RotatingLog:
    pass`,
setup:R`def demo(n, mx, backups):
    log = RotatingLog(mx, backups)
    for i in range(n):
        log.write(f"line{i}")
    return log.files()`,
T:[["demo(5, 12, 2)","{'app.log': ['line4'], 'app.log.2': ['line0', 'line1'], 'app.log.1': ['line2', 'line3']}"],["demo(2, 100, 1)","{'app.log': ['line0', 'line1']}"],["demo(7, 12, 2)","{'app.log': ['line6'], 'app.log.2': ['line2', 'line3'], 'app.log.1': ['line4', 'line5']}"],["demo(4, 6, 1)","{'app.log': ['line3'], 'app.log.1': ['line2']}"]],
h:["Track the current size; to rotate, walk i from backups - 1 down to 1 moving app.log.i to app.log.(i+1)."],
sol:R`class RotatingLog:
    def __init__(self, max_bytes, backups):
        self.max, self.backups = max_bytes, backups
        self.f = {"app.log": []}
        self.size = 0
    def _rotate(self):
        for i in range(self.backups - 1, 0, -1):
            src = f"app.log.{i}"
            if src in self.f:
                self.f[f"app.log.{i + 1}"] = self.f.pop(src)
        if self.backups:
            self.f["app.log.1"] = self.f["app.log"]
        self.f["app.log"], self.size = [], 0
    def write(self, line):
        n = len(line) + 1
        if self.size and self.size + n > self.max:
            self._rotate()
        self.f["app.log"].append(line)
        self.size += n
    def files(self):
        return {k: v for k, v in self.f.items() if v}`,
why:`Without rotation, logs fill the disk. Rotating by size and keeping N backups is how Python's RotatingFileHandler and logrotate work.`,
w:["One ever-growing file.","Shift backups up by one, oldest falling off, then start a fresh file.",["Track size","Rotate before writing when it would overflow","Move from the oldest backup down","Start a new empty file"],"Move backups in descending order or you overwrite the one you're about to move."]});

P({id:"zl22",tp:"lld",c:"lld.atm",t:"ATM session: PIN tries and card retention",d:"M",pr:2,p:`Write <code>ATM(pins, balances)</code>. <code>insert(card)</code> starts a session (returns "enter pin", or "retained" if the card was already retained). <code>pin(p)</code> returns "ok" on the right PIN; a wrong PIN returns "wrong" and the third wrong try in a row returns "retained" and ends the session for good for that card. <code>withdraw(amount)</code> works only after "ok": returns the new balance, or "insufficient", or "no session". <code>eject()</code> ends the session and returns "ejected".`,
sig:"ATM",st:R`class ATM:
    pass`,
setup:R`def demo():
    a = ATM({"c1": "1234", "c2": "0000"}, {"c1": 100, "c2": 50})
    return [a.withdraw(10), a.insert("c1"), a.pin("1111"), a.pin("1234"), a.withdraw(30), a.withdraw(200), a.eject(),
            a.insert("c2"), a.pin("1"), a.pin("2"), a.pin("3"), a.withdraw(5), a.insert("c2")]`,
T:[["ATM({'c': '1'}, {'c': 5}).insert('c')","'enter pin'"],["ATM({'c': '1'}, {'c': 5}).withdraw(1)","'no session'"],["demo()","['no session', 'enter pin', 'wrong', 'ok', 70, 'insufficient', 'ejected', 'enter pin', 'wrong', 'wrong', 'retained', 'no session', 'retained']"]],
h:["Keep card, authenticated flag and a wrong-try counter for the session, plus a set of retained cards."],
sol:R`class ATM:
    def __init__(self, pins, balances):
        self.pins, self.bal = pins, dict(balances)
        self.card, self.authed, self.tries, self.retained = None, False, 0, set()
    def insert(self, card):
        if card in self.retained:
            return "retained"
        self.card, self.authed, self.tries = card, False, 0
        return "enter pin"
    def pin(self, p):
        if p == self.pins[self.card]:
            self.authed = True
            return "ok"
        self.tries += 1
        if self.tries >= 3:
            self.retained.add(self.card)
            self.eject()
            return "retained"
        return "wrong"
    def withdraw(self, amount):
        if not self.authed:
            return "no session"
        if amount > self.bal[self.card]:
            return "insufficient"
        self.bal[self.card] -= amount
        return self.bal[self.card]
    def eject(self):
        self.card, self.authed, self.tries = None, False, 0
        return "ejected"`,
why:`ATM questions test session state: what's allowed before and after authentication, and security rules like retaining a card after repeated failures.`,
w:["Letting withdraw work without a PIN.","Explicit session state: card, authenticated, tries.",["insert resets the session","pin counts failures","Retain at three","withdraw requires auth"],"A retained card must stay retained in later sessions."]});

P({id:"zl23",tp:"lld",c:"lld.notify",t:"Render one notification for many channels",d:"M",pr:2,p:`Write <code>render(template, data, channel)</code>. Replace <code>{name}</code> placeholders with values from data (raise <code>KeyError</code> if missing). Then apply channel rules: "sms" — at most 160 characters, cutting to 157 and adding "..." (one message holds 160 plain characters; with an emoji in it only 70, which you can ignore here); "push" — at most 60 characters the same way (57 + "..."); "email" — returns <code>(subject, body)</code> where the subject is the first sentence (up to and including the first ".", or the whole text) and the body is the full text.`,
sig:"render(template, data, channel)",
setup:R`T1 = "Hi {name}. Your order {order} has shipped and will arrive on {day}. Track it in the app."
D1 = {"name": "Ana", "order": "#1042", "day": "Friday"}`,
T:[["render(T1, D1, 'push')","'Hi Ana. Your order #1042 has shipped and will arrive on F...'"],["render(T1, D1, 'email')","('Hi Ana.', 'Hi Ana. Your order #1042 has shipped and will arrive on Friday. Track it in the app.')"],["len(render(T1 * 3, D1, 'sms'))","160"],["render('Hello {name}', {'name': 'Bo'}, 'sms')","'Hello Bo'"]],
h:["template.format(**data) raises KeyError for missing names."],
sol:R`LIMITS = {"sms": 160, "push": 60}

def render(template, data, channel):
    text = template.format(**data)
    if channel == "email":
        i = text.find(".")
        subject = text[:i + 1] if i >= 0 else text
        return subject, text
    limit = LIMITS[channel]
    return text if len(text) <= limit else text[:limit - 3] + "..."`,
why:`One message, many channels, each with its own limits: separating "what to say" (template + data) from "how to deliver" keeps notification services maintainable.`,
w:["A different template per channel.","Render once, then apply each channel's formatting rule.",["Fill the template","Email: split subject and body","SMS and push: truncate with an ellipsis"],"The ellipsis counts toward the limit."]});

P({id:"zl24",tp:"lld",c:"lld.template",t:"Importers that share one algorithm",d:"M",pr:2,p:`Write a base class <code>Importer</code> with <code>run(text)</code> that calls <code>parse(text)</code> (subclasses implement), keeps rows where <code>valid(row)</code> is true (default: has a non-empty "email"), applies <code>clean(row)</code> (default: lowercase and strip the email) and returns <code>(rows, rejected_count)</code>. Write <code>CsvImporter</code> (first line is the header, comma-separated) and <code>JsonLinesImporter</code> (one JSON object per non-empty line).`,
sig:"Importer",st:R`class Importer:
    pass

class CsvImporter(Importer):
    pass

class JsonLinesImporter(Importer):
    pass`,
setup:R`CSV = "name,email\nAna, ANA@X.COM \nBo,\nCy,cy@y.org"
JL = '{"name": "Di", "email": "Di@Z.io"}\n\n{"name": "Ed"}\n'`,
T:[["CsvImporter().run(CSV)","([{'name': 'Ana', 'email': 'ana@x.com'}, {'name': 'Cy', 'email': 'cy@y.org'}], 1)"],["CsvImporter().run('email\\nA@B.C')","([{'email': 'a@b.c'}], 0)"],["JsonLinesImporter().run(JL)","([{'name': 'Di', 'email': 'di@z.io'}], 1)"]],
h:["run is the template; subclasses only override parse."],
sol:R`import json

class Importer:
    def run(self, text):
        rows, rejected = [], 0
        for row in self.parse(text):
            if self.valid(row):
                rows.append(self.clean(row))
            else:
                rejected += 1
        return rows, rejected
    def parse(self, text):
        raise NotImplementedError
    def valid(self, row):
        return bool((row.get("email") or "").strip())
    def clean(self, row):
        return dict(row, email=row["email"].strip().lower())

class CsvImporter(Importer):
    def parse(self, text):
        lines = text.splitlines()
        header = lines[0].split(",")
        return [dict(zip(header, line.split(","))) for line in lines[1:]]

class JsonLinesImporter(Importer):
    def parse(self, text):
        return [json.loads(line) for line in text.splitlines() if line.strip()]`,
why:`Template method fixes the steps (parse, validate, clean) in the base class; subclasses fill in only what varies. New formats don't duplicate validation logic.`,
w:["Copying the validation code into every importer.","The base class owns the algorithm; subclasses override one hook.",["run calls the hooks","Default valid and clean","Subclasses implement parse"],"A missing email key must count as invalid, not crash."]});

P({id:"zl25",tp:"lld",c:"lld.composite",t:"An org chart: teams contain people and teams",d:"M",pr:2,p:`Write <code>Person(name, salary)</code> and <code>Team(name, members)</code> sharing the interface <code>cost()</code> (total salary), <code>headcount()</code> and <code>depth()</code> (a person is depth 1, a team is 1 + its deepest member; an empty team is 1). Add <code>find(name)</code> on both, returning the matching node or None.`,
sig:"Team",st:R`class Person:
    pass

class Team:
    pass`,
setup:R`def org():
    web = Team("web", [Person("ana", 120), Person("bo", 100)])
    data = Team("data", [Person("cy", 130), Team("ml", [Person("di", 150)])])
    return Team("eng", [Person("cto", 200), web, data, Team("empty", [])])`,
T:[["[org().cost(), org().headcount(), org().depth()]","[700, 5, 4]"],["org().find('ml').cost()","150"],["org().find('zed') is None","True"],["org().find('empty').depth()","1"]],
h:["Team methods sum or max over members; Person returns its own values."],
sol:R`class Person:
    def __init__(self, name, salary):
        self.name, self.salary = name, salary
    def cost(self):
        return self.salary
    def headcount(self):
        return 1
    def depth(self):
        return 1
    def find(self, name):
        return self if self.name == name else None

class Team:
    def __init__(self, name, members):
        self.name, self.members = name, members
    def cost(self):
        return sum(m.cost() for m in self.members)
    def headcount(self):
        return sum(m.headcount() for m in self.members)
    def depth(self):
        return 1 + max((m.depth() for m in self.members), default=0)
    def find(self, name):
        if self.name == name:
            return self
        for m in self.members:
            hit = m.find(name)
            if hit:
                return hit
        return None`,
why:`Composite lets callers treat one item and a group the same way. Files and folders, UI widgets and org charts all use it.`,
w:["isinstance checks to tell people and teams apart.","Same methods on leaf and container; the container delegates to children.",["Leaf returns its own values","Team aggregates children","Recursion handles nesting"],"An empty team has no members: max() needs default=0."]});

P({id:"zl26",tp:"lld",c:"lld.proxy",t:"A protection proxy with an audit log",d:"M",pr:2,p:`<code>Docs</code> has <code>read(doc_id)</code> and <code>delete(doc_id)</code>. Write <code>GuardedDocs(docs, roles)</code> with the same interface plus a <code>user</code> argument: <code>read(user, doc_id)</code> needs role "viewer", "editor" or "admin"; <code>delete(user, doc_id)</code> needs "admin". Unauthorised calls raise <code>PermissionError</code> and never reach the real object. Every call (allowed or not) appends <code>(user, action, doc_id, allowed)</code> to <code>self.audit</code>.`,
sig:"GuardedDocs",st:R`class GuardedDocs:
    pass`,
setup:R`class Docs:
    def __init__(self):
        self.data, self.calls = {1: "plan", 2: "budget"}, 0
    def read(self, i):
        self.calls += 1
        return self.data[i]
    def delete(self, i):
        self.calls += 1
        return self.data.pop(i)

def demo():
    real = Docs()
    g = GuardedDocs(real, {"ann": "admin", "bob": "viewer"})
    out = [g.read("bob", 1)]
    for user, action in (("bob", "delete"), ("eve", "read"), ("ann", "delete")):
        try:
            out.append(getattr(g, action)(user, 2))
        except PermissionError:
            out.append("denied")
    return out, real.calls, g.audit`,
T:[["GuardedDocs(Docs(), {'x': 'editor'}).read('x', 2)","'budget'"],["len(demo()[2])","4"],["demo()","(['plan', 'denied', 'denied', 'budget'], 2, [('bob', 'read', 1, True), ('bob', 'delete', 2, False), ('eve', 'read', 2, False), ('ann', 'delete', 2, True)])"]],
h:["Check the role first, log, then delegate only if allowed."],
sol:R`class GuardedDocs:
    NEEDS = {"read": {"viewer", "editor", "admin"}, "delete": {"admin"}}
    def __init__(self, docs, roles):
        self.docs, self.roles, self.audit = docs, roles, []
    def _call(self, user, action, doc_id):
        ok = self.roles.get(user) in self.NEEDS[action]
        self.audit.append((user, action, doc_id, ok))
        if not ok:
            raise PermissionError(f"{user} cannot {action}")
        return getattr(self.docs, action)(doc_id)
    def read(self, user, doc_id):
        return self._call(user, "read", doc_id)
    def delete(self, user, doc_id):
        return self._call(user, "delete", doc_id)`,
why:`A proxy stands in front of a real object to add access control, caching, lazy loading or logging without changing it. The real object never sees forbidden calls.`,
w:["Permission checks inside every Docs method.","Wrap the service in an object with the same methods that checks first.",["Map actions to allowed roles","Log every attempt","Raise before delegating"],"Unknown users have no role and must be denied."]});

P({id:"zl27",tp:"lld",c:"lld.chess",t:"Is the king in check?",d:"H",pr:2,p:`The board is a dict square → piece like <code>{"e1": "K", "e8": "k", "a8": "r"}</code> (uppercase white, lowercase black; K king, Q queen, R rook, B bishop, N knight, P pawn). Write <code>in_check(board, color)</code> returning True if that colour's king ("white" or "black") is attacked. Sliding pieces are blocked by any piece in between. White pawns attack diagonally upward (to a higher rank), black pawns downward.`,
sig:"in_check(board, color)",
T:[["in_check({'e1': 'K', 'e8': 'r'}, 'white')","True"],["in_check({'e1': 'K', 'e4': 'P', 'e8': 'r'}, 'white')","False"],["[in_check({'d4': 'k', 'c3': 'P'}, 'black'), in_check({'d4': 'k', 'c5': 'P'}, 'black'), in_check({'g1': 'K', 'f3': 'n'}, 'white'), in_check({'a1': 'K', 'h8': 'b'}, 'white')]","[True, False, True, True]"]],
h:["Convert squares to (file, rank) numbers; for each enemy piece test whether it attacks the king's square."],
sol:R`def sq(s):
    return ord(s[0]) - 97, int(s[1]) - 1

def in_check(board, color):
    king = "K" if color == "white" else "k"
    kx, ky = sq(next(s for s, p in board.items() if p == king))
    occ = {sq(s) for s in board}

    def clear(x, y, dx, dy):
        x, y = x + dx, y + dy
        while (x, y) != (kx, ky):
            if (x, y) in occ:
                return False
            x, y = x + dx, y + dy
        return True

    for s, p in board.items():
        if p.isupper() == (color == "white"):
            continue
        x, y = sq(s)
        dx, dy = kx - x, ky - y
        kind = p.upper()
        if kind == "N" and {abs(dx), abs(dy)} == {1, 2}:
            return True
        if kind == "P":
            fwd = 1 if p.isupper() else -1
            if abs(dx) == 1 and dy == fwd:
                return True
        if kind == "K" and max(abs(dx), abs(dy)) == 1:
            return True
        straight = dx == 0 or dy == 0
        diag = abs(dx) == abs(dy)
        if (kind in "RQ" and straight) or (kind in "BQ" and diag):
            if (dx, dy) != (0, 0):
                step = ((dx > 0) - (dx < 0), (dy > 0) - (dy < 0))
                if clear(x, y, *step):
                    return True
    return False`,
why:`Chess LLD questions focus on move rules per piece type. Each piece answering "do you attack this square?" keeps rules separate and testable.`,
w:["Generating every legal move for the whole board.","Ask each enemy piece whether it attacks the king's square.",["Find the king","For each enemy piece compute the offset","Knight and pawn: fixed patterns","Sliders: direction plus a clear path"],"A black pawn on c5 attacks d4 (downward); one on c3 doesn't."]});

P({id:"zl28",tp:"lld",c:"lld.hotel",t:"Price a hotel stay night by night",d:"M",pr:2,p:`Write <code>stay_price(base, nights, occupancy)</code>. <code>nights</code> is a list of weekday names for each night (e.g. ["Fri", "Sat"]); <code>occupancy</code> is a parallel list of occupancy percentages. Each night costs base, +25% on Fri and Sat, then +20% if occupancy ≥ 80 (applied after the weekend uplift). Stays of 7 nights or more get 10% off the total. Return the total rounded to 2 decimals.`,
sig:"stay_price(base, nights, occupancy)",
T:[["stay_price(100, ['Thu', 'Fri', 'Sat'], [50, 85, 90])","400.0"],["stay_price(80, ['Mon'] * 7, [10] * 7)","504.0"],["stay_price(100, [], [])","0"]],
h:["price = base * (1.25 if weekend) * (1.2 if busy); sum, then discount."],
sol:R`def stay_price(base, nights, occupancy):
    total = 0
    for day, occ in zip(nights, occupancy):
        p = base
        if day in ("Fri", "Sat"):
            p *= 1.25
        if occ >= 80:
            p *= 1.2
        total += p
    if len(nights) >= 7:
        total *= 0.9
    return round(total, 2)`,
why:`Hotel designs need pricing per night, not per stay: each night can have a different rate. Keeping rules as small multipliers makes them easy to add and test.`,
w:["One price for the whole stay.","Price each night with its rules, sum, then apply stay-level discounts.",["Loop over nights","Weekend uplift","Busy uplift","Long-stay discount on the total"],"Apply the long-stay discount once, to the total."]});
