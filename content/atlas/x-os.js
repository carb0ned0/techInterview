// More for operating systems and networking: deeper notes, simulations you can run in the browser,
// more questions with follow-ups, and new lessons (IPC, I/O models, containers, status codes, troubleshooting).
// Note: the in-browser Python has no real threads, processes or sockets, so OS examples simulate them.

MORE({id:"os.intro",
deep:`<p><b>The OS in four jobs:</b> (1) <b>abstraction</b>: files instead of disk blocks, processes instead of raw CPU, sockets instead of network cards; (2) <b>resource management</b>: sharing CPU time, memory and devices fairly; (3) <b>isolation and protection</b>: one buggy program can't read or crash another (user mode vs kernel mode, separate address spaces); (4) <b>services</b>: system calls for everything a program can't do itself. <b>Kernel designs:</b> monolithic (Linux: drivers and file systems inside the kernel, fast), microkernel (minimal kernel, services in user space, robust; seL4, QNX), hybrid (Windows NT, macOS XNU).</p>`,
ex:[{t:"What your program can see of the OS from Python",code:R`import os, sys, platform, time
print("platform:", platform.system(), platform.machine())
print("python:", sys.version.split()[0])
print("process id:", os.getpid())
print("working directory:", os.getcwd())
print("environment variables visible:", len(os.environ))
t0 = time.perf_counter(); sum(range(1_000_000)); print(f"CPU work took {1000 * (time.perf_counter() - t0):.1f} ms")
# Every one of these asked the OS (via system calls) for information the program can't get alone.`,run:true}],
q:[{q:"What's the difference between user mode and kernel mode?",a:`<p>The CPU runs in different privilege levels. In user mode, code can't execute privileged instructions or touch hardware or other processes' memory directly. Kernel mode has full access. A program enters the kernel only through controlled gates (system calls, interrupts, exceptions), so the OS can check every request.</p>`,
 f:[["What happens if user code tries a privileged instruction?","The CPU raises an exception; the kernel typically kills the process (e.g. SIGSEGV or SIGILL)."]]},
 {q:"Monolithic kernel vs microkernel?",a:`<p>Monolithic: most OS services (drivers, file systems, networking) run inside the kernel's address space; fast because calls are function calls, but a driver bug can crash the whole system. Microkernel: only scheduling, memory and IPC in the kernel; services run as user processes communicating by messages; more robust and secure, with some IPC overhead.</p>`,
 f:[["How does Linux get some microkernel flexibility?","Loadable kernel modules, and user-space drivers/file systems via FUSE and eBPF programs."]]}]});

MORE({id:"os.process",
deep:`<p><b>A process</b> has its own virtual address space (code, data, heap, stack), open file descriptors, environment, and at least one thread. The kernel tracks it in a process control block. <b>States:</b> new → ready → running → waiting (blocked on I/O) → ready … → terminated. <b>Creating processes on Unix:</b> <code>fork()</code> clones the caller (copy-on-write pages make this cheap), then <code>exec()</code> replaces the image with a new program; the parent <code>wait()</code>s to collect the exit status (otherwise the child becomes a zombie). <b>Threads</b> share the address space and file descriptors but each has its own stack, registers and program counter. <b>Context switch:</b> save registers of one, restore another; switching processes also switches page tables (so TLB entries are lost, unless the CPU tags them per process).</p>`,
ex:[{t:"A process state machine, simulated",code:R`TRANSITIONS = {("new", "admit"): "ready", ("ready", "dispatch"): "running", ("running", "timeout"): "ready",
               ("running", "wait_io"): "waiting", ("waiting", "io_done"): "ready", ("running", "exit"): "terminated"}
class Process:
    def __init__(self, pid): self.pid, self.state, self.history = pid, "new", ["new"]
    def event(self, e):
        nxt = TRANSITIONS.get((self.state, e))
        if not nxt: raise ValueError(f"illegal: {e} while {self.state}")
        self.state = nxt; self.history.append(nxt)

p = Process(42)
for e in ["admit", "dispatch", "wait_io", "io_done", "dispatch", "timeout", "dispatch", "exit"]: p.event(e)
print(" -> ".join(p.history))
try: Process(7).event("dispatch")
except ValueError as err: print(err)`,run:true}],
q:[{q:"What are zombie and orphan processes?",a:`<p>A zombie has exited but its parent hasn't called wait() to read its exit status, so its process-table entry remains. An orphan's parent exited first; it gets re-parented to init/systemd (PID 1), which reaps it. Many zombies indicate a parent that never waits; they can exhaust PIDs.</p>`,
 f:[["How does a container's PID 1 relate to this?","If the app runs as PID 1 and doesn't reap children, zombies pile up; tools like tini act as a minimal init."]]},
 {q:"What does fork() return, and what does copy-on-write mean here?",a:`<p>fork() returns 0 in the child and the child's PID in the parent (−1 on error). Instead of copying all memory, parent and child share pages marked read-only; a page is copied only when one of them writes to it, making fork fast even for large processes.</p>`,
 f:[["Why is fork() risky in a multi-threaded program?","Only the calling thread is copied; locks held by other threads stay locked forever in the child. Call exec() promptly or use posix_spawn."]]}]});

MORE({id:"os.concurrency",
deep:`<p><b>Ways to get concurrency:</b> multiple processes (isolation, true parallelism, higher memory and IPC cost), threads (shared memory, cheaper, need synchronisation), event loops with non-blocking I/O (one thread, many tasks, great for I/O-bound work), and coroutines/green threads (user-space scheduling: Go goroutines, Python asyncio, Java virtual threads). <b>Amdahl's law:</b> if a fraction p of work parallelises across n cores, speedup = 1 / ((1 − p) + p/n); the serial part caps the gain.</p>`,
ex:[{t:"Cooperative multitasking with generators (how an event loop interleaves tasks)",code:R`from collections import deque
def task(name, steps):
    for i in range(steps):
        print(f"{name} step {i}")
        yield                      # give control back to the scheduler
ready = deque([task("download", 3), task("parse", 2), task("ui", 3)])
while ready:
    t = ready.popleft()
    try:
        next(t); ready.append(t)   # run until it yields, then requeue
    except StopIteration:
        pass

amdahl = lambda p, n: 1 / ((1 - p) + p / n)
for n in (2, 8, 64): print(f"95% parallel on {n} cores -> {amdahl(0.95, n):.1f}x")`,run:true}],
q:[{q:"Using Amdahl's law, why doesn't adding cores keep speeding up a program?",a:`<p>The serial fraction bounds speedup at 1/(1−p). With 95% parallel work, even infinite cores give at most 20×. Contention, synchronisation and communication overheads make real speedups lower still.</p>`,
 f:[["What's Gustafson's law's counterpoint?","With more cores we usually solve bigger problems, so the parallel part grows and scaled speedup keeps improving."]]}]});

MORE({id:"os.race",
deep:`<p><b>Why races happen:</b> operations that look atomic aren't (<code>count += 1</code> is read, add, write), compilers and CPUs reorder memory operations, and caches delay visibility. <b>Tools:</b> mutexes (one holder), read-write locks (many readers or one writer), atomic operations (compare-and-swap), and memory barriers. <b>Rules:</b> keep critical sections short, never call unknown code while holding a lock, always release (use <code>with lock:</code>), and prefer message passing or immutable data where possible. <b>Check-then-act</b> races ("if file doesn't exist, create it") need an atomic primitive (O_EXCL, a unique constraint, a CAS).</p>`,
ex:[{t:"Reproducing a lost update by interleaving read/add/write steps",code:R`import itertools
def run(schedule):
    shared = {"count": 0}; regs = {}
    for thread, op in schedule:
        if op == "read": regs[thread] = shared["count"]
        elif op == "add": regs[thread] += 1
        elif op == "write": shared["count"] = regs[thread]
    return shared["count"]
A = [("A", "read"), ("A", "add"), ("A", "write")]
B = [("B", "read"), ("B", "add"), ("B", "write")]
def interleavings(a, b):
    for pos in itertools.combinations(range(len(a) + len(b)), len(a)):
        ai, bi, out = iter(a), iter(b), []
        for i in range(len(a) + len(b)): out.append(next(ai) if i in pos else next(bi))
        yield out
results = [run(s) for s in interleavings(A, B)]
print(f"{len(results)} possible interleavings; final count = 2 in {results.count(2)}, = 1 in {results.count(1)}")
print("with a mutex, each read-add-write runs as one unit, so the only outcomes are A-then-B or B-then-A ->", run(A + B), run(B + A))`,run:true}],
q:[{q:"What is compare-and-swap (CAS) and how does it enable lock-free code?",a:`<p>CAS(addr, expected, new) atomically sets addr to new only if it currently equals expected, returning success. A lock-free counter loops: read value v, try CAS(addr, v, v+1), retry on failure. No thread blocks holding a lock, so a stalled thread can't stop others.</p>`,
 f:[["What's the ABA problem?","A value changes from A to B and back to A between your read and CAS, so CAS succeeds though the state changed; fixed with version tags or hazard pointers."]]},
 {q:"Eight threads count the words in a million lines. For each word, they take a lock and add 1 to a shared counter. One thread alone is faster. Why, and what do you change?",a:R`<p>Because the threads mostly wait for each other. Finding the next word takes only a moment, and then all eight want the same lock. On top of that, the lock and the counter have to move from core to core each time.</p>
<p>So each thread counts for itself, in a local variable. When its lines are done, it takes the lock once and adds its number to the total. That's eight times the lock, not once for each of millions of words. While they count, they share nothing that changes, so there can't be a race either. The main thread waits for all eight (<code>join</code>) before it reads the total.</p>
<p>When I tried it in Go on four cores, the version with a lock for each word took several times as long as a single thread.</p>
<p>In the usual Python, that isn't enough, because the GIL lets only one thread count at a time. There I'd take processes.</p>`,f:[["You want to show the progress while they count. What do you do?","Each thread hands in its number after every 1,000 lines and starts again at 0. For a million lines, that's about 1,000 times the lock, and nobody notices that. The total on the screen is a little behind, by at most 1,000 lines for each thread. For a progress bar, that's good enough."],["Now you want to know how often each single word occurs. Does the same idea work?","Yes. Each thread fills a table of its own, and at the end I add up the eight tables. The price is memory, because a common word now stands in all eight. And if nearly every word is different, the tables get huge, and adding them up can take as long as the counting."]]}]});

MORE({id:"os.semaphore",
deep:`<p><b>Semaphore:</b> a counter with wait (P, decrement or block at 0) and signal (V, increment and wake a waiter). A binary semaphore acts like a lock without ownership; a counting semaphore limits concurrency (at most N database connections). <b>Condition variable:</b> lets a thread sleep until a condition becomes true; always used with a mutex and checked in a <code>while</code> loop (spurious wakeups, and another thread may have consumed the item). <b>Monitor:</b> an object whose methods hold its lock automatically (Java synchronized).</p>`,
ex:[{t:"Producer–consumer with a bounded buffer, simulated step by step",code:R`from collections import deque
class BoundedBuffer:
    def __init__(self, cap): self.q, self.cap, self.log = deque(), cap, []
    def put(self, who, item):
        if len(self.q) == self.cap: self.log.append(f"{who} blocks: buffer full"); return False
        self.q.append(item); self.log.append(f"{who} put {item} -> {list(self.q)}"); return True
    def get(self, who):
        if not self.q: self.log.append(f"{who} blocks: buffer empty"); return None
        item = self.q.popleft(); self.log.append(f"{who} got {item} -> {list(self.q)}"); return item

buf = BoundedBuffer(2)
items = iter(range(1, 6)); pending = next(items)
plan = ["P", "P", "P", "C", "P", "C", "C", "C", "C", "P", "C"]
for actor in plan:
    if actor == "P" and pending is not None:
        if buf.put("producer", pending): pending = next(items, None)
    elif actor == "C":
        buf.get("consumer")
print("\n".join(buf.log))`,run:true}],
q:[{q:"Why must you check a condition variable's condition in a while loop, not an if?",a:`<p>After being woken, the thread must reacquire the mutex; by then another thread may have consumed the item or changed the state. Spurious wakeups can also occur. A while loop re-checks and goes back to waiting if the condition is false.</p>`,
 f:[["What's the difference between notify and notify_all?","notify wakes one waiter (efficient when any waiter can proceed); notify_all wakes all (needed when waiters wait for different conditions)."]]}]});

