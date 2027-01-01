// ==== hw.storage ====
MORE({id:"hw.storage",
wk:{t:"1,000 orders a second on a drive that manages 200 trips",
h:`<p>A shop writes each order to the end of a log file. Then it calls <code>fsync</code>, which waits until the order is really on the drive. Only after that may the shop answer "order received". Before it, a power cut could still wipe out the order.</p>
<p>On the drive in this example, one <code>fsync</code> takes 5 ms. (Hard disks often need longer. SSDs range from far below 1 ms to several ms.) A new order comes in every millisecond. How long do the customers wait for their answer?</p>`,
steps:[
["1. The obvious way: one fsync for each order", `<p>An order comes in: write it, call <code>fsync</code>, answer. Then the next one. The drive is busy for 5 ms with each order, so it manages 200 a second. But 1,000 a second are coming. The queue gets longer and longer. After one second, 200 orders are safe and 800 are waiting.</p>
<p>You could leave out the <code>fsync</code>. That would be fast. But after a power cut, orders could be missing that you had already confirmed.</p>`],
["2. What takes so long?", `<p>Not the writing: an order is only a few hundred bytes. What costs 5 ms is the trip, until the drive says that the data is safe. And the trip takes about as long for 50 orders as for one, because they all go to the same place, the end of the log.</p>
<p>So let the waiting orders travel together. While the drive is busy, new orders collect in a list. When it's free again, write <b>all</b> of them, call <code>fsync</code> once, and answer them all. You carry along only two things: this list, and the moment when the drive is free again.</p>`],
["3. Trace it", `<p>All times are in milliseconds. For both ways, you see when the order is safe, and in brackets how long it has waited.</p>
<table class="trace"><tr><th>order</th><th>comes at</th><th>alone</th><th>together</th></tr>
<tr><td>1</td><td>0</td><td>5 (5)</td><td>5 (5)</td></tr><tr><td>2</td><td>1</td><td>10 (9)</td><td>10 (9)</td></tr>
<tr><td>3</td><td>2</td><td>15 (13)</td><td>10 (8)</td></tr><tr><td>4</td><td>3</td><td>20 (17)</td><td>10 (7)</td></tr>
<tr><td>5</td><td>4</td><td>25 (21)</td><td>10 (6)</td></tr><tr><td>6</td><td>5</td><td>30 (25)</td><td>10 (5)</td></tr>
<tr><td>7</td><td>6</td><td>35 (29)</td><td>15 (9)</td></tr><tr><td>8</td><td>7</td><td>40 (33)</td><td>15 (8)</td></tr>
<tr><td>1,000</td><td>999</td><td>5,000 (4,001)</td><td>1,005 (6)</td></tr></table>
<p>Order 1 finds the drive free and leaves at once. While it's on its way, orders 2 to 6 come in, and they share the next trip. Each trip now carries as many orders as come in during 5 ms, so the queue never grows. Order 1,000 waits 6 ms instead of 4 seconds.</p>`],
["4. The code", `<pre><code class="py">from collections import deque

FSYNC = 5                    # ms, for one order or for many

def longest_wait(arrivals, at_most):
    waiting, free, longest = deque(arrivals), 0, 0
    while waiting:
        start = max(free, waiting[0])
        free = start + FSYNC
        group = 0
        while waiting and waiting[0] &lt;= start and group &lt; at_most:
            longest = max(longest, free - waiting.popleft())
            group += 1
    return longest

orders = range(1000)         # one every millisecond
longest_wait(orders, 1), longest_wait(orders, 50)  # -&gt; (4001, 9)</code></pre>
<p>Each round of the outer loop is one trip. It starts as soon as the drive is free and somebody is waiting. The inner loop takes along everybody who is there by then, up to the limit. So the two ways differ in a single number: how many orders may travel together, 1 or up to 50.</p>`],
["5. What does it cost?", `<p>Less than you might think:</p>
<ul><li><b>Safety:</b> nothing is given up. Every customer still gets the answer only after the <code>fsync</code>.</li>
<li><b>A quiet night:</b> a single order doesn't wait for company. It leaves at once and takes 5 ms, as before.</li>
<li><b>A busy day:</b> the groups grow on their own. With 10 orders in every millisecond, about 50 share one trip, and still nobody waits longer than 9 ms.</li></ul>
<p>In the worst case, an order has just missed a trip. Then it waits for that one and for its own, so for less than two trips. Databases call this <b>group commit</b>.</p>`],
["6. The cases to test", `<ul><li><b>One order after a long pause.</b> It must leave alone, without waiting for others.</li>
<li><b>Many orders at the same moment.</b> They must share one trip.</li>
<li><b>A power cut during a trip.</b> Afterwards, orders of this group may be missing, half written or complete. All of that is allowed, because nobody had an answer yet. When you read the log again, stop at the first entry that isn't complete. A checksum in each entry shows you which one that is.</li>
<li><b>An error from <code>fsync</code>.</b> Then you may not confirm any order of the group. And don't just call it again: the second call can report success although the data is lost.</li></ul>
<p>The idea works wherever the trip is expensive and the load is small: many rows in one <code>INSERT</code>, or many small messages in one network packet.</p>`]]},
faq:[
["I need 1,000 small pieces of a 1 GB file. Is it best to read only those?", `<p>On an SSD, yes: 1,000 reads of about 0.1 ms each take 0.1 seconds. On a hard disk, often not. Say one jump takes 10 ms. Then 1,000 jumps take 10 seconds, but reading the whole file in one go takes only 5, at 200 MB a second. Databases do this sum too. For a few rows, they use the index and jump. For a large part of a table, they read all of it, even if there is an index.</p>`],
["M.2, SATA, NVMe: what's what when I buy an SSD?", `<p><b>M.2</b> is only the shape: a small stick that you push into a slot. <b>SATA</b> and <b>NVMe</b> say how the drive talks to the computer. SATA was made for hard disks and ends at about 550 MB a second. NVMe uses PCIe, the fast lanes to the processor, and reaches several GB a second. There are M.2 sticks of both kinds, and not every slot takes both. So first look up what your slot can do.</p>`],
["My new drive has 1 TB. Why do I see only 931 GB?", `<p>Nothing is missing: two units have the same name. The maker counts in thousands, so 1 TB is 1,000,000,000,000 bytes. Windows counts in steps of 1,024 and divides by 1,073,741,824. That gives 931. The exact name for this bigger unit is GiB, but Windows writes GB. A Mac counts in thousands and shows 1 TB.</p>`],
["Where does a file go when I delete it?", `<p>At first, nowhere. When the recycle bin is emptied, the file system removes the name and marks the space as free. The data stays there until something new is written over it, so a special program can often bring it back. On an SSD, the system usually also tells the drive which pages are free now (<b>TRIM</b>). The drive wipes them when it tidies up, and then they're gone for good. So don't count on getting a file back: keep a backup.</p>`],
["My cloud server has an SSD. Why is it slower than the one in my laptop?", `<p>Often the drive isn't inside the server at all. A cloud volume is a service: each read goes over the network to other machines and back. The provider also sets a limit on the operations per second (IOPS), depending on what you pay. Above it, your requests have to wait. In return, the data is still there when the server breaks. Many providers also rent out servers with a drive inside. That's much faster, but what's on it is usually lost when you stop the server.</p>`]],
myth:[
["An SSD gets faster when you defragment it", `Defragmenting puts the pieces of a file side by side, so that the arm of a hard disk doesn't have to jump. An SSD has no arm. It gains almost nothing, and the extra writing wears it out. Windows knows the difference: for an SSD, its tool for optimising drives normally sends TRIM instead.`],
["Nothing moves in an SSD, so my photos are safe on it for ever", `A flash cell holds a tiny electric charge, and that slowly leaks away, faster when the drive is worn out. If an SSD lies in a drawer without power for years, data can be lost. Keep at least two copies on different drives, and check now and then that you can still open them.`],
["Every read wears out an SSD a little", `Reading does almost no harm. What wears out the cells is wiping them and writing again. That's why makers say how many terabytes you may write (TBW), and not how many you may read.`]]});
// ==== hw.gpu ====
MORE({id:"hw.gpu",
wk:{t:"Is the trip to the GPU worth it?",
h:`<p>You want to change a photo that lies in main memory: 12 million pixels with 3 bytes each, so 36 MB. There are three jobs:</p>
<ul><li><b>brighter:</b> 3 operations for each pixel</li><li><b>blur:</b> about 1,000, because each pixel is mixed with many neighbours</li><li><b>remove noise</b> with a small AI model: 100,000</li></ul>
<p>The numbers of this computer are examples, but typical of a fast PC. The CPU does 1,000 billion operations a second and reads main memory at 50 GB a second. The GPU does 50 times as many operations, and its own memory is 20 times as fast. But the photo has to travel there and back over PCIe, the connection between the two, at 25 GB a second. And starting a job takes 20 µs, that's 0.02 ms. Which chip should do which job?</p>`,
steps:[
["1. The obvious way: the faster chip gets everything", `<p>The GPU computes faster and reads faster, so send it every job. Try it with the lightest one, brighter. On the GPU itself, that takes 0.07 ms. The CPU needs 1.44 ms. It looks like a clear win.</p>
<p>But first, 36 MB have to get to the GPU, and afterwards 36 MB have to come back. That takes 2.88 ms, 40 times as long as the job itself. The CPU has the photo right in front of it and is done in half of the time. The faster chip comes second.</p>`],
["2. What to carry along: the trip and the work", `<p>The <b>trip</b> depends on the number of bytes. For this photo it's always the same, whatever you do with it.</p>
<p>The <b>work</b> has two parts that go on at the same time: the chip reads and writes the pixels in its memory, and it computes. So the slower part decides. Take brighter on the CPU. 36 MB are read and 36 MB are written, and at 50 GB a second that takes 1.44 ms. The 36 million operations alone would take only 0.04 ms. So the work takes 1.44 ms.</p>
<p><b>CPU:</b> work. <b>GPU:</b> trip + work. So don't ask "which chip is faster?". Ask <b>"how much work is done with each byte that travels?"</b></p>`],
["3. Trace it", `<p>All times are in milliseconds, and the start of the job counts as a part of the trip.</p>
<table class="trace"><tr><th>job</th><th>brighter</th><th>blur</th><th>remove noise</th></tr>
<tr><td>CPU: work</td><td>1.44</td><td>12.0</td><td>1,200</td></tr>
<tr><td>GPU: trip</td><td>2.90</td><td>2.90</td><td>2.90</td></tr>
<tr><td>GPU: work</td><td>0.07</td><td>0.24</td><td>24.0</td></tr>
<tr><td>GPU: total</td><td>2.97</td><td>3.14</td><td>26.9</td></tr>
<tr><td>faster</td><td>CPU, 2.1 times</td><td>GPU, 3.8 times</td><td>GPU, 44.6 times</td></tr></table>
<p>The trip costs the same three times. For the light job, it's nearly everything. For the heavy job, it hardly counts, and the GPU gets close to its 50 times.</p>
<p>In an interview, use the names. Brighter is <b>memory-bound</b>: both chips could compute faster, but they wait for the pixels. The other two jobs are <b>compute-bound</b>: the pixels are there in time, and the computing takes longer.</p>`],
["4. The code", `<pre><code class="py">PIXELS = 12_000_000
BYTES = PIXELS * 3 * 2           # 3 bytes each, there and back

def work(ops, memory, speed):    # it reads while it computes
    return max(BYTES / memory, PIXELS * ops / speed)      # ns

def cpu(ops):
    return work(ops, memory=50, speed=1_000)

def gpu(ops):
    trip = 20_000 + BYTES / 25
    return trip + work(ops, memory=1_000, speed=50_000)

def gain(ops):
    return round(cpu(ops) / gpu(ops), 1)

gain(3), gain(1_000), gain(100_000)  # -&gt; (0.5, 3.8, 44.6)</code></pre>
<p>All speeds are per nanosecond: 50 GB a second is 50 bytes per nanosecond. A gain of 0.5 means that the GPU needs twice as long.</p>`],
["5. Make the trip worth it", `<p>With these numbers, both chips are equally fast at about 250 operations for each pixel. But smaller jobs can win too, if they share the trip or the start:</p>
<ul><li><b>Stay there.</b> You want ten small blurs, one after the other, with only 100 operations for each pixel. Each one needs the finished photo of the one before. Leave the photo in the memory of the GPU in between, and it travels once, not ten times.</li>
<li><b>Travel in groups.</b> You want to blur 1,000 tiny pictures of 10,000 pixels each. Every start costs 20 µs, also for a tiny picture. Put them all into one job, a <b>batch</b>, and you pay for one start.</li></ul>
<p>Here are both examples, again in milliseconds:</p>
<table class="trace"><tr><th>jobs</th><th>CPU</th><th>GPU, one by one</th><th>GPU, together</th></tr>
<tr><td>10 small blurs, one photo</td><td>14.4</td><td>29.7</td><td>3.80</td></tr>
<tr><td>blur, 1,000 tiny pictures</td><td>10.0</td><td>22.6</td><td>2.62</td></tr></table>
<p>One by one, the GPU loses both times. Together, it wins both times.</p>`],
["6. The same thing in AI", `<p>A language model has billions of numbers, its weights. They make the trip once, when the program starts, and then they stay in the memory of the GPU. For each question, only a little text goes there and back. That's why it works so well.</p>
<p>It also shows you when it goes wrong. If the weights don't fit into that memory, a part of them may have to travel again for every new word. Then the slow connection decides, and the fast chip waits.</p>`],
["7. Cost, and the cases to test", `<p>Always measure the whole time, with the trip. If you only time the calculation, the GPU wins all three jobs here, even the one that it loses in real life.</p>
<p>Test the smallest job that you have, and the largest. And ask how the computer is built. In phones and many laptops, CPU and GPU share one memory. Then there's hardly any trip, and small jobs pay off much sooner. Only the start still costs something.</p>`]]},
faq:[
["My graphics card has 16,384 cores. Is that like 16,384 CPU cores?", `<p>No. What the maker calls a core is one small calculator. It can't follow a program of its own: 32 of them always get the same instruction. What you can compare with a CPU core is the <b>streaming multiprocessor</b>, and such a card has only 128 of those. A CPU core can also calculate with several numbers at once, often 8 or 16. So the GPU is far ahead when many numbers need the same step, but not thousands of times.</p>`],
["Python is slow. Why is PyTorch fast on a GPU?", `<p>Python only gives the orders. A line like <code>c = a @ b</code> multiplies two tables of numbers. It starts a ready-made program on the GPU, and Python doesn't even wait for the result. With big tables of numbers, the GPU is busy for much longer than Python needs for the line. With many tiny tables, Python becomes the brake. One trap: before you stop the clock, wait for the GPU with <code>torch.cuda.synchronize()</code>. Otherwise you only measure how long it took to give the order.</p>`],
["Which one is in charge, the CPU or the GPU?", `<p>The CPU. The operating system and your program run there. When there's a big job for the GPU, your program puts it into a queue: "run this kernel on this data". The GPU works through the queue, and in the meantime the CPU can do something else. The GPU doesn't start programs by itself. So a computer works without a GPU, but not without a CPU.</p>`],
["Do I have to learn CUDA to use a GPU?", `<p>Usually not. With PyTorch you write normal Python and say where the data should be, for example <code>x.to("cuda")</code>. You write a kernel of your own only when no library has what you need, or when the last bit of speed counts. In most interviews it matters more that you can explain <i>why</i> a program is slow on a GPU: the trip, the memory, or branches that split a warp.</p>`],
["What if my AI model doesn't fit into the memory of the GPU?", `<p>First count: parameters (that's the weights) times bytes. 7 billion parameters with 2 bytes each need 14 GB, plus some room for the data of the current work. If that's too much, store smaller numbers: with 4 bits each, it's 3.5 GB, but the answers can get a little worse. Or split the model over several GPUs. Some programs leave a part of the model in main memory. That works, but this part makes every word slower.</p>`]],
myth:[
["<code>nvidia-smi</code> shows 100%, so the GPU is fully used", `This number only says how much of the time <i>anything</i> was running on the GPU. A job that uses a few of the thousands of units, or one that mostly waits for memory, can show 100% too. A profiler tells you how busy the units really are.`],
["When a thread is finished early, it takes the next piece of work", `The 32 threads of a warp stay together. If one of them needs 100 rounds of a loop and the others need 5, then 31 lanes stand idle for 95 rounds. So give the threads of one warp pieces of about the same size.`],
["Two GPUs are twice as fast as one", `Only if they rarely need something from each other. Each GPU has its own memory, and the connection between them is slower than that memory. If they have to exchange results after every small step, the second GPU brings very little.`]]});
// ==== hw.embedded ====
MORE({id:"hw.embedded",
wk:{t:"A bicycle computer that misses most turns of the wheel",
h:`<p>A magnet on the wheel passes a sensor once in every turn. While it's there, the program reads a 1 from the sensor's pin, otherwise a 0. It has to count the turns and work out the speed. The bicycle goes at 30 km/h. At this speed, a turn takes 252 ms, and the pin is 1 for only 6 ms of them. The program also draws the display, so one round of its main loop lasts 20 ms. How many of the first 8 turns does it count?</p>`,
steps:[
["1. The obvious way: look in every round", `<p>The main loop does two things, again and again: it looks at the pin, and it draws. If the pin was 0 at the last look and is 1 now, it counts one turn. Asking again and again like this is called <b>polling</b>.</p>
<p>You try it at home and turn the wheel slowly by hand. The magnet stays at the sensor long enough, and it works. On the road it doesn't. The pin is 1 for only 6 ms, but the loop looks only every 20 ms. In between it draws, and nobody looks at the pin. Most turns fall into that gap. And you get no error message, only a wrong number.</p>`],
["2. Let somebody else do the looking", `<p>Turn it round: the program doesn't ask the pin, <b>the pin calls the program</b>. The chip has a small piece of hardware that watches the pin all the time, also while the program draws. When the pin goes from 0 to 1, the processor stops what it's doing, runs one short function, and then carries on where it was. This is an <b>interrupt</b>, and the function is its handler.</p>
<p>The handler does a single thing: <code>turns += 1</code>. That number is all you have to carry along. The main loop reads it when it has time.</p>`],
["3. Trace it", `<p>All times are in milliseconds, and each row is one turn. The loop looks at 0, 20, 40 and so on. You see its first look after the magnet has arrived. If the pin is still 1 then, the loop counts the turn.</p>
<table class="trace"><tr><th>pin is 1</th><th>loop looks at</th><th>loop has</th><th>handler has</th></tr>
<tr><td>5 to 11</td><td>20</td><td>0</td><td>1</td></tr><tr><td>257 to 263</td><td>260</td><td>1</td><td>2</td></tr>
<tr><td>509 to 515</td><td>520</td><td>1</td><td>3</td></tr><tr><td>761 to 767</td><td>780</td><td>1</td><td>4</td></tr>
<tr><td>1,013 to 1,019</td><td>1,020</td><td>1</td><td>5</td></tr><tr><td>1,265 to 1,271</td><td>1,280</td><td>1</td><td>6</td></tr>
<tr><td>1,517 to 1,523</td><td>1,520</td><td>2</td><td>7</td></tr><tr><td>1,769 to 1,775</td><td>1,780</td><td>2</td><td>8</td></tr></table>
<p>The loop catches 2 of 8 turns, so the display says 7.5 km/h instead of 30. At 1,020, it comes one millisecond too late. It's pure luck: if the first turn starts a little earlier or later, the loop catches 1, 2, 3 or 4 of them. The handler always has all 8.</p>`],
["4. The code", `<pre><code class="py">PULSE = 6                             # ms with the pin at 1

def count(starts, every):             # look every so many ms
    turns, before = 0, False
    for t in range(0, starts[-1] + PULSE, every):
        pin = any(s &lt;= t &lt; s + PULSE for s in starts)
        if pin and not before:        # it went from 0 to 1
            turns += 1
        before = pin
    return turns

starts = [5 + 252 * k for k in range(8)]
count(starts, every=20), count(starts, every=1)  # -&gt; (2, 8)</code></pre>
<p>Both ways follow the same rule. They only differ in how often somebody looks: the loop every 20 ms, the hardware all the time. In this simulation, every millisecond is close enough to that.</p>
<p>On a real chip, you ask the hardware to watch the pin. In MicroPython, the last line does it:</p>
<pre><code>from machine import Pin

turns = 0
sensor = Pin(14, Pin.IN, Pin.PULL_DOWN)

def on_magnet(pin):
    global turns
    turns += 1

sensor.irq(handler=on_magnet, trigger=Pin.IRQ_RISING)</code></pre>
<p><code>IRQ_RISING</code> means: call me when the pin goes from 0 to 1.</p>`],
["5. What does it cost?", `<p>Say one interrupt takes 5 microseconds. With 4 turns a second, that's 20 microseconds out of a million, and nobody notices. But the main loop stands still while the handler runs, and other interrupts may have to wait. So count in the handler, and draw in the loop.</p>
<p>When is polling good enough? When the 1 and the 0 after it both last longer than one round of the loop. A button under a finger is like that. And with very many signals, even short interrupts are too much: 100,000 a second would take half of the processor's time. Then you let a <b>counter in hardware</b> do it. Most microcontrollers have one, and the program only reads it now and then.</p>`],
["6. The cases to test", `<ul><li><b>A sensor that bounces.</b> Some sensors are tiny switches. Their contacts bounce, so the pin can jump between 0 and 1 a few times when the magnet comes, and again when it leaves. Count a 1 only if the pin was 0 for at least 20 ms before. Even at 100 km/h, it's 0 for more than 70 ms in every turn.</li>
<li><b>The bicycle stops with the magnet at the sensor.</b> The pin stays at 1. Only the change may count, not the 1.</li>
<li><b>The bicycle stops anywhere.</b> No interrupt comes to say that nothing happens. So the loop has to look at the clock: no turn for 3 seconds means 0 km/h.</li>
<li><b>Reading while counting.</b> A small 8-bit chip reads a big number in several steps. If the interrupt comes in between, you can get half of the old number and half of the new one. On the way from 255 to 256, that can be 511. Switch interrupts off for the moment in which you copy it.</li></ul>`]]},
faq:[
["How can a sensor run for years on one battery?", `<p>It sleeps nearly all the time. Say the chip needs 10 mA when it's awake and 0.01 mA when it sleeps. Always awake, it empties a battery with 2,000 mAh (1 mA for 2,000 hours) in about 8 days. If it wakes up once a minute, for a tenth of a second, the average is only 0.027 mA. On paper, that's more than 8 years. In real life it's less, because a battery also loses charge on its own. And look at the whole board: a small LED that's always on can need more than the sleeping chip.</p>`],
["Why does the main loop never end?", `<p>On a PC, a program that is finished gives control back to the operating system. A small chip usually has none. The device has to work for as long as it has power, so the loop starts again and again. If the main function did end, there would be nothing to go back to. What happens then depends on the chip and the compiler. Often it just stands still until somebody restarts it.</p>`],
["Can I program it in Python, or do I need C?", `<p>Both work. MicroPython is an easy way to start, for example on an ESP32 or a Raspberry Pi Pico. (The Pico is a microcontroller. The larger Raspberry Pi boards run Linux.) But the interpreter needs room, and it runs your program more slowly. The classic Arduino Uno (R3) has only 2 KB of RAM, too little for it. Most products are programmed in C or C++. The program then fits into a cheaper chip, and you can say more exactly how long each step takes.</p>`],
["When do I need an RTOS, and when is a loop enough?", `<p>A loop with a few interrupts is enough when every job is short. It gets hard when a slow job meets an urgent one: say writing to a memory card takes 50 ms, but the motor needs a new value every 2 ms. With an RTOS, each job gets a task of its own with a priority. The slow task has to pause whenever the urgent one is due. The price: each task needs its own piece of memory for its stack, and you have to protect the data that tasks share.</p>`],
["How does my program get onto the chip, and is it gone without power?", `<p>With C, your PC translates it into machine code for the chip and sends it over, usually by USB. On many boards, a small program that's already on the chip, the <b>bootloader</b>, writes it into the flash memory. Flash keeps its content without power, so your program starts by itself when the power comes back. The variables are in RAM, and they are lost. Write to flash what has to survive, but not every second: flash wears out. With MicroPython, your program is a file in that flash.</p>`]],
myth:[
["An interrupt handler runs at the same time as the main program", `Most small chips have one core. So the main program stands still while the handler runs, and goes on afterwards. The handler can cut in at any point, even in the middle of a calculation. That's why you have to protect data that both of them use.`],
["<code>delay(1000)</code> is a good way to do something once a second", `Only if the device has nothing else to do. While <code>delay</code> waits, your loop stands still: it misses a quick press of the button, and the display doesn't change. The work takes time too, so a round lasts longer than a second. Better: in every round, look at the clock and ask whether 1,000 ms have passed since the last time.`],
["With a watchdog, the program can't hang", `It can. The watchdog only restarts the chip afterwards, and the mistake is still there. And the program has to report to it in the right place: in the main loop, after the work is done. If a timer interrupt does the reporting, it goes on while the main loop hangs, and the watchdog never notices.`],
["You can connect a motor directly to a pin", `A pin gives only a small current, enough for an LED with a resistor. A motor needs far more, and trying it can destroy the chip. So the pin switches a transistor, and the transistor switches the big current. Most relays need one too. On many relay boards it's already built in.`]]});
// ==== hw.ai ====
MORE({id:"hw.ai",
wk:{t:"Three shopping lists, two shops: fetch every number only once",
h:`<p>Three people have a shopping list, and two shops sell what they want. What does each list cost in each shop?</p>
<table class="trace"><tr><th>list</th><th>rolls</th><th>juice</th></tr>
<tr><td>1</td><td>5</td><td>1</td></tr><tr><td>2</td><td>2</td><td>4</td></tr><tr><td>3</td><td>3</td><td>3</td></tr></table>
<table class="trace"><tr><th>price of</th><th>North</th><th>South</th></tr>
<tr><td>a roll</td><td>2</td><td>1</td></tr><tr><td>a juice</td><td>1</td><td>3</td></tr></table>
<p>At North, list 1 costs 5 · 2 + 1 · 1 = 11. A table of amounts times a table of prices: that is a matrix multiplication. A layer of a neural network calculates in the same way, only with thousands of rows and columns. There, the prices are called weights.</p>`,
steps:[
["1. The obvious way: fetch, multiply, add", `<p>3 lists, 2 shops and 2 things to buy make 12 multiplications. For each of them, fetch an amount and a price from the memory. That's 24 fetches. The price of a roll at North is fetched three times, although it stays the same.</p>
<p>With one multiplier, nobody minds. But a big AI chip has tens of thousands of them, or more. Google's first TPU has 65,536, and they want 131,072 numbers in every tick of the clock. Main memory is far too slow for that, so nearly all of them would stand still.</p>`],
["2. What stays, and what moves on?", `<p>The prices are the same for every list. So give each price a place of its own, with a small multiplier next to it: a <b>cell</b>. The price stays there.</p>
<pre><code>         North  South
rolls     a 2    b 1
juice     c 1    d 3</code></pre>
<p>The number of rolls is needed for both shops. So fetch it once, give it to cell a, and let it walk on to cell b. The sum walks too, but downwards: a hands its result to c, and c adds the juice.</p>
<p>So every cell does the same in every tick. It takes an amount from the left and a sum from above. It multiplies and adds (a <b>multiply-accumulate</b>). Then it passes the amount to the right and the new sum down. This grid is a <b>systolic array</b>.</p>
<p>In the lesson's own example it's the other way round: there the sum stays in its cell, and both tables walk. Both kinds exist.</p>`],
["3. Trace it", `<p>The juice of a list starts one tick after its rolls, because c has to wait for the sum from a. In c and d, the first number is this sum from above.</p>
<table class="trace"><tr><th>tick</th><th>a</th><th>b</th><th>c</th><th>d</th></tr>
<tr><td>1</td><td>10</td><td>-</td><td>-</td><td>-</td></tr>
<tr><td>2</td><td>4</td><td>5</td><td>10+1=11</td><td>-</td></tr>
<tr><td>3</td><td>6</td><td>2</td><td>4+4=8</td><td>5+3=8</td></tr>
<tr><td>4</td><td>-</td><td>3</td><td>6+3=9</td><td>2+12=14</td></tr>
<tr><td>5</td><td>-</td><td>-</td><td>-</td><td>3+9=12</td></tr></table>
<p>Follow list 1. In tick 1, its 5 rolls are in a: 5 · 2 = 10. In tick 2, the same 5 is in b, and the 10 has moved down to c. There the juice is added: 11, the bill at North. In tick 3, d has the bill at South: 8.</p>
<p>List 2 is always one tick behind, and list 3 two. So in tick 3 all three lists are in the grid, and all four cells work.</p>`],
["4. The code", `<pre><code class="py">def grid(lists, prices):
    m, n = len(prices), len(prices[0])
    bill = [[0] * n for _ in lists]
    fetched = m * n                  # every price, once
    ticks = len(lists) + m + n - 2
    for tick in range(ticks):
        for i in range(m):
            for j in range(n):
                k = tick - i - j     # whose list is here now?
                if 0 &lt;= k &lt; len(lists):
                    bill[k][j] += lists[k][i] * prices[i][j]
                    # only the first column asks the memory
                    if j == 0:
                        fetched += 1
    return bill, fetched, ticks

lists = [(5, 1), (2, 4), (3, 3)]
prices = [(2, 1), (1, 3)]
grid(lists, prices)  # -&gt; ([[11, 8], [8, 14], [9, 12]], 10, 5)</code></pre>
<p>Row i, column j is i + j steps away from cell a. So in this tick, it works on the list that started i + j ticks ago. (The code counts ticks and lists from 0.) In the chip, all cells work at the same time. The two inner loops only imitate that.</p>`],
["5. What is it worth?", `<p>The grid needs 10 fetches in place of 24: 4 prices and 6 amounts. A real grid is larger: the 65,536 multipliers of that first TPU are one grid of 256 × 256 cells. With a price in every cell, it looks like this:</p>
<table class="trace"><tr><th>lists</th><th>fetches</th><th>multiplications per fetch</th></tr>
<tr><td>1</td><td>65,792</td><td>1.0</td></tr><tr><td>100</td><td>91,136</td><td>71.9</td></tr><tr><td>10,000</td><td>2,625,536</td><td>249.6</td></tr></table>
<p>The obvious way always gets half a multiplication out of a fetch. The grid gets up to 256, but only if many lists follow each other. With a single list, every price is fetched and then used only once.</p>`],
["6. Why a chatbot is hard work for the memory", `<p>While a chatbot writes its answer, it sends only one list per user through each table of weights. Then it needs the next table, and after the last one it starts again for the next token, a piece of a word. That's the first row of the table above: the multipliers wait for the memory.</p>
<p>Three things help. Answer many people at once, so that more lists go through. Use faster memory: that's why most big AI chips have HBM. And use short numbers: with 8 bits in place of 16, twice as many weights arrive in the same time.</p>`],
["7. Cost, and the cases to test", `<p>The grid doesn't save a single multiplication. It saves trips to the memory: that's the sentence for the interview. With m rows and n columns, up to m · n cells work at once. The time is the number of lists, plus m + n − 2 ticks until the last one has walked through.</p>
<ul><li><b>More prices than cells.</b> Cut the table into tiles, do one after the other, and add up the parts. With 1,000 × 1,000 prices, a grid of 256 × 256 needs 16 tiles.</li>
<li><b>Fewer prices than cells.</b> With 100 × 100 prices, only 15% of that grid has work. Several smaller grids waste less, and the next TPUs were built like that.</li>
<li><b>Many zeros.</b> 0 times a price takes a cell just as long as any other multiplication. So a simple grid gains nothing from them.</li></ul>`]]},
faq:[
["My laptop has an NPU. Why doesn't my Python program use it?", `<p>Because nobody has told it to. An NPU has its own instructions, and normal Python code runs on the CPU. You hand the NPU a finished model through a library, for example Core ML on a Mac or ONNX Runtime on Windows. PyTorch, as most people install it, uses the CPU or the GPU. And an NPU is made to save battery. It runs small models for hours, such as the one that removes noise from a call. For a big language model, a good GPU is usually faster.</p>`],
["One chip has 45 TOPS, another has 1,000 TFLOPS. Can I compare them?", `<p>Not yet. Both count trillions of operations per second, TFLOPS only those with floating-point numbers. What's missing is the size of the numbers. An NPU is usually rated with INT8, a big AI chip often with FP8 or even FP4. With half the bits, a chip can often do twice as much, so one chip has several ratings. First ask "with how many bits?" Then remember that it's the peak: a real program stays below it.</p>`],
["BF16 and FP16 both have 16 bits. What's the difference?", `<p>They share out the bits differently. In both, one bit is the sign. FP16 uses 5 bits for the size of the number (the exponent) and 10 for its digits, BF16 uses 8 and 7. So FP16 is more exact, but it ends at 65,504, and very small numbers turn into 0. BF16 reaches as far as FP32, but keeps only two or three digits. In training, gradients can be tiny. BF16 copes with that. With FP16, you usually multiply the loss by a large number first, so that they don't turn into 0.</p>`],
["If BF16 is good enough, why does training keep a copy of the weights in FP32?", `<p>Because each step of the training changes a weight only a tiny bit. After 1, the next number that BF16 knows is about 1.008. So 1 + 0.001 is rounded back to 1. Do that a thousand times, and you still have 1, although it should be 2. Multiplying rounded numbers works well, but adding up many tiny steps doesn't. So each change is added to a copy in FP32, and a new BF16 version is made from it for the next round.</p>`],
["Is a tensor core the same as a systolic array?", `<p>No, but both multiply tables of numbers with few fetches. The main difference is the size. A big GPU has hundreds of tensor cores. Each one multiplies a small block, for example 4 × 4, and takes its numbers from registers. So the GPU can quickly change to other work. A systolic array is one large grid, and the numbers walk through it from cell to cell. That saves even more fetches, but only when the tables are large enough to fill the grid.</p>`]],
myth:[
["An AI chip has artificial intelligence built in", `It multiplies and adds, only very fast. What a model can do is in its weights, and those are data. Load other weights, and the same chip recognises speech and no longer faces.`],
["INT8 can only hold whole numbers, so a weight of 0.3 becomes 0", `The stored number is only a level, and a scale says how large one level is. With a scale of 0.02, the level 15 stands for 0.3. That is quantisation. The scale is stored once for a whole group of weights, so it takes almost no space.`],
["With INT4 weights, the chip multiplies numbers of 4 bits", `Often only the storage is that small. On the way to the multipliers, the weights are turned back into 16-bit numbers. The gain is in the memory: compared with 16 bits, only about a quarter of the bytes has to be stored and fetched. For a chatbot, that's what counts.`],
["If the laptop has an NPU, the whole model runs on it", `Only the steps that the NPU knows. The others go back to the CPU or the GPU, and every change costs time. With one unusual step in each layer, a model can even be slower than without the NPU.`]]});
// ==== hw.isa ====
MORE({id:"hw.isa",
wk:{t:"Eleven bytes of x86: where does each instruction begin?",
h:`<p>For an x86-64 chip, a C compiler can turn the function <code>int five(void) { return 5; }</code> into these 11 bytes (here it was gcc, with the optimiser off):</p>
<pre><code>55 48 89 e5 b8 05 00 00 00 5d c3</code></pre>
<p>There are five instructions in this row, but no commas between them. A modern CPU wants to start several instructions in the same tick of the clock. So it has to know where each one begins.</p>`,
steps:[
["1. The obvious way: one after the other", `<p>Read the first instruction, see how long it is, and go on behind it:</p>
<table class="trace"><tr><th>begins</th><th>bytes</th><th>instruction</th></tr>
<tr><td>0</td><td>55</td><td>push rbp</td></tr>
<tr><td>1</td><td>48 89 e5</td><td>mov rbp, rsp</td></tr>
<tr><td>4</td><td>b8 05 00 00 00</td><td>mov eax, 5</td></tr>
<tr><td>9</td><td>5d</td><td>pop rbp</td></tr>
<tr><td>10</td><td>c3</td><td>ret</td></tr></table>
<p>The third one puts the 5 into a register, and the last one goes back. The others only prepare the stack and tidy it up again.</p>
<p>The result is right, but look at the order of the work. The third instruction begins at 4, because the first two take 1 + 3 bytes. So nobody can find it before both are measured. With 100 instructions, the last one waits for 99 others.</p>`],
["2. ARM doesn't have this problem", `<p>ARM64 has a <b>fixed length</b>: every instruction has 4 bytes. So number k begins at byte 4 · k, if you count from 0. That's one multiplication, and it doesn't need the instructions before. Eight decoders can take eight instructions in the same tick.</p>
<p>You know the difference from arrays and linked lists. In an array, you work out where item 7 is. In a linked list, you have to walk there.</p>`],
["3. The trick: measure everywhere at once", `<p>x86 has a <b>variable length</b>, from 1 to 15 bytes. It can't switch to equal lengths any more. Old programs rely on the old instructions, and that's what a contract is for. So the chip turns the work round. It doesn't wait until it knows where an instruction begins. Roughly speaking, it measures from <b>every byte at once</b>, as if an instruction began there.</p>
<p>Most of these lengths are nonsense, but the right ones are among them. After that, you only have to carry one number along: the place where the next instruction begins.</p>`],
["4. Trace it", `<p>The lengths follow from the rules of x86. For example, <code>b8</code> says that a number of 4 bytes comes next, so the whole instruction has 5.</p>
<table class="trace"><tr><th>place</th><th>byte</th><th>length</th><th>begins here?</th></tr>
<tr><td>0</td><td>55</td><td>1</td><td>yes</td></tr>
<tr><td>1</td><td>48</td><td>3</td><td>yes</td></tr>
<tr><td>2</td><td>89</td><td>2</td><td>-</td></tr>
<tr><td>3</td><td>e5</td><td>2</td><td>-</td></tr>
<tr><td>4</td><td>b8</td><td>5</td><td>yes</td></tr>
<tr><td>5</td><td>05</td><td>5</td><td>-</td></tr>
<tr><td>6</td><td>00</td><td>2</td><td>-</td></tr>
<tr><td>7</td><td>00</td><td>2</td><td>-</td></tr>
<tr><td>8</td><td>00</td><td>3</td><td>-</td></tr>
<tr><td>9</td><td>5d</td><td>1</td><td>yes</td></tr>
<tr><td>10</td><td>c3</td><td>1</td><td>yes</td></tr></table>
<p>Begin at 0. The length is 1, so the next one begins at 1. There the length is 3: go to 4. Then 4 + 5 = 9, and 9 + 1 = 10. The other six lengths were measured for nothing.</p>
<p>Look at the three zeros: the same byte, but not the same length. In x86, the first byte alone often doesn't tell you how long an instruction is.</p>`],
["5. The code", `<pre><code class="py">def follow(length):             # one step from each to the next
    begins, i = [], 0
    while i &lt; len(length):
        begins.append(i)
        i += length[i]
    return begins

x86 = [1, 3, 2, 2, 5, 5, 2, 2, 3, 1, 1]      # the third column
arm = [4 * k for k in range(5)]              # no walking at all
follow(x86), arm  # -&gt; ([0, 1, 4, 9, 10], [0, 4, 8, 12, 16])</code></pre>
<p>The slow part, measuring, now happens in all places at the same time. What is left of the chain is a few short additions.</p>`],
["6. What does each side pay?", `<p>x86 pays with space on the chip and with energy: it measures 11 lengths to find 5 instructions. So many x86 cores have a small cache for instructions that are already decoded. In a loop, the decoder can then rest.</p>
<p>ARM can pay with length. Switch the optimiser on, and the compiler leaves out the stack. Two instructions remain: put 5 into a register, and go back. On x86 they take 5 + 1 = 6 bytes, and on ARM64 they take 4 + 4 = 8. In large programs, the difference is often small: there, an x86 instruction has about 4 bytes on average, too.</p>
<p>That is a large part of what's left of "RISC against CISC": the price of decoding. It doesn't decide alone which chip is faster.</p>`],
["7. The cases to test", `<ul><li><b>A jump into the middle.</b> Begin at byte 5, and the same bytes mean something else: <code>05 00 00 00 5d</code> adds a huge number to eax, and then comes <code>ret</code>. Attackers search programs for such hidden instructions. On ARM64, a jump to an address that isn't a multiple of 4 is an error.</li>
<li><b>An instruction that is cut in two.</b> The chip fetches code in blocks. If an instruction begins in one block and ends in the next, the decoder has to keep the first part until the rest arrives.</li>
<li><b>RISC-V.</b> Its instructions have 4 bytes, but with a common extension, short ones have 2. Two bits in the first byte say which, so measuring stays easy.</li></ul>`]]},
faq:[
["The download page offers x86, x64 and arm64. Which one do I need?", `<p><b>x64</b> is the 64-bit version of x86, also called x86-64 or amd64. It's right for nearly every PC with an Intel or an AMD chip. <b>x86</b> on such a page usually means the old 32-bit version. <b>arm64</b>, also called aarch64, is for Macs with an Apple chip, for most phones and for some Windows laptops. On Linux and macOS, ask <code>uname -m</code>. It says <code>x86_64</code>, or else <code>arm64</code> or <code>aarch64</code>.</p>`],
["ARM laptops run so long on battery. Is that because of the instruction set?", `<p>Only a small part of it. Equal lengths make decoding cheaper, and that saves some energy. But most of it comes from the way the whole chip is built, for example with small cores for light work, short ways to the memory and a modern factory process. Many ARM chips were first made for phones, so saving energy came first. An x86 chip can be built like that too. And some ARM chips for servers need more than 200 watts. So compare two chips, not two instruction sets.</p>`],
["If x86 becomes micro-ops inside the chip anyway, why don't programs use micro-ops directly?", `<p>Because micro-ops belong to one chip, not to the contract. The next generation may split the instructions in another way. If programs were made of micro-ops, each new chip would need new versions of all of them. The x86 instructions stay, so a program from 2005 still runs, and the engineers may rebuild everything behind them. Micro-ops usually take more space too, so programs would get longer.</p>`],
["Both PCs are x86-64. Why does the program stop on the older one with \"illegal instruction\"?", `<p>The contract grows. Over the years, x86 has got new instructions, for example AVX2, which adds eight 32-bit numbers in one go. A new chip still runs old programs. But a new program can use something that an old chip doesn't know. Careful programs first ask the chip what it can do, and have a second version ready. Or they are compiled for the oldest chip they want to support. ARM and RISC-V have such extensions too.</p>`],
["An ARM instruction has 32 bits. How can it load a number that has 32 bits itself?", `<p>In general, one alone can't, because some of its bits have to say what to do. So the number comes in pieces. On ARM64, <code>movz</code> sets 16 bits, and <code>movk</code> puts the other 16 next to them. RISC-V sets the upper 20 bits with <code>lui</code> and adds the lower 12 with <code>addi</code>. So both usually need two instructions. x86 does it in one, with 5 bytes. Or the compiler stores the number in memory near the code and loads it from there.</p>`]],
myth:[
["The version with fewer instructions is faster", `Not every instruction takes equally long, and a division is slow. So for <code>x / 10</code>, a compiler usually writes one multiplication and a few quick instructions instead. That's often more instructions, but together they take less time than the one division. So measure the time and don't count the lines.`],
["Both phones have an ARM64 chip, so an iPhone app also runs on Android", `The chip would understand the machine code. But a program also needs its operating system, for example to open a file or to use the camera. Each system has its own calls and its own file format. So a program fits one instruction set <b>and</b> one system.`],
["RISC-V is open, so everybody can see how the chips are built", `Only the contract is open: anybody may build a chip for it without paying for a licence. The design behind it can be secret and for sale. Some RISC-V designs are open source, many are not.`],
["Assembly is one language", `Every instruction set has its own. For x86 there are even two ways to write it: <code>mov eax, 5</code> and <code>movl $5, %eax</code> are the same instruction. But the ideas carry over: registers, loads, stores and jumps.`]]});
// ==== hw.pipeline ====
MORE({id:"hw.pipeline",
wk:{t:"Seven instructions on a belt: who has to wait, and for what?",
h:`<p>A program has two lines: <code>total = price + tax</code> and <code>count = count + 1</code>. For the CPU, that makes seven instructions. The first name is always the place where the result goes:</p>
<pre><code>1  load   r1, price
2  load   r2, tax
3  add    r3, r1, r2
4  store  total, r3
5  load   r4, count
6  add    r4, r4, 1
7  store  count, r4</code></pre>
<p>Each instruction goes through five stages, with one tick of the clock in each (one cycle). <b>F</b>: fetch it. <b>D</b>: decode it. <b>E</b>: execute, so calculate. <b>M</b>: memory, so load or store. <b>W</b>: write the result into a register. How many ticks do all seven take?</p>`,
steps:[
["1. The obvious way: one after the other", `<p>The next instruction starts when the one before is completely done. That takes 7 · 5 = 35 ticks. It's safe, because every result is there when somebody needs it.</p>
<p>But look at the five parts of the CPU. In each tick, one of them works, and the other four stand still.</p>`],
["2. Put them on a belt", `<p>Each stage has its own hardware. So while instruction 1 is in D, the CPU can already fetch instruction 2. In the best case, one more instruction follows in every tick. The first is done after 5 ticks, and each of the other six comes one tick later: 5 + 6 = 11 ticks.</p>
<p>That works as long as nobody needs something that isn't there yet.</p>`],
["3. What to carry along: is the value there yet?", `<p>Instruction 3 adds r1 and r2, so it needs them when it gets to E. When is a value ready?</p>
<ul><li>An <b>add</b> has its result at the end of E. The chip hands it straight to the instruction behind it, which gets to E one tick later. Nobody waits. This shortcut is called <b>forwarding</b>.</li>
<li>A <b>load</b> has its value only at the end of M. For the instruction right behind it, that's one tick too late. This is the <b>load-use hazard</b>.</li></ul>
<p>So r1 is there in time, because instruction 1 is two places ahead. r2 comes one tick too late.</p>
<p>In every tick, look at two places. Is there a load in E, and does the instruction in D need its value? Then F and D stand still for one tick, and E stays empty. That is a <b>stall</b>. Otherwise everything moves on by one stage.</p>`],
["4. Trace it", `<p>Each row is one tick. In every tick, a number moves one column to the right, unless it has to wait.</p>
<table class="trace"><tr><th>tick</th><th>F</th><th>D</th><th>E</th><th>M</th><th>W</th></tr>
<tr><td>1</td><td>1</td><td>-</td><td>-</td><td>-</td><td>-</td></tr>
<tr><td>2</td><td>2</td><td>1</td><td>-</td><td>-</td><td>-</td></tr>
<tr><td>3</td><td>3</td><td>2</td><td>1</td><td>-</td><td>-</td></tr>
<tr><td>4</td><td>4</td><td>3</td><td>2</td><td>1</td><td>-</td></tr>
<tr><td>5</td><td>4</td><td>3</td><td>-</td><td>2</td><td>1</td></tr>
<tr><td>6</td><td>5</td><td>4</td><td>3</td><td>-</td><td>2</td></tr>
<tr><td>7</td><td>6</td><td>5</td><td>4</td><td>3</td><td>-</td></tr>
<tr><td>8</td><td>7</td><td>6</td><td>5</td><td>4</td><td>3</td></tr>
<tr><td>9</td><td>7</td><td>6</td><td>-</td><td>5</td><td>4</td></tr>
<tr><td>10</td><td>-</td><td>7</td><td>6</td><td>-</td><td>5</td></tr>
<tr><td>11</td><td>-</td><td>-</td><td>7</td><td>6</td><td>-</td></tr>
<tr><td>12</td><td>-</td><td>-</td><td>-</td><td>7</td><td>6</td></tr>
<tr><td>13</td><td>-</td><td>-</td><td>-</td><td>-</td><td>7</td></tr></table>
<p>In tick 4, the load 2 is in E, and 3 is behind it and needs r2. So in tick 5, 3 and 4 stay where they are, and E is empty. This gap moves through the belt. In tick 7 it arrives at W, and nothing gets finished.</p>
<p>In tick 9 the same happens again: 6 waits for the load 5. Two gaps, so 11 + 2 = 13 ticks.</p>`],
["5. Fill the gaps", `<p>Instruction 5 has nothing to do with the sum. So load the count earlier, between 2 and 3:</p>
<pre><code>1  load   r1, price
2  load   r2, tax
5  load   r4, count
3  add    r3, r1, r2
4  store  total, r3
6  add    r4, r4, 1
7  store  count, r4</code></pre>
<p>Now 3 is no longer right behind 2, and 6 is no longer right behind 5. One move, and both gaps are gone: 11 ticks, with the same result. There's one condition. <code>total</code> and <code>count</code> must be different places in memory. Otherwise 5 would now read a value that 4 hasn't written yet.</p>
<p>You rarely do this by hand. The compiler does it, and big cores do it again while the program runs. That is out-of-order execution.</p>`],
["6. The code", `<pre><code class="py">def run(program):
    todo, ticks = list(program), 0
    f = d = e = m = w = None         # the belt is empty
    while todo or any([f, d, e, m]):
        ticks += 1
        if d and e and e[0] == "load" and e[1] in d[2:]:
            e, m, w = None, e, m     # f and d stand still
        else:
            new = todo.pop(0) if todo else None
            f, d, e, m, w = new, f, d, e, m
    return ticks

first = [("load", "r1", "price"), ("load", "r2", "tax"),
         ("add", "r3", "r1", "r2"), ("store", "total", "r3"),
         ("load", "r4", "count"), ("add", "r4", "r4", 1),
         ("store", "count", "r4")]
better = [first[i - 1] for i in (1, 2, 5, 3, 4, 6, 7)]
run(first), run(better)  # -&gt; (13, 11)</code></pre>
<p>The long <code>if</code> is the rule from step 3: there's a load in e, and d needs its value.</p>`],
["7. Cost, and the cases to test", `<p>n instructions take 5 + n − 1 ticks, plus the gaps. For a long program without gaps, that's nearly one tick for each instruction.</p>
<ul><li><b>An <code>if</code>.</b> The CPU has to fetch the next instruction before it knows which way to go, so it guesses. In this belt, the comparison is done at the end of E. If the guess was wrong, the two instructions in D and F are thrown away (a <b>flush</b>): 2 ticks lost. Modern belts are much longer, so there it's about 15 to 20.</li>
<li><b>A load whose value isn't in any cache.</b> Then M takes hundreds of ticks and not one. On this simple belt, everything behind it stands still. An out-of-order core goes on with whatever doesn't need the value.</li>
<li><b>One instruction alone.</b> It takes 5 ticks, with or without a belt.</li></ul>`]]},
faq:[
["Should I sort my data first, so that the loop runs faster?", `<p>Usually not. Sorting costs time itself, O(n log n), and it's full of comparisons that are hard to predict. The famous example pays off because its loop goes over the same data again and again, thousands of times. For a single pass, leave the data as it is. If the loop really matters, remove the unpredictable branch instead. The best reason to sort is still that you need the data sorted anyway.</p>`],
["Does this matter when I write Python?", `<p>Less than in C, but you can measure it. For one round of a small loop, the interpreter runs a few hundred CPU instructions. So a wrong guess is only a part of the time. In one test with Python 3.12, the loop from the start of this lesson was about 1.5 times as fast with sorted numbers, not six times. The full effect shows in compiled code, if the compiler keeps the jump. When Python code is too slow, look at the algorithm first, then at library functions that run the loop for you.</p>`],
["If the CPU has run the wrong branch, why are my variables still right?", `<p>Because those results weren't final. The core keeps them in a waiting area until it's clear that the guess was right. Values for the memory wait as well. If the guess was wrong, they are deleted, and your program never sees them. One trace can stay behind: data that was loaded on the wrong path is still in the cache. The Spectre attack makes use of exactly that.</p>`],
["Pipelining, superscalar, out-of-order, several cores: what's the difference?", `<p>They are four ways to do more at once. <b>Pipelining</b>: one belt, and each station works on another instruction. <b>Superscalar</b>: several belts side by side in one core, so several instructions can start in the same tick. <b>Out-of-order</b>: an instruction that has all its values may go ahead of one that waits. <b>Several cores</b>: several complete processors. The first three happen by themselves. For the last one, you have to split the work.</p>`],
["How does the CPU know that an <code>if</code> is coming, before it has decoded it?", `<p>It remembers places. A small table in the core holds the addresses where it has met jumps before, and where they went. The CPU looks into it while it fetches. If there's an entry, and the predictor says that the jump will be taken, it goes on at the noted target straight away. So a jump that comes for the first time can cost extra ticks: nobody has noted it yet.</p>`]],
myth:[
["Five stages make a CPU five times as fast", `That's the limit, and only if all stages take equally long. The slowest one sets the tick. Say an instruction needs 800 picoseconds, and its longest stage 200 (example values). Then a tick lasts 200, and the gain is 4, not 5. Gaps and wrong guesses take away some more.`],
["If 95% of the guesses are right, the rest doesn't matter", `About one instruction in five is a branch. So among 100 instructions there are 20 guesses, and one of them is wrong. A core that finishes 4 instructions per tick needs 25 ticks for the 100. The one mistake adds about 15 to 20 ticks. That's 60 to 80% more time.`],
["Guessing means that the CPU is right half of the time", `It doesn't toss a coin. It remembers how this branch went before, and which way the last few others went. So in a loop with 1,000 rounds, usually only the end is a surprise. Many modern CPUs even learn a pattern such as yes, no, yes, no. Only pure chance brings them down to one half.`],
["In C, an <code>if</code> always becomes a jump, and <code>c ? a : b</code> never does", `The compiler decides that, not the way you write it. It can turn an <code>if</code> into a conditional move, and a <code>?</code> into a jump. If it matters, look at the machine code, or measure: on Linux, <code>perf stat</code> can count the wrong guesses.`]]});
// ==== hw.8bit ====
MORE({id:"hw.8bit",
wk:{t:"One instruction, five trips: what the machine does for ADD 15",
h:`<p>The computer has reached <code>ADD 15</code>: take the number from memory cell 15 and add it to register A. A holds 20, and cell 15 holds 7.</p>
<p>The instruction itself is in the memory too, in cell 1. It's one byte: <code>0010 1111</code>, which is 47. The first half is 2, and that means ADD. The second half is 15: the address.</p>
<p>For us, "add what's in cell 15" is one thought. What does the machine have to do for it, and in which order?</p>`,
steps:[
["1. The obvious way: wires from everybody to everybody", `<p>The parts have to send each other numbers. There are eight of them: the program counter (PC), the memory address register (MAR), the memory (RAM), the instruction register (IR), A, B, the ALU and the output.</p>
<p>So connect each part with every other one? That's 28 pairs. A pair needs up to 8 wires, one for each bit, so that's up to 224 wires. Nobody wants to plug that together.</p>
<p>A bus has only 8 wires, and they run past all the parts. One part writes, and the others can copy. (The lesson says: one part drives the bus, the others load from it.) The price: only one number can travel in each tick. So the trips have to be put in order.</p>`],
["2. What to carry along: what must be there first?", `<p>Go backwards from the goal. For each thing, ask what has to be in place before it can happen:</p>
<ul><li>For an ADD, the ALU shows A + B. So the 7 has to be in B.</li>
<li>The RAM gives out the cell that the MAR points to. So the 15 has to be in the MAR.</li>
<li>The 15 is a part of the instruction. So the instruction has to be in the IR.</li>
<li>The instruction is in the RAM too, in cell 1. So the 1 has to be in the MAR, and the PC knows it.</li></ul>
<p>Read this list from the bottom to the top, and you have the plan.</p>`],
["3. Trace it", `<table class="trace"><tr><th>tick</th><th>writes</th><th>copies</th><th>on the bus</th></tr>
<tr><td>1</td><td>PC</td><td>MAR</td><td>1</td></tr>
<tr><td>2</td><td>RAM</td><td>IR</td><td>47</td></tr>
<tr><td>3</td><td>IR</td><td>MAR</td><td>15</td></tr>
<tr><td>4</td><td>RAM</td><td>B</td><td>7</td></tr>
<tr><td>5</td><td>ALU</td><td>A</td><td>27</td></tr></table>
<p>Five trips, and A holds 27. The same wires have carried an address, an instruction, another address, a number and a result. The bus doesn't know the difference.</p>
<p>Two details. In tick 3, the IR puts only its second half on the bus, the 15. And in tick 2, the PC moves on to 2, so that it's ready for the next instruction. It can count by itself and doesn't need the bus for that.</p>`],
["4. Who gives the orders? A list", `<p>Each row of the table is one <b>microstep</b>. It's nothing but a few wires that are switched on, the control signals. One tells a part to write, another tells a part to copy. In tick 2 there's a third one: it tells the PC to count. The rows are stored in a small memory of their own. That is the <b>microcode</b>.</p>
<p>The first two rows are the same for every instruction: they fetch it. After tick 2 the opcode is in the IR, and it decides which rows come next. For <code>LDA 14</code>, "put what's in cell 14 into A", there are only two more: IR to MAR, then RAM to A.</p>`],
["5. The code", `<pre><code class="py">FETCH = [("PC", "MAR"), ("RAM", "IR")]
MICRO = {1: [("IR", "MAR"), ("RAM", "A")],                  # LDA
         2: [("IR", "MAR"), ("RAM", "B"), ("ALU", "A")]}    # ADD

def shows(part, r, ram):         # what a part writes to the bus
    if part == "RAM":
        return ram[r["MAR"]]
    if part == "IR":
        return r["IR"] &amp; 15      # only the second half
    if part == "ALU":
        return (r["A"] + r["B"]) &amp; 255
    return r[part]

def run(ram, instructions):
    r, ticks = dict(PC=0, MAR=0, IR=0, A=0, B=0), 0
    for _ in range(instructions):
        rows = list(FETCH)
        while rows:                       # one row is one tick
            writes, copies = rows.pop(0)
            r[copies] = shows(writes, r, ram)
            ticks += 1
            if copies == "IR":            # now the opcode is known
                r["PC"] = (r["PC"] + 1) &amp; 15
                rows = list(MICRO[r["IR"] &gt;&gt; 4])
    return r["A"], ticks

ram = [0x1E, 0x2F] + [0] * 12 + [20, 7]   # LDA 14, ADD 15
run(ram, 2)  # -&gt; (27, 9)</code></pre>
<p>9 ticks: 4 for LDA and 5 for ADD. Look at the loop in <code>run</code>: it knows nothing about LDA or ADD. All of that is in the list.</p>`],
["6. What does it cost?", `<p>Two of the five ticks only fetch the instruction, and every instruction pays them. The other three are there because one bus carries one number at a time.</p>
<p>Now look at tick 5. The sum is on the bus, and the memory has nothing to do. With wires of its own, it could already give out the next instruction. That's the first step from this computer to a pipeline. Real CPUs have many such separate ways.</p>`],
["7. The cases to test", `<ul><li><b>The sum gets too large.</b> With 250 in A, the result would be 257. A has only 8 bits and keeps 1. The ALU also sets the carry flag, so that the program can notice it.</li>
<li><b>Two rows in the wrong order.</b> Swap ticks 3 and 4. Then the MAR still points to cell 1 when the RAM writes, and B gets the instruction itself, 47. A ends up as 67. There's no error message, only a wrong number.</li>
<li><b>The last cell.</b> The PC has 4 bits. After cell 15 it goes back to 0.</li></ul>`]]},
faq:[
["It can only add and subtract. How does it multiply?", `<p>With a loop. 7 × 3 is 7 + 7 + 7. So the program adds 7 to a sum, takes 1 away from a counter, and jumps back until the counter is 0. The zero flag tells it when to stop. That takes many ticks, but no new hardware. Small microcontrollers without a multiplier do it in software too, with a faster method: shift and add, one round for each bit. Bigger CPUs have a multiplier made of gates.</p>`],
["Why does it have only 16 bytes of memory?", `<p>Because the address has to fit into the instruction. A byte has 8 bits: 4 say what to do, and 4 say where. With 4 bits you can name 2⁴ = 16 cells. The usual way to more memory is a longer instruction. With a second byte for the address, it would be 256 cells, but then each of these instructions takes longer to fetch. Many home computers around 1980 used two bytes for an address and reached 65,536 cells.</p>`],
["How does the program get into the memory?", `<p>Here, by hand. You stop the clock, choose a cell with four switches, set the byte with eight others, and press a button. Then the next cell. After switching off, everything is gone. A real computer has a chip that keeps its content without power. The CPU starts at a fixed address in there. This first small program, the firmware, loads a bigger one from the drive, and that one starts the operating system.</p>`],
["Assembly, machine code, opcode: isn't that all the same?", `<p>No, but they belong together. Take one instruction. <code>ADD 15</code> is <b>assembly</b>, a spelling for people. <code>0010 1111</code> is <b>machine code</b>, the same instruction as a byte in memory. Its first half, <code>0010</code>, is the <b>opcode</b>: it says which instruction this is. The <b>microcode</b> isn't in your program at all. It's the list inside the CPU that says who writes and who copies in each tick of an ADD.</p>`],
["Does every CPU have microcode?", `<p>No. The list can also be built from gates. They look at the opcode and the tick, and switch on the right wires. That's called hard-wired control. It's fast, but nobody can change it later. Many RISC cores work like this, because their instructions are simple and regular. A big x86 core does both: gates decode the common instructions, and the complicated ones come from microcode.</p>`]],
myth:[
["<code>LDA 14</code> puts the number 14 into A", `It puts in what is in cell 14. The 14 is an address, like the number on a locker. For the number itself there's another instruction, often called <code>LDI</code>: <code>LDI 14</code> puts 14 into A. Many first programs fail because of this mix-up.`],
["An 8-bit computer can't calculate with numbers above 255", `Not in one step, but in several, as you do on paper with digits. It adds the lower bytes first. The carry flag keeps what is left over, and that goes into the sum of the upper bytes. With two bytes, it gets as far as 65,535.`],
["The computer knows which bytes are instructions and which are numbers", `A byte is only a byte. Whatever the program counter points to is taken for an instruction. The number 20 is <code>0001 0100</code>, and as an instruction that means LDA 4. So a program needs HLT at the end, before its numbers begin.`],
["You can turn up the clock as far as you like", `A tick has to be long enough for the values to arrive. The adder is slow, because a carry may have to go through all 8 places. If the next tick comes too early, A copies a sum that isn't finished. There's no warning, you only get a wrong number.`]]});
// ==== hw.quantum ====
MORE({id:"hw.quantum",
wk:{t:"A lock with eight positions: how wrong answers cancel out",
h:`<p>A lock has three switches, each up or down. That makes 8 positions, from 000 to 111, and only one of them opens it. You can't see which one. You can only ask about a position, and the lock says yes or no.</p>
<p>How many times do you have to ask? And what can three qubits do about it?</p>`,
steps:[
["1. The obvious way: one after the other", `<p>Ask about 000, then 001, and so on. With bad luck, the eighth is the right one. On average, you need 4.5 questions. With n positions, that's about n/2.</p>
<p>A normal computer can't do much better. A "no" rules out one position and tells you nothing else.</p>`],
["2. The obvious quantum idea, and why it fails", `<p>Three qubits can hold all 8 positions at once, each with its own amplitude. So ask about all of them in one go, and read off the right one?</p>
<p>At the start, all amplitudes are the same: 1/√8 = 0.354. The chance to measure a position is its amplitude squared: 0.125, so one in eight. If you measure now, you see one position at random. That's no better than guessing. A measurement shows a single position and never the whole list.</p>`],
["3. What to carry along: two numbers, and two moves", `<p>All the wrong positions are treated in the same way. So it's enough to follow two numbers: the amplitude of the right position, and the one that each wrong position has. A round has two moves:</p>
<ul><li><b>Flip.</b> The question to the lock is a part of the circuit. It turns round the sign of the right position's amplitude: 0.354 becomes −0.354. The squares are the same as before, so no chance has changed. But now the right one is different from the others.</li>
<li><b>Mirror.</b> Take the average of all 8 amplitudes, and mirror each one at it. What was far below the average is then just as far above.</li></ul>
<p>Nobody has to know the right position for that. The lock makes the mark, and the mirror treats all positions alike. (With a metal lock, this doesn't work. The question has to be a calculation that you can build from quantum gates, such as "does this key fit this message?")</p>`],
["4. Trace it", `<p>A flip and a mirror make one round. Here are three rounds:</p>
<table class="trace"><tr><th>move</th><th>right</th><th>wrong</th><th>chance</th></tr>
<tr><td>start</td><td>0.354</td><td>0.354</td><td>12.5%</td></tr>
<tr><td>flip</td><td>-0.354</td><td>0.354</td><td>12.5%</td></tr>
<tr><td>mirror</td><td>0.884</td><td>0.177</td><td>78.1%</td></tr>
<tr><td>flip</td><td>-0.884</td><td>0.177</td><td>78.1%</td></tr>
<tr><td>mirror</td><td>0.972</td><td>-0.088</td><td>94.5%</td></tr>
<tr><td>flip</td><td>-0.972</td><td>-0.088</td><td>94.5%</td></tr>
<tr><td>mirror</td><td>0.575</td><td>-0.309</td><td>33.0%</td></tr></table>
<p>The first mirror in numbers: the average is (7 · 0.354 − 0.354) / 8 = 0.265. The right one is 0.619 below it, so it lands 0.619 above: 0.884. The wrong ones were a little above, and land a little below.</p>
<p>After two rounds, you measure the right position in 94.5% of all cases. That is <b>interference</b>: for the wrong positions, plus and minus nearly cancel out.</p>
<p>Now look at the third round. The chance falls to 33%. More rounds don't make the answer safer, so you have to stop at the right moment.</p>`],
["5. The code", `<pre><code class="py">def chance(n, rounds):
    right = wrong = n ** -0.5  # all the same
    for _ in range(rounds):
        # flip
        right = -right
        # mirror
        average = (right + (n - 1) * wrong) / n
        right = 2 * average - right
        wrong = 2 * average - wrong
    return round(right ** 2, 3)

[chance(8, r) for r in range(4)]  # -&gt; [0.125, 0.781, 0.945, 0.33]</code></pre>
<p>This is a normal program that only calculates what the qubits would do. With Python libraries such as Qiskit or Cirq, you can build the same thing from quantum gates. Several companies also let you run small circuits on a real machine.</p>`],
["6. What does it cost?", `<p>This method is Grover's algorithm. Each round asks the lock once. Here is how many questions both ways need when there are more positions (one by one: on average):</p>
<table class="trace"><tr><th>positions</th><th>one by one</th><th>rounds</th></tr>
<tr><td>1,000</td><td>500</td><td>24</td></tr>
<tr><td>100,000</td><td>50,000</td><td>248</td></tr>
<tr><td>10,000,000</td><td>5,000,000</td><td>2,483</td></tr></table>
<p>A hundred times as many positions need only about ten times as many rounds. That's the square root: about 0.785 · √n. It's a real gain, but it isn't magic. And one round takes much longer than one question on a normal computer. Today it also makes errors. So for real searches, normal computers still win.</p>`],
["7. The cases to test", `<ul><li><b>A wrong answer.</b> After two rounds, 5.5% of the measurements are wrong. You notice it at once: ask the lock about the result. If it says no, run everything again.</li>
<li><b>Two positions open the lock.</b> Then the best moment comes earlier. With 2 right ones out of 8, one round gives 100%, and a second round brings it down to 25%. So it helps to know how many there are.</li>
<li><b>Much too many rounds.</b> The chance swings up and down like a pendulum. After 4 rounds it's 1.2%, and after 6 it's nearly 100%.</li></ul>`]]},
faq:[
["50 qubits have over a million billion amplitudes. Can I store that much data in them?", `<p>No. When you measure, you get one row of 50 zeros and ones, and the amplitudes are gone. So you can never read more than 50 bits out of it. The many amplitudes are there while the machine calculates, but nobody can look at them. That's why a quantum algorithm has to end in such a way that the few bits you do see are the ones you need. It isn't a better hard disk.</p>`],
["The news says: done in minutes, thousands of years for a supercomputer. Is that wrong?", `<p>The minutes are usually right, but the task was chosen for it. Often it is drawing random numbers from a quantum circuit. That's easy for a quantum computer and hard for a normal one, but few people need the result. The number of years is an estimate for the best method known at that time. More than once, somebody later found a much faster one. So don't look at the years. Ask what was calculated, and who needs it.</p>`],
["Can I send a message faster than light with two entangled qubits?", `<p>No. Say you measure your qubit and get 1. Now you know something about the other one, however far away it is. But you couldn't choose the 1, it came by chance. The person at the other end also sees only random numbers, with no message in them. You notice that the results fit together only when you compare them, for example on the phone. And a phone call isn't faster than light.</p>`],
["Why does a quantum computer have to be so cold?", `<p>Not all of them do. Many qubits are tiny superconducting circuits. They work at about 0.01 to 0.02 degrees above absolute zero, because even a little warmth would disturb their state. The golden thing in the pictures is mostly the refrigerator. Other machines hold single atoms in a vacuum, with lasers or electric fields, and don't have to cool the whole apparatus like that. But each of their steps usually takes longer.</p>`],
["I'm a developer. What do I have to do about post-quantum cryptography?", `<p>Don't write any of it yourself. Keep browsers, servers and TLS libraries up to date, because new versions bring the new key exchange. Then make a list: where do you use RSA or elliptic curves? Think of certificates, signatures, VPNs and old devices. Replacing them takes the most time. Start with data that has to stay secret for many years. AES-256 can stay, and so can passwords that are stored with a good hash.</p>`]],
myth:[
["A qubit is a normal bit, and we just don't know its value yet", `Then it would be like a coin under a cup. Toss a coin twice, and the result is still random. But a qubit that starts at 0 and goes through the H gate twice shows 0 every time (hardware errors aside), because the two ways to 1 cancel out. A normal bit with a hidden value doesn't behave like that.`],
["If I measure a qubit many times, I learn its amplitudes", `After the first measurement it's 0 or 1, and measuring again gives the same. So you have to prepare it again, say a thousand times, and count the results. Each of these runs is called a shot. That shows you the chances, but not the signs. And you can't copy the qubit first: an unknown state can't be copied.`],
["Post-quantum cryptography and quantum cryptography are the same thing", `The first is normal software. It runs on the phone that you have, and it's built on maths problems for which no fast quantum method is known. The second sends very weak light, down to single particles, so that two places can agree on a key. It needs special devices, and your browser doesn't use it.`],
["A quantum computer finds the best route for a delivery van at once", `For such puzzles, no fast quantum method is known. The method for the lock helps here too, but it gains only the square root. 20 stops have about 2.4 · 10¹⁸ orders, and the root of that is still over a billion. A clever normal program needs fewer steps.`]]});
