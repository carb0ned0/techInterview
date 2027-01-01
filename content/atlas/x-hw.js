// More for hardware and programming languages: deeper notes, runnable simulations, more questions and follow-ups,
// plus new lessons on number representation and on Java/the JVM.

MORE({id:"hw.binary",
deep:`<p><b>Counting in bases:</b> each position is a power of the base: 1011₂ = 8+0+2+1 = 11. Hex groups 4 bits per digit (0xFF = 255), which is why it's used for memory addresses, colours (#FF8800) and bytes. <b>Units:</b> bit, byte (8 bits), KB/MB/GB (powers of 1000) vs KiB/MiB/GiB (powers of 1024). <b>Text:</b> characters map to numbers (ASCII 7-bit; Unicode code points encoded as UTF-8, 1–4 bytes, ASCII-compatible). <b>Endianness:</b> the byte order of multi-byte numbers in memory (x86 and ARM are little-endian; network byte order is big-endian).</p>`,
ex:[{t:"Bases, bytes, UTF-8 and endianness",code:R`n = 2026
print(f"{n} = bin {n:b} = hex {n:x} = oct {n:o}")
print("parse back:", int("11111101010", 2), int("7ea", 16))
for ch in ("A", "é", "€", "😀"):
    b = ch.encode("utf-8"); print(f"{ch!r}: code point U+{ord(ch):04X}, UTF-8 bytes {b.hex(' ')} ({len(b)} bytes)")
print("1 GB =", 10**9, "bytes; 1 GiB =", 2**30, "bytes; difference", f"{(2**30 / 10**9 - 1) * 100:.1f}%")
x = 0x12345678
print("big-endian:", x.to_bytes(4, "big").hex(" "), "| little-endian:", x.to_bytes(4, "little").hex(" "))`,run:true}],
q:[{q:"How many distinct values can n bits represent, and how many bits do you need for 1 million values?",a:`<p>2ⁿ values. For a million, ⌈log₂ 1,000,000⌉ = 20 bits (2²⁰ = 1,048,576). Handy anchors: 2¹⁰ ≈ a thousand, 2²⁰ ≈ a million, 2³⁰ ≈ a billion, 2³² ≈ 4.3 billion (IPv4 addresses, 32-bit int range).</p>`,
 f:[["Why did IPv4 run out?","32 bits give about 4.3 billion addresses, fewer than the number of connected devices."]]},
 {q:"Why does UTF-8 dominate text encoding?",a:`<p>It's backward compatible with ASCII (English text is unchanged, 1 byte per character), can encode every Unicode character in 1–4 bytes, has no byte-order issues, and is self-synchronising (you can find character boundaries from any position).</p>`,
 f:[["Why is len('é') sometimes 2?","It may be stored as 'e' plus a combining accent (two code points); normalise with unicodedata.normalize('NFC', s)."]]}]});

CON({id:"hw.numbers",d:"hw",lv:1,after:"hw.binary",n:"Integers, two's complement and floating point",
eli5:`Computers store numbers in fixed-size boxes of bits. Whole numbers use a clever trick (two's complement) so the same adding circuit works for negatives. Decimals are stored like scientific notation in binary, which means some simple decimals, like 0.1, can't be stored exactly, the same way 1/3 can't be written exactly in decimal.`,
body:`<ul><li><b>Unsigned integers:</b> n bits hold 0 … 2ⁿ−1 (8-bit: 0–255).</li>
<li><b>Two's complement</b> (signed): the top bit has negative weight; n bits hold −2ⁿ⁻¹ … 2ⁿ⁻¹−1 (8-bit: −128…127). To negate: invert the bits and add 1. Addition and subtraction use the same hardware as unsigned.</li>
<li><b>Overflow:</b> exceeding the range wraps around (127 + 1 = −128 in 8-bit); in C, signed overflow is undefined behaviour. Python integers are arbitrary precision, so they never overflow (but NumPy's fixed-width ints do).</li>
<li><b>IEEE 754 floating point:</b> sign bit, exponent, fraction (mantissa). float64 has 52 fraction bits: about 15–17 significant decimal digits. Special values: ±0, ±infinity, NaN (not equal to itself).</li>
<li><b>Consequences:</b> 0.1 + 0.2 ≠ 0.3; compare with a tolerance (math.isclose); adding tiny numbers to huge ones loses them; never use floats for money (use integer cents or Decimal).</li>
<li><b>Lower precision for AI:</b> float16, bfloat16 (same range as float32, less precision), FP8, INT8/INT4 quantisation.</li></ul>`,
keys:["Two's complement: invert and add 1; same adder for signed and unsigned.","Fixed-width integers overflow and wrap; Python ints don't.","Floats are binary fractions: compare with tolerance; money in integer cents or Decimal.","NaN != NaN."],
q:[{q:"Represent −5 in 8-bit two's complement.",a:`<p>5 = 00000101. Invert: 11111010. Add 1: 11111011 (0xFB). Check: as unsigned it's 251 = 256 − 5.</p>`,
 f:[["Why is the range asymmetric (−128 to 127)?","Zero takes one of the non-negative patterns, leaving 128 negative and 127 positive values."],["What's the binary for −1?","All ones: 11111111."]]},
 {q:"Why shouldn't you store money in floats, and what do you use instead?",a:`<p>Most decimal fractions (0.10) have no exact binary representation, so sums drift (0.1 + 0.2 = 0.30000000000000004) and rounding becomes inconsistent. Store integer minor units (cents) or use a decimal type (Python Decimal, SQL NUMERIC/DECIMAL) with explicit rounding rules.</p>`,
 f:[["Which currencies complicate 'store cents'?","Ones with zero (JPY) or three (KWD) minor-unit digits; store the currency and its exponent alongside the amount."]]},
 {q:"A binary search computes mid = (lo + hi) / 2 and fails on huge arrays in Java. Why?",a:R`<p>Because <code>lo + hi</code> no longer fits. A Java <code>int</code> ends at 2,147,483,647. In an array with more than about a billion items, two large positions can add up to more than that. Then the sum wraps round to a negative number, the middle is negative too, and <code>a[mid]</code> stops with an error.</p>
<p>The cure is <code>lo + (hi - lo) / 2</code>. It gives the same middle, but no number on the way is ever bigger than <code>hi</code>.</p>
<p>In plain Python, this can't happen, because its whole numbers grow as needed. With <b>NumPy</b> it can: its numbers have a fixed size. If <code>lo</code> and <code>hi</code> are 32-bit values, their sum can turn negative too, and at most I see a warning. So I turn them into Python numbers with <code>int()</code> first.</p>`,
 f:[["Which famous bug was this?","The overflow in Java's Arrays.binarySearch, unnoticed for about nine years until 2006."]]}],
ex:[{t:"Two's complement, overflow and float pitfalls",code:R`def to_twos(n, bits=8): return format(n & (2**bits - 1), f"0{bits}b")
def from_twos(s): v = int(s, 2); return v - (1 << len(s)) if s[0] == "1" else v
for n in (5, -5, -1, 127, -128): print(f"{n:5} -> {to_twos(n)}")
print("127 + 1 in 8 bits wraps to", from_twos(to_twos(127 + 1)))
print("python int never overflows:", 2**100)

import math, struct
from decimal import Decimal
print(0.1 + 0.2, "== 0.3?", 0.1 + 0.2 == 0.3, "| isclose:", math.isclose(0.1 + 0.2, 0.3))
print("Decimal:", Decimal("0.1") + Decimal("0.2"))
print("float64 bits of 0.1:", format(struct.unpack(">Q", struct.pack(">d", 0.1))[0], "064b"))
print("1e16 + 1 - 1e16 =", 1e16 + 1 - 1e16, "(the 1 was lost)")
nan = float("nan"); print("nan == nan:", nan == nan, "| inf > 1e308:", float("inf") > 1e308)
print("sum of 0.1 ten times:", sum([0.1] * 10), "| math.fsum:", math.fsum([0.1] * 10))`,run:true}],
rel:{c:["hw.binary","py.vars","hw.ai"]}});

MORE({id:"hw.logic",
deep:`<p><b>From gates to arithmetic:</b> a half adder adds two bits (sum = A XOR B, carry = A AND B); a full adder also takes a carry in; chaining n full adders gives a ripple-carry adder (carry-lookahead adders are faster). Subtraction = addition of the two's complement. <b>Universal gates:</b> NAND (or NOR) alone can build every other gate. <b>Sequential logic:</b> feedback creates memory: an SR latch, a D flip-flop (stores a bit on each clock edge), registers (groups of flip-flops) and counters. Combinational logic computes; sequential logic remembers.</p>`,
ex:[{t:"Building an 8-bit adder from NAND gates only",code:R`NAND = lambda a, b: 1 - (a & b)
NOT = lambda a: NAND(a, a)
AND = lambda a, b: NOT(NAND(a, b))
OR = lambda a, b: NAND(NOT(a), NOT(b))
XOR = lambda a, b: AND(OR(a, b), NAND(a, b))
def full_adder(a, b, c):
    s1 = XOR(a, b); return XOR(s1, c), OR(AND(a, b), AND(s1, c))    # (sum, carry out)
def add8(x, y):
    carry, bits = 0, []
    for i in range(8):                                                # ripple from least significant bit
        s, carry = full_adder((x >> i) & 1, (y >> i) & 1, carry); bits.append(s)
    return sum(b << i for i, b in enumerate(bits)), carry
for x, y in [(23, 42), (200, 100), (255, 1)]:
    r, c = add8(x, y); print(f"{x} + {y} = {r} carry={c}  (true sum {x + y})")
print("truth table XOR:", [(a, b, XOR(a, b)) for a in (0, 1) for b in (0, 1)])`,run:true}],
q:[{q:"What's the difference between combinational and sequential logic?",a:`<p>Combinational logic's output depends only on current inputs (adders, multiplexers, decoders). Sequential logic's output also depends on stored state, using flip-flops updated on clock edges (registers, counters, state machines). A CPU combines both: an ALU computes, registers and memory remember.</p>`,
 f:[["What limits the clock speed of a circuit?","The longest combinational path between flip-flops (critical path delay) must settle within one clock cycle."]]}],
fx:{0:[["How does the CPU subtract? Does it need a second circuit for that?","No, the same adder can do it. a − b is a plus the opposite of b: turn round all the bits of b and add 1. So an XOR gate stands in front of each bit of b and turns it round when the wire <code>sub</code> is 1. The same wire goes into the first carry, and that's the 1 to add. It costs only 64 more gates."]]}});