MORE({id:"os.deadlock",
deep:`<p><b>Coffman conditions (all four needed):</b> mutual exclusion, hold and wait, no preemption, circular wait. <b>Handling:</b> prevention (break a condition: global lock ordering kills circular wait; acquire all locks at once kills hold-and-wait), avoidance (Banker's algorithm grants only safe requests), detection and recovery (find cycles in a wait-for graph, abort a victim; databases do this), or timeouts (try-lock with backoff). <b>Livelock:</b> threads keep reacting to each other without progress; <b>starvation:</b> a thread never gets the resource.</p>`,
ex:[{t:"Detecting a deadlock: find a cycle in the wait-for graph",code:R`def find_cycle(waits_for):
    state, stack = {}, []                       # 1 = visiting, 2 = done
    def dfs(u):
        state[u] = 1; stack.append(u)
        for v in waits_for.get(u, []):
            if state.get(v) == 1: return stack[stack.index(v):] + [v]
            if state.get(v) is None and (c := dfs(v)): return c
        state[u] = 2; stack.pop(); return None
    for u in waits_for:
        if state.get(u) is None and (c := dfs(u)): return c
    return None

# T1 holds lock A and wants B; T2 holds B and wants C; T3 holds C and wants A.
print("deadlock:", find_cycle({"T1": ["T2"], "T2": ["T3"], "T3": ["T1"], "T4": ["T1"]}))
print("no deadlock:", find_cycle({"T1": ["T2"], "T2": ["T3"]}))
# Prevention: always lock in a global order (e.g. by account id) so a cycle can't form.
def transfer_locks(a, b): return sorted([a, b])
print("lock order for transfer(7, 3):", transfer_locks(7, 3), "and for transfer(3, 7):", transfer_locks(3, 7))`,run:true}],
q:[{q:"How do databases handle deadlocks between transactions?",a:`<p>They build a wait-for graph of transactions blocked on locks and periodically (or on each wait) check for cycles. When found, they abort one transaction (the victim, often the youngest or cheapest), releasing its locks; the application should retry it.</p>`,
 f:[["How can an application reduce DB deadlocks?","Access rows in a consistent order, keep transactions short, and use appropriate indexes so fewer rows get locked."]]}]});

MORE({id:"os.scheduling",
deep:`<p><b>Algorithms:</b> FCFS (simple, convoy effect), SJF/SRTF (optimal average wait, needs burst estimates, starves long jobs), round robin (time slices; responsive; slice too small → switching overhead), priority (with aging to avoid starvation), multilevel feedback queues (interactive jobs stay high priority, CPU hogs sink). <b>Linux</b> used CFS (tracks virtual runtime, runs the task with the least, in a red-black tree) and since 6.6 uses EEVDF. <b>Metrics:</b> turnaround, waiting time, response time, throughput, fairness.</p>`,
ex:[{t:"FCFS vs SJF vs round robin on the same jobs",code:R`def fcfs(jobs):
    t, wait = 0, {}
    for name, burst in jobs: wait[name] = t; t += burst
    return wait
def sjf(jobs): return fcfs(sorted(jobs, key=lambda j: j[1]))
def round_robin(jobs, q):
    from collections import deque
    remaining = dict(jobs); finish = {}; t = 0; dq = deque(name for name, _ in jobs)
    while dq:
        n = dq.popleft(); run = min(q, remaining[n]); t += run; remaining[n] -= run
        if remaining[n]: dq.append(n)
        else: finish[n] = t
    return {n: finish[n] - b for n, b in jobs}          # waiting = finish - burst (all arrive at 0)
jobs = [("long", 10), ("short1", 1), ("short2", 2), ("mid", 4)]
for name, w in [("FCFS", fcfs(jobs)), ("SJF", sjf(jobs)), ("RR q=2", round_robin(jobs, 2))]:
    print(f"{name:7} waits {w}  average = {sum(w.values()) / len(w):.2f}")`,run:true}],
q:[{q:"How does a multilevel feedback queue favour interactive programs without knowing burst lengths?",a:`<p>New jobs start in the highest-priority queue with a short time slice. If a job uses its whole slice (CPU-bound), it drops to a lower queue with a longer slice. Jobs that block for I/O before the slice ends stay high. Periodically all jobs are boosted to the top to prevent starvation.</p>`,
 f:[["How could a program game it, and how is that fixed?","By yielding just before its slice ends; schedulers account total CPU used at each level rather than per slice."]]}],
fx:{0:[["Is there still a place for the other way, where every task gives up the core by itself?","Yes, inside one program. In asyncio, a task runs until it has to wait at an <code>await</code>, and then the next one gets its turn. Such a switch is cheap, and nobody cuts in halfway through a step. The price: if one task calculates for a second, all the others stand still. An operating system can't accept that: it runs strangers' programs, and one endless loop could block a core."]]}});

MORE({id:"os.vm",
deep:`<p><b>Translation:</b> a virtual address splits into page number and offset; the page table maps page → physical frame (multi-level tables save space; x86-64 uses 4–5 levels). The <b>TLB</b> caches recent translations. A <b>page fault</b> occurs when the page isn't in RAM: the OS loads it from disk (major fault) or maps a zeroed/shared page (minor fault). <b>Replacement policies:</b> FIFO, LRU (approximated by the clock algorithm), optimal (theoretical). <b>Thrashing:</b> working sets exceed RAM, so the system spends its time paging. Features built on VM: copy-on-write fork, memory-mapped files, shared libraries, swap, guard pages.</p>`,
ex:[{t:"Address translation and page-replacement policies compared",code:R`PAGE = 4096
page_table = {0: 7, 1: 3, 2: 12}                       # virtual page -> physical frame
def translate(vaddr):
    page, offset = divmod(vaddr, PAGE)
    if page not in page_table: return f"{vaddr:#07x}: PAGE FAULT (page {page})"
    return f"{vaddr:#07x}: page {page} offset {offset:#05x} -> physical {page_table[page] * PAGE + offset:#07x}"
for a in (0x0042, 0x1abc, 0x3000): print(translate(a))

def faults(refs, frames, policy):
    mem, count = [], 0
    for i, p in enumerate(refs):
        if p in mem:
            if policy == "LRU": mem.remove(p); mem.append(p)
            continue
        count += 1
        if len(mem) == frames:
            if policy == "OPT":   # evict the page used furthest in the future
                future = refs[i + 1:]
                mem.remove(max(mem, key=lambda q: future.index(q) if q in future else 10**9))
            else: mem.pop(0)
        mem.append(p)
    return count
refs = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1]
for pol in ("FIFO", "LRU", "OPT"): print(pol, "faults with 3 frames:", faults(refs, 3, pol))`,run:true}],
q:[{q:"What is Belady's anomaly?",a:`<p>With FIFO replacement, adding more frames can increase the number of page faults for some reference strings (e.g. 1,2,3,4,1,2,5,1,2,3,4,5: 9 faults with 3 frames, 10 with 4). Stack algorithms like LRU and OPT never suffer from it.</p>`,
 f:[["Why don't real systems use exact LRU?","Updating an ordering on every memory access is too costly; hardware sets an accessed bit and the OS approximates LRU with the clock algorithm."]]},
 {q:"What are huge pages and why do databases like them?",a:`<p>Pages of 2 MB or 1 GB instead of 4 KB. Fewer pages means fewer TLB entries needed, so fewer TLB misses for large memory footprints (database buffer pools, JVM heaps). Downsides: fragmentation and, with transparent huge pages, latency spikes during compaction, which is why some databases recommend disabling THP.</p>`,
 f:[["What is a TLB miss?","The translation isn't cached, so the hardware walks the page table in memory, costing tens to hundreds of cycles."]]}]});

MORE({id:"os.stackheap",
deep:`<p><b>Stack:</b> per-thread, LIFO frames holding return addresses, saved registers, parameters and local variables; allocation is moving the stack pointer; size limited (typically 8 MB on Linux; often less for extra threads on other systems), so deep recursion overflows. <b>Heap:</b> shared, dynamic, allocated by malloc/new (allocators like ptmalloc, jemalloc, tcmalloc manage free lists and size classes), freed manually or by GC; fragmentation is possible. Common bugs: returning a pointer to a stack variable, use-after-free, double free, leaks, buffer overflows smashing the stack.</p>`,
ex:[{t:"Watching the call stack grow and hitting the recursion limit",code:R`import sys, inspect
def depth(n):
    if n == 0: return len(inspect.stack())          # frames currently on the stack
    return depth(n - 1)
print("frames at the bottom of depth(5):", depth(5), "| depth(50):", depth(50))
print("recursion limit:", sys.getrecursionlimit())
def forever(n): return forever(n + 1)
try: forever(0)
except RecursionError as e: print("RecursionError:", e)
# Iterative version: state lives on the heap (a list), not the call stack
def total_iter(n):
    stack, s = list(range(n)), 0
    while stack: s += stack.pop()
    return s
print("iterative sum over 100000 items:", total_iter(100_000))`,run:true}],
q:[{q:"Where do Python objects live: stack or heap?",a:`<p>In CPython, all objects live on the heap (managed by its own allocator and reference counting plus a cycle collector). Each function call creates a frame object; local variable names are references stored in the frame, pointing to heap objects.</p>`,
 f:[["Why can Python recursion overflow before memory runs out?","CPython limits the depth, by default to 1000. The limit was made to protect the C stack. Since Python 3.11, calls between ordinary Python functions don't use the C stack any more, so for them you can raise it with sys.setrecursionlimit."]]}],
fx:{0:[["In C, one request needs 10,000 small objects, and afterwards none of them. How do you make that cheap?","With one big block per request, often called an arena. Each object takes the next free piece: that's one step of a pointer, nearly as fast as on the stack. At the end, the block goes back in one go, not in 10,000 pieces. The price: no object can be freed earlier, and nobody may use one after the request. By then, its memory can belong to somebody else."]]}});

MORE({id:"os.syscalls",
deep:`<p><b>How a system call works:</b> the program (usually via libc) puts the call number and arguments in registers and executes a trap instruction (<code>syscall</code> on x86-64); the CPU switches to kernel mode and jumps to the kernel's handler, which validates arguments, does the work, and returns a result (negative values become errno). <b>Common calls:</b> open, read, write, close, mmap, brk, fork/clone, execve, wait, socket, bind, listen, accept, connect, epoll_wait, futex. <code>strace</code> shows a program's system calls; vDSO makes some (gettimeofday) avoid the trap entirely.</p>`,
ex:[{t:"Buffered vs unbuffered writes: counting how many 'system calls' each needs",code:R`import io
class CountingRaw(io.RawIOBase):              # stands in for the OS file: each write() is one system call
    def __init__(self): self.calls, self.data = 0, bytearray()
    def writable(self): return True
    def write(self, b): self.calls += 1; self.data += b; return len(b)

raw = CountingRaw()
for i in range(10_000): raw.write(b"x")
print("unbuffered: 10000 writes ->", raw.calls, "system calls")

raw2 = CountingRaw(); buf = io.BufferedWriter(raw2, buffer_size=8192)
for i in range(10_000): buf.write(b"x")
buf.flush()
print("buffered (8 KB buffer): 10000 writes ->", raw2.calls, "system calls")`,run:true}],
q:[{q:"Why are system calls more expensive than function calls?",a:`<p>They switch privilege levels, save and restore state, validate arguments, and since Spectre/Meltdown mitigations may switch page tables (KPTI), disturbing caches and the TLB. Hundreds of nanoseconds versus a few for a function call. Buffering, batching (writev, io_uring) and vDSO reduce the count.</p>`,
 f:[["What tool shows system calls a process makes?","strace on Linux (dtruss on macOS); strace -c summarises counts and time per call."]]}]});

