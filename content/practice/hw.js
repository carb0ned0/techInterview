// Practice for the "How computers work" lessons: binary, logic, CPUs, caches, memory, storage,
// GPUs and number formats, as small runnable programs, plus written exercises.

// ---------- hw.binary ----------
P({id:"hw1",tp:"sys",c:"hw.binary",t:"Decimal to binary by hand",d:"E",pr:1,p:`Write <code>to_binary(n)</code> returning the binary digits of a non-negative integer as a string, without using <code>bin()</code> or <code>format()</code>.`,
sig:"to_binary(n)",
T:[["to_binary(13)","'1101'"],["to_binary(0)","'0'"],["to_binary(1)","'1'"],["to_binary(255)","'11111111'"],["to_binary(1024)","'10000000000'"]],
h:[`Repeatedly take n % 2 (the lowest bit) and divide n by 2. The bits come out in reverse.`],
sol:R`def to_binary(n):
    if n == 0:
        return "0"
    bits = ""
    while n:
        bits = str(n % 2) + bits
        n //= 2
    return bits`,
why:`Every number in a computer is stored like this. 8 bits (a byte) hold 0–255; 32 bits hold about 4.3 billion values.`,
w:["Trying powers of two from the top works but needs the largest power first.","Peel off the lowest bit with % 2, shift right with // 2.",["n == 0 → '0'","while n: prepend n % 2, n //= 2","return the string"],"Forgetting the zero case returns an empty string."]});

P({id:"hw2",tp:"sys",c:"hw.binary",t:"Parse a number in any base",d:"E",pr:2,p:`Write <code>parse(s, base)</code> converting a string of digits in base 2–16 (digits 0–9 then a–f, any case) to an integer, without <code>int(s, base)</code>.`,
sig:"parse(s, base)",
T:[["parse('1101', 2)","13"],["parse('ff', 16)","255"],["parse('FF', 16)","255"],["parse('777', 8)","511"],["parse('0', 10)","0"]],
h:[`Horner's rule: value = value * base + digit, left to right.`,`<code>"0123456789abcdef".index(ch.lower())</code> gives a digit's value.`],
sol:R`def parse(s, base):
    digits = "0123456789abcdef"
    value = 0
    for ch in s:
        value = value * base + digits.index(ch.lower())
    return value`,
why:`Hexadecimal is binary in groups of 4 bits (one hex digit = one nibble), which is why memory addresses and colours (#ff8800) use it.`,
w:["Summing digit × base^position needs the positions counted from the right.","Horner's rule: shift left by one digit, add the new digit.",["value = 0","for each character: value = value * base + digit","return value"],"Uppercase hex is common: normalise case first."]});

P({id:"hw3",tp:"sys",c:"hw.binary",t:"Human-readable sizes",d:"E",pr:2,p:`Write <code>human(n)</code> formatting a byte count with binary units (1 KiB = 1024 bytes): <code>B, KiB, MiB, GiB, TiB</code>. Use one decimal place for everything above bytes, like <code>"1.5 KiB"</code>, and <code>"512 B"</code> for bytes.`,
sig:"human(n)",
T:[["human(512)","'512 B'"],["human(1536)","'1.5 KiB'"],["human(1048576)","'1.0 MiB'"],["human(5 * 1024 ** 3 + 1024 ** 3 // 2)","'5.5 GiB'"],["human(3 * 1024 ** 4)","'3.0 TiB'"]],
h:[`Divide by 1024 while the value is at least 1024 and there's a bigger unit.`],
sol:R`def human(n):
    units = ["B", "KiB", "MiB", "GiB", "TiB"]
    i, v = 0, float(n)
    while v >= 1024 and i < len(units) - 1:
        v /= 1024
        i += 1
    return f"{n} B" if i == 0 else f"{v:.1f} {units[i]}"`,
why:`Disk makers use 1 GB = 10⁹ bytes, operating systems often use 1 GiB = 2³⁰: that's why a "1 TB" drive shows as about 931 GiB.`,
w:["A chain of if statements per unit is repetitive.","Divide by 1024 until it fits.",["v = n, unit index 0","while v ≥ 1024: v /= 1024, next unit","Format with one decimal (bytes as an integer)"],"KB (1000) and KiB (1024) differ by 7% at the GiB scale and 10% at TiB."]});

