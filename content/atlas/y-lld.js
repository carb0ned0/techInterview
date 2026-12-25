// Low-level design lessons, part 1 (principles and patterns), made easier to learn: objectives (obj),
// the idea in plain words with a concrete scenario (lead), the simplest case traced step by step
// (ex0), common mistakes (pit), check-yourself questions (chk), and extra interview questions (q).
{
const tr = (head, rows) => `<table class="trace"><tr>${head.map(h => `<th>${h}</th>`).join("")}</tr>${rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join("")}</tr>`).join("")}</table>`;

MORE({id:"lld.oop",
obj:["Explain encapsulation, abstraction, inheritance and polymorphism with one running example","Write a Python class whose data can only change through methods that keep it valid","Replace an if/elif on types with polymorphic method calls"],
lead:`<p>A class bundles <b>data</b> with the <b>operations</b> allowed on it. A bank account isn't just a number: it's a balance plus the rules "you can't withdraw more than you have" and "deposits must be positive". Putting those rules inside the class (<b>encapsulation</b>) means no other code can break them.</p>
<p>The other pillars build on that. <b>Abstraction</b>: callers see <code>account.withdraw(50)</code>, not how it's stored. <b>Inheritance</b>: a SavingsAccount reuses Account and adds interest. <b>Polymorphism</b>: code that calls <code>shape.area()</code> works for circles and squares alike, without asking which one it has.</p>`,
ex0:[{t:"Encapsulation keeps the balance valid",h:`${tr(["Call","Check inside the method","Balance after"],[["Account(100)","-","100"],["deposit(50)","50 > 0 ✓","150"],["withdraw(500)","500 ≤ 150? ✗ → error","150 (unchanged)"],["withdraw(30)","30 ≤ 150 ✓","120"]])}`,code:R`class Account:
    def __init__(self, balance=0):
        self._balance = balance          # leading underscore: "don't touch from outside"

    @property
    def balance(self):                   # read-only view
        return self._balance

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("deposit must be positive")
        self._balance += amount

    def withdraw(self, amount):
        if amount > self._balance:
            raise ValueError("insufficient funds")
        self._balance -= amount

a = Account(100)
a.deposit(50)
try:
    a.withdraw(500)
except ValueError as e:
    print("refused:", e)
a.withdraw(30)
print(a.balance)     # 120`,run:true}],
pit:["Making every attribute public and validating nowhere: any code can set balance = −5.","Inheriting just to reuse a helper method (\"Car extends Engine\"): that's composition.","Writing getters and setters for everything: expose behaviour (withdraw) instead of raw data."],
chk:[{k:"pick",q:"Code does <code>if type(s) == Circle: … elif type(s) == Square: …</code>. Which pillar fixes it?",o:["Encapsulation","Polymorphism: give each shape an area() method","Inheritance from object"],a:1,why:"Each class answers area() itself, so the caller needs no type checks."},
{k:"pick",q:"What does the <code>@property</code> on balance give you?",o:["A way to read balance like an attribute while preventing direct assignment","Faster access","A class variable"],a:0,why:"a.balance reads through the method; a.balance = 5 raises an error because there is no setter."}],
q:[{q:"What is the difference between a class attribute and an instance attribute in Python?",a:"A class attribute is defined on the class and shared by all instances (<code>class Dog: species = 'canine'</code>); an instance attribute is set on self and belongs to one object. Assigning through an instance creates an instance attribute that hides the class one. A mutable class attribute (a list) shared by accident is a classic bug."}]});

MORE({id:"lld.solid",
obj:["State each SOLID principle in one sentence with an example","Spot a violation (a class doing too much, an if-chain that grows with every feature, a subclass that breaks expectations)","Refactor towards SOLID with small classes and injected dependencies"],
lead:`<p>SOLID is five rules of thumb for code that's easy to change. <b>S</b>ingle responsibility: a class has one reason to change. <b>O</b>pen/closed: add features by adding code, not editing old code. <b>L</b>iskov substitution: a subclass must work anywhere its parent does. <b>I</b>nterface segregation: don't force classes to implement methods they don't need. <b>D</b>ependency inversion: depend on an abstraction (a "Notifier"), not a concrete class (an "SmtpEmailClient").</p>
<p>Think of an invoice class that calculates totals, renders PDFs and emails customers. A new PDF layout, a tax change and a new email provider all force edits to the same class: three reasons to change, three chances to break the others. Split it, and each change touches one small class.</p>`,
ex0:[{t:"Open/closed: adding a discount without editing old code",h:`${tr(["Step","Before (if-chain)","After (one class per rule)"],[["Add 'student' discount","edit the total() function","add class Student with apply()"],["Risk","may break existing branches","old classes untouched"],["Test","re-test the whole function","test the new class alone"]])}`,code:R`class NoDiscount:
    def apply(self, total):
        return total

class Percent:
    def __init__(self, pct):
        self.pct = pct
    def apply(self, total):
        return round(total * (100 - self.pct) / 100, 2)

class Student(Percent):                 # new rule: no existing code changed
    def __init__(self):
        super().__init__(15)

def checkout(total, discount):
    return discount.apply(total)

for d in [NoDiscount(), Percent(10), Student()]:
    print(type(d).__name__, checkout(200, d))`,run:true}],
pit:["Turning SOLID into dogma: an interface for a class that will only ever have one implementation is noise.","A subclass that throws \"not supported\" for a parent method breaks Liskov.","Creating dependencies inside a class (<code>self.db = PostgresDB()</code>) so it can't be tested without a real database."],
chk:[{k:"pick",q:"A Penguin subclass of Bird raises an error in fly(). Which principle is broken?",o:["Single responsibility","Liskov substitution","Interface segregation"],a:1,why:"Code that expects any Bird to fly breaks when handed a Penguin."},
{k:"pick",q:"<code>class Report: def __init__(self): self.sender = SmtpSender()</code>. Which principle would pass the sender in instead?",o:["Dependency inversion","Open/closed","Single responsibility"],a:0,why:"Depending on an injected abstraction lets you swap in a fake sender for tests."}],
q:[{q:"How does dependency injection help testing?",a:"If a class receives its collaborators (a clock, a payment gateway, a repository) through its constructor, a test can pass fakes: a fixed clock, a gateway that records calls, an in-memory repository. Tests become fast, deterministic and don't need network or databases."}]});

