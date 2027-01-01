// Operating systems, in the lesson layout: the opening problem (hook), objectives, level names, common
// mistakes, Test yourself (multiple choice, output and code questions), the Learn exercise, summary,
// glossary, extra interview questions, and the best video found for each lesson with more from the same teacher.
var TEACH = Object.assign(typeof TEACH !== "undefined" ? TEACH : {}, {
  "Core Dumped": { w: "George's animated channel that explains operating-system internals (kernel mode, scheduling, memory, IPC) step by step, carefully researched and widely used by CS students.",
    l: [["Core Dumped on YouTube", "https://www.youtube.com/@CoreDumpped", "every video is a deep, animated walk through one OS idea"]] },
  "Jacob Sorber": { w: "a computer science professor (Clemson) whose channel teaches systems programming in C: threads, semaphores, sockets, select and memory.",
    l: [["Jacob Sorber on YouTube", "https://www.youtube.com/@JacobSorber", "short, practical C systems-programming lessons"], ["jacobsorber.com", "https://jacobsorber.com", "his site with the courses behind the channel"]] },
  "Jenny's Lectures CS IT": { w: "Jayanti Khatri Lamba's long-running free lecture series on operating systems, data structures and DBMS, followed by millions of CS students.",
    l: [["Jenny's Lectures on YouTube", "https://www.youtube.com/@JennyslecturesCSIT", "full operating-systems playlist with worked examples"]] },
  "GOTO Conferences": { w: "the GOTO developer conference channel; the talk used here is by Liz Rice, a well-known container-security engineer and author of O'Reilly's Container Security.",
    l: [["GOTO Conferences on YouTube", "https://www.youtube.com/@GOTO-", "talks by practitioners on systems, cloud and architecture"]] },
  "CrashCourse": { w: "PBS Digital Studios' educational series; Crash Course Computer Science, hosted by Carrie Anne Philbin, covers computing from transistors to the internet in short episodes.",
    l: [["Crash Course Computer Science playlist", "https://www.youtube.com/playlist?list=PL8dPuuaLjXtNlUrzyH5r6jN9ulIgZBpdo", "40 episodes, from binary to operating systems and networks"]] },
  "Neso Academy": { w: "a free Indian engineering-education channel with complete, carefully sequenced university courses in operating systems, networks, digital electronics and computer organisation.",
    l: [["Neso Academy on YouTube", "https://www.youtube.com/@nesoacademy", "full playlists for operating systems, computer networks and digital electronics"]] },
  "NetworkChuck": { w: "Chuck Keith's hugely popular channel of energetic, hands-on beginner tutorials on Linux, networking and IT certifications.",
    l: [["NetworkChuck on YouTube", "https://www.youtube.com/@NetworkChuck", "Linux, networking and home-lab tutorials for beginners"]] }
});
{
MORE({id:"os.intro",
hook:{s:`<p>You have a browser with 40 tabs, a music player and a code editor open on a laptop with 8 CPU cores and 16 GB of memory. Over 300 processes are alive, yet the music never stutters. Then one browser tab hits a bug and crashes, and everything else carries on as if nothing happened.</p>`,
 q:`Who shares 8 cores among 300 programs, and why can't the crashing tab take the others down with it?`,
 a:`the operating system is the layer that shares the hardware out and keeps programs apart. You'll learn its four jobs (abstraction, resource management, isolation, services), the kernel/user split, and how programs ask the kernel for things through system calls.`},
obj:["Name the four jobs of an operating system and give an example of each","Explain kernel mode vs user mode and why programs can't touch hardware directly","Compare monolithic, microkernel and hybrid kernel designs"],
pit:["Thinking the desktop, shell or GUI is the operating system: they are ordinary programs; the kernel is the part that runs in privileged mode.","Believing a program talks to the disk or network card itself: in user mode it can't, so every file, socket and screen access goes through a system call.","Assuming a crash in one program can corrupt another: separate address spaces and the mode bit exist precisely to stop that (a kernel bug, though, can take everything down)."],
mcq:[["Which of these is <b>not</b> a job of the operating system kernel?",["Deciding which process runs next on each CPU core","Stopping one program from reading another program's memory","Laying out the HTML of the web page your browser downloaded","Turning disk blocks into files and folders"],2,"Page layout is the browser's own work, done in user mode. Scheduling, memory isolation and file systems are classic kernel jobs: resource management, protection and abstraction."],
 ["A program running in user mode executes an instruction that writes straight to the disk controller. What happens on a modern OS?",["The CPU runs it, so a bug in the program can damage the disk","The CPU refuses it, and the kernel usually ends the program","The CPU passes it on, and the kernel does the write instead"],1,"Privileged instructions only run in kernel mode. In user mode the CPU raises an exception, the kernel takes over, and typically sends the process a fatal signal. Programs must ask through a system call instead."],
 ["In a microkernel such as seL4 or QNX, where does a file system driver usually run?",["Inside the kernel, next to the scheduler","In its own process, outside the kernel","In each program, as a linked library"],1,"A microkernel keeps only the essentials (scheduling, memory, IPC) in privileged mode; drivers and file systems are user-space servers. A crashing driver can be restarted, at the cost of extra message passing. Linux is monolithic: drivers run inside the kernel."],
 {k:"out",q:"What does this print?",code:R`PRIVILEGED = {"io_write", "set_timer"}

def execute(instr, mode):
    if instr in PRIVILEGED and mode == "user":
        return "trap"
    return "ok"

log = [execute(i, "user") for i in ["add", "io_write", "load"]]
log.append(execute("io_write", "kernel"))
print(log)`,a:"['ok', 'trap', 'ok', 'ok']",why:"This models the CPU's mode bit. Ordinary instructions run in either mode, but a privileged one in user mode causes a trap into the kernel. The kernel itself (mode <code>\"kernel\"</code>) may run it."},
 {k:"out",q:"What does this print?",code:R`disk = ["he", "ll", "o ", "wo", "rl", "d!"]
files = {"greet.txt": [0, 1, 2], "end.txt": [5, 3]}

def read(name):
    return "".join(disk[b] for b in files[name])

print(read("greet.txt") + "|" + read("end.txt"))`,a:"hello |d!wo",why:"A file is an abstraction: the file system keeps a list of the blocks that make it up, in order, and they needn't be next to each other on the disk. <code>end.txt</code> is block 5 then block 3."},
 {k:"val",q:"Each process waits for I/O half the time. What is <code>best</code>, the fewest processes in memory that keep the CPU at least 90% busy?",code:R`p = 0.5   # fraction of time a process waits for I/O

def busy(n):
    return 1 - p ** n   # idle only if all n wait at once

best = next(n for n in range(1, 10) if busy(n) >= 0.9)`,a:"4",ev:"best",why:"With 3 processes the CPU is busy 1 − 0.125 = 87.5% of the time; with 4 it's 93.75%. Keeping several programs in memory so one can run while others wait is multiprogramming, the original reason OSes juggle processes."},
 {k:"pick",q:"Ignoring Python's own memory management, which is the first line that needs a system call?",code:R`total = 0
for x in range(10):
    total += x * x
with open("out.txt", "w") as f:
    f.write(str(total))`,o:["line 1","line 2","line 3","line 4","line 5"],a:3,why:"Arithmetic and loops run entirely in user mode. Opening a file needs the kernel (the <code>openat</code> system call), and so does writing it (<code>write</code>, when the buffer is flushed)."}],
sum:`<p>An operating system has four jobs: <b>abstraction</b> (files, processes, sockets instead of raw disks, CPUs and network cards), <b>resource management</b> (sharing CPU time, memory and devices), <b>isolation</b> (one program can't read or crash another), and <b>services</b> that programs request through <b>system calls</b>. Its core, the <b>kernel</b>, runs in the CPU's privileged mode; everything else runs in user mode, where privileged instructions trap.</p><p>Kernels differ in what they keep in privileged mode: <b>monolithic</b> (Linux: drivers and file systems inside, fast), <b>microkernel</b> (seL4, QNX: tiny kernel, services as user processes, robust) and <b>hybrid</b> (Windows NT, macOS XNU). In interviews, the key idea is the boundary: a user program can only reach hardware by asking the kernel.</p>`,
gl:[["kernel","The core of the OS that runs in privileged mode and manages CPU, memory and devices."],["user mode","The restricted CPU mode ordinary programs run in; privileged instructions trap."],["kernel mode","The privileged CPU mode in which the kernel runs and may touch hardware."],["system call","A controlled entry into the kernel to request a service, such as open, read or fork."],["process","A running program with its own address space and resources."],["monolithic kernel","A kernel that runs drivers and file systems inside itself (Linux)."],["microkernel","A minimal kernel; drivers and services run as user-space processes (seL4, QNX)."],["multiprogramming","Keeping several programs in memory so the CPU can run one while others wait for I/O."]],
q:[{q:"What are the main jobs of an operating system?",a:`<p>Four: <b>abstraction</b> (files, processes, sockets and virtual memory hide disks, CPUs, network cards and physical RAM), <b>resource management</b> (scheduling CPU time, allocating memory, sharing devices fairly), <b>isolation and protection</b> (separate address spaces and the user/kernel mode split so one program can't read or crash another), and <b>services</b> exposed through system calls. A good answer gives one concrete example of each.</p>`}],
exr:"xf1",
vbest:{y:"ZmPIxfCggFw",t:"The Question Nobody Ever Explains: Where Does the Kernel End?",c:"Core Dumped",m:"19:36"},
vmore:[["How a Single Bit Inside Your Processor Shields Your Operating System's Integrity (video)","https://www.youtube.com/watch?v=H4SDPLiUnv4","the user/kernel mode bit and how traps work"]]});

MORE({id:"os.process",
hook:{s:`<p>Chrome runs every tab as a separate process; when one tab crashes, you get a sad-face page in that tab and the rest keep working. A game engine instead runs its physics, audio and rendering as threads inside one process, sharing the same world data every frame. Both teams chose deliberately.</p>`,
 q:`When should work run in separate processes, and when as threads in one process?`,
 a:`processes give isolation, threads give cheap sharing. You'll learn what each owns, how fork, exec and wait create and reap processes, the process state machine, and what a context switch costs.`},
obj:["Explain what a process owns and what threads in it share or keep private","Describe fork, exec and wait, copy-on-write, and zombie and orphan processes","Trace a process through the new / ready / running / waiting / terminated states and explain a context switch"],
pit:["Saying threads have their own memory: they share the heap and globals; only the stack, registers and program counter are per-thread.","Thinking fork copies all memory immediately: copy-on-write shares pages until one side writes.","Forgetting to wait() for children, leaving zombies that hold a process-table slot and an exit status.","Assuming a crash in one thread only kills that thread: a segfault in any thread kills the whole process."],
mcq:[["Which of these do two threads of the same process <b>not</b> share?",["The heap and its objects","The global variables","The open files and sockets","The stack and registers"],3,"Threads share the address space (heap, globals, code) and the open files. Each thread has its own stack, registers and program counter, which is exactly what a thread switch saves and restores."],
 ["Right after <code>fork()</code> returns, what's true?",["The child runs, and the parent waits until the child has exited","Both continue from the same line, with different return values","Both run, but the child starts again at the beginning of main()"],1,"fork clones the caller, and both copies return from the same call. The return value tells each one which it is: 0 in the child, the child's PID in the parent (−1 on failure). The parent waits only if it calls wait()."],
 ["A child process has exited but its parent never called <code>wait()</code>. What is the child now?",["An orphan, which init (PID 1) now takes over","A zombie, which still has a process-table entry","Gone: its process-table entry was removed at exit"],1,"A zombie has finished but isn't reaped yet: its process-table entry keeps the exit status until the parent calls wait(). An orphan is the opposite: a still-running child whose parent died; init (PID 1) adopts it and reaps it later."],
 {k:"out",q:"What does this print?",code:R`ALLOWED = {("new", "ready"), ("ready", "running"), ("running", "waiting"),
           ("waiting", "ready"), ("running", "ready"), ("running", "done")}
state, path = "new", ["new"]
for nxt in ["ready", "running", "waiting", "running", "ready", "running", "done"]:
    if (state, nxt) in ALLOWED:
        state = nxt
        path.append(nxt)
print(len(path), path[3:5])`,a:"7 ['waiting', 'ready']",why:"From <code>waiting</code> a process can't go straight back to <code>running</code>: when its I/O finishes it becomes <code>ready</code> and must wait to be scheduled. That illegal step is skipped; every other move is allowed, so the path is new, ready, running, waiting, ready, running, done (7 states)."},
 {k:"val",q:"Each <code>fork()</code> clones every process that runs it. How many processes exist after this loop, counting the original?",code:R`procs = ["p0"]
for i in range(3):
    procs = procs + [p + "c" for p in procs]   # every process forks once
count = len(procs)`,a:"8",ev:"count",why:"Each round every existing process forks, so the number doubles: 1 → 2 → 4 → 8. The classic interview puzzle <code>for (i = 0; i &lt; 3; i++) fork();</code> creates 2³ = 8 processes in total (7 new ones)."},
 {k:"out",q:"What does this print?",code:R`frames = {0: "A", 1: "B"}
refs = {0: 2, 1: 2}          # parent and child share both frames after fork
child = {0: 0, 1: 1}         # child page -> frame
def write(table, page, value):
    f = table[page]
    if refs[f] > 1:          # shared: copy first
        refs[f] -= 1
        f = max(frames) + 1
        refs[f] = 1
        table[page] = f
    frames[f] = value
write(child, 1, "b")
print(frames, child)`,a:"{0: 'A', 1: 'B', 2: 'b'} {0: 0, 1: 2}",why:"Copy-on-write: after fork both processes point at the same frames. The child's write to page 1 finds the frame shared, so it gets a fresh copy (frame 2) and writes there; the parent still sees <code>B</code>, and page 0 stays shared."},
 {k:"pick",q:"Which line makes the process a likely zombie factory?",code:R`import os
pid = os.fork()
if pid == 0:
    os._exit(0)
else:
    print("parent keeps running and never calls os.wait()")`,o:["line 2","line 3","line 4","line 6"],a:3,why:"The child exits at once, but the parent (line 6) never calls <code>os.wait()</code> or <code>os.waitpid()</code>, so the kernel must keep the child's entry and exit status: a zombie. Do this in a loop and the process table fills up."}],
sum:`<p>A <b>process</b> is a running program with its own address space, open files and at least one thread; a <b>thread</b> is a path of execution inside a process with its own stack, registers and program counter but shared memory. Processes give isolation (a crash stays contained) at the cost of heavier creation, switching and communication; threads share data cheaply but need synchronisation, and one bad thread can crash them all.</p><p>On Unix, <code>fork()</code> clones the caller (cheaply, with copy-on-write), <code>exec()</code> loads a new program, and <code>wait()</code> reaps the exit status; skip it and you get <b>zombies</b>, while children of a dead parent become <b>orphans</b> adopted by init. Processes move through new, ready, running, waiting and terminated, and a <b>context switch</b> saves one's CPU state and restores another's (plus the page tables, for processes).</p>`,
gl:[["process","A running program with its own address space, resources and one or more threads."],["thread","An execution path inside a process with its own stack and registers but shared memory."],["PCB","Process control block: the kernel's record of a process (state, registers, memory map, open files)."],["fork()","Unix call that clones the calling process; returns 0 in the child and the child's PID in the parent."],["exec()","Replaces the current process's program with a new one."],["copy-on-write","Sharing pages after fork until one side writes, then copying just that page."],["zombie","A process that has exited but hasn't been reaped by its parent's wait()."],["context switch","Saving one thread's CPU state and restoring another's so it can run."]],
q:[{q:"Why would you choose multiple processes over multiple threads?",a:`<p>For <b>isolation</b>: a crash, memory corruption or security compromise in one process doesn't spread (Chrome tabs, PostgreSQL backends, worker pools). Processes also sidestep a language's global lock (Python's GIL) for CPU-bound work and can run with different privileges. The cost is more memory, slower creation and context switches, and communication through IPC instead of shared variables. Threads win when tasks share lots of data and need low-latency coordination.</p>`}],
exr:"xf2",
vbest:{y:"4rLW7zg21gI",t:"FANG Interview Question | Process vs Thread",c:"ByteByteGo",m:"3:51"},
vmore:[["Why Are Threads Needed On Single Core Processors (Core Dumped, video)","https://www.youtube.com/watch?v=M9HHWFp84f0","a deeper animated look at threads and context switches"]]});
}
{
MORE({id:"os.concurrency",
hook:{s:`<p>A web server written in Node.js runs on a single thread, yet it handles ten thousand open connections at once. Meanwhile your Python script that resizes 1,000 photos, pixel by pixel in plain Python, takes exactly as long with 8 threads as with 1, and only gets faster when you switch to 8 processes.</p>`,
 q:`How can one thread serve thousands of clients, while eight threads can't speed up the photo job?`,
 a:`concurrency (dealing with many things at once) is not the same as parallelism (doing many things at once). You'll learn when each helps, I/O-bound vs CPU-bound work, the ways to get concurrency (processes, threads, event loops, coroutines) and why Amdahl's law caps the speed-up.`},
obj:["Define concurrency and parallelism and give an example of each","Choose processes, threads or an event loop for I/O-bound and CPU-bound work","Use Amdahl's law to estimate the best possible speed-up"],
pit:["Using the words interchangeably: a single core can work on several tasks concurrently, but never on two of them in parallel.","Adding threads to CPU-bound Python code: the GIL lets only one thread run Python bytecode at a time, so use processes.","Expecting linear speed-up: the serial part of a program (Amdahl's law), plus coordination overhead, caps the gain.","Blocking inside an event loop: one slow synchronous call (a CPU-heavy loop, a blocking read) stalls every other task."],
mcq:[["A single-core laptop downloads three files at once while you type. Which describes it?",["Parallel but not concurrent","Concurrent but not parallel","Both concurrent and parallel","Neither"],1,"With one core only one thing executes at any instant, so it isn't parallel. But the tasks overlap in time, the OS interleaving them while downloads wait on the network: that's concurrency."],
 ["Your service spends 95% of each request waiting on a database and an HTTP API. What is the simplest way to handle many requests at once?",["Many processes, one per core, because only that gives parallelism","Threads or an async event loop: while one request waits, another runs","A faster CPU"],1,"I/O-bound work mostly waits, so overlapping the waits is what matters; threads or async give that cheaply. Extra cores help CPU-bound work."],
 ["A program is 90% parallelisable. What's the best speed-up on an unlimited number of cores?",["90×","10×","Unlimited"],1,"Amdahl's law: speed-up = 1 / ((1 − p) + p/n). As n grows, p/n → 0 and the speed-up approaches 1 / (1 − p) = 1 / 0.1 = 10×. The serial 10% dominates."],
 {k:"out",q:"What does this print?",code:R`from collections import deque

def task(name, steps):
    for i in range(steps):
        yield f"{name}{i}"

ready = deque([task("A", 2), task("B", 3)])
order = []
while ready:
    t = ready.popleft()
    try:
        order.append(next(t))
        ready.append(t)
    except StopIteration:
        pass
print(" ".join(order))`,a:"A0 B0 A1 B1 B2",why:"Each <code>yield</code> hands control back to the loop, which moves on to the next task: cooperative multitasking on one thread. That is how an event loop interleaves tasks without any parallelism."},
 {k:"out",q:"What does this print?",code:R`def speedup(p, n):
    return round(1 / ((1 - p) + p / n), 2)

print(speedup(0.5, 2), speedup(0.5, 100), speedup(0.99, 100))`,a:"1.33 1.98 50.25",why:"With half the work serial, even 100 cores give under 2×. With 99% parallel, 100 cores give about 50×, not 100×: the 1% serial part already costs as much time as the parallel part."},
 {k:"val",q:"Three downloads each wait 2 s on the network and then need 1 s of CPU to parse, on <b>one</b> core. With perfect overlapping of the waits, what is the shortest total time in seconds?",code:R`waits = [2, 2, 2]
cpu = [1, 1, 1]
sequential = sum(waits) + sum(cpu)
# all waits overlap; the single core still parses one file at a time
overlapped = max(waits) + sum(cpu)`,a:"5",ev:"overlapped",why:"The waits happen at the same time (2 s), but parsing needs the one core, so it adds up: 2 + 3 = 5 s instead of 9 s sequentially. Concurrency hides waiting; it can't create CPU time."},
 {k:"pick",q:"This async handler serves many clients on one thread. Which line will freeze all the other clients while it runs?",code:R`async def handle(request):
    user = await db.fetch_user(request.user_id)
    report = build_report_with_heavy_math(user)
    await send(request, report)
    return "ok"`,o:["line 2","line 3","line 4","line 5"],a:1,why:"<code>await</code> lines give control back to the event loop while waiting. Line 3 is a long synchronous computation: the loop can't switch away until it finishes, so every other request stalls. Move it to a process pool."}],
sum:`<p><b>Concurrency</b> is structuring a program so many tasks make progress in overlapping time, even on one core (interleaving). <b>Parallelism</b> is running tasks at literally the same instant on several cores. Concurrency helps <b>I/O-bound</b> work, which mostly waits; parallelism helps <b>CPU-bound</b> work, which needs more compute. Tools: processes (isolated, truly parallel), threads (shared memory, need locks), event loops with non-blocking I/O (one thread, many tasks) and coroutines or green threads (asyncio, goroutines, virtual threads).</p><p><b>Amdahl's law</b>, speed-up = 1 / ((1 − p) + p/n), says the serial part caps the gain: a program that is 95% parallel can never go faster than 20×. In Python, remember the GIL: threads and async for waiting, processes for computing.</p>`,
gl:[["concurrency","Making progress on several tasks in overlapping time periods, possibly on one core."],["parallelism","Executing several tasks at the same instant on multiple cores or machines."],["I/O-bound","Work whose time is mostly spent waiting for disks, networks or other devices."],["CPU-bound","Work whose time is mostly spent computing on the processor."],["event loop","A single thread that runs ready tasks and switches whenever one waits for I/O."],["coroutine","A function that can pause (yield or await) and be resumed later."],["Amdahl's law","Speed-up = 1 / ((1 − p) + p/n): the serial fraction limits parallel speed-up."],["GIL","CPython's global interpreter lock: only one thread runs Python bytecode at a time."]],
q:[{q:"Eight processes on eight cores make 1,000 photos smaller, 125 each. Seven are done after 2 minutes, the eighth needs 10. What went wrong, and what do you change?",a:R`<p>Each process got the same number of photos, but not the same amount of work. The eighth probably got the big ones, because photos from the same camera lie next to each other in the folder. So seven cores had nothing to do for eight minutes.</p>
<p>I'd use one shared queue. Whoever is free takes the next photo. All the work together is 7 × 2 + 10 = 24 minutes, so with eight cores it's done in about 3.</p>
<p>And the biggest photos go first. If one of them starts last, the other cores wait for it. Small ones at the end fill the gaps.</p>
<p>Each trip to the queue costs a little time too. A photo here takes about 1.4 seconds on average, so nobody notices. Tiny tasks I'd hand out in small packets. And if a single photo needed ten minutes, no queue would help. I'd have to split the photo itself.</p>`,f:[["You don't know beforehand how long a photo takes. How do you find the big ones?","I only need a good guess, and the size of the file is one. I can read it without opening the photo, and 40 MB usually take longer than 2 MB. If the guess is wrong now and then, the queue evens it out."],["Now it takes 3 minutes. Would 16 processes need only one and a half?","Not on this machine: then two processes share each core, and the work stays the same. With 16 cores, perhaps. But they all read from the same drive, and at some point it can't deliver the photos any faster. Then the cores wait, and more of them bring nothing."]]},
 {q:"Each file must be read (2 seconds), compressed (5) and uploaded (3). You have 1,000 files. How do you arrange the work, and how long does it take?",a:R`<p>One after the other, that's 10 seconds per file and almost three hours. But reading waits for the drive, compressing needs a core, and uploading waits for the network. So they can go on at the same time, each with a different file.</p>
<p>I'd build a line of three stations, with queues between them. The slowest station sets the pace: every 5 seconds, one file is compressed. So the whole thing takes about 5,000 seconds, or 83 minutes.</p>
<p>Then I'd make the slowest station faster. With two processes on two cores, a file is compressed every 2.5 seconds. Now the upload is the slowest with 3, and it all takes about 50 minutes. A third process would change nothing.</p>
<p>Each queue gets a limit, say ten files. Otherwise, reading runs ahead and fills the memory. And a single file isn't done any sooner: it still needs at least 10 seconds.</p>`,f:[["Now the upload is the slowest. Do two uploads at the same time help?","If the 3 seconds are mostly waiting for the other side, yes: the two waits overlap, and a file could leave every 1.5 seconds. Then compressing is the slowest again, with 2.5. But if one upload already fills the whole connection, the two share it. Each takes twice as long, and nothing is won."],["The network is gone for ten minutes. What happens in your line?","The queues fill up. Then compressing and reading stop too, because they can't get rid of their files. That's exactly what the limits are for: nothing is lost, and the memory stays small. The upload has to try again and not give up. When the network is back, the others go on by themselves."]]}],
exr:"xf3",
vbest:{y:"3X93PnKRNUo",t:"CONCURRENCY IS NOT WHAT YOU THINK",c:"Core Dumped",m:"16:59"},
vmore:[["Concurrency Vs Parallelism! (ByteByteGo, video)","https://www.youtube.com/watch?v=RlM9AfWf1WU","a four-minute recap with diagrams"]]});

MORE({id:"os.race",
hook:{s:`<p>A ticket site has one seat left. Two customers click "Buy" within the same millisecond. Both requests check the database, both see "1 seat available", both charge a card and both get a confirmation email. The seat is sold twice, and the code looked perfectly correct when you read it line by line.</p>`,
 q:`How can correct-looking code produce a wrong answer only sometimes, and how do you make "check, then act" safe?`,
 a:`a race condition is a result that depends on timing. You'll learn why <code>count += 1</code> isn't atomic, what a critical section is, how mutexes, atomic compare-and-swap and message passing prevent races, and how to keep locking cheap.`},
obj:["Explain race conditions, including read-modify-write and check-then-act races","Protect a critical section with a mutex and keep it small","Describe atomic operations such as compare-and-swap and when lock-free code helps"],
pit:["Believing <code>count += 1</code> is a single step: it's read, add, write, and another thread can run between them.","Locking the check and the act separately: both must be inside the same critical section.","Holding a lock while doing slow work (I/O, network calls), which serialises everything and invites deadlock.","Assuming Python's GIL makes your code thread-safe: it protects the interpreter's internals, not your multi-step logic."],
mcq:[["Two threads each run <code>count += 1</code> once on a shared <code>count = 0</code> with no lock. What can <code>count</code> be afterwards?",["Always 2","1 or 2","0, 1 or 2"],1,"If the steps don't overlap you get 2. If both read 0 before either writes, both write 1 and one increment is lost. It can't be 0, since at least one write of 1 happens."],
 ["Which is a check-then-act race?",["<code>if not os.path.exists(p): open(p, 'w')</code> in two processes","<code>if k not in seen: seen.add(k)</code> in two threads, under the same lock","<code>count += 1</code> in two threads, without any lock"],0,"Between the check and the open, the other process can create the file. The fix is one step that checks and acts, such as opening with <code>'x'</code> mode (O_EXCL), a unique constraint, or a lock around both. An unlocked <code>count += 1</code> is a race too, but of the other kind: read-modify-write."],
 ["What does compare-and-swap (CAS) do?",["Swaps two variables in one step if the first one is larger","Writes a new value in one step if the old one is still as expected","Takes a lock, compares the value with a copy and then writes it"],1,"CAS is one atomic CPU instruction. Lock-free code reads a value, computes a new one, and CASes it in; if another thread changed it meanwhile, the CAS fails and the code retries."],
 {k:"out",q:"Two threads both do read, add, write on <code>count</code>, but the schedule interleaves them. What does this print?",code:R`count = 0
reg = {}
schedule = [("A", "read"), ("B", "read"), ("A", "add"), ("A", "write"),
            ("B", "add"), ("B", "write")]
for t, step in schedule:
    if step == "read":
        reg[t] = count
    elif step == "add":
        reg[t] += 1
    else:
        count = reg[t]
print(count)`,a:"1",why:"Both threads read 0 before either writes. A writes 1, then B writes its own 0 + 1 = 1 over it: a lost update. Locking the three steps together forces one thread to finish before the other reads."},
 {k:"out",q:"What does this print?",code:R`class Cell:
    def __init__(self, v):
        self.value = v
    def cas(self, expected, new):
        if self.value == expected:
            self.value = new
            return True
        return False

c = Cell(5)
print(c.cas(5, 6), c.cas(5, 7), c.value)`,a:"True False 6",why:"The first CAS sees 5 as expected and writes 6. The second still expects 5, but the value is now 6, so it fails and changes nothing. A lock-free loop would re-read and try again."},
 {k:"val",q:"The lock-free increment retries until its CAS succeeds. Another thread changes the value twice while it runs. What is <code>tries</code>?",code:R`value = 10
interference = [11, 12]       # other writes, one after each of our reads

def increment():
    global value
    tries = 0
    while True:
        tries += 1
        seen = value
        if interference:
            value = interference.pop(0)   # someone sneaks in
        if value == seen:                 # the CAS
            value = seen + 1
            return tries

tries = increment()`,a:"3",ev:"tries",why:"Attempts 1 and 2 read a value that is changed before the CAS, so they fail. On the third attempt nothing interferes, so the CAS succeeds and <code>value</code> becomes 13. Under heavy contention these retries are the cost of lock-free code."},
 {k:"pick",q:"Which line is the bug in this \"thread-safe\" withdraw?",code:R`def withdraw(account, amount):
    with account.lock:
        ok = account.balance >= amount
    if ok:
        with account.lock:
            account.balance -= amount
    return ok`,o:["line 2","line 3","line 4","line 6"],a:2,why:"The check (line 3) and the act (line 6) are under the lock separately, so another thread can withdraw between them and the balance goes negative. Do the check and the subtraction inside one <code>with account.lock:</code> block."}],
sum:`<p>A <b>race condition</b> happens when the outcome depends on how concurrent operations interleave on shared data. The two classic shapes are <b>read-modify-write</b> (<code>count += 1</code> is read, add, write) and <b>check-then-act</b> (test a condition, then act on it, while another thread changes it in between). The code that must not interleave is the <b>critical section</b>.</p><p>Fixes: a <b>mutex</b> around the whole critical section (kept small, always released, ideally with <code>with lock:</code>), <b>atomic operations</b> such as compare-and-swap with a retry loop, or avoiding shared mutable state entirely (immutability, message queues, one owner per piece of data). Races are timing-dependent, so tests rarely catch them: reason about every interleaving instead.</p>`,
gl:[["race condition","A bug where the result depends on the timing of concurrent operations."],["critical section","Code that accesses shared data and must not run in more than one thread at once."],["mutex","A lock that only one thread can hold; others wait until it's released."],["atomic operation","An operation that completes in a single indivisible step as seen by other threads."],["compare-and-swap (CAS)","An atomic instruction: write a new value only if the old value is still the expected one."],["lost update","When one thread's write overwrites another's because both read the old value first."],["data race","Two unsynchronised accesses to the same memory, at least one a write."]],
q:[{q:"A program runs with admin rights. It checks if the user may read a file, and then opens it. How can the user still get at a file that isn't theirs?",a:R`<p>By swapping the file between the check and the open. The program checks a name, not a file. The user names <code>notes.txt</code>, a file of their own, and the check says yes. A moment later, they replace it with a link to a secret file. The program opens the same name, now with its admin rights, and reads out the secret.</p>
<p>The gap is tiny. But the attacker can try it thousands of times, and one hit is enough. So this isn't just bad luck, as with most races.</p>
<p>A lock doesn't help, because the attacker won't ask for it. What helps is one step instead of two. The program gives up its admin rights first and opens the file as this user. Then the kernel checks and opens in one go. And an open file stays the same file, whatever happens to its name.</p>
<p>This kind of race is called TOCTOU: time of check to time of use.</p>`,f:[["Could the program open the file first and check afterwards?","Yes, if it checks what it has opened, and doesn't ask for the name again. In Python, <code>os.fstat(f.fileno())</code> shows the owner and the rights of exactly the file that I hold. But then I have to work out myself who may read what. The kernel does that better, so I'd rather give up the rights first."],["Where do you meet the same gap when nobody attacks you?","With everything that others can change too, such as a free port, a free file name or the space on the disk. My program sees that port 8080 is free, and a moment later another program has taken it. So I don't ask first. I try it, and handle the error if it doesn't work."]]}],
exr:"xf4",
vbest:{y:"bhpzTWtee2A",t:"The Weirdest Bug in Programming - Race Conditions",c:"Core Dumped",m:"18:19"},
vmore:[["how does a Mutex even work? (Low Level, video)","https://www.youtube.com/watch?v=1tZhmTnk-vc","how a lock is built from an atomic instruction"]]});

MORE({id:"os.semaphore",
hook:{s:`<p>Your service may open at most 10 database connections, but 200 requests arrive at once. A log shipper's reader thread fills a buffer of 1,000 lines while a sender thread empties it; when the network slows down the buffer fills up, and when traffic is quiet it's empty. Both threads must wait at the right moments, without spinning the CPU.</p>`,
 q:`How do threads wait for "a free slot" or "an item to arrive" without busy-waiting or breaking the data?`,
 a:`semaphores count free resources and condition variables let threads sleep until a condition is true. You'll learn wait and signal, the bounded-buffer producer–consumer pattern, and why conditions are always rechecked in a while loop.`},
obj:["Explain a semaphore's wait and signal operations and use one to limit concurrency","Solve producer–consumer with a bounded buffer using semaphores or a condition variable","Explain the difference between a mutex, a semaphore and a condition variable, and why waits go in a while loop"],
pit:["Waiting on a condition variable with <code>if</code> instead of <code>while</code>: spurious wake-ups, or another consumer taking the item, leave the condition false.","Using a semaphore as if it were a mutex with an owner: any thread can signal it, so a mistaken extra signal raises the count.","Forgetting to signal in every path (including errors), which slowly leaks permits until everyone blocks.","Waiting on a condition variable without holding its lock, or checking the condition outside the lock."],
mcq:[["A semaphore starts at 3. Five threads call <code>wait()</code> and nobody signals. What happens?",["All five continue, and the count becomes −2","Three continue, and two wait for a signal","Two continue, and three wait for a signal"],1,"Each wait decrements the count while it is above zero: three threads pass (3 → 0), and the remaining two block. A semaphore of N is a pool of N permits."],
 ["What is the key difference between a mutex and a semaphore?",["A mutex works between processes, a semaphore between threads","A mutex has an owner, a semaphore is a counter without one","A mutex makes threads spin, a semaphore puts them to sleep"],1,"The thread that locks a mutex must unlock it, and only one thread gets in at a time. A semaphore lets up to N in and has no owner, which makes it suitable for counting resources and for signalling between threads (a producer signals, a consumer waits)."],
 ["Why must a consumer check <code>while not queue:</code> rather than <code>if not queue:</code> before waiting on a condition variable?",["With <code>if</code>, the consumer would keep the lock while it sleeps","When the consumer wakes up, the queue may be empty again","With <code>while</code>, the consumer takes several items in one go"],1,"Another consumer may have taken the item first, or the wake-up was spurious. Being notified only means \"something changed, check again\". The safe pattern is: hold the lock, loop while the condition is false and wait, then act."],
 {k:"out",q:"What does this print?",code:R`import threading

pool = threading.Semaphore(2)
got = [pool.acquire(blocking=False) for _ in range(3)]
pool.release()
got.append(pool.acquire(blocking=False))
print(got)`,a:"[True, True, False, True]",why:"The semaphore holds 2 permits. Two non-blocking acquires succeed, the third fails (it would have blocked). A release returns one permit, so the next acquire succeeds. No threads are needed to see the counting."},
 {k:"out",q:"What does this print?",code:R`from collections import deque

buf, cap, log = deque(), 2, []
for op in ["put a", "put b", "put c", "get", "get", "get"]:
    if op.startswith("put"):
        if len(buf) == cap:
            log.append("wait")
        else:
            buf.append(op[4:])
    else:
        log.append(buf.popleft() if buf else "wait")
print(log)`,a:"['wait', 'a', 'b', 'wait']",why:"A bounded buffer of size 2: the third put finds it full (the producer would wait), and the third get finds it empty (the consumer would wait). Items come out in FIFO order."},
 {k:"val",q:"In this bounded buffer built from two semaphores, what is <code>free</code>, the number of free slots left at the end?",code:R`import threading

empty = threading.Semaphore(3)   # free slots
full = threading.Semaphore(0)    # filled slots
for _ in range(2):               # producer puts 2 items
    empty.acquire()
    full.release()
full.acquire()                   # consumer takes 1
empty.release()
free = 0
while empty.acquire(blocking=False):   # count the remaining permits
    free += 1`,a:"2",ev:"free",why:"Each put takes a free slot (<code>empty</code>: 3 → 1) and adds a filled one; the get takes a filled slot and frees one (1 → 2). Two counting semaphores track the two things producers and consumers wait for."},
 {k:"pick",q:"Which line is the bug in this consumer?",code:R`def take(self):
    with self.cond:
        if not self.items:
            self.cond.wait()
        return self.items.pop(0)`,o:["line 2","line 3","line 4","line 5"],a:1,why:"Line 3 should be <code>while not self.items:</code>. With <code>if</code>, a thread woken spuriously, or beaten to the item by another consumer, calls <code>pop</code> on an empty list."}],
sum:`<p>A <b>semaphore</b> is a counter with two atomic operations: <b>wait</b> (P: take a permit, or block at zero) and <b>signal</b> (V: return a permit and wake a waiter). A counting semaphore limits concurrency to N (connection pools, calls to a slow service); a binary one can act as a lock but has no owner. A <b>condition variable</b> lets a thread sleep, holding no CPU, until another thread says something changed; it is always used with a mutex and the condition is rechecked in a <code>while</code> loop.</p><p>The classic <b>producer–consumer</b> problem uses a bounded buffer: producers wait when it's full, consumers wait when it's empty (two semaphores, or one lock plus condition variables). In Python, <code>queue.Queue</code> already does this, and a <b>monitor</b> (Java's <code>synchronized</code>) bundles the lock and conditions into an object.</p>`,
gl:[["semaphore","A counter with atomic wait (decrement or block) and signal (increment and wake)."],["counting semaphore","A semaphore whose count can exceed one, limiting access to N resources."],["condition variable","Lets a thread that holds a lock give it back and sleep until another thread says that something may have changed. When it wakes up, it has the lock again."],["producer–consumer","Threads that add items to a shared buffer and threads that remove them."],["bounded buffer","A fixed-size queue: producers block when it's full, consumers when it's empty."],["spurious wake-up","A wait that returns without a notify; one reason to recheck conditions in a loop."],["monitor","An object whose methods run under its lock, with condition variables for waiting."]],
q:[{q:"How would you limit a service to 10 concurrent calls to a downstream API?",a:R`<p>With a semaphore that starts at 10. Each call takes a permit first and gives it back at the end, also if it fails. Number eleven has to wait until one is free. In asyncio, that's one line around each request:</p>
<pre><code>sem = asyncio.Semaphore(10)

async def call(url):
    async with sem:
        return await fetch(url)</code></pre>
<p><code>asyncio.gather</code> or a <code>TaskGroup</code> then starts all the calls at once, but at most ten are on their way. Without the limit, I could run out of sockets or hit the other side's rate limit. With threads, I take <code>threading.BoundedSemaphore(10)</code>, which raises an error if a permit is given back once too often.</p>
<p>If the service runs on several servers, each has a semaphore of its own, so together they can make far more than ten calls at once. Then the permits belong in a shared place such as Redis, and each one expires by itself if its holder crashes. A token bucket is something else: it limits how many calls start per second, not how many run at once.</p>`},
 {q:"Implement a blocking queue. Which primitives do you need?",a:R`<p>One lock for the list, and two condition variables that share it: one to wait for "not empty", one for "not full".</p>
<pre><code>import threading
from collections import deque

class BlockingQueue:
    def __init__(self, size):
        self.items, self.size = deque(), size
        lock = threading.Lock()
        self.not_empty = threading.Condition(lock)
        self.not_full = threading.Condition(lock)

    def put(self, item):
        with self.not_full:
            while len(self.items) == self.size:
                self.not_full.wait()
            self.items.append(item)
            self.not_empty.notify()

    def get(self):
        with self.not_empty:
            while not self.items:
                self.not_empty.wait()
            item = self.items.popleft()
            self.not_full.notify()
            return item</code></pre>
<p>One condition variable for both sides works too, but then with <code>notify_all</code>. A single <code>notify</code> could wake another <code>put</code> that has to wait again, while the <code>get</code> that could go on keeps sleeping.</p>
<p>Two semaphores, for free and for filled places, plus a lock for the list also do it. In a real program I'd take Python's <code>queue.Queue(maxsize)</code>, which has all of this inside.</p>`}],
exr:"xf5",
vbest:{y:"ukM_zzrIeXs",t:"What is a semaphore? How do they work? (Example in C)",c:"Jacob Sorber",m:"13:27"},
vmore:[["The Bounded Buffer Problem (Neso Academy, video)","https://www.youtube.com/watch?v=Qx3P2wazwI0","producer–consumer solved step by step with semaphores"]]});

MORE({id:"os.deadlock",
hook:{s:`<p>A banking service moves money with <code>lock(from); lock(to); move; unlock both</code>. It runs fine for months. Then on payday Alice sends Bob money at the same instant Bob sends Alice money. Thread 1 holds Alice's lock and waits for Bob's; thread 2 holds Bob's and waits for Alice's. Both threads wait forever, and requests pile up behind them.</p>`,
 q:`Why did two correct transfers freeze each other, and how do you make that impossible?`,
 a:`a deadlock needs four conditions at once. You'll learn the Coffman conditions, how lock ordering and other prevention rules break them, how wait-for graphs detect deadlocks, the Banker's algorithm for avoidance, and how livelock and starvation differ.`},
obj:["State the four Coffman conditions and recognise a deadlock","Prevent deadlock by breaking a condition, especially with a global lock order","Detect deadlocks with a wait-for graph and explain avoidance (Banker's algorithm), livelock and starvation"],
pit:["Thinking a deadlock needs only one of the conditions: all four must hold at once, so breaking any one prevents it.","Ordering locks by something unstable (object creation order in one place, name in another) instead of one global rule everywhere.","Retrying with the same timing after a timeout, which turns a deadlock into a livelock; add random back-off.","Not retrying a transaction that the database aborted as the deadlock victim."],
mcq:[["Which of these is <b>not</b> one of the four Coffman conditions for deadlock?",["Only one thread can use the resource at a time","A thread holds one resource while it waits for another","The system can take a resource away from a thread","Each thread waits for the next one, in a circle"],2,"The conditions are mutual exclusion, hold and wait, <b>no</b> preemption, and circular wait. If the system can take a resource away from a thread (preemption), deadlock can be broken."],
 ["Every thread acquires locks in increasing order of account id. Which condition does that break?",["Mutual exclusion","Hold and wait","No preemption","Circular wait"],3,"A cycle would need some thread to hold a higher-numbered lock while waiting for a lower one, which the rule forbids. That's why a global lock order is the standard fix."],
 ["Two threads keep detecting a conflict, both back off for exactly 10 ms, retry at the same moment, and conflict again forever. What is this?",["Deadlock","Livelock","Starvation"],1,"The threads are active (not blocked) but make no progress: livelock. Random or exponential back-off breaks the symmetry. Starvation is one thread never getting a turn while others progress."],
 {k:"out",q:"What does this print?",code:R`waits_for = {"T1": "T2", "T2": "T3", "T3": "T1", "T4": "T1"}

def cycle_from(t):
    seen = []
    while t in waits_for and t not in seen:
        seen.append(t)
        t = waits_for[t]
    return seen[seen.index(t):] if t in seen else []

print(cycle_from("T4"), cycle_from("T1") == ["T1", "T2", "T3"])`,a:"['T1', 'T2', 'T3'] True",why:"Following the wait-for edges from T4 leads into the cycle T1 → T2 → T3 → T1. T4 is waiting on a deadlocked thread, so it is stuck too, but it isn't part of the cycle; aborting any thread in the cycle frees everyone."},
 {k:"out",q:"What does this print?",code:R`def lock_plan(a, b):
    first, second = sorted([a, b])
    return [first, second]

t1 = lock_plan("alice", "bob")    # alice pays bob
t2 = lock_plan("bob", "alice")    # bob pays alice
print(t1, t2, t1 == t2)`,a:"['alice', 'bob'] ['alice', 'bob'] True",why:"Both transfers take the locks in the same global order, whichever direction the money moves. Neither can hold \"bob\" while waiting for \"alice\", so no cycle can form."},
 {k:"val",q:"Banker's algorithm: with these resources, which process index can safely run first?",code:R`available = [1, 1]
need = [[2, 0], [1, 1], [0, 2]]   # what each process may still request
first = next(i for i, n in enumerate(need)
             if all(x <= a for x, a in zip(n, available)))`,a:"1",ev:"first",why:"Only process 1's remaining need [1, 1] fits in what's available [1, 1]. When it finishes it returns everything it holds, which may let the others run. If no process fits, the state is unsafe."},
 {k:"pick",q:"Which line makes this transfer deadlock-prone?",code:R`def transfer(src, dst, amount):
    with src.lock:
        with dst.lock:
            src.balance -= amount
            dst.balance += amount`,o:["line 1","line 2","line 3","line 4"],a:1,why:"Locking <code>src</code> first means transfer(a, b) and transfer(b, a) take the locks in opposite orders, the classic cycle. Lock <code>min(src, dst, key=id)</code> first and the other second (any global order works)."}],
sum:`<p>A <b>deadlock</b> is a set of threads each waiting for a resource another one holds, so none can move. It needs all four <b>Coffman conditions</b>: mutual exclusion, hold and wait, no preemption and circular wait. Break any one to prevent it; the most practical is a <b>global lock order</b> (kills circular wait), followed by acquiring everything at once, or try-lock with timeout and random back-off.</p><p>Systems can also <b>detect</b> deadlock by finding a cycle in a <b>wait-for graph</b> and aborting a victim (databases do this, so always be ready to retry a transaction), or <b>avoid</b> it with the Banker's algorithm, which only grants requests that leave a safe order. Don't confuse it with <b>livelock</b> (busy but no progress) or <b>starvation</b> (one thread never gets its turn).</p>`,
gl:[["deadlock","Threads permanently blocked, each waiting for a resource held by another in the set."],["Coffman conditions","Mutual exclusion, hold and wait, no preemption and circular wait: all needed for deadlock."],["lock ordering","Acquiring locks in one global order everywhere, which prevents circular wait."],["wait-for graph","A graph with an edge from each thread to the thread it waits on; a cycle means deadlock."],["Banker's algorithm","Grants a request only if some order still lets every process finish (a safe state)."],["livelock","Threads keep reacting to each other and never make progress, without blocking."],["starvation","A thread waits indefinitely because others keep getting the resource first."]],
q:[{q:"What is the difference between deadlock, livelock and starvation?",a:`<p><b>Deadlock</b>: threads are blocked forever in a cycle of waits. <b>Livelock</b>: threads aren't blocked but keep changing state in response to each other without progress (two people stepping aside in a corridor in sync). <b>Starvation</b>: the system progresses, but one thread never gets the resource, for example because readers keep a reader-writer lock busy or a low priority never runs. Fixes: lock ordering for deadlock, random back-off for livelock, fairness or ageing for starvation.</p>`},
 {q:"You suspect a deadlock in a running Java or Python service. How do you confirm it?",a:`<p>Take thread dumps (<code>jstack</code>, or <code>py-spy dump</code> / <code>faulthandler</code> for Python) and look for threads blocked on locks; JVM dumps even report "Found one Java-level deadlock". Build the wait-for relation from who holds and who wants each lock and look for a cycle. In databases, check the deadlock log (PostgreSQL logs both queries; MySQL has <code>SHOW ENGINE INNODB STATUS</code>).</p>`}],
exr:"xf6",
vbest:{y:"x9FF723STvo",t:"Lec19 Deadlock | Necessary conditions for Deadlock | Operating Systems",c:"Jenny's Lectures CS IT",m:"13:15"},
vmore:[["Round Robin CPU Scheduling Algorithm with example (video)","https://www.youtube.com/watch?v=-jFGYDfWkXI","the same teacher's worked scheduling lecture, for the lesson on CPU scheduling"]]});
}
{
MORE({id:"os.scheduling",
hook:{s:`<p>Your laptop is compiling a big project on every core, yet when you type in the editor the letters still appear instantly, and the video call doesn't freeze. The compiler wants all the CPU it can get; the editor needs only a sliver, but needs it <i>right now</i>, many times a second.</p>`,
 q:`How does the OS decide who runs next so that heavy jobs get done and interactive programs still feel instant?`,
 a:`the scheduler picks which ready thread runs on each core, and its algorithm trades throughput, response time and fairness. You'll learn FCFS, SJF, round robin, priorities with ageing, multilevel feedback queues and Linux's fair schedulers, and how to compute waiting and turnaround times.`},
obj:["Compute waiting, turnaround and response times for FCFS, SJF and round robin","Explain preemption, time slices and the convoy effect, and how the quantum size matters","Describe how priorities with ageing, multilevel feedback queues and CFS/EEVDF balance interactivity and fairness"],
pit:["Confusing waiting time (time spent ready but not running) with turnaround time (finish − arrival) or response time (first run − arrival).","Thinking SJF is practical as is: the scheduler doesn't know burst lengths in advance, and long jobs can starve.","Making the round-robin quantum tiny for responsiveness: every switch costs time and cache warmth, so throughput collapses.","Using strict priorities without ageing, so low-priority work never runs."],
mcq:[["Three jobs arrive together with bursts 24, 3 and 3, and FCFS runs the 24 first. What is this problem called?",["Starvation","The convoy effect","Priority inversion"],1,"Short jobs queue up behind a long one: the two short jobs wait 24 and 27 time units, giving an average wait of 17. Running them first (SJF) gives waits 0, 3 and 6: an average of 3. It isn't starvation, because every job does get its turn."],
 ["Which algorithm gives the minimum average waiting time when all burst lengths are known?",["First come, first served","Round robin with short time slices","Shortest job first"],2,"Running short jobs first means fewer jobs are waiting during each time unit. When jobs arrive at different times, the preemptive version (SRTF) gives the minimum. Both need burst predictions and can starve long jobs."],
 ["How does a multilevel feedback queue favour interactive programs without knowing their burst lengths?",["Each program tells the scheduler whether it's interactive","Jobs that use up their time slice move down, the others stay high","It measures the first burst of each job and runs the shortest first"],1,"Behaviour reveals the type: CPU hogs exhaust their quantum and sink, while an editor runs briefly and blocks on the keyboard, so it stays near the top and gets the CPU quickly. A periodic boost stops the sunk jobs from starving."],
 {k:"out",q:"What does this print?",code:R`bursts = [("A", 24), ("B", 3), ("C", 3)]

def waits(order):
    t, w = 0, {}
    for name, b in order:
        w[name] = t
        t += b
    return w

fcfs = waits(bursts)
sjf = waits(sorted(bursts, key=lambda j: j[1]))
print(sum(fcfs.values()) / 3, sum(sjf.values()) / 3)`,a:"17.0 3.0",why:"FCFS waits: A 0, B 24, C 27, so 51 / 3 = 17. SJF runs B, C, A with waits 0, 3, 6, so 9 / 3 = 3. Same work, very different experience for the short jobs."},
 {k:"out",q:"What does this print?",code:R`from collections import deque

q, t, done = deque([("A", 5), ("B", 2), ("C", 3)]), 0, []
quantum = 2
while q:
    name, left = q.popleft()
    run = min(quantum, left)
    t += run
    if left > run:
        q.append((name, left - run))
    else:
        done.append(f"{name}@{t}")
print(done)`,a:"['B@4', 'C@9', 'A@10']",why:"Round robin with quantum 2: A runs 0–2, B 2–4 (done), C 4–6, A 6–8, C 8–9 (done), A 9–10 (done). Short jobs finish early without knowing their lengths in advance."},
 {k:"val",q:"Linux's CFS always runs the task with the smallest virtual runtime. Task <code>heavy</code> gets weight 2 (it's \"less nice\"), so its vruntime grows half as fast. After this loop, how many of the 9 slices did <code>heavy</code> get?",code:R`vruntime = {"heavy": 0.0, "light": 0.0}
weight = {"heavy": 2, "light": 1}
ran = {"heavy": 0, "light": 0}
for _ in range(9):
    t = min(vruntime, key=lambda k: (vruntime[k], k))
    ran[t] += 1
    vruntime[t] += 1 / weight[t]   # one slice, scaled by weight
answer = ran["heavy"]`,a:"6",ev:"answer",why:"Each slice adds 0.5 to heavy's vruntime but 1 to light's, so heavy keeps getting picked until it catches up: it ends with 6 slices to light's 3, a 2:1 share matching the weights. That's CFS's fairness in one line."},
 {k:"pick",q:"This priority scheduler can leave a job waiting forever. Which line would you change to add ageing?",code:R`def pick(ready):
    best = max(ready, key=lambda j: j["prio"])
    for j in ready:
        j["waited"] += 1
    return best`,o:["line 2","line 3","line 4","line 5"],a:0,why:"The choice on line 2 uses only the fixed priority, so a low-priority job loses forever while higher ones keep arriving. Ageing ranks by priority plus waiting time, e.g. <code>key=lambda j: j[\"prio\"] + j[\"waited\"]</code>, so every job eventually wins."}],
sum:`<p>The <b>scheduler</b> chooses which ready thread runs on each core. <b>FCFS</b> is simple but suffers the convoy effect; <b>SJF/SRTF</b> minimises average waiting time but needs burst estimates and can starve long jobs; <b>round robin</b> gives each job a time slice in turn (responsive, but a too-small quantum wastes time switching); <b>priority</b> scheduling needs <b>ageing</b> to avoid starvation; <b>multilevel feedback queues</b> learn which jobs are interactive by watching whether they use their whole slice.</p><p>Modern Linux aims at fairness: CFS ran the task with the least weighted virtual runtime, and EEVDF (since 6.6) adds deadlines for better latency. Know the metrics: <b>waiting time</b> (ready but not running), <b>turnaround</b> (finish − arrival), <b>response time</b> (first run − arrival) and throughput. <b>Preemption</b>, triggered by a timer interrupt, is what lets an interactive task cut in.</p>`,
gl:[["scheduler","The kernel component that decides which ready thread runs on each CPU core."],["preemption","Interrupting a running thread (usually at a timer tick) to run another."],["time slice (quantum)","The maximum time a thread runs before the scheduler may switch to another."],["waiting time","Total time a job spends ready but not running."],["turnaround time","Finish time minus arrival time."],["convoy effect","Short jobs stuck waiting behind a long one under FCFS."],["ageing","Raising a waiting job's priority over time so it can't starve."],["CFS / EEVDF","Linux's fair schedulers: run the task that has had the least weighted CPU time (EEVDF adds deadlines)."]],
q:[{q:"Compare FCFS, SJF and round robin. When would you pick each?",a:`<p><b>FCFS</b>: trivial and fair in arrival order, fine for batch queues of similar jobs, but one long job delays everyone (convoy effect). <b>SJF/SRTF</b>: best average waiting time when you can estimate job length (e.g. from history), at the risk of starving long jobs. <b>Round robin</b>: the default for interactive systems; good response time without knowing lengths, with the quantum tuned to be large relative to the switch cost but small enough to feel instant (a few milliseconds).</p>`},
 {q:"What is priority inversion, and how is it fixed?",a:`<p>A high-priority task waits for a lock held by a low-priority task, while a medium-priority task keeps the low one from running, so the high-priority task is effectively blocked by the medium one. It famously reset the Mars Pathfinder lander. Fixes: <b>priority inheritance</b> (the lock holder temporarily inherits the waiter's priority) or <b>priority ceiling</b> protocols.</p>`}],
exr:"xf7",
vbest:{y:"O2tV9q6784k",t:"The Fancy Algorithms That Make Your Computer Feel Smoother",c:"Core Dumped",m:"45:02"},
vmore:[["Why Are Threads Needed On Single Core Processors (video)","https://www.youtube.com/watch?v=M9HHWFp84f0","context switching, the mechanism every scheduler relies on"]]});

MORE({id:"os.vm",
hook:{s:`<p>Two programs on your machine both print the address of a variable, and both get <code>0x7ffd5a3c</code>. Yet they hold different values and can't see each other's data. Your laptop has 16 GB of RAM, but the processes running on it have reserved 60 GB between them, and nothing has crashed.</p>`,
 q:`How can two programs use the same address for different data, and how can memory be promised that doesn't exist?`,
 a:`every process gets its own virtual address space that the MMU translates to physical frames through page tables. You'll learn address translation, the TLB, page faults, replacement policies (FIFO, LRU, clock, optimal) and what virtual memory makes possible.`},
obj:["Translate a virtual address to a physical one using the page number, offset and page table","Explain the TLB, multi-level page tables, page faults and thrashing","Simulate FIFO, LRU and optimal page replacement and explain Belady's anomaly"],
pit:["Thinking virtual memory just means swap: its main jobs are isolation and giving each process a private address space; swap is one feature built on it.","Treating every page fault as an error: most are normal (first touch of a page, copy-on-write, lazily loaded code). A segmentation fault is an access to an address with no valid mapping.","Forgetting that a TLB miss is not a page fault: a miss means walking the page table; a fault means the page isn't in memory or isn't mapped.","Assuming more frames always means fewer faults: with FIFO they can increase (Belady's anomaly)."],
mcq:[["With 4 KB pages, what are the page number and offset of virtual address 8200?",["page 2, offset 8","page 8, offset 200","page 1, offset 4104"],0,"4 KB = 4096 bytes. 8200 = 2 × 4096 + 8, so it's page 2, offset 8. Translation replaces the page number with a frame number and keeps the offset."],
 ["What does the TLB do?",["It caches the contents of pages that were used recently","It caches recent translations from page to frame","It chooses which page to move out when memory is full"],1,"A page-table walk can cost several memory reads (4–5 levels on x86-64). The TLB, a small cache inside the MMU, makes most translations instant, which is why huge pages (fewer entries to cache) help large databases."],
 ["A machine spends most of its time reading and writing pages to disk and gets almost no work done. What is happening?",["Fragmentation: free memory is split into small pieces","Thrashing: the pages in active use don't fit in RAM","Belady's anomaly: extra frames cause extra page faults"],1,"When the pages that processes actively use (their working sets) exceed physical memory, almost every access faults and evicts a page that's needed again soon. Fixes: more RAM, fewer processes, or a smaller working set."],
 {k:"out",q:"What does this print?",code:R`PAGE = 4096
table = {0: 5, 1: 9}

def translate(v):
    page, off = divmod(v, PAGE)
    return table[page] * PAGE + off if page in table else "fault"

print(translate(100), translate(4100), translate(9000))`,a:"20580 36868 fault",why:"100 is page 0 offset 100 → 5 × 4096 + 100 = 20580. 4100 is page 1 offset 4 → 9 × 4096 + 4 = 36868. 9000 is page 2, which isn't mapped: a page fault the OS must handle."},
 {k:"out",q:"What does this print?",code:R`from collections import OrderedDict

def lru(refs, frames):
    mem, faults = OrderedDict(), 0
    for p in refs:
        if p in mem:
            mem.move_to_end(p)
        else:
            faults += 1
            if len(mem) == frames:
                mem.popitem(last=False)
            mem[p] = True
    return faults, list(mem)

print(lru([1, 2, 3, 1, 4, 2], 3))`,a:"(5, [1, 4, 2])",why:"Faults on 1, 2, 3 (cold misses), hit on 1 (now most recent), fault on 4 evicting 2 (least recently used), fault on 2 evicting 3. Five faults, and memory ends as 1, 4, 2 from oldest to newest use."},
 {k:"val",q:"FIFO replacement on the classic reference string: how many more faults does it get with 4 frames than with 3?",code:R`def fifo(refs, frames):
    mem, faults = [], 0
    for p in refs:
        if p not in mem:
            faults += 1
            if len(mem) == frames:
                mem.pop(0)
            mem.append(p)
    return faults

refs = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5]
extra = fifo(refs, 4) - fifo(refs, 3)`,a:"1",ev:"extra",why:"9 faults with 3 frames but 10 with 4: Belady's anomaly. FIFO evicts by age, not use, so more memory can make it worse. LRU and optimal are stack algorithms and never behave this way."},
 {k:"pick",q:"A virtual address is split into a page number and an offset. Which line is wrong for 4 KB pages?",code:R`PAGE_BITS = 12                      # 4096 = 2 ** 12
def split(vaddr):
    page = vaddr >> PAGE_BITS
    offset = vaddr & PAGE_BITS
    return page, offset`,o:["line 1","line 3","line 4","line 5"],a:2,why:"The offset is the low 12 bits, so the mask must be <code>(1 &lt;&lt; PAGE_BITS) - 1</code> (0xFFF). <code>vaddr &amp; 12</code> keeps only bits 2 and 3. Shifting right by 12 for the page number is correct."}],
sum:`<p><b>Virtual memory</b> gives every process its own address space. The <b>MMU</b> splits each virtual address into a <b>page number</b> and an <b>offset</b>, looks the page up in the process's <b>page table</b> to find the physical <b>frame</b>, and caches the result in the <b>TLB</b>. Page tables are multi-level so empty regions cost nothing. This gives isolation, more address space than RAM, shared libraries, memory-mapped files, lazy allocation and cheap copy-on-write fork.</p><p>A <b>page fault</b> happens when a page isn't in memory or not yet mapped; the OS loads it (major fault) or maps a fresh page (minor fault). When memory is full it evicts a page using a <b>replacement policy</b>: optimal (theoretical best, needs the future), LRU (good, approximated by the clock algorithm) or FIFO (simple, suffers Belady's anomaly). When working sets don't fit, the system <b>thrashes</b>.</p>`,
gl:[["virtual address","An address as a process sees it, translated by hardware before reaching RAM."],["page / frame","A fixed-size block of virtual memory / of physical memory (commonly 4 KB)."],["page table","The per-process mapping from virtual pages to physical frames, with permission bits."],["MMU","Memory management unit: the hardware that translates virtual addresses."],["TLB","Translation lookaside buffer: a small cache of recent page translations."],["page fault","A trap when an accessed page isn't present or allowed; the OS resolves it or kills the process."],["thrashing","Constant paging because active memory exceeds RAM, leaving little time for real work."],["Belady's anomaly","FIFO can cause more faults with more frames."]],
q:[{q:"Walk through what happens on a memory access in a system with virtual memory.",a:`<p>The CPU issues a virtual address. The MMU checks the TLB; on a hit it has the frame number at once. On a miss it walks the multi-level page table (in hardware on x86 and ARM) and fills the TLB. If the entry is present and the permissions allow the access, the physical address is the frame plus the offset, which then goes through the CPU caches to RAM. If not present or not allowed, the CPU raises a page fault: the kernel either loads or maps the page and retries the instruction, or delivers SIGSEGV.</p>`}],
exr:"xf8",
vbest:{y:"5lFnKYCZT5o",t:"What's Virtual Memory? - Computerphile",c:"Computerphile",m:"22:40"},
vmore:[["How CPU Memory & Caches Work - Computerphile (video)","https://www.youtube.com/watch?v=SAk-6gVkio0","where translation sits next to the caches"],["Virtual Memory: 11 TLB Example (David Black-Schaffer, video)","https://www.youtube.com/watch?v=95QpHJX55bM","a short worked TLB example from a university course series"],["Virtual Memory: 12 Multi-level Page Tables (David Black-Schaffer, video)","https://www.youtube.com/watch?v=Z4kSOv49GNc","why page tables have several levels"]]});

MORE({id:"os.stackheap",
hook:{s:`<p>A recursive function that walks a deeply nested JSON file crashes with <code>RecursionError</code> (in C it would be a segmentation fault) even though the machine has gigabytes of free memory. Meanwhile a long-running C++ server never crashes, but its memory use creeps up by a few megabytes every hour until it's killed.</p>`,
 q:`Why does one program run out of memory with plenty free, while the other never seems to give memory back?`,
 a:`programs use two very different regions: the stack, for call frames, and the heap, for data that outlives a call. You'll learn how each is allocated and freed, why the stack is fast but small, how allocators manage the heap, and the bugs each region invites.`},
obj:["Explain what a stack frame holds and why stack allocation is fast and automatic","Explain how heap allocation works (allocators, free lists, fragmentation) and who frees heap memory","Recognise stack overflow, memory leaks, use-after-free and returning pointers to stack memory"],
pit:["Thinking the stack is a smaller, faster kind of RAM: both live in the same memory; the stack is fast because allocation is just moving a pointer and its top stays in cache.","Saying Python keeps small values on the stack: every Python object lives on the heap; frames only hold references.","Returning a pointer or reference to a local variable in C/C++: the frame is gone after the return.","Assuming garbage collection makes leaks impossible: anything still reachable (a growing cache, a global list) is never collected."],
mcq:[["Why is stack allocation faster than heap allocation?",["The stack is a small, fast memory inside the CPU itself","The stack only moves a pointer, the heap must find a free block","The heap has to ask the kernel for memory at every allocation"],1,"A function's locals are carved out by adjusting one register, and returning frees them the same way. The heap allocator must find space of the right size, keep bookkeeping, deal with fragmentation and (with threads) contention. Both regions lie in the same RAM, and an allocator asks the kernel only now and then."],
 ["Each thread in a process has its own…",["heap","stack","code segment"],1,"Every thread needs its own stack for its own chain of calls. The heap, globals and code are shared by all threads in the process, which is why heap data needs synchronisation."],
 ["A C function returns a pointer to its local array. What's wrong?",["Nothing: the array lives as long as a pointer to it exists","The array's memory is reused after the function returns","The array isn't freed, so each call leaks some memory"],1,"Once the function returns, its frame is popped and the next call overwrites that memory: the pointer dangles. Allocate on the heap (malloc) or let the caller pass the buffer in."],
 {k:"out",q:"What does this print?",code:R`stack, peak = [], 0

def call(name):
    global peak
    stack.append(name)
    peak = max(peak, len(stack))

def ret():
    stack.pop()

call("main"); call("parse"); call("read"); ret(); call("check"); ret(); ret()
print(stack, peak)`,a:"['main'] 3",why:"Frames are pushed on call and popped on return (LIFO). The deepest point is main → parse → read (3 frames); <code>check</code> reuses the slot <code>read</code> left behind. Only main's frame remains."},
 {k:"out",q:"What does this print?",code:R`def make():
    data = [1, 2, 3]      # the list object lives on the heap
    return data           # the frame dies, the list survives

x = make()
y = x
y.append(4)
print(x is y, x)`,a:"True [1, 2, 3, 4]",why:"<code>make</code>'s frame (holding the local name <code>data</code>) is gone, but the list lives on the heap and is still referenced by <code>x</code> and <code>y</code>: two names for one object, so appending through <code>y</code> shows up in <code>x</code>. Heap objects live as long as something refers to them, independent of any one call."},
 {k:"val",q:"A bump allocator hands out heap memory by moving a pointer. What address does the last call return?",code:R`top = 0
def alloc(n, align=8):
    global top
    top = (top + align - 1) // align * align   # round up to the alignment
    addr = top
    top += n
    return addr

a = alloc(5)
b = alloc(12)
c = alloc(3)`,a:"24",ev:"c",why:"a gets 0 (top becomes 5); b is rounded up to 8 (top becomes 20); c is rounded up to 24. Alignment wastes a few bytes but lets the CPU read values efficiently: one of the costs a heap allocator manages."},
 {k:"pick",q:"Which line will eventually crash this program, however much memory the machine has?",code:R`def depth(node):
    if node is None:
        return 0
    return 1 + depth(node.next)

head = build_linked_list(1_000_000)
print(depth(head))`,o:["line 2","line 4","line 6","line 7"],a:1,why:"Each recursive call on line 4 adds a stack frame, and the stack is small (Python stops at about 1,000 frames by default; a C thread stack is typically 8 MB). A million-node list overflows it. Loop instead: <code>while node: n += 1; node = node.next</code>."}],
sum:`<p>The <b>stack</b> holds one frame per active function call (return address, saved registers, parameters, locals). Allocation is just moving the stack pointer and freeing happens automatically on return, so it is very fast, but each thread's stack is small and fixed (megabytes), which is why deep recursion overflows it. The <b>heap</b> holds data whose size or lifetime isn't tied to one call; an allocator (malloc, jemalloc, a language runtime) finds free blocks, splits and merges them, and can suffer fragmentation.</p><p>Heap memory is freed manually (C), by ownership rules (Rust, C++ RAII), or by a garbage collector (Python's reference counting plus a cycle collector, Java's GC). Typical bugs: stack overflow, dangling pointers to dead stack frames, use-after-free, double free and leaks, including the GC'd kind where something you forgot about still holds a reference.</p>`,
gl:[["stack","Per-thread LIFO memory region holding function call frames."],["stack frame","The data for one function call: return address, saved registers, parameters and locals."],["heap","Memory for dynamically allocated data whose lifetime isn't tied to a call."],["stack overflow","Exceeding the stack's fixed size, usually through deep or infinite recursion."],["memory leak","Memory that is no longer needed but never freed (or still referenced)."],["fragmentation","Free memory split into pieces too small to satisfy requests."],["use-after-free","Using heap memory after it was released; a common source of crashes and exploits."],["garbage collector","A runtime component that frees heap objects that are no longer reachable."]],
q:[{q:"How does a garbage-collected language still leak memory?",a:`<p>A GC frees only what is unreachable. Anything still referenced stays: caches and maps that only grow, listeners or callbacks never unregistered, objects captured in closures, global lists, or thread-locals in long-lived pools. In CPython, reference cycles involving objects with finalisers could also linger in older versions. Fix by bounding caches (LRU, TTL), using weak references, and profiling heap growth (tracemalloc, heap dumps).</p>`},
 {q:"What happens, step by step, when a function is called?",a:`<p>The caller places arguments in registers or on the stack and executes a call instruction, which pushes the return address. The callee's prologue saves registers it will use and moves the stack pointer down to make room for its locals. When it returns, the epilogue restores those registers, moves the stack pointer back (freeing the frame in one step) and jumps to the saved return address, with the result in a register.</p>`}],
exr:"xf9",
vbest:{y:"N3o5yHYLviQ",t:"WHY IS THE STACK SO FAST?",c:"Core Dumped",m:"13:46"},
vmore:[["WHY IS THE HEAP SO SLOW? (video)","https://www.youtube.com/watch?v=ioJkA7Mw2-U","the companion video on heap allocators"]]});

MORE({id:"os.syscalls",
hook:{s:`<p>You copy a 1 GB file with a loop that reads and writes one byte at a time. It takes many minutes. Changing the buffer to 64 KB makes it finish in about a second, though the amount of data moved is exactly the same. <code>strace</code> shows the first version made two billion system calls.</p>`,
 q:`What is a system call, and why does making many small ones cost so much?`,
 a:`system calls are the controlled doorway from a program into the kernel. You'll learn how a call traps into kernel mode and back, the main families of calls, file descriptors and errno, how to read strace output, and why buffering and batching matter.`},
obj:["Explain how a system call switches from user mode to kernel mode and back","Name the main families of system calls and what a file descriptor and errno are","Use strace output and buffering to reason about syscall counts and costs"],
pit:["Thinking library functions are system calls: <code>printf</code> and Python's <code>print</code> buffer in user space and only sometimes call <code>write</code>.","Ignoring return values: a <code>write</code> can write fewer bytes than asked, and a negative return (errno) means failure.","Making one syscall per byte or per tiny message; batch with buffers, <code>readv</code>/<code>writev</code> or io_uring.","Believing every syscall must trap: some (like <code>clock_gettime</code>) are served from the vDSO without entering the kernel."],
mcq:[["Why is a system call more expensive than an ordinary function call?",["It has to wait until another process gives up the CPU","It switches the CPU to kernel mode and back, with checks","It has to wait for the disk or another device to answer"],1,"A function call is a jump. A syscall is a trap: change privilege level, save state, check every argument coming from untrusted code, do the work and switch back. It also disturbs the caches, and security mitigations add to the cost. In total that's hundreds of nanoseconds or more, compared with about one for a function call."],
 ["A process opens two files after starting with stdin, stdout and stderr open. Which file descriptors does it get?",["1 and 2","3 and 4","Random numbers"],1,"0, 1 and 2 are taken by stdin, stdout and stderr. The kernel always hands out the lowest free number, so new files get 3, then 4. Closing 3 and opening again would give 3."],
 ["Which tool shows every system call a running program makes, with arguments and return values?",["<code>lsof</code>","<code>strace</code>","<code>tcpdump</code>"],1,"<code>strace -p PID</code> or <code>strace ./prog</code> prints each call like <code>openat(AT_FDCWD, \"a.txt\", O_RDONLY) = 3</code>. It's the first tool to reach for when a program hangs or fails silently (on macOS: <code>dtruss</code>). <code>lsof</code> lists open files, and <code>tcpdump</code> records network packets."],
 {k:"out",q:"What does this print?",code:R`class FakeOS:
    calls = 0
    def write(self, data):
        FakeOS.calls += 1
        return len(data)

os_ = FakeOS()
for ch in "hello world":
    os_.write(ch)              # one call per character
unbuffered = FakeOS.calls
os_.write("hello world")       # one buffered call
print(unbuffered, FakeOS.calls - unbuffered)`,a:"11 1",why:"Writing a character at a time makes 11 calls into the (fake) kernel; collecting the text in a buffer makes 1. The data is identical, but each call pays the fixed cost of crossing into the kernel."},
 {k:"out",q:"What does this print?",code:R`lines = ['openat(AT_FDCWD, "a.txt", O_RDONLY) = 3',
         'read(3, "hi", 4096) = 2',
         'read(3, "", 4096) = 0',
         'openat(AT_FDCWD, "b.txt", O_RDONLY) = -1 ENOENT (No such file or directory)',
         'close(3) = 0']
failed = [l.split("(")[0] for l in lines if "= -1" in l]
reads = sum(1 for l in lines if l.startswith("read("))
print(failed, reads)`,a:"['openat'] 2",why:"strace shows failures as <code>= -1</code> plus the errno name: here <code>ENOENT</code>, a missing file. The second read returning 0 means end of file. Counting lines by call name is how you spot chatty programs."},
 {k:"val",q:"A buffered writer flushes its 4096-byte buffer with one <code>write</code> call each time the next chunk wouldn't fit, then once at the end. How many write calls do 100 chunks of 100 bytes need?",code:R`B = 4096
calls, buf = 0, 0
for n in [100] * 100:
    if buf + n > B:
        calls += 1
        buf = 0
    buf += n
calls += 1 if buf else 0`,a:"3",ev:"calls",why:"The buffer holds 40 chunks (4,000 bytes); the 41st and 81st chunks trigger flushes, and the last 20 chunks are flushed at the end: 3 calls instead of 100."},
 {k:"pick",q:"Which line has the bug in this \"write everything\" helper?",code:R`def write_all(fd, data):
    total = 0
    while total < len(data):
        n = os.write(fd, data)
        total += n
    return total`,o:["line 2","line 3","line 4","line 5"],a:2,why:"<code>write</code> may write only part of the data (a short write, common on sockets and pipes). The loop is right to continue, but line 4 must send the rest: <code>os.write(fd, data[total:])</code>; otherwise it resends from the start."}],
sum:`<p>A <b>system call</b> is how a user program asks the kernel to do what it can't do itself: files (<code>open</code>, <code>read</code>, <code>write</code>, <code>close</code>), processes (<code>fork</code>, <code>execve</code>, <code>wait</code>), memory (<code>mmap</code>, <code>brk</code>), networking (<code>socket</code>, <code>accept</code>, <code>connect</code>) and waiting for events (<code>epoll_wait</code>, <code>futex</code>). libc puts the call number and arguments in registers and executes a trap instruction; the CPU enters kernel mode, the kernel checks the arguments, does the work and returns a result or a negative errno.</p><p>Open files are named by small integers, <b>file descriptors</b>, always the lowest free one (0, 1, 2 are stdin, stdout, stderr). Because every crossing has a fixed cost, programs <b>buffer</b> and <b>batch</b> (stdio buffers, <code>writev</code>, io_uring), and some calls skip the trap via the vDSO. <code>strace</code> shows exactly what a program asks the kernel for.</p>`,
gl:[["system call","A request from a user program to the kernel, entered through a trap instruction."],["trap","A deliberate switch from user mode into the kernel at a fixed entry point."],["file descriptor","A small integer naming an open file, pipe or socket in a process."],["errno","The error code a failed system call reports (ENOENT, EBADF, EAGAIN…)."],["libc","The C library that wraps system calls in ordinary functions."],["strace","A Linux tool that prints the system calls a process makes."],["vDSO","Kernel code mapped into every process so a few calls (like reading the clock) avoid trapping."],["short write","A write that transfers fewer bytes than requested; callers must loop."]],
q:[{q:"What happens when a Python program calls open() on a file?",a:`<p>Python's io layer calls libc's <code>open</code>, which issues the <code>openat</code> system call: the arguments go in registers and a <code>syscall</code> instruction traps into the kernel. The kernel resolves the path through the directory tree (using the dentry cache), checks permissions, creates an open-file entry and returns the lowest free file descriptor. Python wraps that descriptor in a buffered file object; later <code>read</code> calls are served from its buffer and only call the kernel's <code>read</code> when the buffer runs dry.</p>`},
 {q:"How would you find out why a program hangs?",a:`<p>Attach <code>strace -p PID</code> (or <code>strace -f</code> to follow threads) to see which system call it's blocked in: a <code>read</code> on a socket waiting for a peer, a <code>futex</code> (a lock), <code>connect</code> to an unreachable host. Then look at <code>/proc/PID/fd</code> or <code>lsof</code> to see what that descriptor is, and use a stack dump (gdb, py-spy) to see which code made the call.</p>`}],
exr:"xf10",
vbest:{y:"lhToWeuWWfw",t:"System Calls",c:"Neso Academy",m:"12:39"},
vmore:[["Types of System Calls (video)","https://www.youtube.com/watch?v=EavqupVh8ls","the families of calls: process, file, device, information, communication"],["fork() and exec() System Calls (video)","https://www.youtube.com/watch?v=IFEFVXvjiHY","the two process-creation calls worked through"]]});

MORE({id:"os.fs",
hook:{s:`<p>An editor saves your file, the power cuts out half a second later, and after reboot the file is empty: zero bytes. A colleague deletes a 50 GB log file to free space, yet <code>df</code> shows the disk is still full until a server process is restarted. And <code>ls -l</code> shows a file with a link count of 2, although there's only one name in its folder.</p>`,
 q:`How does a file system really store files and names, and when is your data actually safe on disk?`,
 a:`a file system maps names to inodes and inodes to disk blocks. You'll learn inodes, directories, hard and symbolic links, permissions, journaling and copy-on-write, and the write → page cache → fsync path that decides durability.`},
obj:["Explain inodes, directories, hard links and symbolic links, and what deleting a file really does","Read and set Unix permission bits (rwx for owner, group, others)","Explain the page cache, fsync, journaling and the write-temp-then-rename pattern for durable, atomic updates"],
pit:["Thinking a file's name is stored in its inode: names live in directories; the inode holds metadata and block pointers.","Believing <code>write()</code> means the data is on disk: it's in the page cache until written back or <code>fsync</code>ed.","Overwriting a file in place to update it: a crash leaves it half written. Write a temp file, fsync it, then rename over the original.","Expecting deleting a file to free space while a process still has it open: the data stays until the last descriptor closes."],
mcq:[["What does a Unix directory contain?",["The files' names, sizes and permissions","The files' names with their inode numbers","The files' names followed by their contents"],1,"A directory is a special file listing (name → inode number) entries. The inode holds the owner, permissions, size, timestamps and block pointers, but not the name, which is why one inode can have several names."],
 ["What does <code>chmod 640 report.txt</code> allow?",["Owner read and write, group read, others nothing","Owner read and execute, group write, others nothing","Owner nothing, group read, others read and write"],0,"Each octal digit is r=4, w=2, x=1 for owner, group and others: 6 = rw-, 4 = r--, 0 = ---. So <code>rw-r-----</code>."],
 ["Why does a journaling file system recover quickly after a crash?",["It writes each change straight to its final place on the disk","It replays a short log instead of checking the whole disk","It keeps a second copy of each file and switches to that"],1,"Without a journal, fsck must check every inode and block. With one, a change is committed to the log first; after a crash, complete log entries are replayed and incomplete ones dropped, leaving the structure consistent."],
 {k:"out",q:"What does this print?",code:R`dirs = {"/": {"a.txt": 12, "b.txt": 12, "c.txt": 15}}
nlink = {12: 2, 15: 1}

def unlink(name):
    ino = dirs["/"].pop(name)
    nlink[ino] -= 1
    return "freed" if nlink[ino] == 0 else "still linked"

print(unlink("a.txt"), unlink("c.txt"), sorted(dirs["/"]))`,a:"still linked freed ['b.txt']",why:"<code>a.txt</code> and <code>b.txt</code> are hard links to the same inode 12, so removing one name leaves the data reachable. <code>c.txt</code> was the only name for inode 15, so its link count hits 0 and the space can be freed (once no process has it open)."},
 {k:"out",q:"What does this print?",code:R`def perms(mode):
    out = ""
    for shift in (6, 3, 0):
        bits = (mode >> shift) & 7
        out += ("r" if bits & 4 else "-") + ("w" if bits & 2 else "-") + ("x" if bits & 1 else "-")
    return out

print(perms(0o755), perms(0o640))`,a:"rwxr-xr-x rw-r-----",why:"Each group of three bits is one octal digit: 7 = rwx, 5 = r-x, 6 = rw-, 4 = r--, 0 = ---. 755 is typical for programs and directories, 640 for private files a group may read."},
 {k:"val",q:"Inodes here have 12 direct block pointers and one single-indirect block holding 1024 more pointers, with 4 KB blocks. What is the largest file size in KB?",code:R`BLOCK_KB = 4
direct = 12
indirect = 4096 // 4          # pointers per indirect block (4-byte pointers)
max_kb = (direct + indirect) * BLOCK_KB`,a:"4144",ev:"max_kb",why:"12 direct blocks cover 48 KB; the indirect block adds 1024 × 4 KB = 4096 KB, for 4144 KB in total. Real ext file systems add double and triple indirect blocks (or extents) to reach terabytes."},
 {k:"pick",q:"This config saver can leave an empty or half-written file after a crash. Which line should change?",code:R`def save(path, text):
    with open(path, "w") as f:
        f.write(text)
        f.flush()
        os.fsync(f.fileno())`,o:["line 2","line 3","line 4","line 5"],a:0,why:"Opening the real path with <code>\"w\"</code> truncates it at once, so a crash before the write completes leaves it empty. Write to <code>path + \".tmp\"</code>, fsync it, then <code>os.replace(tmp, path)</code>: rename is atomic, so readers see the old or the new file, never a mix."}],
sum:`<p>A Unix file system stores each file's metadata in an <b>inode</b> (owner, permissions, size, timestamps, pointers to data blocks or extents) and its names in <b>directories</b>, which map names to inode numbers. A <b>hard link</b> is a second name for the same inode; a <b>symbolic link</b> is a small file containing a path. Deleting (unlinking) removes a name; the data is freed when the link count is zero and no process has the file open. Permissions are rwx bits for owner, group and others (<code>chmod 640</code>).</p><p><code>write()</code> only copies data into the <b>page cache</b>; <code>fsync()</code> forces it to the device. <b>Journaling</b> (ext4, NTFS, XFS) logs metadata changes before applying them, and <b>copy-on-write</b> file systems (ZFS, Btrfs, APFS) never overwrite in place, which makes snapshots cheap. ZFS and Btrfs also keep checksums of the data. To update a file safely: write a temporary file, fsync, then atomically rename it over the original.</p>`,
gl:[["inode","The on-disk record of a file's metadata and data-block locations (not its name)."],["directory","A special file mapping names to inode numbers."],["hard link","An additional directory entry pointing at the same inode."],["symbolic link","A file containing a path to another file; it breaks if the target moves."],["page cache","Kernel memory holding recently read and not-yet-written file data."],["fsync","A system call that forces a file's data (and metadata) to stable storage."],["journaling","Writing intended changes to a log first so the file system recovers consistently after a crash."],["copy-on-write file system","Writes new versions to new blocks instead of overwriting, enabling snapshots (ZFS, Btrfs, APFS)."]],
q:[{q:"How would you update a file so readers never see a half-written version, even across a crash?",a:`<p>Write the new contents to a temporary file in the same directory, <code>fsync</code> it, then <code>rename</code> (<code>os.replace</code>) it over the original: rename within a file system is atomic, so readers see the old or the new file. For full durability also fsync the directory so the rename itself is on disk. Databases go further with write-ahead logs.</p>`}],
exr:"xf11",
vbest:{y:"KN8YgJnShPM",t:"Files & File Systems: Crash Course Computer Science #20",c:"CrashCourse",m:"12:03"},
vmore:[["Operating Systems: Crash Course Computer Science #18 (video)","https://www.youtube.com/watch?v=26QPDBe-NB8","where file systems fit among the OS's other jobs"]]});
}
{
MORE({id:"os.linux",
hook:{s:`<p>It's 2 a.m. and the on-call alert says the API is returning errors. You SSH into a server with no graphical interface: just a <code>$</code> prompt. In the next five minutes you need to find which process is eating the CPU, whether the disk is full, and which client IP sent most of the failing requests in a 2 GB log file.</p>`,
 q:`How do engineers answer questions like these in seconds from a bare command line?`,
 a:`Linux gives you small tools that each do one thing, joined with pipes and redirection. You'll learn the essential commands by question (files, text, processes, disk, network, logs), how pipes and exit codes compose them, and permissions.`},
obj:["Navigate and manipulate files and text with the core commands (ls, cd, find, grep, sort, uniq, wc, head, tail)","Compose commands with pipes, redirection (&gt;, &gt;&gt;, 2&gt;&amp;1) and exit codes","Find what is using CPU, memory, disk and ports, and read permission strings"],
pit:["Running <code>uniq</code> on unsorted input: it only collapses adjacent duplicates, so <code>sort | uniq -c</code> is the idiom.","Using <code>&gt;</code> when you meant <code>&gt;&gt;</code>: it truncates the file first.","Writing <code>cmd &gt; out 2&gt;&amp;1</code> in the wrong order (<code>2&gt;&amp;1 &gt; out</code> sends errors to the terminal).","Reaching for <code>kill -9</code> first: it gives the process no chance to clean up; send SIGTERM and wait."],
mcq:[["Which pipeline lists the 3 most frequent lines in <code>access.log</code>?",["<code>uniq -c access.log | sort -rn | head -3</code>","<code>sort access.log | uniq -c | sort -rn | head -3</code>","<code>sort access.log | uniq -c | head -3 | sort -rn</code>"],1,"<code>uniq -c</code> counts runs of identical adjacent lines, so sort first to bring duplicates together; then sort the counts numerically in reverse and keep the top three."],
 ["What does <code>./build.sh &gt; build.log 2&gt;&amp;1</code> do?",["Sends normal output and errors to build.log","Sends normal output to build.log and errors to the screen","Sends errors to build.log and normal output to the screen"],0,"<code>&gt; build.log</code> points stdout (fd 1) at the file; <code>2&gt;&amp;1</code> then makes stderr (fd 2) a copy of fd 1. The order matters: redirections apply left to right."],
 ["A server is slow. Which command shows load average and the processes using the most CPU right now?",["<code>uptime</code>","<code>top</code>","<code>ps aux</code>"],1,"<code>top</code> (or the friendlier <code>htop</code>) shows the load averages and the CPU and memory of each process, updated live. <code>uptime</code> shows the load averages but no processes, and <code>ps aux</code> lists the processes once, without the load. <code>df -h</code> answers \"is the disk full?\", <code>free -h</code> memory, <code>ss -tulpn</code> listening ports."],
 {k:"out",q:"This Python reproduces <code>grep ERROR app.log | cut -d' ' -f2 | sort | uniq -c | sort -rn</code>. What does it print?",code:R`log = """10:01 api ERROR timeout
10:02 db INFO ok
10:03 api ERROR refused
10:04 web ERROR 500
10:05 db ERROR disk"""
errors = [l for l in log.splitlines() if "ERROR" in l]
services = sorted(l.split(" ")[1] for l in errors)
counts = {}
for s in services:
    counts[s] = counts.get(s, 0) + 1
print(sorted(counts.items(), key=lambda kv: (-kv[1], kv[0])))`,a:"[('api', 2), ('db', 1), ('web', 1)]",why:"Four lines contain ERROR; the second field gives the service. After counting, sorting by count descending (ties by name) puts <code>api</code> first. Each step is one small tool in the shell version."},
 {k:"out",q:"What does this print?",code:R`text = "one two\nthree\n\nfour five six\n"
lines = text.count("\n")
words = len(text.split())
chars = len(text)
print(lines, words, chars)`,a:"4 6 29",why:"This is what <code>wc</code> reports: 4 newline characters (one line is empty), 6 whitespace-separated words, and 29 characters including the newlines."},
 {k:"val",q:"What octal number would you pass to <code>chmod</code> to get <code>rwxr-x---</code>? (the value of <code>mode</code>)",code:R`perms = "rwxr-x---"
mode = ""
for i in range(0, 9, 3):
    r, w, x = perms[i:i + 3]
    mode += str((r == "r") * 4 + (w == "w") * 2 + (x == "x"))`,a:["750","'750'"],ev:"mode",why:"Owner rwx = 4 + 2 + 1 = 7, group r-x = 4 + 1 = 5, others --- = 0. So <code>chmod 750 script.sh</code>: the owner can do everything, the group can read and run it, others nothing."},
 {k:"pick",q:"This cleanup script deleted everything in the home directory when <code>BUILD_DIR</code> was unset. Which line is the bug?",code:R`#!/bin/bash
cd "$BUILD_DIR"
rm -rf ./*
echo "cleaned"`,o:["line 1","line 2","line 3","line 4"],a:1,why:"If <code>BUILD_DIR</code> is empty, <code>cd \"\"</code> leaves you where you were (often home), and the next line wipes it. Use <code>set -euo pipefail</code>, <code>cd \"${BUILD_DIR:?not set}\" || exit 1</code>, so a failed or empty cd stops the script."}],
sum:`<p>Linux runs most servers, and its command line is built from small tools that each do one job: navigation (<code>ls</code>, <code>cd</code>, <code>find</code>), text (<code>grep</code>, <code>sort</code>, <code>uniq</code>, <code>awk</code>, <code>sed</code>, <code>wc</code>, <code>head</code>, <code>tail -f</code>), processes (<code>ps</code>, <code>top</code>, <code>kill</code>), disk (<code>df -h</code>, <code>du -sh</code>), network (<code>ss -tulpn</code>, <code>curl -v</code>, <code>dig</code>) and services (<code>systemctl</code>, <code>journalctl</code>). Pipes join them: <code>sort | uniq -c | sort -rn | head</code> answers \"top N\" questions on any log.</p><p>Redirection sends streams to files (<code>&gt;</code>, <code>&gt;&gt;</code>, <code>2&gt;&amp;1</code>), exit codes signal success (0) or failure, and permission strings like <code>rwxr-x---</code> map to octal modes (750). For incidents, know one command per question: CPU, memory, disk, ports, logs and the OOM killer (<code>dmesg</code>).</p>`,
gl:[["shell","The command interpreter (bash, zsh) that runs commands, pipes and scripts."],["pipe (|)","Connects one command's stdout to the next command's stdin."],["redirection","Sending a stream to or from a file: &gt; (overwrite), &gt;&gt; (append), 2&gt;&amp;1 (stderr to stdout)."],["exit code","A program's result number: 0 means success, anything else failure."],["stdin / stdout / stderr","The three standard streams, file descriptors 0, 1 and 2."],["load average","The average number of runnable (and uninterruptible) tasks over 1, 5 and 15 minutes."],["OOM killer","The kernel mechanism that kills a process when memory runs out."]],
q:[{q:"How do you find which process is listening on port 8080, and stop it gracefully?",a:`<p><code>ss -tulpn | grep 8080</code> (or <code>lsof -i :8080</code>) shows the listening socket and the owning PID. Then <code>kill PID</code> sends SIGTERM so it can finish requests and clean up; check with <code>ps -p PID</code>, and only if it ignores that, <code>kill -9 PID</code> (SIGKILL, which can't be caught). If it's a systemd service, prefer <code>systemctl stop name</code>.</p>`}],
exr:"xf12",
vbest:{y:"gd7BXuUQ91w",t:"60 Linux Commands you NEED to know (in 10 minutes)",c:"NetworkChuck",m:"10:50"},
vmore:[["Linux for Hackers // EP 1 (free Linux course for beginners, video)","https://www.youtube.com/watch?v=VbEx7B_PTOE","the start of his free beginner Linux series"],["the Linux File System explained // Linux for Hackers // EP 2 (video)","https://www.youtube.com/watch?v=A3G-3hp88mo","what lives in /etc, /var, /proc and friends"]]});

MORE({id:"os.boot",
hook:{s:`<p>You press the power button. For a few seconds the screen shows a logo, maybe a flash of text, then a login screen. A server you manage does the same, except one morning it stops with <code>Kernel panic - not syncing: VFS: Unable to mount root fs</code>, and nothing you installed has changed.</p>`,
 q:`What actually happens between pressing the button and seeing the login prompt, and where can it break?`,
 a:`booting is a relay: firmware → bootloader → kernel → initramfs → init (systemd) → services. You'll learn what each stage does and hands to the next, the MBR/GPT partition tables, how Secure Boot chains trust, and how systemd starts services in dependency order.`},
obj:["List the boot stages in order and what each hands to the next","Explain BIOS vs UEFI, MBR vs GPT, and what the initramfs is for","Explain Secure Boot's chain of trust and how systemd orders services by dependencies"],
pit:["Thinking the kernel loads itself: firmware loads the bootloader, which loads the kernel and initramfs into memory.","Forgetting the initramfs: the kernel may need drivers (disk controller, LVM, encryption) to reach the real root file system, and those live in the initramfs.","Assuming systemd starts services one by one: it starts everything whose dependencies are met in parallel.","Mixing up BIOS/MBR and UEFI/GPT limits: MBR supports only four primary partitions and disks up to 2 TiB."],
mcq:[["What is the correct boot order on a modern Linux PC?",["Firmware → kernel → bootloader → systemd","Firmware → bootloader → kernel → systemd","Bootloader → firmware → kernel → systemd"],1,"Firmware (UEFI) initialises hardware and finds a boot entry; the bootloader (such as GRUB) loads the kernel and initramfs; the kernel sets up memory and drivers and mounts the root file system; then it starts PID 1 (systemd), which brings up all the services."],
 ["Why does the kernel need an initramfs?",["It reserves the memory that the kernel itself runs in","It holds the drivers needed to reach the real root disk","It restores the programs that were open before shutdown"],1,"The initramfs is a small temporary root file system. Building every possible storage driver into the kernel would bloat it, so the initramfs holds just what this machine needs to reach its root disk (for NVMe, RAID, LVM or encryption), then hands over with switch_root."],
 ["What does UEFI Secure Boot check?",["That the disk is encrypted and the user knows the password","That each stage is signed with a trusted key before it runs","That the files are the same as when the computer was last on"],1,"Firmware verifies the bootloader's signature, the bootloader (via shim) verifies the kernel, and the kernel verifies modules: a chain of trust that stops boot-level malware (bootkits). Encrypting the disk is a separate feature."],
 {k:"out",q:"What does this print?",code:R`stages = ["firmware", "bootloader", "kernel", "initramfs", "systemd"]
broken = "initramfs"
reached = []
for s in stages:
    if s == broken:
        reached.append(s + " FAILED")
        break
    reached.append(s)
print(" -> ".join(reached))`,a:"firmware -> bootloader -> kernel -> initramfs FAILED",why:"Each stage only runs if the previous one succeeded. If the initramfs is missing or can't be unpacked, the kernel tries to mount the root file system by itself and often stops with \"Unable to mount root fs\". If only a disk driver is missing in it, you usually land in its emergency shell."},
 {k:"out",q:"systemd starts a unit once all its dependencies are up. What does this print?",code:R`deps = {"udev": [], "fs": ["udev"], "network": ["udev"],
        "db": ["fs", "network"], "app": ["db", "network"]}
started, order = set(), []
while len(started) < len(deps):
    ready = sorted(u for u in deps if u not in started
                   and all(d in started for d in deps[u]))
    order.append(ready)
    started.update(ready)
print(order)`,a:"[['udev'], ['fs', 'network'], ['db'], ['app']]",why:"Each round starts every unit whose dependencies are already running, so <code>fs</code> and <code>network</code> start together. Starting in parallel waves like this is why systemd boots faster than old one-by-one init scripts."},
 {k:"val",q:"An MBR ends with the two-byte boot signature. What is <code>sig</code> as a hex string?",code:R`mbr = bytearray(512)
mbr[510] = 0x55
mbr[511] = 0xAA
sig = mbr[510:512].hex()`,a:["55aa","'55aa'"],ev:"sig",why:"Firmware in BIOS mode only boots a disk whose first sector ends in 0x55 0xAA. The 64 bytes before it (from offset 446) hold four 16-byte partition entries; GPT replaced this with a larger, checksummed table."},
 {k:"pick",q:"The boot hangs and the console shows this. Which stage failed?",code:R`[    0.000000] Linux version 6.8.0 ...
[    2.881022] VFS: Cannot open root device "sda2" or unknown-block(0,0): error -6
[    2.881930] Kernel panic - not syncing: VFS: Unable to mount root fs on unknown-block(0,0)`,o:["the firmware searching for a bootable disk","the bootloader loading the kernel into memory","the kernel mounting the root file system","systemd starting the first services"],a:2,why:"The kernel is clearly running (it's printing timestamps), so firmware and bootloader did their jobs. It panicked trying to mount root: usually a missing or mismatched initramfs, a wrong <code>root=</code> on the kernel command line, or a missing storage driver."}],
sum:`<p>Booting is a relay. <b>Firmware</b> (UEFI, formerly BIOS) runs self-tests, initialises hardware and finds a boot entry (an EFI file on the EFI system partition, or the MBR's boot code). The <b>bootloader</b> (GRUB, systemd-boot) loads the <b>kernel</b> and the <b>initramfs</b> and passes a command line (<code>root=…</code>). The kernel sets up memory, the scheduler and drivers, mounts the initramfs as a temporary root, which loads what's needed to mount the real root, and then starts <b>PID 1</b> (systemd).</p><p>systemd starts services as a dependency graph, in parallel where it can, until the login prompt or display manager appears. With <b>Secure Boot</b> the firmware checks the bootloader's signature, and the bootloader checks the kernel's. The initramfs often stays unchecked, unless it's packed into one signed file with the kernel. Partition tables: <b>MBR</b> (4 primary partitions, 2 TiB limit) and <b>GPT</b> (UEFI era, many partitions, huge disks, checksummed). When boot fails, the last message tells you which runner dropped the baton.</p>`,
gl:[["firmware (UEFI/BIOS)","Code stored on the motherboard that initialises hardware and starts a bootloader."],["bootloader","A small program (GRUB, systemd-boot) that loads the kernel and initramfs."],["initramfs","A temporary root file system with the drivers needed to mount the real root."],["PID 1 / init","The first user-space process (usually systemd); it starts and supervises services."],["MBR","Master Boot Record: the first 512-byte sector with boot code and a 4-entry partition table."],["GPT","GUID Partition Table: the modern partition scheme used with UEFI."],["Secure Boot","UEFI feature that verifies signatures of each boot stage."],["kernel command line","Parameters the bootloader passes to the kernel, such as root= and quiet."]],
q:[{q:"A Linux server won't boot after a kernel update. How do you troubleshoot?",a:`<p>Watch the console (or a serial/IPMI console) to see the last stage reached. If GRUB appears, boot the previous kernel from its menu. If the kernel panics on mounting root, regenerate the initramfs for the new kernel (<code>update-initramfs</code>/<code>dracut</code>) and check <code>root=</code> on the command line. If systemd starts but hangs, use the emergency target, <code>journalctl -b -1</code> and <code>systemctl --failed</code>. On cloud VMs, use the serial console or attach the disk to another instance.</p>`},
 {q:"What is the difference between BIOS/MBR and UEFI/GPT booting?",a:`<p>Legacy BIOS runs the 446 bytes of boot code in the disk's first sector, which chain-loads the rest of the bootloader; the MBR partition table allows 4 primary partitions and 2 TiB disks. UEFI understands file systems: it reads boot entries from NVRAM and runs a bootloader file from the FAT-formatted EFI system partition; GPT allows 128+ partitions, huge disks and keeps a backup header with checksums. UEFI also enables Secure Boot.</p>`}],
exr:"xf13",
vbest:{y:"XpFsMB6FoOs",t:"How Does Linux Boot Process Work?",c:"ByteByteGo",m:"4:44"},
vmore:[["BIOS and UEFI As Fast As Possible (Techquickie, video)","https://www.youtube.com/watch?v=zIYkol851dU","the firmware stage and what UEFI changed"]]});

MORE({id:"os.ipc",
hook:{s:`<p>You type <code>cat access.log | grep 500 | wc -l</code> and three separate programs cooperate as if they were one. Pressing Ctrl-C stops all three at once. Meanwhile PostgreSQL's dozens of backend processes share one big cache of table pages, and Kubernetes stops your app by sending it a signal and waiting 30 seconds before killing it.</p>`,
 q:`If processes can't see each other's memory, how do they pass data and notifications?`,
 a:`processes cooperate through explicit IPC mechanisms provided by the kernel. You'll learn pipes and FIFOs, signals, shared memory, message queues and Unix domain sockets, when each fits, and how framing and graceful shutdown work.`},
obj:["Describe pipes, FIFOs, signals, shared memory, message queues and Unix domain sockets","Choose an IPC mechanism by speed, direction, structure and whether processes are related","Handle byte-stream framing and SIGTERM for graceful shutdown"],
pit:["Treating a pipe or socket as a message channel: it's a byte stream, so one read can return part of a message or several; add framing (length prefix or delimiter).","Using shared memory without synchronisation: it's the fastest IPC precisely because the kernel stays out, so you must add semaphores, futexes or atomics yourself.","Trying to catch SIGKILL: it can't be caught or ignored; handle SIGTERM to shut down gracefully.","Forgetting to close unused pipe ends after fork: the reader never sees end-of-file while any write end is still open."],
mcq:[["Which IPC mechanism is fastest for two processes exchanging large amounts of data on one machine?",["A pipe","Shared memory","A Unix domain socket"],1,"Both processes map the same physical pages, so data is written once and read in place, while pipes and sockets copy it through the kernel. The price is that the two must synchronise access themselves."],
 ["Kubernetes wants your container to stop. What does it do first?",["Sends SIGKILL and starts a new container","Sends SIGTERM and gives it time to finish","Sends SIGSTOP and saves its memory to disk"],1,"SIGTERM is the polite request: finish in-flight work, close connections, flush logs and exit. If the process is still alive after the grace period (30 s by default), SIGKILL ends it without a chance to clean up. If you've set a preStop hook, it runs before the SIGTERM."],
 ["How does the shell connect <code>ls | grep txt</code>?",["It runs ls into a temporary file, then gives that file to grep","It makes a pipe and sets it as ls's stdout and grep's stdin","It runs ls first, then passes the output to grep as an argument"],1,"pipe() returns two descriptors. After fork, each child dup2s the end it needs onto fd 1 or fd 0, closes the rest and execs its program. Both programs run at the same time, and neither needs to know about the pipe: ls writes to its stdout, and grep reads its stdin."],
 {k:"out",q:"Messages are sent with a 4-byte length prefix, but the receiver gets the bytes in odd chunks. What does this print?",code:R`def frame(msg):
    return len(msg).to_bytes(4, "big") + msg

stream = frame(b"hi") + frame(b"hello")
chunks = [stream[:3], stream[3:8], stream[8:]]
buf, got = b"", []
for c in chunks:
    buf += c
    while len(buf) >= 4 and len(buf) >= 4 + int.from_bytes(buf[:4], "big"):
        n = int.from_bytes(buf[:4], "big")
        got.append(buf[4:4 + n])
        buf = buf[4 + n:]
print(got, len(stream))`,a:"[b'hi', b'hello'] 15",why:"The first chunk doesn't even hold a whole length prefix. The receiver keeps buffering and only extracts a message once all its bytes are there. That's framing: turning a byte stream back into messages."},
 {k:"out",q:"What does this print?",code:R`DEFAULT = {"SIGTERM": "terminate", "SIGINT": "terminate",
           "SIGKILL": "terminate", "SIGCHLD": "ignore"}
handlers = {"SIGTERM": "graceful shutdown", "SIGKILL": "save state"}

def deliver(sig):
    if sig == "SIGKILL":
        return DEFAULT[sig]          # can't be caught
    return handlers.get(sig, DEFAULT[sig])

print([deliver(s) for s in ["SIGCHLD", "SIGTERM", "SIGKILL", "SIGINT"]])`,a:"['ignore', 'graceful shutdown', 'terminate', 'terminate']",why:"SIGCHLD is ignored by default; the SIGTERM handler runs; SIGKILL always terminates, whatever handler you register; SIGINT has no handler here, so its default action (terminate) applies."},
 {k:"val",q:"A ring buffer in shared memory keeps one slot empty to tell full from empty. With 4 slots, how many items can it hold at most (<code>pushed</code>)?",code:R`cap, head, tail = 4, 0, 0
pushed = 0
while (tail + 1) % cap != head:     # not full
    tail = (tail + 1) % cap
    pushed += 1`,a:"3",ev:"pushed",why:"If the buffer could fill all 4 slots, head == tail would mean both \"empty\" and \"full\". Sacrificing one slot makes the conditions distinct: empty is head == tail, full is tail + 1 == head (mod cap)."},
 {k:"pick",q:"After this runs, the reader blocks forever waiting for end-of-file. Which line is missing a step?",code:R`r, w = os.pipe()
if os.fork() == 0:          # child: reader
    data = os.read(r, 1024)
    while data:
        data = os.read(r, 1024)
    os._exit(0)
os.close(r)                 # parent: writer
os.write(w, b"done")
os.close(w)`,o:["line 1","line 2","line 3","line 8"],a:1,why:"After fork the child also holds the write end <code>w</code>. A reader only gets EOF when every write end is closed, including its own copy. The child must <code>os.close(w)</code> right after fork (line 2's branch), before reading."}],
sum:`<p>Processes have separate address spaces, so cooperation needs <b>IPC</b>. <b>Pipes</b> are one-way byte streams between related processes (how shells build <code>a | b</code>); <b>FIFOs</b> are named pipes in the file system. <b>Signals</b> are tiny asynchronous notifications (SIGTERM, SIGINT, SIGCHLD, SIGHUP; SIGKILL and SIGSTOP can't be caught). <b>Shared memory</b> is the fastest (no copying) but needs explicit synchronisation. <b>Message queues</b> carry discrete messages; <b>Unix domain sockets</b> give a two-way socket API between local processes and can even pass file descriptors.</p><p>Pipes and sockets are byte streams, so protocols need <b>framing</b> (length prefixes or delimiters). Servers should handle <b>SIGTERM</b> by finishing in-flight work and exiting, because orchestrators send it before SIGKILL. And after fork, close the pipe ends you don't use, or readers never see EOF.</p>`,
gl:[["IPC","Inter-process communication: kernel mechanisms that let separate processes exchange data or events."],["pipe","A one-way kernel byte buffer with a read end and a write end."],["FIFO (named pipe)","A pipe with a name in the file system, usable by unrelated processes."],["signal","An asynchronous notification to a process, such as SIGTERM or SIGINT."],["shared memory","Memory mapped into several processes so they can read and write the same data."],["Unix domain socket","A socket for local processes, addressed by a file path; bidirectional."],["framing","Marking message boundaries in a byte stream, e.g. with a length prefix."],["SIGTERM / SIGKILL","Polite termination request (catchable) / immediate kill (not catchable)."]],
q:[{q:"Pipes, Unix sockets, shared memory: how would you choose?",a:`<p><b>Pipes</b>: simple one-way streams between a parent and children (shell pipelines, feeding a subprocess). <b>Unix domain sockets</b>: bidirectional, connection-oriented, many clients, unrelated processes, can pass file descriptors and credentials; the usual choice for local client/server (Docker, PostgreSQL, X11). <b>Shared memory</b>: when throughput or latency dominates and data is large (databases' buffer caches, video frames), accepting the need for careful synchronisation, often with a ring buffer.</p>`}],
exr:"xf14",
vbest:{y:"Y2mDwW2pMv4",t:"IPC: To Share Memory Or To Send Messages",c:"Core Dumped",m:"14:15"},
vmore:[["Sending and Handling Signals in C (Jacob Sorber, video)","https://www.youtube.com/watch?v=83M5-NPDeWs","kill, signal and sigaction in practice"],["Communicating between processes (using pipes) in C (CodeVault, video)","https://www.youtube.com/watch?v=Mqb2dVRe0uo","pipe and fork step by step"]]});

MORE({id:"os.io",
hook:{s:`<p>Your chat server creates one thread per connection. At 500 users it's fine; at 10,000 it falls over, with most threads asleep, each holding a megabyte of stack and the scheduler thrashing between them. nginx on the same machine holds 50,000 idle connections with a handful of threads and barely uses any CPU.</p>`,
 q:`How can a few threads wait on tens of thousands of sockets at once?`,
 a:`the answer is in the I/O model. You'll learn blocking vs non-blocking I/O, multiplexing with select, poll and epoll (or kqueue), readiness vs completion (io_uring), level- vs edge-triggered notification, and zero-copy tricks like sendfile.`},
obj:["Contrast blocking, non-blocking, multiplexed and asynchronous (completion-based) I/O","Explain why epoll and kqueue scale better than select and poll, and level- vs edge-triggered modes","Describe io_uring and zero-copy (sendfile) and how event loops like asyncio and Node use them"],
pit:["Busy-polling non-blocking sockets in a loop: it burns a whole core; pair non-blocking I/O with epoll/kqueue to sleep until something is ready.","Using edge-triggered epoll but reading only part of the available data: no new edge comes, so the rest sits unread; drain until EAGAIN.","Thinking epoll makes disk reads asynchronous: <code>select</code> and <code>poll</code> call every ordinary file ready, and epoll refuses it. Truly asynchronous file I/O needs io_uring or a thread pool.","Blocking inside an event-loop callback, which stalls every connection."],
mcq:[["Why does epoll scale better than select for 10,000 mostly idle connections?",["It gives each connection with data its own kernel thread","It reports only the ready sockets instead of scanning all","It scans all the sockets in parallel on several CPU cores"],1,"select and poll pass the whole set in and the kernel checks each one every call: O(n) per wake-up. epoll keeps the interest set in the kernel and a ready list, so each wait costs roughly O(number ready)."],
 ["A read() on a non-blocking socket with no data available…",["waits for a short timeout and then returns an error","returns at once with the error EAGAIN","returns at once with 0 bytes and no error"],1,"Non-blocking means \"don't sleep\". Returning 0 would mean end of stream (the peer closed). EAGAIN (on Linux the same as EWOULDBLOCK) means \"nothing now, try later\", which is why you combine it with epoll to learn when \"later\" is."],
 ["What is the key difference between epoll and io_uring?",["epoll is made for files, io_uring is made for network sockets","epoll says when you can read, io_uring does the read for you","epoll needs one thread per socket, io_uring one thread for all"],1,"epoll is a readiness model: you still call read() yourself. io_uring is a completion model: you put operations into one shared ring and collect their results from another, so it also works for regular files and can avoid a system call per operation."],
 {k:"out",q:"Level-triggered vs edge-triggered: a socket receives 10 bytes once, and the handler reads at most 4 bytes per wake-up. What does this print?",code:R`def run(mode, waits=4):
    buffered, new_data, read = 10, True, []
    for _ in range(waits):
        notified = buffered > 0 if mode == "level" else new_data
        new_data = False
        if notified:
            n = min(4, buffered)
            buffered -= n
            read.append(n)
    return read

print(run("level"), run("edge"))`,a:"[4, 4, 2] [4]",why:"Level-triggered keeps reporting the socket while data remains, so the handler eventually reads all 10 bytes. Edge-triggered reports only the arrival; after reading 4 bytes, no new edge comes, and 6 bytes are stranded. With edge-triggered mode you must read until EAGAIN."},
 {k:"out",q:"How much work does each wait do? What does this print?",code:R`watched = list(range(10_000))          # registered sockets
ready_now = {17, 4242}                 # sockets with data this time

def select_wait():
    checks = len(watched)              # kernel scans every descriptor
    return checks, sorted(fd for fd in watched if fd in ready_now)

def epoll_wait(ready_list):
    return len(ready_list), sorted(ready_list)   # only the ready ones

print(select_wait(), epoll_wait(ready_now))`,a:"(10000, [17, 4242]) (2, [17, 4242])",why:"Both report the same two ready sockets, but select (and poll) must look at all 10,000 descriptors on every call, while epoll keeps the interest set in the kernel and hands back a ready list that the network stack filled as packets arrived. With mostly idle connections that's the difference between O(n) and O(ready)."},
 {k:"val",q:"One thread per connection, each with an 8 MB stack reservation and about 64 KB actually touched. How many GB of stack memory are actually used by 10,000 connections (rounded to 1 decimal)?",code:R`connections = 10_000
touched_kb = 64
used_gb = round(connections * touched_kb / 1024 / 1024, 1)`,a:"0.6",ev:"used_gb",why:"About 0.6 GB resident (the 8 MB reservations are mostly virtual), plus 10,000 schedulable threads and their context switches. An event loop keeps per-connection state to a few kilobytes and has nothing to switch."},
 {k:"pick",q:"This edge-triggered epoll handler loses data under load. Which line is the bug?",code:R`def on_readable(sock):
    data = sock.recv(4096)
    if data:
        handle(data)
    else:
        sock.close()`,o:["line 1","line 2","line 3","line 5"],a:1,why:"With edge-triggered notification you're told once per arrival; if more than 4096 bytes arrived, one recv leaves the rest unread and no further event will come. Loop on recv until it raises BlockingIOError (EAGAIN)."}],
sum:`<p><b>Blocking I/O</b> puts the thread to sleep until data arrives: simple, but one thread per connection doesn't scale to tens of thousands. <b>Non-blocking I/O</b> returns EAGAIN instead of sleeping, which is only useful together with <b>multiplexing</b>: <code>select</code>/<code>poll</code> (scan every descriptor each call, O(n)) or <b>epoll</b>/<b>kqueue</b> (register once, get only the ready ones). That readiness model powers nginx, Redis, Node.js and Python's asyncio.</p><p><b>Level-triggered</b> notification repeats while data remains; <b>edge-triggered</b> fires once per change, so you must drain to EAGAIN. <b>io_uring</b> is a completion model: submit reads and writes into a ring, collect results from another, with few system calls, and it works for files too. <b>Zero-copy</b> calls such as <code>sendfile</code> move file data to a socket without passing through user space.</p>`,
gl:[["blocking I/O","A call that sleeps the thread until the operation can complete."],["non-blocking I/O","A call that returns immediately (EAGAIN) if it can't make progress."],["I/O multiplexing","Waiting on many descriptors at once and handling whichever are ready (select, poll, epoll)."],["epoll / kqueue","Scalable Linux / BSD-macOS interfaces that return only ready descriptors."],["level-triggered","Notifies as long as the condition (data available) holds."],["edge-triggered","Notifies only when the condition changes (new data arrives)."],["io_uring","Linux's completion-based async I/O using shared submission and completion rings."],["zero-copy","Moving data (e.g. file → socket with sendfile) without copying it through user space."]],
q:[{q:"Explain the C10K problem and how modern servers solve it.",a:R`<p>C10K means 10,000 connections at the same time on one machine. That was hard as long as each connection had its own thread. 10,000 threads need a lot of memory for their stacks, although most of them only wait. And each message wakes another thread, so the processor keeps switching.</p><p>Modern servers turn it round. The sockets are non-blocking, and <b>one</b> thread asks the system, with epoll or kqueue: "Which of my connections have something for me?" It works only on those. Usually there's one such loop per core. nginx, Node.js and Python's asyncio are built like this.</p><p>Now there are other limits: some memory per connection, the number of open files that the system allows (<code>ulimit -n</code>), and the work for the active ones. The 65,535 port numbers are no limit here, because all connections come in at the same port. With some tuning, one machine can hold millions.</p>`}],
exr:"xf15",
vbest:{y:"Y6pFtgRdUts",t:"How one thread listens to many sockets with select in C.",c:"Jacob Sorber",m:"12:01"},
vmore:[["Program your own web server in C. (sockets) (video)","https://www.youtube.com/watch?v=esXw4bdaZkc","the blocking server this lesson's models improve on"],["IO uring gets Zero Copy network operations (Hussein Nasser, video)","https://www.youtube.com/watch?v=0UjIAcwkT8o","where io_uring is heading for networking"]]});

MORE({id:"os.containers",
hook:{s:`<p>You run <code>docker run -it ubuntu bash</code> on your laptop. Inside, <code>ps</code> shows just two processes, with bash as PID 1, <code>hostname</code> prints a random id, and you're root. Yet on the host, <code>ps</code> shows that same bash as an ordinary process with PID 48213, and it started in under a second, far faster than any virtual machine.</p>`,
 q:`If a container isn't a virtual machine, what is it, and how is it kept apart from the host?`,
 a:`a container is an ordinary process the kernel restricts in two ways: namespaces limit what it can see, cgroups limit what it can use. You'll learn the namespace types, cgroup limits and the OOM killer, layered images with overlay file systems, and how containers differ from VMs in isolation and cost.`},
obj:["Explain how namespaces (PID, mount, network, UTS, IPC, user) limit what a process sees","Explain how cgroups limit CPU, memory, I/O and PIDs, and what throttling and OOM kills look like","Describe layered images and overlay file systems, and compare containers with virtual machines"],
pit:["Calling a container a lightweight VM: it shares the host's kernel, so a kernel exploit can escape it; VMs have their own kernel behind a hypervisor.","Forgetting your app is PID 1 inside the container: it must handle SIGTERM and reap zombie children (or use an init like tini).","Setting a memory limit and being surprised by sudden kills: exceeding a cgroup memory limit invokes the OOM killer inside the container.","Writing important data to the container's writable layer: it disappears with the container; use volumes."],
mcq:[["Which kernel feature makes a container's <code>ps</code> show only its own processes?",["The cgroup PID limit","The PID namespace","The seccomp filter"],1,"A PID namespace gives the container its own process-number space where its first process is PID 1. cgroups limit resources; seccomp filters system calls."],
 ["A container with a 512 MB memory limit tries to use 600 MB. What usually happens?",["Its allocation fails with an error, and the program goes on","The kernel's OOM killer kills a process inside it","The host lends it memory that other containers don't need"],1,"Memory is a hard cgroup limit. malloc() usually still succeeds, but when the group really uses too much and can't reclaim enough, the OOM killer picks a process inside it (Kubernetes reports OOMKilled, exit code 137). CPU limits behave differently: they throttle rather than kill."],
 ["Why do ten containers from the same base image take much less disk than ten copies of the image?",["Each container loads the image into memory instead of onto the disk","They share its read-only layers and each add only a thin writable one","Each container copies only the files that its program really needs"],1,"overlayfs stacks the shared read-only layers and a per-container upper layer. Changing a file copies it up into that layer (copy-on-write); everything else is shared."],
 {k:"out",q:"Inside a PID namespace processes get their own numbers. What does this print?",code:R`host_pids = [48213, 48230, 48231]      # processes started in the container
inside = {hp: i + 1 for i, hp in enumerate(host_pids)}
print(inside[48213], inside[48231], sorted(inside.values()))`,a:"1 3 [1, 2, 3]",why:"The first process in the namespace is PID 1 inside, while the host still knows it as 48213. Each process has a number in every namespace it's visible from; the container only sees its own small numbers."},
 {k:"out",q:"A container may use 50 ms of CPU per 100 ms period (cgroup quota). What does this print?",code:R`quota, period = 50_000, 100_000              # microseconds
wanted = [30_000, 80_000, 50_000, 120_000]    # CPU wanted in each period
throttled = sum(1 for w in wanted if w > quota)
granted = [min(w, quota) for w in wanted]
print(throttled, sum(granted) / (len(wanted) * period))`,a:"2 0.45",why:"Two periods wanted more than the quota and were throttled (the container is paused until the next period). It received 180 ms out of 400 ms: 45% of one CPU, below its 50% limit because it didn't always need it."},
 {k:"val",q:"Three images share layers (identical layers are stored once). How many MB does <code>unique</code> report?",code:R`images = {"api": ["base", "python", "api"], "worker": ["base", "python", "jobs"],
          "web": ["base", "nginx"]}
size = {"base": 80, "python": 200, "api": 30, "jobs": 20, "nginx": 50}
unique = sum(size[l] for l in {l for ls in images.values() for l in ls})`,a:"380",ev:"unique",why:"Each distinct layer counts once: 80 + 200 + 30 + 20 + 50 = 380 MB, against 660 MB if every image stored its own copy. That's also why putting rarely-changing steps early in a Dockerfile keeps builds fast and pulls small."},
 {k:"pick",q:"This container takes 30 seconds to stop and is then killed. Which line is the problem?",code:R`FROM python:3.12-slim
COPY app.py /app.py
CMD sh -c "python /app.py; echo stopped"`,o:["line 1","line 2","line 3"],a:2,why:"Here <code>sh</code> is PID 1, because it has to wait for the <code>echo</code>. It doesn't pass SIGTERM on to Python, so the app never hears the stop request and is killed after the grace period. With <code>CMD [\"python\", \"/app.py\"]</code>, Python itself is PID 1 and gets the signal. The app still has to handle it."}],
sum:`<p>A <b>container</b> is a normal process that the kernel isolates. <b>Namespaces</b> limit what it can see: PID (own process tree, it is PID 1), mount (own file system view), network (own interfaces, IPs and ports), UTS (hostname), IPC, user (root inside mapped to an unprivileged user outside), cgroup and time. <b>cgroups</b> limit what it can use: CPU (quota per period, causing throttling), memory (hard limit, OOM kill), I/O and number of PIDs. Capabilities, seccomp and AppArmor/SELinux shrink what it may do.</p><p>Images are stacks of read-only <b>layers</b> combined by an overlay file system with a thin writable layer per container; layers are shared on disk and cached in builds. Because containers share the host <b>kernel</b>, they start in milliseconds and cost little, but isolate less strongly than <b>virtual machines</b>, which run their own kernels under a hypervisor (sandboxes like gVisor and Firecracker sit in between).</p>`,
gl:[["container","A process isolated with namespaces and limited with cgroups, sharing the host kernel."],["namespace","A kernel feature giving a process its own view of one resource (PIDs, mounts, network…)."],["cgroup","Control group: a kernel mechanism that limits and accounts resource use for a group of processes."],["CPU throttling","Pausing a cgroup that has used its CPU quota until the next period."],["OOM kill","The kernel killing a process because memory (or a cgroup's limit) is exhausted."],["image layer","A read-only file-system diff; images are stacks of layers."],["overlay file system","Combines read-only lower layers and a writable upper layer into one view."],["virtual machine","A full guest OS with its own kernel, run by a hypervisor."]],
q:[{q:"How would you build a minimal container by hand on Linux?",a:`<p>Prepare a root file system (an extracted image). Create the child with <code>clone()</code> using new PID, mount, UTS, IPC, network and user namespaces (<code>unshare</code> does this from the shell). Inside, set a hostname, <code>pivot_root</code>/<code>chroot</code> into the root file system, mount <code>/proc</code>, then exec the program. Put the process in a cgroup (write its PID to <code>cgroup.procs</code> and set <code>memory.max</code>, <code>cpu.max</code>). Add a veth pair for networking, drop capabilities and apply a seccomp profile. That's essentially what runc does.</p>`}],
exr:"xf16",
vbest:{y:"8fi7uSYlOdc",t:"Containers From Scratch • Liz Rice • GOTO 2018",c:"GOTO Conferences",m:"42:54"},
vmore:[["Container Security • Liz Rice & Eoin Woods • GOTO 2020 (video)","https://www.youtube.com/watch?v=iXz4i2EbB4M","what namespaces and cgroups do and don't protect against"],["Cgroups, namespaces, and beyond: what are containers made from? (Docker, video)","https://www.youtube.com/watch?v=sK5i-N34im8","Jérôme Petazzoni's classic deep dive"]]});
}
