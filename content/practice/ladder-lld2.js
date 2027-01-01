// Ladder problems for the low-level design lessons (part 2: Challenges). Each one is a small but
// complete design: several classes or rules working together, with the edge cases an interviewer
// would push on.

P({id:"lo25",tp:"lld",c:"lld.oop",t:"An inventory with three kinds of product",d:"H",pr:2,p:`Write three classes that share one interface, and an <code>Inventory</code> that never checks which kind it holds:<ul><li><code>Product(name, price, qty)</code>: <code>value(today)</code> is price × qty; <code>can_sell(n, today)</code> is n ≤ qty; <code>take(n)</code> lowers qty.</li><li><code>Perishable(name, price, qty, expires)</code>: like Product, but worth 0 and unsellable after day <code>expires</code>, and worth half (price × qty / 2) when 2 or fewer days remain.</li><li><code>Digital(name, price)</code>: unlimited stock; value is always 0; can always be sold; take does nothing.</li></ul><code>Inventory</code> has <code>add(product)</code>, <code>sell(name, n, today)</code> returning revenue (price × n) or raising <code>ValueError</code> if it can't be sold, and <code>total_value(today)</code>. No isinstance or type checks in Inventory.`,
sig:"Inventory",st:R`class Product:
    pass

class Perishable(Product):
    pass

class Digital(Product):
    pass

class Inventory:
    pass`,
setup:R`def err(f):
    try:
        return f()
    except Exception as e:
        return type(e).__name__

def stocked():
    inv = Inventory()
    inv.add(Product("pen", 2, 10))
    inv.add(Perishable("milk", 3, 4, expires=5))
    inv.add(Digital("ebook", 8))
    return inv`,
T:[["[stocked().total_value(d) for d in (1, 3, 6)]","[32, 26.0, 20]"],["(lambda inv: [inv.sell('pen', 3, 1), inv.sell('ebook', 100, 1), inv.total_value(1)])(stocked())","[6, 800, 26]"],["(lambda inv: [err(lambda: inv.sell('pen', 50, 1)), err(lambda: inv.sell('milk', 1, 6)), inv.sell('milk', 4, 5)])(stocked())","['ValueError', 'ValueError', 12]"],["(lambda inv: (inv.add(type('Gift', (Digital,), {'value': lambda self, today: 7})('card', 5)), inv.total_value(6), inv.sell('card', 2, 6))[1:])(stocked())","(27, 10)"]],
h:["Perishable overrides value and can_sell and calls super() for the normal case.","Inventory.sell: p = self.items[name]; if not p.can_sell(n, today): raise ValueError; p.take(n); return p.price * n."],
sol:R`class Product:
    def __init__(self, name, price, qty):
        self.name, self.price, self.qty = name, price, qty
    def value(self, today):
        return self.price * self.qty
    def can_sell(self, n, today):
        return n <= self.qty
    def take(self, n):
        self.qty -= n

class Perishable(Product):
    def __init__(self, name, price, qty, expires):
        super().__init__(name, price, qty)
        self.expires = expires
    def value(self, today):
        if today > self.expires:
            return 0
        full = super().value(today)
        return full / 2 if self.expires - today <= 2 else full
    def can_sell(self, n, today):
        return today <= self.expires and super().can_sell(n, today)

class Digital(Product):
    def __init__(self, name, price):
        super().__init__(name, price, 0)
    def value(self, today):
        return 0
    def can_sell(self, n, today):
        return True
    def take(self, n):
        pass

class Inventory:
    def __init__(self):
        self.items = {}
    def add(self, product):
        self.items[product.name] = product
    def sell(self, name, n, today):
        p = self.items[name]
        if not p.can_sell(n, today):
            raise ValueError("cannot sell " + name)
        p.take(n)
        return p.price * n
    def total_value(self, today):
        return sum(p.value(today) for p in self.items.values())`,
why:`Inventory talks only to the shared interface. A fourth kind (a rental, a bundle) is a new class and Inventory doesn't change: that's polymorphism doing its job.`,
w:["if p.kind == 'digital': ... elif p.kind == 'perishable': ... inside Inventory.","Each class answers value / can_sell / take its own way.",["Base Product","Perishable overrides with super()","Digital overrides everything","Inventory only calls the interface"],"Letting a Digital product's qty go negative, or checking types in Inventory."]});

P({id:"lo26",tp:"lld",c:"lld.solid",t:"A discount engine you extend without editing",d:"H",pr:2,p:`Prices are integer cents. An order is <code>{"items": [(name, price, qty), ...], "first": bool}</code>. Write rule classes, each with <code>discount(order)</code> returning cents (0 if the rule doesn't apply):<ul><li><code>PercentOff(pct, min_total)</code>: pct% of the subtotal (rounded down) if the subtotal ≥ min_total.</li><li><code>BuyXGetY(item, x, y)</code>: for every full group of x + y of that item, y are free.</li><li><code>FirstOrder(amount)</code>: amount off a customer's first order.</li></ul>Then <code>Checkout(rules, stack=False)</code> with <code>total(order)</code>: if stack is False, apply only the single biggest discount; if True, apply all of them. The total never goes below 0. Checkout must not know which rule classes exist.`,
sig:"Checkout",st:R`def subtotal(order):
    return sum(price * qty for _, price, qty in order["items"])

class PercentOff:
    pass

class BuyXGetY:
    pass

class FirstOrder:
    pass

class Checkout:
    pass`,
setup:R`ORDER = {"items": [("tea", 300, 5), ("cake", 450, 2)], "first": True}
SMALL = {"items": [("tea", 300, 1)], "first": False}
RULES = [PercentOff(10, 2000), BuyXGetY("tea", 2, 1), FirstOrder(500)]`,
T:[["[r.discount(ORDER) for r in RULES]","[240, 300, 500]"],["Checkout(RULES).total(ORDER)","1900"],["Checkout(RULES, stack=True).total(ORDER)","1360"],["[Checkout(RULES).total(SMALL), Checkout([FirstOrder(99999)], True).total(ORDER)]","[300, 0]"],["Checkout([]).total(SMALL)","300"]],
h:["BuyXGetY: qty of the item // (x + y) * y free units, times its price.","Checkout: ds = [r.discount(order) for r in self.rules]; off = sum(ds) if stack else max(ds, default=0)."],
sol:R`def subtotal(order):
    return sum(price * qty for _, price, qty in order["items"])

class PercentOff:
    def __init__(self, pct, min_total):
        self.pct, self.min_total = pct, min_total
    def discount(self, order):
        s = subtotal(order)
        return s * self.pct // 100 if s >= self.min_total else 0

class BuyXGetY:
    def __init__(self, item, x, y):
        self.item, self.x, self.y = item, x, y
    def discount(self, order):
        off = 0
        for name, price, qty in order["items"]:
            if name == self.item:
                off += qty // (self.x + self.y) * self.y * price
        return off

class FirstOrder:
    def __init__(self, amount):
        self.amount = amount
    def discount(self, order):
        return self.amount if order["first"] else 0

class Checkout:
    def __init__(self, rules, stack=False):
        self.rules, self.stack = rules, stack
    def total(self, order):
        ds = [r.discount(order) for r in self.rules]
        off = sum(ds) if self.stack else max(ds, default=0)
        return max(0, subtotal(order) - off)`,
why:`Open/closed in practice: a new promotion is a new class with discount(); Checkout is closed for modification. Each rule has one reason to change (single responsibility), and Checkout depends on the abstraction "something with discount()" (dependency inversion).`,
w:["One big function with an if per promotion that grows every sprint.","Rules as objects behind one method; the engine only combines numbers.",["Write each rule","Collect discounts","Best one or all","Clamp at 0"],"max() of an empty list crashes: use default=0."]});

P({id:"lo27",tp:"lld",c:"lld.uml",t:"Draw the class diagram from code",d:"H",pr:2,p:`Write <code>relations(src)</code> that reads Python source with the <code>ast</code> module and returns the sorted list of UML relationships between the classes defined in it, as <code>(kind, from_class, to_class)</code>:<ul><li><b>inherits</b>: <code>class B(A)</code></li><li><b>composes</b>: inside <code>__init__</code>, <code>self.x = A(...)</code> (B creates and owns the A)</li><li><b>aggregates</b>: inside <code>__init__</code>, <code>self.x = p</code> where parameter p is annotated <code>p: A</code> (the A is passed in and outlives B)</li><li><b>depends</b>: a parameter annotated with A in any method other than <code>__init__</code></li></ul>Only count classes defined in the source. Ignore annotations written as strings, like <code>other: "Car"</code>. No duplicates.`,
sig:"relations(src)",st:R`import ast

def relations(src):
    pass`,
setup:R`SRC = '''
class Engine:
    def start(self): pass

class Wheel:
    pass

class Driver:
    pass

class Vehicle:
    pass

class Car(Vehicle):
    def __init__(self, driver: Driver, colour: str):
        self.engine = Engine()
        self.wheels = [Wheel() for _ in range(4)]
        self.driver = driver
        self.colour = colour
    def swap(self, d: Driver, other: "Car"):
        self.driver = d

class Garage:
    def park(self, car: Car, note: str):
        pass
'''`,
T:[["relations(SRC)","[('aggregates', 'Car', 'Driver'), ('composes', 'Car', 'Engine'), ('depends', 'Car', 'Driver'), ('depends', 'Garage', 'Car'), ('inherits', 'Car', 'Vehicle')]"],["relations('class A:\\n    pass\\nclass B(A):\\n    pass\\nclass C(B, Exception):\\n    pass')","[('inherits', 'B', 'A'), ('inherits', 'C', 'B')]"],["relations('class Log:\\n    pass\\nclass Svc:\\n    def __init__(self, log: Log):\\n        self.log = Log()\\n        self.backup = log')","[('aggregates', 'Svc', 'Log'), ('composes', 'Svc', 'Log')]"],["relations('x = 1')","[]"]],
h:["classes = {n.name for n in tree.body if isinstance(n, ast.ClassDef)}.","For a method, ann = {a.arg: a.annotation.id for a in fn.args.args if isinstance(a.annotation, ast.Name)}.","In __init__, walk for ast.Assign whose target is <code>self.&lt;attr&gt;</code>; look at whether the value is a Call to a class or a Name of an annotated parameter."],
sol:R`import ast

def relations(src):
    tree = ast.parse(src)
    classes = {n.name: n for n in tree.body if isinstance(n, ast.ClassDef)}
    out = set()
    for name, node in classes.items():
        for b in node.bases:
            if isinstance(b, ast.Name) and b.id in classes:
                out.add(("inherits", name, b.id))
        for fn in node.body:
            if not isinstance(fn, ast.FunctionDef):
                continue
            ann = {a.arg: a.annotation.id for a in fn.args.args if isinstance(a.annotation, ast.Name)}
            if fn.name != "__init__":
                for t in ann.values():
                    if t in classes:
                        out.add(("depends", name, t))
                continue
            for st in ast.walk(fn):
                if not (isinstance(st, ast.Assign) and len(st.targets) == 1):
                    continue
                tgt = st.targets[0]
                if not (isinstance(tgt, ast.Attribute) and isinstance(tgt.value, ast.Name) and tgt.value.id == "self"):
                    continue
                v = st.value
                if isinstance(v, ast.Call) and isinstance(v.func, ast.Name) and v.func.id in classes:
                    out.add(("composes", name, v.func.id))
                elif isinstance(v, ast.Name) and ann.get(v.id) in classes:
                    out.add(("aggregates", name, ann[v.id]))
    return sorted(out)`,
why:`The rules you apply by eye in an interview (who creates whom, who is handed whom) become precise when you have to code them. Note what the simple rules miss: the list comprehension of Wheels is composition too, and the string annotation "Car" is ignored.`,
w:["Regexes over the source text.","Parse to an AST and match the four shapes.",["Find the classes","Bases → inherits","__init__ assignments → composes / aggregates","Other methods' annotations → depends"],"Counting str or Exception, which aren't classes in the source."]});

