// More for the object-oriented / low-level design lessons: deeper notes, runnable worked examples,
// more questions and follow-ups, and new lessons on more patterns and two more classic designs.
{
MORE({id:"lld.oop",
deep:`<p><b>The pillars in one line each:</b> <b>encapsulation</b> keeps data and the rules that protect it together behind methods; <b>abstraction</b> exposes what an object does, not how; <b>inheritance</b> lets a subclass reuse and specialise a parent; <b>polymorphism</b> lets code call the same method on different types and get type-specific behaviour. In Python, polymorphism is mostly duck typing: anything with the right method works.</p>`,
ex:[{t:"Polymorphism without if/else chains",code:R`from abc import ABC, abstractmethod

class Payment(ABC):
    @abstractmethod
    def pay(self, amount: float) -> str: ...

class Card(Payment):
    def __init__(self, last4): self.last4 = last4
    def pay(self, amount): return f"charged {amount:.2f} to card ...{self.last4}"

class Wallet(Payment):
    def __init__(self, balance): self._balance = balance      # encapsulated
    def pay(self, amount):
        if amount > self._balance: return "wallet: insufficient balance"
        self._balance -= amount
        return f"paid {amount:.2f} from wallet, {self._balance:.2f} left"

class Phone(Payment):
    def __init__(self, owner): self.owner = owner
    def pay(self, amount): return f"asked {self.owner}'s phone for {amount:.2f}"

def checkout(total, method: Payment):     # works for any Payment: no type checks
    print(method.pay(total))

for m in (Card("4242"), Wallet(50), Wallet(500), Phone("Ana")):
    checkout(120, m)`,run:true}],
q:[{q:"What's the difference between abstraction and encapsulation?",a:`<p>Abstraction is about the interface: showing only the essential operations (a <code>Car</code> has <code>drive()</code>). Encapsulation is about protection: hiding the internal state and enforcing rules on how it changes (the fuel level can only change through <code>refuel()</code> and <code>drive()</code>). Abstraction is a design decision; encapsulation is how you implement it safely.</p>`,
 f:[["How does Python enforce encapsulation without private keywords?","By convention (a leading underscore means internal), name mangling for double underscores, and properties that validate on set. It relies on discipline rather than the compiler."]]}]});

MORE({id:"lld.solid",
deep:`<p><b>SOLID as smells to look for in your design:</b></p>
<ul><li><b>S</b>: a class that changes for many unrelated reasons ("God class": OrderService that also emails and writes PDFs).</li>
<li><b>O</b>: adding a new type means editing a growing if/elif chain.</li>
<li><b>L</b>: a subclass that throws "not supported" for an inherited method.</li>
<li><b>I</b>: implementers forced to stub methods they don't need.</li>
<li><b>D</b>: high-level code constructing concrete low-level classes (<code>MySQLRepo()</code>) instead of receiving an abstraction.</li></ul>`,
ex:[{t:"Open/closed and dependency inversion in a discount engine",code:R`from typing import Protocol

class Rule(Protocol):
    def discount(self, cart: dict) -> float: ...

class Percent:
    def __init__(self, pct): self.pct = pct
    def discount(self, cart): return cart["total"] * self.pct / 100

class BuyXGetY:
    def __init__(self, sku, x): self.sku, self.x = sku, x
    def discount(self, cart):
        qty, price = cart["items"].get(self.sku, (0, 0))
        return (qty // (self.x + 1)) * price

class Checkout:
    def __init__(self, rules: list[Rule]):     # depends on the abstraction, injected
        self.rules = rules
    def total(self, cart):
        best = max((r.discount(cart) for r in self.rules), default=0)
        return cart["total"] - best

cart = {"total": 100.0, "items": {"tea": (4, 10.0)}}
print(Checkout([Percent(10), BuyXGetY("tea", 1)]).total(cart))   # 80.0: buy one, get one free beats 10%
# New rule types are added as new classes; Checkout never changes (open/closed).`,run:true}],
q:[{q:"Give an example of the interface segregation principle.",a:`<p>A <code>Printer</code> interface with print, scan and fax forces a simple printer to implement scan and fax with errors. Split it into <code>Printable</code>, <code>Scannable</code> and <code>Faxable</code>; a multifunction device implements all three, a basic printer just one, and clients depend only on what they use.</p>`,
 f:[["How does this look in Python?","Small Protocols or ABCs per capability; functions type-hint the narrowest one they need."]]}],
fx:{1:[["Why is the problem gone when both are immutable?","Because the broken promise was about changing: set the width, and the height stays as it is. If nobody can set anything, this promise doesn't exist. A method such as <code>with_width(5)</code> gives back a new shape, and from a square of 4 that's simply a rectangle of 5 × 4. What's left, such as <code>area()</code>, is right for both. A square that never changes really is a rectangle."]]}});

MORE({id:"lld.uml",
deep:`<p><b>Relationships, from weakest to strongest:</b> <b>dependency</b> (uses temporarily, e.g. as a parameter, dashed arrow), <b>association</b> (holds a reference, plain line), <b>aggregation</b> (has-a, parts can exist alone, hollow diamond: a Team has Players), <b>composition</b> (owns, parts die with the whole, filled diamond: a House has Rooms), <b>inheritance</b> (is-a, hollow triangle) and <b>realisation</b> (implements an interface, dashed line with hollow triangle). Add multiplicities (1, 0..1, *) on the ends.</p>
<p>In interviews, a quick text diagram is enough: list classes with key fields and methods, and the arrows between them.</p>`,
ex:[{t:"A class diagram in text for a library",h:`<pre class="plain">Library 1 ◆── * BookCopy          (composition: copies belong to the library)
Book    1 ──── * BookCopy          (association: many copies of one title)
Member  1 ──── * Loan ──── 1 BookCopy
Loan: issued_on, due_on, returned_on, fine()
Member ◁── Student, Staff          (inheritance: different borrowing limits)
FinePolicy ◁┄┄ FlatFine, DailyFine (realisation: strategy interface)</pre>`}],
q:[{q:"A student takes many courses and gets a grade in each. In which class do you store the grade?",a:R`<p>In a class of its own between the two: <code>Enrolment</code>. The grade doesn't belong to the student, who has one for each course. It doesn't belong to the course, where each student has their own. It belongs to the <b>pair</b>.</p>
<p>So the line with a * at both ends becomes two lines: <code>Student 1 ──── * Enrolment * ──── 1 Course</code>. The enrolment knows its student and its course, and has room for grade and date. UML also has a short form, the association class.</p>
<p>A dict in the student, from course to grade, looks easier. But if somebody repeats a course, the new grade wipes out the old one. And for the grades of one course, you have to search all students.</p>
<p>My rule: if I have to say "since when", "how many" or "at what price" about a line, it becomes a class. Otherwise the line is enough.</p>`,f:[["A student leaves a course halfway through. Do you delete the enrolment?",R`No, it gets an end date and a state, for example "left". Somebody may want to know later who was there and how many gave up, and a deleted object can't tell. I'd only delete an enrolment that was a mistake, such as a wrong click.`],["How do you make sure that a student isn't enrolled twice in the same course?","Let one method create all enrolments, for example <code>course.enrol(student)</code>, and check there. In the database, a unique constraint on student and course does the same. If a course can be repeated, the term has to be part of it too."]]},
 {q:"Besides class diagrams, which UML diagram helps most in LLD interviews?",a:R`<p>The sequence diagram. A class diagram shows who knows whom, but nothing happens in it. A sequence diagram goes through one use case from top to bottom: who calls whom, in which order, and what comes back. In a car park, the gate calls <code>ParkingLot.park(car)</code>, the lot asks the <code>SpotAllocator</code> for a free spot, and back comes a <code>Ticket</code>.</p>
<p>That tests my classes in two minutes. If an arrow needs a method that no class has, something is missing. If one object sends nearly all the arrows, it does too much. And at each arrow I can ask: what if this fails?</p>
<p>For an object that goes through several states, such as an order or a vending machine, a state diagram helps more: which states are there, and what leads from one to the next?</p>`,f:[["How detailed should it be?","Just the main path and one failure path; the point is to check responsibilities, not to document everything."]]}]});

MORE({id:"lld.composition",
deep:`<p>Inheritance hierarchies explode when behaviours vary independently: Bird → FlyingBird, SwimmingBird, FlyingSwimmingBird… Composition gives each object components for each behaviour (a fly strategy, a swim strategy) and lets you mix them freely, swap them at runtime, and test them in isolation. Inheritance remains right for genuine is-a relationships with shared, stable behaviour.</p>`,
ex:[{t:"Replacing a class explosion with components",code:R`class CanFly:
    def move(self): return "flies"
class CanSwim:
    def move(self): return "swims"
class Walks:
    def move(self): return "walks"

class Animal:
    def __init__(self, name, *abilities):
        self.name, self.abilities = name, list(abilities)
    def moves(self):
        return f"{self.name} " + ", ".join(a.move() for a in self.abilities)
    def learn(self, ability):            # change behaviour at runtime
        self.abilities.append(ability)

duck = Animal("duck", Walks(), CanFly(), CanSwim())
penguin = Animal("penguin", Walks(), CanSwim())
print(duck.moves()); print(penguin.moves())
penguin.learn(CanFly())                  # impossible with a fixed class hierarchy
print(penguin.moves())`,run:true}],
q:[{q:"When is inheritance the better choice?",a:`<p>When there's a real is-a relationship, subclasses can substitute for the parent everywhere (Liskov), and the shared behaviour is stable: exception hierarchies, framework base classes (a Django model), or abstract interfaces with a template method.</p>`,
 f:[["How do you check that a subclass can really stand in for its parent?",R`With the same tests. I write them once for the parent: what goes in, what must come out, which errors may come. Then every subclass has to pass them too. A read-only list that inherits from <code>list</code> and refuses <code>append</code> fails at once. So it isn't a real is-a, although "it is a list" sounds right.`]]},
 {q:"An enemy in your game is built from parts: <code>Enemy(Fly(2), Fire(3))</code>. How do you save it in a file and load it again?",a:R`<p>As plain data, not as objects. For each part, I write a name and its numbers: <code>{"move": {"kind": "fly", "speed": 2}, "attack": {"kind": "fire", "power": 3}}</code>. When I load the file, a dict turns each name back into a class: <code>{"fly": Fly, "fire": Fire}</code>.</p>
<p>Here, composition pays off again: each kind of part needs one entry. With a subclass for each combination, I'd need one for every single pair.</p>
<p>I choose the names in the file myself and don't use the names of my classes. Otherwise, nobody could load an old game after I've renamed a class. That's one weak spot of <code>pickle</code>, which stores the class name. The other is worse: a pickle file can run any code while I load it. So it's no good for games that players send to each other.</p>`,f:[["In the next version, <code>Fly</code> also gets a height. What happens to the old files?","They still load, if I've planned for it. Each file has a version number. When I load version 1, a small function adds what's missing, such as the usual height, and turns it into version 2. So the rest of the program only has to know the newest form."],["An enemy has lost half of its energy. Where does that go?",R`Into the enemy's own data, next to the parts: <code>"energy": 50</code>. The file needs everything that can change during the game. What's the same for all enemies of a kind, such as the picture, stays in the program. And each part writes its own numbers, so the enemy doesn't have to know what's inside.`]]}]});

MORE({id:"lld.creational",
deep:`<p><b>Simple factory:</b> one place decides which concrete class to create from input (vehicle type → Car/Bike/Truck). <b>Factory method:</b> the parent class calls a method like <code>create()</code>, and each subclass overrides it to return its own kind of object. <b>Abstract factory:</b> creates families of related objects (a UI theme's Button and Checkbox). <b>Builder:</b> constructs complex objects step by step with readable optional parts (an HTTP request, a pizza order); in Python, keyword arguments and dataclasses often replace it. <b>Singleton:</b> one shared instance (configuration, a connection pool); in Python a module-level object is the simplest singleton. <b>Prototype:</b> create by copying an existing object.</p>`,
ex:[{t:"A registry factory, a fluent builder and a thread-safe singleton",code:R`import threading

class Vehicle:
    registry = {}
    def __init_subclass__(cls, kind, **kw):    # subclasses register themselves
        super().__init_subclass__(**kw); Vehicle.registry[kind] = cls
    @staticmethod
    def create(kind, plate): return Vehicle.registry[kind](plate)
    def __init__(self, plate): self.plate = plate
    def __repr__(self): return f"{type(self).__name__}({self.plate})"

class Car(Vehicle, kind="car"): pass
class Bike(Vehicle, kind="bike"): pass
print(Vehicle.create("car", "CAR-1"), Vehicle.create("bike", "BIKE-1"))

class QueryBuilder:
    def __init__(self, table): self.table, self.where, self.lim = table, [], None
    def filter(self, cond): self.where.append(cond); return self      # fluent: return self
    def limit(self, n): self.lim = n; return self
    def build(self):
        q = f"SELECT * FROM {self.table}"
        if self.where: q += " WHERE " + " AND ".join(self.where)
        return q + (f" LIMIT {self.lim}" if self.lim else "")
print(QueryBuilder("users").filter("age > 18").filter("active").limit(10).build())

class Config:
    _instance, _lock = None, threading.Lock()
    def __new__(cls):
        if cls._instance is None:
            with cls._lock:                       # double-checked locking
                if cls._instance is None:
                    new = super().__new__(cls); new.values = {}
                    cls._instance = new           # last: other threads see it from now on
        return cls._instance
Config().values["debug"] = True
print(Config() is Config(), Config().values)`,run:true}],
q:[{q:"You make two pizzas with the same builder, and suddenly the first one has olives too. What went wrong?",a:R`<p>Most likely, both calls of <code>build()</code> handed out the same pizza. The builder made it at the start, every step changes it, and <code>build()</code> only returns it. So the olives for the second pizza land on the one that's already sold.</p>
<pre><code class="py">def build(self):
    return Pizza(list(self.toppings))</code></pre>
<p>The repair: the builder only collects the toppings, and <code>build()</code> makes a new pizza from a <b>copy</b> of the list. The copy matters. Without it there are two pizzas, but they share one list, and the olives are on both again.</p>
<p>One trap is left. The builder still remembers the olives, so a third pizza gets them too. So I take a new builder for each pizza, or <code>build()</code> empties the list at the end.</p>`,f:[["You want to keep a half-finished builder as a template. How do you do that safely?","Let each step return a <b>new</b> builder with one topping more, and leave the old one as it is. Then <code>base.olives()</code> never changes <code>base</code>. The price is one small object for each step."],["When may <code>build()</code> simply return the pizza that the steps have changed?","When each builder makes one thing and is then forgotten: <code>PizzaBuilder().cheese().build()</code>. To be safe, let a second <code>build()</code> raise an error, because a loud mistake is better than a wrong pizza."]]}],
fx:{1:[["New types register themselves with a decorator. You add the file <code>fax.py</code>, but the factory doesn't know it. Why?","Because nobody imports the new file. The decorator runs when Python reads the class, and Python only reads a file when somebody imports it. So <code>import fax</code> has to stand somewhere, for example where the program starts. Or the program imports every file of one folder by itself. Then a new type really is just one new file."]]}});

MORE({id:"lld.strategy",
deep:`<p>Strategy turns a family of interchangeable algorithms into objects with a common interface, so the caller chooses or swaps one at runtime: pricing rules, payment methods, parking spot allocation (nearest, cheapest), elevator scheduling, rate-limiting algorithms. In Python, a strategy can simply be a function passed as an argument; use classes when strategies have configuration or several methods.</p>`,
ex:[{t:"Strategies as classes and as plain functions",code:R`from dataclasses import dataclass

@dataclass
class Spot: id: int; floor: int; distance: int; price: float

class NearestFirst:
    def pick(self, spots): return min(spots, key=lambda s: (s.floor, s.distance))
class CheapestFirst:
    def pick(self, spots): return min(spots, key=lambda s: s.price)

class ParkingLot:
    def __init__(self, spots, strategy): self.free, self.strategy = spots, strategy
    def park(self):
        s = self.strategy.pick(self.free); self.free.remove(s); return s.id

spots = [Spot(1, 2, 5, 3.0), Spot(2, 0, 40, 5.0), Spot(3, 1, 10, 2.0)]
lot = ParkingLot(spots[:], NearestFirst()); print("nearest:", lot.park())
lot.strategy = CheapestFirst(); print("cheapest:", lot.park())    # swapped at runtime

# Python shortcut: the strategy is just a function
def shipping(weight, rule): return rule(weight)
standard = lambda w: 5 + 1.0 * w
express = lambda w: 15 + 2.5 * w
print(shipping(4, standard), shipping(4, express))`,run:true}],
q:[{q:"Strategy versus State: they look the same in code. What's the difference?",a:`<p>Both delegate to an interchangeable object. In Strategy, the client chooses the algorithm and it rarely changes by itself. In State, the object's behaviour changes as its internal state changes, and the state objects usually trigger the transitions (a vending machine moving from Idle to HasMoney).</p>`,
 f:[["Which would you use for 'sort by price/rating/distance'?","Strategy: the user picks the comparison; nothing transitions automatically."]]},
 {q:"How do you choose a strategy without an if/elif chain?",a:`<p>A dict from name to strategy (<code>STRATEGIES = {"nearest": NearestFirst(), ...}</code>), a factory that reads configuration, or dependency injection at construction time. Adding a strategy then means adding one entry.</p>`,
 f:[["Where should strategy selection live?","At the edge (configuration, request handling), not scattered in business logic."]]}]});

MORE({id:"lld.observer",
deep:`<p>The subject keeps a list of observers and notifies them on changes, so the subject doesn't need to know who cares. Watch for: <b>memory leaks</b> (observers never unsubscribed; use weak references or explicit unsubscribe), <b>ordering</b> assumptions between observers, <b>exceptions</b> in one observer stopping others, and <b>synchronous slowness</b> (notify asynchronously via a queue when observers are slow). At system scale the same idea becomes pub/sub over a message broker.</p>`,
ex:[{t:"An event bus with topics, unsubscribe and error isolation",code:R`from collections import defaultdict

class EventBus:
    def __init__(self): self.subs = defaultdict(list)
    def subscribe(self, topic, fn):
        self.subs[topic].append(fn)
        return lambda: self.subs[topic].remove(fn)       # returns an unsubscribe function
    def publish(self, topic, **data):
        for fn in list(self.subs[topic]):
            try:
                fn(**data)
            except Exception as e:                       # one bad observer can't break others
                print(f"  observer {fn.__name__} failed: {e}")

bus = EventBus()
def email(order_id, total): print(f"  email: order {order_id} confirmed ({total})")
def stock(order_id, total): print(f"  inventory: reserve items for {order_id}")
def broken(order_id, total): raise RuntimeError("SMS provider down")
unsub = bus.subscribe("order_placed", email)
bus.subscribe("order_placed", stock); bus.subscribe("order_placed", broken)
print("publish 1"); bus.publish("order_placed", order_id=42, total=99.5)
unsub()
print("publish 2"); bus.publish("order_placed", order_id=43, total=10)`,run:true}],
q:[{q:"Push versus pull observers: what's the difference?",a:`<p>In push, the subject sends the changed data with the notification. In pull, it only signals "something changed" and observers query the state they need. Push is simpler; pull avoids sending data observers don't need and lets each pick what to read.</p>`,
 f:[["The price changes twice before a pull observer asks. What does it see?","Only the last price: the one in between is gone. For a display, that's fine, and it even saves work. But an observer that needs every change, such as a price history, misses one. There, push is the better choice: each message brings its own price along."]]},
 {q:"Where does Observer appear in real systems?",a:`<p>GUI event listeners, React state subscriptions, Django signals, webhooks, Kafka/Pub/Sub consumers, stock price tickers, and notification fan-out after domain events like "order placed".</p>`,
 f:[["What's the risk of too many observers on domain events?","Hidden control flow: it becomes hard to know what happens when an event fires. Document subscribers and keep handlers independent."]]}]});

MORE({id:"lld.decorator",
deep:`<p>The decorator pattern wraps an object in another object with the same interface, adding behaviour before or after delegating: compression around a stream, caching or retries around a repository, toppings on a pizza price. Wrappers stack in any combination, avoiding a subclass for every mix. Python's function decorators (@) apply the same idea to functions.</p>`,
ex:[{t:"Stacking caching and retry wrappers around a data source",code:R`class UserRepo:
    calls = 0
    def get(self, uid):
        UserRepo.calls += 1
        if UserRepo.calls < 3: raise TimeoutError("db timeout")   # the first two calls fail
        return {"id": uid, "name": f"user{uid}"}

class Retry:
    def __init__(self, inner, times=5): self.inner, self.times = inner, times
    def get(self, uid):
        for i in range(self.times):
            try: return self.inner.get(uid)
            except TimeoutError: print(f"  retry {i + 1}")
        raise TimeoutError("gave up")

class Cached:
    def __init__(self, inner): self.inner, self.cache = inner, {}
    def get(self, uid):
        if uid not in self.cache: self.cache[uid] = self.inner.get(uid)
        else: print("  cache hit")
        return self.cache[uid]

repo = Cached(Retry(UserRepo()))      # same .get() interface at every layer
print(repo.get(1)); print(repo.get(1))`,run:true}],
q:[{q:"Decorator pattern versus inheritance for adding features?",a:`<p>Inheritance fixes combinations at compile time and multiplies classes (CachedRetryingRepo, RetryingRepo, CachedRepo…). Decorators combine at runtime with one class per feature, in any order. The cost is more small objects and slightly harder debugging through the layers.</p>`,
 f:[["Does the order of decorators matter?","Yes: Cached(Retry(repo)) caches successful results after retries; Retry(Cached(repo)) would retry around the cache. Choose the order deliberately."]]}],
fx:{0:[["<code>get()</code> fails because the network is down. What should your caching layer do with the error?",R`Let it through and store nothing. Otherwise a fault of one second lives on for as long as the entry does. An answer such as "this user doesn't exist" is something else. The service has really answered, so I may store that too. But only for a short time, because the user may sign up a minute later, and then they'd be told that they don't exist.`]]}});

MORE({id:"lld.state",
deep:`<p>Model an object with distinct modes as a <b>state machine</b>: list the states, the events, and a transition table (state, event → next state, action). Invalid events in a state are rejected explicitly. Implement with state classes (State pattern) when each state has substantial behaviour, or with an enum and a transition dict when the logic is simple. Typical cases: vending machine, order lifecycle, ATM session, traffic light, document workflow, TCP connection.</p>`,
ex:[{t:"An order lifecycle with a transition table",code:R`from enum import Enum, auto

class S(Enum):
    CREATED = auto(); PAID = auto(); SHIPPED = auto(); DELIVERED = auto(); CANCELLED = auto()

TRANSITIONS = {
    (S.CREATED, "pay"): S.PAID,
    (S.CREATED, "cancel"): S.CANCELLED,
    (S.PAID, "ship"): S.SHIPPED,
    (S.PAID, "cancel"): S.CANCELLED,        # refund happens as a side effect
    (S.SHIPPED, "deliver"): S.DELIVERED,
}

class Order:
    def __init__(self): self.state, self.history = S.CREATED, [S.CREATED]
    def fire(self, event):
        nxt = TRANSITIONS.get((self.state, event))
        if nxt is None:
            raise ValueError(f"can't {event} when {self.state.name}")
        if event == "cancel" and self.state is S.PAID: print("  refunding payment")
        self.state = nxt; self.history.append(nxt)

o = Order()
for e in ["pay", "ship", "cancel", "deliver"]:
    try: o.fire(e); print(e, "->", o.state.name)
    except ValueError as err: print("rejected:", err)
print([s.name for s in o.history])`,run:true}],
q:[{q:"Draw the states of a traffic light controller with a pedestrian button.",a:`<p>States: Green, Yellow, Red, plus a pedestrian Walk phase during Red. Events: timer expiry and button press. Green → Yellow on timer (or early if the button was pressed and the minimum green time has passed), Yellow → Red on timer, Red → Walk if a request is pending, Walk → Red → Green on timers. Store "pedestrian requested" as a flag.</p>`,
 f:[["Why separate state from the flag?","The button press doesn't change the light immediately; it's remembered and consulted at the next transition."]]},
 {q:"How do you persist a state machine's state in a database?",a:`<p>Store the current state as a column (an enum or string) and, ideally, an append-only history table of transitions with timestamps and actors. Apply transitions inside a transaction with a check on the expected current state (<code>UPDATE ... WHERE id = ? AND state = 'PAID'</code>) so two concurrent events can't both succeed.</p>`,
 f:[["What is that check called?","Optimistic concurrency control (a conditional update or compare-and-set)."]]}]});

MORE({id:"lld.adapter",
deep:`<p><b>Adapter</b> converts one interface into another that the client expects (wrapping a third-party payment SDK to match your <code>PaymentGateway</code> interface). <b>Facade</b> provides one simple entry point to a complex subsystem (a <code>VideoConverter.convert(file, "mp4")</code> hiding codecs, buffers and muxers). <b>Bridge</b> separates an abstraction from its implementation so both vary independently (shapes × renderers).</p>`,
ex:[{t:"Adapting two payment providers to one interface",code:R`class StripeLike:                       # third-party SDK we can't change
    def create_charge(self, cents, currency, source):
        return {"id": "ch_1", "status": "succeeded", "amount": cents}

class PayPalLike:
    def make_payment(self, total_str, account):
        return ("PAY-9", "COMPLETED")

class StripeAdapter:
    def __init__(self, sdk): self.sdk = sdk
    def charge(self, amount, account):
        r = self.sdk.create_charge(round(amount * 100), "usd", account)
        return r["status"] == "succeeded", r["id"]

class PayPalAdapter:
    def __init__(self, sdk): self.sdk = sdk
    def charge(self, amount, account):
        pid, status = self.sdk.make_payment(f"{amount:.2f}", account)
        return status == "COMPLETED", pid

def checkout(gateway, amount, account):        # depends only on .charge()
    ok, ref = gateway.charge(amount, account)
    print("paid" if ok else "failed", ref)

for g in (StripeAdapter(StripeLike()), PayPalAdapter(PayPalLike())):
    checkout(g, 19.99, "acct_1")`,run:true}],
q:[{q:"Adapter versus Facade: what's the difference?",a:`<p>An adapter makes an existing interface fit an expected one, usually one class to one interface. A facade simplifies a whole subsystem with a new, higher-level interface. Adapter is about compatibility; facade is about simplicity.</p>`,
 f:[["Where is an anti-corruption layer used?","In domain-driven design, a layer of adapters that translates an external or legacy system's model into your own, so its concepts don't leak into your domain."]]}],
fx:{0:[["A customer paid through Stripe last month and wants the money back. Today your config says Adyen. What happens?","If the factory only reads the config, the refund goes to Adyen, and they don't know this payment. So each payment stores the name of its provider, and the provider's own number for it. For a new payment, the config decides. For a refund, the stored name does. So the Stripe adapter has to stay in the program for as long as somebody can still ask for money back."]]}});

MORE({id:"lld.command",
deep:`<p><b>Command</b> wraps a request as an object with <code>execute()</code> (and often <code>undo()</code>), enabling queues, logging, retries, macros and undo/redo stacks. <b>Chain of responsibility</b> passes a request along handlers until one handles it (or each processes and forwards it): middleware pipelines, approval workflows, logging levels, ATM note dispensing, support escalation.</p>`,
ex:[{t:"A text editor with undo/redo using commands",code:R`class Insert:
    def __init__(self, doc, pos, text): self.doc, self.pos, self.text = doc, pos, text
    def execute(self): self.doc.s = self.doc.s[:self.pos] + self.text + self.doc.s[self.pos:]
    def undo(self): self.doc.s = self.doc.s[:self.pos] + self.doc.s[self.pos + len(self.text):]

class Delete:
    def __init__(self, doc, pos, n): self.doc, self.pos, self.n, self.gone = doc, pos, n, ""
    def execute(self):
        self.gone = self.doc.s[self.pos:self.pos + self.n]
        self.doc.s = self.doc.s[:self.pos] + self.doc.s[self.pos + self.n:]
    def undo(self): self.doc.s = self.doc.s[:self.pos] + self.gone + self.doc.s[self.pos:]

class Editor:
    def __init__(self): self.s, self.undos, self.redos = "", [], []
    def run(self, cmd): cmd.execute(); self.undos.append(cmd); self.redos.clear()
    def undo(self):
        if self.undos: c = self.undos.pop(); c.undo(); self.redos.append(c)
    def redo(self):
        if self.redos: c = self.redos.pop(); c.execute(); self.undos.append(c)

e = Editor()
e.run(Insert(e, 0, "hello world")); e.run(Delete(e, 5, 6)); e.run(Insert(e, 5, "!"))
print(e.s); e.undo(); print(e.s); e.undo(); print(e.s); e.redo(); print(e.s)`,run:true},
{t:"Chain of responsibility for the ATM note dispenser",code:R`class NoteHandler:
    def __init__(self, note, nxt=None): self.note, self.nxt = note, nxt
    def dispense(self, amount, out):
        count, rest = divmod(amount, self.note)
        if count: out[self.note] = count
        if rest:
            if not self.nxt: raise ValueError(f"can't dispense remaining {rest}")
            self.nxt.dispense(rest, out)
        return out

chain = NoteHandler(500, NoteHandler(200, NoteHandler(100)))
print(chain.dispense(1800, {}))
try: chain.dispense(150, {})
except ValueError as e: print(e)`,run:true}],
q:[{q:"Why does redo history get cleared when you run a new command?",a:`<p>Redo replays commands undone from the current timeline. A new command creates a different timeline; the undone commands no longer apply to the current document state, so replaying them could corrupt it.</p>`,
 f:[["How do collaborative editors handle undo?","Each user undoes only their own operations, transformed against others' later edits (operational transformation or CRDTs)."]]}],
fx:{1:[["One 500 note and three 200 notes are left, and somebody wants 600. What does your chain do?","It refuses, although it could pay. It takes the 500, finds nothing for the last 100, and gives up. But three notes of 200 make exactly 600. A chain that always takes as many big notes as it can never goes back on that choice. So before it says no, each handler should also try fewer notes and pass more down. With a few kinds of notes, that's quick."]]}});

CON({id:"lld.template",d:"lld",lv:3,after:"lld.command",n:"Template method and hooks",
eli5:`Every recipe for a cake follows the same steps: mix, bake, cool, decorate. A chocolate cake and a lemon cake only differ in some steps. Template method writes the fixed sequence once and lets each cake fill in its own steps.`,
body:`<p>A base class defines the <b>skeleton of an algorithm</b> in one method (the template) and calls abstract or overridable steps that subclasses implement. The order of steps can't be changed by subclasses; only the steps themselves vary.</p>
<p><b>Hooks</b> are optional steps with a default (often doing nothing) that subclasses may override, such as <code>before_save()</code> in frameworks.</p>
<p><b>Examples:</b> a data importer (open → parse → validate → save → report) for CSV and JSON; a game turn (start → roll → move → check win); test frameworks (setUp → test → tearDown); web framework class-based views (dispatch → get/post).</p>
<p><b>Template vs strategy:</b> template method varies steps through inheritance; strategy varies the whole algorithm through composition. Prefer strategy when steps vary independently or need swapping at runtime.</p>`,
keys:["The base class owns the order of steps.","Subclasses fill in steps; hooks are optional steps.","Inheritance-based; strategy is the composition-based alternative.","Common in frameworks: setUp/tearDown, lifecycle hooks."],
q:[{q:"Design a report generator that produces PDF and HTML reports with the same structure.",a:`<p>A base <code>Report</code> with <code>generate()</code> calling <code>header()</code>, <code>body(data)</code>, <code>footer()</code> and a hook <code>add_watermark()</code>. <code>PdfReport</code> and <code>HtmlReport</code> implement the formatting steps. The structure (and any validation around it) lives once in the base class.</p>`,
 f:[["How would you add a CSV format that has no header?","Override header() to do nothing, or make header a hook with an empty default."],["How could you avoid inheritance here?","Pass a renderer object (strategy) with header/body/footer methods into a single Report class."]]},
 {q:"What is the Hollywood principle?","a":`<p>"Don't call us, we'll call you": the framework (base class) controls the flow and calls your code at defined points, instead of your code calling the framework. Template method is one of its main implementations, along with callbacks and dependency injection containers.</p>`,
 f:[["What's the related term?","Inversion of control."]]},
 {q:"What goes wrong if subclasses override the template method itself?","a":`<p>They can reorder or skip mandatory steps (validation, auditing), breaking invariants. Make the template method final by convention (document it, or in Python name it clearly and don't expect overrides; typing.final can mark it for type checkers).</p>`,
 f:[["The template method is final now. Can a subclass still skip the validation?","Yes: it overrides <code>validate()</code> and always returns True. The order is still right, but the step is empty. So a check that nobody may skip shouldn't be a step that can be replaced. Put it directly into the template method, and offer a hook next to it for additional rules."]]}],
ex:[{t:"A data importer with a fixed pipeline and a hook",code:R`from abc import ABC, abstractmethod
import json
from typing import final

class Importer(ABC):
    @final
    def run(self, raw):                    # the template: order is fixed
        rows = self.parse(raw)
        good = [r for r in rows if self.validate(r)]
        self.before_save(good)             # hook
        print(f"{type(self).__name__}: saved {len(good)}/{len(rows)} rows")
        return good
    @abstractmethod
    def parse(self, raw): ...
    def validate(self, row): return bool(row.get("email"))
    def before_save(self, rows): pass      # optional hook

class CsvImporter(Importer):
    def parse(self, raw):
        head, *lines = raw.strip().splitlines()
        keys = head.split(",")
        return [dict(zip(keys, l.split(","))) for l in lines]

class JsonImporter(Importer):
    def parse(self, raw): return json.loads(raw)
    def before_save(self, rows):
        for r in rows: r["email"] = r["email"].lower()

print(CsvImporter().run("name,email\nAda,a@x.com\nBob,\n"))
print(JsonImporter().run('[{"name":"Lin","email":"LIN@X.COM"}]'))`,run:true}],
rel:{c:["lld.strategy","lld.oop","lld.composition"]}});

CON({id:"lld.composite",d:"lld",lv:3,after:"lld.template",n:"Composite and Iterator: trees of objects",
eli5:`A folder can hold files and other folders. Asking a folder "how big are you?" works the same way whether it holds one file or a thousand nested folders: it just asks each thing inside and adds up the answers.`,
body:`<p><b>Composite</b> lets clients treat individual objects (leaves) and groups (composites) through the same interface. A composite holds children and implements operations by delegating to them recursively. Examples: file systems (size, search), UI component trees (render), organisation charts (total salary), menus and sub-menus, expression trees (evaluate), and bundles of products (price).</p>
<p><b>Iterator</b> provides a way to walk a collection without exposing its structure. In Python, implement <code>__iter__</code> (often as a generator) so a composite can be traversed with a plain for loop, depth-first or breadth-first, without the client knowing about children lists.</p>
<p><b>Visitor</b> (often mentioned alongside) adds new operations over a fixed object structure without changing its classes: each node calls <code>visitor.visit_file(self)</code> or <code>visit_folder(self)</code>. It suits compilers (AST passes) but is heavy for most interviews.</p>`,
keys:["Leaf and composite share one interface.","Operations recurse through children.","Make composites iterable with a generator __iter__.","Visitor adds operations to a fixed tree of classes."],
q:[{q:"Design a file system with files and directories supporting size, find-by-extension and ls -R.",a:`<p>An abstract <code>Node</code> (name, parent) with <code>size()</code>; <code>File</code> stores bytes; <code>Directory</code> holds a dict of children and sums their sizes. A generator <code>walk()</code> yields every node depth-first, so find-by-extension is a filter over walk() and ls -R prints paths during the walk. Use a dict for children for O(1) lookup by name when resolving paths.</p>`,
 f:[["How would you make size() fast for huge trees?","Cache each directory's size and update ancestors incrementally when a file changes (walk up the parent pointers)."],["How do you support search filters like size > 5 MB and name contains 'log'?","Specification/filter objects combined with AND/OR, applied during the walk: a small composite of predicates."]]},
 {q:"How would you price a product bundle that can contain other bundles?",a:R`<p>With Composite: products and bundles share one method, <code>price()</code>. A product returns its own price. A bundle adds up the <code>price()</code> of everything in it and takes off its own discount. It never asks what a child is, so a bundle in a bundle in a bundle needs no extra code.</p>
<p>Example: a game for 40 and a card set for 10 are in a box with 10% off. The box costs 45. Put it into a bigger box together with a puzzle for 5, and take 20% off: (45 + 5) × 0.8 = 40. Each discount counts at its own level.</p>
<p>If the tree is big and rarely changes, each bundle can remember its total. Then a new price must clear the totals of all bundles above it. And I'd say where I round: two discounts one after the other can give parts of a cent.</p>`,f:[["How do you prevent a bundle containing itself?","Check for cycles when adding (walk the candidate's descendants to make sure the bundle isn't among them)."]]},
 {q:"A file tree is open and has a million lines, but the window shows only 40. The user drags the scroll bar to the middle. How do you find these 40 lines?",a:R`<p>I jump over whole folders. For that, each folder remembers how many lines it takes up in the view: one if it's closed, and one plus the lines of its children if it's open.</p>
<p>Say I need line 500,000. The first folder at the top takes up 300,000 lines, so I skip it and look for line 200,000 in the rest. The next takes up 250,000, so my line is inside. One of these is the folder's own line, so I look for line 199,999 among its children, in the same way. From there, a generator hands out 40 lines and stops.</p>
<p>A generator alone isn't enough. It can't begin in the middle, so it would walk past half a million lines at every move of the scroll bar.</p>
<p>The price: when a folder is opened or closed, or a file comes or goes, I correct the numbers of the folders above it. That's one per level, and few trees are deep.</p>`,f:[["A program writes 1,000 files into a folder that is closed on the screen. Which numbers change?","None above it: a closed folder takes up one line, however much is in it. Only the folder itself notes that it now has 1,000 more lines inside. When somebody opens it, it suddenly takes up all these lines, and then the folders above get corrected."],["One folder has 100,000 files directly in it. What gets slow, and what do you do?","Finding the place inside it, because I skip its children one by one. So this folder keeps running totals as well: after which line each child ends. In this sorted list, a binary search needs about 17 steps. The price: when a folder among the children is opened, all the totals after it change."]]}],
ex:[{t:"A file system composite with a generator iterator",code:R`class Node:
    def __init__(self, name): self.name, self.parent = name, None
    def path(self):
        return (self.parent.path().rstrip("/") + "/" + self.name) if self.parent else self.name

class File(Node):
    def __init__(self, name, size): super().__init__(name); self._size = size
    def size(self): return self._size
    def __iter__(self): yield self

class Directory(Node):
    def __init__(self, name): super().__init__(name); self.children = {}
    def add(self, node): node.parent = self; self.children[node.name] = node; return node
    def size(self): return sum(c.size() for c in self.children.values())
    def __iter__(self):                       # depth-first, lazily
        yield self
        for c in self.children.values(): yield from c

root = Directory("/")
src = root.add(Directory("src")); docs = root.add(Directory("docs"))
src.add(File("app.py", 1200)); src.add(File("util.py", 300))
docs.add(File("guide.md", 5000)); root.add(File("README.md", 800))

print("total:", root.size(), "src:", src.size())
print([n.path() for n in root if isinstance(n, File) and n.name.endswith(".py")])
for n in root: print(("[d] " if isinstance(n, Directory) else "    ") + n.path())`,run:true}],
rel:{c:["lld.oop","pydeep.generators","dsa.tree"]}});

CON({id:"lld.proxy",d:"lld",lv:3,after:"lld.adapter",n:"Proxy and Flyweight: controlling access and sharing state",
eli5:`A receptionist is a proxy for a busy manager: they answer simple questions, check if you're allowed in, and only disturb the manager when needed. Flyweight is like a library lending the same encyclopaedia to everyone instead of printing a copy per reader.`,
body:`<p><b>Proxy</b> stands in front of a real object with the same interface and controls access to it:</p>
<ul><li><b>Virtual proxy:</b> lazy loading: create the expensive object (a high-resolution image, a DB connection) only on first use.</li>
<li><b>Protection proxy:</b> checks permissions before forwarding calls.</li>
<li><b>Remote proxy:</b> a local stub that forwards calls over the network (gRPC stubs, RPC clients).</li>
<li><b>Caching / logging proxy:</b> adds caching, metrics or rate limits around calls.</li></ul>
<p>Proxy and decorator look alike in code; the intent differs: a proxy controls access to one subject (often managing its lifecycle), while decorators add stackable behaviour.</p>
<p><b>Flyweight</b> shares the immutable, common part of many fine-grained objects (intrinsic state) and passes the varying part (extrinsic state) in from outside. A text editor shares one glyph object per character/font combination; a game shares one tree model for thousands of trees, storing only positions per instance. Python's interning of small ints and strings is a flyweight.</p>`,
keys:["Proxy: same interface, controls access (lazy, protection, remote, caching).","Decorator adds behaviour; proxy manages access to a subject.","Flyweight: share immutable intrinsic state; pass extrinsic state in.","Use a factory cache to hand out shared flyweights."],
q:[{q:"Implement lazy loading for large images in a document viewer.",a:`<p>An <code>ImageProxy</code> with the same <code>display()</code> interface stores only the file path and dimensions. On the first <code>display()</code>, it creates the real <code>Image</code> (loading the bytes) and delegates; later calls reuse it. The document can be opened instantly and only visible images are loaded.</p>`,
 f:[["How would you limit memory if the user scrolls through thousands of images?","Keep loaded images in an LRU cache with a size budget; the proxy reloads an evicted image when needed."]]},
 {q:"Where does a protection proxy fit compared with putting checks in the service itself?",a:`<p>A proxy (or middleware) centralises cross-cutting authorisation so services stay focused on business logic and checks can't be forgotten in one method. For fine-grained, data-dependent rules (only the owner can edit this document), the check often still needs domain knowledge inside the service.</p>`,
 f:[["What's the system-design version of this?","An API gateway or service mesh sidecar that authenticates and rate-limits requests before they reach services."]]},
 {q:"How much memory can a flyweight save in a game with 1 million trees?",a:`<p>If each tree stored its own 2 MB mesh and textures, that's 2 TB. With a flyweight, a few shared TreeType objects hold the mesh (a few MB in total) and each tree stores only position, scale and a type reference, perhaps 32 bytes: about 32 MB for a million trees.</p>`,
 f:[["Why must flyweight state be immutable?","Because it's shared: one tree changing the shared model would change every tree using it."]]}],
ex:[{t:"A virtual + protection proxy, and a flyweight factory",code:R`class Document:
    def __init__(self, name):
        print(f"  (loading {name} from storage...)")
        self.name, self.text = name, f"contents of {name}"
    def read(self): return self.text

class DocumentProxy:
    def __init__(self, name, user, acl): self.name, self.user, self.acl, self._real = name, user, acl, None
    def read(self):
        if self.user not in self.acl.get(self.name, set()):
            raise PermissionError(f"{self.user} may not read {self.name}")
        if self._real is None: self._real = Document(self.name)   # lazy
        return self._real.read()

acl = {"plan.txt": {"ada"}}
p = DocumentProxy("plan.txt", "ada", acl)
print("proxy created, nothing loaded yet")
print(p.read()); print(p.read())                  # loads once
try: DocumentProxy("plan.txt", "eve", acl).read()
except PermissionError as e: print(e)

class TreeType:                                  # intrinsic, shared, immutable
    def __init__(self, species, mesh_mb): self.species, self.mesh_mb = species, mesh_mb
_types = {}
def tree_type(species):
    if species not in _types: _types[species] = TreeType(species, 2)
    return _types[species]

forest = [(x, x * 2, tree_type("oak" if x % 3 else "pine")) for x in range(100_000)]
print(len(forest), "trees share", len(_types), "models:", sorted(_types))`,run:true}],
rel:{c:["lld.decorator","lld.adapter","hld.caching"]}});

MORE({id:"lld.approach",
deep:`<p><b>A 45-minute LLD plan:</b> (1) 5 min requirements: core use cases, actors, out of scope; (2) 5 min entities and relationships (nouns become classes, verbs become methods); (3) 10 min class design with key fields and methods, and the patterns where they help; (4) 15 min code the core flow (in Python: dataclasses, enums, a service class orchestrating); (5) 5 min concurrency, extensibility and edge cases; (6) leave time for questions.</p>
<p>Keep the core flow working end to end before adding features. Name things after the domain (ParkingSpot, Ticket) and separate entities (data), services (operations) and strategies (pluggable policies).</p>`,
ex:[{t:"From requirements to classes: a coffee-shop order system",h:`<ul><li><b>Requirements:</b> customers order drinks with options; pay; baristas see a queue; status updates.</li>
<li><b>Nouns → classes:</b> Customer, Order, OrderItem, Drink, Option, Payment, Barista, OrderQueue.</li>
<li><b>Verbs → methods:</b> place_order, add_item, pay, next_order, mark_ready.</li>
<li><b>Patterns:</b> Decorator or price rules for options; State for the order lifecycle (Placed → Paid → Preparing → Ready → Collected); Observer to notify the customer when ready; Strategy for pricing (happy hour).</li>
<li><b>Concurrency:</b> two baristas taking the same order → atomic next_order with a lock or queue.</li></ul>`}],
q:[{q:"How do you decide which classes to create from a problem statement?",a:`<p>Underline the nouns in the requirements (candidates for classes) and the verbs (candidates for methods). Drop nouns that are just attributes (a colour, a name), merge synonyms, and look for things with their own lifecycle or rules (a Ticket, a Booking). Then assign each behaviour to the class that owns the data it needs.</p>`,
 f:[["What's a sign you have a 'God class'?","A manager/service class that knows everything and every other class is a plain data holder; split responsibilities by domain concept."]]}],
fx:{1:[["You said trade-offs. How would you say one out loud, for example for a parking lot?",R`"I keep the free spots in a list and search it for each car. That's O(n), but with 500 spots nobody will notice. With a million, I'd keep a stack of free spots for each size: quicker, but more code. Is the simple way all right for now?" So they hear two ways, the price of each, and my decision. Without a decision, pros and cons don't help anybody.`]]}});

MORE({id:"lld.concurrency",
deep:`<p><b>Concurrency problems in LLD rounds:</b> two users booking the same seat, two cars taking the same spot, double withdrawal from an account, two baristas picking the same order. <b>Tools:</b> a lock around the critical section (keep it small), per-resource locks instead of one global lock, atomic compare-and-set, optimistic locking with version numbers, thread-safe queues for producer–consumer, and database transactions or unique constraints when state lives in a DB.</p>`,
ex:[{t:"Seat booking: a race without a lock, fixed with per-seat locks",code:R`import threading, time

class Theatre:
    def __init__(self, seats):
        self.owner = {s: None for s in seats}
        self.locks = {s: threading.Lock() for s in seats}     # fine-grained locks
    def book_unsafe(self, seat, user):
        if self.owner[seat] is None:
            time.sleep(0.001)                                  # widen the race window
            self.owner[seat] = user; return True
        return False
    def book(self, seat, user):
        with self.locks[seat]:
            if self.owner[seat] is None:
                self.owner[seat] = user; return True
            return False

def race(method):
    t = Theatre(["A1"]); wins = []
    def attempt(u):
        if getattr(t, method)("A1", u): wins.append(u)
    ths = [threading.Thread(target=attempt, args=(f"user{i}",)) for i in range(5)]
    for th in ths: th.start()
    for th in ths: th.join()
    return wins

print("unsafe winners:", race("book_unsafe"))   # often several 'winners'
print("locked winners:", race("book"))          # exactly one`,after:`<p>Run this on your own machine: the in-browser Python has no real threads.</p>`}],
q:[{q:"In a Java service, each request holds the lock on the price list for 2 ms. So only 500 a second get through. The prices change once an hour. What do you do?",a:R`<p>I make a price list that nobody changes any more once it's finished. Then reading it needs no lock. One variable points to the current list. Each request takes this reference once, at the start, and works with that list to the end.</p>
<p>For a new price, I copy the list, change the copy, and then point the variable to it. This last step happens in one go. So a request gets the old list or the new one, never a mix.</p>
<p>Those who change prices still need a lock. If two of them copied the same old list, one change would be lost. And in Java, the variable must be <code>volatile</code>, or another thread may go on with the old list for ever.</p>
<p>The cost is a whole copy per change. Once an hour, nobody notices that. With a hundred changes a second, I'd think again.</p>`,f:[["Wouldn't a read-write lock do as well?","With these numbers, yes: all the readers get in together. But before each change, the writer has to wait until the last reader is out, and whoever comes in the meantime usually waits too. With the copy, readers never wait. I'd take the read-write lock if the data is so big, or changes so often, that copying costs too much."],["You build the same in Python, and still only 500 requests a second get through. Why?","Because now the GIL is the limit. In the usual Python, only one thread at a time can calculate. If the 2 ms are pure calculation, 500 requests fill a whole second, with or without my lock. So I'd start several processes, and each of them keeps its own copy of the list. A new price then has to reach all of them."]]}],
fx:{0:[["Somebody wants three seats next to each other, all of them or none. How do you do that?","With one UPDATE for all three, inside a transaction: <code>WHERE id IN (?, ?, ?) AND held_by IS NULL</code>. Then I count the changed rows. Three: all are mine. Fewer: somebody has one of them already, so I roll back, and the others are free again. I mustn't take them one by one and keep what I get. Then two people could each end up with only a part."]]}});

MORE({id:"lld.parking",
deep:`<p><b>Core classes:</b> ParkingLot (floors, entry/exit gates), Floor (spots by type), Spot (id, type, occupied), Vehicle (plate, type), Ticket (id, vehicle, spot, entry time), FeeStrategy (hourly, flat, by vehicle type), SpotAllocationStrategy (nearest to gate, by floor), Payment. <b>Key flows:</b> park → find a compatible free spot → create a ticket; unpark → compute fee → pay → free spot. Keep free spots per type in sets or heaps for fast allocation, and make allocation atomic.</p>`,
ex:[{t:"A compact parking lot with allocation and fee strategies",code:R`import heapq, itertools, math
from enum import Enum

class VT(Enum): BIKE = 1; CAR = 2; TRUCK = 3
FITS = {VT.BIKE: [VT.BIKE, VT.CAR, VT.TRUCK], VT.CAR: [VT.CAR, VT.TRUCK], VT.TRUCK: [VT.TRUCK]}

class Lot:
    def __init__(self, layout):               # layout: {spot_type: [(floor, spot_no), ...]}
        self.free = {t: list(spots) for t, spots in layout.items()}
        for h in self.free.values(): heapq.heapify(h)     # nearest = lowest (floor, no)
        self.tickets, self.ids = {}, itertools.count(1)
    def park(self, plate, vtype, now):
        for t in FITS[vtype]:                 # smallest fitting spot type first
            if self.free.get(t):
                spot = heapq.heappop(self.free[t]); tid = next(self.ids)
                self.tickets[tid] = (plate, t, spot, now); return tid, spot
        raise RuntimeError("lot full for " + vtype.name)
    def leave(self, tid, now, rate={VT.BIKE: 1, VT.CAR: 2, VT.TRUCK: 5}):
        plate, t, spot, start = self.tickets.pop(tid)
        heapq.heappush(self.free[t], spot)
        hours = max(1, math.ceil((now - start) / 60))
        return plate, hours * rate[t]

lot = Lot({VT.BIKE: [(0, 1)], VT.CAR: [(0, 2), (1, 1)], VT.TRUCK: [(0, 9)]})
t1, s1 = lot.park("BIKE-1", VT.BIKE, now=0)
t2, s2 = lot.park("BIKE-2", VT.BIKE, now=5)     # bike spots full -> uses a car spot
t3, s3 = lot.park("CAR-1", VT.CAR, now=10)
print(s1, s2, s3)
print(lot.leave(t2, now=130))                    # 3 hours at the car-spot rate
try: lot.park("TRUCK-1", VT.TRUCK, 0); lot.park("TRUCK-2", VT.TRUCK, 0)
except RuntimeError as e: print(e)`,run:true}],
q:[{q:"How would you show the number of free spots per floor on a display board at the entrance?",a:`<p>Keep counters per floor and spot type, updated on every park/unpark, and have the display observe lot events (Observer) rather than scanning all spots. With multiple gates on different machines, publish events to a shared store or message bus.</p>`,
 f:[["The board says 3 free, but the floor is full. How can that happen?",R`A message got lost, for example, and a counter that only goes up and down by 1 never repairs itself. So I send the number itself, "floor 2: 0 free", and not "one less". Then the next message puts the board right. And at night, when it's quiet, the system counts the spots again and corrects the counter.`]]}],
fx:{1:[["Twenty large spots are free on one floor, and still the bus finds no place. How can that be, and what helps?","The free spots aren't next to each other. Cars come and go, and after some hours there's a gap here and a gap there, but never five in a row. You can't move a parked car, so choose well when it arrives: put it into the shortest gap, and keep the long ones whole. A row only for buses is safer still, but it's often empty."]]}});

MORE({id:"lld.library",
deep:`<p><b>Core classes:</b> Book (ISBN, title, authors), BookItem/Copy (barcode, status, rack), Member (id, account status, active loans), Loan (copy, member, issued, due, returned), Reservation (queue per book), Fine (computed by a FinePolicy strategy), Catalog (search by title/author/subject), Notification (Observer for due dates and reserved books becoming available). Business rules (max loans, loan period by member type) live in a policy object, not scattered across classes.</p>`,
ex:[{t:"Checkout, return with fines, and a reservation queue",code:R`from collections import deque
from datetime import date, timedelta

class Library:
    MAX_LOANS, LOAN_DAYS, FINE_PER_DAY = 3, 14, 0.5
    def __init__(self):
        self.copies = {}          # barcode -> isbn
        self.available = {}       # isbn -> set of barcodes
        self.loans = {}           # barcode -> (member, due)
        self.holds = {}           # isbn -> deque of members
        self.by_member = {}
    def add_copy(self, isbn, barcode):
        self.copies[barcode] = isbn; self.available.setdefault(isbn, set()).add(barcode)
    def checkout(self, member, isbn, today):
        if len(self.by_member.get(member, [])) >= self.MAX_LOANS: return "limit reached"
        q = self.holds.setdefault(isbn, deque())
        ahead = q.index(member) if member in q else len(q)      # people who were first
        if ahead >= len(self.available.get(isbn, ())):          # every free copy is theirs
            if member not in q: q.append(member)
            return f"waiting, number {ahead + 1}"
        if member in q: q.remove(member)
        bc = self.available[isbn].pop()
        self.loans[bc] = (member, today + timedelta(days=self.LOAN_DAYS))
        self.by_member.setdefault(member, []).append(bc)
        return f"issued {bc}, due {self.loans[bc][1]}"
    def checkin(self, bc, today):
        member, due = self.loans.pop(bc); self.by_member[member].remove(bc)
        isbn = self.copies[bc]; self.available[isbn].add(bc)
        fine = max(0, (today - due).days) * self.FINE_PER_DAY
        waiting = self.holds.get(isbn)
        note = f"; notify {waiting[0]}" if waiting else ""
        return f"returned, fine {fine:.2f}{note}"

lib = Library(); lib.add_copy("978-0", "C1")
d = date(2026, 1, 1)
print(lib.checkout("ana", "978-0", d))
print(lib.checkout("ben", "978-0", d))
print(lib.checkin("C1", d + timedelta(days=20)))
print(lib.checkout("cy", "978-0", d + timedelta(days=21)))
print(lib.checkout("ben", "978-0", d + timedelta(days=21)))`,run:true}],
q:[{q:"How would you implement search by title, author or subject efficiently?",a:`<p>In memory: dicts from normalised keyword → set of ISBNs (an inverted index), intersecting sets for multi-word queries. At scale: a search engine (Elasticsearch/OpenSearch) indexed from the catalogue database. The Catalog class hides which one is used.</p>`,
 f:[["How do you keep the index in sync when books are added?","Update it in the same method that adds the book (in memory), or publish a 'book added' event that the indexer consumes (at scale)."]]}],
fx:{1:[["The limit falls from 10 to 5, and a member has 8 books at home. What does your check do?","It only decides about the next book. The 8 loans stay as they are, with their old due dates, and the member can borrow again when fewer than 5 are left. For that, the check must say <code>loans >= limit</code>. With <code>loans == limit</code>, the 8 would get through, and this member could borrow more and more."]]}});

MORE({id:"lld.vending",
deep:`<p><b>States:</b> Idle → HasMoney (coins inserted) → Dispensing → Idle, plus OutOfStock and Maintenance. <b>Events:</b> insert coin, select product, cancel, refill. <b>Rules:</b> reject selection without enough money, return change using the fewest coins available (greedy works for canonical coin sets; check feasibility), refund on cancel, and keep inventory per slot.</p>`,
ex:[{t:"A vending machine as a state machine with change-making",code:R`class Vending:
    def __init__(self, stock, prices, coins):
        self.stock, self.prices, self.coins = stock, prices, coins   # coins: {denom: count}
        self.state, self.balance, self.inserted = "IDLE", 0, []
    def insert(self, coin):
        if coin not in self.coins: return f"reject {coin}"
        self.coins[coin] += 1; self.balance += coin; self.state = "HAS_MONEY"
        self.inserted.append(coin)
        return f"balance {self.balance}"
    def _change(self, amount):
        out = {}
        for d in sorted(self.coins, reverse=True):
            n = min(amount // d, self.coins[d])
            if n: out[d] = n; amount -= d * n
        return out if amount == 0 else None
    def select(self, item):
        if self.state != "HAS_MONEY": return "insert money first"
        if self.stock.get(item, 0) == 0: return f"{item} sold out"
        price = self.prices[item]
        if self.balance < price: return f"need {price - self.balance} more"
        change = self._change(self.balance - price)
        if change is None: return "can't make change; use exact amount or cancel"
        for d, n in change.items(): self.coins[d] -= n
        self.stock[item] -= 1
        self.state, self.balance, self.inserted = "IDLE", 0, []
        return f"dispense {item}, change {change}"
    def cancel(self):
        refund = self.inserted                        # the same coins, so it can never fail
        for c in refund: self.coins[c] -= 1
        self.state, self.balance, self.inserted = "IDLE", 0, []
        return f"refund {refund}"

m = Vending({"cola": 1, "chips": 0}, {"cola": 35, "chips": 25}, {25: 2, 10: 3, 5: 1})
print(m.select("cola"), "|", m.insert(25), "|", m.select("cola"), "|", m.insert(25))
print(m.select("chips"), "|", m.select("cola"), "|", m.insert(10), "|", m.cancel())`,run:true}],
q:[{q:"How do you handle a power failure in the middle of dispensing?",a:`<p>Persist the transaction state before acting (money received, item selected), dispense, then mark complete. On restart, recover incomplete transactions: if dispensing wasn't confirmed by the sensor, refund or retry. Hardware usually reports success through a drop sensor.</p>`,
 f:[["Which design principle does that illustrate?","Write-ahead logging: record intent durably before performing the action, so recovery knows what to finish or undo."]]},
 {q:"How would you support card payments as well as coins?",a:`<p>Introduce a <code>PaymentMethod</code> strategy (CoinPayment, CardPayment) that the HasMoney state uses to authorise an amount. Card payments authorise the exact price, capture after dispensing and void on failure; no change-making is needed.</p>`,
 f:[["Why authorise then capture?","So the customer is only charged if the item is actually dispensed; a failed dispense voids the authorisation."]]}]});

MORE({id:"lld.locker",
deep:`<p><b>Core classes:</b> LockerLocation (address, lockers), Locker (id, size, state), Package (id, size, order), Assignment (package, locker, code, expiry), CodeGenerator, Notifier. <b>Flows:</b> courier deposits → system assigns the smallest free locker that fits → generates a one-time code → notifies the customer; customer enters code → locker opens → assignment closes; expired packages are returned to the courier queue.</p>`,
ex:[{t:"Locker assignment by smallest fitting size with one-time codes",code:R`import secrets, bisect

SIZES = ["S", "M", "L"]
class LockerSite:
    KEEP_DAYS = 3
    def __init__(self, lockers):                      # {locker_id: size}
        self.free = {s: sorted(i for i, z in lockers.items() if z == s) for s in SIZES}
        self.by_code = {}
    def deposit(self, package_id, size, today):
        for s in SIZES[SIZES.index(size):]:           # smallest that fits
            if self.free[s]:
                locker = self.free[s].pop(0)
                code = f"{secrets.randbelow(10**6):06d}"
                while code in self.by_code: code = f"{secrets.randbelow(10**6):06d}"
                self.by_code[code] = (locker, s, package_id, today + self.KEEP_DAYS)
                return locker, code
        return None, None
    def pickup(self, code, today):
        if code not in self.by_code or today > self.by_code[code][3]: return "invalid code"
        locker, pkg = self.release(code)                 # single use
        return f"open {locker}: package {pkg}"
    def release(self, code):
        locker, s, pkg, _ = self.by_code.pop(code)
        bisect.insort(self.free[s], locker)
        return locker, pkg
    def sweep(self, today):                              # once a day: send forgotten parcels back
        late = [c for c, entry in self.by_code.items() if today > entry[3]]
        return [self.release(c) for c in late]

site = LockerSite({"A1": "S", "A2": "M", "B1": "L"})
l1, c1 = site.deposit("P1", "S", 1); l2, c2 = site.deposit("P2", "S", 1); l3, c3 = site.deposit("P3", "M", 2)
print(l1, l2, l3)                       # A1, then A2 (M), then B1 (L)
print(site.deposit("P4", "S", 2))        # (None, None): full
print(site.pickup(c1, 2), "|", site.pickup(c1, 2))
print(site.pickup(c2, 5), "|", site.sweep(5))    # P2 was kept until day 4`,run:true}],
q:[{q:"How do you make pickup codes secure?",a:R`<p>A code must be hard to guess, and useless once it's been used. For that I need several measures together:</p>
<ul><li>Random digits from a secure source, such as Python's <code>secrets</code>, never 1001, 1002, 1003.</li>
<li>Each code belongs to one station, so a guess only counts there.</li>
<li>After a few wrong tries, the station takes a pause. Without it, somebody could try codes all night.</li>
<li>The code is deleted as soon as the door has opened, and it expires with the parcel.</li></ul>
<p>In the database I don't store the code itself, but a hash that needs a secret key (HMAC). A plain hash isn't enough: whoever steals the table can hash all one million six-digit codes in a few seconds and compare.</p>
<p>The price of the pause: somebody who types nonsense also stops honest customers for a few minutes.</p>`,f:[["What changes if customers can hold up a QR code instead of typing?","The code can be long, for example 32 random characters, because nobody has to type it. Nobody can guess that, so the scanner needs no pause and goes on working while the keypad is blocked. The other rules stay: it works once, and it expires with the parcel. And the keypad stays too, for people without a smartphone or with an empty battery."]]},
 {q:"How do you handle packages not collected before expiry?",a:`<p>A scheduled job (or delayed message) checks assignments past their expiry, invalidates the code, notifies the customer, and adds the package to the courier's return list; the locker frees when the courier removes it.</p>`,
 f:[["Why not free the locker immediately at expiry?","The package is still physically inside; the locker frees only when the courier confirms removal."]]}]});

MORE({id:"lld.elevator",
deep:`<p><b>Core classes:</b> Building, Elevator (id, current floor, direction, state, a set of target floors), Request (floor, direction, from inside or outside), Dispatcher with a scheduling strategy, Door, Display. <b>Scheduling:</b> SCAN/LOOK (keep moving in one direction serving requests on the way, reverse when none remain ahead), nearest-car for hall calls with a cost function (distance, direction match, load), and destination dispatch for high-rise buildings.</p>`,
ex:[{t:"One elevator with LOOK scheduling",code:R`class Elevator:
    def __init__(self): self.floor, self.dir, self.up, self.down = 0, 0, set(), set()
    def request(self, f):
        if f > self.floor: self.up.add(f)
        elif f < self.floor: self.down.add(f)
    def step(self):
        if self.dir >= 0 and self.up:
            self.dir = 1; nxt = min(self.up); self.up.discard(nxt)
        elif self.down:
            self.dir = -1; nxt = max(self.down); self.down.discard(nxt)
        elif self.up:
            self.dir = 1; nxt = min(self.up); self.up.discard(nxt)
        else:
            self.dir = 0; return None
        self.floor = nxt; return nxt

e = Elevator()
for f in [5, 2, 8]: e.request(f)
order = [e.step()]            # going up: 2
e.request(1)                  # someone below calls while we go up
order += [e.step() for _ in range(4)]
print(order)                  # [2, 5, 8, 1, None]: finish going up, then come down`,run:true}],
q:[{q:"How would the dispatcher pick which of several elevators serves a hall call?",a:`<p>Compute a cost for each elevator: distance to the call floor, plus a penalty if it's moving away or in the opposite direction, plus a load penalty if nearly full. Assign the lowest cost. The cost function is a Strategy, so it can change by time of day (morning up-peak favours the lobby).</p>`,
 f:[["What is destination dispatch?","Passengers enter their destination in the lobby; the system groups people going to nearby floors into the same car, reducing stops."]]}],
fx:{0:[["A technician takes one lift out of service. What happens to the calls that it already has?","The calls from the floors go back to the dispatcher, and it gives them to other lifts. The stops pressed inside can't be handed on: those people are standing in this lift. So it accepts nothing new from outside, finishes these stops, and then switches off. In a fire alarm, another rule counts: in many buildings, every lift goes straight to the exit floor."]]}});

MORE({id:"lld.snake",
deep:`<p><b>Core classes:</b> Game (players queue, board, dice, winner), Board (size, jumps map from start to end for snakes and ladders), Player (name, position), Dice (Strategy: normal, loaded for tests, multiple dice). Keep rules in the Game and data in the Board. Making the dice injectable makes the game deterministic in tests.</p>`,
ex:[{t:"Snakes and ladders with injectable dice",code:R`from collections import deque
import random, itertools

class Board:
    def __init__(self, size, jumps):
        for a, b in jumps.items():
            if not (0 < a < size and 0 < b <= size): raise ValueError(f"bad jump {a} -> {b}")
            if b in jumps: raise ValueError(f"{b} would jump again")      # no chains
        self.size, self.jumps = size, jumps
    def move(self, pos, roll):
        nxt = pos + roll
        if nxt > self.size: return pos                 # must land exactly on the last square
        return self.jumps.get(nxt, nxt)

class Game:
    def __init__(self, board, players, dice):
        self.board, self.turns, self.dice = board, deque(players), dice
        self.pos = {p: 0 for p in players}
    def play(self, max_turns=500):
        for _ in range(max_turns):
            p = self.turns.popleft(); roll = self.dice()
            self.pos[p] = self.board.move(self.pos[p], roll)
            if self.pos[p] == self.board.size: return p
            self.turns.append(p)

board = Board(30, {3: 22, 5: 8, 11: 26, 20: 29, 17: 4, 19: 7, 27: 1, 21: 9})
fixed = itertools.cycle([2, 4, 6, 1, 3, 5])       # deterministic dice for testing
print("winner:", Game(board, ["ana", "ben"], lambda: next(fixed)).play())
random.seed(1)
print("winner:", Game(board, ["ana", "ben", "cy"], lambda: random.randint(1, 6)).play())`,run:true}],
q:[{q:"What's the minimum number of dice rolls to reach the last square?",a:`<p>BFS over squares: from each square, rolls 1–6 lead to the next squares (after applying snakes and ladders). The BFS level at which the final square is reached is the minimum number of rolls. O(n).</p>`,
 f:[["Why BFS and not DP left to right?","Snakes jump backwards, so squares don't form a DAG in index order; BFS handles arbitrary edges."]]},
 {q:"How would you generalise the design to other board games like Ludo?",a:`<p>Extract a generic Game loop (turns, rules, win check) with pluggable Rules, Board and Piece types. Ludo adds multiple pieces per player, capture rules and safe squares, implemented as a different Rules strategy over the same turn engine.</p>`,
 f:[["Which pattern fits the turn loop?","Template method: the base game defines take_turn → validate → apply → check_win, and each game fills in the steps."]]}]});

MORE({id:"lld.tictactoe",
deep:`<p><b>O(1) win check:</b> instead of scanning the board after each move, keep counters per row, per column and for the two diagonals: add +1 for player X and −1 for player O; a counter reaching ±n means a win. <b>Classes:</b> Game (board, players, current turn, status), Board (cells, place, is_full), Player (symbol, strategy: human or AI), WinChecker. For Connect Four, gravity drops a piece into the lowest free row of a column, and the win check looks for four in a row through the last move in four directions.</p>`,
ex:[{t:"Tic-tac-toe with an O(1) win check, and a minimax AI",code:R`class TicTacToe:
    def __init__(self, n=3):
        self.n, self.rows, self.cols = n, [0] * n, [0] * n
        self.diag = self.anti = 0; self.board = [["."] * n for _ in range(n)]
        self.turn, self.winner = 1, 0
    def move(self, r, c, player):          # player 1 -> 'X' (+1), player 2 -> 'O' (-1)
        if self.winner: raise ValueError("the game is over")
        if player != self.turn: raise ValueError("not your turn")
        if not (0 <= r < self.n and 0 <= c < self.n): raise ValueError("off the board")
        if self.board[r][c] != ".": raise ValueError("occupied")
        v = 1 if player == 1 else -1; self.board[r][c] = "X" if v == 1 else "O"
        self.rows[r] += v; self.cols[c] += v
        if r == c: self.diag += v
        if r + c == self.n - 1: self.anti += v
        if self.n in map(abs, (self.rows[r], self.cols[c], self.diag, self.anti)): self.winner = player
        self.turn = 3 - player             # 1 -> 2, 2 -> 1
        return self.winner

g = TicTacToe()
for r, c, p in [(0, 0, 1), (1, 1, 2), (0, 1, 1), (2, 2, 2), (0, 2, 1)]:
    w = g.move(r, c, p)
print("\n".join("".join(row) for row in g.board), "\nwinner:", w)

from functools import cache
LINES = [(0,1,2),(3,4,5),(6,7,8),(0,3,6),(1,4,7),(2,5,8),(0,4,8),(2,4,6)]
@cache
def minimax(b, turn):                       # b is a 9-char string; returns (score, move)
    for a, x, y in LINES:
        if b[a] != "." and b[a] == b[x] == b[y]: return (1 if b[a] == "X" else -1), None
    if "." not in b: return 0, None
    moves = [i for i, ch in enumerate(b) if ch == "."]
    results = [(minimax(b[:i] + turn + b[i+1:], "O" if turn == "X" else "X")[0], i) for i in moves]
    return max(results) if turn == "X" else min(results)
print("perfect play from empty board scores", minimax("." * 9, "X")[0])   # 0: a draw`,run:true}],
q:[{q:"How would you make an unbeatable computer player?",a:R`<p>With <b>minimax</b>. Before each move, the computer works through every way the game can go on, right to the end. Then it takes the move with the best result it can be sure of.</p>
<p>A win counts +1, a draw 0, a loss −1. When it's the computer's turn, it takes the move with the highest score. When it's the opponent's turn, it expects the reply with the lowest score. So it assumes that the opponent never makes a mistake.</p>
<p>Fewer than 6,000 different positions can come up in tic-tac-toe, so a program can search them all. A cache (memoisation) scores each position only once, and alpha-beta pruning skips moves that can't change the result any more. Unbeatable doesn't mean that it always wins: if both sides play perfectly, the game is a draw.</p>`,f:[["Would minimax work for chess?","Not exhaustively; real engines search a limited depth with alpha-beta pruning and an evaluation function (or neural networks) to score non-final positions."]]}],
fx:{0:[["The board has no edge any more, and five in a row wins. What do you have to change?","Only how the board is stored, if I start from the Connect Four check. For five in a row, it looks at 32 cells at most, and it needs no edge. But a grid of lists needs a size. So the pieces go into a dict, with (row, column) as the key, and a missing key means empty. One thing is gone, though: the draw by a full board."]]}});

MORE({id:"lld.splitwise",
deep:`<p><b>Core classes:</b> User, Group, Expense (payer, amount, participants, split type), Split strategies (equal, exact amounts, percentages, shares), BalanceSheet (net balance per user, or a ledger of who owes whom), and a settle-up simplifier. Store money as integer cents to avoid floating-point drift; distribute leftover cents deterministically when splitting equally.</p>`,
ex:[{t:"Splits in cents and simplifying debts",code:R`from collections import defaultdict
import heapq

def equal_split(amount_cents, people):
    base, extra = divmod(amount_cents, len(people))
    return {p: base + (1 if i < extra else 0) for i, p in enumerate(people)}   # leftover cents go to the first few

balances = defaultdict(int)          # positive = is owed, negative = owes
def add_expense(payer, amount_cents, shares):
    for person, share in shares.items():
        balances[person] -= share
    balances[payer] += amount_cents

add_expense("ana", 10000, equal_split(10000, ["ana", "ben", "cy"]))    # 100.00 three ways
add_expense("ben", 6000, {"ana": 1000, "cy": 5000, "ben": 0})           # exact split
print({k: v / 100 for k, v in balances.items()})

def settle(bal):
    creditors = [(-v, p) for p, v in bal.items() if v > 0]
    debtors = [(v, p) for p, v in bal.items() if v < 0]
    heapq.heapify(creditors); heapq.heapify(debtors); txns = []
    while creditors and debtors:
        c, cp = heapq.heappop(creditors); d, dp = heapq.heappop(debtors)
        amt = min(-c, -d); txns.append(f"{dp} pays {cp} {amt / 100:.2f}")
        if -c > amt: heapq.heappush(creditors, (c + amt, cp))
        if -d > amt: heapq.heappush(debtors, (d + amt, dp))
    return txns
print(settle(balances))`,run:true}],
q:[{q:"Is greedy settle-up guaranteed to use the minimum number of transactions?",a:`<p>No. Greedy matching of the largest creditor and debtor uses at most n − 1 transactions, which is usually good, but the true minimum is NP-hard in general: it depends on finding subsets of people whose balances sum to zero (each such group can settle internally with one fewer transaction). For small groups, backtracking finds the optimum.</p>`,
 f:[["How many people is a small group, then?","About 20. The usual exact way looks at every subset of the group, and with n people there are 2<sup>n</sup>: about a million for 20, but a billion for 30. People who are at 0 don't count, so a group of 30 may still be small enough. Above that, I take greedy and accept that it may need a few payments more."]]},
 {q:"How do you support multiple currencies?","a":`<p>Store each expense in its original currency with the exchange rate used at the time, keep balances per currency, and convert only when the user asks to settle in one currency (using a rate at settlement time, and recording it).</p>`,
 f:[["Why not convert everything immediately?","Rates change; converting at entry time can surprise users later and loses the original amounts needed for audit."]]}],
fx:{0:[["Why not let everybody pay one person, and this person pays out the rest?","That works, and it also needs at most n − 1 payments. But often more money moves. Say Eva should get 20 and Gil 15, and three others owe 15, 10 and 10. With the heaps, 35 changes hands. If everybody pays Eva, who passes 15 on to Gil, it's 50. And Gil has to trust Eva, and wait until the others have paid. For a first version, it's fine."]]}});

MORE({id:"lld.movie",
deep:`<p><b>Core classes:</b> Movie, Theatre, Screen, Seat (row, number, type), Show (movie, screen, start time, prices), ShowSeat (seat state per show: AVAILABLE, LOCKED until t, BOOKED), Booking (user, show, seats, status, payment), PaymentService. <b>The critical part:</b> temporary seat locking: when a user selects seats, lock them atomically for a few minutes; payment converts locks into a booking; expiry releases them. All-or-nothing: either every selected seat locks or none do.</p>`,
ex:[{t:"All-or-nothing seat locks with expiry",code:R`import threading

class Show:
    HOLD = 300                                   # seconds
    def __init__(self, seats):
        self.state = {s: ("FREE", None, 0) for s in seats}   # seat -> (status, user, expires)
        self.lock = threading.Lock()
    def _free(self, s, now):
        st, user, exp = self.state[s]
        return st == "FREE" or (st == "HELD" and exp <= now)
    def hold(self, seats, user, now):
        with self.lock:                          # atomic check-and-set for the whole group
            if not all(self._free(s, now) for s in seats): return False
            for s in seats: self.state[s] = ("HELD", user, now + self.HOLD)
            return True
    def confirm(self, seats, user, now):
        with self.lock:
            if not all(self.state[s][:2] == ("HELD", user) and self.state[s][2] > now for s in seats):
                return False                     # hold expired or not ours
            for s in seats: self.state[s] = ("BOOKED", user, 0)
            return True

show = Show(["A1", "A2", "A3"])
print(show.hold(["A1", "A2"], "ana", now=0))     # True
print(show.hold(["A2", "A3"], "ben", now=10))    # False: A2 held, nothing locked for ben
print(show.confirm(["A1", "A2"], "ana", now=400))  # False: hold expired
print(show.hold(["A2", "A3"], "ben", now=401))   # True: expired holds are free again
print(show.confirm(["A2", "A3"], "ben", now=450))`,run:true}],
q:[{q:"The overview says that tonight's show is sold out. But its seat map still has twelve free seats. How can that be, and what do you change?",a:R`<p>I suspect twelve holds that have run out. When a hold's five minutes are over, nothing happens in the database: the row still says "held by Mia until 19:05". It just doesn't count any more, because whoever reads it compares the time.</p>
<p>The seat map does that. The overview probably counts only rows with the status "free". Or it reads a counter that goes down with each hold and up when somebody cancels. But nobody has cancelled here. Time has passed, and nobody reports that.</p>
<p>So I say in one place what "free" means: the status is free, or it's held and the time is over. I write this condition once, and the map, the overview and the hold itself all use it.</p>
<p>If counting takes too long, a job does it every ten seconds for all of tonight's shows. Then the overview is a little behind. That's fine, because only the hold decides.</p>`,f:[[R`Why not let a job set old holds back to "free" every minute? Then the status is always right.`,"Not always. Between two rounds it's wrong for up to a minute, and if the job stands still, for hours. So the comparison with the time stays, and the job only tidies up. Its update needs the same condition, too. Otherwise it takes the seat from somebody who got a new hold on it a moment ago."],[R`What's worse: "sold out" with seats left, or "seats free" with none left?`,R`"Sold out". People go away, and the seats stay empty. The other mistake costs a click: the seat map shows the truth, and at the latest the hold says no. So when the number is small or a bit old, the overview says "only a few left".`]]}],
fx:{0:[["How do you find out whether the rule really sells more tickets?","I switch it on for some shows, leave it off for others, and compare. Both groups must be alike: the same films, times and days. Otherwise I only measure that Saturday is fuller than Tuesday. I count the sold seats, and also how many people leave after the page has asked them to choose again. If the rule drives away more people than it saves seats, it goes off."]]}});

MORE({id:"lld.ratelimiter",
deep:`<p><b>Design:</b> a <code>RateLimiter</code> interface with <code>allow(key) -> bool</code>; algorithm strategies (TokenBucket, SlidingWindowLog, SlidingWindowCounter, FixedWindow); a rule store mapping clients or endpoints to limits; a clock injected for testing; and per-key state with a lock (or atomic operations in Redis when distributed).</p>`,
ex:[{t:"Token bucket and sliding-window log with an injectable clock",code:R`from collections import deque, defaultdict

class TokenBucket:
    def __init__(self, capacity, rate, clock):
        self.cap, self.rate, self.clock = capacity, rate, clock
        self.state = {}                          # key -> (tokens, last_time)
    def allow(self, key):
        now = self.clock()
        tokens, last = self.state.get(key, (self.cap, now))
        tokens = min(self.cap, tokens + (now - last) * self.rate)   # refill lazily
        ok = tokens >= 1
        self.state[key] = (tokens - 1 if ok else tokens, now)
        return ok

class SlidingLog:
    def __init__(self, limit, window, clock):
        self.limit, self.window, self.clock, self.log = limit, window, clock, defaultdict(deque)
    def allow(self, key):
        now, q = self.clock(), self.log[key]
        while q and q[0] <= now - self.window: q.popleft()
        if len(q) < self.limit: q.append(now); return True
        return False

t = [0.0]; clock = lambda: t[0]
tb = TokenBucket(capacity=3, rate=1, clock=clock)
print([tb.allow("u1") for _ in range(5)])      # burst of 3 allowed
t[0] = 2.0; print([tb.allow("u1") for _ in range(3)])   # 2 tokens refilled
sl = SlidingLog(limit=2, window=10, clock=clock)
t[0] = 0; a = [sl.allow("ip") for _ in range(3)]; t[0] = 10.5; b = sl.allow("ip")
print(a, b)`,run:true}],
q:[{q:"Token bucket versus leaky bucket?",a:`<p>Token bucket allows bursts up to the bucket capacity while enforcing an average rate (tokens refill at rate r). Leaky bucket processes requests at a constant output rate from a queue, smoothing bursts but adding delay. APIs usually prefer token bucket; traffic shaping uses leaky bucket.</p>`,
 f:[["When would you take the leaky bucket, then?","When the system behind it can't take bursts. If a partner allows you 10 calls per second, a queue that sends one every 100 ms keeps to that. With a full token bucket of 10 that refills at 10 per second, almost 20 calls can go out within one second."]]}],
fx:{0:[["Some requests cost your server a hundred times as much as others. What do you change?","The expensive ones take more tokens: a small search takes 1, an export of all the data 100. The check becomes <code>tokens >= cost</code>, and then the whole cost is taken off. But the bucket must hold at least as many tokens as the most expensive request needs, or that one never gets through. If you only know the cost afterwards, take an estimate first and correct it later."]]}});

MORE({id:"lld.logger",
deep:`<p><b>Core classes:</b> Logger (name, level, handlers, parent for hierarchy), LogRecord (time, level, message, context), Handler/Appender (console, file, rotating file, network), Formatter (text, JSON), Filter. Loggers form a hierarchy ("app.db" propagates to "app"). Performance: check the level before formatting, and use an async handler with a queue so slow I/O doesn't block callers. Python's <code>logging</code> module is exactly this design.</p>`,
ex:[{t:"A tiny logging framework: levels, handlers, formatters and chain-style propagation",code:R`import json

LEVELS = {"DEBUG": 10, "INFO": 20, "WARNING": 30, "ERROR": 40}

class TextFormatter:
    def format(self, r): return f"{r['level']:<7} {r['logger']}: {r['msg']}"
class JsonFormatter:
    def format(self, r): return json.dumps(r, sort_keys=True)

class ListHandler:                      # stands in for console/file/network handlers
    def __init__(self, level, fmt, sink): self.level, self.fmt, self.sink = LEVELS[level], fmt, sink
    def emit(self, r):
        if LEVELS[r["level"]] >= self.level: self.sink.append(self.fmt.format(r))

class Logger:
    def __init__(self, name, level="INFO", parent=None):
        self.name, self.level, self.parent, self.handlers = name, LEVELS[level], parent, []
    def log(self, level, msg, **ctx):
        if LEVELS[level] < self.level: return          # cheap early exit
        r = {"logger": self.name, "level": level, "msg": msg, **ctx}
        node = self
        while node:                                    # propagate up the hierarchy
            for h in node.handlers: h.emit(r)
            node = node.parent

console, audit = [], []
root = Logger("app"); root.handlers.append(ListHandler("INFO", TextFormatter(), console))
db = Logger("app.db", "DEBUG", parent=root); db.handlers.append(ListHandler("WARNING", JsonFormatter(), audit))
db.log("DEBUG", "query plan cached")
db.log("WARNING", "slow query", ms=812)
print("\n".join(console)); print(audit)`,run:true}],
q:[{q:"How do you stop logging from slowing down a high-throughput service?",a:R`<p>By doing as little as possible inside the request. I go through it in the order of the work:</p>
<ul><li><b>Drop early:</b> check the level first, and build the text only if it's needed. <code>log.debug("user %s", user)</code> costs almost nothing when debug is off.</li>
<li><b>Write elsewhere:</b> the request only puts the record into a queue in memory (in Python: <code>QueueHandler</code> and <code>QueueListener</code>). A background thread writes it, ideally many lines in one go.</li>
<li><b>Write less:</b> of a debug line that comes a thousand times a second, keep one in a hundred.</li></ul>
<p>I never call another server from the request just to log something. And the files rotate: at a certain size or age a new one starts and the oldest is deleted, so that the disk doesn't fill up.</p>
<p>The price: what still waits in the queue is lost in a crash. So errors are written at once.</p>`,f:[["What do you do when the log queue fills up?","Choose a policy explicitly: drop the lowest-severity messages (and count drops), or block, which trades latency for completeness."]]}],
fx:{0:[["The disk is full, and your file handler gets an error. What happens to the request?","Nothing: it goes on. A logger must never stop the work that it only writes about. So each handler catches its own errors, drops the line and reports the problem on standard error. The other handlers still get the record, so the alerts go on working. Python's <code>logging</code> does it in the same way."]]}});

MORE({id:"lld.atm",
deep:`<p><b>States:</b> Idle → CardInserted → Authenticated (PIN verified) → TransactionSelected → (Dispensing / Depositing / Balance) → Idle, with eject card on cancel or after too many wrong PINs (retain card). <b>Classes:</b> ATM (state, cash dispenser, card reader, keypad, screen), Bank interface (authorise, debit, credit), Transaction types (Command), CashDispenser (chain of responsibility over denominations).</p>`,
ex:[{t:"ATM session as a state machine with PIN retries",code:R`class Bank:
    def __init__(self): self.pins, self.bal = {"1111": "4321"}, {"1111": 500}
    def verify(self, card, pin): return self.pins.get(card) == pin
    def debit(self, card, amt):
        if self.bal[card] < amt: return False
        self.bal[card] -= amt; return True
    def credit(self, card, amt): self.bal[card] += amt

class ATM:
    def __init__(self, bank, notes):                   # notes: how many 100s are inside
        self.bank, self.notes, self.jammed = bank, notes, False
        self.state, self.card, self.wrong = "IDLE", None, {}
    def insert(self, card):
        if self.state != "IDLE": return "busy"
        self.card, self.state = card, "CARD"; return "enter PIN"
    def pin(self, p):
        if self.state != "CARD": return "insert card first"
        if self.bank.verify(self.card, p): self.state = "AUTH"; self.wrong.pop(self.card, None); return "authenticated"
        n = self.wrong[self.card] = self.wrong.get(self.card, 0) + 1    # kept when the card comes out
        if n >= 3: self.state, self.card = "IDLE", None; return "card retained"
        return f"wrong PIN ({3 - n} left)"
    def withdraw(self, amt):
        if self.state != "AUTH": return "not authenticated"
        if amt % 100: return "multiples of 100 only"
        if amt // 100 > self.notes: return "not enough notes in the machine"
        if not self.bank.debit(self.card, amt): return "insufficient funds"
        if self.jammed: self.bank.credit(self.card, amt); return "jammed, not charged"
        self.notes -= amt // 100; return f"dispense {amt}"
    def eject(self): self.state, self.card = "IDLE", None; return "card ejected"

atm = ATM(Bank(), notes=20)
print(atm.withdraw(100), "|", atm.insert("1111"), "|", atm.pin("0000"), "|", atm.pin("4321"))
print(atm.withdraw(250), "|", atm.withdraw(300), "|", atm.withdraw(300), "|", atm.eject())
atm.insert("1111"); atm.pin("4321"); atm.jammed = True
print(atm.withdraw(200), "| balance", atm.bank.bal["1111"])`,run:true}],
q:[{q:"How does the ATM talk to many banks?",a:R`<p>It doesn't. It talks only to its own bank, the <b>acquirer</b>, and that bank passes the request on.</p>
<p>The ATM sends the card number, the encrypted PIN and the amount. If the card comes from another bank, the acquirer sends the request through a card network to the bank that issued the card, the <b>issuer</b>. The issuer checks the PIN, the balance and the limits, and answers: approved or declined.</p>
<p>In the design, all of this hides behind one interface, for example <code>BankGateway.authorise(card, encrypted_pin, amount)</code>. Banks use different message formats, so each format gets its own adapter behind the interface. If the machine belongs to another bank one day, you write one new adapter. The session, the screen and the cash dispenser stay as they are. And in a test, a fake gateway can say "declined" whenever you need it.</p>`,f:[["Why is the PIN never sent in plain text?","Anybody who can read the line or a log file would have it. So the secure hardware of the keypad encrypts it at once. After that, it's only opened inside special hardware at the banks and the card network (hardware security modules), never in a normal program."]]}],
fx:{0:[["The receipt says 180, but the customer is sure that they put in 200. How do you find out who is right?",R`By counting. For each deposit, the machine writes down in its journal which notes it has taken. When the safe is emptied, somebody counts everything. If there are 20 euros more than in the journal, the customer is probably right, and the bank books the 20. That's also why the machine shows the sum before the "Yes": until then, all the notes can still go back.`]]}});

MORE({id:"lld.notify",
deep:`<p><b>Core classes:</b> NotificationService (send), Notification (recipient, template, data, priority, channels), Channel interface (Email, SMS, Push, InApp: Strategy), TemplateEngine, UserPreferences (opt-outs, quiet hours), RetryPolicy, RateLimiter per user/channel, and a queue per priority so OTPs aren't stuck behind marketing. Idempotency keys prevent double sends on retries.</p>`,
ex:[{t:"Channels as strategies, preferences, priorities and retries",code:R`import heapq, itertools

class Email:
    def send(self, to, msg): print(f"  email to {to}: {msg}"); return True
class SMS:
    def __init__(self): self.fail_once = True
    def send(self, to, msg):
        if self.fail_once: self.fail_once = False; print("  sms provider timeout"); return False
        print(f"  sms to {to}: {msg}"); return True

class Notifier:
    def __init__(self, channels, prefs):
        self.channels, self.prefs, self.q, self.seq, self.sent = channels, prefs, [], itertools.count(), set()
    def submit(self, user, msg, priority, key):
        heapq.heappush(self.q, (priority, next(self.seq), user, msg, key, 0))
    def run(self, max_attempts=3):
        while self.q:
            pri, _, user, msg, key, attempt = heapq.heappop(self.q)
            failed = False
            for ch in self.prefs.get(user, []):
                if (key, ch) in self.sent: continue           # idempotent, for each channel
                if self.channels[ch].send(user, msg): self.sent.add((key, ch))
                else: failed = True
            if failed and attempt + 1 < max_attempts:         # only the failed channels are tried again
                heapq.heappush(self.q, (pri, next(self.seq), user, msg, key, attempt + 1))

n = Notifier({"email": Email(), "sms": SMS()}, {"ana": ["email", "sms"], "ben": ["email"]})
n.submit("ben", "50% off shoes!", priority=5, key="promo-1")
n.submit("ana", "Your OTP is 482913", priority=0, key="otp-77")
n.submit("ana", "Your OTP is 482913", priority=0, key="otp-77")   # duplicate submit
n.run()`,run:true}],
q:[{q:"How do you respect quiet hours and user preferences?",a:`<p>Check preferences before sending: opted-out channels are skipped, and non-urgent notifications during the user's quiet hours (in their time zone) are scheduled for later. Critical messages (OTP, security alerts) bypass quiet hours by policy.</p>`,
 f:[["Where should the scheduled messages wait?","A delayed queue or a scheduled-jobs table indexed by send time, polled by a dispatcher."]]},
 {q:"How do you make templates support many languages?",a:`<p>Store templates per (template id, locale, channel), render with variables, fall back to a default locale when a translation is missing, and keep channel limits in mind (SMS length, push title length).</p>`,
 f:[["How do you test templates safely?","Render them in CI with sample data for every locale and fail on missing variables."]]}]});

MORE({id:"lld.lru",
deep:`<p><b>O(1) LRU:</b> a dict from key to node plus a doubly linked list ordered by recency, with sentinel head and tail nodes. <code>get</code> moves the node to the front; <code>put</code> inserts at the front and, if over capacity, removes the node before the tail. Python's <code>OrderedDict</code> gives the same with <code>move_to_end</code> and <code>popitem(last=False)</code>. <b>LFU</b> evicts the least frequently used: a dict from frequency to an OrderedDict of keys, plus the current minimum frequency.</p>`,
ex:[{t:"LRU with a doubly linked list, and an O(1) LFU",code:R`from collections import defaultdict, OrderedDict

class Node:
    __slots__ = ("k", "v", "prev", "next")
    def __init__(self, k=0, v=0): self.k, self.v, self.prev, self.next = k, v, None, None

class LRU:
    def __init__(self, cap):
        self.cap, self.map = cap, {}
        self.head, self.tail = Node(), Node()           # sentinels
        self.head.next, self.tail.prev = self.tail, self.head
    def _remove(self, n): n.prev.next, n.next.prev = n.next, n.prev
    def _front(self, n):
        n.next, n.prev = self.head.next, self.head
        self.head.next.prev = n; self.head.next = n
    def get(self, k):
        if k not in self.map: return -1
        n = self.map[k]; self._remove(n); self._front(n); return n.v
    def put(self, k, v):
        if k in self.map: self._remove(self.map[k])
        n = self.map[k] = Node(k, v); self._front(n)
        if len(self.map) > self.cap:
            lru = self.tail.prev; self._remove(lru); del self.map[lru.k]

c = LRU(2); c.put(1, 1); c.put(2, 2); c.get(1); c.put(3, 3)
print(c.get(2), c.get(1), c.get(3))     # -1 1 3

class LFU:
    def __init__(self, cap): self.cap, self.kv, self.freq, self.groups, self.minf = cap, {}, {}, defaultdict(OrderedDict), 0
    def _touch(self, k):
        f = self.freq[k]; del self.groups[f][k]
        if not self.groups[f] and self.minf == f: self.minf += 1
        self.freq[k] = f + 1; self.groups[f + 1][k] = None
    def get(self, k):
        if k not in self.kv: return -1
        self._touch(k); return self.kv[k]
    def put(self, k, v):
        if self.cap == 0: return
        if k in self.kv: self.kv[k] = v; self._touch(k); return
        if len(self.kv) >= self.cap:
            old, _ = self.groups[self.minf].popitem(last=False)   # least frequent, then least recent
            del self.kv[old], self.freq[old]
        self.kv[k], self.freq[k], self.minf = v, 1, 1; self.groups[1][k] = None

f = LFU(2); f.put(1, 1); f.put(2, 2); f.get(1); f.put(3, 3)
print(f.get(2), f.get(1), f.get(3))     # -1 1 3 (2 had the lowest frequency)`,run:true}],
q:[{q:"How would you make the LRU cache thread-safe and still fast?",a:`<p>A single lock around get/put is correct and simple; since each operation is O(1), contention is usually acceptable. For high concurrency, shard the cache into N independent LRUs by hash(key) % N, each with its own lock, accepting approximate global recency.</p>`,
 f:[["Why does get need a lock even though it only reads?","It reorders the linked list, which is a write."]]},
 {q:"LRU, LFU or TTL: which eviction policy when?",a:`<p>LRU suits recency-driven access (most web caches). LFU keeps long-term popular items and resists one-off scans but adapts slowly to change. TTL suits data that goes stale with time regardless of use. Many caches combine them (LRU with TTL), and modern ones use admission policies like TinyLFU.</p>`,
 f:[["What's the 'scan' problem for LRU?","A single pass over many items (a batch job) evicts the whole working set; segmented LRU or LFU-style admission avoids it."]]}]});

CON({id:"lld.chess",d:"lld",lv:3,after:"lld.tictactoe",n:"Design a chess game",
eli5:`A chess program is a referee that knows where every piece is, how each kind of piece may move, whose turn it is, and when the game is over. Each piece type knows its own moves; the referee checks the shared rules.`,
body:`<p><b>Requirements:</b> two players, standard rules (piece moves, captures, check, checkmate, stalemate), move history, undo, and optionally special moves (castling, en passant, promotion) and a clock.</p>
<p><b>Classes:</b></p>
<ul><li><b>Game:</b> board, players, current turn, status (ACTIVE, CHECK, CHECKMATE, STALEMATE, RESIGNED), move history.</li>
<li><b>Board:</b> 8×8 grid of squares (or a dict from position to piece); <code>piece_at</code>, <code>move</code>, <code>is_attacked(square, by_colour)</code>.</li>
<li><b>Piece</b> (abstract): colour, <code>candidate_moves(board, pos)</code>. Subclasses King, Queen, Rook, Bishop, Knight, Pawn. Sliding pieces share a helper that walks along directions until blocked.</li>
<li><b>Move:</b> from, to, piece, captured piece, special flags: a Command with <code>apply()</code> and <code>undo()</code>.</li>
<li><b>Player:</b> colour, and a strategy (human input or AI).</li></ul>
<p><b>Legal move generation:</b> candidate moves from the piece, then filter out moves that leave your own king in check (apply, test, undo). Checkmate = in check with no legal moves; stalemate = not in check with no legal moves.</p>`,
keys:["Polymorphic pieces generate candidate moves.","Legality = candidate move that doesn't leave your king attacked.","Moves are Commands, which makes undo and history easy.","Checkmate and stalemate both mean 'no legal moves'; check decides which."],
q:[{q:"Where should the logic for 'this move would leave my king in check' live?",a:`<p>In the Game (or a rules/validator class), not in individual pieces. Pieces only know their movement patterns; whether a move is legal depends on the whole board. The validator applies the move on the board, asks <code>board.is_attacked(king_pos, opponent)</code>, and undoes it.</p>`,
 f:[["How do you make that fast?","Track king positions, and only recompute attacks along lines through the moved squares, or use bitboards (64-bit integers per piece type) as real engines do."]]},
 {q:"How would you implement castling?",a:`<p>As a special Move that moves both king and rook. Conditions: neither piece has moved (track a has_moved flag or check the history), squares between are empty, the king is not in check, and doesn't pass through or land on an attacked square. Undo restores both pieces and their flags.</p>`,
 f:[["Which other moves need extra state?","En passant (needs the previous move: a pawn's two-square advance) and the fifty-move and threefold-repetition draw rules (need history)."]]},
 {q:"How would you add an online multiplayer mode?",a:`<p>Keep the authoritative game state on a server; clients send moves; the server validates with the same rules engine, updates state, and pushes the move to both players over WebSockets. Store games as a sequence of moves (PGN) so they can be replayed. Clocks are tracked server-side.</p>`,
 f:[["Why should the server validate moves even if the client does too?","Clients can be modified; only server-side validation prevents cheating."]]}],
ex:[{t:"Pieces with polymorphic move generation and a check test",code:R`class Piece:
    def __init__(self, colour): self.colour = colour
    def sym(self): s = type(self).SYM; return s if self.colour == "W" else s.lower()

class Slider(Piece):
    DIRS = ()
    def moves(self, b, r, c):
        for dr, dc in self.DIRS:
            nr, nc = r + dr, c + dc
            while 0 <= nr < 8 and 0 <= nc < 8:
                p = b.get((nr, nc))
                if p is None: yield (nr, nc)
                else:
                    if p.colour != self.colour: yield (nr, nc)   # capture, then stop
                    break
                nr, nc = nr + dr, nc + dc

class Rook(Slider): SYM, DIRS = "R", ((1,0),(-1,0),(0,1),(0,-1))
class Bishop(Slider): SYM, DIRS = "B", ((1,1),(1,-1),(-1,1),(-1,-1))
class Queen(Slider): SYM, DIRS = "Q", Rook.DIRS + Bishop.DIRS
class Knight(Piece):
    SYM = "N"
    def moves(self, b, r, c):
        for dr, dc in ((1,2),(2,1),(-1,2),(-2,1),(1,-2),(2,-1),(-1,-2),(-2,-1)):
            t = (r + dr, c + dc); p = b.get(t)
            if 0 <= t[0] < 8 and 0 <= t[1] < 8 and (p is None or p.colour != self.colour): yield t
class King(Piece):
    SYM = "K"
    def moves(self, b, r, c):
        for dr in (-1, 0, 1):
            for dc in (-1, 0, 1):
                t = (r + dr, c + dc); p = b.get(t)
                if (dr or dc) and 0 <= t[0] < 8 and 0 <= t[1] < 8 and (p is None or p.colour != self.colour): yield t

def attacked(b, sq, by):
    return any(sq in set(p.moves(b, *pos)) for pos, p in b.items() if p.colour == by)

def legal_moves(b, colour):
    out = []
    for pos, p in list(b.items()):
        if p.colour != colour: continue
        for to in p.moves(b, *pos):
            saved = b.get(to); b[to] = p; del b[pos]                 # apply
            king = next(q for q, x in b.items() if isinstance(x, King) and x.colour == colour)
            if not attacked(b, king, "B" if colour == "W" else "W"): out.append((pos, to))
            b[pos] = p                                               # undo
            if saved: b[to] = saved
            else: del b[to]
    return out

# White rook on a8 checks the black king on g8, which is boxed in by its own pieces
board = {(0, 6): King("B"), (1, 5): Rook("B"), (1, 6): Knight("B"), (1, 7): Bishop("B"),
         (0, 0): Rook("W"), (7, 4): King("W")}
print("black in check:", attacked(board, (0, 6), "W"))
print("black legal moves:", legal_moves(board, "B"))     # rook f7 can block on f8
for r in range(8): print(" ".join(board[(r, c)].sym() if (r, c) in board else "." for c in range(8)))`,run:true}],
rel:{c:["lld.tictactoe","lld.command","lld.state"]}});

CON({id:"lld.hotel",d:"lld",lv:3,after:"lld.movie",n:"Design a hotel booking system",
eli5:`A hotel booking system is a big calendar for every room. Booking means finding rooms whose calendars are empty for your dates and writing your name into them before anyone else does.`,
body:`<p><b>Requirements:</b> search available rooms by hotel, dates, room type and guests; book, modify and cancel; payments and refunds by cancellation policy; check-in and check-out; housekeeping status; pricing that varies by date and demand.</p>
<p><b>Classes:</b> Hotel, RoomType (capacity, amenities, base price), Room (number, type, status), Guest, Reservation (guest, room or room type, check-in, check-out, status, total), RateCalendar/PricingStrategy (weekday/weekend, seasonal, dynamic), CancellationPolicy (free until 48 h, then one night), Payment, Invoice.</p>
<p><b>Availability:</b> two stays overlap when <code>a.start &lt; b.end and b.start &lt; a.end</code> (check-out day is free for the next guest). Many systems book a <b>room type</b> (inventory count per type per night) rather than a specific room, and assign the room at check-in, which uses inventory far more efficiently.</p>
<p><b>Concurrency:</b> decrement per-night inventory atomically for every night of the stay inside one transaction (or with conditional updates), so two guests can't take the last room. Overbooking can be a deliberate business policy, with limits.</p>`,
keys:["Overlap test: start1 < end2 and start2 < end1.","Book room types by nightly inventory; assign rooms at check-in.","Reserve all nights atomically or none.","Pricing and cancellation rules are strategies."],
q:[{q:"How would you store availability to answer 'is a deluxe room free from 10 to 14 March' quickly?",a:R`<p>With one row per hotel, room type and night that holds two numbers: how many rooms there are and how many are booked. The stay from 10 to 14 March needs four nights, the 10th to the 13th. So the question is: do all four rows have <code>booked &lt; total</code>? That's a quick lookup, however many reservations there are.</p>
<p>Booking is one statement in a transaction: <code>UPDATE inventory SET booked = booked + 1 WHERE … AND night &gt;= '2026-03-10' AND night &lt; '2026-03-14' AND booked &lt; total</code>. It must change exactly four rows. If it changes fewer, at least one night is full, so roll back. Check and change are one step, so two guests can't both get the last room.</p>
<p>The price: the counts must always match the reservations, so save both in the same transaction.</p>`,f:[["Why per-night rows instead of checking reservations for overlaps?","Overlap queries over many reservations get expensive; per-night counters make availability checks and updates simple and indexable."],["One row for every night: how big does this table get for a chain with 5,000 hotels?","Smaller than it sounds. With 10 room types and one year ahead, it's 5,000 × 10 × 365, about 18 million rows. At 100 bytes each, that's less than 2 GB, so one server can keep it in memory. Past nights go to an archive, so it stays that size. More guests don't make it bigger either: a booking only changes a number in rows that are there already."]]},
 {q:"How would you implement dynamic pricing?",a:`<p>A PricingStrategy computes each night's price from the base rate and factors: day of week, season, occupancy (raise prices as inventory drops), length of stay discounts, and promotions. The reservation stores the per-night prices actually charged, so later price changes don't alter existing bookings.</p>`,
 f:[["The guest sees 120 euros and fills in the form for five minutes. Meanwhile the price goes up to 140. What do they pay?","What they saw, for a while. The search gives out an offer: an id, the price of each night, and how long it's valid, say 15 minutes. The booking sends only the id, never the price, because anybody can change a number in the browser. If the offer has run out, show the new price and ask again."]]},
 {q:"A guest wants to extend their stay by two nights. What happens in the design?",a:`<p>Treat it as a modification: check inventory for the extra nights (ideally for the same room to avoid moving), reserve them atomically, price them with today's rates, and update the reservation and invoice. If the same room isn't free, offer a room change or decline.</p>`,
 f:[["How do you keep an audit trail of modifications?","Store reservation versions or an append-only event log (created, extended, cancelled) rather than overwriting fields."]]}],
ex:[{t:"Nightly inventory with all-or-nothing booking and a cancellation policy",code:R`from datetime import date, timedelta

def nights(start, end):
    d = start
    while d < end: yield d; d += timedelta(days=1)

class Hotel:
    def __init__(self, inventory): self.total, self.booked, self.res = inventory, {}, {}
    def available(self, rtype, start, end):
        return all(self.booked.get((rtype, d), 0) < self.total[rtype] for d in nights(start, end))
    def book(self, rid, rtype, start, end, rate):
        if not self.available(rtype, start, end): return False      # check every night first
        for d in nights(start, end):                                   # then reserve all of them
            self.booked[(rtype, d)] = self.booked.get((rtype, d), 0) + 1
        price = sum(rate(d) for d in nights(start, end))
        self.res[rid] = (rtype, start, end, price); return price
    def cancel(self, rid, today):
        rtype, start, end, price = self.res.pop(rid)
        for d in nights(start, end): self.booked[(rtype, d)] -= 1
        free_until = start - timedelta(days=2)
        one_night = price / (end - start).days               # average nightly price
        return 0 if today <= free_until else round(one_night, 2)     # late fee: one night

weekend = lambda d: 150 if d.weekday() >= 4 else 100
h = Hotel({"deluxe": 1})
print(h.book("r1", "deluxe", date(2026, 3, 12), date(2026, 3, 15), weekend))   # Thu-Sun
print(h.book("r2", "deluxe", date(2026, 3, 14), date(2026, 3, 16), weekend))   # False: overlaps
print(h.book("r3", "deluxe", date(2026, 3, 15), date(2026, 3, 17), weekend))   # check-out day is free
print("fee:", h.cancel("r1", today=date(2026, 3, 11)))`,run:true}],
rel:{c:["lld.movie","lld.concurrency","db.acid"]}});
}
