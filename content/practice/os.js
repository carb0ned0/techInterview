// Practice for the Operating systems lessons: runnable simulations of what the OS does
// (scheduling, paging, locks, semaphores, deadlock, allocators, file paths), practice questions
// and written exercises.

// ---------- os.intro ----------
P({id:"sy1",tp:"sys",c:"os.intro",t:"Keep a process table",d:"E",pr:2,p:`The kernel tracks every running process. Write <code>running(events)</code>: events are <code>("start", pid, name)</code> or <code>("exit", pid)</code>, in order. Return the names of processes still running, sorted by pid. Exiting an unknown pid does nothing.`,
sig:"running(events)",
T:[["running([('start', 7, 'bash'), ('start', 3, 'init'), ('start', 9, 'vim'), ('exit', 7)])","['init', 'vim']"],["running([])","[]"],["running([('exit', 1), ('start', 1, 'a'), ('exit', 1), ('start', 1, 'b')])","['b']"]],
h:[`A dict pid → name. Start adds, exit pops (with a default so unknown pids don't crash).`],
sol:R`def running(events):
    table = {}
    for e in events:
        if e[0] == "start":
            table[e[1]] = e[2]
        else:
            table.pop(e[1], None)
    return [table[pid] for pid in sorted(table)]`,
why:`The real process table holds much more per process (state, registers, open files, memory map), but it is a table keyed by PID.`,
w:["Keeping a list and searching it for each exit is O(n) per event.","A dict keyed by pid.",["start → table[pid] = name","exit → table.pop(pid, None)","Return names in pid order"],"PIDs get reused after a process exits: the last test reuses pid 1."]});

// ---------- os.process ----------
P({id:"sy2",tp:"sys",c:"os.process",t:"Kill a process tree",d:"M",pr:1,p:`Killing a process should also kill its children, their children, and so on. Given lists <code>pid</code> and <code>ppid</code> (parent of each process) and a <code>kill</code> target, return every pid that dies, sorted. (LeetCode 582.)`,
sig:"kill_tree(pid, ppid, kill)",
T:[["kill_tree([1, 3, 10, 5], [3, 0, 5, 3], 5)","[5, 10]"],["kill_tree([1, 3, 10, 5], [3, 0, 5, 3], 3)","[1, 3, 5, 10]"],["kill_tree([1], [0], 1)","[1]"],["kill_tree([1, 2, 3], [0, 1, 1], 2)","[2]"]],
h:[`Build parent → children, then BFS or DFS from the target.`],
sol:R`from collections import defaultdict
def kill_tree(pid, ppid, kill):
    kids = defaultdict(list)
    for p, parent in zip(pid, ppid):
        kids[parent].append(p)
    out, stack = [], [kill]
    while stack:
        p = stack.pop()
        out.append(p)
        stack.extend(kids[p])
    return sorted(out)`,
why:`Processes form a tree (every process has a parent; PID 1 is the root). Signals to a process group or cgroup reach the whole subtree.`,
w:["For each process, walking up its parents to see if it reaches kill is O(n · depth).","Invert to parent → children and walk down once.",["kids[parent].append(child)","Stack starts with kill","Pop, record, push its children"],"Orphans (whose parent died) get re-parented to init in real systems, not killed, unless you kill the group."]});

// ---------- os.concurrency ----------
P({id:"sy3",tp:"sys",c:"os.concurrency",t:"Amdahl's law",d:"E",pr:2,p:`If a fraction <code>p</code> of a program can run in parallel, the best speed-up on <code>n</code> cores is <code>1 / ((1 − p) + p / n)</code>. Write <code>speedup(p, n)</code> rounded to 2 decimals, and use it to see why 95%-parallel code can never go 20× faster.`,
sig:"speedup(p, n)",
T:[["speedup(0.5, 2)","1.33"],["speedup(0.95, 8)","5.93"],["speedup(0.95, 1000000)","20.0"],["speedup(1.0, 4)","4.0"],["speedup(0.0, 64)","1.0"]],
h:[`Translate the formula directly, then <code>round(x, 2)</code>.`],
sol:R`def speedup(p, n):
    return round(1 / ((1 - p) + p / n), 2)`,
why:`The serial part dominates: with 5% serial code, the speed-up is capped at 1 / 0.05 = 20× however many cores you add.`,
w:["Assuming n cores means n× faster ignores the serial part.","Time = serial part + parallel part / n.",["serial = 1 − p","parallel = p / n","speed-up = 1 / (serial + parallel)"],"Real code does worse than Amdahl: locks, memory bandwidth and coordination add overhead."]});

// ---------- os.race ----------
P({id:"sy4",tp:"sys",c:"os.race",t:"Replay a race condition",d:"M",pr:1,p:`Two or more threads each run <code>counter += 1</code>, which really is three steps: <b>read</b> the shared counter into a register, <b>add</b> 1 to the register, <b>write</b> the register back. <code>schedule</code> lists which thread runs its next step, one step at a time; each thread repeats read/add/write as long as it's scheduled. Return the final counter value (it starts at 0).`,
sig:"final_count(schedule)",
T:[["final_count([1, 1, 1, 2, 2, 2])","2"],["final_count([1, 2, 1, 2, 1, 2])","1"],["final_count([1, 1, 2, 2, 2, 1])","1"],["final_count([1, 1, 1, 1, 1, 1])","2"],["final_count([])","0"]],
h:[`Keep, per thread, which step comes next (0 read, 1 add, 2 write) and its register.`],
sol:R`def final_count(schedule):
    counter = 0
    step, reg = {}, {}
    for t in schedule:
        s = step.get(t, 0)
        if s == 0:
            reg[t] = counter
        elif s == 1:
            reg[t] += 1
        else:
            counter = reg[t]
        step[t] = (s + 1) % 3
    return counter`,
why:`Two increments can produce 1 instead of 2: both threads read 0 before either writes. That's a lost update, and it's why += on shared data needs a lock or an atomic operation.`,
w:["Assuming each += is indivisible hides the bug.","Model the three machine steps and interleave them.",["Per-thread step counter and register","read copies the counter, add bumps the register, write stores it","Return the counter"],"The bug depends on timing, so it appears rarely and disappears when you add print statements."]});

P({id:"sy5",tp:"sys",c:"os.race",t:"Find data races with locksets",d:"H",pr:3,p:`A data race is two accesses to the same variable from different threads, at least one a write, with no lock held by both. <code>accesses</code> is a list of <code>(thread, var, op, locks)</code> with op "r"/"w" and locks a set of lock names held at that moment. Return the sorted list of variables that have a race.`,
sig:"races(accesses)",
T:[["races([(1, 'x', 'w', {'L'}), (2, 'x', 'w', {'L'})])","[]"],["races([(1, 'x', 'w', {'L'}), (2, 'x', 'r', set())])","['x']"],["races([(1, 'x', 'r', set()), (2, 'x', 'r', set()), (1, 'y', 'w', {'A'}), (2, 'y', 'w', {'B'})])","['y']"],["races([(1, 'z', 'w', set()), (1, 'z', 'w', set())])","[]"]],
h:[`Compare every pair of accesses to the same variable.`,`Race if: different threads, at least one "w", and <code>not (locks1 &amp; locks2)</code>.`],
sol:R`def races(accesses):
    bad = set()
    for i, (t1, v1, o1, l1) in enumerate(accesses):
        for t2, v2, o2, l2 in accesses[i + 1:]:
            if v1 == v2 and t1 != t2 and "w" in (o1, o2) and not (l1 & l2):
                bad.add(v1)
    return sorted(bad)`,
why:`This is the idea behind race detectors (Eraser's lockset algorithm; ThreadSanitizer combines it with happens-before tracking).`,
w:["Running the program many times and hoping to see wrong output is unreliable.","Check the locking discipline instead: shared writes must share a lock.",["For each pair of accesses to the same variable","Different threads and at least one write?","No common lock → race"],"Two different locks (A and B) protect nothing from each other: y races."]});