MORE({id:"lld.uml",
obj:["Read and draw class boxes with attributes, methods and visibility","Tell association, aggregation, composition, inheritance and dependency apart","Pick the right multiplicity (1, 0..1, *, 1..*) for a relationship"],
lead:`<p>A class diagram is a quick sketch of the classes in a design and how they relate. Each class is a box with three parts: the <b>name</b>, the <b>attributes</b> and the <b>methods</b>, with + for public and − for private. Lines between boxes say how classes relate, and numbers at the ends say how many.</p>
<p>The relationship to get right is ownership. A <b>House</b> is made of <b>Rooms</b>: destroy the house and its rooms go too (<b>composition</b>, filled diamond). A <b>Team</b> has <b>Players</b>, but players exist without the team (<b>aggregation</b>, hollow diamond). A <b>Car</b> <i>is a</i> Vehicle (<b>inheritance</b>, hollow triangle arrow).</p>`,
ex0:[{t:"From sentences to relationships",h:`${tr(["Sentence","Relationship","Multiplicity"],[["An order has line items that die with it","composition","Order 1 ◆— 1..* LineItem"],["A library has members who can leave","aggregation","Library 1 ◇— * Member"],["A savings account is an account","inheritance","SavingsAccount —▷ Account"],["Checkout uses a payment gateway","dependency","Checkout - - > Gateway"]])}`,code:R`from dataclasses import dataclass, field

@dataclass
class LineItem:            # lives only inside an Order: composition
    sku: str
    qty: int

@dataclass
class Order:
    id: int
    items: list = field(default_factory=list)

    def add(self, sku, qty):
        self.items.append(LineItem(sku, qty))   # the order creates and owns its items

o = Order(1)
o.add("pen", 3)
o.add("pad", 1)
print(len(o.items), o.items[0])`,run:true}],
pit:["Drawing every class and every getter: show the classes and relationships that explain the design.","Using inheritance arrows for \"has a\" relationships.","Leaving out multiplicities, which hide important rules (can an order have zero items?)."],
chk:[{k:"pick",q:"An Order owns OrderItems that are deleted with it. Which relationship?",o:["Aggregation","Composition","Dependency"],a:1,why:"The parts can't exist without the whole: composition."},
{k:"pick",q:"What does <code>1..*</code> at the LineItem end of Order — LineItem mean?",o:["Exactly one item","At least one item per order","Any number, including zero"],a:1,why:"1..* means one or more."}],
q:[{q:"What does a sequence diagram show that a class diagram doesn't?",a:"The order of messages between objects over time for one scenario, for example user → ParkingLot.park() → SpotFinder.find() → Ticket(). It reveals who calls whom, in what order, and where a flow can fail, which helps when walking an interviewer through a use case."}]});

MORE({id:"lld.composition",
obj:["Explain why composition (has-a) is often more flexible than inheritance (is-a)","Build behaviour by combining small objects passed in at construction","Recognise the class-explosion problem and fix it with composition"],
lead:`<p>Inheritance shares behaviour by making a class a special kind of another. It's rigid: you choose the parent when you write the class and you get everything it has. <b>Composition</b> builds an object out of other objects it holds and delegates to: a Robot <i>has</i> a movement part and a tool part, and you can swap either one.</p>
<p>Try modelling robots with inheritance: WalkingLaserRobot, FlyingLaserRobot, WalkingClawRobot, FlyingClawRobot... every new kind of movement multiplies the classes. With composition you have Walk and Fly, Laser and Claw, and you plug any pair into one Robot class. With 4 movements and 4 tools that's 4 + 4 + 1 = 9 classes instead of 4 × 4 = 16, and the gap keeps growing.</p>`,
ex0:[{t:"Composing a robot instead of subclassing",h:`${tr(["Approach","Classes for 3 movements × 3 tools"],[["Inheritance","9 subclasses (one per combination)"],["Composition","3 movement classes + 3 tool classes + 1 Robot = 7, and new pairs cost nothing"]])}`,code:R`class Walk:
    def move(self): return "walks"
class Fly:
    def move(self): return "flies"
class Laser:
    def use(self): return "fires a laser"
class Claw:
    def use(self): return "grabs with a claw"

class Robot:
    def __init__(self, mover, tool):     # parts are passed in
        self.mover, self.tool = mover, tool
    def act(self):
        return f"{self.mover.move()} and {self.tool.use()}"

print(Robot(Walk(), Claw()).act())
r = Robot(Fly(), Laser())
r.tool = Claw()                          # swap a part at runtime
print(r.act())`,run:true}],
pit:["Deep inheritance trees where a change in a grandparent breaks distant grandchildren.","Swapping all inheritance for composition: \"is a\" relationships with shared behaviour are fine to inherit.","Composing but then reaching into the parts' internals instead of calling their methods."],
chk:[{k:"val",q:"With inheritance you'd need one subclass per (movement, tool) pair. How many for 4 movements and 5 tools?",a:"20",why:"4 × 5 combinations; composition needs 4 + 5 small classes."},
{k:"pick",q:"Which relationship is a good fit for inheritance?",o:["Car and Engine","Manager and Employee (a manager is an employee)","Robot and Laser"],a:1,why:"A manager really is an employee and shares its behaviour; the others are has-a."}],
q:[{q:"What is a mixin and when is it better than composition?",a:"A small class that adds one capability through multiple inheritance (for example <code>class JsonMixin: def to_json(self): ...</code>). It's handy for cross-cutting helpers that need access to self and don't vary at runtime. If the behaviour must be swapped per object or at runtime, composition is the better tool."}]});

