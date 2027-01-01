// Build-ups for the low-level design lessons (part 1): one small design per lesson, written in
// parts. Each part adds a piece; its tests keep the earlier parts' tests.

SER("blld.oop", {c:"lld.oop", tp:"lld", sn:"A payroll for different kinds of staff"}, [
{id:"blld-oop-1",d:"E",t:"An hourly employee with overtime",p:`Write <code>Employee(name, rate)</code> with <code>pay(hours)</code>: rate per hour for the first 40 hours, and 1.5 × rate for every hour after that.`,
sig:"Employee(name, rate)",st:R`class Employee:
    pass`,
T:[["Employee('ann', 20).pay(10)","200.0"],["Employee('ann', 20).pay(45)","950.0"],["Employee('bo', 10).pay(0)","0.0"]],
h:["regular = min(hours, 40); extra = max(0, hours − 40)."],
sol:R`class Employee:
    def __init__(self, name, rate):
        self.name, self.rate = name, rate

    def pay(self, hours):
        return self.rate * min(hours, 40) + 1.5 * self.rate * max(0, hours - 40)`,
w:["A dict per person and a pay function full of special cases.","A class that owns its data and its pay rule.",["Store name and rate","Regular hours","Overtime at 1.5×"],"Paying overtime on all hours once someone passes 40."]},
{id:"blld-oop-2",d:"M",t:"One payroll for all kinds of staff",p:`Write <code>Salaried(name, yearly)</code>, whose weekly pay is <code>round(yearly / 52, 2)</code> whatever the hours, and <code>Contractor(name, rate)</code>, paid rate × hours with no overtime. Both subclass Employee. Then <code>payroll(staff, hours)</code>, where hours maps name → hours worked (missing means 0), returning <code>(pay_by_name, total)</code> with the total rounded to 2 decimals. payroll must not check types.`,
sig:"payroll(staff, hours)",st:R`class Salaried(Employee):
    pass

class Contractor(Employee):
    pass

def payroll(staff, hours):
    pass`,
setup:R`STAFF = [Employee("ann", 20), Salaried("bo", 52000), Contractor("cy", 30)]`,
T:[["payroll(STAFF, {'ann': 45, 'bo': 60, 'cy': 50})","({'ann': 950.0, 'bo': 1000.0, 'cy': 1500}, 3450.0)"],["payroll(STAFF, {})","({'ann': 0.0, 'bo': 1000.0, 'cy': 0}, 1000.0)"],["[isinstance(s, Employee) for s in STAFF]","[True, True, True]"]],
h:["Salaried.__init__ can call super().__init__(name, 0) and keep yearly.","payroll: {s.name: s.pay(hours.get(s.name, 0)) for s in staff}."],
sol:R`class Salaried(Employee):
    def __init__(self, name, yearly):
        super().__init__(name, 0)
        self.yearly = yearly

    def pay(self, hours):
        return round(self.yearly / 52, 2)

class Contractor(Employee):
    def pay(self, hours):
        return self.rate * hours

def payroll(staff, hours):
    pays = {s.name: s.pay(hours.get(s.name, 0)) for s in staff}
    return pays, round(sum(pays.values()), 2)`,
w:["payroll with if kind == 'salaried' branches.","Each class overrides pay(); payroll just calls it.",["Two subclasses","Override pay","Sum without type checks"],"Copying Employee's code into each subclass instead of inheriting."]},
{id:"blld-oop-3",d:"M",t:"Managers and their teams",p:`Write <code>Manager(name, rate)</code>, an Employee with <code>add(person)</code> and a list <code>reports</code>. A manager's pay is their hourly pay plus 50 per direct report. <code>headcount()</code> returns how many people are under them at any depth (reports of reports included).`,
sig:"Manager(name, rate)",st:R`class Manager(Employee):
    pass`,
T:[["(lambda m: (m.add(Employee('a', 10)), m.add(Contractor('b', 10)), m.pay(40))[2])(Manager('max', 30))","1300.0"],["(lambda top, mid: (mid.add(Employee('a', 1)), mid.add(Employee('b', 1)), top.add(mid), top.add(Salaried('c', 1)), top.headcount(), mid.headcount())[4:])(Manager('top', 1), Manager('mid', 1))","(4, 2)"],["Manager('solo', 10).headcount()","0"]],
h:["pay: super().pay(hours) + 50 * len(self.reports).","headcount: each report counts 1, plus their own headcount if they have one (getattr(r, 'headcount', None))."],
sol:R`class Manager(Employee):
    def __init__(self, name, rate):
        super().__init__(name, rate)
        self.reports = []

    def add(self, person):
        self.reports.append(person)

    def pay(self, hours):
        return super().pay(hours) + 50 * len(self.reports)

    def headcount(self):
        return sum(1 + (r.headcount() if isinstance(r, Manager) else 0) for r in self.reports)`,
w:["A separate list of who reports to whom, outside the objects.","A manager holds its reports; headcount recurses.",["Manager extends Employee","super().pay plus a bonus","Recursive headcount"],"Forgetting super().__init__, so rate and name are missing."]}]);

SER("blld.solid", {c:"lld.solid", tp:"lld", sn:"A report tool split into responsibilities"}, [
{id:"blld-solid-1",d:"E",t:"A parser that only parses",p:`Write <code>parse_csv(text)</code>: the first line holds column names, each later line a row. Return a list of dicts. Values made only of digits become ints. Skip blank lines. A line with only spaces counts as blank.`,
sig:"parse_csv(text)",st:R`def parse_csv(text):
    pass`,
T:[["parse_csv('name,qty\\napple,3\\npear,12')","[{'name': 'apple', 'qty': 3}, {'name': 'pear', 'qty': 12}]"],["parse_csv('a,b\\n\\nx,y\\n')","[{'a': 'x', 'b': 'y'}]"],["parse_csv('h')","[]"]],
h:["lines = [l for l in text.splitlines() if l.strip()]; header = lines[0].split(',').","int(v) if v.isdigit() else v."],
sol:R`def parse_csv(text):
    lines = [l for l in text.splitlines() if l.strip()]
    header = lines[0].split(",")
    rows = []
    for line in lines[1:]:
        vals = [int(v) if v.isdigit() else v for v in line.split(",")]
        rows.append(dict(zip(header, vals)))
    return rows`,
w:["One function that parses, formats and prints.","A function that only parses.",["Split lines","Header","Rows as dicts"],"Including blank lines as empty rows."]},
{id:"blld-solid-2",d:"M",t:"Formatters you can add without editing",p:`Write <code>to_markdown(rows)</code> (a table: "| a | b |", then "| --- | --- |", then one line per row, joined with newlines) and <code>to_csv(rows)</code> (header line, then rows), a dict <code>FORMATS</code> from name to formatter, and <code>render(rows, fmt)</code> that looks the formatter up (unknown: <code>ValueError</code>). Column order is the first row's key order; no rows gives an empty string.`,
sig:"render(rows, fmt)",st:R`def to_markdown(rows):
    pass

def to_csv(rows):
    pass

FORMATS = {}

def render(rows, fmt):
    pass`,
setup:R`ROWS = [{"name": "apple", "qty": 3}, {"name": "pear", "qty": 12}]

def err(f):
    try:
        return f()
    except Exception as e:
        return type(e).__name__`,
T:[["render(ROWS, 'md')","'| name | qty |\\n| --- | --- |\\n| apple | 3 |\\n| pear | 12 |'"],["render(ROWS, 'csv')","'name,qty\\napple,3\\npear,12'"],["[render([], 'md'), err(lambda: render(ROWS, 'pdf'))]","['', 'ValueError']"]],
h:["cols = list(rows[0]); a line is '| ' + ' | '.join(str(r[c]) for c in cols) + ' |'.","FORMATS = {'md': to_markdown, 'csv': to_csv}."],
sol:R`def to_markdown(rows):
    if not rows:
        return ""
    cols = list(rows[0])
    line = lambda vals: "| " + " | ".join(str(v) for v in vals) + " |"
    out = [line(cols), line(["---"] * len(cols))]
    out += [line(r[c] for c in cols) for r in rows]
    return "\n".join(out)

def to_csv(rows):
    if not rows:
        return ""
    cols = list(rows[0])
    return "\n".join([",".join(cols)] + [",".join(str(r[c]) for c in cols) for r in rows])

FORMATS = {"md": to_markdown, "csv": to_csv}

def render(rows, fmt):
    if fmt not in FORMATS:
        raise ValueError("unknown format " + fmt)
    return FORMATS[fmt](rows)`,
w:["An if/elif per format inside the report function.","A registry of formatters (open for extension, closed for modification).",["Two formatters","A dict of them","Look up and call"],"Crashing on an empty report."]},
{id:"blld-solid-3",d:"M",t:"A report that depends on interfaces",p:`Write <code>Report(source, formatter, sink)</code> with <code>run()</code>: <code>source.read()</code> returns CSV text, <code>formatter(rows)</code> returns a string, and <code>sink.write(text)</code> stores it. run returns the number of rows. Report must work with any objects that have those methods, such as the fakes in the tests (dependency inversion).`,
sig:"Report(source, formatter, sink)",st:R`class Report:
    pass`,
setup:R`ROWS = [{"name": "apple", "qty": 3}, {"name": "pear", "qty": 12}]

def err(f):
    try:
        return f()
    except Exception as e:
        return type(e).__name__

class TextSource:
    def __init__(self, text): self.text = text
    def read(self): return self.text

class MemorySink:
    def __init__(self): self.out = []
    def write(self, s): self.out.append(s)

def go(text, fmt):
    sink = MemorySink()
    n = Report(TextSource(text), FORMATS[fmt], sink).run()
    return n, sink.out`,
T:[["go('name,qty\\napple,3', 'md')","(1, ['| name | qty |\\n| --- | --- |\\n| apple | 3 |'])"],["go('x\\n1\\n2\\n3', 'csv')","(3, ['x\\n1\\n2\\n3'])"],["go('only,header', 'csv')","(0, [''])"]],
h:["run(): rows = parse_csv(self.source.read()); self.sink.write(self.formatter(rows)); return len(rows)."],
sol:R`class Report:
    def __init__(self, source, formatter, sink):
        self.source, self.formatter, self.sink = source, formatter, sink

    def run(self):
        rows = parse_csv(self.source.read())
        self.sink.write(self.formatter(rows))
        return len(rows)`,
w:["Report opens files and prints directly, so it can't be tested without a disk.","Inject the source, formatter and sink.",["Read","Parse","Format","Write"],"Creating the file source inside Report: then you can't swap it for a fake."]}]);