MORE({id:"os.fs",
deep:`<p><b>Unix file system concepts:</b> an <b>inode</b> stores a file's metadata (owner, permissions, size, timestamps, block pointers) but not its name; a <b>directory</b> maps names to inode numbers; a <b>hard link</b> is another name for the same inode; a <b>symlink</b> is a file containing a path. Deleting removes a name; data is freed when no names and no open descriptors remain. <b>Journaling</b> (ext4, NTFS) writes intended metadata changes to a log first for crash recovery; <b>copy-on-write</b> file systems (ZFS, Btrfs, APFS) never overwrite in place, which makes snapshots cheap. ZFS and Btrfs also keep checksums of the data. <b>Durability:</b> write() lands in the page cache; fsync() forces it to disk; renaming a temp file over the original is the atomic-replace pattern.</p>`,
ex:[{t:"Safe atomic file replacement and file metadata",code:R`import os, tempfile, json
d = tempfile.mkdtemp()
path = os.path.join(d, "config.json")
def atomic_write(path, data):
    tmp = path + ".tmp"
    with open(tmp, "w") as f:
        json.dump(data, f); f.flush(); os.fsync(f.fileno())   # data reaches the disk
    os.replace(tmp, path)                                      # atomic rename: readers see old or new, never half
atomic_write(path, {"version": 1}); atomic_write(path, {"version": 2})
print(open(path).read())
st = os.stat(path)
print("inode:", st.st_ino, "size:", st.st_size, "bytes", "links:", st.st_nlink, "mode:", oct(st.st_mode & 0o777))
if hasattr(os, "link"):
    os.link(path, path + ".hard")
    print("after a hard link, link count:", os.stat(path).st_nlink, "| same inode:", os.stat(path + ".hard").st_ino == st.st_ino)
else:
    print("(this in-browser file system has no hard links; on Linux, os.link would add a second name for the same inode)")`,run:true}],
q:[{q:"Hard link vs symbolic link?",a:`<p>A hard link is another directory entry pointing to the same inode; the file survives until all hard links are removed; can't cross file systems or (usually) point to directories. A symlink is a separate file storing a path; it can cross file systems and point to directories, but breaks (dangles) if the target moves or is deleted.</p>`,
 f:[["Why can disk space stay used after you delete a big log file?","A process still has it open; the inode isn't freed until the descriptor closes (find it with lsof +L1)."]]},
 {q:"What does 'chmod 640 file' mean?",a:`<p>Permission bits in octal for owner, group, others: 6 = read+write (4+2) for the owner, 4 = read for the group, 0 = nothing for others.</p>`,
 f:[["What does the execute bit mean on a directory?","Permission to enter (traverse) it and access entries by name."]]}]});

MORE({id:"os.linux",
deep:`<p><b>Toolkit by question:</b> CPU? <code>top</code>/<code>htop</code>, <code>uptime</code> (load average), <code>mpstat</code>. Memory? <code>free -h</code>, <code>vmstat 1</code> (si/so = swapping). Disk? <code>df -h</code>, <code>du -sh *</code>, <code>iostat -x 1</code>. Network? <code>ss -tulpn</code>, <code>ip a</code>, <code>ping</code>, <code>curl -v</code>, <code>dig</code>, <code>tcpdump</code>. Processes? <code>ps aux</code>, <code>pgrep</code>, <code>kill</code>, <code>lsof -p</code>, <code>strace -p</code>. Logs? <code>journalctl -u svc -f</code>, <code>dmesg</code> (OOM killer). Text? <code>grep</code>, <code>awk</code>, <code>sed</code>, <code>sort | uniq -c | sort -rn</code>, <code>xargs</code>, <code>tail -f</code>. Permissions: <code>chmod</code>, <code>chown</code>, <code>sudo</code>.</p>`,
ex:[{t:"The classic log one-liner, reproduced in Python: top IPs by request count",code:R`log = """10.0.0.1 - - [15/Mar/2026:10:00:01] "GET /api/users HTTP/1.1" 200 512
10.0.0.2 - - [15/Mar/2026:10:00:02] "GET /api/orders HTTP/1.1" 500 128
10.0.0.1 - - [15/Mar/2026:10:00:03] "POST /api/login HTTP/1.1" 401 64
10.0.0.3 - - [15/Mar/2026:10:00:04] "GET /api/users HTTP/1.1" 200 512
10.0.0.1 - - [15/Mar/2026:10:00:05] "GET /api/orders HTTP/1.1" 500 128"""
from collections import Counter
# shell: awk '{print $1}' access.log | sort | uniq -c | sort -rn | head
print(Counter(line.split()[0] for line in log.splitlines()).most_common(3))
# shell: awk '$8 >= 500 {print $6}' access.log | sort | uniq -c     (field 6 = path, field 8 = status here)
print(Counter(l.split()[5] for l in log.splitlines() if int(l.split()[7]) >= 500))`,run:true}],
q:[{q:"What does load average mean, and is a load of 4 high?",a:`<p>The average number of tasks running or waiting to run (on Linux, also those in uninterruptible I/O wait) over 1, 5 and 15 minutes. It's relative to CPU count: 4 on a 16-core machine is light; 4 on a single core means tasks are queuing.</p>`,
 f:[["Load is high but CPU usage is low. What does that suggest?","Tasks blocked in uninterruptible I/O (disk or NFS waits); check iostat and %wa."]]},
 {q:"A process was killed and dmesg says 'Out of memory: Killed process'. What happened and what do you do?",a:`<p>The kernel's OOM killer ran because the system (or the container's cgroup memory limit) ran out of memory, and it chose a process with a high oom_score. Investigate memory growth (leaks, unbounded caches, too many workers), right-size limits, add swap or memory, and set oom_score_adj to protect critical processes.</p>`,
 f:[["How does this show up in Kubernetes?","The container restarts with reason OOMKilled and exit code 137."]]}]});

MORE({id:"os.boot",
deep:`<p><b>Sequence:</b> power on → firmware (UEFI, formerly BIOS) runs self-tests and finds a boot device → bootloader (GRUB, systemd-boot) loads the kernel and initramfs → kernel initialises CPU, memory, drivers, mounts a temporary root from initramfs, which loads drivers to find the real root file system → kernel starts PID 1 (systemd) → systemd starts services in dependency order (targets/units) → login prompt or display manager. <b>Secure Boot</b> verifies the signatures of the bootloader, the kernel and its modules.</p>`,
ex:[{t:"Starting services in dependency order (what systemd does), via topological sort",code:R`from graphlib import TopologicalSorter
units = {"network.target": {"udev.service"}, "sshd.service": {"network.target"},
         "postgres.service": {"network.target", "local-fs.target"}, "app.service": {"postgres.service", "network.target"},
         "local-fs.target": {"udev.service"}, "udev.service": set()}
ts = TopologicalSorter(units); ts.prepare(); wave = 1
while ts.is_active():
    ready = sorted(ts.get_ready())                     # these can start in parallel
    print(f"wave {wave}: {ready}"); ts.done(*ready); wave += 1`,run:true}],
q:[{q:"What is the initramfs for?",a:`<p>A small temporary root file system loaded into memory with the kernel. It contains the drivers and tools needed to find and mount the real root file system (storage controllers, LVM, encryption unlock, network root), keeping the kernel itself generic.</p>`,
 f:[["What do you do if the system drops to an initramfs shell?","The real root wasn't found: check the root= kernel parameter, disk UUIDs in /etc/fstab, and missing storage drivers."]]}],
fx:{0:[["What happens if this first process, PID 1, ends while the system is running?","The kernel stops everything with a panic. The whole system depends on this process: it looks after the services, and it takes over processes whose parent is gone. So the kernel protects it: even <code>kill -9 1</code>, sent by the administrator, has no effect. In a container it's the same on a small scale: when its PID 1 ends, the kernel ends all the other processes in there too."]]}});

CON({id:"os.ipc",d:"os",lv:2,after:"os.process",n:"Inter-process communication (IPC)",
eli5:`Processes live in separate houses with locked doors, so they can't just reach into each other's memory. To cooperate they pass notes through the letterbox (pipes), use a shared noticeboard (shared memory), phone each other (sockets) or ring the doorbell (signals).`,
body:`<ul><li><b>Pipes:</b> one-way byte streams between related processes (<code>ls | grep x</code>). <b>Named pipes (FIFOs)</b> appear in the file system so unrelated processes can use them.</li>
<li><b>Signals:</b> tiny asynchronous notifications (SIGINT on Ctrl-C, SIGTERM for polite shutdown, SIGKILL can't be caught, SIGCHLD when a child exits, SIGHUP often means reload config).</li>
<li><b>Shared memory:</b> the fastest: both processes map the same physical pages; needs synchronisation (semaphores, futexes). Python: multiprocessing.shared_memory.</li>
<li><b>Message queues:</b> kernel-managed queues of discrete messages (POSIX mq).</li>
<li><b>Unix domain sockets:</b> socket API between local processes, bidirectional, can pass file descriptors (Docker daemon, PostgreSQL local connections).</li>
<li><b>Network sockets, HTTP/gRPC, message brokers:</b> IPC across machines.</li>
<li><b>Memory-mapped files</b> and plain files with locks.</li></ul>
<p><b>Choosing:</b> pipes for streams between a parent and child, signals for control, shared memory for large data at high speed, sockets for request/response and anything that might later cross machines.</p>`,
keys:["Processes don't share memory by default; IPC is explicit.","Pipes: one-way streams. Sockets: two-way, local or network.","Shared memory: fastest, needs synchronisation.","Handle SIGTERM for graceful shutdown; SIGKILL can't be caught."],
q:[{q:"How does a shell implement ls | grep txt?",a:`<p>The shell calls pipe() to get a read end and a write end, then forks twice. In the first child it dup2()s the write end onto stdout and execs ls; in the second it dup2()s the read end onto stdin and execs grep. It closes the unused ends (so grep sees EOF when ls exits) and waits for both.</p>`,
 f:[["Why must unused pipe ends be closed?","A reader only sees EOF when every write end is closed; a stray open write end makes grep wait forever."],["What happens when the pipe buffer fills?","The writer blocks until the reader consumes data (backpressure); the Linux default buffer is 64 KB."]]},
 {q:"How should a server handle SIGTERM?",a:`<p>Treat it as a request to shut down gracefully: stop accepting new connections, finish in-flight requests (with a deadline), flush buffers, close database connections, then exit 0. Orchestrators (Kubernetes, systemd) send SIGTERM, wait a grace period, then SIGKILL.</p>`,
 f:[["Why can't you handle SIGKILL?","It's designed as an unconditional kill that the kernel performs without involving the process."]]},
 {q:"When is shared memory better than sockets, and what's the catch?",a:`<p>When processes on the same machine exchange large data at high rates (video frames, ML tensors, database buffer pools): no copying through the kernel. The catch: you must synchronise access yourself, handle crashes leaving data half-written, and it only works on one machine.</p>`,
 f:[["How does Python's multiprocessing pass data by default?","By pickling objects and sending them through pipes; shared_memory or Value/Array avoid copying."]]}],
ex:[{t:"A real pipe and a modelled signal: a producer, a consumer and graceful shutdown",code:R`import os, signal
r, w = os.pipe()                                 # a real OS pipe, with both ends in this process
os.write(w, b"line 1\nline 2\nline 3\n"); os.close(w)
with os.fdopen(r) as reader:
    for line in reader: print("consumer read:", line.strip())

class Server:
    def __init__(self): self.running, self.inflight = True, ["req-1", "req-2"]
    def on_sigterm(self, signum, frame=None):
        print(f"got signal {signal.Signals(signum).name}: stop accepting, drain in-flight work")
        self.running = False
        while self.inflight: print("  finished", self.inflight.pop(0))
        print("  closed connections, exiting 0")
s = Server()
s.on_sigterm(signal.SIGTERM)                    # what the kernel would deliver on 'kill <pid>'`,run:true}],
rel:{c:["os.process","os.syscalls","net.sockets"]}});

