// Practice for the Object-oriented & low-level design lessons: a runnable design problem for
// every pattern and classic design question (write the classes, tests drive them through
// realistic scenarios), plus practice questions and written exercises.

// ---------- lld.oop ----------
P({id:"ld1",tp:"lld",c:"lld.oop",t:"Encapsulation with properties",d:"E",pr:1,p:`Write a class <code>Temperature(celsius)</code>. <code>celsius</code> is a property: setting it below −273.15 raises <code>ValueError</code>. <code>fahrenheit</code> is a read/write property computed from celsius (F = C × 9/5 + 32); setting it updates celsius. The constructor validates too.`,
sig:"Temperature(celsius)",st:R`class Temperature:
    def __init__(self, celsius):
        pass`,
setup:R`def scenario():
    t = Temperature(100)
    out = [t.fahrenheit]
    t.fahrenheit = 32
    out.append(t.celsius)
    try:
        t.celsius = -300
        out.append("no error")
    except ValueError:
        out.append("ValueError")
    out.append(t.celsius)
    return out
def bad_init():
    try:
        Temperature(-500)
        return "no error"
    except ValueError:
        return "ValueError"`,
T:[["scenario()","[212.0, 0.0, 'ValueError', 0.0]"],["bad_init()","'ValueError'"],["Temperature(-273.15).celsius","-273.15"]],
h:[`Store the value in <code>self._c</code>; the <code>@property</code> getter returns it and the <code>@celsius.setter</code> validates.`,`In __init__, assign through the property (<code>self.celsius = celsius</code>) so validation runs.`],
sol:R`class Temperature:
    def __init__(self, celsius):
        self.celsius = celsius

    @property
    def celsius(self):
        return self._c

    @celsius.setter
    def celsius(self, value):
        if value < -273.15:
            raise ValueError("below absolute zero")
        self._c = float(value)

    @property
    def fahrenheit(self):
        return self._c * 9 / 5 + 32

    @fahrenheit.setter
    def fahrenheit(self, value):
        self.celsius = (value - 32) * 5 / 9`,
why:`Encapsulation means the object guards its own invariants: no caller can put it in an impossible state, and callers don't care that only celsius is stored.`,
w:["Public attributes with no checks let anyone set −1000.","Properties: attribute syntax, method behaviour.",["Store the real value in _c","celsius setter validates","fahrenheit getter/setter convert and go through the celsius setter"],"Assigning self._c directly in __init__ skips validation."]});

// ---------- lld.solid ----------
P({id:"ld2",tp:"lld",c:"lld.solid",t:"Open for extension: pluggable discounts",d:"M",pr:1,p:`A checkout's discount logic keeps growing an if/elif chain. Make it open for extension: <code>Checkout</code> has <code>add_rule(rule)</code>, where a rule is a function <code>(items) → discount amount</code>, and <code>total(items)</code> returns the sum of prices minus all rule discounts (never below 0). Items are <code>(name, price)</code>. Write the class plus two rules: <code>bulk_rule</code> (10% off if 5+ items) and <code>bogo_rule(name)</code> returning a rule that makes every second item with that name free.`,
sig:"Checkout()",st:R`class Checkout:
    def __init__(self):
        pass

def bulk_rule(items):
    pass

def bogo_rule(name):
    pass`,
setup:R`I = [("tea", 4), ("tea", 4), ("cake", 10), ("tea", 4), ("jam", 3)]
def total_with(*rules, items=I):
    c = Checkout()
    for r in rules:
        c.add_rule(r)
    return c.total(items)`,
T:[["total_with()","25"],["total_with(bulk_rule)","22.5"],["total_with(bogo_rule('tea'))","21"],["total_with(bulk_rule, bogo_rule('tea'))","18.5"],["total_with(lambda items: 999)","0"]],
h:[`Checkout keeps a list of rules; total = max(0, sum(prices) − sum(rule(items) for each rule)).`,`bogo_rule returns an inner function (a closure) that remembers name.`],
sol:R`class Checkout:
    def __init__(self):
        self.rules = []

    def add_rule(self, rule):
        self.rules.append(rule)

    def total(self, items):
        gross = sum(p for _, p in items)
        return max(0, gross - sum(rule(items) for rule in self.rules))

def bulk_rule(items):
    return 0.1 * sum(p for _, p in items) if len(items) >= 5 else 0

def bogo_rule(name):
    def rule(items):
        prices = [p for n, p in items if n == name]
        return sum(prices[1::2])
    return rule`,
why:`New promotions are new functions; Checkout never changes. That's the open–closed principle, and the rules are also a Strategy pattern.`,
w:["An if/elif per promotion means editing (and re-testing) Checkout for every campaign.","Rules are pluggable objects; Checkout applies whatever it's given.",["Checkout stores rules and sums their discounts","bulk_rule: 10% when 5+ items","bogo_rule(name): closure summing every second matching price"],"Stacking discounts can go negative: clamp at 0."]});

P({id:"ld3",tp:"lld",c:"lld.solid",t:"Dependency inversion makes testing easy",d:"E",pr:1,p:`<code>OrderService</code> must send a confirmation after an order. Instead of creating an email client inside, it receives a <code>sender</code> object with a <code>send(to, text)</code> method (dependency injection). Write <code>OrderService(sender)</code> with <code>place(customer, item)</code> that records the order, sends <code>"Thanks for ordering ITEM"</code> to the customer, and returns the order number (1, 2, …).`,
sig:"OrderService(sender)",st:R`class OrderService:
    def __init__(self, sender):
        pass

    def place(self, customer, item):
        pass`,
setup:R`class FakeSender:
    def __init__(self):
        self.sent = []
    def send(self, to, text):
        self.sent.append((to, text))
def scenario():
    f = FakeSender()
    s = OrderService(f)
    return s.place("ann@x.com", "lamp"), s.place("bob@x.com", "desk"), f.sent`,
T:[["scenario()","(1, 2, [('ann@x.com', 'Thanks for ordering lamp'), ('bob@x.com', 'Thanks for ordering desk')])"],["OrderService(FakeSender()).place('a', 'b')","1"],["(lambda f: (OrderService(f).place('z', 'pen'), f.sent)[1])(FakeSender())","[('z', 'Thanks for ordering pen')]"]],
h:[`Keep the sender in self.sender and a counter or list of orders.`],
sol:R`class OrderService:
    def __init__(self, sender):
        self.sender = sender
        self.orders = []

    def place(self, customer, item):
        self.orders.append((customer, item))
        self.sender.send(customer, f"Thanks for ordering {item}")
        return len(self.orders)`,
why:`The service depends on an abstraction ("something with send"), not on SMTP. Tests pass a fake; production passes an email, SMS or queue sender. No mocking library needed.`,
w:["Creating an SMTP client inside the class makes it untestable without a mail server.","Pass collaborators in through the constructor.",["Store the injected sender","place: record, send, return the number","Tests inject a fake that records calls"],"High-level policy (orders) shouldn't import low-level detail (SMTP)."]});

// ---------- lld.composition ----------
P({id:"ld4",tp:"lld",c:"lld.composition",t:"Composition over inheritance",d:"E",pr:1,p:`A game has characters that can walk, fly or swim, and attack with swords or spells, in any combination. Inheritance would need a class per combination. Instead write <code>Character(name, movers, weapon)</code>: <code>movers</code> is a list of objects with a <code>move()</code> method returning a verb, and <code>weapon</code> has <code>attack()</code>. <code>act()</code> returns e.g. <code>"Ava walks, flies and casts a spell"</code> (moves joined with commas and a final "and" before the attack).`,
sig:"Character(name, movers, weapon)",st:R`class Walk:
    def move(self): return "walks"
class Fly:
    def move(self): return "flies"
class Sword:
    def attack(self): return "swings a sword"
class Spell:
    def attack(self): return "casts a spell"

class Character:
    def __init__(self, name, movers, weapon):
        pass

    def act(self):
        pass`,
setup:R`class Walk:
    def move(self): return "walks"
class Fly:
    def move(self): return "flies"
class Swim:
    def move(self): return "swims"
class Sword:
    def attack(self): return "swings a sword"
class Spell:
    def attack(self): return "casts a spell"`,
T:[["Character('Ava', [Walk(), Fly()], Spell()).act()","'Ava walks, flies and casts a spell'"],["Character('Bo', [Swim()], Sword()).act()","'Bo swims and swings a sword'"],["Character('Cy', [], Sword()).act()","'Cy swings a sword'"],["Character('Di', [Walk(), Swim(), Fly()], Sword()).act()","'Di walks, swims, flies and swings a sword'"]],
h:[`Collect the verbs: moves + [attack]. Join all but the last with ", ", then " and " the last.`],
sol:R`class Walk:
    def move(self): return "walks"
class Fly:
    def move(self): return "flies"
class Sword:
    def attack(self): return "swings a sword"
class Spell:
    def attack(self): return "casts a spell"

class Character:
    def __init__(self, name, movers, weapon):
        self.name, self.movers, self.weapon = name, movers, weapon

    def act(self):
        parts = [m.move() for m in self.movers] + [self.weapon.attack()]
        text = parts[-1] if len(parts) == 1 else ", ".join(parts[:-1]) + " and " + parts[-1]
        return f"{self.name} {text}"`,
why:`With 3 movement types and 2 weapons, inheritance needs a class for each combination; composition needs 5 small classes, and you can swap a weapon at runtime.`,
w:["FlyingSwordCharacter, SwimmingSpellCharacter... explodes combinatorially.","Has-a, not is-a: hold behaviour objects.",["Store the behaviour objects","Ask each for its verb","Join them into a sentence"],"Inheritance is still right for genuine is-a relationships with shared behaviour."]});

// ---------- lld.creational ----------
P({id:"ld5",tp:"lld",c:"lld.creational",t:"A registry factory",d:"M",pr:1,p:`Write a factory that creates shapes by name without an if/elif chain. Provide a decorator <code>register(name)</code> that records a class in a registry, and <code>create(name, *args)</code> that builds an instance (raise <code>KeyError</code> for unknown names). Register <code>Circle(r)</code> as "circle" and <code>Rect(w, h)</code> as "rect"; both have <code>area()</code> (use 3.14 for π).`,
sig:"create(name, *args)",st:R`REGISTRY = {}

def register(name):
    pass

def create(name, *args):
    pass`,
setup:R`def unknown():
    try:
        create("hexagon")
        return "no error"
    except KeyError:
        return "KeyError"`,
T:[["create('circle', 2).area()","12.56"],["create('rect', 3, 4).area()","12"],["sorted(REGISTRY)","['circle', 'rect']"],["unknown()","'KeyError'"]],
h:[`register(name) returns a decorator that stores the class in REGISTRY[name] and returns the class unchanged.`],
sol:R`REGISTRY = {}

def register(name):
    def deco(cls):
        REGISTRY[name] = cls
        return cls
    return deco

def create(name, *args):
    return REGISTRY[name](*args)

@register("circle")
class Circle:
    def __init__(self, r):
        self.r = r
    def area(self):
        return round(3.14 * self.r ** 2, 2)

@register("rect")
class Rect:
    def __init__(self, w, h):
        self.w, self.h = w, h
    def area(self):
        return self.w * self.h`,
why:`Plugins, serializers and command handlers use registries: adding a type means adding a decorated class, not editing a central switch.`,
w:["if name == 'circle' ... elif ... grows with every shape.","Classes register themselves; create() looks them up.",["register(name) → decorator storing the class","create(name, *args) → REGISTRY[name](*args)","Decorate Circle and Rect"],"The decorator must return the class, or the name Circle becomes None."]});

P({id:"ld6",tp:"lld",c:"lld.creational",t:"A fluent query builder",d:"M",pr:2,p:`Write <code>Query</code>, a builder whose methods return <code>self</code> so calls chain: <code>select(*cols)</code>, <code>from_(table)</code>, <code>where(cond)</code> (can be called several times, joined with AND), <code>order_by(col)</code>, <code>limit(n)</code>, and <code>build()</code> returning the SQL string. Missing select means <code>*</code>; calling build without from_ raises <code>ValueError</code>.`,
sig:"Query()",st:R`class Query:
    def __init__(self):
        pass

    def build(self):
        pass`,
setup:R`def err():
    try:
        Query().select("a").build()
        return "no error"
    except ValueError:
        return "ValueError"`,
T:[["Query().select('name', 'age').from_('users').where('age > 18').where('active = 1').order_by('name').limit(10).build()","'SELECT name, age FROM users WHERE age > 18 AND active = 1 ORDER BY name LIMIT 10'"],["Query().from_('t').build()","'SELECT * FROM t'"],["err()","'ValueError'"],["Query().limit(5).from_('x').build()","'SELECT * FROM x LIMIT 5'"]],
h:[`Store each part in an attribute; build assembles them in SQL's fixed order whatever order the methods were called in.`],
sol:R`class Query:
    def __init__(self):
        self.cols, self.table, self.conds, self.order, self.n = [], None, [], None, None

    def select(self, *cols):
        self.cols = list(cols)
        return self

    def from_(self, table):
        self.table = table
        return self

    def where(self, cond):
        self.conds.append(cond)
        return self

    def order_by(self, col):
        self.order = col
        return self

    def limit(self, n):
        self.n = n
        return self

    def build(self):
        if not self.table:
            raise ValueError("FROM is required")
        sql = f"SELECT {', '.join(self.cols) or '*'} FROM {self.table}"
        if self.conds:
            sql += " WHERE " + " AND ".join(self.conds)
        if self.order:
            sql += f" ORDER BY {self.order}"
        if self.n is not None:
            sql += f" LIMIT {self.n}"
        return sql`,
why:`Builders construct complex objects step by step with readable calls and validate at the end. SQLAlchemy, Django's QuerySet and HTTP request builders all look like this. (Real builders also use bound parameters instead of pasting values: never build SQL from user input this way.)`,
w:["A constructor with ten optional arguments is unreadable.","Chainable setters, then one build().",["Each method stores its part and returns self","build checks required parts","Assemble in SQL's fixed order"],"Return self from every method, or chaining breaks with AttributeError on None."]});

