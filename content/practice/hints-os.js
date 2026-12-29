// Operating systems: each lesson's exercise (fill the blanks / fix the bugs), new ladder problems so every
// lesson has an understand → use → think-it-through set (small runnable simulations of what the OS does),
// and 3-level hints for the older problems.
{
// ---------- os.intro ----------
P({id:"xf1",tp:"sys",c:"os.intro",t:"A tiny kernel: process table and system calls (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`A toy kernel keeps a <b>process table</b> (pid → program name) and offers <b>system calls</b>, the only way a program can get things done. <code>spawn(name)</code> gives the new process the next pid (starting at 1) and returns it. <code>syscall(pid, name, *args)</code> serves a request: <code>"getpid"</code> returns the caller's pid; <code>"write"</code> appends <code>"name: text"</code> to <code>out</code> and returns the length of the text; <code>"exit"</code> removes the process and returns 0. A pid that isn't in the table raises <code>ProcessLookupError</code> (a dead process can't ask for anything), and an unknown call name raises <code>OSError</code>. <code>running()</code> returns the names of live processes in pid order. Fill the blanks.`,
sig:"Kernel() with spawn(name), syscall(pid, name, *args), running()",
st:R`class Kernel:
    def __init__(self):
        self.procs = {}
        self.next_pid = 1
        self.out = []

    def spawn(self, name):
        pid = self.next_pid
        self.next_pid ___ 1
        self.procs[pid] = name
        return pid

    def syscall(self, pid, name, *args):
        if pid not in self.___:
            raise ProcessLookupError(pid)
        if name == "getpid":
            return pid
        if name == "write":
            self.out.append(self.procs[pid] + ": " + args[0])
            return len(args[0])
        if name == "exit":
            del self.procs[___]
            return 0
        raise ___(name)

    def running(self):
        return [self.procs[p] for p in ___(self.procs)]`,
setup:R`def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "no error"`,
T:[["(lambda k: [k.spawn('shell'), k.spawn('vim')])(Kernel())","[1, 2]"],["(lambda k: (k.spawn('a'), k.syscall(1, 'write', 'hi'), k.out)[1:])(Kernel())","(2, ['a: hi'])"],["(lambda k: (k.spawn('a'), k.spawn('b'), k.syscall(2, 'getpid'))[2])(Kernel())","2"],["(lambda k: (k.spawn('a'), k.spawn('b'), k.syscall(1, 'exit'), k.running())[3])(Kernel())","['b']"],["(lambda k: (k.spawn('a'), k.syscall(1, 'exit'), err(lambda: k.syscall(1, 'getpid')))[2])(Kernel())","'ProcessLookupError'"],["(lambda k: (k.spawn('a'), err(lambda: k.syscall(1, 'format_disk')))[1])(Kernel())","'OSError'"]],
h:["pids count up by one.","A process may only call the kernel while it's in the table.","Live processes come back in pid order."],
hz:["A kernel keeps a table of processes and serves requests (system calls) on their behalf. It refuses requests from processes that no longer exist and calls it doesn't know.","<code>spawn</code> must move the pid counter on. <code>syscall</code> first checks membership in the process table, then dispatches on the call name; <code>exit</code> deletes the caller's own entry; anything else is an error of the OS kind. <code>running</code> walks the pids in increasing order.","Blanks, in order: <code>+=</code>, <code>procs</code>, <code>pid</code>, <code>OSError</code>, <code>sorted</code>."],
sol:R`class Kernel:
    def __init__(self):
        self.procs = {}
        self.next_pid = 1
        self.out = []

    def spawn(self, name):
        pid = self.next_pid
        self.next_pid += 1
        self.procs[pid] = name
        return pid

    def syscall(self, pid, name, *args):
        if pid not in self.procs:
            raise ProcessLookupError(pid)
        if name == "getpid":
            return pid
        if name == "write":
            self.out.append(self.procs[pid] + ": " + args[0])
            return len(args[0])
        if name == "exit":
            del self.procs[pid]
            return 0
        raise OSError(name)

    def running(self):
        return [self.procs[p] for p in sorted(self.procs)]`,
why:`Every OS service is reached through a narrow, checked entry point: the kernel validates who is asking and what they ask for before touching its own data. That is what keeps one program from damaging another or the system.`,
w:["Let programs change the process table themselves.","Funnel every request through one checked syscall function.",["next_pid += 1 in spawn","reject pids not in procs","exit deletes procs[pid]","unknown names raise OSError","running() iterates sorted pids"],"Deleting the process before checking it exists, so a second exit crashes with KeyError instead of a clean error."]});

P({id:"nf1",tp:"sys",c:"os.intro",t:"Memory protection with base and limit registers",d:"M",pr:1,
p:`Early protected systems isolated processes with two registers: <b>base</b> (where the process's memory starts in physical RAM) and <b>limit</b> (its size). A virtual address <code>a</code> is valid when <code>0 ≤ a &lt; limit</code> and maps to <code>base + a</code>; anything else is a fault and the kernel kills the process. Write <code>run(procs, accesses)</code>: <code>procs</code> maps pid → <code>(base, limit)</code>, and <code>accesses</code> is a list of <code>(pid, addr)</code>. Return a list with, for each access, the physical address, <code>"SEGV"</code> if it faults (the process is killed at that moment), or <code>"KILLED"</code> if the process was already killed earlier.`,
sig:"run(procs, accesses)",st:R`def run(procs, accesses):
    pass`,
cons:["1 ≤ number of processes ≤ 100","0 ≤ len(accesses) ≤ 10⁴","Addresses are integers (may be negative)"],
T:[["run({1: (1000, 100)}, [(1, 0), (1, 99), (1, 100)])","[1000, 1099, 'SEGV']"],["run({1: (0, 50), 2: (50, 50)}, [(2, 10), (1, 49), (1, 60), (1, 5), (2, 49)])","[60, 49, 'SEGV', 'KILLED', 99]"],["run({7: (4096, 4096)}, [(7, -1)])","['SEGV']"],["run({1: (10, 5)}, [])","[]"],["run({1: (0, 10), 2: (10, 10)}, [(1, 15), (2, 5), (1, 0)])","['SEGV', 15, 'KILLED']"]],
h:["Keep a set of killed pids."],
hz:["Isolation means every memory access is checked by hardware: the address is compared against the process's limit and then relocated by its base. A violation is a trap the kernel handles, here by killing the process.","For each access, first see whether the process is already dead. If not, look up its base and limit, check the address range (both ends), and either translate or record the fault and remember the process is dead.","Keep <code>dead = set()</code>. For <code>(pid, a)</code>: if pid in dead → <code>\"KILLED\"</code>; else read <code>base, limit</code>; if <code>0 &lt;= a &lt; limit</code> append <code>base + a</code>, otherwise append <code>\"SEGV\"</code> and add pid to dead."],
sol:R`def run(procs, accesses):
    dead, out = set(), []
    for pid, a in accesses:
        if pid in dead:
            out.append("KILLED")
            continue
        base, limit = procs[pid]
        if 0 <= a < limit:
            out.append(base + a)
        else:
            out.append("SEGV")
            dead.add(pid)
    return out`,
why:`Process 1 can't name process 2's memory at all: every address it produces is relocated into its own range or trapped. Paging replaced base/limit, but the idea (hardware checks every access, the kernel handles violations) is the same.`,
w:["Trust programs to stay inside their memory.","Check every access against limit, relocate by base, kill on violation.",["dead pids → KILLED","0 <= a < limit → base + a","otherwise SEGV and mark dead"],"Forgetting negative addresses, or using <= limit so the first byte past the end is allowed."]});

P({id:"nf2",tp:"sys",c:"os.intro",t:"A tiny time-sharing kernel",d:"H",pr:2,
p:`Write <code>run_kernel(programs, quantum)</code>, a time-sharing kernel for one CPU. <code>programs</code> maps a name to a list of instructions, in order: <code>("cpu", n)</code> needs n time units of computing (it may be split across turns), and <code>("print", text)</code> is a system call that takes exactly 1 time unit. The kernel keeps a ready queue in the order the programs are given. Each turn, the process at the front runs for up to <code>quantum</code> time units; a print is only started if at least 1 unit of the turn is left (it always is, since it costs 1). When its turn ends, a process that still has instructions goes to the back of the queue; a finished one leaves. The clock starts at 0. Return the list of strings <code>"time:name:text"</code>, one per print, where time is the clock value when that print finishes.`,
sig:"run_kernel(programs, quantum)",st:R`def run_kernel(programs, quantum):
    pass`,
cons:["1 ≤ quantum ≤ 100","At most 20 programs, each with at most 100 instructions","Every n in (\"cpu\", n) is ≥ 1"],
T:[["run_kernel({'A': [('cpu', 3), ('print', 'a')], 'B': [('print', 'b'), ('cpu', 1)]}, 2)","['3:B:b', '6:A:a']"],["run_kernel({'A': [('print', 'x'), ('print', 'y')]}, 1)","['1:A:x', '2:A:y']"],["run_kernel({'A': [('cpu', 5)], 'B': [('print', 'hi')]}, 10)","['6:B:hi']"],["run_kernel({'A': [('print', '1'), ('cpu', 4), ('print', '2')], 'B': [('cpu', 2), ('print', '3')], 'C': [('print', '4')]}, 3)","['1:A:1', '6:B:3', '7:C:4', '10:A:2']"],["run_kernel({}, 4)","[]"]],
h:["Store, for each process, the index of its current instruction and how much of a cpu step is left."],
hz:["Time sharing: one CPU, a FIFO ready queue, and a quantum that bounds how long each process runs before the kernel takes the CPU back (preemption). A long computation is simply continued in a later turn.","Keep per-process state: the current instruction index and the remaining units of a partly done <code>cpu</code> step. A turn spends a budget of <code>quantum</code> units: a cpu step uses <code>min(budget, remaining)</code>; a print uses 1 and is logged at the new clock value. After the turn, requeue the process only if it has instructions left.","<code>queue = deque(programs)</code>, <code>pc = {name: 0}</code>, <code>left = {}</code>, <code>clock = 0</code>. While the queue isn't empty: pop a name, set budget = quantum; while budget > 0 and pc[name] &lt; len(prog): if cpu, take <code>use = min(budget, left.get(name, n))</code>, advance clock and budget, and move pc on when the step is finished; if print, clock += 1, budget -= 1, log, pc += 1. If instructions remain, append the name back."],
sol:R`from collections import deque

def run_kernel(programs, quantum):
    queue = deque(programs)
    pc = {name: 0 for name in programs}
    left = {}
    clock, out = 0, []
    while queue:
        name = queue.popleft()
        prog, budget = programs[name], quantum
        while budget > 0 and pc[name] < len(prog):
            ins = prog[pc[name]]
            if ins[0] == "cpu":
                rem = left.get(name, ins[1])
                use = min(budget, rem)
                clock += use
                budget -= use
                rem -= use
                if rem == 0:
                    left.pop(name, None)
                    pc[name] += 1
                else:
                    left[name] = rem
            else:
                clock += 1
                budget -= 1
                out.append(f"{clock}:{name}:{ins[1]}")
                pc[name] += 1
        if pc[name] < len(prog):
            queue.append(name)
    return out`,
why:`This is the heart of every time-sharing OS: a timer interrupt ends each quantum, the kernel saves where the process was (here, pc and the leftover cpu units) and resumes the next one. Programs never see the interruptions; they just run more slowly.`,
w:["Run each program to completion, one after another.","Round-robin with a budget per turn and saved progress per process.",["deque of names in order","cpu step uses min(budget, remaining)","print costs 1 and logs the clock","requeue if instructions remain"],"Forgetting the leftover part of a split cpu step, so the process restarts the whole step on its next turn."]});

// ---------- os.process ----------
P({id:"xf2",tp:"sys",c:"os.process",t:"Fix the process table: fork, exit, wait",d:"E",pr:1,kind:"bug",
p:`A process table supports <code>fork(ppid)</code> (create a child of <code>ppid</code>, returning the new pid, counting up from 2; pid 1 is init), <code>exit(pid)</code> (the process becomes a <b>zombie</b> until its parent waits, and its living or zombie children are re-parented to init, pid 1), and <code>wait(ppid)</code> (reap one zombie child of <code>ppid</code>, the lowest pid first: remove it from the table and return its pid, or return <code>None</code> if <code>ppid</code> has no zombie child). <code>zombies()</code> returns the sorted zombie pids. The code has three bugs. Find and fix them.`,
sig:"ProcTable() with fork(ppid), exit(pid), wait(ppid), zombies()",
st:R`class ProcTable:
    def __init__(self):
        self.parent = {1: 0}
        self.state = {1: "running"}
        self.next = 2

    def fork(self, ppid):
        pid = self.next
        self.next += 1
        self.parent[pid] = pid
        self.state[pid] = "running"
        return pid

    def exit(self, pid):
        self.state[pid] = "zombie"
        for child, par in self.parent.items():
            if par == pid:
                self.parent[child] = self.parent[pid]

    def wait(self, ppid):
        for child in sorted(self.parent):
            if self.state[child] == "zombie":
                del self.parent[child]
                del self.state[child]
                return child
        return None

    def zombies(self):
        return sorted(p for p, s in self.state.items() if s == "zombie")`,
T:[["(lambda t: (t.fork(1), t.fork(1), t.parent)[2])(ProcTable())","{1: 0, 2: 1, 3: 1}"],["(lambda t: (t.fork(1), t.exit(2), t.zombies())[2])(ProcTable())","[2]"],["(lambda t: (t.fork(1), t.exit(2), t.wait(1), t.zombies())[2:])(ProcTable())","(2, [])"],["(lambda t: (t.fork(1), t.fork(2), t.exit(2), t.parent[3])[3])(ProcTable())","1"],["(lambda t: (t.fork(1), t.fork(2), t.exit(3), t.wait(1))[3])(ProcTable())","None"],["(lambda t: (t.fork(1), t.fork(2), t.exit(3), t.wait(2))[3])(ProcTable())","3"]],
h:["Who is the parent of a new process?","Orphans go to one specific process.","wait only reaps your own children."],
hz:["Each process records its parent. A process that exits stays as a zombie (holding its exit status) until its parent calls wait. Children whose parent exits are adopted by init, PID 1, which reaps them.","Check three places: the parent recorded by <code>fork</code> must be the caller, not the child itself; <code>exit</code> must hand orphans to init rather than to the dying process's own parent; <code>wait</code> must only consider zombies whose parent is the caller.","Fix <code>self.parent[pid] = ppid</code>, <code>self.parent[child] = 1</code>, and add <code>self.parent[child] == ppid and</code> to the test in <code>wait</code>."],
sol:R`class ProcTable:
    def __init__(self):
        self.parent = {1: 0}
        self.state = {1: "running"}
        self.next = 2

    def fork(self, ppid):
        pid = self.next
        self.next += 1
        self.parent[pid] = ppid
        self.state[pid] = "running"
        return pid

    def exit(self, pid):
        self.state[pid] = "zombie"
        for child, par in self.parent.items():
            if par == pid:
                self.parent[child] = 1

    def wait(self, ppid):
        for child in sorted(self.parent):
            if self.parent[child] == ppid and self.state[child] == "zombie":
                del self.parent[child]
                del self.state[child]
                return child
        return None

    def zombies(self):
        return sorted(p for p, s in self.state.items() if s == "zombie")`,
why:`fork records a parent, exit leaves a zombie, wait reaps it, and init adopts orphans: these four rules explain every "zombie process" and "orphan" interview question.`,
w:["Delete a process from the table the moment it exits.","Keep zombies until their parent waits; re-parent orphans to init.",["fork: parent[pid] = ppid","exit: children → parent 1","wait: only my own zombie children"],"Reaping any zombie in wait, so one parent steals another's exit status."]});

P({id:"nf3",tp:"sys",c:"os.process",t:"Find the zombies and the orphans",d:"E",pr:1,
p:`<code>procs</code> maps pid → <code>(ppid, state)</code> where state is <code>"running"</code> or <code>"exited"</code> (finished but not yet reaped by its parent's wait). Return a tuple <code>(zombies, orphans)</code>: <b>zombies</b> are the pids that have exited; <b>orphans</b> are the running pids whose parent is not in the table (so init would adopt them). PID 1 (init) has ppid 0 and is never an orphan. Both lists sorted.`,
sig:"classify(procs)",st:R`def classify(procs):
    pass`,
cons:["1 ≤ len(procs) ≤ 10⁴"],
T:[["classify({1: (0, 'running'), 5: (1, 'exited'), 6: (9, 'running'), 7: (1, 'running')})","([5], [6])"],["classify({1: (0, 'running')})","([], [])"],["classify({1: (0, 'running'), 2: (1, 'exited'), 3: (2, 'running'), 4: (8, 'exited')})","([2, 4], [])"],["classify({1: (0, 'running'), 10: (4, 'running'), 11: (4, 'running')})","([], [10, 11])"]],
h:["A zombie is about state; an orphan is about the parent."],
hz:["A zombie has finished but still holds a table entry because its parent hasn't called wait. An orphan is still running but its parent is gone; init adopts it.","Go through every entry once. Its state alone decides whether it's a zombie. For a running process, check whether its parent pid is a key of the table, skipping init.","For each <code>pid, (ppid, state)</code>: if state is <code>\"exited\"</code> add to zombies; elif <code>pid != 1</code> and <code>ppid not in procs</code> add to orphans. Return both sorted."],
sol:R`def classify(procs):
    zombies, orphans = [], []
    for pid, (ppid, state) in procs.items():
        if state == "exited":
            zombies.append(pid)
        elif pid != 1 and ppid not in procs:
            orphans.append(pid)
    return sorted(zombies), sorted(orphans)`,
why:`Zombies cost a process-table slot each (a parent that never waits can exhaust the table); orphans are harmless because init reaps them. Knowing which is which is a standard interview question.`,
w:["Call a process a zombie because its parent is gone.","Zombie = exited and unreaped; orphan = running with a missing parent.",["exited → zombie","running, not init, parent missing → orphan","sort both"],"Treating pid 1 as an orphan because its parent 0 isn't in the table."]});

P({id:"nf4",tp:"sys",c:"os.process",t:"Copy-on-write after fork",d:"H",pr:2,
p:`After <code>fork</code>, parent and child share every physical memory frame; a frame is only copied when someone writes to it while it's shared. Process 1 starts with pages <code>0 … n_pages − 1</code> mapped to frames with the same numbers, each with reference count 1. Process ops: <code>("fork", parent, child)</code> gives the child the parent's whole page→frame map (each frame's reference count goes up by 1). <code>("write", pid, page)</code>: if the page's frame has reference count above 1, allocate a new frame (the next unused frame number, counting up from <code>n_pages</code>), copy, decrement the old frame's count and remap the page; otherwise write in place. <code>("exit", pid)</code> drops the process: each of its frames loses one reference, and frames that reach 0 are freed. Return <code>(copies, frames_in_use)</code>: how many copies were made and how many frames are still referenced at the end.`,
sig:"cow(n_pages, ops)",st:R`def cow(n_pages, ops):
    pass`,
cons:["1 ≤ n_pages ≤ 1000","0 ≤ len(ops) ≤ 10⁴","Ops only name processes that exist; new frame numbers are never reused"],
T:[["cow(3, [('fork', 1, 2), ('write', 2, 0)])","(1, 4)"],["cow(2, [('fork', 1, 2), ('write', 2, 0), ('write', 2, 0), ('write', 1, 0)])","(1, 3)"],["cow(2, [('fork', 1, 2), ('exit', 1), ('write', 2, 1)])","(0, 2)"],["cow(1, [('fork', 1, 2), ('fork', 1, 3), ('write', 1, 0), ('write', 2, 0)])","(2, 3)"],["cow(4, [])","(0, 4)"],["cow(2, [('fork', 1, 2), ('write', 1, 0), ('exit', 2)])","(1, 2)"]],
h:["Keep a page table per process and a reference count per frame."],
hz:["Copy-on-write shares frames between processes and counts references to each. Writing to a frame only one process references is safe in place; writing to a shared one must first make a private copy.","Store <code>tables[pid] = {page: frame}</code> and <code>refs[frame]</code>. Fork copies the dict (not the frames) and bumps every frame's count. A write checks the frame's count: above 1 means copy (new frame number, decrement the old count, remap, count the copy). Exit decrements every frame the process maps and deletes those that reach 0.","Initialise <code>tables = {1: {p: p}}</code>, <code>refs = {p: 1}</code>, <code>next_frame = n_pages</code>, <code>copies = 0</code>. Handle the three ops as described, deleting frames from <code>refs</code> when they hit 0. Return <code>(copies, len(refs))</code>."],
sol:R`def cow(n_pages, ops):
    tables = {1: {p: p for p in range(n_pages)}}
    refs = {p: 1 for p in range(n_pages)}
    next_frame, copies = n_pages, 0
    for op in ops:
        if op[0] == "fork":
            _, parent, child = op
            tables[child] = dict(tables[parent])
            for f in tables[child].values():
                refs[f] += 1
        elif op[0] == "write":
            _, pid, page = op
            f = tables[pid][page]
            if refs[f] > 1:
                refs[f] -= 1
                tables[pid][page] = next_frame
                refs[next_frame] = 1
                next_frame += 1
                copies += 1
        else:
            for f in tables.pop(op[1]).values():
                refs[f] -= 1
                if refs[f] == 0:
                    del refs[f]
    return copies, len(refs)`,
why:`This is why fork is cheap even for huge processes, and why fork followed by exec copies almost nothing. The reference counts also explain the third test: once the parent exits, the child is the sole owner and writes in place.`,
w:["Copy every page at fork time.","Share frames with reference counts; copy only on a write to a shared frame.",["fork: copy the map, bump counts","write: refs > 1 → new frame, else in place","exit: drop counts, free at 0"],"Copying on every write, even when the writer is already the only owner."]});

// ---------- os.concurrency ----------
P({id:"xf3",tp:"sys",c:"os.concurrency",t:"Interleave, overlap and Amdahl (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Three small functions show the lesson's ideas. <code>interleave(tasks)</code> runs generator tasks round-robin on one thread, as an event loop does: take the first task, advance it one step, record what it yielded and put it at the back; a finished task is dropped. Return the yielded values in order. <code>io_time(waits, overlapped)</code> returns the total time of I/O waits done one after another, or, if <code>overlapped</code>, all at the same time. <code>speedup(p, n)</code> is Amdahl's law rounded to 2 decimals. Fill the blanks.`,
sig:"interleave(tasks) / io_time(waits, overlapped) / speedup(p, n)",
st:R`from collections import deque

def interleave(tasks):
    ready, out = deque(tasks), []
    while ready:
        t = ready.popleft()
        try:
            out.append(___(t))
            ready.___(t)
        except ___:
            pass
    return out

def io_time(waits, overlapped):
    if not waits:
        return 0
    return ___(waits) if overlapped else sum(waits)

def speedup(p, n):
    return round(1 / ((1 - p) + ___), 2)`,
setup:R`def gen(name, k):
    for i in range(k):
        yield name + str(i)`,
T:[["interleave([gen('A', 2), gen('B', 3)])","['A0', 'B0', 'A1', 'B1', 'B2']"],["interleave([])","[]"],["interleave([gen('x', 0), gen('y', 1)])","['y0']"],["io_time([2, 3, 1], False)","6"],["io_time([2, 3, 1], True)","3"],["io_time([], True)","0"],["[speedup(0.5, 2), speedup(0.9, 10)]","[1.33, 5.26]"]],
h:["Advance a generator with a built-in.","When overlapped, the slowest wait decides.","The parallel part is divided among n cores."],
hz:["Concurrency on one thread is interleaving: each task runs a step and gives control back. Waits that overlap cost only as long as the longest one. Amdahl's law: speed-up = 1 / ((1 − p) + p/n).","<code>interleave</code> needs the built-in that advances a generator, the deque method that puts the task at the back, and the exception a finished generator raises. <code>io_time</code> takes the longest wait when overlapped. In <code>speedup</code>, the missing term is the parallel fraction shared across the cores.","Blanks: <code>next</code>, <code>append</code>, <code>StopIteration</code>, <code>max</code>, <code>p / n</code>."],
sol:R`from collections import deque

def interleave(tasks):
    ready, out = deque(tasks), []
    while ready:
        t = ready.popleft()
        try:
            out.append(next(t))
            ready.append(t)
        except StopIteration:
            pass
    return out

def io_time(waits, overlapped):
    if not waits:
        return 0
    return max(waits) if overlapped else sum(waits)

def speedup(p, n):
    return round(1 / ((1 - p) + p / n), 2)`,
why:`Interleaving gives concurrency without parallelism; overlapping waits is why concurrency helps I/O-bound work; and Amdahl's law is why parallelism alone has limits.`,
w:["Run tasks one after another to the end.","Round-robin generators; overlap waits; apply Amdahl.",["next(t) advances a task","append re-queues it, StopIteration drops it","max for overlapped waits","p / n in the formula"],"Appending a finished task back before calling next, so the loop never ends."]});

P({id:"nf5",tp:"sys",c:"os.concurrency",t:"A single-threaded event loop with I/O waits",d:"M",pr:1,
p:`Simulate an event loop on <b>one</b> thread. Each task is a list of steps: <code>("cpu", n)</code> runs on the thread for n time units (nothing else runs meanwhile), and <code>("io", n)</code> starts a wait of n units during which the thread is free for other tasks. All tasks are ready at time 0, queued in the order given. The loop: if a task is ready, take the first one and run its consecutive cpu steps until it reaches an io step (start the wait, ending at <code>now + n</code>) or finishes (record its finish time = now). After each run, every task whose wait has ended (end ≤ now) joins the back of the ready queue, earliest end first (ties: the order the waits were started). If nothing is ready, jump the clock to the earliest wait end. Return a dict name → finish time.`,
sig:"event_loop(tasks)",st:R`def event_loop(tasks):
    pass`,
cons:["At most 100 tasks with at most 100 steps each","Every n ≥ 1"],
T:[["event_loop({'A': [('io', 5), ('cpu', 1)], 'B': [('io', 5), ('cpu', 1)]})","{'A': 6, 'B': 7}"],["event_loop({'A': [('cpu', 3)], 'B': [('cpu', 2)]})","{'A': 3, 'B': 5}"],["event_loop({'A': [('cpu', 1), ('io', 10)], 'B': [('cpu', 4)]})","{'B': 5, 'A': 11}"],["event_loop({'A': [('io', 2), ('cpu', 2), ('io', 1)], 'B': [('cpu', 3)]})","{'B': 3, 'A': 6}"],["event_loop({})","{}"]],
h:["A heap of (end_time, sequence, name) holds the waiting tasks."],
hz:["An event loop runs one task at a time and switches only when a task waits. Waits overlap freely, but CPU work does not: two cpu steps can never happen at the same moment on one thread.","Keep a ready deque, a heap of waiting tasks keyed by (end time, start order), each task's step index, and the clock. Running a task advances the clock through its cpu steps; an io step pushes it onto the heap. After each run, move every finished wait to the ready queue; when nothing is ready, advance the clock to the next wait end.","Loop while ready or waiting: if ready, pop a name and loop over its steps (cpu: <code>now += n</code>; io: push <code>(now + n, seq, name)</code>, step on, stop); if it ran out of steps, record <code>finish[name] = now</code>. Else set <code>now</code> to the heap's smallest end. Then pop every heap entry with end ≤ now into ready."],
sol:R`import heapq
from collections import deque

def event_loop(tasks):
    ready = deque(tasks)
    step = {name: 0 for name in tasks}
    waiting, seq, now, finish = [], 0, 0, {}
    while ready or waiting:
        if ready:
            name = ready.popleft()
            steps = tasks[name]
            while step[name] < len(steps):
                kind, n = steps[step[name]]
                step[name] += 1
                if kind == "cpu":
                    now += n
                else:
                    heapq.heappush(waiting, (now + n, seq, name))
                    seq += 1
                    break
            else:
                finish[name] = now
        else:
            now = max(now, waiting[0][0])
        while waiting and waiting[0][0] <= now:
            ready.append(heapq.heappop(waiting)[2])
    return finish`,
why:`Two 5-unit waits overlap and cost 5, not 10, but their 1-unit callbacks still run one after the other (6 and 7). That is concurrency without parallelism: Node.js and asyncio behave exactly like this, which is also why a long cpu step delays everyone.`,
w:["Add up every task's steps as if each had its own CPU.","One thread for cpu steps, a heap of overlapping waits, and a ready queue.",["run cpu steps until an io step or the end","io → heap (end, seq, name)","move finished waits to ready after each run","idle → jump to next wait end"],"Letting two tasks' cpu steps overlap, which would model parallelism, not one event-loop thread."]});

// ---------- os.race ----------
P({id:"xf4",tp:"sys",c:"os.race",t:"Locks and compare-and-swap (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Three ways to update shared data. <code>unsafe_total(start, n)</code> models n threads that all <b>read</b> the counter before any of them <b>writes</b> back read + 1: return the final value (the lost-update race). <code>Account.withdraw(amount)</code> must do its check and its update inside <b>one</b> critical section using <code>self.lock</code> (a <code>threading.Lock</code>), returning True if the money was taken. <code>Cell.cas(expected, new)</code> is compare-and-swap; <code>add(cell, n, interference)</code> is a lock-free retry loop: read, let any interfering write happen (the next value from the list, if any), then CAS old → old + n; return the number of attempts. Fill the blanks.`,
sig:"unsafe_total(start, n) / Account(balance).withdraw(amount) / Cell(v).cas(expected, new) / add(cell, n, interference)",
st:R`import threading

def unsafe_total(start, n):
    reads = [start for _ in range(n)]
    value = start
    for r in reads:
        value = r ___ 1
    return value

class Account:
    def __init__(self, balance):
        self.balance = balance
        self.lock = threading.Lock()

    def withdraw(self, amount):
        with self.___:
            if self.balance ___ amount:
                self.balance -= amount
                return True
            return False

class Cell:
    def __init__(self, v):
        self.value = v

    def cas(self, expected, new):
        if self.value == ___:
            self.value = new
            return True
        return False

def add(cell, n, interference):
    tries = 0
    while True:
        tries += 1
        old = cell.value
        if interference:
            cell.value = interference.pop(0)
        if cell.___(old, old + n):
            return tries`,
T:[["unsafe_total(0, 5)","1"],["unsafe_total(10, 1)","11"],["(lambda a: [a.withdraw(60), a.withdraw(60), a.balance])(Account(100))","[True, False, 40]"],["(lambda a: [a.withdraw(100), a.balance])(Account(100))","[True, 0]"],["(lambda c: [c.cas(1, 2), c.cas(1, 3), c.value])(Cell(1))","[True, False, 2]"],["(lambda c: (add(c, 5, [7, 8]), c.value))(Cell(0))","(3, 13)"],["(lambda c: (add(c, 1, []), c.value))(Cell(4))","(1, 5)"]],
h:["Every thread writes its own read plus one.","Check and update under the same lock.","CAS compares with the value you expected."],
hz:["A lost update happens when threads read the same old value. A mutex makes check-then-act one indivisible step. Compare-and-swap writes only if nobody changed the value since you read it, so a lock-free loop retries until it succeeds.","<code>unsafe_total</code> writes back each stale read plus one. In <code>withdraw</code>, the <code>with</code> statement takes the account's lock and the test allows withdrawing exactly the whole balance. <code>cas</code> compares the current value with the expected one; <code>add</code> calls the CAS method in its loop.","Blanks: <code>+</code>, <code>lock</code>, <code>&gt;=</code>, <code>expected</code>, <code>cas</code>."],
sol:R`import threading

def unsafe_total(start, n):
    reads = [start for _ in range(n)]
    value = start
    for r in reads:
        value = r + 1
    return value

class Account:
    def __init__(self, balance):
        self.balance = balance
        self.lock = threading.Lock()

    def withdraw(self, amount):
        with self.lock:
            if self.balance >= amount:
                self.balance -= amount
                return True
            return False

class Cell:
    def __init__(self, v):
        self.value = v

    def cas(self, expected, new):
        if self.value == expected:
            self.value = new
            return True
        return False

def add(cell, n, interference):
    tries = 0
    while True:
        tries += 1
        old = cell.value
        if interference:
            cell.value = interference.pop(0)
        if cell.cas(old, old + n):
            return tries`,
why:`Five increments giving 1 is the race; one lock around check-and-act is the classic fix; CAS with a retry loop is the lock-free alternative used inside atomics, concurrent queues and databases' optimistic concurrency.`,
w:["Hope the threads don't overlap.","Make the read-modify-write atomic: a lock, or CAS with retry.",["value = r + 1 shows the lost updates","with self.lock around check and update","balance >= amount","cas compares with expected; loop until it succeeds"],"Using > instead of >= so you can never withdraw the whole balance."]});

P({id:"nf6",tp:"sys",c:"os.race",t:"Who holds the mutex?",d:"E",pr:1,
p:`A mutex has at most one owner. Process the ops in order: <code>("acquire", t)</code>: if the mutex is free, t becomes the owner (it enters the critical section); otherwise t joins a FIFO wait queue. <code>("release", t)</code>: only the owner may release (otherwise raise <code>RuntimeError</code>); the first waiting thread, if any, becomes the owner and enters. Return the list of threads in the order they entered the critical section.`,
sig:"entries(ops)",st:R`def entries(ops):
    pass`,
setup:R`def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "no error"`,
cons:["0 ≤ len(ops) ≤ 10⁴","A thread never acquires the mutex twice"],
T:[["entries([('acquire', 'A'), ('acquire', 'B'), ('release', 'A'), ('release', 'B')])","['A', 'B']"],["entries([('acquire', 'A'), ('acquire', 'B'), ('acquire', 'C'), ('release', 'A'), ('release', 'B')])","['A', 'B', 'C']"],["entries([])","[]"],["err(lambda: entries([('acquire', 'A'), ('release', 'B')]))","'RuntimeError'"],["entries([('acquire', 'A'), ('release', 'A'), ('acquire', 'B')])","['A', 'B']"]],
h:["Track the owner and a deque of waiters."],
hz:["A mutex gives mutual exclusion: one owner at a time, and only the owner may unlock it. Threads that find it locked wait in line.","Keep <code>owner</code> (None when free) and a FIFO of waiters. An acquire either takes the free mutex or queues. A release checks ownership, then hands the mutex straight to the first waiter, who enters at that moment.","For acquire: if owner is None, set owner and append t to the result; else append to the deque. For release: if owner != t raise; if waiters, owner = popleft and append it to the result; else owner = None."],
sol:R`from collections import deque

def entries(ops):
    owner, waiting, out = None, deque(), []
    for op, t in ops:
        if op == "acquire":
            if owner is None:
                owner = t
                out.append(t)
            else:
                waiting.append(t)
        else:
            if owner != t:
                raise RuntimeError(f"{t} does not hold the lock")
            if waiting:
                owner = waiting.popleft()
                out.append(owner)
            else:
                owner = None
    return out`,
why:`Ownership is what separates a mutex from a semaphore: releasing a lock you don't hold is a bug (Python's Lock raises too). Handing the lock to the next waiter in FIFO order is one way to make it fair and avoid starvation.`,
w:["Let any thread release the lock.","One owner, a FIFO of waiters, ownership checked on release.",["free → take it and enter","busy → wait in line","release by non-owner → RuntimeError","hand over to the first waiter"],"Setting owner to None on release even when someone is waiting, so the next acquire can jump the queue."]});

// ---------- os.semaphore ----------
P({id:"xf5",tp:"sys",c:"os.semaphore",t:"A connection pool and a bounded buffer with semaphores (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Two classic uses of counting semaphores, written with <code>threading.Semaphore</code> but non-blocking so they can be tested without threads. <code>Pool(n)</code> hands out connection ids <code>0 … n − 1</code>: <code>try_get()</code> returns a free id, or <code>None</code> if all n are in use; <code>put(conn)</code> returns one. <code>Buffer(cap)</code> is a bounded producer–consumer buffer: <code>put(x)</code> returns False instead of blocking when it is full, <code>get()</code> returns None instead of blocking when it is empty, and items come out in FIFO order. Use one semaphore for free slots and one for filled slots. Fill the blanks.`,
sig:"Pool(n).try_get() / put(conn); Buffer(cap).put(x) / get()",
st:R`import threading
from collections import deque

class Pool:
    def __init__(self, n):
        self.free = deque(range(n))
        self.sem = threading.Semaphore(___)
        self.lock = threading.Lock()

    def try_get(self):
        if not self.sem.acquire(blocking=___):
            return None
        with self.lock:
            return self.free.popleft()

    def put(self, conn):
        with self.lock:
            self.free.append(conn)
        self.sem.___()

class Buffer:
    def __init__(self, cap):
        self.items = deque()
        self.slots = threading.Semaphore(cap)
        self.filled = threading.Semaphore(___)

    def put(self, x):
        if not self.slots.acquire(blocking=False):
            return False
        self.items.append(x)
        self.filled.release()
        return True

    def get(self):
        if not self.___.acquire(blocking=False):
            return None
        x = self.items.popleft()
        self.slots.release()
        return x`,
T:[["(lambda p: [p.try_get(), p.try_get(), p.try_get()])(Pool(2))","[0, 1, None]"],["(lambda p: (p.try_get(), p.try_get(), p.put(0), p.try_get())[3])(Pool(2))","0"],["(lambda b: [b.put('a'), b.put('b'), b.put('c')])(Buffer(2))","[True, True, False]"],["(lambda b: (b.put('a'), b.put('b'), [b.get(), b.get(), b.get()])[2])(Buffer(2))","['a', 'b', None]"],["Buffer(3).get()","None"],["(lambda b: (b.put(1), b.get(), b.put(2), b.put(3), b.put(4))[2:])(Buffer(2))","(True, True, False)"]],
h:["The pool starts with n permits.","acquire(blocking=False) returns False instead of waiting.","A new buffer has no filled slots."],
hz:["A counting semaphore holds permits: acquire takes one (or fails when there are none, in non-blocking mode), release gives one back. A bounded buffer needs two counts: free slots (producers wait on it) and filled slots (consumers wait on it).","The pool's semaphore starts at the number of connections, is acquired without blocking, and is released when a connection comes back. The buffer's filled-slot semaphore starts empty, and <code>get</code> must take a permit from it.","Blanks: <code>n</code>, <code>False</code>, <code>release</code>, <code>0</code>, <code>filled</code>."],
sol:R`import threading
from collections import deque

class Pool:
    def __init__(self, n):
        self.free = deque(range(n))
        self.sem = threading.Semaphore(n)
        self.lock = threading.Lock()

    def try_get(self):
        if not self.sem.acquire(blocking=False):
            return None
        with self.lock:
            return self.free.popleft()

    def put(self, conn):
        with self.lock:
            self.free.append(conn)
        self.sem.release()

class Buffer:
    def __init__(self, cap):
        self.items = deque()
        self.slots = threading.Semaphore(cap)
        self.filled = threading.Semaphore(0)

    def put(self, x):
        if not self.slots.acquire(blocking=False):
            return False
        self.items.append(x)
        self.filled.release()
        return True

    def get(self):
        if not self.filled.acquire(blocking=False):
            return None
        x = self.items.popleft()
        self.slots.release()
        return x`,
why:`The semaphore counts what you're waiting for, while a separate lock protects the data structure itself. In the blocking version, the False returns become sleeps, which is exactly how queue.Queue and connection pools work.`,
w:["Check len(items) by hand before every operation.","Two counters: free slots and filled slots, plus a lock for the deque.",["Semaphore(n) for the pool","non-blocking acquire returns False","release on put","filled starts at 0; get acquires filled"],"Starting filled at cap, so get() 'succeeds' on an empty buffer and popleft crashes."]});

P({id:"nf7",tp:"sys",c:"os.semaphore",t:"Trace a bounded buffer",d:"E",pr:1,
p:`A bounded buffer holds at most <code>cap</code> items. Process <code>ops</code>, each <code>"put X"</code> or <code>"get"</code>: a put on a full buffer is refused (log <code>"full"</code>), otherwise X is stored (log nothing); a get on an empty buffer logs <code>"empty"</code>, otherwise it removes and logs the oldest item. Return the log.`,
sig:"trace_buffer(cap, ops)",st:R`def trace_buffer(cap, ops):
    pass`,
cons:["1 ≤ cap ≤ 1000","0 ≤ len(ops) ≤ 10⁴"],
T:[["trace_buffer(2, ['put a', 'put b', 'put c', 'get', 'get', 'get'])","['full', 'a', 'b', 'empty']"],["trace_buffer(1, ['get', 'put x', 'get'])","['empty', 'x']"],["trace_buffer(3, [])","[]"],["trace_buffer(2, ['put 1', 'get', 'put 2', 'put 3', 'put 4', 'get'])","['1', 'full', '2']"]],
h:["Use a deque as the buffer."],
hz:["In producer–consumer, a full buffer is where a producer would block and an empty one is where a consumer would block. Items leave in the order they arrived (FIFO).","Keep a deque. For a put, compare its length with the capacity before appending. For a get, check emptiness before removing from the front.","For each op: if it starts with <code>\"put\"</code>, log <code>\"full\"</code> when <code>len(buf) == cap</code>, else append <code>op[4:]</code>; otherwise log <code>buf.popleft()</code> or <code>\"empty\"</code>."],
sol:R`from collections import deque

def trace_buffer(cap, ops):
    buf, log = deque(), []
    for op in ops:
        if op.startswith("put"):
            if len(buf) == cap:
                log.append("full")
            else:
                buf.append(op[4:])
        else:
            log.append(buf.popleft() if buf else "empty")
    return log`,
why:`The two refusals are exactly the two waits that semaphores (or condition variables) turn into sleeps in a real producer–consumer system.`,
w:["Let the buffer grow without bound.","FIFO deque with a capacity check on put and an emptiness check on get.",["full → 'full'","empty → 'empty'","get logs the oldest item"],"Using a list with pop() and returning the newest item instead of the oldest."]});

P({id:"nf8",tp:"sys",c:"os.semaphore",t:"A writer-preferring reader-writer lock",d:"H",pr:2,
p:`A reader-writer lock lets many readers in together, or one writer alone. Process ops <code>("rlock", t)</code>, <code>("runlock", t)</code>, <code>("wlock", t)</code>, <code>("wunlock", t)</code> in order. Rules (writer preference, so writers don't starve):<ul><li><code>rlock</code> is granted at once only if no writer is active <b>and no writer is waiting</b>; otherwise the reader waits.</li><li><code>wlock</code> is granted at once only if no writer is active and no readers are active; otherwise the writer waits.</li><li>After any unlock: if nobody is active and a writer is waiting, grant the first waiting writer. Otherwise, if no writer is active and no writer is waiting, grant <b>all</b> waiting readers, in the order they arrived.</li></ul>Return the list of threads in the order their locks were granted.`,
sig:"rw_grants(ops)",st:R`def rw_grants(ops):
    pass`,
cons:["0 ≤ len(ops) ≤ 10⁴","Unlocks are only called by threads that hold the lock"],
T:[["rw_grants([('rlock', 'R1'), ('rlock', 'R2'), ('runlock', 'R1'), ('runlock', 'R2')])","['R1', 'R2']"],["rw_grants([('rlock', 'R1'), ('wlock', 'W'), ('rlock', 'R2'), ('runlock', 'R1'), ('wunlock', 'W')])","['R1', 'W', 'R2']"],["rw_grants([('wlock', 'W1'), ('wlock', 'W2'), ('rlock', 'R'), ('wunlock', 'W1'), ('wunlock', 'W2')])","['W1', 'W2', 'R']"],["rw_grants([('wlock', 'W'), ('rlock', 'A'), ('rlock', 'B'), ('wunlock', 'W'), ('runlock', 'A'), ('wlock', 'X'), ('runlock', 'B')])","['W', 'A', 'B', 'X']"],["rw_grants([])","[]"]],
h:["State: number of active readers, whether a writer is active, and two FIFO queues."],
hz:["A reader-writer lock allows shared access for readers and exclusive access for writers. Writer preference stops a steady stream of readers from starving a writer: once a writer is waiting, new readers queue behind it.","Track <code>readers</code> (count), <code>writer</code> (bool), and deques of waiting writers and readers. Lock requests check the grant rule and either grant (record the thread) or queue. Every unlock updates the state and then runs one promotion step: a waiting writer first if the lock is completely free, otherwise all waiting readers if no writer is active or waiting.","Write a helper <code>promote()</code>: if <code>not writer and readers == 0 and wq</code>: grant <code>wq.popleft()</code>, set writer. elif <code>not writer and not wq</code>: grant every reader in rq, adding to readers. Call it after each unlock (runlock: readers -= 1; wunlock: writer = False)."],
sol:R`from collections import deque

def rw_grants(ops):
    readers, writer = 0, False
    wq, rq, out = deque(), deque(), []

    def promote():
        nonlocal readers, writer
        if not writer and readers == 0 and wq:
            out.append(wq.popleft())
            writer = True
        elif not writer and not wq:
            while rq:
                out.append(rq.popleft())
                readers += 1

    for op, t in ops:
        if op == "rlock":
            if not writer and not wq:
                readers += 1
                out.append(t)
            else:
                rq.append(t)
        elif op == "wlock":
            if not writer and readers == 0:
                writer = True
                out.append(t)
            else:
                wq.append(t)
        else:
            if op == "runlock":
                readers -= 1
            else:
                writer = False
            promote()
    return out`,
why:`In the second test R2 arrives while W waits, so it queues even though only a reader is active: that's what stops writer starvation. The price is lower read concurrency; reader-preferring locks make the opposite trade.`,
w:["Let readers in whenever no writer is active.","Grant rules plus one promotion step after every unlock, preferring waiting writers.",["rlock: no active and no waiting writer","wlock: nothing active","after unlock: writer first, else all readers"],"Waking only one waiting reader instead of all of them, which serialises readers for no reason."]});

// ---------- os.deadlock ----------
P({id:"xf6",tp:"sys",c:"os.deadlock",t:"Fix the lock ordering and the deadlock check",d:"E",pr:1,kind:"bug",
p:`<code>lock_plan(src, dst)</code> returns the steps a transfer between two accounts takes: lock both accounts in one <b>global order</b> (the smaller id first, whichever way money moves), move, then unlock in reverse order: <code>[("lock", first), ("lock", second), ("move",), ("unlock", second), ("unlock", first)]</code>. <code>may_deadlock(plans)</code> takes, for each thread, the list of locks it acquires in order, and returns True if two <b>different</b> threads take some pair of locks in opposite orders (a possible cycle). The code has three bugs. Find and fix them.`,
sig:"lock_plan(src, dst) / may_deadlock(plans)",
st:R`def lock_plan(src, dst):
    first, second = (src, dst) if src < dst else (src, dst)
    return [("lock", first), ("lock", second), ("move",),
            ("unlock", first), ("unlock", second)]

def may_deadlock(plans):
    pairs = []
    for t, locks in enumerate(plans):
        for i in range(len(locks)):
            for j in range(i + 1, len(locks)):
                pairs.append((t, locks[i], locks[j]))
    for t1, a, b in pairs:
        for t2, c, d in pairs:
            if t1 == t2 and (a, b) == (d, c):
                return True
    return False`,
T:[["lock_plan(2, 7)","[('lock', 2), ('lock', 7), ('move',), ('unlock', 7), ('unlock', 2)]"],["lock_plan(7, 2)","[('lock', 2), ('lock', 7), ('move',), ('unlock', 7), ('unlock', 2)]"],["may_deadlock([['A', 'B'], ['B', 'A']])","True"],["may_deadlock([['A', 'B'], ['A', 'B']])","False"],["may_deadlock([['A', 'B', 'C'], ['C', 'D'], ['D', 'A']])","False"],["may_deadlock([['A', 'B', 'C'], ['C', 'A']])","True"]],
h:["Both branches of the ordering pick the same tuple.","Unlock in reverse order of locking.","Opposite orders only matter between different threads."],
hz:["Deadlock needs a circular wait; a single global lock order makes one impossible. Locks are conventionally released in the reverse order they were taken. A pair of locks taken in opposite orders by two different threads is the simplest possible cycle.","In <code>lock_plan</code>, when <code>src</code> is the larger id the order must swap. The unlock steps should mirror the lock steps. In <code>may_deadlock</code>, the comparison must be between two different threads.","Use <code>(dst, src)</code> in the else branch, unlock <code>second</code> then <code>first</code>, and test <code>t1 != t2</code>."],
sol:R`def lock_plan(src, dst):
    first, second = (src, dst) if src < dst else (dst, src)
    return [("lock", first), ("lock", second), ("move",),
            ("unlock", second), ("unlock", first)]

def may_deadlock(plans):
    pairs = []
    for t, locks in enumerate(plans):
        for i in range(len(locks)):
            for j in range(i + 1, len(locks)):
                pairs.append((t, locks[i], locks[j]))
    for t1, a, b in pairs:
        for t2, c, d in pairs:
            if t1 != t2 and (a, b) == (d, c):
                return True
    return False`,
why:`With a global order, transfer(7, 2) and transfer(2, 7) take the locks identically, so no cycle can form. The pair check is what lock-order tools (like the Linux kernel's lockdep) do at scale; note it only finds two-lock cycles, while the third test hides a three-thread cycle A→C, C→D, D→A that needs a full graph search.`,
w:["Lock src first, then dst.","Sort the two ids; check opposite-order pairs across threads.",["else branch returns (dst, src)","unlock second then first","t1 != t2"],"Comparing a thread with itself, which can never be a cycle on its own."]});

P({id:"nf9",tp:"sys",c:"os.deadlock",t:"Which threads break the lock order?",d:"E",pr:1,
p:`A team agrees on one rule to prevent deadlock: every thread takes locks in alphabetical order (each new lock's name must be greater than every lock it already took). <code>threads</code> maps a thread name to the list of locks it acquires, in order (it releases them all at the end). Return the sorted names of the threads that break the rule.`,
sig:"violations(threads)",st:R`def violations(threads):
    pass`,
cons:["0 ≤ number of threads ≤ 1000","Each thread takes at most 100 distinct locks"],
T:[["violations({'t1': ['a', 'b'], 't2': ['b', 'a']})","['t2']"],["violations({'t1': ['acct1', 'acct2', 'log'], 't2': ['log']})","[]"],["violations({'x': ['m', 'n', 'c'], 'y': ['z', 'a'], 'z': []})","['x', 'y']"],["violations({})","[]"]],
h:["Compare each lock with the one before it."],
hz:["Lock ordering prevents circular wait: if everyone takes locks in the same global order, no thread can hold a later lock while waiting for an earlier one.","A thread obeys the rule exactly when its list of locks is strictly increasing. Check each neighbouring pair.","For each thread, if any <code>locks[i] &gt;= locks[i + 1]</code>, add the name. Return the names sorted."],
sol:R`def violations(threads):
    bad = []
    for name, locks in threads.items():
        if any(a >= b for a, b in zip(locks, locks[1:])):
            bad.append(name)
    return sorted(bad)`,
why:`Real systems check this automatically: Linux's lockdep records the order locks are taken in and warns the first time any code takes two of them the other way round, long before an actual deadlock happens.`,
w:["Wait for a deadlock in production to find the offender.","A thread is fine exactly when its lock list is strictly increasing.",["compare neighbours","any out-of-order pair → violation","sort the result"],"Only comparing the first and last lock, which misses a dip in the middle."]});

// ---------- hints for the existing problems ----------
PX("sy1",{cons:["0 ≤ len(events) ≤ 10⁵","PIDs are positive integers and may be reused after exit"],hz:[
"The kernel's process table is a mapping keyed by PID. A start adds an entry; an exit removes it; removing an unknown PID must be harmless.",
"A dict pid → name supports both operations in O(1). At the end the answer is the names, ordered by their pids, so sort the keys.",
"Loop over events: on <code>\"start\"</code> set <code>table[pid] = name</code>; on <code>\"exit\"</code> call <code>table.pop(pid, None)</code>. Return <code>[table[p] for p in sorted(table)]</code>."]});
PX("zs1",{cons:["0 ≤ p < 1","1 ≤ n ≤ 1000","0 < target < 1"],hz:[
"Multiprogramming: the CPU is idle only when every process in memory is waiting for I/O at once. If each waits a fraction p of the time independently, that happens with probability pⁿ.",
"So utilisation is 1 − pⁿ, which rises as n grows. For the smallest n reaching a target, try n = 1, 2, 3, … until the formula meets the target.",
"<code>utilisation</code> returns <code>round(1 - p ** n, 3)</code>. <code>procs_for</code> starts at n = 1 and increments while <code>1 - p ** n &lt; target</code>, then returns n."]});
PX("sy2",{cons:["1 ≤ n ≤ 5 × 10⁴","pid values are unique; exactly one process has ppid 0","kill is a valid pid"],hz:[
"Processes form a tree: every process has one parent. Killing a process kills its whole subtree. Walking a tree downwards needs a parent → children map.",
"The input gives each child's parent, so invert it into a dict of children lists. Then a DFS or BFS from the target visits exactly the processes that die.",
"Build <code>kids[parent].append(child)</code> from <code>zip(pid, ppid)</code>. Start a stack with <code>kill</code>; pop a pid, record it, push its children. Return the recorded pids sorted."]});
PX("zs2",{cons:["1 ≤ len(events) ≤ 10⁴","Times are non-decreasing"],hz:[
"The process state machine: new → ready → running, running → waiting / ready / terminated, waiting → ready. Each event is a moment the process moved into a new state.",
"Look at consecutive pairs of events: the move from the first state to the second must be an allowed transition, and the time between them is time spent in the first state. The last state gets no time.",
"Put the six allowed (from, to) pairs in a set. For each consecutive pair <code>(t1, s1), (t2, s2)</code>: if <code>(s1, s2)</code> isn't allowed raise <code>ValueError</code>; otherwise add <code>t2 - t1</code> to <code>spent[s1]</code>. Return the dict."]});
PX("sy3",{cons:["0 ≤ p ≤ 1","1 ≤ n ≤ 10⁹"],hz:[
"Amdahl's law: if a fraction p of the work can be split across n cores and the rest is serial, the time drops from 1 to (1 − p) + p/n.",
"Speed-up is the old time divided by the new time, so it is the reciprocal of that expression. As n grows, p/n vanishes and the speed-up approaches 1 / (1 − p).",
"Return <code>round(1 / ((1 - p) + p / n), 2)</code>."]});
PX("zs3",{cons:["1 ≤ number of threads ≤ 3","Total increments ≤ 4 (the number of interleavings grows very fast)"],hz:[
"<code>x += 1</code> is three steps (load into a register, add, store), and threads can interleave between any two of them. The possible results are the final values over every interleaving that keeps each thread's own steps in order.",
"Explore interleavings with recursion: the state is the shared x, each thread's program counter and each thread's register. From a state, any unfinished thread may take its next step. When all threads are finished, record x. Memoising visited states keeps it fast.",
"Write <code>go(x, pcs, regs)</code>: skip if seen; for each thread i with <code>pcs[i] &lt; 3 * threads[i]</code>, apply step <code>pcs[i] % 3</code> (0: reg = x; 1: reg += 1; 2: x = reg) to copies and recurse with pc + 1. If no thread could move, add x to the results. Return the sorted results."]});
PX("sy4",{cons:["0 ≤ len(schedule) ≤ 10⁴"],hz:[
"<code>counter += 1</code> is read, add, write. Each thread has its own register and its own position in that three-step cycle; the shared counter only changes on a write.",
"Track, per thread, which of the three steps it does next and its register value. Each scheduled step does that thread's next step and moves its position on (wrapping around after the write).",
"Keep <code>step = {}</code>, <code>reg = {}</code>, <code>counter = 0</code>. For each t: s = step.get(t, 0); if s == 0 reg[t] = counter; if s == 1 reg[t] += 1; if s == 2 counter = reg[t]; then <code>step[t] = (s + 1) % 3</code>. Return counter."]});
PX("sy5",{cons:["0 ≤ len(accesses) ≤ 2000"],hz:[
"A data race is a pair of accesses to the same variable from different threads, at least one of them a write, not protected by a common lock (the lockset idea behind tools like Eraser and ThreadSanitizer).",
"Compare every pair of accesses. A pair races when the variables match, the threads differ, at least one op is a write, and the intersection of the two lock sets is empty.",
"Double loop over <code>i &lt; j</code>; if <code>v1 == v2 and t1 != t2 and \"w\" in (o1, o2) and not (l1 &amp; l2)</code>, add the variable to a set. Return it sorted."]});
PX("sy6",{cons:["0 ≤ count ≤ 1000","0 ≤ len(ops) ≤ 10⁴"],hz:[
"A semaphore is a counter plus a queue of blocked threads. wait takes a permit or blocks; signal wakes a blocked thread if there is one, otherwise it adds a permit.",
"Process the ops in order. A wait with count above 0 passes immediately; otherwise the thread joins a FIFO. A signal either passes the first blocked thread through (the count stays the same, since the permit goes straight to it) or increments the count.",
"Keep a deque and the result list. wait: if count > 0, decrement and record t, else append t to the deque. signal: if the deque is non-empty, record <code>q.popleft()</code>, else <code>count += 1</code>."]});
PX("zs4",{cons:["1 ≤ k ≤ 1000","0 ≤ len(arrivals) ≤ 10⁴","Arrivals are sorted by time"],hz:[
"A barrier holds threads until k have arrived, releases them all together at the time the k-th arrives, and then resets for the next group.",
"Collect arrivals into the current group. When the group reaches k members, all of them get the current arrival time and the group starts empty again. Whoever is left in an incomplete group at the end never gets released.",
"For each <code>(t, th)</code>: append th to the group; if <code>len(group) == k</code>, set <code>out[g] = t</code> for each member and clear the group. Afterwards set <code>out[g] = None</code> for the leftovers. Return out."]});
PX("sy7",{cons:["1 ≤ number of threads ≤ 10⁴","Each lock has at most one holder"],hz:[
"A deadlock is a cycle in the wait-for graph: thread A waits for a lock held by B, B waits for one held by C, …, back to A. Each thread waits for at most one lock, so each has at most one outgoing edge.",
"First find each lock's owner, then turn every \"thread wants lock\" into \"thread waits for the owner\". With at most one edge per thread, follow the edges from each start; revisiting a thread on the same walk means a cycle.",
"Build <code>owner = {lock: t}</code> from holds and <code>waits_for = {t: owner[l]}</code> for wanted locks that have an owner. For each start, walk <code>t = waits_for[t]</code> with a seen set; return True on a repeat. Return False after all walks."]});
PX("sy8",{cons:["1 ≤ processes ≤ 100","1 ≤ resource types ≤ 10"],hz:[
"The Banker's algorithm checks for a safe state: an order in which every process can get everything it still needs, finish, and return all it holds.",
"Simulate with a work vector starting at available. Repeatedly pick a process that isn't done and whose need fits in work; when it finishes, add its allocation to work. If at some point no process fits, the state is unsafe.",
"<code>work = list(available)</code>, done flags, order list. While not all done: scan i from 0 for the first not-done process with <code>need[i] ≤ work</code> component-wise; add <code>alloc[i]</code> to work, mark done, append i, restart the scan. If the scan finds none, return None. Return order."]});
}
{
// ---------- os.scheduling ----------
P({id:"xf7",tp:"sys",c:"os.scheduling",t:"FCFS, SJF and round robin side by side (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`All jobs arrive at time 0; <code>bursts</code> is a list of <code>(name, burst)</code> in arrival order. <code>fcfs_waits(bursts)</code> returns each job's waiting time when they run in order. <code>sjf_order(bursts)</code> returns the names in shortest-job-first order (ties keep arrival order). <code>rr_finish(bursts, q)</code> returns each job's finish time under round robin with quantum <code>q</code>. <code>average(d)</code> is the mean of a dict's values (0 for an empty dict). Fill the blanks.`,
sig:"fcfs_waits(bursts) / sjf_order(bursts) / rr_finish(bursts, q) / average(d)",
st:R`from collections import deque

def fcfs_waits(bursts):
    t, w = 0, {}
    for name, b in bursts:
        w[name] = ___
        t += b
    return w

def sjf_order(bursts):
    return [name for name, b in sorted(bursts, key=lambda j: ___)]

def rr_finish(bursts, q):
    queue, t, done = deque(bursts), 0, {}
    while queue:
        name, left = queue.popleft()
        run = ___(q, left)
        t += run
        if left > run:
            queue.___((name, left - run))
        else:
            done[name] = t
    return done

def average(d):
    return sum(d.values()) / ___(d) if d else 0`,
T:[["fcfs_waits([('A', 24), ('B', 3), ('C', 3)])","{'A': 0, 'B': 24, 'C': 27}"],["sjf_order([('A', 24), ('B', 3), ('C', 3)])","['B', 'C', 'A']"],["average(fcfs_waits([('B', 3), ('C', 3), ('A', 24)]))","3.0"],["rr_finish([('A', 5), ('B', 2), ('C', 3)], 2)","{'B': 4, 'C': 9, 'A': 10}"],["rr_finish([('A', 3)], 10)","{'A': 3}"],["average({})","0"]],
h:["A job waits until the clock reaches it.","Sort by the burst.","A turn is never longer than the quantum or the work left."],
hz:["Waiting time is how long a job is ready before it starts (all arrive at 0, so it's the start time). SJF sorts by burst length. Round robin runs each job for at most one quantum, then sends it to the back of the queue.","In <code>fcfs_waits</code> the start time of a job is the clock value before its burst is added. <code>sjf_order</code> needs a sort key picking the burst out of the pair. <code>rr_finish</code> runs the smaller of the quantum and the remaining work, and re-queues unfinished jobs at the back. <code>average</code> divides by the number of entries.","Blanks: <code>t</code>, <code>j[1]</code>, <code>min</code>, <code>append</code>, <code>len</code>."],
sol:R`from collections import deque

def fcfs_waits(bursts):
    t, w = 0, {}
    for name, b in bursts:
        w[name] = t
        t += b
    return w

def sjf_order(bursts):
    return [name for name, b in sorted(bursts, key=lambda j: j[1])]

def rr_finish(bursts, q):
    queue, t, done = deque(bursts), 0, {}
    while queue:
        name, left = queue.popleft()
        run = min(q, left)
        t += run
        if left > run:
            queue.append((name, left - run))
        else:
            done[name] = t
    return done

def average(d):
    return sum(d.values()) / len(d) if d else 0`,
why:`The same three jobs give an average wait of 17 under FCFS and 3 under SJF; round robin gets the short jobs out early without knowing their lengths. Those numbers are the whole argument for each algorithm.`,
w:["Run jobs in arrival order and hope.","Compute the schedule each policy produces and compare the metrics.",["wait = clock before the job","sort by burst for SJF","min(q, left) per turn; append unfinished","mean = sum / len"],"Recording the wait after adding the burst, which gives the finish time instead."]});

P({id:"nf10",tp:"sys",c:"os.scheduling",t:"A multilevel feedback queue",d:"H",pr:2,
p:`Simulate a multilevel feedback queue. <code>quanta[i]</code> is the time slice of level i (level 0 is the highest priority). <code>jobs</code> is a list of <code>(name, arrival, burst)</code>. A job enters level 0 at its arrival time. The CPU always runs the first job of the highest non-empty level, for up to that level's quantum (no preemption inside a slice). When the slice ends, first every job that has arrived by then (arrival ≤ now) joins level 0, in arrival order; then the job that ran either finishes (record its finish time) or, if unfinished, moves to the back of the next level down (the last level keeps it). If no job is ready, the clock jumps to the next arrival. Return a dict name → finish time.`,
sig:"mlfq(jobs, quanta)",st:R`def mlfq(jobs, quanta):
    pass`,
cons:["1 ≤ len(quanta) ≤ 5","0 ≤ len(jobs) ≤ 1000","Bursts and quanta are ≥ 1; names are unique"],
T:[["mlfq([('A', 0, 10), ('B', 0, 2), ('C', 3, 1)], [2, 4, 8])","{'B': 4, 'C': 5, 'A': 13}"],["mlfq([('A', 0, 3)], [1, 2])","{'A': 3}"],["mlfq([('A', 0, 5), ('B', 20, 1)], [2, 2])","{'A': 5, 'B': 21}"],["mlfq([('long', 0, 20), ('ed1', 1, 1), ('ed2', 6, 1)], [2, 4])","{'ed1': 3, 'ed2': 8, 'long': 22}"],["mlfq([], [4])","{}"]],
h:["One deque per level; admit arrivals after each slice."],
hz:["A multilevel feedback queue learns a job's type from its behaviour: jobs that use their whole slice are CPU-bound and sink to lower priority; short or newly arrived jobs run at the top, which keeps interactive work responsive.","Sort jobs by arrival and keep an index of the next arrival. Each step: pick the highest non-empty level; run the job for <code>min(quantum, remaining)</code>; advance the clock; admit arrivals up to the new clock into level 0; then finish or demote the job. When every level is empty, jump the clock to the next arrival and admit.","<code>queues = [deque() for _ in quanta]</code>, <code>left = {name: burst}</code>. Loop while jobs remain unadmitted or any queue is non-empty: find <code>lvl</code>; if none, set <code>t = jobs[i][1]</code> and admit; else pop, run, admit, and either record <code>finish[name] = t</code> or append to <code>queues[min(lvl + 1, len(quanta) - 1)]</code>."],
sol:R`from collections import deque

def mlfq(jobs, quanta):
    jobs = sorted(jobs, key=lambda j: j[1])
    queues = [deque() for _ in quanta]
    left = {name: burst for name, _, burst in jobs}
    t, i, finish = 0, 0, {}

    def admit():
        nonlocal i
        while i < len(jobs) and jobs[i][1] <= t:
            queues[0].append(jobs[i][0])
            i += 1

    admit()
    while i < len(jobs) or any(queues):
        lvl = next((k for k, q in enumerate(queues) if q), None)
        if lvl is None:
            t = jobs[i][1]
            admit()
            continue
        name = queues[lvl].popleft()
        run = min(quanta[lvl], left[name])
        t += run
        left[name] -= run
        admit()
        if left[name] == 0:
            finish[name] = t
        else:
            queues[min(lvl + 1, len(quanta) - 1)].append(name)
    return finish`,
why:`In the fourth test the long job sinks to the bottom level after its first slice, so the short "editor" jobs that arrive later run almost as soon as the current slice ends. Real MLFQs add a periodic priority boost so sunk jobs can't starve.`,
w:["Plain round robin with one quantum.","Several queues with growing quanta; demote jobs that use their whole slice.",["admit arrivals into level 0 after each slice","run the head of the highest non-empty level","finish or demote one level"],"Demoting before admitting new arrivals, so the demoted job can sit ahead of a new job in the same level."]});

// ---------- os.vm ----------
P({id:"xf8",tp:"sys",c:"os.vm",t:"Fix address translation and LRU replacement",d:"E",pr:1,kind:"bug",
p:`<code>translate(vaddr, page_size, table)</code> splits a virtual address into page number and offset and returns the physical address <code>frame × page_size + offset</code>, or <code>None</code> if the page isn't mapped. <code>lru_faults(refs, frames)</code> counts page faults with <code>frames</code> physical frames and least-recently-used replacement. The code has three bugs. Find and fix them.`,
sig:"translate(vaddr, page_size, table) / lru_faults(refs, frames)",
st:R`from collections import OrderedDict

def translate(vaddr, page_size, table):
    page, offset = divmod(vaddr, page_size)
    if page not in table:
        return None
    return table[page] + offset

def lru_faults(refs, frames):
    mem, faults = OrderedDict(), 0
    for p in refs:
        if p in mem:
            continue
        faults += 1
        if len(mem) == frames:
            mem.popitem()
        mem[p] = True
    return faults`,
T:[["translate(5000, 4096, {1: 7})","29576"],["translate(100, 4096, {0: 2})","8292"],["translate(9000, 4096, {0: 1, 1: 3})","None"],["lru_faults([1, 2, 1, 3, 1], 2)","3"],["lru_faults([1, 2, 3, 1], 2)","4"],["lru_faults([7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2], 3)","9"]],
h:["A frame number counts frames, not bytes.","A hit must refresh the page's recency.","Which end of the OrderedDict is least recently used?"],
hz:["Translation swaps the page number for a frame number and keeps the offset; the frame's start address is frame × page size. LRU evicts the page whose last use is oldest, so every hit must mark the page as just used.","Check the arithmetic in <code>translate</code>. In <code>lru_faults</code>, a hit currently does nothing to the order, and the eviction removes from the wrong end: new and refreshed pages go to the end, so the least recently used page is at the front.","Return <code>table[page] * page_size + offset</code>; on a hit call <code>mem.move_to_end(p)</code> before continuing; evict with <code>mem.popitem(last=False)</code>."],
sol:R`from collections import OrderedDict

def translate(vaddr, page_size, table):
    page, offset = divmod(vaddr, page_size)
    if page not in table:
        return None
    return table[page] * page_size + offset

def lru_faults(refs, frames):
    mem, faults = OrderedDict(), 0
    for p in refs:
        if p in mem:
            mem.move_to_end(p)
            continue
        faults += 1
        if len(mem) == frames:
            mem.popitem(last=False)
        mem[p] = True
    return faults`,
why:`Without the move on a hit the policy silently becomes FIFO; evicting from the wrong end throws out the page just loaded. Both bugs still "work" on many inputs, which is why page-replacement code needs tests that tell the policies apart.`,
w:["Add the offset to the frame number.","Frame × page size + offset; keep pages ordered by last use.",["multiply the frame by page_size","move_to_end on a hit","popitem(last=False) evicts the LRU page"],"Leaving out move_to_end: the counts match LRU on some strings and FIFO on others."]});

P({id:"nf11",tp:"sys",c:"os.vm",t:"A two-level page table with a TLB",d:"H",pr:2,
p:`Virtual addresses are 16 bits: bits 15–12 index the outer page table, bits 11–8 index an inner table, bits 7–0 are the offset (pages of 256 bytes). <code>directory</code> maps outer index → (dict inner index → frame). A TLB caches up to <code>tlb_size</code> translations from virtual page number (<code>addr &gt;&gt; 8</code>) to frame, with LRU replacement. For each address: on a TLB hit use the cached frame (and mark it recently used); on a miss walk the two levels; if either level is missing it's a page fault (record <code>"fault"</code>, nothing is cached); otherwise cache the translation (evicting the LRU entry if the TLB is over capacity). Return <code>(results, hits)</code>: the physical address or <code>"fault"</code> for each access, and the number of TLB hits.`,
sig:"walk(addrs, directory, tlb_size)",st:R`def walk(addrs, directory, tlb_size):
    pass`,
cons:["0 ≤ addr < 65536","1 ≤ tlb_size ≤ 64","0 ≤ len(addrs) ≤ 10⁴"],
T:[["walk([0x1234, 0x1250, 0x2000], {1: {2: 5}}, 4)","([1332, 1360, 'fault'], 1)"],["walk([0x0010, 0x0110, 0x0020], {0: {0: 3, 1: 4}}, 1)","([784, 1040, 800], 0)"],["walk([0x0010, 0x0110, 0x0020], {0: {0: 3, 1: 4}}, 2)","([784, 1040, 800], 1)"],["walk([0xF0FF, 0xF0FF, 0xF1FF], {15: {0: 0}}, 2)","([255, 255, 'fault'], 1)"],["walk([], {}, 4)","([], 0)"]],
h:["vpn = addr >> 8; outer = vpn >> 4; inner = vpn & 0xF."],
hz:["Multi-level page tables split the page number into indexes for successive tables, so unused regions need no inner table. The TLB caches finished translations so most accesses skip the walk; it is small, so it needs a replacement policy.","For each address compute the page number and offset. Check the TLB (an OrderedDict gives LRU order). On a miss, look up the outer index, then the inner index; a missing level is a fault. A successful walk inserts into the TLB and evicts the oldest entry when over capacity.","<code>tlb = OrderedDict()</code>. For each a: <code>vpn, off = a &gt;&gt; 8, a &amp; 0xFF</code>; if vpn in tlb: move_to_end, hits += 1; else <code>frame = directory.get(vpn &gt;&gt; 4, {}).get(vpn &amp; 0xF)</code>, append \"fault\" and continue if None, else cache and evict with <code>popitem(last=False)</code> if too big. Append <code>frame * 256 + off</code>."],
sol:R`from collections import OrderedDict

def walk(addrs, directory, tlb_size):
    tlb, hits, out = OrderedDict(), 0, []
    for a in addrs:
        vpn, off = a >> 8, a & 0xFF
        if vpn in tlb:
            tlb.move_to_end(vpn)
            hits += 1
            frame = tlb[vpn]
        else:
            frame = directory.get(vpn >> 4, {}).get(vpn & 0xF)
            if frame is None:
                out.append("fault")
                continue
            tlb[vpn] = frame
            if len(tlb) > tlb_size:
                tlb.popitem(last=False)
        out.append(frame * 256 + off)
    return out, hits`,
why:`Tests 2 and 3 differ only in TLB size: with one entry, alternating pages evict each other and every access walks the table; with two, the third access hits. That's why TLB reach (entries × page size) matters, and why huge pages help programs with large working sets.`,
w:["Walk the page table on every access.","Check a small LRU cache of translations first; walk two levels only on a miss.",["split vpn into outer and inner indexes","hit → move_to_end and count","miss → walk; missing level = fault","cache and evict LRU"],"Caching a translation for a faulting page, so later accesses 'hit' a frame that doesn't exist."]});

// ---------- os.stackheap ----------
P({id:"xf9",tp:"sys",c:"os.stackheap",t:"A call stack and a heap allocator (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>CallStack(limit)</code> models a thread's stack: <code>call(name, local_vars)</code> pushes a frame holding a copy of the locals, raising <code>RecursionError</code> if <code>limit</code> frames are already on the stack; <code>ret()</code> pops the top frame and returns its name; <code>peak</code> records the deepest the stack ever got. <code>Heap()</code> is a bump allocator with a free list: <code>alloc(n)</code> reuses the most recently freed block of exactly n bytes if there is one, otherwise returns the current top and moves it up by n; <code>release(addr, n)</code> puts a block on the free list. Fill the blanks.`,
sig:"CallStack(limit).call(name, local_vars) / ret(); Heap().alloc(n) / release(addr, n)",
st:R`class CallStack:
    def __init__(self, limit):
        self.frames = []
        self.limit = limit
        self.peak = 0

    def call(self, name, local_vars):
        if len(self.frames) ___ self.limit:
            raise RecursionError("stack overflow")
        self.frames.append((name, dict(local_vars)))
        self.peak = ___(self.peak, len(self.frames))

    def ret(self):
        name, _ = self.frames.___()
        return name

class Heap:
    def __init__(self):
        self.top = 0
        self.free = {}

    def alloc(self, n):
        if self.free.get(n):
            return self.free[n].pop()
        addr = self.top
        self.top ___ n
        return addr

    def release(self, addr, n):
        self.free.setdefault(n, []).___(addr)`,
setup:R`def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "no error"`,
T:[["(lambda s: (s.call('main', {}), s.call('f', {'x': 1}), s.ret(), s.call('g', {}), s.peak, [n for n, _ in s.frames]))(CallStack(10))[4:]","(2, ['main', 'g'])"],["(lambda s: (s.call('a', {}), s.call('b', {}), err(lambda: s.call('c', {}))))(CallStack(2))[2]","'RecursionError'"],["(lambda s: (s.call('a', {}), s.ret()))(CallStack(1))[1]","'a'"],["(lambda h: [h.alloc(16), h.alloc(8), h.alloc(16)])(Heap())","[0, 16, 24]"],["(lambda h: (h.alloc(16), h.alloc(8), h.release(0, 16), h.alloc(16), h.alloc(8)))(Heap())[3:]","(0, 24)"],["(lambda h: (h.alloc(4), h.top))(Heap())","(0, 4)"]],
h:["Overflow when the stack is already full.","Track the maximum depth.","Moving the top is just an addition."],
hz:["A stack grows and shrinks at one end (LIFO) and has a fixed limit; going past it is a stack overflow. A heap allocator hands out addresses from a region and must remember freed blocks to reuse them.","<code>call</code> refuses once the number of frames has reached the limit, and updates the peak with the larger of old peak and current depth. <code>ret</code> removes the top frame. <code>alloc</code> moves the top up by the block size; <code>release</code> adds the address to the list for that size.","Blanks: <code>&gt;=</code>, <code>max</code>, <code>pop</code>, <code>+=</code>, <code>append</code>."],
sol:R`class CallStack:
    def __init__(self, limit):
        self.frames = []
        self.limit = limit
        self.peak = 0

    def call(self, name, local_vars):
        if len(self.frames) >= self.limit:
            raise RecursionError("stack overflow")
        self.frames.append((name, dict(local_vars)))
        self.peak = max(self.peak, len(self.frames))

    def ret(self):
        name, _ = self.frames.pop()
        return name

class Heap:
    def __init__(self):
        self.top = 0
        self.free = {}

    def alloc(self, n):
        if self.free.get(n):
            return self.free[n].pop()
        addr = self.top
        self.top += n
        return addr

    def release(self, addr, n):
        self.free.setdefault(n, []).append(addr)`,
why:`The stack's whole bookkeeping is one counter, which is why it's fast and why it has a hard limit. The heap needs a policy for reusing freed space; this one only reuses exact sizes, so mismatched sizes leave holes: fragmentation.`,
w:["Grow the stack without a limit.","LIFO frames with a depth limit; a bump pointer plus a per-size free list.",["len(frames) >= limit → overflow","peak = max(peak, depth)","pop on return","top += n; append freed address"],"Checking > limit, which lets the stack hold one frame too many."]});

P({id:"nf12",tp:"sys",c:"os.stackheap",t:"Reference counting and the cycle it can't free",d:"M",pr:1,
p:`Simulate heap objects managed by reference counting (as CPython does). Ops: <code>("new", x)</code> creates object x with count 1 (one stack variable refers to it); <code>("link", a, b)</code> stores a reference to b inside a (b's count + 1); <code>("drop", x)</code> removes one reference to x. When a count reaches 0 the object is freed and every reference it held is dropped too (in the order they were linked), which may free more objects. Return <code>(freed, live)</code>: the objects in the order they were freed, and the sorted names still alive.`,
sig:"refcount(ops)",st:R`def refcount(ops):
    pass`,
cons:["0 ≤ len(ops) ≤ 1000","Ops only name objects that exist and are alive"],
T:[["refcount([('new', 'a'), ('new', 'b'), ('link', 'a', 'b'), ('drop', 'b'), ('drop', 'a')])","(['a', 'b'], [])"],["refcount([('new', 'a'), ('new', 'b'), ('link', 'a', 'b'), ('link', 'b', 'a'), ('drop', 'a'), ('drop', 'b')])","([], ['a', 'b'])"],["refcount([('new', 'x'), ('drop', 'x')])","(['x'], [])"],["refcount([('new', 'r'), ('new', 'c1'), ('new', 'c2'), ('link', 'r', 'c1'), ('link', 'r', 'c2'), ('drop', 'c1'), ('drop', 'c2'), ('drop', 'r')])","(['r', 'c1', 'c2'], [])"],["refcount([('new', 'a'), ('new', 'b'), ('link', 'a', 'b'), ('drop', 'a')])","(['a'], ['b'])"]],
h:["Write a recursive release(x)."],
hz:["Reference counting frees an object the moment nothing refers to it. Freeing an object removes the references it held, so frees cascade. Objects that refer to each other in a cycle keep each other's counts above zero, so they are never freed (CPython adds a cycle collector for that).","Keep a count per object and the list of objects each one refers to. A drop decrements; at zero, record the object as freed, forget it, and drop each of its children in link order, recursively.","<code>rc = {}</code>, <code>refs = {}</code>, <code>freed = []</code>. <code>release(x)</code>: <code>rc[x] -= 1</code>; if 0, append x, delete <code>rc[x]</code>, and call release on each child popped from <code>refs</code>. Handle new/link/drop, then return <code>(freed, sorted(rc))</code>."],
sol:R`def refcount(ops):
    rc, refs, freed = {}, {}, []

    def release(x):
        rc[x] -= 1
        if rc[x] == 0:
            freed.append(x)
            del rc[x]
            for child in refs.pop(x, []):
                release(child)

    for op in ops:
        if op[0] == "new":
            rc[op[1]] = 1
            refs[op[1]] = []
        elif op[0] == "link":
            refs[op[1]].append(op[2])
            rc[op[2]] += 1
        else:
            release(op[1])
    return freed, sorted(rc)`,
why:`The second test is the classic leak: a and b point at each other, so after both names are dropped their counts are still 1. That's why CPython runs a separate cycle-detecting garbage collector, and why weak references exist.`,
w:["Free an object when its own drop is called.","Count references; free at zero and cascade into what it referenced.",["new → count 1","link a→b → b's count + 1","count 0 → free, then release children"],"Forgetting the cascade, so children of a freed object are never released."]});

// ---------- os.syscalls ----------
P({id:"xf10",tp:"sys",c:"os.syscalls",t:"Fix the buffered writer",d:"E",pr:1,kind:"bug",
p:`<code>Writer(cap)</code> buffers text in user space so it makes fewer <code>write</code> system calls. <code>write(s)</code>: if <code>s</code> doesn't fit in the space left (buffered size + len(s) &gt; cap), flush first; then a chunk larger than <code>cap</code> is written directly (one syscall), otherwise it's buffered. A flush writes everything buffered as one syscall (only if something is buffered) and empties the buffer. <code>close()</code> flushes. <code>disk</code> holds what has reached the "kernel"; <code>syscalls</code> counts write calls. The code has three bugs. Find and fix them.`,
sig:"Writer(cap).write(s) / close()",
st:R`class Writer:
    def __init__(self, cap):
        self.cap = cap
        self.buf = []
        self.size = 0
        self.syscalls = 0
        self.disk = ""

    def _flush(self):
        if self.size:
            self.disk += "".join(self.buf)
            self.syscalls += 1
            self.size = 0

    def write(self, s):
        if self.size + len(s) >= self.cap:
            self._flush()
        if len(s) > self.cap:
            self.disk += s
            self.syscalls += 1
        else:
            self.buf.append(s)
            self.size += len(s)

    def close(self):
        self.buf = []`,
T:[["(lambda w: (w.write('abc'), w.write('abc'), w.write('abc'), w.close(), w.disk, w.syscalls)[4:])(Writer(10))","('abcabcabc', 1)"],["(lambda w: (w.write('abc'), w.write('abc'), w.close(), w.syscalls)[3])(Writer(6))","1"],["(lambda w: (w.write('ab'), w.write('abcdef'), w.close(), w.disk, w.syscalls)[3:])(Writer(4))","('ababcdef', 2)"],["(lambda w: (w.write('xyz'), w.write('xyz'), w.close(), w.disk, w.syscalls)[3:])(Writer(4))","('xyzxyz', 2)"],["(lambda w: (w.close(), w.syscalls)[1])(Writer(8))","0"]],
h:["After a flush, is the buffer really empty?","A chunk that exactly fills the buffer still fits.","Closing must not lose data."],
hz:["User-space buffering collects small writes and hands them to the kernel in one system call when the buffer would overflow or the file is closed. Every byte must reach the disk exactly once and in order.","Check that a flush empties both the list and the size. Check the fit test: \"doesn't fit\" means strictly more than the capacity. Check that <code>close</code> pushes out what is still buffered.","In <code>_flush</code> also set <code>self.buf = []</code>; use <code>&gt;</code> in <code>write</code>; make <code>close</code> call <code>self._flush()</code>."],
sol:R`class Writer:
    def __init__(self, cap):
        self.cap = cap
        self.buf = []
        self.size = 0
        self.syscalls = 0
        self.disk = ""

    def _flush(self):
        if self.size:
            self.disk += "".join(self.buf)
            self.syscalls += 1
            self.buf, self.size = [], 0

    def write(self, s):
        if self.size + len(s) > self.cap:
            self._flush()
        if len(s) > self.cap:
            self.disk += s
            self.syscalls += 1
        else:
            self.buf.append(s)
            self.size += len(s)

    def close(self):
        self._flush()`,
why:`This is what C's stdio and Python's BufferedWriter do. It's also why output can vanish when a program crashes or calls os._exit: whatever was still in the user-space buffer never reached the kernel.`,
w:["Make one write syscall per call to write().","Buffer in user space; flush when full and on close.",["flush empties buf and size","> cap means it doesn't fit","close() flushes"],"Discarding the buffer in close, which loses the tail of every file."]});

P({id:"nf13",tp:"sys",c:"os.syscalls",t:"File descriptors and errno",d:"M",pr:1,
p:`Simulate a process's file-descriptor table. <code>files</code> maps paths to their contents. File descriptors 0, 1 and 2 are already taken (stdin, stdout, stderr). Calls: <code>("open", path)</code> returns the <b>lowest free</b> descriptor ≥ 3 with its own offset at 0, or <code>-2</code> (ENOENT) if the path doesn't exist; <code>("read", fd, n)</code> returns the next up to n characters from that descriptor's offset and moves the offset (an empty string at end of file), or <code>-9</code> (EBADF) if fd isn't open; <code>("close", fd)</code> returns 0, or -9 if fd isn't open. Return the list of results.`,
sig:"run_calls(files, calls)",st:R`def run_calls(files, calls):
    pass`,
cons:["0 ≤ len(calls) ≤ 10⁴","Reads only target descriptors ≥ 3 or bad ones"],
T:[["run_calls({'a': 'hello'}, [('open', 'a'), ('read', 3, 2), ('read', 3, 10), ('read', 3, 1)])","[3, 'he', 'llo', '']"],["run_calls({'a': 'x'}, [('open', 'nope'), ('read', 3, 1), ('close', 3)])","[-2, -9, -9]"],["run_calls({'a': 'ab', 'b': 'cd'}, [('open', 'a'), ('open', 'b'), ('close', 3), ('open', 'b'), ('read', 3, 1), ('read', 4, 1)])","[3, 4, 0, 3, 'c', 'c']"],["run_calls({'a': 'abc'}, [('open', 'a'), ('open', 'a'), ('read', 3, 2), ('read', 4, 1)])","[3, 4, 'ab', 'a']"],["run_calls({}, [])","[]"]],
h:["Each open descriptor stores (path, offset)."],
hz:["The kernel names open files with small integers and always picks the lowest free number. Each descriptor has its own read position, so opening the same file twice gives two independent offsets. Failures are reported as negative error numbers (errno).","Keep a dict fd → [path, offset]. For open, check the path exists, then find the smallest integer from 3 up that isn't a key. For read, slice the content from the offset and advance it by the length actually read. Close deletes the entry; unknown descriptors give EBADF.","For each call: open → <code>-2</code> if missing, else <code>fd = 3</code>, while fd in table: fd += 1, store <code>[path, 0]</code>, append fd. read → <code>-9</code> if fd not in table, else <code>chunk = files[path][off:off + n]</code>, add <code>len(chunk)</code> to the offset, append chunk. close → pop and 0, or -9."],
sol:R`def run_calls(files, calls):
    table, out = {}, []
    for call in calls:
        if call[0] == "open":
            if call[1] not in files:
                out.append(-2)
                continue
            fd = 3
            while fd in table:
                fd += 1
            table[fd] = [call[1], 0]
            out.append(fd)
        elif call[0] == "read":
            fd, n = call[1], call[2]
            if fd not in table:
                out.append(-9)
                continue
            path, off = table[fd]
            chunk = files[path][off:off + n]
            table[fd][1] += len(chunk)
            out.append(chunk)
        else:
            out.append(0 if table.pop(call[1], None) is not None else -9)
    return out`,
why:`"Lowest free descriptor" is a guaranteed POSIX rule (it's how shells redirect output: close 1, then open a file and it becomes stdout). Separate offsets per open explain why two processes reading one file don't disturb each other, while a forked child shares its parent's offset.`,
w:["Number descriptors with a counter that only goes up.","A table fd → (path, offset), lowest free fd on open, errno codes on failure.",["lowest free fd ≥ 3","per-descriptor offset","-2 for a missing path, -9 for a bad fd"],"Reusing a single offset per path, so two opens of one file interfere."]});

P({id:"nf14",tp:"sys",c:"os.syscalls",t:"How many read() calls does a buffered reader make?",d:"H",pr:2,
p:`A buffered reader with a buffer of <code>B</code> bytes serves a program's read requests from a file of <code>file_size</code> bytes. For each request of n bytes: first take as much as possible from the buffer. If more is still needed (r bytes): when r ≥ B, make one <code>read</code> system call straight into the caller's memory for r bytes; otherwise make one system call to refill the buffer with up to B bytes and take what's needed from it. A system call never returns more than what's left in the file (at end of file it returns 0 bytes, but still counts as a call). Return <code>(syscalls, got)</code>: the number of system calls and the list of bytes each request actually received.`,
sig:"buffered_reads(file_size, requests, B)",st:R`def buffered_reads(file_size, requests, B):
    pass`,
cons:["0 ≤ file_size ≤ 10⁹","1 ≤ B ≤ 10⁶","0 ≤ len(requests) ≤ 10⁴; each request ≥ 1"],
T:[["buffered_reads(10000, [100] * 5, 4096)","(1, [100, 100, 100, 100, 100])"],["buffered_reads(10, [4, 4, 4, 4], 8)","(3, [4, 4, 2, 0])"],["buffered_reads(100000, [50000], 4096)","(1, [50000])"],["buffered_reads(9000, [10, 5000, 10], 4096)","(2, [10, 5000, 10])"],["buffered_reads(0, [5], 4)","(1, [0])"],["buffered_reads(20000, [1] * 4097, 4096)","(2, [1] * 4097)"]],
h:["Track the kernel's file offset and the bytes left in the buffer."],
hz:["Buffering trades memory for fewer system calls: small requests are served from a buffer that is refilled with one large read, while large requests bypass the buffer to avoid a pointless copy. A read at end of file returns 0, and the program only learns it's at the end by making that call.","State: <code>pos</code> (how far into the file the kernel has read) and <code>avail</code> (bytes in the buffer). For each request, serve from <code>avail</code> first; if more is needed, choose direct read or refill depending on whether the remainder is at least B; any call reads <code>min(size, file_size - pos)</code> bytes.","For each n: <code>take = min(n, avail)</code>; <code>avail -= take</code>; <code>r = n - take</code>; if r > 0: count a call; if <code>r &gt;= B</code>: <code>k = min(r, file_size - pos)</code>, <code>pos += k</code>, take += k; else <code>k = min(B, file_size - pos)</code>, <code>pos += k</code>, <code>avail += k</code>, <code>t2 = min(r, avail)</code>, avail -= t2, take += t2. Append take."],
sol:R`def buffered_reads(file_size, requests, B):
    pos = avail = calls = 0
    got = []
    for n in requests:
        take = min(n, avail)
        avail -= take
        r = n - take
        if r > 0:
            calls += 1
            if r >= B:
                k = min(r, file_size - pos)
                pos += k
                take += k
            else:
                k = min(B, file_size - pos)
                pos += k
                avail += k
                t2 = min(r, avail)
                avail -= t2
                take += t2
        got.append(take)
    return calls, got`,
why:`Reading a file one byte at a time costs one system call per 4,096 bytes instead of one per byte (last test), which is the difference between seconds and minutes. Large reads skipping the buffer is the same trick Python's BufferedReader and C's stdio use.`,
w:["One system call per request.","Serve from the buffer; refill with one big call; go direct for big requests.",["take from avail first","remainder ≥ B → direct read","otherwise refill up to B, then take","EOF read returns 0 but counts"],"Refilling only by the missing amount instead of a whole buffer, which brings back one syscall per request."]});

// ---------- os.fs ----------
P({id:"xf11",tp:"sys",c:"os.fs",t:"Inodes, hard links and symlinks (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`A tiny file system with one directory. <code>dir</code> maps a name either to an inode number (a regular file) or to a string (a symbolic link holding a target name). <code>create(name, text)</code> makes a new inode (numbers start at 2) with link count 1. <code>link(old, new)</code> makes a <b>hard link</b>: another name for the same inode. <code>symlink(target, name)</code> stores the target's name. <code>unlink(name)</code> removes a name; for a regular file the inode's link count drops, and at 0 its data is freed. <code>read(name)</code> follows a symlink (raising <code>FileNotFoundError</code> if its target is gone) and returns the data. <code>stat(name)</code> returns <code>(inode, link_count)</code>. Fill the blanks.`,
sig:"FS() with create, link, symlink, unlink, read, stat",
st:R`class FS:
    def __init__(self):
        self.dir = {}
        self.nlink = {}
        self.data = {}
        self.next_ino = 2

    def create(self, name, text):
        ino = self.next_ino
        self.next_ino += 1
        self.dir[name] = ino
        self.nlink[ino] = 1
        self.data[ino] = text

    def link(self, old, new):
        ino = self.dir[___]
        self.dir[new] = ino
        self.nlink[ino] ___ 1

    def symlink(self, target, name):
        self.dir[name] = target

    def unlink(self, name):
        v = self.dir.pop(name)
        if isinstance(v, str):
            return
        self.nlink[v] -= 1
        if self.nlink[v] == ___:
            del self.nlink[v]
            del self.data[v]

    def read(self, name):
        v = self.dir[name]
        if isinstance(v, ___):
            if v not in self.dir:
                raise ___(v)
            v = self.dir[v]
        return self.data[v]

    def stat(self, name):
        ino = self.dir[name]
        return ino, self.nlink[ino]`,
setup:R`def err(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "no error"`,
T:[["(lambda f: (f.create('a', 'hi'), f.link('a', 'b'), f.stat('b')))(FS())[2]","(2, 2)"],["(lambda f: (f.create('a', 'hi'), f.link('a', 'b'), f.unlink('a'), f.read('b')))(FS())[3]","'hi'"],["(lambda f: (f.create('a', 'hi'), f.unlink('a'), f.data))(FS())[2]","{}"],["(lambda f: (f.create('a', 'hi'), f.symlink('a', 's'), f.read('s')))(FS())[2]","'hi'"],["(lambda f: (f.create('a', 'hi'), f.symlink('a', 's'), f.unlink('a'), err(lambda: f.read('s'))))(FS())[3]","'FileNotFoundError'"],["(lambda f: (f.create('a', 'x'), f.symlink('a', 's'), f.unlink('s'), f.stat('a')))(FS())[3]","(2, 1)"]],
h:["A hard link copies the inode number of the existing name.","Data is freed when no names remain.","Symlinks are stored as strings."],
hz:["Names live in directories; data and metadata live in inodes. A hard link is a second name for the same inode and raises its link count. A symbolic link is just a stored path: it doesn't count as a link, and it breaks if the target name disappears.","<code>link</code> looks up the existing name's inode and increments its count. <code>unlink</code> frees the inode when its count reaches zero. <code>read</code> recognises a symlink by its type, and a missing target is the standard missing-file error.","Blanks: <code>old</code>, <code>+=</code>, <code>0</code>, <code>str</code>, <code>FileNotFoundError</code>."],
sol:R`class FS:
    def __init__(self):
        self.dir = {}
        self.nlink = {}
        self.data = {}
        self.next_ino = 2

    def create(self, name, text):
        ino = self.next_ino
        self.next_ino += 1
        self.dir[name] = ino
        self.nlink[ino] = 1
        self.data[ino] = text

    def link(self, old, new):
        ino = self.dir[old]
        self.dir[new] = ino
        self.nlink[ino] += 1

    def symlink(self, target, name):
        self.dir[name] = target

    def unlink(self, name):
        v = self.dir.pop(name)
        if isinstance(v, str):
            return
        self.nlink[v] -= 1
        if self.nlink[v] == 0:
            del self.nlink[v]
            del self.data[v]

    def read(self, name):
        v = self.dir[name]
        if isinstance(v, str):
            if v not in self.dir:
                raise FileNotFoundError(v)
            v = self.dir[v]
        return self.data[v]

    def stat(self, name):
        ino = self.dir[name]
        return ino, self.nlink[ino]`,
why:`Deleting a file only removes a name; the data goes when the last name (and, in a real kernel, the last open descriptor) is gone. Hard links survive the original name's removal; symlinks don't.`,
w:["Store the data under each name.","Names → inodes with link counts; symlinks as stored paths.",["link copies the inode number and adds 1","free the inode at 0 links","read follows a str entry, failing if the target is gone"],"Treating a symlink as a hard link, so removing the target leaves the symlink still working."]});

P({id:"nf15",tp:"sys",c:"os.fs",t:"Read Unix permission bits",d:"E",pr:1,
p:`Unix permissions are 9 bits: read, write, execute for the owner, the group and others, usually written in octal (<code>0o640</code>). Write <code>perm_string(mode)</code> returning the familiar form like <code>"rw-r-----"</code>, and <code>allowed(mode, who, action)</code> returning <code>True</code> or <code>False</code>, where who is <code>"owner"</code>, <code>"group"</code> or <code>"other"</code> and action is <code>"r"</code>, <code>"w"</code> or <code>"x"</code>.`,
sig:"perm_string(mode) / allowed(mode, who, action)",st:R`def perm_string(mode):
    pass

def allowed(mode, who, action):
    pass`,
cons:["0 ≤ mode ≤ 0o777"],
T:[["perm_string(0o640)","'rw-r-----'"],["perm_string(0o755)","'rwxr-xr-x'"],["perm_string(0)","'---------'"],["[allowed(0o640, 'group', 'r'), allowed(0o640, 'group', 'w'), allowed(0o640, 'other', 'r')]","[True, False, False]"],["allowed(0o711, 'other', 'x')","True"]],
h:["Each octal digit is three bits: r = 4, w = 2, x = 1."],
hz:["Each of the three octal digits holds rwx for one class of user: the owner (highest digit), the group, then others. Within a digit, read is 4, write 2 and execute 1.","Pick the right three bits by shifting the mode right by 6, 3 or 0 and masking with 7. A bit is set when ANDing with 4, 2 or 1 is non-zero.","<code>perm_string</code>: for shift in (6, 3, 0), take <code>(mode &gt;&gt; shift) &amp; 7</code> and add \"r\"/\"w\"/\"x\" or \"-\" for bits 4, 2, 1. <code>allowed</code>: shift by <code>{\"owner\": 6, \"group\": 3, \"other\": 0}[who]</code> and test the bit <code>{\"r\": 4, \"w\": 2, \"x\": 1}[action]</code>."],
sol:R`def perm_string(mode):
    out = ""
    for shift in (6, 3, 0):
        bits = (mode >> shift) & 7
        out += ("r" if bits & 4 else "-") + ("w" if bits & 2 else "-") + ("x" if bits & 1 else "-")
    return out

def allowed(mode, who, action):
    shift = {"owner": 6, "group": 3, "other": 0}[who]
    bit = {"r": 4, "w": 2, "x": 1}[action]
    return bool((mode >> shift) & bit)`,
why:`<code>chmod 640</code>, <code>chmod 755</code> and <code>ls -l</code> output are everyday interview and on-call material. (For directories, x means "may enter", and r means "may list the names".)`,
w:["Memorise the strings for a few common modes.","Three octal digits, each three bits.",["shift by 6, 3, 0 and mask with 7","4 = r, 2 = w, 1 = x"],"Reading the digits in the wrong order (others first)."]});

P({id:"nf16",tp:"sys",c:"os.fs",t:"Crash recovery from a journal",d:"H",pr:2,
p:`A journaling file system logs each change before applying it. After a crash, recovery replays the journal onto the disk. <code>disk</code> maps block number → contents. <code>journal</code> is a list of text records: <code>"B tx"</code> (begin transaction tx), <code>"W tx block data"</code> (tx writes data to block), <code>"C tx"</code> (commit), <code>"A tx"</code> (abort). A transaction's writes are applied only when its commit record is reached, in the order they were logged; aborted and never-committed transactions change nothing. The crash may have torn the last record: any record with the wrong number of fields (or an unknown type) and everything after it are ignored. Return <code>(new_disk, lost)</code>, where <code>lost</code> is the sorted list of transactions that began but were neither committed nor aborted. Don't modify the input dict.`,
sig:"recover(disk, journal)",st:R`def recover(disk, journal):
    pass`,
cons:["0 ≤ len(journal) ≤ 10⁴","Transaction ids and block numbers are integers in decimal; data has no spaces"],
T:[["recover({1: 'old'}, ['B 1', 'W 1 1 new', 'C 1'])","({1: 'new'}, [])"],["recover({1: 'a', 2: 'b'}, ['B 1', 'B 2', 'W 1 1 x', 'W 2 2 y', 'C 2', 'W 1 2 z'])","({1: 'a', 2: 'y'}, [1])"],["recover({}, ['B 1', 'W 1 5 p', 'A 1', 'B 2', 'W 2 5 q', 'C 2'])","({5: 'q'}, [])"],["recover({3: 'keep'}, ['B 7', 'W 7 3 lost', 'C'])","({3: 'keep'}, [7])"],["recover({}, ['B 1', 'W 1 1 a', 'W 1 1 b', 'C 1', 'B 2', 'W 2'])","({1: 'b'}, [2])"],["recover({9: 'z'}, [])","({9: 'z'}, [])"]],
h:["Hold each transaction's writes until its commit record."],
hz:["Write-ahead logging makes multi-block updates atomic: a transaction counts only once its commit record is safely in the log. Recovery redoes committed transactions and ignores everything else, including a half-written final record.","Parse each record by splitting on spaces and check the expected field count for its type (B, C, A: 2 fields; W: 4). Buffer writes per transaction; apply them on commit, drop them on abort. Stop at the first malformed record. Whatever is still buffered at the end began but never finished.","<code>new = dict(disk)</code>, <code>pending = {}</code>. For each record: split; validate (else break); B → <code>pending[tx] = []</code>; W → append <code>(int(block), data)</code>; C → apply <code>pending.pop(tx)</code> in order; A → <code>pending.pop(tx)</code>. Return <code>(new, sorted(pending))</code>."],
sol:R`def recover(disk, journal):
    new = dict(disk)
    pending = {}
    need = {"B": 2, "C": 2, "A": 2, "W": 4}
    for rec in journal:
        f = rec.split()
        if not f or f[0] not in need or len(f) != need[f[0]]:
            break
        tx = int(f[1])
        if f[0] == "B":
            pending[tx] = []
        elif f[0] == "W":
            pending[tx].append((int(f[2]), f[3]))
        elif f[0] == "C":
            for block, data in pending.pop(tx):
                new[block] = data
        else:
            pending.pop(tx)
    return new, sorted(pending)`,
why:`In the second test transaction 1 wrote block 1 but never committed, so block 1 keeps its old value even though the write is in the log: all or nothing. ext4, NTFS and every database's write-ahead log recover this way, which is why a crash leaves them consistent instead of half-updated.`,
w:["Apply each write as you read it.","Buffer per transaction; apply on commit; stop at a torn record.",["validate the field count per record type","W → buffer","C → apply in order; A → discard","leftover transactions are lost"],"Applying writes before the commit record, so a crash mid-transaction leaves half of it on disk."]});

// ---------- hints for the existing problems ----------
PX("sy9",{cons:["0 ≤ len(procs) ≤ 10⁵","procs is sorted by arrival; bursts ≥ 1"],hz:[
"First-come, first-served runs each process to completion in arrival order. Waiting time = start time − arrival time. If the CPU becomes free before the next process arrives, it sits idle until then.",
"Keep a clock of when the CPU is next free. A process starts at the later of the clock and its own arrival; after it runs, the clock moves to start + burst.",
"For each <code>(name, arrival, burst)</code>: <code>start = max(clock, arrival)</code>; <code>wait[name] = start - arrival</code>; <code>clock = start + burst</code>. Return wait."]});
PX("sy10",{cons:["0 ≤ number of processes ≤ 10⁴","1 ≤ q ≤ 1000; bursts ≥ 1"],hz:[
"Round robin gives each process at most one quantum, then moves it to the back of the queue if it isn't finished. All arrive at time 0, in the dict's order.",
"Use a FIFO queue of (name, remaining time). Each turn runs <code>min(q, remaining)</code> and advances the clock by that much; an unfinished process goes back with less remaining, a finished one records the clock as its finish time.",
"<code>queue = deque(bursts.items())</code>. While it isn't empty: pop <code>(name, left)</code>, <code>run = min(q, left)</code>, <code>t += run</code>; if <code>left - run</code> append it back, else <code>done[name] = t</code>."]});
PX("sy11",{cons:["0 ≤ len(procs) ≤ 10⁵","Names are unique"],hz:[
"Non-preemptive shortest job first: whenever the CPU is free, it picks the shortest job among those that have arrived and runs it to completion. A heap gives the shortest quickly.",
"Sort by arrival. Keep pushing every process whose arrival ≤ now onto a heap keyed by (burst, arrival, name), which encodes the tie rules. If the heap is empty, jump the clock to the next arrival; otherwise pop, record the name and add its burst to the clock.",
"Loop while processes remain to push or the heap isn't empty: push arrived processes; if the heap is empty set <code>t = procs[i][1]</code> and continue; else pop <code>(burst, arr, name)</code>, append name, <code>t += burst</code>. Return the order."]});
PX("sy12",{cons:["page_size is a power of two","0 ≤ addr < 2⁴⁸"],hz:[
"A virtual address is a page number and an offset within the page. Translation replaces the page number by the frame number from the page table and keeps the offset.",
"<code>divmod(addr, page_size)</code> gives both parts at once. If the page has no entry, that's a page fault; otherwise the physical address is the frame's start (frame × page size) plus the offset.",
"<code>page, offset = divmod(addr, page_size)</code>; return <code>\"page fault\"</code> if page not in table, else <code>table[page] * page_size + offset</code>."]});
PX("sy13",{cons:["0 ≤ len(refs) ≤ 10⁵","1 ≤ frames ≤ 1000"],hz:[
"Least recently used replacement evicts the page whose last use is furthest in the past. Every access, hit or miss, makes that page the most recently used.",
"An OrderedDict keeps pages in order of last use: move a page to the end on a hit, insert new pages at the end, and evict from the front when memory is full. Count only misses.",
"For each p: if in mem, <code>mem.move_to_end(p)</code> and continue; else faults += 1, evict with <code>mem.popitem(last=False)</code> if <code>len(mem) == frames</code>, then <code>mem[p] = True</code>. Return faults."]});
PX("sy14",{cons:["0 ≤ len(refs) ≤ 10⁵","1 ≤ frames ≤ 1000"],hz:[
"FIFO replacement evicts the page that was loaded earliest, no matter how recently it was used. Belady's anomaly: with FIFO, more frames can sometimes cause more faults.",
"Track the resident pages in a set (for fast hit checks) and their load order in a queue. A hit changes nothing; a miss counts a fault, evicts the oldest page if memory is full, and adds the new one at the back.",
"For each p: if p in mem, continue; faults += 1; if <code>len(mem) == frames</code>, remove <code>order.popleft()</code> from mem; add p to mem and append it to order. Return faults (and compare 3 vs 4 frames on the classic string)."]});
PX("sy15",{cons:["0 ≤ len(trace) ≤ 10⁵"],hz:[
"Each call pushes a frame and each return pops one; the stack's depth at any moment is calls minus returns so far. Returning with no frame on the stack is invalid.",
"Walk the trace keeping the current depth and the maximum seen. If the depth ever drops below zero, the trace is broken.",
"<code>depth += 1</code> for \"call\", <code>-= 1</code> for \"ret\"; if depth &lt; 0 return -1; <code>best = max(best, depth)</code>. Return best."]});
PX("sy16",{cons:["1 ≤ size ≤ 10⁶","0 ≤ len(ops) ≤ 2000","free is only called on addresses returned by alloc"],hz:[
"A first-fit allocator scans free space from the lowest address and uses the first gap big enough. Freeing a block makes its space available again; gaps form between used blocks (fragmentation).",
"Store used blocks as start → length. To allocate, walk the used blocks in address order, tracking where the previous block ended: a gap between that end and the next start that fits the request wins. If none fits, check the space after the last block, up to size.",
"For alloc n: <code>pos = 0</code>; for start in sorted(used): if <code>start - pos &gt;= n</code> take pos and stop; else <code>pos = start + used[start]</code>. If nothing was taken and <code>size - pos &gt;= n</code>, take pos. Record <code>used[addr] = n</code> and append the address (or -1). For free, <code>used.pop(addr, None)</code>."]});
PX("sy17",{cons:["0 ≤ len(lines) ≤ 10⁵"],hz:[
"strace prints one system call per line in the form <code>name(arguments) = result</code>. Lines without a parenthesis (like the exit message) are not calls.",
"The call name is everything before the first <code>(</code>. Count names with a Counter, then sort by count descending and name ascending for ties.",
"<code>Counter(line.split(\"(\", 1)[0].strip() for line in lines if \"(\" in line)</code>, then <code>sorted(c.items(), key=lambda kv: (-kv[1], kv[0]))</code>."]});
PX("zs5",{cons:["0 ≤ len(sizes) ≤ 10⁵","0 ≤ B ≤ 10⁶; chunk sizes ≥ 1"],hz:[
"Each system call has a fixed cost, so buffering collects small writes in user space and writes them with one call. Unbuffered (B = 0) means one call per write.",
"Keep the number of bytes currently buffered. Before adding a chunk, if it would overflow a non-empty buffer, flush (one call). A chunk bigger than the whole buffer is written directly (one call); otherwise it's added. Flush once more at the end if anything remains.",
"If B == 0 return len(sizes). For each n: if <code>buf + n &gt; B and buf</code>, calls += 1 and buf = 0; if <code>n &gt; B</code>, calls += 1, else buf += n. Return <code>calls + (1 if buf else 0)</code>."]});
PX("sy18",{cons:["1 ≤ len(path) ≤ 3000","path is absolute (starts with /)"],hz:[
"A path is a sequence of directory names separated by slashes. <code>.</code> means the current directory, <code>..</code> the parent, and empty parts come from repeated slashes. A stack models the directories you're inside.",
"Split on <code>/</code> and process the parts left to right: skip empty parts and <code>.</code>, pop for <code>..</code> (but never above the root), push anything else (including names like <code>...</code>).",
"For each part: if <code>..</code> and the stack is non-empty, pop; elif the part is non-empty and not <code>.</code>, push. Return <code>\"/\" + \"/\".join(stack)</code>."]});
PX("sy19",{cons:["0 ≤ number of files ≤ 10⁵","Paths are absolute; sizes ≥ 0"],hz:[
"Disk usage of a directory is the total size of all files anywhere beneath it, so each file's size counts towards every ancestor directory, up to and including the root.",
"For each file, list its ancestor directories: drop the file name, then build the prefixes <code>/a</code>, <code>/a/b</code>, … plus <code>/</code>. Add the size to each.",
"<code>parts = path.strip(\"/\").split(\"/\")[:-1]</code>; <code>dirs = [\"/\"] + [\"/\" + \"/\".join(parts[:i]) for i in range(1, len(parts) + 1)]</code>; add size to <code>total[d]</code> for each d. Return total."]});
}