CON({id:"os.io",d:"os",lv:3,after:"os.syscalls",n:"I/O models: blocking, non-blocking, epoll and io_uring",
eli5:`A waiter can stand at one table until the customer decides (blocking), keep walking past every table asking "ready yet?" (non-blocking polling), or wait at the bar until any customer raises a hand and then go straight there (epoll). The last way lets one waiter serve a whole restaurant.`,
body:`<ul><li><b>Blocking I/O:</b> read() sleeps until data arrives. Simple; one thread per connection; threads cost memory (stack) and context switches, so 10,000 connections hurt.</li>
<li><b>Non-blocking I/O:</b> read() returns immediately with EAGAIN if no data. Alone, it means busy polling.</li>
<li><b>I/O multiplexing:</b> select/poll (scan all descriptors each call, O(n)), <b>epoll</b> (Linux) and kqueue (BSD/macOS): register descriptors once; the kernel returns only the ready ones. The basis of nginx, Node.js, Redis, Python asyncio. Readiness model: "you can read now".</li>
<li><b>Asynchronous I/O:</b> submit the operation and get notified on completion: Windows IOCP, Linux <b>io_uring</b> (shared submission/completion ring buffers, few system calls, works for files too).</li>
<li><b>Zero-copy:</b> sendfile() and splice() move data from file to socket without copying through user space (Kafka, static file servers).</li></ul>
<p><b>The C10K problem</b> (10,000 concurrent connections) was solved by event-driven servers on epoll/kqueue; today's servers handle millions.</p>`,
keys:["Blocking: simple, one thread per connection.","epoll/kqueue: one thread watches many sockets, wakes on readiness.","io_uring: completion-based, batched, low syscall overhead.","sendfile: zero-copy file → socket."],
q:[{q:"Why is epoll more scalable than select?",a:`<p>select passes the full set of descriptors to the kernel on every call and scans all of them (O(n)), with a limit of 1024 descriptors. epoll keeps the interest list in the kernel, registered once, and returns only the ready descriptors, so each wait costs O(ready), not O(watched).</p>`,
 f:[["Level-triggered vs edge-triggered epoll?","Level-triggered keeps reporting while data remains; edge-triggered reports only on change, so you must read until EAGAIN or you'll miss data."]]},
 {q:"With edge-triggered epoll, you read each socket until EAGAIN. Now one client uploads 10 GB over a fast line, and for 20 seconds nobody else gets an answer. Why?",a:R`<p>The loop never gets away from this one socket. "Until EAGAIN" means until its buffer is empty. But if data arrives faster than my program works through it, the buffer never gets empty. Say the line can bring 1 GB a second, but my program manages only 500 MB. Then the 10 GB keep the loop busy for 20 seconds, and everybody else waits.</p><p>So I read only one portion per turn, for example 64 KB, and then it's the next socket's turn. There's a catch: edge-triggered epoll speaks up only when something new arrives, not about what I've left behind. So I keep my own list of the sockets that aren't empty yet. As long as there are any, the loop mustn't sleep.</p><p>The upload takes about as long as before, because the work is the same. But the others now wait for one portion, not for 10 GB.</p>`,f:[["Would level-triggered epoll have saved you?","Not by itself: a loop that reads until the buffer is empty gets stuck there too. But the repair is easier. I read one portion and go back to epoll, and it reports the rest again, so I need no list of my own. Python's asyncio does it like that on Linux: at most 256 KB from one connection per turn."],["How big do you make the portion?","Small enough that a full round stays short. At 500 MB a second, 64 KB take about 0.13 ms, so a round with 100 busy clients takes 13 ms, and nobody notices that. With 10 MB per turn, it would be 2 seconds. Tiny portions are no good either: they need many more system calls for the same data."]]},
 {q:"What does zero-copy mean for a file server?",a:`<p>Normally serving a file copies disk → kernel page cache → user buffer → kernel socket buffer → NIC. sendfile() lets the kernel send from the page cache straight to the socket, skipping the user-space copy and two context switches, cutting CPU use for large transfers.</p>`,
 f:[["Which well-known system relies on it?","Kafka serves log segments to consumers with sendfile."]]}],
ex:[{t:"A readiness-based event loop, simulated: one thread, many connections",code:R`import random
random.seed(3)
class Conn:
    def __init__(self, cid, chunks): self.cid, self.chunks = cid, chunks
    def ready(self): return self.chunks and random.random() < 0.4      # data arrived?
conns = {i: Conn(i, random.randint(1, 3)) for i in range(5)}
tick = 0
while any(c.chunks for c in conns.values()):
    tick += 1
    ready = [c for c in conns.values() if c.ready()]                   # epoll_wait: only the ready ones
    for c in ready:
        c.chunks -= 1
        print(f"tick {tick}: read from conn {c.cid}" + ("  (done)" if not c.chunks else ""))
print(f"one thread served {len(conns)} connections in {tick} ticks without blocking on any single one")`,run:true}],
rel:{c:["os.syscalls","net.sockets","pydeep.async"]}});

CON({id:"os.containers",d:"os",lv:2,after:"os.linux",n:"Containers under the hood: namespaces and cgroups",
eli5:`A container isn't a little computer. It's an ordinary process wearing blinkers: the kernel shows it only its own files, its own process list and its own network, and puts a cap on how much CPU and memory it may eat.`,
body:`<ul><li><b>Namespaces</b> limit what a process can see: PID (its own process tree, it's PID 1 inside), mount (its own file system view), network (own interfaces, IPs, ports), UTS (hostname), IPC, user (root inside can be an ordinary user outside; Docker doesn't switch this on by default), cgroup and time.</li>
<li><b>cgroups</b> limit what it can use: CPU shares/quotas, memory (exceeding it triggers the OOM killer inside the group), I/O bandwidth, number of PIDs.</li>
<li><b>Union/overlay file systems:</b> an image is read-only layers stacked with a thin writable layer on top; layers are shared between containers and cached between builds.</li>
<li><b>Security:</b> capabilities dropped, seccomp filters on system calls, AppArmor/SELinux. Containers share the host kernel, so isolation is weaker than VMs; gVisor and Firecracker microVMs strengthen it.</li></ul>
<p>Docker/containerd/runc set all this up from an image following the OCI specs. Kubernetes asks a container runtime to do it on each node.</p>`,
keys:["Container = process + namespaces (what it sees) + cgroups (what it uses).","Images are layered, read-only; containers add a writable layer.","Containers share the host kernel; VMs don't."],
q:[{q:"A container in production has stopped answering. Its image holds only the program: no shell, no tools. How do you look inside?",a:R`<p>If the logs don't tell me, I bring my own tools in a second container and join it to the first. A container is only a process with its own view of things, and another one can share parts of this view:</p>
<pre><code>docker run --rm -it --network container:web \
  --pid container:web alpine</code></pre>
<p>Now I have a shell in a small Linux, but I see the network and the processes of <code>web</code>. <code>top</code> shows if the program is busy or only waiting. <code>netstat -tln</code> shows if it still listens on its port. And <code>wget -qO- 127.0.0.1:8080</code> asks it directly. If it answers me here, the fault lies on the way to it.</p>
<p>A test from the host proves less, because the host has another network. In Kubernetes, <code>kubectl debug</code> does the same job.</p>
<p>I wouldn't build the tools into the image: they'd also help somebody who breaks in. And a new image means a restart, and then the fault may be gone.</p>`,f:[["In your tool container, <code>ls /</code> shows other files than the program has. Why?","Because I've joined its network and its processes, but not its files. Each namespace stands alone, and the files belong to another one. But <code>/proc/1/root</code> shows them as process 1 sees them. If that's refused because the program runs as another user, my container needs one more right: <code>--cap-add SYS_PTRACE</code>."],["Another container crashes two seconds after each start. There's nothing to join. What do you do?","I look at what it has left behind. As long as it isn't deleted, <code>docker logs</code> shows its last lines and <code>docker inspect</code> its exit code. 137 means that it was killed with SIGKILL, often because it went over its memory limit. And <code>docker cp</code> gets files out of a container that has stopped, for example its settings."]]},
 {q:"Why does a container's 'ps' show only a few processes, with your app as PID 1?",a:`<p>The container runs in its own PID namespace, so it sees only processes in that namespace and numbering starts at 1. On the host the same process has a normal, different PID.</p>`,
 f:[["Why does being PID 1 matter for signals?","PID 1 gets no default signal handlers, so an app that doesn't install a SIGTERM handler ignores it, causing slow, forced shutdowns."]]},
 {q:"Why should you order Dockerfile instructions from least to most frequently changing?",a:`<p>Each instruction creates a cached layer; when one changes, all later layers rebuild. Copy dependency files and install dependencies first, then copy the source code, so code edits don't reinstall dependencies.</p>`,
 f:[["How do multi-stage builds shrink images?","Build in a full image, then copy only the artefacts into a slim runtime image, leaving compilers and caches behind."]]}],
ex:[{t:"A cgroup memory limit and the OOM killer, simulated",code:R`class Cgroup:
    def __init__(self, name, mem_limit_mb): self.name, self.limit, self.procs = name, mem_limit_mb, {}
    def usage(self): return sum(self.procs.values())
    def allocate(self, proc, mb):
        self.procs[proc] = self.procs.get(proc, 0) + mb
        if self.usage() > self.limit:
            victim = max(self.procs, key=self.procs.get)          # highest usage ~ highest oom_score
            print(f"[{self.name}] {self.usage()} MB > limit {self.limit} MB -> OOM kill {victim} (exit 137)")
            del self.procs[victim]
web = Cgroup("web-container", 512)
for step, (proc, mb) in enumerate([("gunicorn", 200), ("worker1", 150), ("worker2", 100), ("worker1", 120)], 1):
    web.allocate(proc, mb); print(f"step {step}: usage {web.usage()} MB {web.procs}")`,run:true}],
rel:{c:["cloud.docker","os.process","os.linux"]}});

// ---------- Networking ----------

