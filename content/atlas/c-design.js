// Domain: low-level design (object-oriented design, patterns, classic machine-coding problems).
{
const LLDSTEPS = [
 ["1. Clarify requirements (3–5 min)", `<p>Ask about the core use cases and agree on a small scope: “Users can park, unpark and pay; multiple floors; vehicle sizes; one entry for now?” Write the list down and confirm it. Ask about scale only if it changes the design (concurrency, persistence).</p>`],
 ["2. Identify entities (nouns)", `<p>Underline the nouns in the requirements: ParkingLot, Floor, Spot, Vehicle, Ticket, Payment. These become candidate classes. Drop the ones that are just attributes (colour → field).</p>`],
 ["3. Relationships and responsibilities", `<p>Who owns whom (composition), who uses whom (association), what is a kind of what (inheritance, used sparingly). Give every class one clear responsibility. Sketch a quick class diagram.</p>`],
 ["4. Define the APIs (verbs)", `<p>Verbs become methods: <code>park(vehicle) → Ticket</code>, <code>unpark(ticket) → Receipt</code>. Choose inputs, outputs and errors. This is the contract the interviewer will test.</p>`],
 ["5. Pick patterns where they genuinely fit", `<p>Strategy for interchangeable rules (pricing, spot assignment), State for lifecycle (vending machine), Observer for notifications, Factory for creating variants, Singleton very rarely. Say why you chose each one.</p>`],
 ["6. Code the core", `<p>Write clean, runnable code for the main flow first, with enums, small classes and type hints. Skip boilerplate getters. Keep it extensible but don't over-engineer.</p>`],
 ["7. Walk through, then extend", `<p>Trace a scenario end to end. Then discuss: concurrency (two cars, one spot → lock), persistence, new requirements (EV charging spots), and testing.</p>`]];
const D2 = (id, lv, n, eli5, body, keys, q, lld, extra) => CON(Object.assign({id: "lld." + id, d: "lld", lv, pr: lv <= 2 ? 1 : 2, n, eli5, body, keys, q, rel: {lld: lld ? [lld] : [], c: ["lld.approach", "lld.oop"]}}, extra || {}));

CON({id:"lld.oop",d:"lld",lv:1,pr:1,n:"OOP: the four pillars",
eli5:`A class is a cookie cutter; objects are the cookies. Encapsulation keeps the recipe secret, inheritance makes a chocolate-chip cutter from the plain one, polymorphism means “bake()” works for every cookie type, and abstraction lets you bake without knowing oven internals.`,
body:`<ul><li><b>Encapsulation:</b> bundle data with the methods that guard it; expose a small interface and hide internals (in Python, the <code>_name</code> convention and properties).</li>
<li><b>Abstraction:</b> model only what matters; define “what” (an interface or abstract base class) separately from “how”.</li>
<li><b>Inheritance:</b> reuse and specialise (“is-a”). Use it sparingly: deep hierarchies are fragile.</li>
<li><b>Polymorphism:</b> one interface, many implementations: call <code>shape.area()</code> without knowing the shape. In Python, duck typing makes this natural.</li></ul>
<p>Most LLD interviews test these through design choices, not definitions: can you split responsibilities so changes stay local?</p>`,
keys:["Explain each pillar with a tiny example, not a definition.","Prefer composition over inheritance.","Program to interfaces (ABCs / Protocols).","Classes should have one reason to change."],
code:R`from abc import ABC, abstractmethod
class Shape(ABC):
    @abstractmethod
    def area(self) -> float: ...
class Rect(Shape):
    def __init__(self, w, h): self.w, self.h = w, h
    def area(self): return self.w * self.h
class Circle(Shape):
    def __init__(self, r): self.r = r
    def area(self): return 3.14159 * self.r ** 2
for s in [Rect(2, 3), Circle(1)]:      # polymorphism
    print(type(s).__name__, round(s.area(), 2))`,
q:[{q:"Explain the four pillars of OOP with one example.",a:`<p>A payment system: an abstract <code>PaymentMethod</code> with <code>pay(amount)</code> is the <b>abstraction</b>. <code>Card</code> and <code>UPI</code> <b>inherit</b> from it and implement pay differently; calling <code>method.pay(100)</code> without knowing the type is <b>polymorphism</b>. A card's number is private, exposed only masked: <b>encapsulation</b>.</p>`,
 f:[["What's the difference between abstraction and encapsulation?","Abstraction is about what you expose (a simplified model and interface); encapsulation is about how you protect state (hiding data behind methods). They work together."],["Overloading vs overriding?","Overriding redefines a parent method in a subclass (runtime polymorphism). Overloading is same name, different parameters (compile-time); Python doesn't support it directly: use default args or functools.singledispatch."]]},
 {q:"When is inheritance the wrong choice?",a:`<p>When the relationship isn't truly “is-a”, or when the subclass would need to break the parent's behaviour (a Square inheriting a mutable Rectangle violates Liskov). Also when you only want to reuse some code: composition (has-a) is more flexible and avoids fragile deep hierarchies.</p>`,f:[["What is the diamond problem and how does Python handle it?","When a class inherits from two classes that share a base, which method wins? Python uses the C3 method resolution order (MRO), visible via Class.__mro__."]]}],
rel:{p:["x1","o1","o2"],c:["pydeep.oop","lld.solid","lld.composition"]}});

CON({id:"lld.solid",d:"lld",lv:2,pr:1,n:"SOLID principles",
eli5:`Five rules for building with LEGO so that changing one piece doesn't make the whole model collapse.`,
body:`<ul><li><b>S: Single responsibility.</b> A class has one reason to change. Split <code>Invoice</code> (data) from <code>InvoicePrinter</code> and <code>InvoiceRepository</code>.</li>
<li><b>O: Open/closed.</b> Open for extension, closed for modification. Add a new discount type as a new class, not another <code>elif</code>.</li>
<li><b>L: Liskov substitution.</b> Subclasses must be usable wherever the parent is expected without surprises.</li>
<li><b>I: Interface segregation.</b> Many small interfaces beat one fat one; don't force a <code>Printer</code> to implement <code>fax()</code>.</li>
<li><b>D: Dependency inversion.</b> Depend on abstractions; pass dependencies in (dependency injection) so you can swap and test them.</li></ul>`,
keys:["SRP: one reason to change.","OCP: add classes, don't edit if/elif chains.","LSP: no surprising overrides.","DIP: inject dependencies → testable code."],
q:[{q:"Give an example of violating the open/closed principle and fix it.",a:`<p>A <code>calculate_fee(vehicle)</code> function with <code>if type == "car" … elif "bike" …</code> must be edited for every new vehicle. Fix: a <code>FeeStrategy</code> interface with one class per vehicle type (or a dict registry). Adding a truck means adding a class, without touching tested code.</p>`,
 f:[["Can you over-apply SOLID?","Yes: dozens of tiny classes and interfaces for a simple script hurt readability. Apply it where change is likely."],["How does dependency inversion help testing?","If a service takes its repository as a constructor argument, tests pass a fake in-memory repository instead of a real database."]]},
 {q:"Explain the Liskov substitution principle with the square/rectangle example.",a:`<p>If Square extends a mutable Rectangle, setting width on a Square must also change the height, so code that sets width = 5, height = 4 and expects area 20 breaks. Square isn't substitutable for Rectangle. Fix: make them siblings under Shape, or make them immutable.</p>`,f:[]}],
rel:{c:["lld.oop","lld.strategy"]}});

CON({id:"lld.uml",d:"lld",lv:2,pr:2,n:"Class diagrams and relationships",
eli5:`A class diagram is a map of your code's characters and how they're related: who owns whom, who's a kind of whom, who just talks to whom.`,
body:`<p>Boxes are classes (name, key fields, key methods). Lines are relationships:</p>
<ul><li><b>Inheritance</b> (is-a): hollow triangle arrow. Car → Vehicle.</li>
<li><b>Composition</b> (strong has-a; the part dies with the whole): filled diamond. Building ◆— Room.</li>
<li><b>Aggregation</b> (weak has-a; parts live independently): hollow diamond. Team ◇— Player.</li>
<li><b>Association</b> (uses / knows about): plain line, with multiplicity (1, 0..*, 1..*).</li></ul>
<p>In interviews a quick sketch of boxes and arrows with multiplicities is enough; nobody grades UML syntax. Sequence diagrams help to explain a flow (user → controller → service → repository).</p>`,
keys:["Sketch entities and relationships before coding.","Composition vs aggregation = lifecycle ownership.","Add multiplicities (1..*, 0..1)."],
q:[{q:"What's the difference between composition and aggregation?",a:`<p>Both are “has-a”. In composition the part's lifecycle is owned by the whole (an Order's OrderLines are deleted with the order). In aggregation parts exist independently (a Department has Employees who remain if it's dissolved).</p>`,f:[["How would that show up in code?","Composition: the whole creates its parts internally. Aggregation: parts are passed in and may be shared."]]}],
rel:{c:["lld.oop","lld.approach"]}});

CON({id:"lld.composition",d:"lld",lv:2,pr:1,n:"Composition over inheritance",
eli5:`Instead of a “FlyingSwimmingRobotDog” family tree, give a robot a set of parts it can plug in: wings, fins, legs. Need a new combination? Plug in different parts.`,
body:`<p>Inheritance hard-wires behaviour at class-definition time and creates combinatorial explosions (ElectricCar, GasCar, ElectricSportsCar…). Composition holds behaviour as objects that can be swapped: <code>Car(engine=ElectricEngine())</code>. That's the foundation of Strategy, Decorator and dependency injection.</p>`,
keys:["Has-a beats is-a for reusing behaviour.","Avoids deep, brittle hierarchies.","Lets you swap behaviour at runtime."],
code:R`class Engine:
    def start(self): return "vroom"
class Electric(Engine):
    def start(self): return "hmm (silent)"
class Car:
    def __init__(self, engine: Engine): self.engine = engine
    def drive(self): return "Car: " + self.engine.start()
c = Car(Engine()); print(c.drive())
c.engine = Electric(); print(c.drive())   # swapped at runtime`,
q:[{q:"Why do people say “favour composition over inheritance”?",a:`<p>Inheritance couples subclasses to the parent's implementation, so parent changes ripple down. Hierarchies explode with combinations, and behaviour is fixed at class definition. Composition assembles small objects through interfaces, so behaviour can be mixed, swapped and tested independently.</p>`,f:[["When is inheritance still right?","For a genuine, stable is-a relationship with shared behaviour, such as framework base classes and exception hierarchies."]]}],
rel:{c:["lld.oop","lld.strategy","lld.decorator"]}});

CON({id:"lld.creational",d:"lld",lv:2,pr:2,n:"Creational patterns: Factory, Builder, Singleton",
eli5:`Factories make objects so you don't have to know the details; builders assemble complex objects step by step; a singleton is the one-and-only (like the one TV remote in the house).`,
body:`<ul><li><b>Factory method / simple factory:</b> a function or class decides which concrete class to create: <code>vehicle_factory("car")</code>. Callers depend on the interface only.</li>
<li><b>Abstract factory:</b> creates families of related objects (light-theme widgets vs dark-theme widgets).</li>
<li><b>Builder:</b> constructs complex objects step by step, avoiding constructors with 12 parameters. In Python, keyword arguments and dataclasses often replace it.</li>
<li><b>Singleton:</b> exactly one instance (config, connection pool). Often an anti-pattern: it's global state and hard to test. In Python a module-level object is a natural singleton.</li>
<li><b>Prototype:</b> clone existing objects (<code>copy.deepcopy</code>).</li></ul>`,
keys:["Factory hides which class is created.","Builder for many optional parameters.","Singleton = global state: justify it, or inject instead.","Python: modules and keyword args replace much of the ceremony."],
q:[{q:"Why is Singleton considered an anti-pattern by many engineers?",a:`<p>It's global mutable state in disguise: hidden dependencies, hard-to-isolate tests (state leaks between tests), and thread-safety issues at creation. Prefer creating one instance at startup and passing it in (dependency injection).</p>`,
 f:[["How would you make a thread-safe singleton?","Use a lock with double-checked creation, or rely on Python's module import (thread-safe and run once)."]]},
 {q:"When would you use a Factory?",a:`<p>When the exact class depends on input or config (parsing a file by extension, creating a payment processor by country), and you want callers to depend only on the common interface. Adding a new type changes only the factory.</p>`,f:[]}],
rel:{c:["lld.oop","lld.strategy"]}});

CON({id:"lld.strategy",d:"lld",lv:2,pr:1,n:"Strategy pattern",
eli5:`A satnav lets you choose fastest, shortest or no-tolls. The trip is the same; only the route-choosing strategy changes.`,
body:`<p>Define a family of interchangeable algorithms behind one interface and choose one at runtime. It replaces long if/elif chains and is the most used pattern in LLD interviews: pricing rules, parking-spot assignment, payment methods, elevator scheduling, sorting rules. In Python, a strategy can simply be a function you pass in.</p>`,
keys:["Signal: “different ways to do X” that may grow.","Replaces if/elif on a type.","In Python, functions are first-class strategies."],
code:R`from typing import Callable
def flat(hours): return 50
def hourly(hours): return 20 * hours
def weekend(hours): return 10 * hours
class Billing:
    def __init__(self, strategy: Callable[[int], int]): self.strategy = strategy
    def charge(self, hours): return self.strategy(hours)
for s in (flat, hourly, weekend):
    print(s.__name__, Billing(s).charge(3))`,
q:[{q:"Explain the Strategy pattern and where you'd use it in a parking lot design.",a:`<p>Strategy encapsulates interchangeable algorithms behind a common interface. In a parking lot: a <code>PricingStrategy</code> (hourly, flat, weekend) and a <code>SpotAssignmentStrategy</code> (nearest to entrance, fill lowest floor first). The lot holds a strategy object and calls it without caring which one, so new rules mean new classes, not edited code.</p>`,
 f:[["How is Strategy different from State?","Strategy is chosen by the client and usually stays fixed; State objects change the context's behaviour as its internal state changes, often transitioning themselves."]]}],
rel:{lld:["parking"],c:["lld.solid","lld.state"]}});

CON({id:"lld.observer",d:"lld",lv:2,pr:1,n:"Observer pattern (publish–subscribe)",
eli5:`You subscribe to a YouTube channel. When a new video is uploaded, you get notified. The channel doesn't need to know who you are, just that you subscribed.`,
body:`<p>A subject keeps a list of observers and notifies them when something changes. It decouples the source of events from reactions to them. It's used for UI events, notification systems, stock tickers, and is the in-process version of pub/sub message brokers.</p>`,
keys:["Subject: subscribe / unsubscribe / notify.","Decouples producers from consumers.","Watch for memory leaks (forgotten subscribers) and slow observers."],
code:R`class Channel:
    def __init__(self): self.subs = []
    def subscribe(self, fn): self.subs.append(fn)
    def upload(self, title):
        for fn in self.subs: fn(title)
ch = Channel()
ch.subscribe(lambda t: print("email:", t))
ch.subscribe(lambda t: print("push:", t))
ch.upload("Two pointers in 10 minutes")`,
q:[{q:"Design a notification system where new channels (SMS, email, push) can be added easily.",a:`<p>An <code>EventBus</code> (subject) lets <code>NotificationChannel</code> implementations (observers) subscribe to event types. On an event, the bus notifies each subscribed channel, which formats and sends its message. New channels are new classes that subscribe; the publisher never changes.</p>`,
 f:[["What happens if one observer is slow or throws an exception?","Synchronous notify blocks everyone; isolate failures with try/except per observer, and move slow work to a queue or thread pool (asynchronous)."],["How does this scale beyond one process?","Replace the in-memory list with a message broker (Kafka, SNS, SQS) where consumers subscribe to topics."]]}],
rel:{lld:["notify"],c:["hld.queues"]}});

CON({id:"lld.decorator",d:"lld",lv:3,pr:2,n:"Decorator pattern",
eli5:`A plain coffee, then add milk, then add caramel: each addition wraps the drink and adds to the price, without making a new “CaramelMilkCoffee” class.`,
body:`<p>Wrap an object in another object with the same interface that adds behaviour before or after delegating. It stacks: logging around caching around the real service. Python's function decorators (<code>@cache</code>, <code>@retry</code>) are the same idea applied to functions.</p>`,
keys:["Same interface, wraps and delegates.","Stackable; avoids subclass explosions.","Python @decorators apply it to functions."],
q:[{q:"How would you add caching and logging to an existing service without modifying it?",a:`<p>Create wrappers implementing the same interface: <code>CachingService(LoggingService(RealService()))</code>. Each one adds its concern and delegates to the wrapped object. Callers see the same interface; the original class is untouched (open/closed).</p>`,f:[["Decorator vs inheritance?","Inheritance fixes behaviour at class definition and multiplies subclasses; decorators compose behaviour at runtime in any order."]]}],
rel:{c:["pydeep.decorators","lld.composition"]}});

CON({id:"lld.state",d:"lld",lv:3,pr:1,n:"State pattern and state machines",
eli5:`A vending machine behaves differently if it's waiting for money, has money, or is dispensing. Pressing the same button means different things in each state.`,
body:`<p>When an object's behaviour depends on its state and there are many transitions, represent each state as a class (or an enum plus a transition table). The context delegates actions to the current state object, which may switch to another state. This replaces tangled conditionals like <code>if state == "IDLE" and action == "coin"</code>.</p>
<p>Use it for vending machines, ATMs, order lifecycles (placed → paid → shipped → delivered), elevators, traffic lights and document workflows.</p>`,
keys:["Draw the state diagram first: states, events, transitions.","Invalid actions in a state → clear error.","Enum + transition table is a lighter alternative."],
code:R`from enum import Enum, auto
class S(Enum): IDLE = auto(); HAS_MONEY = auto(); SOLD_OUT = auto()
TRANS = {(S.IDLE, "coin"): S.HAS_MONEY, (S.HAS_MONEY, "select"): S.IDLE,
         (S.HAS_MONEY, "refund"): S.IDLE}
state = S.IDLE
for ev in ["coin", "select", "select"]:
    nxt = TRANS.get((state, ev))
    print(f"{state.name} --{ev}--> {nxt.name if nxt else 'INVALID'}")
    state = nxt or state`,
q:[{q:"Design a vending machine's states and transitions.",a:`<p>States: Idle, HasMoney, Dispensing, SoldOut (plus Maintenance). Events: insertCoin, selectItem, refund, restock. Idle + coin → HasMoney; HasMoney + select with enough balance and stock → Dispensing → return change → Idle; HasMoney + refund → Idle. Any state with no stock → SoldOut. Each state class implements every event, raising an error for invalid ones.</p>`,
 f:[["How do you handle two users pressing buttons at once?","One physical machine serialises input, but in software put a lock around transitions (or a single-threaded event loop) so state changes are atomic."],["How would you test it?","Table-driven tests: (start state, event) → expected next state and side effects, including invalid transitions."]]}],
rel:{lld:["vending","atm","elevator"],c:["lld.strategy"]}});

CON({id:"lld.adapter",d:"lld",lv:3,pr:2,n:"Adapter and Facade",
eli5:`A travel plug adapter lets your phone charger fit a foreign socket. A facade is a hotel concierge: one person you talk to who handles the taxi, restaurant and tickets for you.`,
body:`<p><b>Adapter</b> converts one interface into another that clients expect, e.g. wrapping a third-party payment SDK so it matches your <code>PaymentGateway</code> interface. Swapping vendors means writing a new adapter. <b>Facade</b> offers a simple front over a complex subsystem (<code>VideoConverter.convert(file)</code> hiding codecs and buffers). <b>Proxy</b> has the same interface as the real object but controls access (lazy loading, caching, auth).</p>`,
keys:["Adapter: make incompatible interfaces work together.","Facade: simplify a complex subsystem.","Proxy: same interface, controlled access."],
q:[{q:"Your app uses Stripe; the company wants to add Razorpay. How do you design for this?",a:`<p>Define your own <code>PaymentGateway</code> interface (charge, refund, status). Write <code>StripeAdapter</code> and <code>RazorpayAdapter</code> that translate to each SDK, and choose one with a factory based on region or config. Business code never imports vendor SDKs directly.</p>`,f:[["How is this different from Strategy?","Structurally similar; Adapter's intent is translating an existing incompatible interface, while Strategy's is choosing between algorithms you design."]]}],
rel:{c:["lld.strategy","lld.solid"]}});

CON({id:"lld.command",d:"lld",lv:3,pr:2,n:"Command and Chain of Responsibility",
eli5:`Command: writing each order on a ticket so it can be queued, logged or cancelled. Chain of responsibility: a complaint goes to the cashier, then the manager, then head office, until someone handles it.`,
body:`<p><b>Command</b> turns a request into an object with <code>execute()</code> (and <code>undo()</code>). It enables queues, logs, retries, macros and undo/redo stacks (text editors). <b>Chain of responsibility</b> passes a request along a chain of handlers until one handles it: logger levels, middleware pipelines (auth → rate limit → handler), approval workflows, ATM cash dispensing by note size.</p>`,
keys:["Undo/redo → Command with two stacks.","Middleware/pipelines → chain of responsibility.","Logger levels and ATM note dispensing are classic chain examples."],
q:[{q:"How would you implement undo/redo in a text editor?",a:`<p>Each edit is a Command with execute() and undo(). Executing pushes it onto the undo stack and clears the redo stack. Undo pops from undo, calls undo(), and pushes to redo; redo does the reverse.</p>`,f:[["How do you handle memory for long histories?","Cap the stack size, merge small consecutive edits, or store diffs or snapshots periodically (the Memento pattern)."]]},
 {q:"Design an ATM's cash dispenser with notes of 2000, 500, 200 and 100.",a:`<p>Chain of responsibility: each handler dispenses as many of its note as possible (bounded by its stock), then passes the remainder to the next handler. If a remainder is left at the end, roll back and reject the amount.</p>`,f:[]}],
rel:{lld:["logger","atm"],c:["lld.state"]}});

CON({id:"lld.approach",d:"lld",lv:2,pr:1,n:"How to approach any LLD interview",
eli5:`Don't start writing code like you're running into a maze. First ask what the building is for, list the rooms, draw how they connect, then build it room by room.`,
body:`<p>LLD (object-oriented design, or “machine coding”) rounds test whether you can turn fuzzy requirements into clean, extensible classes and working code in 45–90 minutes. Interviewers watch for: clarifying questions, clear entities, good responsibilities, sensible patterns (not pattern-stuffing), working code, and how you handle extensions.</p>
<p>Use the same seven steps every time, so you never freeze or wander.</p>`,
keys:["Requirements → entities → relationships → APIs → patterns → code → extend.","Spend the first 5–10 minutes on requirements and the model.","Working core code beats a perfect diagram.","Narrate trade-offs as you go."],
steps:LLDSTEPS,
q:[{q:"Walk me through how you'd approach “Design a library management system”.",a:`<p>Clarify: members borrow and return books, search the catalogue, fines for late returns, reservations? Entities: Library, Book (title, ISBN), BookCopy (each physical copy), Member, Loan, Reservation, Fine. Relationships: Book 1..* BookCopy; Member 0..* Loan. APIs: search(query), checkout(member, copy), return(copy), reserve(member, book). Patterns: Strategy for fine calculation, Observer to notify reservers when a copy returns. Then code checkout/return and discuss concurrency (two members, last copy).</p>`,
 f:[["Why separate Book from BookCopy?","Metadata (title, author) is shared; each physical copy has its own status, location and loan history."],["How do you stop over-engineering?","Implement the agreed scope first; mention extension points verbally and add them only if asked."]]},
 {q:"What do interviewers look for in an LLD round?",a:`<p>Clarifying requirements before designing; well-named entities with single responsibilities; correct relationships; extensibility (new types without rewriting); appropriate (not forced) patterns; clean, working, testable code; handling of edge cases and concurrency; and clear communication of trade-offs.</p>`,f:[]}],
rel:{lld:["parking","library","vending"],c:["lld.oop","lld.solid","method.framework"]}});

CON({id:"lld.concurrency",d:"lld",lv:3,pr:2,n:"Concurrency in LLD",
eli5:`Two people grab the last concert ticket at the exact same moment. Without a rule like “only one hand on the ticket at a time”, both think they got it.`,
body:`<p>Any shared mutable state (available spots, seat inventory, account balance, cache) can be corrupted by concurrent access. Tools:</p>
<ul><li><b>Locks</b> (<code>threading.Lock</code>) around check-then-act sequences, kept as short as possible. Fine-grained locks (one per seat or spot) increase throughput.</li>
<li><b>Atomic operations</b> and thread-safe structures (<code>queue.Queue</code>).</li>
<li><b>Optimistic concurrency:</b> version numbers; retry on conflict (common with databases).</li>
<li><b>Temporary holds</b> with expiry for bookings (hold a seat for 10 minutes).</li></ul>
<p>Watch for deadlocks (acquire locks in a consistent order) and say how the design changes across multiple servers (database row locks, distributed locks, idempotency keys).</p>`,
keys:["Check-then-act on shared state needs a lock.","Lock the smallest scope; consistent order prevents deadlock.","Bookings: hold with expiry, then confirm.","Across servers: database constraints, row locks or optimistic versions."],
code:R`# Replays two booking requests step by step (the browser's Python has no real threads).
seats = {"A1": None}

def book_unsafe(seat, user):
    free = seats[seat] is None          # check
    yield                               # another request can run here
    if free:
        seats[seat] = user              # act on a stale check
        return True
    return False

def book_atomic(seat, user):
    yield                               # waits its turn, then check-and-act in one step
    if seats[seat] is None:             # (in threaded code: inside "with lock:")
        seats[seat] = user
        return True
    return False

def race(book):
    seats["A1"] = None
    x, y = book("A1", "X"), book("A1", "Y")
    results = {}
    for name, g in (("X", x), ("Y", y), ("X", x), ("Y", y)):
        try:
            next(g)
        except StopIteration as done:
            results[name] = done.value
    return results, seats["A1"]

print("unsafe:", race(book_unsafe))     # both think they booked; Y overwrote X
print("atomic:", race(book_atomic))     # only X gets the seat`,
q:[{q:"Two users try to book the same movie seat simultaneously. How do you prevent double-booking?",a:`<p>In one process: a lock per show (or per seat) around check-and-reserve. Across servers: let the database enforce it with a unique constraint on (show, seat), a conditional update (<code>UPDATE seats SET held_by = ? WHERE id = ? AND held_by IS NULL</code>, checking rows affected), or optimistic version numbers. Use a temporary hold with expiry while payment completes.</p>`,
 f:[["Pessimistic vs optimistic locking?","Pessimistic locks before reading (safe under high contention but blocks); optimistic reads freely and checks a version at write time, retrying on conflict (better when conflicts are rare)."],["What if payment fails after the hold?","Release the hold (explicitly, or let it expire) so the seat becomes available again."]]}],
rel:{lld:["movie","parking"],c:["pydeep.threads","os.race","db.isolation"]}});

D2("parking",2,"Design a parking lot",
`A parking lot app assigns the right-sized spot when a car arrives, gives a ticket, and charges when it leaves.`,
`<p>The most common LLD question. Core: <b>ParkingLot</b> → <b>Floor</b>s → <b>Spot</b>s (small/medium/large, or compact/regular/EV). <b>Vehicle</b> types map to the spot sizes they fit. <b>Ticket</b> (vehicle, spot, entry time); <b>PricingStrategy</b> computes the fee on exit; <b>SpotAssignmentStrategy</b> picks a spot. Keep a free-spot index per size (a set or min-heap by distance) so assignment is O(1)/O(log n), not a scan.</p>`,
["Entities: Lot, Floor, Spot, Vehicle, Ticket, Payment.","Strategy for pricing and spot assignment.","Free-spot index per size; lock on assign.","Extensions: EV charging, reservations, displays per floor."],
[{q:"Design a parking lot. Walk through classes and the park/unpark flow.",a:`<p>Classes: <code>ParkingLot</code> (floors, strategies, active tickets), <code>Floor</code> (spots), <code>Spot</code> (id, size, vehicle), <code>Vehicle</code> (plate, size), <code>Ticket</code> (id, vehicle, spot, entry time). park(vehicle): the assignment strategy finds a free fitting spot, marks it occupied and issues a ticket. unpark(ticket): compute the fee with the pricing strategy, take payment, free the spot and close the ticket.</p>`,
 f:[["How do you find a free spot quickly?","Maintain free spots per size in a set or a min-heap keyed by distance to the entrance; pop on park, push on unpark."],["How do you handle concurrency with multiple entry gates?","Lock around assignment (or per size bucket), or atomic pops from a concurrent structure; across machines, the database or Redis holds spot state with atomic operations."],["How would you add a monthly pass?","A new pricing strategy (zero fee for pass holders) plus a Pass entity checked at exit, with no changes to the core flow."]]},
 {q:"How does a larger vehicle use smaller spots, e.g. a bus taking five consecutive spots?",a:`<p>Model a spot requirement per vehicle type (bus = 5 consecutive large spots). The assignment strategy searches for a run of free adjacent spots on one floor (or keeps an index of runs). Occupy all of them atomically and link them to the ticket.</p>`,f:[]}],
"parking",{vx:["lld.parking2"],steps:LLDSTEPS});

D2("library",2,"Design a library management system",
`A library app tracks every book copy, who borrowed it, when it's due and who's waiting for it.`,
`<p>Entities: <b>Book</b> (ISBN, title, authors), <b>BookCopy</b> (barcode, status), <b>Member</b> (limits), <b>Loan</b> (copy, member, due date), <b>Reservation</b> queue per book, <b>Fine</b>. Services: Catalogue (search by title, author, ISBN via indexes), Circulation (checkout/return/renew), Notification (Observer when a reserved book comes back). Fine calculation as a Strategy.</p>`,
["Separate Book (metadata) from BookCopy (physical item).","Reservation = FIFO queue per book.","Limits and fines are policies (Strategy).","Search via dict indexes by title, author, ISBN."],
[{q:"How do reservations work when a book is returned?",a:`<p>Each Book has a FIFO queue of reservations. On return, if the queue isn't empty, the copy is marked “on hold” for the first member, who is notified (Observer) and given N days to pick it up; otherwise it goes back on the shelf.</p>`,f:[["What if the member doesn't collect it?","An expiry job releases the hold and moves to the next member in the queue."]]},
 {q:"Where would you enforce “a member may borrow at most 5 books”?",a:`<p>In the circulation service's checkout, via a policy object chosen per member type (student 5, faculty 10), so limits change without touching checkout logic.</p>`,f:[]}],
"library");

D2("vending",2,"Design a vending machine",
`A vending machine waits for money, lets you choose, gives the snack and change, and refuses when it's empty.`,
`<p>A <b>State pattern</b> showcase. States: Idle, HasMoney, Dispensing, SoldOut/Maintenance. The <b>Inventory</b> maps slot → (product, price, count). A <b>CoinBank</b> tracks denominations for change (change-making = greedy for standard coins, DP otherwise). Each operation (insert, select, cancel) is delegated to the current state.</p>`,
["State pattern for behaviour per state.","Inventory and cash are separate classes.","Return change or refund if exact change isn't possible.","Admin operations: restock and collect cash."],
[{q:"Design a vending machine.",a:`<p>VendingMachine (context) holds Inventory, CoinBank, balance and the current State. IdleState.insert(coin) adds balance → HasMoneyState. HasMoneyState.select(slot) checks stock and price; if sufficient, dispense, compute change, → Idle; otherwise report insufficient funds or sold out. cancel() refunds the balance. Invalid actions raise clear errors.</p>`,
 f:[["What if the machine can't make change?","Check before dispensing; if change is impossible, either ask for exact money or refund and cancel."],["How would you support card payments?","A PaymentMethod strategy (coins, card, UPI); state transitions stay the same."]]}],
"vending",{rel:{lld:["vending"],c:["lld.state","lld.approach"]}});

D2("locker",3,"Design an Amazon locker system",
`Parcel lockers: a courier puts a package in a free locker of the right size, and you get a code to open it.`,
`<p>Entities: <b>LockerLocation</b> → <b>Locker</b> (size, state), <b>Package</b> (size), <b>Assignment</b> (package, locker, OTP, expiry). Flow: assign the smallest free locker that fits, generate a one-time code, notify the customer, and verify the code on pickup. Expired packages are returned to the courier. Concurrency: atomically reserve a locker.</p>`,
["Smallest fitting locker (best fit).","OTP with expiry; rate-limit wrong attempts.","Expiry job for uncollected packages."],
[{q:"How do you assign lockers efficiently and securely?",a:`<p>Keep free lockers per size; pick the smallest size ≥ the package, falling back to larger. Reserve atomically. Generate a random OTP (store a hash, not the code), notify the customer, verify on pickup with limited attempts, then free the locker.</p>`,f:[["What happens to returns?","The reverse flow: the customer drops the item with a code, and the courier picks it up with their own code."]]}],
"locker");

D2("elevator",3,"Design an elevator system",
`Several lifts in a building decide who goes where so people wait as little as possible.`,
`<p>Entities: <b>ElevatorSystem</b> (controller), <b>Elevator</b> (current floor, direction, state, stop queue), <b>Request</b> (hall call: floor + direction; car call: target floor), <b>Dispatcher</b> strategy. An elevator serves stops in its current direction (SCAN / LOOK algorithm), using sorted sets of stops above and below. The dispatcher assigns a hall call to the best elevator (nearest moving towards it, or idle).</p>`,
["Hall calls vs car calls.","Per-elevator state: Idle, MovingUp, MovingDown, Maintenance.","SCAN/LOOK: keep direction while stops remain.","Dispatch strategy is swappable."],
[{q:"How does an elevator decide which floor to go to next?",a:`<p>LOOK: keep moving in the current direction while there are stops ahead (use a min-heap of up-stops and a max-heap of down-stops). When none remain, reverse if there are stops the other way, otherwise go idle. This avoids starvation and reduces direction changes.</p>`,
 f:[["How do you choose which elevator answers a hall call?","Score each elevator: idle elevators by distance; moving ones only if heading towards the floor in the same direction; then pick the minimum estimated arrival time."],["How do you simulate and test it?","A discrete time-step simulation (tick()) with scripted requests and assertions on positions."]]}],
"elevator",{rel:{lld:["elevator"],c:["lld.state","lld.strategy","lld.approach"]}});

D2("snake",3,"Design Snake & Ladder (board games)",
`A board game program: players take turns rolling a die, move, climb ladders, slide down snakes, and the first to the end wins.`,
`<p>Entities: <b>Game</b> (board, players queue, die, status), <b>Board</b> (size, map of jumps start → end for snakes and ladders), <b>Player</b> (name, position), <b>Dice</b> (strategy: normal, loaded for tests). Turn loop: dequeue the player, roll, compute the new position (bounded), apply a jump if one exists, check win, enqueue again. The same structure works for most turn-based games (Connect Four, tic-tac-toe, chess).</p>`,
["Snakes and ladders are just a map start → end.","Players in a deque for turns.","Injectable dice for deterministic tests.","Validation: no cycles, no jump at the last cell."],
[{q:"Design Snake & Ladder.",a:`<p>Board holds size and a jumps dict. Game holds a deque of Players and a Dice. play_turn(): player = queue.popleft(); roll; new = pos + roll; if new ≤ size: pos = jumps.get(new, new); if pos == size, the player wins, else queue.append(player). Keep the rules (exact roll to finish, extra turn on 6) as configurable policies.</p>`,
 f:[["How would you make it testable?","Inject a Dice interface so tests can use a fixed sequence of rolls."],["How would you support multiple dice or special cells?","Dice count is configurable; special cells become Cell types with an apply(player) method (polymorphism)."]]}],
"snake",{vx:["lld.tictactoe"]});

D2("tictactoe",3,"Design tic-tac-toe / Connect Four",
`A grid game where players take turns placing pieces; the program checks whether someone has lined up enough pieces in a row.`,
`<p>Entities: <b>Game</b>, <b>Board</b> (grid), <b>Player</b> (symbol), <b>WinStrategy</b>. The interesting part is win detection in O(1) per move: for tic-tac-toe keep counters per row, column and both diagonals (+1 for X, −1 for O; ±n wins). For Connect Four, after each drop scan four directions from the placed piece and count consecutive matching pieces (≥ 4 wins).</p>`,
["Validate moves (bounds, occupied, gravity for Connect Four).","O(1)/O(k) win check around the last move.","Board size and k-in-a-row configurable."],
[{q:"How do you check for a winner efficiently?",a:`<p>Only the last move can create a win. Tic-tac-toe: maintain sums per row, column and diagonal, updated in O(1); a sum of ±n means a win. Connect Four: from the new piece, count matching pieces in both directions along each of 4 lines (horizontal, vertical, two diagonals); 4 or more wins. O(k) per move.</p>`,f:[["How would you add an AI player?","A Player interface with a move(board) method: HumanPlayer reads input; AIPlayer uses minimax with alpha-beta pruning (tic-tac-toe) or depth-limited heuristics (Connect Four)."]]}],
"",{});

D2("splitwise",3,"Design Splitwise (expense sharing)",
`Friends log who paid for what; the app works out who owes whom and suggests a few payments that settle everything.`,
`<p>Entities: <b>User</b>, <b>Group</b>, <b>Expense</b> (payer, amount, splits), <b>Split</b> types (equal, exact, percentage, a Strategy with validation), and a <b>BalanceSheet</b> (net balance per user, or a pairwise owes map). Simplify debts: compute each person's net balance, then greedily match the largest creditor with the largest debtor (two heaps) until everything is settled.</p>`,
["Split types as strategies with validation (sum = total).","Net balances per user.","Debt simplification: greedy with two heaps.","Use integer cents or Decimal, never floats."],
[{q:"How do you minimise the number of transactions to settle debts?",a:`<p>Compute each user's net balance. Put creditors in a max-heap and debtors in a max-heap by absolute amount. Repeatedly match the largest debtor with the largest creditor, transfer the smaller of the two amounts, and push back any remainder. This needs at most n−1 transactions (the exact minimum is NP-hard but this is the accepted answer).</p>`,
 f:[["Why not use floats for money?","Binary floating point can't represent 0.1 exactly, so rounding errors accumulate. Use integer cents or Decimal, and handle the leftover cent in equal splits."]]}],
"splitwise");

D2("movie",3,"Design a movie ticket booking system (BookMyShow)",
`Pick a movie, a cinema and a showtime, choose seats, pay, and get a ticket, without two people getting the same seat.`,
`<p>Entities: <b>Movie</b>, <b>Cinema</b> → <b>Screen</b> → <b>Seat</b>, <b>Show</b> (movie, screen, time), <b>ShowSeat</b> (status per show: available / held / booked), <b>Booking</b>, <b>Payment</b>. The core problem is <b>concurrency</b>: hold seats with an expiry (5–10 minutes) during payment, then confirm. Pricing by seat type as a strategy.</p>`,
["ShowSeat status per show, not per seat.","Hold with expiry → confirm or release.","Atomic hold via lock, conditional update or unique constraint.","Search: by city → movies → cinemas → shows."],
[{q:"How do you prevent two users booking the same seat?",a:`<p>Hold seats atomically: in the database, <code>UPDATE show_seat SET status = 'HELD', hold_until = now() + 10 min, user = ? WHERE show_id = ? AND seat_id IN (…) AND status = 'AVAILABLE'</code>, succeeding only if all rows were updated (in one transaction). On payment success mark them BOOKED; on failure or expiry release them.</p>`,
 f:[["How do expired holds get released?","A conditional check at read time (hold_until < now counts as available) plus a periodic cleanup job, or Redis keys with a TTL."],["How would this work at the scale of a blockbuster release?","A virtual waiting room / queue, Redis for seat holds, and sharding by show. See the Ticketmaster HLD."]]}],
"movie",{rel:{lld:["movie"],c:["lld.concurrency","hld.ticketmaster","lld.approach"]}});

D2("ratelimiter",3,"Design a rate limiter (LLD)",
`A bouncer who lets in at most 10 people per minute per group, and politely tells the rest to wait.`,
`<p>Algorithms: <b>fixed window</b> (counter per minute: simple, but allows bursts at boundaries), <b>sliding window log</b> (timestamps in a deque: exact but memory-heavy), <b>sliding window counter</b> (weighted current + previous window), <b>token bucket</b> (tokens refill at rate r up to capacity b; allows bursts, the most common), <b>leaky bucket</b> (smooth output rate). LLD: a <code>RateLimiter</code> interface with interchangeable algorithms (Strategy), keyed per user/IP/API key, thread-safe.</p>`,
["Token bucket: capacity + refill rate; lazy refill on each request.","Key by user, IP or API key.","Return 429 with Retry-After.","Distributed: Redis + atomic scripts."],
[{q:"Implement a token bucket rate limiter.",a:`<p>Per key, store tokens and last_refill. On each request: tokens = min(capacity, tokens + (now − last) × rate); last = now; if tokens ≥ 1, decrement and allow, else reject. O(1) time and memory per key; wrap it in a lock for thread safety.</p>`,
 f:[["Fixed window vs token bucket?","A fixed window can allow 2× the limit across a boundary (end of one minute + start of the next); a token bucket smooths this while still allowing controlled bursts."],["How would you rate limit across 50 servers?","A shared store (Redis) with an atomic Lua script per key, or local limiters with a share of the global limit, accepting some inaccuracy."]]}],
"ratelimiter",{rel:{lld:["ratelimiter"],c:["hld.ratelimiter","lld.strategy"]}});

D2("logger",3,"Design a logging framework",
`A logger is a mail-sorting system for messages: each message has an importance level, and it's delivered to the right places (screen, file, monitoring) depending on that level.`,
`<p>Entities: <b>Logger</b> (name, level, handlers), <b>LogRecord</b>, <b>Handler/Appender</b> (console, file, remote) with formatters, and <b>Level</b> (DEBUG &lt; INFO &lt; WARNING &lt; ERROR). Patterns: <b>Chain of responsibility</b> (pass records along handlers or up a logger hierarchy), <b>Singleton/registry</b> (one logger per name), <b>Strategy</b> for formatters, async handlers with a queue so logging doesn't block requests.</p>`,
["Levels filter early (cheap).","Handlers + formatters are pluggable.","Async queue so I/O doesn't slow callers.","Python's logging module is the reference design."],
[{q:"Design a logger library like Python's logging module.",a:`<p>getLogger(name) returns a cached Logger (registry). Logger.log(level, msg) builds a LogRecord if level ≥ the logger's threshold, then passes it to each Handler, each with its own level and Formatter. Records propagate to parent loggers (“app.db” → “app”). Optionally, handlers enqueue records to a background thread that writes them.</p>`,
 f:[["How do you make logging thread-safe?","A lock per handler around writes, or a single writer thread consuming a queue."],["What should never be logged?","Passwords, tokens, full card numbers or other personal data; redact with a filter."]]}],
"logger",{rel:{lld:["logger"],c:["lld.command","cloud.observability","lld.approach"]}});

D2("atm",3,"Design an ATM",
`An ATM checks your card and PIN, lets you withdraw or check your balance, and counts out notes, all while talking to the bank.`,
`<p>States: Idle → CardInserted → Authenticated → TransactionSelected → Dispensing → Idle (<b>State pattern</b>). Components: CardReader, Keypad, Screen, CashDispenser (<b>chain of responsibility</b> by denomination), BankService (remote; authorise and debit). Transactions: Withdrawal, BalanceInquiry, Deposit as Command objects. Failure handling: if dispensing fails after debiting, reverse the transaction (compensation).</p>`,
["State pattern for the session flow.","Dispense notes via a chain of denominations.","Debit and dispense must be consistent: reverse on failure.","Limit PIN attempts and keep the card after 3."],
[{q:"What happens if the bank debits the account but the ATM fails to dispense cash?",a:`<p>The ATM logs the transaction id before dispensing, and on failure (jam, power loss) sends a reversal to the bank. Reconciliation jobs compare ATM cash counts and logs with bank records to catch anything missed. Idempotent transaction ids prevent double debits on retries.</p>`,f:[]}],
"atm",{rel:{lld:["atm"],c:["lld.state","lld.command","lld.approach"]}});

D2("notify",3,"Design a notification service (LLD)",
`One place in your code that knows how to send messages by email, SMS or push, so the rest of the app just says “notify this user about this event”.`,
`<p>Entities: <b>Notification</b> (user, type, payload, priority), <b>Template</b>, <b>Channel</b> interface (Email, SMS, Push: Strategy/Adapter over vendors), <b>UserPreferences</b> (opt-outs, quiet hours), <b>NotificationService</b> (route → render → send → record). Observer: services publish events; the notification service subscribes. Retries with backoff and deduplication keys.</p>`,
["Channels behind one interface.","Respect preferences and quiet hours.","Templates separate from sending.","Retries + idempotency to avoid duplicates."],
[{q:"Design the classes for a notification system supporting email, SMS and push.",a:`<p>NotificationService.send(event): load user preferences, pick channels, render a template per channel, and call Channel.send(message). Each channel wraps a vendor (adapter). Failures are retried with exponential backoff; a dedupe key (event id + channel) prevents duplicates. New channels (WhatsApp) are new classes.</p>`,
 f:[["How do you avoid spamming users?","Per-user rate limits, batching/digests, priority levels, quiet hours and preferences."]]}],
"notify",{rel:{lld:["notify"],c:["lld.observer","hld.notification","lld.approach"]}});

CON({id:"lld.lru",d:"lld",lv:2,pr:1,n:"Design an LRU cache",
eli5:`A desk that holds only 5 books. When you need a sixth, the one you haven't touched for the longest time goes back to the shelf.`,
body:`<p>get and put in O(1): a <b>hash map</b> from key to node plus a <b>doubly linked list</b> ordered by recency (most recent at the head). get moves the node to the head; put inserts at the head and evicts from the tail when over capacity. In Python, <code>OrderedDict</code> with <code>move_to_end</code> and <code>popitem(last=False)</code> does this, but interviewers often want the manual version.</p>`,
keys:["Hash map + doubly linked list = O(1) get/put.","Sentinel head/tail nodes remove edge cases.","Thread safety: lock around operations.","Variants: LFU, TTL expiry."],
code:R`from collections import OrderedDict
class LRU:
    def __init__(self, cap): self.cap, self.d = cap, OrderedDict()
    def get(self, k):
        if k not in self.d: return -1
        self.d.move_to_end(k); return self.d[k]
    def put(self, k, v):
        self.d[k] = v; self.d.move_to_end(k)
        if len(self.d) > self.cap: self.d.popitem(last=False)
c = LRU(2); c.put(1, 1); c.put(2, 2); c.get(1); c.put(3, 3)
print(c.get(2), c.get(1), c.get(3))   # -1 1 3`,
q:[{q:"Design an LRU cache with O(1) get and put.",a:`<p>A dict maps keys to nodes of a doubly linked list with dummy head and tail. get: if present, unlink the node, re-insert it after head, and return its value. put: if present, update and move to the front; otherwise create a node at the front, and if the size exceeds capacity, remove the node before tail and delete its key from the dict.</p>`,
 f:[["Why a doubly linked list rather than singly?","To unlink a node in O(1) you need its predecessor; a doubly linked list gives you prev directly."],["How would you design LFU instead?","Map key → node, plus frequency → doubly linked list and a min_freq tracker; on access, move the node to the next frequency's list."],["How would you make it thread-safe and distributed?","A lock (or striped locks) per cache instance; for distribution, shard keys with consistent hashing across nodes (like Redis/Memcached)."]]}],
rel:{p:["x2"],c:["dsa.ll","dsa.hashing","hld.caching"]}});
}