MORE({id:"hw.transistor",
deep:`<p><b>A MOSFET</b> is a voltage-controlled switch: the voltage on the gate decides if current can flow between source and drain. An n-type transistor conducts when its gate is high, a p-type one when it is low. <b>CMOS</b> pairs n-type and p-type transistors so a gate draws power mainly when switching. <b>Power:</b> dynamic power ≈ capacitance × voltage² × frequency, which is why raising clocks hit a wall around 2005 (Dennard scaling ended: shrinking transistors no longer cut voltage proportionally, and leakage grew). The industry turned to more cores, specialised accelerators, bigger caches and better architecture. <b>Moore's law</b> (transistor count doubling ~every two years) has slowed but continues through 3D transistors (FinFET, gate-all-around), chiplets and 3D stacking.</p>`,
ex:[{t:"Why clocks stopped rising: power grows with voltage squared times frequency",code:R`def dynamic_power(c, v, f_ghz): return c * v**2 * f_ghz
base = dynamic_power(1.0, 1.0, 3.0)
print(f"baseline 3 GHz @1.0V: {base:.1f} units")
print(f"push to 4.5 GHz (needs ~1.2V): {dynamic_power(1.0, 1.2, 4.5) / base:.2f}x power for 1.5x speed")
print(f"two cores at 3 GHz @1.0V: {2 * base / base:.2f}x power for up to 2x throughput")
print(f"two cores at 2.4 GHz @0.85V: {2 * dynamic_power(1.0, 0.85, 2.4) / base:.2f}x power for ~1.6x throughput")
years, count = range(1971, 2031, 10), 2300
for y in years: print(y, f"{count * 2 ** ((y - 1971) / 2):,.0f} transistors (Moore's law curve)")`,run:true}],
q:[{q:"What is a chiplet, and why are chipmakers moving to them?",a:`<p>Instead of one huge monolithic die, a processor is assembled from smaller dies (CPU cores, I/O, cache, GPU) connected in one package. Smaller dies have higher manufacturing yield, parts can use different process nodes, and designs can mix and match. AMD Ryzen/EPYC, Apple's Ultra chips and many AI accelerators use them.</p>`,
 f:[["What's the trade-off?","Die-to-die links add latency and power compared with on-die wiring."]]}],
fx:{0:[[R`A laptop says "up to 5 GHz", but in a long job it runs at 3. Why?`,"5 GHz is only for a short time, and often for one or two cores. At that speed, the chip makes more heat than the cooler can carry away. For some seconds that's all right, because chip and cooler first have to warm up. Then the chip lowers its clock and its voltage until the heat fits. So a short speed test says little about a job of an hour."]]}});

MORE({id:"hw.chips",
deep:`<p><b>Steps:</b> design (RTL in Verilog/VHDL → synthesis to gates → place and route → verification, using EDA tools from Synopsys/Cadence) → fabrication on silicon wafers (photolithography with EUV light from ASML machines, deposition, etching, doping, hundreds of steps over ~3 months) → testing, dicing, packaging (advanced packaging: CoWoS, 3D stacking) → binning by speed and defects. <b>"Nodes"</b> (5 nm, 3 nm, 2 nm) are marketing names rather than literal feature sizes. <b>Industry:</b> fabless designers (Apple, NVIDIA, AMD, Qualcomm) use foundries (TSMC, Samsung, Intel Foundry); IDMs both design and fabricate. Yield economics favour smaller dies.</p>`,
ex:[{t:"Wafer yield: why big chips are expensive (Poisson defect model)",code:R`import math
wafer_d_mm, defects_per_cm2, wafer_cost = 300, 0.1, 17000
def dies_per_wafer(area_mm2):
    r = wafer_d_mm / 2
    return int(math.pi * r**2 / area_mm2 - math.pi * wafer_d_mm / math.sqrt(2 * area_mm2))
for area in (100, 300, 600, 800):
    yield_ = math.exp(-defects_per_cm2 * area / 100)
    good = dies_per_wafer(area) * yield_
    print(f"{area:3} mm^2: {dies_per_wafer(area):4} dies, yield {yield_:.0%}, {good:6.1f} good, {wafer_cost / good:8.2f} dollars per good die")`,run:true}],
q:[{q:"Why is extreme ultraviolet (EUV) lithography such a bottleneck?",a:`<p>Printing the smallest features requires 13.5 nm EUV light; only ASML makes EUV scanners, each costs hundreds of millions of dollars, ships in many containers, and production volume is limited. Every leading-edge chip depends on them, making them a strategic choke point.</p>`,
 f:[["What's High-NA EUV?","The next generation with a larger numerical aperture for finer features, used at 2 nm-class nodes and below."]]}],
fx:{0:[["Can Apple simply take its finished design to another foundry?","No. What the chip does can stay the same, but its drawing is made for one process. Every foundry has its own rules for how thin and how close the lines may be, and its own library of ready-made cells. So most of it has to be drawn and checked again, with new masks. That takes many months and many millions. That's why nobody can quickly step in for TSMC."]]}});

MORE({id:"hw.cpu",
deep:`<p><b>The fetch–decode–execute cycle:</b> the program counter points at the next instruction; fetch it from memory (via the instruction cache), decode it into control signals, execute (ALU operation, memory load/store, or branch changing the PC), write back results to registers. <b>Modern cores</b> add pipelining, superscalar issue (several instructions per cycle), out-of-order execution with register renaming, branch prediction and speculative execution, SIMD units (AVX, NEON) and simultaneous multithreading (hyper-threading). <b>Run time</b> = instructions × cycles per instruction × time per cycle, and performance is one divided by that: the shorter the time, the faster the processor.</p>`,
ex:[{t:"A tiny CPU: fetch, decode, execute a program that sums 1..10",code:R`program = [("LOAD", "acc", 0), ("LOAD", "i", 1), ("LOAD", "n", 10),
           ("ADD", "acc", "i"),       # 3: acc += i
           ("INC", "i", None),        # 4
           ("JLE", "i", "n", 3),      # 5: if i <= n jump to 3
           ("HALT", None, None)]
regs, pc, cycles = {}, 0, 0
while True:
    instr = program[pc]; op = instr[0]; pc += 1; cycles += 1     # fetch + decode
    if op == "LOAD": regs[instr[1]] = instr[2]
    elif op == "ADD": regs[instr[1]] += regs[instr[2]]
    elif op == "INC": regs[instr[1]] += 1
    elif op == "JLE" and regs[instr[1]] <= regs[instr[2]]: pc = instr[3]
    elif op == "HALT": break
print("registers:", regs, "| instructions executed:", cycles)`,run:true}],
q:[{q:"What is speculative execution and how did Spectre exploit it?",a:`<p>CPUs guess branch outcomes and execute ahead, discarding results if the guess was wrong. Spectre tricks the CPU into speculatively accessing secret data; the architectural results are discarded, but cache state changes remain, so an attacker measures access timing to infer the secret (a side channel). Mitigations: fences, retpolines, index masking, and process isolation in browsers.</p>`,
 f:[["Why did browsers reduce timer precision after Spectre?","High-resolution timers made cache timing attacks from JavaScript practical."]]}],
fx:{0:[["Registers are the fastest. Why doesn't a CPU simply have a million of them?","Because then they'd be slow too. The bigger a memory is, the longer the way to each place, and the more circuits it takes to choose one. And every instruction has to name its registers. With 32 of them, 5 bits are enough for a name. With a million it takes 20, so instructions get longer. That's why there are levels: a few fast places, and bigger, slower ones behind."]]}});