MORE({id:"net.internet",
deep:`<p><b>Pieces:</b> hosts (your devices, servers), links (copper, fibre, radio), switches (forward frames within a local network using MAC addresses), routers (forward packets between networks using IP addresses), ISPs connected at internet exchange points and by transit agreements, and protocols layered on top (IP for addressing and routing, TCP/UDP for delivery between programs, DNS for names, HTTP for the web). Data travels as <b>packets</b>, each routed independently (packet switching), unlike the reserved circuit of old phone calls.</p>`,
ex:[{t:"Packet switching: split a message, deliver out of order, reassemble",code:R`import random
random.seed(5)
msg = "Hello from the other side of the internet!"
packets = [{"seq": i, "data": msg[i:i + 8]} for i in range(0, len(msg), 8)]
in_flight = packets[:]; random.shuffle(in_flight)                     # different routes, different delays
print("arrival order:", [p["seq"] for p in in_flight])
received = "".join(p["data"] for p in sorted(in_flight, key=lambda p: p["seq"]))
print("reassembled:", received, "| intact:", received == msg)`,run:true}],
q:[{q:"What's the difference between a switch and a router?",a:`<p>A switch connects devices within one local network and forwards Ethernet frames by MAC address (layer 2). A router connects different networks and forwards IP packets toward their destination using routing tables (layer 3). Home "routers" combine a router, switch, Wi-Fi access point, NAT and DHCP server.</p>`,
 f:[["How does a switch learn which port a MAC address is on?","It records the source MAC of each incoming frame against the port; unknown destinations are flooded to all ports."]]}],
fx:{0:[["Your listener asks: and how does my computer know where to find this directory?","Its address comes along when you join a network: the router at home hands it out, together with your own. It's a number, so nothing has to be looked up first. If the directory doesn't answer, it looks as if the whole internet were gone, although every cable is fine. Only names that your computer asked for a moment ago may still work, because it remembers them for a while."]]}});

MORE({id:"net.url",
deep:`<p><b>Full sequence with numbers:</b> parse the URL; check HSTS and caches; DNS lookup (browser cache → OS → resolver; ~0–100 ms); TCP handshake (1 RTT); TLS 1.3 handshake (1 RTT; 0-RTT on resumption); send the HTTP request; server-side work (load balancer → app → cache/database); response streamed back (possibly compressed, from a CDN edge); browser parses HTML, discovers CSS/JS/images, fetches them (HTTP/2 multiplexed), builds DOM and CSSOM, runs JS, lays out, paints and composites. Each layer offers interview depth: be ready to zoom into any.</p>`,
ex:[{t:"Parsing a URL into its parts",code:R`from urllib.parse import urlsplit, parse_qs, quote, unquote
u = urlsplit("https://user@shop.example.com:8443/search/laptops?q=gaming%20laptop&sort=price&page=2#reviews")
for part in ("scheme", "username", "hostname", "port", "path", "query", "fragment"):
    print(f"{part:9} {getattr(u, part)}")
print("query params:", parse_qs(u.query))
print("encoding a space and an ampersand:", quote("rock & roll"), "->", unquote(quote("rock & roll")))
print("note: the #fragment is never sent to the server; the browser keeps it")`,run:true}],
q:[{q:"Roughly how long does loading a page take on a fresh connection 100 ms RTT away, and how do you make it faster?",a:R`<p>About 400 ms until the first byte of the HTML, plus the server's own time: one round trip each for DNS, TCP, TLS 1.3 and the request itself. Then come more trips for styles, scripts and pictures. Three things make it faster:</p>
<ul>
<li><b>Shorter trips.</b> A CDN near the users answers whatever can be stored there, and does the TLS handshake near them. For pages that differ for everybody, I put copies of the database or small programs into nearby regions. At 20 ms per trip, four trips take 80 ms.</li>
<li><b>Fewer trips.</b> Keep connections open, use HTTP/2 or HTTP/3, connect early to other hosts (preconnect), and let the browser keep files for a long time if their name contains a hash of the content.</li>
<li><b>Less to carry.</b> Compress, shrink the pictures, put the most important CSS into the HTML, and load scripts later if the first view doesn't need them.</li>
</ul>`,f:[["What does HTTP/3 save here?","QUIC merges the transport and TLS handshakes into one round trip (zero on resumption)."]]}]});

MORE({id:"net.osi",
deep:`<p><b>Layer by layer, with the unit of data and examples:</b> 7 Application (HTTP, DNS, SMTP), 6 Presentation (encoding, TLS is often placed here), 5 Session; in TCP/IP these merge into Application. 4 Transport: segments/datagrams (TCP, UDP; QUIC runs on top of UDP), ports. 3 Network: packets (IP, ICMP), routers. 2 Data link: frames (Ethernet, Wi-Fi), MAC addresses, switches. 1 Physical: bits on wire, fibre, radio. <b>Encapsulation:</b> each layer wraps the payload from above with its own header. Load balancers are described as L4 (TCP/UDP, IP and port) or L7 (HTTP-aware).</p>`,
ex:[{t:"Encapsulation: wrapping an HTTP request layer by layer",code:R`payload = "GET / HTTP/1.1\r\nHost: example.com\r\n\r\n"
layers = [("TCP", {"src_port": 51514, "dst_port": 80, "seq": 1001, "flags": "PSH,ACK"}),
          ("IP", {"src": "192.168.1.20", "dst": "203.0.113.10", "ttl": 64, "proto": "TCP"}),
          ("Ethernet", {"src_mac": "aa:bb:cc:00:11:22", "dst_mac": "de:ad:be:ef:00:01", "type": "IPv4"})]
frame = {"HTTP": payload.strip()}
for name, header in layers:
    frame = {name: header, "payload": frame}
def show(f, indent=0):
    for k, v in f.items():
        if isinstance(v, dict) and k == "payload": show(v, indent + 2)
        else: print(" " * indent + f"{k}: {v!r}")
show(frame)`,run:true}],
q:[{q:"In the office, you walk from one Wi-Fi access point to the next, and your download goes on. You walk out into the mobile network, and it stops. Why?",a:"<p>Because outside, my phone gets a new IP address, and a normal TCP connection doesn't survive that.</p><p>In the office, only the lowest two layers change: another radio channel, another access point. Both access points belong to the same network, so the phone keeps its address. TCP hardly notices it: perhaps it has to send a few packets again.</p><p>The mobile network changes layer 3 too. TCP knows a connection by four numbers: both addresses and both ports. A packet from the new address belongs to no connection that the server knows. And the server's packets still go to the old address.</p><p>The layers aren't quite as independent as the picture says: TCP borrows the address from the layer below. QUIC, the base of HTTP/3, gives each connection an ID of its own. So it can go on from a new address, if both sides support that.</p>",f:[["Does the download have to start from the beginning?","Not always. The program knows how many bytes it already has, and asks only for the rest, if the server supports that: <code>Range: bytes=600000000-</code>. The file mustn't have changed, so the program sends its ETag along, in <code>If-Range</code>. If that no longer fits, the whole file comes again."],["You're connected through a VPN. Does that change anything?","It can save the download, because my programs use the address inside the VPN, and that one stays the same. Only the outer packets come from a new address. WireGuard, for example, accepts that as soon as a valid packet arrives from there. For the TCP connection inside, it's only a short break."]]}],
fx:{0:[["You said the packet stays nearly the same. What does a router change in it?","The TTL, a number that every router lowers by 1. At 0 the packet is thrown away, so it can't go round in circles for ever. With IPv4, there's more. The checksum of the header has to be worked out again, because the TTL is part of it. And the router at home puts its public address in place of your private one, often with a new port. That's NAT."]]}});

MORE({id:"net.ip",
deep:`<p><b>CIDR:</b> 192.168.1.0/24 means the first 24 bits are the network; 2^(32−24) = 256 addresses, 254 usable (network and broadcast addresses reserved). <b>Private ranges</b> (RFC 1918): 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16. Loopback 127.0.0.0/8; link-local 169.254.0.0/16. <b>IPv6:</b> 128-bit addresses written in hex (2001:db8::1), no NAT needed, /64 per subnet. <b>Ports</b> identify programs: well-known 0–1023 (22 SSH, 53 DNS, 80 HTTP, 443 HTTPS), registered from 1024 up (5432 PostgreSQL, 6379 Redis), and ephemeral ports for the client side. A connection is identified by the 5-tuple (protocol, src IP, src port, dst IP, dst port).</p>`,
ex:[{t:"Subnet maths with the ipaddress module",code:R`import ipaddress
net = ipaddress.ip_network("10.20.0.0/26")
print(net, "| addresses:", net.num_addresses, "| usable hosts:", net.num_addresses - 2)
print("netmask:", net.netmask, "| first host:", next(net.hosts()), "| broadcast:", net.broadcast_address)
print("is 10.20.0.70 inside?", ipaddress.ip_address("10.20.0.70") in net)
vpc = ipaddress.ip_network("10.0.0.0/16")
print("split a /16 VPC into /20 subnets:", [str(s) for s in list(vpc.subnets(new_prefix=20))[:4]], "...")
for ip in ("192.168.1.10", "8.8.8.8", "172.20.1.1", "127.0.0.1"):
    a = ipaddress.ip_address(ip); print(f"{ip:13} private={a.is_private} loopback={a.is_loopback}")`,run:true}],
q:[{q:"You need subnets for 3 tiers across 2 availability zones within 10.0.0.0/16. How would you plan it?",a:`<p>Six subnets, sized generously: e.g. /20s (4,096 addresses each): public 10.0.0.0/20 and 10.0.16.0/20, app 10.0.32.0/20 and 10.0.48.0/20, data 10.0.64.0/20 and 10.0.80.0/20, leaving room for more zones and tiers. Avoid overlap with on-premise or peered networks.</p>`,
 f:[["Why leave room?","Subnets can't easily be resized; containers and Kubernetes pods can consume many IPs."]]}],
fx:{0:[["And how many servers fit into a /28 at AWS, the smallest subnet that you can have there?","Eleven, not fourteen. A /28 has 16 addresses, and AWS keeps five in every subnet: the first four and the last. One of them is for the router, one for DNS, one is a reserve. So small subnets waste a lot: nearly a third of a /28, but only 2% of a /24. And it isn't only servers that need addresses: load balancers and containers often take some too."]]}});

MORE({id:"net.dns",
deep:`<p><b>Record types:</b> A (IPv4), AAAA (IPv6), CNAME (alias to another name; not allowed at the zone apex), MX (mail servers with priorities), TXT (verification, SPF/DKIM), NS (authoritative servers), SOA (zone metadata), SRV (service host and port), CAA (which CAs may issue certificates). <b>TTL</b> controls caching: low TTLs allow fast failover but increase query load; lower TTLs before planned migrations. DNS uses UDP port 53 (TCP for large responses), with DoH/DoT for privacy and DNSSEC for authenticity. DNS is also used for load balancing (multiple A records, geo DNS, latency-based routing).</p>`,
ex:[{t:"Iterative DNS resolution with caching and TTLs, simulated",code:R`ROOT = {"com.": "a.gtld-servers.net"}
TLD = {"example.com.": "ns1.example-dns.net"}
AUTH = {"www.example.com.": ("CNAME", "example.com."), "example.com.": ("A", "203.0.113.10", 300)}
cache, now = {}, 0
def resolve(name, depth=0):
    pad = "  " * depth
    if name in cache and cache[name][1] > now: print(pad + f"cache hit {name}"); return cache[name][0]
    tld = "." .join(name.split(".")[-2:])
    print(pad + f"root: ask {ROOT[tld]} about {tld}")
    zone = ".".join(name.split(".")[-3:]) if name.count(".") >= 2 else name
    print(pad + f"TLD: ask {TLD[zone]} about {name}")
    rec = AUTH[name]
    if rec[0] == "CNAME": print(pad + f"authoritative: {name} is an alias for {rec[1]}"); return resolve(rec[1], depth + 1)
    print(pad + f"authoritative: {name} A {rec[1]} (TTL {rec[2]}s)")
    cache[name] = (rec[1], now + rec[2]); return rec[1]
print("->", resolve("www.example.com."))
now = 100; print("->", resolve("example.com."))
now = 400; print("->", resolve("example.com."))     # TTL expired, resolve again`,run:true}],
q:[{q:"Why can't you put a CNAME at the root of your domain (example.com), and what do providers offer instead?",a:`<p>The zone apex must hold SOA and NS records, and a CNAME can't coexist with other records for the same name. Providers offer ALIAS/ANAME or "CNAME flattening": the DNS server resolves the target itself and answers with A/AAAA records.</p>`,
 f:[["Why does this matter when using a CDN or load balancer?","Their addresses change, so you're given a hostname to point at, which needs a CNAME or an ALIAS record."]]},
 {q:"You changed a DNS record but some users still reach the old server. Why?",a:`<p>Resolvers and clients cached the old record until its TTL expires; some resolvers and applications (JVM DNS caching, browsers) cache longer than the TTL. Lower the TTL well before a migration, keep the old server running during the transition, and verify with dig against different resolvers.</p>`,
 f:[["How would you check what different resolvers return?","dig @8.8.8.8 example.com and dig @1.1.1.1 example.com, plus dig +trace to follow the delegation."]]}]});