// ---------- hw.logic ----------
P({id:"hw4",tp:"sys",c:"hw.logic",t:"Build a full adder from gates",d:"E",pr:1,p:`A full adder adds three bits (a, b and a carry in) and outputs a sum bit and a carry out. Write <code>full_adder(a, b, c)</code> returning <code>(sum, carry)</code> using only the bit operators <code>&amp;</code>, <code>|</code> and <code>^</code>.`,
sig:"full_adder(a, b, c)",
T:[["full_adder(0, 0, 0)","(0, 0)"],["full_adder(1, 0, 0)","(1, 0)"],["full_adder(1, 1, 0)","(0, 1)"],["full_adder(1, 1, 1)","(1, 1)"],["[full_adder(a, b, c) for a in (0, 1) for b in (0, 1) for c in (0, 1)]","[(0, 0), (1, 0), (1, 0), (0, 1), (1, 0), (0, 1), (0, 1), (1, 1)]"]],
h:[`sum = a ^ b ^ c (odd number of 1s).`,`carry = (a &amp; b) | (c &amp; (a ^ b)): at least two 1s.`],
sol:R`def full_adder(a, b, c):
    s = a ^ b ^ c
    carry = (a & b) | (c & (a ^ b))
    return s, carry`,
why:`Chain 64 full adders and you can add 64-bit numbers: that's the heart of a CPU's ALU.`,
w:["Writing all eight cases as if statements works but hides the structure.","Sum is parity; carry is 'at least two ones'.",["s = a ^ b ^ c","carry = (a & b) | (c & (a ^ b))","return (s, carry)"],"Use bit operators, not and/or: on 0/1 ints they give the same answer, but & | ^ are the gates."]});

P({id:"hw5",tp:"sys",c:"hw.logic",t:"Ripple-carry addition",d:"M",pr:2,p:`Add two binary numbers given as lists of bits, <b>least significant bit first</b>, the way hardware does: one full adder per bit, passing the carry along. Return the result bits (LSB first), including a final carry bit if it's 1.`,
sig:"ripple_add(a, b)",
T:[["ripple_add([1, 0, 1], [1, 1, 0])","[0, 0, 0, 1]"],["ripple_add([0], [0])","[0]"],["ripple_add([1, 1, 1, 1], [1])","[0, 0, 0, 0, 1]"],["ripple_add([1, 0], [0, 1])","[1, 1]"]],
h:[`Pad the shorter list with zeros. For each position compute sum and carry as in a full adder.`],
sol:R`def ripple_add(a, b):
    n = max(len(a), len(b))
    a, b = a + [0] * (n - len(a)), b + [0] * (n - len(b))
    out, c = [], 0
    for x, y in zip(a, b):
        out.append(x ^ y ^ c)
        c = (x & y) | (c & (x ^ y))
    if c:
        out.append(1)
    return out`,
why:`The carry has to ripple through every bit, so a 64-bit ripple adder is slow; real CPUs use carry-lookahead adders that compute carries in parallel.`,
w:["Converting to ints and back skips the point of the exercise.","One full adder per bit, carry chained.",["Pad both lists to the same length","For each bit: sum = x ^ y ^ c, new carry","Append a final carry if set"],"5 + 3 = 8 is [1,0,1] + [1,1,0] → [0,0,0,1] (LSB first)."]});

// ---------- hw.transistor ----------
P({id:"hw6",tp:"sys",c:"hw.transistor",t:"Everything from NAND",d:"M",pr:2,p:`NAND is "universal": any logic circuit can be built from it alone (it's also the cheapest gate to make with transistors). Using only the provided <code>nand(a, b)</code>, write <code>gates(a, b)</code> returning <code>(NOT a, a AND b, a OR b, a XOR b)</code>. Don't use <code>&amp; | ^ ~ not and or</code>.`,
sig:"gates(a, b)",
setup:R`def nand(a, b):
    return 0 if (a == 1 and b == 1) else 1`,
T:[["gates(0, 0)","(1, 0, 0, 0)"],["gates(0, 1)","(1, 0, 1, 1)"],["gates(1, 0)","(0, 0, 1, 1)"],["gates(1, 1)","(0, 1, 1, 0)"]],
h:[`NOT a = nand(a, a). AND = NOT(NAND).`,`OR a b = nand(NOT a, NOT b). XOR: with n = nand(a, b), it's nand(nand(a, n), nand(b, n)).`],
sol:R`def gates(a, b):
    n_a = nand(a, a)
    n_b = nand(b, b)
    g_and = nand(nand(a, b), nand(a, b))
    g_or = nand(n_a, n_b)
    n = nand(a, b)
    g_xor = nand(nand(a, n), nand(b, n))
    return n_a, g_and, g_or, g_xor`,
why:`Chip makers build huge circuits out of a few standard cells; NAND (and NOR) are favourites because they need only 4 transistors in CMOS.`,
w:["Trying random combinations is slow.","Build NOT first, then AND, then OR by De Morgan.",["NOT a = nand(a, a)","AND = NOT(nand(a, b)); OR = nand(NOT a, NOT b)","XOR = nand(nand(a, n), nand(b, n)) with n = nand(a, b)"],"De Morgan: a OR b = NOT(NOT a AND NOT b)."]});