P({id:"lo28",tp:"lld",c:"lld.composition",t:"An entity-component system",d:"H",pr:2,p:`Games often skip inheritance trees and compose entities from data components. A world is a dict <code>id → {component: value}</code>. Write three systems, each a function that changes the world in place:<ul><li><code>move(world)</code>: every entity with "pos" and "vel" adds vel to pos (both [x, y] lists).</li><li><code>poison(world)</code>: every entity with "health" and "poison" loses poison health.</li><li><code>cleanup(world)</code>: removes entities with "health" ≤ 0.</li></ul>Then <code>simulate(entities, steps, systems=None)</code>: deep-copy the entities, run the systems in order (default move, poison, cleanup) once per step, and return the world. Entities without the needed components are simply skipped.`,
sig:"simulate(entities, steps, systems=None)",st:R`import copy

def move(world):
    pass

def poison(world):
    pass

def cleanup(world):
    pass

def simulate(entities, steps, systems=None):
    pass`,
setup:R`E = {"hero": {"pos": [0, 0], "vel": [1, 2], "health": 10},
     "slime": {"pos": [5, 5], "health": 3, "poison": 2},
     "rock": {"pos": [9, 9]},
     "ghost": {"vel": [1, 1], "health": 1, "poison": 1}}`,
T:[["simulate(E, 1)","{'hero': {'pos': [1, 2], 'vel': [1, 2], 'health': 10}, 'slime': {'pos': [5, 5], 'health': 1, 'poison': 2}, 'rock': {'pos': [9, 9]}}"],["simulate(E, 2)","{'hero': {'pos': [2, 4], 'vel': [1, 2], 'health': 10}, 'rock': {'pos': [9, 9]}}"],["simulate(E, 3, [move])['hero']","{'pos': [3, 6], 'vel': [1, 2], 'health': 10}"],["(simulate(E, 5), E['slime']['health'])[1]","3"]],
h:["for c in world.values(): if 'pos' in c and 'vel' in c: ...","cleanup: build the list of ids to delete first, then delete (don't change a dict while looping over it)."],
sol:R`import copy

def move(world):
    for c in world.values():
        if "pos" in c and "vel" in c:
            c["pos"] = [c["pos"][0] + c["vel"][0], c["pos"][1] + c["vel"][1]]

def poison(world):
    for c in world.values():
        if "health" in c and "poison" in c:
            c["health"] -= c["poison"]

def cleanup(world):
    dead = [i for i, c in world.items() if "health" in c and c["health"] <= 0]
    for i in dead:
        del world[i]

def simulate(entities, steps, systems=None):
    world = copy.deepcopy(entities)
    systems = systems if systems is not None else [move, poison, cleanup]
    for _ in range(steps):
        for s in systems:
            s(world)
    return world`,
why:`A poisoned flying rock needs no PoisonedFlyingRock class: give it the components. Behaviour lives in systems that pick entities by the data they have, which is composition taken all the way.`,
w:["A class tree: Entity → Moving → MovingPoisoned → ...","Data components plus systems that select by component.",["Three systems","Deep copy","Run in order per step"],"Mutating the caller's dict (test 4), or deleting while iterating."]});

P({id:"lo29",tp:"lld",c:"lld.creational",t:"An HTTP request builder that validates",d:"H",pr:2,p:`Write <code>RequestBuilder</code> with chainable setters (each returns self): <code>method(m)</code> (must be GET, POST, PUT or DELETE, else <code>ValueError("bad method " + m)</code> right away), <code>url(u)</code>, <code>header(k, v)</code> (names are stored lower-case; setting one again replaces it), <code>query(k, v)</code> (kept in order) and <code>json(obj)</code> (body = <code>json.dumps(obj, sort_keys=True)</code> and header content-type = application/json). <code>build()</code> returns a dict with method (default GET), url (with <code>?</code> + <code>urllib.parse.urlencode</code> of the query pairs if there are any), headers (a dict sorted by name) and body (None if unset). build raises <code>ValueError("url required")</code> if there is no url and <code>ValueError("GET cannot have a body")</code> if a GET has a body. Calling build twice gives two independent dicts.`,
sig:"RequestBuilder",st:R`import json
from urllib.parse import urlencode

class RequestBuilder:
    pass`,
setup:R`def err(f):
    try:
        return f()
    except Exception as e:
        return type(e).__name__ + ": " + str(e)`,
T:[["RequestBuilder().url('https://x.io/s').query('q', 'hi there').query('n', 2).build()","{'method': 'GET', 'url': 'https://x.io/s?q=hi+there&n=2', 'headers': {}, 'body': None}"],["RequestBuilder().method('POST').url('https://x.io/o').header('X-Id', '1').header('x-id', '2').json({'b': 1, 'a': [2]}).build()","{'method': 'POST', 'url': 'https://x.io/o', 'headers': {'content-type': 'application/json', 'x-id': '2'}, 'body': '{\"a\": [2], \"b\": 1}'}"],["[err(lambda: RequestBuilder().json({}).url('u').build()), err(lambda: RequestBuilder().build()), err(lambda: RequestBuilder().method('FETCH'))]","['ValueError: GET cannot have a body', 'ValueError: url required', 'ValueError: bad method FETCH']"],["(lambda b: (b.build()['headers'].update(z=1), b.build()['headers'])[1])(RequestBuilder().url('u').header('A', 'b'))","{'a': 'b'}"]],
h:["Keep raw fields in __init__: self._m = 'GET', self._u = None, self._h = {}, self._q = [], self._b = None.","build(): validate, then construct a fresh dict each time: dict(sorted(self._h.items()))."],
sol:R`import json
from urllib.parse import urlencode

class RequestBuilder:
    METHODS = ("GET", "POST", "PUT", "DELETE")

    def __init__(self):
        self._m, self._u, self._h, self._q, self._b = "GET", None, {}, [], None

    def method(self, m):
        if m not in self.METHODS:
            raise ValueError("bad method " + m)
        self._m = m
        return self

    def url(self, u):
        self._u = u
        return self

    def header(self, k, v):
        self._h[k.lower()] = v
        return self

    def query(self, k, v):
        self._q.append((k, v))
        return self

    def json(self, obj):
        self._b = json.dumps(obj, sort_keys=True)
        return self.header("Content-Type", "application/json")

    def build(self):
        if not self._u:
            raise ValueError("url required")
        if self._m == "GET" and self._b is not None:
            raise ValueError("GET cannot have a body")
        url = self._u + ("?" + urlencode(self._q) if self._q else "")
        return {"method": self._m, "url": url, "headers": dict(sorted(self._h.items())), "body": self._b}`,
why:`A builder collects optional parts in any order and checks the whole thing once at build(), so an invalid request can never exist. Failing early on a bad method is a cheap extra.`,
w:["A constructor with eight optional arguments and no validation.","Chainable setters, one validated build().",["Setters return self","Normalise header names","Validate in build","Fresh dict each build"],"Returning the internal headers dict, so callers can change the builder's state."]});

P({id:"lo30",tp:"lld",c:"lld.strategy",t:"Ride fares from stacked pricing rules",d:"H",pr:2,p:`Prices are cents; round half up with <code>int(x + 0.5)</code> after each rule. Write pricing classes that all have <code>fare(km, minutes)</code>:<ul><li><code>Base(flag, per_km, per_min)</code>: flag + km × per_km + minutes × per_min</li><li><code>Surge(inner, mult)</code>: inner fare × mult</li><li><code>Discount(inner, pct)</code>: inner fare minus pct%</li><li><code>Minimum(inner, floor)</code>: at least floor</li></ul>Then <code>build(spec)</code>, where spec is a list like <code>[("base", 250, 100, 20), ("surge", 1.5), ("min", 800)]</code>: the first entry is always the base and each later entry wraps everything before it. Unknown kinds raise <code>ValueError</code>.`,
sig:"build(spec)",st:R`class Base:
    pass

class Surge:
    pass

class Discount:
    pass

class Minimum:
    pass

def build(spec):
    pass`,
setup:R`CITY = [("base", 250, 100, 20)]

def err(f):
    try:
        return f()
    except Exception as e:
        return type(e).__name__`,
T:[["build(CITY).fare(3.5, 12)","840"],["build(CITY + [('surge', 1.5)]).fare(3.5, 12)","1260"],["[build(CITY + [('discount', 50), ('min', 600)]).fare(1, 5), build(CITY + [('min', 600), ('discount', 50)]).fare(1, 5)]","[600, 300]"],["build([('base', 0, 99, 0), ('surge', 1.25), ('discount', 10)]).fare(1, 0)","112"],["[err(lambda: build(CITY + [('tip', 5)])), type(build(CITY + [('surge', 2)])).__name__]","['ValueError', 'Surge']"]],
h:["WRAP = {'surge': Surge, 'discount': Discount, 'min': Minimum}; p = Base(*spec[0][1:]); for kind, *args in spec[1:]: p = WRAP[kind](p, *args).","Round inside each fare() so stacked rules round step by step."],
sol:R`def r(x):
    return int(x + 0.5)

class Base:
    def __init__(self, flag, per_km, per_min):
        self.flag, self.per_km, self.per_min = flag, per_km, per_min
    def fare(self, km, minutes):
        return r(self.flag + km * self.per_km + minutes * self.per_min)

class Surge:
    def __init__(self, inner, mult):
        self.inner, self.mult = inner, mult
    def fare(self, km, minutes):
        return r(self.inner.fare(km, minutes) * self.mult)

class Discount:
    def __init__(self, inner, pct):
        self.inner, self.pct = inner, pct
    def fare(self, km, minutes):
        return r(self.inner.fare(km, minutes) * (100 - self.pct) / 100)

class Minimum:
    def __init__(self, inner, floor):
        self.inner, self.floor = inner, floor
    def fare(self, km, minutes):
        return max(self.floor, self.inner.fare(km, minutes))

WRAP = {"surge": Surge, "discount": Discount, "min": Minimum}

def build(spec):
    kind, *args = spec[0]
    p = Base(*args)
    for kind, *args in spec[1:]:
        if kind not in WRAP:
            raise ValueError("unknown rule " + kind)
        p = WRAP[kind](p, *args)
    return p`,
why:`Each city picks a strategy by configuration, not code. Test 3 shows why order is part of the spec: a minimum before a discount lets the discount undercut it.`,
w:["One fare() with flags for surge, discount and minimum, applied in a fixed order.","Small strategies that wrap each other, assembled from data.",["Base fare","Wrappers call inner.fare","build() folds the spec"],"Rounding only at the end gives different cents than step-by-step rules."]});

