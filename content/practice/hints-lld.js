// Low-level design: each lesson's exercise (fill the blanks / fix the bugs), and 3-level hints
// (what to know → how it connects → the plan) for every problem in the low-level design lessons.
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
hz:["Encapsulation: the method that changes <code>_km</code> is the place to enforce its rule. Inheritance: a subclass <code>__init__</code> replaces the parent's unless you call <code>super().__init__</code>. Polymorphism: calling the same method on every object instead of checking types.","Three symptoms, three causes: a Truck has no <code>plate</code> or <code>_km</code> (its parent's setup never ran); <code>drive</code> accepts any number; <code>trip_cost</code> only knows about cars, so trucks add nothing.","In <code>drive</code>, raise <code>ValueError</code> when <code>d &lt;= 0</code> before adding. In <code>Truck.__init__</code>, call <code>super().__init__(plate, km)</code> before setting the load. In <code>trip_cost</code>, drop the type check and add <code>v.cost(d)</code> for every vehicle."],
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
hz:["Open/closed: a registry (dict) filled by a decorator lets new formats appear without editing old code. Dependency inversion: collaborators come in through the constructor. The fake storage in the tests has a <code>save</code> method.","The decorator receives the function as <code>fn</code> and must put it in the dict. <code>__init__</code> uses a name <code>storage</code> that must be a parameter. <code>run</code> needs the format name it stored, and the storage's method name.","Blanks in order: <code>fn</code>, <code>storage</code>, <code>fmt</code>, <code>save</code>."],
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
hz:["Inheritance is the base class in parentheses. Aggregation stores a reference to an object made elsewhere. Composition means the whole creates its parts in its own constructor.","Ebook is a kind of Book. <code>Shelf.add</code> keeps the very same book object in its list. The library turns each name into a new Shelf. <code>find</code> looks through each shelf's list of books.","Blanks in order: <code>Book</code>, <code>append</code>, <code>Shelf</code>, <code>books</code>."],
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
hz:["Composition: the robot holds parts and delegates to them. A default argument is evaluated once, so a default object is shared by every call. A method that returns <code>self</code> allows chaining.","Two robots drain one battery because they share the default. <code>go</code> delegates without giving the mover the battery it needs. <code>swap</code> returns the new part, so <code>.go()</code> is called on the mover instead of the robot.","Use <code>battery=None</code> and create <code>Battery()</code> inside when it's None; call <code>self.mover.move(self.battery)</code>; make <code>swap</code> return <code>self</code>."],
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
hz:["Factory with a registry: a dict from name to class, filled by a decorator, so creating by name needs no if/elif. Builder: methods that return <code>self</code> chain, and <code>build()</code> assembles the result.","The decorator gets the class as <code>cls</code>; store it. <code>make_shape</code> received the constructor's arguments in <code>*args</code> and must unpack them into the call. <code>where</code> must return the builder for the next call, and <code>build</code> joins the stored conditions.","Blanks in order: <code>cls</code>, <code>*args</code>, <code>self</code>, <code>wheres</code>."],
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

