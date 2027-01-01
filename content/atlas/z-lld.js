// Low-level design, in the lesson layout: the opening problem (hook), Test yourself
// (multiple choice mixed with output and code questions), the Learn exercise (exr), summary, glossary,
// and the best video found for each lesson (vbest) with more from the same teacher (vmore).
var TEACH = Object.assign(typeof TEACH !== "undefined" ? TEACH : {}, {
  "Programming with Mosh": { w: "Mosh Hamedani has taught programming to millions; his short overviews explain one idea at a time with a concrete example.",
    l: [["Programming with Mosh on YouTube", "https://www.youtube.com/@programmingwithmosh", "free beginner courses in Python, JavaScript and more"],
        ["Code with Mosh", "https://codewithmosh.com", "his full courses"]] },
  "ArjanCodes": { w: "Arjan Egges, a former computer-science professor, teaches software design in Python: he refactors real code step by step and explains the trade-offs.",
    l: [["Write Better Python Code: the example code", "https://github.com/ArjanCodes/betterpython", "the before-and-after code from his design series (strategy, observer, dependency inversion…)"],
        ["ArjanCodes blog", "https://www.arjancodes.com/blog/", "written articles on Python software design"]] },
  "Derek Banas": { w: "a long-running tutorial channel whose UML and design-pattern videos have been standard references for over a decade.",
    l: [["Derek Banas on YouTube", "https://www.youtube.com/@derekbanas", "UML, design patterns and object-oriented design tutorials"],
        ["newthinktank.com", "https://www.newthinktank.com", "his site, with notes and code for many tutorials"]] },
  "Christopher Okhravi": { w: "a university lecturer whose design-pattern series, built on the book Head First Design Patterns, is one of the most-watched free courses on the subject.",
    l: [["Design Patterns in Object Oriented Programming (playlist)", "https://www.youtube.com/playlist?list=PLrhzvIcii6GNjpARdnO4ueTUAVR9eMBpc", "the whole series, one pattern per episode"],
        ["Christopher Okhravi on YouTube", "https://www.youtube.com/@ChristopherOkhravi", "more on object-oriented design and functional programming"]] },
  "Ashish Pratap Singh": { w: "a former Amazon engineer who runs AlgoMaster and maintains awesome-low-level-design, one of the most-starred free LLD resources on GitHub.",
    l: [["AlgoMaster: low-level design", "https://algomaster.io/learn/lld", "written chapters on OOP, design patterns and classic LLD problems"],
        ["awesome-low-level-design", "https://github.com/ashishps1/awesome-low-level-design", "a curated list of LLD resources and problem solutions"]] },
  "Hello Interview": { w: "an interview-prep company founded by former Meta and Amazon staff engineers and hiring managers; their LLD videos are full mock interviews with the reasoning spoken aloud.",
    l: [["Low-level design in a hurry", "https://www.hellointerview.com/learn/low-level-design/in-a-hurry/introduction", "their free written guide to LLD interviews"],
        ["The LLD delivery framework", "https://www.hellointerview.com/learn/low-level-design/in-a-hurry/delivery", "requirements → entities → classes → code, with timings"]] },
  "Aced (formerly Exponent)": { w: "a large interview-prep company whose mock interviews are run by working engineers from big tech companies.",
    l: [["Aced (Exponent) on YouTube", "https://www.youtube.com/@tryexponent", "hundreds of mock design and coding interviews"]] },
  "Gaurav Sen": { w: "a former Uber and Directi engineer and founder of InterviewReady; one of the most-watched teachers of system and low-level design.",
    l: [["Gaurav Sen on YouTube", "https://www.youtube.com/@gkcs", "system design and low-level design videos"]] },
  "ByteByteGo": { w: "Alex Xu's channel; he wrote the best-selling System Design Interview books, and the videos are their animated companions.",
    l: [["Design a rate limiter (book chapter)", "https://bytebytego.com/courses/system-design-interview/design-a-rate-limiter", "the full chapter from System Design Interview, Vol. 1"],
        ["ByteByteGo newsletter", "https://blog.bytebytego.com", "weekly illustrated system-design explainers"]] },
  "NeetCode": { w: "a former Google engineer whose clear, whiteboard-first solutions are among the most used interview-prep videos.",
    l: [["NeetCode roadmap", "https://neetcode.io/roadmap", "the problems grouped by pattern, each with a video"]] },
  "Udit Agarwal": { w: "a software engineer whose low-level design playlists build each interview problem end to end: requirements, classes, patterns and working code.",
    l: [["Udit Agarwal on YouTube", "https://www.youtube.com/@UditAgarwal", "full LLD playlists for classic interview problems"]] },
  "Shubh Patel": { w: "publishes complete low-level design walkthroughs of classic interview problems, with UML, the patterns used and full code.", l: [] },
  "Database Star": { w: "Ben Brumm's channel and site teach database design and SQL with clear, practical examples.",
    l: [["Database Star: database design", "https://www.databasestar.com/database-design/", "articles on modelling entities and relationships"],
        ["Database Star on YouTube", "https://www.youtube.com/@DatabaseStar", "SQL and database design tutorials"]] }
});
{
MORE({id:"lld.oop",
hook:{s:`<p>A ride-hailing app keeps each trip as a dict. One function sets <code>trip["fare"] = -5</code> by mistake, the fare code is an <code>if kind == "car" … elif kind == "bike" …</code> chain copied into six files, and adding scooters means finding and editing all six.</p>`,
 q:`How do you organise code so data can't be put into a broken state, and a new kind of thing slots in without editing old code?`,
 a:`the four pillars of object-oriented design. You'll learn how encapsulation guards data, how abstraction hides details behind a simple interface, how inheritance shares code, and how polymorphism replaces type checks with one method call.`},
mcq:[["<code>total_area(shapes)</code> calls <code>s.area()</code> on every shape and never checks what kind of shape it is. Which pillar is that?",["Encapsulation","Polymorphism","Inheritance","Abstraction"],1,"Polymorphism: one call, many forms. Each class answers <code>area()</code> in its own way, so the caller needs no <code>if</code> on types and new shapes work without changing it."],
 ["What does encapsulation mean in practice in Python?",["Each attribute name has to start with two underscores","Data changes only through methods that keep it valid","Data and methods are kept in two separate classes","Python stops other code from reading private attributes"],1,"Python doesn't enforce privacy. Encapsulation is a design choice: keep data behind methods (<code>deposit</code>, a property setter) that check the rules, and mark internals with one underscore."],
 ["Which statement best separates abstraction from encapsulation?",["Abstraction protects the data, encapsulation hides how things work","Abstraction hides how things work, encapsulation guards the data","Abstraction needs a parent class, encapsulation needs subclasses","Abstraction is for classes, encapsulation is for single functions"],1,"Abstraction is about <i>what</i> callers see (<code>car.start()</code>, not the ignition steps). Encapsulation is about keeping the data and the rules that guard it together, so outside code can't break it."],
 ["<code>class Shape(ABC)</code> has an <code>@abstractmethod area</code>. What happens on <code>Shape()</code>?",["It works and <code>area()</code> returns None","<code>TypeError</code>: an abstract class can't be instantiated","<code>NotImplementedError</code> when the object is created","It creates a Shape whose area is 0"],1,"A class with unimplemented abstract methods can't be instantiated. Only subclasses that implement every abstract method can be created, which forces each shape to supply <code>area()</code>."],
 ["When is inheritance the right tool?",["When two classes share some lines of code","When the subclass is a kind of its parent and can replace it","When a class only needs a few methods of another class","When an object has to change its behaviour at runtime"],1,"Use inheritance for a real is-a relationship where the subclass keeps every promise of the parent. To merely reuse code, composition is usually safer."]],
sum:`<p>A class bundles <b>data</b> with the <b>operations allowed on it</b>. <b>Encapsulation</b> keeps state behind methods and properties that enforce the rules (no negative balance). <b>Abstraction</b> gives callers a small, simple interface and hides the details. <b>Inheritance</b> lets a subclass reuse and extend a parent. <b>Polymorphism</b> lets one call (<code>s.area()</code>) do the right thing for every class.</p><p>In design interviews the payoff is polymorphism: when you see <code>if type == …</code> chains, move each branch into a class with a shared method, and new kinds become new classes instead of edits. Keep inheritance for real is-a relationships; Python's ABCs (or duck typing) define the shared interface.</p>`,
gl:[["class / object","A class is the blueprint; an object (instance) is one thing built from it, with its own state."],["encapsulation","Keeping data together with the methods that guard it, so it can only change in valid ways."],["abstraction","Exposing what something does through a simple interface while hiding how."],["inheritance","A subclass reusing and extending a parent class (an is-a relationship)."],["polymorphism","Different classes answering the same method call in their own way."],["abstract base class (ABC)","A class that declares methods subclasses must implement; it can't be instantiated itself."],["property","A method read like an attribute; with no setter, the attribute is read-only."]],
exr:"xc1",
vbest:{y:"pTB0EiLXUC8",t:"Object-Oriented Programming, Simplified",c:"Programming with Mosh",m:"7:34"},
vmore:[["Hello Interview: OOP concepts for LLD", "https://www.hellointerview.com/learn/low-level-design/in-a-hurry/oop-concepts", "a written follow-up aimed at design interviews (from Hello Interview)"]]});

MORE({id:"lld.solid",
hook:{s:`<p>An <code>Invoice</code> class computes totals, applies discounts with a 40-line <code>if/elif</code>, renders a PDF and sends the email through a hard-coded SMTP client. Switching email provider breaks the tax tests, every new discount edits the same method, and nobody can test it without a real mail server.</p>`,
 q:`What rules keep one change from rippling through the whole class, and make the code testable?`,
 a:`the five SOLID principles. You'll learn what each one means in a sentence, how to spot a violation in real code, and the small refactors (split classes, plug-in rules, injected dependencies) that fix them.`},
mcq:[["What does the single responsibility principle ask of a class?",["It has only one public method","It has only one reason to change","It has only one class that uses it","It has only one parent class"],1,"\"One reason to change\" means one job, for one part of the business: tax rules, PDF layout and email delivery change for different reasons, so they belong in different classes. The number of methods doesn't matter."],
 ["A new payment method means adding another <code>elif</code> to <code>process_payment</code>. Which principle is broken, and what's the fix?",["Liskov: let every payment method inherit from the first one","Open/closed: give each payment method its own class","Interface segregation: split the function into two parts","Dependency inversion: import every payment class directly"],1,"Open for extension, closed for modification: behind one shared interface, you add a class (and register it) instead of editing working code."],
 ["<code>Penguin</code> subclasses <code>Bird</code>, and <code>Penguin.fly()</code> raises an error. Which principle is broken?",["Single responsibility","Liskov substitution","Dependency inversion","Open/closed"],1,"Code that works with a <code>Bird</code> expects <code>fly()</code> to work. A subclass that breaks the parent's promises can't be substituted for it. Model flying separately instead."],
 ["A <code>Printer</code> interface forces every device to implement <code>print</code>, <code>scan</code> and <code>fax</code>, so a basic printer raises in two of them. Which principle suggests splitting it?",["Interface segregation","Liskov substitution","Single responsibility","Open/closed"],0,"Interface segregation: clients shouldn't depend on methods they don't use. Small interfaces (<code>Printer</code>, <code>Scanner</code>) let each class implement only what it supports."],
 ["Why does dependency inversion make code easier to test?",["The test no longer has to create an object of the class","The test can hand the class a fake instead of the real thing","The class checks its own results, so fewer tests are needed","The class has no dependencies any more that could fail"],1,"The class receives its collaborators (a sender, a repository) instead of creating them. In a test you pass a fake that records calls, so no real email server or database is needed."]],
sum:`<p><b>S</b>ingle responsibility: one reason to change. <b>O</b>pen/closed: add behaviour by adding code (a new class or rule), not by editing a growing <code>if</code> chain. <b>L</b>iskov substitution: a subclass must work anywhere its parent does. <b>I</b>nterface segregation: small interfaces, so nobody implements methods they can't support. <b>D</b>ependency inversion: depend on abstractions and receive collaborators from outside.</p><p>They're guidelines, not laws. In an interview, use them to justify choices ("the payment methods are pluggable, so adding one doesn't touch checkout") and to spot smells: a god class, a type switch that grows with every feature, a subclass that raises in an inherited method, a class that builds its own database client.</p>`,
gl:[["SRP","Single responsibility principle: a class should have one reason to change."],["OCP","Open/closed principle: open for extension, closed for modification."],["LSP","Liskov substitution principle: subclasses must be usable wherever the parent is."],["ISP","Interface segregation principle: prefer several small interfaces to one big one."],["DIP","Dependency inversion principle: depend on abstractions, not concrete classes."],["dependency injection","Passing a class its collaborators (usually in the constructor) instead of creating them inside."],["god class","A class that does too much; a sign that SRP is broken."]],
exr:"xc2",
vbest:{y:"pTB30aXS77U",t:"Uncle Bob's SOLID Principles Made Easy - In Python!",c:"ArjanCodes",m:"19:09"}});

MORE({id:"lld.uml",
hook:{s:`<p>In an interview you're asked to design a food-delivery app. You start typing <code>class Restaurant:</code> right away. Fifteen minutes in, the interviewer asks: "If a restaurant closes, what happens to its menu items? Can a courier exist without an order? How many addresses can a customer have?" You haven't decided any of it, and your code already assumes answers.</p>`,
 q:`How do you sketch the classes and how they relate quickly enough that these questions are settled before you write code?`,
 a:`how to read and draw a class diagram. You'll learn the box notation, the five relationships (association, aggregation, composition, inheritance, dependency), multiplicities, and how each one turns into Python.`},
mcq:[["On a class diagram, what does a line with a <b>filled</b> diamond at the <code>Order</code> end and <code>OrderLine</code> at the other mean?",["Inheritance: an order line is a special kind of order","Composition: the order lines are deleted with their order","Aggregation: the order lines can exist without their order","Dependency: the order uses its lines in one method only"],1,"Filled diamond = composition, a strong whole-part relationship: the parts don't outlive the whole. A hollow diamond is aggregation, where parts can exist on their own."],
 ["A <code>Team</code> holds <code>Player</code>s; when the team is disbanded the players still exist and can join another team. Which relationship?",["Composition","Aggregation","Inheritance","Dependency"],1,"The team has players, but doesn't own their lifetime: that's aggregation (hollow diamond)."],
 ["What does a line ending in a hollow triangle (<code>Car ──▷ Vehicle</code>) mean?",["Car uses Vehicle inside one method","Car is a kind of Vehicle","Vehicle is a kind of Car","Car stores a reference to Vehicle"],1,"A hollow triangle points from the subclass to the parent class: generalisation, or inheritance."],
 ["Customer ── Address with <code>0..*</code> at the Address end means…",["Each customer has at most one address","Each customer has any number of addresses, even none","Each address can belong to any number of customers","Each customer has at least one address, maybe more"],1,"Multiplicity at an end says how many of that class relate to one object at the other end: <code>0..*</code> is \"zero or more\"."],
 ["<code>ReportService.export(self, fmt: Formatter)</code> uses a Formatter only as a parameter inside one method. Which relationship is that?",["Composition","Association","Dependency","Inheritance"],2,"A class that only uses another temporarily (a parameter, a local variable) depends on it: a dashed arrow. It doesn't store it as a field."]],
sum:`<p>A class diagram is a quick sketch: each class is a box (name, attributes, methods, with <code>+</code> public and <code>-</code> private), and lines show how classes relate. <b>Association</b> is a plain link (stored reference). <b>Aggregation</b> (hollow diamond) is has-a where the part can live on its own; <b>composition</b> (filled diamond) is has-a where the part lives and dies with the whole. <b>Inheritance</b> is a hollow triangle; <b>dependency</b> is a dashed arrow for temporary use. Multiplicities (<code>1</code>, <code>0..1</code>, <code>*</code>, <code>1..*</code>) say how many.</p><p>In code, composition usually means the whole creates its parts in <code>__init__</code>; aggregation means the parts are passed in; dependency means a parameter in one method. Sketch the boxes and lines before coding: deciding ownership and multiplicity early answers most "what happens when…" questions.</p>`,
gl:[["association","A structural link between two classes: one stores a reference to the other."],["aggregation","A has-a relationship where the part can exist without the whole (hollow diamond)."],["composition","A has-a relationship where the part's lifetime is bound to the whole (filled diamond)."],["generalisation","Inheritance: a subclass is a kind of its parent (hollow triangle)."],["dependency","Temporary use, such as a method parameter (dashed arrow)."],["multiplicity","How many objects take part at each end of a relationship: 1, 0..1, *, 1..*."],["visibility","+ public, - private, # protected, written before an attribute or method."]],
exr:"xc3",
vbest:{y:"3cmzqZzwNDM",t:"UML 2.0 Class Diagrams",c:"Derek Banas",m:"16:47"}});

MORE({id:"lld.composition",
hook:{s:`<p>Your game has <code>FlyingEnemy</code> and <code>ShootingEnemy</code>. Then designers want <code>FlyingShootingEnemy</code>, swimming enemies, enemies with claws… With 4 ways to move and 5 attacks, inheritance needs 20 subclasses. And in the final fight the boss must switch from a sword to a fire attack halfway through, which a class can't do.</p>`,
 q:`How do you mix and match behaviours, and even swap them while the program runs, without a class for every combination?`,
 a:`composition: building an object from smaller parts it holds and delegates to. You'll learn when has-a beats is-a, how to pass parts in, how to swap them at runtime, and when inheritance is still the right call.`},
mcq:[["An enemy can move in 3 ways and attack in 4 ways, in any combination. How many classes does a subclass-per-combination design need, versus parts plus one Enemy class?",["12 versus 8","7 versus 12","12 versus 12","4 versus 3"],0,"Inheritance needs 3 × 4 = 12 combination classes. Composition needs 3 movement classes + 4 attack classes + 1 Enemy = 8, and each new part adds one class, not a whole row of combinations."],
 ["What does <b>delegation</b> mean in a composed object?",["The object copies its parts' code into its own methods","The object passes a request on to a part it holds","The object inherits the methods of all its parts","The object creates a new part for every request"],1,"For example, <code>car.start()</code> calls <code>self.engine.start()</code>. A composed object answers by asking the right part. That's what lets you swap the part without changing the object."],
 ["Which of these is a good fit for inheritance rather than composition?",["A robot that can move on wheels or on legs","A logger that can write to a file or to the network","A square that can be used wherever a shape is expected","A character that can change its weapon during the game"],2,"A square is a shape: <code>class Square(Shape)</code> provides <code>area()</code>, and code written for any Shape works with it. The others are \"has a part that varies\", which is composition."],
 ["Why is composition usually easier to test?",["The parts have no state, so the order of the tests doesn't matter","A test can pass in a fake part and watch how it's used","The object builds its own parts, so there's nothing to set up","A part is tested once, so the whole needs no tests any more"],1,"Because parts come in through the constructor, a test can supply a fake (a part that records calls) and test the object alone."],
 ["What is the \"fragile base class\" problem?",["An error in one subclass makes its parent class fail too","A harmless-looking change in a parent class breaks its subclasses","A parent class can't be used without one of its subclasses","A subclass overrides a method and forgets to call the parent's"],1,"Subclasses depend on the parent's internals (which method calls which). Composition only depends on the part's public interface, so it's less fragile."]],
sum:`<p><b>Inheritance</b> shares behaviour by saying "B is a kind of A", fixed when you write the class. <b>Composition</b> builds an object from parts it holds and <b>delegates</b> to: a Robot <i>has a</i> mover and <i>has a</i> tool. Combinations become choices at construction time, not new classes, and a part can be swapped while the program runs.</p><p>Prefer composition when behaviours vary independently or change at runtime; it also makes testing easy (pass in fakes) and avoids fragile hierarchies. Keep inheritance for genuine is-a relationships with a shared interface. Mixins are a middle ground for small, reusable add-ons.</p>`,
gl:[["composition","Building an object out of other objects it holds (has-a)."],["inheritance","Defining a class as a specialised kind of another (is-a)."],["delegation","Forwarding a call to a held part, e.g. <code>self.mover.move()</code>."],["class explosion","The blow-up in subclasses when every combination of features needs its own class."],["fragile base class","When changes inside a parent class break subclasses that rely on its internals."],["mixin","A small class that adds one capability through multiple inheritance."]],
exr:"xc4",
vbest:{y:"0mcP8ZpUR38",t:"Composition Is Better Than Inheritance in Python",c:"ArjanCodes",m:"23:29"}});

MORE({id:"lld.creational",
hook:{s:`<p>Seven files each contain <code>if kind == "email": n = EmailNotifier(host, port, user, pwd) elif kind == "sms": …</code>. Elsewhere someone writes <code>HttpRequest("/api", "GET", None, None, 30, True, None, 3, False)</code> and nobody remembers what the fourth <code>None</code> is. And a global settings object leaks state from one test into the next.</p>`,
 q:`Who should create objects, and how, so creation code isn't copied everywhere and complex objects stay readable?`,
 a:`the creational patterns. You'll learn Factory (one place that picks the class), Builder (step-by-step construction for many options), Singleton (one shared instance) and why it's risky, plus the lighter Python versions of each.`},
mcq:[["What problem does a Factory solve?",["Constructors with a long list of optional arguments","Callers that repeat the same if/elif to choose a class","Parts of a program that all need one shared object","Objects that should start as a copy of an existing one"],1,"A factory puts the choice of class in one place (<code>make_notifier(\"sms\")</code>). Callers depend only on the interface, and adding a type changes one spot. Long argument lists call for a Builder, one shared object for a Singleton, copies for a Prototype."],
 ["An <code>HttpRequest</code> has a required URL and nine optional settings. What keeps construction readable?",["A Singleton","A Builder (or keyword arguments with defaults)","An Adapter","Inheriting one subclass per combination"],1,"A builder sets each option by name in chainable steps and validates at <code>build()</code>. In Python, keyword arguments with defaults often do the same job for simpler cases."],
 ["Why do many engineers call Singleton an anti-pattern?",["It can't be made safe for use by several threads","It's global state in disguise and hides dependencies","It forces the classes that use it to inherit from it","It freezes its object, so settings can't change later"],1,"Anything can reach the one instance, so dependencies are hidden and tests interfere with each other. Create one instance at startup and pass it in instead."],
 ["What's the simplest Pythonic way to get \"one shared instance\"?",["Override <code>__new__</code> so that it returns the same object","Create the object once in a module and import it","Write a metaclass that remembers the first object","Add a <code>get_instance</code> method that creates the object once"],1,"A module is executed once and cached in <code>sys.modules</code>, so an object created at its top level is effectively a singleton. <code>__new__</code>, a metaclass or a <code>get_instance</code> method can do it too, but they need more code."],
 ["A factory keeps a dict <code>{\"csv\": CsvExporter, \"json\": JsonExporter}</code>. What does adding an XML exporter take?",["A new class and a new branch in the factory's if/elif","A new class and a new entry in the dict","A new entry in the dict and a change in every caller","A new class and a subclass of the factory"],1,"A registry makes the factory open for extension: its code never changes. With a decorator such as <code>@register(\"xml\")</code>, the new class even adds its own entry."]],
sum:`<p>Creational patterns decide who builds objects. A <b>Factory</b> hides which class gets created behind one function; with a <b>registry</b> (a dict from name to class, often filled by a decorator) a new type is one new class. A <b>Builder</b> assembles an object with many optional parts in named, chainable steps and validates once at <code>build()</code>. A <b>Prototype</b> copies a configured template.</p><p>A <b>Singleton</b> guarantees one instance but acts as global state: hidden dependencies and leaky tests. In Python, a module-level object or a single instance created at startup and passed in (dependency injection) is usually better. Keyword arguments with defaults replace many simple builders.</p>`,
gl:[["factory","A function or class that decides which concrete class to create and returns it."],["registry","A dict from a name to a class, so a factory can look classes up instead of branching."],["builder","An object that collects construction options step by step and creates the final object in <code>build()</code>."],["fluent interface","Methods that return <code>self</code> so calls chain: <code>b.where(x).limit(5)</code>."],["singleton","A class with exactly one instance, reachable globally."],["prototype","Creating new objects by copying an existing, configured one."],["dependency injection","Passing an object its collaborators instead of letting it create or look them up."]],
exr:"xc5",
vbest:{y:"s_4ZrtQs8Do",t:"The Factory Pattern in Python // Separate Creation From Use",c:"ArjanCodes",m:"14:58"},
vmore:[["The Builder Pattern in Python: Finally Explained!", "https://www.youtube.com/watch?v=2f1FkGQTarc", "the builder from this lesson, step by step (14 min)"],
 ["The Real Reason the Singleton Pattern Exists", "https://www.youtube.com/watch?v=p_UQ7tzUFLo", "what singletons are for, and the Pythonic alternatives (16 min)"],
 ["Write Better Python Code: the example code", "https://github.com/ArjanCodes/betterpython", "the code from his design-pattern series"]]});

// Test yourself: output and code-reading questions mixed in with the multiple choice above.
MORE({id:"lld.oop",mcq:[
{k:"out",code:R`class Animal:
    def speak(self): return "..."
    def intro(self): return "I say " + self.speak()

class Dog(Animal):
    def speak(self): return "woof"

print(Animal().intro(), "|", Dog().intro())`,a:"I say ... | I say woof",why:"<code>intro</code> is inherited unchanged, but inside it <code>self.speak()</code> is looked up on the actual object. For a Dog that finds <code>Dog.speak</code>: polymorphism through inheritance."},
{k:"out",code:R`class Account:
    def __init__(self): self._bal = 0
    @property
    def balance(self): return self._bal
    def deposit(self, x):
        if x > 0: self._bal += x

a = Account()
a.deposit(50); a.deposit(-5)
try: a.balance = 10
except AttributeError: print("read-only")
print(a.balance)`,a:"read-only\n50",why:"<code>deposit</code> ignores the negative amount, and <code>balance</code> is a property with no setter, so assigning to it raises <code>AttributeError</code>. The balance can only change through the method that checks the rule."},
{k:"val",q:"What is <code>total</code>?",code:R`class Square:
    def __init__(self, s): self.s = s
    def area(self): return self.s * self.s

class Rect:
    def __init__(self, w, h): self.w, self.h = w, h
    def area(self): return self.w * self.h

shapes = [Square(2), Rect(2, 3), Square(1)]
total = sum(s.area() for s in shapes)`,a:"11",ev:"total",why:"4 + 6 + 1 = 11. The sum never asks which class each shape is; each object computes its own area."},
{k:"pick",q:"Which line breaks the cart's encapsulation?",code:R`class Cart:
    def __init__(self):
        self._items = []
    def add(self, item, price):
        if price < 0: raise ValueError("bad price")
        self._items.append((item, price))

cart = Cart()
cart.add("pen", 2)
cart._items.append(("hack", -100))`,o:["line 3","line 5","line 9","line 10"],a:3,why:"Line 10 reaches into the underscore attribute and skips the price check in <code>add</code>, putting the cart into a state its own methods would never allow."}]});
MORE({id:"lld.solid",mcq:[
{k:"out",code:R`RULES = []
def rule(f):
    RULES.append(f)
    return f

@rule
def bulk(items): return 5 if len(items) >= 3 else 0
@rule
def vip(items): return 2 if "vip" in items else 0

def total(items): return max(0, 10 * len(items) - sum(r(items) for r in RULES))
print(total(["a", "b"]), total(["a", "b", "vip"]))`,a:"20 23",why:"Two items: 20 with no discounts. Three items including \"vip\": 30 − 5 (bulk) − 2 (vip) = 23. New rules register themselves; <code>total</code> never changes (open/closed)."},
{k:"out",code:R`class FakeSender:
    def __init__(self): self.sent = []
    def send(self, to, text): self.sent.append(to)

class Signup:
    def __init__(self, sender): self.sender = sender
    def register(self, user):
        self.sender.send(user, "welcome")
        return user.upper()

fake = FakeSender()
print(Signup(fake).register("ana"), fake.sent)`,a:"ANA ['ana']",why:"Signup receives its sender (dependency inversion), so the test passes a fake that records calls instead of sending real email."},
{k:"val",q:"Code written for rectangles expects <code>stretch(Rect(2, 2))</code> to return 20. What does <code>stretch(Square(2))</code> return?",code:R`class Rect:
    def __init__(self, w, h): self.w, self.h = w, h
    def set_w(self, w): self.w = w
    def area(self): return self.w * self.h

class Square(Rect):
    def __init__(self, s): super().__init__(s, s)
    def set_w(self, w): self.w = self.h = w

def stretch(r):
    r.set_w(10)
    return r.area()`,a:"100",ev:"stretch(Square(2))",why:"Square keeps its sides equal, so setting the width also sets the height: 10 × 10 = 100. A caller who relied on Rect's behaviour gets a surprise; that's a Liskov substitution violation."},
{k:"pick",q:"Which principle does this class break most clearly?",code:R`class UserManager:
    def create(self, name): ...
    def save_to_database(self, user): ...
    def send_welcome_email(self, user): ...
    def render_profile_html(self, user): ...
    def export_users_csv(self): ...`,o:["Single responsibility","Liskov substitution","Interface segregation","None: this is a clean design"],a:0,why:"Storage, email, HTML and CSV export change for different reasons, owned by different people. Split them into a repository, a mailer, a view and an exporter."}]});
MORE({id:"lld.uml",mcq:[
{k:"out",code:R`class Room:
    def __init__(self, name): self.name = name

class House:                      # composition: the house creates its rooms
    def __init__(self, names): self.rooms = [Room(n) for n in names]

class Team:                       # aggregation: players are passed in
    def __init__(self, players): self.players = players

players = ["ana", "bo"]
t = Team(players); del t
print(len(players), [r.name for r in House(["hall", "den"]).rooms])`,a:"2 ['hall', 'den']",why:"Deleting the team doesn't touch the players list, which was created outside and lives on (aggregation). The house builds its own rooms, which nobody else holds (composition)."},
{k:"out",code:R`class Course:
    def __init__(self, name): self.name, self.students = name, []

class Student:
    def __init__(self, name): self.name, self.courses = name, []
    def enroll(self, course):
        self.courses.append(course)
        course.students.append(self)
a, b = Student("a"), Student("b")
math, art = Course("math"), Course("art")
a.enroll(math); a.enroll(art); b.enroll(math)
print(len(math.students), len(a.courses), len(art.students))`,a:"2 2 1",why:"A many-to-many association (<code>*</code> at both ends), kept on both sides: math has 2 students, student a has 2 courses, art has 1 student."},
{k:"val",q:"Which relationship does this code show between <code>Order</code> and <code>OrderLine</code>? (one word)",code:R`class OrderLine:
    def __init__(self, sku, qty): self.sku, self.qty = sku, qty

class Order:
    def __init__(self):
        self._lines = []
    def add(self, sku, qty):
        self._lines.append(OrderLine(sku, qty))`,a:["composition","composes"],why:"The order creates its lines itself and keeps them private; no line exists outside its order. That's composition (filled diamond)."},
{k:"pick",q:"What multiplicity belongs at the <code>Customer</code> end of Order ── Customer?",code:R`class Order:
    def __init__(self, customer):
        if customer is None:
            raise ValueError("an order needs a customer")
        self.customer = customer`,o:["0..1","1","*","1..*"],a:1,why:"Every order has exactly one customer: it's required in the constructor and can never be None. (At the Order end it would be <code>*</code>: a customer has many orders.)"}]});
MORE({id:"lld.composition",mcq:[
{k:"out",code:R`class Walk:
    def move(self): return "walks"
class Fly:
    def move(self): return "flies"
class Robot:
    def __init__(self, mover): self.mover = mover
    def act(self): return "robot " + self.mover.move()
r = Robot(Walk())
first = r.act()
r.mover = Fly()
print(first, "/", r.act())`,a:"robot walks / robot flies",why:"The robot delegates to whatever mover it holds, so replacing the part changes its behaviour at runtime, with no new class."},
{k:"out",code:R`class Bag:
    def __init__(self): self.items = []
    def add(self, x): self.items.append(x)
    def add_all(self, xs):
        for x in xs: self.add(x)
class CountingBag(Bag):
    def __init__(self): super().__init__(); self.count = 0
    def add(self, x): self.count += 1; super().add(x)
    def add_all(self, xs): self.count += len(xs); super().add_all(xs)
b = CountingBag(); b.add_all([1, 2, 3])
print(b.count, len(b.items))`,a:"6 3",why:"The fragile base class problem: <code>Bag.add_all</code> calls <code>self.add</code>, which is the overridden version, so every item is counted twice. The subclass depended on how the parent works inside."},
{k:"val",q:"What is <code>answer</code> (classes needed with inheritance, with composition)?",code:R`movements = ["walk", "fly", "swim", "dig"]
weapons = ["laser", "claw", "net"]
# inheritance: one subclass per (movement, weapon) pair
inherit = len(movements) * len(weapons)
# composition: one class per part, plus the Robot that holds them
compose = len(movements) + len(weapons) + 1
answer = (inherit, compose)`,a:["(12, 8)","12, 8","12 8"],ev:"answer",why:"Combinations multiply (4 × 3 = 12) while parts add (4 + 3 + 1 = 8). The gap grows with every new movement or weapon."},
{k:"pick",q:"Which line makes it possible to give the duck a different quack at runtime?",code:R`class Loud:
    def sound(self): return "QUACK"

class Duck:
    def __init__(self, quack):
        self.quack = quack
    def speak(self):
        return self.quack.sound()`,o:["line 2","line 5","line 6","line 8"],a:2,why:"Line 6 stores a part that was passed in. Because the duck holds it as an attribute, you can replace <code>duck.quack</code> later; line 8 just delegates to it."}]});
MORE({id:"lld.creational",mcq:[
{k:"out",code:R`REGISTRY = {}
def register(name):
    def deco(cls): REGISTRY[name] = cls; return cls
    return deco
@register("email")
class Email:
    def send(self, m): return "E:" + m
@register("sms")
class Sms:
    def send(self, m): return "S:" + m[:3]
def make(kind): return REGISTRY[kind]()
print(make("sms").send("hello"), sorted(REGISTRY))`,a:"S:hel ['email', 'sms']",why:"Each class registers itself under a name when it's defined. <code>make</code> looks the class up and creates it, with no if/elif."},
{k:"out",code:R`class Pizza:
    def __init__(self): self.parts = ["dough"]

class PizzaBuilder:
    def __init__(self): self.p = Pizza()
    def cheese(self): self.p.parts.append("cheese"); return self
    def olives(self, n=1): self.p.parts += ["olive"] * n; return self
    def build(self): return self.p

p = PizzaBuilder().cheese().olives(2).build()
print(len(p.parts), p.parts[-1])`,a:"4 olive",why:"Each step returns the builder so calls chain: dough, cheese, olive, olive. <code>build()</code> hands back the finished object."},
{k:"val",q:"What is <code>answer</code>?",code:R`class Config:
    _inst = None
    def __new__(cls):
        if cls._inst is None:
            cls._inst = super().__new__(cls)
            cls._inst.data = {}
        return cls._inst

a = Config(); b = Config()
a.data["mode"] = "test"
answer = (a is b, b.data["mode"])`,a:["(True, 'test')","True, test","(True, test)"],ev:"answer",why:"<code>__new__</code> returns the same object every time, so <code>a</code> and <code>b</code> are one instance and share <code>data</code>. That shared state is exactly why singletons make tests leak into each other."},
{k:"pick",q:"Which line should change so tests can give <code>Checkout</code> a fake payment gateway?",code:R`class StripeGateway:
    def charge(self, cents): return "ok"

class Checkout:
    def __init__(self):
        self.gateway = StripeGateway()
    def pay(self, cents):
        return self.gateway.charge(cents)`,o:["line 2","line 5","line 6","line 8"],a:2,why:"Line 6 creates its own dependency. Take the gateway as a constructor parameter (<code>def __init__(self, gateway)</code>) and store it: dependency injection instead of a hard-wired class or a singleton."}]});
MORE({id:"lld.strategy",
hook:{s:`<p>Checkout prices shipping with <code>if method == "standard": … elif method == "express": … elif method == "drone": …</code>, and the same chain appears in the cart page and the invoice code. Marketing wants a "same-day" option next week, and an experiment that gives some customers a different pricing rule.</p>`,
 q:`How do you make "the way we compute this" something you can add to, swap and test on its own?`,
 a:`the Strategy pattern: each interchangeable algorithm sits behind the same method, and the caller picks one. You'll learn how to write strategies as classes or plain functions, choose them by name from a dict, swap them at runtime, and tell Strategy apart from State.`},
mcq:[["What is the core idea of the Strategy pattern?",["One class for each state, and the object switches by itself","Interchangeable algorithms behind one interface; the caller picks","A wrapper with the same interface that adds some behaviour","One function that creates the right object for a given name"],1,"Each way of doing the job (a pricing rule, a route choice) has the same method, so the caller can use any of them, and new ones don't change the caller."],
 ["<code>sorted(words, key=len)</code>: where is the strategy?",["<code>sorted</code>","<code>words</code>","The <code>key</code> function","There isn't one"],2,"<code>sorted</code> is the fixed algorithm; the key function is the pluggable part that decides the order. Python functions make lightweight strategies."],
 ["Which of these is Strategy rather than State?",["A user picks zip or gzip compression for an export","An order moves itself from paid to shipped","A traffic light changes colour on a timer","A vending machine refuses coins while dispensing"],0,"With Strategy the caller chooses the algorithm from outside. With State the object changes its own behaviour as events happen."],
 ["With strategies kept in a dict <code>{name: function}</code>, what does adding a \"same-day\" shipping option take?",["Editing every place that computes shipping","Writing one function and adding one dict entry","A new subclass of Checkout","Changing the method signature"],1,"The caller only looks a strategy up and calls it, so it never changes: open for extension, closed for modification."]],
sum:`<p>The <b>Strategy</b> pattern gives every interchangeable way of doing a job (shipping prices, route choice, ranking) the same interface, and lets the caller decide which one to use. The code that uses a strategy never branches on its type; adding a strategy means adding a class or function, not editing a chain of <code>if</code>s.</p><p>In Python a strategy is often just a function, kept in a dict by name (<code>sorted</code>'s <code>key</code> is a built-in example). Strategies can be swapped at runtime, combined (a weighted mix) or wrapped (a "no tolls" filter around another strategy). Don't confuse it with State: there, the object switches its own behaviour as events happen.</p>`,
gl:[["strategy","One interchangeable algorithm behind a shared interface."],["context","The object that uses a strategy and delegates the varying step to it."],["first-class function","A function that can be stored, passed and returned like any value, so it can serve as a strategy."],["registry","A dict from a name to a strategy, so the choice is a lookup."],["open/closed principle","Add behaviour by adding code, not by editing working code."],["State pattern","A related pattern where the object changes its own behaviour as its state changes."]],
exr:"xc6",
vbest:{y:"v9ejT8FO-7I",t:"Strategy Pattern – Design Patterns (ep 1)",c:"Christopher Okhravi",m:"35:11"},
vmore:[["Strategy Pattern Screencast (ep 1)", "https://www.youtube.com/watch?v=13nftsQUUE0", "the same pattern built live in code (52 min)"],
 ["Design Patterns in Object Oriented Programming (playlist)", "https://www.youtube.com/playlist?list=PLrhzvIcii6GNjpARdnO4ueTUAVR9eMBpc", "the whole series"]]});

MORE({id:"lld.observer",
hook:{s:`<p>When a product's price drops, <code>PriceTracker.update()</code> calls the email sender, the push notifier, the analytics logger and the cache directly, so it imports all four. Every new team adds another line to it. Last week the email server was down, the email call raised, and the push notifications and cache refresh never ran.</p>`,
 q:`How can one object announce "this happened" to any number of listeners without knowing who they are, and without one bad listener breaking the rest?`,
 a:`the Observer pattern (publish–subscribe). You'll learn subscribe, unsubscribe and publish, how to build an event bus, and how to keep publishing safe when a listener fails or unsubscribes mid-loop.`},
mcq:[["In the Observer pattern, what does the subject (publisher) know about its observers?",["Which class each of them has, so that it calls the right method","Only that it can call each of them with the event","Nothing at all, because they ask it for news from time to time","What each of them is going to do with the event"],1,"The subject keeps a list of callbacks (or objects with one method) and calls them all. It doesn't care what they do, which is why new listeners need no change to it."],
 ["Why does <code>publish</code> loop over <code>list(self.subs)</code> instead of <code>self.subs</code>?",["The handlers have to run in the order in which they subscribed","A handler may unsubscribe during the loop and change the list","A list can only be looped over once, but a copy can be reused","A copy holds each handler only once, so nobody is called twice"],1,"Removing from a list while iterating over it shifts the items, so the next one is skipped. Looping over a copy makes publishing safe."],
 ["One subscriber raises an exception while handling an event. What should a robust publisher do?",["Pass it on, so that the caller sees it before the others run","Catch it, log it and go on with the next subscriber","Catch it, log it and stop, so that no more errors follow","Call the same subscriber again until it no longer fails"],1,"Subscribers are independent. One failing (the email server is down) shouldn't stop the push notification or the cache refresh."],
 ["What is the \"lapsed listener\" problem?",["A listener that is so slow that it misses the next event","A listener that isn't needed any more but is still subscribed","A listener that subscribed twice and gets each event twice","A listener that subscribed too late and missed an event"],1,"The subject's list holds a reference, so a forgotten subscription leaks memory and runs stale code. Returning an unsubscribe function makes clean-up easy."]],
sum:`<p>The <b>Observer</b> pattern lets a subject announce events to any number of observers that have <b>subscribed</b>. The subject only knows "call each subscriber with the event", so producers and consumers are decoupled: new listeners plug in without editing the subject. An <b>event bus</b> generalises it with named events (topics).</p><p>Make it robust: loop over a copy so handlers can unsubscribe during a publish, catch a failing handler so the others still run, and give subscribers an easy way to unsubscribe (returning a function works well) to avoid leaks. Slow observers block the publisher in this simple form; real systems hand events to queues.</p>`,
gl:[["subject (publisher)","The object that announces events."],["observer (subscriber)","A callback or object that reacts to events it subscribed to."],["subscribe / unsubscribe","Adding or removing an observer from the subject's list."],["publish (notify)","Calling every subscribed observer with the event."],["event bus","A central publisher with named events that any part of a program can publish to or subscribe to."],["lapsed listener","A subscription that was never removed, leaking memory and running stale code."],["push vs pull","Whether the event carries the data (push) or observers ask the subject for it (pull)."]],
exr:"xc7",
vbest:{y:"_BpmfnqjgzQ",t:"Observer Pattern – Design Patterns (ep 2)",c:"Christopher Okhravi",m:"49:47"}});

MORE({id:"lld.decorator",
hook:{s:`<p>Your API client needs retries when calling payments, caching for the product catalogue, logging everywhere, and both caching and retries for search. Subclassing gives you <code>LoggingRetryingClient</code>, <code>CachingLoggingClient</code>, <code>CachingRetryingLoggingClient</code>… one class per combination, and the list doubles with every new feature.</p>`,
 q:`How do you add features to an object in any combination, without a subclass for each mix?`,
 a:`the Decorator pattern: a wrapper with the same interface that does a little extra and delegates to the object inside. You'll learn to stack wrappers, why their order matters, and how Python's <code>@decorator</code> syntax applies the same idea to functions.`},
mcq:[["What makes a wrapper a Decorator in the design-pattern sense?",["It gives the object it wraps a different interface","It keeps the interface of the object it wraps and adds behaviour","It creates the object it wraps only when it's first needed","It puts one simple method in front of several objects that work together"],1,"Same interface is the key: callers can't tell a decorated object from a plain one, and decorators can wrap other decorators. The other three are the jobs of an Adapter, a lazy Proxy and a Facade, which come later in this chapter."],
 ["Coffee costs 2.0, Milk adds 0.5 and Sugar adds 0.2. What does <code>Milk(Sugar(Coffee())).cost()</code> return?",["2.0","2.5","2.7","0.7"],2,"Each layer asks the layer inside for its cost and adds its own: 2.0 + 0.2 + 0.5 = 2.7."],
 ["Why use decorators instead of subclasses for optional features?",["A subclass can't call the method that it overrides","Features can be combined without one class per combination","A wrapped call runs faster than an overridden method","With wrappers, the order of the features doesn't matter"],1,"n independent features would need up to 2ⁿ subclasses; with decorators you write n wrappers and stack the ones you want at runtime. The order still matters: a cache outside a logger hides hits from the log."],
 ["<code>Cache(Log(client))</code> versus <code>Log(Cache(client))</code>: which one logs only cache misses?",["Cache(Log(client))","Log(Cache(client))","Both log every call","Neither logs anything"],0,"The outer layer runs first. With the cache outside, a hit returns before reaching the logger, so only misses get logged. Order of decorators matters."]],
sum:`<p>A <b>Decorator</b> wraps an object in another object with the <b>same interface</b>, does some extra work (add a price, log, cache, retry, transform) and <b>delegates</b> to the object inside. Because a decorator looks exactly like what it wraps, decorators stack: <code>Milk(Sugar(Coffee()))</code>. This replaces a subclass per combination of features with one small class per feature.</p><p>The outermost layer runs first, so order changes behaviour (a cache outside a logger hides hits from the log). Python's <code>@decorator</code> syntax is the same idea for functions: a function that takes a function and returns a wrapper; use <code>functools.wraps</code> to keep the original name and docstring.</p>`,
gl:[["decorator (pattern)","A wrapper with the same interface as the object it wraps, adding behaviour and delegating."],["component","The object being wrapped: the plain coffee, the real API client."],["delegation","Passing the call on to the wrapped object."],["stacking","Wrapping a decorator in another decorator to combine features."],["function decorator","A function that takes a function and returns a replacement, applied with <code>@name</code>."],["<code>functools.wraps</code>","Copies the wrapped function's name and docstring onto the wrapper."]],
exr:"xc8",
vbest:{y:"GCraGHx6gso",t:"Decorator Pattern – Design Patterns (ep 3)",c:"Christopher Okhravi",m:"54:35"},
vmore:[["Difference Between Composite and Decorator Pattern (ep 15)", "https://www.youtube.com/watch?v=EECfgFQ44Kg", "why two patterns that both wrap objects solve different problems"],
 ["Design Patterns in Object Oriented Programming (playlist)", "https://www.youtube.com/playlist?list=PLrhzvIcii6GNjpARdnO4ueTUAVR9eMBpc", "the whole series"]]});

MORE({id:"lld.state",
hook:{s:`<p>An <code>Order</code> has three flags: <code>is_paid</code>, <code>is_shipped</code> and <code>is_cancelled</code>. Support finds an order that is both cancelled and shipped, and a refund that was issued for an order nobody paid for. Every method checks a different mix of flags, and nobody is sure which combinations are even possible.</p>`,
 q:`How do you make an object's lifecycle explicit, so only the allowed moves can happen?`,
 a:`state machines and the State pattern. You'll learn to list states, events and transitions, to implement them with a transition table or one class per state, and to reject invalid actions instead of corrupting data.`},
mcq:[["Why is one <code>state</code> value better than several boolean flags?",["Flags can't be saved in a database; a single state can","Flags can contradict each other; a single state can't","Flags can be changed by any code; a single state is protected","Flags don't show when something changed; a single state does"],1,"Three flags give 8 combinations, and several of them make no sense, such as cancelled and shipped at once. With a single state from a known set, an impossible combination can't even be written down."],
 ["A transition table maps <code>(state, event)</code> to the next state. What should happen for a pair that isn't in the table?",["Go back to the first state and start again","Refuse the event and leave the state unchanged","Add the pair to the table and then carry on","Follow the same event's transition from another state"],1,"Anything not listed is not allowed. Refusing it with a clear error is what protects the object from getting into a broken state."],
 ["When is one class per state (the State pattern) better than a dict of transitions?",["When there are more states than events","When each state has a lot of behaviour of its own","When the transitions are loaded from a file","When each event leads to just one next state"],1,"A table is perfect for simple \"event moves state\" rules, even if they come from a file. When each state needs its own logic (different rules, data or side effects), a class per state keeps that logic together instead of in big if-chains."],
 ["What is a <b>guard</b> on a transition?",["A lock that stops two threads from changing the state at once","A condition that must hold for the transition to happen","A state that has no transition leading out of it","An action that runs each time the state changes"],1,"Guards add rules on top of the table: the event is allowed in this state, but only if the condition holds, such as \"the payment equals the total\". A failed guard leaves the state unchanged."]],
sum:`<p>A <b>state machine</b> writes down an object's lifecycle: its <b>states</b>, the <b>events</b> it accepts, and the <b>transitions</b> each event causes from each state. Anything not in the table is refused. Draw the diagram first; it answers "can you cancel after shipping?" before any code exists.</p><p>The lightest implementation is a dict from <code>(state, event)</code> to the next state, plus <b>guards</b> for extra conditions and a history list for auditing. When states have very different behaviour, the <b>State pattern</b> gives each state its own class and the object delegates to its current state, which decides what comes next.</p>`,
gl:[["state","One of a fixed set of situations an object can be in."],["event","Something that happens and may cause a transition."],["transition","A move from one state to another caused by an event."],["transition table","A dict from (state, event) to the next state."],["guard","A condition that must be true for a transition to be allowed."],["State pattern","One class per state; the object delegates to its current state object."],["terminal state","A state with no way out, such as delivered or cancelled."]],
exr:"xc9",
vbest:{y:"5OzLrbk82zY",t:"The State Pattern in Python (Real Examples)",c:"ArjanCodes",m:"19:14"},
vmore:[["The State Pattern Done the Pythonic Way", "https://www.youtube.com/watch?v=OeirQdzYdnc", "lighter Python alternatives to one class per state (26 min)"],
 ["Write Better Python Code: the example code", "https://github.com/ArjanCodes/betterpython", "the code from his design-pattern series"]]});

MORE({id:"lld.adapter",
hook:{s:`<p>Checkout calls <code>gateway.pay(cents)</code> in twenty places. The company switches to a provider whose library offers <code>charge(amount, currency)</code> with the amount in units and returns a dict. Meanwhile every service that ships a parcel makes the same four calls to the courier's API: quote, label, pickup, tracking.</p>`,
 q:`How do you plug in code with the "wrong" interface without rewriting your callers, and hide a complicated subsystem behind something simple?`,
 a:`the Adapter and Facade patterns. You'll learn to write an adapter that converts one interface into the one your code expects, and a facade that gives a whole subsystem one easy entry point, so providers can be swapped and tested.`},
mcq:[["Your code calls <code>send(to, text)</code>, but a new library offers <code>dispatch(Message(...))</code>. Which pattern fits?",["Facade","Adapter","Observer","Singleton"],1,"An adapter has the interface you expect (<code>send</code>) and converts each call into the library's interface."],
 ["What does a Facade mainly give its callers?",["A stand-in for one object that checks who may call it","One simple entry point to a complicated subsystem","A converted interface for one class that doesn't fit","Extra behaviour around one object, behind the same interface"],1,"<code>shipping.send_parcel(order)</code> hides the quote, label, pickup and tracking calls. The subsystem is still there for anyone who needs the details. The other three describe a proxy, an adapter and a decorator."],
 ["How does an Adapter differ from a Decorator?",["An adapter wraps one object; a decorator wraps several at once","An adapter changes the interface; a decorator keeps it and adds behaviour","A decorator changes the interface; an adapter keeps it and adds behaviour","An adapter is added at runtime; a decorator is fixed in the class"],1,"Both wrap an object, but for different reasons: making it fit (adapter) versus adding features while still fitting (decorator)."],
 ["Why wrap a third-party payment SDK behind your own small interface, even if it fits today?",["Calls through your own class are faster than calls to the SDK","A new provider or SDK version then changes only the adapter","The SDK can then be used safely from several threads","The provider tests the SDK, so your code needs no tests"],1,"Your code depends on your interface, not the vendor's (dependency inversion). That keeps changes in one place, and your tests can use a small fake instead of the real SDK."]],
sum:`<p>An <b>Adapter</b> is a plug converter: a small class with the interface your code expects, which translates each call (names, units, formats, return values) into the interface a library or legacy class really has. Callers don't change; when the provider changes, you write a new adapter. A dict of adapters (one per provider) normalises many vendors to one shape.</p><p>A <b>Facade</b> is a front desk: one simple method that coordinates several subsystem calls, so most callers never see the complexity. Both patterns keep third-party details at the edge of your system, which makes swapping providers and testing with fakes easy.</p>`,
gl:[["adapter","A wrapper that converts one interface into another that callers expect."],["adaptee","The existing class or library being adapted."],["target interface","The interface your code expects and the adapter provides."],["facade","A simple interface in front of a complex subsystem."],["normalise","Convert different input formats to one common shape."],["anti-corruption layer","A boundary of adapters that keeps an outside system's model out of your own code."]],
exr:"xc10",
vbest:{y:"2PKQtcJjYvc",t:"Adapter Pattern – Design Patterns (ep 8)",c:"Christopher Okhravi",m:"26:36"},
vmore:[["Facade Pattern – Design Patterns (ep 9)", "https://www.youtube.com/watch?v=K4FkHVO5iac", "the second half of this lesson (16 min)"],
 ["Design Patterns in Object Oriented Programming (playlist)", "https://www.youtube.com/playlist?list=PLrhzvIcii6GNjpARdnO4ueTUAVR9eMBpc", "the whole series"]]});

MORE({id:"lld.command",
hook:{s:`<p>Users of your drawing app want Undo and Redo, and a "replay my last 5 actions" button. Every action is a method that changes the canvas directly, so there's nothing to undo. Elsewhere, support tickets are routed by a nested <code>if</code>: bot, then agent, then engineer, then manager, and every reorganisation rewrites it.</p>`,
 q:`How do you turn actions into things you can store, undo and replay, and pass a request along a line of handlers without one big if?`,
 a:`the Command and Chain of Responsibility patterns. You'll learn to wrap an action in an object with execute and undo, build undo/redo with two stacks, group commands into macros, and route requests through a chain of handlers.`},
mcq:[["You type \"abc\", undo twice, then type \"x\". What happens to the redo stack?",["It keeps \"b\" and \"c\", so redo can still add them after \"x\"","It's cleared, so there's nothing left to redo","It gets \"x\" on top, so redo would add \"x\" once more","It keeps only \"c\", because \"x\" takes the place of \"b\""],1,"Redo only makes sense along the same history. A new command starts a new branch, so the redo stack is cleared."],
 ["What must a Delete command store so it can undo itself?",["The position and the number of characters","The position and the text it removed","The text it removed and the number of characters","The position and the text that remains"],1,"Undo needs the information that <code>execute</code> destroyed. Delete records the text it removed (in <code>execute</code>), and undo puts it back at the same position. The number of characters alone can't bring the text back, and without the position nobody knows where it belongs."],
 ["Web-framework middleware (auth → rate limit → logging → handler) is an example of…",["Command with undo and redo","Chain of Responsibility","Observer (publish-subscribe)","Dependency injection"],1,"Each handler either deals with the request (rejects it) or passes it to the next one. Handlers can be reordered or added without changing the others."],
 ["A Macro command runs three commands. In what order should its undo run them?",["The same order","Reverse order","Any order","Only the last one"],1,"Later commands may depend on the results of earlier ones, so undo has to peel them off in reverse, like a stack."]],
sum:`<p>The <b>Command</b> pattern turns an action into an object with <code>execute()</code> and <code>undo()</code>, storing whatever it needs to reverse itself. Executed commands go on an <b>undo stack</b>; undo pops one, reverses it and pushes it onto a <b>redo stack</b>; a new command clears the redo stack. Commands can also be queued, logged, replayed or grouped into a <b>macro</b> (undone in reverse).</p><p><b>Chain of Responsibility</b> passes a request along a list of handlers; each handles it or passes it on, and something must decide what happens if nobody does. Middleware pipelines, log levels, approval limits and ATM note dispensing are classic examples.</p>`,
gl:[["command","An object that wraps an action, with execute() and usually undo()."],["invoker","The object that runs commands and keeps their history (a remote, an editor)."],["receiver","The object a command acts on (the light, the document)."],["undo / redo stacks","Two stacks of commands: executed ones, and undone ones that can be re-applied."],["macro command","A command made of other commands, undone in reverse order."],["chain of responsibility","A request passed along handlers until one handles it."],["middleware","Handlers that each process or reject a request before passing it on."]],
exr:"xc11",
vbest:{y:"9qA5kw8dcSU",t:"Command Pattern – Design Patterns (ep 7)",c:"Christopher Okhravi",m:"39:12"}});

// Test yourself: output and code-reading questions.
MORE({id:"lld.strategy",mcq:[
{k:"out",code:R`def standard(w): return 5 + w
def express(w): return 10 + 2 * w
STRATEGIES = {"standard": standard, "express": express}

def ship_cost(w, how="standard"):
    return STRATEGIES[how](w)

cheapest = min(STRATEGIES, key=lambda k: STRATEGIES[k](20))
print(ship_cost(3), ship_cost(3, "express"), cheapest)`,a:"8 16 standard",why:"Each strategy is a function looked up by name. For 20 kg, standard costs 25 and express 50, so <code>min</code> over the names picks \"standard\"."},
{k:"out",code:R`class Fastest:
    def pick(self, routes): return min(routes, key=lambda r: r[1])[0]
class Shortest:
    def pick(self, routes): return min(routes, key=lambda r: r[2])[0]
class Planner:
    def __init__(self, s): self.s = s
    def plan(self, routes): return self.s.pick(routes)

routes = [("A", 30, 12), ("B", 25, 18), ("C", 40, 9)]
p = Planner(Fastest()); first = p.plan(routes)
p.s = Shortest()
print(first, p.plan(routes))`,a:"B C",why:"Fastest picks the fewest minutes (B, 25); after swapping the strategy at runtime, Shortest picks the fewest km (C, 9). Planner itself never changed."},
{k:"val",q:"What is <code>answer</code>?",code:R`words = ["pear", "fig", "banana", "kiwi"]
by = {"length": len, "last": lambda w: w[-1]}
answer = sorted(words, key=by["last"])`,a:["['banana', 'fig', 'kiwi', 'pear']","banana, fig, kiwi, pear"],ev:"answer",why:"The key strategy is the last letter: banana (a), fig (g), kiwi (i), pear (r)."},
{k:"pick",q:"Which change makes this open for new discount kinds, in the Strategy style?",code:R`def apply_discount(kind, total):
    if kind == "student":
        return total * 0.8
    elif kind == "senior":
        return total * 0.7
    return total`,o:["Write one function per kind and call it from the same elif chain","Write one function per kind and look it up in a dict","Keep the percentages in variables at the top of the file","Replace the elif chain with a match statement over kind"],a:1,why:"With <code>DISCOUNTS = {\"student\": lambda t: t * 0.8, …}</code>, a new kind is a new entry and <code>apply_discount</code> never changes. The other changes keep a chain that you have to edit for each new kind."}]});
MORE({id:"lld.observer",mcq:[
{k:"out",code:R`class Subject:
    def __init__(self): self.subs = []
    def subscribe(self, fn): self.subs.append(fn)
    def publish(self, x): return [fn(x) for fn in self.subs]

s = Subject()
s.subscribe(lambda x: x * 2)
s.subscribe(str)
s.subscribe(lambda x: x > 3)
print(s.publish(5))`,a:"[10, '5', True]",why:"The subject calls every subscriber with the event, in subscription order, without knowing what each does: double it, turn it into text, compare it."},
{k:"out",code:R`subs, log = [], []
def once(x):
    log.append("once")
    subs.remove(once)
def always(x): log.append("always")

subs += [once, always]
for fn in list(subs): fn(1)
for fn in list(subs): fn(2)
print(log)`,a:"['once', 'always', 'always']",why:"<code>once</code> unsubscribes itself during the first publish. Because the loop runs over a copy, <code>always</code> is still called that time; on the second publish only <code>always</code> is left."},
{k:"val",q:"What is <code>answer</code> (errors counted, handlers that succeeded)?",code:R`results = []
def ok(e): results.append("ok:" + e)
def broken(e): raise RuntimeError("down")

def publish(event, handlers):
    errors = 0
    for h in handlers:
        try: h(event)
        except Exception: errors += 1
    return errors

answer = (publish("sale", [ok, broken, ok]), len(results))`,a:["(1, 2)","1, 2"],ev:"answer",why:"The broken handler raises, the error is counted, and the loop carries on: both <code>ok</code> handlers still run."},
{k:"pick",q:"A handler calls <code>bus.off(itself)</code> while <code>emit</code> is running, and the next handler gets skipped. Which line is the cause?",code:R`class Bus:
    def __init__(self): self.subs = []
    def on(self, fn): self.subs.append(fn)
    def off(self, fn): self.subs.remove(fn)
    def emit(self, x):
        for fn in self.subs:
            fn(x)`,o:["line 4","line 6","line 7"],a:1,why:"Line 6 iterates over the same list that <code>off</code> changes. Removing an item shifts the rest left, so the loop's next index skips one. Loop over <code>list(self.subs)</code> instead."}]});
MORE({id:"lld.decorator",mcq:[
{k:"out",code:R`class Coffee:
    def cost(self): return 2.0
    def desc(self): return "coffee"

class Milk:
    def __init__(self, d): self.d = d
    def cost(self): return self.d.cost() + 0.5
    def desc(self): return self.d.desc() + "+milk"

drink = Milk(Milk(Coffee()))
print(drink.cost(), drink.desc())`,a:"3.0 coffee+milk+milk",why:"Each Milk asks the drink inside for its cost and description and adds its own part: 2.0 + 0.5 + 0.5."},
{k:"out",code:R`def shout(f):
    def w(x): return f(x).upper()
    return w
def exclaim(f):
    def w(x): return f(x) + "!"
    return w

@exclaim
@shout
def greet(n): return "hi " + n
print(greet("bo"))`,a:"HI BO!",why:"Decorators apply bottom-up: <code>greet = exclaim(shout(greet))</code>. Calling it runs exclaim's wrapper, which calls shout's wrapper, which calls the original."},
{k:"val",q:"What is <code>answer</code> (the sum, and how many times <code>slow_square</code> really ran)?",code:R`calls = 0
def slow_square(x):
    global calls; calls += 1
    return x * x
def cached(f):
    memo = {}
    def w(x):
        if x not in memo: memo[x] = f(x)
        return memo[x]
    return w
fast = cached(slow_square)
answer = (sum(fast(n) for n in [2, 3, 2, 2, 3]), calls)`,a:["(30, 2)","30, 2"],ev:"answer",why:"The caching wrapper calls the real function only for new arguments (2 and 3), so it runs twice; the sum is 4 + 9 + 4 + 4 + 9 = 30."},
{k:"pick",q:"After decorating <code>add</code> with <code>@logged</code>, <code>add.__name__</code> is <code>'wrapper'</code>. Above which line should <code>@functools.wraps(f)</code> go?",code:R`import functools
def logged(f):
    def wrapper(*a):
        print("calling", f.__name__)
        return f(*a)
    return wrapper`,o:["line 2","line 3","line 5","line 6"],a:1,why:"<code>functools.wraps(f)</code> decorates the inner <code>wrapper</code> (line 3) and copies the original function's name and docstring onto it."}]});
MORE({id:"lld.state",mcq:[
{k:"out",code:R`T = {("idle", "coin"): "ready", ("ready", "push"): "idle", ("ready", "coin"): "ready"}
state, log = "idle", []
for event in ["push", "coin", "coin", "push", "push"]:
    nxt = T.get((state, event))
    log.append(nxt is not None)
    state = nxt or state
print(state, log)`,a:"idle [False, True, True, True, False]",why:"Pushing while idle isn't in the table, so it's refused and the state stays. Coin → ready, coin again stays ready, push → idle, and the last push is refused again."},
{k:"out",code:R`class Locked:
    def push(self, door): return "still locked"
    def unlock(self, door): door.state = Closed(); return "unlocked"
class Closed:
    def push(self, door): door.state = Open(); return "opened"
    def unlock(self, door): return "already unlocked"
class Open:
    def push(self, door): return "already open"
    def unlock(self, door): return "already unlocked"
class Door:
    def __init__(self): self.state = Locked()
d = Door(); print(d.state.push(d), d.state.unlock(d), d.state.push(d), type(d.state).__name__)`,a:"still locked unlocked opened Open",why:"The State pattern: the same <code>push</code> means different things in each state, and each state object decides which state comes next."},
{k:"val",q:"What is <code>answer</code> (final state, number of refused events)?",code:R`ALLOWED = {"new": {"pay", "cancel"}, "paid": {"ship", "cancel"}, "shipped": {"deliver"}}
NEXT = {"pay": "paid", "ship": "shipped", "deliver": "delivered", "cancel": "cancelled"}
state, rejected = "new", 0
for e in ["ship", "pay", "pay", "ship", "cancel", "deliver"]:
    if e in ALLOWED.get(state, set()):
        state = NEXT[e]
    else:
        rejected += 1
answer = (state, rejected)`,a:["('delivered', 3)","delivered, 3","(delivered, 3)"],ev:"answer",why:"Refused: ship while new, the second pay, and cancel once shipped. The rest move new → paid → shipped → delivered."},
{k:"pick",q:"Rule: an order can be cancelled only while it's new or paid. Which line is wrong?",code:R`class Order:
    def __init__(self): self.state = "new"
    def cancel(self):
        if self.state == "delivered":
            raise ValueError("too late")
        self.state = "cancelled"`,o:["line 2","line 4","line 5","line 6"],a:1,why:"Line 4 only refuses delivered orders, so a shipped (or already cancelled) order can be cancelled. Check the allowed states instead: <code>if self.state not in (\"new\", \"paid\")</code>."}]});
MORE({id:"lld.adapter",mcq:[
{k:"out",code:R`class OldThermo:
    def get_f(self): return 212

class CelsiusAdapter:
    def __init__(self, old): self.old = old
    def read(self): return round((self.old.get_f() - 32) * 5 / 9, 1)

class NewThermo:
    def read(self): return 21.5

sensors = [NewThermo(), CelsiusAdapter(OldThermo())]
print([s.read() for s in sensors])`,a:"[21.5, 100.0]",why:"The adapter gives the old sensor the <code>read()</code> interface the code expects, converting units on the way, so both work in the same loop."},
{k:"out",code:R`class Inventory:
    def reserve(self, sku): return sku != "gone"
class Payments:
    def charge(self, cents): return cents > 0
class Shipping:
    def book(self, sku): return "TRK-" + sku
class OrderFacade:
    def __init__(self): self.inv, self.pay, self.ship = Inventory(), Payments(), Shipping()
    def place(self, sku, cents):
        if not self.inv.reserve(sku) or not self.pay.charge(cents): return "failed"
        return self.ship.book(sku)
f = OrderFacade(); print(f.place("A1", 500), f.place("gone", 500), f.place("B2", 0))`,a:"TRK-A1 failed failed",why:"One facade method coordinates three subsystems. The second order fails at inventory and the third at payment; callers only see <code>place</code>."},
{k:"val",q:"What is <code>answer</code> (total cents of the successful payments)?",code:R`ADAPT = {
    "alpha": lambda r: (r["status"] == "ok", r["amount"] * 100),
    "beta": lambda r: (r[0] == 1, r[1]),
}
responses = [("alpha", {"status": "ok", "amount": 12}), ("beta", (0, 450)), ("beta", (1, 300))]
answer = sum(cents for ok, cents in (ADAPT[p](r) for p, r in responses) if ok)`,a:"1500",ev:"answer",why:"Each provider's adapter turns its response into <code>(ok, cents)</code>: alpha succeeds with 1200, the first beta fails, the second succeeds with 300."},
{k:"val",q:"What does <code>r.shout() + \" \" + r.title()</code> evaluate to?",code:R`class Rename:
    def __init__(self, obj, **names):
        self._obj, self._names = obj, names
    def __getattr__(self, name):
        return getattr(self._obj, self._names.get(name, name))

r = Rename("hello", shout="upper")`,a:["HELLO Hello"],ev:"r.shout() + ' ' + r.title()",why:"<code>shout</code> is renamed to the string's <code>upper</code>; <code>title</code> isn't in the mapping, so it passes straight through. A generic adapter in four lines."}]});
MORE({id:"lld.command",mcq:[
{k:"out",code:R`text, undo, redo = [], [], []
def do(ch):
    text.append(ch); undo.append(ch); redo.clear()
def undo_():
    if undo: redo.append(undo.pop()); text.pop()
def redo_():
    if redo: ch = redo.pop(); text.append(ch); undo.append(ch)

do("a"); do("b"); do("c")
undo_(); undo_(); redo_(); do("x")
print("".join(text), len(redo))`,a:"abx 0",why:"After two undos the text is \"a\" and redo holds c and b. Redo brings back b. Typing x is a new command, so the redo stack (still holding c) is cleared."},
{k:"out",code:R`class Handler:
    def __init__(self, name, limit, nxt=None):
        self.name, self.limit, self.nxt = name, limit, nxt
    def handle(self, amount):
        if amount <= self.limit: return self.name
        return self.nxt.handle(amount) if self.nxt else "nobody"

chain = Handler("clerk", 100, Handler("manager", 1000, Handler("director", 10000)))
print([chain.handle(a) for a in [50, 100, 101, 5000, 20000]])`,a:"['clerk', 'clerk', 'manager', 'director', 'nobody']",why:"Each handler approves what's within its limit and passes the rest on. 20000 falls off the end of the chain, so the chain needs a default answer."},
{k:"val",q:"How many 20-notes does <code>dispense(180)</code> give?",code:R`def dispense(amount, notes=(50, 20, 10)):
    out = {}
    for n in notes:          # each note size is one link in the chain
        out[n], amount = divmod(amount, n)
    return out, amount`,a:"1",ev:"dispense(180)[0][20]",why:"The 50s take 150 (3 notes), leaving 30; the 20s take one, leaving 10; the 10s take the rest. Each link handles what it can and passes the remainder on."},
{k:"pick",q:"Undo should put back the volume from before <code>execute</code>. Which line is the bug?",code:R`class SetVolume:
    def __init__(self, player, level):
        self.player, self.level = player, level
    def execute(self):
        self.player.volume = self.level
    def undo(self):
        self.player.volume = 0`,o:["line 3","line 5","line 7"],a:2,why:"Line 7 always sets 0. <code>execute</code> should first save <code>self.prev = self.player.volume</code>, and <code>undo</code> should restore <code>self.prev</code>."}]});
MORE({id:"lld.approach",
hook:{s:`<p>"Design a library system." You start typing classes straight away. Thirty minutes later the interviewer asks how reservations work and whether fines differ for students. Nothing in your code fits; you've half-built five classes and none of them runs end to end.</p>`,
 q:`What order of steps gets you from a vague prompt to a small, working, extendable design inside 45 minutes?`,
 a:`a repeatable process for any LLD interview: clarify and cut the scope, list use cases, find classes in the nouns and methods in the verbs, sketch the relationships, walk a key flow, code the core, then extend when the interviewer adds a requirement.`},
mcq:[["What should you do first when given \"Design a parking lot\"?",["Write the ParkingLot class and let the others follow from it","Ask questions and agree what's in scope and what isn't","List the nouns and turn each of them into a class","Pick the design patterns that fit and build around them"],1,"Which vehicles, how many floors, how is it paid? A few minutes of questions decide everything after them. Say the scope back to the interviewer and note what you're skipping."],
 ["In \"a member borrows a book copy and pays a fine\", which are good candidate classes?",["BorrowAction, PayAction","Member, BookCopy, Fine","LibraryManager, Helper","MemberName, FineAmount"],1,"Nouns suggest classes (Member, BookCopy, Fine); verbs suggest methods (<code>borrow</code>, <code>pay</code>). A name or an amount is an attribute, and a manager or a helper isn't in the sentence at all."],
 ["Near the end the interviewer adds \"tasks can repeat every week\". What's the best response?",["Start again with a design that has repeating tasks built in","Name the one part that changes and extend only that part","Say that it's out of scope, as the design is already agreed","Add a repeat flag and check it in each of the methods"],1,"Extension requests test whether your design is open for change. Name the smallest change (a recurring kind of task, or a new strategy), explain why the rest stays as it is, then make it."],
 ["Ten minutes left, and your core flow doesn't run yet. What's the priority?",["Finish the class diagram, so that the design is complete","Get one flow to run from start to end, then say what's missing","Add empty classes and methods for all the missing features","Explain the rest of the code in words and stop typing"],1,"Working core code beats a perfect but unfinished design. For a parking lot that's one run of park → pay → leave. Describe the remaining pieces out loud."]],
sum:`<p>A calm, visible process wins LLD interviews: <b>clarify</b> requirements and agree the scope; list the <b>use cases</b>; pick <b>classes</b> from the nouns and <b>methods</b> from the verbs; sketch <b>relationships</b> and ownership; walk through one or two <b>key flows</b>; then <b>code the core</b> so it runs. Keep talking through trade-offs as you go.</p><p>Spend the first 5–10 minutes on requirements and the model, keep the scope small and say what you're leaving out, and keep classes focused so that the inevitable "now add X" lands in one new class or strategy rather than a rewrite.</p>`,
gl:[["functional requirement","Something the system must do (park a car, issue a ticket)."],["non-functional requirement","A quality it must have (thread-safe, fast lookups, extensible)."],["use case","One goal an actor achieves with the system, like \"member borrows a book\"."],["entity","A core noun in the domain that becomes a class."],["key flow","A main path through the system, walked step by step to check the design."],["scope","What you agreed to build, and what you're explicitly leaving out."]],
exr:"xc12",
vbest:{y:"OhCp6ppX6bg",t:"How I Mastered Low Level Design Interviews",c:"Ashish Pratap Singh",m:"8:41"},
vmore:[["How to Master Low-Level Design Interviews in 2026", "https://www.youtube.com/watch?v=4F0NhOlkUys", "his updated roadmap (10 min)"],
 ["AlgoMaster: low-level design", "https://algomaster.io/learn/lld", "written chapters on OOP, patterns and classic problems"],
 ["awesome-low-level-design", "https://github.com/ashishps1/awesome-low-level-design", "a curated list of LLD resources and solutions"]]});

MORE({id:"lld.concurrency",
hook:{s:`<p>The concert has one ticket left. Two fans press "Buy" in the same millisecond. Both requests check <code>if seat.free:</code>, both see True, both mark the seat sold and both cards are charged. Support now has to refund one of two angry people.</p>`,
 q:`How do you make "check, then change" safe when two threads or servers do it at the same time?`,
 a:`how races happen and how to stop them. You'll learn to spot check-then-act bugs, protect shared state with a lock (and keep the locked part small), avoid deadlock with a fixed lock order, and use optimistic versioning or the database when a local lock isn't enough.`},
mcq:[["Two threads run <code>if key not in cache: cache[key] = build()</code>. What can go wrong?",["Nothing: each dict operation is atomic, so the line is safe","Both threads see the key missing, and <code>build()</code> runs twice","The second thread finds the key taken and gets a KeyError","Nothing: only one thread can run Python code at a time"],1,"Each step is atomic, but the check and the act together aren't: another thread can run between them. If <code>build()</code> has side effects, such as charging a card, that's a real bug. Hold a lock around both, or use one atomic operation."],
 ["Thread 1 locks A then B; thread 2 locks B then A. What can happen?",["A race: both hold both locks and overwrite each other's work","A deadlock: each holds one lock and waits for the other","A swap: Python makes both of them take A first","Nothing: locks can safely be taken in any order"],1,"Thread 1 holds A and wants B, thread 2 holds B and wants A, so both wait forever. The classic fix is a global lock order: take locks in the same order everywhere (for example by account id)."],
 ["When is optimistic locking (read a version, write only if it hasn't changed, retry otherwise) a good choice?",["When two writers rarely change the same data","When many writers change the same data all the time","When a failed write can't be tried again","When the writers have to be served in the order they came"],0,"Nobody holds a lock while a user thinks, so readers and other writers aren't blocked. That pays off when collisions are rare; under heavy contention retries pile up and pessimistic locks win."],
 ["Your service runs on 5 servers. Why isn't a <code>threading.Lock</code> around \"book seat\" enough?",["It's too slow when five servers wait for it at once","It only stops other threads in the same process","It covers the check of the seat, but not the write","Two servers that both take it end up in a deadlock"],1,"Each process has its own lock object, so requests on the other servers ignore it. Across processes, use the shared data store: a unique constraint, a row lock (<code>SELECT … FOR UPDATE</code>), a conditional update with a version, or a distributed lock."]],
sum:`<p>The classic concurrency bug is <b>check-then-act</b>: two workers check the same condition, both see it true, and both act. Make the check and the change one indivisible step: a <b>lock</b> around both (keep the critical section small, never do slow I/O inside), an <b>atomic</b> operation, or a database guarantee.</p><p>With several locks, take them in a <b>fixed global order</b> to avoid deadlock. When conflicts are rare, <b>optimistic</b> concurrency (read a version, write only if unchanged, retry) avoids blocking. Bookings usually combine these with a <b>hold that expires</b>: reserve the seat for a few minutes, then confirm with payment or release it.</p>`,
gl:[["race condition","A bug whose outcome depends on the timing of concurrent operations."],["critical section","Code that must run by one worker at a time."],["lock (mutex)","An object only one thread can hold, used to protect a critical section."],["deadlock","Two or more workers each waiting forever for a lock another holds."],["optimistic locking","Read a version number; write only if it's unchanged, otherwise retry."],["pessimistic locking","Take a lock before reading so nobody else can change the data meanwhile."],["compare-and-set (CAS)","An atomic \"write this only if the current value is still that\"."]],
exr:"xc13",
vbest:{y:"d8rmosXttTE",t:"Concurrency in Low-level Design Interviews w/ Staff Engineer",c:"Hello Interview",m:"22:31"},
vmore:[["Concurrency: introduction", "https://www.hellointerview.com/learn/low-level-design/concurrency/intro", "their written guide to concurrency in LLD interviews"],
 ["Concurrency: correctness", "https://www.hellointerview.com/learn/low-level-design/concurrency/correctness", "races, locks and atomic operations, with examples"],
 ["Concurrency: scarcity", "https://www.hellointerview.com/learn/low-level-design/concurrency/scarcity", "limited resources like seats and tickets"]]});

MORE({id:"lld.parking",
hook:{s:`<p>A mall's garage app sends drivers to floor 3 when floor 1 has space, lets motorbikes take the big van spots, needs a different price on weekends, and once gave the last free spot to two cars arriving at different gates at the same moment.</p>`,
 q:`Which classes, rules and data structures make a parking lot assign spots well, charge correctly and change prices without rewrites?`,
 a:`how to design the classic parking lot: lots, floors, spots, vehicles and tickets; assigning the smallest spot that fits; computing fees with a pricing strategy; and what to say about floors, EV chargers, buses and two cars arriving at once.`},
mcq:[["A medium car arrives. Free spots: a small one, a medium one and a large one. With \"smallest spot that fits\", where does it go?",["The small spot","The medium spot","The large spot","Any spot"],1,"A small spot doesn't fit. Medium is the smallest that does, which keeps large spots free for vehicles that need them."],
 ["Weekend prices differ from weekday prices. Where should the fee logic live?",["In <code>ParkingLot.leave</code>, as an if/else on the day","In a pricing strategy that's handed to the lot","In the Vehicle class, as a price for each type","In the Ticket, as a price that's fixed on entry"],1,"Pricing changes for business reasons, separately from spot assignment. With a strategy (an object or a function), prices change without editing the lot, and you can test them on their own."],
 ["What's the main job of a Ticket?",["Choosing a free spot that fits the vehicle's size","Linking a vehicle to its spot and its entry time","Keeping a list of all the spots that are still free","Working out the fee from the length of the stay"],1,"The ticket is the record of one stay: which vehicle, which spot, when it entered. With it, the exit can free the spot, and the pricing strategy can work out the fee."],
 ["With 10,000 spots, scanning the list for a free one on every arrival is slow. What's better?",["Sorting the spots by size once and scanning from there","Keeping a set or heap of the free spots for each size","Trying random spots until one is free and the right size","Remembering the last spot used and scanning on from it"],1,"Updated on every park and leave, an index of free spots per size gives the answer at once. With a min-heap you get the lowest-numbered free spot in O(log n). The other ideas still search for a long time when the lot is almost full."]],
sum:`<p>A clean parking-lot design splits responsibilities: the <b>lot</b> holds floors and issues tickets; a <b>spot</b> has a size and maybe an occupant; a <b>vehicle</b> has a size; a <b>ticket</b> records which vehicle is in which spot since when. Assignment picks the <b>smallest free spot that fits</b> (S ≤ M ≤ L), with a tie-break such as the lowest id.</p><p>Fees come from a <b>pricing strategy</b> (hourly with a minimum, a grace period, a daily cap) so they can change independently. Keep an index of free spots per size for speed, and make "find a spot and take it" one atomic step so two gates can't take the same spot. Extensions (EV charging, reservations, multi-spot buses) should be new classes or strategies.</p>`,
gl:[["spot size","The category of a spot (S, M, L) that decides which vehicles fit."],["smallest fit","Assigning the smallest free spot a vehicle fits, to save larger spots."],["ticket","The record of one stay: vehicle, spot and entry time."],["pricing strategy","A swappable rule that turns a stay into a fee."],["grace period","Free minutes at the start of a stay."],["daily cap","The most a stay can cost per 24 hours."],["free-spot index","A set or heap of free spots per size for fast assignment."]],
exr:"xc14",
vbest:{y:"NtMvNh0WFVM",t:"Amazon System Design Interview: Design Parking Garage",c:"Aced (formerly Exponent)",m:"29:59"}});

MORE({id:"lld.library",
hook:{s:`<p>A library app keeps one record per book: "Dune, status: borrowed". The library owns three copies of Dune, so when one is out the app tells everyone it's unavailable. Members who ask to reserve it are put in a list nobody processes, and the fine is calculated differently on every screen.</p>`,
 q:`How do you model titles, physical copies, loans, fines and waiting lists so each rule lives in one place?`,
 a:`how to design a library system: separating a title from its copies, modelling loans with limits, due dates and fines, keeping a FIFO waiting list per title, and searching titles with an index.`},
mcq:[["The library owns 3 copies of \"Dune\". How many Book (title) objects and BookCopy objects should exist?",["3 and 3","1 and 3","1 and 1","3 and 1"],1,"The title's details (author, ISBN) exist once; each physical copy, with its own barcode and status, is a separate object."],
 ["Several members are waiting for the same title. What structure keeps the order fair?",["A set","A FIFO queue per title","A stack per member","A sorted list of member names"],1,"First come, first served: append to the back, take from the front (<code>collections.deque</code>)."],
 ["Students and staff have different loan limits and fine rates. How should those rules be modelled?",["As if/elif checks on the type in each method","As a policy object for each member type","As constants at the top of the module","As two subclasses of BookCopy, one per type"],1,"Limits and fines are rules that vary and change. The library asks the member's policy object (a strategy), so the borrowing code is the same for everyone."],
 ["Searching titles by words must be fast for 100,000 books. What helps most?",["A dict from each full title to its book id","An index from each word to the books that contain it","A list of all titles in alphabetical order","A cache that keeps the results of the latest searches"],1,"That's an inverted index: one lookup gives every book with a word, and a multi-word search intersects the sets. A sorted list of titles only helps with how a title begins."]],
sum:`<p>The key move in a library design is to separate the <b>title</b> (author, ISBN, metadata) from each physical <b>copy</b> (barcode, status). Members borrow copies; search and reservations work on titles. A <b>loan</b> links a member, a copy and dates, so the due date and fine come from one place.</p><p>Rules such as loan limits, loan length and fines are <b>policies</b> that can vary by member type. Reservations are a <b>FIFO queue per title</b>; when a copy comes back it goes to the first person waiting (often held for a few days), otherwise back to the shelf. An <b>inverted index</b> from words to book ids makes search fast.</p>`,
gl:[["title (Book)","The book as a work: title, author, ISBN. One per edition."],["copy (BookCopy)","One physical item with its own barcode and status."],["loan","A record linking a member, a copy, the borrow day and the due day."],["hold (reservation)","A member's place in the queue for a title."],["fine policy","The rule that turns days late into an amount, often with a cap."],["inverted index","A map from each word to the items containing it."]],
exr:"xc15",
vbest:{y:"4F0NhOlkUys",t:"How to Master Low-Level Design Interviews in 2026",c:"Ashish Pratap Singh",m:"10:05"},
vmore:[["AlgoMaster: Design a Library Management System", "https://algomaster.io/learn/lld/design-library-management-system", "the written walkthrough of exactly this problem: requirements, classes and code"],
 ["awesome-low-level-design", "https://github.com/ashishps1/awesome-low-level-design", "more LLD problems with solutions"]]});

MORE({id:"lld.vending",
hook:{s:`<p>You put a 1-euro coin into a vending machine for 65-cent crisps. It can't make 35 cents in change, so it keeps your coin and gives you nothing. Another day, the display says "sold out" but the machine takes your money anyway, and a technician finds the coin count and the stock count don't match the sales log.</p>`,
 q:`How do you design a machine that behaves correctly in every state and never loses money or stock when something fails halfway?`,
 a:`how to design a vending machine: states and events, giving change from a limited coin box, checking everything before changing anything (all or nothing), and keeping stock and cash consistent.`},
mcq:[["The user inserts 50 cents and presses Cancel. What should happen?",["The 50 cents stay as credit for the next customer","The coins come back and the machine is idle again","The coins come back, but the machine waits for a product","The machine asks for a product, as money is already in"],1,"Before anything is dispensed, the customer can always get their money back. Cancel is just another event with its own transition."],
 ["Price 70, paid 100, and the machine can't make 30 in change. What's correct?",["Dispense the item and show that 30 is still owed","Refuse the sale and let the customer cancel or pay exactly","Dispense the item and give back as much change as there is","Take the 100 and wait until enough coins have come in"],1,"Check that change can be made before dispensing. If it can't, the sale fails cleanly and no money or stock moves."],
 ["Which pattern fits \"the same button does different things depending on whether money is inserted\"?",["Observer","State","Adapter","Builder"],1,"Behaviour depends on the current state (idle, has money, dispensing), and events move between states: the State pattern, or a transition table."],
 ["The box holds one 25 and three 10s, and the change due is 30. What does largest-coin-first (greedy) do?",["It takes three 10s, because they make exactly 30","It takes the 25 and fails, because 5 can't be made","It takes the 25, puts it back and then takes three 10s","It takes the 25 and one 10, and gives 5 too much"],1,"Three 10s would work, but greedy never takes a choice back. Real machines either try other combinations or refuse the sale. Either way, the machine hands out nothing until it's certain that the change can be paid."]],
sum:`<p>A vending machine is a <b>state machine</b>: idle → has money → (select) → dispense → idle, with cancel returning the inserted coins at any point before dispensing. Each event is checked against the current state, and anything invalid is refused.</p><p>The important rule is <b>all or nothing</b>: check the product exists, is in stock, is paid for and that <b>change can be made</b> from the limited coin box before touching stock or cash. Work on a copy of the coin box and commit it only on success. Keep inventory and cash in separate classes, and add admin actions (restock, collect cash) as separate operations.</p>`,
gl:[["state","Where the machine is in a sale: idle, has money, dispensing."],["event","An action such as inserting a coin, selecting or cancelling."],["coin box","The coins the machine holds and can give as change."],["greedy change","Giving the largest coins first; can fail when coins run short."],["all or nothing","Check every condition first, then make all the changes, so a failure changes nothing."],["refund","Returning the inserted coins when a sale can't complete."]],
exr:"xc16",
vbest:{y:"D0kDMUgo27c",t:"System Design Mock Interview: Design a Vending Machine",c:"Aced (formerly Exponent)",m:"18:44"}});

// Test yourself: output and code-reading questions.
MORE({id:"lld.approach",mcq:[
{k:"out",code:R`cases = [("driver", "park", "car"), ("driver", "pay", "ticket"), ("attendant", "open", "gate")]
entities = sorted({a for a, _, _ in cases} | {t for _, _, t in cases})
methods = {}
for actor, verb, thing in cases:
    methods.setdefault(actor, []).append(verb + "_" + thing)
print(entities)
print(methods["driver"])`,a:"['attendant', 'car', 'driver', 'gate', 'ticket']\n['park_car', 'pay_ticket']",why:"Nouns (actors and things) become candidate classes; verbs become methods on the actor. A quick, mechanical first draft of the model."},
{k:"out",code:R`class Task:
    def __init__(self, title, due): self.title, self.due = title, due
    def next(self): return None

class Recurring(Task):
    def __init__(self, title, due, every):
        super().__init__(title, due); self.every = every
    def next(self): return Recurring(self.title, self.due + self.every, self.every)

done = [Task("tax", 5), Recurring("gym", 1, 7)]
print([(t.title, t.due) for t in (d.next() for d in done) if t])`,a:"[('gym', 8)]",why:"The new requirement (\"tasks can repeat\") landed in one new subclass. Existing code that asks <code>next()</code> works unchanged: a plain task has no next one."},
{k:"val",q:"What is <code>answer</code> (minutes for coding the core, and the minute coding starts)?",code:R`plan = [("clarify", 5), ("entities", 5), ("classes", 10), ("code core", 20), ("extend", 5)]
core = dict(plan)["code core"]
start = sum(m for step, m in plan[:3])
answer = (core, start)`,a:["(20, 20)","20, 20"],ev:"answer",why:"About 20 minutes of modelling first, then 20 minutes of code for the core flow, leaving time to extend. Coding starts at minute 5 + 5 + 10 = 20."},
{k:"pick",q:"Reviewing your own design, which method belongs in another class?",code:R`class ParkingLot:
    def __init__(self, spots): self.spots = spots
    def park(self, car): ...
    def leave(self, car): ...
    def send_marketing_email(self, car): ...`,o:["line 2","line 3","line 4","line 5"],a:3,why:"Parking and leaving are the lot's job; marketing emails change for completely different reasons. Move them to a notification service (single responsibility)."}]});
MORE({id:"lld.concurrency",mcq:[
{k:"out",code:R`def replay(schedule):
    counter, copy, step = 0, {}, {}
    for t in schedule:
        if step.get(t, "R") == "R":
            copy[t] = counter; step[t] = "W"
        else:
            counter = copy[t] + 1; step[t] = "R"
    return counter

print(replay("AABB"), replay("ABAB"), replay("ABBA"))`,a:"2 1 1",why:"<code>counter += 1</code> is a read then a write. Run one after the other (AABB) you get 2; whenever both threads read before either writes, one increment is lost and you get 1."},
{k:"out",code:R`store = {"qty": (5, 0)}               # (value, version)
def try_write(new, expected):
    val, ver = store["qty"]
    if ver != expected: return False
    store["qty"] = (new, ver + 1); return True

a_val, a_ver = store["qty"]            # both users read first
b_val, b_ver = store["qty"]
r1 = try_write(a_val - 2, a_ver)
r2 = try_write(b_val - 1, b_ver)
print(r1, r2, store["qty"])`,a:"True False (3, 1)",why:"The first write succeeds and bumps the version to 1. The second write still expects version 0, so it's rejected instead of overwriting (a lost update). That user must re-read and retry."},
{k:"val",q:"What is <code>answer</code>?",code:R`import threading
lock = threading.Lock()
seats = {"7A": None}

def book(seat, user):
    with lock:
        if seats[seat] is None:
            seats[seat] = user
            return True
        return False

answer = [book("7A", "ana"), book("7A", "bo"), seats["7A"]]`,a:["[True, False, 'ana']","True, False, ana"],ev:"answer",why:"The check and the write happen together inside the lock, so only the first booking succeeds; the second sees the seat taken."},
{k:"pick",q:"<code>transfer(x, y, 5)</code> and <code>transfer(y, x, 3)</code> run at the same time and both freeze. What's the fix?",code:R`def transfer(a, b, amount):
    with a.lock:
        with b.lock:
            a.balance -= amount
            b.balance += amount`,o:["Lock only the account that the money is taken from","Lock the account with the smaller id first in every call","Wait a short random time between taking the two locks","Give <code>transfer</code> a third lock, taken after these two"],a:1,why:"Each call holds its first lock and waits for the other's: a deadlock. The same order in every call makes the cycle impossible. Locking only one account would end the freeze, but then two transfers can change the other balance at the same time, and the balances end up wrong."}]});
MORE({id:"lld.parking",mcq:[
{k:"out",code:R`RANK = {"S": 0, "M": 1, "L": 2}
spots = {"A1": "S", "A2": "L", "B1": "M", "B2": "M"}
taken = {"B1"}
def assign(size):
    free = [s for s in spots if s not in taken and RANK[spots[s]] >= RANK[size]]
    spot = min(free, key=lambda s: (RANK[spots[s]], s)) if free else None
    if spot: taken.add(spot)
    return spot
print(assign("M"), assign("M"), assign("S"), assign("L"))`,a:"B2 A2 A1 None",why:"The first car gets the only free medium (B2). The second medium car gets the large spot. The small car takes A1, and a large vehicle finds nothing left."},
{k:"out",code:R`import math
def hourly(rate): return lambda mins: rate * max(1, math.ceil(mins / 60))
def flat(amount): return lambda mins: amount

class Lot:
    def __init__(self, pricing): self.pricing = pricing
    def fee(self, mins): return self.pricing(mins)

weekday, weekend = Lot(hourly(2)), Lot(flat(5))
print(weekday.fee(30), weekday.fee(61), weekend.fee(300))`,a:"2 4 5",why:"Hourly charges per started hour with a 1-hour minimum (30 min → 2, 61 min → 2 hours → 4). The weekend lot uses a flat strategy. The Lot class is the same for both."},
{k:"val",q:"What is <code>answer</code> (free spots per floor)?",code:R`spots = [(1, "S", True), (1, "M", False), (2, "L", False), (2, "L", False), (3, "S", True)]
free = {}
for floor, size, occupied in spots:
    free[floor] = free.get(floor, 0) + (not occupied)
answer = free`,a:["{1: 1, 2: 2, 3: 0}"],ev:"answer",why:"<code>not occupied</code> is True (1) for a free spot and False (0) otherwise, so floor 3 still gets an entry with 0, which the entrance display needs."},
{k:"pick",q:"Two gates call <code>park</code> at the same moment and both get the same spot. Where can the other gate's call slip in?",code:R`def park(self, plate):
    spot = self.find_free_spot()
    # ...
    self.taken[spot] = plate
    return spot`,o:["Between line 2 and line 4, before the spot is marked","Between line 4 and line 5, before the spot is returned","Before line 2, while no spot has been chosen yet","Nowhere, because Python finishes one call before the next"],a:0,why:"Both gates find the same free spot before either has marked it: find and take is check-then-act, and Python can switch threads between two lines. Hold a lock around lines 2–4 (or take the spot atomically, e.g. pop it from a free set inside the lock)."}]});
MORE({id:"lld.library",mcq:[
{k:"out",code:R`def fine(borrowed, returned, loan_days=14, per_day=1, cap=20):
    late = max(0, returned - (borrowed + loan_days))
    return min(cap, late * per_day)

print(fine(1, 10), fine(1, 20), fine(1, 60))`,a:"0 5 20",why:"The book is due on day 15. Day 10 is on time; day 20 is 5 days late; day 60 would be 45 but the cap limits it to 20."},
{k:"out",code:R`from collections import deque
waiting, copies, log = deque(), 1, []
for event, who in [("borrow", "ana"), ("borrow", "bo"), ("borrow", "cy"), ("return", "ana"), ("return", "bo")]:
    if event == "borrow":
        if copies: copies -= 1; log.append(who + ":ok")
        else: waiting.append(who); log.append(who + ":wait")
    else:
        if waiting: log.append("->" + waiting.popleft())
        else: copies += 1
print(log, copies)`,a:"['ana:ok', 'bo:wait', 'cy:wait', '->bo', '->cy'] 0",why:"With one copy, later borrowers queue. Each return hands the copy to the front of the queue (FIFO) instead of putting it on the shelf, so copies stays 0."},
{k:"val",q:"What is <code>answer</code>?",code:R`import re
books = {1: "The Hobbit", 2: "The Lord of the Rings", 3: "Rings of Power"}
index = {}
for bid, title in books.items():
    for w in re.findall(r"[a-z]+", title.lower()):
        index.setdefault(w, set()).add(bid)
answer = sorted(index["the"] & index["rings"])`,a:"[2]",ev:"answer",why:"\"the\" is in books 1 and 2, \"rings\" in 2 and 3. Intersecting the two sets answers a two-word search: only book 2 has both."},
{k:"pick",q:"The library owns three copies of each title. What's wrong with this class?",code:R`class Book:
    def __init__(self, isbn, title):
        self.isbn, self.title = isbn, title
        self.available = True
        self.due_day = None`,o:["<code>isbn</code> has to be different for each of the copies","<code>available</code> and <code>due_day</code> belong to each copy","<code>title</code> should be stored with each of the copies","<code>due_day</code> has to start as a date, not as None"],a:1,why:"With status on the title, one loan makes all three copies look borrowed. Keep what the copies share (ISBN, title) on Book, and each copy's status on BookCopy."}]});
MORE({id:"lld.vending",mcq:[
{k:"out",code:R`def make_change(box, amount):
    used = {}
    for coin in sorted(box, reverse=True):
        n = min(box[coin], amount // coin)
        if n: used[coin] = n; amount -= n * coin
    return used if amount == 0 else None

print(make_change({25: 2, 10: 1, 5: 3}, 40), make_change({25: 1, 10: 3}, 30))`,a:"{25: 1, 10: 1, 5: 1} None",why:"40 = 25 + 10 + 5. For 30, greedy takes the 25 and then can't make 5 (there are no 5s), so it fails although 10 + 10 + 10 would have worked."},
{k:"out",code:R`T = {("idle", "coin"): "has_money", ("has_money", "coin"): "has_money",
     ("has_money", "select"): "idle", ("has_money", "cancel"): "idle"}
state, out = "idle", []
for e in ["select", "coin", "coin", "select", "cancel"]:
    nxt = T.get((state, e))
    out.append(nxt or "refused")
    state = nxt or state
print(out)`,a:"['refused', 'has_money', 'has_money', 'idle', 'refused']",why:"Selecting with no money is refused; after a sale the machine is idle again, so a cancel then has nothing to cancel."},
{k:"val",q:"What is <code>answer</code> (stock left, sales made, the last result)?",code:R`stock, sales = {"chips": 2}, []
def buy(item, paid, price, can_change):
    if stock.get(item, 0) == 0 or paid < price or not can_change:
        return ("refund", paid)
    stock[item] -= 1
    sales.append(item)
    return ("ok", paid - price)

results = [buy("chips", p, 65, c) for p, c in [(100, True), (50, True), (100, False), (100, True), (100, True)]]
answer = (stock["chips"], len(sales), results[-1])`,a:["(0, 2, ('refund', 100))","0, 2, (refund, 100)"],ev:"answer",why:"Two purchases succeed. Too little money and no change both refund without touching stock, and the last one finds the item sold out."},
{k:"pick",q:"When change can't be made, the machine still loses an item. Which line is in the wrong place?",code:R`def select(self, code):
    price = self.prices[code]
    if self.balance < price: return "insufficient"
    self.stock[code] -= 1
    change = self.make_change(self.balance - price)
    if change is None: return "no change"
    self.balance = 0
    return change`,o:["line 2","line 3","line 4","line 6"],a:2,why:"Line 4 changes the stock before the last check. Check everything (price, change) first, and only then take the item and the money: all or nothing."}]});
MORE({id:"lld.locker",
hook:{s:`<p>A courier drops a shoebox at a parcel station and the system puts it in the only large locker. Ten minutes later a TV arrives and there's nowhere to put it. That week, someone also opens a stranger's locker by trying 4-digit codes until one works, and a parcel nobody collected has blocked a locker for a month.</p>`,
 q:`How should a locker station choose lockers, issue pickup codes nobody can guess or reuse, and clear parcels nobody collects?`,
 a:`how to design a parcel locker system: picking the smallest free locker that fits, issuing one-time pickup codes from a secure random source, limiting wrong attempts, and expiring parcels that aren't collected in time.`},
mcq:[["Free lockers: S2, M1, L3. A medium parcel arrives. Which locker should it get?",["S2","M1","L3","Whichever was freed most recently"],1,"S2 is too small. M1 is the smallest that fits, which keeps L3 free for a big parcel."],
 ["Why generate pickup codes with Python's <code>secrets</code> module instead of <code>random</code>?",["<code>random</code> gives some numbers more often than others","Later values of <code>random</code> can be worked out from earlier ones","<code>secrets</code> makes sure that no code is given out twice","<code>secrets</code> encrypts the code, so only the customer can read it"],1,"<code>random</code> is fine for games and simulations, but not for anything an attacker would like to guess. <code>secrets</code> uses the operating system's secure generator: take <code>secrets.randbelow</code> or <code>secrets.token_hex</code>. You still have to check that a new code isn't in use already."],
 ["Someone is trying code after code on one station. What's the best defence?",["Codes without easy patterns such as 1234 or 1111","A lockout after a few wrong attempts, and longer codes","A new code for the parcel after each wrong attempt","A message to the customer about each wrong attempt"],1,"A 4-digit code has only 10,000 options, so unlimited tries will find one. A limit on attempts makes guessing impractical. Changing the code each time doesn't: every guess keeps the same chance, and the customer's code stops working."],
 ["A customer has just opened their locker with a code. What must happen to that code?",["It stays valid so they can open the locker again","It's invalidated, so it can never open a locker again","It's emailed to the next customer","It becomes the locker's new default code"],1,"One-time codes are deleted on use. Otherwise the same code would open the locker for the next parcel."]],
sum:`<p>A locker station is a set of <b>lockers</b> with sizes. On drop-off it picks the <b>smallest free locker that fits</b> (lowest id among equals), stores the parcel and creates a <b>one-time pickup code</b> linked to that locker and a deadline. On pickup, a valid, unexpired code opens the locker, frees it and is deleted.</p><p>Codes must be unguessable: use a <b>secure random</b> source (<code>secrets</code>), make them long enough, and <b>limit wrong attempts</b>. Parcels not collected in time are found by an <b>expiry sweep</b> and returned. A network of stations adds one more choice: the nearest station with a fitting locker.</p>`,
gl:[["best fit","Giving a parcel the smallest free locker it fits in."],["pickup code","A one-time secret that opens one locker."],["one-time code","A code that's deleted as soon as it's used."],["CSPRNG","A cryptographically secure random generator, like Python's <code>secrets</code>."],["rate limiting","Refusing or slowing attempts after too many failures."],["expiry sweep","A periodic job that finds and returns uncollected parcels."]],
exr:"xc17",
vbest:{y:"s6nGkoGJhXk",t:"Low-Level Design Interview: Design Amazon Locker w/ a Ex-Meta Staff Engineer",c:"Hello Interview",m:"50:56"},
vmore:[["Amazon Locker: problem breakdown", "https://www.hellointerview.com/learn/low-level-design/problem-breakdowns/amazon-locker", "their written walkthrough of the same problem"]]});

MORE({id:"lld.elevator",
hook:{s:`<p>An office lift serves requests in the order the buttons were pressed. Someone on floor 2 presses, then someone on 9, then someone on 3. The car goes 2 → 9 → 3, sailing past floor 3 on the way up. At 9 a.m. the lobby queue grows while a second car sits idle on the top floor.</p>`,
 q:`How does an elevator pick its next floor, and how does a building with several cars decide which one answers a call?`,
 a:`how to design an elevator system: modelling cars, hall calls and car calls, keeping each car's state explicit, serving stops in SCAN or LOOK order, and choosing which car answers a call with a swappable dispatch strategy.`},
mcq:[["A car is at floor 3 going up. Requests: 1, 4, 7. In SCAN/LOOK order, which floors does it visit?",["1, 4, 7","4, 7, 1","7, 4, 1","4, 1, 7"],1,"Keep going in the current direction, stopping at every request on the way (4, 7), then turn around for the rest (1)."],
 ["What's the difference between a hall call and a car call?",["A hall call comes from the lobby; a car call from any other floor","A hall call is made on a floor; a car call is made inside a car","A hall call names a destination; a car call names a direction","A hall call is served at once; a car call waits for the next trip"],1,"A hall call gives a direction, and the dispatcher picks a car for it. A car call gives a destination and goes straight onto that car's stop list."],
 ["How does LOOK differ from SCAN?",["LOOK serves requests as they arrive; SCAN sorts them by floor","LOOK turns at the last request; SCAN goes on to the end","LOOK turns for each new request; SCAN finishes its direction","LOOK stops only on the way up; SCAN stops in both directions"],1,"LOOK avoids the empty trip to the top or bottom floor, which is why real controllers behave like it."],
 ["The building wants a different car-selection rule in the morning rush. Where should that rule live?",["In each Elevator, as an if statement on the time of day","In a dispatch strategy object that the controller can swap","In the Floor class, which knows where people are waiting","In a subclass of Elevator that's used in the morning"],1,"Dispatch policy changes independently from how a car moves. A strategy, an object with one method such as <code>choose(cars, call)</code>, keeps it swappable and testable on its own."]],
sum:`<p>An elevator system has <b>cars</b> (current floor, direction, state such as idle, moving or maintenance, and a set of stops), <b>requests</b> (hall calls with a direction, car calls with a destination) and a <b>dispatcher</b> that assigns hall calls to cars.</p><p>Each car serves its stops in <b>SCAN</b> or <b>LOOK</b> order: keep going while stops remain ahead, then reverse. That bounds waiting time and avoids zig-zagging. The dispatcher estimates each car's cost to reach a call (distance, direction, load) and picks the cheapest; making it a <b>strategy</b> lets you change the policy for rush hours without touching the cars.</p>`,
gl:[["hall call","A request made on a floor, with a direction (up or down)."],["car call","A destination pressed inside a car."],["SCAN","Go to the end in one direction, serving stops, then reverse."],["LOOK","Like SCAN, but reverse at the last request instead of the end."],["dispatcher","The component that decides which car answers a hall call."],["car state","Idle, moving up, moving down or under maintenance."]],
exr:"xc18",
vbest:{y:"fODT0ldeBiU",t:"Low-Level Design Interview: Design an Elevator w/ a Ex-Meta Staff Engineer",c:"Hello Interview",m:"1:01:27"},
vmore:[["Elevator: problem breakdown", "https://www.hellointerview.com/learn/low-level-design/problem-breakdowns/elevator", "their written walkthrough of the elevator problem"]]});

MORE({id:"lld.snake",
hook:{s:`<p>The first version of your board game has thirty if statements: <code>if pos == 4: pos = 14</code>, <code>if pos == 17: pos = 7</code>, and so on. The tests fail at random because the dice are random. Then someone asks for Ludo, and the only way you can see is to copy the whole file.</p>`,
 q:`How do you model a board game so the rules are data, turns are fair and tests give the same result every time?`,
 a:`how to design Snakes and Ladders and similar board games: one jump map for snakes and ladders, a queue of players for turns, dice you can inject for repeatable tests, board validation, and breadth-first search for the fewest rolls.`},
mcq:[["Jumps are <code>{4: 14, 9: 2}</code>. A player on square 1 rolls 3. Where do they end up?",["4","14","2","9"],1,"They land on 4, the foot of a ladder, and move to 14. Snakes and ladders are both just \"land on x, go to y\"."],
 ["Which algorithm finds the minimum number of rolls to reach the last square?",["Depth-first search that stops at the first way to the end","Breadth-first search with squares as nodes and rolls as edges","Greedy search that picks whichever roll gets furthest","Sorting the ladders and climbing the longest ones first"],1,"Every roll costs one move, so BFS from square 0 reaches each square in the fewest rolls. Depth-first search finds a way, but it can be a long one, and the roll that gets furthest can jump past a ladder."],
 ["How do you make the game's tests repeatable?",["Seed the dice with the current time before each test","Pass the dice into the game, so a test can fix the rolls","Run each test often and take the most common result","Roll the dice once per test run and share that number"],1,"Dependency injection: the game asks its dice for a roll and doesn't care where it comes from. Real games get a random dice; tests get a fixed sequence. A seed taken from the clock gives different rolls on every run."],
 ["What's a good structure for whose turn it is?",["A stack: take the player from the top, play, put them back on top","A queue: take the player from the front, play, put them at the back","A set: take out any player, play, put them back in","A heap: take the player who is furthest behind, play, put them back"],1,"The player at the front has waited longest, so a <code>deque</code> gives fair rotation, and removing a player who has finished is easy. With a stack the same player would take every turn."]],
sum:`<p>A clean board-game design has a <b>Board</b> (size and a single <b>jump map</b> for snakes and ladders), <b>Players</b> with positions, <b>Dice</b> that are <b>injected</b> so tests can fix the rolls, and a <b>Game</b> that runs turns from a queue and applies the rules: move, overshoot handling, jumps, winning.</p><p>Validate the board when you build it (jumps in range, no jump from the last square, no chains). Questions like \"what's the fewest rolls to win?\" are graph problems: squares are nodes and rolls are edges, so <b>BFS</b> answers them. Keeping rules in data and small classes is what lets the same skeleton become Ludo.</p>`,
gl:[["jump map","A dict from a square to where a snake or ladder takes you."],["turn queue","Players in a deque: take from the front, put back at the end."],["dependency injection","Passing collaborators (like dice) in, instead of creating them inside."],["deterministic test","A test that gives the same result every run."],["overshoot rule","What happens when a roll would pass the last square."],["BFS","Breadth-first search, which finds the fewest moves when every move costs the same."]],
exr:"xc19",
vbest:{y:"gktZsX9Z8Kw",t:"Design Tic Tac Toe: Low Level Design Coding Interview Question",c:"Gaurav Sen",m:"15:35"}});

MORE({id:"lld.tictactoe",
hook:{s:`<p>Your tic-tac-toe scans the whole board after every move. It's fine at 3 × 3, but the 19 × 19 five-in-a-row version lags noticeably. And in the Connect Four version, dropping a piece into a full column crashes the program with an <code>IndexError</code>.</p>`,
 q:`How do you validate moves and detect a win quickly, for any board size and any number in a row?`,
 a:`how to design tic-tac-toe and Connect Four: Board, Player and Game classes, move validation (bounds, occupied cells, gravity), checking only the lines through the last move, and O(1) counters for n in a row.`},
mcq:[["Which cells lie on the anti-diagonal of an n × n board?",["Cells where r == c","Cells where r + c == n − 1","Cells where r − c == 1","The last row"],1,"On a 3 × 3 board the anti-diagonal is (0, 2), (1, 1), (2, 0): each has r + c = 2."],
 ["On a 4 × 4 board, X adds +1 and O adds −1 to row counters. What value means X has filled a row?",["1","3","4","−4"],2,"All four cells in the row are X, so the counter is 4. O filling it would make −4."],
 ["After a Connect Four drop at (r, c), what's the efficient win check?",["Look at each group of four cells in the whole grid","Count outward from (r, c) along the four lines through it","Count down from (r, c), since pieces pile up in columns","Keep a counter for each row, column and both long diagonals"],1,"Only lines through the new piece can have changed (horizontal, vertical and two diagonals), so the check is O(k) per move. Counters per row and column only work when a whole line must be filled, as in tic-tac-toe."],
 ["How does minimax make an unbeatable player?",["It picks the move with the most possible wins after it","It picks the move that's best against perfect replies","It picks the move that worked best in its earlier games","It picks the move that blocks the opponent's longest line"],1,"Minimax tries every move to the end of the game and assumes that the opponent always replies with their best move. Tic-tac-toe is small enough to search fully, especially with caching."]],
sum:`<p>Model a grid game with a <b>Board</b> (cells, bounds, placing marks), <b>Players</b> and a <b>Game</b> that keeps whose turn it is and the result. <b>Validate</b> every move: on the board, cell empty, game not over, and for Connect Four, the column not full (gravity places the piece on the lowest empty row).</p><p>Don't rescan the board after each move: only lines through the last move can change. Count matching marks both ways along four directions (O(k)), or for n in a row on an n × n board keep <b>row, column and diagonal counters</b> (+1 for X, −1 for O) and check if one reaches ±n (O(1)). Bots can win or block using threat detection, and <b>minimax</b> plays perfectly.</p>`,
gl:[["k in a row","The win condition: k of the same mark in a straight line."],["anti-diagonal","The diagonal from top-right to bottom-left, where r + c = n − 1."],["line counter","A running sum per row, column or diagonal (+1 for X, −1 for O)."],["gravity","In Connect Four, a piece falls to the lowest empty row of its column."],["threat","An empty cell where a player would win immediately."],["minimax","Searching all moves assuming both players play their best."]],
exr:"xc20",
vbest:{y:"9UI4ikKP3Ws",t:"Low-Level Design Interview: Design Connect Four w/ a Ex-Meta Staff Engineer",c:"Hello Interview",m:"59:50"},
vmore:[["Connect Four: problem breakdown", "https://www.hellointerview.com/learn/low-level-design/problem-breakdowns/connect-four", "their written walkthrough of the same problem"]]});

MORE({id:"lld.splitwise",
hook:{s:`<p>Three flatmates track shared costs in a spreadsheet: "Ann owes Bob 12.50, Bob owes Cy 7.33, Cy owes Ann 4.10…". At the end of the month they make eleven separate transfers, argue over whose formula was right, and one cent has vanished because 10.00 / 3 was stored as a float.</p>`,
 q:`How do you record shared expenses so balances are exact, new split types are easy to add, and everyone settles with only a few payments?`,
 a:`how to design an expense-sharing app like Splitwise: users, groups and expenses; split types (equal, exact, percent) as strategies that check their totals; one net balance per person in integer cents; and a greedy settle-up that matches the biggest debtors with the biggest creditors.`},
mcq:[["Ann paid 60 for dinner, split equally among Ann, Bob and Cy. What is Ann's net balance?",["60","40","20","−20"],1,"She paid 60 and her own share is 20, so the group owes her 60 − 20 = 40. Bob and Cy are at −20 each."],
 ["How should 100 cents be split three ways?",["33.33 for each of them, stored as a float","33, 33 and 33, and the leftover cent is dropped","34, 33 and 33, so one person pays the extra cent","34, 34 and 34, so that nobody pays less than a third"],2,"Integer cents keep the total exact. <code>divmod(100, 3)</code> gives 33 with 1 left over, and that cent goes to the first person."],
 ["Does greedy settle-up (biggest debtor pays biggest creditor) always find the minimum number of payments?",["Yes, because the biggest amounts are settled first","No, but it needs at most n − 1 payments","Yes, as long as the amounts are whole cents","No, and it can need one payment for each pair of people"],1,"Each payment brings at least one person to zero, and the last one brings two, so n − 1 are enough. Finding the true minimum is NP-hard in general, so greedy is the standard practical choice. Saying that it isn't always optimal is a good interview point."],
 ["The product team adds \"split by shares\" (2 shares for Ann, 1 for Bob). What should change?",["A new branch in each method of Expense that uses a split","A new split strategy; Expense and the ledger stay as they are","A new subclass of User that knows how many shares it has","A new balance per user that counts shares, not cents"],1,"Each split type is a strategy with one job: turn an amount into per-person shares that add up exactly. Expense and the ledger only see the finished shares."]],
sum:`<p>An expense-sharing app records <b>expenses</b>: who paid, how much, and a <b>split</b>. Split types (equal, exact, percent, shares) are <b>strategies</b> that turn the amount into per-person shares and <b>validate</b> that they add up. Store money as <b>integer cents</b> (or <code>Decimal</code>), never floats, and give leftover cents to specific people so totals stay exact.</p><p>Keep one <b>net balance</b> per person: the payer gains the amount, each participant loses their share, and all balances sum to zero. To settle up, repeatedly match the <b>biggest creditor</b> with the <b>biggest debtor</b> and pay the smaller of the two amounts. It isn't always optimal, but it uses at most n − 1 payments.</p>`,
gl:[["expense","A payment by one person, shared among several."],["split strategy","A rule that turns an amount into per-person shares."],["net balance","What a person is owed (positive) or owes (negative) overall."],["integer cents","Storing money as whole cents to avoid float rounding errors."],["settle up","The set of payments that brings every balance to zero."],["debt simplification","Reducing many debts to a few payments using net balances."]],
exr:"xc21",
vbest:{y:"2QvlBrhLLHc",t:"Splitwise Low Level Design (LLD) Java | Simplify Debts Algorithm, Strategy Pattern & Code",c:"Shubh Patel",m:"46:38"}});

// Test yourself: output and code-reading questions.
MORE({id:"lld.locker",mcq:[
{k:"out",code:R`RANK = {"S": 0, "M": 1, "L": 2}
free = {"S1": "S", "M1": "M", "M2": "M", "L1": "L"}
def take(size):
    fits = [l for l in free if RANK[free[l]] >= RANK[size]]
    if not fits: return None
    best = min(fits, key=lambda l: (RANK[free[l]], l))
    del free[best]
    return best
print(take("M"), take("S"), take("M"), take("M"), take("L"))`,a:"M1 S1 M2 L1 None",why:"Medium parcels take the medium lockers first. When those run out, the next medium parcel gets the large locker, so a large parcel arriving afterwards finds nothing. Best fit delays this but can't prevent it."},
{k:"out",code:R`codes = {"4821": ("L3", 10)}          # code -> (locker, hour deposited)
fails = 0
def pickup(code, now):
    global fails
    if fails >= 3: return "locked"
    if code not in codes:
        fails += 1; return "invalid"
    locker, t = codes[code]
    if now - t > 72: return "expired"
    del codes[code]; return locker
print([pickup(c, 20) for c in ["1111", "4821", "4821", "2222", "3333", "4821"]])`,a:"['invalid', 'L3', 'invalid', 'invalid', 'locked', 'locked']",why:"The real code works once and is then deleted, so reusing it counts as a wrong attempt. After three failures the station locks, which stops anyone guessing codes."},
{k:"val",q:"What is <code>answer</code>? (Parcels may be rotated.)",code:R`def fits(parcel, box):
    return all(p <= b for p, b in zip(sorted(parcel), sorted(box)))

answer = [fits((30, 10, 20), (12, 22, 35)), fits((40, 5, 5), (30, 30, 30))]`,a:["[True, False]","True, False"],ev:"answer",why:"Sorting both lists of sides lines up smallest with smallest: 10 ≤ 12, 20 ≤ 22, 30 ≤ 35 fits. A 40-long parcel can't fit a 30-sided box however you turn it."},
{k:"pick",q:"Which change makes this pickup code safe?",code:R`import random

def new_code():
    return str(random.randint(1000, 9999))`,o:["Draw a longer code with <code>secrets.randbelow</code>","Seed <code>random</code> with the current time before each code","Take the digits from the order number","Draw a longer code with <code>random.randint</code>"],a:0,why:"<code>random</code> is predictable however long the code is, and 4 digits are easy to guess. A secure generator (<code>secrets.randbelow</code> or <code>secrets.token_hex</code>) plus more digits and a limit on attempts make codes impractical to guess."}]});
MORE({id:"lld.elevator",mcq:[
{k:"out",code:R`def scan(start, direction, requests):
    up = sorted(f for f in set(requests) if f > start)
    down = sorted((f for f in set(requests) if f < start), reverse=True)
    return up + down if direction == "up" else down + up

print(scan(5, "up", [2, 8, 6, 1, 8]))
print(scan(5, "down", [2, 8, 6, 1]))`,a:"[6, 8, 2, 1]\n[2, 1, 6, 8]",why:"Going up, it serves 6 and 8 in rising order, then turns and serves 2 and 1 on the way down. Going down it does the reverse. The duplicate 8 is served once."},
{k:"out",code:R`cars = [("A", 2, "up"), ("B", 9, "down"), ("C", 6, "idle")]
def cost(car, floor, want):
    _, at, d = car
    dist = abs(at - floor)
    toward = (d == "up" and at <= floor) or (d == "down" and at >= floor)
    if d == want and toward: return dist
    return dist + 1 if d == "idle" else dist + 10
print([(c[0], cost(c, 7, "up")) for c in cars])
print(min(cars, key=lambda c: (cost(c, 7, "up"), c[0]))[0])`,a:"[('A', 5), ('B', 12), ('C', 2)]\nC",why:"A is coming up toward floor 7 (cost 5). B is close but heading the wrong way, so it pays a big penalty. Idle C is one floor away (1 + 1 = 2) and wins."},
{k:"val",q:"What is <code>answer</code> (floors travelled for each order)?",code:R`def travel(start, stops):
    total = 0
    for f in stops:
        total += abs(f - start); start = f
    return total

answer = (travel(3, [9, 1, 5]), travel(3, [5, 9, 1]))`,a:["(18, 14)","18, 14"],ev:"answer",why:"In request order the car goes 3 → 9 → 1 → 5 (6 + 8 + 4 = 18). In LOOK order it goes 3 → 5 → 9 → 1 (2 + 4 + 8 = 14)."},
{k:"pick",q:"What goes wrong when someone calls this car to the floor it's already on?",code:R`class Car:
    def __init__(self):
        self.state, self.floor = "idle", 0

    def call(self, floor):
        if self.state == "maintenance":
            return False
        self.state = "moving_up" if floor > self.floor else "moving_down"
        return True`,o:["The call returns False, as if the car were in maintenance","The car changes to <code>moving_down</code>, although it should stay","The car changes to <code>moving_up</code> and passes its own floor","The car stays <code>idle</code>, and the call returns True all the same"],a:1,why:"<code>floor == self.floor</code> falls into the else branch. Handle it explicitly: open the doors and stay idle."}]});
MORE({id:"lld.snake",mcq:[
{k:"out",code:R`jumps = {3: 22, 8: 26, 20: 29, 27: 1}
def final(rolls, size=30):
    pos = 0
    for r in rolls:
        if pos + r <= size:
            pos = jumps.get(pos + r, pos + r)
        if pos == size: break
    return pos
print(final([3, 5]), final([3, 6, 6]), final([2, 6, 6, 6]))`,a:"1 28 26",why:"3 climbs to 22, then 22 + 5 = 27 is a snake down to 1. In the second game 22 + 6 = 28, and 28 + 6 would pass 30, so the player stays. In the third, 2 + 6 = 8 climbs to 26, and both 6s overshoot."},
{k:"out",code:R`from collections import deque
turns = deque(["ana", "bo", "cy"])
rolls = iter([4, 6, 2, 5])
pos = {p: 0 for p in turns}
for _ in range(4):
    p = turns.popleft()
    pos[p] += next(rolls)
    turns.append(p)
print(pos, list(turns))`,a:"{'ana': 9, 'bo': 6, 'cy': 2} ['bo', 'cy', 'ana']",why:"Each turn takes the front player and puts them at the back, so the fourth roll is Ana's again. Fixed rolls (instead of real dice) make the result the same every run."},
{k:"val",q:"What is <code>answer</code> (fewest rolls, on a 13-square board)?",code:R`from collections import deque
def min_rolls(jumps, size):
    dist, q = {0: 0}, deque([0])
    while q:
        pos = q.popleft()
        for r in range(1, 7):
            n = jumps.get(pos + r, pos + r)
            if pos + r <= size and n not in dist:
                dist[n] = dist[pos] + 1; q.append(n)
    return dist.get(size)
answer = (min_rolls({}, 13), min_rolls({2: 11}, 13))`,a:["(3, 2)","3, 2"],ev:"answer",why:"Without jumps you need 6, 6, 1. With a ladder from 2 to 11, rolling 2 then 2 finishes in two rolls. BFS finds the shortest number of rolls."},
{k:"pick",q:"Why is this Game hard to test, and what's the fix?",code:R`import random

class Game:
    def __init__(self, players):
        self.players = players

    def turn(self):
        roll = random.randint(1, 6)
        ...`,o:["<code>players</code> can change during a test: store them as a tuple","The roll is made inside: pass the dice in from outside","<code>randint(1, 6)</code> leaves out the 6: use <code>randint(1, 7)</code>","<code>turn</code> needs a Game object: make it a static method"],a:1,why:"Inject the dependency: <code>Game(players, dice)</code>. The real game passes random dice; a test passes <code>iter([3, 5, 6]).__next__</code> and checks exact positions. (<code>randint(1, 6)</code> does include the 6.)"}]});
MORE({id:"lld.tictactoe",mcq:[
{k:"out",code:R`n = 3
rows, cols, diag, anti = [0] * n, [0] * n, [0], [0]
def move(r, c, p):
    d = 1 if p == "X" else -1
    rows[r] += d; cols[c] += d
    if r == c: diag[0] += d
    if r + c == n - 1: anti[0] += d
    return n in (abs(rows[r]), abs(cols[c]), abs(diag[0]), abs(anti[0]))
moves = [(0, 2, "X"), (0, 0, "O"), (1, 1, "X"), (1, 0, "O"), (2, 0, "X")]
print([move(*m) for m in moves], anti[0], cols[0])`,a:"[False, False, False, False, True] 3 -1",why:"X plays (0, 2), (1, 1) and (2, 0): all on the anti-diagonal, which reaches 3 on the last move. Column 0 has two O's (−2) and then an X (+1), so −1. Each move updated only four counters."},
{k:"out",code:R`rows, cols = 4, 4
height = [0] * cols
def drop(c):
    if height[c] == rows: return None
    height[c] += 1
    return height[c] - 1

print([drop(1) for _ in range(5)], height)`,a:"[0, 1, 2, 3, None] [0, 4, 0, 0]",why:"A height per column tells you where the next piece lands in O(1). The fifth drop into a full column is refused instead of crashing."},
{k:"val",q:"What is <code>answer</code> (marks in a row through (1, 1), for each direction)?",code:R`def count(board, r, c, dr, dc):
    p, n = board[r][c], 1
    for s in (1, -1):
        rr, cc = r + dr * s, c + dc * s
        while 0 <= rr < len(board) and 0 <= cc < len(board[0]) and board[rr][cc] == p:
            n += 1; rr += dr * s; cc += dc * s
    return n
board = ["X..O", ".XO.", "OXX.", "...X"]
answer = [count(board, 1, 1, a, b) for a, b in ((0, 1), (1, 0), (1, 1), (1, -1))]`,a:["[1, 2, 4, 1]","1, 2, 4, 1"],ev:"answer",why:"Horizontal and anti-diagonal neighbours aren't X (1 each). Below (1, 1) is another X (2). The main diagonal (0, 0), (1, 1), (2, 2), (3, 3) is all X: 4 in a row."},
{k:"pick",q:"The cell at the bottom left is taken. Now <code>move(-1, 0)</code> says \"occupied\" instead of \"off the board\". Why?",code:R`def move(self, r, c):
    if self.grid[r][c] != ".":
        raise ValueError("occupied")
    if not (0 <= r < self.n and 0 <= c < self.n):
        raise ValueError("off the board")
    self.grid[r][c] = self.turn`,o:["It reads the cell before the bounds check, and <code>grid[-1]</code> is the last row","The bounds check lets -1 through, because -1 is smaller than <code>self.n</code>","It places the mark before the two checks, so the cell isn't empty any more","It swaps r and c, so -1 is used as a column instead of a row"],a:0,why:"Negative indexes are valid in Python lists, so the occupied check quietly looks at the last row. The bounds check would refuse -1, but it comes second. Check the bounds first, then whether the cell is empty."}]});
MORE({id:"lld.splitwise",mcq:[
{k:"out",code:R`def shares(amount, people):
    base, extra = divmod(amount, len(people))
    return {p: base + (1 if i < extra else 0) for i, p in enumerate(people)}

s = shares(1000, ["ana", "bo", "cy"])
print(s, sum(s.values()))
print(0.1 + 0.2 == 0.3, 10 + 20 == 30)`,a:"{'ana': 334, 'bo': 333, 'cy': 333} 1000\nFalse True",why:"Integer cents with the remainder given to the first people add up exactly. Floats don't: 0.1 + 0.2 is 0.30000000000000004."},
{k:"out",code:R`net = {}
for payer, amount, people in [("ana", 900, ["ana", "bo", "cy"]), ("bo", 300, ["cy"])]:
    net[payer] = net.get(payer, 0) + amount
    for p in people:
        net[p] = net.get(p, 0) - amount // len(people)
print(net)
pay = []
while any(net.values()):
    c = max(net, key=net.get); d = min(net, key=net.get)
    x = min(net[c], -net[d]); pay.append((d, c, x)); net[c] -= x; net[d] += x
print(pay)`,a:"{'ana': 600, 'bo': 0, 'cy': -600}\n[('cy', 'ana', 600)]",why:"Bob owes Ana 300 and Cy owes Bob 300, but net balances cancel Bob out entirely. Settling needs one payment, Cy → Ana, instead of two."},
{k:"val",q:"What is <code>answer</code>?",code:R`def percent(amount, pcts):
    if sum(pcts.values()) != 100:
        raise ValueError("percents must add to 100")
    return {p: amount * v // 100 for p, v in pcts.items()}

try:
    percent(1000, {"ana": 50, "bo": 40})
    answer = "accepted"
except ValueError as e:
    answer = (str(e), percent(1000, {"ana": 50, "bo": 50}))`,a:["('percents must add to 100', {'ana': 500, 'bo': 500})"],ev:"answer",why:"Each split strategy validates its own input: 50 + 40 is rejected before any balance changes. A valid split returns integer cents."},
{k:"pick",q:"<code>Expense(\"ana\", 10.00, [3 people])</code> records 3.33 for each person. What's the problem, and the fix?",code:R`class Expense:
    def __init__(self, payer, amount, people):
        self.payer, self.amount, self.people = payer, amount, people

    def share(self):
        return round(self.amount / len(self.people), 2)`,o:["A cent is lost: use whole cents and hand out what's left over","Each share is too small: round to three decimals","A person could be listed twice: turn <code>people</code> into a set","Each share is rounded down: round it up to 3.34 instead"],a:0,why:"3 × 3.33 is 9.99, and shares must add up to the amount exactly. With 1000 cents: 334, 333, 333. Three decimals would give 9.999, and rounding up would give 10.02."}]});
}