// ---------- lld.strategy ----------
P({id:"ld7",tp:"lld",c:"lld.strategy",t:"Choose a shipping strategy",d:"E",pr:1,p:`Shipping prices come from interchangeable strategies, each a function <code>(weight_kg, distance_km) → price</code>. Write the three strategies: <code>standard</code> = 5 + 1 per kg; <code>express</code> = 10 + 2 per kg + 0.01 per km; <code>freight</code> = 50 flat, only for 30 kg or more (otherwise None, meaning unavailable). Then <code>cheapest(weight, distance, strategies)</code> returns <code>(name, price)</code> of the cheapest available one, given a dict name → function.`,
sig:"cheapest(weight, distance, strategies)",st:R`def standard(w, d):
    pass

def express(w, d):
    pass

def freight(w, d):
    pass

def cheapest(weight, distance, strategies):
    pass`,
setup:R`def all_s():
    return {"standard": standard, "express": express, "freight": freight}`,
T:[["cheapest(2, 100, all_s())","('standard', 7)"],["cheapest(60, 500, all_s())","('freight', 50)"],["cheapest(2, 100, {'express': express})","('express', 15.0)"],["cheapest(10, 1, {'freight': freight})","None"]],
h:[`Compute each price, skip None, take min by price.`],
sol:R`def standard(w, d):
    return 5 + w

def express(w, d):
    return 10 + 2 * w + 0.01 * d

def freight(w, d):
    return 50 if w >= 30 else None

def cheapest(weight, distance, strategies):
    options = [(name, f(weight, distance)) for name, f in strategies.items()]
    options = [o for o in options if o[1] is not None]
    return min(options, key=lambda o: o[1]) if options else None`,
why:`The caller picks a strategy at runtime without knowing its internals. In Python, a strategy is often just a function, no class hierarchy required.`,
w:["One function with if carrier == ... inside mixes every algorithm together.","Each algorithm is a separate function with the same signature.",["Write each strategy","Evaluate all, drop unavailable (None)","min by price"],"Returning None for 'unavailable' must not be confused with a price of 0."]});

// ---------- lld.observer ----------
P({id:"ld8",tp:"lld",c:"lld.observer",t:"An event bus",d:"M",pr:1,p:`Write <code>EventBus</code> with <code>subscribe(event, handler)</code> (returns an unsubscribe function), and <code>publish(event, data)</code> that calls every handler for that event in subscription order and returns the list of their return values. A handler subscribed twice is called twice.`,
sig:"EventBus()",st:R`class EventBus:
    def __init__(self):
        pass

    def subscribe(self, event, handler):
        pass

    def publish(self, event, data):
        pass`,
setup:R`def scenario():
    bus = EventBus()
    log = []
    stop_email = bus.subscribe("order", lambda d: "email " + d)
    bus.subscribe("order", lambda d: "sms " + d)
    bus.subscribe("refund", lambda d: "refund " + d)
    log.append(bus.publish("order", "#1"))
    stop_email()
    log.append(bus.publish("order", "#2"))
    log.append(bus.publish("nothing", "#3"))
    return log`,
T:[["scenario()","[['email #1', 'sms #1'], ['sms #2'], []]"],["EventBus().publish('x', 1)","[]"],["(lambda b: (b.subscribe('e', str.upper), b.subscribe('e', str.upper), b.publish('e', 'hi'))[2])(EventBus())","['HI', 'HI']"]],
h:[`A dict event → list of handlers. The unsubscribe function closes over the event and handler and removes that one entry.`],
sol:R`from collections import defaultdict
class EventBus:
    def __init__(self):
        self.handlers = defaultdict(list)

    def subscribe(self, event, handler):
        self.handlers[event].append(handler)
        def unsubscribe():
            if handler in self.handlers[event]:
                self.handlers[event].remove(handler)
        return unsubscribe

    def publish(self, event, data):
        return [h(data) for h in list(self.handlers[event])]`,
why:`The order service publishes "order placed" without knowing who listens; email, SMS and analytics subscribe independently. That decoupling is the observer pattern, and at system scale it becomes a message broker.`,
w:["The order code calling email, SMS and analytics directly couples it to all of them.","Publishers and subscribers only share the event name.",["handlers: event → list","subscribe appends and returns a closure that removes it","publish calls a copy of the list in order"],"Iterate over a copy: a handler that unsubscribes during publish would otherwise skip the next one."]});

// ---------- lld.decorator ----------
P({id:"ld9",tp:"lld",c:"lld.decorator",t:"Coffee with decorators",d:"E",pr:1,p:`<code>Coffee</code> costs 2.0 and describes itself as "coffee". Write decorators that wrap any drink and add to it: <code>Milk</code> (+0.5, ", milk"), <code>Sugar</code> (+0.2, ", sugar"), <code>Whip</code> (+0.7, ", whip"). Each has <code>cost()</code> and <code>desc()</code>, and can wrap another decorator.`,
sig:"Coffee()",st:R`class Coffee:
    def cost(self): return 2.0
    def desc(self): return "coffee"

class Milk:
    pass`,
setup:R`def order(*layers):
    d = Coffee()
    for L in layers:
        d = L(d)
    return round(d.cost(), 2), d.desc()`,
T:[["order()","(2.0, 'coffee')"],["order(Milk)","(2.5, 'coffee, milk')"],["order(Milk, Sugar, Whip)","(3.4, 'coffee, milk, sugar, whip')"],["order(Milk, Milk)","(3.0, 'coffee, milk, milk')"]],
h:[`A base class <code>AddOn(drink)</code> stores the wrapped drink; each subclass adds its price and text to the wrapped drink's.`],
sol:R`class Coffee:
    def cost(self): return 2.0
    def desc(self): return "coffee"

class AddOn:
    price, name = 0.0, ""
    def __init__(self, drink):
        self.drink = drink
    def cost(self):
        return self.drink.cost() + self.price
    def desc(self):
        return self.drink.desc() + ", " + self.name

class Milk(AddOn):
    price, name = 0.5, "milk"
class Sugar(AddOn):
    price, name = 0.2, "sugar"
class Whip(AddOn):
    price, name = 0.7, "whip"`,
why:`Decorators add behaviour by wrapping, so combinations are built at runtime instead of a class per combination. Python's @decorator syntax applies the same idea to functions (logging, caching, auth).`,
w:["CoffeeWithMilkAndSugar classes explode combinatorially.","Wrap an object that has the same interface.",["AddOn stores the wrapped drink","cost and desc delegate, then add their own part","Subclasses only set price and name"],"Every wrapper must expose the same methods as what it wraps, or a second layer breaks."]});

// ---------- lld.state ----------
P({id:"ld10",tp:"lld",c:"lld.state",t:"An order state machine",d:"M",pr:1,p:`An order moves <code>new → paid → shipped → delivered</code>, and can be <code>cancelled</code> only while new or paid. Write <code>Order</code> with methods <code>pay()</code>, <code>ship()</code>, <code>deliver()</code>, <code>cancel()</code> and attribute <code>state</code>. An invalid action raises <code>ValueError</code> and leaves the state unchanged.`,
sig:"Order()",st:R`class Order:
    def __init__(self):
        self.state = "new"`,
setup:R`def run(*actions):
    o, out = Order(), []
    for a in actions:
        try:
            getattr(o, a)()
            out.append(o.state)
        except ValueError:
            out.append("error")
    return out`,
T:[["run('pay', 'ship', 'deliver')","['paid', 'shipped', 'delivered']"],["run('ship')","['error']"],["run('pay', 'cancel', 'pay')","['paid', 'cancelled', 'error']"],["run('pay', 'ship', 'cancel', 'deliver')","['paid', 'shipped', 'error', 'delivered']"]],
h:[`A transition table: (state, action) → next state. Every method goes through one helper.`],
sol:R`class Order:
    T = {("new", "pay"): "paid", ("paid", "ship"): "shipped", ("shipped", "deliver"): "delivered",
         ("new", "cancel"): "cancelled", ("paid", "cancel"): "cancelled"}

    def __init__(self):
        self.state = "new"

    def _go(self, action):
        nxt = self.T.get((self.state, action))
        if nxt is None:
            raise ValueError(f"can't {action} when {self.state}")
        self.state = nxt

    def pay(self): self._go("pay")
    def ship(self): self._go("ship")
    def deliver(self): self._go("deliver")
    def cancel(self): self._go("cancel")`,
why:`Making the allowed transitions explicit kills a whole class of bugs ("shipped a cancelled order"). For richer behaviour per state, the State pattern gives each state its own class.`,
w:["Boolean flags (is_paid, is_shipped, is_cancelled) allow impossible combinations.","One state field and a transition table.",["Table of (state, action) → next","Helper raises on missing entries","Each action method calls the helper"],"The table doubles as documentation you can draw as a diagram."]});

// ---------- lld.adapter ----------
P({id:"ld11",tp:"lld",c:"lld.adapter",t:"Adapt a legacy payment API",d:"E",pr:1,p:`Your code expects payment gateways with <code>charge(amount_dollars) → {"ok": bool, "id": str}</code>. A legacy provider class (given) has <code>make_payment(cents)</code> that returns a string <code>"SUCCESS:&lt;id&gt;"</code> or <code>"FAIL"</code>. Write <code>LegacyAdapter(legacy)</code> so the legacy provider fits your interface.`,
sig:"LegacyAdapter(legacy)",st:R`class LegacyAdapter:
    def __init__(self, legacy):
        pass

    def charge(self, amount_dollars):
        pass`,
setup:R`class OldPay:
    def __init__(self):
        self.calls = []
    def make_payment(self, cents):
        self.calls.append(cents)
        return "SUCCESS:tx%d" % cents if cents <= 10000 else "FAIL"
def scenario():
    old = OldPay()
    a = LegacyAdapter(old)
    return a.charge(12.5), a.charge(500), old.calls`,
T:[["scenario()","({'ok': True, 'id': 'tx1250'}, {'ok': False, 'id': ''}, [1250, 50000])"],["LegacyAdapter(OldPay()).charge(0.99)","{'ok': True, 'id': 'tx99'}"],["LegacyAdapter(OldPay()).charge(100)","{'ok': True, 'id': 'tx10000'}"]],
h:[`Convert dollars to integer cents with <code>round(amount * 100)</code>, call the old method, translate the string.`],
sol:R`class LegacyAdapter:
    def __init__(self, legacy):
        self.legacy = legacy

    def charge(self, amount_dollars):
        res = self.legacy.make_payment(round(amount_dollars * 100))
        if res.startswith("SUCCESS:"):
            return {"ok": True, "id": res.split(":", 1)[1]}
        return {"ok": False, "id": ""}`,
why:`The adapter keeps the legacy quirks (cents, string results) in one place, so the rest of the code only sees your interface. Swapping providers later means writing another adapter.`,
w:["Sprinkling cents conversion and string parsing across callers spreads the legacy API everywhere.","Wrap it once behind your interface.",["Store the legacy object","Convert dollars → cents (round, not int)","Translate the result string into the dict"],"int(0.29 * 100) is 28: always round when converting money."]});

// ---------- lld.command ----------
P({id:"ld12",tp:"lld",c:"lld.command",t:"Undo and redo with commands",d:"M",pr:1,p:`Write a text <code>Editor</code> with <code>text</code>, <code>insert(pos, s)</code>, <code>delete(pos, n)</code>, <code>undo()</code> and <code>redo()</code>. Each edit is a command that knows how to undo itself. A new edit clears the redo history. Undo/redo with nothing to do is a no-op.`,
sig:"Editor()",st:R`class Editor:
    def __init__(self):
        self.text = ""`,
setup:R`def scenario():
    e, out = Editor(), []
    e.insert(0, "hello"); out.append(e.text)
    e.insert(5, " world"); out.append(e.text)
    e.delete(0, 6); out.append(e.text)
    e.undo(); out.append(e.text)
    e.undo(); out.append(e.text)
    e.redo(); out.append(e.text)
    e.insert(0, ">"); e.redo(); out.append(e.text)
    e.undo(); e.undo(); e.undo(); e.undo(); out.append(e.text)
    return out`,
T:[["scenario()","['hello', 'hello world', 'world', 'hello world', 'hello', 'hello world', '>hello world', '']"],["(lambda e: (e.undo(), e.redo(), e.text)[2])(Editor())","''"],["(lambda e: (e.insert(0, 'abc'), e.delete(1, 1), e.text)[2])(Editor())","'ac'"]],
h:[`Store each command as a tuple like ("ins", pos, s) or ("del", pos, removed_text) on an undo stack.`,`Undo applies the inverse and moves the command to the redo stack.`],
sol:R`class Editor:
    def __init__(self):
        self.text, self.undos, self.redos = "", [], []

    def _apply(self, cmd):
        kind, pos, s = cmd
        if kind == "ins":
            self.text = self.text[:pos] + s + self.text[pos:]
        else:
            self.text = self.text[:pos] + self.text[pos + len(s):]

    def _inverse(self, cmd):
        kind, pos, s = cmd
        return ("del" if kind == "ins" else "ins", pos, s)

    def insert(self, pos, s):
        cmd = ("ins", pos, s)
        self._apply(cmd)
        self.undos.append(cmd)
        self.redos.clear()

    def delete(self, pos, n):
        cmd = ("del", pos, self.text[pos:pos + n])
        self._apply(cmd)
        self.undos.append(cmd)
        self.redos.clear()

    def undo(self):
        if self.undos:
            cmd = self.undos.pop()
            self._apply(self._inverse(cmd))
            self.redos.append(cmd)

    def redo(self):
        if self.redos:
            cmd = self.redos.pop()
            self._apply(cmd)
            self.undos.append(cmd)`,
why:`Commands turn actions into objects you can store, undo, replay, queue or log. Editors, drawing apps and database migrations (up/down) all use the idea.`,
w:["Saving a full copy of the text after every edit wastes memory for big documents.","Store each edit and its inverse.",["Delete stores the removed text so it can be re-inserted","Undo applies the inverse, pushes to redo","A new edit clears redo"],"Forgetting to clear redo after a new edit lets redo replay edits that no longer make sense."]});

P({id:"ld13",tp:"lld",c:"lld.command",t:"Chain of responsibility: support escalation",d:"E",pr:2,p:`Support tickets have a severity 1–5. A chain of handlers tries each in order: <code>Bot</code> handles severity ≤ 1, <code>Agent</code> ≤ 3, <code>Engineer</code> ≤ 4; anything else falls through. Write a <code>Handler(name, max_sev)</code> class with <code>set_next(h)</code> (returns h, so calls chain) and <code>handle(sev)</code> returning the name of whoever handles it, or <code>"unhandled"</code>.`,
sig:"Handler(name, max_sev)",st:R`class Handler:
    def __init__(self, name, max_sev):
        pass`,
setup:R`def chain():
    bot = Handler("Bot", 1)
    bot.set_next(Handler("Agent", 3)).set_next(Handler("Engineer", 4))
    return bot`,
T:[["[chain().handle(s) for s in [1, 2, 3, 4, 5]]","['Bot', 'Agent', 'Agent', 'Engineer', 'unhandled']"],["Handler('Solo', 2).handle(2)","'Solo'"],["Handler('Solo', 2).handle(3)","'unhandled'"]],
h:[`handle: if sev ≤ max_sev return name; elif there's a next handler, return next.handle(sev); else "unhandled".`],
sol:R`class Handler:
    def __init__(self, name, max_sev):
        self.name, self.max_sev, self.next = name, max_sev, None

    def set_next(self, h):
        self.next = h
        return h

    def handle(self, sev):
        if sev <= self.max_sev:
            return self.name
        return self.next.handle(sev) if self.next else "unhandled"`,
why:`Web middleware (auth → rate limit → logging → handler), logging handlers and event bubbling in the DOM are chains of responsibility: each link handles or passes on.`,
w:["One function with the whole escalation policy hard-coded is hard to reorder.","Each handler knows only its limit and its successor.",["Handle it if within your limit","Otherwise delegate to next","End of chain → unhandled"],"set_next returning h (not self) is what lets you chain the calls left to right."]});