MORE({id:"lld.creational",
obj:["Use a Factory to create the right class from input without if/elif chains everywhere","Use a Builder for objects with many optional parts","Know why Singleton is risky and what to use instead"],
lead:`<p>Creational patterns are about <b>who creates objects and how</b>. A <b>Factory</b> hides the choice of class: <code>make_notifier("sms")</code> returns an SmsNotifier, and callers don't need to know the class names. A registry (a dict from name to class) makes adding a new type a one-line change.</p>
<p>A <b>Builder</b> helps when a constructor would need ten optional arguments, like an HTTP request with headers, timeout, retries and body: you chain small calls and finish with <code>build()</code>. A <b>Singleton</b> guarantees one instance; it's easy to overuse because it's really a global variable, which makes testing hard.</p>`,
ex0:[{t:"A registry factory",h:`${tr(["Call","Registry lookup","Result"],[["make('email')","{'email': Email, 'sms': Sms}['email']","Email()"],["make('sms')","→ Sms","Sms()"],["make('fax')","not registered","ValueError"]])}`,code:R`REGISTRY = {}

def register(name):
    def deco(cls):
        REGISTRY[name] = cls             # adding a type = decorating a class
        return cls
    return deco

@register("email")
class Email:
    def send(self, to): return "email to " + to

@register("sms")
class Sms:
    def send(self, to): return "sms to " + to

def make(kind):
    if kind not in REGISTRY:
        raise ValueError("unknown notifier: " + kind)
    return REGISTRY[kind]()

print(make("sms").send("+44 7000"))
print(sorted(REGISTRY))`,run:true}],
pit:["A Singleton holding mutable state shared by every test, so tests affect each other.","A factory full of if/elif that must be edited for every new type (use a registry).","A builder that lets you build an invalid object: validate in build()."],
chk:[{k:"pick",q:"An HttpRequest has 9 optional settings. Which pattern keeps construction readable?",o:["Singleton","Builder","Adapter"],a:1,why:"A builder sets each option by name and validates at build()."},
{k:"pick",q:"Why is a Singleton hard to test?",o:["It's slow","It's global state: tests share it and can't easily swap it for a fake","Python doesn't support it"],a:1,why:"Every test sees the same instance and its leftover state."}],
q:[{q:"How do you make a Singleton in Python, and what is the simpler alternative?",a:"You can override <code>__new__</code> to return a cached instance, or use a metaclass. The simpler, Pythonic alternative is a module-level object: modules are imported once, so <code>config = Config()</code> in config.py is already a single shared instance. Better still, create one instance at startup and pass it to whoever needs it (dependency injection)."}]});

MORE({id:"lld.strategy",
obj:["Wrap interchangeable algorithms behind one method so the caller can swap them","Pick a strategy from a dict instead of an if/elif chain","Tell Strategy (the caller chooses) from State (the object changes itself)"],
lead:`<p>The <b>Strategy</b> pattern puts each way of doing a job in its own class (or function) with the same method, and lets the caller choose which one to use. A shipping cost calculator might use Standard, Express or Free shipping; checkout just calls <code>strategy.cost(order)</code>.</p>
<p>In Python a strategy can simply be a function: pass <code>key=len</code> to <code>sorted</code> and you've used the Strategy pattern. The win is that adding a new option means adding a new strategy, not editing a growing <code>if</code> chain in the checkout code.</p>`,
ex0:[{t:"Choosing a shipping strategy by name",h:`${tr(["Order weight","Strategy","Cost"],[["2 kg","standard: 5 + 1 per kg","7"],["2 kg","express: 10 + 2 per kg","14"],["2 kg","free","0"]])}`,code:R`STRATEGIES = {
    "standard": lambda kg: 5 + 1 * kg,
    "express":  lambda kg: 10 + 2 * kg,
    "free":     lambda kg: 0,
}

def shipping(kg, method):
    return STRATEGIES[method](kg)          # no if/elif

for m in STRATEGIES:
    print(m, shipping(2, m))`,run:true}],
pit:["Writing a class hierarchy when plain functions would do.","Letting strategies reach back into the caller's internals; pass them what they need.","Choosing the strategy inside the strategy itself (that's the State pattern)."],
chk:[{k:"pick",q:"Which built-in call uses the Strategy pattern?",o:["<code>len(xs)</code>","<code>sorted(xs, key=str.lower)</code>","<code>xs.append(1)</code>"],a:1,why:"The key function is the swappable algorithm sorted uses to compare."},
{k:"pick",q:"A traffic light switches itself from green to yellow to red. Strategy or State?",o:["Strategy","State"],a:1,why:"The object changes its own behaviour as its state changes."}],
q:[{q:"How would you let users add their own pricing rules without redeploying?",a:"Store rules as data (type plus parameters, e.g. {'type': 'percent', 'value': 10}) and map each type to a strategy class with a registry. New combinations of existing types need no code; a new type of rule needs one new class. Validate rules on save."}]});

