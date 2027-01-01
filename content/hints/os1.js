// ==== os.intro ====
HZ("xf1",
"A kernel keeps a table of processes and serves requests (system calls) on their behalf. It refuses requests from processes that no longer exist and calls it doesn't know.",
"<code>spawn</code> must move the pid counter on. <code>syscall</code> first checks membership in the process table, then dispatches on the call name; <code>exit</code> deletes the caller's own entry; anything else is an error of the OS kind. <code>running</code> walks the pids in increasing order.",
"Blanks, in order: <code>+=</code>, <code>procs</code>, <code>pid</code>, <code>OSError</code>, <code>sorted</code>.");
HZ("sy1",
"The kernel's process table is a mapping keyed by PID. A start adds an entry; an exit removes it; removing an unknown PID must be harmless.",
"A dict pid → name supports both operations in O(1). At the end the answer is the names, ordered by their pids, so sort the keys.",
"Loop over events: on <code>\"start\"</code> set <code>table[pid] = name</code>; on <code>\"exit\"</code> call <code>table.pop(pid, None)</code>. Return <code>[table[p] for p in sorted(table)]</code>.");
HZ("zs1",
"Multiprogramming: the CPU is idle only when every process in memory is waiting for I/O at once. If each waits a fraction p of the time independently, that happens with probability pⁿ.",
"So utilisation is 1 − pⁿ, which rises as n grows. For the smallest n reaching a target, try n = 1, 2, 3, … until the formula meets the target.",
"<code>utilisation</code> returns <code>round(1 - p ** n, 3)</code>. <code>procs_for</code> starts at n = 1 and increments while <code>1 - p ** n &lt; target</code>, then returns n.");
HZ("nf1",
"Isolation means every memory access is checked by hardware: the address is compared against the process's limit and then relocated by its base. A violation is a trap the kernel handles, here by killing the process.",
"For each access, first see whether the process is already dead. If not, look up its base and limit, check the address range (both ends), and either translate or record the fault and remember the process is dead.",
"Keep <code>dead = set()</code>. For <code>(pid, a)</code>: if pid in dead → <code>\"KILLED\"</code>; else read <code>base, limit</code>; if <code>0 &lt;= a &lt; limit</code> append <code>base + a</code>, otherwise append <code>\"SEGV\"</code> and add pid to dead.");
HZ("nf2",
"Time sharing: one CPU, a FIFO ready queue, and a quantum that bounds how long each process runs before the kernel takes the CPU back (preemption). A long computation is simply continued in a later turn.",
"Keep per-process state: the current instruction index and the remaining units of a partly done <code>cpu</code> step. A turn spends a budget of <code>quantum</code> units: a cpu step uses <code>min(budget, remaining)</code>; a print uses 1 and is logged at the new clock value. After the turn, requeue the process only if it has instructions left.",
"<code>queue = deque(programs)</code>, <code>pc = {name: 0}</code>, <code>left = {}</code>, <code>clock = 0</code>. While the queue isn't empty: pop a name, set budget = quantum; while budget > 0 and pc[name] &lt; len(prog): if cpu, take <code>use = min(budget, left.get(name, n))</code>, advance clock and budget, and move pc on when the step is finished; if print, clock += 1, budget -= 1, log, pc += 1. If instructions remain, append the name back.");
// ==== os.process ====
HZ("xf2",
"Each process records its parent. A process that exits stays as a zombie (holding its exit status) until its parent calls wait. Children whose parent exits are adopted by init, PID 1, which reaps them.",
"Check three places: the parent recorded by <code>fork</code> must be the caller, not the child itself; <code>exit</code> must hand orphans to init rather than to the dying process's own parent; <code>wait</code> must only consider zombies whose parent is the caller.",
"Fix <code>self.parent[pid] = ppid</code>, <code>self.parent[child] = 1</code>, and add <code>self.parent[child] == ppid and</code> to the test in <code>wait</code>.");
HZ("nf3",
"A zombie has finished but still holds a table entry because its parent hasn't called wait. An orphan is still running but its parent is gone; init adopts it.",
"Go through every entry once. Its state alone decides whether it's a zombie. For a running process, check whether its parent pid is a key of the table, skipping init.",
"For each <code>pid, (ppid, state)</code>: if state is <code>\"exited\"</code> add to zombies; elif <code>pid != 1</code> and <code>ppid not in procs</code> add to orphans. Return both sorted.");
HZ("zs2",
"The process state machine: new → ready → running, running → waiting / ready / terminated, waiting → ready. Each event is a moment the process moved into a new state.",
"Look at consecutive pairs of events: the move from the first state to the second must be an allowed transition, and the time between them is time spent in the first state. The last state gets no time.",
"Put the six allowed (from, to) pairs in a set. For each consecutive pair <code>(t1, s1), (t2, s2)</code>: if <code>(s1, s2)</code> isn't allowed raise <code>ValueError</code>; otherwise add <code>t2 - t1</code> to <code>spent[s1]</code>. Return the dict.");
HZ("sy2",
"Processes form a tree: every process has one parent. Killing a process kills its whole subtree. Walking a tree downwards needs a parent → children map.",
"The input gives each child's parent, so invert it into a dict of children lists. Then a DFS or BFS from the target visits exactly the processes that die.",
"Build <code>kids[parent].append(child)</code> from <code>zip(pid, ppid)</code>. Start a stack with <code>kill</code>; pop a pid, record it, push its children. Return the recorded pids sorted.");
HZ("nf4",
"Copy-on-write shares frames between processes and counts references to each. Writing to a frame only one process references is safe in place; writing to a shared one must first make a private copy.",
"Store <code>tables[pid] = {page: frame}</code> and <code>refs[frame]</code>. Fork copies the dict (not the frames) and bumps every frame's count. A write checks the frame's count: above 1 means copy (new frame number, decrement the old count, remap, count the copy). Exit decrements every frame the process maps and deletes those that reach 0.",
"Initialise <code>tables = {1: {p: p}}</code>, <code>refs = {p: 1}</code>, <code>next_frame = n_pages</code>, <code>copies = 0</code>. Handle the three ops as described, deleting frames from <code>refs</code> when they hit 0. Return <code>(copies, len(refs))</code>.");
// ==== os.ipc ====
HZ("xf14",
"Byte streams need framing to mark message boundaries. A pipe has a fixed-size kernel buffer, so writes can be short when it's nearly full. Two signals, SIGKILL and SIGSTOP, can never be caught or ignored.",
"<code>frame</code> needs the prefix width. <code>write</code> slices the data to the free room. <code>read</code> keeps everything after the first n bytes. <code>deliver</code> checks the two uncatchable signals, then looks the signal up in the handlers with the default as a fallback.",
"Blanks: <code>4</code>, <code>room</code>, <code>n</code>, <code>\"SIGSTOP\"</code>, <code>get</code>.");
HZ("nf20",
"Every signal has a default action (terminate, ignore, stop…), and a process may replace it with a handler, except for SIGKILL and SIGSTOP. Once the process is terminated, it receives nothing more.",
"Go through the signals in order. SIGKILL always terminates. Otherwise a signal in the handled set is handled, and anything else gets its default: ignored for SIGCHLD, terminated for the others. Stop after the first termination.",
"For each sig: if <code>sig == \"SIGKILL\"</code> → terminated; elif in handled → handled; elif SIGCHLD → ignored; else terminated. Append, and break after appending \"terminated\".");
HZ("sy22",
"Pipes and TCP deliver a byte stream with no message boundaries, so a 4-byte big-endian length prefix tells the receiver how many bytes belong to each message.",
"Append each chunk to a buffer. Then, as long as the buffer holds a full prefix and the whole message it announces, cut that message out and keep the rest. Stop when the next message is incomplete.",
"<code>buf += c</code>; <code>while len(buf) &gt;= 4</code>: <code>n = int.from_bytes(buf[:4], \"big\")</code>; break if <code>len(buf) &lt; 4 + n</code>; append <code>buf[4:4 + n]</code>; <code>buf = buf[4 + n:]</code>.");
HZ("zs8",
"A ring buffer reuses a fixed array with two indexes moving forward modulo the capacity: head (next to read) and tail (next to write). Keeping one slot empty distinguishes full from empty.",
"Empty means head == tail. Full means advancing tail by one would land on head. push writes at tail and advances it; pop reads at head and advances it; size is the distance from head to tail modulo cap.",
"push: if <code>(tail + 1) % cap == head</code> return False; store, advance tail, return True. pop: if <code>head == tail</code> return None; read, advance head. size: <code>(tail - head) % cap</code>.");
HZ("nf21",
"File descriptors are per-process references to kernel objects; fork copies the references, so after fork both processes hold both ends of a pipe. The kernel signals EOF to readers only when the write end's reference count drops to zero, which is why shells close unused ends carefully.",
"Keep a table per process: fd → (pipe number, \"r\" or \"w\"). Implement each op as a table change: fork copies the dict, dup2 overwrites the target entry, close deletes, exit deletes the table. At the end, count references to each end of each created pipe (pipes with no references still appear, with zeros).",
"Store <code>tables = {pid: {}}</code> lazily (a process first appears in a pipe or fork op). pipe → <code>tables[pid][rfd] = (n, \"r\")</code>, <code>[wfd] = (n, \"w\")</code>. fork → <code>dict(...)</code>. dup2 → if old != new: <code>t[new] = t[old]</code>. close → <code>pop(fd, None)</code>. exit → pop the table. Then tally into <code>{n: [r, w]}</code> for n = 1..count.");
// ==== os.linux ====
HZ("xf12",
"Each Unix filter does one simple thing to a stream of lines, which is why they compose in pipes. <code>uniq</code> only merges neighbours, so it is normally used after <code>sort</code>.",
"<code>grep</code> keeps a line when \"contains the pattern\" differs from the invert flag. <code>cut</code> converts the 1-based field number to a Python index. <code>uniq_c</code> merges a line into the last pair when that pair holds the same line. <code>tail</code> slices from n before the end.",
"Blanks: <code>!=</code>, <code>-</code>, <code>l</code>, <code>-n</code>.");
HZ("sy21",
"<code>wc</code> counts lines as newline characters (so a last line without a newline isn't counted), words as runs of non-whitespace, and characters as the length.",
"Python already has each piece: counting a substring, splitting on any whitespace (which drops empty pieces), and len.",
"Return <code>(text.count(\"\\n\"), len(text.split()), len(text))</code>.");
HZ("sy20",
"Unix permissions are three groups of rwx (owner, group, others), and each group is one octal digit: read = 4, write = 2, execute = 1.",
"Take the string three characters at a time; each present letter adds its value to that digit. Join the three digits.",
"For i in 0, 3, 6: <code>r, w, x = perms[i:i + 3]</code>; digit = <code>(r == \"r\") * 4 + (w == \"w\") * 2 + (x == \"x\")</code>; append <code>str(digit)</code>. Return the string.");
HZ("nf17",
"Log analysis is filter → extract a field → count → sort → take the top: exactly <code>grep/awk | sort | uniq -c | sort -rn | head</code>. A Counter does the counting.",
"Split each non-blank line on whitespace: the IP is the first field and the status the second-to-last (the request contains spaces, so count from the end). Skip lines whose status doesn't match when a filter is given. Sort the counts by (−count, ip).",
"For each line: <code>f = line.split()</code>; skip if empty; if status is not None and <code>int(f[-2]) != status</code>, skip; <code>c[f[0]] += 1</code>. Return <code>sorted(c.items(), key=lambda kv: (-kv[1], kv[0]))[:k]</code>.");
HZ("nf18",
"A pipeline feeds each command's output lines into the next command. Every command is a function from a list of lines to a list of lines, so the whole pipeline is a fold over the stages.",
"Split the command on <code>|</code>, strip each stage and split it into words (careful: <code>cut</code>'s delimiter may be a space, so take the words after the name positionally). Dispatch on the command name and flags. <code>uniq -c</code> groups adjacent runs; <code>sort -rn</code> must be stable with a key on the first field as an integer.",
"Start with <code>text.split(\"\\n\")</code>. For each stage: parse name and args; apply grep (with -v / -c), sort (plain or -rn with <code>key=lambda l: -int(l.split()[0])</code>), uniq (with -c), head, tail, wc -l, or cut (<code>stage[4]</code> is the delimiter when written as <code>cut D F</code>); otherwise raise ValueError.");
// ==== os.containers ====
HZ("xf16",
"A PID namespace numbers its processes from 1. A cgroup CPU quota throttles any period that wanted more than the quota. A memory limit triggers the OOM killer inside the group, which picks the biggest user. Shared image layers are stored once.",
"<code>ns_pids</code> turns the 0-based position into a 1-based pid. <code>throttled</code> counts usage strictly greater than the quota. <code>oom</code> removes the victim's memory entry. <code>image_size</code> needs a collection that keeps each layer once.",
"Blanks: <code>+</code>, <code>&gt;</code>, <code>victim</code>, <code>set</code>.");
HZ("sy24",
"A cgroup CPU limit allows <code>quota</code> microseconds of CPU in every <code>period</code>; a container that wants more in a period is throttled (paused) until the next one.",
"Each entry of usage is one period's demand, so a period is throttled exactly when the demand exceeds the quota. The period length doesn't change the count.",
"Return <code>sum(1 for u in usage if u &gt; quota)</code>.");
HZ("zs10",
"Image layers are content-addressed: identical layers have the same digest and are stored once on disk, even when many images use them.",
"Real usage counts each distinct digest once (a set); the naive total counts every image's every layer. For sharing, build digest → set of images and keep the digests used by at least two.",
"<code>unique = sum(sizes[d] for d in set_of_all_digests)</code>, <code>naive = sum(sizes[d] for ls in images.values() for d in ls)</code>. For shared_by, add each image to <code>users[d]</code> and return <code>{d: sorted(u) for d, u in users.items() if len(u) &gt; 1}</code>.");
HZ("nf24",
"Container schedulers (Kubernetes) reserve each container's requested CPU and memory on a node. A container fits only if every requested resource is still available; otherwise it waits or goes elsewhere.",
"Keep the remaining CPU and memory. For each request check both against what's left; admit and subtract if both fit, otherwise skip it and carry on, since a later smaller request may still fit.",
"Loop: if <code>c &lt;= cpu and m &lt;= mem</code>: append the name, subtract both. Return <code>(names, cpu, mem)</code>.");
HZ("nf25",
"An overlay file system shows a union of read-only lower layers and a writable upper layer. Higher layers win; a whiteout entry hides a path (and, for a directory, its whole subtree) from below. Writing to a lower file first copies it up into the top layer, so lower layers stay shared and untouched.",
"Build the view bottom-up in a dict. For each layer, first apply its whiteouts (remove the path and every path under it from the view so far), then add its files. A file and a whiteout of its parent in the same layer: the whiteout hides only lower layers, so apply whiteouts before the layer's own files. <code>copy_up</code> checks visibility in the merged view, then returns a copy of the top layer with the new contents.",
"<code>view = {}</code>; for each layer: for each whiteout path p, delete keys equal to p or starting with <code>p + \"/\"</code>; then set every non-None entry. Return <code>sorted(view.items())</code>. <code>copy_up</code>: if path not in <code>dict(merged(layers))</code> raise; <code>top = dict(layers[-1])</code>; <code>top[path] = new</code>; return top.");
// ==== os.concurrency ====
HZ("xf3",
"Concurrency on one thread is interleaving: each task runs a step and gives control back. Waits that overlap cost only as long as the longest one. Amdahl's law: speed-up = 1 / ((1 − p) + p/n).",
"<code>interleave</code> needs the built-in that advances a generator, the deque method that puts the task at the back, and the exception a finished generator raises. <code>io_time</code> takes the longest wait when overlapped. In <code>speedup</code>, the missing term is the parallel fraction shared across the cores.",
"Blanks: <code>next</code>, <code>append</code>, <code>StopIteration</code>, <code>max</code>, <code>p / n</code>.");
HZ("sy3",
"Amdahl's law: if a fraction p of the work can be split across n cores and the rest is serial, the time drops from 1 to (1 − p) + p/n.",
"Speed-up is the old time divided by the new time, so it is the reciprocal of that expression. As n grows, p/n vanishes and the speed-up approaches 1 / (1 − p).",
"Return <code>round(1 / ((1 - p) + p / n), 2)</code>.");
HZ("nf5",
"An event loop runs one task at a time and switches only when a task waits. Waits overlap freely, but CPU work does not: two cpu steps can never happen at the same moment on one thread.",
"Keep a ready deque, a heap of waiting tasks keyed by (end time, start order), each task's step index, and the clock. Running a task advances the clock through its cpu steps; an io step pushes it onto the heap. After each run, move every finished wait to the ready queue; when nothing is ready, advance the clock to the next wait end.",
"Loop while ready or waiting: if ready, pop a name and loop over its steps (cpu: <code>now += n</code>; io: push <code>(now + n, seq, name)</code>, step on, stop); if it ran out of steps, record <code>finish[name] = now</code>. Else set <code>now</code> to the heap's smallest end. Then pop every heap entry with end ≤ now into ready.");
HZ("zs3",
"<code>x += 1</code> is three steps (load into a register, add, store), and threads can interleave between any two of them. The possible results are the final values over every interleaving that keeps each thread's own steps in order.",
"Explore interleavings with recursion: the state is the shared x, each thread's program counter and each thread's register. From a state, any unfinished thread may take its next step. When all threads are finished, record x. Memoising visited states keeps it fast.",
"Write <code>go(x, pcs, regs)</code>: skip if seen; for each thread i with <code>pcs[i] &lt; 3 * threads[i]</code>, apply step <code>pcs[i] % 3</code> (0: reg = x; 1: reg += 1; 2: x = reg) to copies and recurse with pc + 1. If no thread could move, add x to the results. Return the sorted results.");
// ==== os.race ====
HZ("xf4",
"A lost update happens when threads read the same old value. A mutex makes check-then-act one indivisible step. Compare-and-swap writes only if nobody changed the value since you read it, so a lock-free loop retries until it succeeds.",
"<code>unsafe_total</code> writes back each stale read plus one. In <code>withdraw</code>, the <code>with</code> statement takes the account's lock and the test allows withdrawing exactly the whole balance. <code>cas</code> compares the current value with the expected one; <code>add</code> calls the CAS method in its loop.",
"Blanks: <code>+</code>, <code>lock</code>, <code>&gt;=</code>, <code>expected</code>, <code>cas</code>.");
HZ("sy4",
"<code>counter += 1</code> is read, add, write. Each thread has its own register and its own position in that three-step cycle; the shared counter only changes on a write.",
"Track, per thread, which of the three steps it does next and its register value. Each scheduled step does that thread's next step and moves its position on (wrapping around after the write).",
"Keep <code>step = {}</code>, <code>reg = {}</code>, <code>counter = 0</code>. For each t: s = step.get(t, 0); if s == 0 reg[t] = counter; if s == 1 reg[t] += 1; if s == 2 counter = reg[t]; then <code>step[t] = (s + 1) % 3</code>. Return counter.");
HZ("nf6",
"A mutex gives mutual exclusion: one owner at a time, and only the owner may unlock it. Threads that find it locked wait in line.",
"Keep <code>owner</code> (None when free) and a FIFO of waiters. An acquire either takes the free mutex or queues. A release checks ownership, then hands the mutex straight to the first waiter, who enters at that moment.",
"For acquire: if owner is None, set owner and append t to the result; else append to the deque. For release: if owner != t raise; if waiters, owner = popleft and append it to the result; else owner = None.");
HZ("sy5",
"A data race is a pair of accesses to the same variable from different threads, at least one of them a write, not protected by a common lock (the lockset idea behind tools like Eraser and ThreadSanitizer).",
"Compare every pair of accesses. A pair races when the variables match, the threads differ, at least one op is a write, and the intersection of the two lock sets is empty.",
"Double loop over <code>i &lt; j</code>; if <code>v1 == v2 and t1 != t2 and \"w\" in (o1, o2) and not (l1 &amp; l2)</code>, add the variable to a set. Return it sorted.");
// ==== os.scheduling ====
HZ("xf7",
"Waiting time is how long a job is ready before it starts (all arrive at 0, so it's the start time). SJF sorts by burst length. Round robin runs each job for at most one quantum, then sends it to the back of the queue.",
"In <code>fcfs_waits</code> the start time of a job is the clock value before its burst is added. <code>sjf_order</code> needs a sort key picking the burst out of the pair. <code>rr_finish</code> runs the smaller of the quantum and the remaining work, and re-queues unfinished jobs at the back. <code>average</code> divides by the number of entries.",
"Blanks: <code>t</code>, <code>j[1]</code>, <code>min</code>, <code>append</code>, <code>len</code>.");
HZ("sy9",
"First-come, first-served runs each process to completion in arrival order. Waiting time = start time − arrival time. If the CPU becomes free before the next process arrives, it sits idle until then.",
"Keep a clock of when the CPU is next free. A process starts at the later of the clock and its own arrival; after it runs, the clock moves to start + burst.",
"For each <code>(name, arrival, burst)</code>: <code>start = max(clock, arrival)</code>; <code>wait[name] = start - arrival</code>; <code>clock = start + burst</code>. Return wait.");
HZ("sy10",
"Round robin gives each process at most one quantum, then moves it to the back of the queue if it isn't finished. All arrive at time 0, in the dict's order.",
"Use a FIFO queue of (name, remaining time). Each turn runs <code>min(q, remaining)</code> and advances the clock by that much; an unfinished process goes back with less remaining, a finished one records the clock as its finish time.",
"<code>queue = deque(bursts.items())</code>. While it isn't empty: pop <code>(name, left)</code>, <code>run = min(q, left)</code>, <code>t += run</code>; if <code>left - run</code> append it back, else <code>done[name] = t</code>.");
HZ("sy11",
"Non-preemptive shortest job first: whenever the CPU is free, it picks the shortest job among those that have arrived and runs it to completion. A heap gives the shortest quickly.",
"Sort by arrival. Keep pushing every process whose arrival ≤ now onto a heap keyed by (burst, arrival, name), which encodes the tie rules. If the heap is empty, jump the clock to the next arrival; otherwise pop, record the name and add its burst to the clock.",
"Loop while processes remain to push or the heap isn't empty: push arrived processes; if the heap is empty set <code>t = procs[i][1]</code> and continue; else pop <code>(burst, arr, name)</code>, append name, <code>t += burst</code>. Return the order.");
HZ("nf10",
"A multilevel feedback queue learns a job's type from its behaviour: jobs that use their whole slice are CPU-bound and sink to lower priority; short or newly arrived jobs run at the top, which keeps interactive work responsive.",
"Sort jobs by arrival and keep an index of the next arrival. Each step: pick the highest non-empty level; run the job for <code>min(quantum, remaining)</code>; advance the clock; admit arrivals up to the new clock into level 0; then finish or demote the job. When every level is empty, jump the clock to the next arrival and admit.",
"<code>queues = [deque() for _ in quanta]</code>, <code>left = {name: burst}</code>. Loop while jobs remain unadmitted or any queue is non-empty: find <code>lvl</code>; if none, set <code>t = jobs[i][1]</code> and admit; else pop, run, admit, and either record <code>finish[name] = t</code> or append to <code>queues[min(lvl + 1, len(quanta) - 1)]</code>.");