P({id:"lo31",tp:"lld",c:"lld.observer",t:"An event bus with priorities, once and wildcards",d:"H",pr:2,p:`Write <code>EventBus</code>:<ul><li><code>on(event, handler, priority=0, once=False)</code>; event "*" receives every event.</li><li><code>off(event, handler)</code>.</li><li><code>emit(event, payload)</code> calls every handler for that event plus every "*" handler, in descending priority (ties: the order they subscribed, across both lists). It returns the list of their results; a handler that raises doesn't stop the others and contributes <code>"error: " + ExceptionName</code>. A once handler is removed after it is called (even if it raised).</li></ul>`,
sig:"EventBus",st:R`class EventBus:
    pass`,
setup:R`def demo():
    bus, seen = EventBus(), []
    def log(p):
        seen.append(p)
        return "log"
    def audit(p):
        return "audit " + str(p)
    def boom(p):
        raise KeyError(p)
    def welcome(p):
        return "welcome"
    bus.on("signup", log)
    bus.on("*", audit, priority=5)
    bus.on("signup", boom, priority=1)
    bus.on("signup", welcome, once=True)
    r1 = bus.emit("signup", "ann")
    r2 = bus.emit("signup", "bob")
    bus.off("signup", boom)
    r3 = bus.emit("signup", "cy")
    r4 = bus.emit("logout", "ann")
    return r1, r2, r3, r4, seen`,
T:[["demo()[0]","['audit ann', 'error: KeyError', 'log', 'welcome']"],["demo()[1]","['audit bob', 'error: KeyError', 'log']"],["demo()[2:4]","(['audit cy', 'log'], ['audit ann'])"],["demo()[4]","['ann', 'bob', 'cy']"],["EventBus().emit('nothing', 1)","[]"]],
h:["Store (priority, seq, event, handler, once) with a global sequence counter so ties keep subscription order across lists.","emit: matching = [s for s in subs if s.event in (event, '*')]; sort by (−priority, seq)."],
sol:R`class EventBus:
    def __init__(self):
        self.subs = []
        self.seq = 0

    def on(self, event, handler, priority=0, once=False):
        self.seq += 1
        self.subs.append([priority, self.seq, event, handler, once])

    def off(self, event, handler):
        self.subs = [s for s in self.subs if not (s[2] == event and s[3] == handler)]

    def emit(self, event, payload):
        matching = sorted((s for s in self.subs if s[2] in (event, "*")), key=lambda s: (-s[0], s[1]))
        results = []
        for s in matching:
            if s[4]:
                self.subs.remove(s)
            try:
                results.append(s[3](payload))
            except Exception as e:
                results.append("error: " + type(e).__name__)
        return results`,
why:`Publishers stay ignorant of subscribers, and one broken subscriber can't take the others down. Removing a once handler before calling it also means it can't fire twice if it emits the same event itself.`,
w:["A dict of lists per event with no ordering or error handling.","One list with priority and a sequence number; sort per emit.",["Subscribe with seq","Collect matches incl. '*'","Sort, call, isolate errors","Drop once handlers"],"Separate sorting of '*' handlers breaks the global priority order."]});

P({id:"lo32",tp:"lld",c:"lld.decorator",t:"retry and memo decorators",d:"H",pr:2,p:`Write two decorators and keep each wrapped function's <code>__name__</code> (use <code>functools.wraps</code>):<ul><li><code>retry(times, exceptions=(Exception,))</code>: call the function up to <code>times</code> times while it raises one of <code>exceptions</code>; re-raise the last error if every try fails. Any other exception is raised immediately.</li><li><code>memo</code>: cache results by positional arguments. The wrapped function also gets a <code>cache_clear()</code> method.</li></ul>`,
sig:"retry(times, exceptions=(Exception,)) / memo",st:R`import functools

def retry(times, exceptions=(Exception,)):
    pass

def memo(fn):
    pass`,
setup:R`def try_retry(fails, times, exc=ValueError, catch=(Exception,)):
    calls = [0]
    def flaky(x):
        calls[0] += 1
        if calls[0] <= fails:
            raise exc("boom")
        return x * 2
    g = retry(times, catch)(flaky)
    try:
        r = g(21)
    except Exception as e:
        r = type(e).__name__
    return r, calls[0], g.__name__

def memo_demo():
    log = []
    @memo
    def sq(x):
        log.append(x)
        return x * x
    r = [sq(3), sq(3), sq(4)]
    sq.cache_clear()
    sq(3)
    return r, log, sq.__name__`,
T:[["try_retry(2, 3)","(42, 3, 'flaky')"],["try_retry(3, 3)","('ValueError', 3, 'flaky')"],["try_retry(1, 3, KeyError, (ValueError,))","('KeyError', 1, 'flaky')"],["memo_demo()","([9, 9, 16], [3, 4, 3], 'sq')"]],
h:["retry returns a decorator, which returns a wrapper: three levels of functions.","memo: cache = {}; def wrapper(*args): if args not in cache: cache[args] = fn(*args); wrapper.cache_clear = cache.clear."],
sol:R`import functools

def retry(times, exceptions=(Exception,)):
    def deco(fn):
        @functools.wraps(fn)
        def wrapper(*args, **kwargs):
            for attempt in range(times):
                try:
                    return fn(*args, **kwargs)
                except exceptions:
                    if attempt == times - 1:
                        raise
        return wrapper
    return deco

def memo(fn):
    cache = {}
    @functools.wraps(fn)
    def wrapper(*args):
        if args not in cache:
            cache[args] = fn(*args)
        return cache[args]
    wrapper.cache_clear = cache.clear
    return wrapper`,
why:`Both add behaviour around a function without touching it, and they stack: @retry(3) over @memo gives a cached call that retries on failure. Python's decorator syntax is the decorator pattern built into the language.`,
w:["Copy try/except retry loops into every function that needs it.","A decorator factory for retry, a plain decorator for memo.",["retry: loop, catch only the listed errors, re-raise the last","memo: dict keyed by args","wraps keeps the name"],"Catching every exception in retry, which hides real bugs (test 3)."]});

P({id:"lo33",tp:"lld",c:"lld.state",t:"An order lifecycle with guards and history",d:"H",pr:2,p:`Write <code>InvalidTransition(Exception)</code> and <code>Order(total, address=None)</code> starting in state "created", with <code>refund = 0</code> and <code>history = []</code>. <code>fire(event, **data)</code> handles:<ul><li>"pay" (amount) from created → paid; amount must equal total, else <code>ValueError("wrong amount")</code></li><li>"ship" from paid → shipped; needs an address, else <code>ValueError("no address")</code></li><li>"deliver" (day) from shipped → delivered; remember the day</li><li>"cancel" from created or paid → cancelled; refund = total if it had been paid</li><li>"return" (day) from delivered → returned if day − delivered day ≤ 30, else <code>ValueError("too late")</code>; refund = total</li></ul>Any other event in the current state raises <code>InvalidTransition</code>. A failed guard leaves the state unchanged. Each success appends <code>(from, event, to)</code> to history.`,
sig:"Order",st:R`class InvalidTransition(Exception):
    pass

class Order:
    pass`,
setup:R`def run(total, address, events):
    o, errs = Order(total, address), []
    for name, data in events:
        try:
            o.fire(name, **data)
        except ValueError as e:
            errs.append(str(e))
        except InvalidTransition:
            errs.append("invalid " + name)
    return o.state, [h[2] for h in o.history], errs, o.refund`,
T:[["run(50, 'A St', [('pay', {'amount': 40}), ('pay', {'amount': 50}), ('ship', {}), ('deliver', {'day': 3}), ('return', {'day': 20})])","('returned', ['paid', 'shipped', 'delivered', 'returned'], ['wrong amount'], 50)"],["run(50, None, [('pay', {'amount': 50}), ('ship', {}), ('cancel', {})])","('cancelled', ['paid', 'cancelled'], ['no address'], 50)"],["run(50, 'B St', [('ship', {}), ('cancel', {}), ('pay', {'amount': 50})])","('cancelled', ['cancelled'], ['invalid ship', 'invalid pay'], 0)"],["run(80, 'C St', [('pay', {'amount': 80}), ('ship', {}), ('deliver', {'day': 1}), ('return', {'day': 40}), ('cancel', {})])","('delivered', ['paid', 'shipped', 'delivered'], ['too late', 'invalid cancel'], 0)"],["run(10, 'D', [])","('created', [], [], 0)"]],
h:["Map (state, event) to a method: self.T = {('created', 'pay'): self._pay, ...}.","Each method checks its guard and returns the new state; fire() records history only after it returns."],
sol:R`class InvalidTransition(Exception):
    pass

class Order:
    def __init__(self, total, address=None):
        self.total, self.address = total, address
        self.state, self.refund, self.history = "created", 0, []
        self.delivered_day = None
        self.T = {("created", "pay"): self._pay, ("paid", "ship"): self._ship,
                  ("shipped", "deliver"): self._deliver, ("created", "cancel"): self._cancel,
                  ("paid", "cancel"): self._cancel, ("delivered", "return"): self._return}

    def fire(self, event, **data):
        action = self.T.get((self.state, event))
        if action is None:
            raise InvalidTransition(self.state + " -> " + event)
        new = action(**data)
        self.history.append((self.state, event, new))
        self.state = new

    def _pay(self, amount):
        if amount != self.total:
            raise ValueError("wrong amount")
        return "paid"

    def _ship(self):
        if not self.address:
            raise ValueError("no address")
        return "shipped"

    def _deliver(self, day):
        self.delivered_day = day
        return "delivered"

    def _cancel(self):
        if self.state == "paid":
            self.refund = self.total
        return "cancelled"

    def _return(self, day):
        if day - self.delivered_day > 30:
            raise ValueError("too late")
        self.refund = self.total
        return "returned"`,
why:`The table says which events exist in which state; guards say whether this particular one may happen. Keeping them separate makes "why was this rejected?" easy to answer, and history gives you an audit log for free.`,
w:["if self.state == ... checks sprinkled through pay(), ship() and cancel().","A (state, event) table plus guard methods.",["Transition table","Guards raise without changing state","Record history after success"],"Changing state before the guard runs, so a failed payment still moves the order."]});