SER("blld.uml", {c:"lld.uml", tp:"lld", sn:"Reading a class diagram written as text"}, [
{id:"blld-uml-1",d:"E",t:"Read a class diagram's arrows",p:`Class diagrams in text tools (like Mermaid) use arrows: <code>A --|&gt; B</code> inherits, <code>A *-- B</code> composes, <code>A o-- B</code> aggregates, <code>A ..&gt; B</code> depends, <code>A --&gt; B</code> associates. Write <code>parse(lines)</code> returning a list of <code>(kind, a, b)</code> with kinds inherits / composes / aggregates / depends / associates. Ignore blank lines.`,
sig:"parse(lines)",st:R`def parse(lines):
    pass`,
setup:R`DIAGRAM = ["Car --|> Vehicle", "Truck --|> Vehicle", "Vehicle *-- Engine", "Engine *-- Piston",
           "Car o-- Driver", "", "Garage ..> Car", "Driver --> License"]`,
T:[["parse(DIAGRAM)[:3]","[('inherits', 'Car', 'Vehicle'), ('inherits', 'Truck', 'Vehicle'), ('composes', 'Vehicle', 'Engine')]"],["parse(DIAGRAM)[3:]","[('composes', 'Engine', 'Piston'), ('aggregates', 'Car', 'Driver'), ('depends', 'Garage', 'Car'), ('associates', 'Driver', 'License')]"],["parse([])","[]"]],
h:["ARROWS = {'--|>': 'inherits', '*--': 'composes', ...}; a, arrow, b = line.split()."],
sol:R`ARROWS = {"--|>": "inherits", "*--": "composes", "o--": "aggregates", "..>": "depends", "-->": "associates"}

def parse(lines):
    out = []
    for line in lines:
        if line.strip():
            a, arrow, b = line.split()
            out.append((ARROWS[arrow], a, b))
    return out`,
w:["A chain of if 'o--' in line checks.","Split into three tokens and look the arrow up.",["Skip blanks","Split","Map the arrow"],"Checking '-->' before '--|>' with substring tests mixes them up."]},
{id:"blld-uml-2",d:"M",t:"Every ancestor of a class",p:`Write <code>ancestors(edges, cls)</code> returning the sorted list of every class cls inherits from, directly or indirectly (through chains of inherits edges). A class can have several parents.`,
sig:"ancestors(edges, cls)",st:R`def ancestors(edges, cls):
    pass`,
T:[["ancestors(parse(DIAGRAM), 'Car')","['Vehicle']"],["ancestors(parse(['A --|> B', 'B --|> C', 'A --|> D', 'D --|> C']), 'A')","['B', 'C', 'D']"],["ancestors(parse(DIAGRAM), 'Engine')","[]"]],
h:["Walk upward with a stack or recursion, collecting parents into a set."],
sol:R`def ancestors(edges, cls):
    found, stack = set(), [cls]
    while stack:
        c = stack.pop()
        for kind, a, b in edges:
            if kind == "inherits" and a == c and b not in found:
                found.add(b)
                stack.append(b)
    return sorted(found)`,
w:["Only look one level up.","Graph walk over inherits edges.",["Start at cls","Follow inherits upward","Collect in a set"],"Counting a shared grandparent twice (diamond)."]},
{id:"blld-uml-3",d:"M",t:"What is destroyed with an object?",p:`Composition means the part lives and dies with the whole; aggregation and association don't. A class also owns what its ancestors compose. Write <code>dies_with(edges, cls)</code>: the sorted list of classes whose objects are destroyed when a cls object is, following composes edges from cls and from all its ancestors, and then from those parts in turn.`,
sig:"dies_with(edges, cls)",st:R`def dies_with(edges, cls):
    pass`,
T:[["dies_with(parse(DIAGRAM), 'Car')","['Engine', 'Piston']"],["dies_with(parse(DIAGRAM), 'Garage')","[]"],["dies_with(parse(['A *-- B', 'B o-- C', 'B *-- D']), 'A')","['B', 'D']"]],
h:["Owners to expand = cls plus ancestors(edges, cls); a part found also needs its own ancestors' compositions.","Use a work list of classes whose composes edges you still have to follow."],
sol:R`def dies_with(edges, cls):
    found = set()
    todo = [cls] + ancestors(edges, cls)
    seen = set(todo)
    while todo:
        c = todo.pop()
        for kind, a, b in edges:
            if kind == "composes" and a == c and b not in found:
                found.add(b)
                for x in [b] + ancestors(edges, b):
                    if x not in seen:
                        seen.add(x)
                        todo.append(x)
    return sorted(found)`,
w:["Treat every arrow as ownership.","Follow only composition, including inherited parts.",["Start from cls and ancestors","Follow composes transitively","Ignore o--, -->, ..>"],"Deleting the Driver with the Car: aggregation means it survives."]}]);