// ---------- lld.concurrency ----------
P({id:"ld14",tp:"lld",c:"lld.concurrency",t:"Optimistic locking with versions",d:"M",pr:1,p:`Two users edit the same stock count at once. Instead of locking, each read returns the value and a version; a write succeeds only if the version is unchanged (compare-and-set), then bumps it. Write <code>Store</code> with <code>read(key) → (value, version)</code> (missing keys are (0, 0)) and <code>write(key, value, expected_version) → bool</code>.`,
sig:"Store()",st:R`class Store:
    def __init__(self):
        pass`,
setup:R`def race():
    s = Store()
    s.write("stock", 10, 0)
    v1, ver1 = s.read("stock")
    v2, ver2 = s.read("stock")
    a = s.write("stock", v1 - 3, ver1)
    b = s.write("stock", v2 - 4, ver2)
    v3, ver3 = s.read("stock")
    c = s.write("stock", v3 - 4, ver3)
    return a, b, c, s.read("stock")`,
T:[["race()","(True, False, True, (3, 3))"],["Store().read('x')","(0, 0)"],["(lambda s: (s.write('k', 1, 5), s.read('k'))[1])(Store())","(0, 0)"]],
h:[`Keep key → (value, version). write checks the stored version equals expected_version.`],
sol:R`class Store:
    def __init__(self):
        self.d = {}

    def read(self, key):
        return self.d.get(key, (0, 0))

    def write(self, key, value, expected_version):
        _, ver = self.read(key)
        if ver != expected_version:
            return False
        self.d[key] = (value, ver + 1)
        return True`,
why:`The second writer's update would have silently overwritten the first (a lost update, stock 6 instead of 3). With versions it fails, re-reads and retries. Databases (UPDATE ... WHERE version = ?), DynamoDB conditional writes and HTTP ETags with If-Match use the same idea.`,
w:["Last write wins loses updates; locking everything hurts throughput.","Detect conflicts at write time and retry.",["Store value with a version","write only if the version matches, then version + 1","Caller re-reads and retries on False"],"In a real multi-threaded store, the check and update must themselves be atomic (one lock or one atomic instruction)."]});

// ---------- lld.parking ----------
P({id:"ld15",tp:"lld",c:"lld.parking",t:"Parking lot with spot sizes",d:"M",pr:1,p:`Write <code>ParkingLot(spots)</code> where <code>spots</code> maps spot id → size ("S", "M" or "L"). <code>park(plate, size, now)</code> puts the vehicle in the <b>smallest</b> free spot that fits (S fits in S/M/L, M in M/L, L in L), lowest id first among equals, and returns the spot id or None. <code>leave(plate, now)</code> frees the spot and returns the fee: 2 per started hour (minimum 1 hour); times are in minutes. Unknown plate → None.`,
sig:"ParkingLot(spots)",st:R`class ParkingLot:
    def __init__(self, spots):
        pass

    def park(self, plate, size, now):
        pass

    def leave(self, plate, now):
        pass`,
setup:R`def scenario():
    lot = ParkingLot({1: "L", 2: "S", 3: "M", 4: "S"})
    out = [lot.park("car1", "S", 0), lot.park("van", "M", 0), lot.park("car2", "S", 10), lot.park("car3", "S", 20)]
    out.append(lot.park("truck", "L", 30))
    out.append(lot.leave("car1", 61))
    out.append(lot.park("truck", "L", 70))
    out.append(lot.leave("nobody", 80))
    out.append(lot.leave("van", 30))
    return out`,
T:[["scenario()","[2, 3, 4, 1, None, 4, None, None, 2]"],["ParkingLot({}).park('a', 'S', 0)","None"],["(lambda L: (L.park('x', 'M', 0), L.leave('x', 180))[1])(ParkingLot({7: 'M'}))","6"]],
h:[`Rank sizes S=0, M=1, L=2. Candidate spots: free and rank ≥ the vehicle's rank; pick min by (rank, id).`,`Fee: hours = max(1, ceil(minutes / 60)).`],
sol:R`class ParkingLot:
    RANK = {"S": 0, "M": 1, "L": 2}

    def __init__(self, spots):
        self.spots = spots
        self.taken = {}
        self.where = {}

    def park(self, plate, size, now):
        free = [s for s in self.spots
                if s not in self.taken and self.RANK[self.spots[s]] >= self.RANK[size]]
        if not free:
            return None
        spot = min(free, key=lambda s: (self.RANK[self.spots[s]], s))
        self.taken[spot] = plate
        self.where[plate] = (spot, now)
        return spot

    def leave(self, plate, now):
        if plate not in self.where:
            return None
        spot, start = self.where.pop(plate)
        del self.taken[spot]
        hours = max(1, -(-(now - start) // 60))
        return 2 * hours`,
why:`The classic LLD interview: the interviewer cares about clean responsibilities (lot, spots, tickets, pricing) and extensibility (new sizes, new pricing) more than the algorithm. Here pricing could become a Strategy.`,
w:["Putting a small car in the first free spot wastes large spots on small cars.","Best fit: smallest spot that fits.",["Rank sizes; filter free spots that fit","Choose min by (size rank, id); record plate → (spot, time)","leave: free the spot, charge per started hour"],"-(-x // 60) is ceiling division without floats."]});

// ---------- lld.library ----------
P({id:"ld16",tp:"lld",c:"lld.library",t:"Library loans with limits and fines",d:"M",pr:1,p:`Write <code>Library</code> with <code>add(isbn, copies)</code>, <code>borrow(member, isbn, day)</code> and <code>give_back(member, isbn, day)</code>. borrow returns "ok", "unavailable" (no copies left) or "limit" (member already has 3 books). Loans last 14 days; give_back returns the fine: 0.5 per day late (0 if on time), or None if the member doesn't have that book.`,
sig:"Library()",st:R`class Library:
    def __init__(self):
        pass`,
setup:R`def scenario():
    lib = Library()
    lib.add("A", 1); lib.add("B", 5)
    out = [lib.borrow("ann", "A", 0), lib.borrow("bob", "A", 1)]
    out += [lib.borrow("ann", "B", 0), lib.borrow("ann", "B", 0), lib.borrow("ann", "B", 0)]
    out.append(lib.give_back("ann", "A", 20))
    out.append(lib.borrow("bob", "A", 21))
    out.append(lib.give_back("ann", "B", 10))
    out.append(lib.give_back("ann", "Z", 10))
    return out`,
T:[["scenario()","['ok', 'unavailable', 'ok', 'ok', 'limit', 3.0, 'ok', 0, None]"],["Library().borrow('x', 'nope', 0)","'unavailable'"],["(lambda L: (L.add('Q', 1), L.borrow('m', 'Q', 0), L.give_back('m', 'Q', 14))[2])(Library())","0"]],
h:[`available: isbn → copies left. loans: member → list of (isbn, day).`,`Check the limit before availability, as the tests expect "limit" for a member at 3 books.`],
sol:R`class Library:
    def __init__(self):
        self.available = {}
        self.loans = {}

    def add(self, isbn, copies):
        self.available[isbn] = self.available.get(isbn, 0) + copies

    def borrow(self, member, isbn, day):
        mine = self.loans.setdefault(member, [])
        if len(mine) >= 3:
            return "limit"
        if self.available.get(isbn, 0) == 0:
            return "unavailable"
        self.available[isbn] -= 1
        mine.append((isbn, day))
        return "ok"

    def give_back(self, member, isbn, day):
        for i, (b, start) in enumerate(self.loans.get(member, [])):
            if b == isbn:
                del self.loans[member][i]
                self.available[isbn] += 1
                return max(0, day - start - 14) * 0.5
        return None`,
why:`Interviewers want to see the entities (Book vs BookCopy, Member, Loan), the rules in one place, and edge cases (limits, late returns, returning a book you don't have).`,
w:["Tracking only a boolean 'borrowed' per book can't handle several copies.","Count copies; record loans per member with the start day.",["available[isbn] counts copies","borrow checks the member limit, then availability","give_back finds the loan, frees the copy, computes the fine"],"A real design separates Book (the title) from BookItem (a physical copy with a barcode)."]});

// ---------- lld.vending ----------
P({id:"ld17",tp:"lld",c:"lld.vending",t:"Vending machine with change",d:"H",pr:1,p:`Write <code>Vending(items, coins)</code>: <code>items</code> maps code → [price, stock]; <code>coins</code> maps coin value → count held for change. <code>insert(coin)</code> adds to the current balance (and to the machine's coins). <code>select(code)</code> returns <code>("ok", change_list)</code> with change as a list of coins (largest first), or <code>("error", reason)</code> with reason "unknown", "sold out", "insufficient" or "no change" (the sale is cancelled but the balance stays). <code>cancel()</code> returns the inserted balance as coins and resets.`,
sig:"Vending(items, coins)",st:R`class Vending:
    def __init__(self, items, coins):
        pass`,
setup:R`def scenario():
    v = Vending({"A1": [65, 2], "B2": [100, 0]}, {25: 1, 10: 0, 5: 1})
    out = [v.select("A1")]
    v.insert(100)
    out.append(v.select("B2"))
    out.append(v.select("Z9"))
    out.append(v.select("A1"))
    out.append(v.cancel())
    v.insert(50); v.insert(10); v.insert(5)
    out.append(v.select("A1"))
    out.append(v.items["A1"][1])
    return out`,
T:[["scenario()","[('error', 'insufficient'), ('error', 'sold out'), ('error', 'unknown'), ('error', 'no change'), [100], ('ok', []), 1]"],["(lambda v: (v.insert(50), v.select('C'))[1])(Vending({'C': [30, 1]}, {10: 2}))","('ok', [10, 10])"],["(lambda v: (v.insert(25), v.insert(25), v.select('C'))[2])(Vending({'C': [50, 1]}, {}))","('ok', [])"],["(lambda v: (v.insert(10), v.cancel())[1])(Vending({}, {}))","[10]"]],
h:[`Make change greedily from the largest coin, using only coins you have; if you can't reach exactly the amount, it's "no change" (put the coins back).`,`In the test, change for 35 needs 25 + 10 or 25 + 5 + 5, but the machine only has one 25 and one 5.`],
sol:R`class Vending:
    def __init__(self, items, coins):
        self.items = {k: list(v) for k, v in items.items()}
        self.coins = dict(coins)
        self.balance = 0

    def insert(self, coin):
        self.balance += coin
        self.coins[coin] = self.coins.get(coin, 0) + 1

    def _change(self, amount):
        out = []
        for c in sorted(self.coins, reverse=True):
            while amount >= c and self.coins[c] > 0:
                self.coins[c] -= 1
                amount -= c
                out.append(c)
        if amount:
            for c in out:
                self.coins[c] += 1
            return None
        return out

    def select(self, code):
        if code not in self.items:
            return ("error", "unknown")
        price, stock = self.items[code]
        if stock == 0:
            return ("error", "sold out")
        if self.balance < price:
            return ("error", "insufficient")
        change = self._change(self.balance - price)
        if change is None:
            return ("error", "no change")
        self.items[code][1] -= 1
        self.balance = 0
        return ("ok", change)

    def cancel(self):
        change = self._change(self.balance) or []
        self.balance = 0
        return change`,
why:`The interesting parts are the states (idle, has money, dispensing) and failure handling: never take money without giving the product or the change back. Greedy change works for standard coin systems but not all; a DP handles any system.`,
w:["Forgetting change availability sells items the machine can't make change for.","Validate in order, compute change before committing the sale.",["unknown → sold out → insufficient","Try to make change from held coins; roll back if impossible","Commit: stock − 1, balance 0"],"Inserted coins become available as change immediately, and cancel must hand back the customer's money."]});

// ---------- lld.locker ----------
P({id:"ld18",tp:"lld",c:"lld.locker",t:"Package lockers with pickup codes",d:"M",pr:2,p:`Write <code>Lockers(sizes)</code> (locker id → size "S"/"M"/"L"). <code>deposit(pkg_size, now)</code> puts a package in the smallest free locker that fits (lowest id among equals) and returns a pickup code: the string <code>"C"</code> + locker id + <code>"-"</code> + a counter starting at 1; or None if none fits. <code>pickup(code, now)</code> returns the locker id and frees it, or "expired" if more than 72 hours (now is in hours) have passed (the locker stays occupied for staff to clear), or "invalid".`,
sig:"Lockers(sizes)",st:R`class Lockers:
    def __init__(self, sizes):
        pass`,
setup:R`def scenario():
    L = Lockers({1: "S", 2: "L", 3: "M"})
    a = L.deposit("S", 0); b = L.deposit("M", 0); c = L.deposit("M", 1); d = L.deposit("S", 2)
    return [a, b, c, d, L.pickup(a, 5), L.pickup(a, 6), L.pickup(b, 80), L.deposit("S", 81), L.pickup("bogus", 1)]`,
T:[["scenario()","['C1-1', 'C3-2', 'C2-3', None, 1, 'invalid', 'expired', 'C1-4', 'invalid']"],["Lockers({}).deposit('S', 0)","None"],["(lambda L: L.pickup(L.deposit('L', 0), 72))(Lockers({9: 'L'}))","9"]],
h:[`codes: code → (locker, deposit time). Remove the code when picked up.`],
sol:R`class Lockers:
    RANK = {"S": 0, "M": 1, "L": 2}

    def __init__(self, sizes):
        self.sizes, self.used, self.codes, self.n = sizes, set(), {}, 0

    def deposit(self, pkg_size, now):
        fit = [i for i in self.sizes if i not in self.used and self.RANK[self.sizes[i]] >= self.RANK[pkg_size]]
        if not fit:
            return None
        i = min(fit, key=lambda i: (self.RANK[self.sizes[i]], i))
        self.used.add(i)
        self.n += 1
        code = f"C{i}-{self.n}"
        self.codes[code] = (i, now)
        return code

    def pickup(self, code, now):
        if code not in self.codes:
            return "invalid"
        i, t = self.codes[code]
        if now - t > 72:
            return "expired"
        del self.codes[code]
        self.used.discard(i)
        return i`,
why:`Real systems use random, unguessable codes (not counters) and notify customers; the design question is mostly about allocation, expiry and what happens to expired packages.`,
w:["First-free allocation puts small parcels in big lockers.","Best fit plus a code table.",["Pick the smallest free fitting locker","Issue a code mapped to (locker, time)","pickup: invalid / expired / free and return"],"A used code must stop working: delete it on pickup."]});

