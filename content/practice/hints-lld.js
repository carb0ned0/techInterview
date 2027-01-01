// Low-level design: each lesson's exercise (fill the blanks / fix the bugs), and constraints for problems in some of
// the low-level design lessons. The hints are in content/hints/.
{
// ---------- exercises (one per lesson, shown inline in Learn) ----------
P({id:"xc1",tp:"lld",c:"lld.oop",t:"Fix the vehicle fleet",d:"E",pr:1,kind:"bug",
p:`A delivery company models its fleet with classes. <code>Vehicle</code> is abstract, keeps its distance behind a read-only <code>km</code> property, and <code>drive(d)</code> must reject distances that aren't positive with <code>ValueError</code>. <code>Truck</code> adds a load, and <code>trip_cost(fleet, d)</code> must add up every vehicle's own <code>cost(d)</code> without caring which kind it is. The code has <b>three bugs</b>. Find and fix them.`,
sig:"class Vehicle / Car / Truck, trip_cost(fleet, d)",
st:R`from abc import ABC, abstractmethod

class Vehicle(ABC):
    def __init__(self, plate, km=0):
        self.plate = plate
        self._km = km

    @property
    def km(self):
        return self._km

    def drive(self, d):
        self._km += d

    @abstractmethod
    def cost(self, d):
        ...

class Car(Vehicle):
    def cost(self, d):
        return 0.5 * d

class Truck(Vehicle):
    def __init__(self, plate, load, km=0):
        self.load = load

    def cost(self, d):
        return (1 + self.load / 10) * d

def trip_cost(fleet, d):
    total = 0
    for v in fleet:
        if type(v) == Car:
            total += 0.5 * d
    return total`,
setup:R`def raises(f):
    try:
        f()
    except ValueError:
        return True
    return False`,
T:[["Truck('T1', 20).plate","'T1'"],["(lambda t: (t.drive(30), t.km)[1])(Truck('T1', 20, 5))","35"],["trip_cost([Car('A'), Truck('B', 10)], 100)","250.0"],["raises(lambda: Car('A').drive(-5))","True"],["raises(lambda: Car('A').drive(0))","True"],["__import__('inspect').isabstract(Vehicle)","True"]],
h:["A subclass that defines <code>__init__</code> replaces the parent's: call it yourself.","The trip total should ask each vehicle, not check its type.","A method that changes state should check its input first."],
sol:R`from abc import ABC, abstractmethod

class Vehicle(ABC):
    def __init__(self, plate, km=0):
        self.plate = plate
        self._km = km

    @property
    def km(self):
        return self._km

    def drive(self, d):
        if d <= 0:
            raise ValueError("distance must be positive")
        self._km += d

    @abstractmethod
    def cost(self, d):
        ...

class Car(Vehicle):
    def cost(self, d):
        return 0.5 * d

class Truck(Vehicle):
    def __init__(self, plate, load, km=0):
        super().__init__(plate, km)
        self.load = load

    def cost(self, d):
        return (1 + self.load / 10) * d

def trip_cost(fleet, d):
    return sum(v.cost(d) for v in fleet)`,
why:`All four pillars in one small model: the ABC is the abstraction, the property and the check in <code>drive</code> are encapsulation, <code>super().__init__</code> makes inheritance work, and <code>trip_cost</code> relies on polymorphism, so a new vehicle type needs no change there.`,
w:["Read each failing test and ask which pillar it's about.","Each bug breaks one pillar: setup not inherited, a rule not enforced, a type check instead of polymorphism.",["drive: validate d > 0, then add","Truck.__init__: super().__init__(plate, km) first","trip_cost: sum(v.cost(d) for v in fleet)"],"Fixing trip_cost by adding an elif for Truck: it passes today and breaks with the next vehicle type."]});

P({id:"xc2",tp:"lld",c:"lld.solid",t:"A report job you can extend and test (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Fill the four blanks. New output formats register themselves with the <code>@formatter(name)</code> decorator, so <code>ReportJob</code> never changes when a format is added (open/closed). <code>ReportJob</code> only orchestrates (single responsibility) and receives its storage from outside (dependency inversion), so the tests can pass a <code>MemoryStorage</code>. <code>run(rows)</code> formats the rows, saves the text and returns how many rows there were.`,
sig:"ReportJob(fmt, storage).run(rows)",
st:R`FORMATTERS = {}

def formatter(name):
    def deco(fn):
        FORMATTERS[name] = ___
        return fn
    return deco

@formatter("csv")
def to_csv(rows):
    return "\n".join(",".join(map(str, r)) for r in rows)

@formatter("tsv")
def to_tsv(rows):
    return "\n".join("\t".join(map(str, r)) for r in rows)

class ReportJob:
    def __init__(self, fmt, ___):
        self.fmt = fmt
        self.storage = storage

    def run(self, rows):
        text = FORMATTERS[self.___](rows)
        self.storage.___(text)
        return len(rows)

class MemoryStorage:
    def __init__(self):
        self.saved = []

    def save(self, text):
        self.saved.append(text)`,
setup:R`@formatter("upper")
def to_upper(rows):
    return " ".join(str(v).upper() for r in rows for v in r)`,
T:[["ReportJob('csv', MemoryStorage()).run([[1, 2], [3, 4]])","2"],["(lambda s: (ReportJob('csv', s).run([[1, 2], [3, 4]]), s.saved)[1])(MemoryStorage())","['1,2\\n3,4']"],["(lambda s: (ReportJob('tsv', s).run([['a', 'b']]), s.saved[0])[1])(MemoryStorage())","'a\\tb'"],["(lambda s: (ReportJob('upper', s).run([['x', 'y']]), s.saved[0])[1])(MemoryStorage())","'X Y'"],["sorted(FORMATTERS)","['csv', 'tsv', 'upper']"]],
h:["The decorator must store the function it decorates.","The storage is a constructor parameter.","Look the formatter up by the job's format name, then call the storage's method."],
sol:R`FORMATTERS = {}

def formatter(name):
    def deco(fn):
        FORMATTERS[name] = fn
        return fn
    return deco

@formatter("csv")
def to_csv(rows):
    return "\n".join(",".join(map(str, r)) for r in rows)

@formatter("tsv")
def to_tsv(rows):
    return "\n".join("\t".join(map(str, r)) for r in rows)

class ReportJob:
    def __init__(self, fmt, storage):
        self.fmt = fmt
        self.storage = storage

    def run(self, rows):
        text = FORMATTERS[self.fmt](rows)
        self.storage.save(text)
        return len(rows)

class MemoryStorage:
    def __init__(self):
        self.saved = []

    def save(self, text):
        self.saved.append(text)`,
why:`The test adds an "upper" format after the code is written and <code>ReportJob</code> handles it untouched (open/closed). Because storage is injected, the test checks what was saved without a real file or database (dependency inversion).`,
w:["Hard-code an if/elif on format names inside run, and create a file writer there.","Register formatters in a dict and pass the storage in.",["Decorator stores fn under its name","ReportJob takes storage as a parameter","run looks up FORMATTERS[self.fmt]","run calls self.storage.save(text) and returns len(rows)"],"Storing the result of calling fn (fn()) instead of fn itself."]});

P({id:"xc3",tp:"lld",c:"lld.uml",t:"From class diagram to code (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Turn this diagram into code by filling the blanks:<br><code>Library 1 ◆── 1..* Shelf</code> (composition: the library creates and owns its shelves)<br><code>Shelf 1 ◇── * Book</code> (aggregation: books are passed in and exist on their own)<br><code>Ebook ──▷ Book</code> (inheritance)<br><code>Library.find(title)</code> returns the shelf name holding that title, or <code>None</code>.`,
sig:"class Book / Ebook / Shelf / Library",
st:R`class Book:
    def __init__(self, title):
        self.title = title

class Ebook(___):
    def __init__(self, title, mb):
        super().__init__(title)
        self.mb = mb

class Shelf:
    def __init__(self, name):
        self.name = name
        self.books = []

    def add(self, book):
        self.books.___(book)

class Library:
    def __init__(self, shelf_names):
        self.shelves = [___(n) for n in shelf_names]

    def find(self, title):
        for shelf in self.shelves:
            if any(b.title == title for b in shelf.___):
                return shelf.name
        return None`,
T:[["isinstance(Ebook('Dune', 3), Book)","True"],["[s.name for s in Library(['A', 'B']).shelves]","['A', 'B']"],["(lambda lib: (lib.shelves[1].add(Book('Emma')), lib.find('Emma'))[1])(Library(['A', 'B']))","'B'"],["Library(['A']).find('Nope') is None","True"],["(lambda b, lib: (lib.shelves[0].add(b), b is lib.shelves[0].books[0])[1])(Book('X'), Library(['A']))","True"]],
h:["Inheritance is written in the class line.","A shelf just keeps a reference to each book it's given.","Composition: the library builds its own shelves."],
sol:R`class Book:
    def __init__(self, title):
        self.title = title

class Ebook(Book):
    def __init__(self, title, mb):
        super().__init__(title)
        self.mb = mb

class Shelf:
    def __init__(self, name):
        self.name = name
        self.books = []

    def add(self, book):
        self.books.append(book)

class Library:
    def __init__(self, shelf_names):
        self.shelves = [Shelf(n) for n in shelf_names]

    def find(self, title):
        for shelf in self.shelves:
            if any(b.title == title for b in shelf.books):
                return shelf.name
        return None`,
why:`Each diagram line has a code shape: the triangle is a base class, the hollow diamond is a stored reference to something passed in (the same Book object), and the filled diamond is a part the whole creates itself.`,
w:["Write the classes with no relationships, then bolt them on.","Read each line of the diagram and pick its code shape.",["Ebook(Book): inheritance","Shelf.add appends the given book: aggregation","Library builds Shelf(n) for each name: composition","find scans shelf.books"],"Making Library take ready-made shelves: that's aggregation, not the composition the diagram asks for."]});

P({id:"xc4",tp:"lld",c:"lld.composition",t:"Fix the robot built from parts",d:"E",pr:1,kind:"bug",
p:`A <code>Robot</code> is composed of a mover (<code>Wheels</code> or <code>Rotor</code>) and a <code>Battery</code>. <code>go()</code> asks the mover to move using the robot's battery. Each robot must have <b>its own</b> battery unless one is passed in, and <code>swap(mover)</code> replaces the mover and returns the robot so calls can chain (<code>r.swap(Rotor()).go()</code>). The code has <b>three bugs</b>. Find and fix them.`,
sig:"Robot(mover, battery=None)",
st:R`class Battery:
    def __init__(self, charge=100):
        self.charge = charge

    def use(self, n):
        if n > self.charge:
            return False
        self.charge -= n
        return True

class Wheels:
    cost = 10
    def move(self, battery):
        return "rolled" if battery.use(self.cost) else "stuck"

class Rotor:
    cost = 30
    def move(self, battery):
        return "flew" if battery.use(self.cost) else "stuck"

class Robot:
    def __init__(self, mover, battery=Battery()):
        self.mover = mover
        self.battery = battery

    def go(self):
        return self.mover.move()

    def swap(self, mover):
        self.mover = mover
        return mover`,
T:[["Robot(Wheels()).go()","'rolled'"],["(lambda a, b: (a.go(), a.go(), b.battery.charge)[2])(Robot(Rotor()), Robot(Rotor()))","100"],["(lambda r: r.swap(Rotor()).go())(Robot(Wheels()))","'flew'"],["Robot(Rotor(), Battery(20)).go()","'stuck'"],["(lambda r: (r.go(), r.go(), r.battery.charge)[2])(Robot(Wheels(), Battery(50)))","30"]],
h:["A default value is created once, when the function is defined.","The mover needs to know which battery to use.","Chaining needs the robot back, not the part."],
sol:R`class Battery:
    def __init__(self, charge=100):
        self.charge = charge

    def use(self, n):
        if n > self.charge:
            return False
        self.charge -= n
        return True

class Wheels:
    cost = 10
    def move(self, battery):
        return "rolled" if battery.use(self.cost) else "stuck"

class Rotor:
    cost = 30
    def move(self, battery):
        return "flew" if battery.use(self.cost) else "stuck"

class Robot:
    def __init__(self, mover, battery=None):
        self.mover = mover
        self.battery = battery if battery is not None else Battery()

    def go(self):
        return self.mover.move(self.battery)

    def swap(self, mover):
        self.mover = mover
        return self`,
why:`The robot is just its parts plus delegation: swap a part and the behaviour changes at runtime. Each composed object needs its own parts (no shared default instance), and delegation must pass along whatever the part needs.`,
w:["Run the tests and read which one fails first.","Composition bugs: a shared part, a delegation call missing its argument, a chain returning the wrong object.",["battery=None, create Battery() inside","go: self.mover.move(self.battery)","swap: return self"],"Writing battery=Battery() as a default: every robot then shares one battery."]});

P({id:"xc5",tp:"lld",c:"lld.creational",t:"A shape factory and a query builder (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Fill the four blanks. <code>@shape(name)</code> registers a class in <code>SHAPES</code>, and <code>make_shape(name, *args)</code> builds one by name (unknown names raise <code>ValueError</code>), so a new shape never edits the factory. <code>QueryBuilder</code> is a builder: <code>where</code> and <code>limit</code> return the builder so calls chain, and <code>build()</code> returns the SQL text, joining several conditions with <code>AND</code>.`,
sig:"make_shape(name, *args); QueryBuilder(table)",
st:R`SHAPES = {}

def shape(name):
    def deco(cls):
        SHAPES[name] = ___
        return cls
    return deco

@shape("circle")
class Circle:
    def __init__(self, r):
        self.r = r
    def area(self):
        return round(3.14159 * self.r ** 2, 2)

@shape("square")
class Square:
    def __init__(self, s):
        self.s = s
    def area(self):
        return self.s * self.s

def make_shape(name, *args):
    if name not in SHAPES:
        raise ValueError("unknown shape " + name)
    return SHAPES[name](___)

class QueryBuilder:
    def __init__(self, table):
        self.table, self.wheres, self.limit_n = table, [], None

    def where(self, cond):
        self.wheres.append(cond)
        return ___

    def limit(self, n):
        self.limit_n = n
        return self

    def build(self):
        sql = "SELECT * FROM " + self.table
        if self.wheres:
            sql += " WHERE " + " AND ".join(self.___)
        if self.limit_n is not None:
            sql += f" LIMIT {self.limit_n}"
        return sql`,
setup:R`@shape("rect")
class RectShape:
    def __init__(self, w, h):
        self.w, self.h = w, h
    def area(self):
        return self.w * self.h

def raises(f):
    try:
        f()
    except ValueError:
        return True
    return False`,
T:[["make_shape('square', 3).area()","9"],["make_shape('circle', 1).area()","3.14"],["make_shape('rect', 2, 5).area()","10"],["raises(lambda: make_shape('hexagon', 1))","True"],["QueryBuilder('users').where('age > 18').where('active = 1').limit(5).build()","'SELECT * FROM users WHERE age > 18 AND active = 1 LIMIT 5'"],["QueryBuilder('t').build()","'SELECT * FROM t'"]],
h:["The registry maps a name to the class itself.","Pass every argument through with *.","A chainable method returns the builder."],
sol:R`SHAPES = {}

def shape(name):
    def deco(cls):
        SHAPES[name] = cls
        return cls
    return deco

@shape("circle")
class Circle:
    def __init__(self, r):
        self.r = r
    def area(self):
        return round(3.14159 * self.r ** 2, 2)

@shape("square")
class Square:
    def __init__(self, s):
        self.s = s
    def area(self):
        return self.s * self.s

def make_shape(name, *args):
    if name not in SHAPES:
        raise ValueError("unknown shape " + name)
    return SHAPES[name](*args)

class QueryBuilder:
    def __init__(self, table):
        self.table, self.wheres, self.limit_n = table, [], None

    def where(self, cond):
        self.wheres.append(cond)
        return self

    def limit(self, n):
        self.limit_n = n
        return self

    def build(self):
        sql = "SELECT * FROM " + self.table
        if self.wheres:
            sql += " WHERE " + " AND ".join(self.wheres)
        if self.limit_n is not None:
            sql += f" LIMIT {self.limit_n}"
        return sql`,
why:`The tests register a rectangle after the factory is written, and <code>make_shape</code> builds it untouched: that's the point of a registry. The builder collects options step by step and only assembles the SQL in <code>build()</code>, so optional parts stay readable.`,
w:["An if/elif on shape names, and a constructor with every SQL option as a positional argument.","Registry for the factory; chainable steps for the builder.",["deco stores cls under name","make_shape returns SHAPES[name](*args)","where appends and returns self","build joins self.wheres with AND"],"Returning cond or None from where, which breaks the chain on the second call."]});

// ---------- constraints for the existing problems ----------
// lld.oop
PX("ld1",{cons:["Temperatures are ints or floats"]});
PX("lo25",{cons:["Days are ints; prices and quantities are non-negative"]});
PX("blld-oop-1",{cons:["0 ≤ hours ≤ 100; rate > 0"]});
PX("x1",{cons:["3 ≤ n ≤ 10"]});
PX("oc1",{cons:["0 ≤ big, medium, small ≤ 1000","car_type is 1, 2 or 3"]});
PX("oc2",{cons:["1 ≤ steps ≤ 100","At most 5000 calls"]});
PX("oc3",{cons:["Timestamps for each key arrive in increasing order","At most 2 × 10^5 calls"]});
PX("oc4",{cons:["Timestamps arrive in non-decreasing order"]});
PX("oc5",{cons:["Prices are non-negative; qty ≥ 1"]});
// lld.solid
PX("lo26",{cons:["Prices are integer cents","0 ≤ pct ≤ 100"]});
// lld.creational
P({id:"xc6",tp:"lld",c:"lld.strategy",t:"Pricing strategies you can swap (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Fill the four blanks. A <code>Checkout</code> prices a basket with a strategy: either the name of one in <code>PRICING</code> or any function <code>total → price</code>. Unknown names raise <code>ValueError</code>. <code>set_strategy</code> swaps the strategy at runtime and returns the checkout so calls chain.`,
sig:"Checkout(strategy='regular')",
st:R`def regular(total):
    return total

def member(total):
    return round(total * 0.9, 2)

def clearance(total):
    return round(total * 0.5, 2)

PRICING = {"regular": regular, "member": member, "clearance": clearance}

class Checkout:
    def __init__(self, strategy="regular"):
        self.set_strategy(strategy)

    def set_strategy(self, strategy):
        if isinstance(strategy, str):
            if strategy not in ___:
                raise ValueError("unknown pricing " + strategy)
            strategy = PRICING[___]
        self.strategy = strategy
        return ___

    def total(self, prices):
        return self.___(sum(prices))`,
setup:R`def raises(f):
    try:
        f()
    except ValueError:
        return True
    return False`,
T:[["Checkout().total([10, 20])","30"],["Checkout('member').total([10, 20])","27.0"],["Checkout().set_strategy('clearance').total([9, 3])","6.0"],["Checkout().set_strategy(lambda t: t - 1).total([5])","4"],["raises(lambda: Checkout('vip'))","True"]],
h:["Check the name against the dict of strategies.","Look the function up by its name.","Return the checkout itself so calls chain; call the stored strategy."],
sol:R`def regular(total):
    return total

def member(total):
    return round(total * 0.9, 2)

def clearance(total):
    return round(total * 0.5, 2)

PRICING = {"regular": regular, "member": member, "clearance": clearance}

class Checkout:
    def __init__(self, strategy="regular"):
        self.set_strategy(strategy)

    def set_strategy(self, strategy):
        if isinstance(strategy, str):
            if strategy not in PRICING:
                raise ValueError("unknown pricing " + strategy)
            strategy = PRICING[strategy]
        self.strategy = strategy
        return self

    def total(self, prices):
        return self.strategy(sum(prices))`,
why:`<code>Checkout</code> never knows which pricing rule it has: it calls <code>self.strategy</code>. Strategies are plain functions, so a test (or a new campaign) can pass a lambda without touching the class.`,
w:["An if/elif inside total for every pricing rule.","Store one function and call it; resolve names through a dict.",["Validate a name with 'in PRICING'","Replace the name with PRICING[strategy]","set_strategy returns self","total calls self.strategy(sum(prices))"],"Calling the strategy when storing it (PRICING[strategy]()) instead of storing the function."]});

P({id:"xc7",tp:"lld",c:"lld.observer",t:"Fix the event bus",d:"E",pr:1,kind:"bug",
p:`<code>publish(event, data)</code> must call every subscriber of that event in order and return the list of their results. Publishing an event nobody subscribed to returns <code>[]</code>. A subscriber that raises contributes <code>"error"</code> to the results, and the others still run. Subscribers may unsubscribe themselves while being called. The code has <b>three bugs</b>. Find and fix them.`,
sig:"EventBus()",
st:R`class EventBus:
    def __init__(self):
        self.subs = {}

    def subscribe(self, event, fn):
        self.subs.setdefault(event, []).append(fn)
        return lambda: self.subs[event].remove(fn)

    def publish(self, event, data):
        results = []
        for fn in self.subs[event]:
            try:
                results.append(fn(data))
            except Exception:
                return results
        return results`,
setup:R`def boom(d):
    raise RuntimeError("down")

def once_test():
    b, log = EventBus(), []
    def once(d):
        log.append("once")
        off()
    off = b.subscribe("e", once)
    b.subscribe("e", lambda d: log.append("other"))
    b.publish("e", 1)
    b.publish("e", 2)
    return log`,
T:[["EventBus().publish('x', 1)","[]"],["(lambda b: (b.subscribe('p', lambda d: d * 2), b.subscribe('p', lambda d: d + 1), b.publish('p', 5))[2])(EventBus())","[10, 6]"],["(lambda b: (b.subscribe('p', boom), b.subscribe('p', str), b.publish('p', 5))[2])(EventBus())","['error', '5']"],["once_test()","['once', 'other', 'other']"],["(lambda b: (b.subscribe('e', str)(), b.publish('e', 1))[1])(EventBus())","[]"]],
h:["An event with no subscribers isn't in the dict yet.","One failing subscriber must not stop the loop.","Changing a list while looping over it skips items."],
sol:R`class EventBus:
    def __init__(self):
        self.subs = {}

    def subscribe(self, event, fn):
        self.subs.setdefault(event, []).append(fn)
        return lambda: self.subs[event].remove(fn)

    def publish(self, event, data):
        results = []
        for fn in list(self.subs.get(event, [])):
            try:
                results.append(fn(data))
            except Exception:
                results.append("error")
        return results`,
why:`A publisher must survive its subscribers: no subscribers, a failing subscriber, or one that unsubscribes mid-publish are all normal events in a real system.`,
w:["Run the tests: each failure points at one robustness problem.","Default for missing events, isolate failures, iterate over a copy.",["self.subs.get(event, [])","wrap it in list(...) before looping","except: append 'error' and continue"],"Catching the error but still returning early, so later subscribers never hear about the event."]});

P({id:"xc8",tp:"lld",c:"lld.decorator",t:"Caching and logging wrappers (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>Cached</code> and <code>Logged</code> wrap anything with a <code>get(key)</code> method and have that same method themselves, so they stack in any order. <code>Cached</code> asks the inner object only for keys it hasn't seen; <code>Logged</code> records each key it's asked for and passes the call on. <code>shout</code> is the function form: a decorator that upper-cases a function's result and keeps its name. Fill the four blanks.`,
sig:"Cached(inner), Logged(inner, log), shout(fn)",
st:R`import functools

class Api:
    def __init__(self):
        self.calls = 0

    def get(self, key):
        self.calls += 1
        return key.upper()

class Cached:
    def __init__(self, inner):
        self.inner, self.cache = inner, {}

    def get(self, key):
        if key not in self.cache:
            self.cache[key] = self.inner.___(key)
        return self.cache[key]

class Logged:
    def __init__(self, inner, log):
        self.inner, self.log = inner, log

    def get(self, key):
        self.log.append(key)
        return ___

def shout(fn):
    @functools.___(fn)
    def wrapper(*args):
        return fn(*args).upper()
    return ___`,
setup:R`@shout
def hello(name):
    "Say hi."
    return "hi " + name

def stack(order):
    api, log = Api(), []
    if order == "log-outside":
        c = Logged(Cached(api), log)
    else:
        c = Cached(Logged(api, log))
    c.get("a"); c.get("a"); c.get("b")
    return api.calls, len(log)`,
T:[["Cached(Api()).get('x')","'X'"],["Logged(Api(), []).get('y')","'Y'"],["stack('log-outside')","(2, 3)"],["stack('cache-outside')","(2, 2)"],["hello('ann')","'HI ANN'"],["hello.__name__","'hello'"]],
h:["Delegate to the same method on the wrapped object.","The logger must still return the real result.","<code>functools.wraps</code> keeps the name; the decorator returns the wrapper."],
sol:R`import functools

class Api:
    def __init__(self):
        self.calls = 0

    def get(self, key):
        self.calls += 1
        return key.upper()

class Cached:
    def __init__(self, inner):
        self.inner, self.cache = inner, {}

    def get(self, key):
        if key not in self.cache:
            self.cache[key] = self.inner.get(key)
        return self.cache[key]

class Logged:
    def __init__(self, inner, log):
        self.inner, self.log = inner, log

    def get(self, key):
        self.log.append(key)
        return self.inner.get(key)

def shout(fn):
    @functools.wraps(fn)
    def wrapper(*args):
        return fn(*args).upper()
    return wrapper`,
why:`Both stacks call the API twice (the cache works either way), but the logger sees 3 calls when it's outside the cache and only the 2 misses when it's inside. Same parts, different order, different behaviour.`,
w:["A subclass for every combination: CachedLoggedApi, LoggedCachedApi…","Wrappers with the same method, stacked in the order you want.",["Cached: self.inner.get(key) on a miss","Logged: record, then return self.inner.get(key)","shout: @functools.wraps(fn) on wrapper, return wrapper"],"Forgetting to return the inner result in Logged, so the wrapped call returns None."]});

P({id:"xc9",tp:"lld",c:"lld.state",t:"Fix the turnstile state machine",d:"E",pr:1,kind:"bug",
p:`A turnstile starts <code>"locked"</code>. A coin unlocks it, a push locks it again, a fault breaks it from either state, and a repair brings a broken turnstile back to locked. <code>fire(event)</code> follows the transition table, records <code>(from, event, to)</code> in <code>history</code>, and returns the new state. An event that isn't allowed in the current state raises <code>ValueError</code> and changes nothing. The code has <b>three bugs</b>. Find and fix them.`,
sig:"Turnstile()",
st:R`TRANSITIONS = {
    ("locked", "coin"): "unlocked",
    ("unlocked", "coin"): "unlocked",
    ("unlocked", "push"): "locked",
    ("locked", "fault"): "broken",
    ("unlocked", "fault"): "broken",
    ("broken", "repair"): "locked",
}

class Turnstile:
    def __init__(self):
        self.state = "unlocked"
        self.history = []

    def fire(self, event):
        nxt = TRANSITIONS.get((self.state, event))
        if nxt is None:
            self.state = "broken"
            return self.state
        self.history.append((self.state, event, nxt))
        self.state = event
        return self.state`,
setup:R`def refused(t, event):
    try:
        t.fire(event)
    except ValueError:
        return True
    return False`,
T:[["Turnstile().state","'locked'"],["Turnstile().fire('coin')","'unlocked'"],["(lambda t: (refused(t, 'push'), t.state))(Turnstile())","(True, 'locked')"],["(lambda t: (t.fire('coin'), t.fire('push'), t.history)[2])(Turnstile())","[('locked', 'coin', 'unlocked'), ('unlocked', 'push', 'locked')]"],["(lambda t: (t.fire('fault'), t.fire('repair'))[1])(Turnstile())","'locked'"]],
h:["Read the spec's starting state again.","An invalid event must leave the state alone and raise.","The new state comes from the table, not from the event's name."],
sol:R`TRANSITIONS = {
    ("locked", "coin"): "unlocked",
    ("unlocked", "coin"): "unlocked",
    ("unlocked", "push"): "locked",
    ("locked", "fault"): "broken",
    ("unlocked", "fault"): "broken",
    ("broken", "repair"): "locked",
}

class Turnstile:
    def __init__(self):
        self.state = "locked"
        self.history = []

    def fire(self, event):
        nxt = TRANSITIONS.get((self.state, event))
        if nxt is None:
            raise ValueError(f"can't {event} when {self.state}")
        self.history.append((self.state, event, nxt))
        self.state = nxt
        return self.state`,
why:`The table is the whole design: one lookup decides every move, anything missing is refused, and the history gives you an audit trail for free.`,
w:["Write a method per event full of ifs.","One table lookup; refuse what isn't there.",["start in 'locked'","nxt = TRANSITIONS.get((state, event))","None → raise ValueError, state untouched","record history, then state = nxt"],"Treating an invalid event as a fault and moving to 'broken', which hides bugs in the caller."]});

P({id:"xc10",tp:"lld",c:"lld.adapter",t:"Adapters behind a notification facade (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Your code sends messages with <code>send(to, text)</code>. Two existing libraries don't fit: <code>LegacySms.dispatch(number, body, priority)</code> and <code>MailClient.compose(msg_dict)</code>. Write adapters for both, then <code>NotifyFacade.notify(user, text)</code>, which sends through each channel in <code>user["prefs"]</code> using the address stored under that channel's name and returns the list of results. Fill the four blanks.`,
sig:"SmsAdapter, MailAdapter, NotifyFacade",
st:R`class LegacySms:
    def dispatch(self, number, body, priority):
        return f"SMS[{priority}] {number}: {body}"

class MailClient:
    def compose(self, msg):
        return "MAIL " + msg["rcpt"] + ": " + msg["subject"]

class SmsAdapter:
    def __init__(self, legacy):
        self.legacy = legacy

    def send(self, to, text):
        return self.legacy.___(to, text, "normal")

class MailAdapter:
    def __init__(self, client):
        self.client = client

    def send(self, to, text):
        return self.client.compose({"rcpt": ___, "subject": text})

class NotifyFacade:
    def __init__(self):
        self.channels = {"sms": SmsAdapter(LegacySms()), "mail": ___(MailClient())}

    def notify(self, user, text):
        return [self.channels[c].___(user[c], text) for c in user["prefs"]]`,
T:[["SmsAdapter(LegacySms()).send('555', 'hi')","'SMS[normal] 555: hi'"],["MailAdapter(MailClient()).send('a@x.io', 'hello')","'MAIL a@x.io: hello'"],["NotifyFacade().notify({'sms': '555', 'mail': 'a@x.io', 'prefs': ['mail', 'sms']}, 'hi')","['MAIL a@x.io: hi', 'SMS[normal] 555: hi']"],["NotifyFacade().notify({'sms': '9', 'prefs': ['sms']}, 'yo')","['SMS[normal] 9: yo']"],["NotifyFacade().notify({'prefs': []}, 'x')","[]"]],
h:["Call the legacy library's own method name.","The recipient goes into the dict the mail client wants.","The facade wraps the mail client in its adapter, then calls the common method."],
sol:R`class LegacySms:
    def dispatch(self, number, body, priority):
        return f"SMS[{priority}] {number}: {body}"

class MailClient:
    def compose(self, msg):
        return "MAIL " + msg["rcpt"] + ": " + msg["subject"]

class SmsAdapter:
    def __init__(self, legacy):
        self.legacy = legacy

    def send(self, to, text):
        return self.legacy.dispatch(to, text, "normal")

class MailAdapter:
    def __init__(self, client):
        self.client = client

    def send(self, to, text):
        return self.client.compose({"rcpt": to, "subject": text})

class NotifyFacade:
    def __init__(self):
        self.channels = {"sms": SmsAdapter(LegacySms()), "mail": MailAdapter(MailClient())}

    def notify(self, user, text):
        return [self.channels[c].send(user[c], text) for c in user["prefs"]]`,
why:`The adapters make two unlike libraries look the same (<code>send</code>), and the facade hides the channel choice behind one call. Adding push notifications later is one adapter and one dict entry.`,
w:["Call dispatch and compose directly from notify with an if per channel.","Adapt each library to send(to, text), then let the facade loop.",["SmsAdapter.send → legacy.dispatch(to, text, 'normal')","MailAdapter.send → client.compose({'rcpt': to, 'subject': text})","facade stores MailAdapter(MailClient())","notify calls .send for each preferred channel"],"Putting library-specific details (priority, the message dict) into the facade instead of the adapters."]});

P({id:"xc11",tp:"lld",c:"lld.command",t:"Undo and redo with command objects (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>Insert</code> is a command: <code>do(doc)</code> inserts its text and <code>undo(doc)</code> removes it again. <code>Doc.run(cmd)</code> executes a command and records it; a new command clears the redo history. <code>undo()</code> and <code>redo()</code> move commands between the two stacks and return <code>False</code> when there's nothing to do. Fill the four blanks.`,
sig:"Doc().run(Insert(pos, s))",
st:R`class Insert:
    def __init__(self, pos, s):
        self.pos, self.s = pos, s

    def do(self, doc):
        doc.text = doc.text[:self.pos] + self.s + doc.text[self.pos:]

    def undo(self, doc):
        doc.text = doc.text[:self.pos] + doc.text[self.pos + len(self.s):]

class Doc:
    def __init__(self):
        self.text, self.undos, self.redos = "", [], []

    def run(self, cmd):
        cmd.do(self)
        self.undos.append(cmd)
        self.redos.___()

    def undo(self):
        if not self.undos:
            return False
        cmd = self.undos.___()
        cmd.undo(self)
        self.redos.append(cmd)
        return True

    def redo(self):
        if not self.redos:
            return False
        cmd = self.redos.pop()
        cmd.___(self)
        self.undos.append(___)
        return True`,
T:[["(lambda d: (d.run(Insert(0, 'ab')), d.run(Insert(2, 'c')), d.text)[2])(Doc())","'abc'"],["(lambda d: (d.run(Insert(0, 'ab')), d.run(Insert(2, 'c')), d.undo(), d.text)[3])(Doc())","'ab'"],["(lambda d: (d.run(Insert(0, 'ab')), d.undo(), d.redo(), d.text)[3])(Doc())","'ab'"],["(lambda d: (d.run(Insert(0, 'ab')), d.undo(), d.run(Insert(0, 'x')), d.redo(), d.text)[3:])(Doc())","(False, 'x')"],["Doc().undo()","False"],["(lambda d: (d.run(Insert(0, 'a')), d.run(Insert(1, 'b')), d.undo(), d.undo(), d.redo(), d.redo(), d.undo(), d.text)[7])(Doc())","'a'"]],
h:["A new command invalidates the redo history.","Take the most recent command off the undo stack.","Redo runs the command again and puts it back on the undo stack."],
sol:R`class Insert:
    def __init__(self, pos, s):
        self.pos, self.s = pos, s

    def do(self, doc):
        doc.text = doc.text[:self.pos] + self.s + doc.text[self.pos:]

    def undo(self, doc):
        doc.text = doc.text[:self.pos] + doc.text[self.pos + len(self.s):]

class Doc:
    def __init__(self):
        self.text, self.undos, self.redos = "", [], []

    def run(self, cmd):
        cmd.do(self)
        self.undos.append(cmd)
        self.redos.clear()

    def undo(self):
        if not self.undos:
            return False
        cmd = self.undos.pop()
        cmd.undo(self)
        self.redos.append(cmd)
        return True

    def redo(self):
        if not self.redos:
            return False
        cmd = self.redos.pop()
        cmd.do(self)
        self.undos.append(cmd)
        return True`,
why:`The document never needs to know what an Insert is: it just calls <code>do</code> and <code>undo</code>. Any new command (Delete, Replace, a macro of several) works with the same two stacks.`,
w:["Save a full copy of the text after every edit.","Store command objects on two stacks and move them between.",["run: do, push to undos, clear redos","undo: pop undos, cmd.undo, push to redos","redo: pop redos, cmd.do, push to undos"],"Forgetting to clear the redo stack, so redo re-applies an edit from an abandoned history."]});

// lld.strategy
PX("ld7",{cons:["0 < weight ≤ 1000 kg; 0 ≤ distance ≤ 10,000 km"]});
PX("lo30",{cons:["Prices are integer cents; multipliers and percentages are non-negative"]});
// lld.state
PX("lo33",{cons:["Days are non-negative ints"]});
// lld.adapter
PX("lo34",{cons:["Times are within one day","At most 1000 busy intervals"]});
// lld.command
P({id:"xc12",tp:"lld",c:"lld.approach",t:"From requirements to a small working core (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Requirements: "A gym has classes with a title and a capacity. A member books a class; a member can't book the same class twice, and a full class refuses bookings. Staff can see a class's roster." The nouns became <code>Member</code>, <code>GymClass</code> and <code>Gym</code>; the verbs became methods. Fill the four blanks so the core flow works. <code>book</code> raises <code>KeyError</code> for an unknown class and returns True or False.`,
sig:"Gym().book(member, title)",
st:R`class Member:
    def __init__(self, name):
        self.name = name

class GymClass:
    def __init__(self, title, capacity):
        self.title, self.capacity = title, capacity
        self.members = []

    def is_full(self):
        return len(self.members) >= self.___

class Gym:
    def __init__(self):
        self.classes = {}

    def add_class(self, title, capacity):
        self.classes[title] = ___(title, capacity)

    def book(self, member, title):
        c = self.classes.get(title)
        if c is None:
            raise KeyError(title)
        if member in c.members or c.___():
            return False
        c.members.___(member)
        return True

    def roster(self, title):
        return sorted(m.name for m in self.classes[title].members)`,
setup:R`def gym_with(capacity):
    g = Gym()
    g.add_class("yoga", capacity)
    return g

def unknown_class():
    try:
        Gym().book(Member("x"), "boxing")
    except KeyError:
        return True
    return False`,
T:[["(lambda g, a: (g.book(a, 'yoga'), g.roster('yoga')))(gym_with(2), Member('ana'))","(True, ['ana'])"],["(lambda g, a: (g.book(a, 'yoga'), g.book(a, 'yoga')))(gym_with(2), Member('ana'))","(True, False)"],["(lambda g: [g.book(Member(n), 'yoga') for n in 'abc'])(gym_with(2))","[True, True, False]"],["unknown_class()","True"],["(lambda g: (g.book(Member('zed'), 'yoga'), g.book(Member('amy'), 'yoga'), g.roster('yoga'))[2])(gym_with(3))","['amy', 'zed']"]],
h:["A class is full when its member count reaches its capacity.","The gym creates and owns its classes.","Check \"full\" with the class's own method, then add the member."],
sol:R`class Member:
    def __init__(self, name):
        self.name = name

class GymClass:
    def __init__(self, title, capacity):
        self.title, self.capacity = title, capacity
        self.members = []

    def is_full(self):
        return len(self.members) >= self.capacity

class Gym:
    def __init__(self):
        self.classes = {}

    def add_class(self, title, capacity):
        self.classes[title] = GymClass(title, capacity)

    def book(self, member, title):
        c = self.classes.get(title)
        if c is None:
            raise KeyError(title)
        if member in c.members or c.is_full():
            return False
        c.members.append(member)
        return True

    def roster(self, title):
        return sorted(m.name for m in self.classes[title].members)`,
why:`Every requirement maps to one place in the code: capacity and fullness on GymClass, booking rules on Gym, the roster as a query. A new rule (waiting lists, membership tiers) now has an obvious home.`,
w:["One big function with dicts for everything.","Turn nouns into classes and verbs into methods, with each rule beside its data.",["is_full: len(members) >= capacity","add_class creates GymClass(title, capacity)","book: unknown → KeyError; duplicate or full → False","append the member, return True"],"Checking fullness in Gym with len(c.members) == 10, duplicating knowledge GymClass already has."]});

P({id:"xc13",tp:"lld",c:"lld.concurrency",t:"Fix the optimistic stock update",d:"E",pr:1,kind:"bug",
p:`Stock is stored as <code>(qty, version)</code>. <code>write(sku, qty, expected)</code> must succeed only if the version is still <code>expected</code>, and then <b>bump</b> the version, all inside the lock. <code>buy(inv, sku, n)</code> reads, refuses if there isn't enough stock, and tries to write; if another buyer got in first, it re-reads and tries again, at most <code>retries</code> times in all (the first try counts). The code has <b>three bugs</b>. Find and fix them. (The tests simulate a second buyer sneaking in.)`,
sig:"Inventory(), buy(inv, sku, n, retries=3)",
st:R`import threading

class Inventory:
    def __init__(self):
        self.data = {}
        self.lock = threading.Lock()

    def read(self, sku):
        return self.data.get(sku, (0, 0))

    def write(self, sku, qty, expected):
        with self.lock:
            _, ver = self.read(sku)
            if ver != expected:
                return False
            self.data[sku] = (qty, ver)
            return True

def buy(inv, sku, n, retries=3):
    qty, ver = inv.read(sku)
    for _ in range(retries):
        if inv.write(sku, qty - n, ver):
            return True
    return False`,
setup:R`class Racy(Inventory):
    # another buyer takes 1 item just before our first write
    def __init__(self, qty):
        super().__init__()
        self.data["a"] = (qty, 0)
        self.raced = False

    def write(self, sku, qty, expected):
        if not self.raced:
            self.raced = True
            q, v = self.read(sku)
            super().write(sku, q - 1, v)
        return super().write(sku, qty, expected)`,
T:[["(lambda inv: (inv.write('a', 5, 0), inv.read('a'))[1])(Inventory())","(5, 1)"],["(lambda inv: (inv.write('a', 5, 0), inv.write('a', 4, 0))[1])(Inventory())","False"],["(lambda inv: (buy(inv, 'a', 2), inv.read('a')[0]))(Racy(5))","(True, 2)"],["(lambda inv: (buy(inv, 'a', 3), inv.read('a')[0]))(Racy(3))","(False, 2)"],["(lambda inv: (inv.write('a', 1, 0), buy(inv, 'a', 2), inv.read('a')))(Inventory())[1:]","(False, (1, 1))"]],
h:["A successful write must change the version, or nobody can notice it.","Each retry needs fresh data.","Never sell more than you have."],
sol:R`import threading

class Inventory:
    def __init__(self):
        self.data = {}
        self.lock = threading.Lock()

    def read(self, sku):
        return self.data.get(sku, (0, 0))

    def write(self, sku, qty, expected):
        with self.lock:
            _, ver = self.read(sku)
            if ver != expected:
                return False
            self.data[sku] = (qty, ver + 1)
            return True

def buy(inv, sku, n, retries=3):
    for _ in range(retries):
        qty, ver = inv.read(sku)
        if qty < n:
            return False
        if inv.write(sku, qty - n, ver):
            return True
    return False`,
why:`The version is what makes conflicts visible: the other buyer's write bumps it, our first write fails, and the retry re-reads the real quantity (4) before buying 2. Checking stock on the fresh read stops overselling.`,
w:["Trust the first read and overwrite whatever is there.","Compare-and-set on a version, re-read on every retry.",["write: version must match, then store ver + 1","buy: read inside the loop","refuse if qty < n","retry when write returns False"],"Re-using the first read in every retry: the version never matches again, so the buy fails even though stock is available."]});

P({id:"xc14",tp:"lld",c:"lld.parking",t:"Smallest spot and a pricing strategy (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`A <code>Lot</code> knows each spot's size and gets its pricing rule from outside. <code>park(plate, size, now)</code> takes the smallest free spot that fits (S fits S/M/L, M fits M/L, L fits L), lowest id first among equals, and returns it, or <code>None</code>. <code>leave(plate, now)</code> frees the spot and returns the fee for the minutes parked, computed by the pricing strategy. Fill the four blanks.`,
sig:"Lot(spots, pricing)",
st:R`SIZES = {"S": 0, "M": 1, "L": 2}

def hourly(rate):
    return lambda minutes: rate * max(1, -(-minutes // 60))

class Lot:
    def __init__(self, spots, pricing):
        self.spots = spots        # spot id -> size
        self.pricing = pricing    # function: minutes -> fee
        self.parked = {}          # plate -> (spot, start)

    def park(self, plate, size, now):
        taken = {s for s, _ in self.parked.values()}
        fits = [s for s in self.spots if s not in taken and SIZES[self.spots[s]] >= SIZES[___]]
        if not fits:
            return None
        spot = min(fits, key=lambda s: (SIZES[self.spots[s]], ___))
        self.parked[plate] = (spot, now)
        return spot

    def leave(self, plate, now):
        spot, start = self.parked.___(plate)
        return self.___(now - start)`,
setup:R`SPOTS = {"A1": "S", "A2": "M", "B1": "L", "B2": "M"}`,
T:[["Lot(SPOTS, hourly(2)).park('car', 'M', 0)","'A2'"],["(lambda lot: [lot.park(p, 'M', 0) for p in ['c1', 'c2', 'c3', 'c4']])(Lot(SPOTS, hourly(2)))","['A2', 'B2', 'B1', None]"],["Lot(SPOTS, hourly(2)).park('bike', 'S', 0)","'A1'"],["(lambda lot: (lot.park('c', 'M', 0), lot.leave('c', 61))[1])(Lot(SPOTS, hourly(2)))","4"],["(lambda lot: (lot.park('c', 'L', 0), lot.leave('c', 30), lot.park('d', 'L', 40))[2])(Lot(SPOTS, lambda m: 5))","'B1'"]],
h:["Compare against the size of the vehicle that's arriving.","Break ties by the spot id.","Leaving removes the plate's record; the fee comes from the strategy."],
sol:R`SIZES = {"S": 0, "M": 1, "L": 2}

def hourly(rate):
    return lambda minutes: rate * max(1, -(-minutes // 60))

class Lot:
    def __init__(self, spots, pricing):
        self.spots = spots        # spot id -> size
        self.pricing = pricing    # function: minutes -> fee
        self.parked = {}          # plate -> (spot, start)

    def park(self, plate, size, now):
        taken = {s for s, _ in self.parked.values()}
        fits = [s for s in self.spots if s not in taken and SIZES[self.spots[s]] >= SIZES[size]]
        if not fits:
            return None
        spot = min(fits, key=lambda s: (SIZES[self.spots[s]], s))
        self.parked[plate] = (spot, now)
        return spot

    def leave(self, plate, now):
        spot, start = self.parked.pop(plate)
        return self.pricing(now - start)`,
why:`Assignment and pricing are separate concerns: the lot decides <i>where</i>, the strategy decides <i>how much</i>. The last test swaps in a flat price without touching the class.`,
w:["Hard-code the rate inside leave and give vehicles the first free spot.","Filter by fit, order by (size, id); delegate the fee to the strategy.",["fits: rank of spot ≥ rank of size","min by (rank, id)","leave: pop the plate's (spot, start)","return self.pricing(now - start)"],"Choosing the first free spot that fits instead of the smallest, which wastes large spots on small cars."]});

P({id:"xc15",tp:"lld",c:"lld.library",t:"Fix the library loans and waiting list",d:"E",pr:1,kind:"bug",
p:`<code>add_copies(title, n)</code> adds n more copies of a title. A member may have at most <code>limit</code> books at once (<code>borrow</code> returns <code>"limit"</code> beyond that). If no copy is on the shelf the member joins that title's waiting list (<code>"waiting"</code>). When a copy comes back it goes straight to the member who has waited <b>longest</b>, and <code>give_back</code> returns that member's name (or <code>None</code> if nobody waits). The code has <b>three bugs</b>. Find and fix them.`,
sig:"Library(limit=2)",
st:R`from collections import deque

class Library:
    def __init__(self, limit=2):
        self.copies = {}      # title -> copies on the shelf
        self.loans = {}       # member -> list of titles
        self.waiting = {}     # title -> deque of members
        self.limit = limit

    def add_copies(self, title, n):
        self.copies[title] = n
        self.waiting.setdefault(title, deque())

    def borrow(self, member, title):
        mine = self.loans.setdefault(member, [])
        if len(mine) > self.limit:
            return "limit"
        if self.copies.get(title, 0) == 0:
            self.waiting[title].append(member)
            return "waiting"
        self.copies[title] -= 1
        mine.append(title)
        return "ok"

    def give_back(self, member, title):
        self.loans[member].remove(title)
        if self.waiting[title]:
            nxt = self.waiting[title].pop()
            self.loans.setdefault(nxt, []).append(title)
            return nxt
        self.copies[title] += 1
        return None`,
setup:R`def lib(*titles):
    L = Library()
    for t in titles:
        L.add_copies(t, 1)
    return L`,
T:[["(lambda L: (L.add_copies('dune', 1), L.add_copies('dune', 2), L.copies['dune'])[2])(Library())","3"],["(lambda L: [L.borrow('ana', t) for t in ['a', 'b', 'c']])(lib('a', 'b', 'c'))","['ok', 'ok', 'limit']"],["(lambda L: (L.borrow('ana', 'a'), L.borrow('bo', 'a'), L.borrow('cy', 'a'), L.give_back('ana', 'a'))[3])(lib('a'))","'bo'"],["(lambda L: (L.borrow('ana', 'a'), L.give_back('ana', 'a'), L.copies['a'])[2])(lib('a'))","1"],["(lambda L: (L.borrow('ana', 'a'), L.borrow('bo', 'a'), L.give_back('ana', 'a'), L.loans['bo'])[3])(lib('a'))","['a']"]],
h:["Adding copies twice should add up.","With limit 2, a member holding 2 books is at the limit.","The longest waiter is at the front of the queue."],
sol:R`from collections import deque

class Library:
    def __init__(self, limit=2):
        self.copies = {}      # title -> copies on the shelf
        self.loans = {}       # member -> list of titles
        self.waiting = {}     # title -> deque of members
        self.limit = limit

    def add_copies(self, title, n):
        self.copies[title] = self.copies.get(title, 0) + n
        self.waiting.setdefault(title, deque())

    def borrow(self, member, title):
        mine = self.loans.setdefault(member, [])
        if len(mine) >= self.limit:
            return "limit"
        if self.copies.get(title, 0) == 0:
            self.waiting[title].append(member)
            return "waiting"
        self.copies[title] -= 1
        mine.append(title)
        return "ok"

    def give_back(self, member, title):
        self.loans[member].remove(title)
        if self.waiting[title]:
            nxt = self.waiting[title].popleft()
            self.loans.setdefault(nxt, []).append(title)
            return nxt
        self.copies[title] += 1
        return None`,
why:`Three classic slips in a library design: treating copies as a fixed value instead of an inventory count, an off-by-one in a limit, and a waiting list that's a stack instead of a queue.`,
w:["Read each rule in the statement and find the line that enforces it.","Count, limit, queue order: one bug each.",["add_copies: get(title, 0) + n","borrow: len(mine) >= limit → 'limit'","give_back: waiting[title].popleft()"],"Using a list and pop(0) is correct but slow; a deque's popleft is O(1)."]});

P({id:"xc16",tp:"lld",c:"lld.vending",t:"A vending machine that never loses money (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`The machine starts <code>"idle"</code>. Inserting a coin adds it to the box and moves to <code>"has_money"</code>. <code>select(item)</code> works only with money inserted; it checks the price and that change can be made from the box <b>before</b> changing anything, then returns <code>("ok", change_coins)</code> and goes back to idle. <code>_change</code> works on a copy of the box and only keeps it if the exact amount can be made. <code>cancel()</code> gives back the inserted coins. Fill the four blanks.`,
sig:"Vending(prices, coins)",
st:R`class Vending:
    def __init__(self, prices, coins):
        self.prices, self.coins = prices, dict(coins)
        self.state, self.balance, self.inserted = "idle", 0, []

    def insert(self, coin):
        self.coins[coin] = self.coins.get(coin, 0) + 1
        self.balance += coin
        self.inserted.append(coin)
        self.state = ___

    def _change(self, amount):
        box, out = dict(self.coins), []
        for c in sorted(box, reverse=True):
            while amount >= c and box[c] > 0:
                box[c] -= 1
                amount -= c
                out.append(c)
        if amount:
            return None
        self.coins = ___
        return out

    def select(self, item):
        if self.state != "has_money":
            return ("error", "insert money first")
        price = self.prices[item]
        if self.balance < price:
            return ("error", "insufficient")
        change = self._change(self.balance - ___)
        if change is None:
            return ("error", "no change")
        self.state, self.balance, self.inserted = "idle", 0, []
        return ("ok", change)

    def cancel(self):
        back = self.inserted
        for c in back:
            self.coins[c] -= 1
        self.state, self.balance, self.inserted = ___, 0, []
        return back`,
setup:R`PRICES = {"chips": 65, "gum": 40}`,
T:[["Vending(PRICES, {25: 2, 10: 2}).select('chips')","('error', 'insert money first')"],["(lambda v: (v.insert(100), v.select('chips'), v.state)[1:])(Vending(PRICES, {25: 2, 10: 2}))","(('ok', [25, 10]), 'idle')"],["(lambda v: (v.insert(100), v.select('chips'), v.state, v.coins)[1:])(Vending(PRICES, {}))","(('error', 'no change'), 'has_money', {100: 1})"],["(lambda v: (v.insert(25), v.insert(25), v.cancel(), v.state, v.coins[25])[2:])(Vending(PRICES, {25: 1}))","([25, 25], 'idle', 1)"],["(lambda v: (v.insert(25), v.select('gum'))[1])(Vending(PRICES, {}))","('error', 'insufficient')"]],
h:["Inserting money moves the machine to the money state.","Keep the trial box only when the change worked out.","Change is what was paid minus the price; cancel goes back to the start state."],
sol:R`class Vending:
    def __init__(self, prices, coins):
        self.prices, self.coins = prices, dict(coins)
        self.state, self.balance, self.inserted = "idle", 0, []

    def insert(self, coin):
        self.coins[coin] = self.coins.get(coin, 0) + 1
        self.balance += coin
        self.inserted.append(coin)
        self.state = "has_money"

    def _change(self, amount):
        box, out = dict(self.coins), []
        for c in sorted(box, reverse=True):
            while amount >= c and box[c] > 0:
                box[c] -= 1
                amount -= c
                out.append(c)
        if amount:
            return None
        self.coins = box
        return out

    def select(self, item):
        if self.state != "has_money":
            return ("error", "insert money first")
        price = self.prices[item]
        if self.balance < price:
            return ("error", "insufficient")
        change = self._change(self.balance - price)
        if change is None:
            return ("error", "no change")
        self.state, self.balance, self.inserted = "idle", 0, []
        return ("ok", change)

    def cancel(self):
        back = self.inserted
        for c in back:
            self.coins[c] -= 1
        self.state, self.balance, self.inserted = "idle", 0, []
        return back`,
why:`When change can't be made, nothing moves: the box is unchanged (the trial copy is thrown away), the customer still has their balance, and they can cancel to get their coins back.`,
w:["Give change from the real box coin by coin and hope it works out.","Trial on a copy; commit only on success; track the state explicitly.",["insert → state 'has_money'","_change commits box only if amount reaches 0","select: change for balance - price","cancel → coins back, state 'idle'"],"Taking coins out of the real box while making change, then failing halfway and leaving the box short."]});

// lld.approach
PX("lo36",{cons:["Times are integers; intervals are half-open [start, end)"]});
}