SER("blld.composition", {c:"lld.composition", tp:"lld", sn:"A duel between characters built from parts"}, [
{id:"blld-composition-1",d:"E",t:"Weapons and armour",p:`Write <code>Weapon(name, damage)</code>, <code>Armor(name, block)</code> and <code>hit(weapon, armor)</code>: the damage that gets through, weapon damage minus armour block, never below 0. A missing weapon (None) does 1 damage; missing armour (None) blocks 0.`,
sig:"hit(weapon, armor)",st:R`class Weapon:
    pass

class Armor:
    pass

def hit(weapon, armor):
    pass`,
T:[["hit(Weapon('axe', 7), Armor('mail', 3))","4"],["hit(Weapon('stick', 2), Armor('plate', 5))","0"],["[hit(None, None), hit(Weapon('bow', 4), None)]","[1, 4]"]],
h:["dmg = weapon.damage if weapon else 1; block = armor.block if armor else 0."],
sol:R`class Weapon:
    def __init__(self, name, damage):
        self.name, self.damage = name, damage

class Armor:
    def __init__(self, name, block):
        self.name, self.block = name, block

def hit(weapon, armor):
    dmg = weapon.damage if weapon else 1
    block = armor.block if armor else 0
    return max(0, dmg - block)`,
w:["Warrior, ArmoredWarrior, ArmoredArcher... a class per combination.","Small part objects combined freely.",["Two part classes","Defaults for missing parts","Clamp at 0"],"Negative damage healing the defender."]},
{id:"blld-composition-2",d:"M",t:"A character made of parts",p:`Write <code>Character(name, hp, weapon=None, armor=None)</code> with <code>equip(part)</code> (a Weapon goes in the weapon slot, an Armor in the armour slot, replacing what was there), <code>attack(other)</code> (other loses <code>hit(self.weapon, other.armor)</code> hp; returns the damage) and <code>alive()</code> (True while hp is above 0).`,
sig:"Character(name, hp, weapon=None, armor=None)",st:R`class Character:
    pass`,
T:[["(lambda a, b: [a.attack(b), b.hp, b.alive()])(Character('ann', 10, Weapon('axe', 7)), Character('orc', 5, armor=Armor('hide', 1)))","[6, -1, False]"],["(lambda a: (a.equip(Weapon('bow', 4)), a.equip(Armor('mail', 2)), a.equip(Weapon('sword', 6)), a.weapon.name, a.armor.name)[3:])(Character('ann', 10))","('sword', 'mail')"],["(lambda a, b: [a.attack(b), a.attack(b), b.hp])(Character('x', 1), Character('y', 3, armor=Armor('a', 0)))","[1, 1, 1]"]],
h:["equip: if isinstance(part, Weapon): self.weapon = part, else self.armor = part."],
sol:R`class Character:
    def __init__(self, name, hp, weapon=None, armor=None):
        self.name, self.hp, self.weapon, self.armor = name, hp, weapon, armor

    def equip(self, part):
        if isinstance(part, Weapon):
            self.weapon = part
        else:
            self.armor = part

    def attack(self, other):
        dmg = hit(self.weapon, other.armor)
        other.hp -= dmg
        return dmg

    def alive(self):
        return self.hp > 0`,
w:["Damage numbers stored on the character class itself.","The character delegates damage to its parts.",["Slots for parts","equip swaps a part","attack uses hit()"],"Subclassing Character for every weapon."]},
{id:"blld-composition-3",d:"M",t:"Enchantments and a duel",p:`Write <code>Enchanted(weapon, bonus)</code>, which looks like a Weapon to everyone (it has name and damage) but adds bonus damage, and can wrap another Enchanted. Its name is the inner name + "+". Then <code>duel(a, b, max_rounds=100)</code>: a attacks, then b if still alive, round after round, until someone dies. Return <code>(winner_name, rounds)</code>, or <code>(None, max_rounds)</code> if neither dies.`,
sig:"duel(a, b, max_rounds=100)",st:R`class Enchanted:
    pass

def duel(a, b, max_rounds=100):
    pass`,
T:[["(lambda w: [w.name, w.damage, hit(w, Armor('mail', 3))])(Enchanted(Enchanted(Weapon('axe', 5), 2), 1))","['axe++', 8, 5]"],["duel(Character('ann', 10, Weapon('axe', 4)), Character('orc', 12, Weapon('club', 3), Armor('hide', 1)))","('ann', 4)"],["duel(Character('a', 5, None, Armor('x', 9)), Character('b', 5, None, Armor('y', 9)), 7)","(None, 7)"]],
h:["Enchanted.damage can be a property: return self.inner.damage + self.bonus.","Count rounds; check alive() after each attack."],
sol:R`class Enchanted:
    def __init__(self, weapon, bonus):
        self.inner, self.bonus = weapon, bonus
        self.name = weapon.name + "+"

    @property
    def damage(self):
        return self.inner.damage + self.bonus

def duel(a, b, max_rounds=100):
    for r in range(1, max_rounds + 1):
        a.attack(b)
        if not b.alive():
            return (a.name, r)
        b.attack(a)
        if not a.alive():
            return (b.name, r)
    return (None, max_rounds)`,
w:["A FireAxe class, an IceAxe class, a FireIceAxe class...","A wrapper part that composes with any weapon.",["Wrap and add bonus","Same interface as Weapon","Alternate attacks"],"Letting the dead defender strike back in the same round."]}]);

SER("blld.creational", {c:"lld.creational", tp:"lld", sn:"Three ways to create objects"}, [
{id:"blld-creational-1",d:"E",t:"One shared config",p:`Write a class <code>Config</code> with <code>set(key, value)</code> and <code>get(key, default=None)</code>, and a function <code>get_config()</code> that always returns the same Config object (create it on the first call). This is the singleton idea, done the simple Python way.`,
sig:"get_config()",st:R`class Config:
    pass

def get_config():
    pass`,
T:[["get_config() is get_config()","True"],["(get_config().set('debug', True), get_config().get('debug'))[1]","True"],["[get_config().get('missing'), get_config().get('missing', 5)]","[None, 5]"]],
h:["Keep a module-level _instance = None; create it the first time."],
sol:R`class Config:
    def __init__(self):
        self.values = {}

    def set(self, key, value):
        self.values[key] = value

    def get(self, key, default=None):
        return self.values.get(key, default)

_instance = None

def get_config():
    global _instance
    if _instance is None:
        _instance = Config()
    return _instance`,
w:["Every module builds its own Config, so settings disagree.","One lazily created shared instance.",["A plain class","A module-level holder","Create on first use"],"Overriding __new__ in clever ways that break subclassing and tests."]},
{id:"blld-creational-2",d:"M",t:"A factory that classes register with",p:`Write a dict <code>EXPORTERS</code>, a decorator <code>register(name)</code> that stores the decorated class under name and returns the class unchanged, and <code>create(name, *args)</code> that builds one (<code>ValueError</code> for unknown names). Use it to register <code>CsvExporter(sep=",")</code> as "csv" and <code>JsonExporter()</code> as "json", each with <code>export(rows)</code> for a list of lists: CSV joins with sep and newlines; JSON is <code>json.dumps(rows)</code>.`,
sig:"create(name, *args)",st:R`import json

EXPORTERS = {}

def register(name):
    pass

def create(name, *args):
    pass`,
setup:R`def err(f):
    try:
        return f()
    except Exception as e:
        return type(e).__name__`,
T:[["create('csv').export([[1, 2], [3, 4]])","'1,2\\n3,4'"],["[create('csv', ';').export([['a', 'b']]), create('json').export([[1]])]","['a;b', '[[1]]']"],["[sorted(EXPORTERS), err(lambda: create('xml'))]","[['csv', 'json'], 'ValueError']"]],
h:["def register(name): def deco(cls): EXPORTERS[name] = cls; return cls; return deco."],
sol:R`import json

EXPORTERS = {}

def register(name):
    def deco(cls):
        EXPORTERS[name] = cls
        return cls
    return deco

def create(name, *args):
    if name not in EXPORTERS:
        raise ValueError("unknown exporter " + name)
    return EXPORTERS[name](*args)

@register("csv")
class CsvExporter:
    def __init__(self, sep=","):
        self.sep = sep
    def export(self, rows):
        return "\n".join(self.sep.join(str(v) for v in r) for r in rows)

@register("json")
class JsonExporter:
    def export(self, rows):
        return json.dumps(rows)`,
w:["A create() with an if per class that someone must edit for every new exporter.","Classes register themselves; the factory just looks up.",["Decorator stores the class","create() looks it up","Unknown names fail loudly"],"Forgetting to return cls, which turns the class name into None."]},
{id:"blld-creational-3",d:"M",t:"Clone from a prototype",p:`Write <code>clone(obj, **changes)</code>: a deep copy of obj with the given attributes changed. Changing the copy (even nested lists inside it) must never change the original. Then <code>Document(title, sections, style)</code> (sections a list of strings, style a dict) so you can stamp out documents from a template.`,
sig:"clone(obj, **changes)",st:R`import copy

def clone(obj, **changes):
    pass

class Document:
    pass`,
setup:R`def err(f):
    try:
        return f()
    except Exception as e:
        return type(e).__name__

def stamp():
    base = Document("Template", ["Intro", "Body"], {"font": "serif"})
    a = clone(base, title="Q1 report")
    a.sections.append("Q1 numbers")
    a.style["font"] = "sans"
    return [base.title, base.sections, base.style, a.title, a.sections, a.style]`,
T:[["stamp()","['Template', ['Intro', 'Body'], {'font': 'serif'}, 'Q1 report', ['Intro', 'Body', 'Q1 numbers'], {'font': 'sans'}]"],["(lambda d: (d.title, d.sections))(clone(Document('t', ['x'], {}), sections=['y', 'z']))","('t', ['y', 'z'])"],["(lambda src: (clone(src)[1].append(3), src)[1])([1, [2]])","[1, [2]]"]],
h:["new = copy.deepcopy(obj); for k, v in changes.items(): setattr(new, k, v)."],
sol:R`import copy

def clone(obj, **changes):
    new = copy.deepcopy(obj)
    for k, v in changes.items():
        setattr(new, k, v)
    return new

class Document:
    def __init__(self, title, sections, style):
        self.title, self.sections, self.style = title, sections, style`,
w:["copy.copy: the clone shares lists with the template.","Deep copy, then apply the changes.",["deepcopy","setattr each change"],"A shallow copy: appending to a.sections changes the template."]}]);