P({id:"lo34",tp:"lld",c:"lld.adapter",t:"Free slots across two calendar providers",d:"H",pr:2,p:`Provider "g" gives busy times as <code>[{"start": "09:00", "end": "10:30"}, ...]</code>; provider "o" gives <code>[(start_minute_of_day, duration_minutes), ...]</code>. Write an adapter per provider that returns <code>(start, end)</code> minute pairs, then <code>free_slots(calendars, day_start="09:00", day_end="17:00", min_len=30)</code> where calendars is a list of <code>(provider, data)</code>. Return the gaps when everyone is free, within the day, at least min_len minutes long, as <code>"HH:MM-HH:MM"</code> strings in order.`,
sig:"free_slots(calendars, day_start='09:00', day_end='17:00', min_len=30)",st:R`def free_slots(calendars, day_start="09:00", day_end="17:00", min_len=30):
    pass`,
setup:R`ANN = ("g", [{"start": "09:00", "end": "10:30"}, {"start": "13:00", "end": "14:00"}])
BOB = ("o", [(600, 60), (870, 15), (960, 120)])`,
T:[["free_slots([ANN])","['10:30-13:00', '14:00-17:00']"],["free_slots([ANN, BOB])","['11:00-13:00', '14:00-14:30', '14:45-16:00']"],["free_slots([ANN, BOB], min_len=60)","['11:00-13:00', '14:45-16:00']"],["free_slots([], '08:00', '09:00')","['08:00-09:00']"],["free_slots([('o', [(0, 1440)])])","[]"]],
h:["to_min('09:30') = 9 * 60 + 30; fmt(m) = f'{m // 60:02d}:{m % 60:02d}' (or with % formatting).","Collect every busy interval, sort, walk with a cursor from day_start: a gap is cursor → next start."],
sol:R`def to_min(s):
    h, m = s.split(":")
    return int(h) * 60 + int(m)

def fmt(m):
    return "%02d:%02d" % (m // 60, m % 60)

ADAPTERS = {
    "g": lambda data: [(to_min(e["start"]), to_min(e["end"])) for e in data],
    "o": lambda data: [(s, s + d) for s, d in data],
}

def free_slots(calendars, day_start="09:00", day_end="17:00", min_len=30):
    busy = sorted(iv for provider, data in calendars for iv in ADAPTERS[provider](data))
    cur, end, out = to_min(day_start), to_min(day_end), []
    for s, e in busy + [(end, end)]:
        s = min(s, end)
        if s - cur >= min_len:
            out.append(fmt(cur) + "-" + fmt(s))
        cur = max(cur, e)
        if cur >= end:
            break
    return out`,
why:`The merging logic only ever sees (start, end) minutes, so a third calendar provider is one adapter line. The sentinel (end, end) closes the last gap without special code.`,
w:["Merging code that branches on provider format everywhere.","Adapt every source to one shape, then merge once.",["Adapters","Sort busy intervals","Walk with a cursor","Clip to the day"],"Forgetting overlapping meetings (cur = max(cur, e), not cur = e)."]});

P({id:"lo35",tp:"lld",c:"lld.command",t:"A text editor with undo, redo and macros",d:"H",pr:2,p:`Write commands with <code>do(ed)</code> and <code>undo(ed)</code> that change <code>ed.text</code>:<ul><li><code>Insert(pos, s)</code></li><li><code>Delete(pos, n)</code> (remember what it removed)</li><li><code>Macro(cmds)</code>: runs its commands in order and undoes them in reverse</li></ul>and <code>Editor(text="")</code> with <code>run(cmd)</code> (do it, push it on the undo stack, clear the redo stack), <code>undo()</code> and <code>redo()</code> (each returns False if there is nothing to undo/redo, else True).`,
sig:"Editor",st:R`class Insert:
    pass

class Delete:
    pass

class Macro:
    pass

class Editor:
    pass`,
setup:R`def trace(steps, text=""):
    ed, out = Editor(text), []
    for s in steps:
        if s == "undo":
            ok = ed.undo()
        elif s == "redo":
            ok = ed.redo()
        else:
            ok = ed.run(s)
        out.append(ed.text if ok is not False else "no-op")
    return out`,
T:[["trace([Insert(0, 'hello'), Insert(5, ' world'), 'undo', 'redo'])","['hello', 'hello world', 'hello', 'hello world']"],["trace([Delete(0, 4), 'undo', 'undo'], 'abcdefg')","['efg', 'abcdefg', 'no-op']"],["trace([Insert(0, 'ab'), 'undo', Insert(0, 'x'), 'redo'])","['ab', '', 'x', 'no-op']"],["trace([Macro([Insert(0, 'Dear '), Insert(5, 'Ann'), Delete(8, 1)]), 'undo', 'redo'], ',!')","['Dear Ann!', ',!', 'Dear Ann!']"]],
h:["Delete.do saves self.removed = ed.text[pos:pos + n] before cutting it.","Editor keeps two lists; undo pops from one, calls cmd.undo, pushes to the other."],
sol:R`class Insert:
    def __init__(self, pos, s):
        self.pos, self.s = pos, s
    def do(self, ed):
        ed.text = ed.text[:self.pos] + self.s + ed.text[self.pos:]
    def undo(self, ed):
        ed.text = ed.text[:self.pos] + ed.text[self.pos + len(self.s):]

class Delete:
    def __init__(self, pos, n):
        self.pos, self.n, self.removed = pos, n, ""
    def do(self, ed):
        self.removed = ed.text[self.pos:self.pos + self.n]
        ed.text = ed.text[:self.pos] + ed.text[self.pos + self.n:]
    def undo(self, ed):
        ed.text = ed.text[:self.pos] + self.removed + ed.text[self.pos:]

class Macro:
    def __init__(self, cmds):
        self.cmds = cmds
    def do(self, ed):
        for c in self.cmds:
            c.do(ed)
    def undo(self, ed):
        for c in reversed(self.cmds):
            c.undo(ed)

class Editor:
    def __init__(self, text=""):
        self.text, self.done, self.undone = text, [], []
    def run(self, cmd):
        cmd.do(self)
        self.done.append(cmd)
        self.undone.clear()
        return True
    def undo(self):
        if not self.done:
            return False
        cmd = self.done.pop()
        cmd.undo(self)
        self.undone.append(cmd)
        return True
    def redo(self):
        if not self.undone:
            return False
        cmd = self.undone.pop()
        cmd.do(self)
        self.done.append(cmd)
        return True`,
why:`Every change is an object that knows how to reverse itself, so undo is just "pop and reverse". Macro is a command made of commands (a composite), and the editor can't tell the difference.`,
w:["Save a full copy of the text after every keystroke.","Commands that store just enough to undo themselves.",["Insert / Delete do and undo","Macro reverses its list","Two stacks","New command clears redo"],"Keeping the redo stack after a new edit (test 3)."]});

P({id:"lo36",tp:"lld",c:"lld.approach",t:"A meeting-room scheduler",d:"H",pr:2,p:`Write <code>Scheduler(rooms)</code> where rooms maps name → capacity:<ul><li><code>book(who, size, start, end)</code>: pick the smallest room (by capacity, then name) that fits size people and is free for the whole half-open interval [start, end). Return a booking id "B1", "B2", ... (counting every successful booking), or None.</li><li><code>cancel(booking_id)</code>: True if it existed.</li><li><code>agenda(room)</code>: that room's bookings as sorted <code>(start, end, who)</code>.</li></ul>`,
sig:"Scheduler",st:R`class Scheduler:
    pass`,
setup:R`def demo():
    s = Scheduler({"pod": 2, "small": 4, "large": 10, "attic": 4})
    ids = [s.book("ann", 3, 9, 10), s.book("bob", 3, 9, 11), s.book("cy", 3, 10, 11),
           s.book("di", 8, 9, 12), s.book("ed", 4, 9, 10), s.book("fay", 2, 9, 10)]
    return ids, s

def after_cancel():
    ids, s = demo()
    ok = [s.cancel("B2"), s.cancel("B2"), s.cancel("B99")]
    return ok, s.book("gus", 4, 10, 11), s.agenda("small")`,
T:[["demo()[0]","['B1', 'B2', 'B3', 'B4', None, 'B5']"],["demo()[1].agenda('small')","[(9, 11, 'bob')]"],["demo()[1].agenda('large')","[(9, 12, 'di')]"],["after_cancel()","([True, False, False], 'B6', [(10, 11, 'gus')])"]],
h:["Overlap of [a, b) and [c, d) is a < d and c < b.","Try rooms in order sorted(rooms, key=lambda r: (cap, name)); the first free one wins."],
sol:R`class Scheduler:
    def __init__(self, rooms):
        self.rooms = rooms
        self.bookings = {}
        self.n = 0

    def _free(self, room, start, end):
        return all(not (b[1] == room and b[2] < end and start < b[3]) for b in self.bookings.values())

    def book(self, who, size, start, end):
        for room in sorted(self.rooms, key=lambda r: (self.rooms[r], r)):
            if self.rooms[room] >= size and self._free(room, start, end):
                self.n += 1
                bid = "B" + str(self.n)
                self.bookings[bid] = (who, room, start, end)
                return bid
        return None

    def cancel(self, booking_id):
        return self.bookings.pop(booking_id, None) is not None

    def agenda(self, room):
        return sorted((b[2], b[3], b[0]) for b in self.bookings.values() if b[1] == room)`,
why:`The interview method in miniature: pin down the rules (half-open times, tie-breaks, ids), pick the entities (rooms, bookings), then the operations. "Smallest room that fits" keeps big rooms free for big meetings.`,
w:["First room that is free, regardless of size.","Smallest fitting free room, with a clear overlap test.",["Overlap test","Rooms by capacity then name","Book, cancel, agenda"],"Treating back-to-back meetings (9–10 then 10–11) as a clash."]});

