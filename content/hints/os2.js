// ==== os.stackheap ====
HZ("xf9",
"A stack grows and shrinks at one end (LIFO) and has a fixed limit; going past it is a stack overflow. A heap allocator hands out addresses from a region and must remember freed blocks to reuse them.",
"<code>call</code> refuses once the number of frames has reached the limit, and updates the peak with the larger of old peak and current depth. <code>ret</code> removes the top frame. <code>alloc</code> moves the top up by the block size; <code>release</code> adds the address to the list for that size.",
"Blanks: <code>&gt;=</code>, <code>max</code>, <code>pop</code>, <code>+=</code>, <code>append</code>.");
HZ("sy15",
"Each call pushes a frame and each return pops one; the stack's depth at any moment is calls minus returns so far. Returning with no frame on the stack is invalid.",
"Walk the trace keeping the current depth and the maximum seen. If the depth ever drops below zero, the trace is broken.",
"<code>depth += 1</code> for \"call\", <code>-= 1</code> for \"ret\"; if depth &lt; 0 return -1; <code>best = max(best, depth)</code>. Return best.");
HZ("nf12",
"Reference counting frees an object the moment nothing refers to it. Freeing an object removes the references it held, so frees cascade. Objects that refer to each other in a cycle keep each other's counts above zero, so they are never freed (CPython adds a cycle collector for that).",
"Keep a count per object and the list of objects each one refers to. A drop decrements; at zero, record the object as freed, forget it, and drop each of its children in link order, recursively.",
"<code>rc = {}</code>, <code>refs = {}</code>, <code>freed = []</code>. <code>release(x)</code>: <code>rc[x] -= 1</code>; if 0, append x, delete <code>rc[x]</code>, and call release on each child popped from <code>refs</code>. Handle new/link/drop, then return <code>(freed, sorted(rc))</code>.");
HZ("sy16",
"A first-fit allocator scans free space from the lowest address and uses the first gap big enough. Freeing a block makes its space available again; gaps form between used blocks (fragmentation).",
"Store used blocks as start → length. To allocate, walk the used blocks in address order, tracking where the previous block ended: a gap between that end and the next start that fits the request wins. If none fits, check the space after the last block, up to size.",
"For alloc n: <code>pos = 0</code>; for start in sorted(used): if <code>start - pos &gt;= n</code> take pos and stop; else <code>pos = start + used[start]</code>. If nothing was taken and <code>size - pos &gt;= n</code>, take pos. Record <code>used[addr] = n</code> and append the address (or -1). For free, <code>used.pop(addr, None)</code>.");
// ==== os.fs ====
HZ("xf11",
"Names live in directories; data and metadata live in inodes. A hard link is a second name for the same inode and raises its link count. A symbolic link is just a stored path: it doesn't count as a link, and it breaks if the target name disappears.",
"<code>link</code> looks up the existing name's inode and increments its count. <code>unlink</code> frees the inode when its count reaches zero. <code>read</code> recognises a symlink by its type, and a missing target is the standard missing-file error.",
"Blanks: <code>old</code>, <code>+=</code>, <code>0</code>, <code>str</code>, <code>FileNotFoundError</code>.");
HZ("sy19",
"Disk usage of a directory is the total size of all files anywhere beneath it, so each file's size counts towards every ancestor directory, up to and including the root.",
"For each file, list its ancestor directories: drop the file name, then build the prefixes <code>/a</code>, <code>/a/b</code>, … plus <code>/</code>. Add the size to each.",
"<code>parts = path.strip(\"/\").split(\"/\")[:-1]</code>; <code>dirs = [\"/\"] + [\"/\" + \"/\".join(parts[:i]) for i in range(1, len(parts) + 1)]</code>; add size to <code>total[d]</code> for each d. Return total.");
HZ("nf15",
"Each of the three octal digits holds rwx for one class of user: the owner (highest digit), the group, then others. Within a digit, read is 4, write 2 and execute 1.",
"Pick the right three bits by shifting the mode right by 6, 3 or 0 and masking with 7. A bit is set when ANDing with 4, 2 or 1 is non-zero.",
"<code>perm_string</code>: for shift in (6, 3, 0), take <code>(mode &gt;&gt; shift) &amp; 7</code> and add \"r\"/\"w\"/\"x\" or \"-\" for bits 4, 2, 1. <code>allowed</code>: shift by <code>{\"owner\": 6, \"group\": 3, \"other\": 0}[who]</code> and test the bit <code>{\"r\": 4, \"w\": 2, \"x\": 1}[action]</code>.");
HZ("sy18",
"A path is a sequence of directory names separated by slashes. <code>.</code> means the current directory, <code>..</code> the parent, and empty parts come from repeated slashes. A stack models the directories you're inside.",
"Split on <code>/</code> and process the parts left to right: skip empty parts and <code>.</code>, pop for <code>..</code> (but never above the root), push anything else (including names like <code>...</code>).",
"For each part: if <code>..</code> and the stack is non-empty, pop; elif the part is non-empty and not <code>.</code>, push. Return <code>\"/\" + \"/\".join(stack)</code>.");
HZ("nf16",
"Write-ahead logging makes multi-block updates atomic: a transaction counts only once its commit record is safely in the log. Recovery redoes committed transactions and ignores everything else, including a half-written final record.",
"Parse each record by splitting on spaces and check the expected field count for its type (B, C, A: 2 fields; W: 4). Buffer writes per transaction; apply them on commit, drop them on abort. Stop at the first malformed record. Whatever is still buffered at the end began but never finished.",
"<code>new = dict(disk)</code>, <code>pending = {}</code>. For each record: split; validate (else break); B → <code>pending[tx] = []</code>; W → append <code>(int(block), data)</code>; C → apply <code>pending.pop(tx)</code> in order; A → <code>pending.pop(tx)</code>. Return <code>(new, sorted(pending))</code>.");
// ==== os.semaphore ====
HZ("xf5",
"A counting semaphore holds permits: acquire takes one (or fails when there are none, in non-blocking mode), release gives one back. A bounded buffer needs two counts: free slots (producers wait on it) and filled slots (consumers wait on it).",
"The pool's semaphore starts at the number of connections, is acquired without blocking, and is released when a connection comes back. The buffer's filled-slot semaphore starts empty, and <code>get</code> must take a permit from it.",
"Blanks: <code>n</code>, <code>False</code>, <code>release</code>, <code>0</code>, <code>filled</code>.");
HZ("zs4",
"A barrier holds threads until k have arrived, releases them all together at the time the k-th arrives, and then resets for the next group.",
"Collect arrivals into the current group. When the group reaches k members, all of them get the current arrival time and the group starts empty again. Whoever is left in an incomplete group at the end never gets released.",
"For each <code>(t, th)</code>: append th to the group; if <code>len(group) == k</code>, set <code>out[g] = t</code> for each member and clear the group. Afterwards set <code>out[g] = None</code> for the leftovers. Return out.");
HZ("nf7",
"In producer–consumer, a full buffer is where a producer would block and an empty one is where a consumer would block. Items leave in the order they arrived (FIFO).",
"Keep a deque. For a put, compare its length with the capacity before appending. For a get, check emptiness before removing from the front.",
"For each op: if it starts with <code>\"put\"</code>, log <code>\"full\"</code> when <code>len(buf) == cap</code>, else append <code>op[4:]</code>; otherwise log <code>buf.popleft()</code> or <code>\"empty\"</code>.");
HZ("sy6",
"A semaphore is a counter plus a queue of blocked threads. wait takes a permit or blocks; signal wakes a blocked thread if there is one, otherwise it adds a permit.",
"Process the ops in order. A wait with count above 0 passes immediately; otherwise the thread joins a FIFO. A signal either passes the first blocked thread through (the count stays the same, since the permit goes straight to it) or increments the count.",
"Keep a deque and the result list. wait: if count > 0, decrement and record t, else append t to the deque. signal: if the deque is non-empty, record <code>q.popleft()</code>, else <code>count += 1</code>.");
HZ("nf8",
"A reader-writer lock allows shared access for readers and exclusive access for writers. Writer preference stops a steady stream of readers from starving a writer: once a writer is waiting, new readers queue behind it.",
"Track <code>readers</code> (count), <code>writer</code> (bool), and deques of waiting writers and readers. Lock requests check the grant rule and either grant (record the thread) or queue. Every unlock updates the state and then runs one promotion step: a waiting writer first if the lock is completely free, otherwise all waiting readers if no writer is active or waiting.",
"Write a helper <code>promote()</code>: if <code>not writer and readers == 0 and wq</code>: grant <code>wq.popleft()</code>, set writer. elif <code>not writer and not wq</code>: grant every reader in rq, adding to readers. Call it after each unlock (runlock: readers -= 1; wunlock: writer = False).");
// ==== os.deadlock ====
HZ("xf6",
"Deadlock needs a circular wait; a single global lock order makes one impossible. Locks are conventionally released in the reverse order they were taken. A pair of locks taken in opposite orders by two different threads is the simplest possible cycle.",
"In <code>lock_plan</code>, when <code>src</code> is the larger id the order must swap. The unlock steps should mirror the lock steps. In <code>may_deadlock</code>, the comparison must be between two different threads.",
"Use <code>(dst, src)</code> in the else branch, unlock <code>second</code> then <code>first</code>, and test <code>t1 != t2</code>.");
HZ("nf9",
"Lock ordering prevents circular wait: if everyone takes locks in the same global order, no thread can hold a later lock while waiting for an earlier one.",
"A thread obeys the rule exactly when its list of locks is strictly increasing. Check each neighbouring pair.",
"For each thread, if any <code>locks[i] &gt;= locks[i + 1]</code>, add the name. Return the names sorted.");
HZ("sy7",
"A deadlock is a cycle in the wait-for graph: thread A waits for a lock held by B, B waits for one held by C, …, back to A. Each thread waits for at most one lock, so each has at most one outgoing edge.",
"First find each lock's owner, then turn every \"thread wants lock\" into \"thread waits for the owner\". With at most one edge per thread, follow the edges from each start; revisiting a thread on the same walk means a cycle.",
"Build <code>owner = {lock: t}</code> from holds and <code>waits_for = {t: owner[l]}</code> for wanted locks that have an owner. For each start, walk <code>t = waits_for[t]</code> with a seen set; return True on a repeat. Return False after all walks.");
HZ("sy8",
"The Banker's algorithm checks for a safe state: an order in which every process can get everything it still needs, finish, and return all it holds.",
"Simulate with a work vector starting at available. Repeatedly pick a process that isn't done and whose need fits in work; when it finishes, add its allocation to work. If at some point no process fits, the state is unsafe.",
"<code>work = list(available)</code>, done flags, order list. While not all done: scan i from 0 for the first not-done process with <code>need[i] ≤ work</code> component-wise; add <code>alloc[i]</code> to work, mark done, append i, restart the scan. If the scan finds none, return None. Return order.");
// ==== os.vm ====
HZ("xf8",
"Translation swaps the page number for a frame number and keeps the offset; the frame's start address is frame × page size. LRU evicts the page whose last use is oldest, so every hit must mark the page as just used.",
"Check the arithmetic in <code>translate</code>. In <code>lru_faults</code>, a hit currently does nothing to the order, and the eviction removes from the wrong end: new and refreshed pages go to the end, so the least recently used page is at the front.",
"Return <code>table[page] * page_size + offset</code>; on a hit call <code>mem.move_to_end(p)</code> before continuing; evict with <code>mem.popitem(last=False)</code>.");
HZ("sy12",
"A virtual address is a page number and an offset within the page. Translation replaces the page number by the frame number from the page table and keeps the offset.",
"<code>divmod(addr, page_size)</code> gives both parts at once. If the page has no entry, that's a page fault; otherwise the physical address is the frame's start (frame × page size) plus the offset.",
"<code>page, offset = divmod(addr, page_size)</code>; return <code>\"page fault\"</code> if page not in table, else <code>table[page] * page_size + offset</code>.");
HZ("sy13",
"Least recently used replacement evicts the page whose last use is furthest in the past. Every access, hit or miss, makes that page the most recently used.",
"An OrderedDict keeps pages in order of last use: move a page to the end on a hit, insert new pages at the end, and evict from the front when memory is full. Count only misses.",
"For each p: if in mem, <code>mem.move_to_end(p)</code> and continue; else faults += 1, evict with <code>mem.popitem(last=False)</code> if <code>len(mem) == frames</code>, then <code>mem[p] = True</code>. Return faults.");
HZ("sy14",
"FIFO replacement evicts the page that was loaded earliest, no matter how recently it was used. Belady's anomaly: with FIFO, more frames can sometimes cause more faults.",
"Track the resident pages in a set (for fast hit checks) and their load order in a queue. A hit changes nothing; a miss counts a fault, evicts the oldest page if memory is full, and adds the new one at the back.",
"For each p: if p in mem, continue; faults += 1; if <code>len(mem) == frames</code>, remove <code>order.popleft()</code> from mem; add p to mem and append it to order. Return faults (and compare 3 vs 4 frames on the classic string).");
HZ("nf11",
"Multi-level page tables split the page number into indexes for successive tables, so unused regions need no inner table. The TLB caches finished translations so most accesses skip the walk; it is small, so it needs a replacement policy.",
"For each address compute the page number and offset. Check the TLB (an OrderedDict gives LRU order). On a miss, look up the outer index, then the inner index; a missing level is a fault. A successful walk inserts into the TLB and evicts the oldest entry when over capacity.",
"<code>tlb = OrderedDict()</code>. For each a: <code>vpn, off = a &gt;&gt; 8, a &amp; 0xFF</code>; if vpn in tlb: move_to_end, hits += 1; else <code>frame = directory.get(vpn &gt;&gt; 4, {}).get(vpn &amp; 0xF)</code>, append \"fault\" and continue if None, else cache and evict with <code>popitem(last=False)</code> if too big. Append <code>frame * 256 + off</code>.");
// ==== os.syscalls ====
HZ("xf10",
"User-space buffering collects small writes and hands them to the kernel in one system call when the buffer would overflow or the file is closed. Every byte must reach the disk exactly once and in order.",
"Check that a flush empties both the list and the size. Check the fit test: \"doesn't fit\" means strictly more than the capacity. Check that <code>close</code> pushes out what is still buffered.",
"In <code>_flush</code> also set <code>self.buf = []</code>; use <code>&gt;</code> in <code>write</code>; make <code>close</code> call <code>self._flush()</code>.");
HZ("sy17",
"strace prints one system call per line in the form <code>name(arguments) = result</code>. Lines without a parenthesis (like the exit message) are not calls.",
"The call name is everything before the first <code>(</code>. Count names with a Counter, then sort by count descending and name ascending for ties.",
"<code>Counter(line.split(\"(\", 1)[0].strip() for line in lines if \"(\" in line)</code>, then <code>sorted(c.items(), key=lambda kv: (-kv[1], kv[0]))</code>.");
HZ("zs5",
"Each system call has a fixed cost, so buffering collects small writes in user space and writes them with one call. Unbuffered (B = 0) means one call per write.",
"Keep the number of bytes currently buffered. Before adding a chunk, if it would overflow a non-empty buffer, flush (one call). A chunk bigger than the whole buffer is written directly (one call); otherwise it's added. Flush once more at the end if anything remains.",
"If B == 0 return len(sizes). For each n: if <code>buf + n &gt; B and buf</code>, calls += 1 and buf = 0; if <code>n &gt; B</code>, calls += 1, else buf += n. Return <code>calls + (1 if buf else 0)</code>.");
HZ("nf13",
"The kernel names open files with small integers and always picks the lowest free number. Each descriptor has its own read position, so opening the same file twice gives two independent offsets. Failures are reported as negative error numbers (errno).",
"Keep a dict fd → [path, offset]. For open, check the path exists, then find the smallest integer from 3 up that isn't a key. For read, slice the content from the offset and advance it by the length actually read. Close deletes the entry; unknown descriptors give EBADF.",
"For each call: open → <code>-2</code> if missing, else <code>fd = 3</code>, while fd in table: fd += 1, store <code>[path, 0]</code>, append fd. read → <code>-9</code> if fd not in table, else <code>chunk = files[path][off:off + n]</code>, add <code>len(chunk)</code> to the offset, append chunk. close → pop and 0, or -9.");
HZ("nf14",
"Buffering trades memory for fewer system calls: small requests are served from a buffer that is refilled with one large read, while large requests bypass the buffer to avoid a pointless copy. A read at end of file returns 0, and the program only learns it's at the end by making that call.",
"State: <code>pos</code> (how far into the file the kernel has read) and <code>avail</code> (bytes in the buffer). For each request, serve from <code>avail</code> first; if more is needed, choose direct read or refill depending on whether the remainder is at least B; any call reads <code>min(size, file_size - pos)</code> bytes.",
"For each n: <code>take = min(n, avail)</code>; <code>avail -= take</code>; <code>r = n - take</code>; if r > 0: count a call; if <code>r &gt;= B</code>: <code>k = min(r, file_size - pos)</code>, <code>pos += k</code>, take += k; else <code>k = min(B, file_size - pos)</code>, <code>pos += k</code>, <code>avail += k</code>, <code>t2 = min(r, avail)</code>, avail -= t2, take += t2. Append take.");
// ==== os.io ====
HZ("xf15",
"A readiness loop only dispatches descriptors it registered, in a predictable order. A non-blocking read has three outcomes: data, \"nothing yet\" (EAGAIN, as an exception in Python) and end of stream (empty bytes). An edge-triggered handler must read until one of the last two.",
"<code>poll</code> iterates the raw ready set: it doesn't skip unregistered fds and doesn't sort. <code>recv</code> returns <code>b\"\"</code> when there is simply no data yet, which should be EAGAIN unless the peer closed. <code>drain</code> keeps only the last piece it read.",
"In <code>poll</code>, loop over <code>sorted(ready)</code> and skip fds not in <code>self.callbacks</code>. In <code>recv</code>, when there's no data raise <code>BlockingIOError</code> unless <code>self.closed</code> (then return <code>b\"\"</code>). In <code>drain</code>, accumulate with <code>got += chunk</code>.");
HZ("nf22",
"Non-blocking I/O never sleeps: without a readiness notification you must keep asking, wasting calls (and CPU) before the data arrives and noticing it late. A blocking call, or epoll, sleeps and wakes exactly on arrival.",
"The calls happen at multiples of the interval. The first one that succeeds is the smallest multiple at or after the arrival time; all the calls before it returned EAGAIN, and their number is that multiple divided by the interval.",
"<code>k = ceil(arrive / interval)</code> using integer arithmetic <code>-(-arrive // interval)</code>; return <code>(k, k * interval)</code>. <code>blocking</code> returns <code>(0, arrive)</code>.");
HZ("zs9",
"read() returns whatever bytes are available, so a line (or even a multi-byte UTF-8 character) can be split across chunks. Work in bytes and decode only complete lines.",
"Keep a bytes buffer. After adding each chunk, split off every complete line (up to a newline) and yield it decoded. Whatever remains is an incomplete line; at the end, yield it if it isn't empty.",
"<code>buf += c</code>; <code>while b\"\\n\" in buf</code>: <code>line, buf = buf.split(b\"\\n\", 1)</code>; <code>yield line.decode()</code>. After the loop, <code>if buf: yield buf.decode()</code>.");
HZ("sy23",
"An event loop runs many tasks on one thread by switching at pause points. With generators, each <code>yield</code> is a pause and <code>next()</code> resumes the task until its next pause.",
"Keep a FIFO of tasks. Take the first, advance it once and record what it yielded, then put it at the back. A task that raises StopIteration has finished and is dropped.",
"<code>q = deque(tasks)</code>; while q: <code>g = q.popleft()</code>; try <code>out.append(next(g))</code> except StopIteration: continue; <code>q.append(g)</code>. Return out.");
HZ("nf23",
"epoll can notify in two ways. Level-triggered reports a socket as long as data is waiting, so partial reads are fine. Edge-triggered reports only the transition (new data arrived), so a handler that doesn't read everything will not hear about the remainder until more data comes.",
"Per round: add the arrivals to each socket's buffer and remember which sockets got data. Decide who is reported (non-empty buffer for level, new arrivals for edge), then read <code>min(k, buffered)</code> from each in sorted order and record it. At the end, collect the non-zero buffers.",
"<code>buf = {}</code>. For i, arrivals: <code>new = set()</code>; add each n to <code>buf[s]</code> and s to new; <code>reported = sorted(s for s in buf if buf[s] &gt; 0)</code> for level or <code>sorted(new)</code> for edge; for each, <code>n = min(k, buf[s])</code>, record <code>(i, s, n)</code> if n &gt; 0, subtract. Return reads and <code>{s: v for s, v in sorted(buf.items()) if v}</code>.");
// ==== os.boot ====
HZ("xf13",
"A chain of trust is only as strong as its first broken link: once a stage fails verification, nothing after it may run. Kahn's algorithm starts services whose dependencies are all started; a service's in-degree is how many dependencies it still waits for; if some never reach zero, there's a cycle.",
"In <code>boot</code>, a failed check skips just that stage instead of stopping. In <code>start_order</code>, the counting loop increments the dependency's counter instead of the dependent service's own. And the function never checks whether every service made it into the order.",
"Use <code>break</code> instead of <code>continue</code>; in the loop write <code>indeg[u] += 1</code> (keep <code>users[d].append(u)</code>); before returning, raise ValueError if <code>len(order) != len(deps)</code>.");
HZ("zs7",
"The kernel command line is a list of space-separated tokens: <code>key=value</code> pairs and bare flags. Quoted values may contain spaces, and a key can appear more than once (like <code>console=</code>).",
"Tokenise with shell rules (<code>shlex.split</code> handles the quotes). Split each token at the first <code>=</code>; no <code>=</code> means a flag with value True. When a key repeats, turn its value into a list and append.",
"For each token: <code>k, eq, v = tok.partition(\"=\")</code>; <code>val = v if eq else True</code>; if k already present, make it a list (wrapping a single value) and append val; else store val.");
HZ("zs6",
"The Master Boot Record is the disk's first 512-byte sector: boot code, then four 16-byte partition entries starting at byte 446, then the signature 0x55 0xAA at bytes 510–511. Multi-byte numbers are little-endian.",
"Check the signature first. For each of the four entries, compute its offset; a type byte of 0 means the slot is empty. The boot flag, type and two 32-bit little-endian numbers (start sector and count) give the tuple.",
"Raise ValueError unless <code>mbr[510:512] == b\"\\x55\\xaa\"</code>. For i in 0..3: <code>off = 446 + 16 * i</code>, <code>typ = mbr[off + 4]</code>; if typ: <code>start, n = struct.unpack_from(\"&lt;II\", mbr, off + 8)</code>; append <code>(mbr[off] == 0x80, typ, start, n)</code>.");
HZ("nf19",
"Parallel start-up is a longest-path problem on a dependency DAG: a unit can't start before its slowest dependency finishes, so boot time is the length of the critical path. Cycles make the order impossible.",
"Compute each unit's finish time recursively with memoisation (or in topological order): its duration plus the largest finish time among its dependencies. Detect cycles with a \"visiting\" mark. Then rebuild the critical path backwards from the unit that finishes last, always stepping to the dependency with the largest finish time.",
"Write <code>finish(u)</code>: raise on unknown or currently-visiting units; return the memo; else mark visiting, compute <code>dur + max((finish(d) for d in deps), default=0)</code>, store it. Take <code>end = max</code> over units (ties: smallest name); walk back with <code>min(deps, key=lambda d: (-f[d], d))</code>; reverse the path.");