// ---------- os.semaphore ----------
P({id:"sy6",tp:"sys",c:"os.semaphore",t:"Simulate a counting semaphore",d:"M",pr:2,p:`A semaphore holds a count. <code>wait</code>: if the count is above 0, decrement it and continue; otherwise the thread blocks in a FIFO queue. <code>signal</code>: if threads are blocked, wake the first one (it continues, count unchanged); otherwise increment the count. Given the initial count and ops <code>("wait", t)</code> / <code>("signal", t)</code>, return the thread ids in the order they got past wait.`,
sig:"passes(count, ops)",
T:[["passes(1, [('wait', 'A'), ('wait', 'B'), ('signal', 'A'), ('wait', 'C')])","['A', 'B']"],["passes(2, [('wait', 'A'), ('wait', 'B'), ('wait', 'C'), ('signal', 'A'), ('signal', 'B')])","['A', 'B', 'C']"],["passes(0, [('signal', 'X'), ('wait', 'A'), ('wait', 'B')])","['A']"],["passes(0, [('wait', 'A'), ('wait', 'B'), ('signal', 'Z'), ('signal', 'Z')])","['A', 'B']"]],
h:[`Keep the count and a deque of blocked threads.`],
sol:R`from collections import deque
def passes(count, ops):
    q, out = deque(), []
    for op, t in ops:
        if op == "wait":
            if count > 0:
                count -= 1
                out.append(t)
            else:
                q.append(t)
        elif q:
            out.append(q.popleft())
        else:
            count += 1
    return out`,
why:`A semaphore with count n lets n threads into a section at once: connection pools, rate limits, bounded buffers. Count 1 behaves like a lock.`,
w:["Busy-waiting (looping until the count is positive) wastes CPU.","Block in a queue and hand the permit straight to the next waiter.",["wait: count > 0 → take it, else enqueue","signal: waiter → it passes, else count += 1","Record who passes, in order"],"In the first test C blocks forever: nobody signals again. That's a hang, not a crash."]});

// ---------- os.deadlock ----------
P({id:"sy7",tp:"sys",c:"os.deadlock",t:"Detect a deadlock",d:"M",pr:1,p:`<code>holds</code> maps each thread to the set of locks it holds; <code>wants</code> maps a thread to the one lock it's waiting for. A thread waits for whoever holds that lock. Return True if some threads wait for each other in a cycle (deadlock).`,
sig:"deadlocked(holds, wants)",
T:[["deadlocked({'T1': {'A'}, 'T2': {'B'}}, {'T1': 'B', 'T2': 'A'})","True"],["deadlocked({'T1': {'A'}, 'T2': {'B'}}, {'T1': 'B'})","False"],["deadlocked({'T1': {'A'}, 'T2': {'B'}, 'T3': {'C'}}, {'T1': 'B', 'T2': 'C', 'T3': 'A'})","True"],["deadlocked({'T1': set()}, {'T1': 'Z'})","False"],["deadlocked({'T1': {'A'}, 'T2': {'B'}, 'T3': {'C'}}, {'T1': 'B', 'T2': 'C'})","False"]],
h:[`Build a wait-for graph: thread → the thread holding the lock it wants.`,`Each thread waits for at most one other, so just follow the chain and see whether you come back to a thread you've seen.`],
sol:R`def deadlocked(holds, wants):
    owner = {lock: t for t, locks in holds.items() for lock in locks}
    waits_for = {t: owner[l] for t, l in wants.items() if l in owner}
    for start in waits_for:
        seen, t = set(), start
        while t in waits_for:
            if t in seen:
                return True
            seen.add(t)
            t = waits_for[t]
    return False`,
why:`Deadlock needs all four Coffman conditions: mutual exclusion, hold and wait, no preemption, circular wait. Breaking any one prevents it; ordering locks breaks circular wait.`,
w:["Timeouts hide deadlocks but don't find them.","Wait-for graph + cycle detection.",["owner[lock] = thread holding it","waits_for[t] = owner of the lock t wants","Follow the chain from each thread; revisiting a thread means a cycle"],"A thread waiting for a free lock (T1 wants Z) isn't deadlocked."]});

P({id:"sy8",tp:"sys",c:"os.deadlock",t:"Banker's algorithm: find a safe order",d:"H",pr:2,p:`Banker's algorithm avoids deadlock by only granting requests that keep the system "safe". Given <code>available</code> (free units of each resource), and per process <code>alloc</code> (what it holds) and <code>need</code> (what it may still ask for), return a safe order of process indexes (always pick the <b>lowest</b> runnable index next) or None if none exists.`,
sig:"safe_order(available, alloc, need)",
T:[["safe_order([3, 3, 2], [[0, 1, 0], [2, 0, 0], [3, 0, 2], [2, 1, 1], [0, 0, 2]], [[7, 4, 3], [1, 2, 2], [6, 0, 0], [0, 1, 1], [4, 3, 1]])","[1, 3, 0, 2, 4]"],["safe_order([0, 0], [[1, 0], [0, 1]], [[0, 1], [1, 0]])","None"],["safe_order([1], [[0]], [[1]])","[0]"]],
h:[`Repeatedly find the lowest-index unfinished process whose need ≤ available (element-wise).`,`When it finishes, it returns its allocation: available += alloc[i].`],
sol:R`def safe_order(available, alloc, need):
    work, done, order = list(available), [False] * len(alloc), []
    while len(order) < len(alloc):
        for i in range(len(alloc)):
            if not done[i] and all(n <= w for n, w in zip(need[i], work)):
                work = [w + a for w, a in zip(work, alloc[i])]
                done[i] = True
                order.append(i)
                break
        else:
            return None
    return order`,
why:`If every process can finish in some order using what's free plus what finishers release, no deadlock can occur. Real OSes rarely run it (needs must be known up front), but it's the classic avoidance idea.`,
w:["Granting any request that fits right now can still lead to deadlock later.","Simulate finishing processes one at a time.",["work = available","Find the lowest i not done with need[i] ≤ work","work += alloc[i], mark done; if none fits → None"],"The for–else returns None only when a full pass finds nobody runnable."]});

// ---------- os.scheduling ----------
P({id:"sy9",tp:"sys",c:"os.scheduling",t:"FCFS waiting times",d:"E",pr:1,p:`First-come, first-served: processes run to completion in arrival order. <code>procs</code> is a list of <code>(name, arrival, burst)</code> sorted by arrival. Return a dict name → waiting time (start time − arrival). The CPU sits idle if nothing has arrived yet.`,
sig:"fcfs(procs)",
T:[["fcfs([('A', 0, 24), ('B', 1, 3), ('C', 2, 3)])","{'A': 0, 'B': 23, 'C': 25}"],["fcfs([('A', 0, 2), ('B', 5, 1)])","{'A': 0, 'B': 0}"],["fcfs([])","{}"]],
h:[`Track the clock; each process starts at max(clock, arrival).`],
sol:R`def fcfs(procs):
    clock, wait = 0, {}
    for name, arrival, burst in procs:
        start = max(clock, arrival)
        wait[name] = start - arrival
        clock = start + burst
    return wait`,
why:`The first test is the convoy effect: two short jobs stuck behind one long job. Average wait 16; running the short ones first would make it 3.`,
w:["Forgetting idle time makes processes start before they arrive.","A running clock.",["start = max(clock, arrival)","wait = start − arrival","clock = start + burst"],"FCFS is simple and fair in order, but terrible for short jobs behind long ones."]});