SER("blld.strategy", {c:"lld.strategy", tp:"lld", sn:"A route planner with pluggable costs"}, [
{id:"blld-strategy-1",d:"E",t:"The fastest route",p:`Routes are dicts with name, minutes, km and tolls. Write <code>fastest(routes)</code> returning the name of the route with the fewest minutes (ties: the first one).`,
sig:"fastest(routes)",st:R`def fastest(routes):
    pass`,
setup:R`ROUTES = [{"name": "highway", "minutes": 30, "km": 40, "tolls": 5},
          {"name": "city", "minutes": 45, "km": 22, "tolls": 0},
          {"name": "scenic", "minutes": 70, "km": 35, "tolls": 0},
          {"name": "bridge", "minutes": 30, "km": 30, "tolls": 8}]`,
T:[["fastest(ROUTES)","'highway'"],["fastest(ROUTES[1:3])","'city'"],["fastest([ROUTES[2]])","'scenic'"]],
h:["min(routes, key=lambda r: r['minutes'])['name'] keeps the first on ties."],
sol:R`def fastest(routes):
    return min(routes, key=lambda r: r["minutes"])["name"]`,
w:["-","min with a key.",["Key on minutes","Return the name"],"Sorting the whole list just to take the first."]},
{id:"blld-strategy-2",d:"M",t:"Choose a route strategy by name",p:`Write a dict <code>STRATEGIES</code> of cost functions (lower is better): "fastest" (minutes), "shortest" (km) and "cheapest" (km × 0.12 + tolls), and <code>choose(routes, strategy)</code>, where strategy is a name from STRATEGIES or any function of a route. Ties go to the first route. Unknown names raise <code>ValueError</code>.`,
sig:"choose(routes, strategy)",setup:R`ROUTES = [{"name": "highway", "minutes": 30, "km": 40, "tolls": 5},
          {"name": "city", "minutes": 45, "km": 22, "tolls": 0},
          {"name": "scenic", "minutes": 70, "km": 35, "tolls": 0},
          {"name": "bridge", "minutes": 30, "km": 30, "tolls": 8}]

def err(f):
    try:
        return f()
    except Exception as e:
        return type(e).__name__`,st:R`STRATEGIES = {}

def choose(routes, strategy):
    pass`,
T:[["[choose(ROUTES, s) for s in ('fastest', 'shortest', 'cheapest')]","['highway', 'city', 'city']"],["choose(ROUTES, lambda r: -r['km'])","'highway'"],["err(lambda: choose(ROUTES, 'nicest'))","'ValueError'"]],
h:["cost = STRATEGIES[strategy] if isinstance(strategy, str) else strategy."],
sol:R`STRATEGIES = {
    "fastest": lambda r: r["minutes"],
    "shortest": lambda r: r["km"],
    "cheapest": lambda r: r["km"] * 0.12 + r["tolls"],
}

def choose(routes, strategy):
    if isinstance(strategy, str):
        if strategy not in STRATEGIES:
            raise ValueError("unknown strategy " + strategy)
        strategy = STRATEGIES[strategy]
    return min(routes, key=strategy)["name"]`,
w:["A choose() with a branch per strategy name.","Strategies are interchangeable cost functions.",["A dict of named strategies","Accept a custom function too","min by cost"],"Special-casing each new strategy inside choose()."]},
{id:"blld-strategy-3",d:"M",t:"Mix route strategies with weights",p:`Write <code>weighted(weights)</code>, where weights maps strategy names to how much each counts, returning a new strategy function: the weighted sum of those costs. It must work with <code>choose</code>. Then <code>rank(routes, strategy)</code> returning all names from best to worst (stable on ties).`,
sig:"weighted(weights) / rank(routes, strategy)",st:R`def weighted(weights):
    pass

def rank(routes, strategy):
    pass`,
T:[["choose(ROUTES, weighted({'fastest': 1, 'cheapest': 5}))","'city'"],["rank(ROUTES, weighted({'shortest': 1}))","['city', 'bridge', 'scenic', 'highway']"],["rank(ROUTES, 'cheapest')","['city', 'scenic', 'highway', 'bridge']"]],
h:["return lambda r: sum(w * STRATEGIES[name](r) for name, w in weights.items()).","rank: resolve the strategy like choose does, then sorted(...)."],
sol:R`def weighted(weights):
    return lambda r: sum(w * STRATEGIES[name](r) for name, w in weights.items())

def rank(routes, strategy):
    cost = STRATEGIES[strategy] if isinstance(strategy, str) else strategy
    return [r["name"] for r in sorted(routes, key=cost)]`,
w:["A new hard-coded strategy for each combination users ask for.","Build strategies from other strategies.",["Weighted sum","Returns a function","Rank by it"],"Returning a number from weighted() instead of a function."]}]);