// ---------- hw.chips ----------
P({id:"hw7",tp:"sys",c:"hw.chips",t:"Chip yield: why big chips cost more",d:"E",pr:3,p:`Defects land randomly on a wafer. With <code>D</code> defects per cm² and a die of area <code>A</code> cm², the chance a die has no defect is about e<sup>−D·A</sup> (Poisson model). Write <code>good_dies(n_dies, area, density)</code> returning the expected number of working dies, rounded down to an integer.`,
sig:"good_dies(n_dies, area, density)",
T:[["good_dies(600, 1.0, 0.1)","542"],["good_dies(150, 4.0, 0.1)","100"],["good_dies(1000, 0.5, 0.0)","1000"],["good_dies(100, 8.0, 0.5)","1"]],
h:[`<code>import math</code>; yield = math.exp(-density * area); multiply and use int().`],
sol:R`import math
def good_dies(n_dies, area, density):
    return int(n_dies * math.exp(-density * area))`,
why:`Doubling die area roughly halves the dies per wafer and also lowers the fraction that work, so cost rises faster than area. That's why AMD and Apple split big designs into smaller chiplets.`,
w:["Assuming every die works ignores defects.","Poisson yield: probability of zero defects.",["yield = e^(−D·A)","good = n_dies × yield","Round down"],"A 4× bigger die here gives only 100 good dies out of 150 instead of 542 out of 600."]});

// ---------- hw.cpu ----------
P({id:"hw8",tp:"sys",c:"hw.cpu",t:"A tiny CPU",d:"M",pr:1,p:`Write <code>run(program)</code>, an interpreter for a toy CPU with registers (a dict, all starting at 0) and a program counter. Instructions (tuples):
<ul><li><code>("set", r, value)</code></li><li><code>("add", r1, r2)</code>: r1 = r1 + r2</li><li><code>("dec", r)</code>: r = r − 1</li><li><code>("jnz", r, addr)</code>: if r ≠ 0, jump to instruction index addr</li><li><code>("halt",)</code></li></ul>
Return the registers when it halts (or runs off the end).`,
sig:"run(program)",
setup:R`MUL = [("set", "a", 6), ("set", "b", 7), ("set", "acc", 0),
       ("add", "acc", "a"), ("dec", "b"), ("jnz", "b", 3), ("halt",)]`,
T:[["run(MUL)['acc']","42"],["run([('set', 'x', 5), ('halt',), ('set', 'x', 9)])","{'x': 5}"],["run([])","{}"],["run([('set', 'n', 3), ('set', 's', 0), ('add', 's', 'n'), ('dec', 'n'), ('jnz', 'n', 2)])['s']","6"]],
h:[`Loop while pc &lt; len(program): fetch, decode (look at the first item), execute, and advance pc unless you jumped.`],
sol:R`def run(program):
    reg, pc = {}, 0
    while pc < len(program):
        ins = program[pc]
        op = ins[0]
        if op == "halt":
            break
        if op == "set":
            reg[ins[1]] = ins[2]
        elif op == "add":
            reg[ins[1]] = reg.get(ins[1], 0) + reg.get(ins[2], 0)
        elif op == "dec":
            reg[ins[1]] = reg.get(ins[1], 0) - 1
        elif op == "jnz" and reg.get(ins[1], 0) != 0:
            pc = ins[2]
            continue
        pc += 1
    return reg`,
why:`This fetch–decode–execute loop is what every CPU does billions of times a second. Multiplication here is a loop of additions, which is how simple CPUs did it.`,
w:["Hard-coding the multiplication misses the idea of a general machine.","Fetch, decode, execute, advance the program counter.",["pc = 0; registers default to 0","Dispatch on the opcode","Jumps set pc directly; everything else does pc += 1"],"Registers that were never set read as 0, but don't appear in the returned dict."]});

// ---------- hw.cache ----------
P({id:"hw9",tp:"sys",c:"hw.cache",t:"Direct-mapped cache hits",d:"M",pr:1,p:`A direct-mapped cache has <code>lines</code> lines of <code>block</code> bytes. An address maps to block number <code>addr // block</code>, which can only live in line <code>block_no % lines</code>. Return how many of the byte addresses in <code>addrs</code> are hits (the line already holds that block).`,
sig:"cache_hits(addrs, block, lines)",
T:[["cache_hits([0, 1, 2, 3, 4, 5, 6, 7], 4, 2)","6"],["cache_hits([0, 8, 0, 8], 4, 2)","0"],["cache_hits([0, 8, 0, 8], 4, 4)","2"],["cache_hits([], 4, 2)","0"]],
h:[`Keep a list of which block each line holds (None at first).`],
sol:R`def cache_hits(addrs, block, lines):
    held, hits = [None] * lines, 0
    for a in addrs:
        b = a // block
        i = b % lines
        if held[i] == b:
            hits += 1
        else:
            held[i] = b
    return hits`,
why:`Test two is a conflict miss: blocks 0 and 2 both map to line 0 and keep evicting each other. Associative caches let a block live in any of several lines to avoid this.`,
w:["Treating the cache as a set of recent addresses ignores blocks and line mapping.","Each block has exactly one possible line.",["block = addr // block_size","line = block % lines","Same block already there → hit, else load it"],"Sequential bytes hit because one miss loads the whole block: spatial locality."]});

