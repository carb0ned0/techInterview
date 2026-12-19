// Hardware, part 2 (instruction sets, pipelining, embedded, 8-bit computers, quantum, number formats): exercises,
// new ladder problems and 3-level hints for the older problems.
{
// ---------- hw.isa ----------
P({id:"xf43",tp:"sys",c:"hw.isa",t:"A load/store register machine (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`RISC instruction sets like RISC-V and ARM are <b>load/store</b>: arithmetic works only on registers, and only <code>lw</code>/<code>sw</code> touch memory. Register <code>x0</code> always reads as 0, and writes to it are ignored. <code>run(prog, mem)</code> executes tuples <code>("lw", rd, addr)</code>, <code>("sw", rs, addr)</code>, <code>("add", rd, rs1, rs2)</code> and <code>("addi", rd, rs1, imm)</code> on 32 registers and returns <code>(regs, mem)</code>. <code>code_size(prog, cisc_lengths=None)</code> returns the bytes of machine code: 4 per instruction for a fixed-length RISC encoding, or the sum of the given per-mnemonic lengths for a variable-length CISC encoding. Fill the blanks.`,
sig:"run(prog, mem) / code_size(prog, cisc_lengths=None)",
st:R`def run(prog, mem):
    regs = [0] * 32
    for ins in prog:
        op, rd = ins[0], ins[1]
        if op == "lw":
            val = mem.get(ins[2], 0)
        elif op == "sw":
            mem[ins[2]] = ___
            continue
        elif op == "add":
            val = regs[ins[2]] + regs[ins[3]]
        elif op == "addi":
            val = ___
        if rd ___ 0:
            regs[rd] = val
    return regs, mem

def code_size(prog, cisc_lengths=None):
    if cisc_lengths is None:
        return ___ * len(prog)
    return sum(cisc_lengths[ins[0]] for ins in prog)`,
T:[["run([('lw', 5, 100), ('lw', 6, 104), ('add', 7, 5, 6), ('sw', 7, 108)], {100: 20, 104: 22})[1]","{100: 20, 104: 22, 108: 42}"],["run([('lw', 5, 100), ('lw', 6, 104), ('add', 7, 5, 6), ('sw', 7, 108)], {100: 20, 104: 22})[0][5:8]","[20, 22, 42]"],["run([('addi', 0, 0, 99), ('addi', 1, 0, -5), ('add', 2, 1, 1)], {})[0][:3]","[0, -5, -10]"],["run([('lw', 1, 8)], {})[0][1]","0"],["[code_size([('lw', 1, 0)] * 3), code_size([('addm', 1, 2), ('mov', 1, 2)], {'addm': 6, 'mov': 3})]","[12, 9]"]],
h:["sw stores a register's value.","addi adds an immediate to a register.","x0 is never written."],
hz:["A load/store ISA separates memory access (lw, sw) from computation on registers. RISC-V's x0 is hard-wired to zero, which gives useful idioms like <code>addi rd, x0, imm</code> (load a constant) for free. Fixed-length encodings (4 bytes) make decoding simple; CISC encodings vary in length.","For <code>sw</code> the register is <code>ins[1]</code> and its value goes into memory. <code>addi</code> adds the immediate <code>ins[3]</code> to register <code>ins[2]</code>. Only write back when the destination isn't register 0. RISC code size is 4 bytes per instruction.","Blanks: <code>regs[rd]</code>, <code>regs[ins[2]] + ins[3]</code>, <code>!=</code>, <code>4</code>."],
sol:R`def run(prog, mem):
    regs = [0] * 32
    for ins in prog:
        op, rd = ins[0], ins[1]
        if op == "lw":
            val = mem.get(ins[2], 0)
        elif op == "sw":
            mem[ins[2]] = regs[rd]
            continue
        elif op == "add":
            val = regs[ins[2]] + regs[ins[3]]
        elif op == "addi":
            val = regs[ins[2]] + ins[3]
        if rd != 0:
            regs[rd] = val
    return regs, mem

def code_size(prog, cisc_lengths=None):
    if cisc_lengths is None:
        return 4 * len(prog)
    return sum(cisc_lengths[ins[0]] for ins in prog)`,
why:`Adding two numbers in memory takes four RISC instructions (load, load, add, store) where x86 might use two, one of them reading memory directly. RISC code is often somewhat larger, but every instruction is the same size and does one simple thing, which makes decoding, pipelining and low-power design easier. Modern x86 cores internally split complex instructions into RISC-like micro-ops anyway.`,
w:["Let arithmetic read memory directly.","Loads and stores move data; arithmetic uses registers; x0 stays zero.",["sw writes regs[rd] to memory","addi = register + immediate","skip writes to x0","4 bytes per RISC instruction"],"Writing to x0 and then reading back a non-zero value."]});

P({id:"nf60",tp:"sys",c:"hw.isa",t:"Sign-extend an immediate",d:"E",pr:1,
p:`Instruction encodings store small constants (<b>immediates</b>) in a few bits, in two's complement. When the CPU uses one, it <b>sign-extends</b> it: copies the top bit into all the higher bits. Write <code>sign_extend(value, bits)</code> that takes the low <code>bits</code> bits of <code>value</code> and returns the signed integer they represent, and <code>fits(n, bits)</code> returning whether n can be stored as a <code>bits</code>-bit signed immediate.`,
sig:"sign_extend(value, bits) / fits(n, bits)",st:R`def sign_extend(value, bits):
    pass

def fits(n, bits):
    pass`,
cons:["1 ≤ bits ≤ 64","value ≥ 0"],
T:[["[sign_extend(0xFFF, 12), sign_extend(0x7FF, 12), sign_extend(0x800, 12)]","[-1, 2047, -2048]"],["[sign_extend(5, 4), sign_extend(0x1F0, 8)]","[5, -16]"],["[fits(2047, 12), fits(2048, 12), fits(-2048, 12), fits(-2049, 12)]","[True, False, True, False]"],["sign_extend(0, 12)","0"]],
h:["The top bit of the field has negative weight."],
hz:["In two's complement the top bit of an n-bit field is worth −2ⁿ⁻¹ instead of +2ⁿ⁻¹. Sign extension preserves the value when widening, so a 12-bit −1 (0xFFF) stays −1 as a 32- or 64-bit number. An n-bit field holds −2ⁿ⁻¹ to 2ⁿ⁻¹ − 1.","First mask to the low <code>bits</code> bits. If the top bit of that field is 1, the value is negative: subtract 2^bits. For <code>fits</code>, compare with the two range ends.","<code>value &amp;= (1 &lt;&lt; bits) - 1</code>; <code>return value - (1 &lt;&lt; bits) if value &gt;&gt; (bits - 1) else value</code>; <code>fits</code>: <code>-(1 &lt;&lt; (bits - 1)) &lt;= n &lt; 1 &lt;&lt; (bits - 1)</code>."],
sol:R`def sign_extend(value, bits):
    value &= (1 << bits) - 1
    return value - (1 << bits) if value >> (bits - 1) else value

def fits(n, bits):
    return -(1 << (bits - 1)) <= n < (1 << (bits - 1))`,
why:`RISC-V's addi has a 12-bit immediate, so it can add −2048 to 2047 in one instruction; bigger constants need a second instruction (lui) to build the upper bits. Forgetting sign extension is a classic emulator bug: 0xFFF must mean −1, not 4095.`,
w:["Return the masked bits as an unsigned number.","Mask, then subtract 2^bits when the top bit is set.",["mask to the field width","check the top bit","subtract 2^bits if negative","range check for fits"],"Testing the top bit before masking off higher bits."]});

P({id:"nf61",tp:"sys",c:"hw.isa",t:"Assemble and run a tiny RISC-V program",d:"H",pr:3,
p:`Write <code>assemble_run(src, max_steps=10000)</code> for a subset of RISC-V assembly. Each line holds an optional <code>label:</code> and an optional instruction; <code>#</code> starts a comment. Instructions: <code>addi rd, rs1, imm</code>, <code>add rd, rs1, rs2</code>, <code>sub rd, rs1, rs2</code>, <code>beq rs1, rs2, label</code>, <code>bne rs1, rs2, label</code> and <code>j label</code>. Registers are <code>x0</code>–<code>x31</code>, all starting at 0; <code>x0</code> stays 0. Labels may be used before they are defined (assemble in two passes). Run from the first instruction until the program runs off the end or <code>max_steps</code> instructions have executed. Return <code>(regs, steps)</code> where <code>regs</code> maps names like <code>"x2"</code> to values for the non-zero registers only. Raise <code>ValueError</code> for an unknown instruction.`,
sig:"assemble_run(src, max_steps=10000)",st:R`def assemble_run(src, max_steps=10000):
    pass`,
setup:R`SUM = """
    addi x1, x0, 5      # n = 5
    addi x2, x0, 0      # total = 0
loop:
    add  x2, x2, x1
    addi x1, x1, -1
    bne  x1, x0, loop
"""
FIB = """
  addi x1, x0, 0
  addi x2, x0, 1
  addi x3, x0, 10
next:
  add  x4, x1, x2
  addi x1, x2, 0
  addi x2, x4, 0
  addi x3, x3, -1
  bne  x3, x0, next
"""
BRANCH = """
  addi x1, x0, 7
  addi x2, x0, 9
  sub x3, x1, x2
  addi x4, x0, 0
  beq x3, x0, done
  addi x5, x1, 0
  j done
  addi x5, x0, 99
done: addi x0, x0, 1
"""
def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "no error"`,
cons:["at most 1000 lines","max_steps ≤ 10⁵"],
T:[["assemble_run(SUM)","({'x2': 15}, 17)"],["assemble_run(FIB)","({'x1': 55, 'x2': 89, 'x4': 89}, 53)"],["assemble_run(BRANCH)","({'x1': 7, 'x2': 9, 'x3': -2, 'x5': 7}, 8)"],["assemble_run('start: j start', 50)","({}, 50)"],["assemble_run('')","({}, 0)"],["err(lambda: assemble_run('mul x1, x2, x3'))","'ValueError'"]],
h:["First pass: record each label's instruction index. Second pass: execute with a program counter."],
hz:["An assembler turns text into instructions and resolves labels to addresses; because a branch can jump forward, labels are collected in a first pass. Execution is the fetch–decode–execute loop: a program counter, register file, and branches that overwrite the PC.","Parse each line: strip the comment, split off a label (record <code>labels[name] = len(instructions)</code>), then split the mnemonic from comma-separated operands. Execute with <code>pc</code>; arithmetic writes back unless the destination is x0; <code>beq</code>/<code>bne</code> compare two registers and set <code>pc</code> to the label's index; <code>j</code> always does.","Store instructions as <code>(op, args)</code>. Loop while <code>pc &lt; len(lines)</code> and <code>steps &lt; max_steps</code>: count the step, advance pc, dispatch on op (unknown → ValueError). Return <code>{'x%d' % i: v for i, v in enumerate(regs) if v}</code> and steps."],
sol:R`def assemble_run(src, max_steps=10000):
    lines, labels = [], {}
    for raw in src.splitlines():
        line = raw.split("#")[0].strip()
        if not line:
            continue
        if ":" in line:
            name, line = line.split(":", 1)
            labels[name.strip()] = len(lines)
            line = line.strip()
            if not line:
                continue
        op, _, rest = line.partition(" ")
        args = [a.strip() for a in rest.split(",")] if rest.strip() else []
        lines.append((op, args))
    reg = lambda a: int(a[1:])
    regs, pc, steps = [0] * 32, 0, 0
    while pc < len(lines) and steps < max_steps:
        op, a = lines[pc]
        steps += 1
        pc += 1
        if op == "addi":
            v, d = regs[reg(a[1])] + int(a[2]), reg(a[0])
        elif op == "add":
            v, d = regs[reg(a[1])] + regs[reg(a[2])], reg(a[0])
        elif op == "sub":
            v, d = regs[reg(a[1])] - regs[reg(a[2])], reg(a[0])
        elif op in ("beq", "bne"):
            eq = regs[reg(a[0])] == regs[reg(a[1])]
            if eq == (op == "beq"):
                pc = labels[a[2]]
            continue
        elif op == "j":
            pc = labels[a[0]]
            continue
        else:
            raise ValueError("unknown instruction " + op)
        if d != 0:
            regs[d] = v
    return {"x%d" % i: v for i, v in enumerate(regs) if v}, steps`,
why:`The sum loop runs 2 setup instructions plus 5 rounds of 3 = 17 steps. Real assemblers do the same two passes, then encode each instruction into a 32-bit word (with branch targets stored as offsets relative to the PC, sign-extended at run time). Note <code>addi x1, x2, 0</code> is how RISC-V writes "mv x1, x2": many familiar instructions are pseudo-instructions built from a small core set.`,
w:["Execute lines as you read them, so forward labels are unknown.","Two passes: collect labels, then run a fetch–decode–execute loop.",["strip comments and labels, record label indices","split mnemonic and operands","loop with pc and step limit","x0 stays zero; branches set pc"],"Recording the label index after appending its instruction, which makes every branch land one instruction late."]});

// ---------- hw.pipeline ----------
P({id:"xf44",tp:"sys",c:"hw.pipeline",t:"Fix the pipeline and branch-predictor maths",d:"E",pr:1,kind:"bug",
p:`<code>pipeline_speedup(k, n)</code>: a k-stage pipeline finishes n instructions in k + n − 1 cycles instead of k·n, so the speedup is k·n ÷ (k + n − 1), rounded to 2. <code>effective_cpi(base, branch_frac, miss_rate, penalty)</code>: every mispredicted branch adds <code>penalty</code> cycles, so CPI = base + branch fraction × misprediction rate × penalty, rounded to 3. <code>predict_1bit(outcomes, start=False)</code>: a 1-bit predictor guesses that a branch does what it did last time (first guess <code>start</code>); return how many guesses were right. The code has 3 bugs. Fix them.`,
sig:"pipeline_speedup(k, n) / effective_cpi(base, branch_frac, miss_rate, penalty) / predict_1bit(outcomes, start=False)",
st:R`def pipeline_speedup(k, n):
    return round(k * n / (k + n), 2)

def effective_cpi(base, branch_frac, miss_rate, penalty):
    return round(base + branch_frac * penalty, 3)

def predict_1bit(outcomes, start=False):
    guess, right = start, 0
    for taken in outcomes:
        if guess == taken:
            right += 1
        guess = not taken
    return right`,
T:[["[pipeline_speedup(5, 1), pipeline_speedup(5, 100), pipeline_speedup(20, 1000)]","[1.0, 4.81, 19.63]"],["[effective_cpi(1.0, 0.2, 0.05, 20), effective_cpi(1.0, 0.2, 0.5, 20)]","[1.2, 3.0]"],["predict_1bit([True] * 9 + [False])","8"],["predict_1bit(([True] * 3 + [False]) * 3)","6"],["predict_1bit([])","0"]],
h:["Count the fill cycles: k + n − 1.","Only mispredicted branches pay the penalty.","Predict the last outcome."],
hz:["Pipelining overlaps instructions: after k cycles to fill, one instruction finishes every cycle, so speedup approaches k for long runs. Branch mispredictions flush the pipeline and cost a fixed penalty each. A 1-bit predictor simply remembers the last outcome.","The pipelined time is k + n − 1 cycles. Extra CPI = fraction of instructions that are branches × fraction of those mispredicted × penalty. After each branch the next guess is that branch's actual outcome.","Fixes: divide by <code>k + n - 1</code>; <code>base + branch_frac * miss_rate * penalty</code>; <code>guess = taken</code>."],
sol:R`def pipeline_speedup(k, n):
    return round(k * n / (k + n - 1), 2)

def effective_cpi(base, branch_frac, miss_rate, penalty):
    return round(base + branch_frac * miss_rate * penalty, 3)

def predict_1bit(outcomes, start=False):
    guess, right = start, 0
    for taken in outcomes:
        if guess == taken:
            right += 1
        guess = taken
    return right`,
why:`With 20% branches and a 20-cycle penalty, a 95%-accurate predictor costs 0.2 extra CPI, but a coin flip (50%) triples the CPI: this is why sorted data, which makes a comparison branch predictable, can make a loop several times faster. A 1-bit predictor mispredicts twice per loop (at exit and on re-entry); the 2-bit counter in hw16 fixes the second miss.`,
w:["Assume every branch costs the penalty.","Pipeline fill time, misprediction-weighted penalty, last-outcome prediction.",["k + n − 1 cycles","CPI += branches × miss rate × penalty","next guess = last outcome"],"Using k + n instead of k + n − 1."]});

P({id:"nf62",tp:"sys",c:"hw.pipeline",t:"Stalls with and without forwarding",d:"H",pr:3,
p:`Simulate the classic 5-stage pipeline (IF, ID, EX, MEM, WB). Instructions are <code>(op, dest, srcs)</code> (dest may be None); they issue in order, and the first is fetched in cycle 1, so with no stalls instruction i is in ID in cycle i + 2. An instruction reads its sources in ID. A producer that is in ID in cycle d is in EX at d + 1, MEM at d + 2 and WB at d + 3. <b>Without forwarding</b> a consumer can be in ID no earlier than the producer's WB cycle (d + 3: the register file writes in the first half of the cycle and reads in the second). <b>With forwarding</b> an ALU result can be used by a consumer in ID at d + 1 (no stall), but a load (<code>op == "lw"</code>) result only at d + 2. A stalled instruction delays all later ones. Write <code>schedule(instrs, forwarding)</code> returning <code>(total_cycles, stall_cycles)</code>, where total is the cycle in which the last instruction finishes WB (0 for no instructions).`,
sig:"schedule(instrs, forwarding)",st:R`def schedule(instrs, forwarding):
    pass`,
setup:R`P1 = [("add", "r1", ["r2", "r3"]), ("sub", "r4", ["r1", "r5"]), ("and", "r6", ["r1", "r7"]), ("or", "r8", ["r1", "r9"])]
P2 = [("lw", "r1", ["r2"]), ("add", "r3", ["r1", "r4"]), ("sw", None, ["r3", "r2"])]
P3 = [("add", "r1", ["r2", "r3"]), ("add", "r4", ["r5", "r6"]), ("add", "r7", ["r1", "r4"])]
P4 = [("lw", "r1", ["r0"]), ("lw", "r2", ["r0"]), ("add", "r3", ["r1", "r2"]), ("lw", "r4", ["r3"]), ("add", "r5", ["r4", "r4"])]`,
cons:["0 ≤ len(instrs) ≤ 10⁴"],
T:[["[schedule(P1, False), schedule(P1, True)]","[(10, 2), (8, 0)]"],["[schedule(P2, False), schedule(P2, True)]","[(11, 4), (8, 1)]"],["[schedule(P3, False), schedule(P3, True)]","[(9, 2), (7, 0)]"],["[schedule(P4, False), schedule(P4, True)]","[(15, 6), (11, 2)]"],["[schedule([], True), schedule([('add', 'r1', ['r2', 'r3'])], False)]","[(0, 0), (5, 0)]"]],
h:["Track, for each register, the earliest ID cycle at which its newest value can be read."],
hz:["A data hazard occurs when an instruction needs a result that hasn't been written yet. Without forwarding the consumer waits for write-back; forwarding (bypassing) routes the ALU output straight to the next instruction's EX stage, leaving only the load-use hazard, because a load's data arrives at the end of MEM.","Walk the instructions keeping the current ID cycle. Each new instruction would be in ID one cycle after the previous one; push it later to satisfy every source's ready time. Then record when its own destination becomes readable: d + 3 without forwarding, d + 1 (ALU) or d + 2 (load) with forwarding.","<code>d = 1</code>; for each instruction: <code>d += 1</code>; <code>need = max([d] + [ready[s] for s in srcs if s in ready])</code>; <code>stalls += need - d</code>; <code>d = need</code>; set <code>ready[dest]</code>. Total = last <code>d + 3</code>."],
sol:R`def schedule(instrs, forwarding):
    ready, stalls, d = {}, 0, 1
    for op, dest, srcs in instrs:
        d += 1
        need = max([d] + [ready[s] for s in srcs if s in ready])
        stalls += need - d
        d = need
        if dest is not None:
            if forwarding:
                ready[dest] = d + (2 if op == "lw" else 1)
            else:
                ready[dest] = d + 3
    return (d + 3, stalls) if instrs else (0, 0)`,
why:`Without forwarding, an instruction that uses the previous result waits 2 cycles; with forwarding it waits 0, except right after a load, where 1 bubble remains. Compilers schedule an independent instruction into that slot (load, other work, then use), and out-of-order cores do it dynamically. Note that one stall also gives later instructions more time, which is why P1's third and fourth instructions don't stall.`,
w:["Add a fixed stall for every dependency without timing it.","Earliest-readable cycle per register; each instruction issues at the max of in-order time and its sources' ready times.",["ID of next = previous ID + 1","delay to the latest source ready time","count the delay as stalls","set dest ready: +3, or +1/+2 with forwarding"],"Counting stalls against the original, unstalled schedule instead of the delayed one."]});

// ---------- hw.embedded ----------
P({id:"xf45",tp:"sys",c:"hw.embedded",t:"Microcontroller arithmetic: ADC, PWM, UART, register bits (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>adc_volts(raw, bits, vref)</code> converts an ADC reading (0 to 2^bits − 1) into volts, rounded to 3. <code>duty_pct(compare, top)</code> is a PWM duty cycle in percent (the output is high for <code>compare</code> of the <code>top + 1</code> counts), rounded to 1. <code>uart_ms(n_bytes, baud)</code> is the time to send bytes over a UART with 8N1 framing (start bit, 8 data bits, stop bit = 10 bits per byte), rounded to 2. <code>set_bit(reg, n)</code> and <code>clear_bit(reg, n)</code> set or clear bit n of a register value. Fill the blanks.`,
sig:"adc_volts / duty_pct / uart_ms / set_bit / clear_bit",
st:R`def adc_volts(raw, bits, vref):
    return round(raw * vref / (2 ** bits ___), 3)

def duty_pct(compare, top):
    return round(100 * compare / (top + 1), 1)

def uart_ms(n_bytes, baud):
    return round(n_bytes * ___ / baud * 1000, 2)

def set_bit(reg, n):
    return reg ___ (1 << n)

def clear_bit(reg, n):
    return reg & ___(1 << n)`,
T:[["[adc_volts(1023, 10, 3.3), adc_volts(512, 10, 3.3), adc_volts(2048, 12, 3.3), adc_volts(0, 12, 5.0)]","[3.3, 1.652, 1.65, 0.0]"],["[duty_pct(200, 799), duty_pct(0, 255), duty_pct(256, 255)]","[25.0, 0.0, 100.0]"],["[uart_ms(1, 9600), uart_ms(100, 115200), uart_ms(1000, 9600)]","[1.04, 8.68, 1041.67]"],["[set_bit(0b1000, 1), clear_bit(0b1010, 3), set_bit(0b1, 0), clear_bit(0, 4)]","[10, 2, 1, 0]"]],
h:["The top ADC code is 2^bits − 1.","8N1 sends 10 bits per byte.","OR sets, AND with the inverse clears."],
hz:["An n-bit ADC maps 0..V_ref onto codes 0..2ⁿ − 1. PWM duty is the fraction of each period the pin is high. A UART adds a start and a stop bit to each byte. Peripheral registers are changed one bit at a time with masks.","Divide by the largest code, not 2ⁿ. Multiply bytes by 10 bits, divide by bits per second, convert to ms. Setting uses <code>|</code> with a one-bit mask; clearing uses <code>&amp;</code> with the inverted mask <code>~</code>.","Blanks: <code>- 1</code>, <code>10</code>, <code>|</code>, <code>~</code>."],
sol:R`def adc_volts(raw, bits, vref):
    return round(raw * vref / (2 ** bits - 1), 3)

def duty_pct(compare, top):
    return round(100 * compare / (top + 1), 1)

def uart_ms(n_bytes, baud):
    return round(n_bytes * 10 / baud * 1000, 2)

def set_bit(reg, n):
    return reg | (1 << n)

def clear_bit(reg, n):
    return reg & ~(1 << n)`,
why:`A 10-bit ADC on 3.3 V resolves about 3.2 mV per step. At 9600 baud a single byte takes over a millisecond, so printing debug text inside a fast control loop can wreck its timing. Read-modify-write with masks changes one pin or setting without disturbing the others sharing the register.`,
w:["Divide by 2^bits and forget framing bits.","Scale by the top code; 10 bits per UART byte; masks for bits.",["volts = raw × vref / (2^bits − 1)","duty = compare / (top + 1)","10 bits per byte","| to set, & ~ to clear"],"Clearing a bit with <code>^</code>, which sets it again if it was already 0."]});

P({id:"nf63",tp:"sys",c:"hw.embedded",t:"Read and write a register bitfield",d:"E",pr:1,
p:`Microcontroller peripherals are configured through registers in which several settings share one word, each in a <b>bitfield</b> of <code>width</code> bits starting at bit <code>shift</code>. Write <code>write_field(reg, shift, width, value)</code> returning the register with only that field replaced (raise <code>ValueError</code> if value doesn't fit in the field), and <code>read_field(reg, shift, width)</code> returning the field's value.`,
sig:"write_field(reg, shift, width, value) / read_field(reg, shift, width)",st:R`def write_field(reg, shift, width, value):
    pass

def read_field(reg, shift, width):
    pass`,
setup:R`def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "no error"`,
cons:["0 ≤ reg < 2³²","shift + width ≤ 32"],
T:[["bin(write_field(0b11110000, 0, 4, 0b0101))","'0b11110101'"],["write_field(0xFF, 2, 3, 0)","227"],["read_field(0b10110100, 2, 4)","13"],["write_field(0, 30, 2, 3)","3221225472"],["err(lambda: write_field(0, 0, 3, 8))","'ValueError'"],["read_field(write_field(0xDEADBEEF, 8, 8, 0x42), 8, 8)","66"]],
h:["Build a mask of width ones shifted into place."],
hz:["A field occupies <code>width</code> bits starting at bit <code>shift</code>; its mask is <code>((1 &lt;&lt; width) - 1) &lt;&lt; shift</code>. Writing a field is read-modify-write: clear the field's bits, then OR in the new value shifted into place.","To write: check <code>0 &lt;= value &lt; 2^width</code>, clear with <code>reg &amp; ~mask</code>, then OR <code>value &lt;&lt; shift</code>. To read: shift right by <code>shift</code> and AND with <code>width</code> ones.","<code>mask = ((1 &lt;&lt; width) - 1) &lt;&lt; shift</code>; <code>return (reg &amp; ~mask) | (value &lt;&lt; shift)</code>; read: <code>(reg &gt;&gt; shift) &amp; ((1 &lt;&lt; width) - 1)</code>."],
sol:R`def write_field(reg, shift, width, value):
    mask = ((1 << width) - 1) << shift
    if not 0 <= value < (1 << width):
        raise ValueError("value does not fit")
    return (reg & ~mask) | (value << shift)

def read_field(reg, shift, width):
    return (reg >> shift) & ((1 << width) - 1)`,
why:`This is how C firmware sets, say, a timer's prescaler bits without touching its enable bit: <code>REG = (REG &amp; ~MASK) | (val &lt;&lt; SHIFT)</code>. Forgetting to clear first ORs the new value into the old one, and writing the whole register clobbers neighbouring settings.`,
w:["Assign the value directly to the register.","Mask, clear, insert; shift and mask to read.",["mask = ones(width) << shift","validate the value","clear then OR","read by shifting and masking"],"OR-ing the new value without clearing the old bits."]});

P({id:"nf64",tp:"sys",c:"hw.embedded",t:"Rate-monotonic scheduling: will every deadline be met?",d:"H",pr:3,
p:`A real-time system runs periodic tasks <code>(period, wcet)</code> in ticks: each task releases a job at time 0, period, 2·period, …, needing <code>wcet</code> ticks of CPU before its next release (its deadline). <b>Rate-monotonic</b> scheduling is preemptive with fixed priorities: a shorter period means higher priority (lower index on a tie). Simulate tick by tick over the hyperperiod (the least common multiple of the periods): at each tick first release new jobs, then run one tick of the highest-priority task with work left. A <b>deadline miss</b> happens if a job is released while the same task's previous job is unfinished, or if work remains at the end of the hyperperiod (count that as time = hyperperiod). Write <code>rate_monotonic(tasks)</code> returning <code>(utilisation, bound, miss, timeline)</code>: utilisation Σ wcet/period and the Liu–Layland bound n(2^(1/n) − 1), each rounded to 3; <code>miss</code> = <code>(task_index, time)</code> of the first miss or None; <code>timeline</code> = a string with the index of the task run at each tick, or <code>.</code> when idle, up to the miss (or the whole hyperperiod).`,
sig:"rate_monotonic(tasks)",st:R`def rate_monotonic(tasks):
    pass`,
cons:["1 ≤ len(tasks) ≤ 9","1 ≤ wcet ≤ period ≤ 50, hyperperiod ≤ 10⁴"],
T:[["rate_monotonic([(4, 1), (6, 2)])","(0.583, 0.828, None, '011.0.110...')"],["rate_monotonic([(5, 2), (7, 4)])","(0.971, 0.828, (1, 7), '0011100')"],["rate_monotonic([(3, 1), (4, 1), (6, 2)])","(0.917, 0.78, None, '01201202102.')"],["rate_monotonic([(10, 3)])","(0.3, 1.0, None, '000.......')"],["rate_monotonic([(4, 2), (8, 4)])","(1.0, 0.828, None, '00110011')"],["rate_monotonic([(2, 1), (3, 2)])[2]","(1, 3)"]],
h:["Keep each task's remaining work; at every tick release, check for misses, then run the highest-priority unfinished task."],
hz:["Rate-monotonic priority (shorter period = higher priority) is optimal among fixed-priority schemes. If utilisation is at most n(2^(1/n) − 1) (about 69% for many tasks) all deadlines are guaranteed; above the bound the set may still be schedulable, which only a check like this simulation (or response-time analysis) can tell.","Compute the hyperperiod with lcm. Keep <code>left[i]</code>. For each tick t: for each task with <code>t % period == 0</code>, a non-zero <code>left</code> is a miss, else set <code>left = wcet</code>. Then pick the first task in priority order with work, run it one tick and append its index (or '.').","Priority order: <code>sorted(range(n), key=lambda i: (tasks[i][0], i))</code>. On a miss return immediately with the timeline so far. After the loop, any remaining work is a miss at time H. Utilisation <code>round(sum(c / p ...), 3)</code>, bound <code>round(n * (2 ** (1 / n) - 1), 3)</code>."],
sol:R`from math import gcd

def rate_monotonic(tasks):
    n = len(tasks)
    util = round(sum(c / p for p, c in tasks), 3)
    bound = round(n * (2 ** (1 / n) - 1), 3)
    order = sorted(range(n), key=lambda i: (tasks[i][0], i))
    hyper = 1
    for p, _ in tasks:
        hyper = hyper * p // gcd(hyper, p)
    left, timeline = [0] * n, ""
    for t in range(hyper):
        for i, (p, c) in enumerate(tasks):
            if t % p == 0:
                if left[i] > 0:
                    return util, bound, (i, t), timeline
                left[i] = c
        run = next((i for i in order if left[i] > 0), None)
        if run is None:
            timeline += "."
        else:
            left[run] -= 1
            timeline += str(run)
    for i in range(n):
        if left[i] > 0:
            return util, bound, (i, hyper), timeline
    return util, bound, None, timeline`,
why:`Tasks (4, 1) and (6, 2) use 58% of the CPU, under the 82.8% bound for two tasks, so they're guaranteed. (5, 2) and (7, 4) use 97% and the long task misses its deadline at t = 7, because the short task keeps preempting it. Three tasks at 91.7% exceed their 78% bound yet still fit: the bound is sufficient, not necessary. Real RTOSes (FreeRTOS, Zephyr) give you the priorities; this analysis tells you whether your system will meet its deadlines in the worst case.`,
w:["Run tasks in a fixed rotation and never check deadlines.","Tick-by-tick preemptive fixed-priority simulation over the hyperperiod.",["hyperperiod = lcm of periods","release jobs; unfinished previous job = miss","run highest-priority task with work","utilisation and Liu–Layland bound"],"Running the task before releasing jobs at the same tick, so a fresh high-priority job waits a tick."]});

// ---------- hw.8bit ----------
P({id:"xf46",tp:"sys",c:"hw.8bit",t:"Fix the 8-bit breadboard computer emulator",d:"E",pr:1,kind:"bug",
p:`A breadboard-style 8-bit computer has 16 bytes of RAM, an accumulator A, a 4-bit program counter, and carry and zero flags. Each instruction byte holds the opcode in its <b>high</b> 4 bits and an address or value in its low 4 bits: LDA=1 (A = RAM[addr]), ADD=2, SUB=3 (A = A ± RAM[addr] mod 256, setting the flags: carry for ADD means the sum passed 255, for SUB it means <i>no borrow</i>, A ≥ value; zero means the result is 0), STA=4 (RAM[addr] = A), LDI=5 (A = value), JMP=6, JC=7, JZ=8 (jump if carry / zero), OUT=14 (record A), HLT=15. Other opcodes do nothing. <code>run(ram, max_steps=1000)</code> returns the list of outputs. The code has 3 bugs. Fix them.`,
sig:"run(ram, max_steps=1000)",
st:R`OPS = {1: "LDA", 2: "ADD", 3: "SUB", 4: "STA", 5: "LDI", 6: "JMP", 7: "JC", 8: "JZ", 14: "OUT", 15: "HLT"}

def run(ram, max_steps=1000):
    ram = list(ram) + [0] * (16 - len(ram))
    a = pc = 0
    carry = zero = False
    out = []
    for _ in range(max_steps):
        ir = ram[pc]
        pc = (pc + 1) % 16
        op, arg = ir & 0x0F, ir >> 4
        name = OPS.get(op, "NOP")
        if name == "LDA":
            a = ram[arg]
        elif name in ("ADD", "SUB"):
            b = ram[arg]
            r = a + b if name == "ADD" else a - b
            carry, a = r > 255, r & 0xFF
            zero = a == 0
        elif name == "STA":
            ram[a] = arg
        elif name == "LDI":
            a = arg
        elif name == "JMP":
            pc = arg
        elif name == "JC" and carry:
            pc = arg
        elif name == "JZ" and zero:
            pc = arg
        elif name == "OUT":
            out.append(a)
        elif name == "HLT":
            break
    return out`,
T:[["run([0x53, 0xE0, 0x3F, 0x85, 0x61, 0xF0] + [0] * 9 + [1])","[3, 2, 1]"],["run([0x1E, 0x2E, 0x2E, 0xE0, 0xF0] + [0] * 9 + [7, 0])","[21]"],["run([0xE0, 0x2F, 0x74, 0x60, 0xF0] + [0] * 10 + [100])","[0, 100, 200]"],["run([0x55, 0x3F, 0x74, 0xF0, 0xE0, 0xF0] + [0] * 9 + [3])","[2]"],["run([0x59, 0x4E, 0x50, 0x1E, 0xE0, 0xF0])","[9]"]],
h:["Which nibble is the opcode?","Subtraction is addition of the two's complement, and carry means no borrow.","STA writes A into RAM at the address."],
hz:["Each byte packs opcode (high nibble) and operand (low nibble). Hardware subtracts by adding the inverted value plus 1, so the carry flag after SUB is set when there was no borrow. STA stores the accumulator at the address in the instruction.","Decode with <code>ir &gt;&gt; 4</code> for the opcode and <code>ir &amp; 0x0F</code> for the operand. Compute SUB as <code>a + (b ^ 0xFF) + 1</code>, so <code>r &gt; 255</code> is exactly 'no borrow'. STA must write <code>ram[arg] = a</code>.","Fixes: <code>op, arg = ir &gt;&gt; 4, ir &amp; 0x0F</code>; <code>r = a + b if name == \"ADD\" else a + (b ^ 0xFF) + 1</code>; <code>ram[arg] = a</code>."],
sol:R`OPS = {1: "LDA", 2: "ADD", 3: "SUB", 4: "STA", 5: "LDI", 6: "JMP", 7: "JC", 8: "JZ", 14: "OUT", 15: "HLT"}

def run(ram, max_steps=1000):
    ram = list(ram) + [0] * (16 - len(ram))
    a = pc = 0
    carry = zero = False
    out = []
    for _ in range(max_steps):
        ir = ram[pc]
        pc = (pc + 1) % 16
        op, arg = ir >> 4, ir & 0x0F
        name = OPS.get(op, "NOP")
        if name == "LDA":
            a = ram[arg]
        elif name in ("ADD", "SUB"):
            b = ram[arg]
            r = a + b if name == "ADD" else a + (b ^ 0xFF) + 1
            carry, a = r > 255, r & 0xFF
            zero = a == 0
        elif name == "STA":
            ram[arg] = a
        elif name == "LDI":
            a = arg
        elif name == "JMP":
            pc = arg
        elif name == "JC" and carry:
            pc = arg
        elif name == "JZ" and zero:
            pc = arg
        elif name == "OUT":
            out.append(a)
        elif name == "HLT":
            break
    return out`,
why:`The count-down program loads 3, then loops OUT, SUB 1, until the zero flag makes JZ jump to HLT. Adding 100 repeatedly until the 8-bit sum overflows uses the carry flag to end the loop at 300 > 255. With only 16 bytes of RAM, code and data share memory: the programs keep their constants in the last addresses.`,
w:["Swap the nibbles and compute borrow with Python's subtraction.","Opcode in the high nibble; subtract via two's complement; STA writes A to RAM.",["op = ir >> 4, arg = ir & 0xF","SUB: a + (~b & 0xFF) + 1, carry = r > 255","STA: ram[arg] = a"],"Setting the carry flag on SUB when a borrow happens: these CPUs do the opposite."]});

P({id:"nf65",tp:"sys",c:"hw.8bit",t:"Disassemble toy machine code",d:"E",pr:1,
p:`A disassembler turns machine code back into readable instructions. For the toy CPU where each byte holds an opcode in the high 4 bits and an operand in the low 4 bits, with opcodes LDA=1, ADD=2, SUB=3, STA=4, JMP=6, OUT=14, HLT=15, write <code>disassemble(code)</code> returning a list of strings: <code>"LDA 14"</code> for instructions with an operand, just <code>"OUT"</code> or <code>"HLT"</code> for those two, and <code>"DB 0x07"</code> (two lowercase hex digits) for a byte whose opcode isn't known.`,
sig:"disassemble(code)",st:R`def disassemble(code):
    pass`,
cons:["0 ≤ len(code) ≤ 256","each byte is 0..255"],
T:[["disassemble([30, 47, 224, 240])","['LDA 14', 'ADD 15', 'OUT', 'HLT']"],["disassemble([17, 96])","['LDA 1', 'JMP 0']"],["disassemble([0x07, 0x3A, 0x4F])","['DB 0x07', 'SUB 10', 'STA 15']"],["disassemble([])","[]"]],
h:["Split each byte with >> 4 and & 0x0F."],
hz:["Machine code is just numbers; meaning comes from the instruction format. Here the opcode is the high nibble and the operand the low nibble. A disassembler maps opcodes back to mnemonics, and must cope with bytes that aren't valid instructions (often data).","Make a dict from opcode to mnemonic. For each byte take <code>b &gt;&gt; 4</code> and <code>b &amp; 0x0F</code>. OUT and HLT print without an operand; unknown opcodes become a data directive.","Loop: <code>name = NAMES.get(op)</code>; if None append <code>\"DB 0x%02x\" % b</code>; elif name in (\"OUT\", \"HLT\") append name; else append <code>f\"{name} {arg}\"</code>."],
sol:R`NAMES = {1: "LDA", 2: "ADD", 3: "SUB", 4: "STA", 6: "JMP", 14: "OUT", 15: "HLT"}

def disassemble(code):
    out = []
    for b in code:
        name = NAMES.get(b >> 4)
        if name is None:
            out.append("DB 0x%02x" % b)
        elif name in ("OUT", "HLT"):
            out.append(name)
        else:
            out.append("%s %d" % (name, b & 0x0F))
    return out`,
why:`Disassembling 30 gives 0001 1110: opcode 1 (LDA), operand 14. Because code and data share memory, a disassembler can't always tell them apart, which is why tools print unknown bytes as data (DB) and why reverse engineering needs to follow the control flow.`,
w:["Look the whole byte up in one table.","Split nibbles; map opcode to mnemonic; handle no-operand and unknown cases.",["op = b >> 4, arg = b & 0xF","OUT/HLT without operand","unknown → DB 0x..","others → NAME arg"],"Printing the operand for OUT and HLT."]});

P({id:"nf66",tp:"sys",c:"hw.8bit",t:"Run the computer from its microcode",d:"H",pr:3,
p:`In a breadboard computer every instruction is a sequence of <b>microsteps</b>, each a set of control signals. Signals that put a value on the shared <b>bus</b>: CO (program counter), RO (RAM at the memory address register), IO (low 4 bits of the instruction register), AO (A register), EO (ALU result). Signals that load from the bus: MI (memory address register = bus &amp; 15), RI (RAM[MAR] = bus), II (instruction register), AI, BI, OI (append the bus to the outputs), J (PC = bus &amp; 15), JC / JZ (jump only if the carry / zero flag is set). Others: CE (PC = (PC + 1) mod 16), SU (ALU subtracts), FI (latch flags from the ALU: carry = A + B &gt; 255, or A ≥ B when subtracting; zero = ALU result is 0), HLT (stop). The ALU always computes (A ± B) mod 256 from the registers as they are at the start of the step. Every instruction starts with the fetch steps in <code>FETCH</code>, then runs <code>MICRO[IR &gt;&gt; 4]</code> (nothing for an unknown opcode). Write <code>run(program, max_steps=1000)</code> (RAM is the program padded to 16 bytes, all registers and flags start at 0) returning <code>(outputs, steps)</code>, where steps counts microsteps including the HLT step, and stopping without starting a new microstep once <code>max_steps</code> have run.`,
sig:"run(program, max_steps=1000)",st:R`FETCH = [["CO", "MI"], ["RO", "II", "CE"]]
MICRO = {
    1: [["IO", "MI"], ["RO", "AI"]],                            # LDA
    2: [["IO", "MI"], ["RO", "BI"], ["EO", "AI", "FI"]],        # ADD
    3: [["IO", "MI"], ["RO", "BI"], ["EO", "AI", "SU", "FI"]],  # SUB
    4: [["IO", "MI"], ["AO", "RI"]],                            # STA
    5: [["IO", "AI"]],                                          # LDI
    6: [["IO", "J"]],                                           # JMP
    7: [["IO", "JC"]],                                          # JC
    8: [["IO", "JZ"]],                                          # JZ
    14: [["AO", "OI"]],                                         # OUT
    15: [["HLT"]],                                              # HLT
}

def run(program, max_steps=1000):
    pass`,
cons:["len(program) ≤ 16, bytes 0..255","1 ≤ max_steps ≤ 10⁵"],
T:[["run([0x1E, 0x2F, 0xE0, 0xF0] + [0] * 10 + [28, 14])","([42], 15)"],["run([0x53, 0xE0, 0x3F, 0x85, 0x61, 0xF0] + [0] * 9 + [1])","([3, 2, 1], 45)"],["run([0xE0, 0x2F, 0x74, 0x60, 0xF0] + [0] * 10 + [100])","([0, 100, 200], 42)"],["run([0x59, 0x4E, 0x50, 0x1E, 0xE0, 0xF0])","([9], 20)"],["run([0x1E, 0x3F, 0x87, 0xE0, 0xF0, 0, 0, 0xF0] + [0] * 6 + [5, 5])","([], 15)"],["[run([0x60]), run([0x60], 10)]","[([], 1000), ([], 10)]"]],
h:["In each microstep: compute the ALU, find the value on the bus, then apply every load signal."],
hz:["A CPU's control unit is a sequencer: for each instruction it asserts a fixed series of control-signal sets, one per clock step. Data moves over one shared bus, so in each step exactly one register drives the bus and any number of registers latch from it. Fetch (PC → MAR, RAM → IR, PC++) is the same for every instruction.","Keep the registers PC, MAR, IR, A, B and flags C, Z. Loop forever over two phases: the fetch steps, then the microcode for the opcode now in IR. For each step, check the step limit, count it, stop on HLT, compute ALU value and carry from A and B, set <code>bus</code> from the output signal, then apply MI, RI, II, AI, BI, OI, the jumps, CE and FI.","Use a dict of registers and <code>s = set(signals)</code>. Order within a step: HLT check; <code>alu = (A - B) &amp; 255 if 'SU' in s else (A + B) &amp; 255</code>; bus from CO/RO/IO/AO/EO; loads; <code>if 'J' in s or ('JC' in s and C) or ('JZ' in s and Z): PC = bus &amp; 15</code>; <code>CE</code>; <code>FI</code>. Return <code>(out, steps)</code>."],
sol:R`FETCH = [["CO", "MI"], ["RO", "II", "CE"]]
MICRO = {
    1: [["IO", "MI"], ["RO", "AI"]],
    2: [["IO", "MI"], ["RO", "BI"], ["EO", "AI", "FI"]],
    3: [["IO", "MI"], ["RO", "BI"], ["EO", "AI", "SU", "FI"]],
    4: [["IO", "MI"], ["AO", "RI"]],
    5: [["IO", "AI"]],
    6: [["IO", "J"]],
    7: [["IO", "JC"]],
    8: [["IO", "JZ"]],
    14: [["AO", "OI"]],
    15: [["HLT"]],
}

def run(program, max_steps=1000):
    ram = list(program) + [0] * (16 - len(program))
    r = {"PC": 0, "MAR": 0, "IR": 0, "A": 0, "B": 0, "C": False, "Z": False}
    out, steps = [], 0
    while True:
        for phase in ("fetch", "execute"):
            for sig in (FETCH if phase == "fetch" else MICRO.get(r["IR"] >> 4, [])):
                if steps == max_steps:
                    return out, steps
                steps += 1
                s = set(sig)
                if "HLT" in s:
                    return out, steps
                sub = "SU" in s
                alu = (r["A"] - r["B"]) & 0xFF if sub else (r["A"] + r["B"]) & 0xFF
                carry = r["A"] >= r["B"] if sub else r["A"] + r["B"] > 255
                bus = 0
                if "CO" in s: bus = r["PC"]
                if "RO" in s: bus = ram[r["MAR"]]
                if "IO" in s: bus = r["IR"] & 0x0F
                if "AO" in s: bus = r["A"]
                if "EO" in s: bus = alu
                if "MI" in s: r["MAR"] = bus & 0x0F
                if "RI" in s: ram[r["MAR"]] = bus
                if "II" in s: r["IR"] = bus
                if "AI" in s: r["A"] = bus
                if "BI" in s: r["B"] = bus
                if "OI" in s: out.append(bus)
                if "J" in s or ("JC" in s and r["C"]) or ("JZ" in s and r["Z"]):
                    r["PC"] = bus & 0x0F
                if "CE" in s: r["PC"] = (r["PC"] + 1) % 16
                if "FI" in s: r["C"], r["Z"] = carry, alu == 0`,
why:`LDA 14, ADD 15, OUT, HLT takes 4 + 5 + 3 + 3 = 15 microsteps: every instruction pays 2 fetch steps, and ADD needs 3 more because the bus can carry only one value per step (address, then operand into B, then the sum into A). In real hardware the MICRO table is burned into an EEPROM, addressed by opcode, step counter and flags, whose output bits drive the control lines: that's microcode.`,
w:["Interpret opcodes directly with Python arithmetic and skip the bus.","One bus value per microstep; fetch, then the opcode's microsteps, each applying its signals.",["registers PC, MAR, IR, A, B, flags","per step: ALU, bus driver, loads, jump, CE, flags","fetch then MICRO[IR >> 4]","stop on HLT or max_steps"],"Recomputing the ALU after A has latched the new value in the same step."]});

// ---------- hw.quantum ----------
P({id:"xf47",tp:"sys",c:"hw.quantum",t:"Simulate one qubit (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`A qubit's state is a pair of amplitudes <code>[a, b]</code> for |0⟩ and |1⟩, with |a|² + |b|² = 1. A gate is a 2 × 2 matrix applied to the state. Measuring gives 0 with probability |a|² and 1 with probability |b|². <code>apply(gate, state)</code> multiplies the gate matrix by the state, <code>probs(state)</code> returns both probabilities rounded to 3, <code>measure(state, r)</code> turns a number <code>r</code> in [0, 1) (a random draw supplied by the caller) into an outcome: 0 if r is below P(0), else 1, and <code>run(gates)</code> applies gates in order to |0⟩ and returns the probabilities. Fill the blanks.`,
sig:"apply(gate, state) / probs(state) / measure(state, r) / run(gates)",
st:R`import math
R = 1 / math.sqrt(2)
GATES = {"X": [[0, 1], [1, 0]], "Z": [[1, 0], [0, -1]], "H": [[R, R], [R, -R]]}

def apply(gate, state):
    g = GATES[gate]
    return [g[0][0] * state[0] + g[0][1] * state[1],
            g[1][0] * state[0] + ___ * state[1]]

def probs(state):
    return [round(abs(a) ** ___, 3) for a in state]

def measure(state, r):
    return 0 if r < abs(state[0]) ** 2 else ___

def run(gates):
    s = [1, 0]
    for g in gates:
        s = ___
    return probs(s)`,
T:[["[run([]), run(['X']), run(['H'])]","[[1, 0], [0, 1], [0.5, 0.5]]"],["run(['H', 'H'])","[1.0, 0.0]"],["run(['H', 'Z', 'H'])","[0.0, 1.0]"],["run(['X', 'H'])","[0.5, 0.5]"],["[measure(apply('H', [1, 0]), 0.3), measure(apply('H', [1, 0]), 0.7), measure([0, 1], 0.0)]","[0, 1, 1]"]],
h:["Row 1 of the matrix times the state.","Probability is amplitude squared.","Apply each gate to the current state."],
hz:["Quantum states are vectors of amplitudes and gates are matrices; probabilities are squared magnitudes (the Born rule). Hadamard puts |0⟩ into an equal superposition, and applying it twice brings it back: interference.","The second output amplitude is row 1 of the matrix times the state. Squaring gives probabilities. Outcomes other than 0 are 1. The run loop replaces the state by the gate applied to it.","Blanks: <code>g[1][1]</code>, <code>2</code>, <code>1</code>, <code>apply(g, s)</code>."],
sol:R`import math
R = 1 / math.sqrt(2)
GATES = {"X": [[0, 1], [1, 0]], "Z": [[1, 0], [0, -1]], "H": [[R, R], [R, -R]]}

def apply(gate, state):
    g = GATES[gate]
    return [g[0][0] * state[0] + g[0][1] * state[1],
            g[1][0] * state[0] + g[1][1] * state[1]]

def probs(state):
    return [round(abs(a) ** 2, 3) for a in state]

def measure(state, r):
    return 0 if r < abs(state[0]) ** 2 else 1

def run(gates):
    s = [1, 0]
    for g in gates:
        s = apply(g, s)
    return probs(s)`,
why:`H then H returns to |0⟩ with certainty, even though after one H a measurement would be a coin flip: the two paths to |1⟩ have opposite signs and cancel. Putting Z in between flips one sign, so now the paths to |0⟩ cancel and the result is always 1. Quantum algorithms are choreographed interference like this, on many qubits at once.`,
w:["Treat the amplitudes as probabilities and add them.","Matrix times vector; square the magnitudes; compare a draw with P(0).",["second row: g[1][0]·a + g[1][1]·b","probability = |amplitude|²","r < P(0) → 0, else 1","state = apply(gate, state)"],"Forgetting to square, so a superposition looks like 0.707/0.707."]});

P({id:"nf67",tp:"sys",c:"hw.quantum",t:"Why quantum is hard to simulate, and what Grover buys",d:"E",pr:1,
p:`An n-qubit state has 2ⁿ complex amplitudes; storing each as a complex double takes 16 bytes. Write <code>classical_bytes(n_qubits)</code>, the memory a classical computer needs to store the full state. Grover's search finds one marked item among N using about ⌊π/4 · √N⌋ queries, while a classical search needs N/2 on average. Write <code>grover_queries(n_items)</code> and <code>search_compare(n_items)</code> returning <code>(classical_average, grover)</code> with the classical average as <code>n_items // 2</code>.`,
sig:"classical_bytes(n_qubits) / grover_queries(n_items) / search_compare(n_items)",st:R`def classical_bytes(n_qubits):
    pass

def grover_queries(n_items):
    pass

def search_compare(n_items):
    pass`,
cons:["0 ≤ n_qubits ≤ 100","1 ≤ n_items ≤ 10¹⁸"],
T:[["[classical_bytes(n) for n in (1, 10, 30)]","[32, 16384, 17179869184]"],["classical_bytes(50) // 10 ** 15","18"],["[grover_queries(n) for n in (4, 100, 10 ** 6)]","[1, 7, 785]"],["search_compare(10 ** 12)","(500000000000, 785398)"]],
h:["2 to the power n amplitudes, 16 bytes each."],
hz:["A quantum state of n qubits is described by 2ⁿ amplitudes, so simulating it classically needs memory exponential in n. Grover's algorithm gives a quadratic speedup for unstructured search: √N instead of N.","Bytes = 2ⁿ × 16. Grover's count uses the floor of π/4 times the square root of N. The comparison pairs N // 2 with that count.","<code>2 ** n * 16</code>; <code>math.floor(math.pi / 4 * math.sqrt(n))</code>; <code>(n // 2, grover_queries(n))</code>."],
sol:R`import math

def classical_bytes(n_qubits):
    return 2 ** n_qubits * 16

def grover_queries(n_items):
    return math.floor(math.pi / 4 * math.sqrt(n_items))

def search_compare(n_items):
    return n_items // 2, grover_queries(n_items)`,
why:`30 qubits already need 16 GiB to simulate exactly and 50 qubits about 18 petabytes, which is why quantum computers might beat classical ones at simulating quantum systems. But Grover's speedup is only quadratic: a trillion-item search drops from 5 × 10¹¹ to under a million queries, impressive, yet each quantum step is far slower and noisier than a classical one, so for most search problems classical machines still win.`,
w:["Assume n qubits need n numbers.","Exponential state size; Grover is √N.",["2^n × 16 bytes","⌊π/4 · √N⌋","classical average N // 2"],"Using N instead of √N for Grover."]});

// ---------- hw.numbers ----------
P({id:"xf48",tp:"sys",c:"hw.numbers",t:"Fix the fixed-width and money helpers",d:"E",pr:1,kind:"bug",
p:`<code>wrap(n, bits)</code> returns what an n-bit signed (two's complement) register would hold after computing n: keep the low <code>bits</code> bits, and treat the pattern as negative when its top bit is set. <code>safe_mid(lo, hi)</code> computes the midpoint without forming <code>lo + hi</code>, and <code>naive_mid(lo, hi)</code> shows what 32-bit code computing <code>(lo + hi) / 2</code> gets. <code>close(a, b)</code> compares floats with a relative tolerance of 1e-9 and an absolute tolerance of 1e-12 (so numbers near zero compare sensibly). <code>total_cents(prices)</code> adds prices given as floats in whole cents, rounding each to the nearest cent. The code has 3 bugs. Fix them.`,
sig:"wrap(n, bits) / safe_mid(lo, hi) / naive_mid(lo, hi) / close(a, b) / total_cents(prices)",
st:R`import math

def wrap(n, bits):
    n &= (1 << bits) - 1
    return n - (1 << bits) if n > (1 << (bits - 1)) else n

def safe_mid(lo, hi):
    return lo + (hi - lo) // 2

def naive_mid(lo, hi):
    return wrap(lo + hi, 32) // 2

def close(a, b):
    return abs(a - b) <= 1e-9 * max(abs(a), abs(b))

def total_cents(prices):
    return sum(int(p * 100) for p in prices)`,
T:[["[wrap(127 + 1, 8), wrap(255, 8), wrap(2 ** 31, 32), wrap(-129, 8), wrap(5, 8)]","[-128, -1, -2147483648, 127, 5]"],["[naive_mid(2000000000, 2100000000), safe_mid(2000000000, 2100000000), safe_mid(0, 9)]","[-97483648, 2050000000, 4]"],["[close(0.1 + 0.2, 0.3), close(1e-20, 0.0), close(1.0, 1.0001)]","[True, True, False]"],["total_cents([0.1, 0.2, 19.99])","2029"],["total_cents([0.1] * 10)","100"]],
h:["The pattern 1000…0 is the most negative value.","Near zero a purely relative tolerance is zero.","int() truncates; 19.99 × 100 is slightly below 1999."],
hz:["In n-bit two's complement any pattern with the top bit set (≥ 2ⁿ⁻¹) is negative. Floats need tolerant comparison, with an absolute floor because relative tolerance shrinks to nothing near 0. Money stored as floats must be rounded, not truncated, to cents.","The negative test must include 2ⁿ⁻¹ itself (use <code>&gt;=</code> or test the top bit). Use <code>math.isclose</code> with both <code>rel_tol</code> and <code>abs_tol</code>. Convert with <code>round(p * 100)</code>.","Fixes: <code>if n &gt;= (1 &lt;&lt; (bits - 1))</code>; <code>math.isclose(a, b, rel_tol=1e-9, abs_tol=1e-12)</code>; <code>round(p * 100)</code>."],
sol:R`import math

def wrap(n, bits):
    n &= (1 << bits) - 1
    return n - (1 << bits) if n >= (1 << (bits - 1)) else n

def safe_mid(lo, hi):
    return lo + (hi - lo) // 2

def naive_mid(lo, hi):
    return wrap(lo + hi, 32) // 2

def close(a, b):
    return math.isclose(a, b, rel_tol=1e-9, abs_tol=1e-12)

def total_cents(prices):
    return sum(round(p * 100) for p in prices)`,
why:`127 + 1 in 8 bits is −128, and two indices of two billion overflow 32 bits so the "midpoint" goes negative: the famous binary-search bug found in Java's library in 2006, fixed by <code>lo + (hi - lo) / 2</code>. 19.99 is stored as 19.989999…, so truncating loses a cent; better still, keep money as integer cents or <code>Decimal</code> from the start.`,
w:["Trust == for floats and int() for cents.","Two's complement wrap, tolerant comparison, rounding to cents.",["top bit set (≥ 2^(n−1)) → subtract 2^n","isclose with rel and abs tolerance","round, don't truncate","midpoint as lo + (hi − lo) // 2"],"Using > instead of >= so the most negative value comes out positive."]});

P({id:"nf68",tp:"sys",c:"hw.numbers",t:"Encode and decode IEEE half precision (float16)",d:"H",pr:3,
p:`A float16 has 1 sign bit, 5 exponent bits (bias 15) and 10 fraction bits. Normal numbers are (1 + f/1024) · 2^(e − 15) for exponent field e from 1 to 30; e = 0 holds zero and <b>subnormals</b> f · 2^−24; e = 31 with f = 0 is infinity. Write <code>to_half(x)</code> returning the 16-bit pattern (an int) for a Python float, rounding to the nearest representable value with ties to even, producing subnormals for tiny values, ±0 (keep the sign of −0.0), and infinity (0x7C00 with the sign bit) for infinities and for values that round above the largest finite half, 65504. Write <code>from_half(h)</code> converting a pattern back to a float. Don't use <code>struct</code> or numpy. NaN is not tested.`,
sig:"to_half(x) / from_half(h)",st:R`def to_half(x):
    pass

def from_half(h):
    pass`,
setup:R`import struct as _st
def ref(x):
    return _st.unpack("<H", _st.pack("<e", x))[0]`,
cons:["x is a finite float or ±inf"],
T:[["[hex(to_half(v)) for v in (1.0, -2.0, 0.5, 65504.0)]","['0x3c00', '0xc000', '0x3800', '0x7bff']"],["hex(to_half(0.1))","'0x2e66'"],["all(to_half(v) == ref(v) for v in (0.1, 0.333333, 1e-4, 12345.678, 6.1e-05, 5.96e-08, 1e-08, 3e-08, 2049.0, 2051.0, 1.0009765625, 1.00048828125, 1.00146484375, 65519.0, -0.0))","True"],["[hex(to_half(65520.0)), hex(to_half(1e6)), hex(to_half(float('-inf')))]","['0x7c00', '0x7c00', '0xfc00']"],["[from_half(h) for h in (0x3C00, 0xC000, 0x7BFF, 0x0001, 0x3555)]","[1.0, -2.0, 65504.0, 5.960464477539063e-08, 0.333251953125]"],["from_half(0x7C00) == float('inf') and from_half(0x8000) == 0.0","True"]],
h:["Find the exponent, scale the significand to 10 fraction bits, round exactly (Fraction helps), then handle the carry into the exponent."],
hz:["Encoding a float means choosing an exponent so the significand lies in [1, 2), keeping 10 fraction bits, and rounding the rest away. Round-half-to-even avoids bias. Below the smallest normal (2^−14) the exponent is fixed and precision is lost gradually (subnormals); above 65504 the result is infinity.","Handle sign, infinity and zero first. Get the exponent with <code>math.frexp</code> (x = m · 2^k with m in [0.5, 1), so the unbiased exponent is k − 1). If it's below −14, the result is subnormal: round x / 2^−24 to an integer. Otherwise round (x / 2^e − 1) · 1024. Rounding can reach 1024, which carries into the next exponent (or turns the largest subnormal into the smallest normal). An exponent above 15 means infinity.","Use <code>fractions.Fraction(x)</code> for exact arithmetic; Python's <code>round()</code> on a Fraction rounds half to even. Assemble <code>sign &lt;&lt; 15 | (e + 15) &lt;&lt; 10 | frac</code>. Decoding: split fields; e = 31 → ±inf; e = 0 → <code>f * 2.0 ** -24</code>; else <code>(1 + f / 1024) * 2.0 ** (e - 15)</code>."],
sol:R`import math
from fractions import Fraction

def to_half(x):
    sign = 1 if math.copysign(1.0, x) < 0 else 0
    x = abs(x)
    if math.isinf(x):
        return sign << 15 | 0x7C00
    if x == 0:
        return sign << 15
    f = Fraction(x)
    e = math.frexp(x)[1] - 1
    if e < -14:
        q = round(f * 2 ** 24)
        return sign << 15 | q
    q = round((f / Fraction(2) ** e - 1) * 1024)
    if q == 1024:
        q = 0
        e += 1
    if e > 15:
        return sign << 15 | 0x7C00
    return sign << 15 | (e + 15) << 10 | q

def from_half(h):
    sign = -1.0 if h >> 15 else 1.0
    e = (h >> 10) & 0x1F
    m = h & 0x3FF
    if e == 0x1F:
        return sign * math.inf if m == 0 else math.nan
    if e == 0:
        return sign * m * 2.0 ** -24
    return sign * (1 + m / 1024) * 2.0 ** (e - 15)`,
why:`A subnormal that rounds up to 1024 needs no special case: 1024 · 2^−24 has exactly the bit pattern of the smallest normal number, 0x0400. Half precision keeps only about 3 decimal digits (0.333333 becomes 0.33325) and tops out at 65504, which is why AI training prefers bfloat16: the same 16 bits, but fp32's 8-bit exponent range with fewer fraction bits.`,
w:["Truncate the extra bits instead of rounding.","Exponent from frexp, exact rounding with Fraction, carry and overflow handling, subnormal path.",["sign, inf, zero first","e = frexp exponent − 1","subnormal: round(x · 2^24)","normal: round((x / 2^e − 1) · 1024), carry at 1024, inf above 15"],"Rounding with floats, which can double-round values exactly halfway between two halves."]});

// ---------- hints for the older problems (instruction sets to number formats) ----------
PX("hw15",{cons:["0 ≤ word < 2³²"],hz:[
"RISC-V packs fixed-width fields at fixed bit positions in every 32-bit instruction, which makes decoding a matter of shifting and masking.",
"For each field, shift the word right by the field's starting bit and keep its width with a mask of that many ones.",
"<code>f = lambda s, w: (word &gt;&gt; s) &amp; ((1 &lt;&lt; w) - 1)</code>; return the dict with <code>f(0, 7)</code>, <code>f(7, 5)</code>, <code>f(12, 3)</code>, <code>f(15, 5)</code>, <code>f(20, 5)</code>, <code>f(25, 7)</code>."]});
PX("zs31",{cons:["0 ≤ rd, rs1 ≤ 31","-2048 ≤ imm ≤ 2047 is valid; anything else raises ValueError"],hz:[
"An I-type instruction packs a 12-bit signed immediate, two register numbers, funct3 and the opcode. Negative immediates are stored in 12-bit two's complement; decoding must sign-extend them back.",
"Encode by masking the immediate to 12 bits and OR-ing each field shifted to its position (imm at 20, rs1 at 15, rd at 7, opcode 0b0010011). Decode by shifting the fields back out and subtracting 4096 if the 12-bit immediate is 2048 or more.",
"<code>(imm &amp; 0xFFF) &lt;&lt; 20 | rs1 &lt;&lt; 15 | rd &lt;&lt; 7 | 0b0010011</code>; decode <code>imm = word &gt;&gt; 20</code>, <code>if imm &gt;= 2048: imm -= 4096</code>; format the string."]});
PX("hw16",{cons:["0 ≤ len(outcomes) ≤ 10⁵","0 ≤ start ≤ 3"],hz:[
"A 2-bit saturating counter predicts taken in states 2–3 and not taken in 0–1, and moves one step toward each actual outcome, so one surprise doesn't flip a strongly established prediction.",
"For each outcome, first compare the prediction (<code>state &gt;= 2</code>) with the outcome and count a correct guess, then update the state, clamping at 0 and 3.",
"<code>if (state &gt;= 2) == taken: right += 1</code>; <code>state = min(3, state + 1) if taken else max(0, state - 1)</code>."]});
PX("hw17",{cons:["0 ≤ len(instrs) ≤ 10⁵","k ≥ 1, stall ≥ 0"],hz:[
"A k-stage pipeline needs k cycles for the first instruction and one more for each following one: k + n − 1. A read-after-write dependency on the immediately preceding instruction inserts stall cycles.",
"Start from k + n − 1 (0 for no instructions). Walk adjacent pairs; if the earlier instruction's destination appears among the later one's sources, add <code>stall</code>.",
"<code>total = k + len(instrs) - 1</code>; <code>for prev, cur in zip(instrs, instrs[1:]): if prev[0] in cur[1:]: total += stall</code>."]});
PX("hw18",{cons:["0 ≤ len(samples) ≤ 10⁵","n ≥ 1"],hz:[
"Debouncing filters out the rapid flicker of a mechanical contact: the output changes only after the input has held a new value for n samples in a row.",
"Keep the current output state and a count of consecutive samples that differ from it. A sample equal to the state resets the count; when the count reaches n, switch state and reset.",
"<code>if s != state: run += 1; if run &gt;= n: state, run = s, 0</code> <code>else: run = 0</code>; append <code>state</code> every sample."]});
PX("zs32",{cons:["clock_hz and target_hz are positive"],hz:[
"A timer counts from 0 to TOP at clock / prescaler, so the PWM frequency is clock / (prescaler × (TOP + 1)). A 16-bit TOP must fit in 0..65535, and a smaller prescaler gives a larger TOP and finer duty-cycle steps.",
"Try the prescalers from smallest to largest; compute TOP for each and return the first that fits. The compare value is the fraction of TOP + 1 counts that the output stays high.",
"<code>top = round(clock_hz / (p * target_hz)) - 1</code>; return <code>(p, top)</code> if <code>0 &lt;= top &lt;= 65535</code>; else None. <code>compare = round((top + 1) * duty_pct / 100)</code>."]});
PX("hw19",{cons:["0 ≤ len(lines) ≤ 10⁴","operands are 0..15"],hz:[
"An assembler maps each mnemonic to an opcode and packs the instruction into machine code; here one byte with the opcode in the high nibble and the operand in the low nibble.",
"For each line, drop everything after ';', split into words, skip empty lines, look up the opcode (case-insensitively) and default the operand to 0.",
"<code>words = line.split(';')[0].split()</code>; <code>operand = int(words[1]) if len(words) &gt; 1 else 0</code>; append <code>ops[words[0].upper()] &lt;&lt; 4 | operand</code>."]});
PX("zs33",{cons:["values are 0..255","at most 1000 steps run"],hz:[
"An accumulator CPU keeps results in A and sets flags after arithmetic: carry for unsigned overflow on ADD (or no borrow on SUB, 6502-style) and zero when the result is 0. Conditional jumps read the flags.",
"Loop with a program counter and step count: fetch, advance pc, then dispatch. ADD and SUB compute modulo 256 and set C and Z; JNZ jumps when Z is clear; HLT or running off the end stops; cap at 1000 steps.",
"ADD: <code>r = A + n; C, A = int(r &gt; 255), r &amp; 0xFF</code>. SUB: <code>C = int(A &gt;= n); A = (A - n) &amp; 0xFF</code>. Both: <code>Z = int(A == 0)</code>. Return <code>(A, C, Z, steps)</code>."]});
PX("hw20",{cons:["0 ≤ len(gates) ≤ 10⁴","gates are 'X', 'H' or 'Z'"],hz:[
"A qubit is two amplitudes; gates transform them: X swaps, Z negates the |1⟩ amplitude, H mixes them into sums and differences over √2. Measurement probabilities are the squared amplitudes.",
"Start with a = 1, b = 0 and update the pair for each gate (with tuple assignment so both use the old values). Square at the end and round.",
"<code>X: a, b = b, a</code>; <code>H: a, b = (a + b) * r, (a - b) * r</code>; <code>Z: b = -b</code>; return <code>(round(a * a, 3), round(b * b, 3))</code>."]});
PX("zs34",{cons:["states are lists of 4 amplitudes","q is 0 or 1"],hz:[
"Two qubits have 4 amplitudes indexed by the bit pair. A single-qubit gate acts on pairs of amplitudes that differ only in that qubit's bit; CNOT swaps the amplitudes where the control is 1 (|10⟩ and |11⟩). A Bell state is entangled: only 00 and 11 can be measured.",
"For a gate on qubit q, the qubit's bit is <code>(i &gt;&gt; (1 - q)) &amp; 1</code> (qubit 0 is the high bit). For every basis index i and each new bit value, add the matrix element times the old amplitude into the index with that bit replaced. CNOT just swaps indices 2 and 3.",
"<code>shift = 1 - q</code>; for i in 0..3: <code>bit = (i &gt;&gt; shift) &amp; 1</code>; for nb in (0, 1): <code>j = (i &amp; ~(1 &lt;&lt; shift)) | (nb &lt;&lt; shift)</code>; <code>out[j] += g[nb][bit] * state[i]</code>. Probabilities: <code>round(abs(a) ** 2, 3)</code>."]});
PX("hw21",{cons:["1 ≤ bits ≤ 64","s is a non-empty bit string"],hz:[
"In n-bit two's complement the range is −2ⁿ⁻¹ to 2ⁿ⁻¹ − 1, and the pattern of a negative number equals n + 2ⁿ (its value modulo 2ⁿ). Reading a pattern with the top bit set means subtracting 2ⁿ.",
"Check the range first and return None if n doesn't fit. Masking with 2ⁿ − 1 gives the right pattern for negatives too; format it zero-padded to n bits. To decode, parse as unsigned and subtract 2^len if the first bit is 1.",
"<code>format(n &amp; ((1 &lt;&lt; bits) - 1), '0%db' % bits)</code>; <code>v = int(s, 2)</code>; <code>return v - (1 &lt;&lt; len(s)) if s[0] == '1' else v</code>."]});
PX("hw22",{cons:["-128 ≤ a, b ≤ 127"],hz:[
"Hardware adds signed 8-bit numbers with the same adder as unsigned ones and keeps only 8 bits, so results outside −128..127 wrap around. Overflow means the true sum didn't fit.",
"Compute the true sum, keep its low 8 bits, and reinterpret patterns of 128 or more as negative by subtracting 256. Overflow is simply whether the true sum is outside the range.",
"<code>s = a + b</code>; <code>r = s &amp; 0xFF</code>; <code>if r &gt;= 128: r -= 256</code>; return <code>(r, not -128 &lt;= s &lt;= 127)</code>."]});
PX("hw23",{cons:["x is a finite float"],hz:[
"A double is 64 bits: 1 sign bit, 11 exponent bits (biased by 1023) and 52 fraction bits. <code>struct.pack('&gt;d', x)</code> gives its raw bytes in big-endian order.",
"Turn the 8 bytes into one integer with <code>int.from_bytes(..., 'big')</code>, then extract each field by shifting and masking.",
"<code>bits = int.from_bytes(struct.pack('&gt;d', x), 'big')</code>; return <code>(bits &gt;&gt; 63, (bits &gt;&gt; 52) &amp; 0x7FF, bits &amp; ((1 &lt;&lt; 52) - 1))</code>."]});
}