// ---------- lld.elevator ----------
P({id:"ld19",tp:"lld",c:"lld.elevator",t:"Elevator scheduling (SCAN)",d:"M",pr:1,p:`An elevator at floor <code>start</code> moving in <code>direction</code> ("up" or "down") serves requested floors using the SCAN (elevator) algorithm: serve every request ahead in the current direction in order, then reverse and serve the rest. Return the order floors are visited (each requested floor once; a request at the current floor is served first).`,
sig:"scan(start, direction, requests)",
T:[["scan(5, 'up', [2, 9, 6, 1, 7])","[6, 7, 9, 2, 1]"],["scan(5, 'down', [2, 9, 6, 1, 7])","[2, 1, 6, 7, 9]"],["scan(3, 'up', [3, 1])","[3, 1]"],["scan(0, 'up', [])","[]"]],
h:[`Split requests into those at or above start and those below. Up: above ascending, then below descending. Down: the mirror image.`],
sol:R`def scan(start, direction, requests):
    reqs = sorted(set(requests))
    same = [f for f in reqs if f == start]
    up = [f for f in reqs if f > start]
    down = [f for f in reqs if f < start][::-1]
    return same + (up + down if direction == "up" else down + up)`,
why:`Serving the nearest request first (like SSTF) can starve far floors; SCAN bounds waiting time. Disk schedulers used the same algorithm for the disk head.`,
w:["Nearest-first can bounce around and starve the top floor.","Sweep one way, then the other.",["Deduplicate and sort","Floors ahead in the direction, in order","Then the rest, in reverse order"],"A full design adds multiple cars, a dispatcher, door states and capacity."]});

// ---------- lld.snake ----------
P({id:"ld20",tp:"lld",c:"lld.snake",t:"Play Snakes and Ladders",d:"M",pr:1,p:`Simulate a game on squares 1–100. Players start at 0 and take turns in order with the given dice <code>rolls</code>. Move forward by the roll; overshooting 100 means you stay put. Landing on a snake's head or a ladder's foot (both in <code>jumps</code>: start → end) moves you to its end. The first to land exactly on 100 wins. Return <code>(winner_index, positions)</code>, or <code>(None, positions)</code> if rolls run out.`,
sig:"play(n_players, jumps, rolls)",
T:[["play(2, {3: 22, 25: 5, 99: 10}, [3, 4, 6])","(None, [28, 4])"],["play(1, {}, [50, 49, 1])","(0, [100])"],["play(1, {}, [98, 5, 2])","(0, [100])"],["play(2, {1: 100}, [2, 1])","(1, [2, 100])"]],
h:[`Keep a list of positions and an index for whose turn it is.`],
sol:R`def play(n_players, jumps, rolls):
    pos = [0] * n_players
    for i, r in enumerate(rolls):
        p = i % n_players
        if pos[p] + r <= 100:
            pos[p] = jumps.get(pos[p] + r, pos[p] + r)
        if pos[p] == 100:
            return p, pos
    return None, pos`,
why:`A good LLD answer separates Board (size, jumps), Dice (injectable for tests, as here), Player and Game (turn order, rules). Injecting the rolls makes the game deterministic and testable.`,
w:["Calling random inside the game makes tests impossible.","Inject the dice rolls.",["Player p = turn index mod n","Move if not overshooting; apply jumps","Exactly 100 → that player wins"],"First test: player 0 rolls 3 → ladder to 22, then 6 → 28; player 1 rolls 4."]});

// ---------- lld.tictactoe ----------
P({id:"ld21",tp:"lld",c:"lld.tictactoe",t:"Tic-tac-toe with O(1) win checks",d:"M",pr:1,p:`Write <code>TicTacToe(n)</code> with <code>move(row, col, player)</code> (player 1 or 2) returning the winner (1 or 2) after the move, or 0. Don't scan the board after each move: keep counters per row, column and diagonal so each move is O(1). Assume moves are valid.`,
sig:"TicTacToe(n)",st:R`class TicTacToe:
    def __init__(self, n):
        pass

    def move(self, row, col, player):
        pass`,
setup:R`def game(n, moves):
    t = TicTacToe(n)
    return [t.move(r, c, p) for r, c, p in moves]`,
T:[["game(3, [(0, 0, 1), (0, 2, 2), (2, 2, 1), (1, 1, 2), (2, 0, 1), (1, 0, 2), (2, 1, 1)])","[0, 0, 0, 0, 0, 0, 1]"],["game(3, [(0, 2, 2), (0, 0, 1), (1, 1, 2), (0, 1, 1), (2, 0, 2)])","[0, 0, 0, 0, 2]"],["game(1, [(0, 0, 2)])","[2]"],["game(2, [(0, 0, 1), (1, 1, 2), (1, 0, 1)])","[0, 0, 1]"]],
h:[`Player 1 adds +1, player 2 adds −1 to rows[r], cols[c], and the diagonals if on them. A counter reaching ±n is a win.`],
sol:R`class TicTacToe:
    def __init__(self, n):
        self.n = n
        self.rows, self.cols = [0] * n, [0] * n
        self.diag = self.anti = 0

    def move(self, row, col, player):
        d = 1 if player == 1 else -1
        self.rows[row] += d
        self.cols[col] += d
        if row == col:
            self.diag += d
        if row + col == self.n - 1:
            self.anti += d
        if self.n in (abs(self.rows[row]), abs(self.cols[col]), abs(self.diag), abs(self.anti)):
            return player
        return 0`,
why:`The board representation choice turns an O(n²) check into O(1). Interviewers then ask how you'd extend it: bigger boards, k-in-a-row, an AI player (minimax).`,
w:["Scanning all rows, columns and diagonals after every move is O(n²).","Running sums: +1 for player 1, −1 for player 2.",["Update the row, column and any diagonal the move is on","|sum| = n means one player filled the line","Return the player, else 0"],"A cell can be on both diagonals (the centre of an odd board)."]});

P({id:"ld22",tp:"lld",c:"lld.tictactoe",t:"Connect Four: drop and check",d:"M",pr:2,p:`Write <code>connect4(moves, rows=6, cols=7)</code>: players alternate (1 first) dropping into the given column indexes; a piece falls to the lowest empty row. Return the winner (1 or 2) as soon as someone gets 4 in a row horizontally, vertically or diagonally, -1 if a move is into a full column, or 0 if the moves run out.`,
sig:"connect4(moves, rows=6, cols=7)",
T:[["connect4([0, 1, 0, 1, 0, 1, 0])","1"],["connect4([0, 0, 1, 1, 2, 2, 6, 3])","0"],["connect4([0, 1, 1, 2, 2, 3, 2, 3, 3, 6, 3])","1"],["connect4([0, 0, 0, 0, 0, 0, 0])","-1"],["connect4([0, 1, 0, 2, 0, 3, 6, 4])","2"]],
h:[`Track the height of each column. After placing at (r, c), count matching pieces in both directions along each of 4 lines through it.`],
sol:R`def connect4(moves, rows=6, cols=7):
    grid = [[0] * cols for _ in range(rows)]
    height = [0] * cols
    for i, c in enumerate(moves):
        p = 1 if i % 2 == 0 else 2
        if height[c] == rows:
            return -1
        r = height[c]
        grid[r][c] = p
        height[c] += 1
        for dr, dc in ((0, 1), (1, 0), (1, 1), (1, -1)):
            count = 1
            for s in (1, -1):
                rr, cc = r + dr * s, c + dc * s
                while 0 <= rr < rows and 0 <= cc < cols and grid[rr][cc] == p:
                    count += 1
                    rr, cc = rr + dr * s, cc + dc * s
            if count >= 4:
                return p
    return 0`,
why:`Checking only the lines through the last move is much faster than scanning the whole board, the same insight as the O(1) tic-tac-toe check.`,
w:["Scanning the whole board after every move works but repeats work.","Only the last move can create a new four.",["Drop: row = height[c], then height += 1","For 4 directions, count both ways from the new piece","≥ 4 → winner"],"Count the new piece once (start at 1), then extend in each direction."]});

// ---------- lld.splitwise ----------
P({id:"ld23",tp:"lld",c:"lld.splitwise",t:"Settle up with fewest payments",d:"H",pr:1,p:`Expenses are <code>(payer, amount, participants)</code>: the amount is split equally among participants (the payer may or may not be one). Write <code>settle(expenses)</code> returning a list of payments <code>(from, to, amount)</code> that settles everyone. Use the greedy method: repeatedly match the biggest debtor with the biggest creditor, paying the smaller of the two amounts. Round amounts to 2 decimals, ignore balances under 0.01, and break ties by name.`,
sig:"settle(expenses)",
T:[["settle([('ann', 30, ['ann', 'bob', 'cy'])])","[('bob', 'ann', 10.0), ('cy', 'ann', 10.0)]"],["settle([('ann', 20, ['ann', 'bob']), ('bob', 20, ['ann', 'bob'])])","[]"],["settle([('ann', 90, ['ann', 'bob', 'cy']), ('bob', 30, ['bob', 'cy'])])","[('cy', 'ann', 45.0), ('bob', 'ann', 15.0)]"],["settle([])","[]"]],
h:[`Net balance per person: +amount for the payer, −share for each participant.`,`Then loop: pick max creditor and max debtor (sort by amount, then name), transfer min(credit, debt).`],
sol:R`def settle(expenses):
    bal = {}
    for payer, amount, people in expenses:
        bal[payer] = bal.get(payer, 0) + amount
        share = amount / len(people)
        for p in people:
            bal[p] = bal.get(p, 0) - share
    out = []
    while True:
        cred = sorted((p for p in bal if bal[p] > 0.005), key=lambda p: (-bal[p], p))
        debt = sorted((p for p in bal if bal[p] < -0.005), key=lambda p: (bal[p], p))
        if not cred or not debt:
            return out
        c, d = cred[0], debt[0]
        x = round(min(bal[c], -bal[d]), 2)
        out.append((d, c, x))
        bal[c] -= x
        bal[d] += x`,
why:`Only net balances matter: who paid for what is irrelevant once you know each person's net. Greedy gives at most n − 1 payments; the true minimum is NP-hard in general.`,
w:["Paying back each expense separately creates many tiny transfers.","Net everyone out, then match creditors with debtors.",["Compute net balance per person","Biggest debtor pays biggest creditor min(debt, credit)","Repeat until all balances are ~0"],"Use integer cents in real money code to avoid float drift."]});

// ---------- lld.movie ----------
P({id:"ld24",tp:"lld",c:"lld.movie",t:"Seat holds that expire",d:"H",pr:1,p:`Booking sites hold seats for a few minutes during checkout. Write <code>Show(seats, hold_minutes=10)</code> with <code>hold(user, seat_list, now)</code> → True if <b>all</b> seats are free (none booked, none held by someone else with an unexpired hold) and then holds them, else False (holding nothing); <code>confirm(user, now)</code> → the sorted list of seats booked (the user's unexpired holds become bookings), and <code>available(now)</code> → sorted free seats.`,
sig:"Show(seats, hold_minutes=10)",st:R`class Show:
    def __init__(self, seats, hold_minutes=10):
        pass`,
setup:R`def scenario():
    s = Show(["A1", "A2", "A3", "A4"])
    out = [s.hold("ann", ["A1", "A2"], 0), s.hold("bob", ["A2", "A3"], 1), s.hold("bob", ["A3"], 2)]
    out.append(s.available(5))
    out.append(s.confirm("ann", 9))
    out.append(s.confirm("bob", 13))
    out.append(s.hold("cy", ["A3", "A4"], 13))
    out.append(s.available(13))
    out.append(s.hold("dan", ["A1"], 50))
    return out`,
T:[["scenario()","[True, False, True, ['A4'], ['A1', 'A2'], [], True, [], False]"],["Show(['X']).available(0)","['X']"],["(lambda s: (s.hold('u', ['X'], 0), s.hold('v', ['X'], 10), s.available(10))[1:])(Show(['X']))","(True, [])"]],
h:[`booked: seat → user. holds: seat → (user, expires_at). A hold is live if now &lt; expires_at.`,`hold must check every seat before changing anything (all or nothing).`],
sol:R`class Show:
    def __init__(self, seats, hold_minutes=10):
        self.seats, self.mins = list(seats), hold_minutes
        self.booked, self.holds = {}, {}

    def _free(self, seat, user, now):
        if seat in self.booked:
            return False
        h = self.holds.get(seat)
        return h is None or h[0] == user or now >= h[1]

    def hold(self, user, seat_list, now):
        if not all(self._free(s, user, now) for s in seat_list):
            return False
        for s in seat_list:
            self.holds[s] = (user, now + self.mins)
        return True

    def confirm(self, user, now):
        mine = [s for s, (u, exp) in self.holds.items() if u == user and now < exp]
        for s in mine:
            self.booked[s] = user
            del self.holds[s]
        return sorted(mine)

    def available(self, now):
        return sorted(s for s in self.seats if self._free(s, None, now))`,
why:`Holds stop two people paying for the same seat while letting abandoned checkouts release seats automatically. At scale the same logic lives in Redis with TTLs or a database row with an expiry and a unique constraint.`,
w:["Booking only at payment lets two users pay for one seat.","Temporary holds with expiry, all-or-nothing.",["A seat is free if not booked and not live-held by someone else","hold checks all seats first, then holds them","confirm turns live holds into bookings"],"bob's hold on A3 expired at minute 12, so his confirm at 13 books nothing and cy can take it."]});

// ---------- lld.ratelimiter ----------
P({id:"ld25",tp:"lld",c:"lld.ratelimiter",t:"Token bucket rate limiter",d:"M",pr:1,p:`Write <code>TokenBucket(capacity, rate)</code>: the bucket starts full, refills at <code>rate</code> tokens per second up to <code>capacity</code>, and <code>allow(now)</code> (seconds, non-decreasing) spends one token and returns True, or returns False if less than one token is available.`,
sig:"TokenBucket(capacity, rate)",st:R`class TokenBucket:
    def __init__(self, capacity, rate):
        pass

    def allow(self, now):
        pass`,
setup:R`def run(cap, rate, times):
    b = TokenBucket(cap, rate)
    return [b.allow(t) for t in times]`,
T:[["run(3, 1, [0, 0, 0, 0])","[True, True, True, False]"],["run(3, 1, [0, 0, 0, 0, 1, 1, 5, 5, 5, 5])","[True, True, True, False, True, False, True, True, True, False]"],["run(1, 0.5, [0, 1, 2, 3, 4])","[True, False, True, False, True]"]],
h:[`Refill lazily: on each call add (now − last) × rate tokens, cap at capacity, update last.`],
sol:R`class TokenBucket:
    def __init__(self, capacity, rate):
        self.capacity, self.rate = capacity, rate
        self.tokens, self.last = capacity, None

    def allow(self, now):
        if self.last is not None:
            self.tokens = min(self.capacity, self.tokens + (now - self.last) * self.rate)
        self.last = now
        if self.tokens >= 1:
            self.tokens -= 1
            return True
        return False`,
why:`Token buckets allow short bursts (up to capacity) while enforcing an average rate, which suits real traffic. Lazy refill means no background timer.`,
w:["A timer thread adding tokens every second is wasteful and imprecise.","Compute the refill from elapsed time on each request.",["tokens += elapsed × rate, capped","Spend one if ≥ 1","Else reject"],"After 4 idle seconds the bucket is full again (capped at 3), not 4 tokens."]});