P({id:"sy10",tp:"sys",c:"os.scheduling",t:"Round-robin finish times",d:"M",pr:1,p:`All processes arrive at time 0 in the given order. Round robin runs each for at most <code>q</code> time units, then moves it to the back of the queue if unfinished. <code>bursts</code> maps name → CPU time needed (in queue order). Return a dict name → finish time.`,
sig:"round_robin(bursts, q)",
T:[["round_robin({'A': 5, 'B': 3, 'C': 1}, 2)","{'C': 5, 'B': 8, 'A': 9}"],["round_robin({'A': 4}, 10)","{'A': 4}"],["round_robin({'A': 2, 'B': 2}, 1)","{'A': 3, 'B': 4}"],["round_robin({}, 3)","{}"]],
h:[`A deque of [name, remaining]. Pop, run min(q, remaining), push back if anything is left.`],
sol:R`from collections import deque
def round_robin(bursts, q):
    queue, t, done = deque(bursts.items()), 0, {}
    while queue:
        name, left = queue.popleft()
        run = min(q, left)
        t += run
        if left - run:
            queue.append((name, left - run))
        else:
            done[name] = t
    return done`,
why:`Round robin bounds how long anyone waits for a turn (good response time), at the cost of more context switches. The quantum is the knob: too small means switching overhead, too big becomes FCFS.`,
w:["Running each to completion is FCFS.","Queue with time slices.",["Pop the front process","Run min(q, remaining), advance the clock","Unfinished → back of the queue; finished → record time"],"Dicts keep insertion order, so the returned dict lists processes by finish time."]});

P({id:"sy11",tp:"sys",c:"os.scheduling",t:"Shortest job first",d:"M",pr:2,p:`Non-preemptive SJF: whenever the CPU is free, run the arrived process with the shortest burst (ties: earliest arrival, then name). <code>procs</code> is <code>(name, arrival, burst)</code>. Return the names in the order they run.`,
sig:"sjf(procs)",
T:[["sjf([('A', 0, 8), ('B', 1, 4), ('C', 2, 9), ('D', 3, 5)])","['A', 'B', 'D', 'C']"],["sjf([('A', 0, 3), ('B', 0, 1), ('C', 0, 2)])","['B', 'C', 'A']"],["sjf([('A', 5, 1), ('B', 0, 2)])","['B', 'A']"],["sjf([])","[]"]],
h:[`Sort by arrival; push arrived processes into a heap keyed by (burst, arrival, name).`,`If the heap is empty, jump the clock to the next arrival.`],
sol:R`import heapq
def sjf(procs):
    procs = sorted(procs, key=lambda p: p[1])
    heap, order, t, i = [], [], 0, 0
    while i < len(procs) or heap:
        while i < len(procs) and procs[i][1] <= t:
            name, arr, burst = procs[i]
            heapq.heappush(heap, (burst, arr, name))
            i += 1
        if not heap:
            t = procs[i][1]
            continue
        burst, arr, name = heapq.heappop(heap)
        order.append(name)
        t += burst
    return order`,
why:`SJF minimises average waiting time, but needs to know burst lengths (OSes estimate them from history) and can starve long jobs.`,
w:["Picking the shortest job overall ignores which jobs have arrived.","Heap of arrived jobs keyed by burst.",["Add all arrived jobs to the heap","Empty heap → jump to the next arrival","Pop the shortest, run it to completion"],"Long jobs can starve if short ones keep arriving; aging fixes that."]});

// ---------- os.vm ----------
P({id:"sy12",tp:"sys",c:"os.vm",t:"Translate a virtual address",d:"E",pr:1,p:`With pages of <code>page_size</code> bytes (a power of two), a virtual address splits into a page number and an offset. <code>table</code> maps page number → frame number. Return the physical address, or the string "page fault" if the page isn't mapped.`,
sig:"translate(addr, page_size, table)",
T:[["translate(5000, 4096, {1: 7})","29576"],["translate(100, 4096, {0: 2})","8292"],["translate(9000, 4096, {0: 1, 1: 3})","'page fault'"],["translate(4096, 4096, {1: 0})","0"]],
h:[`page = addr // page_size, offset = addr % page_size.`,`physical = frame * page_size + offset.`],
sol:R`def translate(addr, page_size, table):
    page, offset = divmod(addr, page_size)
    if page not in table:
        return "page fault"
    return table[page] * page_size + offset`,
why:`Hardware does this on every memory access with bit shifts (page size is a power of two), and caches recent translations in the TLB.`,
w:["Mapping every byte separately would need a table as big as memory.","Map whole pages; the offset passes through unchanged.",["page, offset = divmod(addr, page_size)","Missing page → page fault (the OS loads it or kills the process)","frame * page_size + offset"],"5000 = page 1, offset 904; frame 7 → 7 × 4096 + 904 = 29576."]});

P({id:"sy13",tp:"sys",c:"os.vm",t:"LRU page replacement",d:"M",pr:1,p:`Memory holds <code>frames</code> pages. For each page reference: if it's in memory, it's a hit; otherwise it's a fault, and if memory is full the <b>least recently used</b> page is evicted. Return the number of page faults.`,
sig:"lru_faults(refs, frames)",
T:[["lru_faults([7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2], 3)","9"],["lru_faults([1, 2, 1, 2], 2)","2"],["lru_faults([1, 2, 3, 4], 1)","4"],["lru_faults([], 3)","0"]],
h:[`An OrderedDict keeps pages in recency order: move_to_end on a hit, popitem(last=False) to evict.`],
sol:R`from collections import OrderedDict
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
why:`LRU bets that recently used pages will be used again soon (temporal locality). Real kernels approximate it with the cheaper clock algorithm.`,
w:["A list with remove/append is O(frames) per access.","OrderedDict as a recency queue.",["Hit → move_to_end","Miss → fault; full → evict the oldest","Insert the page"],"The same structure is an LRU cache: LeetCode 146."]});

P({id:"sy14",tp:"sys",c:"os.vm",t:"FIFO replacement and Belady's anomaly",d:"M",pr:2,p:`FIFO evicts the page that has been in memory longest, regardless of use. Write <code>fifo_faults(refs, frames)</code>. Then run the tests and notice something odd about 3 frames versus 4.`,
sig:"fifo_faults(refs, frames)",
T:[["fifo_faults([1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5], 3)","9"],["fifo_faults([1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5], 4)","10"],["fifo_faults([1, 1, 1], 1)","1"],["fifo_faults([], 2)","0"]],
h:[`A set for membership and a deque for arrival order. Hits don't change the order.`],
sol:R`from collections import deque
def fifo_faults(refs, frames):
    mem, order, faults = set(), deque(), 0
    for p in refs:
        if p in mem:
            continue
        faults += 1
        if len(mem) == frames:
            mem.discard(order.popleft())
        mem.add(p)
        order.append(p)
    return faults`,
why:`Belady's anomaly: with FIFO, more memory can cause more faults (9 with 3 frames, 10 with 4). LRU and the optimal algorithm never do this.`,
w:["Updating order on hits turns FIFO into LRU.","Evict by arrival time only.",["Hit → nothing","Miss → fault; full → evict the oldest arrival","Add the page to the set and the deque"],"Intuition says more frames always help. For FIFO it's false."]});

