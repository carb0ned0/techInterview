// Build-ups for the Python-in-depth lessons: one small program per lesson, written in 3 parts.
// Each part adds a piece; its tests keep the earlier parts' tests. Parts that grow a class use
// full:true (the reference is the whole class again).
{
SER("bpd.names", {c:"pydeep.names", tp:"pyl", sn:"A settings store that never leaks changes"}, [
{id:"bpd-names-1",d:"E",t:"Fresh defaults every time",p:`Write <code>defaults()</code> returning the settings <code>{"theme": "light", "tags": [], "limits": {"max": 10}}</code>. Every call must return <b>new</b> objects all the way down, so changing one result never affects the next.`,
sig:"defaults()",st:R`def defaults():
    pass`,
T:[["defaults()","{'theme': 'light', 'tags': [], 'limits': {'max': 10}}"],["defaults() is not defaults()","True"],["(lambda d: (d['tags'].append('x'), d['limits'].update(max=1), defaults())[2])(defaults())","{'theme': 'light', 'tags': [], 'limits': {'max': 10}}"]],
h:["Build the dict inside the function, so each call makes new objects."],
hz:["A literal like <code>[]</code> or <code>{}</code> creates a new object each time the line runs. An object made once at module level and returned every time would be shared by all callers.","Make the whole structure inside the function body, so every call runs the literals again.","<code>return {\"theme\": \"light\", \"tags\": [], \"limits\": {\"max\": 10}}</code> inside the function."],
sol:R`def defaults():
    return {"theme": "light", "tags": [], "limits": {"max": 10}}`,
w:["Return one module-level DEFAULTS dict.","Build the structure inside the function each call.",["Write the dict literal in the function body","Return it"],"Returning a shared global, so one caller's append shows up for everyone."]},
{id:"bpd-names-2",d:"M",t:"Merge settings without touching them",p:`Write <code>merged(base, override)</code> returning a new dict: a deep copy of <code>base</code> with <code>override</code> applied on top. When both have a dict under the same key, merge those dicts the same way (recursively); otherwise the override's value wins (copied, so it isn't shared). Neither input may change, and the result must share no lists or dicts with them.`,
sig:"merged(base, override)",st:R`import copy

def merged(base, override):
    pass`,
T:[["merged({'a': 1, 'n': {'x': 1, 'y': 2}}, {'n': {'y': 3}, 'b': 2})","{'a': 1, 'n': {'x': 1, 'y': 3}, 'b': 2}"],["(lambda b: (merged(b, {'n': {'x': 9}}), b)[1])({'n': {'x': 1}})","{'n': {'x': 1}}"],["(lambda b: merged(b, {})['t'] is b['t'])({'t': [1]})","False"],["(lambda o: merged({}, o)['t'] is o['t'])({'t': [1]})","False"],["merged(defaults(), {'limits': {'max': 50}})['limits']","{'max': 50}"]],
h:["Start from copy.deepcopy(base); for each key in override, recurse if both are dicts, else deepcopy the override value."],
hz:["<code>copy.deepcopy</code> copies every level, so the result shares nothing with the original. Merging nested dicts is naturally recursive.","Begin with a deep copy of base. For each key in override: if both sides hold dicts, the new value is the merge of those two; otherwise it's a deep copy of the override's value.","<code>out = copy.deepcopy(base)</code>; <code>for k, v in override.items(): out[k] = merged(out[k], v) if isinstance(v, dict) and isinstance(out.get(k), dict) else copy.deepcopy(v)</code>; return out."],
sol:R`import copy

def merged(base, override):
    out = copy.deepcopy(base)
    for k, v in override.items():
        if isinstance(v, dict) and isinstance(out.get(k), dict):
            out[k] = merged(out[k], v)
        else:
            out[k] = copy.deepcopy(v)
    return out`,
w:["base.update(override), which changes base and shares nested objects.","Deep-copy, then merge recursively.",["out = deepcopy(base)","Both dicts → recurse","Else deepcopy the override value"],"Copying base but assigning override's lists directly, so they're still shared."]},
{id:"bpd-names-3",d:"M",t:"A settings store with undo",p:`Write <code>class Store(initial)</code>. It keeps its own deep copy of <code>initial</code>. <code>get(key)</code> returns a deep copy of the value (so callers can't change the store by accident). <code>update(override)</code> replaces the state with <code>merged(state, override)</code> and remembers the old state. <code>undo()</code> goes back one step and returns True, or returns False if there's nothing to undo.`,
sig:"class Store",st:R`class Store:
    pass`,
T:[["(lambda d: (Store(d), d['tags'].append('x'))[0].get('tags'))(defaults())","[]"],["(lambda s: (s.get('tags').append('y'), s.get('tags'))[1])(Store(defaults()))","[]"],["(lambda s: (s.update({'theme': 'dark'}), s.get('theme'))[1])(Store(defaults()))","'dark'"],["(lambda s: (s.update({'theme': 'dark'}), s.update({'limits': {'max': 1}}), s.undo(), s.get('theme'), s.get('limits'))[3:])(Store(defaults()))","('dark', {'max': 10})"],["Store({}).undo()","False"]],
h:["Keep self.state (a deep copy) and self.history (a list of earlier states)."],
hz:["A store that hands out its internals lets callers change it behind its back; copying on the way in and on the way out prevents that. A history list of earlier states gives undo.","On creation, deep-copy the initial dict. <code>get</code> deep-copies before returning. <code>update</code> pushes the current state onto the history and replaces it with <code>merged(state, override)</code>. <code>undo</code> pops the last state if there is one.","<code>self.state = copy.deepcopy(initial)</code>, <code>self.history = []</code>; <code>update</code>: <code>self.history.append(self.state); self.state = merged(self.state, override)</code>; <code>undo</code>: <code>if not self.history: return False</code>, else pop into state and return True."],
sol:R`class Store:
    def __init__(self, initial):
        self.state = copy.deepcopy(initial)
        self.history = []

    def get(self, key):
        return copy.deepcopy(self.state[key])

    def update(self, override):
        self.history.append(self.state)
        self.state = merged(self.state, override)

    def undo(self):
        if not self.history:
            return False
        self.state = self.history.pop()
        return True`,
w:["Store the caller's dict directly and return values directly.","Copy on the way in and out; keep a history stack.",["deepcopy in __init__","get returns a deepcopy","update pushes history, then merges","undo pops"],"Returning self.state[key] directly, so a caller's append changes the store."]}]);

SER("bpd.oop", {c:"pydeep.oop", tp:"pyl", sn:"A tiny library system"}, [
{id:"bpd-oop-1",d:"E",t:"A library book",p:`Write <code>Book(title, author)</code>. A new book is available (<code>book.available</code> is True). <code>checkout()</code> marks it out and raises <code>ValueError</code> if it's already out; <code>give_back()</code> makes it available again. <code>repr(Book('Dune', 'Herbert'))</code> is <code>"Book('Dune', 'Herbert')"</code>.`,
sig:"class Book",st:R`class Book:
    pass`,
T:[["Book('Dune', 'Herbert').available","True"],["repr(Book('Dune', 'Herbert'))","\"Book('Dune', 'Herbert')\""],["(lambda b: (b.checkout(), b.available)[1])(Book('a', 'b'))","False"],["(lambda b: (b.checkout(), b.give_back(), b.available)[2])(Book('a', 'b'))","True"]],
h:["Store the state on self in __init__; check it in checkout before changing it."],
hz:["An object bundles data (title, author, available) with the methods that change it. <code>__init__</code> sets up each new object; <code>__repr__</code> controls how it prints. Methods should protect the object's rules (you can't check out a book that's out).","Set the three attributes in <code>__init__</code>. <code>checkout</code> first checks <code>available</code> and raises if it's False, then sets it to False.","<code>__repr__</code> returns <code>f\"Book({self.title!r}, {self.author!r})\"</code>; <code>checkout</code>: <code>if not self.available: raise ValueError(...)</code>, then <code>self.available = False</code>; <code>give_back</code> sets True."],
sol:R`class Book:
    def __init__(self, title, author):
        self.title, self.author = title, author
        self.available = True

    def checkout(self):
        if not self.available:
            raise ValueError("already checked out")
        self.available = False

    def give_back(self):
        self.available = True

    def __repr__(self):
        return f"Book({self.title!r}, {self.author!r})"`,
w:["Use a dict per book and functions that change it.","A class with state and methods that guard it.",["__init__ sets title, author, available","checkout checks, then changes","give_back resets","__repr__ with !r"],"Forgetting !r, so the repr loses its quotes."]},
{id:"bpd-oop-2",d:"M",t:"A member who borrows",p:`Write <code>Member(name, limit=2)</code> with a list <code>books</code>. <code>borrow(book)</code> raises <code>ValueError</code> if the member already has <code>limit</code> books, otherwise checks the book out (which raises if it's unavailable) and adds it. <code>return_book(book)</code> gives it back and removes it from the list.`,
sig:"class Member",st:R`class Member:
    pass`,
setup:R`def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "no error"`,
T:[["(lambda m, b: (m.borrow(b), [x.title for x in m.books], b.available)[1:])(Member('ann'), Book('Dune', 'H'))","(['Dune'], False)"],["(lambda m: (m.borrow(Book('a', 'x')), m.borrow(Book('b', 'x')), err(lambda: m.borrow(Book('c', 'x'))))[2])(Member('ann'))","'ValueError'"],["(lambda b: (Member('a').borrow(b), err(lambda: Member('b').borrow(b)))[1])(Book('x', 'y'))","'ValueError'"],["(lambda m, b: (m.borrow(b), m.return_book(b), m.books, b.available)[2:])(Member('ann'), Book('Dune', 'H'))","([], True)"]],
h:["Check the limit first; let book.checkout() raise for an unavailable book; append only after it succeeds."],
hz:["Objects work together by calling each other's methods: a member doesn't change the book's attribute directly, it asks the book to check itself out, so the book's own rule still applies.","<code>borrow</code>: check this member's limit; then call <code>book.checkout()</code> (if that raises, the member's list must not change); then append. <code>return_book</code> does the reverse.","<code>if len(self.books) &gt;= self.limit: raise ValueError(...)</code>; <code>book.checkout()</code>; <code>self.books.append(book)</code>. <code>return_book</code>: <code>book.give_back(); self.books.remove(book)</code>."],
sol:R`class Member:
    def __init__(self, name, limit=2):
        self.name, self.limit = name, limit
        self.books = []

    def borrow(self, book):
        if len(self.books) >= self.limit:
            raise ValueError("limit reached")
        book.checkout()
        self.books.append(book)

    def return_book(self, book):
        book.give_back()
        self.books.remove(book)`,
w:["Set book.available = False from Member directly.","Ask the book to check itself out, so its rule is kept.",["Limit check","book.checkout()","Append after success","Return reverses it"],"Appending before checkout, so a failed checkout still leaves the book in the list."]},
{id:"bpd-oop-3",d:"M",t:"A library that lends",p:`Write <code>Library</code> with <code>add(book)</code>, <code>find(title)</code> (the first book with that title, or None), <code>lend(title, member)</code> returning True if the member got a copy and False otherwise (not found, none available, or the member is at their limit; it must not raise), and <code>available()</code> returning the sorted titles of books on the shelf. Several copies of a title can exist: <code>lend</code> uses the first available one.`,
sig:"class Library",st:R`class Library:
    pass`,
setup:R`def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "no error"

def lib():
    L = Library()
    for t in ["Dune", "Emma", "Dune"]:
        L.add(Book(t, "x"))
    return L`,
T:[["lib().available()","['Dune', 'Dune', 'Emma']"],["lib().find('Emma').title","'Emma'"],["lib().find('Zed') is None","True"],["(lambda L, m: (L.lend('Dune', m), L.lend('Dune', m), L.available())[:3])(lib(), Member('a', 5))","(True, True, ['Emma'])"],["(lambda L: L.lend('Zed', Member('a')))(lib())","False"],["(lambda L, m: (L.lend('Dune', m), L.lend('Emma', m), L.lend('Dune', m)))(lib(), Member('a', 2))","(True, True, False)"]],
h:["lend: find the first available copy; try member.borrow(book) inside try/except ValueError."],
hz:["A class that coordinates other objects (composition) keeps a list of them and delegates the real work. Turning an exception into a True/False result is done with <code>try/except</code>.","<code>lend</code> looks for the first copy with that title that is available. If there is none, return False. Otherwise ask the member to borrow it; if that raises (limit), return False.","<code>self.books = []</code>; <code>find</code>: next matching or None; <code>lend</code>: <code>book = next((b for b in self.books if b.title == title and b.available), None)</code>, then try/except around <code>member.borrow(book)</code>; <code>available</code>: sorted titles where available."],
sol:R`class Library:
    def __init__(self):
        self.books = []

    def add(self, book):
        self.books.append(book)

    def find(self, title):
        return next((b for b in self.books if b.title == title), None)

    def lend(self, title, member):
        book = next((b for b in self.books if b.title == title and b.available), None)
        if book is None:
            return False
        try:
            member.borrow(book)
        except ValueError:
            return False
        return True

    def available(self):
        return sorted(b.title for b in self.books if b.available)`,
w:["Put all the rules in Library and change books directly.","Library finds the book and delegates to Member and Book.",["Keep a list of books","find the first available copy","try member.borrow, map errors to False","available sorted"],"Calling find(title), which may return a copy that's already out while another copy is free."]}]);

SER("bpd.dunder", {c:"pydeep.dunder", tp:"pyl", sn:"A fraction type from scratch"}, [
{id:"bpd-dunder-1",d:"E",t:"A reduced fraction",p:`Write <code>Frac(n, d)</code>. Store it in lowest terms with the sign on the numerator (so <code>Frac(2, -4)</code> is <code>Frac(-1, 2)</code>). Raise <code>ZeroDivisionError</code> if d is 0. <code>repr</code> is <code>"Frac(-1, 2)"</code>, and <code>==</code> compares the reduced values.`,
sig:"class Frac",st:R`import math

class Frac:
    pass`,
T:[["Frac(2, 4)","Frac(1, 2)"],["repr(Frac(2, -4))","'Frac(-1, 2)'"],["Frac(3, 6) == Frac(1, 2)","True"],["Frac(0, 5)","Frac(0, 1)"],["Frac(1, 2) == Frac(1, 3)","False"]],
h:["g = math.gcd(n, d); divide both; if d < 0 flip both signs."],
hz:["<code>__init__</code> can normalise its inputs so every object has one canonical form, which makes <code>__eq__</code> and <code>__repr__</code> simple. <code>math.gcd</code> gives the greatest common divisor.","Divide numerator and denominator by their gcd; if the denominator is negative, negate both. Then two equal fractions always store the same pair.","Raise for d == 0; <code>g = math.gcd(n, d)</code>; <code>n, d = n // g, d // g</code>; <code>if d &lt; 0: n, d = -n, -d</code>. <code>__eq__</code> compares (n, d) tuples; <code>__repr__</code> returns <code>f\"Frac({self.n}, {self.d})\"</code>."],
sol:R`import math

class Frac:
    def __init__(self, n, d=1):
        if d == 0:
            raise ZeroDivisionError("denominator is 0")
        g = math.gcd(n, d)
        n, d = n // g, d // g
        if d < 0:
            n, d = -n, -d
        self.n, self.d = n, d

    def __eq__(self, other):
        if not isinstance(other, Frac):
            return NotImplemented
        return (self.n, self.d) == (other.n, other.d)

    def __repr__(self):
        return f"Frac({self.n}, {self.d})"`,
w:["Compare with cross-multiplication every time and never reduce.","Normalise in __init__ so equal values have one form.",["Reject d = 0","Divide by gcd","Move the sign to n","__eq__ and __repr__"],"Leaving the sign on the denominator, so Frac(1, -2) and Frac(-1, 2) look different."]},
{id:"bpd-dunder-2",d:"M",t:"Fractions you can add and multiply",full:true,p:`Write <code>Frac(n, d=1)</code>, a fraction kept in lowest terms with the sign on the numerator (<code>ZeroDivisionError</code> if d is 0). <code>repr</code> looks like <code>"Frac(-1, 2)"</code> and <code>==</code> compares the reduced values. Support <code>+</code> and <code>*</code> that work with another Frac or an int, on either side (<code>Frac(1, 2) + 1</code> and <code>1 + Frac(1, 2)</code>), so <code>sum()</code> of fractions works too. Return <code>NotImplemented</code> for other types.`,
sig:"class Frac",st:R`import math

class Frac:
    def __init__(self, n, d=1):
        pass

    def __repr__(self):
        pass

    def __eq__(self, other):
        pass

    def __add__(self, other):
        pass

    def __mul__(self, other):
        pass`,
T:[["Frac(1, 2) + Frac(1, 3)","Frac(5, 6)"],["Frac(1, 2) * Frac(2, 3)","Frac(1, 3)"],["Frac(1, 2) + 1","Frac(3, 2)"],["2 * Frac(1, 4)","Frac(1, 2)"],["sum([Frac(1, 2), Frac(1, 3), Frac(1, 6)])","Frac(1, 1)"]],
h:["Convert an int to Frac(x, 1) first. __radd__ = __add__, __rmul__ = __mul__."],
hz:["<code>a + b</code> calls <code>a.__add__(b)</code>; if that returns NotImplemented (or a is an int), Python calls <code>b.__radd__(a)</code>. <code>sum()</code> starts from 0, so it needs <code>__radd__</code> to handle an int.","Write a small helper that turns an int into a Frac and leaves a Frac alone (and says \"not supported\" for anything else). Then add and multiply with the usual formulas and let the constructor reduce the result.","a/b + c/d = (ad + cb)/bd and a/b × c/d = ac/bd. Set <code>__radd__ = __add__</code> and <code>__rmul__ = __mul__</code>, since both are commutative."],
sol:R`import math

class Frac:
    def __init__(self, n, d=1):
        if d == 0:
            raise ZeroDivisionError("denominator is 0")
        g = math.gcd(n, d)
        n, d = n // g, d // g
        if d < 0:
            n, d = -n, -d
        self.n, self.d = n, d

    @staticmethod
    def _of(x):
        if isinstance(x, Frac):
            return x
        if isinstance(x, int):
            return Frac(x, 1)
        return None

    def __eq__(self, other):
        o = Frac._of(other)
        if o is None:
            return NotImplemented
        return (self.n, self.d) == (o.n, o.d)

    def __add__(self, other):
        o = Frac._of(other)
        if o is None:
            return NotImplemented
        return Frac(self.n * o.d + o.n * self.d, self.d * o.d)

    def __mul__(self, other):
        o = Frac._of(other)
        if o is None:
            return NotImplemented
        return Frac(self.n * o.n, self.d * o.d)

    __radd__ = __add__
    __rmul__ = __mul__

    def __repr__(self):
        return f"Frac({self.n}, {self.d})"`,
w:["Only support Frac + Frac, so sum() and 1 + f fail.","Coerce ints to Frac; add the reflected methods.",["_of helper: int → Frac","__add__ and __mul__ formulas","__radd__ and __rmul__","NotImplemented for other types"],"Forgetting __radd__, so sum() fails on 0 + Frac."]},
{id:"bpd-dunder-3",d:"M",t:"Fractions you can sort and hash",full:true,p:`Write <code>Frac(n, d=1)</code>, a fraction kept in lowest terms with the sign on the numerator (<code>ZeroDivisionError</code> if d is 0), with <code>repr</code> like <code>"Frac(-1, 2)"</code>, <code>==</code>, and <code>+</code> and <code>*</code> with fractions and ints on either side. Then support comparisons (<code>&lt;</code>, <code>&lt;=</code>, <code>&gt;</code>, <code>&gt;=</code>) with fractions and ints, a <code>__hash__</code> consistent with <code>==</code> (so <code>Frac(2, 4)</code> and <code>Frac(1, 2)</code> are one set member), <code>float(f)</code>, and <code>bool(f)</code> (False only for zero). Use <code>functools.total_ordering</code> so you only write <code>__lt__</code>.`,
sig:"class Frac",st:R`import functools
import math

@functools.total_ordering
class Frac:
    def __init__(self, n, d=1):
        pass

    def __repr__(self):
        pass

    def __eq__(self, other):
        pass

    def __add__(self, other):
        pass

    def __mul__(self, other):
        pass

    def __lt__(self, other):
        pass

    def __hash__(self):
        pass

    def __float__(self):
        pass

    def __bool__(self):
        pass`,
T:[["sorted([Frac(1, 2), Frac(1, 3), 1])","[Frac(1, 3), Frac(1, 2), 1]"],["Frac(2, 3) >= Frac(4, 6)","True"],["len({Frac(2, 4), Frac(1, 2), Frac(1, 3)})","2"],["float(Frac(3, 4))","0.75"],["bool(Frac(0, 7))","False"],["Frac(5, 2) > 2","True"]],
h:["__lt__: a/b < c/d ⇔ a·d < c·b (denominators are positive). __hash__ = hash((n, d))."],
hz:["<code>functools.total_ordering</code> builds &lt;=, &gt; and &gt;= from <code>__eq__</code> and <code>__lt__</code>. Objects equal by <code>==</code> must have equal hashes, which is easy once every Frac is stored in reduced form. <code>float()</code> and <code>bool()</code> call <code>__float__</code> and <code>__bool__</code>.","Compare by cross-multiplying (denominators are always positive). Hash the reduced (n, d) pair. float is n / d; bool is whether n is non-zero.","Add <code>@functools.total_ordering</code> to the class, <code>__lt__</code> returning <code>self.n * o.d &lt; o.n * self.d</code>, <code>__hash__</code> returning <code>hash((self.n, self.d))</code>, <code>__float__</code> and <code>__bool__</code>."],
sol:R`import math
import functools

@functools.total_ordering
class Frac:
    def __init__(self, n, d=1):
        if d == 0:
            raise ZeroDivisionError("denominator is 0")
        g = math.gcd(n, d)
        n, d = n // g, d // g
        if d < 0:
            n, d = -n, -d
        self.n, self.d = n, d

    @staticmethod
    def _of(x):
        if isinstance(x, Frac):
            return x
        if isinstance(x, int):
            return Frac(x, 1)
        return None

    def __eq__(self, other):
        o = Frac._of(other)
        if o is None:
            return NotImplemented
        return (self.n, self.d) == (o.n, o.d)

    def __lt__(self, other):
        o = Frac._of(other)
        if o is None:
            return NotImplemented
        return self.n * o.d < o.n * self.d

    def __hash__(self):
        return hash((self.n, self.d))

    def __add__(self, other):
        o = Frac._of(other)
        if o is None:
            return NotImplemented
        return Frac(self.n * o.d + o.n * self.d, self.d * o.d)

    def __mul__(self, other):
        o = Frac._of(other)
        if o is None:
            return NotImplemented
        return Frac(self.n * o.n, self.d * o.d)

    __radd__ = __add__
    __rmul__ = __mul__

    def __float__(self):
        return self.n / self.d

    def __bool__(self):
        return self.n != 0

    def __repr__(self):
        return f"Frac({self.n}, {self.d})"`,
w:["Write all four comparison methods by hand.","total_ordering plus __lt__; hash the reduced pair.",["@functools.total_ordering","__lt__ by cross-multiplying","__hash__ on (n, d)","__float__ and __bool__"],"Defining __eq__ without __hash__, which makes instances unhashable."]}]);

SER("bpd.decorators", {c:"pydeep.decorators", tp:"pyl", sn:"A tiny web router"}, [
{id:"bpd-decorators-1",d:"E",t:"Register routes with a decorator",p:`Write <code>route(table, path)</code>, a decorator factory: <code>@route(ROUTES, "/hi")</code> stores the function in <code>ROUTES["/hi"]</code> and returns the function <b>unchanged</b>, so it can still be called directly.`,
sig:"route(table, path)",st:R`def route(table, path):
    pass`,
setup:R`ROUTES = {}

@route(ROUTES, "/hi")
def hello(user):
    return "hi " + user["name"]

@route(ROUTES, "/admin")
def admin(user):
    return "admin page"`,
T:[["sorted(ROUTES)","['/admin', '/hi']"],["ROUTES['/hi'] is hello","True"],["hello({'name': 'ann'})","'hi ann'"]],
h:["route returns a decorator; the decorator stores fn in table[path] and returns fn."],
hz:["A decorator doesn't have to wrap anything: it can record the function somewhere and return it as it is. Flask's <code>@app.route</code> works this way. A decorator with arguments is a function that returns the actual decorator.","<code>route(table, path)</code> runs first and returns <code>decorator</code>; Python then calls <code>decorator(fn)</code> with the function being defined, and binds the name to whatever it returns.","<code>def decorator(fn): table[path] = fn; return fn</code>, then <code>return decorator</code>."],
sol:R`def route(table, path):
    def decorator(fn):
        table[path] = fn
        return fn
    return decorator`,
w:["Register every function by hand after defining it.","A decorator factory that records the function and returns it.",["route(table, path) returns decorator","decorator stores fn","decorator returns fn"],"Returning None from the decorator, which replaces the function's name with None."]},
{id:"bpd-decorators-2",d:"M",t:"Protect routes by role",p:`Write <code>requires(role)</code>, a decorator factory. The wrapped handler takes a <code>user</code> dict; if <code>role</code> isn't in <code>user.get("roles", [])</code> it returns <code>"403 forbidden"</code> without calling the handler. Otherwise it calls the handler. Keep the handler's <code>__name__</code>. It must work stacked under <code>@route</code>.`,
sig:"requires(role)",st:R`import functools

def requires(role):
    pass`,
setup:R`ROUTES = {}

@route(ROUTES, "/hi")
def hello(user):
    return "hi " + user["name"]

@route(ROUTES, "/admin")
@requires("admin")
def admin(user):
    return "admin page"`,
T:[["ROUTES['/admin']({'name': 'bo', 'roles': ['admin']})","'admin page'"],["ROUTES['/admin']({'name': 'cy'})","'403 forbidden'"],["ROUTES['/admin'].__name__","'admin'"]],
h:["Three levels again; wrapper(user) checks the role first."],
hz:["Decorators stack bottom-up: the one nearest the function is applied first, so <code>@route</code> registers the already-protected function. A guard decorator decides whether to call the original at all.","<code>requires(role)</code> returns a decorator; the decorator returns a wrapper taking <code>user</code>. The wrapper checks the user's roles and returns the refusal string or the handler's result.","Use <code>@functools.wraps(fn)</code> on <code>def wrapper(user, *args, **kwargs)</code>; <code>if role not in user.get(\"roles\", []): return \"403 forbidden\"</code>; else <code>return fn(user, *args, **kwargs)</code>."],
sol:R`import functools

def requires(role):
    def decorator(fn):
        @functools.wraps(fn)
        def wrapper(user, *args, **kwargs):
            if role not in user.get("roles", []):
                return "403 forbidden"
            return fn(user, *args, **kwargs)
        return wrapper
    return decorator`,
w:["Check the role inside every handler.","A guard decorator that short-circuits before calling the handler.",["requires(role) → decorator → wrapper","Check roles","Call or refuse","functools.wraps"],"Calling the handler before checking, so the protected code runs anyway."]},
{id:"bpd-decorators-3",d:"M",t:"Dispatch and count requests",p:`Write <code>dispatch(table, path, user)</code> returning the handler's result, or <code>"404 not found"</code> for an unknown path. Write <code>counted(fn)</code>, a decorator that counts calls in <code>wrapper.calls</code> (keeping the name). The tests stack <code>@route</code>, <code>@counted</code> and <code>@requires</code>; a refused request still counts as a call.`,
sig:"dispatch(table, path, user), counted(fn)",st:R`def dispatch(table, path, user):
    pass

def counted(fn):
    pass`,
setup:R`ROUTES = {}

@route(ROUTES, "/hi")
def hello(user):
    return "hi " + user["name"]

@route(ROUTES, "/admin")
@counted
@requires("admin")
def admin(user):
    return "admin page"`,
T:[["dispatch(ROUTES, '/hi', {'name': 'ann'})","'hi ann'"],["dispatch(ROUTES, '/nope', {'name': 'ann'})","'404 not found'"],["(lambda n: (dispatch(ROUTES, '/admin', {'name': 'a'}), dispatch(ROUTES, '/admin', {'name': 'b', 'roles': ['admin']}), ROUTES['/admin'].calls - n))(ROUTES['/admin'].calls)","('403 forbidden', 'admin page', 2)"],["ROUTES['/admin'].__name__","'admin'"]],
h:["dispatch: table.get(path); counted: wrapper.calls += 1 before calling fn."],
hz:["A router is a dict from path to function; looking up a missing key with <code>.get</code> gives None. A counting decorator keeps its state as an attribute on the wrapper function.","<code>dispatch</code> finds the handler and either calls it with the user or returns the 404 string. <code>counted</code> wraps any function, increases a counter on each call, and passes the call through; since it sits above <code>@requires</code>, refused calls are counted too.","<code>h = table.get(path)</code>; <code>return \"404 not found\" if h is None else h(user)</code>. <code>counted</code>: <code>@functools.wraps(fn) def wrapper(*a, **k): wrapper.calls += 1; return fn(*a, **k)</code>, set <code>wrapper.calls = 0</code>, return wrapper."],
sol:R`def dispatch(table, path, user):
    handler = table.get(path)
    if handler is None:
        return "404 not found"
    return handler(user)

def counted(fn):
    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        wrapper.calls += 1
        return fn(*args, **kwargs)
    wrapper.calls = 0
    return wrapper`,
w:["An if/elif chain over paths.","A dict lookup plus small stackable decorators.",["dispatch via table.get","404 when missing","counted keeps wrapper.calls","wraps keeps the name"],"Using table[path], which raises KeyError instead of returning 404."]}]);

SER("bpd.generators", {c:"pydeep.generators", tp:"pyl", sn:"A streaming log analyser"}, [
{id:"bpd-generators-1",d:"E",t:"Parse log lines lazily",p:`Write a generator <code>parse(lines)</code>. Each good line looks like <code>"12:01 ERROR disk full"</code>: a time, a level and a message, separated by the first two spaces. Yield a dict <code>{"time": ..., "level": ..., "msg": ...}</code> for each good line and skip lines with fewer than three parts.`,
sig:"parse(lines)",st:R`def parse(lines):
    pass`,
T:[["list(parse(['12:01 ERROR disk full', 'bad', '12:02 INFO ok']))","[{'time': '12:01', 'level': 'ERROR', 'msg': 'disk full'}, {'time': '12:02', 'level': 'INFO', 'msg': 'ok'}]"],["next(parse(iter(['x', '1:00 WARN hot', 'never read'])))['level']","'WARN'"],["type(parse([])).__name__","'generator'"]],
h:["parts = line.split(' ', 2); if len(parts) == 3: yield the dict."],
hz:["A generator function (one containing <code>yield</code>) produces items on demand, so it reads only as much input as the consumer asks for. <code>split(\" \", 2)</code> splits at most twice, keeping the rest of the message intact.","Loop over the lines, split each with a limit of two splits, skip the ones that don't have three pieces, and yield a dict for the rest.","<code>for line in lines: parts = line.split(\" \", 2)</code>; <code>if len(parts) == 3: t, lv, msg = parts; yield {\"time\": t, \"level\": lv, \"msg\": msg}</code>."],
sol:R`def parse(lines):
    for line in lines:
        parts = line.split(" ", 2)
        if len(parts) == 3:
            t, level, msg = parts
            yield {"time": t, "level": level, "msg": msg}`,
w:["Build and return a list of all parsed lines.","A generator yielding one dict per good line.",["Loop lines","split(' ', 2)","Skip short ones","yield a dict"],"Using split() without a limit, which chops the message into words."]},
{id:"bpd-generators-2",d:"M",t:"Filter and take from a stream",p:`Write <code>at_level(entries, *levels)</code>, a generator yielding entries whose level is one of <code>levels</code>, and <code>take(n, it)</code> returning a list of the first n items of any iterable without reading further. Together they must work on an endless stream.`,
sig:"at_level(entries, *levels), take(n, it)",st:R`def at_level(entries, *levels):
    pass

def take(n, it):
    pass`,
setup:R`from itertools import cycle`,
T:[["[e['msg'] for e in at_level(parse(['1 ERROR a', '2 INFO b', '3 WARN c']), 'ERROR', 'WARN')]","['a', 'c']"],["take(2, [1, 2, 3])","[1, 2]"],["take(5, [1])","[1]"],["[e['msg'] for e in take(3, at_level(parse(cycle(['1 ERROR x', '2 INFO y'])), 'ERROR'))]","['x', 'x', 'x']"]],
h:["take: itertools.islice(it, n), or a loop that stops after n items."],
hz:["Generators chain: each stage pulls items from the previous stage one at a time, so even an endless source is fine as long as the last stage stops. <code>*levels</code> collects any number of arguments into a tuple.","<code>at_level</code> yields only the matching entries. <code>take</code> must stop after n items without asking the source for one more.","<code>at_level</code>: <code>for e in entries: if e[\"level\"] in levels: yield e</code>. <code>take</code>: <code>return list(itertools.islice(it, n))</code>."],
sol:R`import itertools

def at_level(entries, *levels):
    for e in entries:
        if e["level"] in levels:
            yield e

def take(n, it):
    return list(itertools.islice(it, n))`,
w:["Filter with a list comprehension over list(entries).","Generator filter plus islice to stop early.",["at_level yields matches","take uses islice","Chain them"],"Calling list(entries) first, which never returns on an endless stream."]},
{id:"bpd-generators-3",d:"M",t:"Counts per minute, streaming",p:`Write a generator <code>per_minute(entries)</code>. Entries arrive in time order. Yield <code>(time, count)</code> each time the time changes (and once at the end) without storing more than the current minute. An empty input yields nothing.`,
sig:"per_minute(entries)",st:R`def per_minute(entries):
    pass`,
T:[["list(per_minute(parse(['1 E a', '1 E b', '2 I c', '3 E d', '3 E e'])))","[('1', 2), ('2', 1), ('3', 2)]"],["list(per_minute([]))","[]"],["next(per_minute(parse(iter(['5 E a', '6 E b', 'never']))))","('5', 1)"]],
h:["Keep current time and count; when the time changes, yield the old pair and reset. After the loop, yield the last pair if any."],
hz:["Streaming aggregation keeps only a small running state and emits results as soon as they're final. Because entries arrive in order, a minute is complete as soon as a different time appears. (<code>itertools.groupby</code> does exactly this.)","Track the current time and its count. For each entry, if its time matches, add one; otherwise yield the finished pair and start counting the new time. Don't forget the last group.","<code>for t, grp in itertools.groupby(entries, key=lambda e: e[\"time\"]): yield t, sum(1 for _ in grp)</code>, or the same with a manual current/count pair and a final yield."],
sol:R`def per_minute(entries):
    for t, grp in itertools.groupby(entries, key=lambda e: e["time"]):
        yield t, sum(1 for _ in grp)`,
w:["Collect everything into a Counter, then return its items.","Streaming group-by on sorted input.",["groupby on time","count each group","yield as soon as the group ends"],"Forgetting the final group when writing it by hand."]}]);

SER("bpd.context", {c:"pydeep.context", tp:"pyl", sn:"A connection pool"}, [
{id:"bpd-context-1",d:"E",t:"A connection pool",p:`Write <code>Pool(size)</code> holding connection names <code>"c0"</code> … <code>"c{size-1}"</code>. <code>acquire()</code> returns the lowest-numbered free connection, or raises <code>RuntimeError("pool exhausted")</code>. <code>release(conn)</code> returns it. <code>free()</code> returns how many are free.`,
sig:"class Pool",st:R`class Pool:
    pass`,
setup:R`def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "no error"`,
T:[["(lambda p: (p.acquire(), p.acquire(), p.free()))(Pool(3))","('c0', 'c1', 1)"],["(lambda p: (p.acquire(), err(p.acquire)))(Pool(1))","('c0', 'RuntimeError')"],["(lambda p: (p.acquire(), p.acquire(), p.release('c0'), p.acquire()))(Pool(2))","('c0', 'c1', None, 'c0')"]],
h:["Keep a set of free names; acquire takes min() of it."],
hz:["A pool hands out a limited set of resources and takes them back. The rules (who's free, what happens when none are) belong inside the class.","Keep the free connections in a set. Acquiring removes the lowest one (or raises if the set is empty); releasing puts it back.","<code>self.free_set = {f\"c{i}\" for i in range(size)}</code>; acquire: raise if empty, else <code>c = min(self.free_set, key=lambda s: int(s[1:]))</code>, remove and return; release: add; free: <code>len(self.free_set)</code>."],
sol:R`class Pool:
    def __init__(self, size):
        self.free_set = {f"c{i}" for i in range(size)}

    def acquire(self):
        if not self.free_set:
            raise RuntimeError("pool exhausted")
        c = min(self.free_set, key=lambda s: int(s[1:]))
        self.free_set.remove(c)
        return c

    def release(self, conn):
        self.free_set.add(conn)

    def free(self):
        return len(self.free_set)`,
w:["A counter of free connections with no names.","A set of free names; take the lowest.",["Set of free names","acquire: raise or take min","release: add back"],"min() on strings, which puts 'c10' before 'c2'."]},
{id:"bpd-context-2",d:"M",t:"A lease that always gives back",full:true,p:`Write <code>Pool(size)</code> holding connection names <code>"c0"</code> … <code>"c{size-1}"</code>. <code>acquire()</code> returns the lowest-numbered free connection, or raises <code>RuntimeError("pool exhausted")</code>; <code>release(conn)</code> returns it; <code>free()</code> says how many are free. Its method <code>lease()</code> is usable as <code>with pool.lease() as conn:</code>. It acquires a connection, hands it to the block, and releases it when the block ends, <b>even if the block raises</b> (the exception must still propagate). Use <code>contextlib.contextmanager</code>.`,
sig:"class Pool",st:R`from contextlib import contextmanager

class Pool:
    def __init__(self, size):
        pass

    def acquire(self):
        pass

    def release(self, conn):
        pass

    def free(self):
        pass

    @contextmanager
    def lease(self):
        pass`,
setup:R`def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "no error"

def crash(pool):
    with pool.lease() as c:
        raise ValueError(c)

def inside(pool):
    with pool.lease() as c:
        during = pool.free()
    return c, during, pool.free()`,
T:[["(lambda p: (p.acquire(), p.acquire(), p.free()))(Pool(3))","('c0', 'c1', 1)"],["(lambda p: (p.acquire(), err(p.acquire)))(Pool(1))","('c0', 'RuntimeError')"],["(lambda p: (p.acquire(), p.acquire(), p.release('c0'), p.acquire()))(Pool(2))","('c0', 'c1', None, 'c0')"],["inside(Pool(2))","('c0', 1, 2)"],["(lambda p: (err(lambda: crash(p)), p.free()))(Pool(2))","('ValueError', 2)"]],
h:["@contextlib.contextmanager on a method: acquire, try: yield conn, finally: release."],
hz:["<code>@contextmanager</code> turns a generator into a context manager: code before <code>yield</code> runs on entry, the yielded value is bound by <code>as</code>, and code after runs on exit. An exception in the block is raised at the <code>yield</code>, so cleanup goes in <code>finally</code>.","<code>lease</code> acquires a connection, yields it, and in a finally clause releases it. Don't catch the exception: let it continue after the release.","<code>@contextmanager def lease(self): conn = self.acquire(); try: yield conn; finally: self.release(conn)</code>."],
sol:R`from contextlib import contextmanager

class Pool:
    def __init__(self, size):
        self.free_set = {f"c{i}" for i in range(size)}

    def acquire(self):
        if not self.free_set:
            raise RuntimeError("pool exhausted")
        c = min(self.free_set, key=lambda s: int(s[1:]))
        self.free_set.remove(c)
        return c

    def release(self, conn):
        self.free_set.add(conn)

    def free(self):
        return len(self.free_set)

    @contextmanager
    def lease(self):
        conn = self.acquire()
        try:
            yield conn
        finally:
            self.release(conn)`,
w:["Ask every caller to remember release().","A context manager that releases in finally.",["acquire","try: yield","finally: release"],"Releasing after the yield without finally, so an exception leaks the connection."]},
{id:"bpd-context-3",d:"M",t:"A pool that closes itself",full:true,p:`Write <code>Pool(size)</code> holding connection names <code>"c0"</code> … <code>"c{size-1}"</code>. <code>acquire()</code> returns the lowest-numbered free connection, or raises <code>RuntimeError("pool exhausted")</code>; <code>release(conn)</code> returns it; <code>free()</code> says how many are free; <code>with pool.lease() as conn:</code> borrows one for a block and always gives it back. The pool itself is usable as <code>with Pool(2) as pool:</code>. Entering returns the pool. Exiting closes it: <code>pool.closed</code> becomes True and any later <code>acquire()</code> raises <code>RuntimeError("pool closed")</code>. Exiting must not swallow exceptions from the block.`,
sig:"class Pool",st:R`from contextlib import contextmanager

class Pool:
    def __init__(self, size):
        pass

    def acquire(self):
        pass

    def release(self, conn):
        pass

    def free(self):
        pass

    @contextmanager
    def lease(self):
        pass

    def __enter__(self):
        pass

    def __exit__(self, exc_type, exc, tb):
        pass`,
setup:R`def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "no error"

def crash(pool):
    with pool.lease() as c:
        raise ValueError(c)

def inside(pool):
    with pool.lease() as c:
        during = pool.free()
    return c, during, pool.free()

def use():
    with Pool(2) as p:
        with p.lease() as c:
            got = c
    return got, p.closed, err(p.acquire)

def boom():
    with Pool(1) as p:
        raise KeyError("x")`,
T:[["(lambda p: (p.acquire(), p.acquire(), p.free()))(Pool(3))","('c0', 'c1', 1)"],["(lambda p: (p.acquire(), err(p.acquire)))(Pool(1))","('c0', 'RuntimeError')"],["(lambda p: (p.acquire(), p.acquire(), p.release('c0'), p.acquire()))(Pool(2))","('c0', 'c1', None, 'c0')"],["inside(Pool(2))","('c0', 1, 2)"],["(lambda p: (err(lambda: crash(p)), p.free()))(Pool(2))","('ValueError', 2)"],["use()","('c0', True, 'RuntimeError')"],["err(boom)","'KeyError'"],["Pool(1).closed","False"]],
h:["__enter__ returns self; __exit__ sets closed and returns False. acquire checks closed first."],
hz:["Any object with <code>__enter__</code> and <code>__exit__</code> works with <code>with</code>. <code>__enter__</code>'s return value is what <code>as</code> binds. Returning False (or None) from <code>__exit__</code> lets exceptions through.","Add a <code>closed</code> flag set to False in <code>__init__</code>. Entering just returns the pool; exiting sets the flag. The acquire method refuses to work once the flag is set.","<code>def __enter__(self): return self</code>; <code>def __exit__(self, *exc): self.closed = True; return False</code>; in <code>acquire</code>, <code>if self.closed: raise RuntimeError(\"pool closed\")</code> before the other checks."],
sol:R`from contextlib import contextmanager

class Pool:
    def __init__(self, size):
        self.free_set = {f"c{i}" for i in range(size)}
        self.closed = False

    def acquire(self):
        if self.closed:
            raise RuntimeError("pool closed")
        if not self.free_set:
            raise RuntimeError("pool exhausted")
        c = min(self.free_set, key=lambda s: int(s[1:]))
        self.free_set.remove(c)
        return c

    def release(self, conn):
        self.free_set.add(conn)

    def free(self):
        return len(self.free_set)

    @contextmanager
    def lease(self):
        conn = self.acquire()
        try:
            yield conn
        finally:
            self.release(conn)

    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc, tb):
        self.closed = True
        return False`,
w:["A close() method callers must remember to call.","__enter__/__exit__ so with closes the pool.",["closed flag","__enter__ returns self","__exit__ closes, returns False","acquire refuses when closed"],"Returning True from __exit__, which hides every error inside the block."]}]);

SER("bpd.gil", {c:"pydeep.gil", tp:"pyl", sn:"Plan a batch job around the GIL"}, [
{id:"bpd-gil-1",d:"E",t:"CPU-bound or I/O-bound?",p:`A task is a dict like <code>{"name": "resize", "cpu": 3, "wait": 1}</code>: seconds spent computing and seconds spent waiting (disk, network). Write <code>kind_of(task)</code> returning <code>"cpu"</code> if it computes for longer than it waits, otherwise <code>"io"</code>.`,
sig:"kind_of(task)",st:R`def kind_of(task):
    pass`,
T:[["kind_of({'name': 'a', 'cpu': 3, 'wait': 1})","'cpu'"],["kind_of({'name': 'b', 'cpu': 0.1, 'wait': 2})","'io'"],["kind_of({'name': 'c', 'cpu': 1, 'wait': 1})","'io'"]],
h:["Compare the two numbers; a tie counts as I/O."],
hz:["Whether threads help depends on where a task spends its time: the GIL is released while waiting on I/O, but not while running Python code.","Compare the computing time with the waiting time; only strictly more computing makes it CPU-bound.","<code>return \"cpu\" if task[\"cpu\"] &gt; task[\"wait\"] else \"io\"</code>."],
sol:R`def kind_of(task):
    return "cpu" if task["cpu"] > task["wait"] else "io"`,
w:["Guess from the task's name.","Compare compute time with wait time.",["Read cpu and wait","cpu > wait → 'cpu'","else 'io'"],"Treating a tie as CPU-bound."]},
{id:"bpd-gil-2",d:"M",t:"Send each task to the right pool",p:`Write <code>split_work(tasks)</code> returning <code>{"processes": [...], "threads": [...]}</code>: the names of CPU-bound tasks go to the process pool and I/O-bound ones to the thread pool, keeping their order.`,
sig:"split_work(tasks)",st:R`def split_work(tasks):
    pass`,
T:[["split_work([{'name': 'a', 'cpu': 3, 'wait': 1}, {'name': 'b', 'cpu': 0, 'wait': 5}, {'name': 'c', 'cpu': 9, 'wait': 0}])","{'processes': ['a', 'c'], 'threads': ['b']}"],["split_work([])","{'processes': [], 'threads': []}"],["split_work([{'name': 'zip', 'cpu': 2, 'wait': 9}, {'name': 'hash', 'cpu': 9, 'wait': 2}])", "{'processes': ['hash'], 'threads': ['zip']}"]],
h:["Loop once, appending each name to the list chosen by kind_of."],
hz:["CPU-bound Python work needs separate processes (each has its own GIL) to run in parallel; I/O-bound work overlaps fine in threads.","Start both lists empty, classify each task with <code>bound</code>, and append its name to the matching list.","<code>out = {\"processes\": [], \"threads\": []}</code>; <code>for t in tasks: out[\"processes\" if kind_of(t) == \"cpu\" else \"threads\"].append(t[\"name\"])</code>."],
sol:R`def split_work(tasks):
    out = {"processes": [], "threads": []}
    for t in tasks:
        out["processes" if kind_of(t) == "cpu" else "threads"].append(t["name"])
    return out`,
w:["Send everything to threads.","Classify each task and route it.",["Empty lists","kind_of each task","Append the name"],"Building the dict with the same list object for both keys."]},
{id:"bpd-gil-3",d:"M",t:"Estimate a batch's total time",p:`Write <code>plan_time(tasks, cores, threads)</code>. Both pools run at the same time, so the answer is the larger of their times, rounded to 2 decimals. Each task takes <code>cpu + wait</code> seconds.<ul><li><b>Process pool</b> (<code>cores</code> workers): its CPU-bound tasks, in order, each on the first worker to become free; its time is when the last finishes.</li><li><b>Thread pool</b> (<code>threads</code> workers): the same scheduling for its I/O-bound tasks, but because of the GIL its CPU seconds can't overlap, so its time is the larger of that makespan and the total of those tasks' <code>cpu</code> seconds.</li></ul>`,
sig:"plan_time(tasks, cores, threads)",st:R`def plan_time(tasks, cores, threads):
    pass`,
T:[["plan_time([{'name': 'a', 'cpu': 2, 'wait': 0}, {'name': 'b', 'cpu': 2, 'wait': 0}], 2, 4)","2"],["plan_time([{'name': 'a', 'cpu': 0, 'wait': 3}] * 4, 1, 2)","6"],["plan_time([{'name': 'x', 'cpu': 1, 'wait': 2}] * 4, 2, 8)","4"],["plan_time([{'name': 'a', 'cpu': 5, 'wait': 1}, {'name': 'b', 'cpu': 0.5, 'wait': 1}], 1, 1)","6"],["plan_time([], 2, 2)","0"]],
h:["Write makespan(durations, k). Process time = makespan; thread time = max(makespan, sum of cpu)."],
hz:["Assigning tasks in order to whichever worker frees up first gives the pool's makespan. The GIL means CPU time inside a thread pool adds up even though the waits overlap.","Split the tasks into the two groups. For each group compute the makespan of their total durations on its worker count. For the thread group, also compute the sum of their CPU seconds and take the larger. The job takes as long as the slower pool.","<code>makespan(ds, k)</code>: <code>free = [0] * k</code>; add each d to the smallest slot; return <code>max(free)</code> or 0. Then <code>round(max(proc_time, thread_time), 2)</code>."],
sol:R`def makespan(ds, k):
    free = [0] * k
    for d in ds:
        i = free.index(min(free))
        free[i] += d
    return max(free) if ds else 0

def plan_time(tasks, cores, threads):
    cpu = [t for t in tasks if kind_of(t) == "cpu"]
    io = [t for t in tasks if kind_of(t) == "io"]
    p = makespan([t["cpu"] + t["wait"] for t in cpu], cores)
    th = max(makespan([t["cpu"] + t["wait"] for t in io], threads), sum(t["cpu"] for t in io))
    return round(max(p, th), 2)`,
w:["Divide the total time by the number of workers.","Two pools at once; the GIL caps the thread pool's CPU overlap.",["Split by kind","Process time = makespan","Thread time = max(makespan, sum cpu)","Answer = max of both"],"Letting CPU seconds overlap inside the thread pool."]}]);

SER("bpd.threads", {c:"pydeep.threads", tp:"pyl", sn:"A job queue for worker threads"}, [
{id:"bpd-threads-1",d:"E",t:"A thread-safe queue",p:`Write <code>JobQueue</code> with a <code>threading.Lock</code> in <code>self.lock</code>. <code>put(job)</code> adds a job, <code>get()</code> removes and returns the oldest job (or None when empty), and <code>size()</code> returns how many are waiting. Each method must hold the lock while it touches the jobs, and never leave it locked.`,
sig:"class JobQueue",st:R`import threading

class JobQueue:
    pass`,
T:[["(lambda q: (q.put('a'), q.put('b'), q.get(), q.size()))(JobQueue())","(None, None, 'a', 1)"],["JobQueue().get() is None","True"],["(lambda q: (q.put(1), q.get(), q.lock.locked()))(JobQueue())","(None, 1, False)"]],
h:["collections.deque for the jobs; with self.lock: in each method."],
hz:["Several threads may call put and get at once; a lock makes each operation happen as one step. A deque gives fast removal from the front.","Store a deque and a lock. Every method wraps its body in a <code>with</code> block on the lock, so it's released even on errors.","<code>put</code>: append; <code>get</code>: <code>return self.jobs.popleft() if self.jobs else None</code>; <code>size</code>: <code>len(self.jobs)</code>, each inside <code>with self.lock:</code>."],
sol:R`import threading
from collections import deque

class JobQueue:
    def __init__(self):
        self.jobs = deque()
        self.lock = threading.Lock()

    def put(self, job):
        with self.lock:
            self.jobs.append(job)

    def get(self):
        with self.lock:
            return self.jobs.popleft() if self.jobs else None

    def size(self):
        with self.lock:
            return len(self.jobs)`,
w:["A plain list with pop(0) and no lock.","A deque guarded by a lock in every method.",["deque + Lock","with self.lock in put/get/size","None when empty"],"Checking 'if self.jobs' outside the lock, then popping inside it."]},
{id:"bpd-threads-2",d:"M",t:"Which worker runs which job?",p:`Write <code>assign(durations, workers)</code>. Jobs are taken in order; each goes to the worker that becomes free first (ties: the lowest worker number). Return <code>(who, end)</code>: <code>who</code> lists the worker number for each job, and <code>end</code> is when the last job finishes.`,
sig:"assign(durations, workers)",st:R`def assign(durations, workers):
    pass`,
T:[["assign([3, 1, 1, 1], 2)","([0, 1, 1, 1], 3)"],["assign([2, 2, 2], 3)","([0, 1, 2], 2)"],["assign([], 2)","([], 0)"],["assign([5, 1, 1], 1)","([0, 0, 0], 7)"]],
h:["Keep each worker's free-at time; pick min by (time, index)."],
hz:["A thread pool hands each job to whichever worker is idle first. Keeping, per worker, the time it becomes free is enough to simulate it.","For each job, find the worker with the smallest free-at time (lowest index on ties), record it, and push that worker's free-at time forward by the job's duration. The end is the latest free-at time.","<code>free = [0] * workers</code>; <code>w = min(range(workers), key=lambda i: (free[i], i))</code>; <code>free[w] += d</code>; return <code>(who, max(free) if durations else 0)</code>."],
sol:R`def assign(durations, workers):
    free = [0] * workers
    who = []
    for d in durations:
        w = min(range(workers), key=lambda i: (free[i], i))
        who.append(w)
        free[w] += d
    return who, (max(free) if durations else 0)`,
w:["Round-robin jobs regardless of length.","Give each job to the earliest-free worker.",["free-at list","min by (time, index)","advance that worker","end = max"],"Assigning round-robin, which ignores that a long job keeps a worker busy."]},
{id:"bpd-threads-3",d:"M",t:"Can these lock orders deadlock?",p:`Each thread's plan is the list of locks it takes, in order, holding each until the end. Write <code>deadlock_free(plans)</code>: True if no deadlock is possible. A deadlock is possible exactly when the "taken before" relation has a cycle: from each plan, every lock points to the locks taken after it in that plan.`,
sig:"deadlock_free(plans)",st:R`def deadlock_free(plans):
    pass`,
T:[["deadlock_free([['a', 'b'], ['a', 'b']])","True"],["deadlock_free([['a', 'b'], ['b', 'a']])","False"],["deadlock_free([['a', 'b'], ['b', 'c'], ['c', 'a']])","False"],["deadlock_free([['a', 'b', 'c'], ['a', 'c'], ['b', 'c']])","True"],["deadlock_free([])","True"]],
h:["Build edges a→b for each pair in order within a plan; detect a cycle with DFS (white/grey/black)."],
hz:["If every thread takes locks in one global order, no wait cycle can form. Conflicting orders across threads show up as a cycle in a directed graph whose edges say \"taken before\".","Build the graph from all plans: for each plan, add an edge from each lock to every lock after it. Then check the graph for a cycle with a depth-first search that tracks which nodes are on the current path.","DFS with states 0 = unvisited, 1 = on the path, 2 = done: reaching a node in state 1 means a cycle. Return <code>not any(dfs(n) for n in graph)</code>."],
sol:R`def deadlock_free(plans):
    graph = {}
    for plan in plans:
        for i, a in enumerate(plan):
            graph.setdefault(a, set())
            for b in plan[i + 1:]:
                graph[a].add(b)
                graph.setdefault(b, set())
    state = {}

    def has_cycle(n):
        state[n] = 1
        for m in graph[n]:
            if state.get(m) == 1:
                return True
            if state.get(m) is None and has_cycle(m):
                return True
        state[n] = 2
        return False

    return not any(state.get(n) is None and has_cycle(n) for n in graph)`,
w:["Only compare pairs of plans with each other.","A graph of 'taken before' edges; a cycle means deadlock is possible.",["Edges within each plan","DFS with on-path marking","Cycle → False"],"Missing three-way cycles by only checking pairs of threads."]}]);

SER("bpd.async", {c:"pydeep.async", tp:"pyl", sn:"An event loop with timers"}, [
{id:"bpd-async-1",d:"E",t:"Drive one coroutine",p:`<code>sleep(t)</code> (given) pauses a coroutine and tells the loop how long to wait. Write <code>run_one(coro)</code> that drives one coroutine to the end with <code>send(None)</code>, adding up the requested sleeps on a virtual clock. Return <code>(result, total_time)</code>.`,
sig:"run_one(coro)",st:R`import types

@types.coroutine
def sleep(t):
    yield t

def run_one(coro):
    pass`,
setup:R`async def job(name, *waits):
    for w in waits:
        await sleep(w)
    return name.upper()`,
T:[["run_one(job('a', 1, 2))","('A', 3)"],["run_one(job('b'))","('B', 0)"],["run_one(job('c', 0.5, 0.5))","('C', 1.0)"]],
h:["Loop: t = coro.send(None) adds to the clock; StopIteration carries the result in .value."],
hz:["A coroutine runs until it awaits something that yields to the loop; <code>send(None)</code> resumes it, and the yielded value is what it asked for (here, a sleep time). When it returns, <code>send</code> raises StopIteration with the return value in <code>.value</code>.","Keep a clock at 0. Keep resuming the coroutine; each time it pauses, add its sleep time to the clock. When it finishes, return its result and the clock.","<code>while True: try: clock += coro.send(None)</code> / <code>except StopIteration as e: return e.value, clock</code>."],
sol:R`import types

@types.coroutine
def sleep(t):
    yield t

def run_one(coro):
    clock = 0
    while True:
        try:
            clock += coro.send(None)
        except StopIteration as e:
            return e.value, clock`,
w:["Call the coroutine like a function and expect a result.","Resume with send(None) until StopIteration.",["clock = 0","send, add the yielded time","catch StopIteration, return value"],"Forgetting that the return value is on the StopIteration exception."]},
{id:"bpd-async-2",d:"M",t:"Gather on a virtual clock",p:`Write <code>gather(coros)</code> that runs coroutines concurrently. Each runs until it sleeps; it then wakes at <code>now + t</code>. Always resume the coroutine with the earliest wake time (ties: the one that went to sleep first). Return <code>(results_in_input_order, total_time)</code>.`,
sig:"gather(coros)",st:R`import heapq

def gather(coros):
    pass`,
setup:R`async def job(name, *waits):
    for w in waits:
        await sleep(w)
    return name.upper()

async def logged(name, log, *waits):
    for w in waits:
        log.append(name)
        await sleep(w)
    return name

def order(spec):
    log = []
    gather([logged(n, log, *ws) for n, ws in spec])
    return log`,
T:[["run_one(job('a', 1, 2))","('A', 3)"],["run_one(job('b'))","('B', 0)"],["run_one(job('c', 0.5, 0.5))","('C', 1.0)"],["gather([job('a', 3), job('b', 1), job('c', 2)])","(['A', 'B', 'C'], 3)"],["gather([job('a', 1, 1, 1), job('b', 2)])","(['A', 'B'], 3)"],["gather([])","([], 0)"],["order([('a', [2, 1]), ('b', [1, 1])])","['a', 'b', 'b', 'a']"]],
h:["heap of (wake_time, seq, index); pop, send, push back with wake_time + t."],
hz:["Concurrency on one thread means interleaving coroutines at their sleeps. A min-heap keyed by wake time always gives the next coroutine to resume. A sequence counter breaks ties fairly.","Start with every coroutine ready at time 0. Pop the earliest; set the clock to its wake time; resume it. If it sleeps again, push it back with the new wake time; if it finished, store its result at its index.","Heap items <code>(wake, seq, i)</code> with <code>seq</code> from <code>itertools.count()</code>. Result list <code>[None] * len(coros)</code>; total time is the clock after the last pop."],
sol:R`import heapq
import itertools

def gather(coros):
    seq = itertools.count()
    heap = [(0, next(seq), i) for i in range(len(coros))]
    results = [None] * len(coros)
    now = 0
    while heap:
        now, _, i = heapq.heappop(heap)
        try:
            t = coros[i].send(None)
        except StopIteration as e:
            results[i] = e.value
        else:
            heapq.heappush(heap, (now + t, next(seq), i))
    return results, now`,
w:["Run each coroutine to the end, one after another.","A heap of wake times on a virtual clock.",["All ready at 0","Pop earliest, resume","Sleep → push back","Done → store result"],"Adding sleep times together instead of overlapping them."]},
{id:"bpd-async-3",d:"M",t:"Limit how many run at once",p:`Write <code>gather_limit(coros, limit)</code>, like <code>gather</code> but at most <code>limit</code> coroutines may be started and unfinished at a time, as with <code>asyncio.Semaphore(limit)</code>. Start the first <code>limit</code> at time 0; whenever one finishes, start the next one in list order at that moment. Return <code>(results_in_input_order, total_time)</code>.`,
sig:"gather_limit(coros, limit)",st:R`def gather_limit(coros, limit):
    pass`,
setup:R`async def job(name, *waits):
    for w in waits:
        await sleep(w)
    return name.upper()

async def logged(name, log, *waits):
    for w in waits:
        log.append(name)
        await sleep(w)
    return name

def order(spec):
    log = []
    gather([logged(n, log, *ws) for n, ws in spec])
    return log`,
T:[["run_one(job('a', 1, 2))","('A', 3)"],["run_one(job('b'))","('B', 0)"],["run_one(job('c', 0.5, 0.5))","('C', 1.0)"],["gather([job('a', 3), job('b', 1), job('c', 2)])","(['A', 'B', 'C'], 3)"],["gather([job('a', 1, 1, 1), job('b', 2)])","(['A', 'B'], 3)"],["gather([])","([], 0)"],["order([('a', [2, 1]), ('b', [1, 1])])","['a', 'b', 'b', 'a']"],["gather_limit([job('a', 1), job('b', 1), job('c', 1)], 2)","(['A', 'B', 'C'], 2)"],["gather_limit([job('a', 3), job('b', 1), job('c', 1)], 2)","(['A', 'B', 'C'], 3)"],["gather_limit([job('a', 1)] * 1 + [job('b', 2)], 5)","(['A', 'B'], 2)"],["gather_limit([job(str(i), 1) for i in range(5)], 1)","(['0', '1', '2', '3', '4'], 5)"]],
h:["Keep a heap of (wake time, order, coroutine); when a coroutine finishes, push the next waiting one with wake time = now."],
hz:["A semaphore caps how many coroutines are inside a section at once; the rest wait for a free slot. In a simulation, \"a slot frees\" is the moment a running coroutine finishes.","Use the same heap of wake times as <code>gather</code>, but only put the first <code>limit</code> coroutines in it at the start. Keep an index of the next unstarted coroutine; whenever one finishes, push that next one at the current time.","Same loop as <code>gather</code>, plus <code>nxt = limit</code>; in the StopIteration branch: <code>if nxt &lt; len(coros): heappush(heap, (now, next(seq), nxt)); nxt += 1</code>."],
sol:R`def gather_limit(coros, limit):
    seq = itertools.count()
    heap = [(0, next(seq), i) for i in range(min(limit, len(coros)))]
    nxt = len(heap)
    results = [None] * len(coros)
    now = 0
    while heap:
        now, _, i = heapq.heappop(heap)
        try:
            t = coros[i].send(None)
        except StopIteration as e:
            results[i] = e.value
            if nxt < len(coros):
                heapq.heappush(heap, (now, next(seq), nxt))
                nxt += 1
        else:
            heapq.heappush(heap, (now + t, next(seq), i))
    return results, now`,
w:["Start everything at once and ignore the limit.","Only limit coroutines in the heap; start the next when one finishes.",["Seed with the first limit","On finish, push the next at now","Otherwise same as gather"],"Starting the next coroutine when one sleeps rather than when one finishes."]}]);

SER("bpd.typing", {c:"pydeep.typing", tp:"pyl", sn:"A typed settings loader"}, [
{id:"bpd-typing-1",d:"E",t:"A settings dataclass",p:`Write a dataclass <code>Settings</code> with typed fields <code>host: str = "localhost"</code>, <code>port: int = 8000</code>, <code>debug: bool = False</code> and <code>tags: list[str]</code> defaulting to a new empty list for each instance.`,
sig:"class Settings",st:R`from dataclasses import dataclass, field

class Settings:
    pass`,
T:[["Settings()","Settings(host='localhost', port=8000, debug=False, tags=[])"],["Settings(port=9000).port","9000"],["Settings().tags is not Settings().tags","True"],["Settings() == Settings()","True"],["Settings.__annotations__['port']","int"]],
h:["@dataclass above the class; tags: list[str] = field(default_factory=list)."],
hz:["<code>@dataclass</code> reads the annotated class attributes and writes <code>__init__</code>, <code>__repr__</code> and <code>__eq__</code>. A mutable default must come from <code>field(default_factory=...)</code> so each instance gets its own.","Declare the four fields with their types and defaults, in the given order, under the decorator.","<code>@dataclass class Settings: host: str = \"localhost\"; port: int = 8000; debug: bool = False; tags: list[str] = field(default_factory=list)</code> (one field per line)."],
sol:R`from dataclasses import dataclass, field

@dataclass
class Settings:
    host: str = "localhost"
    port: int = 8000
    debug: bool = False
    tags: list[str] = field(default_factory=list)`,
w:["A class with a hand-written __init__ and a shared [] default.","@dataclass with default_factory for the list.",["@dataclass","Typed fields with defaults","field(default_factory=list)"],"Writing tags: list = [], which dataclasses reject."]},
{id:"bpd-typing-2",d:"M",t:"Load settings from the environment",p:`Write <code>from_env(env)</code>. <code>env</code> maps upper-case names to strings, like <code>{"PORT": "9000", "DEBUG": "yes", "TAGS": "a,b"}</code>. For each field of <code>Settings</code>, read <code>env[NAME.upper()]</code> if present and convert it using the field's type: <code>int</code> with <code>int()</code>; <code>bool</code> is True for "1", "true" or "yes" (any case), else False; <code>list[str]</code> splits on commas, dropping empty pieces; <code>str</code> stays as it is. Ignore other keys. Use <code>dataclasses.fields</code>.`,
sig:"from_env(env)",st:R`from dataclasses import fields

def from_env(env):
    pass`,
T:[["Settings()","Settings(host='localhost', port=8000, debug=False, tags=[])"],["Settings(port=9000).port","9000"],["Settings().tags is not Settings().tags","True"],["Settings() == Settings()","True"],["Settings.__annotations__['port']","int"],["from_env({'PORT': '9000', 'DEBUG': 'Yes', 'TAGS': 'a,,b'})","Settings(host='localhost', port=9000, debug=True, tags=['a', 'b'])"],["from_env({'HOST': 'db', 'DEBUG': 'off', 'OTHER': 'x'})","Settings(host='db', port=8000, debug=False, tags=[])"],["from_env({})","Settings()"]],
h:["f.type is int, bool, str or list[str]; compare with ==. Collect converted values in a dict and call Settings(**values)."],
hz:["Type hints are available at runtime: <code>dataclasses.fields(Settings)</code> gives each field's <code>name</code> and <code>type</code>. That lets one loop convert every field correctly instead of writing each by hand.","Loop over the fields. If the upper-cased name is in env, convert the string according to the field type and store it under the field name. Fields not in env keep their defaults because you don't pass them.","Branch on <code>f.type</code>: <code>int</code> → <code>int(raw)</code>; <code>bool</code> → <code>raw.lower() in (\"1\", \"true\", \"yes\")</code>; <code>list[str]</code> → <code>[x for x in raw.split(\",\") if x]</code>; otherwise <code>raw</code>. Return <code>Settings(**values)</code>."],
sol:R`from dataclasses import fields

def from_env(env):
    values = {}
    for f in fields(Settings):
        key = f.name.upper()
        if key not in env:
            continue
        raw = env[key]
        if f.type is int:
            values[f.name] = int(raw)
        elif f.type is bool:
            values[f.name] = raw.lower() in ("1", "true", "yes")
        elif f.type == list[str]:
            values[f.name] = [x for x in raw.split(",") if x]
        else:
            values[f.name] = raw
    return Settings(**values)`,
w:["Hard-code each field's conversion.","Loop over fields() and convert by type.",["fields(Settings)","Look up NAME.upper()","Convert by f.type","Settings(**values)"],"bool('false') is True: never convert booleans with bool()."]},
{id:"bpd-typing-3",d:"M",t:"What changed in the settings?",p:`Write <code>changed(a, b)</code> returning a dict of <code>field: (old, new)</code> for every field whose value differs between two Settings, in field order, and <code>with_port(s, port)</code> returning a <b>new</b> Settings with only the port changed (use <code>dataclasses.replace</code>; <code>s</code> itself must not change).`,
sig:"changed(a, b), with_port(s, port)",st:R`from dataclasses import replace

def changed(a, b):
    pass

def with_port(s, port):
    pass`,
T:[["Settings()","Settings(host='localhost', port=8000, debug=False, tags=[])"],["Settings(port=9000).port","9000"],["Settings().tags is not Settings().tags","True"],["Settings() == Settings()","True"],["Settings.__annotations__['port']","int"],["from_env({'PORT': '9000', 'DEBUG': 'Yes', 'TAGS': 'a,,b'})","Settings(host='localhost', port=9000, debug=True, tags=['a', 'b'])"],["from_env({'HOST': 'db', 'DEBUG': 'off', 'OTHER': 'x'})","Settings(host='db', port=8000, debug=False, tags=[])"],["from_env({})","Settings()"],["changed(Settings(), from_env({'PORT': '1', 'TAGS': 'x'}))","{'port': (8000, 1), 'tags': ([], ['x'])}"],["changed(Settings(), Settings())","{}"],["(lambda s: (with_port(s, 81).port, s.port))(Settings())","(81, 8000)"]],
h:["{f.name: (getattr(a, f.name), getattr(b, f.name)) for f in fields(a) if they differ}."],
hz:["<code>dataclasses.fields</code> works on instances too, and <code>getattr(obj, name)</code> reads a field by name. <code>dataclasses.replace(obj, **changes)</code> builds a new instance with some fields changed, leaving the original alone.","For <code>changed</code>, loop over the fields in order and keep the ones whose values differ. For <code>with_port</code>, call replace with just the new port.","<code>return {f.name: (getattr(a, f.name), getattr(b, f.name)) for f in fields(a) if getattr(a, f.name) != getattr(b, f.name)}</code>; <code>return replace(s, port=port)</code>."],
sol:R`from dataclasses import replace

def changed(a, b):
    return {f.name: (getattr(a, f.name), getattr(b, f.name)) for f in fields(a) if getattr(a, f.name) != getattr(b, f.name)}

def with_port(s, port):
    return replace(s, port=port)`,
w:["Compare the reprs as strings.","Walk fields() and compare values; replace() for copies.",["fields(a)","getattr both sides","keep differences","replace(s, port=port)"],"Setting s.port = port, which changes the caller's object."]}]);

SER("bpd.pytest", {c:"pydeep.pytest", tp:"pyl", sn:"A tiny test runner"}, [
{id:"bpd-pytest-1",d:"E",t:"An assertion helper",p:`Write <code>check_equal(actual, expected)</code>. It returns None when they're equal and otherwise raises <code>AssertionError</code> with the message <code>"expected EXPECTED, got ACTUAL"</code>, using <code>repr</code> of each.`,
sig:"check_equal(actual, expected)",st:R`def check_equal(actual, expected):
    pass`,
setup:R`def msg(f):
    try:
        f()
    except AssertionError as e:
        return str(e)
    return "passed"`,
T:[["check_equal(2, 2) is None","True"],["msg(lambda: check_equal(3, 4))","'expected 4, got 3'"],["msg(lambda: check_equal('a', 'b'))","\"expected 'b', got 'a'\""]],
h:["if actual != expected: raise AssertionError(f'expected {expected!r}, got {actual!r}')."],
hz:["A failing assertion is just an <code>AssertionError</code>. pytest's value is a clear failure message: show both what you expected and what you got. <code>!r</code> in an f-string uses repr, so strings keep their quotes.","Compare the two values; only when they differ, raise with the message built from both.","<code>if actual != expected: raise AssertionError(f\"expected {expected!r}, got {actual!r}\")</code>."],
sol:R`def check_equal(actual, expected):
    if actual != expected:
        raise AssertionError(f"expected {expected!r}, got {actual!r}")`,
w:["Return False on failure, which callers can ignore.","Raise AssertionError with a clear message.",["Compare","Raise with both reprs"],"Using str() instead of repr(), so '1' and 1 look the same in the message."]},
{id:"bpd-pytest-2",d:"M",t:"Discover and run tests",p:`Write <code>run_tests(ns)</code>. <code>ns</code> is a dict of names to objects (like a module's globals). Run every callable whose name starts with <code>test_</code>, in sorted name order, and return a dict mapping each name to <code>"pass"</code>, <code>"fail"</code> (it raised AssertionError) or <code>"error"</code> (any other exception).`,
sig:"run_tests(ns)",st:R`def run_tests(ns):
    pass`,
setup:R`def msg(f):
    try:
        f()
    except AssertionError as e:
        return str(e)
    return "passed"

def test_add():
    check_equal(1 + 1, 2)

def test_bad():
    check_equal(1 + 1, 3)

def test_crash():
    {}["x"]

def helper():
    raise RuntimeError("not a test")

NS = {"test_add": test_add, "test_crash": test_crash, "test_bad": test_bad, "helper": helper, "test_value": 5}`,
T:[["check_equal(2, 2) is None","True"],["msg(lambda: check_equal(3, 4))","'expected 4, got 3'"],["msg(lambda: check_equal('a', 'b'))","\"expected 'b', got 'a'\""],["run_tests(NS)","{'test_add': 'pass', 'test_bad': 'fail', 'test_crash': 'error'}"],["list(run_tests(NS))","['test_add', 'test_bad', 'test_crash']"],["run_tests({})","{}"]],
h:["for name in sorted(ns): skip if not name.startswith('test_') or not callable; try/except AssertionError/Exception."],
hz:["pytest discovers tests by naming convention and runs each one separately, so one failure doesn't stop the rest. A failing assertion and an unexpected crash are reported differently.","Go through the names in sorted order and keep only callables whose names start with <code>test_</code>. Call each inside a try: no exception is a pass, AssertionError is a fail, anything else is an error.","<code>try: fn(); res = \"pass\"</code> / <code>except AssertionError: res = \"fail\"</code> / <code>except Exception: res = \"error\"</code>; store in an ordered dict."],
sol:R`def run_tests(ns):
    results = {}
    for name in sorted(ns):
        fn = ns[name]
        if not name.startswith("test_") or not callable(fn):
            continue
        try:
            fn()
            results[name] = "pass"
        except AssertionError:
            results[name] = "fail"
        except Exception:
            results[name] = "error"
    return results`,
w:["Call every function in the dict.","Discover by name, isolate each run, classify the outcome.",["sorted names","test_ prefix and callable","try/except AssertionError then Exception"],"Catching Exception first, which turns every failure into an error."]},
{id:"bpd-pytest-3",d:"M",t:"Parametrized tests",p:`Write a decorator factory <code>parametrize(*rows)</code> that stores the rows on the function as <code>fn.rows</code> and returns it. Write <code>run_all(ns)</code>: like <code>run_tests</code>, but a test with <code>rows</code> becomes one case per row, named <code>"test_x[0]"</code>, <code>"test_x[1]"</code>…, each calling <code>fn(*row)</code>.`,
sig:"parametrize(*rows), run_all(ns)",st:R`def parametrize(*rows):
    pass

def run_all(ns):
    pass`,
setup:R`def msg(f):
    try:
        f()
    except AssertionError as e:
        return str(e)
    return "passed"

def test_add():
    check_equal(1 + 1, 2)

def test_bad():
    check_equal(1 + 1, 3)

def test_crash():
    {}["x"]

def helper():
    raise RuntimeError("not a test")

NS = {"test_add": test_add, "test_crash": test_crash, "test_bad": test_bad, "helper": helper, "test_value": 5}

@parametrize((2, 3, 5), (1, 1, 3), (0, 0, 0))
def test_sum(a, b, want):
    check_equal(a + b, want)

NS2 = {"test_add": test_add, "test_sum": test_sum}`,
T:[["check_equal(2, 2) is None","True"],["msg(lambda: check_equal(3, 4))","'expected 4, got 3'"],["msg(lambda: check_equal('a', 'b'))","\"expected 'b', got 'a'\""],["run_tests(NS)","{'test_add': 'pass', 'test_bad': 'fail', 'test_crash': 'error'}"],["list(run_tests(NS))","['test_add', 'test_bad', 'test_crash']"],["run_tests({})","{}"],["test_sum.rows","((2, 3, 5), (1, 1, 3), (0, 0, 0))"],["run_all(NS2)","{'test_add': 'pass', 'test_sum[0]': 'pass', 'test_sum[1]': 'fail', 'test_sum[2]': 'pass'}"],["run_all(NS)","{'test_add': 'pass', 'test_bad': 'fail', 'test_crash': 'error'}"]],
h:["Build a dict of case name → zero-argument callable (a lambda with default args for each row), then run them like run_tests."],
hz:["A decorator can attach data to a function and return it unchanged. <code>@pytest.mark.parametrize</code> works this way: the runner later expands one function into many cases.","First turn the namespace into a dict of cases: a plain test stays as it is; a test with rows becomes one zero-argument callable per row. Then run all cases with the same pass/fail/error logic as <code>run_tests</code>.","<code>cases[f\"{name}[{i}]\"] = lambda fn=fn, row=row: fn(*row)</code> (default arguments capture the current values); then <code>return run_tests(cases)</code>, which sorts names, so <code>test_sum[0]</code> follows <code>test_add</code>."],
sol:R`def parametrize(*rows):
    def decorator(fn):
        fn.rows = rows
        return fn
    return decorator

def run_all(ns):
    cases = {}
    for name in sorted(ns):
        fn = ns[name]
        if not name.startswith("test_") or not callable(fn):
            continue
        rows = getattr(fn, "rows", None)
        if rows is None:
            cases[name] = fn
        else:
            for i, row in enumerate(rows):
                cases[f"{name}[{i}]"] = lambda fn=fn, row=row: fn(*row)
    return run_tests(cases)`,
w:["Write a loop inside every test.","A decorator that tags the function; the runner expands rows into cases.",["parametrize stores rows","Expand to name[i] cases","Capture fn and row as defaults","Reuse run_tests"],"Closing over the loop variable, so every case runs the last row."]}]);

SER("bpd.memory", {c:"pydeep.memory", tp:"pyl", sn:"A heap with refcounting and a collector"}, [
{id:"bpd-memory-1",d:"E",t:"Count the references",p:`Write <code>Heap</code>. <code>new(name)</code> creates an object with a count of 0. <code>root(name)</code> means a variable now refers to it (count +1). <code>ref(a, b)</code> means object a now refers to b (b's count +1). Keep these references in <code>self.refs</code>, a dict from each name to the list of names it refers to, in the order they were added. <code>count(name)</code> returns the current count.`,
sig:"class Heap",st:R`class Heap:
    pass`,
setup:R`def build():
    h = Heap()
    for n in "abc":
        h.new(n)
    h.root("a")
    h.ref("a", "b")
    h.ref("a", "c")
    h.ref("b", "c")
    return h`,
T:[["[build().count(n) for n in 'abc']","[1, 1, 2]"],["(lambda h: (h.new('x'), h.count('x'))[1])(Heap())","0"],["build().refs['a']","['b', 'c']"]],
h:["self.count_ = {}, self.refs = {}, self.roots = Counter()."],
hz:["CPython's reference count is the number of references to an object: from variables and from other objects. Freeing later will need to know who each object refers to, so store the edges too.","Keep a count per object, a list of outgoing references per object, and how many variables hold each object. <code>root</code> and <code>ref</code> both add one to the target's count.","<code>new</code>: <code>self.counts[name] = 0; self.refs[name] = []</code>; <code>root</code>: <code>self.roots[name] += 1; self.counts[name] += 1</code>; <code>ref</code>: <code>self.refs[a].append(b); self.counts[b] += 1</code>."],
sol:R`from collections import Counter

class Heap:
    def __init__(self):
        self.counts = {}
        self.refs = {}
        self.roots = Counter()

    def new(self, name):
        self.counts[name] = 0
        self.refs[name] = []

    def root(self, name):
        self.roots[name] += 1
        self.counts[name] += 1

    def ref(self, a, b):
        self.refs[a].append(b)
        self.counts[b] += 1

    def count(self, name):
        return self.counts[name]`,
w:["Store only a count with no edges.","Counts plus outgoing edges plus root holds.",["new: count 0, no refs","root: +1","ref: edge and +1"],"Counting the edge on the source instead of the target."]},
{id:"bpd-memory-2",d:"M",t:"Free objects in a cascade",full:true,p:`Write <code>Heap</code>, a small reference counter. Keep counts in <code>self.counts</code> (name → count) and references in <code>self.refs</code> (name → list).<ul><li><code>new(name)</code> creates an object with a count of 0.</li><li><code>root(name)</code>: a variable now refers to it (count +1).</li><li><code>ref(a, b)</code>: object a now refers to b (b's count +1).</li><li><code>count(name)</code> returns the current count.</li></ul>Then <code>unroot(name)</code>: a variable stops referring to the object (count −1). Any object whose count reaches 0 is freed: it's removed from the heap and every object it referred to loses one count, which can free more objects. Return the sorted list of freed names.`,
sig:"class Heap",st:R`class Heap:
    def __init__(self):
        pass

    def new(self, name):
        pass

    def root(self, name):
        pass

    def ref(self, a, b):
        pass

    def count(self, name):
        pass

    def unroot(self, name):
        pass`,
setup:R`def build():
    h = Heap()
    for n in "abc":
        h.new(n)
    h.root("a")
    h.ref("a", "b")
    h.ref("a", "c")
    h.ref("b", "c")
    return h

def cycle():
    h = Heap()
    for n in "xy":
        h.new(n)
    h.root("x")
    h.ref("x", "y")
    h.ref("y", "x")
    return h`,
T:[["[build().count(n) for n in 'abc']","[1, 1, 2]"],["(lambda h: (h.new('x'), h.count('x'))[1])(Heap())","0"],["build().refs['a']","['b', 'c']"],["build().unroot('a')","['a', 'b', 'c']"],["(lambda h: (h.root('c'), h.unroot('a'), sorted(h.counts))[1:])(build())","(['a', 'b'], ['c'])"],["cycle().unroot('x')","[]"]],
h:["Use a worklist: when a count hits 0, push it; pop, free it, decrement its children, push any that hit 0."],
hz:["Reference counting frees an object the moment its count reaches zero, and freeing it removes its own references, which can free others in a chain. A cycle keeps every count above zero, so refcounting alone can't free it.","Lower the count for the dropped variable. Keep a list of objects whose count is 0 and not yet freed. Repeatedly take one, delete it from the heap, and lower the count of each object it referred to, adding any that reach 0.","<code>todo = [name] if count hits 0</code>; <code>while todo: o = todo.pop(); freed.append(o); kids = self.refs.pop(o); del self.counts[o]</code>; for each kid still present: decrement and push at 0. Return <code>sorted(freed)</code>."],
sol:R`from collections import Counter

class Heap:
    def __init__(self):
        self.counts = {}
        self.refs = {}
        self.roots = Counter()

    def new(self, name):
        self.counts[name] = 0
        self.refs[name] = []

    def root(self, name):
        self.roots[name] += 1
        self.counts[name] += 1

    def ref(self, a, b):
        self.refs[a].append(b)
        self.counts[b] += 1

    def count(self, name):
        return self.counts[name]

    def _free(self, todo):
        freed = []
        while todo:
            o = todo.pop()
            freed.append(o)
            kids = self.refs.pop(o)
            del self.counts[o]
            for k in kids:
                if k in self.counts:
                    self.counts[k] -= 1
                    if self.counts[k] == 0:
                        todo.append(k)
        return sorted(freed)

    def unroot(self, name):
        self.roots[name] -= 1
        self.counts[name] -= 1
        return self._free([name] if self.counts[name] == 0 else [])`,
w:["Free only the object whose variable was dropped.","A worklist cascade: freeing lowers children's counts.",["Lower the count","Worklist of zero-count objects","Free and decrement children","Sorted result"],"Forgetting the cascade, so children of a freed object stay alive forever."]},
{id:"bpd-memory-3",d:"M",t:"Collect unreachable cycles",full:true,p:`Write <code>Heap</code>, a small garbage collector. Keep counts in <code>self.counts</code> (name → count) and references in <code>self.refs</code> (name → list).<ul><li><code>new(name)</code> creates an object with a count of 0.</li><li><code>root(name)</code> / <code>unroot(name)</code>: a variable starts or stops referring to it (count ±1).</li><li><code>ref(a, b)</code>: object a now refers to b (b's count +1).</li></ul><code>unroot</code> frees every object whose count reaches 0: remove it, lower the counts of what it referred to (which can free more), and return the sorted freed names. Then write <code>collect()</code>, a mark-and-sweep collector: mark every object reachable from objects that variables still hold (<code>roots[name] &gt; 0</code>), then free every unmarked object (remove it and its edges). Return the sorted freed names. This frees the cycles refcounting leaves behind.`,
sig:"class Heap",st:R`class Heap:
    def __init__(self):
        pass

    def new(self, name):
        pass

    def root(self, name):
        pass

    def ref(self, a, b):
        pass

    def count(self, name):
        pass

    def unroot(self, name):
        pass

    def collect(self):
        pass`,
setup:R`def build():
    h = Heap()
    for n in "abc":
        h.new(n)
    h.root("a")
    h.ref("a", "b")
    h.ref("a", "c")
    h.ref("b", "c")
    return h

def cycle():
    h = Heap()
    for n in "xy":
        h.new(n)
    h.root("x")
    h.ref("x", "y")
    h.ref("y", "x")
    return h`,
T:[["[build().count(n) for n in 'abc']","[1, 1, 2]"],["(lambda h: (h.new('x'), h.count('x'))[1])(Heap())","0"],["build().refs['a']","['b', 'c']"],["build().unroot('a')","['a', 'b', 'c']"],["(lambda h: (h.root('c'), h.unroot('a'), sorted(h.counts))[1:])(build())","(['a', 'b'], ['c'])"],["cycle().unroot('x')","[]"],["(lambda h: (h.unroot('x'), h.collect(), sorted(h.counts))[1:])(cycle())","(['x', 'y'], [])"],["build().collect()","[]"],["(lambda h: (h.new('z'), h.collect())[1])(build())","['z']"]],
h:["Mark with a stack from every name with roots > 0; sweep = every name in counts not marked."],
hz:["Mark-and-sweep asks a different question from refcounting: not \"does anything point here?\" but \"can the program still reach this?\". Objects in an unreachable cycle point at each other but can't be reached from any variable.","Mark: start from every object a variable holds and follow references, marking what you visit. Sweep: every object not marked is garbage; remove it and its edges.","<code>stack = [n for n in self.counts if self.roots[n] &gt; 0]</code>; DFS into a <code>seen</code> set over <code>self.refs</code>; <code>dead = sorted(set(self.counts) - seen)</code>; delete each from counts and refs; return dead."],
sol:R`from collections import Counter

class Heap:
    def __init__(self):
        self.counts = {}
        self.refs = {}
        self.roots = Counter()

    def new(self, name):
        self.counts[name] = 0
        self.refs[name] = []

    def root(self, name):
        self.roots[name] += 1
        self.counts[name] += 1

    def ref(self, a, b):
        self.refs[a].append(b)
        self.counts[b] += 1

    def count(self, name):
        return self.counts[name]

    def _free(self, todo):
        freed = []
        while todo:
            o = todo.pop()
            freed.append(o)
            kids = self.refs.pop(o)
            del self.counts[o]
            for k in kids:
                if k in self.counts:
                    self.counts[k] -= 1
                    if self.counts[k] == 0:
                        todo.append(k)
        return sorted(freed)

    def unroot(self, name):
        self.roots[name] -= 1
        self.counts[name] -= 1
        return self._free([name] if self.counts[name] == 0 else [])

    def collect(self):
        seen = set()
        stack = [n for n in self.counts if self.roots[n] > 0]
        while stack:
            o = stack.pop()
            if o in seen:
                continue
            seen.add(o)
            stack.extend(k for k in self.refs[o] if k in self.counts)
        dead = sorted(set(self.counts) - seen)
        for o in dead:
            del self.counts[o]
            del self.refs[o]
        return dead`,
w:["Free objects with a count of 0 (misses cycles).","Mark from roots, sweep the rest.",["Roots = names held by variables","DFS mark","Sweep unmarked","Return sorted"],"Starting the mark from every object instead of only rooted ones."]}]);

SER("bpd.bytecode", {c:"pydeep.bytecode", tp:"pyl", sn:"A tiny VM with variables and loops"}, [
{id:"bpd-bytecode-1",d:"E",t:"A stack machine that prints",p:`Write <code>run(code)</code> for instructions <code>("PUSH", n)</code>, <code>("ADD",)</code>, <code>("SUB",)</code>, <code>("MUL",)</code> and <code>("PRINT",)</code> (pops the top and records it). Return the list of printed values. For SUB, the value pushed first is the left operand.`,
sig:"run(code)",st:R`def run(code):
    pass`,
T:[["run([('PUSH', 2), ('PUSH', 3), ('ADD',), ('PRINT',)])","[5]"],["run([('PUSH', 10), ('PUSH', 4), ('SUB',), ('PRINT',), ('PUSH', 6), ('PUSH', 7), ('MUL',), ('PRINT',)])","[6, 42]"],["run([])","[]"]],
h:["b = stack.pop(); a = stack.pop(); push a op b."],
hz:["CPython's VM is a stack machine: an instruction like BINARY_OP pops its two operands and pushes the result. The second value popped is the left operand.","Loop over the instructions with a list as the stack and another list for output. PUSH appends; the arithmetic ones pop two and push one; PRINT pops into the output.","<code>for op, *args in code:</code> then branch; for ADD/SUB/MUL: <code>b, a = stack.pop(), stack.pop()</code> and push <code>a + b</code>, <code>a - b</code> or <code>a * b</code>."],
sol:R`def run(code):
    stack, out = [], []
    for op, *args in code:
        if op == "PUSH":
            stack.append(args[0])
        elif op == "PRINT":
            out.append(stack.pop())
        else:
            b, a = stack.pop(), stack.pop()
            stack.append(a + b if op == "ADD" else a - b if op == "SUB" else a * b)
    return out`,
w:["Evaluate a string with eval().","A loop over instructions with a list as the stack.",["PUSH appends","Binary ops pop b then a","PRINT pops to output"],"Swapping a and b, which breaks SUB."]},
{id:"bpd-bytecode-2",d:"M",t:"A stack machine with variables",full:true,p:`Write <code>run(code)</code>, a stack machine that returns the list of printed values. It knows <code>("PUSH", n)</code>, <code>("ADD",)</code>, <code>("SUB",)</code>, <code>("MUL",)</code> (the value pushed first is the left operand) and <code>("PRINT",)</code> (pops the top and records it), plus <code>("STORE", name)</code> (pop into a variable) and <code>("LOAD", name)</code> (push a variable's value). Loading a name that was never stored raises <code>NameError</code>.`,
sig:"run(code)",st:R`def run(code):
    pass`,
setup:R`def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "no error"`,
T:[["run([('PUSH', 2), ('PUSH', 3), ('ADD',), ('PRINT',)])","[5]"],["run([('PUSH', 10), ('PUSH', 4), ('SUB',), ('PRINT',), ('PUSH', 6), ('PUSH', 7), ('MUL',), ('PRINT',)])","[6, 42]"],["run([])","[]"],["run([('PUSH', 5), ('STORE', 'x'), ('LOAD', 'x'), ('LOAD', 'x'), ('MUL',), ('PRINT',)])","[25]"],["err(lambda: run([('LOAD', 'y')]))","'NameError'"]],
h:["Keep env = {}; LOAD raises NameError if the name is missing."],
hz:["CPython's STORE_NAME/LOAD_NAME (and STORE_FAST/LOAD_FAST for locals) move values between the stack and variables. Locals are faster because they live in a fixed array instead of a dict.","Add a dict for variables. STORE pops into it; LOAD looks the name up and pushes it, raising NameError if it isn't there.","Two new branches: <code>env[args[0]] = stack.pop()</code> and <code>if args[0] not in env: raise NameError(args[0])</code> then <code>stack.append(env[args[0]])</code>."],
sol:R`def run(code):
    stack, out, env = [], [], {}
    for op, *args in code:
        if op == "PUSH":
            stack.append(args[0])
        elif op == "PRINT":
            out.append(stack.pop())
        elif op == "STORE":
            env[args[0]] = stack.pop()
        elif op == "LOAD":
            if args[0] not in env:
                raise NameError(args[0])
            stack.append(env[args[0]])
        else:
            b, a = stack.pop(), stack.pop()
            stack.append(a + b if op == "ADD" else a - b if op == "SUB" else a * b)
    return out`,
w:["Substitute values into the code before running.","An environment dict next to the stack.",["env = {}","STORE pops into env","LOAD pushes or raises NameError"],"Letting a missing name raise KeyError instead of NameError."]},
{id:"bpd-bytecode-3",d:"M",t:"A stack machine with jumps",full:true,p:`Write <code>run(code)</code>, a stack machine that returns the list of printed values. It knows <code>PUSH n</code>, <code>ADD</code>, <code>SUB</code>, <code>MUL</code>, <code>PRINT</code> (pops the top and records it), <code>STORE name</code> (pop into a variable) and <code>LOAD name</code> (push it; <code>NameError</code> if never stored). It also knows <code>("LT",)</code> (pop b, pop a, push <code>a &lt; b</code>), <code>("JUMP", i)</code> (continue at instruction i) and <code>("JUMP_IF_FALSE", i)</code> (pop; jump to i if the value is false). Use a program counter. Raise <code>RuntimeError</code> if more than 10,000 instructions run (an endless loop).`,
sig:"run(code)",st:R`def run(code):
    pass`,
setup:R`def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "no error"

def sum_to(n):
    # total = 0; i = 1; while i < n + 1: total = total + i; i = i + 1; print(total)
    return [("PUSH", 0), ("STORE", "total"), ("PUSH", 1), ("STORE", "i"),
            ("LOAD", "i"), ("PUSH", n + 1), ("LT",), ("JUMP_IF_FALSE", 17),
            ("LOAD", "total"), ("LOAD", "i"), ("ADD",), ("STORE", "total"),
            ("LOAD", "i"), ("PUSH", 1), ("ADD",), ("STORE", "i"), ("JUMP", 4),
            ("LOAD", "total"), ("PRINT",)]`,
T:[["run([('PUSH', 2), ('PUSH', 3), ('ADD',), ('PRINT',)])","[5]"],["run([('PUSH', 10), ('PUSH', 4), ('SUB',), ('PRINT',), ('PUSH', 6), ('PUSH', 7), ('MUL',), ('PRINT',)])","[6, 42]"],["run([])","[]"],["run([('PUSH', 5), ('STORE', 'x'), ('LOAD', 'x'), ('LOAD', 'x'), ('MUL',), ('PRINT',)])","[25]"],["err(lambda: run([('LOAD', 'y')]))","'NameError'"],["run(sum_to(10))","[55]"],["run(sum_to(0))","[0]"],["run([('PUSH', 1), ('PUSH', 2), ('LT',), ('PRINT',)])","[True]"],["err(lambda: run([('JUMP', 0)]))","'RuntimeError'"]],
h:["while pc < len(code): fetch, pc += 1, then execute (a jump overwrites pc)."],
hz:["Loops in bytecode are just jumps: a conditional jump leaves the loop, an unconditional jump goes back to the top. A program counter (pc) says which instruction runs next.","Replace the for loop with a while loop over pc. Fetch the instruction and move pc forward first; jumps then simply set pc. Count executed instructions and stop with an error past the limit.","<code>pc = steps = 0</code>; <code>while pc &lt; len(code): steps += 1; if steps &gt; 10000: raise RuntimeError</code>; <code>op, *args = code[pc]; pc += 1</code>; <code>JUMP</code>: <code>pc = args[0]</code>; <code>JUMP_IF_FALSE</code>: <code>if not stack.pop(): pc = args[0]</code>; <code>LT</code> pops b, a and pushes <code>a &lt; b</code>."],
sol:R`def run(code):
    stack, out, env = [], [], {}
    pc = steps = 0
    while pc < len(code):
        steps += 1
        if steps > 10000:
            raise RuntimeError("too many steps")
        op, *args = code[pc]
        pc += 1
        if op == "PUSH":
            stack.append(args[0])
        elif op == "PRINT":
            out.append(stack.pop())
        elif op == "STORE":
            env[args[0]] = stack.pop()
        elif op == "LOAD":
            if args[0] not in env:
                raise NameError(args[0])
            stack.append(env[args[0]])
        elif op == "JUMP":
            pc = args[0]
        elif op == "JUMP_IF_FALSE":
            if not stack.pop():
                pc = args[0]
        else:
            b, a = stack.pop(), stack.pop()
            if op == "ADD":
                stack.append(a + b)
            elif op == "SUB":
                stack.append(a - b)
            elif op == "MUL":
                stack.append(a * b)
            else:
                stack.append(a < b)
    return out`,
w:["Unroll loops by hand in the instruction list.","A program counter that jumps can move.",["while pc < len(code)","Fetch, then pc += 1","Jumps set pc","Step limit"],"Incrementing pc after a jump, which skips the target instruction."]}]);
}