SER("blld.observer", {c:"lld.observer", tp:"lld", sn:"A stock ticker with alerts"}, [
{id:"blld-observer-1",d:"E",t:"A ticker that notifies on change",p:`Write <code>Ticker</code> with <code>subscribe(fn)</code> and <code>update(symbol, price)</code>. update calls every subscriber with one tuple <code>(symbol, price)</code>, but only if the price differs from the last price seen for that symbol (the first price always counts). Return how many subscribers were called.`,
sig:"Ticker",st:R`class Ticker:
    pass`,
setup:R`def feed(updates, *subs):
    t = Ticker()
    for s in subs:
        t.subscribe(s)
    return [t.update(sym, p) for sym, p in updates]`,
T:[["(lambda log: (feed([('ACME', 10), ('ACME', 10), ('ACME', 11)], log.append), log))([])","([1, 0, 1], [('ACME', 10), ('ACME', 11)])"],["feed([('A', 1), ('B', 1), ('A', 1)], lambda u: None, lambda u: None)","[2, 2, 0]"],["feed([('A', 1)])","[0]"]],
h:["Keep self.last = {}; skip when self.last.get(symbol) == price."],
sol:R`class Ticker:
    def __init__(self):
        self.subs = []
        self.last = {}

    def subscribe(self, fn):
        self.subs.append(fn)

    def update(self, symbol, price):
        if self.last.get(symbol) == price:
            return 0
        self.last[symbol] = price
        for fn in self.subs:
            fn((symbol, price))
        return len(self.subs)`,
w:["Subscribers poll the ticker every second.","Push changes to subscribers.",["Remember last prices","Skip unchanged","Call everyone"],"Notifying on every tick even when nothing changed."]},
{id:"blld-observer-2",d:"M",t:"A price alert that fires on crossing",p:`Write <code>crossing_alert(limit, log)</code> returning a subscriber function. It appends <code>"SYM above LIMIT"</code> to log when a symbol's price goes from ≤ limit (or no price yet) to &gt; limit, and <code>"SYM below LIMIT"</code> when it goes from &gt; limit back to ≤ limit. Staying on one side says nothing. Each symbol is tracked separately.`,
sig:"crossing_alert(limit, log)",st:R`def crossing_alert(limit, log):
    pass`,
T:[["(lambda log: (feed([('A', 9), ('A', 12), ('A', 15), ('A', 8)], crossing_alert(10, log)), log)[1])([])","['A above 10', 'A below 10']"],["(lambda log: (feed([('A', 11), ('B', 5), ('B', 20)], crossing_alert(10, log)), log)[1])([])","['A above 10', 'B above 10']"],["(lambda log: (feed([('A', 10), ('A', 10.5), ('A', 10)], crossing_alert(10, log)), log)[1])([])","['A above 10', 'A below 10']"]],
h:["Keep a dict above = {} inside crossing_alert; the inner function closes over it.","The subscriber receives one tuple (symbol, price)."],
sol:R`def crossing_alert(limit, log):
    above = {}
    def on_price(update):
        sym, price = update
        now = price > limit
        if now != above.get(sym, False):
            log.append(sym + (" above " if now else " below ") + str(limit))
        above[sym] = now
    return on_price`,
w:["Alert on every price above the limit (spam).","Remember which side each symbol is on.",["Closure keeps state","Compare sides","Log only changes"],"Sharing one 'above' flag across all symbols."]},
{id:"blld-observer-3",d:"M",t:"A moving-average subscriber",p:`Write <code>moving_average(n, out)</code> returning a subscriber that keeps the last n prices per symbol and, once it has n of them, appends <code>(symbol, average rounded to 2)</code> to out after every update.`,
sig:"moving_average(n, out)",st:R`from collections import deque

def moving_average(n, out):
    pass`,
T:[["(lambda out: (feed([('A', 1), ('A', 2), ('A', 3), ('A', 5)], moving_average(2, out)), out)[1])([])","[('A', 1.5), ('A', 2.5), ('A', 4.0)]"],["(lambda out: (feed([('A', 1), ('B', 10), ('A', 4), ('B', 20)], moving_average(2, out)), out)[1])([])","[('A', 2.5), ('B', 15.0)]"],["(lambda out, log: (feed([('A', 1), ('A', 2), ('A', 3)], moving_average(3, out), crossing_alert(2, log)), out, log)[1:])([], [])","([('A', 2.0)], ['A above 2'])"]],
h:["windows = {}; w = windows.setdefault(sym, deque(maxlen=n))."],
sol:R`from collections import deque

def moving_average(n, out):
    windows = {}
    def on_price(update):
        sym, price = update
        w = windows.setdefault(sym, deque(maxlen=n))
        w.append(price)
        if len(w) == n:
            out.append((sym, round(sum(w) / n, 2)))
    return on_price`,
w:["Put average logic inside the Ticker.","Another independent subscriber; the ticker doesn't change.",["deque with maxlen per symbol","Average once full"],"Recomputing from the whole price history each time."]}]);

SER("blld.decorator", {c:"lld.decorator", tp:"lld", sn:"Text streams wrapped in layers"}, [
{id:"blld-decorator-1",d:"E",t:"A text source and its first wrapper",p:`Write <code>Text(text)</code> with <code>lines()</code> returning its lines (str.splitlines), and <code>Strip(inner)</code>, which wraps anything with lines() and returns the same lines with surrounding spaces removed.`,
sig:"Text(text) / Strip(inner)",st:R`class Text:
    pass

class Strip:
    pass`,
T:[["Text('a\\n b \\nc').lines()","['a', ' b ', 'c']"],["Strip(Text('  a\\n b ')).lines()","['a', 'b']"],["Strip(Strip(Text(' x '))).lines()","['x']"]],
h:["Strip.lines: [l.strip() for l in self.inner.lines()]."],
sol:R`class Text:
    def __init__(self, text):
        self.text = text
    def lines(self):
        return self.text.splitlines()

class Strip:
    def __init__(self, inner):
        self.inner = inner
    def lines(self):
        return [l.strip() for l in self.inner.lines()]`,
w:["Text gets a strip=True flag, then a number=True flag, then...","Wrappers with the same lines() interface.",["Source","Wrapper calls inner.lines()"],"Wrappers that change the inner object instead of returning new lines."]},
{id:"blld-decorator-2",d:"M",t:"More text layers",p:`Write <code>SkipBlank(inner)</code> (drops empty lines), <code>Numbered(inner)</code> (prefixes "1: ", "2: ", ...) and <code>Grep(inner, word)</code> (keeps lines containing word). Order matters: numbering before or after skipping blanks gives different numbers.`,
sig:"SkipBlank / Numbered / Grep",st:R`class SkipBlank:
    pass

class Numbered:
    pass

class Grep:
    pass`,
setup:R`DOC = "error: disk\n\n  ok: boot\nerror: net  \n"`,
T:[["Numbered(SkipBlank(Strip(Text(DOC)))).lines()","['1: error: disk', '2: ok: boot', '3: error: net']"],["SkipBlank(Numbered(Strip(Text(DOC)))).lines()","['1: error: disk', '2: ', '3: ok: boot', '4: error: net']"],["Grep(Numbered(SkipBlank(Text(DOC))), 'error').lines()","['1: error: disk', '3: error: net  ']"]],
h:["Numbered: [str(i) + ': ' + l for i, l in enumerate(self.inner.lines(), 1)]."],
sol:R`class SkipBlank:
    def __init__(self, inner):
        self.inner = inner
    def lines(self):
        return [l for l in self.inner.lines() if l]

class Numbered:
    def __init__(self, inner):
        self.inner = inner
    def lines(self):
        return [str(i) + ": " + l for i, l in enumerate(self.inner.lines(), 1)]

class Grep:
    def __init__(self, inner, word):
        self.inner, self.word = inner, word
    def lines(self):
        return [l for l in self.inner.lines() if self.word in l]`,
w:["One class with every option as a flag and a fixed order.","Stackable wrappers; the stack order is the processing order.",["Three wrappers","Each calls inner.lines()"],"SkipBlank after Numbered never skips anything: '2: ' isn't blank."]},
{id:"blld-decorator-3",d:"M",t:"Build a text pipeline from a recipe",p:`Write <code>pipeline(text, steps)</code>, where steps is a list of wrapper names (and arguments) applied from the inside out: <code>["strip", "skip", ("grep", "error"), "number"]</code>. Use a dict from name to wrapper class. Return the final lines. Unknown names raise <code>ValueError</code>.`,
sig:"pipeline(text, steps)",st:R`def pipeline(text, steps):
    pass`,
T:[["pipeline(DOC, ['strip', 'skip', ('grep', 'error'), 'number'])","['1: error: disk', '2: error: net']"],["pipeline(DOC, [])","['error: disk', '', '  ok: boot', 'error: net  ']"],["pipeline('b\\na', ['number', 'number'])","['1: 1: b', '2: 2: a']"]],
h:["A step is either a string or a tuple (name, *args): normalise with if isinstance(step, str): step = (step,)."],
sol:R`WRAPPERS = {"strip": Strip, "skip": SkipBlank, "number": Numbered, "grep": Grep}

def pipeline(text, steps):
    stream = Text(text)
    for step in steps:
        if isinstance(step, str):
            step = (step,)
        name, *args = step
        if name not in WRAPPERS:
            raise ValueError("unknown step " + name)
        stream = WRAPPERS[name](stream, *args)
    return stream.lines()`,
w:["Hand-nesting constructor calls everywhere.","Fold a list of wrappers over the source.",["Normalise steps","Look up the class","Wrap in order"],"Applying the steps in reverse order."]}]);