// ---------- 3-level hints for the existing problems ----------
// lld.oop
PX("ld1",{cons:["Temperatures are ints or floats"],hz:[
"A <code>@property</code> runs a method when an attribute is read; <code>@name.setter</code> runs one when it's assigned. Validation in the setter protects every way of setting the value, including the constructor if it assigns through the property.",
"Store the real value once, in Celsius (e.g. <code>self._c</code>). The <code>celsius</code> setter checks the limit; <code>fahrenheit</code> is computed from it, and its setter converts back and assigns through <code>self.celsius</code> so the same check runs.",
"In <code>__init__</code> write <code>self.celsius = celsius</code>. The celsius setter raises ValueError below −273.15, else stores <code>float(value)</code>. The fahrenheit getter returns <code>c * 9 / 5 + 32</code>; its setter does <code>self.celsius = (f - 32) * 5 / 9</code>."]});
PX("lo25",{cons:["Days are ints; prices and quantities are non-negative"],hz:[
"Polymorphism: each class answers the same methods (<code>value</code>, <code>can_sell</code>, <code>take</code>) its own way, and subclasses override only what differs, calling <code>super()</code> for the shared part.",
"Product holds the default behaviour. Perishable overrides value (0 after expiry, half when 2 or fewer days remain) and can_sell (not after expiry, then the normal stock check). Digital overrides all three to mean unlimited and worthless in stock. Inventory only ever calls those methods.",
"Inventory keeps a dict name → product. <code>sell</code>: look it up, raise ValueError if <code>not p.can_sell(n, today)</code>, else <code>p.take(n)</code> and return <code>p.price * n</code>. <code>total_value</code>: sum <code>p.value(today)</code> over all products."]});
PX("blld-oop-1",{cons:["0 ≤ hours ≤ 100; rate > 0"],hz:[
"A class bundles data (name, rate) with behaviour (pay). Overtime pay splits the hours into a normal part and an extra part.",
"The first 40 hours are paid at the rate; only hours beyond 40 get 1.5 × rate. <code>min</code> and <code>max</code> split the hours without an if.",
"Store name and rate in <code>__init__</code>. <code>pay</code> returns <code>rate * min(hours, 40) + 1.5 * rate * max(0, hours - 40)</code>."]});
PX("blld-oop-2",{hz:[
"Polymorphism through inheritance: subclasses override <code>pay</code>, and the caller just calls <code>pay</code> on whatever it has. <code>dict.get(key, 0)</code> gives a default for missing keys.",
"Salaried ignores the hours and pays a fixed weekly amount; Contractor pays rate × hours with no overtime. payroll builds a dict from each person's name to their pay for their hours, then sums it.",
"Salaried calls <code>super().__init__(name, 0)</code>, stores yearly, and <code>pay</code> returns <code>round(yearly / 52, 2)</code>. Contractor overrides <code>pay</code> as <code>rate * hours</code>. payroll: <code>{s.name: s.pay(hours.get(s.name, 0)) for s in staff}</code> and <code>round(sum(values), 2)</code>."]});
PX("blld-oop-3",{hz:[
"A subclass can extend a parent's method with <code>super().pay(hours)</code> plus something extra. A tree of objects (managers containing people) is counted with recursion.",
"A manager's pay is the normal hourly pay plus 50 for each direct report. headcount counts each report as 1, plus that report's own headcount if the report is a manager too.",
"Manager: <code>super().__init__</code>, then <code>self.reports = []</code>; <code>add</code> appends; <code>pay</code> returns <code>super().pay(hours) + 50 * len(self.reports)</code>; <code>headcount</code> sums <code>1 + r.headcount()</code> for managers and 1 for everyone else."]});
PX("x1",{cons:["3 ≤ n ≤ 10"],hz:[
"Split responsibilities: a Board knows cells (place, full, win check), a Player is a name and a mark, and a Game runs turns. A win is a full row, column, main diagonal or anti-diagonal of one mark.",
"<code>Game.play</code> works in order: if the game is over, say so; try to place the current player's mark (out of range or taken means \"invalid move\" and the turn doesn't change); check for a win, then a full board; otherwise hand the turn to the other player.",
"Board: an n×n grid of None; <code>place</code> returns False on a bad cell; <code>has_won(mark)</code> checks rows, columns and both diagonals with <code>all</code>. Game keeps <code>players</code>, <code>turn</code> (0/1) and <code>over</code>; on a win set over and return f\"{name} wins\", on a full board set over and return \"draw\", else flip turn and return \"next\"."]});
PX("o1",{hz:[
"Encapsulation: keep the balance in an internal attribute (<code>_balance</code>) and change it only through methods that check the rules.",
"deposit rejects non-positive amounts by raising; withdraw refuses (returns False) when the amount is more than the balance, and otherwise subtracts and returns True.",
"<code>__init__</code> stores owner and sets <code>_balance = 0</code>. <code>deposit</code>: raise ValueError if amount ≤ 0, else add. <code>withdraw</code>: return False if amount &gt; balance, else subtract and return True. <code>get_balance</code> returns <code>_balance</code>."]});
PX("o2",{hz:[
"Abstraction: an abstract base class (<code>ABC</code> with <code>@abstractmethod</code>) declares <code>area()</code> without implementing it. Polymorphism: each subclass implements it, and callers just call <code>area()</code>.",
"Shape declares area; Rectangle and Circle each store their dimensions and compute their own area. <code>total_area</code> adds up <code>s.area()</code> and never looks at the type.",
"<code>class Shape(ABC)</code> with <code>@abstractmethod def area(self)</code>. Rectangle returns <code>w * h</code>; Circle returns <code>math.pi * r ** 2</code>. <code>total_area</code> returns <code>sum(s.area() for s in shapes)</code>."]});
PX("oc1",{cons:["0 ≤ big, medium, small ≤ 1000","car_type is 1, 2 or 3"],hz:[
"Model only the state you need: a count of free slots per car type. A dict keyed by car type avoids three separate if branches.",
"Each call checks whether that type still has a free slot; if so it takes one (decrement) and succeeds, otherwise it fails.",
"In <code>__init__</code> store <code>{1: big, 2: medium, 3: small}</code>. <code>add_car</code>: if the count for car_type is &gt; 0, decrement and return True; else return False."]});
PX("oc2",{cons:["1 ≤ steps ≤ 100","At most 5000 calls"],hz:[
"Keep the history as a list of pages plus an index for the current page. Moving back and forward only moves the index; visiting a new page throws away everything after the current one.",
"<code>visit</code> cuts the list just after the current index, appends the URL and moves the index to it. <code>back</code> and <code>forward</code> move the index by steps but clamp it inside the list, then return the page there.",
"pages = [homepage], i = 0. visit: <code>pages = pages[:i + 1]</code>, append, <code>i += 1</code>. back: <code>i = max(0, i - steps)</code>. forward: <code>i = min(len(pages) - 1, i + steps)</code>. Both return <code>pages[i]</code>."]});
PX("oc3",{cons:["Timestamps for each key arrive in increasing order","At most 2 × 10^5 calls"],hz:[
"Per key, keep a list of (timestamp, value) pairs. Because set is called with increasing timestamps, each list is already sorted, so binary search (<code>bisect</code>) finds a position in O(log n).",
"For get(key, t) you want the last pair whose timestamp is ≤ t: find the insertion point to the right of t, then step one back. If that point is 0, nothing is old enough.",
"Use <code>defaultdict(list)</code>. set appends <code>(t, value)</code>. get: <code>i = bisect_right(items, (t, chr(0x10FFFF)))</code> (a value that sorts after any string); return <code>items[i - 1][1]</code> if i &gt; 0, else <code>\"\"</code>."]});
PX("oc4",{cons:["Timestamps arrive in non-decreasing order"],hz:[
"Remember, per message, the earliest time it may be printed again. A dict from message to that time is enough.",
"A message may print if the current timestamp has reached its allowed time (or it was never printed). When it prints, its next allowed time becomes timestamp + 10.",
"Keep <code>next_ok = {}</code>. If <code>timestamp &gt;= next_ok.get(message, 0)</code>, set <code>next_ok[message] = timestamp + 10</code> and return True; otherwise return False."]});
PX("oc5",{cons:["Prices are non-negative; qty ≥ 1"],hz:[
"Strategy pattern: each coupon is a small function (or object) that turns a subtotal into a total, kept in a dict by code, so <code>total</code> never needs an if per coupon.",
"The cart stores name → [price, qty]; adding an existing name increases qty. total computes the subtotal, returns it if there's no coupon, raises ValueError for unknown codes, and otherwise applies the coupon's function.",
"COUPONS = {\"SAVE10\": lambda t: t * 0.9, \"FLAT50\": lambda t: max(0, t - 50)}. <code>add</code> updates or inserts; <code>remove</code> pops; <code>total</code> sums price × qty, then looks up and applies the coupon."]});
// lld.solid
PX("ld2",{hz:[
"Open/closed: instead of growing an if/elif, keep a list of rule functions and add new ones from outside. A function that returns a function (a closure) can carry a parameter, like the item name.",
"Checkout stores rules; total subtracts the sum of every rule's discount from the gross price and clamps at 0. bulk_rule looks only at the item count. bogo_rule(name) returns a rule that makes every second item of that name free.",
"<code>add_rule</code> appends. <code>total</code>: <code>max(0, gross - sum(rule(items) for rule in self.rules))</code>. bulk_rule: 10% of the gross if there are 5+ items, else 0. bogo_rule: collect that item's prices and return <code>sum(prices[1::2])</code>."]});
PX("ld3",{hz:[
"Dependency inversion and injection: the service depends on \"something with <code>send(to, text)</code>\" and receives it in the constructor, instead of creating an email client. Tests then pass a fake sender.",
"place records the order, asks the injected sender to send the thank-you text to the customer, and returns the order's number, which is just how many orders there are now.",
"<code>__init__(self, sender)</code> stores the sender and an empty orders list. <code>place</code> appends <code>(customer, item)</code>, calls <code>self.sender.send(customer, f\"Thanks for ordering {item}\")</code> and returns <code>len(self.orders)</code>."]});
PX("lo26",{cons:["Prices are integer cents","0 ≤ pct ≤ 100"],hz:[
"Open/closed with a shared interface: every rule is a class with <code>discount(order)</code>, and Checkout only calls that method, so new rules need no change to it. Integer arithmetic (<code>//</code>) keeps cents exact.",
"Each rule computes its own discount from the order: a percentage of the subtotal above a threshold, y free items per full group of x + y, or a fixed amount on a first order. Checkout collects all the discounts and either takes the biggest or adds them up, then subtracts and clamps at 0.",
"Write a <code>subtotal(order)</code> helper. PercentOff: <code>s * pct // 100</code> if s ≥ min_total. BuyXGetY: for that item, <code>qty // (x + y) * y * price</code>. FirstOrder: amount if <code>order[\"first\"]</code>. Checkout.total: <code>ds = [r.discount(order) for r in rules]</code>, <code>off = sum(ds) if stack else max(ds, default=0)</code>, return <code>max(0, subtotal - off)</code>."]});
PX("blld-solid-1",{hz:[
"Single responsibility starts small: this function only parses. <code>splitlines</code>, <code>split(\",\")</code>, <code>zip</code> and <code>str.isdigit</code> do most of the work.",
"Drop blank lines first. The first remaining line gives the column names; each later line becomes a dict pairing names with values, converting all-digit values to int.",
"<code>lines = [l for l in text.splitlines() if l.strip()]</code>; header = the first line split on commas; for each other line convert values with <code>int(v) if v.isdigit() else v</code> and append <code>dict(zip(header, vals))</code>."]});
PX("blld-solid-2",{hz:[
"Open/closed: a dict from format name to formatter function lets you add formats without touching <code>render</code>. Each formatter has one job: turn rows into one text format.",
"Both formatters take the column order from the first row's keys and return \"\" for no rows. render only looks up the name (ValueError if missing) and calls the formatter.",
"to_markdown: header line, a line of <code>---</code> per column, then one <code>| … |</code> line per row, joined with newlines. to_csv: comma-joined header, then rows. <code>FORMATS = {\"md\": to_markdown, \"csv\": to_csv}</code>; render checks membership and calls <code>FORMATS[fmt](rows)</code>."]});
PX("blld-solid-3",{hz:[
"Dependency inversion: Report depends only on behaviour (something with <code>read()</code>, a callable formatter, something with <code>write(text)</code>), passed into its constructor, so any object with those methods works, including test fakes.",
"run is a short pipeline: read the CSV text from the source, parse it with the existing parser, format the rows, write the result to the sink, and report how many rows there were.",
"Store source, formatter and sink in <code>__init__</code>. run: <code>rows = parse_csv(self.source.read())</code>; <code>self.sink.write(self.formatter(rows))</code>; <code>return len(rows)</code>."]});
// lld.uml
PX("zl1",{hz:[
"Each line has three tokens: left class, arrow, right class. A dict from arrow text to relationship name turns the arrow into a key, and <code>dict.setdefault</code> creates a class's record the first time you see it.",
"For every line, find (or create) the record for the left class with all four lists empty, then append the right class to the list named by the arrow. Sort every list at the end.",
"ARROWS = {\"--|&gt;\": \"extends\", \"*--\": \"owns\", \"o--\": \"has\", \"..&gt;\": \"uses\"}. Loop: <code>left, arrow, right = line.split()</code>; <code>rec = out.setdefault(left, {k: [] for k in ARROWS.values()})</code>; append. Then sort each list."]});
PX("zl2",{hz:[
"Classes can be inspected: <code>cls.__name__</code>, <code>cls.__bases__</code>, <code>cls.__dict__</code> (what the class body defined) and <code>dataclasses.fields(cls)</code> (each with <code>.name</code> and <code>.type</code>).",
"Bases: the names of the direct bases except <code>object</code>. Fields: \"name: type\" in declaration order, using the type's <code>__name__</code>. Methods: callables in the class's own <code>__dict__</code> whose names don't start with an underscore, sorted.",
"Return <code>(cls.__name__, [b.__name__ for b in cls.__bases__ if b is not object], [f\"{f.name}: {f.type.__name__}\" for f in fields(cls)], sorted(k for k, v in cls.__dict__.items() if callable(v) and not k.startswith(\"_\")))</code>."]});
PX("lo27",{hz:[
"<code>ast.parse</code> gives a tree: <code>ClassDef</code> nodes have <code>bases</code> and a <code>body</code> of <code>FunctionDef</code>s; a function's parameters and annotations are in <code>args.args</code>; <code>ast.walk</code> visits every node inside. The four UML relationships map to four code shapes.",
"First collect the names of classes defined in the file. Then per class: a base that's one of them means inherits. In methods other than <code>__init__</code>, an annotated parameter of a known class means depends. Inside <code>__init__</code>, <code>self.x = A(...)</code> means composes, and <code>self.x = p</code> where p is annotated <code>A</code> means aggregates.",
"Map each function's parameters to their annotation names. Walk <code>__init__</code> for <code>Assign</code> nodes whose single target is <code>self.attr</code>: a <code>Call</code> to a known class name → composes; a <code>Name</code> whose annotation is a known class → aggregates. Collect tuples in a set and return them sorted."]});
PX("blld-uml-1",{hz:[
"A lookup table (dict) from arrow text to relationship kind replaces a chain of ifs. Each non-blank line splits into exactly three tokens.",
"Skip lines that are only whitespace; for the rest, split into (a, arrow, b) and translate the arrow with the table.",
"ARROWS = {\"--|&gt;\": \"inherits\", \"*--\": \"composes\", \"o--\": \"aggregates\", \"..&gt;\": \"depends\", \"--&gt;\": \"associates\"}. For each line with <code>line.strip()</code>: <code>a, arrow, b = line.split()</code>, append <code>(ARROWS[arrow], a, b)</code>."]});
PX("blld-uml-2",{hz:[
"Inheritance edges form a graph; all ancestors are everything reachable by following inherits edges upward. A stack plus a found-set is a standard graph traversal that also handles several parents.",
"Start from the class; for each class you pop, every inherits edge from it gives a parent. Record parents you haven't seen and push them so their parents are found too.",
"<code>found, stack = set(), [cls]</code>. While stack: pop c; for each <code>(kind, a, b)</code> with kind \"inherits\", a == c and b not in found: add b, push b. Return <code>sorted(found)</code>."]});
PX("blld-uml-3",{hz:[
"Composition means the part dies with the whole, and that chains: a part's own composed parts die too. A subclass also composes whatever its ancestors compose. Reuse <code>ancestors</code> from part 2.",
"Start with the class and all its ancestors. Follow composes edges from each; every part you reach dies too, and so do the parts that the part (and the part's ancestors) compose. Keep a seen-set so nothing is processed twice.",
"<code>todo = [cls] + ancestors(edges, cls)</code>; pop c; for each composes edge from c to b not yet found: add b to found and push b and its ancestors (if unseen). Return <code>sorted(found)</code>."]});
// lld.composition
PX("ld4",{hz:[
"Composition: a Character holds parts (a list of movers, one weapon) and delegates to them: <code>m.move()</code>, <code>weapon.attack()</code>. Any combination is just a different set of parts.",
"act collects every mover's verb, then the weapon's attack, and joins them as English: commas between items and \"and\" before the last one.",
"Small part classes (Walk, Fly, Sword, Spell…). act: <code>parts = [m.move() for m in movers] + [weapon.attack()]</code>; one part is used alone, otherwise <code>\", \".join(parts[:-1]) + \" and \" + parts[-1]</code>; prefix the name."]});
PX("zl3",{hz:[
"Compose small objects that share one method, <code>apply(text)</code>, and a Pipeline that holds a list of them. <code>re.sub</code> with <code>\\b</code> word boundaries, <code>re.escape</code> and <code>re.I</code> handles whole-word, case-insensitive censoring.",
"Each step does one thing. The pipeline feeds the output of each step into the next, in order. add appends a step and returns the pipeline so calls chain.",
"Trim → <code>strip()</code>, Lower → <code>lower()</code>, Censor builds one regex <code>\\b(w1|w2)\\b</code> with re.I and replaces each match with <code>\"*\" * len(match)</code>. Pipeline: <code>run</code> loops <code>text = s.apply(text)</code>; <code>add</code> appends and returns self."]});
PX("lo22",{hz:[
"Composition with shared interfaces: every formatter has <code>format(text)</code>, every sender has <code>send(text)</code>. A part can wrap another part of the same interface (CountingSender wraps a sender) and add behaviour.",
"Notifier runs the text through each formatter in order, then hands it to its sender. CountingSender counts each call, then forwards the same text to its inner sender, so senders can be stacked.",
"Upper and Prefix return transformed text. ListSender appends to <code>sent</code>. CountingSender keeps <code>inner</code> and <code>count</code>; send does <code>count += 1</code> then <code>inner.send(text)</code>. Notifier.notify: loop over the formatters, then <code>self.sender.send(text)</code>."]});
PX("lo28",{hz:[
"Entity-component systems compose entities from data: an entity is a dict of components, and a system is a function that acts on every entity having the components it needs. <code>copy.deepcopy</code> keeps the caller's data untouched.",
"Each system checks for its components and skips entities without them. cleanup must not delete from the dict while looping over it, so collect the dead ids first. simulate copies the world and runs the systems in order, once per step.",
"move: if \"pos\" and \"vel\" in c, add component-wise. poison: if \"health\" and \"poison\", subtract. cleanup: <code>dead = [i for i, c in world.items() if \"health\" in c and c[\"health\"] &lt;= 0]</code>, then delete them. simulate: deepcopy, default systems <code>[move, poison, cleanup]</code>, nested loops over steps and systems."]});
PX("blld-composition-1",{hz:[
"Small classes holding data (name, damage / block), and a function that combines them. A missing part is <code>None</code>, so pick a fallback value when it's absent.",
"Damage that gets through is the weapon's damage minus the armour's block, never below zero. No weapon means 1 damage; no armour means 0 block.",
"<code>dmg = weapon.damage if weapon else 1</code>; <code>block = armor.block if armor else 0</code>; return <code>max(0, dmg - block)</code>."]});
PX("blld-composition-2",{hz:[
"A Character is composed of optional parts in slots (weapon, armour) and delegates the damage calculation to <code>hit</code>. Equipping replaces the part in a slot.",
"equip decides the slot by the part's kind. attack computes <code>hit(self.weapon, other.armor)</code>, lowers the other character's hp by it and returns it. alive checks hp.",
"Store name, hp, weapon, armor. <code>equip</code>: Weapon → weapon slot, else armour slot. <code>attack</code>: <code>dmg = hit(self.weapon, other.armor)</code>; <code>other.hp -= dmg</code>; return dmg. <code>alive</code>: <code>hp &gt; 0</code>."]});
PX("blld-composition-3",{hz:[
"A wrapper can look like the thing it wraps by offering the same attributes (here <code>name</code> and <code>damage</code>); a <code>@property</code> computes damage on demand, so wrappers can wrap wrappers. A loop with early returns runs the duel.",
"Enchanted keeps the inner weapon and a bonus; its damage is the inner damage plus the bonus, and its name adds \"+\". In the duel, each round a attacks first; check whether b died, then b attacks and check a.",
"Enchanted: store inner and bonus, <code>name = inner.name + \"+\"</code>, property <code>damage</code> returns <code>inner.damage + bonus</code>. duel: for r in 1..max_rounds: a.attack(b), if not b.alive() return (a.name, r); b.attack(a), if not a.alive() return (b.name, r). After the loop return (None, max_rounds)."]});
// lld.creational
PX("ld5",{hz:[
"Factory with a registry: a dict from name to class, filled by a decorator, so creation is a lookup instead of an if/elif. A decorator that takes an argument is a function returning the real decorator.",
"<code>register(name)</code> returns a decorator that stores the class under name and gives the class back unchanged. <code>create</code> looks the name up (a missing key raises KeyError by itself) and calls the class with the arguments.",
"<code>REGISTRY = {}</code>; register → inner <code>deco(cls)</code>: <code>REGISTRY[name] = cls; return cls</code>. <code>create(name, *args)</code>: <code>return REGISTRY[name](*args)</code>. Decorate Circle (area <code>round(3.14 * r ** 2, 2)</code>) and Rect."]});
PX("ld6",{hz:[
"Builder with a fluent interface: each setter stores one part and returns <code>self</code>, so calls chain; <code>build()</code> assembles the final string and checks what's required.",
"Keep columns, table, a list of conditions, order column and limit as attributes. build fails without a table, uses * when no columns were chosen, and adds each optional clause only when it was set.",
"Setters assign (where appends) and <code>return self</code>. build: raise ValueError if there's no table; start with <code>f\"SELECT {', '.join(cols) or '*'} FROM {table}\"</code>; add <code>\" WHERE \" + \" AND \".join(conds)</code>, then ORDER BY and LIMIT if set."]});
PX("lo1",{hz:[
"A factory turns input into the right object; a dict from name to a builder function replaces if/elif. <code>str.split</code> pulls the parts out of a spec like \"rect:2x5\".",
"Split the spec at \":\" into the shape name and its argument text. Look the name up (ValueError if unknown); each builder knows how to read its own argument, e.g. rect splits on \"x\".",
"BUILDERS = {\"circle\": lambda a: Circle(float(a)), \"square\": lambda a: Square(float(a)), \"rect\": lambda a: Rect(*map(float, a.split(\"x\")))}. make: <code>kind, arg = spec.split(\":\")</code>, check membership, return <code>BUILDERS[kind](arg)</code>."]});
PX("lo29",{hz:[
"Builder: chainable setters that store state and return <code>self</code>, with validation either immediately (bad method) or at <code>build()</code> (missing url, GET with a body). <code>json.dumps(..., sort_keys=True)</code> and <code>urllib.parse.urlencode</code> do the formatting.",
"Store method (default GET), url, a header dict keyed by lower-case name, a list of query pairs and the body. <code>json(obj)</code> sets the body and the content-type header. build validates, then creates a brand-new dict each time so two builds never share state.",
"method checks against the allowed tuple. header stores <code>k.lower()</code>. build: no url → ValueError; GET with a body → ValueError; url plus <code>\"?\" + urlencode(pairs)</code> if any; return <code>{\"method\": m, \"url\": url, \"headers\": dict(sorted(h.items())), \"body\": b}</code>."]});
PX("blld-creational-1",{hz:[
"The singleton idea in Python: keep one instance in a module-level variable and create it lazily on the first call. <code>global</code> lets a function assign to a module-level name.",
"Config is an ordinary class wrapping a dict. get_config checks whether the instance exists yet; if not it creates it; either way it returns the same object.",
"Config with <code>values = {}</code>, <code>set</code>, and <code>get(key, default)</code> using <code>dict.get</code>. <code>_instance = None</code>; get_config: <code>global _instance</code>; if it's None create a Config(); return it."]});
PX("blld-creational-2",{hz:[
"Factory with a self-registering registry: a decorator stores each class under a name, and <code>create</code> looks it up. <code>json.dumps</code> handles the JSON exporter.",
"register(name) returns a decorator that records the class and returns it unchanged. create raises ValueError for unknown names and otherwise builds the class with the given arguments.",
"<code>EXPORTERS = {}</code>; register as in any registry factory; create checks <code>name in EXPORTERS</code>, then returns <code>EXPORTERS[name](*args)</code>. CsvExporter(sep=\",\").export joins values with sep and rows with newlines; JsonExporter.export returns <code>json.dumps(rows)</code>."]});
PX("blld-creational-3",{hz:[
"Prototype pattern: make new objects by copying a configured one. <code>copy.deepcopy</code> copies nested lists and dicts too, and <code>setattr(obj, name, value)</code> sets an attribute by name.",
"clone deep-copies the object first (so nested sections and style are independent), then applies each keyword change to the copy only.",
"<code>new = copy.deepcopy(obj)</code>; for each <code>k, v</code> in changes: <code>setattr(new, k, v)</code>; return new. Document just stores title, sections and style."]});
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
hz:["Strategy: interchangeable functions with the same shape, chosen by the caller. A dict lookup replaces if/elif, and a method that returns <code>self</code> allows chaining.","When the strategy is a name, validate it against the dict and replace it with the function it names; a function passed directly is kept as it is. <code>total</code> just hands the sum to whatever strategy is stored.","Blanks in order: <code>PRICING</code>, <code>strategy</code>, <code>self</code>, <code>strategy</code>."],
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
hz:["Observer: the publisher calls every subscriber and must stay robust. <code>dict.get(key, [])</code> gives a default; <code>try/except</code> inside the loop isolates failures; looping over a copy (<code>list(...)</code>) allows the list to change during the loop.","Three tests fail for three reasons: a KeyError for an unknown event, an early <code>return</code> in the except block that skips the remaining subscribers, and a self-unsubscribing handler that shifts the list so the next handler is skipped.","Loop over <code>list(self.subs.get(event, []))</code>; in the except block append <code>\"error\"</code> and carry on instead of returning."],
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
hz:["Decorator pattern: a wrapper has the same interface as what it wraps and delegates to it. The outer layer runs first, so the order of stacking changes behaviour. Function decorators return a replacement function; <code>functools.wraps</code> copies the original's name.","<code>Cached</code> fills its cache by calling the inner object's <code>get</code>. <code>Logged</code> records the key, then must return whatever the inner object returns. <code>shout</code> decorates <code>wrapper</code> with wraps and gives the wrapper back.","Blanks in order: <code>get</code>, <code>self.inner.get(key)</code>, <code>wraps</code>, <code>wrapper</code>."],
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
hz:["A state machine has a start state, a transition table, and a rule for events that aren't in the table: refuse them and change nothing.","Check the start state against the spec; look at what happens when the lookup finds nothing (it silently breaks the machine); and look at what's assigned after a valid transition (the event, not the next state).","Start in <code>\"locked\"</code>; when <code>nxt is None</code>, <code>raise ValueError(...)</code> without touching the state; after recording history, set <code>self.state = nxt</code>."],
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
hz:["Adapter: a class with the interface your code expects that translates each call into the library's interface. Facade: one simple method that coordinates several objects. Once both channels are adapted, they share <code>send</code>.","SmsAdapter turns <code>send(to, text)</code> into the legacy <code>dispatch</code> call. MailAdapter builds the message dict the client wants, with the recipient under <code>\"rcpt\"</code>. The facade stores an adapter per channel and calls the same method on each.","Blanks in order: <code>dispatch</code>, <code>to</code>, <code>MailAdapter</code>, <code>send</code>."],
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
hz:["Command pattern: each action is an object with <code>do</code> and <code>undo</code>. Undo/redo use two stacks (lists with <code>append</code> and <code>pop</code>), and a new command makes the old redo history meaningless.","run empties the redo stack after recording. undo takes the latest command from the undo stack, reverses it, and moves it to redo. redo takes the latest undone command, executes it again, and moves that same command back to the undo stack.","Blanks in order: <code>clear</code>, <code>pop</code>, <code>do</code>, <code>cmd</code>."],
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
PX("ld7",{cons:["0 < weight ≤ 1000 kg; 0 ≤ distance ≤ 10,000 km"],hz:[
"Strategy with plain functions: every strategy has the same signature <code>(weight, distance) → price</code>, and <code>None</code> marks \"not available\". <code>min</code> with a <code>key</code> picks the best option.",
"Write the three pricing functions from the rules. cheapest calls every strategy in the dict, drops the unavailable ones (None), and picks the lowest price, keeping its name.",
"standard: <code>5 + w</code>; express: <code>10 + 2 * w + 0.01 * d</code>; freight: <code>50 if w &gt;= 30 else None</code>. cheapest: build <code>[(name, f(weight, distance))]</code>, filter out None, return <code>min(options, key=lambda o: o[1])</code> (or None if empty)."]});
PX("zl4",{hz:[
"Strategy classes share one method, <code>choose(routes)</code>; the Planner holds one and delegates. A strategy can also wrap another strategy (NoTolls filters, then asks its inner strategy). <code>min</code> with a tuple key breaks ties.",
"Fastest, Shortest and Simplest each pick the minimum by their own key (Simplest: turns, then minutes) and return None for an empty list. NoTolls removes toll routes and delegates. Planner.plan calls its current strategy; set_strategy swaps it.",
"Each choose: <code>min(routes, key=...)[\"name\"] if routes else None</code>. NoTolls: <code>self.inner.choose([r for r in routes if not r[\"toll\"]])</code>. Planner stores the strategy; plan returns <code>self.strategy.choose(routes)</code>."]});
PX("lo23",{hz:[
"Strategies as key functions in a dict: each strategy says how to sort. Returning a tuple from a key sorts by the first item, then breaks ties with the next. Negating a number sorts it in descending order.",
"For each strategy write a key that returns (main value, name): price ascending, rating descending (negative rating), sold descending, value = rating / price descending. Look the strategy up, raising for unknown names, then sort.",
"KEYS = {\"cheapest\": lambda p: (p[\"price\"], p[\"name\"]), \"rating\": lambda p: (-p[\"rating\"], p[\"name\"]), …}. rank: check membership, then <code>[p[\"name\"] for p in sorted(products, key=KEYS[strategy])]</code>."]});
PX("lo30",{cons:["Prices are integer cents; multipliers and percentages are non-negative"],hz:[
"Pricing rules share one method, <code>fare(km, minutes)</code>. A rule can wrap another rule and change its result, like a decorator around a strategy. A dict from kind name to class lets <code>build</code> assemble the stack from data.",
"Base computes the raw fare. Surge, Discount and Minimum each hold an inner rule, ask it for its fare, then adjust and round. build starts from the base entry and wraps the current object in each later rule, in order.",
"<code>r(x) = int(x + 0.5)</code>. Surge: <code>r(inner * mult)</code>; Discount: <code>r(inner * (100 - pct) / 100)</code>; Minimum: <code>max(floor, inner)</code>. build: <code>obj = Base(*spec[0][1:])</code>; for each later <code>(kind, *args)</code>: look the class up (ValueError if unknown) and <code>obj = cls(obj, *args)</code>."]});
PX("blld-strategy-1",{hz:[
"<code>min</code> with a <code>key</code> function finds the item with the smallest value of that key, and keeps the first one on ties.",
"Compare routes by their minutes and return the winning route's name.",
"<code>return min(routes, key=lambda r: r[\"minutes\"])[\"name\"]</code>."]});
PX("blld-strategy-2",{hz:[
"Strategies as a dict of cost functions; the caller passes either a name or a function. <code>isinstance(x, str)</code> tells the two apart; <code>min</code> is stable on ties.",
"If the strategy is a string, look it up (ValueError if unknown) to get the function. Then pick the route with the lowest cost under that function.",
"STRATEGIES with fastest (minutes), shortest (km) and cheapest (<code>km * 0.12 + tolls</code>). choose: resolve a name to its function, then <code>min(routes, key=strategy)[\"name\"]</code>."]});
PX("blld-strategy-3",{hz:[
"A function can build and return a new function (a closure). Combining strategies is itself a strategy: a weighted sum of other cost functions. <code>sorted</code> is stable, so ties keep their original order.",
"weighted returns a cost function that, for a route, adds weight × cost for each named strategy. rank resolves a name or uses the function directly, then sorts all routes by that cost.",
"<code>weighted</code>: <code>lambda r: sum(w * STRATEGIES[name](r) for name, w in weights.items())</code>. rank: <code>cost = STRATEGIES[strategy] if isinstance(strategy, str) else strategy</code>; return names of <code>sorted(routes, key=cost)</code>."]});
// lld.observer
PX("ld8",{hz:[
"Observer / event bus: a dict from event name to a list of handlers. Returning a closure from subscribe gives the caller a ready-made unsubscribe function. Loop over a copy when handlers might change the list.",
"subscribe appends the handler to that event's list and returns a function that removes it (if still there). publish calls every handler for the event in order and collects their return values.",
"Use <code>defaultdict(list)</code>. subscribe: append, then define <code>unsubscribe()</code> that removes the handler if present, and return it. publish: <code>return [h(data) for h in list(self.handlers[event])]</code>."]});
PX("zl5",{hz:[
"Observer with per-topic subscribers and remembered state. A callable object (a class with <code>__call__</code>) can be a subscriber and keep its own data. \"Crossing a limit\" means the old and new values are on different sides.",
"Ticker keeps the last price per symbol. On update, remember the new price; if there was no old price or it didn't change, notify nobody; otherwise call each callback with (symbol, old, new). Alert compares which side of the limit old and new are on.",
"subscribe: <code>setdefault(symbol, []).append(cb)</code>, return <code>lambda: self.subs[symbol].remove(cb)</code>. update: read old, store new, return early if old is None or equal, else call every callback in a copy of the list. Alert.__call__: if <code>(old &lt; limit) != (new &lt; limit)</code>, append <code>(symbol, new)</code> to hits."]});
PX("lo2",{hz:[
"The simplest Observer: a list of subscriber functions. <code>in</code> checks for duplicates, and looping over a copy keeps publish safe if a subscriber unsubscribes.",
"subscribe adds only if not already present; unsubscribe removes only if present; publish calls each subscriber with the text and returns how many there were.",
"<code>self.subs = []</code>. subscribe: <code>if fn not in self.subs: append</code>. unsubscribe: <code>if fn in self.subs: remove</code>. publish: <code>for fn in list(self.subs): fn(text)</code>, then <code>return len(self.subs)</code>."]});
PX("lo31",{hz:[
"An event bus where order matters: sort matching handlers by (−priority, subscription number). A global counter records subscription order across all events. <code>try/except</code> isolates failing handlers; <code>type(e).__name__</code> gives the exception's name.",
"Store each subscription as [priority, seq, event, handler, once]. emit selects subscriptions for the event and for \"*\", sorts them, removes once-handlers before calling them, and collects each result or an \"error: Name\" string.",
"on: increment seq, append the record. off: keep records that don't match (event, handler). emit: <code>sorted((s for s in subs if s[2] in (event, \"*\")), key=lambda s: (-s[0], s[1]))</code>; for each: if once, remove it; try append <code>handler(payload)</code>, except append <code>\"error: \" + type(e).__name__</code>."]});
PX("blld-observer-1",{hz:[
"Observer: a list of subscriber functions, called when something changes. A dict remembers the last price per symbol so unchanged prices can be skipped.",
"update compares the new price with the last one seen for that symbol; if it's the same, nobody is told. Otherwise remember it, call every subscriber with (symbol, price), and report how many were called.",
"<code>if self.last.get(symbol) == price: return 0</code>; <code>self.last[symbol] = price</code>; call each <code>fn((symbol, price))</code>; <code>return len(self.subs)</code>."]});
PX("blld-observer-2",{hz:[
"A subscriber can be a closure that keeps its own state between calls. Crossing means the \"above the limit\" flag changed since the last update for that symbol.",
"Keep a dict symbol → whether it was above the limit (missing means not above). On each update compute the new flag; if it differs from the old one, log above or below; then store the new flag.",
"In <code>crossing_alert</code> create <code>above = {}</code> and define <code>on_price(update)</code>: unpack sym, price; <code>now = price &gt; limit</code>; if <code>now != above.get(sym, False)</code>, append <code>sym + (\" above \" if now else \" below \") + str(limit)</code>; set <code>above[sym] = now</code>. Return on_price."]});
PX("blld-observer-3",{hz:[
"A stateful subscriber made with a closure. <code>collections.deque(maxlen=n)</code> keeps only the last n items automatically.",
"Keep one window per symbol. Each update appends the price to that symbol's window; once the window is full, record the average.",
"<code>windows = {}</code>; in the subscriber: <code>w = windows.setdefault(sym, deque(maxlen=n))</code>, <code>w.append(price)</code>, and if <code>len(w) == n</code> append <code>(sym, round(sum(w) / n, 2))</code> to out."]});
// lld.decorator
PX("ld9",{hz:[
"Decorator pattern: every add-on wraps a drink and has the same methods (<code>cost</code>, <code>desc</code>), adding its own part and delegating the rest. A shared base class removes the repetition.",
"An add-on stores the drink it wraps. Its cost is the inner drink's cost plus its price; its description is the inner description plus \", \" and its name. Because add-ons look like drinks, they can wrap each other.",
"Coffee: cost 2.0, desc \"coffee\". AddOn(drink) with class attributes price and name; <code>cost = drink.cost() + price</code>; <code>desc = drink.desc() + \", \" + name</code>. Milk, Sugar and Whip only set price and name."]});
PX("zl6",{hz:[
"Decorators with the same interface (<code>write</code>, <code>read</code>) wrap a store and transform data on the way in and out. <code>base64.b64encode</code> works on bytes, so encode/decode text with UTF-8 around it.",
"Each wrapper transforms data before passing it to its inner store on write, and reverses the transformation on what the inner store returns on read. Stacked wrappers apply their writes outside-in and their reads inside-out, so the original comes back.",
"Base64.write: <code>inner.write(b64encode(data.encode()).decode())</code>; read: <code>b64decode(inner.read()).decode()</code>. Reverse.write: <code>inner.write(data[::-1])</code>; read: <code>inner.read()[::-1]</code>."]});
PX("lo32",{hz:[
"Function decorators: a decorator factory (a function taking options) returns the real decorator, which returns a wrapper. <code>functools.wraps</code> keeps the name; a bare <code>raise</code> re-raises the current exception; a dict can cache results keyed by the argument tuple.",
"retry loops up to times, returning as soon as a call succeeds; it catches only the listed exceptions and re-raises on the last attempt; others pass straight through. memo looks the arguments up in its cache and calls the function only on a miss.",
"retry: <code>for attempt in range(times): try: return fn(...) except exceptions: if attempt == times - 1: raise</code>. memo: <code>cache = {}</code>, wrapper returns <code>cache[args]</code> after filling it on a miss, and set <code>wrapper.cache_clear = cache.clear</code>."]});
PX("blld-decorator-1",{hz:[
"A decorator object has the same method as what it wraps (<code>lines()</code>) and delegates to it. <code>str.splitlines</code> and <code>str.strip</code> do the text work.",
"Text produces its lines; Strip asks its inner object for lines and returns them with surrounding spaces removed.",
"Text.lines: <code>self.text.splitlines()</code>. Strip stores inner; lines: <code>[l.strip() for l in self.inner.lines()]</code>."]});
PX("blld-decorator-2",{hz:[
"More wrappers with the same <code>lines()</code> method; each filters or transforms its inner object's lines. <code>enumerate(..., 1)</code> numbers from 1.",
"SkipBlank keeps non-empty lines, Numbered prefixes each line with its position, Grep keeps lines containing the word. Because each works on whatever its inner object gives it, the stacking order decides the result.",
"SkipBlank: <code>[l for l in inner.lines() if l]</code>. Numbered: <code>[str(i) + \": \" + l for i, l in enumerate(inner.lines(), 1)]</code>. Grep(inner, word): <code>[l for l in inner.lines() if word in l]</code>."]});
PX("blld-decorator-3",{hz:[
"Build a decorator stack from data: a dict from step name to wrapper class, applied in order so each new wrapper goes around the previous stack. <code>name, *args = step</code> separates a name from its arguments.",
"Start from the plain Text. For each step (a bare string or a tuple), look up its class (ValueError if unknown) and wrap the current stream in it, passing any extra arguments. Return the final stream's lines.",
"WRAPPERS = {\"strip\": Strip, \"skip\": SkipBlank, \"number\": Numbered, \"grep\": Grep}. <code>stream = Text(text)</code>; for each step: turn a string into a 1-tuple, unpack, check, <code>stream = WRAPPERS[name](stream, *args)</code>. Return <code>stream.lines()</code>."]});
// lld.state
PX("ld10",{hz:[
"A state machine as a transition table: a dict from (state, action) to the next state. Anything not in the table is invalid and must leave the state unchanged.",
"Every public method (pay, ship, deliver, cancel) does the same thing with a different action name, so route them all through one helper that looks up the transition and either moves or raises.",
"T = {(\"new\", \"pay\"): \"paid\", (\"paid\", \"ship\"): \"shipped\", (\"shipped\", \"deliver\"): \"delivered\", (\"new\", \"cancel\"): \"cancelled\", (\"paid\", \"cancel\"): \"cancelled\"}. <code>_go(action)</code>: look up, raise ValueError if None, else set state. Each method calls <code>_go</code>."]});
PX("zl7",{hz:[
"A transition table can hold more than the next state: here each (state, action) maps to (required role, next state). Different failures get different exceptions: ValueError for an impossible move, PermissionError for the wrong role.",
"Look up the rule for the current state and action first; if there's none, the action isn't allowed here. If there is one but the role doesn't match, it's a permission problem. Otherwise move and return the new state.",
"RULES = {(\"draft\", \"submit\"): (\"author\", \"review\"), …}. act: <code>rule = RULES.get((self.state, action))</code>; None → ValueError; <code>need, nxt = rule</code>; <code>role != need</code> → PermissionError; set and return nxt."]});
PX("lo3",{hz:[
"A transition table with a default: <code>dict.get((state, event), state)</code> returns the current state when the event isn't allowed. One event (fault) works from every state, so handle it before the lookup.",
"Walk through the events, keeping the current state. A fault always goes to flashing; any other event is looked up and leaves the state unchanged if missing. Record the state after each event.",
"T = {(\"red\", \"timer\"): \"green\", (\"green\", \"timer\"): \"yellow\", (\"yellow\", \"timer\"): \"red\", (\"flashing\", \"reset\"): \"red\"}. Loop: <code>state = \"flashing\" if e == \"fault\" else T.get((state, e), state)</code>; append state."]});
PX("lo33",{cons:["Days are non-negative ints"],hz:[
"A state machine with guards: the table maps (state, event) to a handler method; the handler checks its condition (raising ValueError if it fails) and returns the next state. A custom exception class marks transitions that aren't in the table.",
"fire looks up the handler; none means InvalidTransition. Call it with the event's data; because a failed guard raises before anything is assigned, the state stays unchanged. Only after it succeeds, record (from, event, to) and move.",
"Map each pair to a bound method (<code>_pay</code>, <code>_ship</code>, <code>_deliver</code>, <code>_cancel</code>, <code>_return</code>). <code>_pay(amount)</code> checks it equals total; <code>_ship</code> needs an address; <code>_deliver(day)</code> stores the day; <code>_cancel</code> sets refund if it was paid; <code>_return(day)</code> checks day − delivered_day ≤ 30 and sets refund. fire: <code>new = action(**data)</code>, append history, set state."]});
PX("blld-state-1",{hz:[
"A transition table whose values carry a condition: (state, action) → (role allowed, next state). <code>dict.get</code> returns None for missing pairs.",
"Look up the rule for this state and action. It applies only if it exists and the role matches; then return the next state, otherwise None.",
"RULES as in the statement. step: <code>rule = RULES.get((state, action))</code>; <code>return rule[1] if rule and rule[0] == role else None</code>."]});
PX("blld-state-2",{hz:[
"Replay is a fold over the actions: keep the current state, apply each action with <code>step</code>, and remember the positions that failed. <code>enumerate</code> gives the indexes.",
"Start in draft. For each (action, role) try a step; if it returns None, record the index and stay; otherwise move to the new state.",
"<code>state, rejected = \"draft\", []</code>; for <code>i, (action, role)</code>: <code>nxt = step(state, action, role)</code>; append i if None, else <code>state = nxt</code>. Return <code>(state, rejected)</code>."]});
PX("blld-state-3",{hz:[
"The State pattern: one class per state, each with <code>handle(doc, action, role)</code> returning the next state object (or itself). The document delegates to its current state and never branches on it.",
"Draft moves to Review on submit by an author. Review only listens to editors: approve publishes; reject increments the document's rejection count and goes back to Draft, or to Archived after more than 2. Published archives on admin archive; Archived ignores everything. Doc.do asks the state and records changes.",
"Each class has a <code>name</code>. Doc: <code>state = Draft()</code>, <code>rejections = 0</code>, <code>history = []</code>. do: <code>nxt = self.state.handle(self, action, role)</code>; if <code>nxt is self.state</code> return False; else set state, append <code>nxt.name</code>, return True."]});
// lld.adapter
PX("ld11",{hz:[
"Adapter: a class with the interface your code expects (<code>charge(dollars)</code>) that converts each call to the legacy interface and converts the result back. Store money as integer cents to avoid float errors.",
"charge turns dollars into cents, calls <code>make_payment</code>, and translates the string answer: \"SUCCESS:&lt;id&gt;\" becomes ok with that id; anything else is a failure.",
"<code>res = self.legacy.make_payment(round(amount_dollars * 100))</code>; if <code>res.startswith(\"SUCCESS:\")</code> return <code>{\"ok\": True, \"id\": res.split(\":\", 1)[1]}</code>; else <code>{\"ok\": False, \"id\": \"\"}</code>."]});
PX("zl8",{hz:[
"One adapter per vendor, all offering the same <code>reading()</code> method in Celsius. Each converts its vendor's format: Fahrenheit, Kelvin, or a text string to parse.",
"FahrenheitAdapter converts with (F − 32) × 5/9; KelvinAdapter subtracts 273.15; StringAdapter pulls the number out of \"T=21.5C\". All round to 1 decimal.",
"Fahrenheit: <code>round((s.get_temp_f() - 32) * 5 / 9, 1)</code>. Kelvin: <code>round(s.kelvin - 273.15, 1)</code>. String: <code>round(float(s.read().split(\"=\")[1].rstrip(\"C\")), 1)</code>."]});
PX("lo24",{hz:[
"Adapters as small functions in a dict, one per provider, each turning that provider's response into the same shape (ok, amount_cents, ref). <code>round(x * 100)</code> turns units into cents.",
"Look the provider up (ValueError if unknown) and apply its adapter. alpha: status and units; beta: a 1/0 flag and cents already; gamma: a tuple with the amount as text.",
"ADAPTERS = {\"alpha\": lambda r: (r[\"status\"] == \"succeeded\", round(r[\"amount\"] * 100), r[\"id\"]), \"beta\": lambda r: (r[\"result\"] == 1, r[\"value_cents\"], r[\"txn\"]), \"gamma\": lambda r: (r[0] == \"OK\", round(float(r[1]) * 100), r[2])}."]});
PX("lo34",{cons:["Times are within one day","At most 1000 busy intervals"],hz:[
"First adapt every provider's format to (start_minute, end_minute) pairs, then solve one problem: find gaps between merged busy intervals. Sorting intervals by start lets one sweep find the gaps.",
"Collect all busy intervals from every calendar through its adapter and sort them. Sweep with a cursor starting at the day's start: each interval's start minus the cursor is a gap (keep it if long enough), then move the cursor to the max of itself and the interval's end. Finish with the gap up to the day's end.",
"<code>to_min(\"HH:MM\")</code> and <code>fmt(m)</code> helpers; ADAPTERS for \"g\" (parse start/end) and \"o\" (start, start + duration). Loop over <code>busy + [(end, end)]</code>: clamp s to the day end; if <code>s - cur &gt;= min_len</code> add <code>fmt(cur) + \"-\" + fmt(s)</code>; <code>cur = max(cur, e)</code>."]});
PX("blld-adapter-1",{hz:[
"An adapter offers the method the new code expects (<code>read_c</code>) and translates it into the old object's method (<code>read_f</code>), converting units.",
"Store the legacy sensor. read_c asks it for Fahrenheit and converts to Celsius.",
"<code>return round((self.sensor.read_f() - 32) * 5 / 9, 1)</code>."]});
PX("blld-adapter-2",{hz:[
"Adapting a data format: <code>xml.etree.ElementTree.fromstring</code> parses XML; <code>element.get(\"attr\")</code> reads an attribute and <code>findtext(\"tag\")</code> reads a child's text (None if missing).",
"get fetches the XML from the legacy service, parses it, and builds the dict your code expects, converting id and age to ints and leaving missing children as None.",
"<code>root = ET.fromstring(self.service.fetch_xml(user_id))</code>; <code>age = root.findtext(\"age\")</code>; return <code>{\"id\": int(root.get(\"id\")), \"name\": root.findtext(\"name\"), \"age\": int(age) if age is not None else None}</code>."]});
PX("blld-adapter-3",{hz:[
"<code>__getattr__</code> is called only when normal attribute lookup fails, so an adapter can forward any attribute it doesn't define. <code>getattr(obj, name)</code> fetches an attribute by name.",
"Keep the wrapped object and the mapping of new names to old names. When an unknown attribute is requested, translate its name through the mapping if it's there, otherwise use it unchanged, and fetch it from the wrapped object.",
"<code>__init__</code>: <code>self._obj, self._names = obj, names</code>. <code>__getattr__(self, name)</code>: <code>return getattr(self._obj, self._names.get(name, name))</code>."]});
// lld.command
PX("ld12",{hz:[
"Command pattern: record each edit as a small object (here a tuple (kind, pos, text)) that can be applied and inverted. Two stacks hold done and undone edits; a new edit clears the redo stack.",
"Insert and delete each build a command, apply it, push it on the undo stack and clear redo. Undo pops a command, applies its inverse and pushes it onto redo; redo does the reverse. A delete must remember the text it removed so its inverse can put it back.",
"<code>_apply</code>: insert or remove the text at pos. <code>_inverse</code>: swap \"ins\" and \"del\". delete records <code>text[pos:pos + n]</code>. undo: if undos, pop, apply inverse, push to redos. redo: if redos, pop, apply, push to undos."]});
PX("ld13",{hz:[
"Chain of Responsibility: each handler either handles the request or passes it to the next handler. A setter that returns its argument lets you write <code>a.set_next(b).set_next(c)</code>.",
"handle checks whether the severity is within this handler's limit; if so it returns its own name. Otherwise it forwards to the next handler, or reports \"unhandled\" at the end of the chain.",
"Store name, max_sev and next = None. <code>set_next(h)</code>: <code>self.next = h; return h</code>. <code>handle(sev)</code>: <code>return self.name if sev &lt;= self.max_sev else (self.next.handle(sev) if self.next else \"unhandled\")</code>."]});
PX("lo35",{hz:[
"Command objects with <code>do(ed)</code> and <code>undo(ed)</code>; a Delete must remember what it removed. A Macro is a command made of commands (the Composite idea): do them in order, undo in reverse. Two stacks give undo and redo.",
"Insert splices its text in and out. Delete stores the removed slice in do and puts it back in undo. Macro loops forward in do and backward in undo. Editor.run does the command, pushes it and clears redo; undo and redo move commands between the stacks and report whether anything happened.",
"Delete.do: <code>self.removed = text[pos:pos + n]</code>, then cut it. Macro.undo: <code>for c in reversed(self.cmds): c.undo(ed)</code>. Editor: run → do, push undos, clear redos; undo → if empty False, else pop, undo, push redos, True; redo mirrors it."]});
PX("blld-command-1",{hz:[
"Command pattern: an object with <code>execute()</code> and <code>undo()</code> that acts on a receiver (the light). To undo, a command must remember the state it overwrote.",
"Each command saves the light's current level before changing it, and undo restores that saved level.",
"Light stores name and level 0. On.execute: <code>self.prev = light.level; light.level = 100</code>; Off does the same with 0; undo: <code>light.level = self.prev</code>."]});
PX("blld-command-2",{hz:[
"The invoker (a remote) stores commands in slots and keeps a history stack of the ones it ran, so it can undo several steps back in order.",
"press runs the command in a slot (False if the slot is empty) and pushes it onto the history; undo pops the most recent command and undoes it (False if there's nothing left).",
"<code>slots = {}</code>, <code>history = []</code>. set stores the command. press: check the slot, <code>execute()</code>, append, return True. undo: if history is empty return False; else <code>history.pop().undo()</code> and return True."]});
PX("blld-command-3",{hz:[
"Any command can be undone if it saves the previous state first. A Scene is a macro command: a command made of other commands, which runs them in order and undoes them in reverse.",
"Dim works like On/Off but with any level. Scene stores a list of commands; execute runs each one, undo undoes each one in reversed order, so a remote can treat a Scene like any single command.",
"Dim.execute: save <code>prev</code>, set level; undo restores it. Scene.execute: <code>for c in commands: c.execute()</code>; Scene.undo: <code>for c in reversed(commands): c.undo()</code>."]});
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
hz:["Nouns become classes, verbs become methods, and each rule lives with the data it's about: \"full\" belongs to GymClass, \"booking\" to Gym. Composition: the gym creates the classes it owns.","<code>is_full</code> compares the member count with the class's capacity. <code>add_class</code> builds a GymClass. <code>book</code> refuses duplicates and full classes using GymClass's own method, then adds the member to the list.","Blanks in order: <code>capacity</code>, <code>GymClass</code>, <code>is_full</code>, <code>append</code>."],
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
p:`Stock is stored as <code>(qty, version)</code>. <code>write(sku, qty, expected)</code> must succeed only if the version is still <code>expected</code>, and then <b>bump</b> the version, all inside the lock. <code>buy(inv, sku, n)</code> reads, refuses if there isn't enough stock, and tries to write; if another buyer got in first, it re-reads and retries, up to <code>retries</code> times. The code has <b>three bugs</b>. Find and fix them. (The tests simulate a second buyer sneaking in.)`,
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
hz:["Optimistic concurrency: read a version, write only if it's unchanged, and make every successful write change the version so other writers can tell. On a failed write, re-read and retry. Check-then-act must use the freshly read value.","The write keeps the old version, so a stale writer still matches and overwrites (a lost update). <code>buy</code> reads once, outside the loop, so every retry uses the same stale version and fails again. And nothing checks the stock, so quantities go negative.","In <code>write</code> store <code>(qty, ver + 1)</code>. In <code>buy</code>, move the read inside the loop and return False when <code>qty &lt; n</code> before trying to write."],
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
hz:["Smallest fit: filter the free spots whose size rank is at least the vehicle's, then take the minimum by (size rank, id). Strategy: the lot calls the pricing function it was given. <code>dict.pop</code> removes a key and returns its value.","The filter compares each spot's rank with the rank of the requested <code>size</code>. The <code>min</code> key orders by spot size first and spot id second. <code>leave</code> removes the plate's entry (which frees the spot) and passes the minutes to the pricing function.","Blanks in order: <code>size</code>, <code>s</code>, <code>pop</code>, <code>pricing</code>."],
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
hz:["A title's copies are a count to add to, a loan limit is \"at most\" (so compare with <code>&gt;=</code>), and a fair waiting list is FIFO: <code>append</code> to the back and <code>popleft</code> from the front of a deque.","<code>add_copies</code> overwrites the count instead of adding to it. <code>borrow</code> lets a member take one book too many because of an off-by-one comparison. <code>give_back</code> takes the newest waiter from the back instead of the oldest from the front.","Use <code>self.copies.get(title, 0) + n</code>; change the check to <code>len(mine) &gt;= self.limit</code>; use <code>popleft()</code>."],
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
hz:["A vending machine is a state machine (idle ↔ has_money) with one rule above all: check everything before changing anything. Work on a copy of the coin box and commit it only if the exact change can be made.","After a coin the state must be <code>\"has_money\"</code>. <code>_change</code> succeeded once the remaining amount is 0, so that's the moment to replace the real box with the trial box. The change due is the balance minus the item's price. Cancel returns the machine to its starting state.","Blanks in order: <code>\"has_money\"</code>, <code>box</code>, <code>price</code>, <code>\"idle\"</code>."],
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
PX("zl9",{hz:[
"Use cases are (actor, verb, thing) triples: the nouns suggest classes and the verbs suggest methods. Sets remove duplicates; <code>dict.setdefault</code> groups methods by actor.",
"Collect every actor and thing into one set of entities. For each triple, add the method name <code>verb_thing</code> to that actor's set. Sort everything at the end.",
"<code>entities, methods = set(), {}</code>; loop: <code>entities.update((actor, thing))</code>, <code>methods.setdefault(actor, set()).add(f\"{verb}_{thing}\")</code>. Return <code>sorted(entities)</code> and <code>{a: sorted(m) for a, m in methods.items()}</code>."]});
PX("zl10",{hz:[
"A small complete design: one class holding a dict id → task record, an id counter, and query methods. Sorting with a tuple key orders by several fields; ISO date strings sort correctly as text.",
"add stores a record (title, due, tags as a set, done False) under the next id and returns it. complete flips done (a missing id raises KeyError by itself). pending filters undone tasks, optionally by tag, and sorts by (due, id); overdue filters undone tasks due before today.",
"<code>tasks = {}</code>, <code>next_id = 1</code>. pending: <code>sorted(ids, key=lambda i: (tasks[i][\"due\"], i))</code>. overdue: titles of undone tasks with <code>due &lt; today</code>, sorted by due."]});
PX("lo36",{cons:["Times are integers; intervals are half-open [start, end)"],hz:[
"Two half-open intervals [a, b) and [c, d) overlap exactly when <code>a &lt; d and c &lt; b</code>. Choosing \"the smallest room that fits\" means trying rooms sorted by (capacity, name). A counter makes booking ids.",
"A room is free if none of its bookings overlaps the new interval. book walks rooms from smallest to largest, takes the first that fits the group and is free, and records the booking under a new id. cancel deletes by id; agenda lists one room's bookings sorted.",
"Store bookings as id → (who, room, start, end). <code>_free</code>: no booking with the same room where <code>b_start &lt; end and start &lt; b_end</code>. book: loop <code>sorted(rooms, key=lambda r: (rooms[r], r))</code>; on success <code>n += 1</code>, id <code>\"B\" + str(n)</code>. agenda: <code>sorted((s, e, who) ...)</code> for that room."]});
PX("blld-approach-1",{hz:[
"Start an LLD answer from the core noun: a class holding its data with a few methods that answer questions about it. <code>__repr__</code> controls how an object prints; <code>repr(text)</code> adds the quotes.",
"Task stores title, due day, priority and a done flag that starts False. A task is overdue only if it isn't done and its due day is before today.",
"<code>__init__</code> sets the four attributes. <code>is_overdue</code>: <code>not self.done and self.due &lt; today</code>. <code>__repr__</code>: <code>\"Task(\" + repr(self.title) + \", due=\" + str(self.due) + \")\"</code>."]});
PX("blld-approach-2",{hz:[
"A collection class owns its items in a dict keyed by title, so lookups and duplicate checks are instant. Sorting by a tuple orders by several fields at once.",
"add rejects a title that's already there. complete succeeds only for an existing task that isn't done yet. pending sorts undone tasks by (due, priority, title); overdue keeps that order and filters by <code>is_overdue</code>.",
"<code>tasks = {}</code>. add: raise ValueError on duplicates, else store. complete: get; if None or done return False; set done, return True. pending: <code>sorted(undone, key=lambda t: (t.due, t.priority, t.title))</code>. overdue: <code>[t.title for t in self.pending() if t.is_overdue(today)]</code>."]});
PX("blld-approach-3",{hz:[
"Extend without editing: a subclass adds the new data (<code>every</code>) and a separate function adds the new behaviour, so the existing classes stay untouched. <code>isinstance</code> tells you whether a task repeats.",
"complete_and_roll first completes the task using the existing method; if that fails, or the task doesn't repeat, there's nothing to roll. Otherwise count how many keys already start with that title to pick the next number, and store a new Recurring task due <code>every</code> days later.",
"Recurring calls <code>super().__init__</code> and stores every. In the function: fetch the task, return None if <code>not todo.complete(title)</code> or it isn't Recurring; <code>n = 1 + count of keys whose part before \"#\" equals the title</code>; store under <code>title + \"#\" + str(n)</code> and return that key."]});
// lld.concurrency
PX("ld14",{hz:[
"Optimistic locking: store a version with each value; a write succeeds only if the caller saw the current version (compare-and-set), and every successful write increments it.",
"read returns (value, version), with (0, 0) for a missing key. write compares the expected version with the current one: different means someone else wrote first, so refuse; equal means store the new value with version + 1.",
"<code>d = {}</code>. read: <code>self.d.get(key, (0, 0))</code>. write: <code>_, ver = self.read(key)</code>; if <code>ver != expected_version</code> return False; <code>self.d[key] = (value, ver + 1)</code>; return True."]});
PX("zl11",{hz:[
"A read-write lock allows many readers or one writer. Writer preference means a new reader must also wait while any writer is queued, so writers don't starve. A FIFO queue (<code>deque</code>) of (kind, thread) records waiters.",
"acquire_read succeeds if there's no writer holding the lock and no writer waiting; acquire_write needs no writer and no readers. Otherwise queue the request. release frees the hold; if the lock is now completely free, grant the front of the queue: one writer alone, or every reader up to the next writer.",
"State: <code>readers</code> set, <code>writer</code>, <code>q</code>. release: clear writer or discard the reader; if <code>writer is None and not readers and q</code>: if <code>q[0]</code> is a writer, pop it and make it the writer; else pop readers while the front is a reader, adding each. Return the granted list."]});
PX("lo4",{hz:[
"<code>counter += 1</code> is two steps: read the shared value into a private copy, then write copy + 1. Interleaving those steps between two threads can lose an update.",
"Simulate exactly that: track, per thread, its private copy and whether its next step is a read or a write. Each letter runs that thread's next step and flips it.",
"<code>counter, copy, next_is_read = 0, {}, {}</code>. For each t: if <code>next_is_read.get(t, True)</code>: <code>copy[t] = counter</code>, mark next as write; else <code>counter = copy[t] + 1</code>, mark next as read. Return counter."]});
PX("blld-concurrency-1",{hz:[
"A wait-for graph has an edge from a waiting thread to the thread holding the lock it wants. Two dicts give you that directly: what each thread waits for, and who holds each lock.",
"For each waiting thread, look up who holds the lock it wants. Only include it if somebody actually holds that lock.",
"<code>return {t: holds[lock] for t, lock in waits.items() if lock in holds}</code>."]});
PX("blld-concurrency-2",{hz:[
"A deadlock is a cycle in the wait-for graph. Because each thread waits on at most one other, following the chain from a thread either ends or loops back into a cycle.",
"From each start thread, walk the chain while there's a next thread and you haven't seen it on this path. If you stopped because you met a thread already on the path, everything from that thread onwards is a cycle.",
"<code>g = wait_for(holds, waits)</code>. For each start: <code>path, t = [], start</code>; while <code>t in g and t not in path</code>: append, <code>t = g[t]</code>. If <code>t in path</code>: add <code>path[path.index(t):]</code> to a set. Return it sorted."]});
PX("blld-concurrency-3",{hz:[
"Two code paths that take the same two locks in opposite orders can deadlock. Record every ordered pair (x taken before y) from every path; a conflict is a pair whose reverse was also recorded.",
"For each path, every earlier lock comes before every later one, so add all those ordered pairs to a set. Then keep the pairs whose reversed pair is also in the set, normalised as (smaller, larger).",
"Build <code>before</code> with a double loop over <code>i &lt; j</code>. Return <code>sorted({tuple(sorted(p)) for p in before if (p[1], p[0]) in before})</code>."]});
// lld.parking
PX("ld15",{hz:[
"Smallest-fit assignment: rank sizes (S &lt; M &lt; L), keep the free spots whose rank is at least the vehicle's, and take the minimum by (rank, id). A fee \"per started hour\" is a ceiling division with a minimum of 1.",
"Track which spots are taken and, per plate, its spot and arrival time. park filters free fitting spots and picks the best; leave looks the plate up, frees the spot and charges for the time parked.",
"park: <code>free = [s for s in spots if s not in taken and RANK[spots[s]] &gt;= RANK[size]]</code>; <code>spot = min(free, key=lambda s: (RANK[spots[s]], s))</code>. leave: unknown plate → None; pop the record, free the spot, fee <code>2 * max(1, ceil((now - start) / 60))</code>."]});
PX("zl12",{hz:[
"A pricing rule with three parts: a free grace period, an hourly rate per started hour, and a daily cap. <code>divmod(minutes, 1440)</code> splits the stay into full days and the rest; <code>math.ceil</code> counts started hours.",
"Stays of 15 minutes or less are free. Otherwise each full day costs the cap, and the leftover part costs started hours × rate but never more than the cap. Unknown vehicles raise.",
"RATES = {\"car\": (3, 20), \"bike\": (1, 8), \"truck\": (6, 45)}. If minutes ≤ 15 return 0; <code>days, rest = divmod(minutes, 1440)</code>; return <code>days * cap + min(cap, math.ceil(rest / 60) * rate)</code>."]});
PX("lo5",{hz:[
"Counting into a dict: <code>setdefault(key, 0)</code> makes sure every key exists, even when its count stays at zero.",
"Every floor that appears must be in the result, so create its entry first; then add one only when the spot isn't occupied.",
"<code>out = {}</code>; for each <code>(floor, size, occupied)</code>: <code>out.setdefault(floor, 0)</code>; if not occupied, <code>out[floor] += 1</code>. Return out."]});
PX("lo37",{hz:[
"Different vehicles need different allocation rules: single spots ordered by (size rank, floor, index) for motos and cars, and a run of 5 consecutive free L spots on one floor for buses. Store which spots each plate holds so leaving frees all of them.",
"For moto/car, collect free spots whose size is allowed and take the minimum by (rank, floor, index). For a bus, scan each floor for 5 consecutive free L spots and take the first run. Record the taken spots per plate; a plate parked twice raises.",
"FITS = {\"moto\": \"SML\", \"car\": \"ML\"}. Candidates: <code>(RANK[s], f, i)</code> for free allowed spots. Bus: for each floor and start index, check <code>all(row[j] == \"L\" and free)</code> for j in start..start+4. Labels <code>f\"{f + 1}-{i + 1}\"</code>. leave: pop the plate's spots, free them, return how many (0 if unknown)."]});
PX("blld-parking-1",{hz:[
"Energy (kWh) divided by power (kW) gives hours; multiply by 60 for minutes. \"Whole minutes, rounded up\" is <code>math.ceil</code>.",
"Compute the charging time in minutes as a float, then round it up.",
"<code>return math.ceil(kwh / kw * 60)</code>."]});
PX("blld-parking-2",{hz:[
"Simulate chargers with an array of \"free at\" times. Choosing among candidates uses <code>max</code>/<code>min</code> with a tuple key: fastest first, then lowest index (use <code>-i</code> inside a max).",
"For each car in arrival order: the chargers free at its arrival are candidates; if none, the candidates are the chargers that free up earliest. Pick the fastest candidate (ties: lowest index); it starts at the later of arrival and free time and ends after the charging time.",
"<code>free_at = [0] * len(chargers)</code>. free = indexes with <code>free_at[i] &lt;= arrive</code>, else those with <code>free_at[i] == min(free_at)</code>. <code>i = max(free, key=lambda i: (chargers[i], -i))</code>; start, end; update <code>free_at[i]</code>; record <code>plan[plate] = (i, start, end)</code>."]});
PX("blld-parking-3",{hz:[
"Reuse the schedule from part 2 for end times; the bill is energy cost plus an idle fee. Idle time beyond a grace period is <code>max(0, return - end - grace)</code>.",
"For each car, find when its charging ended in the plan, work out how long it sat after that beyond the grace minutes, and add energy cost and idle cost.",
"<code>plan = schedule(cars, chargers)</code>; for each car: <code>idle = max(0, leaves[plate] - plan[plate][2] - grace)</code>; <code>out[plate] = round(kwh * price + idle * idle_per_min, 2)</code>."]});
// lld.library
PX("ld16",{hz:[
"Two pieces of state: available copies per ISBN, and each member's current loans with their borrow days. The rules (limit of 3, 14-day loans, 0.5 per late day) are checked in the methods that change state.",
"borrow checks the member's limit first, then availability; on success it takes a copy and records (isbn, day). give_back finds that loan, removes it, puts the copy back and computes the fine from the days past the due day.",
"add: <code>available[isbn] = available.get(isbn, 0) + copies</code>. borrow: limit → \"limit\"; none left → \"unavailable\"; else decrement and append. give_back: find the loan index (None if missing), pop it, increment available, return <code>0.5 * max(0, day - (start + 14))</code>."]});
PX("zl13",{hz:[
"Reservations are a FIFO queue per title (<code>collections.deque</code>): append at the back, take from the front. A returned copy goes to the first person waiting instead of back on the shelf.",
"borrow lends a copy if one is free, otherwise queues the member (once). give_back hands the copy to the front of the queue and returns who got it; if nobody waits, the copy goes back to the shelf.",
"<code>free = dict(copies)</code>, <code>wait = {t: deque() for t in copies}</code>. borrow: if free &gt; 0 decrement, \"loaned\"; else append if not already waiting, \"waiting\". give_back: if queue, <code>popleft()</code>; else increment free and return None."]});
PX("lo6",{hz:[
"Days late is how far the return day is past the due day (borrow day + loan length), but never negative. A cap is a <code>min</code>.",
"Compute the due day, the days late (0 if on time), multiply by the daily fine, and limit the result to the cap.",
"<code>late = max(0, return_day - (borrow_day + loan_days))</code>; <code>return min(cap, late * per_day)</code>."]});
PX("lo38",{hz:[
"Holds have three places a copy can be: on the shelf, set aside for a specific member with a deadline, or out on loan. Expiry must be processed lazily: every call first expires set-aside copies whose deadline has passed, passing each to the next person in the queue.",
"When a copy comes back, give it to the first queued member (deadline day + 3) or put it on the shelf. Expiring a set-aside copy releases it the same way, starting the next person's 3 days the day after the old deadline. borrow succeeds if a copy is set aside for this member or one is on the shelf.",
"Keep <code>free</code>, <code>queue</code> and <code>ready</code> (list of (member, deadline)) per book. <code>_expire(book, day)</code>: repeatedly take the earliest late entry, remove it and release the copy as of its deadline. Every public method calls <code>_expire</code> first; status returns (free, members with copies set aside, queue)."]});
PX("blld-library-1",{hz:[
"<code>re.findall</code> with a character class returns every run of matching characters, so anything else acts as a separator. Lower-case first so matching is simple.",
"Lower-case the title, then pull out every run of letters and digits.",
"<code>return re.findall(r\"[a-z0-9]+\", title.lower())</code>."]});
PX("blld-library-2",{hz:[
"An inverted index maps each word to the set of documents containing it. A set avoids duplicates when a word appears twice in one title.",
"Tokenize every title and add its id to the set for each of its words; at the end turn every set into a sorted list.",
"<code>index = {}</code>; for each id and title, for each word in <code>tokenize(title)</code>: <code>index.setdefault(word, set()).add(book_id)</code>. Return <code>{w: sorted(ids) for w, ids in index.items()}</code>."]});
PX("blld-library-3",{hz:[
"AND search intersects the id sets of all query words. Prefix matching for the last word means taking the union of the sets of every index word that starts with it.",
"Tokenize the query (empty → []). For every word except the last, use its exact set; for the last, union every key starting with it. Intersect them all.",
"Loop with <code>enumerate</code>: last word → <code>set().union(*(v for k, v in index.items() if k.startswith(w)))</code>; others → <code>set(index.get(w, []))</code>. <code>result = ids if result is None else result &amp; ids</code>. Return sorted."]});
// lld.vending
PX("ld17",{hz:[
"Change-making from a limited coin box: take the largest coins first while they fit and are available. If the amount can't be completed, put the taken coins back so the box is unchanged (all or nothing).",
"insert adds to the balance and the box. select checks, in order: unknown code, sold out, not enough money, then tries to make change; only when change works does it take the item, reset the balance and return the coins. cancel gives back the balance as coins.",
"<code>_change(amount)</code>: loop coins from largest, take while possible; if amount remains, return the taken coins to the box and return None. select returns (\"error\", reason) in that order; on success decrement stock, set balance 0, return (\"ok\", change). cancel: make change for the balance and reset."]});
PX("zl14",{hz:[
"A small state machine with a balance: only some coins are accepted, and select either refuses (sold out, not enough) or completes the sale and resets. Items are stored as mutable lists so stock can be decremented.",
"insert rejects coins outside the accepted set. select looks up the item: zero stock → (\"sold out\",); balance below price → (\"insufficient\", missing amount); otherwise take one from stock, compute change, reset the balance and return (\"dispense\", name, change).",
"COINS = {5, 10, 25, 100}. select: <code>name, price, stock = items[code]</code>; check stock, then balance; <code>items[code][2] -= 1</code>; <code>change, self.balance = self.balance - price, 0</code>. cancel: return the balance and set it to 0."]});
PX("lo7",{hz:[
"Validate in order and return early: each failed check returns the money paid. Only the success path changes the stock dict (in place).",
"Check the item is sold, then that it's in stock, then that enough was paid. If all pass, take one from stock and return the change.",
"<code>if item not in prices: return (\"unknown\", paid)</code>; <code>if stock.get(item, 0) == 0: return (\"sold out\", paid)</code>; <code>if paid &lt; prices[item]: return (\"not enough\", paid)</code>; <code>stock[item] -= 1</code>; <code>return (\"ok\", paid - prices[item])</code>."]});
PX("blld-vending-1",{hz:[
"Greedy change: go through coins from largest to smallest and use as many of each as fit, limited by how many the box holds. If something is left over at the end, greedy failed.",
"For each coin, the number to use is the smaller of what's in the box and <code>amount // coin</code>. Record it if it's more than zero and reduce the amount. Don't modify the box itself.",
"<code>used = {}</code>; for coin in <code>sorted(box, reverse=True)</code>: <code>n = min(box[coin], amount // coin)</code>; if n: record and subtract. Return <code>used if amount == 0 else None</code>."]});
PX("blld-vending-2",{hz:[
"All or nothing: validate everything on a trial copy of the coin box, and only copy the result back into the real box when the whole purchase succeeds. The inserted coins can be used for change.",
"Refund straight away for an unknown or sold-out item or too little money. Otherwise copy the box, add the inserted coins, try to make change; if that fails, refund with nothing changed. On success remove the change coins from the trial box, write it back, take the item.",
"<code>trial = dict(box)</code>, add coins; <code>used = make_change(trial, paid - price)</code>; None → (\"refund\", coins). Subtract used from trial; <code>box.clear(); box.update(trial)</code>; <code>stock[item] -= 1</code>; return (\"ok\", the change coins expanded and sorted largest first)."]});
PX("blld-vending-3",{hz:[
"A report runs the existing <code>buy</code> on a fresh machine and aggregates the outcomes: counts per item, number of refunds, revenue, and the value left in the coin box.",
"Create the machine with <code>machine()</code>, then process each purchase in order. Each success counts the item and adds its price to revenue; each refund adds one to refunds. Finally sum coin × count over the box.",
"<code>stock, prices, box = machine()</code>; loop <code>status, _ = buy(...)</code>; update <code>sold</code>, <code>refunds</code>, <code>revenue</code>. Return the dict with <code>\"box_total\": sum(c * n for c, n in box.items())</code>."]});
}
