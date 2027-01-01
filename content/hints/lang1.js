// ==== lang.interpreter ====
HZ("xb1",
"A compiler translates once; a virtual machine runs the result. On a stack machine, an operator pops its two operands and pushes the result. A dict can remember work already done.",
"Compiling a number token needs a conversion from text. When running, the first value popped is the right-hand operand, so pass the operands to the operation in the order (left, right). <code>run_source</code> should only compile when the source isn't remembered yet.",
"Blanks, in order: the int conversion, the stack method that removes the top item, the left operand then the right operand, and the name of the cache dict.");
HZ("nb1",
"A JIT decides what is \"hot\" by counting how often code runs. A dict maps each name to its count so far.",
"Walk the calls in order, adding one to the name's count. A function is compiled at the exact moment its count reaches the threshold, so test for equality: that happens once per function.",
"For each call: increment <code>count[name]</code>; if it now equals <code>threshold</code>, append the name to the result. Return the result list.");
HZ("lg1",
"In reverse Polish notation each operator comes after its two operands, so a stack evaluates it in one pass. Python's <code>int(a / b)</code> truncates toward zero, while <code>a // b</code> floors.",
"Numbers go on the stack. An operator pops two values: the first popped is the right operand, the second the left. It pushes the result, so at the end one value remains.",
"Loop over tokens: if the token is one of + - * / (and has length 1, so \"-3\" counts as a number), pop <code>b</code> then <code>a</code> and push the result (use <code>int(a / b)</code> for division); otherwise push <code>int(token)</code>. Return the single value left.");
HZ("zp12",
"An interpreter needs an environment (a dict from names to values) and a way to evaluate expressions. Tokens split on spaces; a token is either a number, a name, or an operator.",
"Evaluate an expression by taking the first operand's value, then walking the rest in (operator, operand) pairs from left to right. A name looks up the environment and raises <code>NameError</code> if it's missing. <code>let</code> stores the value; <code>print</code> records it.",
"Write <code>val(tok)</code> (int if it's digits, possibly with a leading minus, else look up <code>env</code>), and <code>ev(tokens)</code> folding pairs from <code>tokens[1::2]</code> and <code>tokens[2::2]</code>. For each non-empty line: <code>let</code> → <code>env[t[1]] = ev(t[3:])</code>; <code>print</code> → append <code>ev(t[1:])</code>.");
HZ("nb2",
"A virtual machine is a loop: fetch the instruction at the program counter, execute it, move on. Jumps work by setting the program counter instead of adding one. Variables live in a dict; values in a stack.",
"Use <code>while pc &lt; len(code)</code>. Most instructions end with <code>pc += 1</code>; <code>JUMP</code> sets <code>pc</code> directly; <code>JUMP_IF_FALSE</code> pops and either jumps or steps. Count executed instructions and raise once the count passes the limit. For the binary operators, pop the right operand first.",
"State: <code>stack, env, out, pc, steps</code>. Loop: increment steps and check the limit, read <code>ins = code[pc]</code>, branch on <code>ins[0]</code> (PUSH/LOAD/STORE/arithmetic/LT/PRINT/HALT/JUMP/JUMP_IF_FALSE), update <code>pc</code>. Return <code>out</code>.");
// ==== lang.compiler ====
HZ("xb2",
"Constant folding is a recursive walk over the tree: simplify the children, then see whether the node itself has become constant. Stack code is postfix: both operands, then the operator.",
"<code>fold</code> looks at <code>n[1]</code> and <code>n[2]</code> as they are, so a nested constant like <code>2 * 3</code> is never simplified. When both are numbers the operation must get (left, right). <code>emit</code> must push the left subtree first so <code>SUB</code> computes left − right.",
"Fold <code>n[1]</code> and <code>n[2]</code> recursively before the int check, call <code>OPS[op](a, b)</code>, and emit <code>emit(n[1]) + emit(n[2])</code> before the operator name.");
HZ("nb3",
"Semantic analysis checks meaning, such as whether every name is defined before it's used. It walks the program in order, keeping a table of what's been declared so far (a symbol table).",
"For each line, split it into the target and the expression tokens. Check every token that is a name (<code>str.isidentifier()</code>) against the defined set, and only afterwards add the target.",
"Keep <code>defined</code> (a set) and <code>bad</code> (a list). For each line: <code>target, expr = line.split(\" = \")</code>; for each token in <code>expr.split()</code>, if it's an identifier not in <code>defined</code> and not already in <code>bad</code>, append it; then add <code>target</code> to <code>defined</code>.");
HZ("lg2",
"A lexer reads characters left to right and groups them into tokens. A number is a run of digits; a name starts with a letter or underscore and continues with letters, digits or underscores.",
"Use an index instead of a for loop, so you can consume several characters for one token. Look at the current character to decide which kind of token starts here, then advance past all of it.",
"While <code>i &lt; len(src)</code>: skip spaces; on a digit, move <code>j</code> forward over digits and append <code>int(src[i:j])</code>; on a letter or underscore, move over <code>isalnum()</code>/underscore and append the text; otherwise append the single character. Set <code>i = j</code> after each multi-character token.");
HZ("lk9",
"With only + and −, an expression is a sum of signed numbers. Brackets just change the sign applied to everything inside, and a stack can save the state outside a bracket while you work inside.",
"Keep a running total, the current sign and the number being read. On + or −, add <code>sign * num</code> to the total and set the new sign. On \"(\", push the total and sign so far and start fresh; on \")\", finish the inner total and combine it with what you pushed.",
"For each character: digit → <code>num = num * 10 + d</code>; + or − → <code>total += sign * num</code>, reset <code>num</code>, set <code>sign</code>; ( → push <code>(total, sign)</code>, reset both; ) → <code>total += sign * num</code>, pop <code>(t, s)</code>, <code>total = t + s * total</code>. Return <code>total + sign * num</code>.");
HZ("lg3",
"Precedence comes from the grammar: one function per level (expr for + and −, term for * and /, factor for numbers and parentheses), each calling the next tighter level. This is recursive descent.",
"Tokenize first, then share a position index among the parser functions. <code>expr</code> reads a term, then while the next token is + or − reads another term and combines; <code>term</code> does the same with factors; <code>factor</code> returns a number or parses a bracketed <code>expr</code>.",
"Build the token list (multi-digit numbers and symbols). Write <code>peek()</code> and <code>take()</code>. <code>factor</code>: take; if \"(\", parse <code>expr</code> and take the \")\". <code>term</code>: loop on * and / with <code>int(v / r)</code> for division. <code>expr</code>: loop on + and −. Return <code>expr()</code>.");
// ==== lang.typing ====
HZ("xb3",
"Strong typing refuses to mix types; weak typing converts silently. Python stores a function's hints in a dictionary on the function object and never checks them itself.",
"<code>strict_add</code> must raise when the types differ, so the comparison is the negated identity test. <code>loose_add</code> converts both operands to the same type before joining. <code>check_call</code> reads the hints dictionary and pairs each parameter name with the matching argument.",
"Blanks: <code>is not</code>, <code>str</code> twice, and <code>__annotations__</code>.");
HZ("nb4",
"Weak typing means the language picks a conversion for you. Python's <code>int()</code> and <code>float()</code> raise <code>ValueError</code> for text that isn't a number. <code>bool</code> is a subclass of <code>int</code>.",
"Handle the types in order: bool first (so True isn't treated as an ordinary int), then None, then numbers, then strings. For strings, strip, treat empty as 0, then attempt the two conversions.",
"<code>if isinstance(x, bool): return int(x)</code>; <code>if x is None: return 0</code>; numbers: return x; strings: <code>s = x.strip()</code>, return 0 if empty, then <code>try: return int(s)</code>, then <code>try: return float(s)</code>, else return None.");
HZ("lg4",
"<code>isinstance(v, t)</code> checks a value's type at run time. In Python <code>bool</code> is a subclass of <code>int</code>, so <code>isinstance(True, int)</code> is True; a type's name is <code>t.__name__</code>.",
"Go through the schema's fields. A missing field gives a \"missing\" error and nothing else for that field. A present field is wrong when it isn't an instance of the type, or when it's a bool but the schema wanted something other than bool.",
"For each <code>field, t</code> in the schema: if absent append <code>\"missing: \" + field</code>; else compute <code>ok = isinstance(v, t) and not (isinstance(v, bool) and t is not bool)</code> and append <code>f\"{field}: expected {t.__name__}\"</code> when not ok. Return the errors sorted.");
HZ("zp13",
"A type checker infers a container's type from its elements. Recursion handles nesting; a set of type strings removes duplicates, and sorting gives a stable order for the union.",
"Base cases: None gives \"None\", other scalars give <code>type(value).__name__</code> (bool is its own type name). Lists infer every element and join the distinct results with \" | \"; dicts do the same separately for keys and values. An empty collection gives \"Never\".",
"Write <code>union(types)</code>: sorted set joined with \" | \", or \"Never\" if empty. <code>infer</code>: None → \"None\"; list → <code>\"list[\" + union(infer(v) for v in value) + \"]\"</code>; dict → <code>\"dict[\" + union(keys) + \", \" + union(values) + \"]\"</code>; else the type name.");
HZ("nb5",
"A static checker computes the type of every expression from the types of its parts, using a table of declared variables, and reports problems without executing anything. Recursion follows the shape of the expression tree. Remember that <code>True</code> is also an <code>int</code> in Python.",
"Write <code>typeof(expr)</code>: literals give their type (check bool before int), variables look up the table, operators compute their operands' types and either return the result type or raise a custom exception carrying the message. Each statement is checked in a <code>try</code>, so one bad statement doesn't stop the others.",
"Loop over statements with their index: <code>let</code> checks for redeclaration and records the type; <code>set</code> checks the name is declared, computes the expression's type and compares; <code>print</code> just computes the type. Catch your exception and append <code>(i, message)</code>.");
// ==== lang.paradigms ====
HZ("xb4",
"A pure function's result depends only on its arguments, and it changes nothing outside itself: no mutating arguments, no globals. <code>filter</code> keeps the items for which the function returns True.",
"<code>discount</code> writes into the caller's list, so the caller sees changed prices (the double-discount bug). <code>cart_total</code> accumulates into a global, so each call adds to the last result. <code>expensive</code> keeps the cheap items instead of the expensive ones.",
"Return a list comprehension of rounded discounted prices; return <code>sum(prices)</code> without any global; keep items with <code>p &gt;= limit</code>.");
HZ("nb6",
"A pure function has no side effects: it must not mutate its arguments. In Python, <code>lst + [x]</code> and <code>{**d, k: v}</code> build new objects; <code>append</code>, <code>remove</code> and item assignment change objects in place.",
"Each function constructs its result from the input without touching it. For removal, find the index of the first match, then join the parts before and after it; if there's no match, still return a new list.",
"<code>return lst + [x]</code>; <code>return {**d, k: v}</code>; for remove: if <code>x in lst</code>, <code>i = lst.index(x)</code> and <code>return lst[:i] + lst[i + 1:]</code>, else <code>return list(lst)</code>.");
HZ("lg5",
"Functions are values: you can pass them around and return them. <code>functools.reduce(f, items, start)</code> folds a sequence into one value by applying <code>f(acc, item)</code> repeatedly.",
"Piping x through functions left to right is a fold where the accumulator is the current value and each step applies the next function to it. With no functions, the fold returns the start value unchanged.",
"Return <code>lambda x: reduce(lambda acc, f: f(acc), fns, x)</code>.");
HZ("zp14",
"Currying turns a function of n arguments into a chain of calls that collect arguments. A closure can remember the arguments collected so far; <code>*args</code> lets each call take any number.",
"Write an inner function that holds the arguments gathered so far. When it has at least n, call f with the first n; otherwise return a new function that, when called with more arguments, calls the inner function with the old and new arguments together. Never modify a shared list.",
"<code>def take(*have): if len(have) &gt;= n: return f(*have[:n])</code>; otherwise <code>return lambda *more: take(*have, *more)</code>. Return <code>take</code>.");
HZ("nb7",
"Immutable updates copy the path from the root to the change and reuse everything else (structural sharing), so an update costs O(depth) instead of copying the whole structure. A shallow copy (<code>dict(d)</code>, <code>list(l)</code>) makes a new container holding the same children.",
"Recursion: to set at <code>[k, *rest]</code>, make a shallow copy of the current container and replace its <code>k</code> entry with the result of setting <code>rest</code> inside the old child. The other entries stay the same objects automatically.",
"Base case: empty path returns <code>value</code>. Otherwise <code>k, rest = path[0], path[1:]</code>; for a list, <code>new = list(data)</code> and <code>new[k] = set_in(data[k], rest, value)</code>; for a dict, <code>new = dict(data)</code> and <code>new[k] = set_in(data.get(k, {}), rest, value)</code>. Return <code>new</code>.");
// ==== lang.memory ====
HZ("xb5",
"A recursive call pushes a frame on the limited call stack; a loop with your own list does the same bookkeeping on the heap, which can grow as large as memory allows. Pushing and popping at the end of a list is last-in, first-out.",
"For the sum, pop an item; if it's a list, push all its items so they'll be visited later; otherwise add it. For the depth, store each item together with its depth, so a list at depth d records d and its children get one more.",
"Blanks: <code>pop</code>, <code>extend</code>, <code>d</code>, <code>d + 1</code>.");
HZ("zp15",
"A bump (arena) allocator keeps one pointer to the next free byte and only moves it forward; freeing happens all at once with reset. Aligning an offset means rounding it up to the next multiple of <code>align</code>.",
"For each allocation, round the current top up to the alignment to get the block's start, check that start + n fits in the arena, then move the top to the end of the block.",
"<code>start = (self.top + align - 1) // align * align</code>; if <code>start + n &gt; self.size</code> return None; else set <code>self.top = start + n</code> and return <code>start</code>. <code>used()</code> returns <code>top</code>; <code>reset()</code> sets it to 0.");
HZ("nb8",
"Each call pushes a frame on the stack and each return pops the most recent one; stack memory in use is the sum of the active frames. Last in, first out.",
"Keep a list of the sizes of active frames and the current total. On a call, push the function's frame size and add it; on a return, pop and subtract. Track the maximum total.",
"<code>sizes, used, best = [], 0, 0</code>; for each event: if it starts with <code>\"call \"</code>, look up <code>frame_size[event[5:]]</code>, push it, add it, update <code>best</code>; otherwise <code>used -= sizes.pop()</code>. Return <code>best</code>.");
HZ("lg6",
"The call stack grows by one frame on each call and shrinks by one on each return, last in, first out. A return with nothing on the stack, or frames left at the end, means the trace is broken.",
"Simulate it with a list (or a counter): push on \"call\", pop on \"ret\", and track the largest size seen. Check for an empty stack before popping, and for a non-empty stack at the end.",
"For each event: if it starts with \"call \", push the name and update <code>best</code>; else if the stack is empty raise <code>ValueError(\"unbalanced\")</code>, otherwise pop. After the loop raise if the stack isn't empty; return <code>best</code>.");
HZ("nb9",
"An allocator tracks which byte ranges are free. First fit takes the lowest-address free block that's big enough and splits off the rest. Freeing returns a range, and adjacent free ranges must be merged (coalesced), or memory fragments into pieces too small to use.",
"Store free blocks as a sorted list of <code>(start, size)</code> and allocated blocks as a dict. <code>malloc</code> scans the list, shrinks or removes the chosen block and records the allocation. <code>free</code> looks the start up in the dict (missing → error), puts the block back in order, then merges any blocks where one ends exactly where the next starts.",
"<code>malloc</code>: for each <code>(s, sz)</code>, if <code>sz &gt;= n</code>: replace it with <code>(s + n, sz - n)</code> (or remove it if exactly used), set <code>used[s] = n</code>, return <code>s</code>. <code>free</code>: <code>n = used.pop(p)</code> (raise ValueError if absent), append <code>(p, n)</code>, sort, then rebuild the list merging neighbours with <code>start == prev_start + prev_size</code>.");
// ==== lang.gc ====
HZ("xb6",
"Mark-and-sweep has two phases: mark everything reachable by following references from the roots, then sweep (free) everything unmarked. A reference count is the total number of places pointing at an object.",
"After marking an object, its references must go on the to-do list too, or only the roots get marked. The freed list must hold the objects outside the marked set. In <code>refcounts</code>, setting the count to 1 for a root throws away the references from other objects.",
"Add <code>todo.extend(heap[o])</code> after marking, use <code>if o not in marked</code> for <code>freed</code>, and use <code>count[r] += 1</code> for roots.");
HZ("nb10",
"Reference counting gives each object a counter of how many references point at it; the object is freed when it reaches 0. Both object-to-object references and variables (roots) count.",
"Make a dict with every object at 0. Each target in each object's list adds 1; each root adds 1. A self-reference counts too, which is why a self-cycle never reaches 0.",
"<code>count = {o: 0 for o in refs}</code>; for each list in <code>refs.values()</code>, for each target, <code>count[t] += 1</code>; for each root, <code>count[r] += 1</code>; return <code>count</code>.");
HZ("lg7",
"A tracing garbage collector keeps everything reachable from the roots by following references; everything else is garbage. That's a graph traversal (DFS or BFS) with a visited set.",
"Start from all the roots, visit each object once, and push the objects it references. After the traversal, the garbage is every object in the heap that wasn't visited.",
"<code>marked, stack = set(), list(roots)</code>; while the stack isn't empty, pop <code>o</code>, skip it if marked, else mark it and extend with <code>refs.get(o, [])</code>. Return <code>sorted(o for o in refs if o not in marked)</code>.");
HZ("zp16",
"Reference counting frees an object when its count reaches zero, and then decrements everything it pointed to, which can cascade. Objects in a cycle keep each other's counts above zero even when nothing else reaches them; reachability from the roots tells you which are truly dead.",
"First compute every count (one per root plus one per incoming reference). Remove the dropped variables' references. Then free objects at zero with a work list, decrementing their targets and adding any that hit zero. Finally find what's still reachable from the remaining roots: anything neither freed nor reachable has leaked.",
"Build <code>count</code>; subtract 1 for each dropped root; work list of zero-count objects; pop, mark freed, decrement targets, push those reaching 0. Then DFS from <code>roots - set(drop)</code>. Leaked = not freed and not reached. Return both lists sorted.");
HZ("nb11",
"A copying collector only touches live objects: it copies them to a new space and leaves the old space, garbage included, to be reused as a whole. A forwarding address records where an object went, so each is copied once and references can be rewritten.",
"Copying an object means giving it the next new address and recording it in the forwarding map (unless it's already there). Copy the roots first, then walk the copied objects in order with a scan index, copying each one's children: the list of copied objects is the queue.",
"<code>fwd = {}</code>, <code>order = []</code>; <code>copy(a)</code> assigns <code>fwd[a] = len(order)</code> and appends if new, and returns <code>fwd[a]</code>. <code>new_roots = [copy(r) for r in roots]</code>; then scan <code>order</code> with an index (it grows as you go), copying each child. Finally <code>new_heap = [[fwd[c] for c in heap[a]] for a in order]</code>.");
// ==== lang.c ====
HZ("xb7",
"A pointer is an address; an array is consecutive elements, so element i is i element-sizes after the start. A C string ends at the first zero byte.",
"<code>addr_of</code> scales the index by the element size. <code>load_i32</code> reads as many bytes as <code>store_i32</code> writes. <code>swap_i32</code> has already read both values, so it writes each into the other pointer. <code>c_strlen</code> counts until the terminator value.",
"Blanks: <code>i</code>, <code>4</code>, <code>b</code>, <code>a</code>, <code>0</code>.");
HZ("nb12",
"Dereferencing reads the value stored at an address. A pointer to a pointer holds an address whose content is another address. Address 0 is the null pointer: reading it is an error (a crash in C).",
"Repeat k times: before each read, check the current address for 0 and for not being in memory, then replace the current value with what's stored there.",
"<code>for _ in range(k)</code>: if <code>p == 0</code> raise <code>ValueError(\"null pointer\")</code>; if <code>p not in mem</code> raise <code>ValueError(\"bad address\")</code>; <code>p = mem[p]</code>. Return <code>p</code>.");
HZ("lg8",
"Python's <code>struct</code> module converts between values and C-style bytes using a format string. <code>&lt;</code> means little-endian with no padding; <code>H</code> is an unsigned 16-bit int, <code>i</code> a signed 32-bit int, <code>B</code> an unsigned byte.",
"The struct's fields, in order, map to one format character each, after the byte-order prefix. The same format string is used to pack and to unpack.",
"Use the format <code>\"&lt;HiB\"</code>: <code>pack</code> returns <code>struct.pack(fmt, id, temp, flags)</code> and <code>unpack</code> returns <code>struct.unpack(fmt, b)</code>.");
HZ("zp17",
"A C string is a run of bytes ending in a zero byte; its length isn't stored anywhere. A pointer is just an index into the memory array.",
"<code>strlen</code> counts bytes from the pointer until it meets a 0. <code>strcpy</code> copies byte by byte, including the terminating 0, then stops. Turning a C string into a Python string means slicing up to its length and decoding.",
"<code>c_strlen</code>: count n while <code>mem[p + n] != 0</code>. <code>c_strcpy</code>: loop i from 0, copy <code>mem[src + i]</code> to <code>mem[dst + i]</code>, and return <code>dst</code> right after copying a 0. <code>c_str</code>: <code>bytes(mem[p:p + c_strlen(mem, p)]).decode(\"ascii\")</code>.");
HZ("nb13",
"Memory checkers track every block's state: allocated (with its size), freed, or never seen. Each access is checked against that state, and blocks still allocated at the end are leaks. Python dicts keep insertion order, which gives \"allocation order\" for free.",
"On <code>malloc</code>, record the block as live and forget any freed mark for that address; to keep allocation order after reuse, delete and re-insert. On <code>free</code>, the block must be live; otherwise decide between double free (in the freed set) and invalid free. On access, check live (then the offset range), then freed, then unknown.",
"<code>live = {}</code>, <code>freed = set()</code>, <code>errs = []</code>. For each <code>(i, ev)</code>: malloc → <code>live.pop(p, None)</code>, <code>live[p] = size</code>, <code>freed.discard(p)</code>; free → if live, move it to freed, else append the right message; read/write → if live check <code>0 &lt;= off &lt; size</code>, elif freed → use after free, else invalid access. At the end append a leak message for each live block.");
// ==== lang.go ====
HZ("xb8",
"With errors as values, every caller checks <code>err</code> right after the call and either handles it or returns it, usually wrapped with context saying what it was doing.",
"<code>load_config</code> receives an error from <code>parse_port</code> and ignores it, so it builds an address out of <code>None</code>. The range check also lets 0 through, though valid ports start at 1.",
"In <code>load_config</code>, add <code>if err is not None: return None, \"load config: \" + err</code> before building the address. Change the range check to <code>1 &lt;= port &lt;= 65535</code>.");
HZ("lg9",
"Fan-out spreads jobs across several workers; fan-in merges their results back into one stream. Round-robin assignment sends job i to worker <code>i % workers</code>.",
"Build one queue per worker, put each job in its worker's queue, let each worker transform its own jobs, then collect everything into one list. Since workers finish in an unknown order, sort the merged results.",
"<code>queues = [[] for _ in range(workers)]</code>; append each job to <code>queues[i % workers]</code>; extend a results list with <code>x * x</code> for each job in each queue; return it sorted.");
HZ("nb14",
"Go's runtime multiplexes many goroutines onto a few threads by running each until it pauses, then switching. Generators pause at every <code>yield</code>, so a loop calling <code>next</code> on each in turn is a cooperative scheduler.",
"Keep a FIFO queue of tasks. Take one from the front, advance it one step; if it produced a value, record it and put the task at the back; if it raised <code>StopIteration</code>, it's finished, so drop it.",
"<code>q = deque(tasks)</code>; <code>while q</code>: <code>t = q.popleft()</code>; <code>try: out.append(next(t))</code> then <code>q.append(t)</code>; <code>except StopIteration: pass</code>. Return <code>out</code>.");
HZ("zp18",
"A buffered channel is a FIFO queue with a capacity. Sending to a full buffer blocks; receiving from an empty open channel blocks; receiving from an empty closed channel returns the zero value with ok = false; sending on a closed channel panics.",
"Model it with a <code>deque</code> and a closed flag. Without real blocking, return a marker (\"blocked\") where Go would wait. Check the closed state first when sending.",
"<code>send</code>: raise RuntimeError if closed; return \"blocked\" if <code>len(buf) &gt;= cap</code>; else append and return True. <code>recv</code>: if the buffer has items, <code>return buf.popleft(), True</code>; else <code>(None, False)</code> if closed, otherwise <code>(None, \"blocked\")</code>. <code>close</code> sets the flag.");
HZ("nb15",
"Simulating parallel workers is an event simulation: what matters is when each worker becomes free. A min-heap always gives the earliest free worker, and storing <code>(free_time, worker_id)</code> breaks ties by id automatically.",
"Jobs are taken in order. For each job, pop the earliest free worker; the job starts at that worker's free time and finishes after its duration; push the worker back with its new free time. Record <code>(finish, job)</code> for every job.",
"Heap of <code>(0, w)</code> for each worker. For <code>j, d</code>: <code>t, w = heappop(heap)</code>; <code>heappush(heap, (t + d, w))</code>; record <code>(t + d, j)</code>. Sort the records; <code>order</code> is their job indexes and <code>total</code> the largest finish time (0 if empty).");