SER("blld.state", {c:"lld.state", tp:"lld", sn:"A document publishing workflow"}, [
{id:"blld-state-1",d:"E",t:"A document's allowed steps",p:`A document moves through draft → review → published → archived. Write <code>step(state, action, role)</code> returning the next state, or None if not allowed:<ul><li>draft + submit (author) → review</li><li>review + approve (editor) → published</li><li>review + reject (editor) → draft</li><li>published + archive (admin) → archived</li></ul>`,
sig:"step(state, action, role)",st:R`def step(state, action, role):
    pass`,
T:[["step('draft', 'submit', 'author')","'review'"],["[step('review', 'approve', 'author'), step('review', 'reject', 'editor')]","[None, 'draft']"],["[step('published', 'archive', 'admin'), step('archived', 'submit', 'author')]","['archived', None]"]],
h:["RULES = {('draft', 'submit'): ('author', 'review'), ...}."],
sol:R`RULES = {
    ("draft", "submit"): ("author", "review"),
    ("review", "approve"): ("editor", "published"),
    ("review", "reject"): ("editor", "draft"),
    ("published", "archive"): ("admin", "archived"),
}

def step(state, action, role):
    rule = RULES.get((state, action))
    if rule and rule[0] == role:
        return rule[1]
    return None`,
w:["if/elif on state, then on action, then on role.","A table of (state, action) → (role, next).",["Look up the rule","Check the role","Return next or None"],"Letting authors approve their own documents."]},
{id:"blld-state-2",d:"M",t:"Replay a document's life",p:`Write <code>replay(actions)</code>, where actions is a list of <code>(action, role)</code>, starting from draft. Skip any action that isn't allowed. Return <code>(final_state, rejected)</code> where rejected lists the indexes of skipped actions.`,
sig:"replay(actions)",st:R`def replay(actions):
    pass`,
T:[["replay([('submit', 'author'), ('reject', 'editor'), ('submit', 'author'), ('approve', 'editor')])","('published', [])"],["replay([('approve', 'editor'), ('submit', 'editor'), ('submit', 'author')])","('review', [0, 1])"],["replay([])","('draft', [])"]],
h:["nxt = step(state, a, r); if nxt is None: rejected.append(i) else state = nxt."],
sol:R`def replay(actions):
    state, rejected = "draft", []
    for i, (action, role) in enumerate(actions):
        nxt = step(state, action, role)
        if nxt is None:
            rejected.append(i)
        else:
            state = nxt
    return state, rejected`,
w:["-","Fold the actions through step().",["Start in draft","Apply or record a rejection"],"Stopping at the first rejected action."]},
{id:"blld-state-3",d:"M",t:"The State pattern with objects",p:`Model a document's life as state classes. The rules: draft + submit (author) → review; review + approve (editor) → published; review + reject (editor) → draft; published + archive (admin) → archived. <code>Draft</code>, <code>Review</code>, <code>Published</code> and <code>Archived</code> each have <code>name</code> and <code>handle(doc, action, role)</code> returning the next state object (or itself when the action isn't allowed). Review also counts rejections on the document: after 2 rejections, a third reject archives the document directly. <code>Doc()</code> starts in Draft, has <code>do(action, role)</code> (returns True if the state changed), <code>state</code>, <code>rejections</code> and <code>history</code> (list of state names it moved to).`,
sig:"Doc()",st:R`class Draft:
    pass

class Review:
    pass

class Published:
    pass

class Archived:
    pass

class Doc:
    pass`,
setup:R`def life(actions):
    d = Doc()
    changed = [d.do(a, r) for a, r in actions]
    return d.state.name, d.history, changed`,
T:[["life([('submit', 'author'), ('approve', 'editor'), ('archive', 'admin')])","('archived', ['review', 'published', 'archived'], [True, True, True])"],["life([('submit', 'author'), ('reject', 'editor')] * 3)","('archived', ['review', 'draft', 'review', 'draft', 'review', 'archived'], [True, True, True, True, True, True])"],["life([('archive', 'admin'), ('submit', 'editor')])","('draft', [], [False, False])"]],
h:["Review.handle: if action == 'reject' and role == 'editor': doc.rejections += 1; return Archived() if doc.rejections > 2 else Draft().","Doc.do: new = self.state.handle(self, action, role); changed = new is not self.state."],
sol:R`class Draft:
    name = "draft"
    def handle(self, doc, action, role):
        return Review() if (action, role) == ("submit", "author") else self

class Review:
    name = "review"
    def handle(self, doc, action, role):
        if role != "editor":
            return self
        if action == "approve":
            return Published()
        if action == "reject":
            doc.rejections += 1
            return Archived() if doc.rejections > 2 else Draft()
        return self

class Published:
    name = "published"
    def handle(self, doc, action, role):
        return Archived() if (action, role) == ("archive", "admin") else self

class Archived:
    name = "archived"
    def handle(self, doc, action, role):
        return self

class Doc:
    def __init__(self):
        self.state, self.rejections, self.history = Draft(), 0, []

    def do(self, action, role):
        new = self.state.handle(self, action, role)
        if new is self.state:
            return False
        self.state = new
        self.history.append(new.name)
        return True`,
w:["Keep growing the table with counters and special cases.","Each state is an object that decides what happens next.",["One class per state","Doc delegates to its state","Record history"],"Doc checking 'if self.state == ...' again: the states should decide."]}]);

SER("blld.adapter", {c:"lld.adapter", tp:"lld", sn:"Fitting legacy parts into a new interface"}, [
{id:"blld-adapter-1",d:"E",t:"A temperature adapter",p:`A legacy sensor has <code>read_f()</code> returning Fahrenheit. The new code expects <code>read_c()</code>. Write <code>CelsiusAdapter(sensor)</code> whose read_c() returns the reading in Celsius, rounded to 1 decimal: (F − 32) × 5 / 9.`,
sig:"CelsiusAdapter(sensor)",st:R`class CelsiusAdapter:
    pass`,
setup:R`class OldSensor:
    def __init__(self, f): self.f = f
    def read_f(self): return self.f`,
T:[["CelsiusAdapter(OldSensor(212)).read_c()","100.0"],["CelsiusAdapter(OldSensor(98.6)).read_c()","37.0"],["CelsiusAdapter(OldSensor(-40)).read_c()","-40.0"]],
h:["Store the sensor; read_c calls self.sensor.read_f()."],
sol:R`class CelsiusAdapter:
    def __init__(self, sensor):
        self.sensor = sensor
    def read_c(self):
        return round((self.sensor.read_f() - 32) * 5 / 9, 1)`,
w:["Change the legacy sensor's code (you may not own it).","Wrap it in an adapter with the new method.",["Hold the old object","Translate the call"],"Converting once at construction: later readings would be stale."]},
{id:"blld-adapter-2",d:"M",t:"Adapt an XML service",p:`A legacy user service returns XML like <code>&lt;user id="7"&gt;&lt;name&gt;Ann&lt;/name&gt;&lt;age&gt;30&lt;/age&gt;&lt;/user&gt;</code> from <code>fetch_xml(user_id)</code>. Write <code>UserAdapter(service)</code> with <code>get(user_id)</code> returning <code>{"id": 7, "name": "Ann", "age": 30}</code> (id and age as ints). Missing child elements become None. Use <code>xml.etree.ElementTree</code>.`,
sig:"UserAdapter(service)",st:R`import xml.etree.ElementTree as ET

class UserAdapter:
    pass`,
setup:R`class OldSensor:
    def __init__(self, f): self.f = f
    def read_f(self): return self.f

class LegacyUsers:
    DATA = {7: '<user id="7"><name>Ann</name><age>30</age></user>', 8: '<user id="8"><name>Bo</name></user>'}
    def fetch_xml(self, user_id):
        return self.DATA[user_id]`,
T:[["UserAdapter(LegacyUsers()).get(7)","{'id': 7, 'name': 'Ann', 'age': 30}"],["UserAdapter(LegacyUsers()).get(8)","{'id': 8, 'name': 'Bo', 'age': None}"],["type(UserAdapter(LegacyUsers()).get(7)['age']).__name__","'int'"]],
h:["root = ET.fromstring(xml); root.get('id'); root.findtext('name')."],
sol:R`import xml.etree.ElementTree as ET

class UserAdapter:
    def __init__(self, service):
        self.service = service
    def get(self, user_id):
        root = ET.fromstring(self.service.fetch_xml(user_id))
        age = root.findtext("age")
        return {"id": int(root.get("id")), "name": root.findtext("name"), "age": int(age) if age is not None else None}`,
w:["Parse XML with string slicing all over the app.","One adapter turns XML into the dicts the app uses.",["Fetch","Parse","Convert types"],"Leaving age as the string '30'."]},
{id:"blld-adapter-3",d:"M",t:"An adapter that renames methods",p:`Write <code>Rename(obj, **names)</code>: an adapter where <code>names</code> maps new method names to the wrapped object's method names. Calling <code>adapter.new_name(...)</code> calls <code>obj.old_name(...)</code>; any other attribute is passed straight through to obj. Use <code>__getattr__</code>.`,
sig:"Rename(obj, **names)",st:R`class Rename:
    pass`,
setup:R`class OldSensor:
    def __init__(self, f): self.f = f
    def read_f(self): return self.f

class LegacyUsers:
    DATA = {7: '<user id="7"><name>Ann</name><age>30</age></user>', 8: '<user id="8"><name>Bo</name></user>'}
    def fetch_xml(self, user_id):
        return self.DATA[user_id]

class Printer:
    def __init__(self): self.out = []
    def write_line(self, s): self.out.append(s)
    def flush_all(self): return len(self.out)

def printing():
    printer = Printer()
    a = Rename(printer, print="write_line", done="flush_all")
    a.print("hi")
    a.print("yo")
    return a.done(), printer.out`,
T:[["printing()","(2, ['hi', 'yo'])"],["Rename(OldSensor(50), read='read_f').read()","50"],["Rename(OldSensor(50)).f","50"]],
h:["__getattr__ only runs for attributes not found normally: return getattr(self._obj, self._names.get(name, name))."],
sol:R`class Rename:
    def __init__(self, obj, **names):
        self._obj, self._names = obj, names
    def __getattr__(self, name):
        return getattr(self._obj, self._names.get(name, name))`,
w:["Write a new adapter class by hand for every rename.","One generic adapter using __getattr__.",["Store obj and the name map","Translate names on lookup"],"Defining __getattr__ that looks up self._obj before it exists (recursion)."]}]);

