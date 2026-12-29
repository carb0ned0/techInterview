// Hardware, part 1 (binary, logic, transistors, chips, CPU, caches, memory, storage, GPUs, AI chips): exercises,
// new ladder problems and 3-level hints for the older problems.
{
// ---------- hw.binary ----------
P({id:"xf33",tp:"sys",c:"hw.binary",t:"Bases, bits and UTF-8 lengths (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>to_base(n, base)</code> writes a non-negative integer in any base from 2 to 16 (digits 0–9 then a–f) by repeatedly taking the remainder and dividing. <code>bits_needed(values)</code> returns the fewest bits that can give <code>values</code> different patterns (1 value needs 0 bits). <code>utf8_len(ch)</code> returns how many bytes UTF-8 uses for a character: code points below 0x80 take 1 byte, below 0x800 take 2, below 0x10000 take 3, the rest 4. Fill the blanks.`,
sig:"to_base(n, base) / bits_needed(values) / utf8_len(ch)",
st:R`DIGITS = "0123456789abcdef"

def to_base(n, base):
    if n == 0:
        return "0"
    out = ""
    while n > 0:
        out = DIGITS[n ___ base] + out
        n ___= base
    return out

def bits_needed(values):
    bits = 0
    while 2 ** bits ___ values:
        bits += 1
    return bits

def utf8_len(ch):
    cp = ord(ch)
    if cp < 0x80:
        return 1
    if cp < 0x800:
        return 2
    if cp < ___:
        return 3
    return 4`,
T:[["[to_base(255, 16), to_base(10, 2), to_base(0, 8), to_base(511, 8)]","['ff', '1010', '0', '777']"],["[bits_needed(v) for v in (1, 2, 256, 257, 1000000)]","[0, 1, 8, 9, 20]"],["[utf8_len(c) for c in 'Aé€\\U0001F600']","[1, 2, 3, 4]"]],
h:["The remainder is the last digit.","Divide without a fraction.","Keep doubling until you have enough patterns."],
hz:["Every base works the same way: the last digit is the remainder after dividing by the base, and the rest of the number is the quotient. n bits give 2ⁿ patterns. UTF-8 spends more bytes on bigger code points, keeping ASCII at one byte.","<code>to_base</code> needs the remainder operator and floor division. <code>bits_needed</code> grows <code>bits</code> while 2^bits is still too small. The last UTF-8 boundary is the end of the Basic Multilingual Plane.","Blanks: <code>%</code>, <code>//</code>, <code>&lt;</code>, <code>0x10000</code>."],
sol:R`DIGITS = "0123456789abcdef"

def to_base(n, base):
    if n == 0:
        return "0"
    out = ""
    while n > 0:
        out = DIGITS[n % base] + out
        n //= base
    return out

def bits_needed(values):
    bits = 0
    while 2 ** bits < values:
        bits += 1
    return bits

def utf8_len(ch):
    cp = ord(ch)
    if cp < 0x80:
        return 1
    if cp < 0x800:
        return 2
    if cp < 0x10000:
        return 3
    return 4`,
why:`A million values need 20 bits because 2²⁰ = 1,048,576 is the first power of two that's big enough; 257 values need 9 bits, not 8. The UTF-8 lengths explain why "héllo" is 6 bytes and why an emoji counts as 4 bytes (or as 2 "characters" in languages that use UTF-16).`,
w:["Use bin() or format() and count characters.","Remainder gives the digit, quotient continues; bits double the patterns; UTF-8 has fixed code point boundaries.",["digit = n % base, then n //= base","grow bits while 2**bits < values","UTF-8 boundaries 0x80, 0x800, 0x10000"],"Building the digits in the wrong order (appending instead of prepending)."]});

P({id:"nf48",tp:"sys",c:"hw.binary",t:"UTF-8 by hand: encode and decode",d:"M",pr:2,
p:`UTF-8 stores a code point in 1 to 4 bytes. Below 0x80: one byte <code>0xxxxxxx</code>. Below 0x800: <code>110xxxxx 10xxxxxx</code>. Below 0x10000: <code>1110xxxx 10xxxxxx 10xxxxxx</code>. Otherwise: <code>11110xxx</code> and three <code>10xxxxxx</code> bytes, the code point's bits filling the x's from the left. Write <code>utf8_encode(cp)</code> returning the list of byte values and <code>utf8_decode(data)</code> turning a list of bytes into a list of code points, raising <code>ValueError</code> for a byte that can't start a character, a missing or wrong continuation byte, or a truncated sequence. Don't use <code>str.encode</code> or <code>bytes.decode</code>.`,
sig:"utf8_encode(cp) / utf8_decode(data)",st:R`def utf8_encode(cp):
    pass

def utf8_decode(data):
    pass`,
setup:R`def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "no error"`,
cons:["0 ≤ cp ≤ 0x10FFFF, not a surrogate","0 ≤ len(data) ≤ 10⁵"],
T:[["[utf8_encode(ord(c)) for c in 'Aé€']","[[65], [195, 169], [226, 130, 172]]"],["utf8_encode(0x1F600)","[240, 159, 152, 128]"],["all(bytes(utf8_encode(cp)) == chr(cp).encode() for cp in (0, 0x7F, 0x80, 0x7FF, 0x800, 0xFFFF, 0x10000, 0x10FFFF))","True"],["utf8_decode([0x41, 0xF0, 0x9F, 0x98, 0x80])","[65, 128512]"],["utf8_decode(list('héllo €'.encode())) == [ord(c) for c in 'héllo €']","True"],["[err(lambda: utf8_decode([0x80])), err(lambda: utf8_decode([0xE2, 0x82])), err(lambda: utf8_decode([0xC3, 0x41]))]","['ValueError', 'ValueError', 'ValueError']"]],
h:["The lead byte's high bits say how many bytes follow."],
hz:["UTF-8 is self-synchronising: lead bytes start with 0, 110, 1110 or 11110, and continuation bytes always start with 10, so a decoder always knows where a character begins and can detect corruption. Plain ASCII is unchanged.","Encode: pick the length from the code point's range, put the top bits in the lead byte after its marker, and 6 bits in each continuation byte, highest first. Decode: read the lead byte's marker to get the length and its payload bits, then for each continuation byte check it starts with 10 and shift in 6 more bits.","3-byte example: <code>[0xE0 | cp &gt;&gt; 12, 0x80 | cp &gt;&gt; 6 &amp; 0x3F, 0x80 | cp &amp; 0x3F]</code>. Decode: <code>b &gt;&gt; 5 == 0b110</code> → 2 bytes with <code>b &amp; 0x1F</code>, and so on; then <code>cp = cp &lt;&lt; 6 | c &amp; 0x3F</code> for each continuation <code>c</code> with <code>c &gt;&gt; 6 == 0b10</code>."],
sol:R`def utf8_encode(cp):
    if cp < 0x80:
        return [cp]
    if cp < 0x800:
        return [0xC0 | cp >> 6, 0x80 | cp & 0x3F]
    if cp < 0x10000:
        return [0xE0 | cp >> 12, 0x80 | cp >> 6 & 0x3F, 0x80 | cp & 0x3F]
    return [0xF0 | cp >> 18, 0x80 | cp >> 12 & 0x3F, 0x80 | cp >> 6 & 0x3F, 0x80 | cp & 0x3F]

def utf8_decode(data):
    out, i = [], 0
    while i < len(data):
        b = data[i]
        if b < 0x80:
            n, cp = 1, b
        elif b >> 5 == 0b110:
            n, cp = 2, b & 0x1F
        elif b >> 4 == 0b1110:
            n, cp = 3, b & 0x0F
        elif b >> 3 == 0b11110:
            n, cp = 4, b & 0x07
        else:
            raise ValueError("bad lead byte at %d" % i)
        if i + n > len(data):
            raise ValueError("truncated sequence")
        for k in range(1, n):
            c = data[i + k]
            if c >> 6 != 0b10:
                raise ValueError("bad continuation byte at %d" % (i + k))
            cp = cp << 6 | c & 0x3F
        out.append(cp)
        i += n
    return out`,
why:`€ (U+20AC) becomes E2 82 AC: 1110 0010, 10 000010, 10 101100. The error cases are what you see as "�" replacement characters when text is decoded with the wrong encoding or cut in the middle of a character (for example by truncating a byte string to a length limit).`,
w:["Treat each byte as one character.","Length from the code point range (encode) or the lead byte's marker (decode); 6 payload bits per continuation byte.",["ranges 0x80, 0x800, 0x10000","lead markers 0, 110, 1110, 11110","continuation bytes 10xxxxxx","validate lead, continuation and length"],"Forgetting to mask with 0x3F, so higher bits leak into the continuation bytes."]});

P({id:"nf49",tp:"sys",c:"hw.binary",t:"Base64 by regrouping bits",d:"H",pr:2,
p:`Base64 turns bytes into text: every 3 bytes (24 bits) become 4 characters of 6 bits each from the alphabet A–Z, a–z, 0–9, +, /. A final group of 1 or 2 bytes is padded with zero bits and written as 2 or 3 characters followed by <code>==</code> or <code>=</code>. Write <code>b64encode(data)</code> returning a string, and <code>b64decode(s)</code> returning bytes, which must raise <code>ValueError</code> if the length isn't a multiple of 4, a character isn't in the alphabet, or padding appears anywhere but the end (at most two). Don't use the base64 or binascii modules.`,
sig:"b64encode(data) / b64decode(s)",st:R`def b64encode(data):
    pass

def b64decode(s):
    pass`,
setup:R`def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "no error"`,
cons:["0 ≤ len(data) ≤ 10⁶"],
T:[["[b64encode(b'Man'), b64encode(b'Ma'), b64encode(b'M'), b64encode(b'')]","['TWFu', 'TWE=', 'TQ==', '']"],["b64encode(b'hello world')","'aGVsbG8gd29ybGQ='"],["b64encode(bytes([251, 255]))","'+/8='"],["b64decode('aGVsbG8gd29ybGQ=')","b'hello world'"],["all(b64decode(b64encode(bytes(range(n)))) == bytes(range(n)) for n in range(20))","True"],["[err(lambda: b64decode('abc')), err(lambda: b64decode('ab$d')), err(lambda: b64decode('a=bc')), err(lambda: b64decode('a==='))]","['ValueError', 'ValueError', 'ValueError', 'ValueError']"]],
h:["Treat 3 bytes as one 24-bit integer and cut it into four 6-bit pieces."],
hz:["Base64 exists because many channels (email, JSON, URLs, HTTP headers) only carry text safely. It's pure bit regrouping: 8-bit units in, 6-bit units out, so output is 4/3 the size of the input plus padding.","Encode: for each 3-byte chunk, pad with zero bytes to 3, build a 24-bit int, take <code>(n &gt;&gt; s) &amp; 63</code> for s = 18, 12, 6, 0, and keep len(chunk) + 1 characters plus '=' padding. Decode: validate, strip padding, turn each character into 6 bits, and read whole bytes from the bit stream, dropping leftover padding bits.","Validation: <code>len(s) % 4 == 0</code>; <code>body = s.rstrip(\"=\")</code>; <code>len(s) - len(body) &lt;= 2</code>; every character of <code>body</code> in the alphabet. Then <code>bits = \"\".join(format(ALPHA.index(c), \"06b\") for c in body)</code> and bytes from each full 8-bit slice."],
sol:R`ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"

def b64encode(data):
    out = []
    for i in range(0, len(data), 3):
        chunk = data[i:i + 3]
        n = int.from_bytes(chunk + b"\0" * (3 - len(chunk)), "big")
        chars = [ALPHA[n >> s & 63] for s in (18, 12, 6, 0)]
        keep = len(chunk) + 1
        out.append("".join(chars[:keep]) + "=" * (4 - keep))
    return "".join(out)

def b64decode(s):
    if len(s) % 4:
        raise ValueError("length must be a multiple of 4")
    body = s.rstrip("=")
    if len(s) - len(body) > 2:
        raise ValueError("too much padding")
    if any(c not in ALPHA for c in body):
        raise ValueError("invalid character")
    bits = "".join(format(ALPHA.index(c), "06b") for c in body)
    usable = len(bits) // 8 * 8
    return bytes(int(bits[i:i + 8], 2) for i in range(0, usable, 8))`,
why:`"Man" is 01001101 01100001 01101110, regrouped as 010011 010110 000101 101110 = 19, 22, 5, 46 = T, W, F, u. The size cost (33% more) is why sending images inside JSON as base64 is wasteful, and why base64 is an encoding, not encryption: anyone can reverse it.`,
w:["Map each byte to one character.","24 bits = 3 bytes = 4 six-bit characters; pad the last group; validate before decoding.",["3 bytes → int → four 6-bit indexes","keep len(chunk) + 1 chars, pad with =","decode: validate length, padding, alphabet","6 bits per char, read whole bytes"],"Rejecting nothing on decode, or emitting an extra zero byte from the padding bits."]});

// ---------- hw.logic ----------
P({id:"xf34",tp:"sys",c:"hw.logic",t:"Fix the adder circuit",d:"E",pr:1,kind:"bug",
p:`Gates as Python functions on bits. <code>mux(sel, a, b)</code> outputs a when sel is 0 and b when sel is 1. A <b>half adder</b> gives (sum, carry) for two bits; a <b>full adder</b> chains two half adders and ORs their carries. <code>add(x, y, n, carry_in=0)</code> adds two n-bit numbers with a chain of full adders, returning (result, carry_out). <code>sub(x, y, n)</code> computes x − y modulo 2ⁿ the way hardware does: add x, the bitwise inverse of y, and a carry-in of 1 (two's complement). The code has three bugs. Find and fix them.`,
sig:"mux(sel, a, b) / half_adder(a, b) / full_adder(a, b, c) / add(x, y, n, carry_in=0) / sub(x, y, n)",
st:R`def mux(sel, a, b):
    return a if sel else b

def half_adder(a, b):
    return a | b, a & b

def full_adder(a, b, c):
    s1, c1 = half_adder(a, b)
    s, c2 = half_adder(s1, c)
    return s, c1 | c2

def add(x, y, n, carry_in=0):
    out, c = 0, carry_in
    for i in range(n):
        s, c = full_adder((x >> i) & 1, (y >> i) & 1, c)
        out |= s << i
    return out, c

def sub(x, y, n):
    inverted = ~y & ((1 << n) - 1)
    return add(x, inverted, n, carry_in=0)[0]`,
T:[["[mux(0, 'a', 'b'), mux(1, 'a', 'b')]","['a', 'b']"],["[half_adder(1, 1), half_adder(1, 0), half_adder(0, 0)]","[(0, 1), (1, 0), (0, 0)]"],["[add(5, 6, 4), add(9, 9, 4), add(15, 1, 4)]","[(11, 0), (2, 1), (0, 1)]"],["[sub(9, 4, 4), sub(4, 9, 4), sub(0, 1, 8)]","[5, 11, 255]"]],
h:["Which input does sel = 0 pick?","1 + 1 in one bit is 0, carry 1.","Inverting gives one less than the negative."],
hz:["A half adder's sum bit is 1 when exactly one input is 1 (XOR) and its carry is AND. Subtraction reuses the adder: −y in two's complement is (NOT y) + 1, and the +1 comes free as the carry into the lowest bit.","Check the mux's branch order, the operator for the half adder's sum, and the carry-in that <code>sub</code> passes.","Fix to <code>b if sel else a</code>, <code>a ^ b, a &amp; b</code>, and <code>carry_in=1</code>."],
sol:R`def mux(sel, a, b):
    return b if sel else a

def half_adder(a, b):
    return a ^ b, a & b

def full_adder(a, b, c):
    s1, c1 = half_adder(a, b)
    s, c2 = half_adder(s1, c)
    return s, c1 | c2

def add(x, y, n, carry_in=0):
    out, c = 0, carry_in
    for i in range(n):
        s, c = full_adder((x >> i) & 1, (y >> i) & 1, c)
        out |= s << i
    return out, c

def sub(x, y, n):
    inverted = ~y & ((1 << n) - 1)
    return add(x, inverted, n, carry_in=1)[0]`,
why:`4 − 9 in 4 bits gives 11, which is 1011: −5 in two's complement. The same adder computes signed and unsigned results; only the interpretation differs. That's why a CPU's ALU needs no separate subtractor, just inverters on one input and the carry-in.`,
w:["Build a separate subtraction circuit.","XOR for sum, AND for carry, chain full adders; subtract by adding the inverse with carry-in 1.",["mux: sel 0 → a","half adder: (a ^ b, a & b)","full adder: two half adders, OR the carries","sub: x + ~y + 1"],"Using OR for the sum bit, which makes 1 + 1 give sum 1."]});

P({id:"nf50",tp:"sys",c:"hw.logic",t:"Simulate a gate netlist and find its depth",d:"H",pr:2,
p:`A circuit is a list of gates <code>(output, op, inputs)</code> in <b>any</b> order, with ops AND, OR, XOR, NAND, NOR (two inputs) and NOT (one). Write <code>simulate(gates, inputs)</code> returning <code>(outputs, depth)</code>: a dict of every gate output's value (in the order the gates are listed) and the circuit's depth, the largest number of gates on any path from an input (which sets how fast the circuit can be clocked). Evaluate a gate only once all its inputs are known. If some gates can never be evaluated (a feedback loop, or a missing input), raise <code>ValueError</code>. An empty circuit has depth 0.`,
sig:"simulate(gates, inputs)",st:R`def simulate(gates, inputs):
    pass`,
setup:R`FA = [("cout", "OR", ["c1", "c2"]), ("s1", "XOR", ["a", "b"]), ("sum", "XOR", ["s1", "cin"]),
      ("c1", "AND", ["a", "b"]), ("c2", "AND", ["s1", "cin"])]

def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "no error"`,
cons:["0 ≤ len(gates) ≤ 10⁴","each output name is produced by one gate only"],
T:[["simulate(FA, {'a': 1, 'b': 1, 'cin': 1})","({'cout': 1, 's1': 0, 'sum': 1, 'c1': 1, 'c2': 0}, 3)"],["[(lambda o: (o['sum'], o['cout']))(simulate(FA, {'a': a, 'b': b, 'cin': c})[0]) for a in (0, 1) for b in (0, 1) for c in (0, 1)]","[(0, 0), (1, 0), (1, 0), (0, 1), (1, 0), (0, 1), (0, 1), (1, 1)]"],["simulate([('y', 'NOT', ['x'])], {'x': 0})","({'y': 1}, 1)"],["err(lambda: simulate([('q', 'NAND', ['s', 'qb']), ('qb', 'NAND', ['r', 'q'])], {'s': 1, 'r': 1}))","'ValueError'"],["err(lambda: simulate([('y', 'AND', ['a', 'z'])], {'a': 1}))","'ValueError'"],["simulate([], {'a': 1})","({}, 0)"]],
h:["Repeatedly evaluate every gate whose inputs are all known; if a round finds none, you're stuck."],
hz:["A combinational circuit is a directed acyclic graph of gates, evaluated in topological order. Its depth (the longest path) is the propagation delay that limits the clock. Feedback, like the two cross-coupled NANDs of an SR latch, makes it sequential: it can't be evaluated just from the inputs.","Keep a dict of known values (start with the inputs) and their depth (0 for inputs). Loop: find all pending gates whose inputs are known, evaluate them, set depth = 1 + the largest input depth. If a pass finds nothing while gates remain, raise. This is Kahn's algorithm in disguise.","<code>OPS = {\"AND\": lambda a, b: a &amp; b, ..., \"NOT\": lambda a: 1 - a}</code>. Loop while pending: <code>ready = [o for o, (op, ins) in pending.items() if all(i in value for i in ins)]</code>; none → <code>ValueError</code>. Return <code>{o: value[o] for o, _, _ in gates}</code> and the max depth over gate outputs."],
sol:R`OPS = {"AND": lambda a, b: a & b, "OR": lambda a, b: a | b, "XOR": lambda a, b: a ^ b,
       "NAND": lambda a, b: 1 - (a & b), "NOR": lambda a, b: 1 - (a | b), "NOT": lambda a: 1 - a}

def simulate(gates, inputs):
    value = dict(inputs)
    depth = {k: 0 for k in inputs}
    pending = {out: (op, ins) for out, op, ins in gates}
    while pending:
        ready = [o for o, (op, ins) in pending.items() if all(i in value for i in ins)]
        if not ready:
            raise ValueError("cannot evaluate: " + ", ".join(sorted(pending)))
        for o in ready:
            op, ins = pending.pop(o)
            value[o] = OPS[op](*[value[i] for i in ins])
            depth[o] = 1 + max(depth[i] for i in ins)
    outs = {o: value[o] for o, _, _ in gates}
    return outs, max((depth[o] for o, _, _ in gates), default=0)`,
why:`The full adder's depth is 3 (XOR → AND → OR on the carry path), and a ripple-carry adder chains that carry path n times, which is why wide adders use carry-lookahead to cut the depth to about log n. The SR latch test shows why memory needs feedback, and why simulating it needs time steps, not a single pass.`,
w:["Evaluate gates in the listed order.","Topological evaluation with depth = 1 + deepest input; no progress means a loop.",["values and depths start from the inputs","each pass: evaluate every ready gate","no ready gate while some remain → ValueError","depth = 1 + max input depth"],"Evaluating in list order, which reads c1 and c2 before they exist."]});

// ---------- hw.transistor ----------
P({id:"xf35",tp:"sys",c:"hw.transistor",t:"CMOS gates from switches (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`At the switch level, an nMOS transistor conducts when its gate is 1 and a pMOS when its gate is 0. A CMOS gate has a <b>pull-up</b> network of pMOS transistors connecting the output to 1, and a <b>pull-down</b> network of nMOS transistors connecting it to 0; exactly one must conduct (both: a short circuit; neither: a floating output). Transistors in <b>series</b> conduct only if all do; in <b>parallel</b>, if any does. A NAND has two pMOS in parallel above two nMOS in series; a NOR is the opposite. Fill the blanks.`,
sig:"nmos(g) / pmos(g) / series(*s) / parallel(*s) / drive(up, down) / inverter(a) / nand(a, b) / nor(a, b)",
st:R`def nmos(g):
    return g == 1

def pmos(g):
    return g == ___

def series(*s):
    return all(s)

def parallel(*s):
    return ___(s)

def drive(up, down):
    if up == down:
        raise ValueError("short circuit" if up else "floating output")
    return 1 if up else 0

def inverter(a):
    return drive(pmos(a), nmos(a))

def nand(a, b):
    return drive(parallel(pmos(a), pmos(b)), series(nmos(a), nmos(b)))

def nor(a, b):
    return drive(___(pmos(a), pmos(b)), ___(nmos(a), nmos(b)))`,
setup:R`def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__ + ": " + str(e)
    return "no error"`,
T:[["[inverter(0), inverter(1)]","[1, 0]"],["[nand(a, b) for a in (0, 1) for b in (0, 1)]","[1, 1, 1, 0]"],["[nor(a, b) for a in (0, 1) for b in (0, 1)]","[1, 0, 0, 0]"],["[err(lambda: drive(True, True)), err(lambda: drive(False, False))]","['ValueError: short circuit', 'ValueError: floating output']"]],
h:["pMOS is the complement of nMOS.","Parallel switches: any path is enough.","NOR pulls up only when both inputs are 0."],
hz:["CMOS uses complementary pairs: for every input pattern either the pull-up or the pull-down network conducts, never both, so (apart from leakage) current only flows while switching. That's why CMOS logic uses so little power when idle.","pMOS conducts on 0. Parallel means at least one conducts. A NOR's output is 1 only if both inputs are 0, so its pMOS must be in series and its nMOS in parallel: the dual of the NAND.","Blanks: <code>0</code>, <code>any</code>, <code>series</code>, <code>parallel</code>."],
sol:R`def nmos(g):
    return g == 1

def pmos(g):
    return g == 0

def series(*s):
    return all(s)

def parallel(*s):
    return any(s)

def drive(up, down):
    if up == down:
        raise ValueError("short circuit" if up else "floating output")
    return 1 if up else 0

def inverter(a):
    return drive(pmos(a), nmos(a))

def nand(a, b):
    return drive(parallel(pmos(a), pmos(b)), series(nmos(a), nmos(b)))

def nor(a, b):
    return drive(series(pmos(a), pmos(b)), parallel(nmos(a), nmos(b)))`,
why:`NAND and NOR need 4 transistors each, while AND and OR need 6 (a NAND or NOR plus an inverter), which is why NAND is the workhorse of chip design. Series pMOS transistors are slow (pMOS conducts worse than nMOS), so designers prefer NAND to NOR.`,
w:["Treat both transistor types the same.","Complementary networks: series in one, parallel in the other; exactly one conducts.",["nMOS on 1, pMOS on 0","series = all, parallel = any","NAND: pMOS parallel, nMOS series","NOR: pMOS series, nMOS parallel"],"Putting both NOR networks in parallel, which shorts the supply for mixed inputs."]});

P({id:"nf51",tp:"sys",c:"hw.transistor",t:"Dark silicon: cores and clock under a power cap",d:"H",pr:2,
p:`A chip has <code>n_cores</code> identical cores and a list of operating points <code>(ghz, volts)</code>. An active core draws <code>a_c · V² · f + leak</code> watts (f in GHz); idle cores are power-gated and draw nothing. With k active cores at f GHz, a program whose parallel fraction is p runs at <code>f / ((1 − p) + p / k)</code> (Amdahl's law times the clock). Write <code>best_config(n_cores, points, cap, p, a_c=1.0, leak=0.5)</code> returning <code>(k, ghz, throughput)</code> for the fastest configuration whose total power is at most <code>cap</code>, throughput rounded to 3 decimals; on ties prefer fewer cores, then a lower clock. Return <code>None</code> if nothing fits.`,
sig:"best_config(n_cores, points, cap, p, a_c=1.0, leak=0.5)",st:R`def best_config(n_cores, points, cap, p, a_c=1.0, leak=0.5):
    pass`,
setup:R`PTS = [(1.0, 0.7), (2.0, 0.9), (3.0, 1.1), (4.0, 1.3)]`,
cons:["1 ≤ n_cores ≤ 256","0 ≤ p ≤ 1","1 ≤ len(points) ≤ 20"],
T:[["best_config(8, PTS, 10, 0.0)","(1, 4.0, 4.0)"],["best_config(8, PTS, 10, 0.95)","(4, 2.0, 6.957)"],["best_config(8, PTS, 10, 0.5)","(1, 4.0, 4.0)"],["best_config(8, PTS, 40, 0.95)","(8, 3.0, 17.778)"],["best_config(8, PTS, 0.5, 0.9)","None"]],
h:["Try every (k, point) pair; compare by (throughput, −k, −ghz)."],
hz:["Since Dennard scaling ended, a chip can't run all its transistors at full speed within its power budget: some silicon must stay dark. Because power grows with V²·f and higher clocks need higher voltage, several slow cores often beat one fast core, but only for parallel work.","Loop over k from 1 to n_cores and every operating point. Skip configurations over the cap. Compute throughput with Amdahl's law. Keep the best under a key that prefers higher throughput, then fewer cores, then lower frequency.","<code>power = k * (a_c * volts ** 2 * ghz + leak)</code>; <code>perf = ghz / ((1 - p) + p / k)</code>; <code>key = (round(perf, 9), -k, -ghz)</code>; keep the max; return <code>(k, ghz, round(perf, 3))</code>."],
sol:R`def best_config(n_cores, points, cap, p, a_c=1.0, leak=0.5):
    best = None
    for k in range(1, n_cores + 1):
        for ghz, volts in points:
            power = k * (a_c * volts ** 2 * ghz + leak)
            if power > cap + 1e-9:
                continue
            perf = ghz / ((1 - p) + p / k)
            key = (round(perf, 9), -k, -ghz)
            if best is None or key > best[0]:
                best = (key, (k, ghz, round(perf, 3)))
    return best[1] if best else None`,
why:`Under a 10 W cap, serial code (p = 0) wants one core at 4 GHz, but 95%-parallel code is fastest on four cores at 2 GHz: each 2 GHz core costs 2.12 W against 7.26 W at 4 GHz. This is why phones mix big and little cores and laptops boost one core for single-threaded bursts.`,
w:["Always use all cores at the top clock.","Search every (cores, operating point) under the cap and score with Amdahl's law.",["power = k · (a·V²·f + leak)","skip configs above the cap","throughput = f / ((1 − p) + p/k)","tie-break: fewer cores, lower clock"],"Forgetting the leakage term, which makes many slow cores look free."]});

// ---------- hw.chips ----------
P({id:"xf36",tp:"sys",c:"hw.chips",t:"Fix the yield, chiplet and binning calculations",d:"E",pr:1,kind:"bug",
p:`<code>yield_rate(area_mm2, d0)</code> is the Poisson yield e^(−D₀·A) with D₀ in defects per <b>cm²</b> and the area given in mm² (100 mm² = 1 cm²). <code>chiplet_cost(total_area, n, d0, cost_per_mm2)</code> splits a design into n equal chiplets that are tested before assembly, so you pay for all the silicon you make but only use good chiplets: the cost of the working set is n × (chiplet area × cost per mm²) / yield of one chiplet, rounded to 2 decimals. <code>bin_chips(speeds, bins)</code> sorts each tested chip into the <b>highest</b> bin <code>(min_ghz, name)</code> it reaches, or <code>"scrap"</code>. The code has three bugs. Find and fix them.`,
sig:"yield_rate(area_mm2, d0) / chiplet_cost(total_area, n, d0, cost_per_mm2) / bin_chips(speeds, bins)",
st:R`import math

def yield_rate(area_mm2, d0):
    return math.exp(-d0 * area_mm2)

def chiplet_cost(total_area, n, d0, cost_per_mm2):
    area = total_area
    good = yield_rate(area, d0)
    return round(n * area * cost_per_mm2 / good, 2)

def bin_chips(speeds, bins):
    out = []
    for s in speeds:
        name = "scrap"
        for min_ghz, label in sorted(bins):
            if s >= min_ghz:
                name = label
                break
        out.append(name)
    return out`,
T:[["[round(yield_rate(100, 0.1), 4), round(yield_rate(600, 0.1), 4)]","[0.9048, 0.5488]"],["[chiplet_cost(600, n, 0.1, 0.1) for n in (1, 2, 4, 8)]","[109.33, 80.99, 69.71, 64.67]"],["bin_chips([5.1, 4.6, 4.0, 3.2, 4.5], [(4.5, 'pro'), (5.0, 'max'), (3.5, 'base')])","['max', 'pro', 'base', 'scrap', 'pro']"]],
h:["Check the units of D₀ and the area.","Each chiplet is a fraction of the total area.","Which bin should be tried first?"],
hz:["Defects land randomly, so the chance a die has none falls exponentially with its area. Splitting a big design into smaller, separately tested chiplets throws away less silicon per defect. Binning sells each chip at the best grade it passes.","The yield must convert mm² to cm² before multiplying by D₀. A chiplet's area is the total divided by n. Binning must look at the highest threshold first, so the bins need sorting in descending order.","Fix to <code>math.exp(-d0 * area_mm2 / 100)</code>, <code>area = total_area / n</code>, and <code>sorted(bins, reverse=True)</code>."],
sol:R`import math

def yield_rate(area_mm2, d0):
    return math.exp(-d0 * area_mm2 / 100)

def chiplet_cost(total_area, n, d0, cost_per_mm2):
    area = total_area / n
    good = yield_rate(area, d0)
    return round(n * area * cost_per_mm2 / good, 2)

def bin_chips(speeds, bins):
    out = []
    for s in speeds:
        name = "scrap"
        for min_ghz, label in sorted(bins, reverse=True):
            if s >= min_ghz:
                name = label
                break
        out.append(name)
    return out`,
why:`A 600 mm² monolithic die yields only 55% at 0.1 defects/cm², so the working silicon costs 109 units; as eight 75 mm² chiplets it costs 65. That's the economics behind AMD's chiplet CPUs and the multi-die designs of large AI accelerators (at the price of packaging cost and slower links between dies).`,
w:["Ignore units, and sell every chip as the lowest grade it passes.","Convert units, size chiplets correctly, and bin from the top.",["area in cm² = mm² / 100","chiplet area = total / n","cost = n · area · price / yield","bins sorted high to low"],"Leaving the area in mm², which makes even small dies look like they never work."]});

P({id:"nf52",tp:"sys",c:"hw.chips",t:"Count good dies on a wafer map",d:"H",pr:2,
p:`A round wafer of radius R mm (centred at (0, 0)) is cut into a grid of w × h mm dies whose corners lie on multiples of w and h (one die has its corner at the origin). Only dies entirely inside the wafer count: all four corners within distance R of the centre. A die is bad if any defect point <code>(x, y)</code> lies in it, using <code>x0 ≤ x &lt; x1</code> and <code>y0 ≤ y &lt; y1</code>. Write <code>wafer_dies(radius, w, h, defects)</code> returning <code>(total_dies, good_dies)</code>.`,
sig:"wafer_dies(radius, w, h, defects)",st:R`def wafer_dies(radius, w, h, defects):
    pass`,
setup:R`D = [(0.5, 0.5), (12, -3), (-20, 20), (40, 40), (5, 5)]`,
cons:["1 ≤ radius ≤ 200","1 ≤ w, h ≤ radius","0 ≤ len(defects) ≤ 10⁴"],
T:[["wafer_dies(50, 10, 10, [])","(60, 60)"],["wafer_dies(50, 10, 10, D)","(60, 57)"],["wafer_dies(50, 20, 20, D)","(12, 9)"],["wafer_dies(50, 5, 5, D)","(276, 272)"],["wafer_dies(10, 10, 10, [])","(0, 0)"],["wafer_dies(150, 26, 33, [])","(64, 64)"]],
h:["Loop over grid indexes i, j with die corner (i·w, j·h), far enough in every direction to cover the circle."],
hz:["Bigger dies lose twice: fewer fit (more wasted wafer edge) and each one is more likely to catch a defect. Simulating a wafer map makes both effects visible, which is what fabs do with real defect inspection data.","Dies have corners at (i·w, j·h). Indexes from about −2R/w to 2R/w cover the wafer. Keep dies whose four corners are inside the circle; for each, test whether any defect falls in its half-open rectangle.","<code>for i in range(-nx, nx): for j in range(-ny, ny):</code> with <code>nx = int(2 * radius // w) + 1</code>; corners <code>(x0, y0), (x1, y0), (x0, y1), (x1, y1)</code>; inside if <code>x * x + y * y &lt;= radius * radius</code> for all; good if no defect with <code>x0 &lt;= dx &lt; x1 and y0 &lt;= dy &lt; y1</code>."],
sol:R`def wafer_dies(radius, w, h, defects):
    total = good = 0
    nx = int(2 * radius // w) + 1
    ny = int(2 * radius // h) + 1
    for i in range(-nx, nx):
        for j in range(-ny, ny):
            x0, y0 = i * w, j * h
            x1, y1 = x0 + w, y0 + h
            corners = [(x0, y0), (x1, y0), (x0, y1), (x1, y1)]
            if all(x * x + y * y <= radius * radius for x, y in corners):
                total += 1
                if not any(x0 <= dx < x1 and y0 <= dy < y1 for dx, dy in defects):
                    good += 1
    return total, good`,
why:`With the same five defects, 10 mm dies lose 3 of 60 (95% good), 20 mm dies lose 3 of 12 (75%), and 5 mm dies lose 4 of 276. The last test is a real reticle-sized die (26 × 33 mm) on a 300 mm wafer: only 64 fit, which is why giant AI chips cost so much.`,
w:["Divide the wafer area by the die area.","Enumerate grid dies, keep the ones fully inside the circle, mark those hit by a defect.",["die corners at (i·w, j·h)","keep dies with all corners inside the circle","defect in [x0, x1) × [y0, y1) → bad","count total and good"],"Testing only the die's centre, which counts dies hanging over the wafer edge."]});

// ---------- hw.cpu ----------
P({id:"xf37",tp:"sys",c:"hw.cpu",t:"The fetch-decode-execute loop (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`An accumulator machine: one register <code>acc</code>, a program counter <code>pc</code> and a memory dict. Instructions are <code>(op, arg)</code>: LOAD addr (acc = mem[addr]), ADD addr, SUB addr, STORE addr (mem[addr] = acc), JMP index, JZ index (jump if acc is 0) and HALT. Missing memory cells read as 0. <code>run(program, memory, limit=1000)</code> fetches the instruction at pc, moves pc on, then executes; it returns <code>(acc, mem, steps)</code> at HALT and raises <code>RuntimeError</code> after <code>limit</code> steps. The caller's memory must not change. Fill the blanks.`,
sig:"run(program, memory, limit=1000)",
st:R`def run(program, memory, limit=1000):
    mem = ___(memory)
    acc, pc, steps = 0, 0, 0
    while steps < limit:
        op, arg = program[pc]
        pc ___ 1
        steps += 1
        if op == "LOAD":
            acc = mem.get(arg, 0)
        elif op == "ADD":
            acc += mem.get(arg, 0)
        elif op == "SUB":
            acc -= mem.get(arg, 0)
        elif op == "STORE":
            mem[arg] = ___
        elif op == "JMP":
            pc = arg
        elif op == "JZ":
            if acc ___ 0:
                pc = arg
        elif op == "HALT":
            return acc, mem, steps
    raise RuntimeError("step limit")`,
setup:R`SUM = [("LOAD", "total"), ("ADD", "n"), ("STORE", "total"), ("LOAD", "n"), ("SUB", "one"),
       ("STORE", "n"), ("JZ", 8), ("JMP", 0), ("HALT", None)]

def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "no error"`,
T:[["run(SUM, {'n': 4, 'one': 1})","(0, {'n': 0, 'one': 1, 'total': 10}, 32)"],["run([('LOAD', 'x'), ('HALT', None)], {'x': 7})","(7, {'x': 7}, 2)"],["run([('JMP', 2), ('LOAD', 'x'), ('HALT', None)], {'x': 7})[0]","0"],["(lambda m: (run(SUM, m), m)[1])({'n': 3, 'one': 1})","{'n': 3, 'one': 1}"],["err(lambda: run([('JMP', 0)], {}))","'RuntimeError'"]],
h:["Work on a copy.","Fetch, then advance the program counter.","What goes into memory on STORE?"],
hz:["Every CPU repeats one loop: fetch the instruction the program counter points at, advance the counter, decode the opcode, execute it. Jumps work simply by overwriting the program counter.","Copy the memory dict so the caller's stays unchanged. Advance pc by one right after fetching, so a jump can replace it. STORE writes the accumulator. JZ jumps when the accumulator equals zero.","Blanks: <code>dict</code>, <code>+=</code>, <code>acc</code>, <code>==</code>."],
sol:R`def run(program, memory, limit=1000):
    mem = dict(memory)
    acc, pc, steps = 0, 0, 0
    while steps < limit:
        op, arg = program[pc]
        pc += 1
        steps += 1
        if op == "LOAD":
            acc = mem.get(arg, 0)
        elif op == "ADD":
            acc += mem.get(arg, 0)
        elif op == "SUB":
            acc -= mem.get(arg, 0)
        elif op == "STORE":
            mem[arg] = acc
        elif op == "JMP":
            pc = arg
        elif op == "JZ":
            if acc == 0:
                pc = arg
        elif op == "HALT":
            return acc, mem, steps
    raise RuntimeError("step limit")`,
why:`Summing 4 + 3 + 2 + 1 takes 32 steps: 8 per loop iteration. Every value passes through the single accumulator and memory, which is why real CPUs have many registers: memory traffic is the expensive part. The step limit stands in for a watchdog: the halting problem means you can't tell in general whether a program will stop.`,
w:["Advance pc after executing, which breaks jumps.","Fetch, advance pc, then execute; jumps overwrite pc.",["copy memory","op, arg = program[pc]; pc += 1","STORE writes acc","JZ jumps when acc == 0"],"Incrementing pc after a jump, which skips the jump target."]});

P({id:"nf53",tp:"sys",c:"hw.cpu",t:"In-order versus out-of-order execution",d:"H",pr:2,
p:`Instructions are <code>(dest, srcs, kind)</code>, and <code>latency[kind]</code> is how many cycles after issue the result is ready. One instruction issues per cycle, starting at cycle 0, and only when all its sources are ready (a source comes from the latest earlier instruction writing that register; registers no earlier instruction writes are ready at cycle 0). <b>In-order</b>: instructions issue in program order, each at least one cycle after the previous one. <b>Out-of-order</b>: each cycle the oldest not-yet-issued instruction whose sources are ready issues (register renaming removes false dependencies, so only true ones matter); if none is ready the cycle is lost. Write <code>schedule(instrs, latency)</code> returning <code>(in_order, out_of_order)</code>: the cycle at which the last result is ready under each policy (0 for no instructions).`,
sig:"schedule(instrs, latency)",st:R`def schedule(instrs, latency):
    pass`,
setup:R`LAT = {"load": 4, "mul": 3, "add": 1}
PROG = [("r1", ["a"], "load"), ("r2", ["r1"], "add"), ("r3", ["b"], "load"),
        ("r4", ["r3"], "mul"), ("r5", ["c"], "add"), ("r6", ["r2", "r4"], "add")]`,
cons:["0 ≤ len(instrs) ≤ 2000","every kind is in latency, latencies ≥ 1"],
T:[["schedule(PROG, LAT)","(13, 9)"],["schedule([], LAT)","(0, 0)"],["schedule([('r1', [], 'add'), ('r2', [], 'add'), ('r3', [], 'add')], LAT)","(3, 3)"],["schedule([('r1', [], 'load'), ('r2', ['r1'], 'mul'), ('r3', ['r2'], 'add')], LAT)","(8, 8)"],["schedule([('r1', [], 'load'), ('r1', ['r1'], 'add'), ('r2', [], 'add'), ('r3', ['r1'], 'add')], LAT)","(7, 6)"]],
h:["For out-of-order, first record which earlier instruction produces each source."],
hz:["An in-order core stalls the whole pipeline when one instruction waits for a slow load. An out-of-order core looks ahead and runs independent instructions in the gap, which is where most of a modern CPU's speed on ordinary code comes from. A chain of dependent instructions gains nothing.","In-order: walk the instructions keeping a dict register → ready cycle; each starts at max(previous start + 1, its sources' ready cycles). Out-of-order: precompute each instruction's producers (latest earlier writer per source), then simulate cycle by cycle, issuing the first unissued instruction whose producers are all finished by this cycle.","In-order: <code>start = max([cycle] + [ready_at.get(s, 0) for s in srcs])</code>, <code>ready_at[dest] = start + latency[kind]</code>, <code>cycle = start + 1</code>. Out-of-order: <code>end[i] = cycle + latency</code> when <code>all(d is None or end[d] is not None and end[d] &lt;= cycle for d in producer[i])</code>; then <code>cycle += 1</code>. Answer = max of the ready cycles."],
sol:R`def schedule(instrs, latency):
    if not instrs:
        return 0, 0
    ready_at, cycle = {}, 0
    for dest, srcs, kind in instrs:
        start = max([cycle] + [ready_at.get(s, 0) for s in srcs])
        ready_at[dest] = start + latency[kind]
        cycle = start + 1
    in_order = max(ready_at.values())

    producer, last = [], {}
    for i, (dest, srcs, kind) in enumerate(instrs):
        producer.append([last.get(s) for s in srcs])
        last[dest] = i
    end = [None] * len(instrs)
    remaining, cycle = len(instrs), 0
    while remaining:
        for i, (dest, srcs, kind) in enumerate(instrs):
            if end[i] is None and all(d is None or (end[d] is not None and end[d] <= cycle)
                                      for d in producer[i]):
                end[i] = cycle + latency[kind]
                remaining -= 1
                break
        cycle += 1
    return in_order, max(end)`,
why:`In PROG the in-order core waits for each load before the next independent load can even start (13 cycles); out-of-order issues the second load and the unrelated add during the first load's latency (9 cycles). The dependent chain in test 4 takes 8 cycles either way: out-of-order hides latency only when there is independent work to fill it.`,
w:["Add up all the latencies, or ignore dependencies.","Simulate issue cycle by cycle: in-order blocks on the first stalled instruction, out-of-order picks the oldest ready one.",["track when each register's value is ready","in-order: start ≥ previous start + 1 and ≥ sources ready","out-of-order: producers = latest earlier writers","each cycle issue the oldest ready instruction"],"Letting a source depend on a later instruction that writes the same register, which renaming exists to avoid."]});

// ---------- hints for the older problems (binary to CPU) ----------
PX("hw1",{cons:["0 ≤ n ≤ 10¹⁸"],hz:[
"Binary digits are the remainders when you keep dividing by 2: the first remainder is the lowest bit.",
"Handle 0 separately. Otherwise loop while n is positive: put <code>n % 2</code> in front of the string and halve n with floor division.",
"<code>bits = str(n % 2) + bits</code>; <code>n //= 2</code>; return <code>bits</code> (or \"0\")."]});
PX("hw2",{cons:["2 ≤ base ≤ 16","s is non-empty and uses only valid digits"],hz:[
"Reading digits left to right, each new digit shifts the value one place: value = value × base + digit (Horner's rule).",
"Map each character to its digit value with a lookup string <code>\"0123456789abcdef\"</code>, lower-casing it first.",
"<code>value = 0</code>; for each <code>ch</code>: <code>value = value * base + digits.index(ch.lower())</code>; return value."]});
PX("hw3",{cons:["0 ≤ n < 1024⁵"],hz:[
"Binary units step by 1024: KiB, MiB, GiB, TiB. Divide until the number is below 1024 or you run out of units.",
"Keep a float and a unit index; while the value is at least 1024 and a bigger unit exists, divide and move up. Bytes print as an integer, everything else with one decimal.",
"<code>units = [\"B\", \"KiB\", \"MiB\", \"GiB\", \"TiB\"]</code>; loop dividing; return <code>f\"{n} B\"</code> if no division happened, else <code>f\"{v:.1f} {units[i]}\"</code>."]});
PX("hw4",{cons:["a, b, c are each 0 or 1"],hz:[
"A full adder adds three bits: the sum bit is their XOR, and there's a carry when at least two are 1.",
"Sum = a ^ b ^ c. Carry = a AND b, or the carry-in AND (a XOR b): the second half adder's carry.",
"<code>s = a ^ b ^ c</code>; <code>carry = (a &amp; b) | (c &amp; (a ^ b))</code>; return <code>(s, carry)</code>."]});
PX("hw5",{cons:["1 ≤ len(a), len(b) ≤ 10⁴","bits are 0 or 1, least significant first"],hz:[
"Hardware adds numbers one bit position at a time, passing the carry from each full adder to the next: a ripple-carry adder.",
"Pad the shorter list with zeros. Walk both lists together keeping the carry; each step appends the sum bit and computes the new carry. Append a final 1 if a carry remains.",
"<code>out.append(x ^ y ^ c)</code>; <code>c = (x &amp; y) | (c &amp; (x ^ y))</code>; after the loop <code>if c: out.append(1)</code>."]});
PX("hw6",{cons:["a, b are each 0 or 1"],hz:[
"NAND is universal: NOT a = NAND(a, a), AND = NOT(NAND), OR = NAND of the inverted inputs (De Morgan), and XOR takes four NANDs.",
"Build NOT first, then AND as NOT of NAND, then OR as <code>nand(not a, not b)</code>. For XOR compute <code>n = nand(a, b)</code> and combine <code>nand(a, n)</code> with <code>nand(b, n)</code>.",
"<code>n_a = nand(a, a)</code>; <code>g_and = nand(nand(a, b), nand(a, b))</code>; <code>g_or = nand(n_a, nand(b, b))</code>; <code>g_xor = nand(nand(a, n), nand(b, n))</code>."]});
PX("zs24",{cons:["all inputs are positive"],hz:[
"Switching power is P = a·C·V²·f. Voltage counts squared, so lowering it saves the most; raising frequency usually needs more voltage too.",
"<code>power</code> just evaluates the formula and rounds. <code>scale</code> is the ratio new/old, so the constants cancel: V_factor² × f_factor.",
"<code>round(a * C * V * V * f, 2)</code> and <code>round(V_factor ** 2 * f_factor, 3)</code>."]});
PX("hw7",{cons:["0 ≤ density","0 < area"],hz:[
"If defects are scattered randomly at D per cm², the chance a die of area A has none is e^(−D·A): a Poisson model.",
"Multiply the number of dies by that probability and round down.",
"<code>int(n_dies * math.exp(-density * area))</code>."]});
PX("zs25",{cons:["d > 0, 0 < A","0 < yield_pct ≤ 100"],hz:[
"Wafer area divided by die area overcounts, because partial dies at the round edge are wasted; the second term subtracts roughly the dies lost around the circumference.",
"Evaluate π(d/2)²/A − πd/√(2A) and floor it. For the cost, good dies = dies × yield, and each good die carries its share of the wafer's cost.",
"<code>math.floor(math.pi * (d / 2) ** 2 / A - math.pi * d / math.sqrt(2 * A))</code>; <code>round(wafer_cost / (dies * yield_pct / 100), 2)</code>."]});
PX("hw8",{cons:["0 ≤ len(program) ≤ 1000","the program halts"],hz:[
"A CPU repeats fetch, decode, execute with a program counter; a jump just sets the counter instead of incrementing it.",
"Keep a registers dict (missing = 0) and pc. Loop while pc is inside the program: dispatch on the opcode; for a taken jnz set pc and skip the increment; stop on halt.",
"<code>if op == \"jnz\" and reg.get(r, 0) != 0: pc = addr; continue</code>; every other instruction ends with <code>pc += 1</code>; return the dict."]});
PX("zs26",{cons:["fractions in mix sum to 1","0 < ghz"],hz:[
"Average CPI is the weighted average of each instruction class's cycles. Time = instructions × CPI / clock rate.",
"Sum fraction × cycles over the mix. For the time, divide total cycles by cycles per second (ghz × 10⁹) and convert to milliseconds.",
"<code>round(sum(f * c for f, c in mix.values()), 3)</code>; <code>round(instructions * cpi / (ghz * 1e9) * 1000, 3)</code>."]});
// ---------- hw.cache ----------
P({id:"xf38",tp:"sys",c:"hw.cache",t:"Fix the set-associative cache",d:"E",pr:1,kind:"bug",
p:`A cache splits each address into a <b>tag</b>, a set <b>index</b> and a byte <b>offset</b>: the block number is <code>addr // line</code>, the offset is <code>addr % line</code>, the index is <code>block % sets</code> and the tag is <code>block // sets</code>. <code>Cache(sets, ways, line)</code> keeps each set as a list of tags, least recently used first: a hit moves the tag to the end, and a miss in a full set evicts the least recently used tag. <code>run(addrs, sets, ways, line)</code> returns a string of <code>H</code>/<code>M</code> and the hit rate. The code has 3 bugs. Fix them.`,
sig:"split(addr, line, sets) / Cache(sets, ways, line) / run(addrs, sets, ways, line)",
st:R`def split(addr, line, sets):
    offset = addr % line
    block = addr // line
    return block // sets, addr % sets, offset

class Cache:
    def __init__(self, sets, ways, line):
        self.sets, self.ways, self.line = sets, ways, line
        self.data = [[] for _ in range(sets)]   # each set: tags, least recent first
        self.hits = self.misses = 0

    def access(self, addr):
        tag, idx, _ = split(addr, self.line, self.sets)
        s = self.data[idx]
        if tag in s:
            self.hits += 1
            return True
        if len(s) == self.ways:
            s.pop()
        s.append(tag)
        self.misses += 1
        return False

    def hit_rate(self):
        total = self.hits + self.misses
        return round(self.hits / total, 3) if total else 0.0

def run(addrs, sets, ways, line):
    c = Cache(sets, ways, line)
    out = "".join("H" if c.access(a) else "M" for a in addrs)
    return out, c.hit_rate()`,
T:[["split(0x1234, 64, 16)","(4, 8, 52)"],["run([0, 4, 64, 0, 1024, 2048, 0], 16, 1, 64)","('MHMHMMM', 0.286)"],["run([0, 1024, 0, 2048, 0], 16, 2, 64)","('MMHMH', 0.4)"],["run([0, 1024, 0, 2048, 0], 16, 1, 64)","('MMMMM', 0.0)"],["run(list(range(0, 512, 8)), 4, 2, 64)[1]","0.875"],["run([], 4, 2, 64)","('', 0.0)"]],
h:["The index comes from the block number, not the raw address.","A hit must make the line the most recently used.","Evict from the least-recent end."],
hz:["An address is split into offset (which byte in the line), index (which set) and tag (which block in that set). LRU replacement keeps each set ordered by last use and evicts the oldest.","The index has to come from the block number, otherwise bytes of the same line land in different sets. On a hit the tag must move to the most-recent end, and on eviction the tag to drop is at the least-recent end (index 0).","Three fixes: <code>block % sets</code> for the index; on a hit <code>s.remove(tag); s.append(tag)</code>; evict with <code>s.pop(0)</code>."],
sol:R`def split(addr, line, sets):
    offset = addr % line
    block = addr // line
    return block // sets, block % sets, offset

class Cache:
    def __init__(self, sets, ways, line):
        self.sets, self.ways, self.line = sets, ways, line
        self.data = [[] for _ in range(sets)]   # each set: tags, least recent first
        self.hits = self.misses = 0

    def access(self, addr):
        tag, idx, _ = split(addr, self.line, self.sets)
        s = self.data[idx]
        if tag in s:
            s.remove(tag)
            s.append(tag)
            self.hits += 1
            return True
        if len(s) == self.ways:
            s.pop(0)
        s.append(tag)
        self.misses += 1
        return False

    def hit_rate(self):
        total = self.hits + self.misses
        return round(self.hits / total, 3) if total else 0.0

def run(addrs, sets, ways, line):
    c = Cache(sets, ways, line)
    out = "".join("H" if c.access(a) else "M" for a in addrs)
    return out, c.hit_rate()`,
why:`Addresses 0, 1024 and 2048 all map to set 0 of a 16-set cache with 64-byte lines. With one way they keep evicting each other (conflict misses); with two ways and true LRU, the reused address 0 survives. Reading 8-byte values sequentially hits 7 times out of 8, because each 64-byte miss brings in the next 7 values: spatial locality.`,
w:["Store a set of seen addresses.","Offset, index and tag from the address; an ordered list per set gives LRU.",["index from the block number","hit: move tag to the end","miss in a full set: drop the first tag","append the new tag"],"Using the raw address for the index, so neighbouring bytes of one line map to different sets."]});

P({id:"nf54",tp:"sys",c:"hw.cache",t:"Classify misses: compulsory, capacity, conflict",d:"H",pr:2,
p:`Cache misses come in three kinds (the "3 Cs"). A <b>compulsory</b> miss is the first access ever to a block. A <b>capacity</b> miss would also happen in a <i>fully associative</i> LRU cache with the same total number of lines (the working set is too big). A <b>conflict</b> miss would have hit in that fully associative cache: the block was evicted only because too many blocks map to its set. Write <code>classify(addrs, line, sets, ways)</code> that simulates a set-associative LRU cache (block = <code>addr // line</code>, set = <code>block % sets</code>) alongside a fully associative LRU cache of <code>sets * ways</code> lines, and returns a dict with counts for <code>"hit"</code>, <code>"compulsory"</code>, <code>"capacity"</code> and <code>"conflict"</code>.`,
sig:"classify(addrs, line, sets, ways)",st:R`def classify(addrs, line, sets, ways):
    pass`,
cons:["0 ≤ len(addrs) ≤ 10⁴","line, sets, ways ≥ 1"],
T:[["classify([0, 64, 0, 64], 64, 2, 1)","{'hit': 2, 'compulsory': 2, 'capacity': 0, 'conflict': 0}"],["classify([0, 128, 0, 128], 64, 2, 1)","{'hit': 0, 'compulsory': 2, 'capacity': 0, 'conflict': 2}"],["classify([0, 64, 128, 0, 64, 128], 64, 1, 2)","{'hit': 0, 'compulsory': 3, 'capacity': 3, 'conflict': 0}"],["classify(list(range(0, 4096, 64)) * 2, 64, 8, 4)","{'hit': 0, 'compulsory': 64, 'capacity': 64, 'conflict': 0}"],["classify([0, 512, 1024, 0, 512, 1024, 64, 0], 64, 4, 2)","{'hit': 0, 'compulsory': 4, 'capacity': 0, 'conflict': 4}"],["classify([], 64, 4, 2)","{'hit': 0, 'compulsory': 0, 'capacity': 0, 'conflict': 0}"]],
h:["Run two caches side by side on the same addresses."],
hz:["Compulsory misses depend only on whether a block was seen before. Capacity vs conflict is decided by comparing with an ideal cache that has the same size but no set restrictions: a fully associative LRU cache.","Keep a set of blocks ever seen, the real cache (a list of blocks per set, LRU order) and the fully associative cache (one LRU list of <code>sets * ways</code> blocks). Update both on every access. A real hit is a hit; otherwise first-time → compulsory, a miss in the ideal cache too → capacity, a hit in the ideal cache → conflict.","For each address: <code>b = addr // line</code>; update the real set and note <code>hit</code>; update the full list and note <code>fhit</code>; classify in the order hit, unseen, not fhit, else conflict; then <code>seen.add(b)</code>. LRU update: remove if present, else pop(0) when full; then append."],
sol:R`def classify(addrs, line, sets, ways):
    seen = set()
    full, cap = [], sets * ways
    real = [[] for _ in range(sets)]
    out = {"hit": 0, "compulsory": 0, "capacity": 0, "conflict": 0}
    for a in addrs:
        b = a // line
        s = real[b % sets]
        hit = b in s
        if hit:
            s.remove(b)
        elif len(s) == ways:
            s.pop(0)
        s.append(b)
        fhit = b in full
        if fhit:
            full.remove(b)
        elif len(full) == cap:
            full.pop(0)
        full.append(b)
        if hit:
            out["hit"] += 1
        elif b not in seen:
            out["compulsory"] += 1
        elif not fhit:
            out["capacity"] += 1
        else:
            out["conflict"] += 1
        seen.add(b)
    return out`,
why:`The classification tells you which fix helps. Conflict misses (addresses 512 bytes apart in a 4-set cache) go away with more associativity or by padding arrays so they don't line up; capacity misses (cycling through 64 lines in a 32-line cache) need a smaller working set, such as blocking a matrix loop; compulsory misses only shrink with prefetching or bigger lines. Note that LRU makes a cyclic sweep just one line too big miss every time.`,
w:["Call every repeated miss a conflict miss.","Compare the real cache with an ideal fully associative cache of the same size.",["seen set for compulsory","real LRU per set","full LRU of sets*ways","classify: hit, unseen, ideal miss, else conflict"],"Checking 'seen' after adding the current block, so no miss is ever compulsory."]});

// ---------- hw.memory ----------
P({id:"xf39",tp:"sys",c:"hw.memory",t:"DRAM row buffers and bandwidth (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Each DRAM bank keeps one row open in its row buffer. Reading the open row is a <b>row hit</b> and costs <code>T_CAS</code>. If the bank has no open row it must activate one first (<code>T_RCD + T_CAS</code>). If a different row is open, it must close it (precharge) first: a <b>row conflict</b>, <code>T_RP + T_RCD + T_CAS</code>. <code>access_time(requests, banks)</code> takes <code>(bank, row)</code> pairs and returns the total time and the list of kinds. <code>peak_gbs(mt_s, bus_bits, channels)</code> is the peak bandwidth in GB/s: transfers per second × bytes per transfer × channels. Fill the blanks.`,
sig:"access_time(requests, banks) / peak_gbs(mt_s, bus_bits, channels)",
st:R`T_CAS, T_RCD, T_RP = 14, 14, 14   # ns

def access_time(requests, banks):
    open_row = [None] * banks
    total, kinds = 0, []
    for bank, row in requests:
        if open_row[bank] == ___:
            total += T_CAS
            kinds.append("hit")
        elif open_row[bank] is None:
            total += ___
            kinds.append("empty")
        else:
            total += T_RP + T_RCD + T_CAS
            kinds.append("conflict")
        open_row[bank] = ___
    return total, kinds

def peak_gbs(mt_s, bus_bits, channels):
    return mt_s * 1e6 * bus_bits / ___ * channels / 1e9`,
T:[["access_time([(0, 5), (0, 5), (0, 6), (1, 6), (0, 6)], 2)","(126, ['empty', 'hit', 'conflict', 'empty', 'hit'])"],["access_time([], 4)","(0, [])"],["access_time([(0, 1), (0, 2), (0, 1), (0, 2)], 1)","(154, ['empty', 'conflict', 'conflict', 'conflict'])"],["access_time([(0, 1), (1, 2), (0, 1), (1, 2)], 2)","(84, ['empty', 'empty', 'hit', 'hit'])"],["[peak_gbs(6400, 64, 2), peak_gbs(3200, 64, 1), peak_gbs(8000, 64, 4)]","[102.4, 25.6, 256.0]"]],
h:["A hit means the requested row is the one already open.","Activating a row takes T_RCD before the column read.","Bits to bytes."],
hz:["DRAM is organised in banks of rows; a bank's row buffer holds one open row. Hits are cheap, opening a row costs an activation, and switching rows costs a precharge too. Peak bandwidth is transfers per second times bus width in bytes times channels.","Compare the open row with the requested <code>row</code>; an empty bank pays activation plus column access; after any access that row stays open. Divide bus bits by 8 for bytes.","Blanks: <code>row</code>, <code>T_RCD + T_CAS</code>, <code>row</code>, <code>8</code>."],
sol:R`T_CAS, T_RCD, T_RP = 14, 14, 14   # ns

def access_time(requests, banks):
    open_row = [None] * banks
    total, kinds = 0, []
    for bank, row in requests:
        if open_row[bank] == row:
            total += T_CAS
            kinds.append("hit")
        elif open_row[bank] is None:
            total += T_RCD + T_CAS
            kinds.append("empty")
        else:
            total += T_RP + T_RCD + T_CAS
            kinds.append("conflict")
        open_row[bank] = row
    return total, kinds

def peak_gbs(mt_s, bus_bits, channels):
    return mt_s * 1e6 * bus_bits / 8 * channels / 1e9`,
why:`Alternating between two rows of one bank costs 42 ns per access, while spreading the same rows over two banks makes later accesses 14 ns hits: this is why memory controllers interleave addresses across banks and channels, and why sequential access is fast even in DRAM. DDR5-6400 on two 64-bit channels peaks at 102.4 GB/s, a number real programs rarely reach.`,
w:["Charge every access the same latency.","Track the open row per bank; the cost depends on hit, empty or conflict.",["compare open row with requested row","empty bank: activate + read","conflict: precharge + activate + read","remember the row as open"],"Forgetting to update the open row, so every access looks like the first."]});

P({id:"nf55",tp:"sys",c:"hw.memory",t:"NUMA page placement: first touch, interleave, migrate",d:"H",pr:2,
p:`In a NUMA machine each memory page lives on one node, and reading it from another node is slower. Constants: <code>LOCAL = 80</code>, <code>REMOTE = 140</code> and <code>MIGRATE = 500</code> ns. Events are <code>(node, page)</code> accesses. A page is placed when first accessed: with <code>"first_touch"</code> and <code>"migrate"</code> it goes on the node that touched it, with <code>"interleave"</code> on node <code>page % nodes</code>. Each access costs LOCAL or REMOTE. With <code>"migrate"</code>, once the same node has made 2 remote accesses to a page since the page last moved, the page moves to that node right after that access (add MIGRATE) and all its remote counts reset. Write <code>simulate(events, nodes, policy)</code> returning <code>(total_ns, remote_accesses, pages_per_node)</code> where the last is a list of page counts per node at the end.`,
sig:"simulate(events, nodes, policy)",st:R`LOCAL, REMOTE, MIGRATE = 80, 140, 500

def simulate(events, nodes, policy):
    pass`,
cons:["0 ≤ len(events) ≤ 10⁵","1 ≤ nodes ≤ 8"],
T:[["simulate([(0, p) for p in range(4)] + [(1, p) for p in range(4)] * 5, 2, 'first_touch')","(3120, 20, [4, 0])"],["simulate([(0, p) for p in range(4)] + [(1, p) for p in range(4)] * 5, 2, 'interleave')","(2640, 12, [2, 2])"],["simulate([(0, p) for p in range(4)] + [(1, p) for p in range(4)] * 5, 2, 'migrate')","(4400, 8, [0, 4])"],["simulate([(0, 0), (1, 0), (2, 0), (1, 0), (2, 0)], 3, 'migrate')","(1140, 4, [0, 1, 0])"],["simulate([(0, 0), (1, 0), (1, 0), (0, 0), (0, 0), (0, 0)], 2, 'migrate')","(1720, 4, [1, 0])"],["simulate([], 2, 'migrate')","(0, 0, [0, 0])"]],
h:["Keep each page's home node and, for migrate, a remote count per (page, node)."],
hz:["Operating systems place a page on the node of the CPU that first touches it, so a single thread that initialises all the data puts it all on one node. Interleaving spreads pages evenly; migration moves pages toward the node that keeps using them, at a one-off cost.","Store <code>home[page]</code>. On each access, place the page if new, then charge LOCAL or REMOTE. For migrate, count remote accesses per <code>(page, node)</code>; when a count reaches 2, change the home, add MIGRATE and delete that page's counts.","Loop over events; <code>if page not in home</code>: set it by policy. Local → add 80 and continue. Remote → add 140, increment remote; if migrate: bump <code>strikes[(page, node)]</code>, and at 2 move the page, add 500, clear the page's strikes. Finally count pages per node from <code>home.values()</code>."],
sol:R`LOCAL, REMOTE, MIGRATE = 80, 140, 500

def simulate(events, nodes, policy):
    home, strikes = {}, {}
    total = remote = 0
    for node, page in events:
        if page not in home:
            home[page] = page % nodes if policy == "interleave" else node
        if home[page] == node:
            total += LOCAL
            continue
        total += REMOTE
        remote += 1
        if policy == "migrate":
            key = (page, node)
            strikes[key] = strikes.get(key, 0) + 1
            if strikes[key] == 2:
                home[page] = node
                total += MIGRATE
                for k in [k for k in strikes if k[0] == page]:
                    del strikes[k]
    per_node = [0] * nodes
    for n in home.values():
        per_node[n] += 1
    return total, remote, per_node`,
why:`When node 0 initialises everything and node 1 does the work, first touch makes every working access remote. Interleaving halves that, and migration fixes it after a few accesses, but the 500 ns moves only pay off if the page is used many more times afterwards: in the short test migration is the slowest policy. A page that two nodes take turns using can ping-pong, which is why real kernels (Linux automatic NUMA balancing) migrate cautiously.`,
w:["Treat every access as local.","Home node per page, placement policy at first touch, per-(page, node) remote counter for migration.",["place on first access","charge local or remote","count remote per (page, node)","migrate at 2, add cost, reset counts"],"Not resetting the counts after a move, so the page bounces back too early."]});

// ---------- hw.storage ----------
P({id:"xf40",tp:"sys",c:"hw.storage",t:"Fix the disk and SSD estimates",d:"E",pr:1,kind:"bug",
p:`<code>hdd_read_ms(seek_ms, rpm, kb, mb_s)</code> estimates one random hard-disk read: average seek, plus on average <b>half</b> a rotation, plus the transfer time (1 MB = 1000 KB), rounded to 2 decimals. <code>ssd_read_ms(n, iops)</code> is the time for n random reads at a given IOPS rate, in ms. <code>write_amp(host_gb, nand_gb)</code> is the write amplification: data written to flash ÷ data the host asked to write. <code>lifetime_years(tbw, host_gb_per_day, wa)</code> is how long a drive rated for <code>tbw</code> terabytes written lasts, rounded to 1 decimal. The code has 3 bugs. Fix them.`,
sig:"hdd_read_ms(seek_ms, rpm, kb, mb_s) / ssd_read_ms(n, iops) / write_amp(host_gb, nand_gb) / lifetime_years(tbw, host_gb_per_day, wa)",
st:R`def hdd_read_ms(seek_ms, rpm, kb, mb_s):
    rotation = 60_000 / rpm
    transfer = kb / 1000 / mb_s * 1000
    return round(seek_ms + rotation + transfer, 2)

def ssd_read_ms(n, iops):
    return round(n / iops, 2)

def write_amp(host_gb, nand_gb):
    return round(host_gb / nand_gb, 2)

def lifetime_years(tbw, host_gb_per_day, wa):
    return round(tbw * 1000 / (host_gb_per_day * wa) / 365, 1)`,
T:[["hdd_read_ms(9, 7200, 4, 150)","13.19"],["hdd_read_ms(4, 15000, 1000, 250)","10.0"],["ssd_read_ms(1000, 100000)","10.0"],["ssd_read_ms(250, 50000)","5.0"],["[write_amp(100, 250), write_amp(50, 50)]","[2.5, 1.0]"],["[lifetime_years(600, 100, 2.5), lifetime_years(1200, 50, 1.0)]","[6.6, 65.8]"]],
h:["On average the platter turns half a revolution before the sector arrives.","IOPS is per second; the answer is in milliseconds.","Amplification is flash writes over host writes."],
hz:["A random HDD read = seek + rotational latency (half a revolution on average) + transfer. IOPS counts operations per second. Write amplification compares what the SSD physically writes with what the host asked for, so it is at least 1.","One revolution takes <code>60000 / rpm</code> ms and you wait half of that on average. n operations at <code>iops</code> per second take n / iops seconds, times 1000 for ms. The ratio is NAND writes divided by host writes.","Fixes: <code>rotation = 0.5 * 60_000 / rpm</code>; <code>round(n / iops * 1000, 2)</code>; <code>round(nand_gb / host_gb, 2)</code>."],
sol:R`def hdd_read_ms(seek_ms, rpm, kb, mb_s):
    rotation = 0.5 * 60_000 / rpm
    transfer = kb / 1000 / mb_s * 1000
    return round(seek_ms + rotation + transfer, 2)

def ssd_read_ms(n, iops):
    return round(n / iops * 1000, 2)

def write_amp(host_gb, nand_gb):
    return round(nand_gb / host_gb, 2)

def lifetime_years(tbw, host_gb_per_day, wa):
    return round(tbw * 1000 / (host_gb_per_day * wa) / 365, 1)`,
why:`A 4 KB random read on a 7200 rpm disk takes about 13 ms, almost all of it mechanical (seek plus 4.17 ms of rotation); the transfer itself is 0.03 ms. An SSD does 1000 such reads in 10 ms. Write amplification of 2.5 cuts a drive's life by 2.5×, which is why databases prefer large sequential writes.`,
w:["Add seek, a full rotation and transfer.","Mechanical latency dominates HDDs; IOPS and write amplification describe SSDs.",["half a revolution on average","iops per second → ms","WA = NAND / host","lifetime = TBW / (daily writes × WA)"],"Mixing seconds and milliseconds."]});

P({id:"nf56",tp:"sys",c:"hw.storage",t:"Disk head scheduling: FCFS, SSTF and the elevator",d:"M",pr:2,
p:`A hard disk's head is at track <code>head</code> with a queue of track requests. Write <code>schedule(head, requests, policy)</code> returning <code>(order, distance)</code>: the order the requests are served and the total tracks the head moves. Policies: <code>"fcfs"</code> serves them in arrival order; <code>"sstf"</code> (shortest seek time first) always serves the closest remaining request, preferring the lower track on a tie; <code>"look"</code> (the elevator) first serves every request at or above the head in increasing order, then turns round and serves the rest in decreasing order.`,
sig:"schedule(head, requests, policy)",st:R`def schedule(head, requests, policy):
    pass`,
cons:["0 ≤ len(requests) ≤ 10³","tracks are non-negative integers"],
T:[["schedule(53, [98, 183, 37, 122, 14, 124, 65, 67], 'fcfs')","([98, 183, 37, 122, 14, 124, 65, 67], 640)"],["schedule(53, [98, 183, 37, 122, 14, 124, 65, 67], 'sstf')","([65, 67, 37, 14, 98, 122, 124, 183], 236)"],["schedule(53, [98, 183, 37, 122, 14, 124, 65, 67], 'look')","([65, 67, 98, 122, 124, 183, 37, 14], 299)"],["schedule(50, [40, 60], 'sstf')","([40, 60], 30)"],["schedule(10, [5, 20, 15], 'look')","([15, 20, 5], 25)"],["schedule(50, [], 'look')","([], 0)"]],
h:["Compute the order first, then add up the distances."],
hz:["On a hard disk, seeks dominate the cost of random I/O, so the order in which queued requests are served matters. SSTF minimises each next move but can starve far requests; the elevator sweeps in one direction and then back, bounding the wait.","Separate the two jobs: build <code>order</code> by policy, then walk it summing <code>abs(r - pos)</code>. SSTF repeatedly picks the minimum by <code>(distance, track)</code>. LOOK sorts the requests at or above the head ascending and the rest descending.","FCFS: <code>list(requests)</code>. SSTF: loop, <code>nxt = min(left, key=lambda r: (abs(r - pos), r))</code>, remove it, move there. LOOK: <code>sorted(up) + sorted(down, reverse=True)</code>. Then sum distances from <code>head</code>."],
sol:R`def schedule(head, requests, policy):
    if policy == "fcfs":
        order = list(requests)
    elif policy == "sstf":
        left, order, pos = list(requests), [], head
        while left:
            nxt = min(left, key=lambda r: (abs(r - pos), r))
            left.remove(nxt)
            order.append(nxt)
            pos = nxt
    else:
        up = sorted(r for r in requests if r >= head)
        down = sorted((r for r in requests if r < head), reverse=True)
        order = up + down
    dist, pos = 0, head
    for r in order:
        dist += abs(r - pos)
        pos = r
    return order, dist`,
why:`On the classic textbook queue, FCFS moves the head 640 tracks, SSTF 236 and the elevator 299. SSTF looks best but a steady stream of nearby requests can starve track 183 forever; LOOK gives every request a bounded wait at a small cost. SSDs have no head, so Linux uses simple or no reordering ("none", "mq-deadline") for them.`,
w:["Sort the requests and ignore the head position.","Build the service order per policy, then sum the head movements.",["fcfs: as given","sstf: closest next, lower on ties","look: up ascending, then down descending","sum abs differences from head"],"Measuring each distance from the start position instead of from the previous request."]});

P({id:"nf57",tp:"sys",c:"hw.storage",t:"A tiny flash translation layer with garbage collection",d:"H",pr:3,
p:`Flash can't overwrite a page in place: a page is written once, and only a whole block can be erased. An SSD's flash translation layer (FTL) writes each logical page to the next free slot of the <b>active block</b> and marks the old copy invalid. Write class <code>FTL(blocks, pages_per_block)</code>: block 0 starts active, the others are free (in order). <code>write(lpn)</code>: invalidate the old copy if any; if the active block is full, take the first free block; if there is no free block, run garbage collection until a block is free or the active block has room again (the copied pages can leave room in the block just erased), then write. <b>Garbage collection</b>: among full blocks other than the active one, pick the one with the fewest valid pages (lowest number on a tie), erase it (count it in <code>erases</code>), add it to the end of the free list, then rewrite its valid pages, in slot order, through the normal write path (these count as flash writes but not host writes). <code>write_amplification()</code> returns flash writes ÷ host writes rounded to 2 (1.0 before any write). The tests call <code>run(blocks, ppb, writes)</code> which returns <code>(write_amplification, erases)</code>.`,
sig:"class FTL(blocks, pages_per_block): write(lpn), write_amplification(), erases",st:R`class FTL:
    def __init__(self, blocks, pages_per_block):
        self.erases = 0

    def write(self, lpn):
        pass

    def write_amplification(self):
        return 1.0`,
setup:R`def run(blocks, ppb, writes):
    f = FTL(blocks, ppb)
    for w in writes:
        f.write(w)
    return f.write_amplification(), f.erases`,
cons:["2 ≤ blocks ≤ 64, 1 ≤ pages_per_block ≤ 64","the number of distinct lpns is at most (blocks − 1) × pages_per_block − 1"],
T:[["run(4, 4, list(range(8)))","(1.0, 0)"],["run(4, 4, list(range(8)) * 3)","(1.0, 2)"],["run(4, 4, [0, 1] * 20)","(1.0, 6)"],["run(4, 4, [x for i in range(12) for x in (100 + i % 9, i % 2)])","(1.33, 4)"],["run(4, 4, list(range(10)) + [0, 1, 2] * 10)","(1.1, 7)"],["run(5, 4, [x for i in range(20) for x in (100 + i % 10, i % 2)])","(1.15, 7)"],["run(4, 4, [])","(1.0, 0)"]],
h:["Track where each logical page lives and which slots of each block are still valid."],
hz:["Out-of-place writes leave invalid pages behind; garbage collection reclaims a block by copying its still-valid pages elsewhere and erasing it. Those copies are the extra writes that make write amplification exceed 1. Greedy victim choice (fewest valid pages) minimises copying.","Keep, per block, a dict slot → lpn of valid pages and a count of used slots; a map lpn → (block, slot); a free list; and the active block. A private program step writes into the active block (switching to the next free block when full) and counts a flash write. <code>write</code> invalidates, loops GC while the active block is full and nothing is free, then programs.","GC: <code>victim = min(full_blocks, key=lambda b: (len(valid[b]), b))</code>; take its valid lpns in slot order; clear it, <code>used = 0</code>, <code>erases += 1</code>, append to free; reprogram each lpn (update the lpn map). Host writes count only in <code>write</code>."],
sol:R`class FTL:
    def __init__(self, blocks, pages_per_block):
        self.ppb = pages_per_block
        self.valid = [dict() for _ in range(blocks)]
        self.used = [0] * blocks
        self.where = {}
        self.free = list(range(1, blocks))
        self.active = 0
        self.host = self.nand = self.erases = 0

    def _program(self, lpn):
        if self.used[self.active] == self.ppb:
            self.active = self.free.pop(0)
        b = self.active
        slot = self.used[b]
        self.used[b] += 1
        self.valid[b][slot] = lpn
        self.where[lpn] = (b, slot)
        self.nand += 1

    def _gc(self):
        full = [b for b in range(len(self.used)) if b != self.active and self.used[b] == self.ppb]
        victim = min(full, key=lambda b: (len(self.valid[b]), b))
        moving = list(self.valid[victim].values())
        self.valid[victim] = {}
        self.used[victim] = 0
        self.erases += 1
        self.free.append(victim)
        for lpn in moving:
            self._program(lpn)

    def write(self, lpn):
        self.host += 1
        if lpn in self.where:
            b, slot = self.where.pop(lpn)
            del self.valid[b][slot]
        while self.used[self.active] == self.ppb and not self.free:
            self._gc()
        self._program(lpn)

    def write_amplification(self):
        return round(self.nand / self.host, 2) if self.host else 1.0`,
why:`When writes overwrite data in the same order they were written (a log, or the same two pages over and over), whole blocks become invalid and GC copies nothing: write amplification stays 1.0. Mixing cold data that's written once with hot data that's rewritten constantly leaves blocks partly valid, so GC must copy cold pages again and again (1.33 in the test). Real SSDs reduce this with over-provisioning (spare blocks), separating hot and cold data, and TRIM.`,
w:["Overwrite pages in place.","Out-of-place writes plus greedy garbage collection of the block with the fewest valid pages.",["lpn → (block, slot) map and per-block valid slots","program into the active block, switching when full","GC: erase the emptiest full block, re-program its valid pages","count host and flash writes separately"],"Counting the pages GC copies as host writes, which hides the amplification."]});

// ---------- hw.gpu ----------
P({id:"xf41",tp:"sys",c:"hw.gpu",t:"Warps, divergence and coalescing (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`A GPU runs threads in <b>warps</b> of 32 that execute the same instruction together. <code>warps(n_threads)</code> is how many warps n threads need. <code>passes(conds)</code> takes each thread's branch condition, in thread order: a warp whose threads all agree runs the branch in 1 pass, but a warp that <b>diverges</b> (some True, some False) must run both sides one after the other, 2 passes; return the total over all warps. <code>transactions(addrs)</code> is how many 128-byte memory segments a warp's addresses touch: the fewer, the better coalesced. Fill the blanks.`,
sig:"warps(n_threads) / passes(conds) / transactions(addrs)",
st:R`def warps(n_threads, warp=32):
    return (n_threads + ___) // warp

def passes(conds, warp=32):
    total = 0
    for i in range(0, len(conds), warp):
        group = conds[i:i + warp]
        total += 2 if (any(group) and not ___(group)) else 1
    return total

def transactions(addrs, segment=128):
    return len({a ___ segment for a in addrs})`,
T:[["[warps(100), warps(64), warps(0), warps(1)]","[4, 2, 0, 1]"],["passes([True] * 64)","2"],["passes([i % 2 == 0 for i in range(64)])","4"],["passes([i < 32 for i in range(64)])","2"],["[transactions([4 * i for i in range(32)]), transactions([4 * i * 32 for i in range(32)]), transactions([8 * i for i in range(32)])]","[1, 32, 2]"]],
h:["Round up.","Divergent means not all agree.","Which segment holds an address?"],
hz:["Threads are grouped into warps of 32 that share one instruction stream (SIMT). If threads of one warp take different branch directions, the warp runs both paths with some threads masked off. Memory is fetched in aligned segments, so neighbouring threads reading neighbouring addresses share transactions.","Ceiling division rounds the warp count up. A warp diverges when <code>any</code> thread is True but not <code>all</code> are. The segment number of an address is its floor division by the segment size; count distinct ones.","Blanks: <code>warp - 1</code>, <code>all</code>, <code>//</code>."],
sol:R`def warps(n_threads, warp=32):
    return (n_threads + warp - 1) // warp

def passes(conds, warp=32):
    total = 0
    for i in range(0, len(conds), warp):
        group = conds[i:i + warp]
        total += 2 if (any(group) and not all(group)) else 1
    return total

def transactions(addrs, segment=128):
    return len({a // segment for a in addrs})`,
why:`Branching on <code>i % 2</code> makes every warp diverge and doubles the work, while branching on <code>i &lt; 32</code> splits exactly at a warp boundary and costs nothing extra. 32 threads reading consecutive 4-byte floats touch one 128-byte segment; a stride of 32 floats makes each thread need its own transaction, 32× the memory traffic. That's why GPU code stores arrays so that thread i reads element i.`,
w:["Count threads, not warps.","Warps of 32 share instructions and memory transactions.",["ceil(n / 32) warps","diverged warp = any and not all → 2 passes","segment = addr // 128, count distinct"],"Counting divergence per thread instead of per warp."]});

P({id:"nf58",tp:"sys",c:"hw.gpu",t:"Roofline: compute-bound, memory-bound, and LLM decode speed",d:"H",pr:2,
p:`A kernel needs <code>flops</code> operations and moves <code>bytes_moved</code> bytes. On a chip with <code>peak_tflops</code> (10¹² FLOP/s) and <code>bw_tb_s</code> (10¹² bytes/s), its time is the larger of compute time and memory time. Write <code>kernel_time_us(flops, bytes_moved, peak_tflops, bw_tb_s)</code> returning <code>(microseconds rounded to 2, "compute" or "memory")</code> (compute on a tie). When an LLM generates one token per sequence for a batch, it reads all weights once (<code>params_b</code> billion parameters × <code>bytes_per</code>) and does 2 × params × batch FLOPs. Write <code>tokens_per_s(params_b, bytes_per, batch, peak_tflops, bw_tb_s)</code>: batch ÷ the step time, rounded to 1. Write <code>ridge_batch(bytes_per, peak_tflops, bw_tb_s)</code>: the smallest batch at which compute time is at least memory time.`,
sig:"kernel_time_us(...) / tokens_per_s(...) / ridge_batch(...)",st:R`def kernel_time_us(flops, bytes_moved, peak_tflops, bw_tb_s):
    pass

def tokens_per_s(params_b, bytes_per, batch, peak_tflops, bw_tb_s):
    pass

def ridge_batch(bytes_per, peak_tflops, bw_tb_s):
    pass`,
cons:["all sizes and rates are positive"],
T:[["kernel_time_us(2 * 4096 ** 3, 3 * 4096 ** 2 * 2, 1000, 3.35)","(137.44, 'compute')"],["kernel_time_us(2 * 4096 ** 2, 4096 ** 2 * 2 + 4096 * 4, 1000, 3.35)","(10.02, 'memory')"],["[tokens_per_s(70, 2, 1, 1000, 3.35), tokens_per_s(70, 2, 64, 1000, 3.35), tokens_per_s(70, 2, 1024, 1000, 3.35)]","[23.9, 1531.4, 7142.9]"],["tokens_per_s(8, 1, 1, 400, 1.0)","125.0"],["[ridge_batch(2, 1000, 3.35), ridge_batch(1, 400, 1.0), ridge_batch(0.5, 2000, 8)]","[299, 200, 63]"]],
h:["Time is the max of two times; batching multiplies FLOPs but not weight reads."],
hz:["The roofline model: a kernel is limited either by arithmetic (FLOPs ÷ peak) or by memory traffic (bytes ÷ bandwidth), whichever takes longer. Arithmetic intensity (FLOPs per byte) decides which. LLM decoding at batch 1 does about 1 FLOP per byte of weights, far below a GPU's ridge point of hundreds.","Compute both times in seconds and take the max. For decoding, memory time is weights ÷ bandwidth (independent of batch) and compute time grows with batch, so throughput rises almost linearly with batch until the two meet. That meeting point solves 2·P·B / peak = P·bytes / bw.","<code>compute = flops / (peak * 1e12)</code>, <code>memory = bytes / (bw * 1e12)</code>. Tokens: <code>batch / max(weights / bw, 2 * P * batch / peak)</code>. Ridge: <code>math.ceil(peak * bytes_per / (2 * bw))</code>."],
sol:R`import math

def kernel_time_us(flops, bytes_moved, peak_tflops, bw_tb_s):
    compute = flops / (peak_tflops * 1e12)
    memory = bytes_moved / (bw_tb_s * 1e12)
    return round(max(compute, memory) * 1e6, 2), ("compute" if compute >= memory else "memory")

def tokens_per_s(params_b, bytes_per, batch, peak_tflops, bw_tb_s):
    weights = params_b * 1e9 * bytes_per
    t_mem = weights / (bw_tb_s * 1e12)
    t_compute = 2 * params_b * 1e9 * batch / (peak_tflops * 1e12)
    return round(batch / max(t_mem, t_compute), 1)

def ridge_batch(bytes_per, peak_tflops, bw_tb_s):
    return math.ceil(peak_tflops * bytes_per / (2 * bw_tb_s))`,
why:`A large matrix multiply (4096³) is compute-bound, but a matrix–vector product of the same matrix is memory-bound and runs at a tiny fraction of peak. A 70B model in 16-bit generates only ~24 tokens/s for one user because every token rereads 140 GB of weights; batching 64 users gives ~64× the throughput for almost the same step time. That's why serving systems batch requests, and why quantising weights (fewer bytes per parameter) speeds up decoding.`,
w:["Divide FLOPs by peak and ignore memory.","Take the max of compute and memory time; batching raises FLOPs per byte of weights.",["compute and memory times in seconds","max decides the bound","decode step = max(weights / bw, 2·P·B / peak)","ridge batch = ceil(peak · bytes / (2 · bw))"],"Mixing tera (10¹²) and giga (10⁹) units."]});

// ---------- hw.ai ----------
P({id:"xf42",tp:"sys",c:"hw.ai",t:"Fix the INT8 quantiser",d:"E",pr:1,kind:"bug",
p:`Symmetric quantisation stores each weight as a small signed integer times a shared scale. For <code>bits</code> bits the largest level is <code>qmax = 2 ** (bits - 1) - 1</code> (127 for 8 bits), the scale is <code>max(|x|) / qmax</code> (1.0 if every value is 0), and each value becomes <code>round(x / scale)</code>, clamped to <code>[-qmax, qmax]</code>. <code>quantize(xs, bits)</code> returns <code>(levels, scale)</code>, <code>dequantize(q, scale)</code> turns levels back into numbers, <code>max_error(xs, bits)</code> is the largest round-trip error (rounded to 4), and <code>model_gb(params_b, bits)</code> is the size of the weights in GB. The code has 3 bugs. Fix them.`,
sig:"quantize(xs, bits) / dequantize(q, scale) / max_error(xs, bits) / model_gb(params_b, bits)",
st:R`def quantize(xs, bits):
    qmax = 2 ** bits - 1
    peak = max((abs(x) for x in xs), default=0)
    scale = peak / qmax if peak else 1.0
    q = [max(-qmax, min(qmax, round(x / scale))) for x in xs]
    return q, scale

def dequantize(q, scale):
    return [v / scale for v in q]

def max_error(xs, bits):
    q, s = quantize(xs, bits)
    return round(max((abs(a - b) for a, b in zip(xs, dequantize(q, s))), default=0.0), 4)

def model_gb(params_b, bits):
    return round(params_b * bits, 1)`,
T:[["quantize([0.5, -1.0, 0.25, 1.0], 8)[0]","[64, -127, 32, 127]"],["quantize([2.0, -1.0, 0.1], 4)[0]","[7, -4, 0]"],["[max_error([0.5, -1.0, 0.25, 1.0], 8), max_error([0.5, -1.0, 0.25, 1.0], 4), max_error([0.3, -0.7, 0.05], 8)]","[0.0039, 0.0714, 0.0024]"],["quantize([0.0, 0.0], 8)","([0, 0], 1.0)"],["[model_gb(7, 16), model_gb(70, 4), model_gb(8, 8)]","[14.0, 35.0, 8.0]"]],
h:["One bit is the sign.","Levels times scale gives the value back.","Bits to bytes."],
hz:["Symmetric quantisation maps the range [−max|x|, max|x|] onto the integers [−qmax, qmax]; one bit is used for the sign, so 8 bits give ±127. Dequantising multiplies the level by the scale. Weight memory is parameters × bits ÷ 8 bytes.","qmax must be <code>2 ** (bits - 1) - 1</code>. Since <code>q = x / scale</code>, the inverse is <code>q * scale</code>. Billions of parameters × bits ÷ 8 gives GB directly.","Fixes: <code>qmax = 2 ** (bits - 1) - 1</code>; <code>v * scale</code>; <code>round(params_b * bits / 8, 1)</code>."],
sol:R`def quantize(xs, bits):
    qmax = 2 ** (bits - 1) - 1
    peak = max((abs(x) for x in xs), default=0)
    scale = peak / qmax if peak else 1.0
    q = [max(-qmax, min(qmax, round(x / scale))) for x in xs]
    return q, scale

def dequantize(q, scale):
    return [v * scale for v in q]

def max_error(xs, bits):
    q, s = quantize(xs, bits)
    return round(max((abs(a - b) for a, b in zip(xs, dequantize(q, s))), default=0.0), 4)

def model_gb(params_b, bits):
    return round(params_b * bits / 8, 1)`,
why:`With 8 bits the worst error is half a step, 1/254 ≈ 0.0039 of the largest weight; with 4 bits only 7 levels remain on each side and the error grows to 0.07. A 70B model shrinks from 140 GB in 16-bit to 35 GB in 4-bit, which is the difference between needing two large GPUs and one. One large outlier stretches the scale for everyone, which is why real schemes use a separate scale per channel or per small group.`,
w:["Use all 2^bits levels for magnitudes.","One sign bit, a shared scale, round and clamp; multiply to undo.",["qmax = 2^(bits−1) − 1","scale = max|x| / qmax","q = clamp(round(x / scale))","x ≈ q × scale; size = params × bits / 8"],"Forgetting the clamp or the all-zero case."]});

P({id:"nf59",tp:"sys",c:"hw.ai",t:"Simulate a systolic array, cycle by cycle",d:"H",pr:3,
p:`A TPU-style <b>output-stationary systolic array</b> multiplies an m×k matrix A by a k×n matrix B with an m×n grid of processing elements (PEs). Every cycle, values move one step: A values flow right along rows, B values flow down columns. Row i of A enters PE (i, 0) <b>skewed</b>: <code>A[i][t - i]</code> enters at cycle t (if 0 ≤ t − i &lt; k). Column j of B enters PE (0, j) as <code>B[t - j][j]</code>. Each other PE receives the A value its left neighbour held in the previous cycle and the B value its upper neighbour held. After moving, every PE holding both an A and a B value adds their product to its own accumulator. In these formulas t starts at 0, but the cycles you return are counted from 1 (t = 0 is cycle 1). Write <code>systolic(A, B)</code> returning <code>(C, cycles, utilisation)</code>: the product, the last cycle in which any PE did a multiply, and useful multiplies ÷ (m·n·cycles) rounded to 3.`,
sig:"systolic(A, B)",st:R`def systolic(A, B):
    pass`,
cons:["1 ≤ m, k, n ≤ 16","len(A[0]) == len(B)"],
T:[["systolic([[1, 2], [3, 4]], [[5, 6], [7, 8]])","([[19, 22], [43, 50]], 4, 0.5)"],["systolic([[1, 2, 3]], [[1], [2], [3]])","([[14]], 3, 1.0)"],["systolic([[1, 0], [0, 1], [2, 2]], [[1, 2, 3], [4, 5, 6]])","([[1, 2, 3], [4, 5, 6], [10, 14, 18]], 6, 0.333)"],["systolic([[2]], [[3]])","([[6]], 1, 1.0)"],["systolic([[1] * 8] * 8, [[1] * 8] * 8)[1:]","(22, 0.364)"]],
h:["Keep two grids of registers (A moving right, B moving down) and update both from the previous cycle's values."],
hz:["A systolic array reuses each loaded value many times: an A value is used by every PE in its row as it flows right, a B value by every PE in its column. The skew makes A[i][s] and B[s][j] meet in PE (i, j) at the same cycle, s + i + j. The cost is a fill and drain time, so small matrices leave many PEs idle.","Simulate registers: at each cycle build new grids where column 0 (or row 0) takes the skewed input and every other PE takes its neighbour's old value. Then, for each PE with both values present, multiply-accumulate and note the cycle. Stop once all inputs have passed (after about m + n + k cycles).","Use <code>None</code> for empty registers. For t from 0: new_a[i][0] = A[i][t − i] if in range, else new_a[i][j] = a[i][j − 1]; similarly for B. Then accumulate, <code>last = t + 1</code> if any multiply happened. Stop when t exceeds m + n + k. Utilisation = m·n·k / (m·n·last)."],
sol:R`def systolic(A, B):
    m, k, n = len(A), len(B), len(B[0])
    acc = [[0] * n for _ in range(m)]
    a_reg = [[None] * n for _ in range(m)]
    b_reg = [[None] * n for _ in range(m)]
    last, t = 0, 0
    while t <= m + n + k:
        new_a = [[None] * n for _ in range(m)]
        new_b = [[None] * n for _ in range(m)]
        for i in range(m):
            for j in range(n):
                if j == 0:
                    s = t - i
                    new_a[i][j] = A[i][s] if 0 <= s < k else None
                else:
                    new_a[i][j] = a_reg[i][j - 1]
                if i == 0:
                    s = t - j
                    new_b[i][j] = B[s][j] if 0 <= s < k else None
                else:
                    new_b[i][j] = b_reg[i - 1][j]
        a_reg, b_reg = new_a, new_b
        busy = False
        for i in range(m):
            for j in range(n):
                if a_reg[i][j] is not None and b_reg[i][j] is not None:
                    acc[i][j] += a_reg[i][j] * b_reg[i][j]
                    busy = True
        t += 1
        if busy:
            last = t
    return acc, last, round(k / last, 3)`,
why:`The multiply finishes after m + n + k − 2 cycles: k cycles of real work plus the time for the skewed wave to cross the grid. For an 8×8 array and k = 8 that's 22 cycles with only 36% of the PEs busy on average, but a long k (thousands, as in real layers) amortises the fill and drain and pushes utilisation toward 100%. Each value is read from memory once and used m or n times, which is how TPUs reach huge FLOP rates with modest memory bandwidth.`,
w:["Just compute the matrix product and guess the cycle count.","Model registers that shift every cycle, with skewed inputs so matching A and B values meet.",["two register grids, None = empty","edge PEs take skewed inputs","others copy the neighbour's previous value","multiply-accumulate where both present; track the last busy cycle"],"Updating registers in place, so a value races across the whole row in one cycle."]});

// ---------- hints for the older problems (caches to AI) ----------
PX("hw9",{cons:["0 ≤ len(addrs) ≤ 10⁵","block and lines are positive"],hz:[
"In a direct-mapped cache every block has exactly one line it can live in: line = block number mod number of lines. A hit means that line already holds the same block.",
"Keep a list of what block each line holds (None at first). For each address compute the block number and its line, compare, then store the block in that line either way.",
"<code>b = a // block</code>; <code>i = b % lines</code>; <code>if held[i] == b: hits += 1</code> <code>else: held[i] = b</code>."]});
PX("hw10",{cons:["0 ≤ len(levels) ≤ 5","0 ≤ miss_rate ≤ 1"],hz:[
"Average memory access time = hit time + miss rate × miss penalty. With several levels, a miss in one level costs the average access time of the next level.",
"Start from main memory's latency and work inwards: each level's AMAT uses the next level's AMAT as its miss penalty.",
"<code>t = memory_ns</code>; for <code>(hit, miss)</code> in <code>reversed(levels)</code>: <code>t = hit + miss * t</code>; return <code>round(t, 2)</code>."]});
PX("hw11",{cons:["field sizes are 1, 2, 4 or 8","0 ≤ len(fields) ≤ 100"],hz:[
"Natural alignment: a field of size s starts at an offset that's a multiple of s. The struct's size is rounded up to a multiple of its largest field so arrays of it stay aligned.",
"Walk the fields keeping the current offset: round it up to the field's size, then add the size. At the end round the total up to the largest field size.",
"Round up with <code>(off + f - 1) // f * f</code>; then <code>off += f</code>; finally round <code>off</code> up to <code>max(fields, default=1)</code>."]});
PX("zs27",{cons:["0 ≤ n < 256^size","1 ≤ size ≤ 8"],hz:[
"Little-endian stores the least significant byte first; big-endian stores the most significant byte first. Byte i (from the low end) of n is <code>(n &gt;&gt; 8i) &amp; 0xFF</code>.",
"Build the little-endian list by extracting bytes from the low end, and reverse it for big-endian. To read bytes back, put them in little-endian order and add each byte shifted by 8 × its position. Swapping is writing little and reading big.",
"<code>bs = [(n &gt;&gt; (8 * i)) &amp; 0xFF for i in range(size)]</code>; reverse for big. <code>from_bytes</code>: reverse if big, then <code>sum(b &lt;&lt; (8 * i) ...)</code>. <code>swap32(n) = from_bytes(to_bytes(n, 4, 'little'), 'big')</code>."]});
PX("hw12",{cons:["level in {0, 1, 5, 6, 10}","1 ≤ disks ≤ 100"],hz:[
"RAID levels trade capacity for redundancy: RAID 0 stripes with no redundancy, RAID 1 mirrors, RAID 5 and 6 spend one or two disks' worth on parity, RAID 10 mirrors pairs.",
"First check the minimum number of disks (and an even count for RAID 10); then the usable capacity is the number of data disks times the disk size.",
"Look up <code>need[level]</code> and return 0 if short; data disks: 0 → n, 1 → 1, 5 → n − 1, 6 → n − 2, 10 → n // 2; multiply by <code>size</code>."]});
PX("zs28",{cons:["0 ≤ n ≤ 10⁶","kind is 'hdd' or 'ssd'"],hz:[
"A random HDD read pays seek time, rotational latency (half a revolution on average) and transfer time; an SSD read pays a small fixed latency plus transfer.",
"At 7200 rpm one revolution is 60000/7200 ms, so the average wait is half that. Transfer time is block size ÷ throughput, converted to ms (1 MB = 1000 KB). Multiply the per-read cost by n.",
"HDD: <code>9 + 0.5 * 60000 / 7200 + block_kb / 1000 / 150 * 1000</code>; SSD: <code>0.1 + block_kb / 1000 / 2000 * 1000</code>; return <code>round(n * per, 1)</code>."]});
PX("hw13",{cons:["0 ≤ n ≤ 10⁹","1 ≤ block_dim ≤ 1024"],hz:[
"A GPU kernel launches whole blocks of threads; you need enough blocks to give every element a thread, so the count is rounded up, and the extra threads in the last block do nothing.",
"Blocks = ceiling of n ÷ block_dim. Idle threads = threads launched (blocks × block_dim) minus n.",
"<code>blocks = (n + block_dim - 1) // block_dim</code>; return <code>(blocks, blocks * block_dim - n)</code>."]});
PX("zs29",{cons:["32 ≤ threads_per_block ≤ 1024","regs and shared memory are non-negative"],hz:[
"How many blocks an SM can hold at once is limited by several resources: threads, a maximum block count, registers and shared memory. The tightest limit wins. Occupancy is the share of the SM's thread slots in use.",
"Compute the number of blocks each limit allows (2048 ÷ threads, 32, 65536 ÷ (regs × threads), 100 ÷ shared KB when shared memory is used) and take the minimum. Occupancy = blocks × threads ÷ 2048.",
"<code>limits = [2048 // t, 32, 65536 // (r * t)]</code>, append <code>int(100 // smem)</code> if smem; <code>min(limits)</code>; occupancy <code>round(b * t / 2048, 2)</code>."]});
PX("hw14",{cons:["1 ≤ m, n, k ≤ 10⁵","bytes_per in {1, 2, 4}"],hz:[
"A matrix multiply does a multiply and an add for each of m·n·k combinations: 2·m·n·k FLOPs. At minimum it reads both inputs (m·k and k·n numbers) and writes the m·n output. Arithmetic intensity is FLOPs per byte moved.",
"Count numbers moved, multiply by bytes per number, and divide FLOPs by that. Big square matrices reuse each number many times (high intensity); a matrix–vector product (m = 1) uses each weight once (intensity about 1).",
"<code>flops = 2 * m * n * k</code>; <code>moved = (m * k + k * n + m * n) * bytes_per</code>; return <code>(flops, moved, round(flops / moved, 1))</code>."]});
PX("zs30",{cons:["0 < params_b ≤ 10⁴","dtype in fp32, fp16, bf16, int8, int4"],hz:[
"Weights need bytes per parameter × number of parameters: 4 for fp32, 2 for fp16/bf16, 1 for int8, 0.5 for int4. Training with Adam in mixed precision needs about 16 bytes per parameter (weights, gradients, fp32 master weights, two optimizer moments).",
"With parameters given in billions and GB = 10⁹ bytes, the GB figure is simply params_b × bytes per parameter.",
"Use a dict <code>BYTES</code>; <code>round(params_b * BYTES[dtype], 1)</code>; training: <code>round(params_b * 16, 1)</code>."]});
}