P({id:"hw10",tp:"sys",c:"hw.cache",t:"Average memory access time",d:"E",pr:2,p:`AMAT = hit time + miss rate × miss penalty, and for several cache levels the miss penalty of one level is the AMAT of the next. <code>levels</code> is a list of <code>(hit_time_ns, miss_rate)</code> from L1 outwards; <code>memory_ns</code> is main memory's latency. Return the AMAT rounded to 2 decimals.`,
sig:"amat(levels, memory_ns)",
T:[["amat([(1, 0.1)], 100)","11.0"],["amat([(1, 0.05), (10, 0.2)], 100)","2.5"],["amat([], 80)","80"],["amat([(4, 0.0)], 100)","4.0"]],
h:[`Work from the outside in: start with memory_ns, then for each level from the last to the first: t = hit + miss_rate * t.`],
sol:R`def amat(levels, memory_ns):
    t = memory_ns
    for hit, miss in reversed(levels):
        t = hit + miss * t
    return round(t, 2)`,
why:`A 5% L1 miss rate and a 20% L2 miss rate make the average access 2.5 ns instead of 100 ns: caches are why CPUs aren't starved by slow RAM.`,
w:["Adding the latencies of all levels overcounts.","Each level's miss cost is the AMAT of everything beyond it.",["t = memory latency","For levels from outermost to L1: t = hit + miss × t","Round"],"Miss rates are local to each level (fraction of that level's accesses that miss)."]});

// ---------- hw.memory ----------
P({id:"hw11",tp:"sys",c:"hw.memory",t:"Struct padding and alignment",d:"M",pr:2,p:`C compilers place each field at an offset that's a multiple of its size (natural alignment), and pad the struct's total size to a multiple of its largest field. Given field sizes in declaration order (1, 2, 4 or 8 bytes), return <code>sizeof</code> the struct.`,
sig:"struct_size(fields)",
T:[["struct_size([1, 4, 1])","12"],["struct_size([4, 1, 1])","8"],["struct_size([1, 8])","16"],["struct_size([8, 4, 2, 1])","16"],["struct_size([])","0"]],
h:[`offset = round up to a multiple of the field size, then add the size.`,`Round the end up to a multiple of the largest field.`],
sol:R`def struct_size(fields):
    off = 0
    for f in fields:
        off = (off + f - 1) // f * f
        off += f
    big = max(fields, default=1)
    return (off + big - 1) // big * big`,
why:`Reordering fields from largest to smallest ([4, 1, 1] instead of [1, 4, 1]) shrinks the struct from 12 to 8 bytes: in an array of millions, that's real memory and cache.`,
w:["Summing the sizes ignores padding.","Align each field, then align the whole struct.",["For each field: round offset up to its size, add the size","Round the total up to the largest field","Empty struct → 0 here"],"The CPU reads aligned data faster; some CPUs fault on misaligned access."]});

// ---------- hw.storage ----------
P({id:"hw12",tp:"sys",c:"hw.storage",t:"RAID usable capacity",d:"E",pr:2,p:`Write <code>raid_capacity(level, disks, size)</code>: usable capacity of an array of equal disks. RAID 0 stripes (all space), RAID 1 mirrors (one disk's worth), RAID 5 uses one disk's worth for parity, RAID 6 two, RAID 10 is mirrored pairs (half). Return 0 if there aren't enough disks (0 needs 2, 1 needs 2, 5 needs 3, 6 needs 4, 10 needs 4 and an even count).`,
sig:"raid_capacity(level, disks, size)",
T:[["raid_capacity(0, 4, 2)","8"],["raid_capacity(1, 2, 4)","4"],["raid_capacity(5, 4, 2)","6"],["raid_capacity(6, 6, 10)","40"],["raid_capacity(10, 4, 3)","6"],["raid_capacity(5, 2, 4)","0"],["raid_capacity(10, 5, 1)","0"]],
h:[`A small dict of minimum disks, then one formula per level.`],
sol:R`def raid_capacity(level, disks, size):
    need = {0: 2, 1: 2, 5: 3, 6: 4, 10: 4}
    if disks < need[level] or (level == 10 and disks % 2):
        return 0
    data = {0: disks, 1: 1, 5: disks - 1, 6: disks - 2, 10: disks // 2}[level]
    return data * size`,
why:`RAID trades capacity for surviving disk failures: RAID 5 survives one, RAID 6 two. RAID is not a backup: deleting a file deletes it on every disk.`,
w:["Memorising sizes per configuration doesn't generalise.","Count data disks per level.",["Check the minimum disk count","data disks: n, 1, n − 1, n − 2, n / 2","Multiply by the disk size"],"Rebuilding a big RAID 5 array after one failure takes hours, and a second failure meanwhile loses everything: why RAID 6 exists."]});