MORE({id:"lld.observer",
obj:["Let many listeners react to an event without the sender knowing who they are","Implement subscribe, unsubscribe and publish","Handle a failing or slow subscriber without breaking the others"],
lead:`<p>The <b>Observer</b> pattern (publish–subscribe) lets one object announce "something happened" and any number of others react. A price tracker doesn't know about the email sender, the push notifier or the analytics logger; they each subscribe, and the tracker just publishes "price changed".</p>
<p>It's how GUIs handle button clicks, how Django signals and webhooks work, and, scaled up across machines, how message queues and Kafka work. The publisher stays small and new reactions are added by subscribing, not by editing the publisher.</p>`,
ex0:[{t:"An event bus with three subscribers",h:`${tr(["Action","Subscribers to 'price'","Output"],[["subscribe(email)","[email]","-"],["subscribe(log)","[email, log]","-"],["publish('price', 9)","[email, log]","email: 9 · log: 9"],["unsubscribe(email); publish('price', 8)","[log]","log: 8"]])}`,code:R`from collections import defaultdict

class Bus:
    def __init__(self):
        self.subs = defaultdict(list)
    def subscribe(self, topic, fn):
        self.subs[topic].append(fn)
    def unsubscribe(self, topic, fn):
        self.subs[topic].remove(fn)
    def publish(self, topic, data):
        for fn in list(self.subs[topic]):     # copy: a handler may unsubscribe
            fn(data)

bus, out = Bus(), []
email = lambda p: out.append("email: %s" % p)
log = lambda p: out.append("log: %s" % p)
bus.subscribe("price", email)
bus.subscribe("price", log)
bus.publish("price", 9)
bus.unsubscribe("price", email)
bus.publish("price", 8)
print(out)`,run:true}],
pit:["One subscriber raising an exception stops the others: catch and log per subscriber.","Forgetting to unsubscribe, so dead objects keep receiving events (a memory leak).","Relying on subscribers running in a particular order."],
chk:[{k:"pick",q:"Who knows about whom in Observer?",o:["The publisher knows every subscriber's class","Subscribers register with the publisher; the publisher only knows they're callable","Neither knows the other exists"],a:1,why:"The publisher keeps a list of callbacks without knowing what they do."},
{k:"pick",q:"Why does publish loop over <code>list(self.subs[topic])</code>?",o:["It's faster","A handler might unsubscribe during the loop, which would change the list being iterated","Lists can't be iterated directly"],a:1,why:"Iterating over a copy is safe when the original changes."}],
q:[{q:"How does Observer change when publisher and subscribers are on different machines?",a:"It becomes a message broker: publishers send events to a topic on Kafka, RabbitMQ or SNS, and subscribers consume independently. You then need delivery guarantees (at-least-once plus idempotent consumers), retries with dead-letter queues, ordering per key, and a schema for events."}]});

MORE({id:"lld.decorator",
obj:["Add behaviour to an object by wrapping it in another object with the same interface","Stack wrappers (logging, caching, retry) in any order","Connect the design pattern to Python's @decorator syntax for functions"],
lead:`<p>The <b>Decorator</b> pattern wraps an object in another object that has the same methods, does a little extra work and then calls the original. A coffee with milk and sugar is a Coffee wrapped in Milk wrapped in Sugar; asking the outer object for its price adds up the layers.</p>
<p>It beats subclassing when features combine freely: CoffeeWithMilk, CoffeeWithSugar, CoffeeWithMilkAndSugar... explode, but wrappers stack. Python's <code>@decorator</code> syntax is the same idea for functions: <code>@cache</code> wraps a function so repeated calls return the saved answer.</p>`,
ex0:[{t:"Stacking wrappers on a coffee",h:`${tr(["Object","cost()","Calls"],[["Coffee()","2.0","-"],["Milk(Coffee())","2.0 + 0.5 = 2.5","Coffee.cost()"],["Sugar(Milk(Coffee()))","2.5 + 0.2 = 2.7","Milk.cost() → Coffee.cost()"]])}`,code:R`class Coffee:
    def cost(self): return 2.0
    def name(self): return "coffee"

class Extra:                          # a decorator has the same methods as what it wraps
    price, label = 0, ""
    def __init__(self, inner):
        self.inner = inner
    def cost(self): return round(self.inner.cost() + self.price, 2)
    def name(self): return self.inner.name() + " + " + self.label

class Milk(Extra):
    price, label = 0.5, "milk"
class Sugar(Extra):
    price, label = 0.2, "sugar"

cup = Sugar(Milk(Coffee()))
print(cup.name(), cup.cost())   # coffee + milk + sugar 2.7`,run:true}],
pit:["A wrapper that forgets to forward a method, so the wrapped object loses features.","Order matters: caching outside retry is different from retry outside caching.","Checking <code>isinstance(x, Coffee)</code> on a wrapped object fails; depend on the interface."],
chk:[{k:"val",q:"Coffee costs 2.0, Milk adds 0.5. What does Milk(Milk(Coffee())).cost() return?",a:"3.0",why:"Each wrapper adds its price: 2.0 + 0.5 + 0.5."},
{k:"pick",q:"Which Python feature is the function form of this pattern?",o:["@property","@functools.lru_cache","__init__"],a:1,why:"lru_cache wraps a function and adds caching around it."}],
q:[{q:"Write a retry decorator for a function that sometimes raises.",a:"<code>def retry(times): def deco(fn): @functools.wraps(fn) def wrapper(*a, **k): for i in range(times): try: return fn(*a, **k) except Exception: if i == times - 1: raise; return wrapper; return deco</code>. Add backoff between tries and retry only on errors that are safe to retry."},
{q:"Why use functools.wraps in a function decorator?",a:"It copies the wrapped function's name, docstring and other metadata onto the wrapper, so logs, debuggers, help() and frameworks that inspect functions see the original name instead of 'wrapper'."}]});