// ---------- lld.logger ----------
P({id:"ld26",tp:"lld",c:"lld.logger",t:"A logging framework",d:"M",pr:2,p:`Write <code>Logger(name, level)</code> with levels DEBUG &lt; INFO &lt; WARNING &lt; ERROR. <code>add_handler(h)</code> attaches a handler (any object with <code>emit(line)</code>); <code>log(level, msg)</code> sends <code>"[LEVEL] name: msg"</code> to every handler if level ≥ the logger's level. Add shortcuts <code>info(msg)</code> and <code>error(msg)</code>, and <code>set_level(level)</code>.`,
sig:"Logger(name, level)",st:R`class Logger:
    def __init__(self, name, level):
        pass`,
setup:R`class ListHandler:
    def __init__(self):
        self.lines = []
    def emit(self, line):
        self.lines.append(line)
def scenario():
    a, b = ListHandler(), ListHandler()
    log = Logger("app", "INFO")
    log.add_handler(a)
    log.log("DEBUG", "hidden")
    log.info("started")
    log.add_handler(b)
    log.error("boom")
    log.set_level("ERROR")
    log.info("quiet")
    return a.lines, b.lines`,
T:[["scenario()","(['[INFO] app: started', '[ERROR] app: boom'], ['[ERROR] app: boom'])"],["(lambda h, L: (L.add_handler(h), L.log('WARNING', 'w'), h.lines)[2])(ListHandler(), Logger('x', 'DEBUG'))","['[WARNING] x: w']"],["(lambda h, L: (L.add_handler(h), L.info('i'), h.lines)[2])(ListHandler(), Logger('x', 'ERROR'))","[]"]],
h:[`Map level names to numbers to compare them.`],
sol:R`class Logger:
    LEVELS = {"DEBUG": 10, "INFO": 20, "WARNING": 30, "ERROR": 40}

    def __init__(self, name, level):
        self.name, self.level, self.handlers = name, level, []

    def add_handler(self, h):
        self.handlers.append(h)

    def set_level(self, level):
        self.level = level

    def log(self, level, msg):
        if self.LEVELS[level] >= self.LEVELS[self.level]:
            line = f"[{level}] {self.name}: {msg}"
            for h in self.handlers:
                h.emit(line)

    def info(self, msg):
        self.log("INFO", msg)

    def error(self, msg):
        self.log("ERROR", msg)`,
why:`Python's logging module has exactly these pieces: loggers with levels, handlers (console, file, network) and formatters. Separating "what to log" from "where it goes" is the key design point.`,
w:["print statements everywhere can't be filtered or redirected.","Loggers filter by level; handlers decide the destination.",["Level names → numbers","log filters, formats once, sends to every handler","Shortcuts call log"],"Format the line once, not once per handler."]});

// ---------- lld.atm ----------
P({id:"ld27",tp:"lld",c:"lld.atm",t:"ATM cash dispensing",d:"M",pr:1,p:`An ATM holds a limited number of each note. Write <code>dispense(amount, notes)</code>: <code>notes</code> maps note value → count. Return a dict value → count that makes the amount exactly with the <b>fewest notes</b>, or None if it can't be made. Don't modify <code>notes</code>. Careful: "take the biggest note first" fails here. For 380 from {100: 5, 50: 2, 20: 10}, greedy takes 3 × 100 and 1 × 50, then can't make the last 30.`,
sig:"dispense(amount, notes)",
T:[["dispense(380, {100: 5, 50: 2, 20: 10})","{100: 3, 20: 4}"],["dispense(30, {50: 1, 20: 1})","None"],["dispense(400, {100: 2, 50: 4})","{100: 2, 50: 4}"],["dispense(0, {20: 1})","{}"],["dispense(60, {50: 1, 20: 3})","{20: 3}"],["dispense(250, {100: 2, 50: 1})","{100: 2, 50: 1}"]],
h:[`Build up the reachable amounts one note type at a time: for each amount you can already make, try adding 0, 1, …, count of the next note.`,`Keep, for each reachable amount, the combination with the fewest notes.`],
sol:R`def dispense(amount, notes):
    best = {0: {}}
    for note in sorted(notes, reverse=True):
        new = {}
        for made, combo in best.items():
            for k in range(notes[note] + 1):
                total = made + k * note
                if total > amount:
                    break
                c = dict(combo)
                if k:
                    c[note] = k
                if total not in new or sum(c.values()) < sum(new[total].values()):
                    new[total] = c
        best = new
    return best.get(amount)`,
why:`Greedy works for "nice" note systems with unlimited notes, but limited stock breaks it, as the 380 example shows. Bounded dynamic programming over amounts finds the exact answer. Real ATMs also prefer keeping a mix of notes, which changes the objective.`,
w:["Greedy (largest first) is fast but gets stuck: 380 → 100 × 3, 50, then 30 is impossible.","Dynamic programming over reachable amounts, one note type at a time.",["best maps amount → fewest-notes combination so far","For each note type, extend every reachable amount by 0…count notes","Answer: best[amount] or None"],"Cap amounts at the target, or the table grows needlessly."]});

// ---------- lld.notify ----------
P({id:"ld28",tp:"lld",c:"lld.notify",t:"Notifications with preferences and limits",d:"M",pr:2,p:`Write <code>notify(users, events, max_per_user=2)</code>. <code>users</code> maps user → set of channels they accept ("email", "sms", "push"). Each event is <code>(user, channel, template, data)</code>; the template uses <code>{name}</code>-style fields filled from data. Send it if the user accepts that channel and has received fewer than max_per_user messages so far. Return a list of <code>(user, channel, text)</code> sent.`,
sig:"notify(users, events, max_per_user=2)",
setup:R`U = {"ann": {"email", "push"}, "bob": {"sms"}}
E = [("ann", "email", "Hi {who}, order {id} shipped", {"who": "Ann", "id": 7}),
     ("ann", "sms", "code {c}", {"c": 1}),
     ("bob", "sms", "code {c}", {"c": 42}),
     ("ann", "push", "Sale!", {}),
     ("ann", "email", "Another", {}),
     ("zed", "email", "x", {})]`,
T:[["notify(U, E)","[('ann', 'email', 'Hi Ann, order 7 shipped'), ('bob', 'sms', 'code 42'), ('ann', 'push', 'Sale!')]"],["len(notify(U, E, max_per_user=10))","4"],["notify({}, [])","[]"]],
h:[`<code>template.format(**data)</code> fills the fields. Count sends per user in a dict.`],
sol:R`def notify(users, events, max_per_user=2):
    sent, count = [], {}
    for user, channel, template, data in events:
        if channel not in users.get(user, set()):
            continue
        if count.get(user, 0) >= max_per_user:
            continue
        sent.append((user, channel, template.format(**data)))
        count[user] = count.get(user, 0) + 1
    return sent`,
why:`A real notification service adds per-channel providers behind one interface (Strategy/Adapter), a queue with retries, quiet hours and deduplication; the rules here (preferences, rate limits, templates) are the core.`,
w:["Sending everything spams users and ignores opt-outs (often illegal).","Check preferences and limits before rendering.",["Skip channels the user didn't opt into","Skip if the user hit the cap","Render the template, record the send"],"Unknown users accept nothing."]});

// ---------- lld.lru ----------
P({id:"ld29",tp:"lld",c:"lld.lru",t:"LFU cache",d:"H",pr:2,p:`A least-frequently-used cache evicts the key used the fewest times; ties go to the least recently used among them. Write <code>LFUCache(capacity)</code> with <code>get(key)</code> (value or -1; counts as a use) and <code>put(key, value)</code> (insert or update; counts as a use). Aim for O(1) per operation. (LeetCode 460.)`,
sig:"LFUCache(capacity)",st:R`class LFUCache:
    def __init__(self, capacity):
        pass

    def get(self, key):
        pass

    def put(self, key, value):
        pass`,
setup:R`def ops(cap, calls):
    c, out = LFUCache(cap), []
    for call in calls:
        out.append(c.get(call[1]) if call[0] == "get" else c.put(call[1], call[2]))
    return out`,
T:[["ops(2, [('put', 1, 1), ('put', 2, 2), ('get', 1), ('put', 3, 3), ('get', 2), ('get', 3), ('put', 4, 4), ('get', 1), ('get', 3), ('get', 4)])","[None, None, 1, None, -1, 3, None, -1, 3, 4]"],["ops(0, [('put', 1, 1), ('get', 1)])","[None, -1]"],["ops(1, [('put', 1, 1), ('put', 1, 5), ('get', 1)])","[None, None, 5]"]],
h:[`Keep key → (value, freq), and freq → OrderedDict of keys (recency order), plus the current minimum frequency.`],
sol:R`from collections import defaultdict, OrderedDict
class LFUCache:
    def __init__(self, capacity):
        self.cap, self.vals, self.freq = capacity, {}, {}
        self.groups = defaultdict(OrderedDict)
        self.minf = 0

    def _touch(self, key):
        f = self.freq[key]
        del self.groups[f][key]
        if not self.groups[f] and self.minf == f:
            self.minf += 1
        self.freq[key] = f + 1
        self.groups[f + 1][key] = None

    def get(self, key):
        if key not in self.vals:
            return -1
        self._touch(key)
        return self.vals[key]

    def put(self, key, value):
        if self.cap == 0:
            return None
        if key in self.vals:
            self.vals[key] = value
            self._touch(key)
            return None
        if len(self.vals) == self.cap:
            old, _ = self.groups[self.minf].popitem(last=False)
            del self.vals[old], self.freq[old]
        self.vals[key], self.freq[key] = value, 1
        self.groups[1][key] = None
        self.minf = 1
        return None`,
why:`LFU keeps popular items even if they weren't used in the last few seconds, which suits skewed workloads; its weakness is that once-popular keys can linger. Redis offers both LRU and LFU eviction.`,
w:["Scanning all keys for the lowest count on eviction is O(n).","Buckets of keys per frequency, each in recency order.",["get/put bump the key from bucket f to f + 1","Track the minimum frequency","Evict the oldest key in the min bucket; new keys start at 1"],"A new key always resets min frequency to 1."]});

// ---------- lld.template ----------
P({id:"ld30",tp:"lld",c:"lld.template",t:"Template method: exporters",d:"E",pr:2,p:`Write a base class <code>Exporter</code> whose <code>export(rows)</code> (a list of dicts with the same keys) returns <code>header(keys)</code> + one <code>row(values)</code> line per row + <code>footer()</code>, joined by newlines (skip empty parts). Subclasses fill the steps: <code>CsvExporter</code> (comma-separated, no footer) and <code>MarkdownExporter</code> (a "| a | b |" header, a "|---|---|" separator line as part of the header, rows like "| 1 | 2 |", no footer).`,
sig:"CsvExporter()",st:R`class Exporter:
    def export(self, rows):
        pass

class CsvExporter(Exporter):
    pass

class MarkdownExporter(Exporter):
    pass`,
setup:R`R = [{"name": "Ann", "age": 30}, {"name": "Bob", "age": 25}]`,
T:[["CsvExporter().export(R)","'name,age\\nAnn,30\\nBob,25'"],["MarkdownExporter().export(R)","'| name | age |\\n|---|---|\\n| Ann | 30 |\\n| Bob | 25 |'"],["CsvExporter().export([])","''"]],
h:[`export is written once in the base class and calls the step methods; subclasses override only the steps.`,`No rows means no keys: return "".`],
sol:R`class Exporter:
    def export(self, rows):
        if not rows:
            return ""
        keys = list(rows[0])
        parts = [self.header(keys)] + [self.row([str(r[k]) for k in keys]) for r in rows] + [self.footer()]
        return "\n".join(p for p in parts if p)

    def footer(self):
        return ""

class CsvExporter(Exporter):
    def header(self, keys):
        return ",".join(keys)

    def row(self, values):
        return ",".join(values)

class MarkdownExporter(Exporter):
    def header(self, keys):
        return "| " + " | ".join(keys) + " |\n" + "|" + "---|" * len(keys)

    def row(self, values):
        return "| " + " | ".join(values) + " |"`,
why:`The algorithm's skeleton lives in one place; subclasses customise steps (hooks). Test frameworks (setUp/tearDown) and web frameworks (get/post in class-based views) use it.`,
w:["Each exporter re-implementing the whole loop duplicates the shared logic.","Fixed skeleton in the base, steps in subclasses.",["Base export: header, rows, footer","Default footer = ''","Subclasses implement header and row"],"Prefer composition (pass in a formatter) when steps vary independently."]});

// ---------- lld.composite ----------
P({id:"ld31",tp:"lld",c:"lld.composite",t:"A file system tree",d:"M",pr:1,p:`Write the composite pattern: <code>File(name, size)</code> and <code>Folder(name, children)</code> both have <code>size()</code> (a folder's is the sum of its children) and <code>paths(prefix="")</code> returning the full paths of every file inside (a folder contributes "name/" to the path), in order.`,
sig:"Folder(name, children)",st:R`class File:
    def __init__(self, name, size):
        pass

class Folder:
    def __init__(self, name, children):
        pass`,
setup:R`def tree():
    return Folder("root", [File("a.txt", 10), Folder("img", [File("x.png", 200), File("y.png", 300)]), Folder("empty", [])])`,
T:[["tree().size()","510"],["tree().paths()","['root/a.txt', 'root/img/x.png', 'root/img/y.png']"],["File('f', 7).size()","7"],["Folder('e', []).paths()","[]"]],
h:[`File.paths returns [prefix + name]; Folder.paths recurses with prefix + name + "/".`],
sol:R`class File:
    def __init__(self, name, size):
        self.name, self._size = name, size

    def size(self):
        return self._size

    def paths(self, prefix=""):
        return [prefix + self.name]

class Folder:
    def __init__(self, name, children):
        self.name, self.children = name, children

    def size(self):
        return sum(c.size() for c in self.children)

    def paths(self, prefix=""):
        out = []
        for c in self.children:
            out.extend(c.paths(prefix + self.name + "/"))
        return out`,
why:`Callers treat a single file and a whole folder the same way. UI component trees, org charts and expression trees are composites.`,
w:["isinstance checks everywhere to tell files from folders spread the tree logic around.","Same interface for leaves and containers.",["File: size and a single path","Folder: sum children's sizes","Folder: recurse with an extended prefix"],"Empty folders contribute no paths but still exist."]});