MORE({id:"hw.cache",
deep:`<p><b>Organisation:</b> caches move data in <b>cache lines</b> (typically 64 bytes); a set-associative cache maps each address to a set of a few slots; misses are compulsory (first touch), capacity (working set too big) or conflict (addresses collide in a set). <b>Coherence</b> (MESI protocol) keeps cores' copies consistent; <b>false sharing</b> is when two threads write different variables on the same line, bouncing it between cores. <b>Writing cache-friendly code:</b> sequential access, arrays of values (not pointers), structure-of-arrays for hot fields, blocking/tiling for matrices, keeping hot data small.</p>`,
ex:[{t:"A direct-mapped cache simulator: sequential vs strided access",code:R`def simulate(addresses, lines=64, line_size=64):
    cache, hits = [None] * lines, 0
    for a in addresses:
        block = a // line_size; idx = block % lines
        if cache[idx] == block: hits += 1
        else: cache[idx] = block
    return hits / len(addresses)
N = 256                                          # a 256x256 matrix of 8-byte numbers, row-major
row_major = [(r * N + c) * 8 for r in range(N) for c in range(N)]
col_major = [(r * N + c) * 8 for c in range(N) for r in range(N)]
print(f"row-by-row hit rate:       {simulate(row_major):.1%}")
print(f"column-by-column hit rate: {simulate(col_major):.1%}")`,run:true}],
q:[{q:"What is false sharing and how do you fix it?",a:`<p>Two threads on different cores write to different variables that happen to share a cache line. Each write invalidates the other core's copy, so the line ping-pongs between cores, destroying performance though no data is actually shared. Fix by padding or aligning per-thread data to separate cache lines, or accumulating locally and combining at the end.</p>`,
 f:[["How would you detect it?","Profilers such as perf c2c show cache lines with heavy cross-core contention."]]}],
fx:{0:[["Now you need the sum of each column. How do you keep that fast?","I still go row by row, with one total for each column. Each row adds its numbers to these totals. That's the same number of additions, but memory is read from front to back. The list of totals is short, so it stays in the cache. In matrix multiplication, the same idea helps: swap the two inner loops, and both matrices are read along their rows."]]}});

MORE({id:"hw.memory",
deep:`<p><b>The hierarchy</b> (approximate latencies): registers &lt;1 ns, L1 ~1 ns, L2 ~4 ns, L3 ~15 ns, DRAM ~80 ns, NVMe SSD ~20–100 µs, network within a datacenter ~500 µs, HDD seek ~5–10 ms. <b>DRAM</b> stores bits as charge in capacitors that leak, so it must be refreshed; SRAM (used for caches) uses flip-flops: faster, bigger, pricier. <b>Bandwidth vs latency:</b> DDR5 channels deliver tens of GB/s; GPUs use HBM (stacked DRAM beside the chip) for TB/s. <b>NUMA:</b> in multi-socket servers, memory attached to another socket is slower to reach.</p>`,
ex:[{t:"Latency numbers scaled to human time",code:R`lat_ns = {"L1 cache": 1, "L2 cache": 4, "L3 cache": 15, "RAM": 80, "NVMe SSD read": 25_000,
          "same-datacenter round trip": 500_000, "HDD seek": 8_000_000, "California-Europe round trip": 150_000_000}
def human(seconds):
    for unit, s in (("years", 31_536_000), ("days", 86_400), ("hours", 3600), ("minutes", 60)):
        if seconds >= s: return f"{seconds / s:.1f} {unit}"
    return f"{seconds:.0f} seconds"
print("If an L1 cache hit took 1 second:")
for name, ns in lat_ns.items(): print(f"  {name:30} {human(ns)}")`,run:true}],
q:[{q:"What does NUMA mean for software performance?",a:`<p>On servers with several CPU sockets, each socket has local memory; accessing another socket's memory crosses an interconnect and is slower. Pinning threads and their memory to the same node (numactl, NUMA-aware allocators) avoids remote accesses for latency-sensitive workloads like databases.</p>`,
 f:[["Do typical cloud VMs expose NUMA?","Large instances spanning sockets do; smaller ones usually fit within one node."]]}]});

MORE({id:"hw.storage",
deep:`<p><b>HDD:</b> spinning platters and a moving head; random access costs a seek (~5–10 ms), sequential throughput ~200 MB/s. <b>SSD:</b> NAND flash; no moving parts; reads fast; writes go to erased pages, but erasing happens in large blocks, so the controller's flash translation layer remaps writes, does garbage collection and wear levelling; cells wear out after limited program/erase cycles (TBW ratings). <b>Interfaces:</b> SATA (~550 MB/s cap) vs NVMe over PCIe (several GB/s, deep parallel queues). <b>Durability:</b> fsync flushes to stable media; enterprise SSDs have power-loss protection. RAID combines disks for redundancy (RAID 1 mirror, RAID 5/6 parity, RAID 10).</p>`,
ex:[{t:"Sequential vs random I/O: estimated time to read 1 GB in 4 KB blocks",code:R`GB, block = 1_000_000_000, 4096
devices = {"HDD": dict(seq_mb_s=200, rand_iops=150), "SATA SSD": dict(seq_mb_s=550, rand_iops=90_000),
           "NVMe SSD": dict(seq_mb_s=7000, rand_iops=1_000_000)}
for name, d in devices.items():
    seq = GB / (d["seq_mb_s"] * 1e6)
    rand = (GB / block) / d["rand_iops"]
    print(f"{name:9} sequential {seq:7.1f}s | random 4K {rand:8.1f}s | random is {rand / seq:6.0f}x slower")`,run:true}],
q:[{q:"What is write amplification in SSDs and how do databases reduce it?",a:`<p>The SSD writes more physical data than the host requested, because updating part of a block requires relocating valid pages during garbage collection. Databases and file systems reduce it with sequential, append-only writes (LSM trees, logs), aligned writes, TRIM to mark freed blocks, and leaving spare capacity (over-provisioning).</p>`,
 f:[["Why does write amplification matter beyond speed?","Flash cells have limited write endurance, so it shortens the drive's life."]]}],
fx:{0:[["How do B-trees and LSM trees differ here?","B-trees do random page updates; LSM trees convert writes into sequential appends and background merges."]]}});

MORE({id:"hw.gpu",
deep:`<p><b>Architecture:</b> thousands of simple cores grouped into streaming multiprocessors; threads run in groups of 32 (warps) executing the same instruction on different data (SIMT); branches that diverge within a warp serialise. Huge register files and fast thread switching hide memory latency. <b>Memory:</b> HBM/GDDR with very high bandwidth; on-chip shared memory and caches. <b>Tensor cores</b> do small matrix multiply-accumulates per cycle in low precision. <b>Programming:</b> CUDA (NVIDIA), ROCm/HIP (AMD), Metal, Vulkan compute, and high-level frameworks (PyTorch, JAX, Triton). <b>Bottlenecks:</b> data transfer over PCIe, memory bandwidth (most ops are memory-bound), and kernel launch overhead.</p>`,
ex:[{t:"Arithmetic intensity: is an operation compute-bound or memory-bound? (roofline model)",code:R`peak_tflops, bandwidth_tb_s = 1000, 3.35          # a modern AI GPU, approximate
ridge = peak_tflops / bandwidth_tb_s               # FLOPs per byte needed to be compute-bound
print(f"ridge point: {ridge:.0f} FLOPs per byte")
def matmul_intensity(n, bytes_per=2):              # n x n by n x n in fp16
    flops = 2 * n**3; bytes_moved = 3 * n * n * bytes_per
    return flops / bytes_moved
ops = {"vector add (a+b)": 1 / (3 * 2), "matmul 256": matmul_intensity(256), "matmul 4096": matmul_intensity(4096),
       "LLM decode (1 token, matrix-vector)": 2 / 2}
for name, ai in ops.items():
    bound = "compute-bound" if ai > ridge else "memory-bound"
    achievable = min(peak_tflops, ai * bandwidth_tb_s)
    print(f"{name:38} {ai:8.1f} FLOP/B -> {bound:13} ~{achievable:7.1f} TFLOPS")`,run:true}],
q:[{q:"Why is generating text one token at a time with an LLM memory-bound on a GPU?",a:R`<p>Because for each new token, an ordinary model needs all its weights, but does hardly any work with each of them: one multiplication and one addition. So the GPU mostly waits for the weights to arrive from memory.</p>
<p>An example: 7 billion weights of 2 bytes each are 14 GB. If the memory sends 3.35 TB a second, reading them once takes about 4.2 ms. The calculation needs 14 billion operations, and a chip with 1,000 TFLOPS does them in 0.014 ms. So one chat gets at most about 240 tokens a second, however fast the chip calculates.</p>
<p>What helps is fewer bytes per token, or faster memory:</p>
<ul>
<li>HBM, the fast memory right next to the chip. That's why AI chips have it.</li>
<li>Smaller weights, for example 4 bits each instead of 16.</li>
<li>A batch: the weights travel once per step and serve ten chats at the same time.</li>
<li>Speculative decoding: a small model guesses a few tokens, and the big one checks them all in one step.</li>
</ul>`,
 f:[["Why is the prompt (prefill) phase different?","All prompt tokens are processed together as a matrix-matrix multiply, which is compute-bound."]]}],
fx:{0:[["In training, your GPU has nothing to do for half of the time. What do you check first?","Whether the data arrives in time. With pictures, the CPU has to read each file and unpack it. If that takes longer than the step on the GPU, the GPU waits. The test: train for a while with one batch that's already on the GPU. If that's much faster, loading is the brake. Then let more processes load, in PyTorch with <code>num_workers</code>, so the next batch is always ready."]]}});

