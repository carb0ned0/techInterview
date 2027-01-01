// ==== os.concurrency ====
MORE({id:"os.concurrency",
wk:{t:"900 clicks at eight o'clock: more threads, or a second core?",
h:`<p>At eight o'clock, a school opens the sign-up for its courses, and 900 pupils click at the same moment. For each click, the server computes for 10 milliseconds (ms). Then it waits 40 ms for the database, and the answer is ready. (The numbers are invented.) How long does the last pupil wait? And what helps more: more threads, or a second core?</p>`,
steps:[
["1. The obvious way: one click after the other", `<p>One thread takes a click, computes, waits for the database, answers, and takes the next click. That's 50 ms for each, so the last of the 900 pupils waits 900 × 50 ms = <b>45 seconds</b>. By then many have clicked again, and the queue gets even longer.</p>
<p>What does the core do all this time? It computes for 10 ms, and then it has nothing to do for 40. It's idle 80% of the time, while hundreds of clicks are waiting.</p>`],
["2. Two questions, two numbers", `<ul><li><b>How many clicks can be in progress at once?</b> A thread stays with its click until the answer is there, also during the wait. So this is the number of threads. It's about concurrency.</li>
<li><b>How many clicks can compute at the same instant?</b> This is the number of cores. It's about parallelism.</li></ul>
<p>A click can start as soon as a thread <b>and</b> a core are free. So carry one thing along for each thread and for each core: when is it free again? A core is free after the 10 ms of computing. A thread is free only when the answer is there, after 50.</p>`],
["3. Trace it: five threads, one core", `<p>For each click, the table shows when it starts, when it begins to wait, and when it's done. All times are in ms.</p>
<table class="trace"><tr><th>click</th><th>thread</th><th>starts</th><th>waits</th><th>done</th></tr>
<tr><td>1</td><td>1</td><td>0</td><td>10</td><td>50</td></tr>
<tr><td>2</td><td>2</td><td>10</td><td>20</td><td>60</td></tr>
<tr><td>3</td><td>3</td><td>20</td><td>30</td><td>70</td></tr>
<tr><td>4</td><td>4</td><td>30</td><td>40</td><td>80</td></tr>
<tr><td>5</td><td>5</td><td>40</td><td>50</td><td>90</td></tr>
<tr><td>6</td><td>1</td><td>50</td><td>60</td><td>100</td></tr>
<tr><td>…</td><td>…</td><td>…</td><td>…</td><td>…</td></tr>
<tr><td>900</td><td>5</td><td>8990</td><td>9000</td><td>9040</td></tr></table>
<p>Compare "waits" with "starts" one row further down: it's the same number. As soon as one click waits, the core begins with the next, so there is no gap any more. At 50 ms, thread 1 has its answer and brings click 6, just in time. So it goes on, and the last answer is there after <b>9 seconds</b> instead of 45. It's the same core as before, and it computes no faster. It only stopped standing around.</p>`],
["4. The code", `<pre><code class="py">import heapq

def last_answer(clicks, threads, cores, work=10, wait=40):
    thread_free = [0] * threads   # when is each one free?
    core_free = [0] * cores
    answer = 0                    # no clicks, nothing to wait for
    for _ in range(clicks):
        start = max(heapq.heappop(thread_free),
                    heapq.heappop(core_free))
        answer = start + work + wait
        heapq.heappush(core_free, start + work)
        heapq.heappush(thread_free, answer)
    return answer

last_answer(900, threads=5, cores=1)  # -&gt; 9040</code></pre>
<p><code>heappop</code> takes out the smallest number: the thread, or the core, that is free first. Look at the two lines with <code>heappush</code>. The core comes back after <code>work</code>, the thread only after <code>work + wait</code>. That difference is the whole reason why one core can serve several threads.</p>`],
["5. More threads, or a second core?", `<p>The same program with other numbers. The table shows the seconds until the last answer.</p>
<table class="trace"><tr><th>threads</th><th>1 core</th><th>2 cores</th></tr>
<tr><td>1</td><td>45.0</td><td>45.0</td></tr>
<tr><td>2</td><td>22.5</td><td>22.5</td></tr>
<tr><td>5</td><td>9.0</td><td>9.0</td></tr>
<tr><td>10</td><td>9.0</td><td>4.5</td></tr>
<tr><td>20</td><td>9.0</td><td>4.5</td></tr></table>
<p>With five threads or fewer, a second core hardly changes anything: except at the very beginning, no thread stands in line for the first one. With one core, a sixth thread changes nothing: the core has no gap left to fill. So <b>more threads help while a core has gaps, and more cores help while threads stand in line for one</b>. Five threads and one core are just in balance. To be faster than that, you need more of both.</p>
<p>How many threads fill the gaps? For each core, (computing + waiting) ÷ computing, here 50 ÷ 10 = 5. Many servers keep a group of threads ready, a <b>thread pool</b>, and interviewers like to ask how big it should be. This is a good first answer. Then you measure.</p>`],
["6. Threads, an event loop or processes?", `<ul><li><b>To have more in progress</b>, take more threads or an event loop. The loop needs only one thread for all 900 clicks. On one core it is done after 9 seconds as well, because it can overlap the waiting, but not the computing.</li>
<li><b>To compute more at the same instant</b>, you need cores, and something that uses them. In Java and C++, threads do that, and in Go, goroutines. In standard Python, only one thread at a time runs Python code (the GIL), so to use a second core you normally start a second process.</li></ul>`],
["7. Cost, and the cases to test", `<p>Four more threads cost a little memory, and they turned 45 seconds into 9. A second core costs money, and with a single thread it would have changed nothing. So look for the gaps first.</p>
<p>Some things stay. However many threads and cores you have, a click takes at least its 50 ms. And the queue can move: with ten threads and two cores, eight questions are at the database nearly all the time. If it can only handle five at once, the clicks now wait there.</p>
<p>Test the two ends. With <code>wait=0</code>, five threads are as slow as one: 9 seconds. With <code>work=0</code>, a second core changes nothing. Then test fewer clicks than threads, and no clicks at all: the threads that are left over must do no harm.</p>`]]},
faq:[
["Is \"asynchronous\" the same as \"concurrent\"?", `<p>No. <b>Asynchronous</b> describes one call: you start it, you go on, and the result comes later. <b>Concurrent</b> describes the whole program: several tasks are in progress. Asynchronous calls are one way to get there, and several threads with ordinary, blocking calls are another. If you start one asynchronous call and then do nothing until its result is there, nothing overlaps.</p>`],
["My computer has eight cores. Does my program use all of them?", `<p>Not by itself. The operating system spreads <b>threads</b> over the cores, but it can't split the work inside a thread. A program with one thread computes on one core at a time, however many you have. Somebody has to divide the work: you, with threads or processes, or a library that does it for you. Many libraries for matrices and images do.</p>`],
["Can something be parallel without being concurrent?", `<p>Yes, inside a single task. A core can often add eight pairs of numbers with a single instruction, and a graphics card works on thousands of pairs at once. That's <b>data parallelism</b>: many calculations at the same instant, but only one task. When this lesson says that one core is never parallel, it speaks of separate tasks. And separate tasks that run at the same instant also overlap in time, so there you have both.</p>`],
["What is \"the serial part\" in a real program?", `<p>Everything that only one core can do while the others have to wait for it: reading the list of jobs, putting the results together at the end, and every line under a lock that they all need. You can see it when you measure. Say a program takes 100 seconds on one core, and still 12 on 64 cores. With Amdahl's law, that means about 10.6 seconds of serial work. So make that part shorter before you pay for more cores.</p>`],
["Why not just start 10,000 threads?", `<p>Because each one costs something, even if it only waits. It has a stack of its own, and the operating system has to manage it and switch to it. It doesn't add any computing power either: with eight cores, at most eight of them run at the same instant, and the others wait. An event loop keeps only a small record for each connection that waits. Goroutines in Go and virtual threads in Java do something similar behind the scenes, while your code looks like normal threads.</p>`]],
myth:[
["With async, each request gets its answer sooner", `Async doesn't make the network or the database hurry. What changes is how many requests can wait at the same time. So on a busy server, a request stands in the queue for less time. But once it's being worked on, it gets faster only if it makes several calls that can overlap.`],
["Switching between threads costs nothing", `At every switch, the core saves the working values of one thread (its registers) and loads those of the next. After that, its caches are often still full of the old thread's data, so the new one starts slowly. With a few threads you won't notice. But if far more threads compute than there are cores, the program gets a little slower, not faster.`],
["Amdahl's law tells me how fast my program will be", `It tells you the best case. The law leaves out what the cores cost each other: handing out the work, waiting for locks, sharing the memory. So real times are usually worse, and at some point one more core can even make a program slower.`],
["Parallel code gives the same result, only sooner", `Not by itself. The parts can finish in a different order each time. If they change shared data without a lock, it can end up wrong. Even a simple sum of decimal numbers can differ in its last digits, because the computer rounds after every addition and now adds in another order.`]]});
// ==== os.race ====
MORE({id:"os.race",
wk:{t:"Two players finish at once, and the record goes down",
h:`<p>A game keeps its record in one variable, and it stands at 50 points. Each result is saved by a thread of its own. Ana has 90 points and Ben has 70, and both finish at the same moment. Afterwards, the record must be 90. How can it end up at 70? And how do you prevent that?</p>`,
steps:[
["1. The obvious way: look, then write", `<pre><code class="py">best = 50

def save(points):
    global best
    if points &gt; best:   # look
        best = points   # write

save(90)
save(70)
best  # -&gt; 90</code></pre>
<p>One after the other, that's right, and the other way round as well. Each line is right, too. But it takes two steps, and the operating system may stop a thread between them and let another one run.</p>`],
["2. Trace the unlucky order", `<table class="trace"><tr><th>step</th><th>Ana: 90</th><th>Ben: 70</th><th>best</th></tr>
<tr><td>1</td><td>looks: 50</td><td></td><td>50</td></tr>
<tr><td>2</td><td></td><td>looks: 50</td><td>50</td></tr>
<tr><td>3</td><td>writes 90</td><td></td><td>90</td></tr>
<tr><td>4</td><td></td><td>writes 70</td><td>70</td></tr></table>
<p>When Ben's thread looked, the record was 50, and 70 is more than that. When it wrote, the record was 90, but nobody told it to look again. So the record has gone <b>down</b>, Ana's 90 is lost, and no error appears. This is a race condition: the result depends on who comes when.</p>
<p>Two steps of Ana's and two of Ben's can be mixed in 6 ways. In 4 of them, the record is right. In a real program, the threads almost never meet exactly here, so a test will hardly ever show it.</p>`],
["3. What belongs together?", `<p>"70 is more than the record" is true only until somebody else writes. So the look and the write must be <b>one piece</b>. These two lines are the critical section. Here are two ways to protect it:</p>
<ul><li><b>Keep the others out.</b> While one thread looks and writes, nobody else may do the same. That's a lock.</li>
<li><b>Let everybody in, but check at the end.</b> At the moment of writing, ask: is the record still what I have seen? If not, start again. That's compare-and-swap.</li></ul>`],
["4. First repair: a lock", `<pre><code class="py">from threading import Lock, Thread

best = 50
lock = Lock()               # one lock for all threads

def save(points):
    global best
    with lock:
        if points &gt; best:   # look
            best = points   # write

team = [Thread(target=save, args=(p,))
        for p in (90, 70)]
for t in team:
    t.start()
for t in team:
    t.join()
best  # -&gt; 90</code></pre>
<p>If Ben's thread comes first, it writes 70, and Ana's thread then writes 90. If it comes second, it waits at <code>with lock</code> until Ana's thread has looked <b>and</b> written. Then it sees 90, and writes nothing.</p>
<p>A lock around the write alone would change nothing. Look at the trace: the two writes came neatly one after the other, and it still went wrong.</p>`],
["5. Second repair: write only if nothing has changed", `<p>Most processors have an instruction for this, compare-and-swap (CAS). <code>cas(50, 70)</code> means: "if the record is still 50, make it 70". It checks and writes in one step, nobody can come in between, and it says whether it worked.</p>
<table class="trace"><tr><th>step</th><th>who</th><th>does</th><th>result</th><th>best</th></tr>
<tr><td>1</td><td>Ana</td><td>looks</td><td>50</td><td>50</td></tr>
<tr><td>2</td><td>Ben</td><td>looks</td><td>50</td><td>50</td></tr>
<tr><td>3</td><td>Ana</td><td>cas(50, 90)</td><td>True</td><td>90</td></tr>
<tr><td>4</td><td>Ben</td><td>cas(50, 70)</td><td>False</td><td>90</td></tr>
<tr><td>5</td><td>Ben</td><td>looks</td><td>90</td><td>90</td></tr></table>
<p>It's the same unlucky order as before. But in step 4, Ben's thread hears that it is too late. It looks again, and 70 isn't more than 90, so it's done. Nobody had to wait.</p>`],
["6. The code for it", `<pre><code class="py">from threading import Lock, Thread

class Record:
    def __init__(self, value):
        self.value = value
        self._one = Lock()

    def cas(self, seen, new):
        with self._one:         # stands in for the CPU
            if self.value != seen:
                return False
            self.value = new
            return True

def save(record, points):
    seen = record.value
    while points &gt; seen:
        if record.cas(seen, points):
            return
        seen = record.value     # too late: look again

def play(results):
    record = Record(50)
    team = [Thread(target=save, args=(record, p))
            for p in results]
    for t in team:
        t.start()
    for t in team:
        t.join()
    return record.value

play(range(1, 101))  # -&gt; 100</code></pre>
<p>Python has no CAS for ordinary variables, so here a tiny lock plays the part of the processor. In Java, you'd use <code>compareAndSet</code> of an <code>AtomicInteger</code>.</p>`],
["7. Cost, and the cases to test", `<p><b>Lock:</b> easier to get right, and it can protect many variables at once. The price: the others wait. <b>CAS:</b> nobody waits, but it protects only one value. A failed try costs another round, and it only fails if somebody else has written in between. Start with the lock.</p>
<p>Test the same points as the record, and fewer. Then let a hundred threads save at once and compare with <code>max(results)</code>. To see the bug, take the lock out of step 4 and put <code>time.sleep(0.01)</code> between the look and the write: now it often goes wrong.</p>
<p>If the game runs on several servers, neither repair helps, because each server has its own memory. Then the database must look and write in one step: <code>UPDATE games SET best = 70 WHERE id = 1 AND best &lt; 70</code>.</p>`]]},
faq:[
["Is a data race the same as a race condition?", `<p>No. A <b>data race</b> is about memory: two threads use the same place at the same time, at least one of them writes, and nothing makes them take turns. In C and C++, anything may happen then. A <b>race condition</b> is about the result: it depends on who comes first. You can have the second without the first. Say a program calls <code>is_free(seat)</code> and then <code>book(seat)</code>, and each of them takes the lock. Then there is no data race. But between the two calls somebody else can book, and the seat is sold twice.</p>`],
["How do I find a race when all my tests pass?", `<p>Make the gap wider: put a short sleep between the look and the write, start many threads, and compare the result with the right one. There are tools as well. <code>go test -race</code> for Go and ThreadSanitizer for C and C++ watch the memory while the program runs. They report unprotected access even if the result was right this time, but only in code that really ran. And read the code with one question at every line: what if another thread runs right here?</p>`],
["One thread writes, the others only read. Do I need a lock?", `<p>Often, yes. If the writer changes two things that belong together, a reader can come in between and see one new and one old. And in C, C++ or Java, a reader may go on seeing the old value, even for ever: the compiler may keep a copy in a register and never look into the memory again. A lock prevents both. For a single number, an atomic variable is enough. If nobody ever writes, you need nothing.</p>`],
["What if a thread fails while it holds the lock?", `<p><code>with lock:</code> gives the lock back, even when an error is raised. If you call <code>lock.acquire()</code> yourself, you need <code>finally: lock.release()</code>, or everybody else who wants the lock waits for ever. But a free lock doesn't mean that all is well: the data may be half changed. Say a player changes teams: the name is gone from one list, and isn't in the other yet. So do everything that can fail before the first change, or undo the change before you let go.</p>`],
["Isn't a lock slow?", `<p>On a normal computer, taking a free lock costs far less than a millionth of a second. What takes time is waiting for a lock that somebody else holds. That depends on how long each thread keeps it, and on how many want it. So don't leave out a lock that you need. Make the locked part short instead. If the threads still stand in line, split the data and give each part a lock of its own.</p>`]],
myth:[
["With only one core, there are no race conditions", `One core is enough. The operating system can stop a thread between its look and its write, and let another one run. Then both have seen the same old value. The threads don't have to run at the same instant. Their steps only have to mix.`],
["It goes wrong once in a million times, so it can wait", `A server with 1,000 requests a second reaches a million in about 17 minutes, so "once in a million" is three or four times an hour. And it happens most when most people are there, because then more threads overlap.`],
["Atomic means very fast", `It means that nobody can see it half done: the others see the state before it or after it, and nothing in between. A step under a lock may take a whole second, and it's still atomic for everybody who uses the same lock. But two atomic steps in a row aren't atomic together.`],
["Lock-free code is always faster than a lock", `Often it isn't when many threads write to the same place. Then many of their compare-and-swaps fail and have to be repeated, and the cores are busy with that. What lock-free code promises is something else: a thread that gets stuck can't hold up the others.`]]});
// ==== os.stackheap ====
MORE({id:"os.stackheap",
wk:{t:"The winner is called 729: a name that didn't survive the return",
h:`<p>A program for a quiz show works out the name of the winner and shows it at the end: Ana. In the test, all is well. Then somebody puts in a line that adds up the points. Suddenly the screen says that the winner is called <b>729</b>. Nobody has touched the name. What has happened?</p>
<p>In C, this can really happen. To see how, take a tiny memory with 12 cells, numbered from 0 to 11.</p>`,
steps:[
["1. The obvious way: keep the name where it was made", `<p>The function <code>winner()</code> needs three cells for the name. It gets them on the <b>stack</b>. One number, the stack pointer, says where the used part begins. At first it is 12, so nothing is in use. A call moves it down by as many cells as the function needs, and the return moves it up again. That's one small step, for three cells or for three thousand.</p>
<p>At the end, <code>winner()</code> returns the address of the name: "it begins at cell 9". Later, the program shows what it finds there. That sounds right.</p>`],
["2. Trace it", `<table class="trace"><tr><th>what happens</th><th>pointer</th><th>cells 9 to 11</th></tr>
<tr><td>start</td><td>12</td><td>. . .</td></tr>
<tr><td>winner() runs</td><td>9</td><td>A n a</td></tr>
<tr><td>it returns 9</td><td>12</td><td>A n a</td></tr>
<tr><td>add_up() runs</td><td>9</td><td>7 2 9</td></tr>
<tr><td>it returns 18</td><td>12</td><td>7 2 9</td></tr></table>
<p>Look at the third row. The return has moved the pointer, but it has wiped nothing. Whoever reads at address 9 now still gets "Ana". That's why the test went well.</p>
<p>Then the new line calls <code>add_up()</code>. It gets the same three cells, because they are free, and writes the points into them: 7, 2 and 9. Now the program reads at address 9 and shows <b>729</b>.</p>`],
["3. How long must it live?", `<p>The address was right all the time. But the cells belonged to <code>winner()</code> only while it was running. That's the deal with the stack: very quick, and over with the return.</p>
<p>So ask one question about every piece of data: <b>must it live longer than the call that makes it?</b> If not, the stack is the right place, unless the data is huge. If it must, like our name, it needs cells that this return doesn't give back.</p>`],
["4. Room that stays: the heap", `<p>For this, a program has a second area, the <b>heap</b>. In our memory it begins at cell 0. A function asks for cells there and gets an address. These cells stay taken until somebody gives them back, whatever is called in the meantime. Let's store the name in both ways, and then run another function:</p>
<table class="trace"><tr><th>line</th><th>0 to 2</th><th>9 to 11</th></tr>
<tr><td>on_stack("Ana")</td><td>. . .</td><td>A n a</td></tr>
<tr><td>on_heap("Ana")</td><td>A n a</td><td>A n a</td></tr>
<tr><td>on_stack("729")</td><td>A n a</td><td>7 2 9</td></tr></table>
<p>The other function has written over the name on the stack. The name on the heap is still there.</p>`],
["5. The code", `<pre><code class="py">cells = ["."] * 12
pointer = 12                  # the stack starts at the end
top = 0                       # the heap starts at the front

def on_stack(text):
    global pointer
    pointer -= len(text)      # the call: make room
    address = pointer
    cells[address:address + len(text)] = text
    pointer += len(text)      # the return: give it back
    return address

def on_heap(text):
    global top
    address = top
    top += len(text)          # taken, and it stays taken
    cells[address:top] = text
    return address

def read(address):
    return "".join(cells[address:address + 3])

bad, good = on_stack("Ana"), on_heap("Ana")
on_stack("729")               # another function runs
read(bad), read(good)  # -&gt; ('729', 'Ana')</code></pre>
<p>Compare the two functions. <code>on_stack</code> moves its number down and up again, so the next call gets the same cells. <code>on_heap</code> only moves its number up, so nobody gets these cells a second time.</p>`],
["6. The price of the heap", `<p>If no return gives the cells back, somebody else has to. Our program doesn't. Say the show has many rounds, and each winner has a name with three letters:</p>
<table class="trace"><tr><th>round</th><th>heap uses</th><th>left for calls</th></tr>
<tr><td>1</td><td>3</td><td>9</td></tr>
<tr><td>2</td><td>6</td><td>6</td></tr>
<tr><td>3</td><td>9</td><td>3</td></tr>
<tr><td>4</td><td>12</td><td>0</td></tr></table>
<p>After round 4 the memory is full, although only the last name is still needed. That's a <b>memory leak</b>. On the stack, the same three cells would do for all rounds.</p>
<p>And our heap is only so quick because it never takes anything back. When cells are given back in any order, there are holes between the others. The heap has to remember them, and look for one that fits. That's one reason why it is slower than the stack.</p>`],
["7. Real languages, and the cases to test", `<ul><li><b>C</b> normally compiles it, at most with a warning. After that, C promises nothing: you may get the right name, other data or a crash.</li>
<li><b>Rust</b> doesn't compile it, as long as you use its normal references.</li>
<li><b>Go</b> sees that the name must live longer than the call, and puts it on the heap by itself.</li>
<li><b>Python</b> keeps every object on the heap, so <code>return name</code> is always safe.</li></ul>
<p>In C there is a second repair, without the heap: the caller makes room among its own cells and tells <code>winner()</code> where to write. The caller is still running when it uses the name, so these cells are still its own.</p>
<p>To find such a mistake, call another function between the return and the use. Without that, it can stay hidden. Then run thousands of rounds and watch the memory. And try a name that is longer than expected: in C, it can write over whatever lies next to its cells.</p>`]]},
faq:[
["Is this heap the same as the heap in algorithms?", `<p>No, they only share the name. The heap in algorithms is a tree that keeps its smallest (or largest) item on top. The heap in memory is a large area from which a program takes pieces of any size and gives them back in any order. Nothing in it is sorted. With the stack it's different. The call stack really is a stack: the function that was called last returns first.</p>`],
["Why is the stack so small, if memory is cheap?", `<p>Every thread needs a stack of its own, in one piece, and the place for it is set aside when the thread starts. With 8 MB each, as is usual on Linux, a thousand threads set aside 8 GB of addresses, even if they use only a little of it. The limit is also useful: a function that calls itself for ever soon hits it, instead of filling the whole memory first. Normal programs stay far below it. You can raise it, on Linux with <code>ulimit -s</code>. But data that grows with the input belongs on the heap.</p>`],
["What does \"segmentation fault\" mean?", `<p>The program has used an address that it has no right to use. The processor notices this, and the operating system ends the program. In C, a stack overflow usually ends like this: next to the stack lies an area that nobody may touch, so going too far shows at once. The mistake in the worked example can be worse. The old cells still belong to the program, so often nothing stops it, and it goes on with wrong data.</p>`],
["I deleted a lot of data, but my program still uses as much memory. Why?", `<p>In Python or Java, first check that it's really gone: as long as another name or list still refers to it, nothing is freed. If it is gone, the memory goes back to the <b>allocator</b>, the part that hands out pieces of the heap. It usually returns memory to the operating system only in large blocks, and one small object that is still in use can hold a whole block. The rest of that block isn't lost: your next objects go there. It's a leak only if the memory keeps growing while you do the same thing again and again.</p>`],
["Where do global variables live?", `<p>In C, in neither of the two. They have a fixed place of their own, from the start of the program to its end. The code of the program has such a place, too. Stack and heap are the parts that grow and shrink while it runs. In Python, a global variable is an entry in the dict of its module. That dict lies on the heap, and so does the object that the entry refers to.</p>`]],
myth:[
["The size decides whether data goes on the stack or on the heap", `What counts first is how long the data must live. Even one small counter usually goes on the heap if others must go on changing it after the return. And in Java, a number that belongs to an object lies inside that object, on the heap. Size is only the second reason: a huge array doesn't fit on the small stack, and a list that grows needs room that can grow.`],
["A million recursive calls need a very big stack", `Only the calls that are open at the same moment take room. A plain <code>fib(30)</code> makes 2.7 million calls, but never more than 30 of them are open. It can be the other way round, too: a recursion along a linked list with 100,000 nodes makes only 100,000 calls, but at the end all of them are open.`],
["Leaked memory is lost until you restart the computer", `Only until the program ends. Then the operating system takes back all of its memory, whether the program has freed it or not. So in a script that runs for a second, a leak hardly matters. In a server that runs for months, it can end in a crash.`],
["Freeing the same memory twice does no harm", `After the first time, the heap may have given these cells to somebody else. The second time takes them away from the new owner, and then two parts of the program may write to the same place. Attackers use this. Some allocators notice it and stop the program, but not every time.`]]});
// ==== os.fs ====
MORE({id:"os.fs",
wk:{t:"Rename a folder with 40,000 pictures: how much has to change?",
h:`<p>The folder <code>/photos/2025</code> holds 40,000 pictures. You rename it to <code>/photos/summer</code>, and it's done at once. But every picture has a new path now. So how does the disk keep the names of its files?</p>`,
steps:[
["1. The obvious way: one long list of paths", `<p>Write down the full path of each file, and next to it, where its data lies:</p>
<pre><code>/photos/2025/0.jpg   from block 5200
/photos/2025/1.jpg   from block 6100
/photos/2025/2.jpg   from block 7000</code></pre>
<p>To open a file, look up its path. One look-up, and you're there. But now rename the folder. Its old name is a part of 40,000 paths, so 40,000 lines have to change. And if the power fails halfway, half of the pictures are in one folder and half in another.</p>`],
["2. A short list for each folder", `<p>So don't store paths. Give each file and each folder a number, the number of its <b>inode</b>. And let each folder keep a list of its own: names on the left, inode numbers on the right. Nothing else has to know these names.</p>
<p>To find a file, take one name of the path after the other. You carry along a single number: the inode where you are now. You begin at the top, in the root folder. Its number must be known from the start, or nobody could find the way in. In ext4, a common file system on Linux, it's 2.</p>`],
["3. Trace it: find /photos/2025/7.jpg", `<table class="trace"><tr><th>folder</th><th>look for</th><th>leads to</th></tr>
<tr><td>2</td><td>photos</td><td>11</td></tr>
<tr><td>11</td><td>2025</td><td>12</td></tr>
<tr><td>12</td><td>7.jpg</td><td>107</td></tr></table>
<p>That's one look-up for each name in the path. Inode 107 belongs to the picture, and it says in which blocks the data lies.</p>`],
["4. Now rename the folder", `<p>Where is the name "2025" written down? In one place only: the list of folder 11. So change this one entry to "summer", and leave the number 12 as it is. Then look for the same picture again:</p>
<table class="trace"><tr><th>folder</th><th>look for</th><th>leads to</th></tr>
<tr><td>2</td><td>photos</td><td>11</td></tr>
<tr><td>11</td><td>summer</td><td>12</td></tr>
<tr><td>12</td><td>7.jpg</td><td>107</td></tr></table>
<p>It's the same inode as before, 107. No picture has moved. Even the list with the 40,000 names, in folder 12, wasn't touched.</p>`],
["5. The code", `<pre><code class="py">folders = {
    2: {"photos": 11},          # 2 is the root
    11: {"2025": 12},
    12: {f"{i}.jpg": 100 + i for i in range(40_000)},
}

def find(path):
    number = 2
    for name in path.split("/"):
        if name:                # nothing stands before the first /
            number = folders[number][name]
    return number

def rename(path, new):
    parent, old = path.rsplit("/", 1)
    names = folders[find(parent)]
    names[new] = names.pop(old)

before = find("/photos/2025/7.jpg")
rename("/photos/2025", "summer")
before, find("/photos/summer/7.jpg")  # -&gt; (107, 107)</code></pre>
<p>On a real disk, an inode number leads to the inode first, and the inode to the blocks in which the list is stored. The code takes a short cut and goes straight from the number to the list.</p>`],
["6. What does it cost?", `<p>How many entries does each task touch?</p>
<table class="trace"><tr><th>task</th><th>one list</th><th>folders</th></tr>
<tr><td>find a picture</td><td>1</td><td>3</td></tr>
<tr><td>rename a picture</td><td>1</td><td>3</td></tr>
<tr><td>rename its folder</td><td>40,000</td><td>2</td></tr></table>
<p>With folders, the way to each file is longer: one look-up for each name in the path. But the system keeps recently used lists in memory, so it seldom has to ask the disk. In return, renaming a folder costs the same for ten files and for ten million.</p>
<p>The other way exists, too. In many object stores in the cloud, a file has no folder, only a long name with slashes in it. There, "renaming a folder" means copying every file to a new name and deleting the old one.</p>`],
["7. The cases to test", `<ul><li><b>A folder at the top:</b> <code>rename("/photos", "pictures")</code>. The path of its parent is empty, so <code>find("")</code> must give the root, 2.</li>
<li><b>A name that isn't there:</b> <code>/photos/2024/7.jpg</code>. The search ends in folder 11: "No such file or directory".</li>
<li><b>A file in the middle of the path:</b> <code>/photos/2025/7.jpg/x</code>. Inode 107 isn't a folder: "Not a directory".</li>
<li><b>The new name is taken.</b> Our code would silently lose the folder that had this name. Linux refuses if that folder isn't empty.</li>
<li><b>Another disk.</b> An inode number counts only inside its own file system. So you can't move a file to a USB stick by changing a list. The data has to be copied.</li></ul>`]]},
faq:[
["What is the difference between flush, fsync and sync?", `<p>They push your data to different places. What you write in Python first lies in a buffer inside your program. <code>f.flush()</code> hands it to the operating system. Now other programs can read it, but it's still in memory, in the page cache. <code>os.fsync(f.fileno())</code> waits until the data of this file is on the drive. On Linux and macOS, <code>os.sync()</code> asks for the same, for all files. So flush first and fsync second, or the last lines are still in your program when the power fails.</p>`],
["My file is read-only. Why can somebody else delete it?", `<p>Because deleting doesn't change what is in the file. It takes a name out of the folder's list. So on Linux and macOS, what counts is the right to write in the <b>folder</b>. Read-only protects the contents, and not the name. It works the other way round, too: you may be allowed to change a file, but not to delete it. Shared folders such as <code>/tmp</code> have an extra rule, the sticky bit: there, normal users can't delete the files of other people.</p>`],
["The system says \"no space left\", but gigabytes are free. Why?", `<p>Perhaps there are no inodes left. Every file needs one, however small it is, and ext4 fixes their number when the disk is formatted. Millions of tiny files can use them all up while most blocks are still free. <code>df -h</code> shows the space, and <code>df -i</code> shows the inodes. Delete files that nobody needs, or pack many small ones into one big file. Some other file systems, such as XFS, make new inodes when they need them.</p>`],
["Why does a file with 10 letters take 4 KB on the disk?", `<p>Because the space is given out in whole blocks, and a block usually has 4 KB. The rest of the block stays empty, because the next file begins with a new one. That's the difference between "size" and "size on disk". With one film, you'll never notice. But a million files with 10 bytes each contain only 10 MB and take about 4 GB. Some file systems can store very small files without a block of their own.</p>`],
["Why should I \"eject\" a USB stick before I pull it out?", `<p>Because "copied" can mean "copied into memory". The system may write to the stick a little later. If you pull it out too early, a file can be missing or half written, and even the lists of names can be damaged. Ejecting writes everything that is still waiting, and then the system stops using the stick. Some systems write to sticks straight away, to make this mistake less likely. But a copy may still be running, so eject it anyway.</p>`]],
myth:[
["A file system with a journal doesn't lose data in a crash", `The journal protects the structure: after a crash, names, inodes and free blocks fit together again. What was only in the page cache is lost all the same. And in the normal setting of ext4, the journal doesn't hold the contents of your files. If you need them to be safe, call <code>fsync</code>.`],
["If I rename photo.jpg to photo.png, it becomes a PNG", `The data stays exactly as it was. The ending is only a part of the name, a hint for people and programs. Many programs look at the first bytes to see what a file really is. To get a PNG, a program has to read the picture and write it again in the other format.`],
["A snapshot is a backup", `In a file system, a snapshot shares its blocks with the files of today, so it lies on the same disk. It helps when you have deleted something by mistake. But if the disk breaks, your files and all their snapshots are gone together. A backup needs another device, and better yet, another place.`],
["If fsync reports an error, just call it again", `The second call may say that all is well, although your data never reached the disk. On Linux, the system can give up on data that it couldn't write, and forget it. So write the data again from your own copy, or stop and report the error.`]]});
// ==== os.semaphore ====
MORE({id:"os.semaphore",
wk:{t:"Three players, one start signal: how a wake-up call gets lost",
h:`<p>An online game begins as soon as three players have loaded the map. Each player loads in a thread of its own. Ana is ready after 1 second, Ben after 2, and Cho after 5. Another thread, the starter, has to wait for all three. It has something else to do first, and begins to wait at second 3. (The times are invented, and the starter doesn't know them.) How does it find out that everybody is ready?</p>`,
steps:[
["1. The obvious way: ask again and again", `<p>Every player adds 1 to a number (under a lock, so that no 1 gets lost), and the starter keeps asking: is it three yet?</p>
<pre><code>while ready &lt; 3:
    pass</code></pre>
<p>That works, but it's <b>busy-waiting</b>: it can keep a whole core busy, only to hear "not yet" millions of times. You could sleep for a second between two questions. Then the game may start up to a second too late, and the thread still wakes up for nothing again and again.</p>
<p>It would be better if the starter slept, and the players woke it.</p>`],
["2. A bell that nobody hears", `<p>Let's try the simplest way. Whoever is ready rings a bell, and if the starter is asleep, it wakes up. When it has heard three rings, it starts the game.</p>
<table class="trace"><tr><th>second</th><th>what happens</th><th>rings heard</th></tr>
<tr><td>1</td><td>Ana rings</td><td>0</td></tr>
<tr><td>2</td><td>Ben rings</td><td>0</td></tr>
<tr><td>3</td><td>starter sleeps</td><td>0</td></tr>
<tr><td>5</td><td>Cho rings</td><td>1</td></tr></table>
<p>When Ana and Ben rang, nobody was waiting yet, so nobody heard them. The starter now waits for two more rings, for ever. All three are ready, and the game never begins. This is called a <b>lost wake-up</b>. And it depends on the timing: if the starter had slept from the beginning, it would have heard all three rings.</p>`],
["3. What has to be remembered?", `<p>Not who rang, and not when. Only <b>how many rings nobody has used yet</b>. That's a single number, with two operations:</p>
<ul><li><b>signal</b> adds 1, also when nobody is waiting. In Python: <code>release()</code>.</li>
<li><b>wait</b> takes 1 away. If the number is 0, the thread first sleeps until somebody signals. In Python: <code>acquire()</code>.</li></ul>
<p>That is a semaphore. It starts at 0 here, because at first nobody is ready. The starter calls wait three times, once for each player.</p>`],
["4. Trace it", `<table class="trace"><tr><th>second</th><th>what happens</th><th>count</th><th>waits left</th></tr>
<tr><td>1</td><td>Ana signals</td><td>1</td><td>3</td></tr>
<tr><td>2</td><td>Ben signals</td><td>2</td><td>3</td></tr>
<tr><td>3</td><td>starter waits</td><td>1</td><td>2</td></tr>
<tr><td>3</td><td>starter waits</td><td>0</td><td>1</td></tr>
<tr><td>3</td><td>starter sleeps</td><td>0</td><td>1</td></tr>
<tr><td>5</td><td>Cho signals</td><td>1</td><td>1</td></tr>
<tr><td>5</td><td>starter wakes up</td><td>0</td><td>0</td></tr></table>
<p>The last column says how many of its three waits the starter still has to do. Its first two waits don't sleep at all, because two signals have been kept for them. Only the third one sleeps, until Cho is ready. Then the game begins at once.</p>`],
["5. The code", `<pre><code class="py">from threading import Semaphore, Thread

def start_game(players):
    ready = Semaphore(0)      # nobody is ready yet
    loaded = []

    def load(name):           # one thread for each player
        loaded.append(name)   # load the map: takes a while
        ready.release()       # signal: one more is ready

    for name in players:
        Thread(target=load, args=(name,)).start()
    for _ in players:
        ready.acquire()       # wait: once for each player
    return sorted(loaded)     # now all of them are there

start_game(["Ana", "Ben", "Cho"])  # -&gt; ['Ana', 'Ben', 'Cho']</code></pre>
<p>Who is ready first can change from run to run, so the last line sorts the names. But <code>start_game</code> doesn't return before all three have signalled.</p>
<p>Why not wait with <code>join()</code>? Because that waits until a thread has <i>ended</i>. In a real game, the players' threads go on: now they play.</p>`],
["6. The same with a condition variable", `<p>A condition variable is the bell from step 2. It remembers nothing, so you have to keep the number yourself:</p>
<pre><code class="py">from threading import Condition, Thread

ready = 0
news = Condition()            # a bell with a lock

def load():
    global ready
    with news:
        ready += 1
        news.notify()         # ring

for _ in range(3):
    Thread(target=load).start()
with news:
    while ready &lt; 3:          # look first, then sleep
        news.wait()
ready  # -&gt; 3</code></pre>
<p>Now you see why you look <b>before</b> you sleep: if all three were ready early, no more rings will come. And you look again after each ring, because one ring doesn't mean that all three are there. It's more work than a semaphore. In return, you can test whatever you like, for example "three players, and the host has pressed start".</p>`],
["7. Cost, and the cases to test", `<p>A sleeping thread needs no core, only a little memory. That's the gain over step 1.</p>
<p>Test every order: the starter comes first, in the middle and last. The bell can work only in the first case, and it fails even there if two rings come close together. Then let one player fail while loading. If the error comes before <code>release()</code>, the starter waits for ever. So set a limit: <code>ready.acquire(timeout=30)</code> gives up after 30 seconds and returns <code>False</code>.</p>
<p>The same tool can also be a limit. Let a semaphore start at 10 instead of 0. Each thread waits before its work and signals after it. Now at most ten can work at the same time, and that's the car park from the start of this lesson.</p>`]]},
faq:[
["Which number does a semaphore start with?", `<p>Ask: how many threads may pass before anybody has signalled? With ten connections, it's 10. If only one at a time may go in, it's 1. If a thread has to wait for something that hasn't happened yet, like the starter in the worked example, it's 0. After that, you don't set the number any more. It changes only through wait and signal.</p>`],
["I hold the lock when I call <code>wait()</code>. How can others change anything?", `<p>You don't hold it while you sleep. The <code>wait()</code> of a condition variable gives the lock back and falls asleep, both in one step. When it's woken, it takes the lock again, and only then does it return. So in between, others could get in and change things. That's why you test the condition again. And it has to be one step. If you gave the lock back first and fell asleep a moment later, a signal could come exactly in between, and get lost.</p>`],
["An API allows 100 calls a minute. Is Semaphore(100) right?", `<p>No. A semaphore limits how many calls run <b>at the same time</b>, and not how many start in a minute. If each call takes half a second, 100 at once make up to 12,000 calls a minute. You need a rate limiter, for example a token bucket. There, new permits come as time passes, not when a call ends. Many programs use both: one for the rule of the API, and a semaphore so that they don't have too many calls open at once.</p>`],
["When do I take a semaphore, and when a condition variable?", `<p>Take a semaphore if one number says it all: free places, or finished jobs. It remembers every signal, and the code is short. Take a condition variable if you wait for something more complicated, such as "five items, or the shop is closing". You write the test yourself, and the lock protects the data that you test. And if one thread only hands work to another, take neither. A <code>queue.Queue</code> has all of this inside.</p>`],
["Is busy-waiting always wrong?", `<p>No. Falling asleep and waking up takes time as well. If the wait is even shorter, because a thread on another core is just finishing, it's faster to keep asking. The kernel of an operating system does this in some places (<b>spinlocks</b>), and many locks ask for a moment before they let the thread sleep. On a single core it makes little sense: while you keep asking, the other thread can't run. In ordinary Python code, let the thread sleep.</p>`]],
myth:[
["After notify(), the waiting thread runs at once", `It is only woken. Before it can go on, it needs the lock, and the thread that called <code>notify()</code> keeps the lock until its <code>with</code> block ends. After that, a third thread may still be faster. So put the test in a loop, and don't count on any order.`],
["A bigger buffer makes everything faster", `A buffer mostly evens out short bursts. If the producer is faster on average, every buffer is full sooner or later. From then on, everything runs at the speed of the consumer. A huge buffer only hides that for a while, and each item waits longer in it.`],
["A semaphore protects my data", `<code>Semaphore(5)</code> lets five threads in at once. If they all change the same list or the same counter, they get in each other's way as before. A semaphore limits how many are inside. For the data that they share, you still need a lock.`],
["A queue slows down a producer that is too fast", `Only if the queue has a size. <code>queue.Queue()</code> has no limit, so it is never full, and <code>put()</code> doesn't wait for space. If the consumer is slower, the queue grows until the memory runs out. With <code>queue.Queue(maxsize=100)</code>, the producer waits as soon as 100 items are in it.`]]});
// ==== os.intro ====
MORE({id:"os.intro",
wk:{t:"One tab runs in circles. Why does the music play on?",
h:`<p>A browser tab has a bug: it's stuck in an endless loop. To keep it simple, the computer has only one core, and three programs wait for it in this order:</p>
<ul><li>the <b>browser</b> with its endless loop,</li><li>the <b>music</b> player, which needs the core for 2 ms to prepare the next bit of sound,</li><li>the <b>clock</b>, which needs 1 ms to draw the new time.</li></ul>
<p>(1 ms is a thousandth of a second.) There is enough sound for the next 10 ms. If the music player hasn't done its work by then, you hear a gap. How does the kernel prevent that?</p>`,
steps:[
["1. The obvious way: trust the programs", `<p>The kernel gives the core to the first program and waits until it gives the core back. A program does that when it's finished, or when it has to wait for something. With the music player and the clock, this works well.</p>
<p>But the browser never gives it back. After 10 ms the music stops, and the clock stands still for ever. More cores only delay the trouble: each stuck program takes one, until none is left. Many home computers of the early 1990s really worked like this: one program got stuck, and often you had to restart everything.</p>`],
["2. Can't the kernel just step in?", `<p>It's the boss, so let it watch the browser and stop it. There's a catch: <b>the kernel is a program too</b>. It needs a core to run on. Here there is only one, and the browser has it. As long as the loop runs, the kernel doesn't. Nobody is watching.</p>
<p>So something else has to wake the kernel: something that isn't a program.</p>`],
["3. The trick: a timer that rings", `<p>Devices can do that. When you press a key, the core leaves the running program for a moment and jumps into the kernel. That is called an <b>interrupt</b>. And one device rings all by itself: every core has a <b>timer</b>. Before the kernel hands over the core, it sets this timer, here to 4 ms. When the time is up, the core jumps into the kernel, even from the middle of a loop.</p>
<p>What does the kernel have to carry along? A <b>queue</b> of the programs that want the core. And for each of them, <b>where it was interrupted</b>, so that it can go on later as if nothing had happened. The interrupted program goes to the back of the queue, and the next one gets its turn.</p>`],
["4. Trace it", `<table class="trace"><tr><th>ms</th><th>program</th><th>why the turn ends</th></tr>
<tr><td>0 to 4</td><td>browser</td><td>the timer rings</td></tr><tr><td>4 to 6</td><td>music</td><td>finished</td></tr>
<tr><td>6 to 7</td><td>clock</td><td>finished</td></tr><tr><td>7 to 11</td><td>browser</td><td>the timer rings</td></tr></table>
<p>The music player is finished after 6 ms, so there's no gap. The browser is still stuck, and it still gets its turns. But it can't keep the core from the others any more, and you can still close the tab.</p>`],
["5. The code", `<pre><code class="py">from collections import deque

def finished(programs, timer, until):
    queue, now, done = deque(programs), 0, {}
    while queue and now &lt; until:
        name, work = queue.popleft()
        turn = min(work, timer)    # finished, or the timer rings
        now += turn
        if work &gt; turn:            # not finished: to the back
            queue.append((name, work - turn))
        else:
            done[name] = now
    return done

ENDLESS = float("inf")
programs = [("browser", ENDLESS), ("music", 2), ("clock", 1)]
finished(programs, timer=4, until=10)  # -&gt; {'music': 6, 'clock': 7}</code></pre>
<p>The first way is the same code with <code>timer=ENDLESS</code>. It gives <code>{'browser': inf}</code>: the first turn never ends, and nobody else gets one.</p>`],
["6. Why the browser can't switch the timer off", `<p>All this only works if no program can touch the timer. Otherwise one faulty or nasty program sets it to a thousand years, and the core is lost again. That's why setting the timer is a <b>privileged instruction</b>: the CPU carries it out in kernel mode only. If a program in user mode tries, the CPU refuses and jumps into the kernel.</p>
<p>So the kernel isn't in charge because it's clever. It's in charge because the hardware helps: a timer that wakes it, and a mode that is only for the kernel.</p>`],
["7. Cost, and the cases to test", `<p>Every change of program takes a little time. Say it's 5 µs, five millionths of a second. With a timer of 4 ms, that's about 0.1% of the core. With a timer of 20 µs, it would be 20%. So don't let it ring too often.</p>
<p>But a long queue is a problem too. With three stuck programs in front, the music player would only start after 12 ms: too late. A good kernel therefore also has to decide <b>who comes first</b>. That's a lesson of its own: CPU scheduling.</p>
<p>Test a program that needs exactly 4 ms: it must be finished, and not come back with 0 ms of work. And test an empty queue: then the core can sleep until something happens.</p>`]]},
faq:[
["The task manager shows 300 processes. What are they all doing?", `<p>Most of them sleep. They wait for a key press, for a message from the network, or for a certain time. A sleeping process needs no core, only some memory. Many belong to the system: one looks for updates, one takes care of printing. And a browser alone often starts dozens, to keep its tabs apart. So 300 processes on 8 cores are normal. The column with the CPU share shows you who is really working.</p>`],
["What does a driver do?", `<p>Every kind of device wants its own commands. A driver is the part of the system that knows them for one kind. A game says "draw this picture", and the driver turns that into commands for your graphics card. So 10 games and 20 kinds of card need 20 drivers. Without them, every game would need its own code for every card, and that makes 200 pieces of code.</p>`],
["Why doesn't a Windows program run on a Mac?", `<p>It was made to ask another system. Its file is built in a way that macOS doesn't know, and it asks for functions that only Windows has. So the makers have to adapt it and build it again for each system. Or something in between helps: a program that translates the requests, or a virtual machine with a whole Windows inside. Python programs have it easier. The Python on each system does the asking, so the same file often runs everywhere.</p>`],
["If programs are kept apart, why does the whole computer sometimes stop?", `<p>The walls protect programs from each other. But nothing protects them from a bug in the kernel itself, or in a driver that runs inside it. When the kernel notices that something is badly wrong inside itself, it usually stops everything on purpose, before your files get damaged too. On Linux and macOS this is called a kernel panic. A broken memory chip can be the cause as well. And often the computer hasn't stopped at all: its memory is full, and it has become very slow.</p>`],
["Can a computer work without an operating system?", `<p>Yes, and many small ones do. The chip in a toaster or a remote control has one job, so it runs a single program, straight on the hardware. There's nobody to share with, and nobody to keep apart. You want an operating system as soon as several programs use the same computer. It also saves you work: you don't have to write your own code for drives, screens and networks.</p>`]],
myth:[
["A program that I start as administrator runs in kernel mode", `It runs in user mode, like every other program, and it has to ask the kernel in the same way. The kernel only says yes more often, because it knows who is asking. The mode is a state of the processor. Your rights are something else: the kernel looks at them when it decides.`],
["<i>Not responding</i> means that the program has crashed", `The system has only noticed that the program hasn't picked up your clicks and key presses for some seconds. It may be busy with a big job and come back by itself. If you end it, you lose what you haven't saved, so wait a moment first.`],
["The same code runs faster in kernel mode", `An addition takes just as long in both modes. What costs time is changing from one mode to the other, or from one process to the next. That's one reason why Linux keeps its file systems and most of its drivers inside the kernel: there, they can call each other without such a change.`]]});
// ==== os.process ====
MORE({id:"os.process",
wk:{t:"You type a command. Why does the shell copy itself first?",
h:`<p>The <b>shell</b> is the program that waits for your commands. You type <code>date</code>, and it starts the program that prints the time. After that it has to be there for your next command. On Linux and macOS, the kernel offers four calls for this. With them, a process says:</p>
<ul><li><code>exec</code>: drop the program that I'm running, and run another one in its place. There's no way back.</li>
<li><code>fork</code>: make a copy of me. Both of us go on from this point.</li>
<li><code>wait</code>: let me sleep until my copy has ended. Then tell me how it went.</li>
<li><code>exit</code>: I'm finished. Keep this number, my <b>exit code</b>, for whoever waits for me. 0 means that all went well.</li></ul>
<p>How does the shell put them together?</p>`,
steps:[
["1. The obvious way: just start the program", `<p>The shell wants to run another program, so it calls <code>exec</code>. Say the shell is process number 100:</p>
<table class="trace"><tr><th>call</th><th>process 100 runs</th></tr><tr><td>exec date</td><td>date</td></tr><tr><td>exit 0</td><td>gone</td></tr></table>
<p>You see the time, and then nothing more. The shell hasn't started <code>date</code>, it has <b>turned into</b> <code>date</code>. When <code>date</code> was finished, the process ended, and nobody was left to read your next command. You can try it: type <code>exec date</code> in a terminal window that you don't need any more. (With some settings, the window closes so fast that you don't even see the time.)</p>`],
["2. Let a copy do it", `<p>The program that calls <code>exec</code> is lost. So let a copy of the shell call it. After <code>fork</code> there are two shells, with the same variables, and both stand at the same place in the same code. One of them has to become <code>date</code>. The other one has to wait. How does each of them know which one it is?</p>
<p>From the answer that <code>fork</code> gives. <b>The original gets the number of the copy, and the copy gets 0.</b> One call has two answers, because two processes come back from it. The original is called the parent, and the copy is the child. The parent keeps the number: it has to wait for exactly this child.</p>`],
["3. Trace it", `<table class="trace"><tr><th>who</th><th>call</th><th>100 runs</th><th>101 runs</th></tr>
<tr><td>100</td><td>fork</td><td>shell</td><td>shell</td></tr><tr><td>100</td><td>wait</td><td>shell, asleep</td><td>shell</td></tr>
<tr><td>101</td><td>exec date</td><td>shell, asleep</td><td>date</td></tr><tr><td>101</td><td>exit 0</td><td>shell</td><td>gone</td></tr></table>
<p>In the last row the shell is awake again. It knows that all went well, and it's ready for your next command. Process 101 lived only for this one command.</p>
<p>Nobody can say which of the two gets a core first after <code>fork</code>. So rows 2 and 3 can also come the other way round. The end is the same.</p>`],
["4. The code", `<p>This is real. It runs on Linux and macOS:</p>
<pre><code class="py">import os

def run(program):
    child = os.fork()
    # from here on: two processes
    if child == 0:
        # the copy turns into the program
        try:
            os.execvp(program, [program])
        finally:           # only if exec has failed
            os._exit(127)
    # the shell waits for the copy
    _, status = os.waitpid(child, 0)
    return os.waitstatus_to_exitcode(status)

run("true"), run("false"), run("dat")  # -&gt; (0, 1, 127)</code></pre>
<p>Both processes run this function. One goes into the <code>if</code>, the other one passes it by. <code>true</code> and <code>false</code> are two tiny programs that do nothing but report 0 and 1. <code>dat</code> is a typing mistake: there's no such program. 127 is the number that a shell reports for "command not found".</p>`],
["5. Why two calls, and not one?", `<p>Because of the moment in between. After <code>fork</code> and before <code>exec</code>, the child is a process of its own, but it still runs the code of the shell. So the shell can get things ready for the new program. For <code>date &gt; now.txt</code>, the child first connects its output to the file. Only then does it call <code>exec</code>.</p>
<p><code>date</code> writes as it always does, and it doesn't know about the file. The output of the shell itself still goes to the screen, because only the child was changed. (Windows does it differently: one call creates the new process together with its program.)</p>`],
["6. Cost, and the cases to test", `<p>Isn't it a waste to copy a whole shell and then throw the copy away? Hardly anything is really copied. Both share the same memory, and a page is copied only when one of them writes to it (<b>copy-on-write</b>).</p>
<p><b>Test a command that doesn't exist.</b> Then <code>exec</code> fails, and the child still runs the code of the shell. Without <code>os._exit</code> it would go on with it, and two shells would read what you type.</p>
<p><b>Test a program that ends before the parent waits.</b> Nothing is lost: the kernel keeps the exit code until the parent asks for it. A process that has ended, but whose exit code nobody has asked for yet, is called a zombie. Now you know why zombies exist.</p>`]]},
faq:[
["I open the same program twice. Is that one process or two?", `<p>Usually two. The program is the file on your drive, like a recipe in a book. A process is what you get when you start it, with memory and a number of its own. Cook a recipe twice at the same time, and you have two pots. There are exceptions: some programs notice that they are running already, and only open a second window. And one program can start many processes, as browsers do.</p>`],
["Why is <code>cd</code> built into the shell?", `<p>As a program of its own, it would run in a child. The child would change its own folder and end, and your shell would still be where it was. Normally, a process can't change the folder, the memory or the variables of its parent. So the shell has to do this itself. It's the same with a script that sets variables: they are gone when the script ends. With <code>source</code>, your own shell reads the lines, and the variables stay.</p>`],
["How do I get rid of a zombie? <code>kill -9</code> does nothing.", `<p>There's nothing left to kill: a zombie has already ended. It runs no code and has no memory. Only its line in the process table is left, with the exit code that the parent hasn't asked for. So the parent has to call <code>wait</code>. If the parent is broken, end the parent. Then another process, usually number 1, takes over the zombie and clears it away. A few zombies do no harm. A great many can use up the process numbers, and then no new process can start.</p>`],
["My browser has 40 processes. Is its code in memory 40 times?", `<p>No. The code from the program file doesn't change while it runs, so the kernel keeps it in memory once and lets all 40 use it. Only what differs needs memory of its own: the data of each tab, and the stacks. That's why you can't just add up the numbers: on Linux, the column <code>RES</code> in <code>top</code> counts shared memory again for each process. Still, 40 processes need more than one process with 40 threads. That's the price of isolation.</p>`],
["My CPU has 8 cores and 16 threads. Are those the same threads?", `<p>Not quite. On the box, "16 threads" means that each core has places for two threads at a time. When one of them waits for memory, the core works on the other. The threads in this lesson are made by programs, and there can be thousands of them. The operating system lets them take turns on these 16 places. Two threads on one core usually get more done than one, but not twice as much, because they share the parts that do the calculating.</p>`]],
myth:[
["Threads are always faster than processes", `They start faster, and they share data without copying it. But the same calculation takes just as long. If the workers hardly talk to each other, processes are just as good. For calculations in Python they are usually the better choice, because of the GIL.`],
["When a process ends, its children end too", `On Linux and macOS they go on running, and another process adopts them, usually number 1. If your programs stop when you close the terminal window, there's another reason: they get a signal that the terminal is gone. It ends every program that hasn't prepared for it.`],
["No other thread can reach the stack of a thread", `Each thread has its own stack, but all the stacks lie in the memory of the same process. In C, one thread can use an address to read or damage the stack of another. "Its own" means that the others don't use it, not that it's protected. Only processes are protected from each other.`]]});
// ==== os.ipc ====
MORE({id:"os.ipc",
wk:{t:"Five plates go well. Why does everything stop at the sixth?",
h:`<p>Ana brings dirty plates, and Ben washes them. Between the two is a wall with two hatches, small openings for passing things through. Dirty plates go in through hatch 1, clean plates come back through hatch 2. <b>Each hatch has room for 2 plates.</b> Ben takes a plate, washes it, puts it into hatch 2, and takes the next one.</p>
<p>With 5 plates, all goes well. With 6 plates, both of them stand still for ever. Why?</p>
<p>The same happens when your program sends text to another program and reads its answer. The two hatches are two pipes, and a pipe has limited room too.</p>`,
steps:[
["1. The obvious way: first give everything", `<p>Ana's plan is simple: hand over all the dirty plates, and collect the clean ones after that. In Python the same plan looks like this. The program <code>tr</code> turns small letters into capitals:</p>
<pre><code>p = Popen(["tr", "a-z", "A-Z"],
          stdin=PIPE, stdout=PIPE)
p.stdin.write(data)
p.stdin.close()
answer = p.stdout.read()</code></pre>
<p>It looks right. And with a short text, it works.</p>`],
["2. What if a hatch is full?", `<p>Nobody drops a plate. If there's no room, you stand there with the plate in your hands and wait. In the meantime you can't do anything else. And if you want to take a plate and the hatch is empty, you wait as well. Pipes have the same rules: <code>write</code> sleeps while the pipe is full, and <code>read</code> sleeps while it's empty.</p>
<p>So keep an eye on three numbers: <b>the plates in hatch 1, in Ben's hands, and in hatch 2</b>.</p>`],
["3. Trace it", `<p>After each plate from Ana, Ben goes on for as long as he can:</p>
<table class="trace"><tr><th>plate</th><th>hatch 1</th><th>Ben holds</th><th>hatch 2</th><th>Ana</th></tr>
<tr><td>1</td><td>0</td><td>0</td><td>1</td><td>free</td></tr><tr><td>2</td><td>0</td><td>0</td><td>2</td><td>free</td></tr>
<tr><td>3</td><td>0</td><td>1</td><td>2</td><td>free</td></tr><tr><td>4</td><td>1</td><td>1</td><td>2</td><td>free</td></tr>
<tr><td>5</td><td>2</td><td>1</td><td>2</td><td>free</td></tr><tr><td>6</td><td>2</td><td>1</td><td>2</td><td>stuck</td></tr></table>
<p>From plate 3 on, Ben can't put anything down. When Ana comes with plate 6, hatch 1 is full too. Now Ana waits until Ben makes room in hatch 1. And Ben waits until Ana makes room in hatch 2, which she only wanted to do later. <b>Each waits for the other.</b> This is called a deadlock.</p>`],
["4. Why the test doesn't show it", `<p>2 plates in hatch 2, 1 in Ben's hands and 2 in hatch 1: up to 5 plates, Ana gets rid of all of them. Then she starts to collect, and everything moves again.</p>
<p>In a computer it's the same, only with bigger numbers. On Linux, the program from step 1 handles 64 KB of text, and with 1 MB it stops for ever. There's no error message, and the CPU has nothing to do, because both programs sleep. Remember the pattern: <b>it works with little data and hangs with a lot</b>.</p>`],
["5. The way out: take while you give", `<p>Before Ana puts down a plate, she looks into hatch 2 and takes out what is there. Then Ben finds room again, so he also takes the next plate out of hatch 1, and Ana finds room too. Nobody gets stuck, however many plates there are.</p>
<p>But she may only <b>look</b>. If hatch 2 is empty, she must go on and not wait there. If she waited before her first plate, she would wait for ever: Ben has nothing to wash yet. A normal <code>read</code> waits, so a <code>read</code> before each <code>write</code> isn't the answer.</p>
<p>In Python you don't have to build this yourself. This line writes when there's room and reads when something has come, until everything is through:</p>
<pre><code>subprocess.run(command, input=data,
               capture_output=True)</code></pre>`],
["6. The code", `<pre><code class="py">def stops_at(plates, room, early):
    hatch1 = ben = hatch2 = 0
    for plate in range(1, plates + 1):
        if early:
            hatch2 = 0             # Ana takes the clean ones
        if hatch1 == room:
            return plate           # no room: Ana is stuck
        hatch1 += 1
        while hatch1 + ben:        # Ben has work
            if not ben:
                hatch1, ben = hatch1 - 1, 1
            elif hatch2 &lt; room:
                ben, hatch2 = 0, hatch2 + 1
            else:
                break              # no room: Ben is stuck

later = [stops_at(n, room=2, early=False) for n in (5, 6, 1000)]
later, stops_at(1000, room=2, early=True)  # -&gt; ([None, 6, 6], None)</code></pre>
<p><code>None</code> means that all the plates got through.</p>`],
["7. Cost, and the cases to test", `<p>More room only moves the problem. With room for 100 plates in each hatch, everything stops at plate 202. But the limit has a good side: a fast writer has to wait, and can't fill the whole memory.</p>
<p>Test with more data than the pipes can hold, a few MB for example. And test two relatives of this bug:</p>
<ul><li>You start a program, wait for its end with <code>wait()</code>, and read its output after that. If there's a lot of output, the end never comes: the program is stuck in a <code>write</code>.</li>
<li>You read the results, but nobody reads the error messages in the other pipe. When that pipe is full, the program stands still.</li></ul>`]]},
faq:[
["Why is it called <code>kill</code> if it only sends a signal?", `<p>Most signals end a program that isn't prepared for them, and that's what <code>kill</code> is mostly used for. But it can send any signal. For many servers, <code>kill -HUP 1234</code> means: read your settings again. <code>kill -STOP</code> pauses a process, and <code>kill -CONT</code> lets it go on. <code>kill -0</code> sends nothing at all: it only checks whether the process is there, and whether you may send it signals.</p>`],
["I press Ctrl-C. Who sends the signal, and to whom?", `<p>The kernel does, on behalf of the terminal. It knows which programs are in the foreground there, and it sends SIGINT to all of them. That's why <code>cat access.log | grep 500 | wc -l</code> stops as a whole. Programs in the background, started with <code>&amp;</code>, don't get it. Ctrl-Z sends another signal, which pauses the programs. Ctrl-D isn't a signal at all: it says "no more input" to the program that reads what you type.</p>`],
["What does <i>Broken pipe</i> mean?", `<p>The reader has gone, and the writer still wants to write. Take <code>python app.py | head -5</code>: after five lines, <code>head</code> is done and ends. If the other program writes again, the kernel sends it a signal, SIGPIPE, which ends most programs quietly. That's useful: otherwise it would go on working for nobody. Python ignores this signal, so you see a <code>BrokenPipeError</code> instead. With <code>head</code>, that's harmless. On a network connection it means that the other side has hung up.</p>`],
["A Unix socket or <code>localhost:5000</code>: which one do I take?", `<p>Both join two programs on one computer, in both directions, and the code is nearly the same. The address of a Unix socket is a file path, so file permissions decide who may connect. It's usually a bit faster too. A port on <code>localhost</code> is open to every program on the computer. A browser can use it as well, and later you can move one of the programs to another machine. Many databases offer both.</p>`],
["Couldn't one program just write a file, and the other one read it?", `<p>Yes, if the second one starts when the first one has finished. When both run at the same time, two things are missing. The reader doesn't know when there's something new, so it usually looks again and again. And it may catch the file half written. A pipe solves both: the reader sleeps until something comes, and it notices the end. If you do use a file, write it under another name first, and rename it when it's complete.</p>`]],
myth:[
["For more speed, always take shared memory", `With a lot of data it's often the fastest way. With a few bytes, the copying hardly counts. And if the other process sleeps, you still have to wake it, which needs a system call again. For short messages a pipe or a socket is usually fast enough, and much easier to get right.`],
["<code>write()</code> has returned, so the other program has the data", `The bytes are only in the kernel's buffer. The other program may be asleep, or it may crash before it reads them. If you must be sure that it has done its work, let it send an answer.`],
["<code>kill -9</code> ends every process at once", `Not if the process is waiting deep inside the kernel, for example for a disk that doesn't answer. On Linux, <code>ps</code> marks such a process with the letter D. The signal is noted, but it only works when this wait is over. And a zombie has already ended.`]]});