// ---------- os.stackheap ----------
P({id:"sy15",tp:"sys",c:"os.stackheap",t:"How deep does the stack get?",d:"E",pr:2,p:`Each function call pushes a stack frame; each return pops one. Given a trace of <code>"call"</code> and <code>"ret"</code> events, return the maximum number of frames on the stack at once. Return -1 if the trace ever returns with an empty stack.`,
sig:"max_depth(trace)",
T:[["max_depth(['call', 'call', 'ret', 'call', 'call', 'ret', 'ret', 'ret'])","3"],["max_depth([])","0"],["max_depth(['ret'])","-1"],["max_depth(['call'] * 5)","5"]],
h:[`A counter: +1 on call, −1 on ret, track the maximum.`],
sol:R`def max_depth(trace):
    depth = best = 0
    for e in trace:
        depth += 1 if e == "call" else -1
        if depth < 0:
            return -1
        best = max(best, depth)
    return best`,
why:`Deep recursion overflows the fixed-size stack (8 MB by default on Linux; Python stops at about 1000 frames with RecursionError). The heap has no such small limit.`,
w:["Storing the whole stack isn't needed to know its height.","A running depth counter.",["call → depth += 1","ret → depth −= 1 (negative means a bad trace)","Track the maximum"],"Each recursive call costs a frame: recursing over a million-element list overflows."]});

P({id:"sy16",tp:"sys",c:"os.stackheap",t:"A first-fit memory allocator",d:"H",pr:2,p:`Simulate a heap of <code>size</code> bytes starting at address 0. Ops are <code>("alloc", n)</code> and <code>("free", addr)</code>. alloc uses <b>first fit</b>: the lowest-address free gap big enough, and returns its address (or -1 if none fits). free releases the block that starts at addr. Return the list of results of the alloc ops.`,
sig:"allocator(size, ops)",
T:[["allocator(100, [('alloc', 30), ('alloc', 30), ('free', 0), ('alloc', 20), ('alloc', 20), ('alloc', 50)])","[0, 30, 0, 60, -1]"],["allocator(10, [('alloc', 10), ('alloc', 1)])","[0, -1]"],["allocator(10, [('alloc', 4), ('alloc', 4), ('free', 0), ('free', 4), ('alloc', 10)])","[0, 4, 0]"],["allocator(100, [('alloc', 40), ('alloc', 20), ('alloc', 40), ('free', 0), ('free', 60), ('alloc', 60)])","[0, 40, 60, -1]"]],
h:[`Keep a dict of used blocks start → length. To allocate, walk the used blocks in address order and check each gap.`],
sol:R`def allocator(size, ops):
    used, out = {}, []
    for op, v in ops:
        if op == "free":
            used.pop(v, None)
            continue
        pos, got = 0, -1
        for start in sorted(used):
            if start - pos >= v:
                got = pos
                break
            pos = start + used[start]
        if got == -1 and size - pos >= v:
            got = pos
        if got != -1:
            used[got] = v
        out.append(got)
    return out`,
why:`In the last test 80 bytes are free, but in two gaps of 40, so a 60-byte request fails. That's fragmentation, and it's why allocators use size classes, coalescing and compaction.`,
w:["A bitmap of every byte is simple but slow for big heaps.","Used blocks sorted by address; the gaps between them are the free space.",["Walk used blocks in order, tracking the end of the previous one","First gap ≥ n wins; else try the space after the last block","Record the block, or return -1"],"Freeing two neighbours must leave one big gap: computing gaps from used blocks does that for free."]});

// ---------- os.syscalls ----------
P({id:"sy17",tp:"sys",c:"os.syscalls",t:"Summarise an strace log",d:"E",pr:2,p:`<code>strace</code> prints one system call per line, like <code>openat(AT_FDCWD, "a.txt", O_RDONLY) = 3</code>. Write <code>top_calls(lines)</code> returning <code>(name, count)</code> pairs sorted by count descending, then name. Skip lines that don't look like a call (no "(").`,
sig:"top_calls(lines)",
T:[["top_calls(['openat(AT_FDCWD, \"a\", O_RDONLY) = 3', 'read(3, \"hi\", 4096) = 2', 'read(3, \"\", 4096) = 0', 'close(3) = 0'])","[('read', 2), ('close', 1), ('openat', 1)]"],["top_calls(['+++ exited with 0 +++'])","[]"],["top_calls(['write(1, \"x\", 1) = 1'] * 3)","[('write', 3)]"]],
h:[`The name is everything before the first "(".`,`Counter, then sort with key <code>(-count, name)</code>.`],
sol:R`from collections import Counter
def top_calls(lines):
    c = Counter(line.split("(", 1)[0].strip() for line in lines if "(" in line)
    return sorted(c.items(), key=lambda kv: (-kv[1], kv[0]))`,
why:`strace -c and this kind of summary find programs that make too many tiny reads/writes (fix: buffering) or keep reopening files.`,
w:["Reading the raw log by eye doesn't scale past a few hundred lines.","Extract the name, count, sort.",["name = text before the first '('","Counter over all lines that contain '('","Sort by (-count, name)"],"A read returning 0 means end of file, not an error."]});

// ---------- os.fs ----------
P({id:"sy18",tp:"sys",c:"os.fs",t:"Simplify a Unix path",d:"M",pr:1,p:`Return the canonical form of an absolute path: collapse repeated slashes, drop ".", and let ".." go up one directory (going above "/" stays at "/"). No trailing slash except for root. (LeetCode 71.)`,
sig:"simplify(path)",
T:[["simplify('/home//user/./docs/../pics/')","'/home/user/pics'"],["simplify('/../')","'/'"],["simplify('/a/b/c/../../..')","'/'"],["simplify('/...')","'/...'"],["simplify('/a/./b/../../c/')","'/c'"]],
h:[`Split on "/" and use a stack of directory names.`],
sol:R`def simplify(path):
    stack = []
    for part in path.split("/"):
        if part == "..":
            if stack:
                stack.pop()
        elif part and part != ".":
            stack.append(part)
    return "/" + "/".join(stack)`,
why:`The kernel resolves paths component by component like this (plus symlinks and permissions). Getting it wrong in a web server enables path-traversal attacks.`,
w:["String replacement of '/../' misses many cases.","Stack of components.",["Split on '/'","'' or '.' → skip; '..' → pop if possible; else push","Join with '/'"],"'...' is a valid file name, not a parent reference."]});

P({id:"sy19",tp:"sys",c:"os.fs",t:"Disk usage per directory (du)",d:"M",pr:2,p:`<code>files</code> maps file paths like <code>"/a/b/x.txt"</code> to sizes. Return a dict of every directory (including "/") to the total size of all files under it, recursively.`,
sig:"du(files)",
T:[["du({'/a/x': 10, '/a/b/y': 5, '/c': 1})","{'/': 16, '/a': 15, '/a/b': 5}"],["du({})","{}"],["du({'/f': 3})","{'/': 3}"]],
h:[`For each file, add its size to every ancestor directory: "/", "/a", "/a/b", ...`],
sol:R`def du(files):
    total = {}
    for path, size in files.items():
        parts = path.strip("/").split("/")[:-1]
        dirs = ["/"] + ["/" + "/".join(parts[:i]) for i in range(1, len(parts) + 1)]
        for d in dirs:
            total[d] = total.get(d, 0) + size
    return total`,
why:`du walks the tree and sums sizes bottom-up. Real disk usage counts whole blocks, so a 1-byte file uses 4 KB.`,
w:["Recomputing each directory by scanning all files is O(dirs × files).","Each file contributes to all its ancestors once.",["Split the path into directories","Build every prefix: '/', '/a', '/a/b'","Add the size to each"],"An empty dict for no files: there's nothing to report, not even '/'."]});