// ---------- lld.proxy ----------
P({id:"ld32",tp:"lld",c:"lld.proxy",t:"A caching proxy",d:"E",pr:2,p:`A slow service has <code>fetch(key)</code>. Write <code>CachingProxy(service, ttl)</code> exposing the same <code>fetch(key, now)</code>: return a cached value if it was fetched less than <code>ttl</code> seconds ago, otherwise call the real service and cache the result. Also expose <code>hits</code> and <code>misses</code> counters.`,
sig:"CachingProxy(service, ttl)",st:R`class CachingProxy:
    def __init__(self, service, ttl):
        pass

    def fetch(self, key, now):
        pass`,
setup:R`class Slow:
    def __init__(self):
        self.calls = 0
    def fetch(self, key):
        self.calls += 1
        return key.upper() + str(self.calls)
def scenario():
    s = Slow()
    p = CachingProxy(s, ttl=10)
    vals = [p.fetch("a", 0), p.fetch("a", 5), p.fetch("b", 6), p.fetch("a", 10), p.fetch("a", 12)]
    return vals, p.hits, p.misses, s.calls`,
T:[["scenario()","(['A1', 'A1', 'B2', 'A3', 'A3'], 2, 3, 3)"],["(lambda p: (p.fetch('k', 0), p.hits)[1])(CachingProxy(Slow(), 5))","0"],["(lambda p: (p.fetch('k', 0), p.fetch('k', 0), p.hits)[2])(CachingProxy(Slow(), 5))","1"]],
h:[`Cache key → (value, fetched_at). Fresh if now − fetched_at &lt; ttl.`],
sol:R`class CachingProxy:
    def __init__(self, service, ttl):
        self.service, self.ttl = service, ttl
        self.cache, self.hits, self.misses = {}, 0, 0

    def fetch(self, key, now):
        if key in self.cache and now - self.cache[key][1] < self.ttl:
            self.hits += 1
            return self.cache[key][0]
        self.misses += 1
        value = self.service.fetch(key)
        self.cache[key] = (value, now)
        return value`,
why:`A proxy has the same interface as the real object and adds something in between: caching, lazy loading, access control, logging or remote calls (gRPC stubs are proxies).`,
w:["Adding caching inside the service mixes concerns and affects every caller.","Wrap it in an object with the same interface.",["Check the cache and freshness","Hit → return cached; miss → call through and store","Count hits and misses"],"At exactly ttl seconds the entry is stale (strict <)."]});

// ---------- lld.chess ----------
P({id:"ld33",tp:"lld",c:"lld.chess",t:"Legal moves for a piece",d:"M",pr:1,p:`On an 8×8 board (squares like "e4"), write <code>moves(piece, square, own, enemy)</code> for piece "N" (knight), "R" (rook), "B" (bishop) or "Q" (queen). <code>own</code> and <code>enemy</code> are sets of occupied squares. Sliding pieces stop before their own pieces and can capture the first enemy piece in each direction. Return the sorted list of destination squares (ignore check).`,
sig:"moves(piece, square, own, enemy)",
T:[["moves('N', 'a1', set(), set())","['b3', 'c2']"],["moves('R', 'a1', {'a3'}, {'c1'})","['a2', 'b1', 'c1']"],["moves('B', 'd4', {'f6'}, {'b2'})","['a7', 'b2', 'b6', 'c3', 'c5', 'e3', 'e5', 'f2', 'g1']"],["len(moves('Q', 'd4', set(), set()))","27"],["moves('N', 'd4', {'e6', 'f5'}, set())","['b3', 'b5', 'c2', 'c6', 'e2', 'f3']"]],
h:[`Convert "e4" to (file 0–7, rank 0–7). Knights jump by fixed offsets; sliders walk along directions until the edge or a piece.`],
sol:R`def moves(piece, square, own, enemy):
    f, r = ord(square[0]) - 97, int(square[1]) - 1
    name = lambda x, y: chr(97 + x) + str(y + 1)
    inside = lambda x, y: 0 <= x < 8 and 0 <= y < 8
    out = []
    if piece == "N":
        for dx, dy in ((1, 2), (2, 1), (2, -1), (1, -2), (-1, -2), (-2, -1), (-2, 1), (-1, 2)):
            x, y = f + dx, r + dy
            if inside(x, y) and name(x, y) not in own:
                out.append(name(x, y))
        return sorted(out)
    straight = [(1, 0), (-1, 0), (0, 1), (0, -1)]
    diag = [(1, 1), (1, -1), (-1, 1), (-1, -1)]
    dirs = {"R": straight, "B": diag, "Q": straight + diag}[piece]
    for dx, dy in dirs:
        x, y = f + dx, r + dy
        while inside(x, y):
            sq = name(x, y)
            if sq in own:
                break
            out.append(sq)
            if sq in enemy:
                break
            x, y = x + dx, y + dy
    return sorted(out)`,
why:`In a chess LLD interview, the core is Piece subclasses (or move strategies) answering "where can I go?" given a Board, so new pieces don't change the game loop.`,
w:["A giant switch with every square hard-coded.","Offsets for jumpers, directions for sliders.",["Square ↔ coordinates","Knight: 8 fixed jumps, skip own pieces","Sliders: walk each direction, stop at own (exclusive) or enemy (inclusive)"],"Captures include the enemy square but nothing beyond it."]});

// ---------- lld.hotel ----------
P({id:"ld34",tp:"lld",c:"lld.hotel",t:"Hotel room booking",d:"M",pr:1,p:`Write <code>Hotel(rooms)</code> where rooms maps room number → type ("single"/"double"). <code>book(room_type, check_in, check_out)</code> (days as integers, check_out exclusive) books the lowest-numbered room of that type that's free for every night, returning its number or None. <code>cancel(room, check_in)</code> removes that booking and returns True, or False if there's none.`,
sig:"Hotel(rooms)",st:R`class Hotel:
    def __init__(self, rooms):
        pass`,
setup:R`def scenario():
    h = Hotel({101: "single", 102: "single", 201: "double"})
    out = [h.book("single", 1, 4), h.book("single", 3, 5), h.book("single", 2, 3), h.book("single", 4, 6)]
    out += [h.book("double", 1, 2), h.book("suite", 1, 2), h.cancel(101, 1), h.book("single", 2, 3), h.cancel(101, 9)]
    return out`,
T:[["scenario()","[101, 102, 102, 101, 201, None, True, 101, False]"],["Hotel({}).book('single', 1, 2)","None"],["(lambda h: (h.book('d', 5, 7), h.book('d', 7, 9)))(Hotel({1: 'd'}))","(1, 1)"]],
h:[`Store bookings per room as a list of (in, out). Two stays overlap if a_in &lt; b_out and b_in &lt; a_out.`],
sol:R`class Hotel:
    def __init__(self, rooms):
        self.rooms = rooms
        self.bookings = {r: [] for r in rooms}

    def book(self, room_type, check_in, check_out):
        for r in sorted(self.rooms):
            if self.rooms[r] != room_type:
                continue
            if all(not (check_in < o and i < check_out) for i, o in self.bookings[r]):
                self.bookings[r].append((check_in, check_out))
                return r
        return None

    def cancel(self, room, check_in):
        for b in self.bookings.get(room, []):
            if b[0] == check_in:
                self.bookings[room].remove(b)
                return True
        return False`,
why:`The overlap test (start1 < end2 and start2 < end1) is the heart of every booking system: hotels, meeting rooms, rentals. Check-out day = next guest's check-in day is not a conflict.`,
w:["Checking only whether the start date is booked misses stays that cover it.","Interval overlap test against each existing booking.",["For rooms of the type in number order","Free if no booking overlaps [in, out)","Book the first free one"],"Using <= in the overlap test would block back-to-back stays."]});