MORE({id:"hw.ai",
deep:`<p><b>Landscape:</b> NVIDIA GPUs (H100/H200, Blackwell B200/GB200) dominate training thanks to CUDA's software ecosystem and NVLink interconnects; Google TPUs (systolic arrays, pods linked by optical interconnects); AWS Trainium/Inferentia; AMD Instinct MI300/MI350; inference specialists (Groq, Cerebras wafer-scale, SambaNova); NPUs in phones and laptops (Apple Neural Engine, Qualcomm Hexagon, Intel/AMD NPUs) for on-device AI. <b>Key metrics:</b> low-precision TFLOPS, HBM capacity and bandwidth, interconnect bandwidth for scaling across chips, power, and software maturity.</p>`,
ex:[{t:"How a systolic array multiplies matrices (the idea behind TPUs), simulated",code:R`A = [[1, 2], [3, 4]]; B = [[5, 6], [7, 8]]
n = 2; acc = [[0] * n for _ in range(n)]
# Each processing element (i, j) accumulates A[i][k] * B[k][j] as values flow past it, one k per clock tick.
for tick in range(n):
    for i in range(n):
        for j in range(n):
            acc[i][j] += A[i][tick] * B[tick][j]
    print(f"after tick {tick}: {acc}")
expected = [[sum(A[i][k] * B[k][j] for k in range(n)) for j in range(n)] for i in range(n)]
print("matches a normal matrix multiply:", acc == expected)
# Quantisation: INT8 storage with a scale factor
w = [0.42, -1.3, 0.07, 2.2]; scale = max(abs(x) for x in w) / 127
q = [round(x / scale) for x in w]
print("int8:", q, "| dequantised:", [round(v * scale, 3) for v in q], "| 4x smaller than float32")`,run:true}],
q:[{q:"Why is NVIDIA's moat as much software as hardware?",a:`<p>CUDA has nearly two decades of libraries (cuBLAS, cuDNN, NCCL, TensorRT), tooling, and framework integrations; researchers' code and tuned kernels assume it. Competing hardware must match performance and also offer a mature compiler stack and framework support (ROCm, XLA, Triton help close the gap).</p>`,
 f:[["Why does interconnect matter for training large models?","Models and data are split across thousands of chips that constantly exchange gradients and activations; slow links leave chips idle."]]}],
fx:{0:[["One weight in a group is 100 times larger than the others. What does INT4 do to this group?","It wipes out the others: the largest weight sets the scale, and INT4 has only the levels from −7 to 7. If the large weight is 1, one level is 0.14, so a weight of 0.01 becomes 0. With INT8, a level is 0.008, so it would survive. I'd make the groups smaller, each with its own scale, so that fewer weights suffer. Or I store the large one separately."]]}});

MORE({id:"hw.isa",
deep:`<p><b>An ISA</b> is the contract between software and hardware: instructions, registers, memory model, privilege levels and calling conventions. <b>CISC vs RISC:</b> x86 has variable-length, complex instructions (decoded internally into RISC-like micro-ops); ARM and RISC-V use fixed-length, load/store designs that simplify decoding and save power. Today the difference is less about raw speed and more about licensing, power efficiency, ecosystem and implementation. <b>RISC-V</b> is an open, royalty-free ISA with optional extensions, popular in embedded chips and research. Binaries are compiled for one ISA; emulation or translation (Rosetta 2) runs others.</p>`,
ex:[{t:"The same function as stack-machine bytecode: Python's own 'instruction set'",code:R`import dis
def area(w, h):
    return w * h + 1
dis.dis(area)
print("A register machine (like ARM) would do roughly: mul r0, r0, r1 ; add r0, r0, #1 ; ret")`,run:true}],
q:[{q:"How does Rosetta 2 run x86 apps on ARM Macs efficiently?",a:`<p>It translates x86-64 binaries to ARM ahead of time when first launched (with JIT translation for dynamically generated code), caching the result. Apple's chips also include hardware support for x86's stricter memory ordering (TSO mode), avoiding expensive barriers in translated code. It's a bridge, not a home: Apple offers Rosetta as a general tool only through macOS 27.</p>`,
 f:[["Your music program now runs as an ARM app. Can it still load an old plug-in that exists only for x86?","Not directly. The two call each other and hand over values in registers, and x86 and ARM have different ones. So on a Mac, all code in one process must be of the same kind. Either you start the x86 version of the whole program: then all of it is translated, and usually slower. Or the plug-in runs translated in its own process, and the two send each other messages. That costs some time."]]}],
fx:{0:[["Windows runs on ARM as well. Why hasn't the PC world switched as quickly?","Because nobody there can decide it alone. Apple makes the chip, the system and the computer, so it could say that soon all new Macs would use its chip. PCs and their chips come from many companies. Their buyers want to keep their old devices, and Windows can translate old programs, but not old drivers. As long as most PCs are x86, many developers don't bother with an ARM version."]]}});

MORE({id:"hw.pipeline",
deep:`<p><b>Five classic stages:</b> fetch, decode, execute, memory, write-back; with each stage working on a different instruction, throughput approaches one instruction per cycle. <b>Hazards:</b> data (an instruction needs a result not yet written; fixed by forwarding or stalls), control (branches: the next instruction isn't known; fixed by prediction), structural (two instructions need the same unit). <b>Branch predictors</b> learn patterns and are often &gt;95% accurate; a misprediction flushes the pipeline (~15–20 cycles on modern cores). Branchless code (conditional moves, arithmetic tricks) avoids unpredictable branches.</p>`,
ex:[{t:"A 2-bit branch predictor on sorted vs random data",code:R`import random
random.seed(0)
def mispredictions(outcomes):
    state, wrong = 2, 0                          # 0,1 = predict not-taken; 2,3 = predict taken
    for taken in outcomes:
        if (state >= 2) != taken: wrong += 1
        state = min(3, state + 1) if taken else max(0, state - 1)
    return wrong
data = [random.randrange(256) for _ in range(10_000)]
branch = lambda xs: [x >= 128 for x in xs]       # the 'if (x >= 128) sum += x' branch
print("unsorted data mispredictions:", mispredictions(branch(data)))
print("sorted data mispredictions:  ", mispredictions(branch(sorted(data))))
# Pipeline speedup: k stages, n instructions
k, n = 5, 1000
print(f"pipelined: {k + n - 1} cycles vs unpipelined {k * n} -> {k * n / (k + n - 1):.2f}x")`,run:true}],
q:[{q:"What is a data hazard and how does forwarding help?",a:`<p>An instruction depends on the result of a previous instruction still in the pipeline (ADD r1, r2, r3 followed by SUB r4, r1, r5). Without help, the second must stall until the first writes back. Forwarding (bypassing) routes the ALU result directly to the next instruction's input, removing most stalls; a load followed immediately by a use still needs one stall cycle.</p>`,
 f:[["How do compilers help?","Instruction scheduling reorders independent instructions to fill the gaps."]]}],
fx:{0:[["The list is only nearly sorted: each number is at most ten places off. Is the loop still fast?","Yes, almost as fast as with a sorted list. Far before the switch point all numbers are small, and far behind it all are large, even if they are mixed up among themselves. Only about 20 places in the middle can have both. That's perhaps ten wrong guesses in the whole loop. What counts isn't the order itself, but how often the next answer is a surprise."]]}});

MORE({id:"hw.embedded",
deep:`<p><b>Microcontrollers</b> (Arduino's AVR, STM32, ESP32, RP2040) put a CPU, flash, RAM and peripherals on one chip, run bare-metal code or a real-time OS (FreeRTOS, Zephyr) and draw milliwatts. <b>Peripherals:</b> GPIO (digital pins), ADC/DAC (analogue), PWM (dimming, motor speed), timers, and buses: UART (serial), I²C (two-wire, many devices with addresses), SPI (fast, chip-select per device), CAN (cars). <b>Patterns:</b> super-loop vs interrupts, debouncing buttons, watchdog timers that reset hung systems, low-power sleep modes. <b>Real-time</b> means guaranteed deadlines, not just fast. MicroPython runs Python on microcontrollers.</p>`,
ex:[{t:"Debouncing a noisy button and generating a PWM duty cycle",code:R`raw = [0,0,1,0,1,1,1,1,1,1,0,1,0,0,0,0,0,0,1,1,1,1,1]     # a bouncy button, sampled every 1 ms
def debounce(samples, stable_ms=4):
    state, count, events = 0, 0, []
    for t, s in enumerate(samples):
        count = count + 1 if s != state else 0
        if count >= stable_ms: state, count = s, 0; events.append((t, "PRESSED" if s else "RELEASED"))
    return events
print("debounced events:", debounce(raw))
def pwm(duty, period=10): return "".join("#" if i < duty * period else "_" for i in range(period)) * 3
for d in (0.2, 0.5, 0.9): print(f"duty {d:.0%}: {pwm(d)}  -> LED brightness ~{d:.0%}")`,run:true}],
q:[{q:"What does 'real-time' mean in a real-time operating system?",a:`<p>Deterministic timing: tasks are guaranteed to respond within a bounded deadline. Hard real-time (airbag deployment, pacemakers) means a missed deadline is a failure; soft real-time (audio playback) tolerates occasional misses. An RTOS provides priority-based preemptive scheduling, bounded interrupt latency and priority inheritance.</p>`,
 f:[["What is priority inversion?","A high-priority task waits on a lock held by a low-priority task that is preempted by a medium one; priority inheritance temporarily boosts the low task (famously on Mars Pathfinder)."]]}],
fx:{0:[["A robot has a camera, and its motors need a new value every millisecond. Which of the two do you take?","Both. The camera needs a lot of memory and ready-made software, and the Raspberry Pi has both. But an ordinary Linux runs many programs, and can't promise yours a turn every millisecond. So a microcontroller drives the motors, and the Pi only tells it where to go. If no order comes for half a second, the microcontroller stops them. So a Pi that hangs can't make the robot drive on."]]}});