P({id:"lo37",tp:"lld",c:"lld.parking",t:"A multi-floor lot where buses need five spots",d:"H",pr:2,p:`Write <code>Lot(floors)</code> where each floor is a string of spot sizes, e.g. <code>"SSMMLLLLLL"</code>. Spots are labelled "floor-index", both from 1 (e.g. "2-5"). <code>park(plate, kind)</code>:<ul><li>"moto": any free spot; take the one with the smallest (size, floor, index), S &lt; M &lt; L.</li><li>"car": a free M or L spot, same ordering.</li><li>"bus": 5 free L spots in a row on one floor; take the first such run by (floor, index).</li></ul>Return the list of labels taken, or None if nothing fits. A plate already parked raises <code>ValueError</code>. <code>leave(plate)</code> frees its spots and returns how many (0 if unknown).`,
sig:"Lot",st:R`class Lot:
    pass`,
setup:R`def demo():
    lot = Lot(["SMLLLL", "MLLLLLL"])
    return lot, [lot.park("m1", "moto"), lot.park("c1", "car"), lot.park("c2", "car"), lot.park("b1", "bus"),
                 lot.park("b2", "bus"), lot.park("m2", "moto")]

def err(f):
    try:
        return f()
    except Exception as e:
        return type(e).__name__`,
T:[["demo()[1]","[['1-1'], ['1-2'], ['2-1'], ['2-2', '2-3', '2-4', '2-5', '2-6'], None, ['1-3']]"],["(lambda r: [r[0].leave('c2'), r[0].park('b2', 'bus'), r[0].leave('zz')])(demo())","[1, None, 0]"],["(lambda r: err(lambda: r[0].park('c1', 'car')))(demo())","'ValueError'"],["Lot(['SS']).park('c', 'car')","None"]],
h:["Keep self.taken = {(floor, index): plate} and self.where = {plate: [labels]}.","For a bus, slide a window of 5 over each floor: every spot 'L' and free."],
sol:R`class Lot:
    RANK = {"S": 0, "M": 1, "L": 2}
    FITS = {"moto": "SML", "car": "ML"}

    def __init__(self, floors):
        self.floors = floors
        self.taken = {}
        self.where = {}

    def _free(self, f, i):
        return (f, i) not in self.taken

    def park(self, plate, kind):
        if plate in self.where:
            raise ValueError("already parked: " + plate)
        if kind == "bus":
            spots = self._bus_run()
        else:
            cands = [(self.RANK[s], f, i) for f, row in enumerate(self.floors) for i, s in enumerate(row)
                     if s in self.FITS[kind] and self._free(f, i)]
            spots = [min(cands)[1:]] if cands else None
        if not spots:
            return None
        for spot in spots:
            self.taken[spot] = plate
        self.where[plate] = spots
        return [str(f + 1) + "-" + str(i + 1) for f, i in spots]

    def _bus_run(self):
        for f, row in enumerate(self.floors):
            for i in range(len(row) - 4):
                run = [(f, j) for j in range(i, i + 5)]
                if all(row[j] == "L" and self._free(f, j) for _, j in run):
                    return run
        return None

    def leave(self, plate):
        spots = self.where.pop(plate, [])
        for spot in spots:
            del self.taken[spot]
        return len(spots)`,
why:`Vehicles differ only in which spots they accept and how many, so "fits" is data, not a class hierarchy. Giving small vehicles the smallest spot keeps the long L runs free for buses.`,
w:["First free spot for everyone, so cars break up every bus run.","Smallest suitable spot; a sliding window for buses.",["Spot ordering by size","Bus window of 5","Track plate → spots","Reject duplicates"],"Letting a bus run cross from one floor to the next."]});

P({id:"lo38",tp:"lld",c:"lld.library",t:"Library holds that expire",d:"H",pr:2,p:`Write <code>Library(copies)</code> (book → number of copies). Days are integers and every call passes the current day. When a copy comes back and someone is waiting, it is set aside for the first person in the hold queue, who has until day + 3 (inclusive) to borrow it; if they don't, the copy moves on the day after that last day: to the next person, who has until that day + 3 (inclusive), or back to the shelf.<ul><li><code>borrow(member, book, day)</code>: "ok" if a copy is set aside for them or one is on the shelf, else "wait".</li><li><code>give_back(member, book, day)</code>.</li><li><code>hold(member, book, day)</code>: "available" if a copy is on the shelf, "already" if they're queued or have a copy set aside, else their queue position (1-based).</li><li><code>status(book, day)</code>: <code>(on_shelf, [members with a copy set aside], [queue])</code>.</li></ul>Apply any expiries due by the given day at the start of every call.`,
sig:"Library",st:R`class Library:
    pass`,
setup:R`def story():
    lib, log = Library({"dune": 1}), []
    log.append(lib.borrow("ann", "dune", 1))
    log.append(lib.hold("bob", "dune", 2))
    log.append(lib.hold("cy", "dune", 2))
    log.append(lib.hold("bob", "dune", 3))
    log.append(lib.borrow("cy", "dune", 3))
    lib.give_back("ann", "dune", 5)
    log.append(lib.status("dune", 5))
    log.append(lib.status("dune", 8))
    log.append(lib.status("dune", 9))
    log.append(lib.borrow("cy", "dune", 10))
    log.append(lib.status("dune", 10))
    return log`,
T:[["story()[:5]","['ok', 1, 2, 'already', 'wait']"],["story()[5:8]","[(0, ['bob'], ['cy']), (0, ['bob'], ['cy']), (0, ['cy'], [])]"],["story()[8:]","['ok', (0, [], [])]"],["(lambda lib: [lib.hold('a', 'x', 1), lib.borrow('a', 'x', 1), lib.borrow('b', 'x', 1), lib.status('x', 30)])(Library({'x': 1}))","['available', 'ok', 'wait', (0, [], [])]"]],
h:["Keep per book: free count, a queue list, and a ready list of (member, last_day).","_expire(book, day): while some ready entry has day > last_day, drop it and release a copy as of last_day + 1."],
sol:R`class Library:
    def __init__(self, copies):
        self.free = dict(copies)
        self.queue = {b: [] for b in copies}
        self.ready = {b: [] for b in copies}

    def _release(self, book, day):
        if self.queue[book]:
            self.ready[book].append((self.queue[book].pop(0), day + 3))
        else:
            self.free[book] += 1

    def _expire(self, book, day):
        while True:
            late = [e for e in self.ready[book] if day > e[1]]
            if not late:
                return
            e = min(late, key=lambda e: e[1])
            self.ready[book].remove(e)
            self._release(book, e[1] + 1)

    def borrow(self, member, book, day):
        self._expire(book, day)
        for e in self.ready[book]:
            if e[0] == member:
                self.ready[book].remove(e)
                return "ok"
        if self.free[book] > 0:
            self.free[book] -= 1
            return "ok"
        return "wait"

    def give_back(self, member, book, day):
        self._expire(book, day)
        self._release(book, day)

    def hold(self, member, book, day):
        self._expire(book, day)
        if self.free[book] > 0:
            return "available"
        if member in self.queue[book] or any(e[0] == member for e in self.ready[book]):
            return "already"
        self.queue[book].append(member)
        return len(self.queue[book])

    def status(self, book, day):
        self._expire(book, day)
        return (self.free[book], [e[0] for e in self.ready[book]], list(self.queue[book]))`,
why:`Time-based rules are easiest to get right lazily: no background timer, just "catch up to today" at the start of every call. Releasing the next copy as of the expiry day keeps the result independent of when someone happens to look.`,
w:["A timer per hold, or checking expiry in only one method.","Lazy catch-up at the start of every call.",["Free / queue / ready per book","Release goes to the queue first","Expire in a loop"],"Letting someone from the back of the queue borrow a copy that is set aside for someone else."]});

P({id:"lo39",tp:"lld",c:"lld.locker",t:"Lockers across several stations",d:"H",pr:2,p:`Write <code>Network(stations)</code>, where stations maps name → <code>(position, [locker names])</code> with locker names like "S1", "M2", "L1" (S &lt; M &lt; L).<ul><li><code>assign(size, near, day)</code>: choose the closest station (by |position − near|, then name) that has a free locker of at least that size; inside it take the smallest size, then lowest number. Return <code>(code, station, locker)</code> with codes "P1", "P2", ...; None if nothing fits.</li><li><code>pickup(code)</code>: frees the locker and returns <code>(station, locker)</code>, or None for an unknown or used code.</li><li><code>sweep(day)</code>: packages assigned more than 3 days before <code>day</code> are sent back; free their lockers and return their codes in order.</li></ul>`,
sig:"Network",st:R`class Network:
    pass`,
setup:R`def demo():
    net = Network({"north": (10, ["S1", "M1"]), "mall": (2, ["M1", "L1", "S2", "S10"]), "west": (2, ["L1"])})
    a = [net.assign("S", 3, 1), net.assign("S", 3, 1), net.assign("M", 3, 2), net.assign("L", 9, 2),
         net.assign("L", 0, 2), net.assign("L", 0, 3)]
    return net, a`,
T:[["demo()[1]","[('P1', 'mall', 'S2'), ('P2', 'mall', 'S10'), ('P3', 'mall', 'M1'), ('P4', 'mall', 'L1'), ('P5', 'west', 'L1'), None]"],["(lambda r: [r[0].pickup('P2'), r[0].pickup('P2'), r[0].assign('S', 3, 4)])(demo())","[('mall', 'S10'), None, ('P6', 'mall', 'S10')]"],["(lambda r: [r[0].sweep(5), r[0].sweep(6), r[0].assign('L', 0, 6)])(demo())","[['P1', 'P2'], ['P3', 'P4', 'P5'], ('P6', 'mall', 'L1')]"],["Network({}).assign('S', 0, 1)","None"]],
h:["rank(locker) = ('SML'.index(l[0]), int(l[1:])).","Store packages as code → (station, locker, day); a set of (station, locker) that are in use."],
sol:R`class Network:
    ORDER = "SML"

    def __init__(self, stations):
        self.stations = stations
        self.used = set()
        self.packages = {}
        self.n = 0

    def _rank(self, locker):
        return (self.ORDER.index(locker[0]), int(locker[1:]))

    def assign(self, size, near, day):
        need = self.ORDER.index(size)
        for name in sorted(self.stations, key=lambda s: (abs(self.stations[s][0] - near), s)):
            free = [l for l in self.stations[name][1]
                    if self.ORDER.index(l[0]) >= need and (name, l) not in self.used]
            if free:
                locker = min(free, key=self._rank)
                self.n += 1
                code = "P" + str(self.n)
                self.used.add((name, locker))
                self.packages[code] = (name, locker, day)
                return (code, name, locker)
        return None

    def pickup(self, code):
        if code not in self.packages:
            return None
        name, locker, _ = self.packages.pop(code)
        self.used.discard((name, locker))
        return (name, locker)

    def sweep(self, day):
        old = [c for c, p in self.packages.items() if day - p[2] > 3]
        for c in old:
            self.pickup(c)
        return old`,
why:`Two separate choices (which station, which locker) each get their own ordering, and the package record is the single source of truth for what is in use.`,
w:["Loop stations in insertion order and take the first locker that fits.","Nearest station with space, then smallest fitting locker.",["Rank lockers","Rank stations by distance","Record packages by code","Sweep old ones"],"Sorting lockers as strings ('S10' before 'S2')."]});