// ---------- hw.gpu ----------
P({id:"hw13",tp:"sys",c:"hw.gpu",t:"Which element does this GPU thread handle?",d:"E",pr:2,p:`On a GPU, a kernel runs as a grid of blocks, each with many threads. In 1-D, a thread's global index is <code>block_idx * block_dim + thread_idx</code>. Write <code>covered(n, block_dim)</code> returning <code>(blocks, idle)</code>: how many blocks you need so every one of n elements gets a thread, and how many threads in the last block have nothing to do.`,
sig:"covered(n, block_dim)",
T:[["covered(1000, 256)","(4, 24)"],["covered(1024, 256)","(4, 0)"],["covered(1, 128)","(1, 127)"],["covered(0, 64)","(0, 0)"]],
h:[`blocks = ceil(n / block_dim) = (n + block_dim − 1) // block_dim.`,`idle = blocks * block_dim − n.`],
sol:R`def covered(n, block_dim):
    blocks = (n + block_dim - 1) // block_dim
    return blocks, blocks * block_dim - n`,
why:`That's why every CUDA kernel starts with <code>if (i &lt; n)</code>: the extra threads in the last block must do nothing.`,
w:["n // block_dim drops the last partial block.","Round up, then count the spare threads.",["blocks = ceil(n / block_dim)","idle = blocks × block_dim − n","Return both"],"Threads run in warps of 32; block sizes are multiples of 32 so no warp is half empty."]});

// ---------- hw.ai ----------
P({id:"hw14",tp:"sys",c:"hw.ai",t:"FLOPs and arithmetic intensity",d:"M",pr:2,p:`Multiplying an m×k matrix by a k×n matrix costs 2·m·n·k floating-point operations and (at minimum) reads both inputs and writes the output. With <code>bytes_per</code> bytes per number, write <code>intensity(m, n, k, bytes_per)</code> returning <code>(flops, bytes_moved, flops_per_byte)</code> with the last rounded to 1 decimal.`,
sig:"intensity(m, n, k, bytes_per)",
T:[["intensity(1024, 1024, 1024, 2)","(2147483648, 6291456, 341.3)"],["intensity(1, 4096, 4096, 2)","(33554432, 33570816, 1.0)"],["intensity(2, 2, 2, 4)","(16, 48, 0.3)"]],
h:[`bytes = (m·k + k·n + m·n) · bytes_per.`],
sol:R`def intensity(m, n, k, bytes_per):
    flops = 2 * m * n * k
    moved = (m * k + k * n + m * n) * bytes_per
    return flops, moved, round(flops / moved, 1)`,
why:`Big matrix multiplies do hundreds of FLOPs per byte, so GPUs/TPUs run them at full speed. A matrix–vector product (m = 1, like generating one token in an LLM) does ~1 FLOP per byte and is limited by memory bandwidth, not compute.`,
w:["Counting only FLOPs hides whether the chip will be waiting for memory.","Arithmetic intensity = work per byte moved.",["flops = 2mnk","bytes = (mk + kn + mn) × bytes per number","ratio, rounded"],"Batching many requests together raises intensity: why LLM servers batch."]});

// ---------- hw.isa ----------
P({id:"hw15",tp:"sys",c:"hw.isa",t:"Decode a RISC-V instruction",d:"M",pr:2,p:`RISC-V R-type instructions pack fields into 32 bits: opcode = bits 0–6, rd = 7–11, funct3 = 12–14, rs1 = 15–19, rs2 = 20–24, funct7 = 25–31. Write <code>decode(word)</code> returning a dict with those six fields.`,
sig:"decode(word)",
T:[["decode(0x00C58533)","{'opcode': 51, 'rd': 10, 'funct3': 0, 'rs1': 11, 'rs2': 12, 'funct7': 0}"],["decode(0x40C58533)['funct7']","32"],["decode(0)","{'opcode': 0, 'rd': 0, 'funct3': 0, 'rs1': 0, 'rs2': 0, 'funct7': 0}"]],
h:[`A field of width w starting at bit s is <code>(word &gt;&gt; s) &amp; ((1 &lt;&lt; w) - 1)</code>.`],
sol:R`def decode(word):
    f = lambda s, w: (word >> s) & ((1 << w) - 1)
    return {"opcode": f(0, 7), "rd": f(7, 5), "funct3": f(12, 3),
            "rs1": f(15, 5), "rs2": f(20, 5), "funct7": f(25, 7)}`,
why:`0x00C58533 is <code>add a0, a1, a2</code> (x10 = x11 + x12); changing funct7 to 32 makes it sub. The CPU's decoder does exactly these shifts and masks in hardware.`,
w:["Converting to a binary string and slicing works but is error-prone about bit order.","Shift right to the field's start, mask its width.",["mask = (1 << width) − 1","field = (word >> start) & mask","Build the dict"],"Bit 0 is the least significant bit, the rightmost in a binary string."]});