// ---------- os.linux ----------
P({id:"sy20",tp:"sys",c:"os.linux",t:"chmod: symbolic to octal",d:"E",pr:1,p:`Convert a permission string like <code>"rwxr-x---"</code> (owner, group, others) to its octal form <code>"750"</code>, the number you'd pass to <code>chmod</code>.`,
sig:"to_octal(perms)",
T:[["to_octal('rwxr-x---')","'750'"],["to_octal('rw-r--r--')","'644'"],["to_octal('---------')","'000'"],["to_octal('rwxrwxrwx')","'777'"]],
h:[`Each group of three is a number: r = 4, w = 2, x = 1.`],
sol:R`def to_octal(perms):
    out = ""
    for i in range(0, 9, 3):
        r, w, x = perms[i:i + 3]
        out += str((r == "r") * 4 + (w == "w") * 2 + (x == "x") * 1)
    return out`,
why:`644 (owner can write, everyone reads) for files and 755 for directories and scripts are the defaults you'll set most often. 777 is almost always a mistake.`,
w:["Memorising every combination doesn't scale.","Three bits per group: 4 + 2 + 1.",["Take the string three characters at a time","Add 4 for r, 2 for w, 1 for x","Join the three digits"],"x on a directory means 'may enter it', not 'execute'."]});

P({id:"sy21",tp:"sys",c:"os.linux",t:"Write your own wc",d:"E",pr:2,p:`Implement <code>wc(text)</code> returning <code>(lines, words, chars)</code> like the Unix tool: lines = number of newline characters, words = whitespace-separated words, chars = length of the text.`,
sig:"wc(text)",
T:[["wc('hello world\\nbye\\n')","(2, 3, 16)"],["wc('')","(0, 0, 0)"],["wc('no newline')","(0, 2, 10)"],["wc('  spaced   out  \\n\\n')","(2, 2, 18)"]],
h:[`<code>text.count("\\n")</code>, <code>len(text.split())</code>, <code>len(text)</code>.`],
sol:R`def wc(text):
    return text.count("\n"), len(text.split()), len(text)`,
why:`Unix tools do one thing each and combine through pipes: <code>grep ERROR app.log | wc -l</code> counts error lines.`,
w:["Splitting on single spaces miscounts repeated spaces.","split() with no argument splits on any run of whitespace.",["lines = count of '\\n'","words = len(text.split())","chars = len(text)"],"wc -l counts newlines, so a last line without one isn't counted."]});

// ---------- os.ipc ----------
P({id:"sy22",tp:"sys",c:"os.ipc",t:"Length-prefixed message framing",d:"M",pr:1,p:`Pipes and TCP sockets carry a stream of bytes, not messages: one read can return half a message or two and a half. A common fix is a 4-byte big-endian length prefix before each message. Write <code>decode(chunks)</code>: given the byte chunks as they arrived, return the list of complete messages (bytes). Leftover incomplete data is ignored.`,
sig:"decode(chunks)",
setup:R`def frame(*msgs):
    return b"".join(len(m).to_bytes(4, "big") + m for m in msgs)
S = frame(b"hi", b"hello")`,
T:[["decode([S])","[b'hi', b'hello']"],["decode([S[:3], S[3:7], S[7:]])","[b'hi', b'hello']"],["decode([frame(b'') + frame(b'x')[:3]])","[b'']"],["decode([])","[]"]],
h:[`Accumulate into a buffer. While the buffer holds ≥ 4 bytes and the full message, cut it out.`,`<code>int.from_bytes(buf[:4], "big")</code>.`],
sol:R`def decode(chunks):
    buf, out = b"", []
    for c in chunks:
        buf += c
        while len(buf) >= 4:
            n = int.from_bytes(buf[:4], "big")
            if len(buf) < 4 + n:
                break
            out.append(buf[4:4 + n])
            buf = buf[4 + n:]
    return out`,
why:`Every protocol over a byte stream needs framing: length prefixes (gRPC, Kafka, Postgres), delimiters (newline-delimited JSON, HTTP headers) or fixed sizes.`,
w:["Treating each recv() as one message works on localhost and breaks on real networks.","Buffer, then cut complete frames.",["buf += chunk","While ≥ 4 bytes: read the length n","If 4 + n bytes are present, emit and remove; else wait"],"A zero-length message is valid and must not stall the loop."]});

// ---------- os.io ----------
P({id:"sy23",tp:"sys",c:"os.io",t:"A tiny event loop",d:"M",pr:2,p:`An event loop runs many tasks on one thread by switching whenever a task pauses. Here each task is a generator; every <code>yield</code> is a pause point. Write <code>run(tasks)</code>: take tasks in round-robin order, advance each to its next yield, record the yielded value, and drop a task when it finishes. Return all yielded values in order.`,
sig:"run(tasks)",
setup:R`def worker(name, n):
    for i in range(n):
        yield f"{name}{i}"
def mk():
    return [worker("a", 3), worker("b", 1), worker("c", 2)]`,
T:[["run(mk())","['a0', 'b0', 'c0', 'a1', 'c1', 'a2']"],["run([])","[]"],["run([worker('x', 2)])","['x0', 'x1']"]],
h:[`A deque of generators. <code>next(g)</code> runs it to the next yield; StopIteration means it's done.`],
sol:R`from collections import deque
def run(tasks):
    q, out = deque(tasks), []
    while q:
        g = q.popleft()
        try:
            out.append(next(g))
        except StopIteration:
            continue
        q.append(g)
    return out`,
why:`asyncio works the same way: coroutines pause at await, and the loop resumes whichever one's I/O is ready (using epoll/kqueue to find out).`,
w:["One thread per task costs memory and context switches when there are thousands.","Cooperative switching at explicit pause points.",["Queue of generators","next(g): record the value, put g back","StopIteration: drop g"],"A task that never yields (a long loop or blocking call) freezes every other task."]});

// ---------- os.containers ----------
P({id:"sy24",tp:"sys",c:"os.containers",t:"CPU limits and throttling",d:"E",pr:3,p:`A container's CPU limit is set as <code>quota</code> microseconds of CPU time per <code>period</code> microseconds (cgroups). Write <code>throttled(quota, period, usage)</code>: <code>usage</code> lists the CPU microseconds the container wanted in each period. Return how many periods it was throttled in (wanted more than the quota).`,
sig:"throttled(quota, period, usage)",
T:[["throttled(50000, 100000, [30000, 60000, 50000, 120000])","2"],["throttled(200000, 100000, [150000, 210000])","1"],["throttled(100000, 100000, [])","0"]],
h:[`A period is throttled when usage &gt; quota. (quota / period = how many CPUs: 200000/100000 means 2 CPUs.)`],
sol:R`def throttled(quota, period, usage):
    return sum(1 for u in usage if u > quota)`,
why:`A container limited to 0.5 CPU that briefly needs more gets paused until the next 100 ms period: a classic cause of mysterious latency spikes.`,
w:["Average usage can be under the limit while bursts are still throttled.","Check each period separately.",["For each period's usage","Over the quota → throttled","Count them"],"Multi-threaded apps can burn the whole quota early in the period, then stall for the rest."]});