P({id:"lo40",tp:"lld",c:"lld.elevator",t:"Simulate a LOOK elevator over time",d:"H",pr:2,p:`Write <code>look(start, direction, requests)</code>. requests is a list of <code>(time, floor)</code> calls, in any order. The car starts at <code>start</code> at time 0, heading "up" or "down", and moves one floor per time unit. Each time unit t, in this order:<ol><li>calls with time ≤ t become pending;</li><li>if the car's floor is pending, it stops there: record <code>(t, floor)</code> and clear that floor;</li><li>if nothing is pending: stop the simulation when no calls are left to arrive, otherwise wait in place;</li><li>otherwise, if no pending floor lies ahead in the current direction, reverse; then move one floor.</li></ol>Return the list of stops.`,
sig:"look(start, direction, requests)",st:R`def look(start, direction, requests):
    pass`,
T:[["look(5, 'up', [(0, 8), (0, 2), (0, 6)])","[(1, 6), (3, 8), (9, 2)]"],["look(5, 'up', [(0, 2), (0, 3)])","[(2, 3), (3, 2)]"],["look(0, 'up', [(0, 4), (2, 1), (6, 6)])","[(4, 4), (7, 1), (12, 6)]"],["look(3, 'down', [(0, 3), (5, 3)])","[(0, 3), (5, 3)]"],["look(0, 'up', [])","[]"]],
h:["d = 1 if direction == 'up' else −1; sort the requests and keep an index for the next arrival.","ahead = any((f − floor) * d > 0 for f in pending)."],
sol:R`def look(start, direction, requests):
    reqs = sorted(requests)
    i, t, floor = 0, 0, start
    d = 1 if direction == "up" else -1
    pending, stops = set(), []
    while True:
        while i < len(reqs) and reqs[i][0] <= t:
            pending.add(reqs[i][1])
            i += 1
        if floor in pending:
            pending.discard(floor)
            stops.append((t, floor))
        if not pending:
            if i >= len(reqs):
                return stops
            t += 1
            continue
        if not any((f - floor) * d > 0 for f in pending):
            d = -d
        floor += d
        t += 1`,
why:`LOOK is SCAN that turns around at the last request instead of the top floor. Simulating it tick by tick is how you'd test a real controller: the scheduling rule is one line, the rest is bookkeeping.`,
w:["Serve calls in arrival order (FCFS), zig-zagging across the building.","Keep going while there is work ahead, then turn.",["Admit arrivals","Stop at pending floors","Reverse when nothing is ahead","Wait when idle"],"Looping forever when nothing is pending and nothing else will arrive."]});

P({id:"lo41",tp:"lld",c:"lld.snake",t:"The fewest rolls to win",d:"H",pr:2,p:`On a board of squares 0..size with <code>jumps</code> (square → destination, snakes and ladders alike), a roll of 1–6 moves you forward and you then follow a jump if you land on its start; a roll that would pass size is wasted. Write <code>best_rolls(jumps, size)</code> returning the shortest list of rolls that reaches size exactly from 0, choosing the lexicographically smallest list among the shortest ones, or None if size can't be reached.`,
sig:"best_rolls(jumps, size)",st:R`from collections import deque

def best_rolls(jumps, size):
    pass`,
T:[["best_rolls({}, 12)","[6, 6]"],["best_rolls({3: 22, 27: 1}, 30)","[3, 2, 6]"],["best_rolls({2: 15, 14: 35, 31: 2}, 36)","[3, 5, 6, 1]"],["best_rolls({i: 0 for i in range(1, 7)}, 10)","None"],["best_rolls({}, 0)","[]"]],
h:["BFS from 0; try rolls 1..6 in increasing order and mark a square the first time you reach it, storing (parent, roll).","Because the queue holds squares in order of their smallest roll lists, the first visit is the lexicographically smallest shortest path."],
sol:R`from collections import deque

def best_rolls(jumps, size):
    parent = {0: None}
    q = deque([0])
    while q:
        pos = q.popleft()
        if pos == size:
            rolls = []
            while parent[pos] is not None:
                pos, r = parent[pos]
                rolls.append(r)
            return rolls[::-1]
        for r in range(1, 7):
            nxt = pos + r
            if nxt > size:
                break
            nxt = jumps.get(nxt, nxt)
            if nxt not in parent:
                parent[nxt] = (pos, r)
                q.append(nxt)
    return None`,
why:`Separating the board (jumps, size) from the game loop lets you reuse it for analysis like this. BFS gives the fewest rolls because every roll costs the same.`,
w:["Greedy: always roll 6 (snakes can make that terrible).","BFS over squares with parent links.",["BFS with rolls 1..6 in order","Follow jumps","Rebuild the path"],"Marking squares visited before following the jump, so a ladder top is reached 'twice'."]});

P({id:"lo42",tp:"lld",c:"lld.tictactoe",t:"An unbeatable tic-tac-toe move",d:"H",pr:2,p:`The board is a 9-character string of "X", "O" and "." (index 0 is top-left, row by row). Write <code>best_move(board, player)</code> returning the index where <code>player</code> should play, using minimax: a win counts 10 − (moves played from now, including the winning one), a loss counts −(the same), a draw 0. Pick the highest score; ties go to the lowest index. Assume the game isn't over.`,
sig:"best_move(board, player)",st:R`from functools import lru_cache

def best_move(board, player):
    pass`,
T:[["best_move('XX.OO....', 'X')","2"],["best_move('XX.O.....', 'O')","2"],["best_move('X...O...X', 'O')","1"],["best_move('X...O....', 'X')","1"],["best_move('XOXOO.X..', 'X')","5"]],
h:["Write score(board, to_move, me, depth) returning the value for me; cache it with lru_cache on (board, to_move, me).","A simpler cache: score(board, to_move) from the mover's point of view (negamax), with depth handled by returning 10 − depth."],
sol:R`from functools import lru_cache

LINES = [(0, 1, 2), (3, 4, 5), (6, 7, 8), (0, 3, 6), (1, 4, 7), (2, 5, 8), (0, 4, 8), (2, 4, 6)]

def won(b, p):
    return any(b[i] == b[j] == b[k] == p for i, j, k in LINES)

@lru_cache(maxsize=None)
def value(b, mover, depth):
    # value of position b for the player who just moved (not mover)
    other = "O" if mover == "X" else "X"
    if won(b, other):
        return 10 - depth
    if "." not in b:
        return 0
    return -max(value(b[:i] + mover + b[i + 1:], other, depth + 1) for i in range(9) if b[i] == ".")

def best_move(board, player):
    other = "O" if player == "X" else "X"
    best, move = None, None
    for i in range(9):
        if board[i] == ".":
            s = value(board[:i] + player + board[i + 1:], other, 1)
            if best is None or s > best:
                best, move = s, i
    return move`,
why:`The design point: keep the rules (won, legal moves) separate from the player, so a human, a random bot and this minimax bot can all plug into the same Game class.`,
w:["Hand-written rules (take centre, then corners...) that miss forks.","Minimax with depth so it wins fast and loses slowly.",["Win check","Recursive value with negation","Pick the best move, lowest index on ties"],"Without depth it may delay a win forever (it's 'equally' winning)."]});

P({id:"lo43",tp:"lld",c:"lld.ratelimiter",t:"Token buckets per user and endpoint",d:"H",pr:2,p:`Write <code>Limiter(rules)</code>, where rules maps endpoint → <code>(capacity, refill_per_second)</code> and the key "*" is the default for other endpoints. Each (user, endpoint) pair gets its own bucket, full when first used. <code>allow(user, endpoint, now, cost=1)</code> refills the bucket for the time since its last update (never above capacity), then returns <code>(True, 0)</code> and spends cost tokens if it has enough, else <code>(False, retry_after)</code> with the seconds until enough tokens exist, rounded to 2 decimals. If cost is more than capacity, return <code>(False, None)</code>.`,
sig:"Limiter",st:R`class Limiter:
    pass`,
setup:R`RULES = {"/login": (3, 0.5), "*": (10, 5)}

def run(calls):
    lim = Limiter(RULES)
    return [lim.allow(*c) for c in calls]`,
T:[["run([('ann', '/login', 0)] * 4)","[(True, 0), (True, 0), (True, 0), (False, 2.0)]"],["run([('ann', '/login', 0), ('ann', '/login', 0), ('ann', '/login', 0), ('ann', '/login', 1), ('ann', '/login', 2.1)])","[(True, 0), (True, 0), (True, 0), (False, 1.0), (True, 0)]"],["run([('ann', '/login', 0), ('ann', '/login', 0), ('ann', '/login', 0), ('bob', '/login', 0), ('ann', '/feed', 0, 10)])","[(True, 0), (True, 0), (True, 0), (True, 0), (True, 0)]"],["run([('ann', '/feed', 0, 8), ('ann', '/feed', 0.2, 4), ('ann', '/feed', 0.2, 11)])","[(True, 0), (False, 0.2), (False, None)]"]],
h:["Bucket state: self.b[(user, endpoint)] = [tokens, last_time].","tokens = min(cap, tokens + (now − last) * rate); retry = (cost − tokens) / rate."],
sol:R`class Limiter:
    def __init__(self, rules):
        self.rules = rules
        self.b = {}

    def allow(self, user, endpoint, now, cost=1):
        cap, rate = self.rules.get(endpoint, self.rules["*"])
        if cost > cap:
            return (False, None)
        key = (user, endpoint)
        tokens, last = self.b.get(key, (cap, now))
        tokens = min(cap, tokens + (now - last) * rate)
        if tokens >= cost:
            self.b[key] = (tokens - cost, now)
            return (True, 0)
        self.b[key] = (tokens, now)
        return (False, round((cost - tokens) / rate, 2))`,
why:`Returning retry_after (the Retry-After header) tells well-behaved clients exactly when to come back instead of hammering you. Per-endpoint rules let login be strict while reads stay generous.`,
w:["One global counter for everyone.","A bucket per (user, endpoint) with lazy refill.",["Pick the rule","Lazy refill","Spend or compute retry_after","Reject impossible costs"],"Refilling past capacity after a long idle period."]});

