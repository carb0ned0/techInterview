// ==== lang.jvm ====
HZ("xb11",
"Java's int arithmetic wraps at 32 bits on every step. For a power-of-two table, <code>h &amp; (n - 1)</code> keeps the low bits, giving an index from 0 to n − 1. Objects that are equal must have equal hashes, or hash tables look in the wrong bucket.",
"The hash loop never wraps, so long strings grow past 32 bits and the final adjustment can't fix them. Masking with <code>n</code> keeps only one bit. Hashing by <code>id</code> gives two equal points different hashes, so the set keeps both.",
"Mask with <code>&amp; 0xFFFFFFFF</code> inside the loop, return <code>h &amp; (n - 1)</code>, and return <code>hash((self.x, self.y))</code>.");
HZ("zp22",
"Java's String.hashCode is a polynomial in 31 over the character codes, computed with 32-bit int arithmetic that wraps on overflow. Python ints never overflow, so you must wrap yourself.",
"Use Horner's rule (<code>h = 31 * h + code</code>) and keep h inside 32 bits after each step by masking with <code>0xFFFFFFFF</code>. At the end, convert the unsigned 32-bit value to signed.",
"<code>h = 0</code>; for each character <code>h = (31 * h + ord(c)) &amp; 0xFFFFFFFF</code>; return <code>h - 2**32</code> if <code>h &gt;= 2**31</code> else <code>h</code>.");
HZ("nb19",
"A hash table maps a hash to a bucket index. With a power-of-two table, <code>h &amp; (n - 1)</code> is the remainder by n using only the low bits. Java mixes the high bits in first so hashes that differ only in their upper bits don't all collide.",
"Compute the string hash with <code>&amp; 0xFFFFFFFF</code> after each step, which keeps it as the unsigned view of the 32-bit value (exactly what <code>&gt;&gt;&gt;</code> needs). Then XOR with itself shifted right by 16 and mask. <code>buckets</code> groups keys by that index.",
"<code>h = 0</code>; for each char <code>h = (31 * h + ord(c)) &amp; 0xFFFFFFFF</code>; <code>h ^= h &gt;&gt; 16</code>; return <code>h &amp; (n - 1)</code>. For <code>buckets</code>, <code>out.setdefault(java_bucket(k, n), []).append(k)</code> for each key.");
HZ("zp23",
"A stack machine runs postfix code: operands first, then the operator. The shunting-yard algorithm converts infix to postfix using an operator stack, popping operators of higher or equal precedence (for left associativity) before pushing a new one.",
"Numbers and variables go straight to the output as <code>iconst</code>/<code>iload</code>. An operator first pops operators from the stack while the top isn't \"(\" and has precedence ≥ its own, emitting each, then is pushed. \"(\" is pushed; \")\" pops and emits until the matching \"(\".",
"Precedence map <code>{+: 1, -: 1, *: 2, /: 2}</code> and an opcode map. Loop over <code>src.split()</code> applying the rules above; at the end, pop and emit everything left. Return the instruction list.");
// ==== lang.rust ====
HZ("xb9",
"Rust allows many shared borrows or exactly one mutable borrow. Errors are values tagged Ok or Err, and <code>?</code> returns the error immediately. A move transfers ownership, leaving the old name empty.",
"For <code>&amp;mut</code>, the list of active borrows must be empty; for <code>&amp;</code>, it must not contain a mutable borrow. In <code>mean_of</code>, return as soon as the tag says failure. On a move, remove the old owner from the set before adding the new one.",
"Blanks: <code>0</code>, <code>\"&amp;mut\"</code>, <code>\"Err\"</code>, <code>discard</code> (or <code>remove</code>).");
HZ("nb16",
"Rust's borrow rule: while a mutable borrow exists, no other borrow may; while shared borrows exist, no mutable borrow may. You only need to know how many of each kind are active.",
"Keep two counters. Before a shared take, there must be no mutable borrow; before a mutable take, both counters must be zero. Drops decrease the matching counter.",
"<code>shared = mut = 0</code>; for each <code>(i, (op, kind))</code>: if op is take, return i when <code>kind == \"&amp;\"</code> and <code>mut</code>, or when <code>kind == \"&amp;mut\"</code> and <code>shared or mut</code>; otherwise increase the counter. On drop decrease it. Return -1.");
HZ("zp19",
"A Result is either Ok(value) or Err(error). <code>map</code> transforms only an Ok's value; <code>and_then</code> chains a function that itself returns a Result; errors pass through both untouched.",
"Write two classes with the same methods. On Ok, <code>map(f)</code> wraps <code>f(value)</code> in a new Ok and <code>and_then(f)</code> returns <code>f(value)</code> directly; on Err, both return the Err itself. <code>unwrap_or</code> returns the value or the default.",
"Ok: <code>map</code> → <code>Ok(f(self.value))</code>, <code>and_then</code> → <code>f(self.value)</code>, <code>unwrap_or</code> → value, <code>is_ok</code> → True. Err: return <code>self</code> from map and and_then, return the default from <code>unwrap_or</code>, False from <code>is_ok</code>. Both need <code>__eq__</code> (same class and same payload) and <code>__repr__</code> using <code>!r</code>.");
HZ("lg10",
"In Rust a value has exactly one owner. A move transfers ownership, so the old name can't be used any more. Using or moving a name that owns nothing is an error.",
"Keep the set of names that currently own a value. <code>let</code> adds a name; <code>move</code> needs the source to own a value, then removes it and adds the destination; <code>use</code> needs the name to own a value.",
"Loop with indexes: <code>let</code> → add; <code>move</code> → if the source isn't in the set return i, else discard it and add the target; <code>use</code> → if not in the set return i. Return -1 at the end.");
// ==== lang.wasm ====
HZ("xb10",
"Wasm integers wrap modulo 2³² into the signed range. The sandbox is a bounds check: every access must lie completely inside the memory, whose size can change when it grows.",
"<code>i32</code> uses the bit width as the exponent. The check compares the end of the access with the memory's current length (not a fixed number, since memory can grow). Loading must decode with the same byte order used for storing. Growing adds that many pages.",
"Blanks: <code>32</code>, <code>len(self.data)</code>, <code>\"little\"</code>, <code>pages</code>.");
HZ("nb17",
"Python's <code>//</code> and <code>%</code> round toward negative infinity, but Wasm, C and Java truncate toward zero. The only i32 division that overflows is the most negative value divided by −1, whose answer 2³¹ doesn't fit.",
"Compute the quotient of the absolute values, then make it negative when exactly one operand is negative. For the remainder, take the absolute values' remainder and give it the dividend's sign. Check the trap cases first.",
"<code>div</code>: trap on <code>b == 0</code> and on <code>(-2**31, -1)</code>; <code>q = abs(a) // abs(b)</code>; return <code>q</code> if the signs match else <code>-q</code>. <code>rem</code>: trap on 0; <code>r = abs(a) % abs(b)</code>; return <code>r</code> if <code>a &gt;= 0</code> else <code>-r</code>.");
HZ("zp20",
"WebAssembly is a stack machine: constants and locals are pushed, arithmetic pops two values and pushes the result. i32 values wrap to the signed 32-bit range.",
"Keep a value stack and a locals list (the args padded to 4). For binary operators, pop the right operand first, compute, wrap and push. <code>local.set</code> pops into a slot; <code>local.get</code> pushes a slot's value.",
"<code>wrap(x) = (x + 2**31) % 2**32 - 2**31</code>. Loop over instructions and dispatch on <code>ins[0]</code>: const pushes <code>wrap(n)</code>; get/set move between the stack and locals; add/sub/mul pop <code>b</code>, <code>a</code> and push <code>wrap(a op b)</code>. Return <code>stack[-1]</code> or None.");
HZ("zp21",
"Unsigned LEB128 stores 7 bits of the number per byte, lowest group first; the high bit (0x80) of a byte is set when more bytes follow. <code>n &amp; 0x7F</code> takes the low 7 bits and <code>n &gt;&gt;= 7</code> drops them.",
"Encoding: repeatedly take the low 7 bits, shift them off, and emit the byte with the continuation bit if anything is left. Decoding: for each byte, add its low 7 bits shifted into place, and stop at the first byte without the continuation bit.",
"<code>leb_encode</code>: loop, <code>b = n &amp; 0x7F</code>, <code>n &gt;&gt;= 7</code>, append <code>b | 0x80</code> if n else append b and return the bytes. <code>leb_decode</code>: <code>value |= (b &amp; 0x7F) &lt;&lt; shift</code>, <code>shift += 7</code>, and return <code>(value, i + 1)</code> when <code>b &amp; 0x80</code> is 0; raise if the data ends first.");
HZ("nb18",
"Wasm has no arbitrary jumps: <code>block</code>, <code>loop</code> and <code>end</code> nest like brackets, and a branch names how many levels out it goes. A block's branch target is its end (like <code>break</code>); a loop's target is its start (like <code>continue</code>).",
"First match every <code>block</code>/<code>loop</code> with its <code>end</code> using a stack, as for brackets. While running, keep a control stack of the active labels (kind, start, end). For <code>br n</code>, pick the label n from the top: for a block, drop it and everything above, and continue after its end; for a loop, keep the loop label, drop those above it, and continue just after the <code>loop</code> instruction.",
"Helpers: <code>wrap(x)</code> for i32. Loop with a pc and a step counter. <code>block</code>/<code>loop</code> push <code>(kind, pc, match[pc])</code>; <code>end</code> pops. <code>br_if</code> pops a value and only branches if it's non-zero. Implement the branch with the rules above; everything else is ordinary stack arithmetic.");