MORE({id:"lld.state",
obj:["Model an object's lifecycle as states and allowed transitions","Reject invalid actions in the current state instead of corrupting data","Implement a state machine with a transition table or one class per state"],
lead:`<p>Many objects move through a lifecycle: an order is <b>placed</b>, then <b>paid</b>, <b>shipped</b>, <b>delivered</b>; it can be <b>cancelled</b> only before shipping. A <b>state machine</b> writes this down: the states, and for each state which events move it where. Anything not in the table is refused.</p>
<p>The simplest implementation is a dictionary <code>(state, event) → next state</code>. When each state needs a lot of its own behaviour, the <b>State pattern</b> gives each state its own class, and the object delegates to its current state object.</p>`,
ex0:[{t:"An order state machine as a table",h:`${tr(["State","Event","Next state"],[["placed","pay","paid"],["placed","cancel","cancelled"],["paid","ship","shipped"],["paid","cancel","cancelled (refund)"],["shipped","deliver","delivered"],["shipped","cancel","refused: not allowed"]])}`,code:R`T = {("placed", "pay"): "paid", ("placed", "cancel"): "cancelled",
     ("paid", "ship"): "shipped", ("paid", "cancel"): "cancelled",
     ("shipped", "deliver"): "delivered"}

class Order:
    def __init__(self):
        self.state = "placed"
    def handle(self, event):
        nxt = T.get((self.state, event))
        if nxt is None:
            raise ValueError(f"can't {event} when {self.state}")
        self.state = nxt

o = Order()
for e in ["pay", "ship", "cancel"]:
    try:
        o.handle(e)
    except ValueError as err:
        print(err)
print(o.state)   # shipped`,run:true}],
pit:["Tracking state with several booleans (is_paid, is_shipped) that can contradict each other.","Allowing any transition and checking nothing, so a delivered order gets cancelled.","Forgetting to store the state in the database with the object."],
chk:[{k:"pick",q:"An order has flags is_paid, is_shipped and is_cancelled. What's the risk?",o:["None","Impossible combinations, such as shipped and cancelled at once","It uses too much memory"],a:1,why:"Three booleans allow 8 combinations; a single state field allows only the valid ones."},
{k:"pick",q:"Using the table above, what happens on ('delivered', 'pay')?",o:["It goes to paid","It's refused: no entry in the table","It stays delivered silently"],a:1,why:"Only listed transitions are allowed."}],
q:[{q:"How do you stop two requests from moving the same order through conflicting transitions at the same time?",a:"Make the transition a conditional update: <code>UPDATE orders SET state = 'shipped' WHERE id = ? AND state = 'paid'</code> and check that one row changed. If zero rows changed, someone else moved it first; reload and report the conflict. A version column works the same way."}]});

MORE({id:"lld.adapter",
obj:["Use an Adapter to make an existing class fit the interface your code expects","Use a Facade to give a complicated subsystem one simple entry point","Design for swapping third-party providers (payments, SMS, storage)"],
lead:`<p>An <b>Adapter</b> is a plug converter. Your checkout code expects <code>gateway.pay(cents)</code>, but a new provider's library has <code>charge(amount, currency)</code>. Its amount is in dollars, not cents. Instead of changing checkout, you write a small adapter class with a <code>pay()</code> method that converts and calls the library.</p>
<p>A <b>Facade</b> is a front desk: placing an order might involve inventory, payment, shipping and email services; a single <code>OrderFacade.place(order)</code> hides that choreography from callers. Adapter changes an interface; Facade simplifies many.</p>`,
ex0:[{t:"Two providers behind one interface",h:`${tr(["Your code calls","Adapter converts to","Provider library"],[["pay(1999)","charge_card(19.99, 'USD')","Provider A"],["pay(1999)","create_payment({'amount': 1999, 'unit': 'cents'})","Provider B"]])}`,code:R`class ProviderA:                         # third-party code you can't change
    def charge_card(self, dollars, currency):
        return f"A charged {dollars:.2f} {currency}"

class ProviderB:
    def create_payment(self, data):
        return f"B charged {data['amount']} cents"

class AAdapter:
    def __init__(self): self.lib = ProviderA()
    def pay(self, cents): return self.lib.charge_card(cents / 100, "USD")

class BAdapter:
    def __init__(self): self.lib = ProviderB()
    def pay(self, cents): return self.lib.create_payment({"amount": cents, "unit": "cents"})

def checkout(gateway, cents):           # knows only pay()
    return gateway.pay(cents)

for g in [AAdapter(), BAdapter()]:
    print(checkout(g, 1999))`,run:true}],
pit:["Leaking provider-specific types (their exceptions, their response objects) through the adapter.","A facade that grows into a giant god class with every operation.","Adapting by editing the third-party library's code."],
chk:[{k:"pick",q:"Your code expects <code>send(to, text)</code>; a library offers <code>dispatch(Message(...))</code>. Which pattern?",o:["Facade","Adapter","Decorator"],a:1,why:"You're converting one interface to the one your code expects."},
{k:"pick",q:"What does a Facade mainly give callers?",o:["One simple entry point to several parts","A different interface for one class","Extra behaviour around a method"],a:0,why:"It hides a subsystem's complexity behind a few methods."}],
q:[{q:"How do you translate provider errors in an adapter?",a:"Catch the provider's exceptions inside the adapter and raise your own small set (PaymentDeclined, ProviderUnavailable, InvalidRequest) so the rest of the code handles errors the same way for every provider; keep the original error as the cause for logging."},
{q:"Facade versus Mediator: what's the difference?",a:"A Facade is a one-way front door that callers use to reach a subsystem; the subsystem's parts don't know about it. A Mediator sits between peer objects that talk to each other through it (for example form widgets that enable or disable each other), coordinating two-way interactions."}]});