P({id:"lo44",tp:"lld",c:"lld.logger",t:"Hierarchical loggers that propagate",d:"H",pr:2,p:`Write <code>Logging()</code> with <code>get(name)</code> returning the same <code>Logger</code> for the same dotted name ("app.db.pool"), creating parents as needed; the root logger is <code>get("")</code> with level "WARNING". A Logger has <code>level</code> (None means "ask my parent"), <code>handlers</code> (lists that collect strings), <code>propagate</code> (default True), <code>parent</code> (the Logger one level up, None for the root) and <code>log(level, msg)</code>:<ul><li>The effective level is the first non-None level going up the chain.</li><li>If the message's level is below it, nothing happens.</li><li>Otherwise append <code>"name:LEVEL:msg"</code> to this logger's handlers, then to its parent's, and so on, stopping after a logger whose propagate is False. Parents' levels are not checked again.</li></ul>Levels: DEBUG &lt; INFO &lt; WARNING &lt; ERROR. Return how many handlers received the message.`,
sig:"Logging",st:R`class Logger:
    pass

class Logging:
    pass`,
setup:R`def setup_tree():
    lg = Logging()
    root, app, db = lg.get(""), lg.get("app"), lg.get("app.db")
    out_root, out_app = [], []
    root.handlers.append(out_root)
    app.handlers.append(out_app)
    return lg, out_root, out_app`,
T:[["(lambda t: [t[0].get('app.db').log('INFO', 'q'), t[0].get('app.db').log('ERROR', 'down'), t[1], t[2]])(setup_tree())","[0, 2, ['app.db:ERROR:down'], ['app.db:ERROR:down']]"],["(lambda t: (setattr(t[0].get('app'), 'level', 'DEBUG'), t[0].get('app.db').log('DEBUG', 'sql'), t[1], t[2])[1:])(setup_tree())","(2, ['app.db:DEBUG:sql'], ['app.db:DEBUG:sql'])"],["(lambda t: (setattr(t[0].get('app'), 'propagate', False), t[0].get('app.db.pool').log('ERROR', 'x'), t[1], t[2])[1:])(setup_tree())","(1, [], ['app.db.pool:ERROR:x'])"],["(lambda lg: [lg.get('a.b') is lg.get('a.b'), lg.get('a.b').parent is lg.get('a'), lg.get('a').parent is lg.get('')])(Logging())","[True, True, True]"]],
h:["get(name): if missing, parent = self.get(name.rsplit('.', 1)[0] if '.' in name else '').","log: effective level by walking .parent; then walk again appending to handlers until propagate is False or you pass the root."],
sol:R`RANK = {"DEBUG": 10, "INFO": 20, "WARNING": 30, "ERROR": 40}

class Logger:
    def __init__(self, name, parent, level=None):
        self.name, self.parent, self.level = name, parent, level
        self.handlers, self.propagate = [], True

    def effective(self):
        lg = self
        while lg.level is None:
            lg = lg.parent
        return lg.level

    def log(self, level, msg):
        if RANK[level] < RANK[self.effective()]:
            return 0
        n, lg = 0, self
        while lg is not None:
            for h in lg.handlers:
                h.append(self.name + ":" + level + ":" + msg)
                n += 1
            if not lg.propagate:
                break
            lg = lg.parent
        return n

class Logging:
    def __init__(self):
        self.loggers = {"": Logger("", None, "WARNING")}

    def get(self, name):
        if name not in self.loggers:
            parent = self.get(name.rsplit(".", 1)[0] if "." in name else "")
            self.loggers[name] = Logger(name, parent)
        return self.loggers[name]`,
why:`This is how Python's own logging module works: modules log to their own named logger, and the app decides once, at the top, where messages go. Turning on DEBUG for "app" lights up everything under it.`,
w:["One global logger with if-statements per module.","A tree of loggers with inherited levels and propagation.",["Registry creates parents","Effective level walks up","Propagate to ancestors' handlers"],"Re-checking each parent's level while propagating (Python doesn't, and test 2 depends on that)."]});

P({id:"lo45",tp:"lld",c:"lld.atm",t:"Fewest notes from a limited cassette",d:"H",pr:2,p:`An ATM holds a limited number of each note. Write <code>dispense(amount, stock)</code> (stock: note value → count) returning a dict note → count using the fewest notes possible, without using more of a note than the ATM has. If several answers use equally few notes, use as many of the largest note as possible, then the next largest, and so on. Leave out notes with count 0. Return None if the amount can't be made. Greedy is wrong here: 60 from {50: 1, 20: 3} is three 20s.`,
sig:"dispense(amount, stock)",st:R`def dispense(amount, stock):
    pass`,
T:[["dispense(60, {50: 1, 20: 3})","{20: 3}"],["dispense(180, {100: 2, 50: 1, 20: 5})","{100: 1, 20: 4}"],["dispense(30, {20: 5})","None"],["dispense(0, {10: 1})","{}"],["dispense(130, {100: 1, 50: 2, 20: 4, 10: 0})","{50: 1, 20: 4}"]],
h:["Process notes from largest to smallest; keep best[sum] = (notes_used, counts_tuple) for every reachable sum.","Compare candidates by (total notes, then the counts tuple negated), so more large notes wins a tie."],
sol:R`def dispense(amount, stock):
    notes = sorted(stock, reverse=True)
    best = {0: (0, ())}
    for d in notes:
        nxt = {}
        for s, (n, use) in best.items():
            for k in range(stock[d] + 1):
                s2 = s + k * d
                if s2 > amount:
                    break
                cand = (n + k, use + (k,))
                old = nxt.get(s2)
                if old is None or (cand[0], [-x for x in cand[1]]) < (old[0], [-x for x in old[1]]):
                    nxt[s2] = cand
        best = nxt
    if amount not in best:
        return None
    return {d: k for d, k in zip(notes, best[amount][1]) if k}`,
why:`With unlimited notes of a "canonical" currency, greedy is optimal; with a limited cassette it isn't, and the ATM must still never promise cash it can't give. This bounded DP checks every way within stock.`,
w:["Greedy largest-first, which fails on 60 = 50 + ?","DP over reachable sums, note by note.",["Largest note first","Try 0..stock copies","Keep the best per sum","Read off the counts"],"Using more notes than the cassette holds."]});

P({id:"lo46",tp:"lld",c:"lld.notify",t:"Plan notification delivery",d:"H",pr:2,p:`Events are <code>(user, kind, text, hour)</code> within one day (hours 0–23), in order. prefs maps user → <code>{"channels": {kind: [channels]}, "quiet": (start, end), "cap": n}</code>; missing kinds use ["email"]. Write <code>plan(events, prefs)</code> returning deliveries <code>(hour, user, channel, text)</code> sorted by hour (stable):<ul><li>Drop an event whose (user, kind, text) was already seen.</li><li>Each user gets at most cap deliveries; later ones are dropped (count in event order, channel by channel).</li><li>During quiet hours (start ≤ hour or hour &lt; end, as the window crosses midnight), "push" and "sms" wait until hour <code>end</code> (or <code>end + 24</code> if the event's hour is after end, i.e. tomorrow morning). Email is never delayed.</li></ul>`,
sig:"plan(events, prefs)",st:R`def plan(events, prefs):
    pass`,
setup:R`PREFS = {"ann": {"channels": {"order": ["push", "email"], "promo": ["email"]}, "quiet": (22, 7), "cap": 3},
         "bob": {"channels": {"order": ["sms"]}, "quiet": (23, 6), "cap": 5}}`,
T:[["plan([('ann', 'order', 'shipped', 10)], PREFS)","[(10, 'ann', 'push', 'shipped'), (10, 'ann', 'email', 'shipped')]"],["plan([('ann', 'order', 'late', 23), ('bob', 'order', 'late', 23), ('ann', 'order', 'early', 5)], PREFS)","[(7, 'ann', 'push', 'early'), (23, 'ann', 'email', 'late'), (30, 'bob', 'sms', 'late'), (31, 'ann', 'push', 'late')]"],["plan([('ann', 'promo', 'sale', 9), ('ann', 'promo', 'sale', 9), ('ann', 'order', 'a', 10), ('ann', 'order', 'b', 11)], PREFS)","[(9, 'ann', 'email', 'sale'), (10, 'ann', 'push', 'a'), (10, 'ann', 'email', 'a')]"],["plan([('bob', 'news', 'hi', 12)], PREFS)","[(12, 'bob', 'email', 'hi')]"]],
h:["A quiet check: s, e = quiet; quiet = hour >= s or hour < e.","Deferred hour: e if hour < e else e + 24."],
sol:R`def plan(events, prefs):
    seen, sent, out = set(), {}, []
    for user, kind, text, hour in events:
        if (user, kind, text) in seen:
            continue
        seen.add((user, kind, text))
        p = prefs[user]
        s, e = p["quiet"]
        quiet = hour >= s or hour < e
        for ch in p["channels"].get(kind, ["email"]):
            if sent.get(user, 0) >= p["cap"]:
                break
            sent[user] = sent.get(user, 0) + 1
            when = hour
            if quiet and ch in ("push", "sms"):
                when = e if hour < e else e + 24
            out.append((when, user, ch, text))
    return sorted(out, key=lambda d: d[0])`,
why:`A notification service is mostly policy: preferences, quiet hours, caps and dedup. Putting them in one planning step keeps every channel sender dumb and makes the policy testable without sending anything.`,
w:["Each channel sender checks its own rules, inconsistently.","One planner applies every rule, senders just send.",["Dedup","Pick channels","Apply the cap","Defer quiet-hour push and SMS"],"Delaying email too, or sending a 23:00 push at 07:00 the same day (before it happened)."]});

P({id:"lo47",tp:"lld",c:"lld.template",t:"A tiny test runner (template method)",d:"H",pr:2,p:`Write a base class <code>TestCase</code> with empty hooks <code>setUp()</code> and <code>tearDown()</code>, a helper <code>assert_equal(a, b)</code> that raises <code>AssertionError(f"{a!r} != {b!r}")</code> when they differ, and the template method <code>run()</code>: for every method whose name starts with "test", in sorted order, call setUp, the test, then tearDown (tearDown runs even if the test failed). Return a dict name → "ok", "fail" (AssertionError) or "error" (any other exception). If setUp itself raises, that test is "error" and its body and tearDown are skipped.`,
sig:"TestCase",st:R`class TestCase:
    pass`,
setup:R`LOG = []

class Demo(TestCase):
    def setUp(self):
        self.x = 2
        LOG.append("setUp")
    def tearDown(self):
        LOG.append("tearDown")
    def test_add(self):
        self.assert_equal(self.x + 2, 4)
    def test_bad(self):
        self.assert_equal(self.x, 3)
    def test_boom(self):
        raise KeyError("k")
    def helper(self):
        LOG.append("never")

class BrokenSetup(TestCase):
    def setUp(self):
        raise RuntimeError("db down")
    def test_one(self):
        LOG.append("ran")

def message():
    try:
        TestCase().assert_equal([1], [2])
    except AssertionError as e:
        return str(e)`,
T:[["Demo().run()","{'test_add': 'ok', 'test_bad': 'fail', 'test_boom': 'error'}"],["(LOG.clear(), Demo().run(), LOG)[2]","['setUp', 'tearDown', 'setUp', 'tearDown', 'setUp', 'tearDown']"],["(LOG.clear(), BrokenSetup().run(), LOG)[1:]","({'test_one': 'error'}, [])"],["message()","'[1] != [2]'"]],
h:["names = sorted(n for n in dir(self) if n.startswith('test') and callable(getattr(self, n))).","try: self.setUp() except Exception: 'error'; continue. Then try the test with try/except/finally for tearDown."],
sol:R`class TestCase:
    def setUp(self):
        pass

    def tearDown(self):
        pass

    def assert_equal(self, a, b):
        if a != b:
            raise AssertionError(repr(a) + " != " + repr(b))

    def run(self):
        results = {}
        names = sorted(n for n in dir(self) if n.startswith("test") and callable(getattr(self, n)))
        for name in names:
            try:
                self.setUp()
            except Exception:
                results[name] = "error"
                continue
            try:
                getattr(self, name)()
                results[name] = "ok"
            except AssertionError:
                results[name] = "fail"
            except Exception:
                results[name] = "error"
            finally:
                self.tearDown()
        return results`,
why:`run() fixes the skeleton (set up, test, tear down, record) and subclasses fill in the steps. That's exactly how unittest and pytest's class tests work.`,
w:["Every test calls its own setup and cleanup by hand.","A fixed skeleton in the base class; subclasses provide hooks.",["Find test methods","setUp, test, tearDown in finally","Classify the outcome"],"Skipping tearDown when a test fails, leaking resources into the next test."]});