// ---------- hw.pipeline ----------
P({id:"hw16",tp:"sys",c:"hw.pipeline",t:"A 2-bit branch predictor",d:"M",pr:1,p:`A 2-bit saturating counter predicts a branch: states 0–1 predict "not taken", 2–3 predict "taken". After each branch, move one step toward the outcome (taken: +1 up to 3; not taken: −1 down to 0). Starting at state <code>start</code>, return how many of the <code>outcomes</code> (True = taken) it predicted correctly.`,
sig:"predict(outcomes, start=1)",
T:[["predict([True] * 10)","9"],["predict([True, True, True, False, True, True, True, False])","5"],["predict([True, False] * 4)","0"],["predict([], 2)","0"],["predict([False, False], 3)","0"]],
h:[`prediction = state ≥ 2. Compare, then update the state with min/max.`],
sol:R`def predict(outcomes, start=1):
    state, right = start, 0
    for taken in outcomes:
        if (state >= 2) == taken:
            right += 1
        state = min(3, state + 1) if taken else max(0, state - 1)
    return right`,
why:`Loops branch "taken" many times then "not taken" once; a 2-bit counter doesn't flip its prediction after a single surprise. Modern predictors are >95% accurate, which matters because a misprediction flushes ~15–20 pipeline stages.`,
w:["A 1-bit predictor mispredicts twice per loop exit.","Hysteresis: two surprises needed to flip.",["Predict taken if state ≥ 2","Count correct predictions","Move the state one step toward the outcome, clamped to 0..3"],"Alternating patterns defeat simple counters: real CPUs also use branch history."]});

P({id:"hw17",tp:"sys",c:"hw.pipeline",t:"Pipeline cycles with stalls",d:"E",pr:2,p:`A k-stage pipeline finishes n instructions in <code>k + n − 1</code> cycles if nothing stalls. Each instruction is <code>(dest, src1, src2)</code>; if an instruction reads a register written by the instruction <b>immediately</b> before it, add <code>stall</code> cycles. Return the total cycles (0 if there are no instructions).`,
sig:"cycles(instrs, k=5, stall=1)",
T:[["cycles([('r1', 'r2', 'r3'), ('r4', 'r1', 'r5'), ('r6', 'r7', 'r8')])","8"],["cycles([('a', 'b', 'c')] * 4, 5, 2)","8"],["cycles([('x', 'y', 'z'), ('w', 'y', 'z')])","6"],["cycles([])","0"]],
h:[`Base = k + n − 1 (0 for no instructions). Then add stall for every adjacent pair where instrs[i][0] is in instrs[i+1][1:].`],
sol:R`def cycles(instrs, k=5, stall=1):
    if not instrs:
        return 0
    total = k + len(instrs) - 1
    for prev, cur in zip(instrs, instrs[1:]):
        if prev[0] in cur[1:]:
            total += stall
    return total`,
why:`Read-after-write hazards force the pipeline to wait for a result. Forwarding (bypassing) passes results between stages early and removes most of these stalls.`,
w:["n × k counts as if instructions didn't overlap.","Overlap gives k + n − 1; dependencies add bubbles.",["Base cycles k + n − 1","For each adjacent pair, does the second read the first's destination?","Add stall cycles for each"],"('a','b','c') repeated doesn't stall: a is written but never read."]});

// ---------- hw.embedded ----------
P({id:"hw18",tp:"sys",c:"hw.embedded",t:"Debounce a button",d:"M",pr:2,p:`A mechanical button "bounces": its signal flickers between 0 and 1 for a few milliseconds. Write <code>debounce(samples, n)</code>: the output starts at 0 and changes to a new value only after the input has shown that value for <code>n</code> consecutive samples. Return the output for every sample.`,
sig:"debounce(samples, n)",
T:[["debounce([0, 1, 0, 1, 1, 1, 0, 1, 1], 3)","[0, 0, 0, 0, 0, 1, 1, 1, 1]"],["debounce([1, 1], 1)","[1, 1]"],["debounce([1, 0, 1, 0], 2)","[0, 0, 0, 0]"],["debounce([], 3)","[]"]],
h:[`Track the current output and how many samples in a row have differed from it (and agreed with each other).`],
sol:R`def debounce(samples, n):
    out, state, run = [], 0, 0
    for s in samples:
        if s != state:
            run += 1
            if run >= n:
                state, run = s, 0
        else:
            run = 0
        out.append(state)
    return out`,
why:`Without debouncing, one press registers as several. Firmware does this with a timer or counter; hardware does it with an RC filter.`,
w:["Reacting to every change registers bounces as presses.","Change only after n stable samples.",["If the sample differs from the output: count it","n in a row → switch the output, reset","Same as output → reset the count"],"With binary input, 'differs from output' means 'all equal to the new value', so one counter is enough."]});