SER("blld.command", {c:"lld.command", tp:"lld", sn:"A smart-home remote"}, [
{id:"blld-command-1",d:"E",t:"Light commands with undo",p:`Write <code>Light(name)</code> with a <code>level</code> from 0 to 100 (starts at 0), and commands <code>On(light)</code> (level 100) and <code>Off(light)</code> (level 0), each with <code>execute()</code> and <code>undo()</code> that puts back the level from before execute.`,
sig:"Light(name) / On(light) / Off(light)",st:R`class Light:
    pass

class On:
    pass

class Off:
    pass`,
T:[["(lambda l: (On(l).execute(), l.level)[1])(Light('hall'))","100"],["(lambda l, c: (c.execute(), c.undo(), l.level)[2])(*(lambda l: (l, On(l)))(Light('x')))","0"],["(lambda l: (setattr(l, 'level', 40), (lambda c: (c.execute(), l.level, c.undo(), l.level))(Off(l)))[1][1::2])(Light('y'))","(0, 40)"]],
h:["execute: self.prev = self.light.level, then set the new level; undo: self.light.level = self.prev."],
sol:R`class Light:
    def __init__(self, name):
        self.name, self.level = name, 0

class On:
    def __init__(self, light):
        self.light = light
    def execute(self):
        self.prev = self.light.level
        self.light.level = 100
    def undo(self):
        self.light.level = self.prev

class Off:
    def __init__(self, light):
        self.light = light
    def execute(self):
        self.prev = self.light.level
        self.light.level = 0
    def undo(self):
        self.light.level = self.prev`,
w:["The remote calls light.level = ... directly for every button.","Each action is an object that can undo itself.",["Light holds a level","Commands remember the previous level"],"Undo of Off always turning the light fully on, losing a dimmed level."]},
{id:"blld-command-2",d:"M",t:"A programmable remote",p:`Write <code>Remote()</code> with <code>set(slot, command)</code>, <code>press(slot)</code> (runs it and remembers it; returns False for an empty slot) and <code>undo()</code> (undoes the most recent press not yet undone; returns False if none). Undo can go back several steps.`,
sig:"Remote()",st:R`class Remote:
    pass`,
setup:R`def session(steps):
    hall, desk = Light("hall"), Light("desk")
    r = Remote()
    r.set(1, On(hall)); r.set(2, Off(hall)); r.set(3, On(desk))
    out = [r.press(s) if isinstance(s, int) else r.undo() for s in steps]
    return out, hall.level, desk.level`,
T:[["session([1, 3])","([True, True], 100, 100)"],["session([1, 2, 'undo'])","([True, True, True], 100, 0)"],["session([1, 3, 'undo', 'undo', 'undo', 9])","([True, True, True, True, False, False], 0, 0)"]],
h:["Keep self.slots = {} and self.history = []."],
sol:R`class Remote:
    def __init__(self):
        self.slots, self.history = {}, []
    def set(self, slot, command):
        self.slots[slot] = command
    def press(self, slot):
        if slot not in self.slots:
            return False
        self.slots[slot].execute()
        self.history.append(self.slots[slot])
        return True
    def undo(self):
        if not self.history:
            return False
        self.history.pop().undo()
        return True`,
w:["Hard-wire each button to one device.","Slots hold commands; history holds what ran.",["Slots","Press runs and records","Undo pops"],"Undo always undoing the same slot's command, not the last pressed."]},
{id:"blld-command-3",d:"M",t:"Dimmers and scenes",p:`Write <code>Dim(light, level)</code> (sets any level, undoable) and <code>Scene(commands)</code>, a command that runs a list of commands in order and undoes them in reverse. A Scene can go into a remote slot like any command.`,
sig:"Dim(light, level) / Scene(commands)",st:R`class Dim:
    pass

class Scene:
    pass`,
setup:R`def undo_scene():
    a = Light("a")
    s = Scene([Dim(a, 30), Dim(a, 70), Off(a)])
    s.execute()
    s.undo()
    return a.level

def from_remote():
    a = Light("a")
    a.level = 55
    r = Remote()
    r.set(1, Scene([Off(a), Dim(a, 20)]))
    r.press(1)
    before = a.level
    r.undo()
    return before, a.level`,
T:[["(lambda a, b: (Scene([Dim(a, 30), On(b)]).execute(), a.level, b.level)[1:])(Light('a'), Light('b'))","(30, 100)"],["undo_scene()","0"],["from_remote()","(20, 55)"]],
h:["Scene.undo: for c in reversed(self.commands): c.undo()."],
sol:R`class Dim:
    def __init__(self, light, level):
        self.light, self.level = light, level
    def execute(self):
        self.prev = self.light.level
        self.light.level = self.level
    def undo(self):
        self.light.level = self.prev

class Scene:
    def __init__(self, commands):
        self.commands = commands
    def execute(self):
        for c in self.commands:
            c.execute()
    def undo(self):
        for c in reversed(self.commands):
            c.undo()`,
w:["A special 'movie mode' button coded into the remote.","A scene is just a command made of commands.",["Dim remembers the previous level","Scene runs forward, undoes backward"],"Undoing a scene's commands in forward order (ends at the wrong level)."]}]);