MORE({id:"hw.8bit",
deep:`<p><b>Minimal computer:</b> a clock; a program counter; memory (RAM/ROM) with an address register; an instruction register; registers (A, B); an ALU (add/subtract, flags for zero/carry); an output register; and control logic (microcode in ROM) that, for each instruction, asserts control signals per clock step (fetch: PC → address, memory → instruction register, PC++; then execute steps). The courses by Ben Eater and Nand2Tetris walk this from gates up.</p>`,
ex:[{t:"An 8-bit computer emulator with microcoded instructions (count down from 5)",code:R`ram = [0] * 16
prog = [("LDA", 14), ("OUT", 0), ("SUB", 15), ("JZ", 6), ("JMP", 1), (None, 0), ("HLT", 0)]
OPS = {"LDA": 1, "ADD": 2, "SUB": 3, "JMP": 6, "JZ": 8, "OUT": 14, "HLT": 15}
for i, (op, arg) in enumerate(prog): ram[i] = (OPS[op] << 4 | arg) if op else 0
ram[14], ram[15] = 5, 1                                          # data
pc, a, zero, out = 0, 0, False, []
while True:
    ir = ram[pc]; pc = (pc + 1) & 0xF                            # fetch
    op, arg = ir >> 4, ir & 0xF                                   # decode
    if op == 1: a = ram[arg]
    elif op == 2: a = (a + ram[arg]) & 0xFF; zero = a == 0
    elif op == 3: a = (a - ram[arg]) & 0xFF; zero = a == 0
    elif op == 6: pc = arg
    elif op == 8 and zero: pc = arg
    elif op == 14: out.append(a)
    elif op == 15: break
print("output register showed:", out, "| RAM as bytes:", [f"{b:02x}" for b in ram[:7]])`,run:true}],
q:[{q:"What is microcode?",a:`<p>A layer of very low-level control steps stored in ROM inside the CPU: each machine instruction is executed as a sequence of micro-operations that set control signals (which register drives the bus, which latches it, what the ALU does). It simplifies control logic design and, in modern x86 CPUs, implements complex instructions and allows post-shipment fixes via microcode updates.</p>`,
 f:[["Why do OS updates sometimes include microcode?","To patch CPU bugs and security issues (such as Spectre mitigations) without new hardware."]]}],
fx:{0:[["How many different instructions does a CPU need at least?","One is enough, if it's the right one: subtract, and jump if the result is zero or less. Take away a negative number, and you have added. The jump gives you loops and decisions. But even copying a number takes about four of these instructions, so programs get long and slow. Real CPUs have more of them because that's faster, not because they need them."]]}});

MORE({id:"hw.quantum",
deep:`<p><b>Qubits</b> can be in a superposition of 0 and 1; n qubits describe 2ⁿ amplitudes; <b>entanglement</b> correlates qubits; measuring collapses to a classical result with probabilities given by squared amplitudes. Algorithms work by interference: arranging amplitudes so wrong answers cancel and right ones reinforce. <b>Known speedups:</b> Shor (factoring: exponential, threatens RSA and ECC), Grover (unstructured search: quadratic), quantum simulation of molecules and materials. <b>Reality:</b> today's noisy devices (NISQ) have hundreds to a few thousand physical qubits with high error rates; error correction needs many physical qubits per logical qubit. <b>Post-quantum cryptography</b> (NIST's ML-KEM and ML-DSA, standardised in 2024) is being deployed now because of "harvest now, decrypt later".</p>`,
ex:[{t:"Simulating one qubit: superposition, measurement, and interference",code:R`import math, random
random.seed(1)
r = 1 / math.sqrt(2)
H = [[r, r], [r, -r]]                                   # Hadamard gate
apply = lambda gate, v: [gate[0][0] * v[0] + gate[0][1] * v[1], gate[1][0] * v[0] + gate[1][1] * v[1]]
zero = [1.0, 0.0]
plus = apply(H, zero)
probs = [round(a * a, 3) for a in plus]
print("after H, amplitudes:", [round(a, 3) for a in plus], "probabilities:", probs)
shots = random.choices([0, 1], weights=[a * a for a in plus], k=1000)
print("1000 measurements -> zeros:", shots.count(0), "ones:", shots.count(1))
back = apply(H, plus)                                   # interference: amplitudes for |1> cancel
print("after H twice:", [round(a, 3) + 0.0 for a in back], "-> always measures 0")
print("Grover search over 1,000,000 items: ~", int(math.pi / 4 * math.sqrt(1_000_000)), "queries vs ~500,000 classically")`,run:true}],
q:[{q:"Why do people say we must migrate to post-quantum cryptography now, before large quantum computers exist?",a:`<p>Attackers can record encrypted traffic today and decrypt it once a capable quantum computer exists ("harvest now, decrypt later"); data with long-term secrecy needs (health, government, keys) is at risk. Migrations take years, so key exchange is moving to hybrid schemes (X25519 + ML-KEM) already deployed in browsers and TLS libraries.</p>`,
 f:[["Is symmetric encryption like AES broken by quantum computers?","No; Grover gives a quadratic speedup, so AES-256 remains strong (roughly 128-bit security)."]]}],
fx:{0:[["How would you recognise a task that suits a quantum computer?","Little goes in, little comes out, and in between is a calculation that takes every known normal method far too long. Factoring is like that: one number with 617 digits goes in, and two come out. Searching a table isn't, because just loading a million rows takes a million steps. And somebody must know a way to make the wrong answers cancel out. For most tasks, nobody does."]]}});

// ---------- Programming languages ----------

MORE({id:"lang.interpreter",
deep:`<p><b>The spectrum:</b> ahead-of-time compilation to machine code (C, C++, Rust, Go); compilation to bytecode run by a virtual machine (Java, C#, Python), often with a <b>JIT</b> that compiles hot code to machine code at runtime using observed types (JVM HotSpot, V8, PyPy, .NET); tree-walking interpreters (simple scripting languages). "Compiled vs interpreted" describes implementations, not languages: CPython compiles to bytecode then interprets it; PyPy JIT-compiles Python; Python 3.13 added an experimental JIT.</p>`,
ex:[{t:"A tree-walking interpreter for arithmetic, and Python compiling to bytecode",code:R`import ast, dis
def evaluate(node):
    if isinstance(node, ast.Expression): return evaluate(node.body)
    if isinstance(node, ast.Constant): return node.value
    if isinstance(node, ast.BinOp):
        l, r = evaluate(node.left), evaluate(node.right)
        return {ast.Add: l + r, ast.Sub: l - r, ast.Mult: l * r, ast.Div: l / r if r else float("nan")}[type(node.op)]
    raise ValueError(f"unsupported: {type(node).__name__}")
expr = "(2 + 3) * 4 - 6 / 2"
tree = ast.parse(expr, mode="eval")
print("tree:", ast.dump(tree.body)[:90], "...")
print("interpreted:", evaluate(tree), "| python says:", eval(expr))
print("CPython's bytecode for the same expression:")
dis.dis(compile("a * b + c", "<expr>", "eval"))`,run:true}],
q:[{q:"How can a JIT-compiled language sometimes beat ahead-of-time compiled code?",a:`<p>The JIT sees real runtime behaviour: which types actually appear, which branches are hot, which virtual calls always hit one implementation. It can inline and specialise aggressively, and deoptimise if assumptions break. AOT compilers must handle every possibility, though profile-guided optimisation narrows the gap.</p>`,
 f:[["What's the JIT's downside?","Warm-up time and memory: code runs slowly until it's compiled, which hurts short-lived programs and serverless cold starts."]]}],
fx:{0:[["If you compiled Python to machine code in advance, would it be as fast as C?","No. In C, <code>a + b</code> is settled before the start: two whole numbers, one instruction. In Python, <code>a</code> can be a number now and a text later, so even the compiled code has to look each time. It gets really fast only where you also fix the types. In an example from the handbook of Cython, compiling alone brings 35%, and fixed types make it four times as fast."]]}});