// ---------- hw.8bit ----------
P({id:"hw19",tp:"sys",c:"hw.8bit",t:"Assemble a toy program",d:"M",pr:2,p:`An assembler turns text into machine code. For a toy 8-bit CPU, each line is a mnemonic and an optional operand: <code>LDA 14</code>, <code>ADD 15</code>, <code>OUT</code>, <code>HLT</code>. Opcodes: LDA=1, ADD=2, SUB=3, STA=4, JMP=6, OUT=14, HLT=15. Each instruction is one byte: opcode in the high 4 bits, operand (0–15, default 0) in the low 4. Write <code>assemble(lines)</code> returning the list of bytes. Ignore blank lines and anything after <code>;</code>.`,
sig:"assemble(lines)",
T:[["assemble(['LDA 14', 'ADD 15', 'OUT', 'HLT'])","[30, 47, 224, 240]"],["assemble(['  lda 1 ; load', '', 'jmp 0'])","[17, 96]"],["assemble([])","[]"]],
h:[`Strip comments, split into words, look up the opcode, then <code>(op &lt;&lt; 4) | operand</code>.`],
sol:R`def assemble(lines):
    ops = {"LDA": 1, "ADD": 2, "SUB": 3, "STA": 4, "JMP": 6, "OUT": 14, "HLT": 15}
    out = []
    for line in lines:
        words = line.split(";")[0].split()
        if not words:
            continue
        operand = int(words[1]) if len(words) > 1 else 0
        out.append((ops[words[0].upper()] << 4) | operand)
    return out`,
why:`This is the instruction set of the classic breadboard 8-bit computer: 4 bits of opcode and 4 bits of address. Real assemblers add labels, which need a second pass to resolve.`,
w:["Hand-converting to binary is tedious and error-prone.","Parse, look up, pack two nibbles into one byte.",["Remove comments and whitespace","opcode from the table, operand or 0","byte = opcode << 4 | operand"],"LDA 14 = 0001 1110 = 30."]});

// ---------- hw.quantum ----------
P({id:"hw20",tp:"sys",c:"hw.quantum",t:"Simulate one qubit",d:"M",pr:3,p:`A qubit's state is two amplitudes <code>[a, b]</code> for |0⟩ and |1⟩, starting at <code>[1, 0]</code>. Gates: <code>"X"</code> swaps them, <code>"H"</code> maps (a, b) to ((a + b)/√2, (a − b)/√2), <code>"Z"</code> negates b. Write <code>measure_probs(gates)</code> returning <code>(P(0), P(1))</code> = (a², b²), each rounded to 3 decimals.`,
sig:"measure_probs(gates)",
T:[["measure_probs([])","(1.0, 0.0)"],["measure_probs(['X'])","(0.0, 1.0)"],["measure_probs(['H'])","(0.5, 0.5)"],["measure_probs(['H', 'H'])","(1.0, 0.0)"],["measure_probs(['H', 'Z', 'H'])","(0.0, 1.0)"]],
h:[`Apply the gates in order to the two numbers, then square.`],
sol:R`import math
def measure_probs(gates):
    a, b = 1.0, 0.0
    r = 1 / math.sqrt(2)
    for g in gates:
        if g == "X":
            a, b = b, a
        elif g == "H":
            a, b = (a + b) * r, (a - b) * r
        elif g == "Z":
            b = -b
    return round(a * a, 3), round(b * b, 3)`,
why:`H twice returns to |0⟩ with certainty: the amplitudes interfere. Amplitudes can be negative (unlike probabilities), and interference between them is what quantum algorithms exploit.`,
w:["Treating a qubit as 'randomly 0 or 1' can't explain H, H → 0.","Track amplitudes; square only when measuring.",["Start [1, 0]","Apply each gate's formula","Return the squares"],"H, Z, H equals X: Z flips the sign that H turns into a bit flip."]});

// ---------- hw.numbers ----------
P({id:"hw21",tp:"sys",c:"hw.numbers",t:"Two's complement",d:"M",pr:1,p:`Write <code>to_twos(n, bits)</code> returning the two's-complement bit string of integer n in the given width, and <code>from_twos(s)</code> converting such a string back. Return None from to_twos if n doesn't fit (range −2<sup>bits−1</sup> to 2<sup>bits−1</sup> − 1).`,
sig:"to_twos(n, bits)",st:R`def to_twos(n, bits):
    pass

def from_twos(s):
    pass`,
T:[["to_twos(5, 8)","'00000101'"],["to_twos(-1, 8)","'11111111'"],["to_twos(-128, 8)","'10000000'"],["to_twos(128, 8)","None"],["from_twos('11111011')","-5"],["from_twos('0111')","7"]],
h:[`Negative n: store n + 2<sup>bits</sup> (equivalently, n &amp; mask).`,`Reading back: if the top bit is 1, subtract 2<sup>bits</sup>.`],
sol:R`def to_twos(n, bits):
    if not -(1 << (bits - 1)) <= n < (1 << (bits - 1)):
        return None
    return format(n & ((1 << bits) - 1), "0%db" % bits)

def from_twos(s):
    v = int(s, 2)
    return v - (1 << len(s)) if s[0] == "1" else v`,
why:`Two's complement lets the same adder circuit handle negative numbers: −1 + 1 = 11111111 + 00000001 = 00000000 (the carry falls off).`,
w:["Sign-and-magnitude needs special cases (two zeros, different add circuits).","Negative n is stored as n + 2^bits.",["Check the range","n & mask, formatted to width","Back: top bit set → subtract 2^len"],"−128 fits in 8 bits but +128 doesn't: the range is asymmetric."]});