MORE({id:"lld.command",
obj:["Turn an action into an object with execute() and undo()","Build undo and redo with two stacks","Pass a request along a chain of handlers until one handles it (Chain of Responsibility)"],
lead:`<p>The <b>Command</b> pattern turns "do this" into an object. A text editor's "insert 'hi' at position 3" becomes an <code>Insert</code> object that knows how to <code>execute()</code> and how to <code>undo()</code> itself. Keep executed commands on an undo stack; undoing pops one, undoes it and pushes it onto a redo stack.</p>
<p><b>Chain of Responsibility</b> passes a request along a line of handlers: a support ticket goes to the bot, then a junior agent, then a senior engineer, each handling it if they can and passing it on otherwise. Middleware in web frameworks works the same way.</p>`,
ex0:[{t:"Undo and redo with two stacks",h:`${tr(["Action","Text","Undo stack","Redo stack"],[["type 'a'","a","[a]","[]"],["type 'b'","ab","[a, b]","[]"],["undo","a","[a]","[b]"],["redo","ab","[a, b]","[]"],["undo, then type 'c'","ac","[a, c]","[] (cleared)"]])}`,code:R`class Type:
    def __init__(self, doc, ch): self.doc, self.ch = doc, ch
    def execute(self): self.doc.append(self.ch)
    def undo(self): self.doc.pop()

doc, undo, redo = [], [], []
def run(cmd):
    cmd.execute(); undo.append(cmd); redo.clear()    # a new action clears redo
def do_undo():
    c = undo.pop(); c.undo(); redo.append(c)
def do_redo():
    c = redo.pop(); c.execute(); undo.append(c)

run(Type(doc, "a")); run(Type(doc, "b"))
do_undo(); print("".join(doc))     # a
do_redo(); print("".join(doc))     # ab
do_undo(); run(Type(doc, "c")); print("".join(doc), len(redo))   # ac 0`,run:true}],
pit:["Commands whose undo depends on state that has since changed (store what you need to undo at execute time).","Keeping redo history after a new action, which makes redo meaningless.","A chain with no final handler, so unhandled requests vanish silently."],
chk:[{k:"pick",q:"You undo twice, then type a new character. What happens to the redo stack?",o:["It keeps both commands","It's cleared","It keeps only the last one"],a:1,why:"Redo only makes sense for the exact history you undid; a new action starts a new branch."},
{k:"pick",q:"Web framework middleware (auth → logging → handler) is an example of:",o:["Chain of Responsibility","Singleton","Adapter"],a:0,why:"Each middleware handles or passes the request to the next."}],
q:[{q:"How would you make commands work across a crash, for example in a drawing app?",a:"Serialise each command (type and parameters) and append it to a log on disk as it executes. On restart, replay the log from the last saved snapshot. This is the same idea as a database write-ahead log and event sourcing."}]});