MORE({id:"lang.compiler",
deep:`<p><b>Pipeline:</b> lexing (characters → tokens) → parsing (tokens → abstract syntax tree, using a grammar) → semantic analysis (name resolution, type checking) → intermediate representation (e.g. SSA form in LLVM IR) → optimisation passes (constant folding, dead code elimination, inlining, loop-invariant code motion, vectorisation) → code generation (instruction selection, register allocation, scheduling) → assembling and linking (resolving symbols across object files and libraries). LLVM lets many languages (Clang, Rust, Swift, Zig) share one optimiser and back end.</p>`,
ex:[{t:"A complete mini-compiler: tokenize, parse (recursive descent), constant-fold, emit stack code",code:R`import re
def tokenize(src):
    if re.search(r"[^\da-z+*/()\s-]", src): raise SyntaxError("unknown character")
    return re.findall(r"\d+|[a-z]+|[-+*/()]", src)
def parse(tokens):                         # grammar: expr = term (('+'|'-') term)* ; term = factor (('*'|'/') factor)*
    pos = 0
    def peek(): return tokens[pos] if pos < len(tokens) else None
    def eat():
        nonlocal pos
        if peek() is None: raise SyntaxError("the text ends too early")
        pos += 1; return tokens[pos - 1]
    def factor():
        t = eat()
        if t == "(":
            e = expr()
            if eat() != ")": raise SyntaxError("missing )")
            return e
        if not t.isalnum(): raise SyntaxError(f"did not expect {t}")
        return int(t) if t.isdigit() else t
    def term():
        n = factor()
        while peek() in ("*", "/"): n = (eat(), n, factor())
        return n
    def expr():
        n = term()
        while peek() in ("+", "-"): n = (eat(), n, term())
        return n
    tree = expr()
    if peek() is not None: raise SyntaxError(f"did not expect {peek()}")
    return tree
def fold(n):                               # optimisation: constant folding
    if not isinstance(n, tuple): return n
    op, a, b = n[0], fold(n[1]), fold(n[2])
    if isinstance(a, int) and isinstance(b, int) and not (op == "/" and b == 0):
        return a + b if op == "+" else a - b if op == "-" else a * b if op == "*" else a // b
    return (op, a, b)
def emit(n):                               # code generation for a stack machine
    if isinstance(n, int): return [f"PUSH {n}"]
    if isinstance(n, str): return [f"LOAD {n}"]
    return emit(n[1]) + emit(n[2]) + [{"+": "ADD", "-": "SUB", "*": "MUL", "/": "DIV"}[n[0]]]
src = "x * (2 + 3) + 4 * 10"
toks = tokenize(src); ast_ = parse(toks); opt = fold(ast_)
print("tokens:", toks); print("AST:", ast_); print("folded:", opt); print("code:", emit(opt))
for bad in ["(2 + 3", "2 3", "2 + $"]:
    try: parse(tokenize(bad))
    except SyntaxError as e: print(repr(bad), "->", e)`,run:true}],
q:[{q:"What does a linker do, and what's the difference between static and dynamic linking?",a:`<p>The linker combines object files and libraries into an executable, resolving references to symbols (functions, globals) defined elsewhere and fixing up addresses. Static linking copies library code into the executable (self-contained, bigger, needs relinking for security fixes). Dynamic linking references shared libraries (.so/.dll/.dylib) loaded at runtime (smaller, shared in memory, updated independently, but "dependency hell" is possible).</p>`,
 f:[["Why do Go binaries deploy so easily?","They're statically linked by default: one file with no runtime dependencies."]]}],
fx:{0:[["Your language gets a new operator, <code>**</code> for powers. Which phases do you have to change?","Nearly all of them: the lexer must know the new sign, or it reads two single stars. The parser needs a rule that powers come before times: 2 * 3 ** 2 is 18, not 36. The type check says which values are allowed. The code generator mostly calls a ready-made function, because processors normally have no instruction for powers. The optimiser can stay as it is."]]}});

MORE({id:"lang.typing",
deep:`<p><b>Two separate axes:</b> static vs dynamic is <i>when</i> types are checked (compile time vs runtime); strong vs weak is <i>how strictly</i> types are enforced (implicit conversions: JavaScript's "1" + 1 = "11" is weak; Python's raises TypeError). <b>Other ideas:</b> type inference (Rust, Go, TypeScript, Kotlin deduce types), nominal vs structural typing (Java classes by name vs TypeScript/Go interfaces by shape; Python's Protocol), generics, gradual typing (Python type hints and TypeScript add static checking to dynamic languages, checked by mypy/pyright/tsc but not enforced at runtime).</p>`,
ex:[{t:"Strong dynamic typing in Python, and structural typing with Protocol",code:R`from typing import Protocol
try: print("1" + 1)
except TypeError as e: print("strong typing:", e)
print("explicit conversion:", "1" + str(1), int("1") + 1)
x = 5; print(type(x).__name__); x = "now a string"; print(type(x).__name__, "(dynamic: names aren't typed)")
class Speaker(Protocol):
    def speak(self) -> str: ...
class Dog:
    def speak(self) -> str: return "woof"
class Robot:                                     # never inherits from Speaker
    def speak(self) -> str: return "beep"
def announce(s: Speaker) -> None: print(s.speak())
for thing in (Dog(), Robot()): announce(thing)   # structural: matches by shape
def add(a: int, b: int) -> int: return a + b
print("hints aren't enforced at runtime:", add("a", "b"))`,run:true}],
q:[{q:"What's the difference between nominal and structural typing?",a:`<p>Nominal typing: compatibility depends on declared names and inheritance (a Java class must explicitly implement an interface). Structural typing: compatibility depends on shape (having the required methods and fields); Go interfaces, TypeScript types and Python Protocols work this way, enabling duck typing with static checks.</p>`,
 f:[["What's the risk of structural typing?","Accidental compatibility: two types with the same shape but different meanings (Meters and Seconds) are interchangeable unless you use branded/newtype wrappers."]]}],
fx:{0:[["Python is strict with <code>+</code>, but it takes any value in an <code>if</code>. What can go wrong there?",R`A value that's there can look as if it were missing. In a condition, an empty text, an empty list, 0 and None count as false. So <code>if temperature:</code> treats 0 degrees like "not measured", and there's no error that would tell you. If you mean "missing", write <code>if temperature is None</code>. Java and Go don't have this trap: there, a condition has to be a real yes or no.`]]}});

MORE({id:"lang.paradigms",
deep:`<p><b>Procedural:</b> step-by-step procedures mutating state (C). <b>Object-oriented:</b> objects bundle state and behaviour; encapsulation, polymorphism (Java, C#). <b>Functional:</b> pure functions, immutability, first-class and higher-order functions, composition, recursion (Haskell, Clojure, Elixir; functional features in nearly every modern language). <b>Declarative:</b> describe what, not how (SQL, HTML, regex, Terraform). <b>Event-driven</b> and <b>reactive</b> styles for UIs and streams. <b>Logic</b> programming (Prolog). Most real code mixes paradigms: OOP for structure, functional for data transformations.</p>`,
ex:[{t:"The same task three ways: imperative, OOP and functional",code:R`from functools import reduce
orders = [{"item": "pen", "qty": 3, "price": 1.5}, {"item": "book", "qty": 1, "price": 12.0}, {"item": "bag", "qty": 0, "price": 30.0}]
total = 0                                                    # imperative: mutate an accumulator
for o in orders:
    if o["qty"] > 0: total += o["qty"] * o["price"]
print("imperative:", total)
class Cart:                                                  # OOP: state + behaviour together
    def __init__(self, orders): self._orders = list(orders)
    def total(self): return sum(o["qty"] * o["price"] for o in self._orders if o["qty"] > 0)
print("OOP:", Cart(orders).total())
line_total = lambda o: o["qty"] * o["price"]                 # functional: compose pure functions
print("functional:", reduce(lambda acc, x: acc + x, map(line_total, filter(lambda o: o["qty"] > 0, orders)), 0))
compose = lambda *fs: lambda x: reduce(lambda acc, f: f(acc), fs, x)
slugify = compose(str.strip, str.lower, lambda s: s.replace(" ", "-"))
print(slugify("  Hello Functional World "))`,run:true}],
q:[{q:"What are the practical benefits of immutability?",a:`<p>Immutable data can be shared freely between threads without locks, can't be changed unexpectedly by other code (easier reasoning and debugging), makes caching and memoisation safe, and enables cheap undo/history. Costs: copying on update (mitigated by persistent data structures that share structure).</p>`,
 f:[["Which Python types are immutable?","int, float, str, tuple, frozenset, bytes; frozen dataclasses provide immutable records."]]}],
fx:{0:[["You put <code>@lru_cache</code> on a function that looks up today's exchange rate. What goes wrong?","The first call fetches the rate, and until the next restart everybody gets the same one, tomorrow as well. The cache only looks at the arguments. It can't see that the result also depends on the day. So only the result of a pure function may be kept as long as you like. Here, make the day an argument: then each day gets an entry of its own."]]}});

MORE({id:"lang.memory",
deep:`<p><b>Strategies compared:</b> manual (C: malloc/free; fast and flexible, prone to leaks, use-after-free and double frees), RAII and smart pointers (C++: destructors free resources at scope end; unique_ptr, shared_ptr), ownership and borrowing (Rust: compile-time rules, no runtime cost), reference counting (Python, Swift; deterministic but cycles leak without a cycle collector), tracing garbage collection (Java, Go, JavaScript, C#: convenient, with pause and memory overhead). Memory-safety bugs cause roughly 70% of serious security vulnerabilities in large C/C++ codebases, driving adoption of memory-safe languages.</p>`,
ex:[{t:"Reference counting and a cycle in Python",code:R`import sys, gc, weakref
class Node:
    def __init__(self, name): self.name, self.other = name, None
    def __del__(self): print(f"  freed {self.name}")
a = Node("a")
print("refcount of a (includes the temporary argument):", sys.getrefcount(a))
b = a; print("after b = a:", sys.getrefcount(a))
del b, a                                            # refcount hits 0 -> freed immediately
print("making a cycle x <-> y")
x, y = Node("x"), Node("y"); x.other, y.other = y, x
del x, y                                            # refcounts never reach 0
print("  (nothing freed yet) collecting cycles...")
gc.collect()
w = weakref.ref(Node("temp")); print("weak reference after the object is gone:", w())`,run:true}],
q:[{q:"What is RAII?",a:`<p>Resource Acquisition Is Initialisation: tie a resource's lifetime (memory, file, lock, socket) to an object's lifetime; acquire in the constructor, release in the destructor, which runs automatically when the object goes out of scope, even during exceptions. C++ and Rust (Drop) rely on it; Python's with statement and context managers achieve similar guarantees.</p>`,
 f:[["Why isn't __del__ a reliable equivalent in Python?","Its timing isn't guaranteed (cycles, other implementations like PyPy), so use context managers for resources."]]}],
fx:{1:[["Two parts of a program need the same value, and you can't say which one finishes last. Who is the owner then?","Then one owner isn't enough. For this case, Rust has <code>Rc</code>, and <code>Arc</code> for several threads: they count the owners while the program runs, and the last one frees the value. The price is the counting, and a new danger: two values that own each other are never freed. CPython counts in the same way, but it also looks for such circles."]],0:[["Each thread gets 8 MB for its stack. Do 10,000 threads need 80 GB of memory?","Usually not. The 8 MB are only reserved: addresses that the thread may use. Real memory comes in small pieces, when the thread writes there for the first time. So on Linux, 10,000 threads that only wait reserve 80 GB, but use less than 100 MB of it. It's different if each one goes deep into a recursion: a stack normally keeps what it has used until the thread ends."]]}});

