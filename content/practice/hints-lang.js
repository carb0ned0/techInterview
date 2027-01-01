// How programming languages work: each lesson's exercise (fill the blanks / fix the bugs), new ladder problems so
// every lesson has an understand → use → think-it-through set, and constraints for some of the older problems. The
// hints are in content/hints/.
{
// ---------- exercises (one per lesson, shown inline in Learn) ----------
P({id:"xb1",tp:"pyl",c:"lang.interpreter",t:"Compile once, run many times (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`A tiny language in reverse Polish notation: <code>"2 3 + 4 *"</code> means (2 + 3) × 4. <code>compile_rpn(tokens)</code> turns the tokens into bytecode for a stack machine: <code>("PUSH", n)</code> for numbers and <code>("ADD",)</code>, <code>("SUB",)</code>, <code>("MUL",)</code> for operators. <code>run(code)</code> executes bytecode on a stack. <code>run_source(src)</code> compiles a program only the first time it sees it, keeping the bytecode in <code>CACHE</code> (as Python keeps <code>.pyc</code> files). Fill the blanks.`,
sig:"compile_rpn(tokens) / run(code) / run_source(src)",
st:R`OPS = {"+": "ADD", "-": "SUB", "*": "MUL"}
APPLY = {"ADD": lambda a, b: a + b, "SUB": lambda a, b: a - b, "MUL": lambda a, b: a * b}
CACHE = {}

def compile_rpn(tokens):
    code = []
    for t in tokens:
        if t in OPS:
            code.append((OPS[t],))
        else:
            code.append(("PUSH", ___(t)))
    return code

def run(code):
    stack = []
    for ins in code:
        if ins[0] == "PUSH":
            stack.append(ins[1])
        else:
            b = stack.___()
            a = stack.pop()
            stack.append(APPLY[ins[0]](___, ___))
    return stack.pop()

def run_source(src):
    if src not in ___:
        CACHE[src] = compile_rpn(src.split())
    return run(CACHE[src])`,
T:[["compile_rpn(['2', '3', '+'])","[('PUSH', 2), ('PUSH', 3), ('ADD',)]"],["run([('PUSH', 7), ('PUSH', 2), ('SUB',)])","5"],["run_source('2 3 + 4 *')","20"],["run_source('10 2 3 * -')","4"],["run_source('5')","5"],["(CACHE.clear(), run_source('1 1 +'), run_source('1 1 +'), len(CACHE))[3]","1"]],
h:["Tokens are strings; the bytecode holds numbers.","The right operand is on top of the stack, so it comes off first.","The cache is a dict keyed by the source text."],
sol:R`OPS = {"+": "ADD", "-": "SUB", "*": "MUL"}
APPLY = {"ADD": lambda a, b: a + b, "SUB": lambda a, b: a - b, "MUL": lambda a, b: a * b}
CACHE = {}

def compile_rpn(tokens):
    code = []
    for t in tokens:
        if t in OPS:
            code.append((OPS[t],))
        else:
            code.append(("PUSH", int(t)))
    return code

def run(code):
    stack = []
    for ins in code:
        if ins[0] == "PUSH":
            stack.append(ins[1])
        else:
            b = stack.pop()
            a = stack.pop()
            stack.append(APPLY[ins[0]](a, b))
    return stack.pop()

def run_source(src):
    if src not in CACHE:
        CACHE[src] = compile_rpn(src.split())
    return run(CACHE[src])`,
why:`Compiling turns text into simple instructions once; the virtual machine then runs those instructions as often as needed. That split (compile to bytecode, interpret the bytecode, cache it) is exactly how CPython and the JVM work.`,
w:["Evaluate the source string directly every time.","Translate once into stack bytecode, run the bytecode, and cache it per source.",["int() for number tokens","pop the right operand first","apply as (a, b)","compile only if the source isn't in CACHE"],"Popping a and b in the wrong order, so 7 2 - gives -5."]});

P({id:"xb2",tp:"pyl",c:"lang.compiler",t:"Fix the constant folder and code generator",d:"E",pr:1,kind:"bug",
p:`An expression tree is an int, a variable name (a string), or a tuple <code>(op, left, right)</code> with op <code>+</code>, <code>-</code> or <code>*</code>. <code>fold(tree)</code> should replace every sub-expression whose operands are both numbers by its value (constant folding). <code>emit(tree)</code> should produce stack-machine code: <code>"PUSH n"</code>, <code>"LOAD name"</code>, then the operator (<code>ADD</code>, <code>SUB</code>, <code>MUL</code>) after both operands, left operand first. The code has three bugs. Find and fix them.`,
sig:"fold(tree) / emit(tree)",
st:R`OPS = {"+": lambda a, b: a + b, "-": lambda a, b: a - b, "*": lambda a, b: a * b}
NAMES = {"+": "ADD", "-": "SUB", "*": "MUL"}

def fold(n):
    if not isinstance(n, tuple):
        return n
    op, a, b = n[0], n[1], n[2]
    if isinstance(a, int) and isinstance(b, int):
        return OPS[op](b, a)
    return (op, a, b)

def emit(n):
    if isinstance(n, int):
        return ["PUSH " + str(n)]
    if isinstance(n, str):
        return ["LOAD " + n]
    return emit(n[2]) + emit(n[1]) + [NAMES[n[0]]]`,
T:[["fold(('-', 10, 4))","6"],["fold(('+', ('*', 2, 3), 'x'))","('+', 6, 'x')"],["fold(('*', 'x', ('-', 5, 3)))","('*', 'x', 2)"],["fold(7)","7"],["emit(('-', 'x', 1))","['LOAD x', 'PUSH 1', 'SUB']"],["emit(fold(('+', ('*', 2, 3), ('*', 'y', 4))))","['PUSH 6', 'LOAD y', 'PUSH 4', 'MUL', 'ADD']"]],
h:["Fold the children before looking at them.","Check the order of the operands for subtraction.","On a stack machine the left operand must be pushed first."],
sol:R`OPS = {"+": lambda a, b: a + b, "-": lambda a, b: a - b, "*": lambda a, b: a * b}
NAMES = {"+": "ADD", "-": "SUB", "*": "MUL"}

def fold(n):
    if not isinstance(n, tuple):
        return n
    op, a, b = n[0], fold(n[1]), fold(n[2])
    if isinstance(a, int) and isinstance(b, int):
        return OPS[op](a, b)
    return (op, a, b)

def emit(n):
    if isinstance(n, int):
        return ["PUSH " + str(n)]
    if isinstance(n, str):
        return ["LOAD " + n]
    return emit(n[1]) + emit(n[2]) + [NAMES[n[0]]]`,
why:`Optimisation and code generation are both walks over the AST. Folding must work bottom-up (children first), and operand order matters for non-commutative operators like subtraction.`,
w:["Treat each node on its own, without recursing.","Bottom-up: fold children, then fold the node if both children are now numbers; emit left, right, operator.",["fold(n[1]) and fold(n[2]) first","OPS[op](a, b), not (b, a)","emit(n[1]) before emit(n[2])"],"Testing only + and *, where swapped operands give the same answer and hide the bug."]});

P({id:"xb3",tp:"pyl",c:"lang.typing",t:"Strong, weak and checked types (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Three small functions show the typing ideas. <code>strict_add(a, b)</code> behaves like a strongly typed language: it raises <code>TypeError</code> unless both values have exactly the same type. <code>loose_add(a, b)</code> behaves like JavaScript's <code>+</code>: if either side is a string, both are turned into strings and joined; otherwise they're added as numbers. <code>check_call(func, *args)</code> enforces a function's type hints at run time: it raises <code>TypeError(name)</code> for the first argument that isn't an instance of its annotated type, otherwise it calls the function. Fill the blanks.`,
sig:"strict_add(a, b) / loose_add(a, b) / check_call(func, *args)",
st:R`def strict_add(a, b):
    if type(a) ___ type(b):
        raise TypeError(f"can't add {type(a).__name__} and {type(b).__name__}")
    return a + b

def loose_add(a, b):
    if isinstance(a, str) or isinstance(b, str):
        return ___(a) + ___(b)
    return a + b

def check_call(func, *args):
    hints = func.___
    for name, value in zip(hints, args):
        if not isinstance(value, hints[name]):
            raise TypeError(name)
    return func(*args)`,
setup:R`def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "no error"

def area(w: int, h: int) -> int:
    return w * h`,
T:[["strict_add(2, 3)","5"],["err(lambda: strict_add('2', 3))","'TypeError'"],["loose_add('5', 2)","'52'"],["loose_add(5, 2)","7"],["check_call(area, 2, 3)","6"],["err(lambda: check_call(area, 2, '3'))","'TypeError'"],["area('ab', 2)","'abab'"]],
h:["Compare the two types by identity.","JavaScript converts both sides to text.","Annotations are stored in a dunder attribute of the function."],
sol:R`def strict_add(a, b):
    if type(a) is not type(b):
        raise TypeError(f"can't add {type(a).__name__} and {type(b).__name__}")
    return a + b

def loose_add(a, b):
    if isinstance(a, str) or isinstance(b, str):
        return str(a) + str(b)
    return a + b

def check_call(func, *args):
    hints = func.__annotations__
    for name, value in zip(hints, args):
        if not isinstance(value, hints[name]):
            raise TypeError(name)
    return func(*args)`,
why:`Strong vs weak is about implicit conversion; static vs dynamic is about when checks happen. Python's hints are just data in <code>__annotations__</code>: nothing checks them unless a tool (or code like <code>check_call</code>) does.`,
w:["Trust the hints to be enforced by Python.","Make each typing rule explicit in code.",["is not compares the two types","str() on both sides mimics JavaScript","__annotations__ holds the hints; zip pairs them with the arguments"],"Comparing values with == instead of comparing types, which lets 2 + 2.0 through."]});

P({id:"xb4",tp:"pyl",c:"lang.paradigms",t:"Make the cart code pure",d:"E",pr:1,kind:"bug",
p:`Three cart helpers should be pure functions: same input, same output, and nothing outside them changes. <code>discount(prices, rate)</code> returns a <b>new</b> list with each price reduced by <code>rate</code> (rounded to 2 decimals) and leaves the caller's list alone. <code>cart_total(prices)</code> returns the sum of the prices, giving the same answer however many times it's called. <code>expensive(prices, limit)</code> returns the prices that are <b>at least</b> <code>limit</code>. There are three bugs. Find and fix them.`,
sig:"discount(prices, rate) / cart_total(prices) / expensive(prices, limit)",
st:R`TOTAL = 0

def discount(prices, rate):
    for i in range(len(prices)):
        prices[i] = round(prices[i] * (1 - rate), 2)
    return prices

def cart_total(prices):
    global TOTAL
    TOTAL += sum(prices)
    return TOTAL

def expensive(prices, limit):
    return list(filter(lambda p: p < limit, prices))`,
T:[["discount([100, 50], 0.1)","[90.0, 45.0]"],["(lambda p: (discount(p, 0.1), p)[1])([100, 50])","[100, 50]"],["(cart_total([1, 2]), cart_total([1, 2]))[1]","3"],["cart_total([])","0"],["expensive([5, 25, 40], 20)","[25, 40]"],["expensive([20], 20)","[20]"]],
h:["Build a new list instead of writing into the old one.","A pure function doesn't read or write globals.","\"At least\" includes the limit itself."],
sol:R`def discount(prices, rate):
    return [round(p * (1 - rate), 2) for p in prices]

def cart_total(prices):
    return sum(prices)

def expensive(prices, limit):
    return list(filter(lambda p: p >= limit, prices))`,
why:`Mutating arguments and hidden global state make results depend on history, which is what causes bugs like double discounts. Pure functions are easy to test and safe to call twice.`,
w:["Keep the loop and global and add more checks.","Return new values; remove all hidden state.",["List comprehension for discount","sum(prices) for the total","p >= limit for the filter"],"Copying the list but still keeping the global total."]});

P({id:"xb5",tp:"pyl",c:"lang.memory",t:"Swap the call stack for your own stack (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Recursion on deeply nested data overflows the call stack (Python stops at about 1000 frames). These two functions use an explicit stack, a list on the heap, instead. <code>nested_sum(x)</code> adds up every number inside nested lists. <code>max_depth(x)</code> returns how many levels of lists there are (<code>[]</code> and <code>[1, 2]</code> have depth 1, <code>[1, [2]]</code> depth 2). The tests use lists nested 5000 levels deep. Fill the blanks.`,
sig:"nested_sum(x) / max_depth(x)",
st:R`def nested_sum(x):
    total, stack = 0, [x]
    while stack:
        item = stack.___()
        if isinstance(item, list):
            stack.___(item)
        else:
            total += item
    return total

def max_depth(x):
    best, stack = 0, [(x, 1)]
    while stack:
        item, d = stack.pop()
        if isinstance(item, list):
            best = max(best, ___)
            for child in item:
                stack.append((child, ___))
    return best`,
setup:R`def deep(n):
    x = [1]
    for _ in range(n):
        x = [x, 1]
    return x`,
T:[["nested_sum([1, [2, [3]]])","6"],["nested_sum([])","0"],["nested_sum(deep(5000))","5001"],["max_depth([1, [2, [3]], [4]])","3"],["max_depth([])","1"],["max_depth(deep(5000))","5001"]],
h:["Take the most recent item off the stack.","Put all of a list's items on the stack at once.","Each child is one level deeper than its parent."],
sol:R`def nested_sum(x):
    total, stack = 0, [x]
    while stack:
        item = stack.pop()
        if isinstance(item, list):
            stack.extend(item)
        else:
            total += item
    return total

def max_depth(x):
    best, stack = 0, [(x, 1)]
    while stack:
        item, d = stack.pop()
        if isinstance(item, list):
            best = max(best, d)
            for child in item:
                stack.append((child, d + 1))
    return best`,
why:`The call stack is small and fixed; the heap is large. Any recursion can be turned into a loop with an explicit stack, which is the standard fix when input depth isn't under your control.`,
w:["Recurse into each sub-list.","Keep your own list of work still to do; store extra state (the depth) with each item.",["pop the last item","extend with a list's items","record d for a list","push children with d + 1"],"Using append instead of extend, which pushes the list itself back and loops forever."]});

P({id:"xb6",tp:"pyl",c:"lang.gc",t:"Fix the garbage collector",d:"E",pr:1,kind:"bug",
p:`The heap is a dict mapping each object's name to the names it references. <code>collect(heap, roots)</code> is a mark-and-sweep collector: it marks every object reachable from the roots and returns <code>(live, freed)</code>, where <code>live</code> is the heap without the garbage and <code>freed</code> is the sorted list of collected names. <code>refcounts(heap, roots)</code> returns each object's reference count: one for every reference from an object (also from itself), plus one for every root that holds it. There are three bugs.`,
sig:"collect(heap, roots) / refcounts(heap, roots)",
st:R`def collect(heap, roots):
    marked, todo = set(), list(roots)
    while todo:
        o = todo.pop()
        if o in marked:
            continue
        marked.add(o)
    live = {o: refs for o, refs in heap.items() if o in marked}
    freed = sorted(o for o in heap if o in marked)
    return live, freed

def refcounts(heap, roots):
    count = {o: 0 for o in heap}
    for refs in heap.values():
        for r in refs:
            count[r] += 1
    for r in roots:
        count[r] = 1
    return count`,
T:[["collect({'a': ['b'], 'b': [], 'c': []}, ['a'])[1]","['c']"],["collect({'a': ['b'], 'b': ['c'], 'c': []}, ['a'])[1]","[]"],["collect({'a': [], 'x': ['y'], 'y': ['x']}, ['a'])","({'a': []}, ['x', 'y'])"],["collect({'a': ['a']}, [])","({}, ['a'])"],["refcounts({'a': ['b'], 'b': ['a']}, ['a'])","{'a': 2, 'b': 1}"],["refcounts({'a': [], 'b': ['a']}, [])","{'a': 1, 'b': 0}"]],
h:["Marking must follow references, not just mark the roots.","Garbage is what was NOT marked.","A root adds to the count; it doesn't replace it."],
sol:R`def collect(heap, roots):
    marked, todo = set(), list(roots)
    while todo:
        o = todo.pop()
        if o in marked:
            continue
        marked.add(o)
        todo.extend(heap[o])
    live = {o: refs for o, refs in heap.items() if o in marked}
    freed = sorted(o for o in heap if o not in marked)
    return live, freed

def refcounts(heap, roots):
    count = {o: 0 for o in heap}
    for refs in heap.values():
        for r in refs:
            count[r] += 1
    for r in roots:
        count[r] += 1
    return count`,
why:`Liveness means reachability from roots, so marking is a graph traversal; the visited check also makes cycles safe. Reference counts include every pointer, which is why a cycle (x ↔ y) keeps counts above zero even when nothing reaches it.`,
w:["Mark the roots and free the rest.","Traverse from the roots; sweep the complement; count every reference.",["extend the to-do list with each object's references","freed = objects not marked","roots add 1 to the count"],"Removing the visited check, which loops forever on cycles."]});

P({id:"xb7",tp:"pyl",c:"lang.c",t:"Pointers into raw memory (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Model C memory as a <code>bytearray</code>, where a pointer is an index. <code>addr_of(base, i, size)</code> is the address of element <code>i</code> of an array starting at <code>base</code> with elements of <code>size</code> bytes. <code>load_i32</code> and <code>store_i32</code> read and write a 4-byte little-endian signed int at a pointer. <code>swap_i32(mem, p, q)</code> swaps the ints at two pointers, like <code>void swap(int *p, int *q)</code>. <code>c_strlen(mem, p)</code> counts the bytes before the terminating zero. Fill the blanks.`,
sig:"addr_of(base, i, size) / load_i32(mem, p) / store_i32(mem, p, value) / swap_i32(mem, p, q) / c_strlen(mem, p)",
st:R`def addr_of(base, i, size):
    return base + ___ * size

def load_i32(mem, p):
    return int.from_bytes(mem[p:p + ___], "little", signed=True)

def store_i32(mem, p, value):
    mem[p:p + 4] = value.to_bytes(4, "little", signed=True)

def swap_i32(mem, p, q):
    a, b = load_i32(mem, p), load_i32(mem, q)
    store_i32(mem, p, ___)
    store_i32(mem, q, ___)

def c_strlen(mem, p):
    n = 0
    while mem[p + n] != ___:
        n += 1
    return n`,
T:[["addr_of(1000, 3, 4)","1012"],["(lambda m: (store_i32(m, 4, -7), load_i32(m, 4))[1])(bytearray(16))","-7"],["(lambda m: (store_i32(m, 0, 1), store_i32(m, 4, 2), swap_i32(m, 0, 4), (load_i32(m, 0), load_i32(m, 4)))[3])(bytearray(8))","(2, 1)"],["load_i32(bytearray([255, 255, 255, 255]), 0)","-1"],["c_strlen(bytearray(b'cat') + bytearray(1), 0)","3"],["c_strlen(bytearray(b'hi') + bytearray(1) + bytearray(b'there') + bytearray(1), 3)","5"]],
h:["a[i] lives at base + i × element size.","An int here is 4 bytes.","A swap writes each value into the other's place."],
sol:R`def addr_of(base, i, size):
    return base + i * size

def load_i32(mem, p):
    return int.from_bytes(mem[p:p + 4], "little", signed=True)

def store_i32(mem, p, value):
    mem[p:p + 4] = value.to_bytes(4, "little", signed=True)

def swap_i32(mem, p, q):
    a, b = load_i32(mem, p), load_i32(mem, q)
    store_i32(mem, p, b)
    store_i32(mem, q, a)

def c_strlen(mem, p):
    n = 0
    while mem[p + n] != 0:
        n += 1
    return n`,
why:`C's memory model is just bytes and addresses: indexing is arithmetic, a function changes the caller's data through pointers, and strings carry no length, only a terminator.`,
w:["Store Python values in a list instead of bytes.","Addresses are indexes; values are encoded as bytes.",["base + i * size","read 4 bytes, little-endian, signed","write b at p and a at q","stop at the 0 byte"],"Forgetting signed=True, so -1 reads back as 4294967295."]});

P({id:"xb8",tp:"pyl",c:"lang.go",t:"Errors as values, Go style",d:"E",pr:1,kind:"bug",
p:`These functions return <code>(value, err)</code> pairs, as Go does: <code>err</code> is <code>None</code> on success and a message otherwise. <code>parse_port(s)</code> accepts digit strings for ports 1–65535 and otherwise returns <code>"bad port: s"</code> or <code>"port out of range: s"</code>. <code>load_config(cfg)</code> returns <code>"host:port"</code> (defaults <code>"localhost"</code> and <code>"80"</code>), and when parsing fails it returns the error wrapped with context: <code>"load config: " + err</code>. <code>load_all(cfgs)</code> stops at the first error. There are two bugs.`,
sig:"parse_port(s) / load_config(cfg) / load_all(cfgs)",
st:R`def parse_port(s):
    if not s.isdigit():
        return None, "bad port: " + s
    port = int(s)
    if not 0 <= port <= 65535:
        return None, "port out of range: " + s
    return port, None

def load_config(cfg):
    host = cfg.get("host", "localhost")
    port, err = parse_port(cfg.get("port", "80"))
    return f"{host}:{port}", None

def load_all(cfgs):
    out = []
    for c in cfgs:
        addr, err = load_config(c)
        if err is not None:
            return None, err
        out.append(addr)
    return out, None`,
T:[["parse_port('8080')","(8080, None)"],["parse_port('http')","(None, 'bad port: http')"],["parse_port('0')","(None, 'port out of range: 0')"],["load_config({'host': 'db', 'port': '5432'})","('db:5432', None)"],["load_config({'port': 'x'})","(None, 'load config: bad port: x')"],["load_all([{'port': '1'}, {'port': '99999'}])","(None, 'load config: port out of range: 99999')"],["load_all([{}, {'host': 'a', 'port': '2'}])","(['localhost:80', 'a:2'], None)"]],
h:["Every returned error must be checked before the value is used.","Port 0 isn't a valid port."],
sol:R`def parse_port(s):
    if not s.isdigit():
        return None, "bad port: " + s
    port = int(s)
    if not 1 <= port <= 65535:
        return None, "port out of range: " + s
    return port, None

def load_config(cfg):
    host = cfg.get("host", "localhost")
    port, err = parse_port(cfg.get("port", "80"))
    if err is not None:
        return None, "load config: " + err
    return f"{host}:{port}", None

def load_all(cfgs):
    out = []
    for c in cfgs:
        addr, err = load_config(c)
        if err is not None:
            return None, err
        out.append(addr)
    return out, None`,
why:`Go makes failure part of the return value, so control flow is explicit, but only if every caller checks. Wrapping errors with context (<code>fmt.Errorf("load config: %w", err)</code>) builds a readable chain.`,
w:["Raise exceptions instead.","Check err immediately after every call; wrap it with context; return early.",["if err is not None: return None, 'load config: ' + err","ports start at 1"],"Printing the error and carrying on with a None value."]});

P({id:"xb9",tp:"pyl",c:"lang.rust",t:"Borrows, moves and Results (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Model three Rust rules. <code>can_borrow(active, kind)</code>: <code>active</code> lists the borrows alive right now (<code>"&amp;"</code> or <code>"&amp;mut"</code>); return whether a new borrow of <code>kind</code> is allowed (a mutable borrow needs no other borrow; a shared one needs no mutable borrow). <code>mean_of(pairs)</code> divides each <code>(a, b)</code> with <code>checked_div</code>, which returns <code>("Ok", value)</code> or <code>("Err", message)</code>, and like Rust's <code>?</code> returns the first error at once; otherwise <code>("Ok", total // len(pairs))</code>. <code>first_use_after_move(ops)</code> returns the index of the first operation that uses or moves a name that doesn't own a value, or -1. Fill the blanks.`,
sig:"can_borrow(active, kind) / mean_of(pairs) / first_use_after_move(ops)",
st:R`def can_borrow(active, kind):
    if kind == "&mut":
        return len(active) == ___
    return ___ not in active

def checked_div(a, b):
    if b == 0:
        return ("Err", "division by zero")
    return ("Ok", a // b)

def mean_of(pairs):
    total = 0
    for a, b in pairs:
        tag, v = checked_div(a, b)
        if tag == ___:
            return (tag, v)
        total += v
    return ("Ok", total // len(pairs))

def first_use_after_move(ops):
    owners = set()
    for i, (op, *names) in enumerate(ops):
        if op == "let":
            owners.add(names[0])
        elif names[0] not in owners:
            return i
        elif op == "move":
            owners.___(names[0])
            owners.add(names[1])
    return -1`,
T:[["can_borrow([], '&mut')","True"],["can_borrow(['&'], '&mut')","False"],["can_borrow(['&', '&'], '&')","True"],["can_borrow(['&mut'], '&')","False"],["mean_of([(10, 2), (9, 3)])","('Ok', 4)"],["mean_of([(1, 0), (4, 2)])","('Err', 'division by zero')"],["first_use_after_move([('let', 'a'), ('move', 'a', 'b'), ('use', 'a')])","2"],["first_use_after_move([('let', 'a'), ('use', 'a'), ('move', 'a', 'b'), ('use', 'b')])","-1"]],
h:["A mutable borrow must be the only one.","Which tag means failure?","After a move, the old name no longer owns anything."],
sol:R`def can_borrow(active, kind):
    if kind == "&mut":
        return len(active) == 0
    return "&mut" not in active

def checked_div(a, b):
    if b == 0:
        return ("Err", "division by zero")
    return ("Ok", a // b)

def mean_of(pairs):
    total = 0
    for a, b in pairs:
        tag, v = checked_div(a, b)
        if tag == "Err":
            return (tag, v)
        total += v
    return ("Ok", total // len(pairs))

def first_use_after_move(ops):
    owners = set()
    for i, (op, *names) in enumerate(ops):
        if op == "let":
            owners.add(names[0])
        elif names[0] not in owners:
            return i
        elif op == "move":
            owners.discard(names[0])
            owners.add(names[1])
    return -1`,
why:`The borrow rule is "many readers or one writer". Results make failure a value you must look at, and <code>?</code> is just "if it's an error, return it now". Moves leave the old name unusable, which is how Rust frees each value exactly once.`,
w:["Allow any borrows and raise exceptions on errors.","Encode each rule as a check on simple state.",["&mut needs zero active borrows","& needs no &mut","return on the first Err","discard the old owner on a move"],"Letting a shared borrow through while a mutable one is active."]});

P({id:"xb10",tp:"pyl",c:"lang.wasm",t:"WebAssembly linear memory (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`A Wasm module sees one bounds-checked byte array, its linear memory, made of 64 KiB pages. <code>i32(x)</code> wraps an int to signed 32 bits. <code>Memory.store(addr, value)</code> and <code>load(addr)</code> write and read 4-byte little-endian i32 values and raise <code>RuntimeError("out of bounds memory access")</code> if any of the 4 bytes is outside memory. <code>grow(pages)</code> adds pages and returns the old size in pages. Fill the blanks.`,
sig:"i32(x) / class Memory",
st:R`PAGE = 65536

def i32(x):
    return (x + 2**31) % 2**___ - 2**31

class Memory:
    def __init__(self, pages=1):
        self.data = bytearray(PAGE * pages)

    def check(self, addr, n):
        if addr < 0 or addr + n > ___:
            raise RuntimeError("out of bounds memory access")

    def store(self, addr, value):
        self.check(addr, 4)
        self.data[addr:addr + 4] = (i32(value) % 2**32).to_bytes(4, "little")

    def load(self, addr):
        self.check(addr, 4)
        return i32(int.from_bytes(self.data[addr:addr + 4], "___"))

    def grow(self, pages):
        old = len(self.data) // PAGE
        self.data.extend(bytearray(PAGE * ___))
        return old`,
setup:R`def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "no error"`,
T:[["i32(2**31)","-2147483648"],["(lambda m: (m.store(8, -5), m.load(8))[1])(Memory())","-5"],["(lambda m: (m.store(0, 2**32 + 7), m.load(0))[1])(Memory())","7"],["err(lambda: Memory().load(65533))","'RuntimeError'"],["Memory().load(65532)","0"],["(lambda m: (m.grow(1), m.store(70000, 9), m.load(70000))[2])(Memory())","9"],["Memory().grow(2)","1"]],
h:["i32 means 32 bits.","The limit is the current size of the memory.","Wasm stores numbers little-endian."],
sol:R`PAGE = 65536

def i32(x):
    return (x + 2**31) % 2**32 - 2**31

class Memory:
    def __init__(self, pages=1):
        self.data = bytearray(PAGE * pages)

    def check(self, addr, n):
        if addr < 0 or addr + n > len(self.data):
            raise RuntimeError("out of bounds memory access")

    def store(self, addr, value):
        self.check(addr, 4)
        self.data[addr:addr + 4] = (i32(value) % 2**32).to_bytes(4, "little")

    def load(self, addr):
        self.check(addr, 4)
        return i32(int.from_bytes(self.data[addr:addr + 4], "little"))

    def grow(self, pages):
        old = len(self.data) // PAGE
        self.data.extend(bytearray(PAGE * pages))
        return old`,
why:`Linear memory plus a bounds check on every access is what makes Wasm safe to run untrusted: a module can corrupt its own memory, but never anything outside it. Integers are fixed-width and wrap.`,
w:["Use a Python list and unlimited ints.","Fixed-width numbers, one byte array, and a bounds check before every access.",["2**32 in the wrap","compare with len(self.data)","little-endian","extend by pages × PAGE"],"Checking only addr < len, so a 4-byte load at the last byte slips past the end."]});

P({id:"xb11",tp:"pyl",c:"lang.jvm",t:"Fix the HashMap pieces",d:"E",pr:1,kind:"bug",
p:`Three pieces of how Java's <code>HashMap</code> works. <code>java_hash(s)</code> is <code>String.hashCode</code>: <code>h = 31 * h + code</code> for each character, with 32-bit signed wrap-around. <code>bucket(h, n)</code> spreads the hash (XOR the high 16 bits into the low ones) and keeps the low bits to pick one of <code>n</code> buckets (<code>n</code> is a power of 2). <code>Point</code> must work in sets: equal points must hash equally. There are three bugs.`,
sig:"java_hash(s) / bucket(h, n) / class Point",
st:R`def java_hash(s):
    h = 0
    for c in s:
        h = 31 * h + ord(c)
    return h - 2**32 if h >= 2**31 else h

def bucket(h, n):
    h &= 0xFFFFFFFF
    h ^= h >> 16
    return h & n

class Point:
    def __init__(self, x, y):
        self.x, self.y = x, y

    def __eq__(self, other):
        return isinstance(other, Point) and (self.x, self.y) == (other.x, other.y)

    def __hash__(self):
        return id(self)`,
T:[["java_hash('hello')","99162322"],["java_hash('polygenelubricants')","-2147483648"],["bucket(0x10003, 16)","2"],["bucket(java_hash('a'), 16)","1"],["len({Point(1, 2), Point(1, 2)})","1"],["Point(1, 2) in {Point(1, 2)}","True"],["Point(1, 2) == Point(2, 1)","False"]],
h:["Java ints are 32 bits: wrap inside the loop.","To keep the low bits for n buckets, mask with n − 1.","The hash must be built from the same fields as equality."],
sol:R`def java_hash(s):
    h = 0
    for c in s:
        h = (31 * h + ord(c)) & 0xFFFFFFFF
    return h - 2**32 if h >= 2**31 else h

def bucket(h, n):
    h &= 0xFFFFFFFF
    h ^= h >> 16
    return h & (n - 1)

class Point:
    def __init__(self, x, y):
        self.x, self.y = x, y

    def __eq__(self, other):
        return isinstance(other, Point) and (self.x, self.y) == (other.x, other.y)

    def __hash__(self):
        return hash((self.x, self.y))`,
why:`A hash table first picks a bucket from the hash, then compares with equals inside it. The hash must be consistent with equality, the index must stay inside the table, and Java's arithmetic wraps at 32 bits.`,
w:["Hash by identity and use modulo with Python ints.","Wrap like Java, mask with n − 1, hash the fields equality uses.",["& 0xFFFFFFFF in the loop","h & (n - 1)","hash((x, y))"],"Wrapping only at the end, which gives the right answer for short strings and hides the bug."]});

// ---------- ladder problems ----------
P({id:"nb1",tp:"pyl",c:"lang.interpreter",t:"Which functions does the JIT compile?",d:"E",pr:1,
p:`A JIT compiler interprets a function until it has been called <code>threshold</code> times, then compiles it to machine code (once). Given the sequence of function calls, return the names of the functions in the order they get compiled.`,
sig:"jit_order(calls, threshold)",st:R`def jit_order(calls, threshold):
    pass`,
cons:["0 ≤ len(calls) ≤ 10⁵","1 ≤ threshold ≤ 1000"],
T:[["jit_order(['f', 'g', 'f', 'h', 'f', 'g', 'g'], 2)","['f', 'g']"],["jit_order([], 3)","[]"],["jit_order(['a'] * 5, 1)","['a']"],["jit_order(['a', 'b', 'b', 'a'], 3)","[]"],["jit_order(['x', 'y', 'y', 'x', 'x'], 2)","['y', 'x']"]],
h:["Count calls per function name."],
sol:R`def jit_order(calls, threshold):
    count, out = {}, []
    for name in calls:
        count[name] = count.get(name, 0) + 1
        if count[name] == threshold:
            out.append(name)
    return out`,
why:`Real JITs (HotSpot, V8) count invocations and loop iterations to find hot code worth compiling; cold code stays interpreted because compiling it would cost more than it saves.`,
w:["Compile every function the first time it's called.","Count calls; compile at the moment a count reaches the threshold.",["count[name] += 1","== threshold → append"],"Using >= and compiling the same function again on every later call."]});

P({id:"nb2",tp:"pyl",c:"lang.interpreter",t:"A bytecode VM with variables and jumps",d:"H",pr:2,
p:`Write <code>run_vm(code)</code>, a virtual machine for this bytecode (each instruction is a tuple):<ul><li><code>("PUSH", n)</code>; <code>("LOAD", name)</code> pushes a variable (raise <code>NameError</code> if it was never stored); <code>("STORE", name)</code> pops into a variable;</li><li><code>("ADD",)</code>, <code>("SUB",)</code>, <code>("MUL",)</code>, <code>("LT",)</code> pop b then a and push <code>a + b</code>, <code>a - b</code>, <code>a * b</code>, or 1 if <code>a &lt; b</code> else 0;</li><li><code>("JUMP", i)</code> continues at instruction i; <code>("JUMP_IF_FALSE", i)</code> pops a value and jumps to i if it is 0;</li><li><code>("PRINT",)</code> pops a value and appends it to the output; <code>("HALT",)</code> stops.</li></ul>The program also stops when it runs past its last instruction. Raise <code>RuntimeError</code> if more than 10,000 instructions execute. Return the output list.`,
sig:"run_vm(code)",st:R`def run_vm(code):
    pass`,
setup:R`def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "no error"

SUM_PROG = [("PUSH", 0), ("STORE", "s"), ("PUSH", 1), ("STORE", "i"),
            ("LOAD", "i"), ("PUSH", 6), ("LT",), ("JUMP_IF_FALSE", 17),
            ("LOAD", "s"), ("LOAD", "i"), ("ADD",), ("STORE", "s"),
            ("LOAD", "i"), ("PUSH", 1), ("ADD",), ("STORE", "i"), ("JUMP", 4),
            ("LOAD", "s"), ("PRINT",)]`,
cons:["Programs have at most 1,000 instructions","Jump targets are valid indexes"],
T:[["run_vm(SUM_PROG)","[15]"],["run_vm([('PUSH', 2), ('PUSH', 3), ('SUB',), ('PRINT',)])","[-1]"],["run_vm([('PUSH', 1), ('PRINT',), ('HALT',), ('PUSH', 2), ('PRINT',)])","[1]"],["run_vm([('PUSH', 0), ('JUMP_IF_FALSE', 3), ('PUSH', 9), ('PUSH', 4), ('PRINT',)])","[4]"],["err(lambda: run_vm([('JUMP', 0)]))","'RuntimeError'"],["err(lambda: run_vm([('LOAD', 'x')]))","'NameError'"],["run_vm([])","[]"]],
h:["Keep a program counter (pc) instead of a for loop, so jumps can change it."],
sol:R`def run_vm(code):
    stack, env, out = [], {}, []
    pc = steps = 0
    while pc < len(code):
        steps += 1
        if steps > 10000:
            raise RuntimeError("step limit")
        ins = code[pc]
        op = ins[0]
        pc += 1
        if op == "PUSH":
            stack.append(ins[1])
        elif op == "LOAD":
            if ins[1] not in env:
                raise NameError(ins[1])
            stack.append(env[ins[1]])
        elif op == "STORE":
            env[ins[1]] = stack.pop()
        elif op in ("ADD", "SUB", "MUL", "LT"):
            b, a = stack.pop(), stack.pop()
            stack.append(a + b if op == "ADD" else a - b if op == "SUB" else a * b if op == "MUL" else int(a < b))
        elif op == "PRINT":
            out.append(stack.pop())
        elif op == "HALT":
            break
        elif op == "JUMP":
            pc = ins[1]
        elif op == "JUMP_IF_FALSE":
            if stack.pop() == 0:
                pc = ins[1]
    return out`,
why:`This is the core of every bytecode interpreter, CPython's included: a dispatch loop over instructions, a value stack, a variable table, and jumps that implement loops and ifs.`,
w:["Use a for loop over the instructions.","A while loop with an explicit program counter; jumps assign it.",["fetch, pc += 1, dispatch","binary ops pop b then a","JUMP sets pc; JUMP_IF_FALSE pops then maybe sets pc","count steps, raise past 10,000"],"Incrementing pc after a jump, which skips the jump target."]});

P({id:"nb3",tp:"pyl",c:"lang.compiler",t:"Semantic analysis: names used before they're defined",d:"E",pr:1,
p:`Each line of a tiny program is <code>name = expression</code>, with tokens separated by spaces; the expression contains integers, names and operators. Return the names that are used before any line assigns them, in order of first such use, without duplicates. The right-hand side is evaluated before the assignment, so <code>x = x + 1</code> uses <code>x</code> before defining it.`,
sig:"undefined_names(lines)",st:R`def undefined_names(lines):
    pass`,
cons:["Up to 1,000 lines","Names are valid Python identifiers"],
T:[["undefined_names(['a = 1', 'b = a + c', 'c = 2', 'd = c * e + c'])","['c', 'e']"],["undefined_names(['x = x + 1'])","['x']"],["undefined_names([])","[]"],["undefined_names(['a = 5', 'b = a * a'])","[]"],["undefined_names(['y = z', 'w = z + z'])","['z']"]],
h:["Keep a set of defined names; check the right-hand side before adding the left one."],
sol:R`def undefined_names(lines):
    defined, bad = set(), []
    for line in lines:
        target, expr = line.split(" = ")
        for tok in expr.split():
            if tok.isidentifier() and tok not in defined and tok not in bad:
                bad.append(tok)
        defined.add(target)
    return bad`,
why:`Compiled languages report undefined names before the program runs because the compiler keeps a symbol table during semantic analysis. Python only finds them when the line executes.`,
w:["Search the whole program for assignments to each name.","One pass in order with a symbol table; check uses before adding the definition.",["split into target and expression","check identifier tokens against the set","then add the target"],"Adding the target before checking the right-hand side, which misses x = x + 1."]});

P({id:"nb4",tp:"pyl",c:"lang.typing",t:"JavaScript's ToNumber: weak typing by hand",d:"E",pr:1,
p:`JavaScript converts values to numbers implicitly (that's why <code>"5" * 2</code> is 10). Write <code>to_number(x)</code> following its rules: <code>True</code>/<code>False</code> → 1/0; <code>None</code> → 0; ints and floats stay as they are; strings are stripped of surrounding spaces, an empty string is 0, otherwise an int if it parses as one, else a float if it parses as one, else <code>None</code> (standing in for NaN).`,
sig:"to_number(x)",st:R`def to_number(x):
    pass`,
T:[["to_number('5')","5"],["to_number(' 2.5 ')","2.5"],["to_number('')","0"],["to_number('abc')","None"],["to_number(True)","1"],["to_number(None)","0"],["to_number(7.5)","7.5"]],
h:["Check bool before int: in Python, True is an int.","Try int(), then float(), catching ValueError."],
sol:R`def to_number(x):
    if isinstance(x, bool):
        return int(x)
    if x is None:
        return 0
    if isinstance(x, (int, float)):
        return x
    s = x.strip()
    if s == "":
        return 0
    try:
        return int(s)
    except ValueError:
        pass
    try:
        return float(s)
    except ValueError:
        return None`,
why:`Weak typing is a set of conversion rules the language applies silently. Writing them out shows why results like <code>"" * 1 == 0</code> surprise people, and why strongly typed languages make you convert explicitly.`,
w:["Call float(x) and hope.","One branch per input type, bool first; strings try int, then float.",["bool → int","None → 0","numbers unchanged","strip; empty → 0; int, float, else None"],"Testing int before bool, so True comes back as True instead of 1."]});

P({id:"nb5",tp:"pyl",c:"lang.typing",t:"A static type checker",d:"H",pr:2,
p:`Write <code>type_errors(program)</code>, which checks a program <b>without running it</b> and reports every statement with a type error. Statements: <code>("let", name, type)</code> declares a variable (types <code>"int"</code>, <code>"str"</code>, <code>"bool"</code>); <code>("set", name, expr)</code> assigns; <code>("print", expr)</code>. Expressions: a Python <code>int</code>, <code>str</code> or <code>bool</code> literal, <code>("var", name)</code>, <code>("+", e1, e2)</code> (int + int → int, str + str → str), <code>("==", e1, e2)</code> (same types → bool), <code>("not", e)</code> (bool → bool). Return a list of <code>(index, message)</code> with the first error in each bad statement (for a <code>set</code>, first look whether the name is declared), using these messages: <code>"undeclared: x"</code>, <code>"redeclared: x"</code>, <code>"bad operands for +: int, str"</code> (or <code>==</code>), <code>"bad operand for not: int"</code>, <code>"x is int, got str"</code>.`,
sig:"type_errors(program)",st:R`def type_errors(program):
    pass`,
cons:["Up to 1,000 statements","Expressions nest at most 20 levels"],
T:[["type_errors([('let', 'x', 'int'), ('set', 'x', ('+', 1, 2)), ('print', ('var', 'x'))])","[]"],["type_errors([('let', 'x', 'int'), ('set', 'x', 'hi')])","[(1, 'x is int, got str')]"],["type_errors([('print', ('+', 1, 'a')), ('print', ('var', 'y')), ('let', 'y', 'str'), ('let', 'y', 'int')])","[(0, 'bad operands for +: int, str'), (1, 'undeclared: y'), (3, 'redeclared: y')]"],["type_errors([('let', 'b', 'bool'), ('set', 'b', ('==', 1, 2)), ('set', 'b', ('not', 3))])","[(2, 'bad operand for not: int')]"],["type_errors([('let', 'f', 'bool'), ('set', 'f', True), ('print', ('==', ('var', 'f'), 'x'))])","[(2, 'bad operands for ==: bool, str')]"],["type_errors([('set', 'z', 1)])","[(0, 'undeclared: z')]"]],
h:["Write a recursive function that returns an expression's type or raises an error."],
sol:R`class TypeErr(Exception):
    pass

def type_errors(program):
    env, errors = {}, []

    def typeof(e):
        if isinstance(e, bool):
            return "bool"
        if isinstance(e, int):
            return "int"
        if isinstance(e, str):
            return "str"
        if e[0] == "var":
            if e[1] not in env:
                raise TypeErr("undeclared: " + e[1])
            return env[e[1]]
        if e[0] == "not":
            a = typeof(e[1])
            if a != "bool":
                raise TypeErr("bad operand for not: " + a)
            return "bool"
        a, b = typeof(e[1]), typeof(e[2])
        if e[0] == "+" and a == b and a in ("int", "str"):
            return a
        if e[0] == "==" and a == b:
            return "bool"
        raise TypeErr(f"bad operands for {e[0]}: {a}, {b}")

    for i, st in enumerate(program):
        try:
            if st[0] == "let":
                if st[1] in env:
                    raise TypeErr("redeclared: " + st[1])
                env[st[1]] = st[2]
            elif st[0] == "set":
                if st[1] not in env:
                    raise TypeErr("undeclared: " + st[1])
                got = typeof(st[2])
                if got != env[st[1]]:
                    raise TypeErr(f"{st[1]} is {env[st[1]]}, got {got}")
            else:
                typeof(st[1])
        except TypeErr as ex:
            errors.append((i, str(ex)))
    return errors`,
why:`This is what javac, tsc and mypy do: compute types bottom-up through each expression and compare them with declarations, reporting every error before the program runs, where a dynamic language would only fail at the first bad line it executes.`,
w:["Run the program and catch the first TypeError.","Compute each expression's type recursively from a symbol table; check every statement.",["typeof: literals (bool first), var lookup, not, + and ==","let: redeclared? record type","set: declared? compare types","try/except per statement"],"Checking int before bool, so True + 1 type-checks as int + int."]});

P({id:"nb6",tp:"pyl",c:"lang.paradigms",t:"Pure versions of list and dict updates",d:"E",pr:1,
p:`Write three pure functions that never change their inputs and always return new objects: <code>pure_append(lst, x)</code> returns a new list with <code>x</code> at the end; <code>pure_set(d, k, v)</code> returns a new dict with <code>k</code> set to <code>v</code>; <code>pure_remove(lst, x)</code> returns a new list without the first occurrence of <code>x</code> (an equal copy if <code>x</code> isn't there).`,
sig:"pure_append(lst, x) / pure_set(d, k, v) / pure_remove(lst, x)",st:R`def pure_append(lst, x):
    pass

def pure_set(d, k, v):
    pass

def pure_remove(lst, x):
    pass`,
T:[["pure_append([1, 2], 3)","[1, 2, 3]"],["(lambda a: (pure_append(a, 3), a)[1])([1, 2])","[1, 2]"],["(lambda d: (pure_set(d, 'b', 2), d)[1])({'a': 1})","{'a': 1}"],["pure_set({'a': 1}, 'a', 5)","{'a': 5}"],["pure_remove([1, 2, 1], 1)","[2, 1]"],["(lambda a: pure_remove(a, 9) is a)([1])","False"],["(lambda a: (pure_remove(a, 2), a)[1])([1, 2, 3])","[1, 2, 3]"]],
h:["Build new containers with + and ** (or copy first, then change the copy)."],
sol:R`def pure_append(lst, x):
    return lst + [x]

def pure_set(d, k, v):
    return {**d, k: v}

def pure_remove(lst, x):
    if x in lst:
        i = lst.index(x)
        return lst[:i] + lst[i + 1:]
    return list(lst)`,
why:`Returning new values instead of mutating means no caller is surprised by a change made elsewhere: the core habit of functional programming, and the reason immutable data is safe to share.`,
w:["Call lst.append and return lst.","Build and return a new object every time.",["lst + [x]","{**d, k: v}","slice around the first match, or list(lst)"],"Returning lst itself when x is missing: the caller may later mutate one and see it in the other."]});

P({id:"nb7",tp:"pyl",c:"lang.paradigms",t:"Immutable update with structural sharing",d:"H",pr:2,
p:`Write <code>set_in(data, path, value)</code> for nested dicts and lists. It returns a <b>new</b> structure equal to <code>data</code> except that the item at <code>path</code> (a list of keys and indexes) is <code>value</code>. The original must not change, and every branch not on the path must be <b>shared</b> (the very same object) rather than copied, as persistent data structures in functional languages do. Missing dict keys along the path create empty dicts. An empty path returns <code>value</code>.`,
sig:"set_in(data, path, value)",st:R`def set_in(data, path, value):
    pass`,
cons:["Paths are at most 50 long","List indexes on the path exist"],
T:[["set_in({'a': {'b': 1}}, ['a', 'b'], 2)","{'a': {'b': 2}}"],["(lambda d: (set_in(d, ['a', 'b'], 2), d)[1])({'a': {'b': 1}})","{'a': {'b': 1}}"],["(lambda d: set_in(d, ['x'], 0)['y'] is d['y'])({'x': 1, 'y': [1, 2]})","True"],["set_in({'l': [1, {'z': 0}]}, ['l', 1, 'z'], 5)","{'l': [1, {'z': 5}]}"],["set_in({}, ['a', 'b', 'c'], 1)","{'a': {'b': {'c': 1}}}"],["set_in(3, [], 4)","4"],["(lambda d: set_in(d, ['a', 0], 9)['a'] is d['a'])({'a': [1]})","False"]],
h:["Copy only the containers on the path; recurse one level at a time."],
sol:R`def set_in(data, path, value):
    if not path:
        return value
    k, rest = path[0], path[1:]
    if isinstance(data, list):
        new = list(data)
        new[k] = set_in(data[k], rest, value)
        return new
    new = dict(data)
    new[k] = set_in(data.get(k, {}), rest, value)
    return new`,
why:`Path copying gives you a new version and keeps the old one intact while sharing almost all the memory, which is how Clojure's maps, Redux state updates and Git trees work.`,
w:["copy.deepcopy the whole thing, then assign.","Shallow-copy just the containers on the path, recursively.",["empty path → value","copy this level (list or dict)","replace entry k with the recursive result"],"Deep-copying, which breaks the sharing tests and costs O(size) per update."]});

P({id:"nb8",tp:"pyl",c:"lang.memory",t:"Peak stack usage",d:"E",pr:1,
p:`A trace of events <code>"call f"</code> and <code>"ret"</code> describes a program's function calls; <code>frame_size</code> maps each function to the bytes its stack frame uses. Return the largest number of stack bytes in use at any moment. Each <code>ret</code> returns from the most recent call.`,
sig:"stack_peak(trace, frame_size)",st:R`def stack_peak(trace, frame_size):
    pass`,
cons:["Up to 10⁵ events; traces are balanced"],
T:[["stack_peak(['call main', 'call a', 'ret', 'call b', 'call c', 'ret', 'ret', 'ret'], {'main': 64, 'a': 512, 'b': 128, 'c': 256})","576"],["stack_peak([], {})","0"],["stack_peak(['call f'] * 3 + ['ret'] * 3, {'f': 100})","300"],["stack_peak(['call g', 'ret', 'call g', 'ret'], {'g': 40})","40"]],
h:["Keep a stack of the active frames' sizes and a running total."],
sol:R`def stack_peak(trace, frame_size):
    sizes, used, best = [], 0, 0
    for ev in trace:
        if ev.startswith("call "):
            n = frame_size[ev[5:]]
            sizes.append(n)
            used += n
            best = max(best, used)
        else:
            used -= sizes.pop()
    return best`,
why:`Stack usage depends on the deepest chain of active calls, not on the total number of calls. That's why one big local array, or deep recursion, overflows the stack.`,
w:["Add up the frames of every call in the trace.","Push on call, pop on return; track the running total's maximum.",["push size on call","pop and subtract on ret","best = max(best, used)"],"Summing all calls ever made instead of only those active at the same time."]});

P({id:"nb9",tp:"pyl",c:"lang.memory",t:"A heap allocator with a free list",d:"H",pr:2,
p:`Write <code>class Heap(size)</code>, a first-fit allocator over <code>size</code> bytes. <code>malloc(n)</code> returns the start offset of the first free block (lowest address) big enough, splitting it, or <code>None</code> if nothing fits. <code>free(p)</code> releases the block that starts at <code>p</code>, merging it with free neighbours; it raises <code>ValueError</code> if <code>p</code> isn't the start of an allocated block (which covers double frees). <code>free_blocks()</code> returns the free blocks as a sorted list of <code>(start, size)</code>.`,
sig:"class Heap",st:R`class Heap:
    def __init__(self, size):
        pass`,
setup:R`def script(size, ops):
    h, out = Heap(size), []
    for op in ops:
        if op[0] == "m":
            out.append(h.malloc(op[1]))
        else:
            try:
                h.free(op[1])
                out.append("ok")
            except ValueError:
                out.append("err")
    return out, h.free_blocks()`,
cons:["1 ≤ size ≤ 10⁶","1 ≤ n","Up to 1,000 operations"],
T:[["script(100, [('m', 30), ('m', 30), ('f', 0), ('m', 10)])","([0, 30, 'ok', 0], [(10, 20), (60, 40)])"],["script(100, [('m', 50), ('m', 50), ('m', 1)])","([0, 50, None], [])"],["script(100, [('m', 10), ('f', 0), ('f', 0)])","([0, 'ok', 'err'], [(0, 100)])"],["script(90, [('m', 30), ('m', 30), ('m', 30), ('f', 0), ('f', 60), ('f', 30), ('m', 90)])","([0, 30, 60, 'ok', 'ok', 'ok', 0], [])"],["script(10, [('f', 5)])","(['err'], [(0, 10)])"],["script(100, [('m', 40), ('m', 20), ('m', 40), ('f', 0), ('f', 60), ('m', 50)])","([0, 40, 60, 'ok', 'ok', None], [(0, 40), (60, 40)])"]],
h:["Keep the free blocks sorted by address and a dict of allocated blocks (start → size)."],
sol:R`class Heap:
    def __init__(self, size):
        self.holes = [(0, size)]
        self.used = {}

    def malloc(self, n):
        for i, (s, sz) in enumerate(self.holes):
            if sz >= n:
                if sz == n:
                    self.holes.pop(i)
                else:
                    self.holes[i] = (s + n, sz - n)
                self.used[s] = n
                return s
        return None

    def free(self, p):
        if p not in self.used:
            raise ValueError("invalid free")
        self.holes.append((p, self.used.pop(p)))
        self.holes.sort()
        merged = []
        for s, sz in self.holes:
            if merged and merged[-1][0] + merged[-1][1] == s:
                merged[-1] = (merged[-1][0], merged[-1][1] + sz)
            else:
                merged.append((s, sz))
        self.holes = merged

    def free_blocks(self):
        return list(self.holes)`,
why:`This is what <code>malloc</code>/<code>free</code> do underneath: a free list, splitting on allocation, coalescing on free. The last test shows fragmentation: 80 bytes are free but no single block can hold 50.`,
w:["Keep a byte array of used flags and scan for runs.","Sorted free list + allocated map; split on malloc, coalesce on free.",["first block with size ≥ n; shrink or remove it","record used[start] = n","free: pop from used (else ValueError), insert, sort, merge neighbours"],"Forgetting to merge, so freeing three adjacent blocks still can't satisfy one large request."]});

P({id:"nb10",tp:"pyl",c:"lang.gc",t:"Count the references",d:"E",pr:1,
p:`<code>refs</code> maps each object to the list of objects it references (the same target may appear more than once). <code>roots</code> lists the variables' references to objects. Return each object's reference count: the number of references to it from objects (including itself), plus one for every entry in <code>roots</code> that refers to it.`,
sig:"refcounts(refs, roots)",st:R`def refcounts(refs, roots):
    pass`,
T:[["refcounts({'a': ['b'], 'b': []}, ['a'])","{'a': 1, 'b': 1}"],["refcounts({'a': ['b', 'b'], 'b': []}, [])","{'a': 0, 'b': 2}"],["refcounts({'x': ['x']}, [])","{'x': 1}"],["refcounts({}, [])","{}"],["refcounts({'a': [], 'b': ['a']}, ['a', 'a'])","{'a': 3, 'b': 0}"]],
h:["Start every object at 0, then add one per reference."],
sol:R`def refcounts(refs, roots):
    count = {o: 0 for o in refs}
    for targets in refs.values():
        for t in targets:
            count[t] += 1
    for r in roots:
        count[r] += 1
    return count`,
why:`CPython keeps exactly this counter in every object. Objects at 0 are freed immediately; objects kept above 0 only by each other (or themselves) are the cycles the separate cycle collector handles.`,
w:["Count only the roots.","Every reference adds one, from objects and from variables alike.",["init all to 0","+1 per target in every list","+1 per root"],"Counting a target once per object even when it appears twice in the list."]});

P({id:"nb11",tp:"pyl",c:"lang.gc",t:"A copying collector (Cheney's algorithm)",d:"H",pr:2,
p:`The heap is a list: <code>heap[i]</code> is the list of addresses object <code>i</code> references. A copying collector moves every reachable object into a fresh heap, in breadth-first order: first the roots in order (each object once), then, scanning the copied objects in order, each one's references in order. Write <code>copy_collect(heap, roots)</code> returning <code>(new_heap, new_roots)</code>, where object addresses are their positions in the new heap and every reference is rewritten to the new address. Garbage simply isn't copied.`,
sig:"copy_collect(heap, roots)",st:R`def copy_collect(heap, roots):
    pass`,
cons:["Up to 10⁵ objects","References are valid addresses"],
T:[["copy_collect([[1], [], [0]], [0])","([[1], []], [0])"],["copy_collect([[], [0], [3], [2]], [3])","([[1], [0]], [0])"],["copy_collect([[]], [])","([], [])"],["copy_collect([[1, 2], [2], [0]], [2, 2])","([[1], [2, 0], [0]], [0, 0])"],["copy_collect([[0]], [0])","([[0]], [0])"]],
h:["Keep a forwarding map old → new address, and use the copied list itself as the BFS queue."],
sol:R`def copy_collect(heap, roots):
    fwd, order = {}, []

    def copy(a):
        if a not in fwd:
            fwd[a] = len(order)
            order.append(a)
        return fwd[a]

    new_roots = [copy(r) for r in roots]
    scan = 0
    while scan < len(order):
        for c in heap[order[scan]]:
            copy(c)
        scan += 1
    new_heap = [[fwd[c] for c in heap[a]] for a in order]
    return new_heap, new_roots`,
why:`Cheney's algorithm needs no mark bits and no recursion: the to-space is the queue. Its cost is proportional to live data only, which is why young generations (mostly garbage) are collected by copying.`,
w:["Mark live objects, then compact by sliding.","Forwarding map + BFS over the copied objects; rewrite references at the end.",["copy(a): assign the next address once","copy roots in order","scan copied objects, copying children","rewrite references through fwd"],"Rewriting references before every object has its new address."]});

P({id:"nb12",tp:"pyl",c:"lang.c",t:"Follow a chain of pointers",d:"E",pr:1,
p:`Memory is a dict from address to value. Write <code>deref(mem, p, k)</code> that dereferences the pointer <code>p</code> <code>k</code> times (like <code>*p</code>, <code>**p</code>, …) and returns the result. Raise <code>ValueError("null pointer")</code> if you need to dereference address 0, and <code>ValueError("bad address")</code> if the address isn't in memory. With <code>k = 0</code> return <code>p</code> itself.`,
sig:"deref(mem, p, k)",st:R`def deref(mem, p, k):
    pass`,
setup:R`def err(f):
    try:
        f()
    except ValueError as e:
        return str(e)
    return "no error"`,
T:[["deref({100: 200, 200: 300, 300: 42}, 100, 3)","42"],["deref({100: 200}, 100, 1)","200"],["deref({}, 7, 0)","7"],["err(lambda: deref({100: 0}, 100, 2))","'null pointer'"],["err(lambda: deref({100: 5}, 100, 2))","'bad address'"]],
h:["Loop k times: check the address, then replace it with the value stored there."],
sol:R`def deref(mem, p, k):
    for _ in range(k):
        if p == 0:
            raise ValueError("null pointer")
        if p not in mem:
            raise ValueError("bad address")
        p = mem[p]
    return p`,
why:`Every <code>*</code> in C is a memory read at an address. Checking for null before each one is exactly what a careful C programmer (or a memory-safe language) does.`,
w:["Return mem[p] once.","Loop: check the address, then read through it.",["null check","membership check","p = mem[p]"],"Checking only the first address, not each one along the chain."]});

P({id:"nb13",tp:"pyl",c:"lang.c",t:"A memory-error detector",d:"H",pr:2,
p:`Write <code>check_trace(events)</code>, a tiny version of Valgrind or AddressSanitizer. Events: <code>("malloc", p, size)</code>, <code>("free", p)</code>, <code>("read", p, offset)</code> and <code>("write", p, offset)</code>, where <code>p</code> is a block's start address. Report errors in order, as strings with the event index <code>i</code>:<ul><li>freeing a block that was already freed: <code>"double free at i"</code>; freeing an address never allocated: <code>"invalid free at i"</code>;</li><li>reading or writing a freed block: <code>"use after free at i"</code>; an address never allocated: <code>"invalid access at i"</code>; an offset outside <code>0 … size-1</code>: <code>"overflow at i"</code>;</li><li>after the last event, for every block still allocated, in allocation order: <code>"leak: p (size bytes)"</code>.</li></ul>A later <code>malloc</code> may reuse a freed address, which makes it valid again.`,
sig:"check_trace(events)",st:R`def check_trace(events):
    pass`,
cons:["Up to 10⁵ events"],
T:[["check_trace([('malloc', 1, 8), ('write', 1, 0), ('free', 1)])","[]"],["check_trace([('malloc', 1, 8), ('write', 1, 8)])","['overflow at 1', 'leak: 1 (8 bytes)']"],["check_trace([('malloc', 1, 4), ('free', 1), ('read', 1, 0), ('free', 1)])","['use after free at 2', 'double free at 3']"],["check_trace([('free', 5), ('read', 9, 0)])","['invalid free at 0', 'invalid access at 1']"],["check_trace([('malloc', 2, 4), ('malloc', 1, 4), ('free', 2), ('malloc', 2, 16), ('write', 2, 10)])","['leak: 1 (4 bytes)', 'leak: 2 (16 bytes)']"],["check_trace([('malloc', 3, 2), ('read', 3, -1)])","['overflow at 1', 'leak: 3 (2 bytes)']"]],
h:["Keep two pieces of state: live blocks (start → size, in allocation order) and freed starts."],
sol:R`def check_trace(events):
    live, freed, errs = {}, set(), []
    for i, ev in enumerate(events):
        kind, p = ev[0], ev[1]
        if kind == "malloc":
            live.pop(p, None)
            live[p] = ev[2]
            freed.discard(p)
        elif kind == "free":
            if p in live:
                del live[p]
                freed.add(p)
            elif p in freed:
                errs.append(f"double free at {i}")
            else:
                errs.append(f"invalid free at {i}")
        else:
            off = ev[2]
            if p in live:
                if not 0 <= off < live[p]:
                    errs.append(f"overflow at {i}")
            elif p in freed:
                errs.append(f"use after free at {i}")
            else:
                errs.append(f"invalid access at {i}")
    for p, size in live.items():
        errs.append(f"leak: {p} ({size} bytes)")
    return errs`,
why:`These are the classic C memory bugs, and tools like ASan find them the same way: shadow state for every allocation, checked on each access, with a leak report at exit.`,
w:["Only check offsets.","Track each block as live (with size) or freed; classify every free and access.",["malloc: live[p] = size, clear freed","free: live → freed, else double/invalid","access: bounds / freed / unknown","leaks: remaining live blocks"],"Treating a reused address as still freed after a new malloc."]});

P({id:"nb14",tp:"pyl",c:"lang.go",t:"A round-robin scheduler for pretend goroutines",d:"E",pr:1,
p:`Model goroutines as Python generators. Write <code>run_round_robin(tasks)</code>: repeatedly take the first task, run it one step (<code>next</code>), record the value it yields and put it at the back of the queue; a finished task (<code>StopIteration</code>) is dropped. Return all yielded values in the order they were produced.`,
sig:"run_round_robin(tasks)",st:R`def run_round_robin(tasks):
    pass`,
setup:R`def counter(name, n):
    for i in range(n):
        yield f"{name}{i}"`,
T:[["run_round_robin([counter('a', 2), counter('b', 3)])","['a0', 'b0', 'a1', 'b1', 'b2']"],["run_round_robin([])","[]"],["run_round_robin([counter('x', 0), counter('y', 1)])","['y0']"],["run_round_robin([counter('p', 1), counter('q', 1), counter('r', 2)])","['p0', 'q0', 'r0', 'r1']"]],
h:["Use a deque as the run queue."],
sol:R`from collections import deque

def run_round_robin(tasks):
    q, out = deque(tasks), []
    while q:
        t = q.popleft()
        try:
            out.append(next(t))
        except StopIteration:
            continue
        q.append(t)
    return out`,
why:`Cooperative scheduling with a run queue is the heart of goroutines, asyncio's event loop and green threads: tasks give up control at known points and the scheduler decides who runs next.`,
w:["Run each task to completion, one after another.","Run queue: one step each, back of the queue if not finished.",["popleft","next(t), record","append back, or drop on StopIteration"],"Running a whole task at once, which loses the interleaving."]});

P({id:"nb15",tp:"pyl",c:"lang.go",t:"Simulate a worker pool",d:"H",pr:2,
p:`A Go worker pool: <code>workers</code> goroutines take jobs from a channel in order. Job <code>j</code> takes <code>durations[j]</code> time units. Whenever a worker is free it takes the next job; if several workers are free at the same time, the one with the lowest id goes first (all start free at time 0). Write <code>worker_pool(durations, workers)</code> returning <code>(order, total)</code>: the job indexes sorted by finish time (ties by job index), and the time the last job finishes (0 if there are no jobs).`,
sig:"worker_pool(durations, workers)",st:R`def worker_pool(durations, workers):
    pass`,
cons:["0 ≤ len(durations) ≤ 10⁵","1 ≤ workers ≤ 1000","Durations are positive ints"],
T:[["worker_pool([3, 1, 2], 2)","([1, 0, 2], 3)"],["worker_pool([5], 3)","([0], 5)"],["worker_pool([], 2)","([], 0)"],["worker_pool([2, 2, 2, 2], 2)","([0, 1, 2, 3], 4)"],["worker_pool([4, 1, 1, 1], 2)","([1, 2, 3, 0], 4)"],["worker_pool([1, 1, 1], 1)","([0, 1, 2], 3)"]],
h:["A min-heap of (time the worker is free, worker id) gives you the next worker."],
sol:R`import heapq

def worker_pool(durations, workers):
    free = [(0, w) for w in range(workers)]
    heapq.heapify(free)
    done = []
    for j, d in enumerate(durations):
        t, w = heapq.heappop(free)
        heapq.heappush(free, (t + d, w))
        done.append((t + d, j))
    done.sort()
    return [j for _, j in done], max((t for t, _ in done), default=0)`,
why:`A worker pool bounds concurrency: n workers share a queue of jobs. The heap-based simulation is the same model you'd use to answer "how long will this batch take with 8 workers?" in a design interview.`,
w:["Split the jobs evenly between workers up front.","Event simulation: the earliest-free worker takes the next job.",["heap of (free_time, id)","pop, schedule, push back","record (finish, job); sort"],"Assigning jobs round-robin, which ignores that some workers finish early."]});

P({id:"nb16",tp:"pyl",c:"lang.rust",t:"Find the first illegal borrow",d:"E",pr:1,
p:`Events on one Rust value: <code>("take", "&amp;")</code> or <code>("take", "&amp;mut")</code> starts a borrow, and <code>("drop", "&amp;")</code> or <code>("drop", "&amp;mut")</code> ends one borrow of that kind. Return the index of the first <code>take</code> that breaks the rule "any number of shared borrows, or exactly one mutable borrow", or -1 if none does. Drops always match an active borrow.`,
sig:"first_bad_borrow(events)",st:R`def first_bad_borrow(events):
    pass`,
T:[["first_bad_borrow([('take', '&'), ('take', '&'), ('drop', '&'), ('drop', '&'), ('take', '&mut')])","-1"],["first_bad_borrow([('take', '&'), ('take', '&mut')])","1"],["first_bad_borrow([('take', '&mut'), ('take', '&')])","1"],["first_bad_borrow([('take', '&mut'), ('drop', '&mut'), ('take', '&mut'), ('take', '&mut')])","3"],["first_bad_borrow([])","-1"]],
h:["Count active shared and mutable borrows."],
sol:R`def first_bad_borrow(events):
    shared = mut = 0
    for i, (op, kind) in enumerate(events):
        if op == "take":
            if kind == "&" and mut:
                return i
            if kind == "&mut" and (shared or mut):
                return i
            if kind == "&":
                shared += 1
            else:
                mut += 1
        elif kind == "&":
            shared -= 1
        else:
            mut -= 1
    return -1`,
why:`"Many readers or one writer" is a reader-writer lock enforced at compile time. Because Rust checks it statically, data races become compile errors instead of rare production bugs.`,
w:["Reject any second borrow.","Count active borrows by kind; check the rule before each take.",["shared take: needs mut == 0","mut take: needs shared == 0 and mut == 0","drops decrement"],"Forgetting that a mutable borrow also blocks a second mutable borrow."]});

P({id:"nb17",tp:"pyl",c:"lang.wasm",t:"WebAssembly's signed division and remainder",d:"E",pr:1,
p:`Write <code>i32_div_s(a, b)</code> and <code>i32_rem_s(a, b)</code> for signed 32-bit ints, as WebAssembly defines them: division truncates toward zero, and the remainder takes the sign of the dividend (<code>a</code>). Dividing by zero traps: raise <code>ZeroDivisionError("integer divide by zero")</code> in both. <code>i32_div_s(-2**31, -1)</code> would overflow, so it traps with <code>OverflowError("integer overflow")</code>; the remainder of that pair is 0.`,
sig:"i32_div_s(a, b) / i32_rem_s(a, b)",st:R`def i32_div_s(a, b):
    pass

def i32_rem_s(a, b):
    pass`,
setup:R`def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "no error"`,
cons:["-2³¹ ≤ a, b < 2³¹"],
T:[["i32_div_s(7, 2)","3"],["i32_div_s(-7, 2)","-3"],["i32_rem_s(-7, 2)","-1"],["i32_rem_s(7, -2)","1"],["err(lambda: i32_div_s(1, 0))","'ZeroDivisionError'"],["err(lambda: i32_div_s(-2**31, -1))","'OverflowError'"],["i32_rem_s(-2**31, -1)","0"]],
h:["Python's // floors; work with absolute values and fix the sign."],
sol:R`def i32_div_s(a, b):
    if b == 0:
        raise ZeroDivisionError("integer divide by zero")
    if a == -2**31 and b == -1:
        raise OverflowError("integer overflow")
    q = abs(a) // abs(b)
    return q if (a < 0) == (b < 0) else -q

def i32_rem_s(a, b):
    if b == 0:
        raise ZeroDivisionError("integer divide by zero")
    r = abs(a) % abs(b)
    return r if a >= 0 else -r`,
why:`Fixed-width integer semantics differ from Python's: truncating division, traps on division by zero, and one overflowing case. Interpreters and compilers targeting Wasm must get these exactly right.`,
w:["Use Python's // and %.","Trap cases first, then compute on absolute values and restore the sign.",["b == 0 → trap","MIN / −1 → overflow trap","quotient sign: negative if signs differ","remainder sign: the dividend's"],"Using //, which gives -4 for -7 // 2 instead of -3."]});

P({id:"nb18",tp:"pyl",c:"lang.wasm",t:"WebAssembly control flow: block, loop and br_if",d:"H",pr:2,
p:`Write <code>run_wasm(code, args)</code> for a Wasm-style stack machine with structured control flow. Instructions: <code>("i32.const", n)</code>, <code>("local.get", i)</code>, <code>("local.set", i)</code>, <code>("i32.add",)</code>, <code>("i32.sub",)</code>, <code>("i32.mul",)</code>, <code>("i32.lt_s",)</code> (push 1 if a &lt; b else 0), <code>("i32.eqz",)</code> (push 1 if the popped value is 0, else 0), <code>("block",)</code>, <code>("loop",)</code>, <code>("end",)</code>, <code>("br", n)</code> and <code>("br_if", n)</code> (pop; branch if non-zero). A branch with depth <code>n</code> targets the n-th enclosing block or loop (0 = innermost): branching to a <code>block</code> continues after its matching <code>end</code>; branching to a <code>loop</code> continues at the loop's first instruction. Locals start as <code>args</code> padded with zeros to 4 slots. Arithmetic wraps to signed 32 bits. Raise <code>RuntimeError</code> after 10,000 instructions. Return the top of the stack at the end, or <code>None</code>. A loop doesn't repeat by itself: at its <code>end</code>, the program just goes on. A branch leaves the stack as it is, except that <code>br_if</code> pops its condition. (Real WebAssembly also drops what the block had pushed.)`,
sig:"run_wasm(code, args)",st:R`def run_wasm(code, args):
    pass`,
setup:R`def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "no error"

SUM_TO_N = [("block",), ("loop",),
            ("local.get", 0), ("i32.eqz",), ("br_if", 1),
            ("local.get", 1), ("local.get", 0), ("i32.add",), ("local.set", 1),
            ("local.get", 0), ("i32.const", 1), ("i32.sub",), ("local.set", 0),
            ("br", 0), ("end",), ("end",), ("local.get", 1)]`,
cons:["Programs have at most 1,000 instructions and are well nested"],
T:[["run_wasm(SUM_TO_N, [5])","15"],["run_wasm(SUM_TO_N, [0])","0"],["run_wasm([('block',), ('i32.const', 1), ('br', 0), ('i32.const', 2), ('end',)], [])","1"],["run_wasm([('i32.const', 2**30), ('i32.const', 4), ('i32.mul',)], [])","0"],["run_wasm([('local.get', 0), ('local.get', 1), ('i32.lt_s',)], [3, 5])","1"],["err(lambda: run_wasm([('loop',), ('br', 0), ('end',)], []))","'RuntimeError'"],["run_wasm([], [])","None"]],
h:["Pre-compute the matching end of every block and loop, and keep a stack of active labels."],
sol:R`def run_wasm(code, args):
    def wrap(x):
        return (x + 2**31) % 2**32 - 2**31

    match, opens = {}, []
    for i, ins in enumerate(code):
        if ins[0] in ("block", "loop"):
            opens.append(i)
        elif ins[0] == "end":
            match[opens.pop()] = i
    locals_ = list(args) + [0] * max(0, 4 - len(args))
    stack, ctrl, pc, steps = [], [], 0, 0
    while pc < len(code):
        steps += 1
        if steps > 10000:
            raise RuntimeError("step limit")
        ins = code[pc]
        op = ins[0]
        pc += 1
        if op == "i32.const":
            stack.append(wrap(ins[1]))
        elif op == "local.get":
            stack.append(locals_[ins[1]])
        elif op == "local.set":
            locals_[ins[1]] = stack.pop()
        elif op in ("i32.add", "i32.sub", "i32.mul", "i32.lt_s"):
            b, a = stack.pop(), stack.pop()
            r = a + b if op == "i32.add" else a - b if op == "i32.sub" else a * b if op == "i32.mul" else int(a < b)
            stack.append(wrap(r))
        elif op == "i32.eqz":
            stack.append(int(stack.pop() == 0))
        elif op in ("block", "loop"):
            ctrl.append((op, pc - 1, match[pc - 1]))
        elif op == "end":
            ctrl.pop()
        elif op in ("br", "br_if"):
            if op == "br_if" and stack.pop() == 0:
                continue
            kind, start, end = ctrl[-1 - ins[1]]
            if kind == "loop":
                del ctrl[len(ctrl) - ins[1]:]
                pc = start + 1
            else:
                del ctrl[len(ctrl) - 1 - ins[1]:]
                pc = end + 1
    return stack[-1] if stack else None`,
why:`Structured control flow is what lets browsers validate and compile Wasm in a single fast pass: every branch target is known from the nesting, so there are no arbitrary gotos to analyse.`,
w:["Treat br as a jump to a fixed index.","Match blocks to ends first; keep a label stack; block branches go to the end, loop branches to the start.",["match block/loop → end with a stack","push labels on block/loop, pop on end","br n: label n from the top","loop: keep its label, pc = start + 1; block: drop it, pc = end + 1"],"Popping the loop's own label on a branch back to it, so the next end pops the wrong label."]});

P({id:"nb19",tp:"pyl",c:"lang.jvm",t:"Which HashMap bucket does a key land in?",d:"M",pr:1,
p:`Java's <code>HashMap</code> puts a key in a bucket like this: take <code>key.hashCode()</code> (for strings, <code>h = 31 * h + char</code> with 32-bit signed wrap-around), view it as an unsigned 32-bit number, XOR in its own top 16 bits (<code>h ^ (h &gt;&gt;&gt; 16)</code>), then keep the low bits: <code>index = h &amp; (n - 1)</code> for a table of <code>n</code> buckets (a power of 2). Write <code>java_bucket(s, n)</code>, and <code>buckets(keys, n)</code> returning a dict from bucket index to the list of keys in it, in insertion order (only non-empty buckets).`,
sig:"java_bucket(s, n) / buckets(keys, n)",st:R`def java_bucket(s, n):
    pass

def buckets(keys, n):
    pass`,
cons:["n is a power of 2, 1 ≤ n ≤ 2³⁰","Strings up to 1,000 characters"],
T:[["java_bucket('a', 16)","1"],["java_bucket('Aa', 16) == java_bucket('BB', 16)","True"],["java_bucket('hello', 16)","11"],["java_bucket('polygenelubricants', 64)","0"],["buckets(['Aa', 'BB', 'a'], 16)","{0: ['Aa', 'BB'], 1: ['a']}"],["buckets([], 8)","{}"]],
h:["Mask the string hash to 32 bits as you go; then spread and mask with n − 1."],
sol:R`def java_bucket(s, n):
    h = 0
    for c in s:
        h = (31 * h + ord(c)) & 0xFFFFFFFF
    h ^= h >> 16
    return h & (n - 1)

def buckets(keys, n):
    out = {}
    for k in keys:
        out.setdefault(java_bucket(k, n), []).append(k)
    return out`,
why:`This is exactly how Java finds a key: hash, spread, mask. Keys with equal hashes (like "Aa" and "BB") share a bucket and are told apart by equals, which is why both methods must agree.`,
w:["Use Python's hash() and % n.","Java's string hash with 32-bit wrap, spread the top bits down, mask with n − 1.",["31 * h + ord(c), masked to 32 bits","h ^= h >> 16","h & (n - 1)","group with setdefault"],"Using the signed value with Python's >>, which sign-extends negative hashes."]});

// ---------- constraints for the lessons' older problems ----------
PX("lg1",{cons:["1 ≤ len(tokens) ≤ 10⁴","The expression is valid; no division by zero"]});
PX("zp12",{cons:["Up to 1,000 lines","Values fit in Python ints"]});
PX("lg2",{cons:["len(src) ≤ 10⁴"]});
PX("lg3",{cons:["len(s) ≤ 10⁴","The expression is valid; no division by zero"]});
PX("lk9",{cons:["1 ≤ len(s) ≤ 3 × 10⁵","The expression is valid"]});
PX("sk2",{cons:["1 ≤ len(tokens) ≤ 10⁴","The expression is valid; no division by zero"]});
PX("lg4",{cons:["Up to 100 fields"]});
PX("zp13",{cons:["Nesting up to 20 levels"]});
PX("zp14",{cons:["1 ≤ n ≤ 10"]});
PX("lg6",{cons:["Up to 10⁵ events"]});
PX("zp15",{cons:["1 ≤ size ≤ 10⁹","align is a power of 2"]});
PX("lg7",{cons:["Up to 10⁵ objects"]});
PX("zp16",{cons:["Up to 10⁴ objects"]});
PX("zp17",{cons:["Strings are ASCII and properly terminated","Copies fit in memory"]});
PX("lg9",{cons:["0 ≤ len(jobs) ≤ 10⁵","1 ≤ workers ≤ 1000"]});
PX("zp18",{cons:["0 ≤ cap ≤ 10⁴"]});
PX("lg10",{cons:["Up to 10⁵ operations"]});
PX("zp20",{cons:["Programs have at most 10⁴ instructions and are valid"]});
PX("zp21",{cons:["0 ≤ n < 2⁶⁴"]});
PX("zp22",{cons:["len(s) ≤ 10⁴"]});
PX("zp23",{cons:["Up to 1,000 tokens; the expression is valid"]});
}