MORE({id:"net.tcpudp",
deep:`<p><b>TCP machinery:</b> sequence numbers and acknowledgements (reliable, ordered), retransmission on timeout or three duplicate ACKs, <b>flow control</b> (receiver advertises a window so a fast sender doesn't overwhelm it), <b>congestion control</b> (slow start doubles the window each RTT until loss, then additive increase/multiplicative decrease; modern algorithms: CUBIC, BBR). <b>Head-of-line blocking:</b> a lost segment stalls delivery of everything after it. <b>UDP</b> adds only ports and a checksum: no connection, ordering or retransmission, so applications build what they need (QUIC, games, DNS, VoIP, video).</p>`,
ex:[{t:"TCP congestion control: slow start and AIMD, simulated",code:R`cwnd, ssthresh = 1, 32
losses = {9, 17}                                   # round trips where a packet is lost
for rtt in range(1, 22):
    if rtt in losses:
        ssthresh = max(cwnd // 2, 2); cwnd = ssthresh; phase = "LOSS -> halve"
    elif cwnd < ssthresh:
        cwnd *= 2; phase = "slow start (x2)"
    else:
        cwnd += 1; phase = "congestion avoidance (+1)"
    print(f"RTT {rtt:2}: cwnd={cwnd:3} {'#' * min(cwnd, 50)} {phase}")`,run:true}],
q:[{q:"How does TCP guarantee ordered, reliable delivery over an unreliable network?",a:`<p>Each byte has a sequence number; the receiver acknowledges what it has received contiguously and buffers out-of-order segments; the sender retransmits segments not acknowledged within a timeout (or after duplicate ACKs signal a gap); checksums detect corruption. The receiver delivers bytes to the application only in order.</p>`,
 f:[["What's the downside of in-order delivery?","Head-of-line blocking: one lost segment delays all data after it, even data for unrelated streams."]]}],
fx:{0:[["Then why don't the apps send everything twice, to be on the safe side?","For the sound, some apps do nearly that: each packet also carries a small copy of the piece before it. If one packet is lost, the next one fills the gap, a moment later. The picture needs far more data, so there it would cost too much. And often packets get lost because the line is full. Then twice as much data makes it worse."]]}});

MORE({id:"net.handshake",
deep:`<p><b>Opening:</b> SYN (client picks initial sequence number) → SYN-ACK → ACK: one round trip before data (TCP Fast Open can send data with the SYN). <b>Closing:</b> FIN/ACK in each direction; the side that closes first enters <b>TIME_WAIT</b> for 2×MSL (~60 s on Linux) so delayed packets from the old connection can't corrupt a new one with the same 5-tuple. Too many short-lived outbound connections exhaust ephemeral ports. <b>RST</b> aborts a connection (port closed, or app crashed). <b>Keepalives</b> detect dead peers; idle connections may be silently dropped by NATs and firewalls.</p>`,
ex:[{t:"The TCP state machine for one connection, both sides",code:R`client, server = "CLOSED", "LISTEN"
steps = [("client", "SYN", "SYN_SENT", "SYN_RCVD"), ("server", "SYN+ACK", "ESTABLISHED", "SYN_RCVD"),
         ("client", "ACK", "ESTABLISHED", "ESTABLISHED"), ("client", "data", "ESTABLISHED", "ESTABLISHED"),
         ("client", "FIN", "FIN_WAIT_1", "CLOSE_WAIT"), ("server", "ACK", "FIN_WAIT_2", "CLOSE_WAIT"),
         ("server", "FIN", "TIME_WAIT", "LAST_ACK"), ("client", "ACK", "TIME_WAIT", "CLOSED")]
for who, seg, c, s in steps:
    arrow = "-->" if who == "client" else "<--"
    client, server = c, s
    print(f"client {arrow} {seg:8} {arrow} server   client={client:12} server={server}")
print("client waits 2*MSL in TIME_WAIT, then CLOSED")`,run:true}],
q:[{q:"Your service makes many outbound HTTP calls and starts failing with 'cannot assign requested address'. Why?",a:`<p>Ephemeral port exhaustion: each new connection to the same destination uses a local port, and closed connections sit in TIME_WAIT for about a minute. With thousands of short-lived connections per second you run out of ports. Fix by reusing connections (keep-alive pools), widening the ephemeral port range, or spreading across more destination IPs.</p>`,
 f:[["Why not just disable TIME_WAIT?","It protects against stale packets corrupting new connections; tcp_tw_reuse safely reuses ports for outbound connections instead."]]},
 {q:"What's the difference between a connection timeout and a connection refused error?",a:`<p>Refused: the host answered with a RST because nothing listens on that port (fast failure). Timeout: no answer at all, typically a firewall silently dropping packets, a wrong IP, or the host being down.</p>`,
 f:[["Which would a security group blocking the port cause on AWS?","A timeout, since security groups drop packets silently."]]}],
fx:{0:[["The pool has ten connections. Suddenly all requests hang, but the database has nothing to do. What do you suspect?","Somebody holds the connections without using them. Most often it's a leak: an error comes before the line that gives the connection back, and after ten such errors the pool is empty. So return it in every case: in Python, use <code>with</code>. Or the code keeps a connection while it waits for another service. And set a time limit for the waiting: an error is easier to find than silence."]]}});

MORE({id:"net.http",
deep:`<p><b>Message anatomy:</b> request line (method, path, version), headers, blank line, optional body. <b>Methods:</b> GET (read; safe, idempotent, cacheable), POST (create/act; not idempotent), PUT (replace; idempotent), PATCH (partial update), DELETE (idempotent), HEAD, OPTIONS (CORS preflight). <b>Key headers:</b> Host, Content-Type, Content-Length, Authorization, Accept, Cache-Control, ETag/If-None-Match, Cookie/Set-Cookie, User-Agent, Location, Retry-After. HTTP is stateless; sessions are layered via cookies or tokens.</p>`,
ex:[{t:"Building and parsing a raw HTTP request and response",code:R`raw = ("POST /api/orders HTTP/1.1\r\nHost: shop.example.com\r\nContent-Type: application/json\r\n"
       "Idempotency-Key: 7f3a\r\nContent-Length: 27\r\n\r\n" '{"item": "pen", "qty": 3}\r\n')
head, body = raw.split("\r\n\r\n", 1)
lines = head.split("\r\n")
method, path, version = lines[0].split(" ")
headers = dict(l.split(": ", 1) for l in lines[1:])
print(method, path, version); print(headers); print("body:", body.strip())
import json
resp_body = json.dumps({"id": 991, "status": "created"})
response = f"HTTP/1.1 201 Created\r\nLocation: /api/orders/991\r\nContent-Type: application/json\r\nContent-Length: {len(resp_body)}\r\n\r\n{resp_body}"
print("\n" + response.replace("\r\n", "\n"))`,run:true}],
q:[{q:"How do ETags and conditional requests save bandwidth?",a:`<p>The server sends an ETag (a version identifier, often a hash) with a response. Next time, the client sends If-None-Match with that ETag; if unchanged, the server replies 304 Not Modified with no body, and the client uses its cached copy. If-Match on writes enables optimistic concurrency (412 if someone else changed it).</p>`,
 f:[["What's the difference between Cache-Control: no-cache and no-store?","no-cache allows storing but requires revalidation before use; no-store forbids storing at all."]]}]});

CON({id:"net.httpcodes",d:"net",lv:1,after:"net.http",n:"HTTP status codes you must know",
eli5:`Status codes are the server's one-number answer: 2xx "here you go", 3xx "it's over there", 4xx "you asked wrongly", 5xx "I broke". Picking the right one tells clients whether to retry, fix their request or look elsewhere.`,
body:`<table><tr><th>Code</th><th>Meaning and when to use it</th></tr>
<tr><td>200 OK</td><td>Success with a body.</td></tr><tr><td>201 Created</td><td>Resource created; include a Location header.</td></tr>
<tr><td>202 Accepted</td><td>Accepted for asynchronous processing (return a job URL).</td></tr><tr><td>204 No Content</td><td>Success, no body (DELETE, some PUTs).</td></tr>
<tr><td>301 / 308</td><td>Moved permanently (308 keeps the method). Cached by browsers.</td></tr><tr><td>302 / 307</td><td>Temporary redirect (307 keeps the method).</td></tr>
<tr><td>304 Not Modified</td><td>Conditional request: use your cached copy.</td></tr>
<tr><td>400 Bad Request</td><td>Malformed request. 422 Unprocessable: well-formed but invalid fields.</td></tr>
<tr><td>401 Unauthorized</td><td>Not authenticated (missing or bad credentials).</td></tr><tr><td>403 Forbidden</td><td>Authenticated but not allowed.</td></tr>
<tr><td>404 Not Found</td><td>No such resource (also used to hide existence).</td></tr><tr><td>405</td><td>Method not allowed on this resource.</td></tr>
<tr><td>409 Conflict</td><td>State conflict (duplicate, version mismatch). 412 Precondition Failed for If-Match.</td></tr>
<tr><td>429 Too Many Requests</td><td>Rate limited; send Retry-After.</td></tr>
<tr><td>500</td><td>Unhandled server error.</td></tr><tr><td>502 Bad Gateway</td><td>A proxy got an invalid response from upstream (app crashed, refused).</td></tr>
<tr><td>503 Service Unavailable</td><td>Overloaded or in maintenance; retry later.</td></tr><tr><td>504 Gateway Timeout</td><td>Upstream didn't respond in time.</td></tr></table>
<p><b>Retry rules:</b> retry 429, 502, 503, 504 and connection errors with exponential backoff and jitter; don't retry other 4xx (the request itself is wrong); only retry non-idempotent POSTs with an idempotency key.</p>`,
keys:["2xx success, 3xx redirect, 4xx client error, 5xx server error.","401 = who are you? 403 = I know you, and no.","502/504 come from proxies: look upstream.","Retry 429/502/503/504 with backoff; not other 4xx."],
q:[{q:"401 vs 403?",a:`<p>401 Unauthorized means the request lacks valid authentication: log in or send a valid token (the response should include WWW-Authenticate). 403 Forbidden means the server knows who you are but you don't have permission; re-authenticating won't help.</p>`,
 f:[["A login token was valid an hour ago and has expired now. Which code do you send, and what does the app do?","401, because the proof isn't valid any more: the app gets a new token and repeats the request once. After a 403 it shouldn't do that, because the user is known, and a new token with the same rights changes nothing. An app that tries anyway goes round in circles."]]},
 {q:"By mistake, you've redirected <code>/prices</code> to the wrong page with a 301. You correct it an hour later, but some visitors still land there. Why, and what now?",a:R`<p>Because their browsers have stored the 301. It means "moved for good". So they no longer ask for <code>/prices</code>, but go straight to the wrong page, and my correction never reaches them.</p><p>But they do come to the wrong page, and that one is mine. So I help them there. Sending them back to <code>/prices</code> doesn't work: the browser remembers the 301 and jumps to the wrong page again. After some rounds, it says "too many redirects". So I send them to an address that isn't stored, such as <code>/prices?v=2</code>, with a 302.</p><p>Next time, I begin with a 302. When I'm sure, I turn it into a 301 with a time limit: <code>Cache-Control: max-age=86400</code>. Then even a mistake is forgotten after a day.</p>`,f:[["What if the 301 led to somebody else's website?",R`That's much harder, because for this address, these browsers no longer ask my server. If they open another page of mine, its answer can carry the header <code>Clear-Site-Data: "cache"</code>, and most browsers then forget the 301. For all the others, I can only ask the other side to send them on to a new address of mine. So I check a 301 to another domain twice.`],["The wrong page has visitors of its own, so you can't send everybody away from it. What now?",R`Then I don't redirect, I add a line at the top: "Looking for the prices?", with a link to the new address. I can't tell the two groups apart safely, because a browser that follows a stored 301 asks for the wrong page like everybody else.`]]},
 {q:"Which status code should a rate-limited API return, and what should the client do?",a:R`<p>429, Too Many Requests, together with <code>Retry-After</code>. This header says how many seconds to wait, or until which time. The request itself was fine. It only came too early.</p>
<p>The client waits at least that long and then tries again. If the header is missing, or the answer is 429 once more, it waits longer each time: 1 second, 2, 4, 8, plus a small random part (jitter). After a few tries it gives up and reports an error.</p>
<p>Best of all, it never gets that far. Many APIs send the limit with every answer, also with the good ones: how many calls are left, and when the count starts again. The headers often have names such as <code>X-RateLimit-Remaining</code> and <code>X-RateLimit-Reset</code>, but they differ from one API to the next. If only a few calls are left, a good client slows down by itself.</p>`,
 f:[["Why add jitter?","Without it, clients that failed together retry together, causing synchronized spikes (thundering herd)."]]}],
ex:[{t:"A client retry policy driven by status codes",code:R`import random
random.seed(2)
RETRYABLE = {429, 502, 503, 504}
def call_with_retries(responses, max_tries=5, base=0.1, cap=2.0):
    for attempt in range(1, max_tries + 1):
        status = responses.pop(0)
        if status < 400: return f"attempt {attempt}: {status} success"
        if status not in RETRYABLE: return f"attempt {attempt}: {status} -> don't retry, " + ("fix the request" if status < 500 else "report it: the server has a bug")
        delay = random.uniform(0, min(cap, base * 2 ** attempt))       # full jitter
        print(f"attempt {attempt}: {status} -> retry in {delay:.2f}s")
    return "gave up"
print(call_with_retries([503, 503, 429, 200]))
print(call_with_retries([400]))
print(call_with_retries([504, 404]))
print(call_with_retries([500]))`,run:true}],
rel:{c:["net.http","web.rest","hld.api"]}});