MORE({id:"lang.gc",
deep:`<p><b>Tracing collectors</b> find live objects by following references from roots (stack, globals, registers). <b>Mark-sweep</b> marks reachable objects then frees the rest (fragmentation); <b>mark-compact</b> also slides live objects together; <b>copying</b> collectors evacuate live objects to a fresh space (fast allocation by bumping a pointer). <b>Generational hypothesis:</b> most objects die young, so collect the young generation often and cheaply. <b>Concurrent/incremental</b> collectors (Java G1, ZGC, Shenandoah; Go's concurrent mark-sweep) keep pauses in the millisecond or sub-millisecond range by working alongside the program with write barriers. Tuning trades throughput, latency and memory overhead.</p>`,
ex:[{t:"A mark-and-sweep collector over an object graph",code:R`heap = {"A": ["B", "C"], "B": ["D"], "C": [], "D": ["B"], "E": ["F"], "F": ["E"], "G": []}
roots = ["A"]                                        # e.g. variables on the stack
def mark(roots):
    marked, stack = set(), list(roots)
    while stack:
        obj = stack.pop()
        if obj not in marked: marked.add(obj); stack.extend(heap[obj])
    return marked
live = mark(roots)
garbage = sorted(set(heap) - live)
print("reachable (kept):", sorted(live)); print("garbage (swept):", garbage)
print("note: E <-> F reference each other, yet are collected: tracing GCs handle cycles naturally")
import gc
print("CPython generations (thresholds):", gc.get_threshold(), "| current counters:", gc.get_count())`,run:true}],
q:[{q:"What is the generational hypothesis and how do collectors exploit it?",a:`<p>Most objects die young (temporaries, request-scoped data). Collectors split the heap into a young generation (collected frequently; surviving objects are few so it's cheap) and an old generation (collected rarely). Objects surviving several young collections are promoted. Write barriers track old-to-young references so young collections needn't scan the whole old generation.</p>`,
 f:[["What causes long GC pauses in Java services?","Large heaps with full or old-generation collections, many surviving objects, or humongous allocations; modern low-pause collectors like ZGC help."]]}],
fx:{0:[["After the sweep, half of the memory is free. Still, there's no room for one big array. Why?","Because the free room lies in many small gaps between the living objects, and an array needs one piece. That's called fragmentation. Some collectors therefore push the living objects together, so that the free room is in one place. The price: every reference to a moved object has to be changed. For that, the program has to stop, or it needs a small extra step whenever it reads a reference."]]}});

MORE({id:"lang.c",
deep:`<p><b>Core C concepts:</b> pointers hold addresses; arrays decay to pointers to their first element; strings are char arrays ending in '\\0'; pointer arithmetic moves by element size; structs lay out fields with padding for alignment; the stack holds locals; malloc/free manage the heap; the preprocessor (#include, #define) runs before compilation; undefined behaviour (out-of-bounds access, signed overflow, use-after-free) lets the compiler assume it never happens. C is the lingua franca for OS kernels, embedded systems, databases and language runtimes (CPython is written in C).</p>`,
ex:[{t:"Pointers, structs and buffer overflows, explored with ctypes",code:R`import ctypes
arr = (ctypes.c_int32 * 4)(10, 20, 30, 40)
p = ctypes.cast(arr, ctypes.POINTER(ctypes.c_int32))
print("p[0], p[2]:", p[0], p[2], "| element size:", ctypes.sizeof(ctypes.c_int32), "bytes")
print("address of arr[0] and arr[1]:", hex(ctypes.addressof(arr)), hex(ctypes.addressof(arr) + 4))
class Point(ctypes.Structure): _fields_ = [("tag", ctypes.c_char), ("x", ctypes.c_int32), ("y", ctypes.c_double)]
print("struct Point size:", ctypes.sizeof(Point), "bytes (1 + 4 + 8 = 13 of data, the rest is alignment padding)")
print("field offsets:", Point.tag.offset, Point.x.offset, Point.y.offset)
buf = ctypes.create_string_buffer(b"hi", 8)
print("C string buffer:", buf.raw, "<- trailing zero bytes; the first one terminates the string")
# C would happily let you write p[10] = 1 (out of bounds): undefined behaviour, often a security hole.`,run:true}],
q:[{q:"What is a buffer overflow and why is it a security risk?",a:`<p>Writing past the end of a buffer (strcpy without bounds checking, off-by-one loops) overwrites adjacent memory: other variables, saved return addresses on the stack, or heap metadata. Attackers can redirect execution to their own code. Defences: bounds-checked functions, stack canaries, ASLR, non-executable stacks, and memory-safe languages.</p>`,
 f:[["Why can't Python code overflow buffers this way?","Every index is bounds-checked at runtime (IndexError); only C extensions or ctypes can do unchecked access."]]}],
fx:{0:[["A function fills a local array and returns its address. What does the caller get?","An address that it mustn't use. The array lies in the function's stack frame, and after the return this place is free again. Perhaps the old values are still there, but the next call can write over them. Usually the caller hands over an array and its size, and the function fills it. Or the function takes a block from <code>malloc</code>, but then the caller has to free it."]]}});

MORE({id:"lang.go",
deep:`<p><b>Go's design:</b> small language, fast compilation, static binaries, garbage collected, structural interfaces, explicit error values (<code>if err != nil</code>), generics since 1.18, strong standard library (net/http), gofmt for one style. <b>Concurrency:</b> goroutines (growable stacks starting at a few KB, multiplexed onto OS threads by the runtime's M:N scheduler) and channels ("share memory by communicating"), select for waiting on several channels, context for cancellation, sync and sync/atomic for locks. Common in cloud infrastructure: Docker, Kubernetes, Terraform, Prometheus.</p>`,
ex:[{t:"Go-style channels and a worker pool, modelled with Python generators",code:R`from collections import deque
class Channel:
    def __init__(self): self.q = deque(); self.closed = False
    def send(self, v): self.q.append(v)
    def close(self): self.closed = True
def worker(wid, jobs, results):
    while True:
        while not jobs.q:
            if jobs.closed: return
            yield                                    # park the goroutine until a job arrives
        n = jobs.q.popleft(); results.send((wid, n, n * n)); yield
jobs, results = Channel(), Channel()
gs = deque(worker(w, jobs, results) for w in range(3))
for n in range(1, 8): jobs.send(n)
jobs.close()
while gs:                                            # the 'runtime scheduler' round-robins goroutines
    g = gs.popleft()
    try: next(g); gs.append(g)
    except StopIteration: pass
for wid, n, sq in results.q: print(f"worker {wid}: {n}^2 = {sq}")`,run:true}],
q:[{q:"How does Go handle errors, and what are the trade-offs versus exceptions?",a:`<p>Functions return an error value alongside results; callers check <code>if err != nil</code> and wrap with context (<code>fmt.Errorf("load user: %w", err)</code>), using errors.Is/As to inspect. Pros: explicit control flow, errors visible in signatures. Cons: verbosity and the risk of ignoring errors. panic/recover exists for truly exceptional situations.</p>`,
 f:[["What would change if you wrote <code>%v</code> instead of <code>%w</code>?","The text would look the same, but only the text would be left of the old error. <code>%w</code> keeps the error itself inside the new one. So a caller further up can still ask <code>errors.Is(err, os.ErrNotExist)</code>, and create the missing file, for example. After <code>%v</code>, the answer is always false."]]}],
fx:{0:[["Your container may use 2 processor cores, but the machine has 64. What does an older Go program do?","It sees 64 cores and runs Go code on up to 64 threads at once. The container gets its computing time in portions, usually 200 ms of work for every 100 ms. If all 64 threads work, this portion is gone after 3 ms, and the whole program stands still for the other 97. So set <code>GOMAXPROCS=2</code>. On Linux, Go does that by itself if <code>go.mod</code> says at least 1.25."]]}});