P({id:"hw22",tp:"sys",c:"hw.numbers",t:"Detect 8-bit overflow",d:"E",pr:2,p:`Signed 8-bit integers hold −128..127. Write <code>add8(a, b)</code> returning <code>(result, overflowed)</code>: the wrapped 8-bit signed result (as hardware would compute it) and whether the true sum didn't fit.`,
sig:"add8(a, b)",
T:[["add8(100, 27)","(127, False)"],["add8(100, 28)","(-128, True)"],["add8(-100, -29)","(127, True)"],["add8(-1, 1)","(0, False)"]],
h:[`Wrap: <code>r = (a + b) &amp; 0xFF</code>, then subtract 256 if r ≥ 128.`,`Overflow when the true sum is outside −128..127.`],
sol:R`def add8(a, b):
    s = a + b
    r = s & 0xFF
    if r >= 128:
        r -= 256
    return r, not -128 <= s <= 127`,
why:`Overflow bugs are real: the Ariane 5 rocket exploded after a 64-bit float was converted to a 16-bit integer, and Gangnam Style broke YouTube's 32-bit view counter.`,
w:["Python ints never overflow, which hides the bug.","Simulate the wrap with a mask.",["true sum s","wrapped = s & 0xFF, signed if ≥ 128","overflow = s outside the range"],"Adding two positives can give a negative: that's how overflow shows up in C."]});

P({id:"hw23",tp:"sys",c:"hw.numbers",t:"Inside a float",d:"M",pr:2,p:`A 64-bit float is 1 sign bit, 11 exponent bits and 52 fraction bits. Write <code>parts(x)</code> returning <code>(sign, exponent, fraction)</code> as integers, using <code>struct.pack("&gt;d", x)</code> to get the 8 raw bytes.`,
sig:"parts(x)",
T:[["parts(1.0)","(0, 1023, 0)"],["parts(-2.0)","(1, 1024, 0)"],["parts(0.5)","(0, 1022, 0)"],["parts(0.1)","(0, 1019, 2702159776422298)"],["parts(0.0)","(0, 0, 0)"]],
h:[`<code>bits = int.from_bytes(struct.pack("&gt;d", x), "big")</code>`,`sign = bits &gt;&gt; 63; exponent = (bits &gt;&gt; 52) &amp; 0x7FF; fraction = bits &amp; ((1 &lt;&lt; 52) − 1).`],
sol:R`import struct
def parts(x):
    bits = int.from_bytes(struct.pack(">d", x), "big")
    return bits >> 63, (bits >> 52) & 0x7FF, bits & ((1 << 52) - 1)`,
why:`0.1 has a long fraction because it has no exact binary form (like 1/3 in decimal), which is why 0.1 + 0.2 != 0.3. Compare floats with a tolerance (math.isclose) and use Decimal or integer cents for money.`,
w:["Guessing why 0.1 + 0.2 misbehaves without looking at the bits.","Unpack the raw bits and slice the three fields.",["bits = the 64-bit integer","sign = top bit; exponent = next 11 (bias 1023)","fraction = low 52 bits"],"The exponent is stored with a bias of 1023, so 1.0 (2⁰) stores 1023."]});

// ---------- practice sets ----------
PRAC("hw.binary", {lc:["number-of-1-bits","add-binary","counting-bits","convert-a-number-to-hexadecimal"]});
PRAC("hw.transistor", {x:[["Explain a transistor to a 12-year-old", "In 4–5 sentences, explain what a transistor is and how billions of them make a computer.", "A transistor is a tiny electrical switch with no moving parts: a small voltage on one terminal (the gate) lets current flow between the other two, or stops it. On means 1, off means 0. Wire a few together and you get logic gates that can decide things like \"are both inputs on?\". Combine gates and you can add numbers, remember values and follow instructions. A modern chip packs tens of billions of switches, each flipping billions of times a second."]]});
PRAC("hw.memory", {x:[["Latency numbers in human time", "Scale these to human time by pretending one CPU cycle (0.3 ns) is 1 second: L1 cache hit (1 ns), RAM access (100 ns), SSD read (100 µs), round trip within a data centre (500 µs), disk seek (10 ms), round trip US–Europe (80 ms).", "Multiply by about 3.3 billion: L1 ≈ 3 seconds; RAM ≈ 5 minutes; SSD read ≈ 4 days; data-centre round trip ≈ 3 weeks; disk seek ≈ 1 year; US–Europe round trip ≈ 8.5 years. The lesson: memory is slow next to the CPU, and the network and disks are glacial, so cache aggressively and batch round trips."]]});
PRAC("hw.8bit", {x:[["Trace the toy computer", "On the 8-bit toy CPU (LDA addr loads memory into A, ADD addr adds memory to A, OUT shows A, JMP addr jumps), memory 14 = 28 and 15 = 14. Trace the program LDA 14, ADD 15, OUT, HLT: what does each step do to the program counter and register A, and what's displayed?", "Start: PC = 0, A = 0. LDA 14: A = mem[14] = 28, PC = 1. ADD 15: A = 28 + 14 = 42, PC = 2. OUT: the display shows 42, PC = 3. HLT: the clock stops. Each instruction itself takes several clock cycles (fetch: PC → memory address register, memory → instruction register; then execute micro-steps), which is how the control logic is built."]]});
PRAC("hw.numbers", {lc:["reverse-integer","sum-of-two-integers","string-to-integer-atoi","divide-two-integers"]});