MORE({id:"net.http2",
deep:`<p><b>HTTP/1.1:</b> text protocol; one outstanding request per connection (pipelining never caught on), so browsers open ~6 connections per host and developers bundled assets and sharded domains. <b>HTTP/2:</b> binary framing, many concurrent streams multiplexed on one TCP connection, HPACK header compression, stream priorities; but a lost TCP packet stalls all streams (TCP head-of-line blocking). <b>HTTP/3:</b> runs over QUIC on UDP: per-stream loss recovery, TLS 1.3 built in, 1-RTT (0-RTT resumed) setup, and connection migration across networks via connection IDs.</p>`,
ex:[{t:"Why multiplexing matters: loading 12 assets over different protocols (simplified model)",code:R`import math
assets, rtt, conns_h1 = 12, 100, 6               # 12 small files, 100 ms RTT
setup = 2 * rtt                                   # TCP + TLS 1.3
h1 = setup + math.ceil(assets / conns_h1) * rtt   # 6 parallel connections, one request each at a time
h2 = setup + rtt                                  # all 12 requests multiplexed on one connection
h3 = rtt + rtt                                    # QUIC: transport+TLS in one RTT, then requests
print(f"HTTP/1.1: {h1} ms | HTTP/2: {h2} ms | HTTP/3: {h3} ms")
loss_h2 = h2 + rtt                                # one lost packet stalls every stream on the TCP connection
loss_h3 = h3                                      # 11 files are on time; only the one that lost a packet waits
print(f"with one lost packet -> HTTP/2 ~{loss_h2} ms (all streams wait), HTTP/3 ~{loss_h3} ms for 11 files, ~{h3 + rtt} ms for the one that lost it")`,run:true}],
q:[{q:"With HTTP/2, should you still bundle JavaScript into one big file?",a:`<p>Less aggressively. Multiplexing makes many small requests cheap, and smaller files cache better (changing one module invalidates only its file). Bundling still helps compression and avoids deep import waterfalls, so modern builds produce a moderate number of chunks with code-splitting.</p>`,
 f:[["What HTTP/1.1-era tricks became harmful?","Domain sharding (extra connections and handshakes) and inlining everything (defeats caching)."]]}],
fx:{0:[["HTTP/1.1 runs over TCP too. Why can it be faster than HTTP/2 on a bad line?","Because the browser opens about six connections for it. A lost packet stops only one of them, and the other five go on. HTTP/2 puts everything into one connection, so the same loss stops everything. TCP also sends more slowly after each loss, and here that slows down all the files at once. On a good line, hardly anything gets lost, and HTTP/2 wins with many small files."]]}});

MORE({id:"net.tls",
deep:`<p><b>TLS 1.3 handshake:</b> ClientHello (supported ciphers, key share) → ServerHello (chosen cipher, key share), certificate, CertificateVerify (signature proving it owns the private key), Finished; both derive session keys from an ephemeral Diffie–Hellman exchange (forward secrecy: a stolen server key can't decrypt past sessions). <b>Certificates:</b> a CA signs the server's public key and domain; browsers trust a set of root CAs; chains go root → intermediate → leaf. Let's Encrypt automated free certificates (ACME). <b>mTLS:</b> both sides present certificates (service meshes). <b>SNI</b> tells the server which hostname is wanted, so one IP can serve many certificates.</p>`,
ex:[{t:"Diffie–Hellman key exchange with small numbers",code:R`p, g = 23, 5                       # public: a prime and a generator (real ones are 2048+ bits or elliptic curves)
alice_secret, bob_secret = 6, 15     # never sent
A = pow(g, alice_secret, p)          # Alice sends A
B = pow(g, bob_secret, p)            # Bob sends B
alice_key = pow(B, alice_secret, p)
bob_key = pow(A, bob_secret, p)
print(f"sent over the wire: p={p} g={g} A={A} B={B}")
print(f"Alice computes {alice_key}, Bob computes {bob_key}: same shared secret = {alice_key == bob_key}")
# An eavesdropper sees p, g, A, B but must solve the discrete log problem to get a secret.
brute = next(x for x in range(p) if pow(g, x, p) == A)
print("brute-forcing tiny numbers is easy:", brute, "-> real TLS uses numbers too big to search")`,run:true}],
q:[{q:"What is forward secrecy and how does TLS achieve it?",a:R`<p>Forward secrecy means: what somebody records today stays secret, even if they steal the server's private key next year.</p>
<p>TLS gets it by not using this key for the encryption at all. For each connection, both sides make new key pairs, exchange the public halves and work out the same secret (ephemeral Diffie-Hellman). The session keys come from that, and afterwards the secrets are thrown away. The server's long-term key only signs the handshake, to prove who is speaking. So whoever steals it can pretend to be the server from then on, but can't open old recordings.</p>
<p>In TLS 1.3, every full handshake works like this. Older versions also allowed RSA key exchange, which doesn't have this protection, and that's one reason why TLS 1.3 removed it. There's an exception: the data that a returning client sends along with its very first message (0-RTT). Whoever steals the secret of the last visit can read it.</p>`,
 f:[["Why did TLS 1.2 RSA key exchange lack it?","The client encrypted the session secret with the server's RSA public key, so the private key could decrypt any recorded handshake."]]}]});

MORE({id:"net.sockets",
deep:`<p><b>Server lifecycle:</b> socket() → bind(address, port) → listen(backlog) → accept() returns a new socket per client → recv/send → close. <b>Client:</b> socket() → connect() → send/recv → close. <b>Details that matter:</b> TCP is a byte stream, not messages, so you need framing (length prefixes or delimiters) and must loop on recv until you have a full message; send may write only part of the buffer; SO_REUSEADDR lets a restarted server bind while old connections are in TIME_WAIT; the listen backlog holds completed handshakes awaiting accept().</p>`,
ex:[{t:"Message framing over a byte stream: length-prefixed messages",code:R`import struct
def frame(msg: bytes) -> bytes: return struct.pack("!I", len(msg)) + msg       # 4-byte big-endian length
class Reader:
    def __init__(self): self.buf = b""
    def feed(self, chunk):
        self.buf += chunk; out = []
        while len(self.buf) >= 4:
            (n,) = struct.unpack("!I", self.buf[:4])
            if len(self.buf) < 4 + n: break                                # wait for the rest
            out.append(self.buf[4:4 + n]); self.buf = self.buf[4 + n:]
        return out
stream = frame(b"hello") + frame(b"a longer second message") + frame(b"bye")
r = Reader()
for chunk in (stream[:3], stream[3:12], stream[12:30], stream[30:]):   # TCP may split data anywhere
    print(f"recv {len(chunk):2} bytes -> messages: {r.feed(chunk)}")`,run:true}],
q:[{q:"Why can't you assume one send() equals one recv() on a TCP socket?",a:`<p>TCP is a byte stream: the network and kernel can split or coalesce data arbitrarily (Nagle's algorithm, MSS limits, buffer sizes). A recv may return part of a message or several messages. Applications define framing and buffer until a complete message is available.</p>`,
 f:[["How does HTTP/1.1 frame messages?","Headers end with a blank line; the body length comes from Content-Length or chunked transfer encoding."]]}]});

MORE({id:"net.nat",
deep:`<p><b>How NAT works:</b> the router rewrites outgoing packets' private source address and port to its public address and a chosen port, recording the mapping; replies to that public port are translated back. Unsolicited inbound packets match no mapping and are dropped. <b>Port forwarding</b> creates a static mapping. <b>NAT traversal</b> for peer-to-peer (WebRTC): STUN discovers your public address; hole punching has both peers send simultaneously to create mappings; TURN relays traffic when that fails (symmetric NATs). Carrier-grade NAT puts many customers behind one public IP. Cloud NAT gateways let private subnets reach the internet without being reachable.</p>`,
ex:[{t:"A NAT table translating outbound and inbound packets",code:R`import itertools
PUBLIC_IP = "203.0.113.7"; ports = itertools.count(40000); table = {}
def outbound(src_ip, src_port, dst):
    key = (src_ip, src_port, dst)
    if key not in table: table[key] = next(ports)
    print(f"out: {src_ip}:{src_port} -> {dst}  becomes  {PUBLIC_IP}:{table[key]} -> {dst}")
def inbound(src, dst_port):
    for (ip, port, dst), pub in table.items():
        if pub == dst_port and dst == src:
            print(f"in : {src} -> {PUBLIC_IP}:{dst_port}  becomes  -> {ip}:{port}"); return
    print(f"in : {src} -> {PUBLIC_IP}:{dst_port}  DROPPED (no mapping: unsolicited)")
outbound("192.168.1.20", 51000, "198.51.100.5:443")
outbound("192.168.1.31", 51000, "198.51.100.5:443")          # same private port, different public port
inbound("198.51.100.5:443", 40001)
inbound("198.51.100.9:22", 40000)                           # a stranger trying to connect in`,run:true}],
q:[{q:"How do video-call apps connect two users who are both behind NAT?",a:`<p>Using ICE: each side gathers candidates (local address, public address learned via STUN, relay address via TURN) and exchanges them through a signalling server; they try connecting with candidate pairs, using UDP hole punching. If direct paths fail (symmetric NAT, strict firewalls), traffic goes through a TURN relay.</p>`,
 f:[["Why is TURN a last resort?","All media flows through the relay server, adding latency and bandwidth costs."]]}],
fx:{0:[["How does IPv6 change this?","Devices get globally routable addresses so NAT isn't needed, but firewalls still block unsolicited inbound traffic by default."]]}});

