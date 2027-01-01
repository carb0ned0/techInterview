// ==== pydeep.names ====
HZ("xpd1",
"Default arguments are evaluated once; <code>None</code> is the usual marker for \"not given\". <code>copy</code> has a shallow and a deep version. Python has one operator for equal values and another for the same object.",
"The default is <code>None</code>, and the check after it uses the identity operator to spot it. The grid holds lists inside a list, so a shallow copy would still share the inner lists.",
"Blanks, in order: the marker value, the same marker again, the copy function that copies every level, and the identity operator.");
HZ("bpd-names-1",
"A literal like <code>[]</code> or <code>{}</code> creates a new object each time the line runs. An object made once at module level and returned every time would be shared by all callers.",
"Make the whole structure inside the function body, so every call runs the literals again.",
"<code>return {\"theme\": \"light\", \"tags\": [], \"limits\": {\"max\": 10}}</code> inside the function.");
HZ("lpd1",
"Every value is an object with an identity; a name is a label pointing at one. <code>is</code> compares identity, <code>==</code> compares value.",
"Identical objects are always equal, so the identity check has to come first, or you'd answer \"equal\" for the same object.",
"Three branches in order: <code>a is b</code>, then <code>a == b</code>, then everything else.");
HZ("zp1",
"A closure stores a reference to the variable, not its value at the time. All lambdas made in one loop share the loop variable, which ends at its last value. Default argument values are evaluated once, when the function is created.",
"You need each function to capture the current value of i at the moment it's made. Either bind it as a default argument, or create each function inside another function call so each gets its own scope.",
"Return <code>[lambda x, i=i: x * i for i in range(n)]</code>, or write <code>make(i)</code> returning <code>lambda x: x * i</code> and call it for each i.");
HZ("pd1",
"Names point at objects; a copy that shares inner lists or dicts is shallow. A deep copy builds a new container at every level. Immutable values (ints, strings) can safely be shared.",
"The structure is recursive (lists and dicts can contain lists and dicts), so the copy is a recursive function: what you do depends on the type of the value in front of you.",
"If it's a list, return a new list of deep copies of each item; if it's a dict, a new dict mapping each key to a deep copy of its value; otherwise return the value itself.");
HZ("bpd-names-2",
"<code>copy.deepcopy</code> copies every level, so the result shares nothing with the original. Merging nested dicts is naturally recursive.",
"Begin with a deep copy of base. For each key in override: if both sides hold dicts, the new value is the merge of those two; otherwise it's a deep copy of the override's value.",
"<code>out = copy.deepcopy(base)</code>; <code>for k, v in override.items(): out[k] = merged(out[k], v) if isinstance(v, dict) and isinstance(out.get(k), dict) else copy.deepcopy(v)</code>; return out.");
HZ("bpd-names-3",
"A store that hands out its internals lets callers change it behind its back; copying on the way in and on the way out prevents that. A history list of earlier states gives undo.",
"On creation, deep-copy the initial dict. <code>get</code> deep-copies before returning. <code>update</code> pushes the current state onto the history and replaces it with <code>merged(state, override)</code>. <code>undo</code> pops the last state if there is one.",
"<code>self.state = copy.deepcopy(initial)</code>, <code>self.history = []</code>; <code>update</code>: <code>self.history.append(self.state); self.state = merged(self.state, override)</code>; <code>undo</code>: <code>if not self.history: return False</code>, else pop into state and return True.");
HZ("lpd2",
"Shallow copies make a new outer container but reuse the same inner objects; <code>is</code> detects that. Walking two trees together is a recursive function that carries the path so far.",
"At each pair (x, y): if they're the same list or dict, that's a hit and you stop there. Otherwise, if both are lists, pair up items by index; if both are dicts, pair up values by the keys they share. Small ints and strings are not containers, so ignore them even if they are the same object.",
"Write <code>walk(x, y, path)</code>: if <code>x is y</code> and x is a list or dict, append path and return; if both lists, recurse on <code>zip</code> with <code>path + (i,)</code>; if both dicts, recurse on keys of x found in y with <code>path + (k,)</code>. Start with <code>walk(a, b, ())</code>.");
// ==== pydeep.oop ====
HZ("xpd2",
"Attributes set in the class body are class attributes, shared by all instances. Attributes set on <code>self</code> in <code>__init__</code> belong to one object. A subclass's <code>__init__</code> replaces the parent's.",
"The shared list explains why one animal's sound shows up in another's. Dog never runs Animal's setup, so <code>self.name</code> is never set.",
"Make <code>sounds</code> a fresh list per object inside <code>__init__</code>, and have Dog's <code>__init__</code> call <code>super().__init__(name)</code> before setting the breed.");
HZ("bpd-oop-1",
"An object bundles data (title, author, available) with the methods that change it. <code>__init__</code> sets up each new object; <code>__repr__</code> controls how it prints. Methods should protect the object's rules (you can't check out a book that's out).",
"Set the three attributes in <code>__init__</code>. <code>checkout</code> first checks <code>available</code> and raises if it's False, then sets it to False.",
"<code>__repr__</code> returns <code>f\"Book({self.title!r}, {self.author!r})\"</code>; <code>checkout</code>: <code>if not self.available: raise ValueError(...)</code>, then <code>self.available = False</code>; <code>give_back</code> sets True.");
HZ("pd2",
"A base class holds the shared behaviour; subclasses override the part that differs. A method that \"must be overridden\" raises <code>NotImplementedError</code> in the base class. <code>type(self).__name__</code> is the actual class's name.",
"<code>describe()</code> is the same for every shape, so it lives in Shape and calls <code>self.area()</code>; Python picks the subclass's area at run time.",
"Shape: <code>area</code> raises, <code>describe</code> returns <code>f\"{type(self).__name__} with area {round(self.area(), 2)}\"</code>. Circle stores r and returns <code>math.pi * r * r</code>; Square stores s and returns <code>s * s</code>.");
HZ("bpd-oop-2",
"Objects work together by calling each other's methods: a member doesn't change the book's attribute directly, it asks the book to check itself out, so the book's own rule still applies.",
"<code>borrow</code>: check this member's limit; then call <code>book.checkout()</code> (if that raises, the member's list must not change); then append. <code>return_book</code> does the reverse.",
"<code>if len(self.books) &gt;= self.limit: raise ValueError(...)</code>; <code>book.checkout()</code>; <code>self.books.append(book)</code>. <code>return_book</code>: <code>book.give_back(); self.books.remove(book)</code>.");
HZ("bpd-oop-3",
"A class that coordinates other objects (composition) keeps a list of them and delegates the real work. Turning an exception into a True/False result is done with <code>try/except</code>.",
"<code>lend</code> looks for the first copy with that title that is available. If there is none, return False. Otherwise ask the member to borrow it; if that raises (limit), return False.",
"<code>self.books = []</code>; <code>find</code>: next matching or None; <code>lend</code>: <code>book = next((b for b in self.books if b.title == title and b.available), None)</code>, then try/except around <code>member.borrow(book)</code>; <code>available</code>: sorted titles where available.");
HZ("zp2",
"<code>@property</code> without a setter makes an attribute read-only. A <code>@classmethod</code> receives the class and is the usual way to write an alternative constructor. Class attributes are shared by all instances.",
"Keep the real value in <code>self._balance</code>; validate amounts inside deposit and withdraw before changing anything. The counter lives on the class, so update it through the class name in <code>__init__</code>.",
"Write <code>__init__</code> (store owner and _balance, increment <code>Account.count</code>), the property, deposit and withdraw with <code>if x &lt;= 0: raise ValueError</code> and an overdraft check, and <code>from_string</code> that splits on ':' and returns <code>cls(name, int(amount))</code>.");
HZ("lpd3",
"Inheritance lets Manager reuse Employee's setup through <code>super().__init__</code>. Polymorphism means calling the same method on each object and letting its class decide what it does. A class attribute lives on the class, so <code>Employee.created += 1</code> counts every instance.",
"A manager's cost is their own salary plus the sum of <code>r.team_cost()</code> over their reports. A report might itself be a manager, but you don't need to check: its own <code>team_cost</code> already includes its team.",
"Employee: store name and salary, increment <code>Employee.created</code>, <code>team_cost</code> returns salary, <code>headcount</code> returns 1. Manager: call <code>super().__init__</code>, start <code>self.reports = []</code>, <code>add</code> appends and returns self, and the two methods add up the reports' answers.");
// ==== pydeep.dunder ====
HZ("xpd3",
"Each built-in operation calls a special method: <code>len()</code>, <code>==</code> and <code>+</code> each have one. Returning a special constant from a comparison tells Python to try the other object.",
"Match each blank to the operation its body performs: one returns a length, one compares, one builds a new Playlist. For a non-Playlist, return the constant rather than <code>False</code>.",
"Blanks: <code>__len__</code>, <code>__eq__</code>, <code>NotImplemented</code>, <code>__add__</code>.");
HZ("lpd4",
"<code>repr()</code>, <code>str()</code>, <code>==</code> and <code>&lt;</code> each call a special method on your class. If you define <code>__repr__</code> but not <code>__str__</code>, <code>str()</code> falls back to repr.",
"Store the degrees on the object, then make each special method compare or format that one value. <code>sorted</code> only uses <code>&lt;</code>.",
"Define <code>__init__</code>, <code>__repr__</code> (returning <code>f\"Temp({self.c})\"</code>), <code>__str__</code>, <code>__eq__</code> comparing <code>self.c == other.c</code>, and <code>__lt__</code> comparing with <code>&lt;</code>.");
HZ("bpd-dunder-1",
"<code>__init__</code> can normalise its inputs so every object has one canonical form, which makes <code>__eq__</code> and <code>__repr__</code> simple. <code>math.gcd</code> gives the greatest common divisor.",
"Divide numerator and denominator by their gcd; if the denominator is negative, negate both. Then two equal fractions always store the same pair.",
"Raise for d == 0; <code>g = math.gcd(n, d)</code>; <code>n, d = n // g, d // g</code>; <code>if d &lt; 0: n, d = -n, -d</code>. <code>__eq__</code> compares (n, d) tuples; <code>__repr__</code> returns <code>f\"Frac({self.n}, {self.d})\"</code>.");
HZ("pd3",
"Operators call special methods: <code>+</code> → <code>__add__</code>, <code>-</code> → <code>__sub__</code>, <code>*</code> → <code>__mul__</code>, <code>==</code> → <code>__eq__</code>, <code>abs()</code> → <code>__abs__</code>. For <code>3 * v</code>, Python asks int first, then calls <code>v.__rmul__(3)</code>.",
"Each operation returns a new Vector built from the coordinates. Multiplication by a number scales both coordinates; <code>__rmul__</code> can simply call <code>__mul__</code>. Length is the square root of x² + y².",
"Implement <code>__add__</code>, <code>__sub__</code>, <code>__mul__</code> (number), <code>__rmul__ = __mul__</code>, <code>__eq__</code> comparing both coordinates, <code>__abs__</code> using <code>math.hypot(x, y)</code>, and <code>__repr__</code> returning <code>f\"Vector({x}, {y})\"</code>.");
HZ("zp3",
"Objects used in sets or as dict keys need <code>__hash__</code> consistent with <code>__eq__</code>. <code>sum()</code> starts from 0, so <code>0 + Money</code> calls <code>Money.__radd__(0)</code>. Comparisons between incompatible values should raise.",
"Base equality and hash on the tuple (amount, currency). For <code>&lt;</code> and <code>+</code>, check the currencies match first. <code>__radd__</code> must treat 0 as \"nothing yet\" and return self.",
"<code>__eq__</code>: compare tuples; <code>__hash__</code>: <code>hash((self.amount, self.currency))</code>; <code>__lt__</code> and <code>__add__</code>: raise ValueError on different currencies; <code>__radd__</code>: <code>return self if other == 0 else self + other</code>; plus <code>__repr__</code>.");
HZ("bpd-dunder-2",
"<code>a + b</code> calls <code>a.__add__(b)</code>; if that returns NotImplemented (or a is an int), Python calls <code>b.__radd__(a)</code>. <code>sum()</code> starts from 0, so it needs <code>__radd__</code> to handle an int.",
"Write a small helper that turns an int into a Frac and leaves a Frac alone (and says \"not supported\" for anything else). Then add and multiply with the usual formulas and let the constructor reduce the result.",
"a/b + c/d = (ad + cb)/bd and a/b × c/d = ac/bd. Set <code>__radd__ = __add__</code> and <code>__rmul__ = __mul__</code>, since both are commutative.");
HZ("bpd-dunder-3",
"<code>functools.total_ordering</code> builds &lt;=, &gt; and &gt;= from <code>__eq__</code> and <code>__lt__</code>. Objects equal by <code>==</code> must have equal hashes, which is easy once every Frac is stored in reduced form. <code>float()</code> and <code>bool()</code> call <code>__float__</code> and <code>__bool__</code>.",
"Compare by cross-multiplying (denominators are always positive). Hash the reduced (n, d) pair. float is n / d; bool is whether n is non-zero.",
"Add <code>@functools.total_ordering</code> to the class, <code>__lt__</code> returning <code>self.n * o.d &lt; o.n * self.d</code>, <code>__hash__</code> returning <code>hash((self.n, self.d))</code>, <code>__float__</code> and <code>__bool__</code>.");
HZ("lpd5",
"Each piece of syntax maps to a special method: indexing is <code>__getitem__</code> (and <code>m[i, j]</code> passes a tuple), <code>@</code> is <code>__matmul__</code>, <code>len</code> is <code>__len__</code>, <code>for</code> uses <code>__iter__</code>, truth uses <code>__bool__</code>.",
"Matrix product: an (n×k) times a (k×m) gives n×m, where entry (i, j) is the sum over t of <code>a[i][t] * b[t][j]</code>. If a's column count isn't b's row count, raise. For iteration, yield copies of rows (or the rows themselves) one by one.",
"Implement <code>__getitem__(self, ij)</code> by unpacking <code>i, j = ij</code>; <code>__matmul__</code> with the shape check, then a nested comprehension; <code>__iter__</code> returning <code>iter(self.rows)</code>; <code>__bool__</code> using <code>any</code>; plus <code>__len__</code>, <code>__eq__</code> and <code>__repr__</code>.");
// ==== pydeep.decorators ====
HZ("xpd4",
"A decorator takes a function and returns a replacement. Inner functions can use the outer function's variables (a closure). <code>*args, **kwargs</code> collect any arguments; the same symbols unpack them again. <code>functools</code> has a helper that copies a function's name and docstring.",
"Three levels: <code>logged(log)</code> remembers the list, <code>decorator(fn)</code> remembers the function, <code>wrapper</code> runs on every call. Without the helper, <code>add.__name__</code> would be <code>'wrapper'</code>.",
"Blanks: <code>wraps</code>, then <code>*args</code> and <code>**kwargs</code>, then return <code>wrapper</code> (the function, not a call to it).");
HZ("bpd-decorators-1",
"A decorator doesn't have to wrap anything: it can record the function somewhere and return it as it is. Flask's <code>@app.route</code> works this way. A decorator with arguments is a function that returns the actual decorator.",
"<code>route(table, path)</code> runs first and returns <code>decorator</code>; Python then calls <code>decorator(fn)</code> with the function being defined, and binds the name to whatever it returns.",
"<code>def decorator(fn): table[path] = fn; return fn</code>, then <code>return decorator</code>.");
HZ("lpd6",
"In Python functions are objects: you can pass them as arguments, store them and return them. An inner function remembers variables from the function it was defined in; that's a closure.",
"<code>compose</code> and <code>make_adder</code> don't compute anything themselves: they build and return a function that will compute later, using <code>f</code>, <code>g</code> or <code>n</code> from their enclosing scope.",
"<code>apply_twice</code> returns <code>f(f(x))</code>. For the other two, write <code>def inner(x): ...</code> inside and <code>return inner</code> (no brackets after it).");
HZ("pd4",
"A decorator takes a function and returns a replacement. Functions are objects, so you can attach attributes to them. <code>functools.wraps</code> copies the name and docstring onto the replacement.",
"Define a wrapper inside the decorator that accepts <code>*args, **kwargs</code>, increases a counter and calls the original with the same arguments. The counter can live on the wrapper itself.",
"<code>@functools.wraps(fn)</code> above <code>def wrapper(*args, **kwargs)</code>; inside, <code>wrapper.calls += 1</code> then <code>return fn(*args, **kwargs)</code>. Set <code>wrapper.calls = 0</code> before returning wrapper.");
HZ("pd5",
"A decorator that takes arguments is a function that returns a decorator: three levels of functions. An exception can be caught, and re-raised with a bare <code>raise</code>.",
"<code>retry(times)</code> returns <code>decorator(fn)</code>, which returns <code>wrapper(*args, **kwargs)</code>. The wrapper tries the call in a loop; on ValueError it tries again, unless this was the last attempt.",
"In the wrapper: <code>for attempt in range(times): try: return fn(*args, **kwargs)</code> / <code>except ValueError: if attempt == times - 1: raise</code>. Add <code>functools.wraps(fn)</code>.");
HZ("bpd-decorators-2",
"Decorators stack bottom-up: the one nearest the function is applied first, so <code>@route</code> registers the already-protected function. A guard decorator decides whether to call the original at all.",
"<code>requires(role)</code> returns a decorator; the decorator returns a wrapper taking <code>user</code>. The wrapper checks the user's roles and returns the refusal string or the handler's result.",
"Use <code>@functools.wraps(fn)</code> on <code>def wrapper(user, *args, **kwargs)</code>; <code>if role not in user.get(\"roles\", []): return \"403 forbidden\"</code>; else <code>return fn(user, *args, **kwargs)</code>.");
HZ("bpd-decorators-3",
"A router is a dict from path to function; looking up a missing key with <code>.get</code> gives None. A counting decorator keeps its state as an attribute on the wrapper function.",
"<code>dispatch</code> finds the handler and either calls it with the user or returns the 404 string. <code>counted</code> wraps any function, increases a counter on each call, and passes the call through; since it sits above <code>@requires</code>, refused calls are counted too.",
"<code>h = table.get(path)</code>; <code>return \"404 not found\" if h is None else h(user)</code>. <code>counted</code>: <code>@functools.wraps(fn) def wrapper(*a, **k): wrapper.calls += 1; return fn(*a, **k)</code>, set <code>wrapper.calls = 0</code>, return wrapper.");
HZ("lpd7",
"A decorator factory has three levels: <code>memo(maxsize)</code> → <code>decorator(fn)</code> → <code>wrapper(*args)</code>. Functions are objects, so you can attach attributes like <code>wrapper.hits</code>. An LRU cache needs an order of recent use.",
"Use the args tuple as the key. On a hit, mark the key as most recently used and count a hit. On a miss, call the function, store the result, count a miss, and if the cache is now over the limit, drop the least recently used key.",
"Keep <code>cache = OrderedDict()</code> in the decorator's scope. Hit: <code>cache.move_to_end(args)</code>. Miss: store, then <code>if len(cache) &gt; maxsize: cache.popitem(last=False)</code>. <code>clear</code> calls <code>cache.clear()</code> and zeroes both counters. Decorate the wrapper with <code>functools.wraps(fn)</code>.");
// ==== pydeep.generators ====
HZ("xpd5",
"A generator function uses <code>yield</code>: each value is produced only when asked for, and the function resumes where it paused. A generator expression is the lazy cousin of a list comprehension. Generators can be used only once.",
"<code>countdown</code> stops after the first value because of one keyword. <code>evens</code> tries to build a whole list from an endless iterator, so it never finishes.",
"Change <code>return n</code> to <code>yield n</code>, and return <code>(x for x in nums if x % 2 == 0)</code> (round brackets) from <code>evens</code>.");
HZ("pd6",
"A generator function uses <code>yield</code> to hand out values one at a time; it pauses at each yield and resumes when the next value is requested, so it can run forever without using memory.",
"Each Fibonacci number is the sum of the two before it, so you only need to remember two numbers. Yield the current one, then move both forward.",
"<code>a, b = 0, 1</code>, then <code>while True: yield a; a, b = b, a + b</code>.");
HZ("bpd-generators-1",
"A generator function (one containing <code>yield</code>) produces items on demand, so it reads only as much input as the consumer asks for. <code>split(\" \", 2)</code> splits at most twice, keeping the rest of the message intact.",
"Loop over the lines, split each with a limit of two splits, skip the ones that don't have three pieces, and yield a dict for the rest.",
"<code>for line in lines: parts = line.split(\" \", 2)</code>; <code>if len(parts) == 3: t, lv, msg = parts; yield {\"time\": t, \"level\": lv, \"msg\": msg}</code>.");
HZ("pd7",
"A generator yields values as it goes, so it can consume another generator lazily. Converting the input to a list first would read everything into memory and fail on endless streams.",
"Collect items into a small buffer. When the buffer reaches n items, yield it and start a fresh one. At the end, anything left over is a final, shorter batch.",
"<code>batch = []</code>; for each x: append, and <code>if len(batch) == n: yield batch; batch = []</code>. After the loop, <code>if batch: yield batch</code>.");
HZ("bpd-generators-2",
"Generators chain: each stage pulls items from the previous stage one at a time, so even an endless source is fine as long as the last stage stops. <code>*levels</code> collects any number of arguments into a tuple.",
"<code>at_level</code> yields only the matching entries. <code>take</code> must stop after n items without asking the source for one more.",
"<code>at_level</code>: <code>for e in entries: if e[\"level\"] in levels: yield e</code>. <code>take</code>: <code>return list(itertools.islice(it, n))</code>.");
HZ("bpd-generators-3",
"Streaming aggregation keeps only a small running state and emits results as soon as they're final. Because entries arrive in order, a minute is complete as soon as a different time appears. (<code>itertools.groupby</code> does exactly this.)",
"Track the current time and its count. For each entry, if its time matches, add one; otherwise yield the finished pair and start counting the new time. Don't forget the last group.",
"<code>for t, grp in itertools.groupby(entries, key=lambda e: e[\"time\"]): yield t, sum(1 for _ in grp)</code>, or the same with a manual current/count pair and a final yield.");
HZ("lpd8",
"A generator produces values one at a time with <code>yield</code>, so it can sit in a pipeline over an endless source. Each stage pulls from the previous one only when asked. <code>collections.deque(maxlen=n)</code> keeps the last n items automatically.",
"<code>parse</code> splits each line once on the first space and skips the bad ones. <code>only</code> filters. <code>windows</code> keeps a buffer of the last n items and yields a tuple whenever the buffer is full.",
"<code>parse</code>: <code>if ' ' in line: level, msg = line.split(' ', 1); yield level, msg</code>. <code>only</code>: yield msg where the level matches. <code>windows</code>: append each item to a <code>deque(maxlen=n)</code>; <code>if len(buf) == n: yield tuple(buf)</code>.");
// ==== pydeep.context ====
HZ("xpd6",
"<code>with</code> calls one method when the block starts and another when it ends, passing in any exception. A true return value from the exit method suppresses the exception. With <code>@contextmanager</code>, the code before <code>yield</code> is the setup and the code after is the cleanup.",
"The exit method should report \"don't suppress\". In the generator, an exception inside the block surfaces at the <code>yield</code>, so cleanup must be protected by a block that always runs.",
"Blanks: <code>__enter__</code>, <code>__exit__</code>, <code>False</code>, and <code>try</code> (paired with the <code>finally</code> that's already there).");
HZ("lpd9",
"A file must be closed so its data is written and the OS handle freed. <code>with open(...) as f:</code> closes it automatically when the block ends, whatever happens inside.",
"Writing: open in <code>\"w\"</code> mode and write each line plus <code>\"\\n\"</code>. Reading: iterate over the file or use <code>read().splitlines()</code>. Counting words: <code>split()</code> with no argument splits on any whitespace.",
"Three short functions, each with one <code>with open(path, mode) as f:</code> block: write <code>line + \"\\n\"</code> in a loop; return <code>f.read().splitlines()</code>; return <code>len(f.read().split())</code>.");
HZ("bpd-context-1",
"A pool hands out a limited set of resources and takes them back. The rules (who's free, what happens when none are) belong inside the class.",
"Keep the free connections in a set. Acquiring removes the lowest one (or raises if the set is empty); releasing puts it back.",
"<code>self.free_set = {f\"c{i}\" for i in range(size)}</code>; acquire: raise if empty, else <code>c = min(self.free_set, key=lambda s: int(s[1:]))</code>, remove and return; release: add; free: <code>len(self.free_set)</code>.");
HZ("pd8",
"<code>with</code> calls <code>__enter__</code> at the start and <code>__exit__(exc_type, exc, tb)</code> at the end, whatever happens. If <code>__exit__</code> returns True, the exception is suppressed.",
"<code>__exit__</code> can see whether there was an error (exc_type is None if not) and what kind. Record the right message, then suppress only ValueError by returning True for that case.",
"<code>__enter__</code>: append \"start\", return self. <code>__exit__</code>: if exc_type is not None and <code>issubclass(exc_type, ValueError)</code>, append <code>f\"error: {exc}\"</code> and return True; otherwise append \"end\" and return False.");
HZ("zp4",
"<code>@contextmanager</code> turns a generator into a context manager: code before <code>yield</code> is setup, code after is cleanup. Putting the yield in <code>try/finally</code> makes cleanup run even if the block raises.",
"Before changing the attribute, remember whether it existed and what its value was. After the block, either put the old value back or delete the attribute if it didn't exist.",
"<code>had = name in obj.__dict__</code>; <code>old = getattr(obj, name, None)</code>; <code>setattr(obj, name, value)</code>; <code>try: yield</code>; <code>finally:</code> restore with setattr if had, else delattr.");
HZ("bpd-context-2",
"<code>@contextmanager</code> turns a generator into a context manager: code before <code>yield</code> runs on entry, the yielded value is bound by <code>as</code>, and code after runs on exit. An exception in the block is raised at the <code>yield</code>, so cleanup goes in <code>finally</code>.",
"<code>lease</code> acquires a connection, yields it, and in a finally clause releases it. Don't catch the exception: let it continue after the release.",
"<code>@contextmanager def lease(self): conn = self.acquire(); try: yield conn; finally: self.release(conn)</code>.");
HZ("bpd-context-3",
"Any object with <code>__enter__</code> and <code>__exit__</code> works with <code>with</code>. <code>__enter__</code>'s return value is what <code>as</code> binds. Returning False (or None) from <code>__exit__</code> lets exceptions through.",
"Add a <code>closed</code> flag set to False in <code>__init__</code>. Entering just returns the pool; exiting sets the flag. The acquire method refuses to work once the flag is set.",
"<code>def __enter__(self): return self</code>; <code>def __exit__(self, *exc): self.closed = True; return False</code>; in <code>acquire</code>, <code>if self.closed: raise RuntimeError(\"pool closed\")</code> before the other checks.");
HZ("lpd10",
"A context manager runs setup before the block and cleanup after it, and sees whether the block raised. With <code>@contextmanager</code>, the exception appears at the <code>yield</code>. Restoring must change the same dict in place, because other names point to it.",
"On entry, save a deep copy of the dict (so nested lists don't change under you). If the block raises, empty the dict and refill it from the saved copy, then let the exception continue. Nesting works for free, because each level keeps its own snapshot.",
"With <code>@contextmanager</code>: <code>snap = copy.deepcopy(d)</code>; <code>try: yield d</code>; <code>except BaseException: d.clear(); d.update(snap); raise</code>.");
// ==== pydeep.gil ====
HZ("xpd7",
"The GIL lets only one thread run Python bytecode at a time, but a thread waiting on I/O releases it. Processes have separate interpreters, so they run Python in parallel. asyncio handles huge numbers of waits on one thread cheaply.",
"CPU work needs real parallelism, so it needs processes. Many I/O waits suit the lightest option; a few suit threads. For the time: CPU threads run one after another, I/O threads wait at the same time.",
"Strings: \"multiprocessing\", \"asyncio\", \"threads\". Functions: <code>sum</code> for CPU-bound, <code>max</code> for I/O-bound.");
HZ("bpd-gil-1",
"Whether threads help depends on where a task spends its time: the GIL is released while waiting on I/O, but not while running Python code.",
"Compare the computing time with the waiting time; only strictly more computing makes it CPU-bound.",
"<code>return \"cpu\" if task[\"cpu\"] &gt; task[\"wait\"] else \"io\"</code>.");
HZ("pd9",
"The GIL lets one thread run Python bytecode at a time. CPU-bound work needs separate processes to use several cores. I/O-bound work spends its time waiting, which threads or asyncio can overlap.",
"Check the rules in order: CPU work first, then I/O with very many concurrent tasks, then everything else.",
"For each task: <code>\"multiprocessing\"</code> if kind is \"cpu\", <code>\"asyncio\"</code> if count &gt; 100, else <code>\"threads\"</code>. Return the list.");
HZ("zp5",
"Amdahl's law: only the parallel fraction p gets faster with more workers; the serial part (1 - p) stays the same, so the speedup can never exceed 1 / (1 - p). With the GIL, CPU-bound Python threads have p ≈ 0.",
"<code>speedup</code> is the formula. For <code>workers_for</code>, first deal with a target of 1 (one worker), then check whether the target is at or beyond the limit (then it's unreachable); otherwise try n = 1, 2, 3… until the speedup reaches the target.",
"<code>speedup = round(1 / ((1 - p) + p / n), 2)</code>. In <code>workers_for</code>: <code>if target &lt;= 1: return 1</code>; <code>if target * (1 - p) &gt;= 1 - 1e-12: return None</code> (<code>1 / (1 - 0.9)</code> is a hair above 10, so a plain comparison with 10 would never stop); then loop n upward and return the first n whose unrounded speedup ≥ target.");
HZ("lpd11",
"The GIL lets only one thread run Python bytecode at a time, so CPU-bound threads take turns, but a thread waiting on I/O releases the GIL. Processes don't share a GIL. Scheduling tasks on k workers in order is a \"makespan\" calculation.",
"Write one helper that, for a list of durations and k workers, gives each task to the worker that becomes free first and returns the latest finish time. Serial is a sum; threads is the max of (sum of CPU times, makespan of the I/O times); processes is the makespan of all times.",
"<code>makespan(times, k)</code>: <code>free = [0] * k</code>; for each t, add t to <code>min(free)</code>'s slot; return <code>max(free)</code> (0 if no tasks). Then branch on <code>tool</code> and <code>round(..., 2)</code>.");
HZ("bpd-gil-2",
"CPU-bound Python work needs separate processes (each has its own GIL) to run in parallel; I/O-bound work overlaps fine in threads.",
"Start both lists empty, classify each task with <code>bound</code>, and append its name to the matching list.",
"<code>out = {\"processes\": [], \"threads\": []}</code>; <code>for t in tasks: out[\"processes\" if kind_of(t) == \"cpu\" else \"threads\"].append(t[\"name\"])</code>.");
HZ("bpd-gil-3",
"Assigning tasks in order to whichever worker frees up first gives the pool's makespan. The GIL means CPU time inside a thread pool adds up even though the waits overlap.",
"Split the tasks into the two groups. For each group compute the makespan of their total durations on its worker count. For the thread group, also compute the sum of their CPU seconds and take the larger. The job takes as long as the slower pool.",
"<code>makespan(ds, k)</code>: <code>free = [0] * k</code>; add each d to the smallest slot; return <code>max(free)</code> or 0. Then <code>round(max(proc_time, thread_time), 2)</code>.");
HZ("lpd12",
"This is a discrete-event simulation: keep the current time, a FIFO queue of threads waiting for the GIL, and a set of threads doing I/O with their end times. A thread whose next step is I/O doesn't need the GIL. Only CPU steps compete for it.",
"At time 0, put threads that start with I/O straight into the I/O list and queue the others, so every queued thread has a CPU step next. Loop: if the queue is empty, jump to the earliest I/O end. Otherwise pop the front thread, run its CPU step for min(left, interval), advance the time, then move finished I/O into the queue (sorted by end time, then index), then decide where the holder goes.",
"After running a slice: if the step is done, advance to the next step; if the next step is I/O, it goes into the I/O list from now; if no steps are left, record the finish. If the step isn't done, it goes to the back of the queue only if someone is waiting; otherwise it keeps going. Process I/O completions before re-queuing the holder.");
// ==== pydeep.threads ====
HZ("xpd8",
"A lock must be released on every path out of the critical section, including exceptions. Deadlock needs a cycle of threads waiting on each other's locks. A worker pool's total time is decided by the worker that finishes last.",
"The early <code>raise</code> skips the release. Returning the arguments as given lets two threads take the locks in opposite orders. <code>min(free)</code> is when the <b>first</b> worker becomes free, not when everything is done.",
"Use <code>with self.lock:</code> around the body, return <code>sorted([a, b])</code>, and return <code>max(free)</code>.");
HZ("lpd13",
"A lock makes a read-modify-write (read balance, compute, write back) happen as one step, so two threads can't interleave and lose an update. A property with no setter is read-only.",
"Every method that changes the balance should take the lock for the whole read-check-write. If the check fails, raising inside a <code>with</code> block still releases the lock.",
"Store <code>self._balance</code> and <code>self.lock = threading.Lock()</code>. In both methods wrap the body in <code>with self.lock:</code>. Add <code>@property def balance(self): return self._balance</code>.");
HZ("pd10",
"<code>x = x + 1</code> is not one step: a thread reads x into its own register, then writes register + 1. If another thread writes in between, one increment is lost: a race condition.",
"Simulate each thread separately: remember how many steps it has taken and what it read. Its first step reads x, its second step writes its register + 1.",
"Keep <code>step = {\"A\": 0, \"B\": 0}</code> and <code>reg = {}</code>. For each letter t in the schedule: if step[t] is 0, <code>reg[t] = x</code>, else <code>x = reg[t] + 1</code>; then step[t] += 1. Return x.");
HZ("bpd-threads-1",
"Several threads may call put and get at once; a lock makes each operation happen as one step. A deque gives fast removal from the front.",
"Store a deque and a lock. Every method wraps its body in a <code>with</code> block on the lock, so it's released even on errors.",
"<code>put</code>: append; <code>get</code>: <code>return self.jobs.popleft() if self.jobs else None</code>; <code>size</code>: <code>len(self.jobs)</code>, each inside <code>with self.lock:</code>.");
HZ("bpd-threads-2",
"A thread pool hands each job to whichever worker is idle first. Keeping, per worker, the time it becomes free is enough to simulate it.",
"For each job, find the worker with the smallest free-at time (lowest index on ties), record it, and push that worker's free-at time forward by the job's duration. The end is the latest free-at time.",
"<code>free = [0] * workers</code>; <code>w = min(range(workers), key=lambda i: (free[i], i))</code>; <code>free[w] += d</code>; return <code>(who, max(free) if durations else 0)</code>.");
HZ("zp6",
"A deadlock is a cycle of threads each waiting for a lock that the next one holds. Turning \"waits for lock\" into \"waits for thread\" gives a wait-for graph; a deadlock is a cycle in it.",
"First map each lock to the thread holding it. Then each waiting thread points to the holder of the lock it wants. Since each thread waits for at most one other, follow the chain from each thread and see if it loops back.",
"Build <code>holder</code> and <code>edge[t] = holder[waits[t]]</code>. For each thread, walk edges keeping the path; if you reach a thread already on the current path, every thread from there on is in the cycle. Return the sorted set.");
HZ("bpd-threads-3",
"If every thread takes locks in one global order, no wait cycle can form. Conflicting orders across threads show up as a cycle in a directed graph whose edges say \"taken before\".",
"Build the graph from all plans: for each plan, add an edge from each lock to every lock after it. Then check the graph for a cycle with a depth-first search that tracks which nodes are on the current path.",
"DFS with states 0 = unvisited, 1 = on the path, 2 = done: reaching a node in state 1 means a cycle. Return <code>not any(dfs(n) for n in graph)</code>.");
HZ("lpd14",
"A race condition happens because READ and WRITE are separate steps, so another thread can write in between and one update is lost. To count schedules, explore every choice of \"which thread moves next\": a recursive search over states.",
"A state is (A's step count, B's step count, x, A's register, B's register). A thread's even steps are READs (register = x), odd steps are WRITEs (x = register + 1). When both threads have done 2k steps, record x.",
"Write <code>go(a, b, x, ra, rb)</code>: if both are at 2k, count x. If A has steps left, recurse with A's step applied (READ or WRITE depending on a % 2); same for B. Use a <code>Counter</code> and return <code>dict(sorted(...))</code>.");
