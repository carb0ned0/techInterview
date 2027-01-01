// ==== pydeep.async ====
HZ("xpd9",
"A coroutine pauses at <code>await</code> and is resumed by whoever drives it. Driving is done with the coroutine's <code>send</code> method. When a coroutine returns, the driver sees an exception whose <code>.value</code> is the return value.",
"<code>worker</code> must await <code>pause()</code> so control goes back to the loop after each step. <code>run</code> resumes the front coroutine; if it paused again it goes to the back, if it finished its value is recorded.",
"Blanks: <code>await</code>, <code>send</code>, <code>StopIteration</code>.");
HZ("lpd15",
"With <code>gather</code>, all coroutines start right away and wait at the same time on one thread; awaiting them one by one waits for each in turn. Python's <code>sorted</code> keeps equal items in their original order.",
"When waits overlap, a task finishes after its own wait, so the order is by wait length and the total is the longest wait. Back-to-back waits add up.",
"<code>finish_order</code>: <code>[n for n, s in sorted(tasks, key=lambda t: t[1])]</code>. <code>gather_time</code>: <code>max(seconds, default=0)</code>. <code>sequential_time</code>: <code>sum(seconds)</code>.");
HZ("zp7",
"A semaphore with limit k lets at most k coroutines run a section at once; the rest wait for a free slot. Simulating \"which slot frees first\" is a job for a min-heap.",
"Keep a heap of the times at which each of the k slots becomes free (all 0 at first). Each request, in order, starts when the earliest slot frees and holds that slot until it finishes.",
"<code>free = [0] * limit</code>; for each d: <code>start = heappop(free)</code>, <code>end = start + d</code>, record end, <code>heappush(free, end)</code>. <code>total_time</code> is the max end (0 if none).");
HZ("bpd-async-1",
"A coroutine runs until it awaits something that yields to the loop; <code>send(None)</code> resumes it, and the yielded value is what it asked for (here, a sleep time). When it returns, <code>send</code> raises StopIteration with the return value in <code>.value</code>.",
"Keep a clock at 0. Keep resuming the coroutine; each time it pauses, add its sleep time to the clock. When it finishes, return its result and the clock.",
"<code>while True: try: clock += coro.send(None)</code> / <code>except StopIteration as e: return e.value, clock</code>.");
HZ("bpd-async-2",
"Concurrency on one thread means interleaving coroutines at their sleeps. A min-heap keyed by wake time always gives the next coroutine to resume. A sequence counter breaks ties fairly.",
"Start with every coroutine ready at time 0. Pop the earliest; set the clock to its wake time; resume it. If it sleeps again, push it back with the new wake time; if it finished, store its result at its index.",
"Heap items <code>(wake, seq, i)</code> with <code>seq</code> from <code>itertools.count()</code>. Result list <code>[None] * len(coros)</code>; total time is the clock after the last pop.");
HZ("bpd-async-3",
"A semaphore caps how many coroutines are inside a section at once; the rest wait for a free slot. In a simulation, \"a slot frees\" is the moment a running coroutine finishes.",
"Use the same heap of wake times as <code>gather</code>, but only put the first <code>limit</code> coroutines in it at the start. Keep an index of the next unstarted coroutine; whenever one finishes, push that next one at the current time.",
"Same loop as <code>gather</code>, plus <code>nxt = limit</code>; in the StopIteration branch: <code>if nxt &lt; len(coros): heappush(heap, (now, next(seq), nxt)); nxt += 1</code>.");
HZ("pd11",
"A generator pauses at each <code>yield</code> and continues when <code>next()</code> is called; when it ends, <code>next()</code> raises StopIteration. An event loop is a queue of paused tasks that it resumes one at a time.",
"Keep a queue of (name, generator). Take one from the front, run it one step. If it paused again, it goes to the back; if it finished, record its name.",
"<code>q = deque(tasks)</code>; while q: <code>name, g = q.popleft()</code>; <code>try: next(g)</code> / <code>except StopIteration: done.append(name)</code> / <code>else: q.append((name, g))</code>.");
// ==== pydeep.typing ====
HZ("xpd10",
"<code>@dataclass</code> turns annotated class attributes into fields and writes <code>__init__</code>, <code>__repr__</code> and <code>__eq__</code>. Options switch on more: ordering, immutability. A mutable default needs a factory so each object gets its own.",
"Task needs the decorator itself (with ordering on). Its tag list needs <code>field</code> with a factory. Point needs the option that blocks assignment, which also makes it hashable.",
"Blanks: <code>dataclass</code>, <code>field</code>, <code>frozen</code>.");
HZ("bpd-typing-1",
"<code>@dataclass</code> reads the annotated class attributes and writes <code>__init__</code>, <code>__repr__</code> and <code>__eq__</code>. A mutable default must come from <code>field(default_factory=...)</code> so each instance gets its own.",
"Declare the four fields with their types and defaults, in the given order, under the decorator.",
"<code>@dataclass class Settings: host: str = \"localhost\"; port: int = 8000; debug: bool = False; tags: list[str] = field(default_factory=list)</code> (one field per line).");
HZ("pd12",
"<code>@dataclass</code> turns annotated class attributes into fields and writes <code>__init__</code>, <code>__repr__</code> and <code>__eq__</code>. A field with a default must come after fields without one. <code>@property</code> computes a value on access.",
"Declare the three fields with their types (qty with a default of 0), add a property for price × qty, and sum that property over a list for the inventory value.",
"<code>name: str</code>, <code>price: float</code>, <code>qty: int = 0</code>; <code>@property def total(self): return self.price * self.qty</code>; <code>inventory_value</code> returns <code>sum(i.total for i in items)</code>.");
HZ("bpd-typing-2",
"Type hints are available at runtime: <code>dataclasses.fields(Settings)</code> gives each field's <code>name</code> and <code>type</code>. That lets one loop convert every field correctly instead of writing each by hand.",
"Loop over the fields. If the upper-cased name is in env, convert the string according to the field type and store it under the field name. Fields not in env keep their defaults because you don't pass them.",
"Branch on <code>f.type</code>: <code>int</code> → <code>int(raw)</code>; <code>bool</code> → <code>raw.lower() in (\"1\", \"true\", \"yes\")</code>; <code>list[str]</code> → <code>[x for x in raw.split(\",\") if x]</code>; otherwise <code>raw</code>. Return <code>Settings(**values)</code>.");
HZ("bpd-typing-3",
"<code>dataclasses.fields</code> works on instances too, and <code>getattr(obj, name)</code> reads a field by name. <code>dataclasses.replace(obj, **changes)</code> builds a new instance with some fields changed, leaving the original alone.",
"For <code>changed</code>, loop over the fields in order and keep the ones whose values differ. For <code>with_port</code>, call replace with just the new port.",
"<code>return {f.name: (getattr(a, f.name), getattr(b, f.name)) for f in fields(a) if getattr(a, f.name) != getattr(b, f.name)}</code>; <code>return replace(s, port=port)</code>.");
HZ("lpd16",
"Type hints aren't checked at runtime, but <code>dataclasses.fields(cls)</code> gives each field's name, type and default, so you can check data yourself. <code>bool</code> is a subclass of <code>int</code>, so <code>isinstance(True, int)</code> is True.",
"For each field: if the key is absent, it's an error only when the field has no default and no default factory (both are <code>MISSING</code>). If present, compare the value's type with the field type, with two special cases: bool never counts as int, and int is fine for float. Then report keys that aren't fields.",
"Collect errors in order. Type check: <code>ok = type(v) is f.type or (f.type is float and type(v) is int)</code>, which rules out bool-for-int because <code>type(True) is bool</code>. Return <code>cls(**data)</code> if there are no errors.");
HZ("zp8",
"<code>typing.get_origin(hint)</code> gives the container (list, dict, tuple, or Union) and <code>get_args(hint)</code> its parameters. Plain classes have no origin. <code>bool</code> is a subclass of <code>int</code>, so exclude it explicitly.",
"Write a recursive check: a plain class is an isinstance test (with the bool exception); a list hint checks every element against its argument; a dict checks keys and values; a tuple checks length then each position; a union passes if any option passes.",
"Branch on <code>get_origin(hint)</code>: None → isinstance (reject bool for int); list → <code>all(check(x, a))</code>; dict → keys and values; tuple → lengths equal and each matches; <code>Union</code> or <code>types.UnionType</code> → <code>any(check(value, a) for a in args)</code>.");
// ==== pydeep.pytest ====
HZ("xpd11",
"A raises-check passes only when the exception happens. A parametrized test calls the function with each row's arguments spread out. Tests must not share mutable state, so fixtures build fresh objects.",
"Look at what <code>raises</code> returns when the call succeeds. <code>fn(args)</code> passes one tuple instead of separate arguments. <code>fresh_cart</code> hands out one shared list.",
"Return <code>False</code> after the try, call <code>fn(*args)</code>, and return <code>[]</code> (a new list) from <code>fresh_cart</code>.");
HZ("bpd-pytest-1",
"A failing assertion is just an <code>AssertionError</code>. pytest's value is a clear failure message: show both what you expected and what you got. <code>!r</code> in an f-string uses repr, so strings keep their quotes.",
"Compare the two values; only when they differ, raise with the message built from both.",
"<code>if actual != expected: raise AssertionError(f\"expected {expected!r}, got {actual!r}\")</code>.");
HZ("zp9",
"A parametrized test runs one check per row. An \"expected\" value that's an exception class means the call must raise it. <code>isinstance(x, type) and issubclass(x, Exception)</code> detects an exception class.",
"For each case: if an exception is expected, the call must raise exactly that kind (catch it); if a value is expected, the call must return it without raising. Anything else is a failure.",
"Loop over (cid, args, expected). For exception cases: <code>try: fn(*args)</code> → fail; <code>except expected</code> → pass; <code>except Exception</code> → fail. For value cases: catch any exception as a failure, otherwise compare with ==.");
HZ("pd13",
"A good test suite fails for every likely bug. Think about each rule in the spec (ignore case, ignore spaces, compare the whole string) and write a case that a version breaking that rule would get wrong.",
"Include true cases that need each rule (mixed case, spaces), and false cases that catch over-eager versions (a near-palindrome like \"abca\", a string that's only a palindrome if you drop letters).",
"Return <code>all([...])</code> over checks like <code>f(\"Racecar\") is True</code>, <code>f(\"never odd or even\") is True</code>, <code>f(\"abca\") is False</code>, <code>f(\"ab\") is False</code>, <code>f(\"\") is True</code>.");
HZ("bpd-pytest-2",
"pytest discovers tests by naming convention and runs each one separately, so one failure doesn't stop the rest. A failing assertion and an unexpected crash are reported differently.",
"Go through the names in sorted order and keep only callables whose names start with <code>test_</code>. Call each inside a try: no exception is a pass, AssertionError is a fail, anything else is an error.",
"<code>try: fn(); res = \"pass\"</code> / <code>except AssertionError: res = \"fail\"</code> / <code>except Exception: res = \"error\"</code>; store in an ordered dict.");
HZ("bpd-pytest-3",
"A decorator can attach data to a function and return it unchanged. <code>@pytest.mark.parametrize</code> works this way: the runner later expands one function into many cases.",
"First turn the namespace into a dict of cases: a plain test stays as it is; a test with rows becomes one zero-argument callable per row. Then run all cases with the same pass/fail/error logic as <code>run_tests</code>.",
"<code>cases[f\"{name}[{i}]\"] = lambda fn=fn, row=row: fn(*row)</code> (default arguments capture the current values); then <code>return run_tests(cases)</code>, which sorts names, so <code>test_sum[0]</code> follows <code>test_add</code>.");
HZ("lpd17",
"Shrinking is a search for a smaller input that still fails. Removing elements makes the case shorter; lowering values makes it simpler. Repeating both until nothing changes reaches a point where no single step helps (a local minimum).",
"Removal pass: loop i over positions; build the list without i; if it fails, keep it and restart from i = 0. Value pass: for each index, try each smaller, non-negative candidate in order and keep the first that fails; note whether anything changed. Run both passes in a loop until a full round changes nothing.",
"Outer <code>while True</code>: <code>changed = False</code>; removal loop (set changed when you remove); value loop (set changed when you lower); <code>if not changed: return xs</code>. Use a <code>while i &lt; len(xs)</code> loop for removal, resetting <code>i = 0</code> after a success.");
// ==== pydeep.memory ====
HZ("xpd12",
"CPython frees an object as soon as its reference count reaches zero, but objects in a cycle keep each other's counts above zero until the cycle collector runs. <code>weakref</code> observes objects without counting as a reference. <code>__slots__</code> removes the per-object dict, and the weakref slot with it unless you name it.",
"The slot name is the attribute weak references are stored in. Create the weak reference with the module's basic function. Force the collector to run with the <code>gc</code> function that does a full pass. The cache compares its size with its own setting.",
"Blanks: <code>__weakref__</code>, <code>ref</code>, <code>collect</code>, <code>limit</code>.");
HZ("bpd-memory-1",
"CPython's reference count is the number of references to an object: from variables and from other objects. Freeing later will need to know who each object refers to, so store the edges too.",
"Keep a count per object, a list of outgoing references per object, and how many variables hold each object. <code>root</code> and <code>ref</code> both add one to the target's count.",
"<code>new</code>: <code>self.counts[name] = 0; self.refs[name] = []</code>; <code>root</code>: <code>self.roots[name] += 1; self.counts[name] += 1</code>; <code>ref</code>: <code>self.refs[a].append(b); self.counts[b] += 1</code>.");
HZ("pd14",
"CPython counts how many references point to each object; when the count reaches 0 the object is freed at once. Binding a name adds a reference; deleting or rebinding a name removes one.",
"Track two maps: which object each name points to, and each object's count. Whenever a name stops pointing at an object, decrease that object's count and check for zero.",
"\"new\": if the name was bound, release its old object; bind it and count +1. \"alias\": release new's old object, point new at old's object, +1. \"del\": release and remove the name. Releasing: count -1, append the object to the result if it hits 0.");
HZ("lpd18",
"Reachability is what decides garbage: anything reachable from a variable might still be used. Following references from the roots is a graph search. Objects in a cycle that no root reaches are garbage too, even though they refer to each other.",
"Start from all roots, follow references, and mark every object you visit. Everything not marked is garbage.",
"Use a stack: <code>seen = set(); stack = list(roots)</code>; pop, skip if seen, add, push its refs. Return <code>sorted(set(refs) - seen)</code>.");
HZ("bpd-memory-2",
"Reference counting frees an object the moment its count reaches zero, and freeing it removes its own references, which can free others in a chain. A cycle keeps every count above zero, so refcounting alone can't free it.",
"Lower the count for the dropped variable. Keep a list of objects whose count is 0 and not yet freed. Repeatedly take one, delete it from the heap, and lower the count of each object it referred to, adding any that reach 0.",
"<code>todo = [name] if count hits 0</code>; <code>while todo: o = todo.pop(); freed.append(o); kids = self.refs.pop(o); del self.counts[o]</code>; for each kid still present: decrement and push at 0. Return <code>sorted(freed)</code>.");
HZ("zp10",
"Objects in a reference cycle keep each other's counts above zero, so refcounting alone never frees them; CPython's cycle collector finds them. An object is in a cycle exactly when it can reach itself by following references.",
"For each object, search from its children (not from itself) and see whether you can get back to it.",
"For each object o: DFS/BFS starting from <code>refs[o]</code> with a seen set; if you visit o, it's in a cycle. Return the sorted list of such objects.");
HZ("bpd-memory-3",
"Mark-and-sweep asks a different question from refcounting: not \"does anything point here?\" but \"can the program still reach this?\". Objects in an unreachable cycle point at each other but can't be reached from any variable.",
"Mark: start from every object a variable holds and follow references, marking what you visit. Sweep: every object not marked is garbage; remove it and its edges.",
"<code>stack = [n for n in self.counts if self.roots[n] &gt; 0]</code>; DFS into a <code>seen</code> set over <code>self.refs</code>; <code>dead = sorted(set(self.counts) - seen)</code>; delete each from counts and refs; return dead.");
HZ("lpd19",
"A weak reference doesn't keep an object alive: once nothing else refers to it, CPython frees it immediately (its refcount hits zero) and the weak reference goes dead. Mixing a small strong LRU with weak references gives you \"keep recent things, reuse anything still in use\".",
"Keep two maps: an ordered strong map for recency and a weak map for everything. On a get, check strong first (refresh its recency), then weak (promote it back to strong), then load. After any insert into strong, trim it to n by dropping the oldest.",
"Use <code>self.strong = OrderedDict()</code>, <code>self.weak = weakref.WeakValueDictionary()</code>, <code>self.loads = 0</code>. Helper <code>_keep(key, v)</code>: put into strong, <code>move_to_end</code>, and <code>popitem(last=False)</code> while over n. For the weak step, <code>self.weak.get(key)</code> returns None once the value has been freed.");
// ==== pydeep.bytecode ====
HZ("xpd13",
"CPython compiles source to an AST, then to bytecode that a stack machine runs. The <code>dis</code> module can list instructions as objects; the <code>ast</code> module can parse source and walk every node in a tree. A stack machine pops operands and pushes results.",
"<code>opnames</code> needs the function that yields instruction objects. <code>count_nodes</code> needs one call to build the tree and one to visit all nodes. <code>ADD</code> pushes the sum of the two popped values; the result is whatever is left on top at the end.",
"Blanks: <code>get_instructions</code>, <code>parse</code>, <code>walk</code>, <code>a + b</code>, <code>pop</code>.");
HZ("lpd20",
"<code>ast.parse</code> turns source into a tree of nodes, and <code>ast.walk</code> visits every node. A variable is an <code>ast.Name</code>; its <code>ctx</code> says whether it's being read (<code>Load</code>) or assigned (<code>Store</code>). Loops are <code>ast.For</code> and <code>ast.While</code> nodes.",
"Walk the whole tree once per function. For <code>assigned</code>, collect the <code>id</code> of every Name in a Store context into a set. For <code>has_loop</code>, look for any node of one of the two loop types.",
"<code>sorted({n.id for n in ast.walk(tree) if isinstance(n, ast.Name) and isinstance(n.ctx, ast.Store)})</code> and <code>any(isinstance(n, (ast.For, ast.While)) for n in ast.walk(tree))</code>.");
HZ("bpd-bytecode-1",
"CPython's VM is a stack machine: an instruction like BINARY_OP pops its two operands and pushes the result. The second value popped is the left operand.",
"Loop over the instructions with a list as the stack and another list for output. PUSH appends; the arithmetic ones pop two and push one; PRINT pops into the output.",
"<code>for op, *args in code:</code> then branch; for ADD/SUB/MUL: <code>b, a = stack.pop(), stack.pop()</code> and push <code>a + b</code>, <code>a - b</code> or <code>a * b</code>.");
HZ("pd15",
"CPython runs bytecode on a stack machine: instructions push values, pop operands and push results. A program counter says which instruction runs next, and jumps change it.",
"Loop while the program counter is inside the code. Each instruction does its stack work and normally moves pc forward by one; a jump sets pc directly. For SUB, the value popped second is the left operand.",
"<code>pc = 0</code>; while pc &lt; len(code): read op; PUSH appends; ADD/SUB/MUL pop b then a and push the result; DUP pushes the top again; JUMP_IF_ZERO pops and sets <code>pc = target</code> if it was 0, else pc += 1. Return <code>stack[-1]</code>.");
HZ("bpd-bytecode-2",
"CPython's STORE_NAME/LOAD_NAME (and STORE_FAST/LOAD_FAST for locals) move values between the stack and variables. Locals are faster because they live in a fixed array instead of a dict.",
"Add a dict for variables. STORE pops into it; LOAD looks the name up and pushes it, raising NameError if it isn't there.",
"Two new branches: <code>env[args[0]] = stack.pop()</code> and <code>if args[0] not in env: raise NameError(args[0])</code> then <code>stack.append(env[args[0]])</code>.");
HZ("bpd-bytecode-3",
"Loops in bytecode are just jumps: a conditional jump leaves the loop, an unconditional jump goes back to the top. A program counter (pc) says which instruction runs next.",
"Replace the for loop with a while loop over pc. Fetch the instruction and move pc forward first; jumps then simply set pc. Count executed instructions and stop with an error past the limit.",
"<code>pc = steps = 0</code>; <code>while pc &lt; len(code): steps += 1; if steps &gt; 10000: raise RuntimeError</code>; <code>op, *args = code[pc]; pc += 1</code>; <code>JUMP</code>: <code>pc = args[0]</code>; <code>JUMP_IF_FALSE</code>: <code>if not stack.pop(): pc = args[0]</code>; <code>LT</code> pops b, a and pushes <code>a &lt; b</code>.");
HZ("zp11",
"<code>ast.parse</code> turns source into a tree; <code>ast.walk</code> visits every node. A call is an <code>ast.Call</code> node whose <code>func</code> says what's being called.",
"Visit every Call node and look at its func: a plain name (<code>ast.Name</code>) or an attribute like <code>obj.save</code> (<code>ast.Attribute</code>). Anything else is ignored. Collect the names in a set.",
"<code>for n in ast.walk(ast.parse(src))</code>: if it's a Call, add <code>n.func.id</code> for a Name or <code>n.func.attr</code> for an Attribute. Return <code>sorted(names)</code>.");
HZ("lpd21",
"CPython compiles an AST into stack bytecode by visiting children before their parent (post-order): operands are pushed first, then the operator pops them. The VM is a loop with a stack. <code>ast.parse(src, mode=\"eval\")</code> returns an <code>Expression</code> whose <code>.body</code> is the expression tree.",
"Write a recursive <code>emit(node)</code>: a Constant pushes CONST, a Name pushes LOAD, a UnaryOp with USub emits its operand then NEG, a BinOp emits left, right, then BIN with the operator symbol from a lookup table. Anything else raises. The VM pops two values for BIN (right first) and one for NEG.",
"Use <code>OPS = {ast.Add: \"+\", ast.Sub: \"-\", ast.Mult: \"*\", ast.FloorDiv: \"//\"}</code> and look up <code>type(node.op)</code>. In <code>run</code>, keep a stack; for BIN do <code>b = pop(); a = pop()</code> and apply op. Check <code>isinstance(node.value, int)</code> for constants.");