MORE({id:"lld.approach",
obj:["Run an LLD interview in steps: clarify, use cases, classes, relationships, key flows, code","Find classes from nouns and methods from verbs in the requirements","Keep the scope small and say what you're leaving out"],
lead:`<p>LLD interviews reward a calm, visible process more than a clever trick. A reliable order: <b>1)</b> ask questions, agree the scope and list the main use cases, <b>2)</b> pick classes from the nouns, <b>3)</b> sketch how they're related, <b>4)</b> take the main methods from the verbs and walk one key flow through them, <b>5)</b> choose a pattern where something will vary, <b>6)</b> write the core code, <b>7)</b> discuss extensions and concurrency.</p>
<p>For "design a library": nouns are Library, Book, BookCopy, Member, Loan; verbs are search, borrow, return, reserve, pay fine. That list already gives you most of the design before you write a line.</p>`,
ex0:[{t:"From requirements to classes",h:`${tr(["Requirement","Nouns → classes","Verbs → methods"],[["Members borrow book copies for 14 days","Member, BookCopy, Loan","borrow()"],["Late returns pay a fine","Fine","return_copy(), fine()"],["A member can reserve a title","Reservation, Title","reserve()"]])}`,code:R`import re

req = "A member borrows a copy of a book. A member returns the copy and pays a fine if late."
words = re.findall(r"[a-z]+", req.lower())
nouns = {"member", "copy", "book", "fine"}            # picked by hand from the sentence
verbs = {"borrows", "returns", "pays"}
print("classes:", sorted(w.capitalize() for w in set(words) & nouns))
print("methods:", sorted(w.rstrip("s") + "()" for w in set(words) & verbs))`,run:true}],
pit:["Jumping straight into code before agreeing the requirements.","Designing every feature you can think of; the interviewer wanted depth on the core.","Staying silent while thinking: say your reasoning and trade-offs out loud."],
chk:[{k:"pick",q:"What should you do first in an LLD interview?",o:["Write the classes","Ask clarifying questions and agree the scope","Draw the database schema"],a:1,why:"Scope decides everything else and shows you think before coding."},
{k:"pick",q:"In \"a driver parks a car in a spot\", which word is a method?",o:["driver","parks","spot"],a:1,why:"Verbs become methods; nouns become classes."}],
q:[{q:"How do you manage time in a 45-minute LLD round?",a:"Roughly: 5 minutes on requirements and scope, 5 on use cases and classes, 10 on relationships and key flows, 15–20 writing the core code, and the rest on extensions, concurrency and testing. Check in with the interviewer at each step so you don't spend 20 minutes on something they didn't care about."}]});

MORE({id:"lld.concurrency",
obj:["Spot race conditions in check-then-act code","Protect shared state with a lock and keep critical sections small","Choose between pessimistic locking, optimistic versioning and atomic operations"],
lead:`<p>When two threads (or two servers) touch the same data, the classic bug is <b>check-then-act</b>: both check "is seat 7 free?", both see yes, both book it. The fix is to make the check and the change one indivisible step: hold a <b>lock</b> around them, let the database do it atomically, or use a <b>version number</b> so the second writer notices it lost.</p>
<p>In Python, <code>threading.Lock</code> with a <code>with</code> block makes a section run one thread at a time. Keep that section tiny: do slow work (network calls) outside the lock, or everything queues up behind it.</p>`,
ex0:[{t:"A race on a seat, and the fix",h:`${tr(["Time","Thread A","Thread B","Seat 7"],[["1","check: free","","free"],["2","","check: free","free"],["3","book","","A"],["4","","book","B (A's booking overwritten!)"]])}<p>With a lock, B's check waits until A has booked, then sees "taken".</p>`,code:R`# The browser runs Python without real threads, so we replay the steps by hand.
# Each "thread" is a generator: every yield is a point where the OS could switch threads.
seats = {}

def book(seat, user, log, locked):
    if locked:
        yield "wait for lock"           # with a lock, check and act happen in one turn
        if seat in seats:
            log.append((user, "taken"))
        else:
            seats[seat] = user
            log.append((user, "booked"))
        return
    free = seat not in seats            # check...
    yield "checked"                     # ...the other thread may run here...
    if free:
        seats[seat] = user              # ...then act on an old answer
        log.append((user, "booked"))
    else:
        log.append((user, "taken"))

for locked in (False, True):
    seats.clear()
    log = []
    a, b = book(7, "ann", log, locked), book(7, "bob", log, locked)
    for step in (a, b, a, b):           # alternate: A, B, A, B
        next(step, None)
    print("with lock" if locked else "no lock  ", log, "seat 7 ->", seats[7])`,run:true}],
pit:["Locking only the write but not the check.","Holding a lock while calling a slow external service.","Taking two locks in different orders in different places: a deadlock."],
chk:[{k:"pick",q:"Two threads run <code>if key not in d: d[key] = make()</code>. What can go wrong?",o:["Nothing","Both see the key missing and both call make()","Python raises an error"],a:1,why:"The check and the set aren't one atomic step."},
{k:"pick",q:"Thread 1 locks A then B; thread 2 locks B then A. What can happen?",o:["Deadlock: each waits for the other","Livelock","Nothing, locks are safe"],a:0,why:"Always take locks in one global order to avoid this."}],
q:[{q:"What is the GIL and does it make Python code thread-safe?",a:"The global interpreter lock lets only one thread execute Python bytecode at a time in CPython. It doesn't make your code thread-safe: a thread can be switched out between the check and the act of <code>if x not in d: d[x] = ...</code>, or in the middle of <code>count += 1</code>. You still need locks for compound operations."},
{q:"How do you prevent double booking across many servers?",a:"Push the atomic step into a shared system: a unique constraint or conditional update in the database (<code>UPDATE seats SET user = ? WHERE id = ? AND user IS NULL</code>), a short-lived hold with expiry, or a distributed lock with a fencing token. In-process locks only protect one process."}]});