// ---------- practice sets ----------
PRAC("os.intro", {x:[["Explain the OS to a new teammate", "In 5–6 sentences, explain what the operating system does when you double-click a program, from the click to the window appearing. Mention the kernel, processes, memory and files.", "The click is an input event the OS delivers to the desktop program, which asks the kernel to start a new process (fork/exec or CreateProcess). The kernel creates a process: an ID, a virtual address space, and a table of open files. The loader maps the program's executable and its shared libraries into that address space, sets up a stack, and the scheduler starts running its first thread. Memory pages are loaded lazily, on first use (page faults). The program asks the kernel, through system calls, to open files and talk to the window system, which draws the window. The kernel keeps juggling the CPU between this and every other process."]], q:[
["What's the difference between the kernel and the operating system?", "The kernel is the core that runs with full hardware privileges: scheduling, memory management, device drivers, system calls. The operating system is the kernel plus the user-space pieces around it: shell, libraries (libc), init system, utilities, and often a GUI."],
["Why do CPUs have user mode and kernel mode?", "To protect the system from programs. In user mode, instructions that touch hardware or other processes' memory are forbidden; a program must ask the kernel through a system call. A crashing or malicious program can then only hurt itself."],
["Monolithic kernel vs microkernel: what's the trade-off?", "Monolithic (Linux): drivers, file systems and networking run inside the kernel, fast but a driver bug can crash everything. Microkernel (seL4, QNX, partly macOS's XNU): only the minimum in the kernel, other services as user processes; more robust and secure, but message passing adds overhead."],
["What's an interrupt, and why does the OS need them?", "A signal from hardware (a key press, a packet, a timer) that makes the CPU stop what it's doing and run a kernel handler. The timer interrupt is how the OS takes the CPU back from a program that never gives it up (preemptive multitasking)."],
["Name the main resources the OS manages and how it shares each one.", "CPU: time-sliced by the scheduler. Memory: virtual memory gives each process its own address space. Storage: file systems with permissions. Devices: drivers with access control. Network: sockets multiplexed by port."],
]});
PRAC("os.process", {x:[["Process or thread?", "For each, choose processes or threads and explain: (1) a web browser isolating tabs, (2) a game engine's physics and rendering, (3) a Python web server handling CPU-heavy image resizing, (4) a database handling many client connections.", "(1) Processes: a crashing or compromised tab can't touch other tabs (Chrome's site isolation). (2) Threads: they share large in-memory game state and need fast communication. (3) Processes: the GIL stops Python threads running CPU work in parallel (multiprocessing or a worker pool). (4) Either: Postgres uses a process per connection (isolation, simple); MySQL uses threads (cheaper per connection). Connection pooling matters more than the choice."]], q:[
["What's the difference between a process and a thread?", "A process is a running program with its own address space, file descriptors and resources. Threads live inside a process and share its memory and files, but each has its own stack, registers and program counter. Threads are cheaper to create and switch between; processes are isolated from each other."],
["What happens during a context switch, and why is it expensive?", "The kernel saves the running thread's registers and program counter, picks the next thread, and restores its state. Switching processes also changes the address space (flushing TLB entries). The hidden cost is cold caches: the new thread's data isn't in the CPU cache yet."],
["Explain fork() and exec() and why Unix splits them.", "fork() creates a copy of the current process (copy-on-write, so it's cheap). exec() replaces the current program with a new one. Splitting them lets the child set things up between the two: redirect stdout to a file, change directory, drop privileges. That's how shells implement pipes and redirection."],
["What's a zombie process, and what's an orphan?", "A zombie has exited but its parent hasn't read its exit status with wait(), so its entry stays in the process table. An orphan's parent died first; it's adopted by init (PID 1), which reaps it. Lots of zombies mean a parent with a bug."],
["What are the process states?", "New, ready (waiting for a CPU), running, blocked/waiting (for I/O or an event), and terminated. The scheduler moves processes between ready and running; I/O moves them to blocked and back to ready."],
]});
PRAC("os.concurrency", {q:[
["Concurrency vs parallelism in one sentence each, with an example.", "Concurrency is dealing with many things at once by interleaving them: one cook juggling several dishes, or an async server on one core. Parallelism is doing many things at the same instant: several cooks, or a computation split across 8 cores."],
["Is a single-core machine capable of concurrency? Of parallelism?", "Concurrency yes: the OS interleaves threads quickly, so many tasks make progress. Parallelism no: only one instruction stream runs at any instant (ignoring tricks inside the CPU like pipelining)."],
["When does adding threads make a program slower?", "When work is CPU-bound and there are more threads than cores (context switching), when threads fight over a lock (contention), when they write to data on the same cache line (false sharing), or in CPython for CPU-bound work because of the GIL."],
["I/O-bound vs CPU-bound: which concurrency tool fits each in Python?", "I/O-bound (network calls, disk): asyncio or threads, since the waiting releases the GIL. CPU-bound (image processing, number crunching): multiprocessing, or native code (NumPy) that releases the GIL."],
["What does Amdahl's law tell you before you parallelise something?", "The serial fraction caps the speed-up: if 10% must run serially, you'll never beat 10× however many cores you add. Measure and shrink the serial part first."],
]});
PRAC("os.race", {q:[
["What's a race condition? Give a non-programming analogy.", "The result depends on the timing of operations that run concurrently. Analogy: two people check a shared calendar, both see 3 pm free, and both book it."],
["What's a critical section, and what properties should a solution have?", "Code that accesses shared state and must not run in more than one thread at once. A good solution gives mutual exclusion, progress (if nobody's inside, someone waiting can enter), and bounded waiting (no starvation)."],
["Why doesn't <code>if not exists(file): create(file)</code> work safely with multiple processes?", "It's check-then-act: another process can create the file between the check and the create (a TOCTOU race). Use an atomic operation instead: open with O_CREAT | O_EXCL, or let a unique database constraint decide."],
["Mutex vs spinlock: when would you use each?", "A mutex puts a waiting thread to sleep: best when the lock may be held for a while. A spinlock busy-waits: only worth it for very short critical sections on multi-core machines (inside kernels), where sleeping and waking costs more than spinning."],
["What are atomic operations, and how do they avoid locks?", "Single instructions that read-modify-write memory indivisibly, such as compare-and-swap or fetch-and-add. Lock-free counters and queues are built from them. In Python, operations like list.append are effectively atomic because of the GIL, but += on a shared int isn't."],
]});
PRAC("os.semaphore", {x:[["Producer–consumer on paper", "Design a bounded buffer of size N shared by producers and consumers using semaphores. Name each semaphore, its initial value, and write the steps for put and get.", "Three semaphores: <code>empty = N</code> (free slots), <code>full = 0</code> (filled slots), <code>mutex = 1</code> (protects the buffer). <b>put(x):</b> wait(empty); wait(mutex); add x; signal(mutex); signal(full). <b>get():</b> wait(full); wait(mutex); remove x; signal(mutex); signal(empty); return x. Order matters: waiting on mutex before empty can deadlock (a producer holds the mutex while sleeping on a full buffer, so no consumer can get in)."]], q:[
["Mutex vs semaphore?", "A mutex is a lock with an owner: only the thread that locked it should unlock it, and it lets one thread in. A semaphore is a counter with no owner: it lets up to N threads in, and any thread can signal it, so it also works for signalling between threads."],
["What's a condition variable, and why is it always used with a mutex in a while loop?", "It lets a thread sleep until some condition might be true (wait) and be woken by another thread (notify). The mutex protects the condition's data. The while loop re-checks after waking because of spurious wakeups and because another thread may have taken the item first."],
["Give a real-world use of a counting semaphore.", "Limiting concurrency: at most 10 simultaneous database connections or outgoing API calls (asyncio.Semaphore(10)), a parking garage counter, or a thread pool's work slots."],
["How does Python's queue.Queue relate to the producer–consumer problem?", "It's a ready-made thread-safe bounded buffer: put() blocks when full and get() blocks when empty, implemented with a lock and condition variables inside, so you rarely need raw semaphores."],
["What's the readers–writers problem?", "Many readers may access data at once, but a writer needs exclusive access. A read-write lock implements this. The policy choice: reader preference can starve writers, writer preference can starve readers."],
]});
PRAC("os.deadlock", {q:[
["Name the four conditions needed for deadlock.", "Mutual exclusion (resources can't be shared), hold and wait (a thread holds one resource while waiting for another), no preemption (resources can't be taken away), and circular wait (a cycle of threads each waiting for the next)."],
["What's the most practical way to prevent deadlock in application code?", "Always acquire locks in one global order (for example by account id when transferring money between two accounts). That makes circular wait impossible. Also hold locks briefly and never call unknown code while holding one."],
["Deadlock vs livelock vs starvation?", "Deadlock: threads are blocked forever waiting on each other. Livelock: threads keep running and reacting to each other but make no progress (two people stepping aside in a corridor). Starvation: one thread never gets the resource because others keep winning."],
["How do databases deal with deadlocks between transactions?", "They detect them: periodically build a wait-for graph, and when they find a cycle they abort one transaction (the victim) so the others proceed. Applications should retry transactions that fail with a deadlock error."],
["How would you debug a production process that seems hung?", "Dump all thread stacks (jstack for Java, py-spy dump for Python, gdb or pstack for native code) and look for threads blocked on locks held by each other. Check for a thread waiting on I/O or an external call that never returns, and add timeouts."],
]});
PRAC("os.scheduling", {q:[
["Compare FCFS, SJF and round robin in one line each.", "FCFS: simple, but short jobs wait behind long ones (convoy effect). SJF: minimises average waiting time but needs burst estimates and can starve long jobs. Round robin: time slices give good response time and fairness, at the cost of more context switches."],
["What does Linux's CFS (Completely Fair Scheduler) try to do?", "Give each runnable task a fair share of CPU time. It tracks each task's virtual runtime and always runs the one that has had the least, using a red-black tree ordered by vruntime. Nice values change how fast vruntime grows. (Newer kernels use EEVDF, a refinement.)"],
["What's priority inversion, and how is it solved?", "A high-priority task waits for a lock held by a low-priority task, which is itself preempted by medium-priority tasks, so the high-priority one waits indefinitely (it nearly doomed the Mars Pathfinder). Fix: priority inheritance, where the lock holder temporarily gets the waiter's priority."],
["Preemptive vs cooperative scheduling?", "Preemptive: the OS can interrupt a task at any time (timer interrupt), so one misbehaving program can't freeze the system. Cooperative: tasks run until they yield voluntarily; simpler, used inside async event loops and old OSes, but one busy task blocks everything."],
["Why do interactive programs often get priority over batch jobs?", "Users notice latency: a keystroke should get the CPU immediately even if a compile job is running. Schedulers detect tasks that sleep a lot (waiting for input) and favour them, while CPU-hungry batch jobs get longer but less frequent slices."],
]});
PRAC("os.vm", {q:[
["Why does every process get its own virtual address space?", "Isolation (a process can't read or corrupt another's memory), simplicity (every program can assume it starts at the same addresses), and flexibility (the OS can place pages anywhere in physical RAM, swap them out, or share them)."],
["What happens on a page fault?", "The CPU can't translate an address, so it traps into the kernel. If the address is valid but the page isn't in RAM, the kernel loads it (from the executable, swap, or by zero-filling), updates the page table and resumes the instruction. If the address is invalid, the process gets a segmentation fault."],
["What's the TLB, and why does it matter?", "The translation lookaside buffer: a small cache of recent virtual-to-physical translations inside the CPU. Without it every memory access would need extra memory reads to walk the page table. Huge pages (2 MB, 1 GB) mean fewer entries cover more memory."],
["What's copy-on-write, and where is it used?", "Pages are shared read-only between processes until one writes, at which point the kernel copies just that page. fork() uses it so creating a process doesn't copy all its memory; databases and file systems (ZFS, Btrfs) use the same idea for snapshots."],
["What's thrashing?", "When the working sets of running processes don't fit in RAM, the system spends most of its time swapping pages in and out instead of doing work. Fixes: more RAM, fewer processes, or smaller working sets."],
]});
PRAC("os.stackheap", {q:[
["What lives on the stack and what lives on the heap?", "Stack: function call frames, with local variables, arguments and return addresses; allocated and freed automatically as functions call and return. Heap: memory allocated dynamically (malloc/new, every Python object) that lives until freed or garbage-collected."],
["Why is stack allocation faster than heap allocation?", "Allocating on the stack is just moving the stack pointer, and freeing happens automatically on return. Heap allocation must find a free block of the right size, track it, and later free it, and may need locks with multiple threads."],
["What causes a stack overflow?", "Using more stack than the fixed limit, usually through deep or infinite recursion, or huge local arrays. In Python you see RecursionError at about 1000 frames, a guard before the real C stack overflows."],
["What's a memory leak in a garbage-collected language like Python?", "Objects that are still reachable but no longer needed: a cache or global list that keeps growing, event handlers never unregistered, or reference cycles involving objects that hold external resources. The GC only frees unreachable objects."],
["What's heap fragmentation?", "Free memory split into many small gaps between allocated blocks, so a large allocation fails (or the heap grows) even though plenty of memory is free in total. Allocators fight it with size classes, coalescing adjacent free blocks, and arenas."],
]});
PRAC("os.syscalls", {q:[
["What is a system call, and how does a program make one?", "A request to the kernel for something user code can't do itself: open a file, send data, create a process, allocate pages. The program puts the call number and arguments in registers and executes a special instruction (syscall on x86-64) that switches the CPU to kernel mode."],
["Why are system calls relatively expensive, and how do programs reduce them?", "Each one switches modes, may flush some CPU state, and runs kernel code (Spectre/Meltdown mitigations made it worse). Programs batch work: buffered I/O (one write of 64 KB instead of 64,000 one-byte writes), readv/writev, sendfile, and io_uring for batched async I/O."],
["Name five common Linux system calls and what they do.", "open/openat (open a file), read and write (transfer bytes), close (release a file descriptor), mmap (map files or memory), fork/clone (create processes or threads), execve (run a program), socket/connect/accept (networking), exit."],
["What's a file descriptor?", "A small integer that indexes the process's table of open files, sockets and pipes. 0, 1 and 2 are stdin, stdout and stderr. \"Too many open files\" means the process hit its descriptor limit, often from leaking sockets."],
["How would you find out why a program hangs while reading a file?", "Attach strace (<code>strace -p PID</code>) to see the system call it's stuck in (for example a read on a network file system or a blocked pipe), and lsof to see which files and sockets it has open."],
]});
PRAC("os.fs", {q:[
["What's an inode?", "The file system's record for a file: size, owner, permissions, timestamps and pointers to the data blocks, but not the name. Names live in directories, which map names to inode numbers. That's why a file can have several names (hard links)."],
["Hard link vs symbolic link?", "A hard link is another directory entry pointing to the same inode; the file exists until every link is removed. A symbolic link is a small file containing a path; it breaks if the target moves and can point across file systems or to directories."],
["What does journaling protect against?", "A crash halfway through updating several on-disk structures (directory entry, inode, free-block bitmap). The file system first writes its intended changes to a journal, then applies them; after a crash it replays or discards the journal, so the structure stays consistent (ext4, NTFS, XFS)."],
["Why might writing to a file and then crashing lose data, even after write() returned?", "write() copies data into the kernel's page cache and returns; the kernel flushes to disk later. Call fsync() (and fsync the directory for new files) to force it to stable storage. Databases do exactly this at commit."],
["Why are many small files slower to store and process than a few big ones?", "Each file costs an inode, a directory entry, at least one block, and metadata operations on every open. Tools and object stores also have per-file overhead. That's why data lakes compact small files into larger Parquet files."],
]});
PRAC("os.linux", {lc:["word-frequency","valid-phone-numbers","transpose-file","tenth-line"], q:[
["What do these do: <code>ps aux</code>, <code>top</code>, <code>df -h</code>, <code>du -sh *</code>, <code>free -m</code>?", "ps aux lists all processes; top shows live CPU and memory use; df -h shows free space per file system; du -sh * shows the size of each item in the current directory; free -m shows memory and swap use in megabytes."],
["Explain <code>cat access.log | grep 500 | awk '{print $1}' | sort | uniq -c | sort -rn | head</code>.", "Take the log, keep lines containing 500, print the first field (the client IP), sort so identical IPs are adjacent, count each with uniq -c, sort by count descending, and show the top 10: the IPs causing the most 500 responses."],
["Your disk is full on a server. How do you find what's using it?", "df -h to find the full file system, then du -sh /* (and drill down, or use ncdu) to find large directories. Check logs that grew (/var/log), core dumps, and deleted-but-open files (lsof | grep deleted: the space is freed only when the process closes them)."],
["What's the difference between <code>kill</code> and <code>kill -9</code>?", "kill sends SIGTERM, which a program can catch to shut down cleanly (finish requests, flush data). kill -9 sends SIGKILL, which can't be caught: the kernel stops the process immediately, with no cleanup. Try SIGTERM first."],
["What do stdin, stdout, stderr and <code>2&gt;&amp;1</code> mean?", "Every process starts with three open descriptors: 0 stdin (input), 1 stdout (normal output), 2 stderr (errors). <code>2&gt;&amp;1</code> redirects stderr to wherever stdout currently goes, so <code>cmd &gt; out.log 2&gt;&amp;1</code> captures both in one file."],
]});
PRAC("os.boot", {x:[["Narrate a boot", "Write the boot sequence of a Linux PC from power button to login prompt in 6–8 numbered steps.", "1) Power on: the CPU starts executing firmware (UEFI) from flash. 2) UEFI runs self-tests and initialises hardware (RAM, devices). 3) It finds a bootable disk and runs the bootloader from the EFI system partition (GRUB or systemd-boot). 4) The bootloader loads the kernel and an initramfs into memory and starts the kernel. 5) The kernel initialises memory management, the scheduler and drivers, and uses the initramfs to find and mount the real root file system. 6) It starts the first user process, PID 1 (systemd). 7) systemd starts services in dependency order: networking, logging, the display manager. 8) A login prompt or graphical login appears."]], q:[
["BIOS vs UEFI?", "BIOS is the old 16-bit firmware that loads the first 512-byte sector (MBR) of a disk. UEFI is the modern replacement: it understands partitions and file systems, loads bootloaders as normal files, supports large disks (GPT), and can verify signatures (Secure Boot)."],
["What does the initramfs do?", "It's a small temporary root file system loaded with the kernel. It contains the drivers and tools needed to find and mount the real root file system (for example on encrypted disks, RAID or network storage), then hands control over."],
["What's PID 1, and why is it special?", "The first user-space process, started by the kernel (systemd on most distributions). It starts and supervises services, adopts orphaned processes and reaps zombies. If PID 1 exits, the kernel panics."],
["What's Secure Boot?", "A UEFI feature that only runs bootloaders and kernels signed by trusted keys, so malware can't insert itself before the operating system starts (bootkits)."],
["A server won't boot after a kernel update. What are your options?", "Pick the previous kernel from the bootloader menu, boot into a rescue or recovery mode, or boot from a live USB and fix the configuration. That's why distributions keep older kernels installed."],
]});
PRAC("os.ipc", {q:[
["Name five ways processes on one machine can communicate.", "Pipes (anonymous, between related processes), named pipes (FIFOs), Unix domain sockets, shared memory (fastest, needs synchronisation), message queues, signals (tiny notifications), and files or a database."],
["Why is shared memory the fastest IPC, and what's the catch?", "Processes read and write the same physical pages directly, with no copying through the kernel. The catch: you need your own synchronisation (locks, semaphores, atomics), and bugs corrupt data silently."],
["Unix domain socket vs TCP socket on localhost?", "Both use the socket API, but Unix sockets skip the network stack (no TCP/IP headers, checksums or routing), so they're faster, and they use file permissions for access control. Docker, Postgres and many local daemons use them."],
["How does a shell pipe like <code>ls | wc -l</code> work underneath?", "The shell calls pipe() to get two descriptors, forks two children, connects ls's stdout to the pipe's write end and wc's stdin to its read end (dup2), then execs each program. The kernel buffers data between them and blocks the writer when the buffer is full."],
["What's a signal, and give three common ones.", "An asynchronous notification sent to a process. SIGINT (Ctrl+C), SIGTERM (polite request to stop), SIGKILL (forced stop), SIGHUP (terminal closed, often used for \"reload config\"), SIGSEGV (invalid memory access)."],
]});
PRAC("os.io", {q:[
["Blocking vs non-blocking I/O?", "Blocking: read() waits until data arrives, so the thread can do nothing else. Non-blocking: read() returns immediately with \"would block\" if no data is ready, so one thread can juggle many connections, but it needs a way to know when to try again."],
["What do select, poll and epoll do, and why did epoll replace select?", "They let one thread wait for any of many file descriptors to become ready. select and poll pass the whole list on every call (O(n)); epoll registers descriptors once and returns only the ready ones, so it scales to hundreds of thousands of connections (nginx, Node.js, Redis)."],
["What's io_uring?", "A newer Linux interface where the program and kernel share ring buffers: the program submits batches of I/O requests and collects completions without a system call per operation. It supports real async file I/O, which epoll didn't."],
["How can Node.js handle 10,000 connections on one thread?", "Its event loop uses epoll/kqueue: sockets are non-blocking, and the loop only runs callbacks for connections that have data. As long as no callback does heavy CPU work or blocking calls, one thread is enough."],
["What does the C10K problem refer to?", "Handling 10,000 concurrent connections on one server, which thread-per-connection designs struggled with in the early 2000s. Event-driven I/O (epoll, kqueue) solved it; today the conversation is C10M."],
]});
PRAC("os.containers", {x:[["Explain a container without the word Docker", "In 5 sentences, explain to a teammate what a container really is at the Linux level and how it differs from a VM.", "A container is an ordinary Linux process started with extra isolation. Namespaces give it its own view of the system: its own process IDs, network interfaces, mount points (file system), hostname and users. Cgroups limit and account for how much CPU, memory and I/O it can use. Its file system is an image made of read-only layers plus a thin writable layer (overlayfs). Unlike a VM, there's no separate kernel: every container shares the host's kernel, which makes them start in milliseconds and use little memory, but isolates them less strongly."]], q:[
["What are namespaces? Name four.", "Kernel features that give a process its own view of a global resource. PID (own process tree), network (own interfaces and ports), mount (own file system tree), UTS (own hostname), user (own user IDs, root inside can be unprivileged outside), IPC, cgroup."],
["What do cgroups do?", "Control groups limit, prioritise and measure resource use for a group of processes: CPU shares and quotas, memory limits (the OOM killer acts when exceeded), I/O bandwidth and number of processes."],
["Why is a container less isolated than a VM?", "All containers share the host kernel, so a kernel vulnerability can let a process escape to the host. VMs each run their own kernel on a hypervisor, a much smaller attack surface. Sandboxes like gVisor and Firecracker microVMs sit in between."],
["What happens when a container exceeds its memory limit?", "The kernel's OOM killer kills a process inside the cgroup (in Kubernetes you see OOMKilled and a restart). Unlike CPU, memory can't be throttled, only reclaimed or killed."],
["What are image layers, and why do they make builds fast?", "Each Dockerfile instruction produces a read-only layer; layers are cached and shared between images. If you copy dependency files and install packages before copying your source code, a code change only rebuilds the last layers."],
]});
