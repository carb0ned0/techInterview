// ==== lld.oop ====
HZ("xc1",
"Encapsulation: the method that changes <code>_km</code> is the place to enforce its rule. Inheritance: a subclass <code>__init__</code> replaces the parent's unless you call <code>super().__init__</code>. Polymorphism: calling the same method on every object instead of checking types.",
"Three symptoms, three causes: a Truck has no <code>plate</code> or <code>_km</code> (its parent's setup never ran); <code>drive</code> accepts any number; <code>trip_cost</code> only knows about cars, so trucks add nothing.",
"In <code>drive</code>, raise <code>ValueError</code> when <code>d &lt;= 0</code> before adding. In <code>Truck.__init__</code>, call <code>super().__init__(plate, km)</code> before setting the load. In <code>trip_cost</code>, drop the type check and add <code>v.cost(d)</code> for every vehicle.");
HZ("blld-oop-1",
"A class bundles data (name, rate) with behaviour (pay). Overtime pay splits the hours into a normal part and an extra part.",
"The first 40 hours are paid at the rate; only hours beyond 40 get 1.5 × rate. <code>min</code> and <code>max</code> split the hours without an if.",
"Store name and rate in <code>__init__</code>. <code>pay</code> returns <code>rate * min(hours, 40) + 1.5 * rate * max(0, hours - 40)</code>.");
HZ("oc1",
"Model only the state you need: a count of free slots per car type. A dict keyed by car type avoids three separate if branches.",
"Each call checks whether that type still has a free slot; if so it takes one (decrement) and succeeds, otherwise it fails.",
"In <code>__init__</code> store <code>{1: big, 2: medium, 3: small}</code>. <code>add_car</code>: if the count for car_type is &gt; 0, decrement and return True; else return False.");
HZ("o1",
"Encapsulation: keep the balance in an internal attribute (<code>_balance</code>) and change it only through methods that check the rules.",
"deposit rejects non-positive amounts by raising; withdraw refuses (returns False) when the amount is more than the balance, and otherwise subtracts and returns True.",
"<code>__init__</code> stores owner and sets <code>_balance = 0</code>. <code>deposit</code>: raise ValueError if amount ≤ 0, else add. <code>withdraw</code>: return False if amount &gt; balance, else subtract and return True. <code>get_balance</code> returns <code>_balance</code>.");
HZ("ld1",
"A <code>@property</code> runs a method when an attribute is read; <code>@name.setter</code> runs one when it's assigned. Validation in the setter protects every way of setting the value, including the constructor if it assigns through the property.",
"Store the real value once, in Celsius (e.g. <code>self._c</code>). The <code>celsius</code> setter checks the limit; <code>fahrenheit</code> is computed from it, and its setter converts back and assigns through <code>self.celsius</code> so the same check runs.",
"In <code>__init__</code> write <code>self.celsius = celsius</code>. The celsius setter raises ValueError below −273.15, else stores <code>float(value)</code>. The fahrenheit getter returns <code>c * 9 / 5 + 32</code>; its setter does <code>self.celsius = (f - 32) * 5 / 9</code>.");
HZ("o2",
"Abstraction: an abstract base class (<code>ABC</code> with <code>@abstractmethod</code>) declares <code>area()</code> without implementing it. Polymorphism: each subclass implements it, and callers just call <code>area()</code>.",
"Shape declares area; Rectangle and Circle each store their dimensions and compute their own area. <code>total_area</code> adds up <code>s.area()</code> and never looks at the type.",
"<code>class Shape(ABC)</code> with <code>@abstractmethod def area(self)</code>. Rectangle returns <code>w * h</code>; Circle returns <code>math.pi * r ** 2</code>. <code>total_area</code> returns <code>sum(s.area() for s in shapes)</code>.");
HZ("oc2",
"Keep the history as a list of pages plus an index for the current page. Moving back and forward only moves the index; visiting a new page throws away everything after the current one.",
"<code>visit</code> cuts the list just after the current index, appends the URL and moves the index to it. <code>back</code> and <code>forward</code> move the index by steps but clamp it inside the list, then return the page there.",
"pages = [homepage], i = 0. visit: <code>pages = pages[:i + 1]</code>, append, <code>i += 1</code>. back: <code>i = max(0, i - steps)</code>. forward: <code>i = min(len(pages) - 1, i + steps)</code>. Both return <code>pages[i]</code>.");
HZ("blld-oop-2",
"Polymorphism through inheritance: subclasses override <code>pay</code>, and the caller just calls <code>pay</code> on whatever it has. <code>dict.get(key, 0)</code> gives a default for missing keys.",
"Salaried ignores the hours and pays a fixed weekly amount; Contractor pays rate × hours with no overtime. payroll builds a dict from each person's name to their pay for their hours, then sums it.",
"Salaried calls <code>super().__init__(name, 0)</code>, stores yearly, and <code>pay</code> returns <code>round(yearly / 52, 2)</code>. Contractor overrides <code>pay</code> as <code>rate * hours</code>. payroll: <code>{s.name: s.pay(hours.get(s.name, 0)) for s in staff}</code> and <code>round(sum(values), 2)</code>.");
HZ("blld-oop-3",
"A subclass can extend a parent's method with <code>super().pay(hours)</code> plus something extra. A tree of objects (managers containing people) is counted with recursion.",
"A manager's pay is the normal hourly pay plus 50 for each direct report. headcount counts each report as 1, plus that report's own headcount if the report is a manager too.",
"Manager: <code>super().__init__</code>, then <code>self.reports = []</code>; <code>add</code> appends; <code>pay</code> returns <code>super().pay(hours) + 50 * len(self.reports)</code>; <code>headcount</code> sums <code>1 + r.headcount()</code> for managers and 1 for everyone else.");
HZ("oc5",
"Strategy pattern: each coupon is a small function (or object) that turns a subtotal into a total, kept in a dict by code, so <code>total</code> never needs an if per coupon.",
"The cart stores name → [price, qty]; adding an existing name increases qty. total computes the subtotal, returns it if there's no coupon, raises ValueError for unknown codes, and otherwise applies the coupon's function.",
"COUPONS = {\"SAVE10\": lambda t: t * 0.9, \"FLAT50\": lambda t: max(0, t - 50)}. <code>add</code> updates or inserts; <code>remove</code> pops; <code>total</code> sums price × qty, then looks up and applies the coupon.");
HZ("oc3",
"Per key, keep a list of (timestamp, value) pairs. Because set is called with increasing timestamps, each list is already sorted, so binary search (<code>bisect</code>) finds a position in O(log n).",
"For get(key, t) you want the last pair whose timestamp is ≤ t: find the insertion point to the right of t, then step one back. If that point is 0, nothing is old enough.",
"Use <code>defaultdict(list)</code>. set appends <code>(t, value)</code>. get: <code>i = bisect_right(items, (t, chr(0x10FFFF)))</code> (a value that sorts after any string); return <code>items[i - 1][1]</code> if i &gt; 0, else <code>\"\"</code>.");
HZ("lo25",
"Polymorphism: each class answers the same methods (<code>value</code>, <code>can_sell</code>, <code>take</code>) its own way, and subclasses override only what differs, calling <code>super()</code> for the shared part.",
"Product holds the default behaviour. Perishable overrides value (0 after expiry, half when 2 or fewer days remain) and can_sell (not after expiry, then the normal stock check). Digital overrides all three to mean unlimited and worthless in stock. Inventory only ever calls those methods.",
"Inventory keeps a dict name → product. <code>sell</code>: look it up, raise ValueError if <code>not p.can_sell(n, today)</code>, else <code>p.take(n)</code> and return <code>p.price * n</code>. <code>total_value</code>: sum <code>p.value(today)</code> over all products.");
// ==== lld.solid ====
HZ("xc2",
"Open/closed: a registry (dict) filled by a decorator lets new formats appear without editing old code. Dependency inversion: collaborators come in through the constructor. The fake storage in the tests has a <code>save</code> method.",
"The decorator receives the function as <code>fn</code> and must put it in the dict. <code>__init__</code> uses a name <code>storage</code> that must be a parameter. <code>run</code> needs the format name it stored, and the storage's method name.",
"Blanks in order: <code>fn</code>, <code>storage</code>, <code>fmt</code>, <code>save</code>.");
HZ("blld-solid-1",
"Single responsibility starts small: this function only parses. <code>splitlines</code>, <code>split(\",\")</code>, <code>zip</code> and <code>str.isdigit</code> do most of the work.",
"Drop blank lines first. The first remaining line gives the column names; each later line becomes a dict pairing names with values, converting all-digit values to int.",
"<code>lines = [l for l in text.splitlines() if l.strip()]</code>; header = the first line split on commas; for each other line convert values with <code>int(v) if v.isdigit() else v</code> and append <code>dict(zip(header, vals))</code>.");
HZ("ld3",
"Dependency inversion and injection: the service depends on \"something with <code>send(to, text)</code>\" and receives it in the constructor, instead of creating an email client. Tests then pass a fake sender.",
"place records the order, asks the injected sender to send the thank-you text to the customer, and returns the order's number, which is just how many orders there are now.",
"<code>__init__(self, sender)</code> stores the sender and an empty orders list. <code>place</code> appends <code>(customer, item)</code>, calls <code>self.sender.send(customer, f\"Thanks for ordering {item}\")</code> and returns <code>len(self.orders)</code>.");
HZ("ld2",
"Open/closed: instead of growing an if/elif, keep a list of rule functions and add new ones from outside. A function that returns a function (a closure) can carry a parameter, like the item name.",
"Checkout stores rules; total subtracts the sum of every rule's discount from the gross price and clamps at 0. bulk_rule looks only at the item count. bogo_rule(name) returns a rule that makes every second item of that name free.",
"<code>add_rule</code> appends. <code>total</code>: <code>max(0, gross - sum(rule(items) for rule in self.rules))</code>. bulk_rule: 10% of the gross if there are 5+ items, else 0. bogo_rule: collect that item's prices and return <code>sum(prices[1::2])</code>.");
HZ("blld-solid-2",
"Open/closed: a dict from format name to formatter function lets you add formats without touching <code>render</code>. Each formatter has one job: turn rows into one text format.",
"Both formatters take the column order from the first row's keys and return \"\" for no rows. render only looks up the name (ValueError if missing) and calls the formatter.",
"to_markdown: header line, a line of <code>---</code> per column, then one <code>| … |</code> line per row, joined with newlines. to_csv: comma-joined header, then rows. <code>FORMATS = {\"md\": to_markdown, \"csv\": to_csv}</code>; render checks membership and calls <code>FORMATS[fmt](rows)</code>.");
HZ("blld-solid-3",
"Dependency inversion: Report depends only on behaviour (something with <code>read()</code>, a callable formatter, something with <code>write(text)</code>), passed into its constructor, so any object with those methods works, including test fakes.",
"run is a short pipeline: read the CSV text from the source, parse it with the existing parser, format the rows, write the result to the sink, and report how many rows there were.",
"Store source, formatter and sink in <code>__init__</code>. run: <code>rows = parse_csv(self.source.read())</code>; <code>self.sink.write(self.formatter(rows))</code>; <code>return len(rows)</code>.");
HZ("lo26",
"Open/closed with a shared interface: every rule is a class with <code>discount(order)</code>, and Checkout only calls that method, so new rules need no change to it. Integer arithmetic (<code>//</code>) keeps cents exact.",
"Each rule computes its own discount from the order: a percentage of the subtotal above a threshold, y free items per full group of x + y, or a fixed amount on a first order. Checkout collects all the discounts and either takes the biggest or adds them up, then subtracts and clamps at 0.",
"Write a <code>subtotal(order)</code> helper. PercentOff: <code>s * pct // 100</code> if s ≥ min_total. BuyXGetY: for that item, <code>qty // (x + y) * y * price</code>. FirstOrder: amount if <code>order[\"first\"]</code>. Checkout.total: <code>ds = [r.discount(order) for r in rules]</code>, <code>off = sum(ds) if stack else max(ds, default=0)</code>, return <code>max(0, subtotal - off)</code>.");
// ==== lld.uml ====
HZ("xc3",
"Inheritance is the base class in parentheses. Aggregation stores a reference to an object made elsewhere. Composition means the whole creates its parts in its own constructor.",
"Ebook is a kind of Book. <code>Shelf.add</code> keeps the very same book object in its list. The library turns each name into a new Shelf. <code>find</code> looks through each shelf's list of books.",
"Blanks in order: <code>Book</code>, <code>append</code>, <code>Shelf</code>, <code>books</code>.");
HZ("blld-uml-1",
"A lookup table (dict) from arrow text to relationship kind replaces a chain of ifs. Each non-blank line splits into exactly three tokens.",
"Skip lines that are only whitespace; for the rest, split into (a, arrow, b) and translate the arrow with the table.",
"ARROWS = {\"--|&gt;\": \"inherits\", \"*--\": \"composes\", \"o--\": \"aggregates\", \"..&gt;\": \"depends\", \"--&gt;\": \"associates\"}. For each line with <code>line.strip()</code>: <code>a, arrow, b = line.split()</code>, append <code>(ARROWS[arrow], a, b)</code>.");
HZ("zl1",
"Each line has three tokens: left class, arrow, right class. A dict from arrow text to relationship name turns the arrow into a key, and <code>dict.setdefault</code> creates a class's record the first time you see it.",
"For every line, find (or create) the record for the left class with all four lists empty, then append the right class to the list named by the arrow. Sort every list at the end.",
"ARROWS = {\"--|&gt;\": \"extends\", \"*--\": \"owns\", \"o--\": \"has\", \"..&gt;\": \"uses\"}. Loop: <code>left, arrow, right = line.split()</code>; <code>rec = out.setdefault(left, {k: [] for k in ARROWS.values()})</code>; append. Then sort each list.");
HZ("zl2",
"Classes can be inspected: <code>cls.__name__</code>, <code>cls.__bases__</code>, <code>cls.__dict__</code> (what the class body defined) and <code>dataclasses.fields(cls)</code> (each with <code>.name</code> and <code>.type</code>).",
"Bases: the names of the direct bases except <code>object</code>. Fields: \"name: type\" in declaration order, using the type's <code>__name__</code>. Methods: callables in the class's own <code>__dict__</code> whose names don't start with an underscore, sorted.",
"Return <code>(cls.__name__, [b.__name__ for b in cls.__bases__ if b is not object], [f\"{f.name}: {f.type.__name__}\" for f in fields(cls)], sorted(k for k, v in cls.__dict__.items() if callable(v) and not k.startswith(\"_\")))</code>.");
HZ("blld-uml-2",
"Inheritance edges form a graph; all ancestors are everything reachable by following inherits edges upward. A stack plus a found-set is a standard graph traversal that also handles several parents.",
"Start from the class; for each class you pop, every inherits edge from it gives a parent. Record parents you haven't seen and push them so their parents are found too.",
"<code>found, stack = set(), [cls]</code>. While stack: pop c; for each <code>(kind, a, b)</code> with kind \"inherits\", a == c and b not in found: add b, push b. Return <code>sorted(found)</code>.");
HZ("blld-uml-3",
"Composition means the part dies with the whole, and that chains: a part's own composed parts die too. A subclass also composes whatever its ancestors compose. Reuse the given <code>ancestors</code>.",
"Start with the class and all its ancestors. Follow composes edges from each; every part you reach dies too, and so do the parts that the part (and the part's ancestors) compose. Keep a seen-set so nothing is processed twice.",
"<code>todo = [cls] + ancestors(edges, cls)</code>; pop c; for each composes edge from c to b not yet found: add b to found and push b and its ancestors (if unseen). Return <code>sorted(found)</code>.");
HZ("lo27",
"<code>ast.parse</code> gives a tree: <code>ClassDef</code> nodes have <code>bases</code> and a <code>body</code> of <code>FunctionDef</code>s; a function's parameters and annotations are in <code>args.args</code>; <code>ast.walk</code> visits every node inside. The four UML relationships map to four code shapes.",
"First collect the names of classes defined in the file. Then per class: a base that's one of them means inherits. In methods other than <code>__init__</code>, an annotated parameter of a known class means depends. Inside <code>__init__</code>, <code>self.x = A(...)</code> means composes, and <code>self.x = p</code> where p is annotated <code>A</code> means aggregates.",
"Map each function's parameters to their annotation names. Walk <code>__init__</code> for <code>Assign</code> nodes whose single target is <code>self.attr</code>: a <code>Call</code> to a known class name → composes; a <code>Name</code> whose annotation is a known class → aggregates. Collect tuples in a set and return them sorted.");
// ==== lld.composition ====
HZ("xc4",
"Composition: the robot holds parts and delegates to them. A default argument is evaluated once, so a default object is shared by every call. A method that returns <code>self</code> allows chaining.",
"Two robots drain one battery because they share the default. <code>go</code> delegates without giving the mover the battery it needs. <code>swap</code> returns the new part, so <code>.go()</code> is called on the mover instead of the robot.",
"Use <code>battery=None</code> and create <code>Battery()</code> inside when it's None; call <code>self.mover.move(self.battery)</code>; make <code>swap</code> return <code>self</code>.");
HZ("blld-composition-1",
"Small classes holding data (name, damage / block), and a function that combines them. A missing part is <code>None</code>, so pick a fallback value when it's absent.",
"Damage that gets through is the weapon's damage minus the armour's block, never below zero. No weapon means 1 damage; no armour means 0 block.",
"<code>dmg = weapon.damage if weapon else 1</code>; <code>block = armor.block if armor else 0</code>; return <code>max(0, dmg - block)</code>.");
HZ("ld4",
"Composition: a Character holds parts (a list of movers, one weapon) and delegates to them: <code>m.move()</code>, <code>weapon.attack()</code>. Any combination is just a different set of parts.",
"act collects every mover's verb, then the weapon's attack, and joins them as English: commas between items and \"and\" before the last one.",
"Small part classes (Walk, Fly, Sword, Spell…). act: <code>parts = [m.move() for m in movers] + [weapon.attack()]</code>; one part is used alone, otherwise <code>\", \".join(parts[:-1]) + \" and \" + parts[-1]</code>; prefix the name.");
HZ("zl3",
"Compose small objects that share one method, <code>apply(text)</code>, and a Pipeline that holds a list of them. <code>re.sub</code> with <code>\\b</code> word boundaries, <code>re.escape</code> and <code>re.I</code> handles whole-word, case-insensitive censoring.",
"Each step does one thing. The pipeline feeds the output of each step into the next, in order. add appends a step and returns the pipeline so calls chain.",
"Trim → <code>strip()</code>, Lower → <code>lower()</code>, Censor builds one regex <code>\\b(w1|w2)\\b</code> with re.I and replaces each match with <code>\"*\" * len(match)</code>. Pipeline: <code>run</code> loops <code>text = s.apply(text)</code>; <code>add</code> appends and returns self.");
HZ("blld-composition-2",
"A Character is composed of optional parts in slots (weapon, armour) and delegates the damage calculation to <code>hit</code>. Equipping replaces the part in a slot.",
"equip decides the slot by the part's kind. attack computes <code>hit(self.weapon, other.armor)</code>, lowers the other character's hp by it and returns it. alive checks hp.",
"Store name, hp, weapon, armor. <code>equip</code>: Weapon → weapon slot, else armour slot. <code>attack</code>: <code>dmg = hit(self.weapon, other.armor)</code>; <code>other.hp -= dmg</code>; return dmg. <code>alive</code>: <code>hp &gt; 0</code>.");
HZ("blld-composition-3",
"A wrapper can look like the thing it wraps by offering the same attributes (here <code>name</code> and <code>damage</code>); a <code>@property</code> computes damage on demand, so wrappers can wrap wrappers. A loop with early returns runs the duel.",
"Enchanted keeps the inner weapon and a bonus; its damage is the inner damage plus the bonus, and its name adds \"+\". In the duel, each round a attacks first; check whether b died, then b attacks and check a.",
"Enchanted: store inner and bonus, <code>name = inner.name + \"+\"</code>, property <code>damage</code> returns <code>inner.damage + bonus</code>. duel: for r in 1..max_rounds: a.attack(b), if not b.alive() return (a.name, r); b.attack(a), if not a.alive() return (b.name, r). After the loop return (None, max_rounds).");
HZ("lo22",
"Composition with shared interfaces: every formatter has <code>format(text)</code>, every sender has <code>send(text)</code>. A part can wrap another part of the same interface (CountingSender wraps a sender) and add behaviour.",
"Notifier runs the text through each formatter in order, then hands it to its sender. CountingSender counts each call, then forwards the same text to its inner sender, so senders can be stacked.",
"Upper and Prefix return transformed text. ListSender appends to <code>sent</code>. CountingSender keeps <code>inner</code> and <code>count</code>; send does <code>count += 1</code> then <code>inner.send(text)</code>. Notifier.notify: loop over the formatters, then <code>self.sender.send(text)</code>.");
HZ("lo28",
"Entity-component systems compose entities from data: an entity is a dict of components, and a system is a function that acts on every entity having the components it needs. <code>copy.deepcopy</code> keeps the caller's data untouched.",
"Each system checks for its components and skips entities without them. cleanup must not delete from the dict while looping over it, so collect the dead ids first. simulate copies the world and runs the systems in order, once per step.",
"move: if \"pos\" and \"vel\" in c, add component-wise. poison: if \"health\" and \"poison\", subtract. cleanup: <code>dead = [i for i, c in world.items() if \"health\" in c and c[\"health\"] &lt;= 0]</code>, then delete them. simulate: deepcopy, default systems <code>[move, poison, cleanup]</code>, nested loops over steps and systems.");
// ==== lld.creational ====
HZ("xc5",
"Factory with a registry: a dict from name to class, filled by a decorator, so creating by name needs no if/elif. Builder: methods that return <code>self</code> chain, and <code>build()</code> assembles the result.",
"The decorator gets the class as <code>cls</code>; store it. <code>make_shape</code> received the constructor's arguments in <code>*args</code> and must unpack them into the call. <code>where</code> must return the builder for the next call, and <code>build</code> joins the stored conditions.",
"Blanks in order: <code>cls</code>, <code>*args</code>, <code>self</code>, <code>wheres</code>.");
HZ("blld-creational-1",
"The singleton idea in Python: keep one instance in a module-level variable and create it lazily on the first call. <code>global</code> lets a function assign to a module-level name.",
"Config is an ordinary class wrapping a dict. get_config checks whether the instance exists yet; if not it creates it; either way it returns the same object.",
"Config with <code>values = {}</code>, <code>set</code>, and <code>get(key, default)</code> using <code>dict.get</code>. <code>_instance = None</code>; get_config: <code>global _instance</code>; if it's None create a Config(); return it.");
HZ("lo1",
"A factory turns input into the right object; a dict from name to a builder function replaces if/elif. <code>str.split</code> pulls the parts out of a spec like \"rect:2x5\".",
"Split the spec at \":\" into the shape name and its argument text. Look the name up (ValueError if unknown); each builder knows how to read its own argument, e.g. rect splits on \"x\".",
"BUILDERS = {\"circle\": lambda a: Circle(float(a)), \"square\": lambda a: Square(float(a)), \"rect\": lambda a: Rect(*map(float, a.split(\"x\")))}. make: <code>kind, arg = spec.split(\":\")</code>, check membership, return <code>BUILDERS[kind](arg)</code>.");
HZ("ld5",
"Factory with a registry: a dict from name to class, filled by a decorator, so creation is a lookup instead of an if/elif. A decorator that takes an argument is a function returning the real decorator.",
"<code>register(name)</code> returns a decorator that stores the class under name and gives the class back unchanged. <code>create</code> looks the name up (a missing key raises KeyError by itself) and calls the class with the arguments.",
"<code>REGISTRY = {}</code>; register → inner <code>deco(cls)</code>: <code>REGISTRY[name] = cls; return cls</code>. <code>create(name, *args)</code>: <code>return REGISTRY[name](*args)</code>. Decorate Circle (area <code>round(3.14 * r ** 2, 2)</code>) and Rect.");
HZ("blld-creational-2",
"Factory with a self-registering registry: a decorator stores each class under a name, and <code>create</code> looks it up. <code>json.dumps</code> handles the JSON exporter.",
"register(name) returns a decorator that records the class and returns it unchanged. create raises ValueError for unknown names and otherwise builds the class with the given arguments.",
"<code>EXPORTERS = {}</code>; register as in any registry factory; create checks <code>name in EXPORTERS</code>, then returns <code>EXPORTERS[name](*args)</code>. CsvExporter(sep=\",\").export joins values with sep and rows with newlines; JsonExporter.export returns <code>json.dumps(rows)</code>.");
HZ("blld-creational-3",
"Prototype pattern: make new objects by copying a configured one. <code>copy.deepcopy</code> copies nested lists and dicts too, and <code>setattr(obj, name, value)</code> sets an attribute by name.",
"clone deep-copies the object first (so nested sections and style are independent), then applies each keyword change to the copy only.",
"<code>new = copy.deepcopy(obj)</code>; for each <code>k, v</code> in changes: <code>setattr(new, k, v)</code>; return new. Document just stores title, sections and style.");
HZ("ld6",
"Builder with a fluent interface: each setter stores one part and returns <code>self</code>, so calls chain; <code>build()</code> assembles the final string and checks what's required.",
"Keep columns, table, a list of conditions, order column and limit as attributes. build fails without a table, uses * when no columns were chosen, and adds each optional clause only when it was set.",
"Setters assign (where appends) and <code>return self</code>. build: raise ValueError if there's no table; start with <code>f\"SELECT {', '.join(cols) or '*'} FROM {table}\"</code>; add <code>\" WHERE \" + \" AND \".join(conds)</code>, then ORDER BY and LIMIT if set.");
HZ("lo29",
"Builder: chainable setters that store state and return <code>self</code>, with validation either immediately (bad method) or at <code>build()</code> (missing url, GET with a body). <code>json.dumps(..., sort_keys=True)</code> and <code>urllib.parse.urlencode</code> do the formatting.",
"Store method (default GET), url, a header dict keyed by lower-case name, a list of query pairs and the body. <code>json(obj)</code> sets the body and the content-type header. build validates, then creates a brand-new dict each time so two builds never share state.",
"method checks against the allowed tuple. header stores <code>k.lower()</code>. build: no url → ValueError; GET with a body → ValueError; url plus <code>\"?\" + urlencode(pairs)</code> if any; return <code>{\"method\": m, \"url\": url, \"headers\": dict(sorted(h.items())), \"body\": b}</code>.");
// ==== lld.strategy ====
HZ("xc6",
"Strategy: interchangeable functions with the same shape, chosen by the caller. A dict lookup replaces if/elif, and a method that returns <code>self</code> allows chaining.",
"When the strategy is a name, validate it against the dict and replace it with the function it names; a function passed directly is kept as it is. <code>total</code> just hands the sum to whatever strategy is stored.",
"Blanks in order: <code>PRICING</code>, <code>strategy</code>, <code>self</code>, <code>strategy</code>.");
HZ("blld-strategy-1",
"<code>min</code> with a <code>key</code> function finds the item with the smallest value of that key, and keeps the first one on ties.",
"Compare routes by their minutes and return the winning route's name.",
"<code>return min(routes, key=lambda r: r[\"minutes\"])[\"name\"]</code>.");
HZ("ld7",
"Strategy with plain functions: every strategy has the same signature <code>(weight, distance) → price</code>, and <code>None</code> marks \"not available\". <code>min</code> with a <code>key</code> picks the best option.",
"Write the three pricing functions from the rules. cheapest calls every strategy in the dict, drops the unavailable ones (None), and picks the lowest price, keeping its name.",
"standard: <code>5 + w</code>; express: <code>10 + 2 * w + 0.01 * d</code>; freight: <code>50 if w &gt;= 30 else None</code>. cheapest: build <code>[(name, f(weight, distance))]</code>, filter out None, return <code>min(options, key=lambda o: o[1])</code> (or None if empty).");
HZ("zl4",
"Strategy classes share one method, <code>choose(routes)</code>; the Planner holds one and delegates. A strategy can also wrap another strategy (NoTolls filters, then asks its inner strategy). <code>min</code> with a tuple key breaks ties.",
"Fastest, Shortest and Simplest each pick the minimum by their own key (Simplest: turns, then minutes) and return None for an empty list. NoTolls removes toll routes and delegates. Planner.plan calls its current strategy; set_strategy swaps it.",
"Each choose: <code>min(routes, key=...)[\"name\"] if routes else None</code>. NoTolls: <code>self.inner.choose([r for r in routes if not r[\"toll\"]])</code>. Planner stores the strategy; plan returns <code>self.strategy.choose(routes)</code>.");
HZ("lo23",
"Strategies as key functions in a dict: each strategy says how to sort. Returning a tuple from a key sorts by the first item, then breaks ties with the next. Negating a number sorts it in descending order.",
"For each strategy write a key that returns (main value, name): price ascending, rating descending (negative rating), sold descending, value = rating / price descending. Look the strategy up, raising for unknown names, then sort.",
"KEYS = {\"cheapest\": lambda p: (p[\"price\"], p[\"name\"]), \"rating\": lambda p: (-p[\"rating\"], p[\"name\"]), …}. rank: check membership, then <code>[p[\"name\"] for p in sorted(products, key=KEYS[strategy])]</code>.");
HZ("blld-strategy-2",
"Strategies as a dict of cost functions; the caller passes either a name or a function. <code>isinstance(x, str)</code> tells the two apart; <code>min</code> is stable on ties.",
"If the strategy is a string, look it up (ValueError if unknown) to get the function. Then pick the route with the lowest cost under that function.",
"STRATEGIES with fastest (minutes), shortest (km) and cheapest (<code>km * 0.12 + tolls</code>). choose: resolve a name to its function, then <code>min(routes, key=strategy)[\"name\"]</code>.");
HZ("blld-strategy-3",
"A function can build and return a new function (a closure). Combining strategies is itself a strategy: a weighted sum of other cost functions. <code>sorted</code> is stable, so ties keep their original order.",
"weighted returns a cost function that, for a route, adds weight × cost for each named strategy. rank resolves a name or uses the function directly, then sorts all routes by that cost.",
"<code>weighted</code>: <code>lambda r: sum(w * STRATEGIES[name](r) for name, w in weights.items())</code>. rank: <code>cost = STRATEGIES[strategy] if isinstance(strategy, str) else strategy</code>; return names of <code>sorted(routes, key=cost)</code>.");
HZ("lo30",
"Pricing rules share one method, <code>fare(km, minutes)</code>. A rule can wrap another rule and change its result, like a decorator around a strategy. A dict from kind name to class lets <code>build</code> assemble the stack from data.",
"Base computes the raw fare. Surge, Discount and Minimum each hold an inner rule, ask it for its fare, then adjust and round. build starts from the base entry and wraps the current object in each later rule, in order.",
"<code>r(x) = int(x + 0.5)</code>. Surge: <code>r(inner * mult)</code>; Discount: <code>r(inner * (100 - pct) / 100)</code>; Minimum: <code>max(floor, inner)</code>. build: <code>obj = Base(*spec[0][1:])</code>; for each later <code>(kind, *args)</code>: look the class up (ValueError if unknown) and <code>obj = cls(obj, *args)</code>.");
// ==== lld.observer ====
HZ("xc7",
"Observer: the publisher calls every subscriber and must stay robust. <code>dict.get(key, [])</code> gives a default; <code>try/except</code> inside the loop isolates failures; looping over a copy (<code>list(...)</code>) allows the list to change during the loop.",
"Three tests fail for three reasons: a KeyError for an unknown event, an early <code>return</code> in the except block that skips the remaining subscribers, and a self-unsubscribing handler that shifts the list so the next handler is skipped.",
"Loop over <code>list(self.subs.get(event, []))</code>; in the except block append <code>\"error\"</code> and carry on instead of returning.");
HZ("lo2",
"The simplest Observer: a list of subscriber functions. <code>in</code> checks for duplicates, and looping over a copy keeps publish safe if a subscriber unsubscribes.",
"subscribe adds only if not already present; unsubscribe removes only if present; publish calls each subscriber with the text and returns how many there were.",
"<code>self.subs = []</code>. subscribe: <code>if fn not in self.subs: append</code>. unsubscribe: <code>if fn in self.subs: remove</code>. publish: <code>for fn in list(self.subs): fn(text)</code>, then <code>return len(self.subs)</code>.");
HZ("blld-observer-1",
"Observer: a list of subscriber functions, called when something changes. A dict remembers the last price per symbol so unchanged prices can be skipped.",
"update compares the new price with the last one seen for that symbol; if it's the same, nobody is told. Otherwise remember it, call every subscriber with (symbol, price), and report how many were called.",
"<code>if self.last.get(symbol) == price: return 0</code>; <code>self.last[symbol] = price</code>; call each <code>fn((symbol, price))</code>; <code>return len(self.subs)</code>.");
HZ("blld-observer-2",
"A subscriber can be a closure that keeps its own state between calls. Crossing means the \"above the limit\" flag changed since the last update for that symbol.",
"Keep a dict symbol → whether it was above the limit (missing means not above). On each update compute the new flag; if it differs from the old one, log above or below; then store the new flag.",
"In <code>crossing_alert</code> create <code>above = {}</code> and define <code>on_price(update)</code>: unpack sym, price; <code>now = price &gt; limit</code>; if <code>now != above.get(sym, False)</code>, append <code>sym + (\" above \" if now else \" below \") + str(limit)</code>; set <code>above[sym] = now</code>. Return on_price.");
HZ("ld8",
"Observer / event bus: a dict from event name to a list of handlers. Returning a closure from subscribe gives the caller a ready-made unsubscribe function. Loop over a copy when handlers might change the list.",
"subscribe appends the handler to that event's list and returns a function that removes it (if still there). publish calls every handler for the event in order and collects their return values.",
"Use <code>defaultdict(list)</code>. subscribe: append, then define <code>unsubscribe()</code> that removes the handler if present, and return it. publish: <code>return [h(data) for h in list(self.handlers[event])]</code>.");
HZ("zl5",
"Observer with per-topic subscribers and remembered state. A callable object (a class with <code>__call__</code>) can be a subscriber and keep its own data. \"Crossing a limit\" means the old and new values are on different sides.",
"Ticker keeps the last price per symbol. On update, remember the new price; if there was no old price or it didn't change, notify nobody; otherwise call each callback with (symbol, old, new). Alert compares which side of the limit old and new are on.",
"subscribe: <code>setdefault(symbol, []).append(cb)</code>, return <code>lambda: self.subs[symbol].remove(cb)</code>. update: read old, store new, return early if old is None or equal, else call every callback in a copy of the list. Alert.__call__: if <code>(old &lt; limit) != (new &lt; limit)</code>, append <code>(symbol, new)</code> to hits.");
HZ("blld-observer-3",
"A stateful subscriber made with a closure. <code>collections.deque(maxlen=n)</code> keeps only the last n items automatically.",
"Keep one window per symbol. Each update appends the price to that symbol's window; once the window is full, record the average.",
"<code>windows = {}</code>; in the subscriber: <code>w = windows.setdefault(sym, deque(maxlen=n))</code>, <code>w.append(price)</code>, and if <code>len(w) == n</code> append <code>(sym, round(sum(w) / n, 2))</code> to out.");
HZ("lo31",
"An event bus where order matters: sort matching handlers by (−priority, subscription number). A global counter records subscription order across all events. <code>try/except</code> isolates failing handlers; <code>type(e).__name__</code> gives the exception's name.",
"Store each subscription as [priority, seq, event, handler, once]. emit selects subscriptions for the event and for \"*\", sorts them, removes once-handlers before calling them, and collects each result or an \"error: Name\" string.",
"on: increment seq, append the record. off: keep records that don't match (event, handler). emit: <code>sorted((s for s in subs if s[2] in (event, \"*\")), key=lambda s: (-s[0], s[1]))</code>; for each: if once, remove it; try append <code>handler(payload)</code>, except append <code>\"error: \" + type(e).__name__</code>.");
// ==== lld.approach ====
HZ("xc12",
"Nouns become classes, verbs become methods, and each rule lives with the data it's about: \"full\" belongs to GymClass, \"booking\" to Gym. Composition: the gym creates the classes it owns.",
"<code>is_full</code> compares the member count with the class's capacity. <code>add_class</code> builds a GymClass. <code>book</code> refuses duplicates and full classes using GymClass's own method, then adds the member to the list.",
"Blanks in order: <code>capacity</code>, <code>GymClass</code>, <code>is_full</code>, <code>append</code>.");
HZ("zl9",
"Use cases are (actor, verb, thing) triples: the nouns suggest classes and the verbs suggest methods. Sets remove duplicates; <code>dict.setdefault</code> groups methods by actor.",
"Collect every actor and thing into one set of entities. For each triple, add the method name <code>verb_thing</code> to that actor's set. Sort everything at the end.",
"<code>entities, methods = set(), {}</code>; loop: <code>entities.update((actor, thing))</code>, <code>methods.setdefault(actor, set()).add(f\"{verb}_{thing}\")</code>. Return <code>sorted(entities)</code> and <code>{a: sorted(m) for a, m in methods.items()}</code>.");
HZ("blld-approach-1",
"Start an LLD answer from the core noun: a class holding its data with a few methods that answer questions about it. <code>__repr__</code> controls how an object prints; <code>repr(text)</code> adds the quotes.",
"Task stores title, due day, priority and a done flag that starts False. A task is overdue only if it isn't done and its due day is before today.",
"<code>__init__</code> sets the four attributes. <code>is_overdue</code>: <code>not self.done and self.due &lt; today</code>. <code>__repr__</code>: <code>\"Task(\" + repr(self.title) + \", due=\" + str(self.due) + \")\"</code>.");
HZ("zl10",
"A small complete design: one class holding a dict id → task record, an id counter, and query methods. Sorting with a tuple key orders by several fields; ISO date strings sort correctly as text.",
"add stores a record (title, due, tags as a set, done False) under the next id and returns it. complete flips done (a missing id raises KeyError by itself). pending filters undone tasks, optionally by tag, and sorts by (due, id); overdue filters undone tasks due before today.",
"<code>tasks = {}</code>, <code>next_id = 1</code>. pending: <code>sorted(ids, key=lambda i: (tasks[i][\"due\"], i))</code>. overdue: titles of undone tasks with <code>due &lt; today</code>, sorted by due.");
HZ("blld-approach-2",
"A collection class owns its items in a dict keyed by title, so lookups and duplicate checks are instant. Sorting by a tuple orders by several fields at once.",
"add rejects a title that's already there. complete succeeds only for an existing task that isn't done yet. pending sorts undone tasks by (due, priority, title); overdue keeps that order and filters by <code>is_overdue</code>.",
"<code>tasks = {}</code>. add: raise ValueError on duplicates, else store. complete: get; if None or done return False; set done, return True. pending: <code>sorted(undone, key=lambda t: (t.due, t.priority, t.title))</code>. overdue: <code>[t.title for t in self.pending() if t.is_overdue(today)]</code>.");
HZ("blld-approach-3",
"Extend without editing: a subclass adds the new data (<code>every</code>) and a separate function adds the new behaviour, so the existing classes stay untouched. <code>isinstance</code> tells you whether a task repeats.",
"complete_and_roll first completes the task using the existing method; if that fails, or the task doesn't repeat, there's nothing to roll. Otherwise count how many keys already start with that title to pick the next number, and store a new Recurring task due <code>every</code> days later.",
"Recurring calls <code>super().__init__</code> and stores every. In the function: fetch the task, return None if <code>not todo.complete(title)</code> or it isn't Recurring; <code>n = 1 + count of keys whose part before \"#\" equals the title</code>; store under <code>title + \"#\" + str(n)</code> and return that key.");
HZ("lo36",
"Two half-open intervals [a, b) and [c, d) overlap exactly when <code>a &lt; d and c &lt; b</code>. Choosing \"the smallest room that fits\" means trying rooms sorted by (capacity, name). A counter makes booking ids.",
"A room is free if none of its bookings overlaps the new interval. book walks rooms from smallest to largest, takes the first that fits the group and is free, and records the booking under a new id. cancel deletes by id; agenda lists one room's bookings sorted.",
"Store bookings as id → (who, room, start, end). <code>_free</code>: no booking with the same room where <code>b_start &lt; end and start &lt; b_end</code>. book: loop <code>sorted(rooms, key=lambda r: (rooms[r], r))</code>; on success <code>n += 1</code>, id <code>\"B\" + str(n)</code>. agenda: <code>sorted((s, e, who) ...)</code> for that room.");