MORE({id:"net.routing",
deep:`<p><b>Inside a network</b> (intra-domain), routers use link-state protocols like OSPF (each router learns the whole topology and runs Dijkstra) or distance-vector protocols like RIP (share distance tables with neighbours; Bellman-Ford). <b>Between networks</b>, autonomous systems (ISPs, clouds, large companies, each with an AS number) exchange reachability with <b>BGP</b>, a path-vector protocol where policy (business relationships) matters more than shortest paths. <b>Longest prefix match:</b> a router picks the most specific matching route (10.1.2.0/24 beats 10.0.0.0/8). <b>Anycast:</b> the same IP announced from many locations; BGP sends users to the nearest (DNS root servers, CDNs).</p>`,
ex:[{t:"Longest-prefix-match forwarding, and a distance-vector routing round",code:R`import ipaddress
routes = {"0.0.0.0/0": "ISP uplink", "10.0.0.0/8": "core", "10.1.0.0/16": "datacenter A", "10.1.2.0/24": "rack 12"}
table = sorted(((ipaddress.ip_network(p), hop) for p, hop in routes.items()), key=lambda r: -r[0].prefixlen)
def forward(ip):
    a = ipaddress.ip_address(ip)
    return next(f"{ip} -> {hop} (matched {net})" for net, hop in table if a in net)
for ip in ("10.1.2.9", "10.1.7.1", "10.9.9.9", "8.8.8.8"): print(forward(ip))

links = {("A", "B"): 1, ("B", "C"): 2, ("A", "C"): 5, ("C", "D"): 1}
nodes = "ABCD"; cost = lambda u, v: links.get((u, v)) or links.get((v, u))
dist = {u: {v: (0 if u == v else cost(u, v) or float("inf")) for v in nodes} for u in nodes}
for _ in range(len(nodes)):                               # neighbours exchange tables (Bellman-Ford)
    for u in nodes:
        for n in nodes:
            if cost(u, n):
                for v in nodes: dist[u][v] = min(dist[u][v], cost(u, n) + dist[n][v])
print("A's distances after convergence:", dist["A"])`,run:true}],
q:[{q:"What's anycast and why do CDNs and DNS providers use it?",a:`<p>The same IP prefix is announced via BGP from many locations; routers deliver packets to the topologically nearest one. Users automatically reach a nearby server, load spreads geographically, and DDoS traffic is absorbed across many sites. If a site fails, its announcement is withdrawn and traffic shifts elsewhere.</p>`,
 f:[["Why is anycast tricky for TCP?","A route change mid-connection could send packets to a different site that has no state for it; in practice routes are stable enough, and QUIC/connection IDs help."]]}],
fx:{0:[["Undoing one wrong command sounds easy. Why did it take Facebook hours?","Because the engineers couldn't get in. Their tools for the repair needed the same network and the same DNS that were down, so people had to go to the data centres. And they couldn't switch everything on at once, because the rush could have brought it down again. So a network needs a second way in that doesn't depend on the first one."]]}});

MORE({id:"net.proxy",
deep:`<p><b>Forward proxy:</b> acts for clients (corporate egress filtering, caching, anonymity); the server sees the proxy. <b>Reverse proxy:</b> acts for servers (nginx, Envoy, HAProxy, cloud load balancers): TLS termination, load balancing, caching, compression, rate limiting, routing by path, hiding internal topology. <b>API gateway:</b> a reverse proxy with API features (authentication, quotas, request transformation, developer keys). <b>Service mesh sidecars</b> (Envoy in Istio) proxy service-to-service traffic for mTLS, retries and telemetry. Proxies add headers like X-Forwarded-For so the backend knows the real client IP.</p>`,
ex:[{t:"A tiny reverse proxy: path routing, round-robin and X-Forwarded-For",code:R`import itertools
pools = {"/api": itertools.cycle(["api-1:8000", "api-2:8000", "api-3:8000"]), "/static": itertools.cycle(["cdn-origin:9000"])}
def reverse_proxy(client_ip, path, headers):
    prefix = next(p for p in sorted(pools, key=len, reverse=True) if path.startswith(p))
    upstream = next(pools[prefix])
    fwd = dict(headers); fwd["X-Forwarded-For"] = ", ".join(filter(None, [headers.get("X-Forwarded-For"), client_ip]))
    return f"{path:18} -> {upstream:15} XFF={fwd['X-Forwarded-For']}"
for path in ["/api/users", "/api/orders", "/static/app.js", "/api/cart", "/api/pay"]:
    print(reverse_proxy("198.51.100.4", path, {"Host": "shop.example.com"}))
print(reverse_proxy("10.0.0.5", "/api/users", {"X-Forwarded-For": "203.0.113.50"}))  # already behind a CDN`,run:true}],
q:[{q:"Why shouldn't you blindly trust the X-Forwarded-For header?",a:`<p>Clients can set it to anything. Only trust entries added by your own proxies: take the address appended by your outermost trusted proxy (counting from the right), and configure your framework with the number or addresses of trusted proxies. Otherwise attackers can spoof IPs to bypass rate limits or IP allow-lists.</p>`,
 f:[["What standard header replaces it?","Forwarded (RFC 7239), e.g. Forwarded: for=203.0.113.50;proto=https."]]}],
fx:{0:[["You said that a forward proxy can cache. How well does that work, now that nearly every site uses HTTPS?","Hardly at all. With HTTPS it only passes on encrypted bytes, so it can't see that ten people are loading the same picture. It could do that only if it opened the encryption, and then every computer in the company would have to trust its certificate. A reverse proxy usually doesn't have this problem: it belongs to the website, holds its certificate and can read every request."]]}});

CON({id:"net.troubleshoot",d:"net",lv:2,after:"net.proxy",n:"Troubleshooting network problems step by step",
eli5:`When "the site is down", work from the bottom up like checking a lamp: is it plugged in, is the switch on, is the bulb working? For networks: can I resolve the name, reach the machine, open the port, complete TLS, and get a sensible HTTP answer?`,
body:`<p><b>Layer-by-layer checklist:</b></p>
<ol><li><b>DNS:</b> <code>dig example.com</code> / <code>nslookup</code>: does the name resolve to the expected address? (NXDOMAIN, stale records, split-horizon DNS.)</li>
<li><b>Reachability:</b> <code>ping</code> (ICMP may be blocked), <code>traceroute</code>/<code>mtr</code> to see where packets stop or latency jumps.</li>
<li><b>Port:</b> <code>nc -vz host 443</code> or <code>telnet</code>: refused (nothing listening, or RST from a firewall) vs timeout (silently dropped by firewall/security group, wrong IP or route).</li>
<li><b>TLS:</b> <code>openssl s_client -connect host:443 -servername host</code>: expired certificate, wrong name, missing intermediate.</li>
<li><b>HTTP:</b> <code>curl -v</code> (status, headers, redirects, timing with <code>-w</code>): 4xx vs 5xx, 502/504 from proxies.</li>
<li><b>Server side:</b> <code>ss -tlnp</code> (is it listening, on 0.0.0.0 or only 127.0.0.1?), firewall rules, app logs, resource limits.</li>
<li><b>Packets:</b> <code>tcpdump</code>/Wireshark when all else fails: are SYNs arriving, are replies leaving?</li></ol>
<p><b>Common culprits:</b> security groups/firewalls, app bound to localhost inside a container, DNS caching, MTU issues (small requests work, large ones hang), expired certificates, proxy timeouts, and "it's always DNS".</p>`,
keys:["Go bottom-up: DNS → route → port → TLS → HTTP → app.","Refused = reached the host, nothing listening; timeout = dropped somewhere.","Bound to 127.0.0.1 inside a container = unreachable from outside.","curl -v and dig answer most questions."],
q:[{q:"Your app works on localhost inside the container but you can't reach it from the host. Why?",a:`<p>Most commonly the app listens on 127.0.0.1 (the container's own loopback), not 0.0.0.0, so connections from outside the container's network namespace are refused. Other causes: the port isn't published (-p 8080:8080), the wrong port is mapped, or a firewall blocks it. Check with ss -tlnp inside the container.</p>`,
 f:[["Why does 127.0.0.1 inside a container differ from the host's?","Each network namespace has its own loopback interface."]]},
 {q:"Small API responses work but large file downloads hang over a VPN. What might it be?",a:`<p>An MTU / path-MTU discovery problem: the VPN's encapsulation reduces the maximum packet size, large packets with Don't Fragment set are dropped, and the ICMP "fragmentation needed" messages are blocked, so the connection stalls once full-size packets are sent. Fix by lowering the MTU or clamping TCP MSS on the tunnel.</p>`,
 f:[["How can you test it?","ping with a large payload and the don't-fragment flag (ping -M do -s 1472 host) and lower the size until it works."]]},
 {q:"A user reports the site is slow. How do you find where the time goes?",a:`<p>Break the request down: curl -w with time_namelookup, time_connect, time_appconnect (TLS), time_starttransfer (TTFB) and time_total. Slow DNS points at resolvers; slow connect at distance or packet loss (mtr); slow TTFB at the server (check traces and logs); slow transfer at bandwidth or large payloads. Compare from several locations to separate user-network issues from server issues.</p>`,
 f:[["What does high TTFB with fast connect usually indicate?","Server processing time: slow queries, cold caches, overloaded workers or upstream calls."]]}],
ex:[{t:"Diagnosing from symptoms: a decision helper",code:R`def diagnose(dns_ok, connect, tls_ok=True, http=None):
    if not dns_ok: return "DNS: name doesn't resolve -> check records, TTLs, resolver (dig +trace)"
    if connect == "timeout": return "Network: packets dropped -> security group / firewall / route / old or wrong IP (is it the address you expect?)"
    if connect == "refused": return "Host reached but nothing listening -> service down, wrong port, or bound to 127.0.0.1"
    if not tls_ok: return "TLS: expired cert, hostname mismatch or missing intermediate -> openssl s_client"
    if http in (502, 503): return "Proxy can't use upstream -> app crashed/overloaded, check targets and logs"
    if http == 504: return "Upstream too slow -> slow queries, timeouts, deadlocks"
    if http and 400 <= http < 500: return "Client-side request problem -> auth, path, payload"
    return "Looks healthy at the network level -> look at app latency and traces"
cases = [dict(dns_ok=False, connect=None), dict(dns_ok=True, connect="timeout"), dict(dns_ok=True, connect="refused"),
         dict(dns_ok=True, connect="ok", tls_ok=False), dict(dns_ok=True, connect="ok", http=502), dict(dns_ok=True, connect="ok", http=200)]
for c in cases: print(c, "\n   ->", diagnose(**c))
timing = {"dns": 12, "connect": 48, "tls": 95, "ttfb": 1210, "total": 1260}           # from curl -w
print("slowest phase:", max(((k, timing[k] - prev) for k, prev in zip(list(timing)[1:], timing.values())), key=lambda x: x[1]))`,run:true}],
rel:{c:["net.url","os.linux","net.dns"]}});