MORE({id:"lang.rust",
deep:`<p><b>Ownership rules:</b> each value has one owner; when the owner goes out of scope, the value is dropped; assignment moves ownership (unless the type is Copy). <b>Borrowing:</b> any number of shared references (&T) or exactly one mutable reference (&mut T), never both, and references can't outlive their data (lifetimes). This prevents use-after-free, double free, data races and iterator invalidation at compile time. <b>Other features:</b> Result/Option instead of exceptions and null, pattern matching, traits, zero-cost abstractions, cargo. <code>unsafe</code> blocks allow a few more operations for low-level code, such as following a raw pointer; all other checks stay on. Adopted in Linux, Windows, Android, AWS Firecracker, and many CLI tools (ripgrep, uv, ruff).</p>`,
ex:[{t:"Ownership and borrowing rules, enforced by a tiny checker",code:R`class Owned:
    def __init__(self, name): self.name, self.moved, self.shared, self.mut = name, False, 0, False
    def move(self):
        if self.moved: raise RuntimeError(f"error: use of moved value '{self.name}'")
        if self.shared or self.mut: raise RuntimeError(f"error: cannot move '{self.name}' while borrowed")
        self.moved = True; return Owned(self.name)
    def borrow(self):
        if self.moved: raise RuntimeError(f"error: borrow of moved value '{self.name}'")
        if self.mut: raise RuntimeError(f"error: cannot borrow '{self.name}' as shared: already mutably borrowed")
        self.shared += 1
    def borrow_mut(self):
        if self.moved: raise RuntimeError(f"error: borrow of moved value '{self.name}'")
        if self.shared or self.mut: raise RuntimeError(f"error: cannot borrow '{self.name}' as mutable more than once / while shared")
        self.mut = True
    def end_borrows(self): self.shared, self.mut = 0, False
s = Owned("s")
for step in [lambda: s.borrow(), lambda: s.borrow(), lambda: s.borrow_mut(), lambda: s.end_borrows(),
             lambda: s.borrow_mut(), lambda: s.end_borrows(), lambda: s.move(), lambda: s.borrow()]:
    try: step(); print("ok")
    except RuntimeError as e: print(e)`,run:true}],
q:[{q:"How do Rust's rules prevent data races?",a:`<p>A data race needs two threads accessing the same memory with at least one writing and no synchronisation. Rust's borrowing rules forbid simultaneous mutable and shared access; the Send and Sync traits mark which types can move or be shared across threads; shared mutable state requires wrappers like Arc&lt;Mutex&lt;T&gt;&gt;. Violations are compile errors.</p>`,
 f:[["Does Rust prevent deadlocks?","No; deadlocks and logic races are still possible."],["Give an example of a race that Rust does allow.","Two threads sell the last ticket. Each one locks the counter, reads 1, and unlocks. Then each one locks it again and writes 0. Every single access was protected, so the compiler has nothing to say, and still two people have the same ticket. The lock has to stay closed from reading to writing."]]}],
fx:{0:[["Why does the borrow checker sometimes reject correct code?","It's conservative: it must prove safety statically, so some valid patterns (certain graph structures, self-references) need restructuring, indices, Rc/RefCell, or unsafe."]]}});

MORE({id:"lang.wasm",
deep:`<p><b>WebAssembly</b> is a compact binary instruction format for a stack-based virtual machine, compiled from C, C++, Rust, Go, and others, running sandboxed at near-native speed in browsers, alongside JavaScript (which still handles the DOM). <b>Uses:</b> heavy computation in the browser (Figma, Photoshop web, Google Earth, games, video editing), running other languages in the browser (Pyodide runs CPython itself as WebAssembly, powering this site's code runner). <b>Beyond the browser:</b> WASI gives a portable system interface; runtimes (Wasmtime, WasmEdge) power plugins, edge computing (Cloudflare Workers, Fastly) and serverless code that often starts in well under a millisecond.</p>`,
ex:[{t:"Is this Python running on WebAssembly? Check the platform",code:R`import sys, platform
print("platform:", sys.platform)
print("machine:", platform.machine() or "(not reported)")
if sys.platform == "emscripten":
    print("yes: this CPython was compiled to WebAssembly with Emscripten (Pyodide) and runs inside the browser sandbox")
else:
    print("no: running on a native", platform.machine(), "build of CPython")
# A WebAssembly module is just bytes; every module starts with the magic number \0asm and a version.
header = bytes([0x00, 0x61, 0x73, 0x6D, 0x01, 0x00, 0x00, 0x00])
print("wasm module header:", header, "->", header[1:4].decode(), "version", header[4])`,run:true}],
q:[{q:"Why can't WebAssembly directly manipulate the DOM, and does that matter?",a:`<p>Wasm runs in a sandbox with its own linear memory and only the imports the host gives it; DOM access goes through JavaScript glue code. For compute-heavy work this boundary cost is small; for UI-heavy code it adds overhead, so frameworks keep DOM work in JavaScript or batch updates.</p>`,
 f:[["Why is Wasm attractive for plugins and edge computing?","Strong sandboxing, language independence, small binaries and very fast startup compared with containers."]]}],
fx:{0:[["The module has 8 MB. What does that mean for a visitor with 10 Mbit/s, and what do you do about it?","8 MB are 64 Mbit, so it takes more than six seconds before the module can start. So load it only when somebody opens the tool that needs it, and show the rest of the page first. Send it compressed, and let the browser translate it while it's still arriving. On the second visit it usually comes from the browser's cache, so mostly new visitors have to wait."]]}});

CON({id:"lang.jvm",d:"lang",lv:2,after:"lang.go",n:"Java and the JVM: what every engineer should know",
eli5:`Java code isn't turned straight into machine code. It becomes bytecode for an imaginary computer, the Java Virtual Machine, which then runs on any real computer. The JVM watches which code runs most and compiles that part into fast machine code while the program runs.`,
body:`<ul><li><b>Compilation:</b> javac compiles .java to .class bytecode; the JVM loads classes on demand (class loaders), verifies bytecode, interprets it, and the JIT (C1 quick, C2 optimising; GraalVM) compiles hot methods to native code.</li>
<li><b>Memory:</b> heap (objects, garbage collected: usually by G1, by ZGC for low latency), per-thread stacks, metaspace (class metadata). Tune with -Xms/-Xmx.</li>
<li><b>Language essentials:</b> classes and interfaces, generics (type-erased at runtime), checked vs unchecked exceptions, collections (ArrayList, HashMap, ConcurrentHashMap), streams and lambdas, records, sealed classes, pattern matching, var.</li>
<li><b>Concurrency:</b> threads, synchronized and volatile, java.util.concurrent (ExecutorService, CompletableFuture, locks, atomics), and <b>virtual threads</b> (Java 21): millions of lightweight threads, so blocking code scales like async code.</li>
<li><b>equals/hashCode contract:</b> equal objects must have equal hash codes, or HashMap lookups fail.</li>
<li><b>Ecosystem:</b> Spring Boot, Maven/Gradle, and other JVM languages (Kotlin, Scala, Clojure). Used heavily in banks, enterprise backends, Android (Kotlin), and big data (Kafka, Spark, Hadoop, Elasticsearch).</li></ul>`,
keys:["Source → bytecode → interpreted + JIT-compiled on the JVM.","Garbage-collected heap; usually G1, ZGC for low pauses.","Override equals and hashCode together.","Virtual threads (Java 21) make blocking I/O cheap."],
q:[{q:"Why must you override hashCode when you override equals in Java?",a:`<p>Hash-based collections find the bucket by hashCode, then compare with equals. If two equal objects return different hash codes, a HashMap/HashSet looks in the wrong bucket and fails to find an existing key, causing duplicates and missed lookups. The contract: a.equals(b) implies a.hashCode() == b.hashCode().</p>`,
 f:[["What's the Python equivalent?","Defining __eq__ sets __hash__ to None unless you also define __hash__; dataclass(frozen=True) generates both."],["Why shouldn't a key's hash fields change while in a map?","The entry stays in the old bucket, so lookups with the new hash miss it."]]},
 {q:"What problem do Java's virtual threads solve?",a:`<p>Platform threads map 1:1 to OS threads, costing ~1 MB of stack and kernel scheduling, so thread-per-request servers top out at thousands of concurrent requests; async/reactive code scaled further but was harder to write and debug. Virtual threads are scheduled by the JVM onto a few carrier threads; when one blocks on I/O it unmounts, so millions can exist and simple blocking code scales.</p>`,
 f:[["What's 'pinning'?","A virtual thread that blocks inside a synchronized block (before Java 24) or native code can't unmount, holding its carrier thread."]]},
 {q:"Checked vs unchecked exceptions?",a:`<p>Checked exceptions (IOException) must be declared or caught, so the compiler forces callers to handle them; unchecked exceptions (RuntimeException subclasses: NullPointerException, IllegalArgumentException) don't. Checked exceptions document failure modes but can clutter code and don't compose well with lambdas; many modern APIs prefer unchecked exceptions.</p>`,
 f:[["Where do Errors fit?","Errors (OutOfMemoryError, StackOverflowError) indicate serious JVM problems that applications generally shouldn't catch."]]}],
ex:[{t:"Why equals and hashCode must agree, demonstrated in Python",code:R`class BadPoint:
    def __init__(self, x, y): self.x, self.y = x, y
    def __eq__(self, o): return (self.x, self.y) == (o.x, o.y)
    def __hash__(self): return id(self)              # breaks the contract: equal points, different hashes
class GoodPoint(BadPoint):
    def __hash__(self): return hash((self.x, self.y))
for cls in (BadPoint, GoodPoint):
    s = {cls(1, 2)}
    print(f"{cls.__name__}: equal? {cls(1, 2) == cls(1, 2)} | found in set? {cls(1, 2) in s}")
# The JVM's JIT idea in one line: count calls, 'compile' (cache a fast path) once a method is hot.
calls = {}
def jit(fn, threshold=3):
    def run(*a):
        calls[fn.__name__] = calls.get(fn.__name__, 0) + 1
        mode = "compiled" if calls[fn.__name__] > threshold else "interpreted"
        return fn(*a), mode
    return run
square = jit(lambda n: n * n)
print([square(i)[1] for i in range(6)])`,run:true}],
rel:{c:["lang.interpreter","lang.gc","lang.go"]}});
