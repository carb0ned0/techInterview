// ==== hw.storage ====
HZ("xf40",
"A random HDD read = seek + rotational latency (half a revolution on average) + transfer. IOPS counts operations per second. Write amplification compares what the SSD physically writes with what the host asked for, so it is at least 1.",
"One revolution takes <code>60000 / rpm</code> ms and you wait half of that on average. n operations at <code>iops</code> per second take n / iops seconds, times 1000 for ms. The ratio is NAND writes divided by host writes.",
"Fixes: <code>rotation = 0.5 * 60_000 / rpm</code>; <code>round(n / iops * 1000, 2)</code>; <code>round(nand_gb / host_gb, 2)</code>.");
HZ("hw12",
"RAID levels trade capacity for redundancy: RAID 0 stripes with no redundancy, RAID 1 mirrors, RAID 5 and 6 spend one or two disks' worth on parity, RAID 10 mirrors pairs.",
"First check the minimum number of disks (and an even count for RAID 10); then the usable capacity is the number of data disks times the disk size.",
"Look up <code>need[level]</code> and return 0 if short; data disks: 0 → n, 1 → 1, 5 → n − 1, 6 → n − 2, 10 → n // 2; multiply by <code>size</code>.");
HZ("zs28",
"A random HDD read pays seek time, rotational latency (half a revolution on average) and transfer time; an SSD read pays a small fixed latency plus transfer.",
"At 7200 rpm one revolution is 60000/7200 ms, so the average wait is half that. Transfer time is block size ÷ throughput, converted to ms (1 MB = 1000 KB). Multiply the per-read cost by n.",
"HDD: <code>9 + 0.5 * 60000 / 7200 + block_kb / 1000 / 150 * 1000</code>; SSD: <code>0.1 + block_kb / 1000 / 2000 * 1000</code>; return <code>round(n * per, 1)</code>.");
HZ("nf56",
"On a hard disk, seeks dominate the cost of random I/O, so the order in which queued requests are served matters. SSTF minimises each next move but can starve far requests; the elevator sweeps in one direction and then back, bounding the wait.",
"Separate the two jobs: build <code>order</code> by policy, then walk it summing <code>abs(r - pos)</code>. SSTF repeatedly picks the minimum by <code>(distance, track)</code>. LOOK sorts the requests at or above the head ascending and the rest descending.",
"FCFS: <code>list(requests)</code>. SSTF: loop, <code>nxt = min(left, key=lambda r: (abs(r - pos), r))</code>, remove it, move there. LOOK: <code>sorted(up) + sorted(down, reverse=True)</code>. Then sum distances from <code>head</code>.");
HZ("nf57",
"Out-of-place writes leave invalid pages behind; garbage collection reclaims a block by copying its still-valid pages elsewhere and erasing it. Those copies are the extra writes that make write amplification exceed 1. Greedy victim choice (fewest valid pages) minimises copying.",
"Keep, per block, a dict slot → lpn of valid pages and a count of used slots; a map lpn → (block, slot); a free list; and the active block. A private program step writes into the active block (switching to the next free block when full) and counts a flash write. <code>write</code> invalidates, loops GC while the active block is full and nothing is free, then programs.",
"GC: <code>victim = min(full_blocks, key=lambda b: (len(valid[b]), b))</code>; take its valid lpns in slot order; clear it, <code>used = 0</code>, <code>erases += 1</code>, append to free; reprogram each lpn (update the lpn map). Host writes count only in <code>write</code>.");
// ==== hw.gpu ====
HZ("xf41",
"Threads are grouped into warps of 32 that share one instruction stream (SIMT). If threads of one warp take different branch directions, the warp runs both paths with some threads masked off. Memory is fetched in aligned segments, so neighbouring threads reading neighbouring addresses share transactions.",
"Ceiling division rounds the warp count up. A warp diverges when <code>any</code> thread is True but not <code>all</code> are. The segment number of an address is its floor division by the segment size; count distinct ones.",
"Blanks: <code>warp - 1</code>, <code>all</code>, <code>//</code>.");
HZ("hw13",
"A GPU kernel launches whole blocks of threads; you need enough blocks to give every element a thread, so the count is rounded up, and the extra threads in the last block do nothing.",
"Blocks = ceiling of n ÷ block_dim. Idle threads = threads launched (blocks × block_dim) minus n.",
"<code>blocks = (n + block_dim - 1) // block_dim</code>; return <code>(blocks, blocks * block_dim - n)</code>.");
HZ("zs29",
"How many blocks an SM can hold at once is limited by several resources: threads, a maximum block count, registers and shared memory. The tightest limit wins. Occupancy is the share of the SM's thread slots in use.",
"Compute the number of blocks each limit allows (2048 ÷ threads, 32, 65536 ÷ (regs × threads), 100 ÷ shared KB when shared memory is used) and take the minimum. Occupancy = blocks × threads ÷ 2048.",
"<code>limits = [2048 // t, 32, 65536 // (r * t)]</code>, append <code>int(100 // smem)</code> if smem; <code>min(limits)</code>; occupancy <code>round(b * t / 2048, 2)</code>.");
HZ("nf58",
"The roofline model: a kernel is limited either by arithmetic (FLOPs ÷ peak) or by memory traffic (bytes ÷ bandwidth), whichever takes longer. Arithmetic intensity (FLOPs per byte) decides which. LLM decoding at batch 1 does about 1 FLOP per byte of weights, far below a GPU's ridge point of hundreds.",
"Compute both times in seconds and take the max. For decoding, memory time is weights ÷ bandwidth (independent of batch) and compute time grows with batch, so throughput rises almost linearly with batch until the two meet. That meeting point solves 2·P·B / peak = P·bytes / bw.",
"<code>compute = flops / (peak * 1e12)</code>, <code>memory = bytes / (bw * 1e12)</code>. Tokens: <code>batch / max(weights / bw, 2 * P * batch / peak)</code>. Ridge: <code>math.ceil(peak * bytes_per / (2 * bw))</code>.");
// ==== hw.embedded ====
HZ("xf45",
"An n-bit ADC maps 0..V_ref onto codes 0..2ⁿ − 1. PWM duty is the fraction of each period the pin is high. A UART adds a start and a stop bit to each byte. Peripheral registers are changed one bit at a time with masks.",
"Divide by the largest code, not 2ⁿ. Multiply bytes by 10 bits, divide by bits per second, convert to ms. Setting uses <code>|</code> with a one-bit mask; clearing uses <code>&amp;</code> with the inverted mask <code>~</code>.",
"Blanks: <code>- 1</code>, <code>10</code>, <code>|</code>, <code>~</code>.");
HZ("hw18",
"Debouncing filters out the rapid flicker of a mechanical contact: the output changes only after the input has held a new value for n samples in a row.",
"Keep the current output state and a count of consecutive samples that differ from it. A sample equal to the state resets the count; when the count reaches n, switch state and reset.",
"<code>if s != state: run += 1; if run &gt;= n: state, run = s, 0</code> <code>else: run = 0</code>; append <code>state</code> every sample.");
HZ("zs32",
"A timer counts from 0 to TOP at clock / prescaler, so the PWM frequency is clock / (prescaler × (TOP + 1)). A 16-bit TOP must fit in 0..65535, and a smaller prescaler gives a larger TOP and finer duty-cycle steps.",
"Try the prescalers from smallest to largest; compute TOP for each and return the first that fits. The compare value is the fraction of TOP + 1 counts that the output stays high.",
"<code>top = round(clock_hz / (p * target_hz)) - 1</code>; return <code>(p, top)</code> if <code>0 &lt;= top &lt;= 65535</code>; else None. <code>compare = round((top + 1) * duty_pct / 100)</code>.");
HZ("nf63",
"A field occupies <code>width</code> bits starting at bit <code>shift</code>; its mask is <code>((1 &lt;&lt; width) - 1) &lt;&lt; shift</code>. Writing a field is read-modify-write: clear the field's bits, then OR in the new value shifted into place.",
"To write: check <code>0 &lt;= value &lt; 2^width</code>, clear with <code>reg &amp; ~mask</code>, then OR <code>value &lt;&lt; shift</code>. To read: shift right by <code>shift</code> and AND with <code>width</code> ones.",
"<code>mask = ((1 &lt;&lt; width) - 1) &lt;&lt; shift</code>; <code>return (reg &amp; ~mask) | (value &lt;&lt; shift)</code>; read: <code>(reg &gt;&gt; shift) &amp; ((1 &lt;&lt; width) - 1)</code>.");
HZ("nf64",
"Rate-monotonic priority (shorter period = higher priority) is optimal among fixed-priority schemes. If utilisation is at most n(2^(1/n) − 1) (about 69% for many tasks) all deadlines are guaranteed; above the bound the set may still be schedulable, which only a check like this simulation (or response-time analysis) can tell.",
"Compute the hyperperiod with lcm. Keep <code>left[i]</code>. For each tick t: for each task with <code>t % period == 0</code>, a non-zero <code>left</code> is a miss, else set <code>left = wcet</code>. Then pick the first task in priority order with work, run it one tick and append its index (or '.').",
"Priority order: <code>sorted(range(n), key=lambda i: (tasks[i][0], i))</code>. On a miss return immediately with the timeline so far. After the loop, any remaining work is a miss at time H. Utilisation <code>round(sum(c / p ...), 3)</code>, bound <code>round(n * (2 ** (1 / n) - 1), 3)</code>.");
// ==== hw.ai ====
HZ("xf42",
"Symmetric quantisation maps the range [−max|x|, max|x|] onto the integers [−qmax, qmax]; one bit is used for the sign, so 8 bits give ±127. Dequantising multiplies the level by the scale. Weight memory is parameters × bits ÷ 8 bytes.",
"qmax must be <code>2 ** (bits - 1) - 1</code>. Since <code>q = x / scale</code>, the inverse is <code>q * scale</code>. Billions of parameters × bits ÷ 8 gives GB directly.",
"Fixes: <code>qmax = 2 ** (bits - 1) - 1</code>; <code>v * scale</code>; <code>round(params_b * bits / 8, 1)</code>.");
HZ("zs30",
"Weights need bytes per parameter × number of parameters: 4 for fp32, 2 for fp16/bf16, 1 for int8, 0.5 for int4. Training with Adam in mixed precision needs about 16 bytes per parameter (weights, gradients, a full-precision fp32 copy, two optimizer moments).",
"With parameters given in billions and GB = 10⁹ bytes, the GB figure is simply params_b × bytes per parameter.",
"Use a dict <code>BYTES</code>; <code>round(params_b * BYTES[dtype], 1)</code>; training: <code>round(params_b * 16, 1)</code>.");
HZ("hw14",
"A matrix multiply does a multiply and an add for each of m·n·k combinations: 2·m·n·k FLOPs. At minimum it reads both inputs (m·k and k·n numbers) and writes the m·n output. Arithmetic intensity is FLOPs per byte moved.",
"Count numbers moved, multiply by bytes per number, and divide FLOPs by that. Big square matrices reuse each number many times (high intensity); a matrix–vector product (m = 1) uses each weight once (intensity about 1).",
"<code>flops = 2 * m * n * k</code>; <code>moved = (m * k + k * n + m * n) * bytes_per</code>; return <code>(flops, moved, round(flops / moved, 1))</code>.");
HZ("nf59",
"A systolic array reuses each loaded value many times: an A value is used by every PE in its row as it flows right, a B value by every PE in its column. The skew makes A[i][s] and B[s][j] meet in PE (i, j) at the same cycle, s + i + j. The cost is a fill and drain time, so small matrices leave many PEs idle.",
"Simulate registers: at each cycle build new grids where column 0 (or row 0) takes the skewed input and every other PE takes its neighbour's old value. Then, for each PE with both values present, multiply-accumulate and note the cycle. Stop once all inputs have passed (after about m + n + k cycles).",
"Use <code>None</code> for empty registers. For t from 0: new_a[i][0] = A[i][t − i] if in range, else new_a[i][j] = a[i][j − 1]; similarly for B. Then accumulate, <code>last = t + 1</code> if any multiply happened. Stop when t exceeds m + n + k. Utilisation = m·n·k / (m·n·last).");
// ==== hw.isa ====
HZ("xf43",
"A load/store ISA separates memory access (lw, sw) from computation on registers. RISC-V's x0 is hard-wired to zero, which gives useful idioms like <code>addi rd, x0, imm</code> (load a constant) for free. Fixed-length encodings (4 bytes) make decoding simple; CISC encodings vary in length.",
"For <code>sw</code> the register is <code>ins[1]</code> and its value goes into memory. <code>addi</code> adds the immediate <code>ins[3]</code> to register <code>ins[2]</code>. Only write back when the destination isn't register 0. RISC code size is 4 bytes per instruction.",
"Blanks: <code>regs[rd]</code>, <code>regs[ins[2]] + ins[3]</code>, <code>!=</code>, <code>4</code>.");
HZ("nf60",
"In two's complement the top bit of an n-bit field is worth −2ⁿ⁻¹ instead of +2ⁿ⁻¹. Sign extension preserves the value when widening, so a 12-bit −1 (0xFFF) stays −1 as a 32- or 64-bit number. An n-bit field holds −2ⁿ⁻¹ to 2ⁿ⁻¹ − 1.",
"First mask to the low <code>bits</code> bits. If the top bit of that field is 1, the value is negative: subtract 2^bits. For <code>fits</code>, compare with the two range ends.",
"<code>value &amp;= (1 &lt;&lt; bits) - 1</code>; <code>return value - (1 &lt;&lt; bits) if value &gt;&gt; (bits - 1) else value</code>; <code>fits</code>: <code>-(1 &lt;&lt; (bits - 1)) &lt;= n &lt; 1 &lt;&lt; (bits - 1)</code>.");
HZ("hw15",
"RISC-V packs fixed-width fields at fixed bit positions in every 32-bit instruction, which makes decoding a matter of shifting and masking.",
"For each field, shift the word right by the field's starting bit and keep its width with a mask of that many ones.",
"<code>f = lambda s, w: (word &gt;&gt; s) &amp; ((1 &lt;&lt; w) - 1)</code>; return the dict with <code>f(0, 7)</code>, <code>f(7, 5)</code>, <code>f(12, 3)</code>, <code>f(15, 5)</code>, <code>f(20, 5)</code>, <code>f(25, 7)</code>.");
HZ("zs31",
"An I-type instruction packs a 12-bit signed immediate, two register numbers, funct3 and the opcode. Negative immediates are stored in 12-bit two's complement; decoding must sign-extend them back.",
"Encode by masking the immediate to 12 bits and OR-ing each field shifted to its position (imm at 20, rs1 at 15, rd at 7, opcode 0b0010011). Decode by shifting the fields back out and subtracting 4096 if the 12-bit immediate is 2048 or more.",
"<code>(imm &amp; 0xFFF) &lt;&lt; 20 | rs1 &lt;&lt; 15 | rd &lt;&lt; 7 | 0b0010011</code>; decode <code>imm = word &gt;&gt; 20</code>, <code>if imm &gt;= 2048: imm -= 4096</code>; format the string.");
HZ("nf61",
"An assembler turns text into instructions and resolves labels to addresses; because a branch can jump forward, labels are collected in a first pass. Execution is the fetch–decode–execute loop: a program counter, register file, and branches that overwrite the PC.",
"Parse each line: strip the comment, split off a label (record <code>labels[name] = len(instructions)</code>), then split the mnemonic from comma-separated operands. Execute with <code>pc</code>; arithmetic writes back unless the destination is x0; <code>beq</code>/<code>bne</code> compare two registers and set <code>pc</code> to the label's index; <code>j</code> always does.",
"Store instructions as <code>(op, args)</code>. Loop while <code>pc &lt; len(lines)</code> and <code>steps &lt; max_steps</code>: count the step, advance pc, dispatch on op (unknown → ValueError). Return <code>{'x%d' % i: v for i, v in enumerate(regs) if v}</code> and steps.");
// ==== hw.pipeline ====
HZ("xf44",
"Pipelining overlaps instructions: after k cycles to fill, one instruction finishes every cycle, so speedup approaches k for long runs. Branch mispredictions flush the pipeline and cost a fixed penalty each. A 1-bit predictor simply remembers the last outcome.",
"The pipelined time is k + n − 1 cycles. Extra CPI = fraction of instructions that are branches × fraction of those mispredicted × penalty. After each branch the next guess is that branch's actual outcome.",
"Fixes: divide by <code>k + n - 1</code>; <code>base + branch_frac * miss_rate * penalty</code>; <code>guess = taken</code>.");
HZ("hw17",
"A k-stage pipeline needs k cycles for the first instruction and one more for each following one: k + n − 1. A read-after-write dependency on the immediately preceding instruction inserts stall cycles.",
"Start from k + n − 1 (0 for no instructions). Walk adjacent pairs; if the earlier instruction's destination appears among the later one's sources, add <code>stall</code>.",
"<code>total = k + len(instrs) - 1</code>; <code>for prev, cur in zip(instrs, instrs[1:]): if prev[0] in cur[1:]: total += stall</code>.");
HZ("hw16",
"A 2-bit saturating counter predicts taken in states 2–3 and not taken in 0–1, and moves one step toward each actual outcome, so one surprise doesn't flip a strongly established prediction.",
"For each outcome, first compare the prediction (<code>state &gt;= 2</code>) with the outcome and count a correct guess, then update the state, clamping at 0 and 3.",
"<code>if (state &gt;= 2) == taken: right += 1</code>; <code>state = min(3, state + 1) if taken else max(0, state - 1)</code>.");
HZ("nf62",
"A data hazard occurs when an instruction needs a result that hasn't been written yet. Without forwarding the consumer waits for write-back; forwarding (bypassing) routes the ALU output straight to the next instruction's EX stage, leaving only the load-use hazard, because a load's data arrives at the end of MEM.",
"Walk the instructions keeping the current ID cycle. Each new instruction would be in ID one cycle after the previous one; push it later to satisfy every source's ready time. Then record when its own destination becomes readable: d + 3 without forwarding, d + 1 (ALU) or d + 2 (load) with forwarding.",
"<code>d = 1</code>; for each instruction: <code>d += 1</code>; <code>need = max([d] + [ready[s] for s in srcs if s in ready])</code>; <code>stalls += need - d</code>; <code>d = need</code>; set <code>ready[dest]</code>. Total = last <code>d + 3</code>.");
// ==== hw.8bit ====
HZ("xf46",
"Each byte packs opcode (high nibble) and operand (low nibble). Hardware subtracts by adding the inverted value plus 1, so the carry flag after SUB is set when there was no borrow. STA stores the accumulator at the address in the instruction.",
"Decode with <code>ir &gt;&gt; 4</code> for the opcode and <code>ir &amp; 0x0F</code> for the operand. Compute SUB as <code>a + (b ^ 0xFF) + 1</code>, so <code>r &gt; 255</code> is exactly 'no borrow'. STA must write <code>ram[arg] = a</code>.",
"Fixes: <code>op, arg = ir &gt;&gt; 4, ir &amp; 0x0F</code>; <code>r = a + b if name == \"ADD\" else a + (b ^ 0xFF) + 1</code>; <code>ram[arg] = a</code>.");
HZ("nf65",
"Machine code is just numbers; meaning comes from the instruction format. Here the opcode is the high nibble and the operand the low nibble. A disassembler maps opcodes back to mnemonics, and must cope with bytes that aren't valid instructions (often data).",
"Make a dict from opcode to mnemonic. For each byte take <code>b &gt;&gt; 4</code> and <code>b &amp; 0x0F</code>. OUT and HLT print without an operand; unknown opcodes become a data directive.",
"Loop: <code>name = NAMES.get(op)</code>; if None append <code>\"DB 0x%02x\" % b</code>; elif name in (\"OUT\", \"HLT\") append name; else append <code>f\"{name} {arg}\"</code>.");
HZ("hw19",
"An assembler maps each mnemonic to an opcode and packs the instruction into machine code; here one byte with the opcode in the high nibble and the operand in the low nibble.",
"For each line, drop everything after ';', split into words, skip empty lines, look up the opcode (case-insensitively) and default the operand to 0.",
"<code>words = line.split(';')[0].split()</code>; <code>operand = int(words[1]) if len(words) &gt; 1 else 0</code>; append <code>ops[words[0].upper()] &lt;&lt; 4 | operand</code>.");
HZ("zs33",
"An accumulator CPU keeps results in A and sets flags after arithmetic: carry for unsigned overflow on ADD (or no borrow on SUB, 6502-style) and zero when the result is 0. Conditional jumps read the flags.",
"Loop with a program counter and step count: fetch, advance pc, then dispatch. ADD and SUB compute modulo 256 and set C and Z; JNZ jumps when Z is clear; HLT or running off the end stops; cap at 1000 steps.",
"ADD: <code>r = A + n; C, A = int(r &gt; 255), r &amp; 0xFF</code>. SUB: <code>C = int(A &gt;= n); A = (A - n) &amp; 0xFF</code>. Both: <code>Z = int(A == 0)</code>. Return <code>(A, C, Z, steps)</code>.");
HZ("nf66",
"A CPU's control unit is a sequencer: for each instruction it asserts a fixed series of control-signal sets, one per clock step. Data moves over one shared bus, so in each step exactly one register drives the bus and any number of registers latch from it. Fetch (PC → MAR, RAM → IR, PC++) is the same for every instruction.",
"Keep the registers PC, MAR, IR, A, B and flags C, Z. Loop forever over two phases: the fetch steps, then the microcode for the opcode now in IR. For each step, check the step limit, count it, stop on HLT, compute ALU value and carry from A and B, set <code>bus</code> from the output signal, then apply MI, RI, II, AI, BI, OI, the jumps, CE and FI.",
"Use a dict of registers and <code>s = set(signals)</code>. Order within a step: HLT check; <code>alu = (A - B) &amp; 255 if 'SU' in s else (A + B) &amp; 255</code>; bus from CO/RO/IO/AO/EO; loads; <code>if 'J' in s or ('JC' in s and C) or ('JZ' in s and Z): PC = bus &amp; 15</code>; <code>CE</code>; <code>FI</code>. Return <code>(out, steps)</code>.");
// ==== hw.quantum ====
HZ("xf47",
"Quantum states are vectors of amplitudes and gates are matrices; probabilities are squared magnitudes (the Born rule). Hadamard puts |0⟩ into an equal superposition, and applying it twice brings it back: interference.",
"The second output amplitude is row 1 of the matrix times the state. Squaring gives probabilities. Outcomes other than 0 are 1. The run loop replaces the state by the gate applied to it.",
"Blanks: <code>g[1][1]</code>, <code>2</code>, <code>1</code>, <code>apply(g, s)</code>.");
HZ("nf67",
"A quantum state of n qubits is described by 2ⁿ amplitudes, so simulating it classically needs memory exponential in n. Grover's algorithm gives a quadratic speedup for unstructured search: √N instead of N.",
"Bytes = 2ⁿ × 16. Grover's count uses the floor of π/4 times the square root of N. The comparison pairs N // 2 with that count.",
"<code>2 ** n * 16</code>; <code>math.floor(math.pi / 4 * math.sqrt(n))</code>; <code>(n // 2, grover_queries(n))</code>.");
HZ("hw20",
"A qubit is two amplitudes; gates transform them: X swaps, Z negates the |1⟩ amplitude, H mixes them into sums and differences over √2. Measurement probabilities are the squared amplitudes.",
"Start with a = 1, b = 0 and update the pair for each gate (with tuple assignment so both use the old values). Square at the end and round.",
"<code>X: a, b = b, a</code>; <code>H: a, b = (a + b) * r, (a - b) * r</code>; <code>Z: b = -b</code>; return <code>(round(a * a, 3), round(b * b, 3))</code>.");
HZ("zs34",
"Two qubits have 4 amplitudes indexed by the bit pair. A single-qubit gate acts on pairs of amplitudes that differ only in that qubit's bit; CNOT swaps the amplitudes where the control is 1 (|10⟩ and |11⟩). A Bell state is entangled: only 00 and 11 can be measured.",
"For a gate on qubit q, the qubit's bit is <code>(i &gt;&gt; (1 - q)) &amp; 1</code> (qubit 0 is the high bit). For every basis index i and each new bit value, add the matrix element times the old amplitude into the index with that bit replaced. CNOT just swaps indices 2 and 3.",
"<code>shift = 1 - q</code>; for i in 0..3: <code>bit = (i &gt;&gt; shift) &amp; 1</code>; for nb in (0, 1): <code>j = (i &amp; ~(1 &lt;&lt; shift)) | (nb &lt;&lt; shift)</code>; <code>out[j] += g[nb][bit] * state[i]</code>. Probabilities: <code>round(abs(a) ** 2, 3)</code>.");