P({id:"lo48",tp:"lld",c:"lld.composite",t:"An expression tree that simplifies itself",d:"H",pr:2,p:`Write node classes <code>Num(v)</code>, <code>Var(name)</code>, <code>Add(a, b)</code> and <code>Mul(a, b)</code>, each with:<ul><li><code>eval(env)</code> (env maps variable names to numbers)</li><li><code>show()</code>: numbers and names as is, Add as "(a + b)", Mul as "(a * b)"</li><li><code>simplify()</code> returning a new tree: simplify the children first, then fold two numbers into one, and apply x + 0 = x, 0 + x = x, x * 1 = x, 1 * x = x, x * 0 = 0, 0 * x = 0.</li></ul>`,
sig:"Num / Var / Add / Mul",st:R`class Num:
    pass

class Var:
    pass

class Add:
    pass

class Mul:
    pass`,
setup:R`E = Add(Mul(Var("x"), Add(Num(1), Num(0))), Mul(Num(0), Var("y")))
F = Add(Mul(Num(2), Num(3)), Mul(Var("x"), Add(Var("y"), Num(4))))`,
T:[["[E.show(), E.eval({'x': 5, 'y': 9})]","['((x * (1 + 0)) + (0 * y))', 5]"],["E.simplify().show()","'x'"],["[F.simplify().show(), F.simplify().eval({'x': 2, 'y': 1})]","['(6 + (x * (y + 4)))', 16]"],["Mul(Add(Var('a'), Num(0)), Num(1)).simplify().show()","'a'"],["Add(Num(2), Num(-2)).simplify().show()","'0'"]],
h:["Write a helper is_num(node, v) = isinstance(node, Num) and node.v == v.","Add.simplify: a, b = self.a.simplify(), self.b.simplify(); both Num → Num(a.v + b.v); is_num(a, 0) → b; ..."],
sol:R`class Num:
    def __init__(self, v): self.v = v
    def eval(self, env): return self.v
    def show(self): return str(self.v)
    def simplify(self): return self

class Var:
    def __init__(self, name): self.name = name
    def eval(self, env): return env[self.name]
    def show(self): return self.name
    def simplify(self): return self

def is_num(n, v=None):
    return isinstance(n, Num) and (v is None or n.v == v)

class Add:
    def __init__(self, a, b): self.a, self.b = a, b
    def eval(self, env): return self.a.eval(env) + self.b.eval(env)
    def show(self): return "(" + self.a.show() + " + " + self.b.show() + ")"
    def simplify(self):
        a, b = self.a.simplify(), self.b.simplify()
        if is_num(a) and is_num(b):
            return Num(a.v + b.v)
        if is_num(a, 0):
            return b
        if is_num(b, 0):
            return a
        return Add(a, b)

class Mul:
    def __init__(self, a, b): self.a, self.b = a, b
    def eval(self, env): return self.a.eval(env) * self.b.eval(env)
    def show(self): return "(" + self.a.show() + " * " + self.b.show() + ")"
    def simplify(self):
        a, b = self.a.simplify(), self.b.simplify()
        if is_num(a) and is_num(b):
            return Num(a.v * b.v)
        if is_num(a, 0) or is_num(b, 0):
            return Num(0)
        if is_num(a, 1):
            return b
        if is_num(b, 1):
            return a
        return Mul(a, b)`,
why:`Leaves and composites share one interface, so every operation is a short recursive method per class. Simplifying children first lets the rules cascade upward (test 2 collapses in two steps).`,
w:["A single function full of isinstance checks over nested tuples.","Each node class implements eval, show and simplify.",["Leaves","Composites recurse","Fold constants, then identities"],"Simplifying the parent before the children, which misses (x * (1 + 0))."]});

P({id:"lo49",tp:"lld",c:"lld.proxy",t:"A caching proxy with expiry and stats",d:"H",pr:2,p:`Write <code>CachingProxy(service, ttl, clock)</code>. service has <code>get(key)</code> (slow); clock is a function returning the current time. The proxy's <code>get(key)</code> returns a cached value if it was fetched less than ttl seconds ago, otherwise calls the service and caches the result. If the service raises, the error goes to the caller and nothing is cached. Also: <code>invalidate(key)</code> and <code>stats()</code> returning <code>{"hits": h, "misses": m, "size": number of cached keys}</code>. Expired entries count as misses.`,
sig:"CachingProxy",st:R`class CachingProxy:
    pass`,
setup:R`class Slow:
    def __init__(self):
        self.calls = 0
    def get(self, key):
        self.calls += 1
        if key == "bad":
            raise KeyError(key)
        return key.upper() + str(self.calls)

def demo(steps, ttl=10):
    now = [0]
    svc = Slow()
    p = CachingProxy(svc, ttl, lambda: now[0])
    out = []
    for s in steps:
        if isinstance(s, int):
            now[0] = s
        elif s.startswith("-"):
            p.invalidate(s[1:])
        else:
            try:
                out.append(p.get(s))
            except KeyError:
                out.append("error")
    return out, p.stats(), svc.calls`,
T:[["demo(['a', 'a', 'b', 5, 'a'])","(['A1', 'A1', 'B2', 'A1'], {'hits': 2, 'misses': 2, 'size': 2}, 2)"],["demo(['a', 10, 'a', 15, 'a'])","(['A1', 'A2', 'A2'], {'hits': 1, 'misses': 2, 'size': 1}, 2)"],["demo(['a', '-a', 'a', 'bad', 'bad'])","(['A1', 'A2', 'error', 'error'], {'hits': 0, 'misses': 4, 'size': 1}, 4)"],["demo([])","([], {'hits': 0, 'misses': 0, 'size': 0}, 0)"]],
h:["Cache entries as key → (value, fetched_at); a hit needs clock() − fetched_at < ttl.","Count a miss before calling the service, and only store the value after the call returns."],
sol:R`class CachingProxy:
    def __init__(self, service, ttl, clock):
        self.service, self.ttl, self.clock = service, ttl, clock
        self.cache = {}
        self.hits = self.misses = 0

    def get(self, key):
        now = self.clock()
        if key in self.cache and now - self.cache[key][1] < self.ttl:
            self.hits += 1
            return self.cache[key][0]
        self.misses += 1
        value = self.service.get(key)
        self.cache[key] = (value, now)
        return value

    def invalidate(self, key):
        self.cache.pop(key, None)

    def stats(self):
        return {"hits": self.hits, "misses": self.misses, "size": len(self.cache)}`,
why:`The proxy has the service's interface, so callers can't tell it's there. Injecting the clock is what makes expiry testable without sleeping.`,
w:["Callers keep their own ad-hoc caches.","A proxy with the same get() that adds caching.",["Check freshness","Count hits and misses","Don't cache errors","Injected clock"],"Calling time.time() directly, so tests need real waiting."]});

P({id:"lo50",tp:"lld",c:"lld.hotel",t:"Room-type inventory with weekend prices",d:"H",pr:2,p:`Write <code>Hotel(rooms, prices)</code>: rooms maps room type → number of rooms; prices maps type → <code>(weekday_price, weekend_price)</code>, where Friday and Saturday nights are weekend nights. Dates are ISO strings; a stay uses each night from check-in up to (not including) check-out.<ul><li><code>available(kind, check_in, check_out)</code>: the fewest free rooms of that type over the stay's nights.</li><li><code>book(kind, check_in, check_out)</code>: if every night has a free room, reserve them and return <code>(booking_id, total_price)</code> with ids "H1", "H2", ...; otherwise None (and reserve nothing).</li><li><code>cancel(booking_id)</code>: release its nights; True if it existed.</li></ul>`,
sig:"Hotel",st:R`from datetime import date, timedelta

class Hotel:
    pass`,
setup:R`def demo():
    h = Hotel({"single": 1, "double": 2}, {"single": (100, 130), "double": (150, 190)})
    r = [h.book("single", "2024-03-07", "2024-03-10"),
         h.book("single", "2024-03-09", "2024-03-11"),
         h.book("double", "2024-03-08", "2024-03-09"),
         h.available("double", "2024-03-07", "2024-03-10"),
         h.available("single", "2024-03-10", "2024-03-12")]
    return h, r`,
T:[["demo()[1]","[('H1', 360), None, ('H2', 190), 1, 1]"],["(lambda d: [d[0].cancel('H1'), d[0].cancel('H1'), d[0].book('single', '2024-03-09', '2024-03-11')])(demo())","[True, False, ('H3', 230)]"],["Hotel({'suite': 1}, {'suite': (300, 400)}).book('suite', '2024-03-15', '2024-03-18')","('H1', 1100)"],["Hotel({'suite': 0}, {'suite': (1, 1)}).available('suite', '2024-01-01', '2024-01-02')","0"]],
h:["nights(): step a date from check-in while it is before check-out; date.weekday() is 4 on Friday and 5 on Saturday.","Keep self.used[(kind, night)] = count; book checks every night first, then adds 1 to each."],
sol:R`from datetime import date, timedelta

def nights(check_in, check_out):
    d, end = date.fromisoformat(check_in), date.fromisoformat(check_out)
    while d < end:
        yield d
        d += timedelta(days=1)

class Hotel:
    def __init__(self, rooms, prices):
        self.rooms, self.prices = rooms, prices
        self.used = {}
        self.bookings = {}
        self.n = 0

    def available(self, kind, check_in, check_out):
        return min((self.rooms[kind] - self.used.get((kind, d), 0) for d in nights(check_in, check_out)),
                   default=self.rooms[kind])

    def book(self, kind, check_in, check_out):
        ns = list(nights(check_in, check_out))
        if any(self.used.get((kind, d), 0) >= self.rooms[kind] for d in ns):
            return None
        for d in ns:
            self.used[(kind, d)] = self.used.get((kind, d), 0) + 1
        weekday, weekend = self.prices[kind]
        total = sum(weekend if d.weekday() in (4, 5) else weekday for d in ns)
        self.n += 1
        bid = "H" + str(self.n)
        self.bookings[bid] = (kind, ns)
        return (bid, total)

    def cancel(self, booking_id):
        if booking_id not in self.bookings:
            return False
        kind, ns = self.bookings.pop(booking_id)
        for d in ns:
            self.used[(kind, d)] -= 1
        return True`,
why:`Hotels sell room types per night, not specific rooms: room numbers are assigned at check-in. Counting per (type, night) keeps booking O(nights) and makes "all nights or nothing" a simple check before any change.`,
w:["Assign a specific room at booking time and search all rooms for each stay.","Count booked rooms per type per night.",["Nights of the stay","Check every night","Reserve and price","Cancel releases"],"Reserving the first nights before discovering a later night is full."]});