// ---------- practice sets ----------
PRAC("lld.oop", {lc:["design-parking-system","design-browser-history","design-hashmap","design-hashset","min-stack"], q:[
["Explain encapsulation, abstraction, inheritance and polymorphism with one example each.", "Encapsulation: a BankAccount hides its balance and only changes it through deposit/withdraw that enforce rules. Abstraction: a PaymentGateway interface with charge() hides how Stripe or PayPal work. Inheritance: SavingsAccount extends BankAccount and adds interest. Polymorphism: code calls shape.area() on any Shape and gets the right formula for circles or squares."],
["Class vs object vs instance?", "A class is the blueprint (Dog). An object/instance is a concrete thing built from it (rex = Dog()), with its own state. \"Object\" and \"instance\" mean the same thing."],
["What's the difference between an abstract class and an interface? How does Python do each?", "An abstract class can contain shared code plus abstract methods; an interface only declares methods. Python uses abc.ABC with @abstractmethod for both, or typing.Protocol for structural (duck-typed) interfaces."],
["Method overloading vs overriding?", "Overloading: several methods with the same name but different parameters in one class (Java, C++); Python doesn't support it directly (use default arguments or functools.singledispatch). Overriding: a subclass replaces a parent's method with its own version."],
["When is inheritance the wrong tool?", "When the relationship isn't truly \"is-a\", when you'd inherit methods that don't make sense (a Square inheriting Rectangle's set_width), when you only want to reuse code (use composition), or when combinations would explode into many subclasses."],
]});
PRAC("lld.solid", {q:[
["State each SOLID principle in one line.", "Single responsibility: a class has one reason to change. Open–closed: extend behaviour without editing existing code. Liskov substitution: subclasses must work wherever the parent is expected. Interface segregation: many small interfaces beat one fat one. Dependency inversion: depend on abstractions, not concrete details."],
["Give the classic Liskov violation and how to fix it.", "Square extends Rectangle: setting a square's width also changes its height, so code that sets width then height on a \"rectangle\" gets the wrong area. Fix: don't make Square a subtype of a mutable Rectangle; use a common Shape interface, or immutable shapes."],
["A class called OrderManager validates orders, saves them to the database, sends emails and writes PDFs. What principle does it break, and how would you split it?", "Single responsibility. Split into OrderValidator, OrderRepository (persistence), Notifier (emails) and InvoiceRenderer (PDFs), with an OrderService coordinating them. Each can change and be tested on its own."],
["How does dependency inversion make code testable?", "If a class receives its collaborators (a repository, a clock, an HTTP client) through its constructor instead of creating them, tests can pass in fakes. No database or network needed, and the tests are fast and deterministic."],
["Can you over-apply SOLID?", "Yes: an interface for every class, factories for everything and ten tiny files for a simple feature make code harder to follow. Apply the principles where change is likely; start simple and refactor when a second variation actually appears."],
]});
PRAC("lld.uml", {x:[["Draw a class diagram in text", "Describe a class diagram for an online bookstore: Customer, Order, OrderLine, Book, Author, Payment. Give the key attributes and methods, the relationships (association, aggregation, composition, inheritance), and multiplicities.", "<b>Customer</b>(id, name, email; place_order()) 1 —— * <b>Order</b>(id, created_at, status; total(), cancel()). Order ◆—— 1..* <b>OrderLine</b>(quantity, unit_price; subtotal()): composition, lines die with the order. OrderLine * —— 1 <b>Book</b>(isbn, title, price): association. Book * —— 1..* <b>Author</b>(name): many-to-many association. Order 1 —— 0..1 <b>Payment</b>(amount, method, status) with subclasses <b>CardPayment</b> and <b>PayPalPayment</b> (inheritance, hollow triangle). Customer ◇—— * Address could be aggregation (addresses can outlive a specific order)."]], q:[
["Association vs aggregation vs composition?", "Association: objects are related (a Teacher teaches Students). Aggregation: a whole has parts that can exist independently (a Team has Players). Composition: parts can't exist without the whole and die with it (an Order's OrderLines, a House's Rooms)."],
["What do the arrows and diamonds mean in a UML class diagram?", "A hollow triangle arrow means inheritance (points to the parent). A dashed arrow with a hollow triangle means implements an interface. A filled diamond means composition, a hollow diamond aggregation (both on the whole's side). A plain line is an association, often labelled with multiplicities like 1 and *."],
["When would you use a sequence diagram instead of a class diagram?", "When the question is about behaviour over time: who calls whom, in what order, for one scenario (checkout flow, login with OAuth). Class diagrams show static structure."],
["How much UML should you draw in an LLD interview?", "Just enough: main classes with key attributes and methods, relationships and multiplicities, maybe one sequence for the core flow. Clear boxes and arrows beat perfect notation, and you should talk while you draw."],
["What does multiplicity 0..1, 1, * and 1..* mean?", "0..1: optional, at most one. 1: exactly one. *: zero or more. 1..*: at least one. For example, an Order has 1..* OrderLines and 0..1 Payment."],
]});
PRAC("lld.composition", {q:[
["Explain \"favour composition over inheritance\" with an example.", "Instead of FlyingDuck, SwimmingDuck and RubberDuck subclasses, a Duck holds a FlyBehaviour and a QuackBehaviour object. New combinations need no new classes, and behaviours can change at runtime."],
["What are the downsides of deep inheritance hierarchies?", "Fragile base classes (a change in the parent breaks children), hard-to-follow behaviour spread across levels, inheriting methods that don't fit, and tight coupling. A common rule of thumb is no more than 2–3 levels."],
["What's delegation?", "An object hands work to a helper object it holds, often exposing the helper's methods through its own (a Car's start() calls engine.start()). It's how composition reuses behaviour."],
["What's a mixin in Python, and is it inheritance or composition?", "A small class providing one focused capability (JsonSerializableMixin, LoggingMixin) meant to be combined with others via multiple inheritance. Technically inheritance, but used like composition of behaviours. Keep mixins small and stateless to avoid surprises with method resolution order."],
["When is inheritance the right choice?", "For a genuine is-a relationship where subclasses truly substitute for the parent and share most behaviour, like framework base classes (a Django Model, unittest.TestCase) or exception hierarchies."],
]});
PRAC("lld.creational", {q:[
["When would you use a Factory?", "When the exact class to create depends on input or configuration (create a parser from a file extension, a payment gateway from a country), so callers don't need to know the concrete classes and new types can be added in one place."],
["Why is Singleton often called an anti-pattern?", "It's global state in disguise: hidden dependencies, hard to replace in tests, and tricky with threads. Prefer creating one instance at startup and passing it where it's needed. In Python, a module is already a singleton."],
["When does the Builder pattern help?", "When an object has many optional parts or must be constructed in steps and validated at the end: SQL queries, HTTP requests, complex test fixtures, configuration objects."],
["Factory Method vs Abstract Factory?", "Factory Method: one method that subclasses override to decide which product to create. Abstract Factory: an object that creates a family of related products that must match (a DarkThemeFactory making dark buttons and dark menus)."],
["What's the Prototype pattern, and where does it show up in Python?", "Creating new objects by copying an existing configured one instead of building from scratch. copy.copy/copy.deepcopy implement it; it's useful when construction is expensive or the configuration is complex."],
]});
PRAC("lld.strategy", {q:[
["What problem does the Strategy pattern solve?", "Choosing among interchangeable algorithms at runtime without if/elif chains: pricing rules, sorting orders, compression formats, route planning by car or bike. Each algorithm lives in its own class or function behind the same interface."],
["How is Strategy usually written in Python?", "Often just functions: pass a function (key=, a pricing function) or store them in a dict by name. Classes make sense when a strategy needs configuration or state."],
["Strategy vs State pattern?", "Same structure (an object delegating to an interchangeable helper), different intent. With Strategy the client chooses the algorithm. With State the object switches its helper itself as its internal state changes."],
["Give a real library that uses Strategy.", "Python's sorted(key=...), Django's authentication backends, logging formatters, scikit-learn's interchangeable estimators, and retry policies in HTTP clients."],
["How does Strategy relate to the open–closed principle?", "Adding a new algorithm means adding a new strategy; the context code that uses strategies doesn't change."],
]});
PRAC("lld.observer", {q:[
["Explain the observer pattern with a real example.", "A subject keeps a list of observers and notifies them when something happens. Example: when an order is placed, the inventory, email and analytics components are notified without the order code knowing about them. GUI event listeners and webhooks work the same way."],
["Observer vs pub/sub with a message broker?", "Observer is in-process: the subject holds direct references and calls observers synchronously. Pub/sub puts a broker (Kafka, RabbitMQ, Redis) between publishers and subscribers, who don't know each other, can run in different processes and receive messages asynchronously."],
["What problems can observers cause?", "Memory leaks when observers aren't unsubscribed (the subject keeps them alive), unexpected ordering dependencies, a slow observer blocking the subject, exceptions in one observer affecting others, and code that's hard to trace."],
["Push vs pull in the observer pattern?", "Push: the subject sends the changed data with the notification. Pull: the subject just says \"something changed\" and observers query what they need. Push is simpler; pull avoids sending data observers don't want."],
["Where do reactive frameworks fit in?", "RxJS, React state and signals are the observer pattern taken further: values change over time and dependent computations or UI update automatically."],
]});
PRAC("lld.decorator", {q:[
["What's the decorator pattern, and how does Python's @decorator relate?", "Wrapping an object in another object with the same interface to add behaviour (adding milk to a coffee, buffering to a stream). Python's @decorator wraps functions to add behaviour (logging, caching, auth), the same idea applied to functions."],
["Give real examples of decorator-style wrapping in standard libraries.", "Java's BufferedInputStream wrapping a FileInputStream; Python's io.BufferedReader and gzip.GzipFile wrapping file objects; functools.lru_cache; Flask's @app.route and @login_required."],
["Decorator vs inheritance for adding features?", "Inheritance fixes the combination at compile time and needs a subclass per combination. Decorators combine features at runtime by stacking wrappers, in any order and number."],
["What should a well-written Python function decorator always do?", "Use functools.wraps so the wrapped function keeps its name and docstring, accept *args and **kwargs so it works with any signature, and return the inner function's result."],
["Decorator vs proxy?", "Structurally similar (both wrap with the same interface). A decorator adds responsibilities and is often stacked; a proxy controls access to the object (caching, lazy loading, permissions, remote calls)."],
]});
PRAC("lld.state", {q:[
["When should you model something as a state machine?", "When an object has a lifecycle with clear states and allowed transitions: orders, payments, tickets, documents in review, TCP connections, a vending machine. Making transitions explicit prevents impossible states."],
["Transition table vs State pattern classes?", "A table (state, event) → next state is compact and great when behaviour per state is simple. The State pattern gives each state its own class with methods, which suits richer behaviour (different actions, entry/exit logic per state)."],
["How do you persist a state machine in a database?", "Store the state as a column (with a CHECK constraint or enum), change it with a conditional update (<code>UPDATE ... SET state = 'paid' WHERE id = ? AND state = 'new'</code>) so concurrent transitions can't both succeed, and keep a history table for auditing."],
["What's a guard condition?", "A rule that must hold for a transition to happen, like \"ship only if the address is verified\". It keeps business rules next to the transition they protect."],
["Name some libraries or tools for state machines.", "Python: transitions, django-fsm. JavaScript: XState. Infrastructure: AWS Step Functions and workflow engines like Temporal, which model long-running state machines with durable state."],
]});
PRAC("lld.adapter", {q:[
["Adapter vs Facade?", "Adapter converts one interface into another that clients expect (a legacy payment API into your PaymentGateway). Facade provides a simpler interface over a complex subsystem (one place_order() call that coordinates inventory, payment and shipping)."],
["Give a real example of an adapter in software you use.", "Database drivers adapting each database to Python's DB-API; ORMs' dialects; Slack/Discord libraries wrapping different chat APIs behind one interface; USB-C dongles in hardware."],
["Why wrap third-party SDKs behind your own interface?", "To keep vendor-specific types out of your code, make switching providers a local change, make testing easy with fakes, and add cross-cutting concerns (retries, metrics) in one place."],
["What's an anti-corruption layer?", "A domain-driven design term for a translation layer between your model and an external or legacy system, so their concepts and quirks don't leak into your domain. A collection of adapters, essentially."],
["What's the risk of a facade?", "It can become a god object that knows too much and everyone depends on. Keep it thin: it coordinates, while the real logic stays in the subsystems."],
]});
PRAC("lld.command", {q:[
["What are the parts of the Command pattern?", "A command object encapsulating an action and its parameters (with execute and often undo), an invoker that triggers commands (a button, a queue), and a receiver that does the work. Commands can be stored, queued, logged, undone and replayed."],
["How do you implement undo and redo?", "Two stacks. Executing a command pushes it on the undo stack and clears redo. Undo pops it, runs its inverse and pushes it on the redo stack; redo does the reverse. Each command must store what it needs to reverse itself (like the deleted text)."],
["Where does Chain of Responsibility appear in web frameworks?", "Middleware: each piece (authentication, CORS, logging, compression, rate limiting) handles the request or passes it to the next, and can short-circuit by returning a response early."],
["How do commands relate to job queues and event sourcing?", "A job in a queue (Celery, SQS) is a serialised command executed later by a worker. Event sourcing stores the sequence of changes so state can be rebuilt by replaying them."],
["What's the macro command idea?", "A composite command that runs a list of commands as one, with undo running their inverses in reverse order. Useful for \"apply all\" operations and transactions in editors."],
]});
PRAC("lld.approach", {x:[["Run a full LLD answer", "In bullet points, plan a 45-minute answer to \"Design a ride-sharing app's trip management (LLD)\": what you'd do in each phase and what you'd write down.", "<b>Clarify (5 min):</b> rider requests a trip, matching a driver, trip lifecycle, fare calculation, payment out of scope? Cancellations? Ratings? <b>Entities (5 min):</b> Rider, Driver, Vehicle, Location, Trip, Fare, Payment; TripStatus enum (REQUESTED, ACCEPTED, IN_PROGRESS, COMPLETED, CANCELLED). <b>Relationships (5 min):</b> Trip has one Rider, zero or one Driver; Driver has a Vehicle. <b>Class design (15 min):</b> TripService (request, accept, start, end, cancel), MatchingStrategy interface (NearestDriver, HighestRated), PricingStrategy (Base, Surge), Trip as a state machine with guarded transitions, repositories for persistence. <b>Code (10 min):</b> the Trip state machine and one strategy, with clear names. <b>Discuss (5 min):</b> concurrency (two drivers accepting the same trip: optimistic lock or atomic compare-and-set), extensibility (pooling, scheduled rides), testing with fake strategies and a fake clock."]], q:[
["What steps do you follow in an LLD interview?", "Clarify requirements and scope, list the core use cases, identify entities and their relationships, design classes with responsibilities and key methods, apply patterns where they fit, write code for the core flow, then discuss edge cases, concurrency, extensibility and testing."],
["How do you find the classes from a problem statement?", "Underline the nouns (candidate classes and attributes) and verbs (methods and interactions). Group behaviour with the data it uses, and remove nouns that are just attributes (a colour) or out of scope."],
["What do interviewers look for in LLD besides working code?", "Clear responsibilities and names, sensible use of interfaces and patterns (not pattern-stuffing), handling edge cases and errors, thinking about concurrency, extensibility for likely changes, and communication throughout."],
["How much code should you write?", "The core: main classes, key methods and the most important logic (allocation, state transitions, pricing). Stub or describe the rest. Ask the interviewer what they want to see in detail."],
["How do you handle \"what if requirements change?\" questions?", "Point to the extension point you designed (a strategy interface, a new state, a new subclass registered with a factory) and show what would change and what wouldn't. If something would need a big rewrite, say so and suggest the refactor."],
]});
PRAC("lld.concurrency", {q:[
["Two users try to book the last seat at the same moment. Name three ways to prevent double booking.", "Pessimistic locking (SELECT ... FOR UPDATE on the seat row, or a mutex in a single process), optimistic locking (a version column with a conditional update and retry), or a unique constraint on (show_id, seat_id) in a bookings table so only one insert succeeds. Distributed systems may use a Redis lock with expiry."],
["Pessimistic vs optimistic locking: when is each better?", "Pessimistic when conflicts are frequent and retries expensive (hot inventory): lock first, then work. Optimistic when conflicts are rare: work freely, detect conflicts at write time and retry, which gives better throughput."],
["How do you make a singleton or lazy initialisation thread-safe?", "Use a lock around the check-and-create (double-checked locking), or initialise eagerly at import time. In Python, module-level objects are created once on first import, under the import lock."],
["What's the producer–consumer pattern, and what Python tools implement it?", "Producers put work items into a bounded queue and consumers take them out, decoupling the two speeds. queue.Queue (threads), multiprocessing.Queue (processes), and asyncio.Queue (coroutines)."],
["How would you design a thread-safe in-memory rate limiter or counter?", "Protect shared state with a lock (threading.Lock) around read-modify-write, keep the critical section tiny, or use atomic primitives. For many keys, use striped locks (one lock per shard of keys) to reduce contention."],
]});
PRAC("lld.parking", {x:[["Extend the parking lot", "The interviewer adds: electric vehicle spots with chargers, monthly passes, and a display showing free spots per floor. Which classes change, which are new, and which patterns help?", "New: EVSpot (subclass of Spot, or a feature flag with a Charger object), Pass (plate, valid_until), and a FloorDisplay observer. ParkingLot gains floors (Floor holds Spots). Allocation becomes a Strategy (nearest to entrance, EV first for EVs). Pricing becomes a Strategy too: hourly, pass holders free, EV charging adds a per-kWh fee. The display subscribes to SpotOccupied/SpotFreed events (Observer), so ParkingLot doesn't know about displays. Existing Spot and Ticket classes barely change, which is the point of the design."]], q:[
["What are the core classes in a parking lot design?", "ParkingLot (floors, entry/exit), Floor, ParkingSpot (size, occupied), Vehicle (plate, size), Ticket (vehicle, spot, entry time), and services for allocation and payment (a PricingStrategy, a Payment)."],
["How would you find a free spot quickly in a lot with 10,000 spots?", "Keep free spots in a structure per size: a set or a min-heap by distance from the entrance, so allocation is O(1) or O(log n) instead of scanning every spot. Update it on park and leave."],
["How would you handle the same car entering twice, or a lost ticket?", "Index active tickets by plate and reject a second entry (or flag it). Lost ticket: look up the active ticket by plate (licence-plate cameras) and charge a lost-ticket fee or the maximum daily rate."],
["Where does concurrency show up in a parking lot system?", "Several entry gates allocating spots simultaneously: two gates must not assign the same spot. Use a lock around allocation, or atomic pops from a shared free-spot structure."],
["What patterns fit naturally in the parking lot problem?", "Strategy (allocation and pricing), Factory (create spots or vehicles by type), Observer (displays updating free counts), Singleton (debatable) for the lot, and State for spots or tickets."],
]});
PRAC("lld.library", {q:[
["Why separate Book and BookItem (copy)?", "A Book is the title (ISBN, author, title) and there can be many physical copies, each with its own barcode, location and status (available, loaned, lost). Loans and reservations attach to copies, while search works on books."],
["How would you design reservations (holds) when all copies are out?", "A queue per book of member reservations. When a copy is returned, it goes to the first reservation (status \"on hold for X\" with an expiry) instead of the shelf, and that member is notified (Observer)."],
["Where would you put the rules (max books, loan length, fines)?", "In one policy object or configuration (a LoanPolicy, possibly per member type: student, staff), not scattered through classes. Strategy fits if fine calculation differs by member type."],
["How do you calculate fines without a nightly job?", "Lazily: when a book is returned (or when a member views their account), compute days late from the due date and the rate. A nightly job is only needed for reminders."],
["What edge cases should a library system handle?", "Returning a book not on loan, lost and damaged copies, renewing when someone has reserved it, member limits, members with unpaid fines, and two people reserving the last copy at once."],
]});
PRAC("lld.vending", {q:[
["What states does a vending machine have?", "Idle (no money), HasMoney (balance > 0), Dispensing, and possibly OutOfService. Actions like insert coin, select item and cancel behave differently in each, which makes it a good fit for the State pattern."],
["How do you make sure the machine never keeps money without giving the product?", "Check every condition before committing: item exists, in stock, enough balance, and change can be made. Only then dispense and update balances; if dispensing fails, refund. Treat it like a transaction."],
["Why can greedy change-making fail, and what's the alternative?", "With limited coins or unusual denominations, taking the largest coin first can get stuck (making 30 from {25, 10, 10, 10}: greedy takes 25 and fails, but 10 + 10 + 10 works). A small search or dynamic programming over available coins finds exact change when it exists."],
["How would you support card payments too?", "A PaymentMethod interface (CoinPayment, CardPayment) used by the machine. Card payments need an authorisation step and a capture after successful dispense, handled as part of the state machine."],
["How would you test a vending machine design?", "Unit-test each state transition, including invalid actions in each state; test change-making with limited coins; inject fake hardware (dispenser, coin box) to simulate failures like a jammed item."],
]});
PRAC("lld.locker", {q:[
["What are the main entities in an Amazon Locker style design?", "LockerLocation (site with lockers), Locker (size, status), Package (size, order), LockerAssignment or Reservation (package, locker, code, expiry), plus services for allocation, notification and pickup."],
["How should pickup codes be generated?", "Random and unguessable (cryptographically secure, like 6–8 digits with rate-limited attempts), unique among active codes at that location, and invalidated after pickup or expiry. Never sequential."],
["What happens to packages that aren't picked up?", "After the expiry window, mark the assignment expired, notify the customer and the courier, and schedule a return; the locker is freed once staff remove the package."],
["How do you choose a locker for a package?", "The smallest free locker that fits (best fit) to keep big lockers available. If none fits, try another nearby location or fall back to home delivery."],
["What concurrency issue exists at the locker location?", "Two couriers depositing at once could be assigned the same locker. Allocate atomically (lock or compare-and-set on the locker's status) and confirm the door actually opened before finalising."],
]});
PRAC("lld.elevator", {q:[
["What classes would you have in an elevator system?", "Building, Elevator (current floor, direction, state, request queue, door), ElevatorController or Dispatcher (assigns hall calls to elevators), Request (floor, direction or destination), Button/Panel, and a scheduling Strategy."],
["How should a dispatcher pick which elevator answers a hall call?", "Score each car: prefer one already moving toward the floor in the requested direction, then idle cars by distance, penalising full or far cars. Make it a Strategy so you can change the policy (energy saving, peak modes)."],
["Why not simply serve the nearest request first?", "Nearest-first (SSTF) can starve far floors when requests keep appearing near the car. SCAN/LOOK sweeps up and down, bounding how long anyone waits."],
["What states does an elevator car go through?", "Idle, MovingUp, MovingDown, DoorsOpening, DoorsOpen, DoorsClosing, and Maintenance/OutOfService. Safety rules: never move with doors open."],
["How would you handle peak hours, like everyone arriving at 9 am?", "Switch strategy: park idle cars at the lobby, assign groups of floors to cars (zoning), or destination dispatch where people enter their floor in the lobby and are grouped into cars."],
]});
PRAC("lld.snake", {q:[
["What classes would you design for Snakes and Ladders?", "Game (players, board, turn order, rules), Board (size, map of jumps for snakes and ladders), Player (name, position), Dice (roll; injectable for tests), and possibly a Jump class with start and end."],
["How do you make the game testable when it uses dice?", "Inject the dice: pass a Dice object (or a function) into the game. Tests use a fixed sequence of rolls; production uses random."],
["How would you extend the design for other board games?", "Extract common parts: Game with a turn loop, Player, Board, and a rules interface (is_valid_move, apply_move, winner). Each game implements its rules; Template Method or Strategy keeps the loop shared."],
["Which rules variations should your design accommodate?", "Board size, number of dice, exact landing on 100 or not, extra turn on a six, three sixes in a row losing a turn, multiple winners. Put them in a rules/config object, not scattered ifs."],
["How would you validate the board configuration?", "No snake or ladder starting at 1 or 100, no two jumps from the same square, snakes go down and ladders up, and no chains that create infinite loops."],
]});
PRAC("lld.tictactoe", {lc:["find-winner-on-a-tic-tac-toe-game","valid-tic-tac-toe-state"], q:[
["How can a tic-tac-toe move be checked for a win in O(1)?", "Keep counters for each row, column and both diagonals: +1 for player 1 and −1 for player 2. After a move update the affected counters; if any reaches ±n, that player wins."],
["What classes would you design for tic-tac-toe?", "Game (board, players, current turn, status), Board (grid, place, is_full), Player (symbol; maybe Human and AI subclasses), and a WinChecker or rules object. Moves return a result (continue, win, draw, invalid)."],
["How would you add a computer opponent?", "A Player interface with choose_move(board). A Human gets input; an AI uses minimax with alpha-beta pruning (tic-tac-toe is small enough to solve exactly), or simple rules for an easy mode."],
["How would you generalise to an n×n board with k in a row to win?", "Check only lines through the last move: count matching pieces in both directions along the four directions, and win if any count reaches k. O(k) per move."],
["What invalid moves must you handle?", "Out-of-bounds cells, occupied cells, moving out of turn, and moving after the game has ended."],
]});
PRAC("lld.splitwise", {q:[
["What are the core entities in a Splitwise-like design?", "User, Group, Expense (payer, amount, participants, split type), Split (user, amount owed), and a balance sheet tracking net amounts between users. A settlement service records payments."],
["What split types should you support, and how does the design handle them?", "Equal, exact amounts, percentages and shares. Use a SplitStrategy per type that validates input (exact amounts add up to the total, percentages to 100) and computes each person's share."],
["Why simplify debts using net balances?", "Only each person's net position matters. Combining all expenses into net balances and matching debtors with creditors greatly reduces the number of payments (at most n − 1)."],
["How do you avoid rounding errors when splitting 100 between 3 people?", "Work in integer cents and distribute the remainder deterministically: 3334, 3333, 3333. Never use floats for money."],
["How would you show who owes whom within a group efficiently?", "Maintain a running net balance per pair or per user as expenses are added, instead of recomputing from all history each time. Store the expense history for auditing and recomputation."],
]});
PRAC("lld.movie", {q:[
["What classes make up a movie booking system?", "Cinema, Screen (seat layout), Seat (row, number, type), Movie, Show (movie, screen, time, prices), Booking (user, show, seats, status, payment), SeatHold, and a PaymentService."],
["How do you prevent two people from booking the same seat?", "Temporary holds with expiry during checkout, plus a final atomic commit: a unique constraint on (show_id, seat_id) in the bookings table or a conditional update on seat status. Only one transaction can succeed."],
["What happens if payment succeeds but booking fails, or the hold expired during payment?", "Treat payment and booking as a saga: if the booking can't be completed, refund automatically. Extend holds while payment is in progress, and use idempotency keys so retries don't double-charge."],
["How would you design pricing that varies by seat type, day and time?", "A PricingStrategy combining rules (base price per seat type, weekend and evening multipliers, discounts and coupons), configurable per show, with the price locked in when the booking is made."],
["How would you scale seat selection for a blockbuster release?", "Put seat maps and holds in a fast store (Redis with TTLs), add a virtual waiting room to admit users gradually, and shard by show."],
]});
PRAC("lld.ratelimiter", {q:[
["Compare fixed window, sliding window log, sliding window counter and token bucket.", "Fixed window: count per minute; simple, but allows 2× bursts at window edges. Sliding log: store each timestamp; exact but memory-heavy. Sliding window counter: weighted blend of current and previous windows; cheap and close to exact. Token bucket: tokens refill at a steady rate up to a capacity; allows controlled bursts."],
["How would you design the classes for a rate limiter library?", "A RateLimiter interface with allow(key) and implementations per algorithm (Strategy), a store abstraction (in-memory or Redis), configuration per rule (limit, window, key extractor such as user or IP), and a clock injected for testing."],
["What should an API return when a client is rate limited?", "HTTP 429 Too Many Requests with a Retry-After header, plus headers like X-RateLimit-Limit, X-RateLimit-Remaining and X-RateLimit-Reset so well-behaved clients can slow down."],
["How do you test a rate limiter that depends on time?", "Inject a clock (pass now in, or a Clock object) so tests control time exactly instead of sleeping."],
["What changes when the limiter must work across many servers?", "State must be shared: a central store like Redis with atomic operations (INCR with expiry, or a Lua script for token buckets). Consider the extra latency, and decide whether to fail open or closed if the store is down."],
]});
PRAC("lld.logger", {q:[
["What are the main components of a logging framework?", "Loggers (named, hierarchical, with levels), handlers (where logs go: console, file, network), formatters (how a record looks), filters, and log records carrying level, message, timestamp and context."],
["Why are log levels useful, and what are they?", "They let you control verbosity without changing code. Typically DEBUG, INFO, WARNING, ERROR, CRITICAL: production often logs INFO and above, and you can lower the level when investigating."],
["How do you keep logging from slowing down the application?", "Check the level before formatting expensive messages (or use lazy formatting, as in logger.info('x=%s', x)), write asynchronously through a queue handler, batch network writes, and sample very noisy logs."],
["What's structured logging, and why is it better?", "Logging key-value data (usually JSON) instead of free text: {\"event\": \"order_placed\", \"order_id\": 7, \"ms\": 120}. Log systems can then filter, aggregate and alert on fields reliably."],
["What should never be written to logs?", "Passwords, API keys, tokens, full card numbers, and other sensitive personal data. Add redaction filters, because once logs are shipped to many systems, secrets are effectively leaked."],
]});
PRAC("lld.atm", {q:[
["What states does an ATM session go through?", "Idle → CardInserted → Authenticated (PIN verified) → TransactionSelected → Processing → Dispensing/Printing → CardEjected → Idle. Wrong PIN three times → card retained."],
["How do you keep the bank account and the cash in sync if dispensing fails?", "Debit inside a transaction (or with a pending hold), then dispense. If the dispenser reports failure, reverse the debit. The bank reconciles against the ATM's journal of dispensed notes."],
["What classes would an ATM design include?", "ATM (state, hardware components), CardReader, Keypad, Screen, CashDispenser (note counts), Printer, BankService (authenticate, balance, debit), Transaction subclasses (Withdrawal, Deposit, BalanceInquiry, Transfer)."],
["How should the ATM handle a network failure in the middle of a withdrawal?", "Never dispense without confirmation from the bank. On timeout, cancel, ask the bank whether the debit happened (with an idempotent transaction ID), and reverse it if so."],
["Where do design patterns appear in an ATM?", "State (session states), Command or Template Method (transaction types), Chain of Responsibility (note dispensing by denomination), Facade (BankService hiding the bank's systems), Adapter (different hardware vendors)."],
]});
PRAC("lld.notify", {q:[
["What components does a notification service need?", "An API to accept notification requests, user preferences and opt-outs, templates, channel providers (email, SMS, push) behind a common interface, a queue with retries, rate limiting and deduplication, and delivery tracking."],
["How would you add a new channel like WhatsApp without changing existing code?", "Define a Channel interface (send(recipient, message)) and register a new implementation (Strategy plus a registry/factory). The dispatcher picks channels by user preference and doesn't change."],
["How do you avoid sending duplicate notifications when retries happen?", "Give each notification an idempotency key and record sent keys; the worker checks before sending. Providers that support idempotency keys get them passed through too."],
["What user-facing rules should notifications respect?", "Opt-in/opt-out per channel and type (legally required for marketing), quiet hours and time zones, frequency caps, and priority (security alerts bypass caps)."],
["Why send notifications asynchronously through a queue?", "Providers are slow and fail sometimes; a queue lets the main request return quickly, smooths bursts, and allows retries with backoff without blocking users."],
]});
PRAC("lld.lru", {lc:["lru-cache","lfu-cache","design-hashmap","time-based-key-value-store","snapshot-array","all-oone-data-structure"], q:[
["How do you get O(1) get and put in an LRU cache?", "Combine a hash map (key → node) with a doubly linked list ordered by recency. get moves the node to the front; put inserts at the front and evicts from the tail when full. In Python, OrderedDict does both."],
["LRU vs LFU vs FIFO eviction?", "LRU evicts the least recently used item (good general default). LFU evicts the least frequently used (keeps popular items, but stale-popular items linger). FIFO evicts the oldest inserted, ignoring use (simple, often worse)."],
["How would you make an LRU cache thread-safe?", "Wrap get and put in a lock, because both modify the linked list. For high concurrency, shard the cache into segments with separate locks."],
["How do you add expiry (TTL) to an LRU cache?", "Store an expiry time with each entry and treat expired entries as misses on get (lazy expiry), with optional periodic cleanup."],
["Where are LRU caches used in practice?", "CPU caches and OS page caches (approximations), database buffer pools, CDN and browser caches, Redis's allkeys-lru policy, and functools.lru_cache for memoising function results."],
]});
PRAC("lld.template", {q:[
["What's the Template Method pattern?", "A base class defines the steps of an algorithm in one method and lets subclasses override specific steps (hooks), so the overall flow stays fixed and shared."],
["Give framework examples of Template Method.", "unittest.TestCase (setUp, test methods, tearDown), Django's class-based views (dispatch calls get/post), and data pipeline base classes with extract/transform/load steps."],
["Template Method vs Strategy?", "Template Method varies steps through inheritance (override methods). Strategy varies behaviour through composition (pass in an object or function). Strategy is more flexible when steps vary independently."],
["What's a hook method?", "An optional step with a default (often empty) implementation that subclasses may override, like footer() returning \"\" by default."],
["What's the risk of Template Method?", "Subclasses depend on the base class's call order and internal details; changing the skeleton can break them, and deep hierarchies get hard to follow."],
]});
PRAC("lld.composite", {q:[
["What's the Composite pattern?", "Treating individual objects and groups of objects uniformly through one interface: a File and a Folder both have size(), and a Folder's size sums its children's."],
["Give real examples of composites.", "File systems, UI component trees (a panel containing buttons and other panels), HTML DOM, org charts, menus with submenus, and expression trees in compilers."],
["How does the Iterator pattern relate to Composite?", "Iterators let you walk a composite without knowing its structure: a depth-first generator over a tree yields every file. Python generators make this easy with yield from."],
["What's tricky about composites?", "Operations that only make sense for leaves or containers (add_child on a file), deep recursion on very deep trees, and cycles if a container can contain itself."],
["How would you compute folder sizes efficiently for a huge tree with frequent changes?", "Cache each folder's total and update ancestors incrementally when a file changes (propagate the size difference up the parent chain) instead of recomputing the whole tree."],
]});
PRAC("lld.proxy", {q:[
["Name four kinds of proxy and what each adds.", "Virtual proxy (lazy loading of an expensive object), caching proxy (stores results), protection proxy (checks permissions), remote proxy (makes a network call look like a local method, as with gRPC stubs). Logging proxies add auditing."],
["What's the Flyweight pattern?", "Sharing immutable, common state between many objects to save memory: a text editor shares one glyph object per character and font instead of one per character on the page; game engines share textures between many trees."],
["How does Python use flyweight-like sharing internally?", "Small integers (−5 to 256) and many short strings are interned: one shared object reused everywhere. __slots__ also reduces per-object memory."],
["How do ORMs use proxies?", "Lazy-loaded relationships: accessing order.customer returns a proxy that queries the database only when you touch it, which is also how N+1 query problems sneak in."],
["Proxy vs decorator vs adapter?", "All wrap an object. A proxy keeps the same interface and controls access; a decorator keeps the same interface and adds behaviour; an adapter changes the interface."],
]});
PRAC("lld.chess", {q:[
["What classes would you use for chess?", "Game (players, board, turn, status, move history), Board (8×8 squares), Square/Position, Piece (abstract, colour) with subclasses King, Queen, Rook, Bishop, Knight, Pawn, Move (from, to, piece, captured, special flags), and Player."],
["How do you model each piece's movement without a giant switch?", "Each Piece subclass implements possible_moves(board, position), or uses movement strategies: sliding along directions (rook, bishop, queen) vs fixed jumps (knight, king). Pawns get special rules."],
["How do you check that a move doesn't leave your own king in check?", "Apply the move on a copy (or apply and undo), then check whether any enemy piece attacks the king's square. Legal moves are pseudo-legal moves that pass this test."],
["How would you support undo and replaying games?", "Store each Move as a command with enough information to undo it (captured piece, castling rights, en passant square). The move list doubles as the game record (PGN)."],
["Which special rules complicate a chess design?", "Castling (king and rook unmoved, no check on the path), en passant, pawn promotion, the fifty-move rule, threefold repetition, stalemate and checkmate detection."],
]});
PRAC("lld.hotel", {q:[
["What entities would a hotel booking system have?", "Hotel, Room (number, type, rate), RoomType, Guest, Reservation (guest, room or type, dates, status), Payment, and services for search, booking, check-in and check-out."],
["How do you check whether a room is free for a date range?", "Two ranges [a, b) and [c, d) overlap if a < d and c < b. A room is free if none of its bookings overlap the requested range. In SQL, a NOT EXISTS with that condition, or an exclusion constraint in Postgres."],
["Should a reservation be for a room type or a specific room?", "Usually for a room type (guests book \"a double\"), with a specific room assigned at check-in. That keeps flexibility for upgrades and maintenance; inventory is counted per type per night."],
["How do you prevent overbooking with concurrent bookings?", "Make the availability check and insert atomic: a transaction with row locks on the per-night inventory, a conditional decrement, or a database exclusion constraint. Some hotels deliberately overbook slightly, which is a business rule, not a bug."],
["What states does a reservation have?", "Pending (awaiting payment), Confirmed, CheckedIn, CheckedOut, Cancelled, NoShow, each with rules (cancellation fees depend on timing)."],
]});