SER("blld.approach", {c:"lld.approach", tp:"lld", sn:"A to-do app, designed step by step"}, [
{id:"blld-approach-1",d:"E",t:"A task in a to-do app",p:`Write <code>Task(title, due, priority=2)</code> (due is a day number, priority 1 = high … 3 = low) with <code>done = False</code>, <code>is_overdue(today)</code> (not done and due &lt; today) and <code>__repr__</code> returning <code>"Task('title', due=5)"</code>.`,
sig:"Task(title, due, priority=2)",st:R`class Task:
    pass`,
T:[["[Task('pay rent', 5).is_overdue(6), Task('pay rent', 5).is_overdue(5)]","[True, False]"],["(lambda t: (setattr(t, 'done', True), t.is_overdue(99))[1])(Task('x', 1))","False"],["repr(Task('call mum', 3, 1))","\"Task('call mum', due=3)\""]],
h:["__repr__: 'Task(' + repr(self.title) + ', due=' + str(self.due) + ')'."],
sol:R`class Task:
    def __init__(self, title, due, priority=2):
        self.title, self.due, self.priority, self.done = title, due, priority, False

    def is_overdue(self, today):
        return not self.done and self.due < today

    def __repr__(self):
        return "Task(" + repr(self.title) + ", due=" + str(self.due) + ")"`,
w:["Start by drawing the UI.","Start with the core entity and its rules.",["Fields","A rule method","A readable repr"],"Marking tasks due today as overdue."]},
{id:"blld-approach-2",d:"M",t:"A to-do list and its operations",p:`Write <code>TodoList()</code> with <code>add(task)</code> (<code>ValueError</code> if a task with that title exists), <code>complete(title)</code> (True if found and not already done), <code>pending()</code> (not-done tasks sorted by due day, then priority, then title) and <code>overdue(today)</code> (titles, in pending order).`,
sig:"TodoList()",st:R`class TodoList:
    pass`,
setup:R`def sample():
    tl = TodoList()
    for t in [Task("taxes", 10, 1), Task("gym", 3, 3), Task("milk", 3, 2), Task("email", 1)]:
        tl.add(t)
    return tl

def err(f):
    try:
        return f()
    except Exception as e:
        return type(e).__name__`,
T:[["[t.title for t in sample().pending()]","['email', 'milk', 'gym', 'taxes']"],["(lambda tl: [tl.complete('milk'), tl.complete('milk'), tl.complete('nope'), tl.overdue(5)])(sample())","[True, False, False, ['email', 'gym']]"],["(lambda tl: err(lambda: tl.add(Task('gym', 9))))(sample())","'ValueError'"]],
h:["Store tasks in a dict by title.","sorted(..., key=lambda t: (t.due, t.priority, t.title))."],
sol:R`class TodoList:
    def __init__(self):
        self.tasks = {}

    def add(self, task):
        if task.title in self.tasks:
            raise ValueError("duplicate task " + task.title)
        self.tasks[task.title] = task

    def complete(self, title):
        t = self.tasks.get(title)
        if t is None or t.done:
            return False
        t.done = True
        return True

    def pending(self):
        return sorted((t for t in self.tasks.values() if not t.done), key=lambda t: (t.due, t.priority, t.title))

    def overdue(self, today):
        return [t.title for t in self.pending() if t.is_overdue(today)]`,
w:["A global list and loose functions that each re-sort it.","One class owning the collection and its queries.",["Add with a uniqueness rule","Complete","Sorted pending","Overdue reuses pending"],"Allowing two tasks with the same title, so complete() is ambiguous."]},
{id:"blld-approach-3",d:"M",t:"Tasks that repeat",p:`A new requirement arrives: some tasks repeat. Write <code>Recurring(title, due, every, priority=2)</code>, a Task that repeats every <code>every</code> days, and a function <code>complete_and_roll(todo, title)</code>: complete the task; if it's Recurring, add a fresh one with the same title stored under the key <code>title + "#" + n</code> (n = 2, 3, ... per title) and due = old due + every. Return the new task's key, or None. Existing classes stay unchanged: extend, don't edit.`,
sig:"complete_and_roll(todo, title)",st:R`class Recurring(Task):
    pass

def complete_and_roll(todo, title):
    pass`,
T:[["(lambda tl: (tl.add(Recurring('water plants', 2, 7)), complete_and_roll(tl, 'water plants'), [(t.title, t.due) for t in tl.pending()])[1:])(TodoList())","('water plants#2', [('water plants', 9)])"],["(lambda tl: (tl.add(Recurring('bins', 1, 7)), complete_and_roll(tl, 'bins'), complete_and_roll(tl, 'bins#2'), sorted(tl.tasks))[1:])(TodoList())","('bins#2', 'bins#3', ['bins', 'bins#2', 'bins#3'])"],["(lambda tl: (tl.add(Task('once', 1)), complete_and_roll(tl, 'once'), tl.pending())[1:])(TodoList())","(None, [])"]],
h:["Recurring.__init__ calls super().__init__ and stores every.","Count how many keys already start with the base title (the part before '#') to pick n."],
sol:R`class Recurring(Task):
    def __init__(self, title, due, every, priority=2):
        super().__init__(title, due, priority)
        self.every = every

def complete_and_roll(todo, title):
    task = todo.tasks.get(title)
    if not todo.complete(title) or not isinstance(task, Recurring):
        return None
    base = task.title
    n = 1 + sum(1 for k in todo.tasks if k.split("#")[0] == base)
    key = base + "#" + str(n)
    todo.tasks[key] = Recurring(base, task.due + task.every, task.every, task.priority)
    return key`,
w:["Rewrite TodoList with a recurring flag everywhere.","A subclass plus one function: the old code is untouched.",["Recurring extends Task","Complete, then schedule the next","Unique key per occurrence"],"Reusing the same title key, which overwrites the completed task's history."]}]);

SER("blld.concurrency", {c:"lld.concurrency", tp:"lld", sn:"Finding deadlocks before they happen"}, [
{id:"blld-concurrency-1",d:"E",t:"Who is waiting for whom?",p:`<code>holds</code> maps lock → the thread holding it; <code>waits</code> maps thread → the lock it is waiting for. Write <code>wait_for(holds, waits)</code> returning the wait-for graph: a dict thread → the thread it waits on (only for threads waiting on a lock someone holds).`,
sig:"wait_for(holds, waits)",st:R`def wait_for(holds, waits):
    pass`,
T:[["wait_for({'A': 't1', 'B': 't2'}, {'t1': 'B', 't2': 'A'})","{'t1': 't2', 't2': 't1'}"],["wait_for({'A': 't1'}, {'t2': 'A', 't3': 'C'})","{'t2': 't1'}"],["wait_for({}, {})","{}"]],
h:["{t: holds[l] for t, l in waits.items() if l in holds}."],
sol:R`def wait_for(holds, waits):
    return {t: holds[lock] for t, lock in waits.items() if lock in holds}`,
w:["-","Join the two maps.",["For each waiting thread","Find the holder"],"Including locks nobody holds (those threads aren't blocked)."]},
{id:"blld-concurrency-2",d:"M",t:"Find the deadlocked threads",p:`Write <code>deadlocked(holds, waits)</code> returning the sorted list of threads that are part of a cycle in the wait-for graph (each thread waits on at most one other, so follow the chain from each thread). Return [] if there is no deadlock.`,
sig:"deadlocked(holds, waits)",st:R`def deadlocked(holds, waits):
    pass`,
T:[["deadlocked({'A': 't1', 'B': 't2'}, {'t1': 'B', 't2': 'A'})","['t1', 't2']"],["deadlocked({'A': 't1', 'B': 't2', 'C': 't3'}, {'t1': 'B', 't2': 'C', 't3': 'B', 't4': 'A'})","['t2', 't3']"],["deadlocked({'A': 't1'}, {'t2': 'A'})","[]"]],
h:["From each start, walk g[t] until you leave the graph or revisit a node; if you come back to a node on the current path, the cycle is the path from that node on."],
sol:R`def deadlocked(holds, waits):
    g = wait_for(holds, waits)
    in_cycle = set()
    for start in g:
        path, t = [], start
        while t in g and t not in path:
            path.append(t)
            t = g[t]
        if t in path:
            in_cycle.update(path[path.index(t):])
    return sorted(in_cycle)`,
w:["Assume any waiting thread is deadlocked.","Look for a cycle in the wait-for graph.",["Build the graph","Walk from each thread","Collect cycle members"],"Reporting t1 and t4, which are merely stuck behind the cycle, as part of it."]},
{id:"blld-concurrency-3",d:"M",t:"Check the lock order",p:`Deadlocks are possible whenever two code paths take the same locks in opposite orders. Write <code>order_conflicts(paths)</code>: paths maps a code path name → the list of locks it takes, in order (holding all of them). Return the sorted list of lock pairs <code>(x, y)</code> with x &lt; y such that some path takes x before y and another takes y before x.`,
sig:"order_conflicts(paths)",st:R`def order_conflicts(paths):
    pass`,
T:[["order_conflicts({'transfer_ab': ['A', 'B'], 'transfer_ba': ['B', 'A']})","[('A', 'B')]"],["order_conflicts({'p1': ['A', 'B', 'C'], 'p2': ['A', 'C'], 'p3': ['C', 'B']})","[('B', 'C')]"],["order_conflicts({'p1': ['A', 'B'], 'p2': ['A', 'B'], 'p3': ['C']})","[]"]],
h:["Collect every ordered pair (locks[i], locks[j]) with i < j into a set 'before'.","A conflict is (x, y) in before and (y, x) in before."],
sol:R`def order_conflicts(paths):
    before = set()
    for locks in paths.values():
        for i in range(len(locks)):
            for j in range(i + 1, len(locks)):
                before.add((locks[i], locks[j]))
    return sorted({tuple(sorted(p)) for p in before if (p[1], p[0]) in before})`,
w:["Wait for the deadlock to happen in production.","Check lock order statically: any reversed pair can deadlock.",["Ordered pairs per path","Find pairs seen both ways"],"Only checking adjacent locks: A, B, C also orders A before C."]}]);