MORE({id:"lld.parking",
obj:["Model a parking lot with lots, floors, spots, vehicles and tickets","Assign the smallest spot that fits and free it on exit","Compute fees with a strategy so pricing can change"],
lead:`<p>The parking lot is the classic warm-up LLD question because it touches everything: classes with clear responsibilities, an allocation rule, a fee calculation and concurrency (two cars racing for the last spot).</p>
<p>A clean split: <b>ParkingLot</b> holds floors and issues tickets; <b>Spot</b> has a size and maybe a vehicle; <b>Vehicle</b> has a size; <b>Ticket</b> records spot and entry time; a <b>FeeStrategy</b> turns a duration into money. Park finds the smallest free spot that fits; unpark frees it and charges the fee.</p>`,
ex0:[{t:"Park and unpark in a tiny lot",h:`<p>Spots: S1 small, M1 medium, L1 large. Sizes: bike = small, car = medium, bus = large.</p>${tr(["Action","Chosen spot","Free after"],[["park car","M1 (smallest that fits)","S1, L1"],["park bike","S1","L1"],["park car","L1 (medium is taken; large fits)","none"],["unpark ticket for M1","-","M1"]])}`,code:R`SIZES = {"small": 0, "medium": 1, "large": 2}
NEEDS = {"bike": "small", "car": "medium", "bus": "large"}

class Lot:
    def __init__(self, spots):
        self.free = dict(spots)              # spot id -> size
        self.tickets, self.next_id = {}, 1
    def park(self, vehicle):
        need = SIZES[NEEDS[vehicle]]
        fits = [s for s, size in self.free.items() if SIZES[size] >= need]
        if not fits:
            return None
        spot = min(fits, key=lambda s: SIZES[self.free[s]])   # smallest that fits
        tid, self.next_id = self.next_id, self.next_id + 1
        self.tickets[tid] = (spot, self.free.pop(spot))
        return tid, spot
    def unpark(self, tid):
        spot, size = self.tickets.pop(tid)
        self.free[spot] = size

lot = Lot({"S1": "small", "M1": "medium", "L1": "large"})
print(lot.park("car"), lot.park("bike"), lot.park("car"), lot.park("bus"))
lot.unpark(1)
print(sorted(lot.free))`,run:true}],
pit:["Putting pricing logic inside the Spot or Vehicle classes: it changes for business reasons, so give it its own strategy.","Searching every spot on every park; keep free spots per size (a set or heap per size).","Ignoring the race when two cars are assigned the same last spot."],
chk:[{k:"pick",q:"A car arrives; free spots are small, large. Where does it go with \"smallest that fits\"?",o:["small","large","nowhere"],a:1,why:"A car needs at least medium; large is the smallest free spot that fits."},
{k:"pick",q:"Where should the hourly rate logic live?",o:["In the Spot class","In a FeeStrategy (or pricing) class","In the Vehicle class"],a:1,why:"Pricing changes independently, so it gets its own swappable class."}],
q:[{q:"How do you find a free spot in O(log n) or O(1)?",a:"Keep a structure per spot size: a set or a min-heap of free spot ids (heap ordered by distance to the entrance or by floor). Parking pops from the smallest size that fits; unparking pushes the spot back. Counters per floor give the display board in O(1)."}]});

MORE({id:"lld.library",
obj:["Separate a Title (the book) from a Copy (one physical item)","Model loans with due dates, limits and fines","Handle reservations with a waiting list per title"],
lead:`<p>The key insight in a library design is that a <b>Book</b> (title, author, ISBN) is not a <b>BookCopy</b> (one physical item on a shelf with a barcode). Members borrow copies; search works on titles; a reservation waits for <i>any</i> copy of a title.</p>
<p>A <b>Loan</b> links a member, a copy and dates. Rules (at most 3 loans, 14 days, a fine per late day) live in one place, a policy or the Library service, not scattered through the classes. When a copy is returned and someone is waiting, it goes on hold for the first person in that title's queue.</p>`,
ex0:[{t:"Borrow, return late, and pass to the waiting list",h:`${tr(["Day","Event","Result"],[["1","Ann borrows copy c1 of 'Emma' (due day 15)","c1 on loan"],["3","Ben reserves 'Emma'","queue: [Ben]"],["18","Ann returns c1","3 days late → fine 3; c1 on hold for Ben"]])}`,code:R`from collections import deque

class Library:
    def __init__(self, copies):
        self.title_of = dict(copies)          # copy -> title
        self.loans, self.queue, self.holds = {}, {}, {}
    def borrow(self, member, copy, day):
        self.loans[copy] = (member, day + 14)
    def reserve(self, member, title):
        self.queue.setdefault(title, deque()).append(member)
    def give_back(self, copy, day):
        member, due = self.loans.pop(copy)
        fine = max(0, day - due)
        waiting = self.queue.get(self.title_of[copy])
        if waiting:
            self.holds[copy] = waiting.popleft()
        return fine

lib = Library({"c1": "Emma", "c2": "1984"})
lib.borrow("ann", "c1", 1)
lib.reserve("ben", "Emma")
print(lib.give_back("c1", 18), lib.holds)   # 3 {'c1': 'ben'}`,run:true}],
pit:["One Book class for both the title and the physical copy.","Scattering the loan limit check across UI, API and model code.","Letting a reserved copy go back on the shelf where anyone can grab it."],
chk:[{k:"pick",q:"A library owns 3 copies of 'Dune'. How many Book (title) objects and how many BookCopy objects?",o:["3 and 3","1 and 3","3 and 1"],a:1,why:"One title, three physical copies."},
{k:"val",q:"Due day 10, returned day 13, fine 2 per late day. What is the fine?",a:"6",why:"3 days late × 2."}],
q:[{q:"How would you notify a member when their reserved book is ready, without coupling the library to email?",a:"Publish an event such as HoldPlaced(member, copy) when a returned copy goes on hold; a notification service subscribes and sends email, SMS or push based on the member's preferences (the Observer pattern). Add a pickup deadline after which the hold passes to the next member."}]});
}
