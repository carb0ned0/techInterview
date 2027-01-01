// ==== hw.binary ====
HZ("xf33",
"Every base works the same way: the last digit is the remainder after dividing by the base, and the rest of the number is the quotient. n bits give 2ⁿ patterns. UTF-8 spends more bytes on bigger code points, keeping ASCII at one byte.",
"<code>to_base</code> needs the remainder operator and floor division. <code>bits_needed</code> grows <code>bits</code> while 2^bits is still too small. The last UTF-8 boundary is the end of the Basic Multilingual Plane.",
"Blanks: <code>%</code>, <code>//</code>, <code>&lt;</code>, <code>0x10000</code>.");
HZ("hw2",
"Reading digits left to right, each new digit shifts the value one place: value = value × base + digit (Horner's rule).",
"Map each character to its digit value with a lookup string <code>\"0123456789abcdef\"</code>, lower-casing it first.",
"<code>value = 0</code>; for each <code>ch</code>: <code>value = value * base + digits.index(ch.lower())</code>; return value.");
HZ("hw3",
"Binary units step by 1024: KiB, MiB, GiB, TiB. Divide until the number is below 1024 or you run out of units.",
"Keep a float and a unit index; while the value is at least 1024 and a bigger unit exists, divide and move up. Bytes print as an integer, everything else with one decimal.",
"<code>units = [\"B\", \"KiB\", \"MiB\", \"GiB\", \"TiB\"]</code>; loop dividing; return <code>f\"{n} B\"</code> if no division happened, else <code>f\"{v:.1f} {units[i]}\"</code>.");
HZ("hw1",
"Binary digits are the remainders when you keep dividing by 2: the first remainder is the lowest bit.",
"Handle 0 separately. Otherwise loop while n is positive: put <code>n % 2</code> in front of the string and halve n with floor division.",
"<code>bits = str(n % 2) + bits</code>; <code>n //= 2</code>; return <code>bits</code> (or \"0\").");
HZ("nf48",
"UTF-8 is self-synchronising: lead bytes start with 0, 110, 1110 or 11110, and continuation bytes always start with 10, so a decoder always knows where a character begins and can detect corruption. Plain ASCII is unchanged.",
"Encode: pick the length from the code point's range, put the top bits in the lead byte after its marker, and 6 bits in each continuation byte, highest first. Decode: read the lead byte's marker to get the length and its payload bits, then for each continuation byte check it starts with 10 and shift in 6 more bits.",
"3-byte example: <code>[0xE0 | cp &gt;&gt; 12, 0x80 | cp &gt;&gt; 6 &amp; 0x3F, 0x80 | cp &amp; 0x3F]</code>. Decode: <code>b &gt;&gt; 5 == 0b110</code> → 2 bytes with <code>b &amp; 0x1F</code>, and so on; then <code>cp = cp &lt;&lt; 6 | c &amp; 0x3F</code> for each continuation <code>c</code> with <code>c &gt;&gt; 6 == 0b10</code>.");
HZ("nf49",
"Base64 exists because many channels (email, JSON, URLs, HTTP headers) only carry text safely. It's pure bit regrouping: 8-bit units in, 6-bit units out, so output is 4/3 the size of the input plus padding.",
"Encode: for each 3-byte chunk, pad with zero bytes to 3, build a 24-bit int, take <code>(n &gt;&gt; s) &amp; 63</code> for s = 18, 12, 6, 0, and keep len(chunk) + 1 characters plus '=' padding. Decode: validate, strip padding, turn each character into 6 bits, and read whole bytes from the bit stream, dropping leftover padding bits.",
"Validation: <code>len(s) % 4 == 0</code>; <code>body = s.rstrip(\"=\")</code>; <code>len(s) - len(body) &lt;= 2</code>; every character of <code>body</code> in the alphabet. Then <code>bits = \"\".join(format(ALPHA.index(c), \"06b\") for c in body)</code> and bytes from each full 8-bit slice.");
// ==== hw.numbers ====
HZ("xf48",
"In n-bit two's complement any pattern with the top bit set (≥ 2ⁿ⁻¹) is negative. Floats need tolerant comparison, with an absolute floor because relative tolerance shrinks to nothing near 0. Money stored as floats must be rounded, not truncated, to cents.",
"The negative test must include 2ⁿ⁻¹ itself (use <code>&gt;=</code> or test the top bit). Use <code>math.isclose</code> with both <code>rel_tol</code> and <code>abs_tol</code>. Convert with <code>round(p * 100)</code>.",
"Fixes: <code>if n &gt;= (1 &lt;&lt; (bits - 1))</code>; <code>math.isclose(a, b, rel_tol=1e-9, abs_tol=1e-12)</code>; <code>round(p * 100)</code>.");
HZ("hw22",
"Hardware adds signed 8-bit numbers with the same adder as unsigned ones and keeps only 8 bits, so results outside −128..127 wrap around. Overflow means the true sum didn't fit.",
"Compute the true sum, keep its low 8 bits, and reinterpret patterns of 128 or more as negative by subtracting 256. Overflow is simply whether the true sum is outside the range.",
"<code>s = a + b</code>; <code>r = s &amp; 0xFF</code>; <code>if r &gt;= 128: r -= 256</code>; return <code>(r, not -128 &lt;= s &lt;= 127)</code>.");
HZ("hw23",
"A double is 64 bits: 1 sign bit, 11 exponent bits (biased by 1023) and 52 fraction bits. <code>struct.pack('&gt;d', x)</code> gives its raw bytes in big-endian order.",
"Turn the 8 bytes into one integer with <code>int.from_bytes(..., 'big')</code>, then extract each field by shifting and masking.",
"<code>bits = int.from_bytes(struct.pack('&gt;d', x), 'big')</code>; return <code>(bits &gt;&gt; 63, (bits &gt;&gt; 52) &amp; 0x7FF, bits &amp; ((1 &lt;&lt; 52) - 1))</code>.");
HZ("hw21",
"In n-bit two's complement the range is −2ⁿ⁻¹ to 2ⁿ⁻¹ − 1, and the pattern of a negative number equals n + 2ⁿ (its value modulo 2ⁿ). Reading a pattern with the top bit set means subtracting 2ⁿ.",
"Check the range first and return None if n doesn't fit. Masking with 2ⁿ − 1 gives the right pattern for negatives too; format it zero-padded to n bits. To decode, parse as unsigned and subtract 2^len if the first bit is 1.",
"<code>format(n &amp; ((1 &lt;&lt; bits) - 1), '0%db' % bits)</code>; <code>v = int(s, 2)</code>; <code>return v - (1 &lt;&lt; len(s)) if s[0] == '1' else v</code>.");
HZ("nf68",
"Encoding a float means choosing an exponent so the significand lies in [1, 2), keeping 10 fraction bits, and rounding the rest away. Round-half-to-even avoids bias. Below the smallest normal (2^−14) the exponent is fixed and precision is lost gradually (subnormals); above 65504 the result is infinity.",
"Handle sign, infinity and zero first. Get the exponent with <code>math.frexp</code> (x = m · 2^k with m in [0.5, 1), so the unbiased exponent is k − 1). If it's below −14, the result is subnormal: round x / 2^−24 to an integer. Otherwise round (x / 2^e − 1) · 1024. Rounding can reach 1024, which carries into the next exponent (or turns the largest subnormal into the smallest normal). An exponent above 15 means infinity.",
"Use <code>fractions.Fraction(x)</code> for exact arithmetic; Python's <code>round()</code> on a Fraction rounds half to even. Assemble <code>sign &lt;&lt; 15 | (e + 15) &lt;&lt; 10 | frac</code>. Decoding: split fields; e = 31 → ±inf; e = 0 → <code>f * 2.0 ** -24</code>; else <code>(1 + f / 1024) * 2.0 ** (e - 15)</code>.");
// ==== hw.logic ====
HZ("xf34",
"A half adder's sum bit is 1 when exactly one input is 1 (XOR) and its carry is AND. Subtraction reuses the adder: −y in two's complement is (NOT y) + 1, and the +1 comes free as the carry into the lowest bit.",
"Check the mux's branch order, the operator for the half adder's sum, and the carry-in that <code>sub</code> passes.",
"Fix to <code>b if sel else a</code>, <code>a ^ b, a &amp; b</code>, and <code>carry_in=1</code>.");
HZ("hw4",
"A full adder adds three bits: the sum bit is their XOR, and there's a carry when at least two are 1.",
"Sum = a ^ b ^ c. Carry = a AND b, or the carry-in AND (a XOR b): the second half adder's carry.",
"<code>s = a ^ b ^ c</code>; <code>carry = (a &amp; b) | (c &amp; (a ^ b))</code>; return <code>(s, carry)</code>.");
HZ("hw5",
"Hardware adds numbers one bit position at a time, passing the carry from each full adder to the next: a ripple-carry adder.",
"Pad the shorter list with zeros. Walk both lists together keeping the carry; each step appends the sum bit and computes the new carry. Append a final 1 if a carry remains.",
"<code>out.append(x ^ y ^ c)</code>; <code>c = (x &amp; y) | (c &amp; (x ^ y))</code>; after the loop <code>if c: out.append(1)</code>.");
HZ("nf50",
"A combinational circuit is a directed acyclic graph of gates, evaluated in topological order. Its depth (the longest path) is the propagation delay that limits the clock. Feedback, like the two cross-coupled NANDs of an SR latch, makes it sequential: it can't be evaluated just from the inputs.",
"Keep a dict of known values (start with the inputs) and their depth (0 for inputs). Loop: find all pending gates whose inputs are known, evaluate them, set depth = 1 + the largest input depth. If a pass finds nothing while gates remain, raise. This is Kahn's algorithm in disguise.",
"<code>OPS = {\"AND\": lambda a, b: a &amp; b, ..., \"NOT\": lambda a: 1 - a}</code>. Loop while pending: <code>ready = [o for o, (op, ins) in pending.items() if all(i in value for i in ins)]</code>; none → <code>ValueError</code>. Return <code>{o: value[o] for o, _, _ in gates}</code> and the max depth over gate outputs.");
// ==== hw.transistor ====
HZ("xf35",
"CMOS uses complementary pairs: for every input pattern either the pull-up or the pull-down network conducts, never both, so (apart from leakage) current only flows while switching. That's why CMOS logic uses so little power when idle.",
"pMOS conducts on 0. Parallel means at least one conducts. A NOR's output is 1 only if both inputs are 0, so its pMOS must be in series and its nMOS in parallel: the dual of the NAND.",
"Blanks: <code>0</code>, <code>any</code>, <code>series</code>, <code>parallel</code>.");
HZ("zs24",
"Switching power is P = a·C·V²·f. Voltage counts squared, so lowering it saves the most; raising frequency usually needs more voltage too.",
"<code>power</code> just evaluates the formula and rounds. <code>scale</code> is the ratio new/old, so the constants cancel: V_factor² × f_factor.",
"<code>round(a * C * V * V * f, 2)</code> and <code>round(V_factor ** 2 * f_factor, 3)</code>.");
HZ("hw6",
"NAND is universal: NOT a = NAND(a, a), AND = NOT(NAND), OR = NAND of the inverted inputs (De Morgan), and XOR takes four NANDs.",
"Build NOT first, then AND as NOT of NAND, then OR as <code>nand(not a, not b)</code>. For XOR compute <code>n = nand(a, b)</code> and combine <code>nand(a, n)</code> with <code>nand(b, n)</code>.",
"<code>n_a = nand(a, a)</code>; <code>g_and = nand(nand(a, b), nand(a, b))</code>; <code>g_or = nand(n_a, nand(b, b))</code>; <code>g_xor = nand(nand(a, n), nand(b, n))</code>.");
HZ("nf51",
"Since Dennard scaling ended, a chip can't run all its transistors at full speed within its power budget: some silicon must stay dark. Because power grows with V²·f and higher clocks need higher voltage, several slow cores often beat one fast core, but only for parallel work.",
"Loop over k from 1 to n_cores and every operating point. Skip configurations over the cap. Compute throughput with Amdahl's law. Keep the best under a key that prefers higher throughput, then fewer cores, then lower frequency.",
"<code>power = k * (a_c * volts ** 2 * ghz + leak)</code>; <code>perf = ghz / ((1 - p) + p / k)</code>; <code>key = (round(perf, 9), -k, -ghz)</code>; keep the max; return <code>(k, ghz, round(perf, 3))</code>.");
// ==== hw.cpu ====
HZ("xf37",
"Every CPU repeats one loop: fetch the instruction the program counter points at, advance the counter, decode the opcode, execute it. Jumps work simply by overwriting the program counter.",
"Copy the memory dict so the caller's stays unchanged. Advance pc by one right after fetching, so a jump can replace it. STORE writes the accumulator. JZ jumps when the accumulator equals zero.",
"Blanks: <code>dict</code>, <code>+=</code>, <code>acc</code>, <code>==</code>.");
HZ("zs26",
"Average CPI is the weighted average of each instruction class's cycles. Time = instructions × CPI / clock rate.",
"Sum fraction × cycles over the mix. For the time, divide total cycles by cycles per second (ghz × 10⁹) and convert to milliseconds.",
"<code>round(sum(f * c for f, c in mix.values()), 3)</code>; <code>round(instructions * cpi / (ghz * 1e9) * 1000, 3)</code>.");
HZ("hw8",
"A CPU repeats fetch, decode, execute with a program counter; a jump just sets the counter instead of incrementing it.",
"Keep a registers dict (missing = 0) and pc. Loop while pc is inside the program: dispatch on the opcode; for a taken jnz set pc and skip the increment; stop on halt.",
"<code>if op == \"jnz\" and reg.get(r, 0) != 0: pc = addr; continue</code>; every other instruction ends with <code>pc += 1</code>; return the dict.");
HZ("nf53",
"An in-order core stalls the whole pipeline when one instruction waits for a slow load. An out-of-order core looks ahead and runs independent instructions in the gap, which is where most of a modern CPU's speed on ordinary code comes from. A chain of dependent instructions gains nothing.",
"In-order: walk the instructions keeping a dict register → ready cycle; each starts at max(previous start + 1, its sources' ready cycles). Out-of-order: precompute each instruction's producers (latest earlier writer per source), then simulate cycle by cycle, issuing the first unissued instruction whose producers are all finished by this cycle.",
"In-order: <code>start = max([cycle] + [ready_at.get(s, 0) for s in srcs])</code>, <code>ready_at[dest] = start + latency[kind]</code>, <code>cycle = start + 1</code>. Out-of-order: <code>end[i] = cycle + latency</code> when <code>all(d is None or end[d] is not None and end[d] &lt;= cycle for d in producer[i])</code>; then <code>cycle += 1</code>. Answer = max of the ready cycles.");
// ==== hw.chips ====
HZ("xf36",
"Defects land randomly, so the chance a die has none falls exponentially with its area. Splitting a big design into smaller, separately tested chiplets throws away less silicon per defect. Binning sells each chip at the best grade it passes.",
"The yield must convert mm² to cm² before multiplying by D₀. A chiplet's area is the total divided by n. Binning must look at the highest threshold first, so the bins need sorting in descending order.",
"Fix to <code>math.exp(-d0 * area_mm2 / 100)</code>, <code>area = total_area / n</code>, and <code>sorted(bins, reverse=True)</code>.");
HZ("hw7",
"If defects are scattered randomly at D per cm², the chance a die of area A has none is e^(−D·A): a Poisson model.",
"Multiply the number of dies by that probability and round down.",
"<code>int(n_dies * math.exp(-density * area))</code>.");
HZ("zs25",
"Wafer area divided by die area overcounts, because partial dies at the round edge are wasted; the second term subtracts roughly the dies lost around the circumference.",
"Evaluate π(d/2)²/A − πd/√(2A) and floor it. For the cost, good dies = dies × yield, and each good die carries its share of the wafer's cost.",
"<code>math.floor(math.pi * (d / 2) ** 2 / A - math.pi * d / math.sqrt(2 * A))</code>; <code>round(wafer_cost / (dies * yield_pct / 100), 2)</code>.");
HZ("nf52",
"Bigger dies lose twice: fewer fit (more wasted wafer edge) and each one is more likely to catch a defect. Simulating a wafer map makes both effects visible, which is what fabs do with real defect inspection data.",
"Dies have corners at (i·w, j·h). Indexes from about −2R/w to 2R/w cover the wafer. Keep dies whose four corners are inside the circle; for each, test whether any defect falls in its half-open rectangle.",
"<code>for i in range(-nx, nx): for j in range(-ny, ny):</code> with <code>nx = int(2 * radius // w) + 1</code>; corners <code>(x0, y0), (x1, y0), (x0, y1), (x1, y1)</code>; inside if <code>x * x + y * y &lt;= radius * radius</code> for all; good if no defect with <code>x0 &lt;= dx &lt; x1 and y0 &lt;= dy &lt; y1</code>.");
// ==== hw.cache ====
HZ("xf38",
"An address is split into offset (which byte in the line), index (which set) and tag (which block in that set). LRU replacement keeps each set ordered by last use and evicts the oldest.",
"The index has to come from the block number, otherwise bytes of the same line land in different sets. On a hit the tag must move to the most-recent end, and on eviction the tag to drop is at the least-recent end (index 0).",
"Three fixes: <code>block % sets</code> for the index; on a hit <code>s.remove(tag); s.append(tag)</code>; evict with <code>s.pop(0)</code>.");
HZ("hw10",
"Average memory access time = hit time + miss rate × miss penalty. With several levels, a miss in one level costs the average access time of the next level.",
"Start from main memory's latency and work inwards: each level's AMAT uses the next level's AMAT as its miss penalty.",
"<code>t = memory_ns</code>; for <code>(hit, miss)</code> in <code>reversed(levels)</code>: <code>t = hit + miss * t</code>; return <code>round(t, 2)</code>.");
HZ("hw9",
"In a direct-mapped cache every block has exactly one line it can live in: line = block number mod number of lines. A hit means that line already holds the same block.",
"Keep a list of what block each line holds (None at first). For each address compute the block number and its line, compare, then store the block in that line either way.",
"<code>b = a // block</code>; <code>i = b % lines</code>; <code>if held[i] == b: hits += 1</code> <code>else: held[i] = b</code>.");
HZ("nf54",
"Compulsory misses depend only on whether a block was seen before. Capacity vs conflict is decided by comparing with an ideal cache that has the same size but no set restrictions: a fully associative LRU cache.",
"Keep a set of blocks ever seen, the real cache (a list of blocks per set, LRU order) and the fully associative cache (one LRU list of <code>sets * ways</code> blocks). Update both on every access. A real hit is a hit; otherwise first-time → compulsory, a miss in the ideal cache too → capacity, a hit in the ideal cache → conflict.",
"For each address: <code>b = addr // line</code>; update the real set and note <code>hit</code>; update the full list and note <code>fhit</code>; classify in the order hit, unseen, not fhit, else conflict; then <code>seen.add(b)</code>. LRU update: remove if present, else pop(0) when full; then append.");
// ==== hw.memory ====
HZ("xf39",
"DRAM is organised in banks of rows; a bank's row buffer holds one open row. Hits are cheap, opening a row costs an activation, and switching rows costs a precharge too. Peak bandwidth is transfers per second times bus width in bytes times channels.",
"Compare the open row with the requested <code>row</code>; an empty bank pays activation plus column access; after any access that row stays open. Divide bus bits by 8 for bytes.",
"Blanks: <code>row</code>, <code>T_RCD + T_CAS</code>, <code>row</code>, <code>8</code>.");
HZ("hw11",
"Natural alignment: a field of size s starts at an offset that's a multiple of s. The struct's size is rounded up to a multiple of its largest field so arrays of it stay aligned.",
"Walk the fields keeping the current offset: round it up to the field's size, then add the size. At the end round the total up to the largest field size.",
"Round up with <code>(off + f - 1) // f * f</code>; then <code>off += f</code>; finally round <code>off</code> up to <code>max(fields, default=1)</code>.");
HZ("zs27",
"Little-endian stores the least significant byte first; big-endian stores the most significant byte first. Byte i (from the low end) of n is <code>(n &gt;&gt; 8i) &amp; 0xFF</code>.",
"Build the little-endian list by extracting bytes from the low end, and reverse it for big-endian. To read bytes back, put them in little-endian order and add each byte shifted by 8 × its position. Swapping is writing little and reading big.",
"<code>bs = [(n &gt;&gt; (8 * i)) &amp; 0xFF for i in range(size)]</code>; reverse for big. <code>from_bytes</code>: reverse if big, then <code>sum(b &lt;&lt; (8 * i) ...)</code>. <code>swap32(n) = from_bytes(to_bytes(n, 4, 'little'), 'big')</code>.");
HZ("nf55",
"Operating systems place a page on the node of the CPU that first touches it, so a single thread that initialises all the data puts it all on one node. Interleaving spreads pages evenly; migration moves pages toward the node that keeps using them, at a one-off cost.",
"Store <code>home[page]</code>. On each access, place the page if new, then charge LOCAL or REMOTE. For migrate, count remote accesses per <code>(page, node)</code>; when a count reaches 2, change the home, add MIGRATE and delete that page's counts.",
"Loop over events; <code>if page not in home</code>: set it by policy. Local → add 80 and continue. Remote → add 140, increment remote; if migrate: bump <code>strikes[(page, node)]</code>, and at 2 move the page, add 500, clear the page's strikes. Finally count pages per node from <code>home.values()</code>.");
