// ==== lld.ratelimiter ====
MORE({id:"lld.ratelimiter",
wk:{t:"A PIN with 4 digits: let Ria in at once, keep a robot busy for weeks",
h:`<p>A game protects each account with a PIN of 4 digits, so there are 10,000 possible PINs. A robot wants to get into Ria's account. It can try 10 PINs a second. Ria knows her PIN, but she often mistypes it twice. The server should let Ria in at once, and keep the robot out for weeks. Which limit can do both?</p>`,
steps:[
["1. The obvious way: a pause after each try", `<p>Without a limit, the robot needs 10,000 / 10 = 1,000 seconds. That is less than 17 minutes.</p>
<p>So let everybody wait 10 minutes after each try. Now the robot needs 69 days. But Ria mistypes once, and she has to wait 10 minutes too. If you make the pause shorter for her, it gets shorter for the robot as well. One number can't do both jobs.</p>`],
["2. What to carry along: tokens, and the time of the last try", `<p>Give each account a bucket with <b>5 tokens</b>. Each try costs one. Every <b>10 minutes</b> one token comes back, but there are never more than 5. Now there are two numbers, and each has its own job. The 5 is for people who mistype. The 10 minutes are for somebody who never stops.</p>
<p>And nobody has to go round and fill buckets. For each account, remember how many tokens were left and when that was. At the next try, work out what has come back since then.</p>`],
["3. Trace it", `<p>Ria logs in at minute 0. The robot starts at minute 25. "tokens" is what lies in the bucket before the try.</p>
<table class="trace"><tr><th>min</th><th>who</th><th>tokens</th><th>passes?</th><th>left</th></tr>
<tr><td>0</td><td>Ria</td><td>5</td><td>yes</td><td>4</td></tr>
<tr><td>0</td><td>Ria</td><td>4</td><td>yes</td><td>3</td></tr>
<tr><td>0</td><td>Ria</td><td>3</td><td>yes</td><td>2</td></tr>
<tr><td>25</td><td>robot</td><td>4.5</td><td>yes</td><td>3.5</td></tr>
<tr><td>25</td><td>robot</td><td>3.5</td><td>yes</td><td>2.5</td></tr>
<tr><td>25</td><td>robot</td><td>2.5</td><td>yes</td><td>1.5</td></tr>
<tr><td>25</td><td>robot</td><td>1.5</td><td>yes</td><td>0.5</td></tr>
<tr><td>25</td><td>robot</td><td>0.5</td><td>no</td><td>0.5</td></tr>
<tr><td>26</td><td>robot</td><td>0.6</td><td>no</td><td>0.6</td></tr>
<tr><td>30</td><td>robot</td><td>1</td><td>yes</td><td>0</td></tr></table>
<p>Ria is in at her third try and never notices the limit. Until minute 25, 2.5 tokens come back: 2 + 2.5 = 4.5. That gives the robot four tries. From then on it gets one try every 10 minutes, however fast it is.</p>`],
["4. The code", `<pre><code class="py">class Limiter:
    def __init__(self, size, every):
        self.size = size       # tokens in a full bucket
        self.every = every     # minutes until one comes back
        self.state = {}        # account -&gt; (tokens left, when)

    def wait(self, account, now):
        """0 if this try may pass, else the minutes to wait."""
        tokens, last = self.state.get(account, (self.size, now))
        tokens = min(self.size, tokens + (now - last) / self.every)
        if tokens &gt;= 1:
            self.state[account] = tokens - 1, now
            return 0
        self.state[account] = tokens, now
        return (1 - tokens) * self.every

def robot(limiter, account, pins):
    now = tried = 0
    while tried &lt; pins:
        pause = limiter.wait(account, now)
        if pause:
            now += pause
        else:
            tried += 1
    return now

minutes = robot(Limiter(5, 10), "ria", 10_000)
round(minutes / 60 / 24)  # -&gt; 69</code></pre>
<p><code>wait</code> doesn't only say no. It also says for how long. The server sends that back as <code>Retry-After</code>, in seconds. Our robot is polite and waits. An impatient one asks all the time, and doesn't get a single try more.</p>`],
["5. What the two numbers have done", `<p>The robot needs 69 days for all the PINs, not 17 minutes. That is as good as the pause in step 1, and on a normal day Ria doesn't wait at all.</p>
<p>On average, a robot finds the PIN halfway, after about 35 days. That is enough time to notice it: hundreds of wrong PINs for one account are a clear sign. Send Ria a message, and ask her to choose a new PIN.</p>
<p>There is a price. While the robot is at work, the bucket is nearly always empty for Ria too. One way out: a device from which she has logged in before gets a bucket of its own.</p>`],
["6. Now look at the key", `<p>What if the robot doesn't care whose account it opens? It takes 1,000 accounts and uses up the tries of each: 5 at once and then one every 10 minutes, so about 150 on the first day. That is 150 of 10,000 PINs, or 1.5 in 100. If the PINs are random, the robot opens about 15 of the 1,000 accounts on the first day. And no bucket has ever let too much through.</p>
<p>So one key isn't enough here. Count the tries for each <b>address</b> they come from as well. Always ask two questions: what do I count, and how could somebody get around it?</p>`],
["7. Cost, and the cases to test", `<p>Two numbers for each account and one small calculation for each try: O(1). Test a new account: 5 tries pass. Test an account after a long holiday: still 5, not 500. Test two accounts: they don't share a bucket. The time comes in as <code>now</code>, so no test has to wait for real minutes.</p>
<p>One test may surprise you. The bucket is empty, and somebody asks once a minute. At minute 10 there should be a token, but the answer is no. The reason: 0.1 added ten times, one after the other, is 0.9999999999999999 for a computer. If it matters, count in whole points: each minute brings 1 point, a try costs 10, and the bucket holds 50.</p>`]]},
faq:[
["How do I choose the two numbers?", `<p>Look at real traffic first. The bucket has to hold the largest burst of a normal user, for example 8 requests when one page opens. The refill is what your system can bear, shared among the clients that are active together. Then let the limiter only write down whom it would refuse, for a week or so. If you find normal users on that list, the numbers are too small.</p>`],
["Does the table of buckets grow for ever?", `<p>Not if you clean up. A full bucket says the same as no bucket: the next request starts with all the tokens. So you may delete a bucket as soon as nobody has used it for long enough to fill it up. In the example that is after 5 × 10 = 50 minutes. In Redis, set an expiry time of that length at each request, and the quiet keys disappear by themselves.</p>`],
["Can one client have two limits, per second and per day?", `<p>Yes, give it two buckets. A small one with a fast refill stops bursts. A large one with a slow refill keeps down what comes in over the whole day. But look into both before you take a token from either. Otherwise the first one pays, the second one says no, and a refused request has cost a token.</p>`],
["Should I refuse a request, or let it wait?", `<p>A server that others call should usually refuse at once, with 429 and <code>Retry-After</code>. Requests that wait fill its memory and its connections, and that is what the limit should prevent. In your own program it is the other way round. A job that sends 10,000 emails through a service with a limit should slow down and wait for its next token.</p>`],
["Which clock should the limiter use?", `<p>One that never jumps back. In a single Python process that is <code>time.monotonic()</code>. The normal clock, <code>time.time()</code>, can be set back when the computer corrects its time. Then <code>now - last</code> is negative and takes tokens away. If several servers share the buckets, use the clock of the shared store. In tests, hand in a clock that you move yourself.</p>`]],
myth:[
["One IP address is one person", `A whole school can show up as a single address, and one attacker can have thousands of them. So a limit per address must be higher than a limit per account, and it can't be the only one. If you know who is asking, count the account or the API key.`],
["With a limit of 100 a minute, never more than 100 pass in a minute", `Not with a token bucket. A full bucket of 100 lets 100 through at once, and in the same minute nearly 100 more tokens come back. The average is right, a single minute may not be. If no minute may have more than 100, use a sliding log.`],
["A rate limiter stops a DDoS attack", `It helps against one loud client. In a DDoS attack, thousands of machines send at the same time, and each of them can stay below its limit. A refused request costs something too: it has to be received, read and answered. Such a flood has to be stopped earlier, in the network in front of your servers.`],
["A rate limit and a quota are the same", `A rate limit protects the system from too much at once, and it forgives after a short time. A quota is how much a customer's plan allows in total, such as 10,000 calls a month. It has to be exact and survive a restart, so it belongs in the database, next to the bill.`]]});
// ==== lld.logger ====
MORE({id:"lld.logger",
wk:{t:"A logger with a dashcam: details only when something breaks",
h:`<p>An online shop writes down what it does. At night, order 17 fails. These were the last messages of the program:</p>
<table><tr><th>No.</th><th>Level</th><th>Message</th></tr>
<tr><td>1</td><td>INFO</td><td>order 16</td></tr>
<tr><td>2</td><td>DEBUG</td><td>price 25</td></tr>
<tr><td>3</td><td>DEBUG</td><td>total 25</td></tr>
<tr><td>4</td><td>INFO</td><td>order 17</td></tr>
<tr><td>5</td><td>DEBUG</td><td>price 40</td></tr>
<tr><td>6</td><td>DEBUG</td><td>coupon -50</td></tr>
<tr><td>7</td><td>DEBUG</td><td>total -10</td></tr>
<tr><td>8</td><td>ERROR</td><td>card refused</td></tr></table>
<p>Which of them should be in the log file in the morning?</p>`,
steps:[
["1. The obvious way: choose one level for the file", `<p>With the level INFO, the file has the lines 1, 4 and 8. It says: order 17, card refused. But why? Nobody can tell.</p>
<p>With the level DEBUG, everything is there. But imagine a busy shop with 100 orders a second and 20 details for each. That makes 100 × 20 × 86,400 = 172,800,000 lines a day, and nearly all of them are about orders that went well.</p>
<p>The real trouble: you have to choose the level <b>before</b> you know what will happen.</p>`],
["2. What to carry along: the last few details", `<p>A dashcam in a car has the same problem. It films all the time, and when its memory is full, it records over the oldest part. But if there is a crash, it keeps the film.</p>
<p>A handler can do that too. INFO and above go to the file, as always. DEBUG messages go into a small memory with space for 3. When a fourth one comes, the oldest falls out. When an ERROR comes, the handler first writes what is in the memory, and then the error.</p>`],
["3. Trace it", `<p>The last two columns show only the numbers of the messages.</p>
<table class="trace"><tr><th>message</th><th>memory</th><th>to the file</th></tr>
<tr><td>1 INFO order 16</td><td>-</td><td>1</td></tr>
<tr><td>2 DEBUG price 25</td><td>2</td><td>-</td></tr>
<tr><td>3 DEBUG total 25</td><td>2 3</td><td>-</td></tr>
<tr><td>4 INFO order 17</td><td>2 3</td><td>4</td></tr>
<tr><td>5 DEBUG price 40</td><td>2 3 5</td><td>-</td></tr>
<tr><td>6 DEBUG coupon -50</td><td>3 5 6</td><td>-</td></tr>
<tr><td>7 DEBUG total -10</td><td>5 6 7</td><td>-</td></tr>
<tr><td>8 ERROR card refused</td><td>-</td><td>5 6 7 8</td></tr></table>
<p>The details of order 16 were in the memory for a while. Then they fell out and never touched the disk. The details of order 17 are saved, because an error came before they could fall out.</p>`],
["4. The code", `<pre><code class="py">from collections import deque

DEBUG, INFO, ERROR = 10, 20, 40

class File:                              # stands in for a real file
    def __init__(self):
        self.lines = []
    def handle(self, level, msg):
        self.lines.append(msg)

class Dashcam:
    def __init__(self, size, target):
        self.last, self.target = deque(maxlen=size), target
    def handle(self, level, msg):
        if level &lt; INFO:
            self.last.append((level, msg))   # the oldest falls out
            return
        if level &gt;= ERROR:
            for old in self.last:
                self.target.handle(*old)
            self.last.clear()
        self.target.handle(level, msg)

class Logger:
    def __init__(self, level, handlers):
        self.level, self.handlers = level, handlers
    def log(self, level, msg):
        if level &gt;= self.level:
            for h in self.handlers:
                h.handle(level, msg)

file = File()
log = Logger(DEBUG, [Dashcam(3, file)])
log.log(INFO, "order 16")
log.log(DEBUG, "price 25")
log.log(DEBUG, "total 25")
log.log(INFO, "order 17")
log.log(DEBUG, "price 40")
log.log(DEBUG, "coupon -50")
log.log(DEBUG, "total -10")
log.log(ERROR, "card refused")
file.lines[2:5]  # -&gt; ['price 40', 'coupon -50', 'total -10']</code></pre>
<p>The <code>Logger</code> has nothing new in it. It doesn't know what its handlers do. The whole idea sits in one new class. It has another handler inside and the same method <code>handle</code>, so it fits wherever a handler fits. You know that from the start of this chapter: it's a Decorator.</p>`],
["5. Read the file in the morning", `<p>After "order 17" the file says: price 40, coupon -50, total -10, card refused. Now the reason is easy to see. The coupon took 50 off a price of 40, and no card can pay -10. The card was never the problem.</p>
<p>And order 16, which went well, has cost one single line.</p>`],
["6. What it costs", `<p>The logger has to let DEBUG through now. So every detail costs a little time and memory, even if it is thrown away. Keep that small: put only the pieces into the memory, such as <code>("price %s", 40)</code>, and make the text when the line is really written. That works for numbers and strings. A list that changes in the meantime would show its later content.</p>
<p>And a real server works on many orders at the same time. Then the last 3 details may belong to three other orders. So give each request a memory of its own, with space for some hundred lines.</p>
<p>Python has a relative of this class: <code>logging.handlers.MemoryHandler</code>. But it doesn't forget. When its memory is full, it writes everything.</p>`],
["7. The cases to test", `<p>Two errors, one right after the other: the second one must not write the old details again. That is why <code>clear()</code> is there. An error as the very first message: the file gets that one line. Two details and then an error: three lines, although the memory has space for more.</p>
<p>And know the limit. If the power fails, no error comes, and the memory is lost. What you can't afford to lose has to be written at once.</p>`]]},
faq:[
["Why does every line appear twice?", `<p>Usually two loggers of one family both have a handler. <code>app.db</code> writes the line and passes it up, and the handler of <code>app</code> writes it again. Put the handlers only on the logger at the top, or stop the passing on with <code>propagate = False</code>. The other common reason: the set-up code has run twice, so the logger has two handlers that write to the same place.</p>`],
["I set the logger to DEBUG and still see no DEBUG messages. Why?", `<p>A message has to pass two gates. The logger lets it through now, but the handler has a level of its own, and that may still be INFO. Or there is no handler at all, neither here nor further up. Then Python uses a reserve that prints only WARNING and above. So check both: the level of the handler, and whether there is one.</p>`],
["Which level do I use for what?", `<p>Ask who should react. ERROR: something failed, and somebody has to look at it. WARNING: strange, but the program can go on, for example with a second try. INFO: a normal event that you want to find later, such as "order 17 paid". DEBUG: details for the person who searches for a mistake. If nobody has to react, don't call it an ERROR.</p>`],
["Should a library that I write set up the logging?", `<p>No. A library gets a logger with its own name and writes its messages, and that's all. Handlers, levels and formats belong to the application that uses it. Otherwise every library brings its own format, and whoever uses yours has to undo your settings before they can send the lines to another place.</p>`],
["Where do the logs go when my program runs in a container?", `<p>Write them to the standard output, like <code>print</code> does. Outside, a collector can gather the lines of all containers in one place, where you can search them. A file inside a container disappears together with it. The design stays the same: only the handler is another one, and rotation is a job for the platform.</p>`]],
myth:[
["More log lines are always better", `Every line costs space and money, and it costs time for the person who searches at night. Often one line for each request is best, with all the facts in it: who, what, how long, and how it ended. Ten lines with one fact each are harder to put together.`],
["When I catch an error, I should log it and raise it again", `Then every layer above does the same, and one failure looks like five. Decide in each place: either you deal with the error, and then you log it, or you pass it on and say nothing. Log it once, where somebody finally deals with it.`],
["A queue in the background makes logging free", `The caller doesn't wait for the disk any more, that is true. But the lines wait in memory. If the program crashes, the last ones can be lost, and those are the ones you need most. So empty the queue when the program ends, and write errors at once.`],
["It's in the log, so we have a record of it", `Log lines can be dropped when there are too many, and old files are deleted. If the business needs to know who changed a price and when, that is data. It belongs in a table of the database, written in the same transaction as the change.`]]});
// ==== lld.atm ====
MORE({id:"lld.atm",
wk:{t:"Nia mistypes once, and the machine keeps her card",
h:`<p>A cash machine keeps a card after three wrong PINs. This morning, somebody finds card A in the street, types two wrong PINs and takes the card out again. Next comes Nia with her own card, B. She mistypes once, and the machine keeps her card. But it was her first mistake!</p>
<p>What went wrong inside? And where does the number of wrong PINs belong?</p>`,
steps:[
["1. The obvious way: the machine counts", `<pre><code class="py">class ATM:
    def __init__(self):
        self.wrong = 0                  # made once, at the start

    def pin(self, right):
        self.wrong = 0 if right else self.wrong + 1
        if self.wrong == 3:
            self.wrong = 0
            return "card kept"
        return "go on"

atm = ATM()
first, second = atm.pin(False), atm.pin(False)    # card A
nia = atm.pin(False)                              # card B
first, second, nia  # -&gt; ('go on', 'go on', 'card kept')</code></pre>
<p>The count lives as long as the machine. Nobody has set it back to 0 when card A came out. So Nia starts with two mistakes that she never made. With one customer, all is well. Only the second one shows the bug.</p>`],
["2. The first repair: a new count for each visit", `<p>So set the count to 0 whenever a card goes in. Nia is fine now. But look at card A. The finder types two wrong PINs, takes the card out and puts it in again. The count is 0, and there are two new tries. After 5,000 visits, all 10,000 PINs have been tried, and the machine has never counted to three.</p>
<p>The first count forgets too late, and Nia pays for it. The second one forgets too early, and the thief is happy.</p>`],
["3. What to ask: who does this value belong to?", `<p>A value should live exactly as long as the thing that it belongs to. Go through everything that the program has to remember:</p>
<table><tr><th>value</th><th>belongs to</th><th>lives until</th></tr>
<tr><td>number of notes</td><td>the machine</td><td>the machine is taken away</td></tr>
<tr><td>step, amount, language</td><td>the visit</td><td>the card comes out</td></tr>
<tr><td>wrong PINs</td><td>the card</td><td>the right PIN is typed</td></tr></table>
<p>And a card goes from machine to machine. The example in the lesson keeps the count in the only machine that it has. With a second machine, that isn't enough: there the count would start at 0. So it must be in a place that every machine can ask: at the bank, or on the chip of the card. We take the bank.</p>`],
["4. Three counts side by side", `<p>This is the same morning. At the end, card A goes in once more. The last three columns show the count if it lives in the machine, in the visit, or at the bank. A dash means that the machine has kept the card already, so this try doesn't happen:</p>
<table class="trace"><tr><th>card</th><th>PIN</th><th>machine</th><th>visit</th><th>bank</th></tr>
<tr><td>A</td><td>wrong</td><td>1</td><td>1</td><td>1</td></tr>
<tr><td>A</td><td>wrong</td><td>2</td><td>2</td><td>2</td></tr>
<tr><td>B</td><td>wrong</td><td>kept</td><td>1</td><td>1</td></tr>
<tr><td>B</td><td>right</td><td>-</td><td>0</td><td>0</td></tr>
<tr><td>A</td><td>wrong</td><td>1</td><td>1</td><td>kept</td></tr></table>
<p>The first way keeps the wrong card, and the second one keeps none. Only with the count at the bank is card A kept, and Nia gets her money.</p>`],
["5. The code", `<pre><code class="py">class Bank:                             # one for all machines
    def __init__(self, pins):
        self.pins = pins
        self.wrong = dict.fromkeys(pins, 0)

    def check(self, card, pin):
        if self.wrong[card] &lt; 3 and pin == self.pins[card]:
            self.wrong[card] = 0
            return "ok"
        self.wrong[card] += 1
        return "again" if self.wrong[card] &lt; 3 else "keep"

class Visit:                            # one for each card put in
    def __init__(self, bank, card):
        self.bank, self.card = bank, card
        self.step = "pin"

    def pin(self, pin):
        if self.step != "pin":
            return "not now"
        answer = self.bank.check(self.card, pin)
        if answer != "again":
            self.step = "menu" if answer == "ok" else "end"
        return answer

bank = Bank({"A": "3907", "B": "6142"})
morning = [("A", ["1111", "1234"]),
           ("B", ["6124", "6142"]),
           ("A", ["0000"])]
answers = []
for card, pins in morning:
    visit = Visit(bank, card)
    answers += [visit.pin(pin) for pin in pins]
answers  # -&gt; ['again', 'again', 'again', 'ok', 'keep']</code></pre>
<p>Now each value has its home. The bank has one count for each card. The step is in the <code>Visit</code>, and it is gone when the card comes out. <code>pin</code> looks at the step first: after the right PIN, it says "not now". (The PINs stand here as plain text only so that you can follow. A real bank never stores them like that.)</p>`],
["6. Why a class for the visit?", `<p>You could also keep the step, the amount and the language in the machine, and set them all back when the card comes out. That works until somebody adds a field next year and forgets to set it back. Then a customer sees the amount that the last one typed.</p>
<p>With a new object for each visit, this can't happen. What belongs to the visit goes away with it. The lesson calls this object the <b>session</b>.</p>
<p>In an interview, this question helps you to find your classes: values that live for the same time often belong in the same class.</p>`],
["7. Cost, and the cases to test", `<p>Each PIN costs one question to the bank. In this design the machine has to ask there anyway, because it doesn't know the PIN.</p>
<ul><li>Two customers, one after the other, at the same machine. Many tests start with a new object each time, so they never find this bug.</li>
<li>One card at two machines: the count goes on.</li>
<li>Two mistakes, the right PIN, two mistakes: the card isn't kept.</li>
<li>Three mistakes, and then the right PIN with a copy of the card: the bank still says "keep". Otherwise a lucky fourth guess would open the account.</li></ul>`]]},
faq:[
["Does the card come out before the money, or after it?", `<p>Both exist, but many machines give the card back first. People walk away as soon as they have what they came for, and that is the money. With the card first, fewer cards are forgotten. In your design that is a small change: other arrows between the same states. It is a good example of why the order should be written down in one place.</p>`],
["What if the customer walks away in the middle?", `<p>Every state needs a way out by time. If nobody presses a key for a while, the machine ends the visit and pushes the card out. If nobody takes the card, many machines pull it in again and keep it. So "time is up" is an event like a key press, and every state has to say what it does then. In an interview, name it yourself: it is easy to forget.</p>`],
["Who checks the limit for one day: the machine or the bank?", `<p>The bank. You could go to five machines on the same day, and none of them knows about the others. The machine has limits of its own, and they come from the hardware: which notes are inside, and how many fit through the slot at once. It checks these first, and asks the bank last. A no from the machine costs nothing, but money that the bank has taken must be put back.</p>`],
["The power fails while the notes come out. How does the machine find out what happened?", `<p>It keeps a journal, a small file on its disk. Before each step it writes down what comes next: "asking the bank", "giving 100". At the end it writes "done". After the restart it reads the last line. If that is "giving 100", the journal can't tell whether the notes are out. So the machine has to look: at a sensor in the slot, or at what is left in the drawer. If the notes are still there, it tells the bank to put the money back.</p>`],
["Why should a withdrawal be an object, and not only a method call?", `<p>A call is gone when it returns. An object stays: it has a number, an amount, a time and a status. You can write it into the journal, print it on the receipt, repeat it, or undo it. And a deposit or a question about the balance can be handled the same way. That is the Command pattern.</p>`]],
myth:[
["If the state machine is right, the money is right too", `The state machine only says which step may come next. It can't stop a power cut between two steps, and it knows nothing about a second machine that uses the same account. For the money you need more: a number for each withdrawal, and a way to undo it.`],
["The machine looks at my balance and then takes the money", `Those would be two steps, and in between somebody could empty the same account at another machine. The bank does both at once: "take 100, but only if there are at least 100". The machine only hears yes or no.`],
["Cancel works at any time", `Only until the machine asks the bank. From then on the money is moving, and one key can't call it back. So "cancel" is an event like the others. In some states it pushes the card out, and in others it does nothing. The state machine has to say which.`],
["To undo a withdrawal, add the money to the account again", `"Add 100" can happen twice by accident, for example when the answer gets lost and the machine asks again. Then you are 100 richer. "Undo number 7" can't happen twice: the bank sees that number 7 is undone already. So always name the withdrawal that you want to undo.`]]});
// ==== lld.notify ====
MORE({id:"lld.notify",
wk:{t:"Rosa has chosen Spanish, and her SMS comes in English",
h:`<p>A shop sends two kinds of news: "sent" (your parcel has left) and "late" (it comes tomorrow). They go out by SMS and by email, in English and in Spanish. Rosa has set her phone to Spanish, as people speak it in Mexico. But her SMS comes in English, although the shop has the Spanish text!</p>
<p>Where does it get lost? And how do you find all mistakes of this kind before a customer does?</p>`,
steps:[
["1. The obvious way: ifs and an else", `<pre><code class="py">def text(news, channel, lang):
    if news == "sent" and channel == "sms":
        if lang == "es":
            return "El paquete 7 está en camino."
        else:
            return "Parcel 7 is on its way."
    # and so on for all the other texts

text("sent", "sms", "es-MX")  # -&gt; 'Parcel 7 is on its way.'</code></pre>
<p>Rosa's phone says <code>es-MX</code>: Spanish, Mexico. That isn't equal to <code>es</code>, so she lands in the <code>else</code>. And nobody notices, because there is no error: an SMS has gone out.</p>
<p>The heap of ifs also grows quickly. Two kinds of news, two channels and two languages make 2 × 2 × 2 = 8 texts. With a third channel and a third language there are 18. Who can still see if one is missing?</p>`],
["2. What to carry along: a table and a row", `<p><b>A table.</b> Take the texts out of the code. Each one gets a key with three parts: news, channel, language. So <code>sent/sms/es</code> is the Spanish SMS that says "your parcel has left". Many projects keep such texts in files with names like this.</p>
<p><b>A row of languages for each customer.</b> Start with the exact wish. Then cut off the last part, again and again, until nothing is left. At the end comes English, the language in which every text must exist. For Rosa the row is <code>es-MX</code>, <code>es</code>, <code>en</code>. The first one that is in the table wins.</p>`],
["3. Trace four messages", `<p>The search stops at the first text that exists. So the last language in each row is the one that goes out:</p>
<table class="trace"><tr><th>message</th><th>wish</th><th>looks for</th></tr>
<tr><td>sent/sms</td><td>es-MX</td><td>es-MX, es</td></tr>
<tr><td>sent/sms</td><td>en-GB</td><td>en-GB, en</td></tr>
<tr><td>sent/sms</td><td>de</td><td>de, en</td></tr>
<tr><td>late/sms</td><td>es-MX</td><td>es-MX, es, en</td></tr></table>
<p>The first row is Rosa's SMS, and now it is in Spanish. In the third row, somebody wants German, and the shop has none. Here English is better than nothing. But look at the last row. Rosa gets English again, because nobody has written this SMS in Spanish yet.</p>`],
["4. The code for one message", `<pre><code class="py">TEXTS = {
    "sent/sms/en": "Parcel {nr} is on its way.",
    "sent/sms/es": "El paquete {nr} está en camino.",
    "late/sms/en": "Parcel {nr} is late. It comes tomorrow.",
}

def languages(wish):                    # "es-MX": es-MX, es, en
    row = []
    while wish:
        row.append(wish)
        wish = wish.rpartition("-")[0]  # cut off the last part
    return row if "en" in row else row + ["en"]

def write(message, wish, **fields):
    for lang in languages(wish):
        text = TEXTS.get(f"{message}/{lang}")
        if text:
            return text.format(**fields)
    raise LookupError(f"{message} has no English text")

write("sent/sms", "es-MX", nr=7)  # -&gt; 'El paquete 7 está en camino.'</code></pre>
<p><code>rpartition("-")[0]</code> is everything before the last dash. If there is no dash, it is empty, and the loop ends. Look at what isn't there: no <code>if</code> for a language or a channel. A new language is only new texts.</p>`],
["5. The gaps that nobody hears about", `<p>The row of languages has a price: it hides gaps. If the Spanish text is missing, Rosa gets English, and the program sees no problem.</p>
<p>There is a second kind of mistake. In the Spanish email, somebody has translated the field too: <code>{nombre}</code> instead of <code>{name}</code>. The program doesn't know such a field, so the first Spanish email stops with a <code>KeyError</code>.</p>
<p>Don't wait for that customer. Let a test fill in every text once, with sample data, before the program goes live. Here is its report, and "nombre?" means that it doesn't know this field:</p>
<table class="trace"><tr><th>message</th><th>en</th><th>es</th></tr>
<tr><td>sent/sms</td><td>ok</td><td>ok</td></tr>
<tr><td>sent/email</td><td>ok</td><td>nombre?</td></tr>
<tr><td>late/sms</td><td>ok</td><td>missing</td></tr>
<tr><td>late/email</td><td>ok</td><td>ok</td></tr></table>`],
["6. The test in code", `<pre><code class="py">TEXTS = {
    "sent/sms/en": "Parcel {nr} is on its way.",
    "sent/sms/es": "El paquete {nr} está en camino.",
    "sent/email/en": "Hello {name}, parcel {nr} is on its way.",
    "sent/email/es": "Hola {nombre}, el paquete {nr} está en camino.",
    "late/sms/en": "Parcel {nr} is late. It comes tomorrow.",
    "late/email/en": "Hello {name}, parcel {nr} comes tomorrow.",
    "late/email/es": "Hola {name}, el paquete {nr} llega mañana.",
}

def check(text):
    if text is None:
        return "missing"
    try:
        text.format(name="Rosa", nr=7)
    except KeyError as err:
        return err.args[0] + "?"        # the unknown field
    return "ok"

bad = {}
for message in ("sent/sms", "sent/email", "late/sms", "late/email"):
    for lang in ("en", "es"):
        result = check(TEXTS.get(f"{message}/{lang}"))
        if result != "ok":
            bad[f"{message}/{lang}"] = result
bad  # -&gt; {'sent/email/es': 'nombre?', 'late/sms/es': 'missing'}</code></pre>
<p>The test asks for the exact language, without the row. That is why it finds the gap that <code>write</code> hides.</p>`],
["7. Cost, and the cases to test", `<p>One message costs a few lookups in a dict. Next to the sending, nobody notices that. The test is fast too: 50 kinds of news, 4 channels and 20 languages are 4,000 texts, and they are checked in less than a second.</p>
<ul><li><code>es_MX</code> with an underscore: some systems write it like that. Then this code finds only English. So change <code>_</code> to <code>-</code> first.</li>
<li><code>zh-Hant-TW</code>, Chinese in the traditional script for Taiwan: three parts, and the loop cuts off one at a time.</li>
<li>No wish at all, an empty string: English.</li>
<li>A translation that has lost its <code>{nr}</code>: <code>format</code> doesn't complain. So compare the fields of each text with those of the English one.</li></ul>
<p>And when the program is live, write a line into the log whenever somebody gets another language than the one they wanted.</p>`]]},
faq:[
["What goes into the key that stops duplicates?", `<p>Everything that makes it another message: the event, the person and the channel, such as <code>event-913 / rosa / sms</code>. Without the person, only the first of 300 people hears that the concert is off. Without the channel, a failed SMS is never tried again once the email is out. Leave out the text: an order can be late twice, in the same words. And give the event its number once, where it happens. If every call makes up a new one, each repeat looks new.</p>`],
["Is a channel a Strategy or an Adapter?", `<p>Often both, seen from two sides. The notifier has several objects with the same method and picks one while it runs: that is Strategy. Inside, the class wraps the library of a provider, with its own names and errors, and makes it look like <code>send(user, message)</code>: that is Adapter. In an interview, say which side you mean. Observer is a third thing: it is how the notifier hears of an event at all.</p>`],
["An email has a subject, an SMS doesn't. How can both have the same <code>send</code>?", `<p>Pass a small object with the finished parts, not a string. The template of each channel makes exactly the parts that this channel needs: subject and text for an email, title, text and link for a push, only a text for an SMS. The notifier hands the object on and doesn't look inside. If you add <code>subject=None</code> to <code>send</code> instead, every channel soon has parameters that mean nothing to it.</p>`],
["What should <code>send</code> give back: True or False?", `<p>That isn't enough, because there are two kinds of no. "The provider is busy" means: try again later. "This number doesn't exist" means: never try again, and take the number off the list. With only <code>False</code>, the notifier has to treat both in the same way. Then it writes to a dead number again and again, or it gives up too early. So return one of three values, for example from an enum: sent, later, never.</p>`],
["Isn't one switch for each channel enough?", `<p>No, because people think in kinds of news. Rosa wants an SMS when her parcel comes, but no SMS with offers. So a switch belongs to a pair: kind of news and channel. Some news has no switch at all, such as "your password was changed". And for adverts, the switch often has to be off at the start: in many countries you need a yes before you may send the first one.</p>`]],
myth:[
["With a key, nobody ever gets a message twice", `The program sends, and then it writes down the key. If it stops between the two, the next try sends again. If it writes first and then sends, a message may never go out. So a key makes repeats rare, but not impossible. Decide for each kind of news what is worse, twice or never.`],
["An SMS has room for 160 letters", `Only if all of them come from a small basic alphabet. One emoji is enough, and often even an "á", and there is room for only 70. A longer text goes out in several parts, and each part costs money. So let the test of your texts count the letters too.`],
["A new channel is only one new class", `The class is the small part. You also need the texts in every language, an address for each user, a new switch in the settings, and often people's permission. The good news is that no other class has to change.`],
["Each user has one address for each channel", `For email, perhaps. But for push, every phone and every tablet has an address of its own, and it can change, for example when the app is installed again. So keep a list for each user and channel, and remove an address when the provider says that it no longer exists.`]]});
// ==== lld.concurrency ====
MORE({id:"lld.concurrency",
wk:{t:"Four orders, four drinks, and still nobody made the tea",
h:`<p>In a café, all orders go on one list: <code>latte, tea, cocoa, mocha</code>. Ana and Ben both work from it. In the program, each of them is a thread. Every order must be made exactly once, and a drink takes two minutes. How do they share the list?</p>`,
steps:[
["1. The obvious way: make it, then cross it off", `<pre><code class="py">orders = ["latte", "tea", "cocoa", "mocha"]
made = []

def work():
    while orders:
        # read, make, cross off
        drink = orders[0]
        made.append(drink)
        orders.pop(0)

work()
made  # -&gt; ['latte', 'tea', 'cocoa', 'mocha']</code></pre>
<p>That's how people do it: you cross something off when it is done. As long as Ana works alone, all is well. Now Ben comes to help, so a second thread runs <code>work</code> on the same list.</p>`],
["2. Trace it with two people", `<table class="trace"><tr><th>step</th><th>who</th><th>does what</th><th>list afterwards</th></tr>
<tr><td>1</td><td>Ana</td><td>reads: latte</td><td>latte, tea, cocoa, mocha</td></tr>
<tr><td>2</td><td>Ben</td><td>reads: latte</td><td>latte, tea, cocoa, mocha</td></tr>
<tr><td>3</td><td>Ana</td><td>crosses off: latte</td><td>tea, cocoa, mocha</td></tr>
<tr><td>4</td><td>Ben</td><td>crosses off: tea</td><td>cocoa, mocha</td></tr>
<tr><td>5</td><td>Ana</td><td>reads: cocoa</td><td>cocoa, mocha</td></tr>
<tr><td>6</td><td>Ben</td><td>reads: cocoa</td><td>cocoa, mocha</td></tr>
<tr><td>7</td><td>Ana</td><td>crosses off: cocoa</td><td>mocha</td></tr>
<tr><td>8</td><td>Ben</td><td>crosses off: mocha</td><td>empty</td></tr></table>
<p>Two lattes and two cocoas. Nobody made the tea or the mocha, and both are crossed off. When Ben read the first line, it said latte. When he crossed off the first line, it was the tea.</p>
<p>Four orders, four drinks: whoever only counts sees nothing wrong. And this is just one way it can go. Another time five drinks come out, and one thread ends with an error. The result depends on who comes when. That is a <b>race condition</b>.</p>`],
["3. First repair: lock everything", `<p>Only one thread at a time can hold a lock, and the others wait. So take the lock, read the first line (if there is one), make the drink, cross it off, and give the lock back. Now every order is made exactly once.</p>
<p>But look at Ben. While Ana makes the latte, he stands next to her and waits for the lock, two whole minutes. Then one of them makes the tea, and again the other one waits. Two people are at work, and together they get as much done as one.</p>`],
["4. Which lines belong together?", `<p>Ask of each line: does it need the list?</p>
<ul><li>Read the first line: yes.</li>
<li>Make the drink: no.</li>
<li>Cross off the first line: yes, and it must still be the line that you have read.</li></ul>
<p>So the slow line stands between two lines that belong together. Change the order: <b>cross it off first, then make it</b>. Now reading and crossing off are one short step, "take an order":</p>
<table class="trace"><tr><th>step</th><th>who</th><th>does what</th><th>list afterwards</th></tr>
<tr><td>1</td><td>Ana</td><td>takes: latte</td><td>tea, cocoa, mocha</td></tr>
<tr><td>2</td><td>Ben</td><td>takes: tea</td><td>cocoa, mocha</td></tr>
<tr><td>3</td><td>Ana</td><td>takes: cocoa</td><td>mocha</td></tr>
<tr><td>4</td><td>Ben</td><td>takes: mocha</td><td>empty</td></tr></table>
<p>Whoever has taken an order is the only one who has it, and can make it in peace.</p>`],
["5. The code", `<pre><code class="py">from threading import Lock, Thread

class Bar:
    def __init__(self, orders):
        self.orders = list(orders)
        self.made = []
        self.lock = Lock()

    def take(self):
        # one single step
        with self.lock:
            if self.orders:
                return self.orders.pop(0)
            return None

    def work(self):
        drink = self.take()
        while drink is not None:
            # slow, no lock
            self.made.append(drink)
            drink = self.take()

bar = Bar(["latte", "tea", "cocoa", "mocha"])
team = [Thread(target=bar.work) for _ in range(2)]
for t in team:
    t.start()
for t in team:
    t.join()
sorted(bar.made)  # -&gt; ['cocoa', 'latte', 'mocha', 'tea']</code></pre>
<p>The lines under <code>with self.lock:</code> are the <b>critical section</b>. Only the look and the crossing off are in there, and nothing slow.</p>
<p>Which drink is ready first can change from run to run, so the last line sorts them. But each one is there exactly once, every time. (Run it on your own computer: the Python in the browser has no real threads.)</p>
<p>Both threads also write to <code>made</code>, without a lock. That is all right: a single <code>append</code> is safe between Python's threads, and it doesn't depend on an earlier look at the list.</p>`],
["6. What the short lock is worth", `<p>On a busy morning there are 12 orders, and each drink takes 2 minutes. After how many minutes is everything done?</p>
<table class="trace"><tr><th>people</th><th>lock round everything</th><th>lock round taking</th></tr>
<tr><td>1</td><td>24</td><td>24</td></tr>
<tr><td>2</td><td>24</td><td>12</td></tr>
<tr><td>3</td><td>24</td><td>8</td></tr></table>
<p>With the big lock, more people don't help, because only one of them can work at a time. With the short lock, two people need half the time, and three need a third. (Taking an order is so quick that the table leaves it out.)</p>
<p>In a program, threads save time like this when the slow part is <b>waiting</b>, for the network or for a disk. If it is pure calculating, standard Python lets only one thread run at a time (that's the GIL). Then use several processes instead.</p>`],
["7. The cases to test", `<p>Don't count the drinks, compare them: <code>sorted(bar.made) == sorted(orders)</code>. In step 2, the number was right and the drinks were wrong. Then test an empty list, more people than orders, and two guests who both want tea: that must give two teas.</p>
<p>In a real program you'd rarely write this class. Python's <code>queue.Queue</code> has the short lock inside: <code>get()</code> takes one item in one step, and waits if there is none. The rule behind it works for a parking spot, a seat or a job as well. First take it, in one step. Then do the slow part.</p>`]]},
faq:[
["Can't I just keep the lock until the customer has paid?", `<p>No. While one thread holds the lock, everybody else who needs it stands still. If paying takes three minutes, they all wait three minutes. If the answer from the bank never comes, they wait for ever. A <b>hold</b> is something else: a note in the data, "A1 is Ana's until 10:05". You need the lock only while you look and write that note. Everybody else hears at once that A1 is taken, and after 10:05 the note no longer counts.</p>`],
["One lock for everything, or one for each seat?", `<p>Start with one. It is hard to get wrong, and if the locked part only looks and writes, it is over in a moment. Take one lock per seat when threads wait for each other although they want different seats. That has a price. Whoever books two seats now needs two locks, always in the same order. And to count the free seats exactly, you must hold every lock at once, or keep a number that has a lock of its own. In an interview, say when you would change.</p>`],
["I have only one lock. How can my program still freeze?", `<p>Usually like this: a method takes the lock and then calls a second method that takes the same lock. A plain <code>Lock</code> doesn't care that it is the same thread, so the thread waits for itself, for ever. Let only the methods that are called from outside take the lock, and put shared work into inner ones without it, such as <code>_is_free()</code>. Or use <code>threading.RLock</code>: the thread that holds it may take it again.</p>`],
["What if a thread crashes after it has taken an order?", `<p>Then the order is off the list, and nobody makes it. A hold helps here too: don't delete the line, write "Ana, until 10:05" next to it. When the drink is ready, delete it. When the time is up, somebody else may take it. Many message queues work like this. The price: if Ana was only slow, the drink is made twice. So making it twice must do no harm, or Ana has to check, before she serves it, that the order is still hers.</p>`],
["Why <code>with lock:</code>? I can call <code>acquire()</code> and <code>release()</code> myself.", `<p>You can, but then you need <code>try</code> and <code>finally</code> as well. Without them, an error after <code>acquire()</code> means that the program never gets to <code>release()</code>, and everybody else waits for ever. <code>with lock:</code> gives the lock back however the block ends: at its last line, with a <code>return</code> or with an error. One thing it can't repair: if you had changed only half of the data by then, it stays like that. So check everything first, and change things at the end of the block.</p>`]],
myth:[
["With a lock, whoever comes first gets the seat", `A lock only promises that one at a time goes in. Which of the waiting threads is next isn't fixed: Python leaves that open. If the order of arrival matters, put the requests into a queue, and let one worker go through it.`],
["Every method of my class takes the lock, so the class is safe to use", `Each call is safe, but not the gap between two calls. In <code>if show.is_free(seat): show.book(seat)</code>, somebody can come in between, although both methods lock. Offer one method that does both and says how it went: <code>ok = show.book(seat)</code>.`],
["If I only read, I don't need the lock", `If it's one single value, Python gives you the old one or the new one, never half of each. But take a transfer: the money has left one account and hasn't reached the other yet. If you add up both at this moment, money is missing. Values that belong together must be read under the same lock under which they change.`],
["With asyncio, there is only one thread, so nobody can get in between", `They can, at every <code>await</code>: while your task waits, another one may run. Check that a seat is free, <code>await</code> the payment, then book it: meanwhile, somebody else may have taken it. Only the lines between two <code>await</code>s run without a break. So check and change there, or hold an <code>asyncio.Lock</code> around both.`]]});
// ==== lld.locker ====
MORE({id:"lld.locker",
wk:{t:"A stranger at the keypad: how soon does a door open?",
h:`<p>A parcel station has 50 lockers, and all of them are full. Each customer has a code of four digits. You type it in, and the right door opens. One night a stranger stands at the keypad and tries one code after the other, a new one every 3 seconds. How soon does a door open, and what do you change?</p>`,
steps:[
["1. The obvious way: four digits, like a bank card", `<pre><code class="py">class Station:
    def __init__(self):
        self.door_of = {}

    def open(self, code):
        # a code works once
        return self.door_of.pop(code, None)

station = Station()
station.door_of["4821"] = 17
station.open("4821")  # -&gt; 17</code></pre>
<p>One number is all you need. It says which door is yours, and it proves that you may open it. There are 10,000 codes. At 3 seconds each, trying them all takes more than eight hours. That sounds safe.</p>`],
["2. What this forgets", `<p>The stranger doesn't want <i>your</i> parcel. Any parcel will do. Fifty lockers are full, so fifty codes open a door: one code in 200. On average, the first door opens after about 200 tries, and that takes about ten minutes.</p>
<p>Think of a website where you log in with only a password, without a user name. Nobody would have to guess <i>your</i> password there. Anybody's password would let them in.</p>`],
["3. Why four digits are enough at the bank", `<p>Many bank cards have a PIN of four digits, too. Two other things make up for that. The card says <b>which account</b> it is, so only one of the 10,000 numbers is right. And after a few wrong ones, <b>the card is blocked</b>.</p>
<p>So three things decide: how many codes there are, how many of them open something, and how many somebody may try.</p>`],
["4. How much does each measure help?", `<p>The stranger stays all night, for eight hours. Each row adds one measure to the rows above it. The pause lasts five minutes. (Slowing down somebody who types too many wrong codes is called <b>rate limiting</b>.)</p>
<table class="trace"><tr><th>what is new</th><th>right codes</th><th>tries in a night</th><th>a door opens</th></tr>
<tr><td>four digits</td><td>50 of 10,000</td><td>9,600</td><td>100%</td></tr>
<tr><td>+ pause after 3 wrong ones</td><td>50 of 10,000</td><td>285</td><td>77%</td></tr>
<tr><td>+ the door number</td><td>1 of 10,000</td><td>285</td><td>3%</td></tr>
<tr><td>+ six digits</td><td>1 of 1 million</td><td>285</td><td>0.03%</td></tr></table>
<p>No single measure is enough. With six digits and nothing else, the chance would still be 38%. All together, they turn "it opens for sure" into "about one night in 3,500".</p>`],
["5. The code", `<pre><code class="py">from secrets import randbelow

class Station:
    def __init__(self):
        self.codes = {}  # door: code
        self.wrong = 0
        self.pause_until = 0

    def deposit(self, door):
        code = f"{randbelow(10**6):06d}"
        self.codes[door] = code
        return code

    def open(self, door, code, now):
        if now &lt; self.pause_until:
            return "wait"
        if self.codes.get(door) == code:
            # works only once
            del self.codes[door]
            self.wrong = 0
            return "open"
        self.wrong += 1
        if self.wrong == 3:
            self.wrong = 0
            self.pause_until = now + 300
        return "wrong"

station = Station()
right = station.deposit(17)
# only four digits, so never right by luck
typed = [(0, "1111"), (3, "2222"), (6, "3333"),
         (60, right), (306, right), (309, right)]
answers = [station.open(17, c, t) for t, c in typed]
answers[3:]  # -&gt; ['wait', 'open', 'wrong']</code></pre>
<p>The station remembers three things: the code of each door, how many wrong tries came in a row, and until when it takes no codes. The time <code>now</code> comes from outside, in seconds. So a test doesn't have to wait five minutes.</p>`],
["6. Trace what happens at the keypad", `<p>The stranger guesses three times for door 17. A minute later, the customer comes with the right code.</p>
<table class="trace"><tr><th>second</th><th>typed</th><th>answer</th><th>memory</th></tr>
<tr><td>0</td><td>guess</td><td>wrong</td><td>1 wrong</td></tr>
<tr><td>3</td><td>guess</td><td>wrong</td><td>2 wrong</td></tr>
<tr><td>6</td><td>guess</td><td>wrong</td><td>pause until 306</td></tr>
<tr><td>60</td><td>right code</td><td>wait</td><td>pause until 306</td></tr>
<tr><td>306</td><td>right code</td><td>open</td><td>0 wrong</td></tr>
<tr><td>309</td><td>right code</td><td>wrong</td><td>1 wrong</td></tr></table>
<p>Look at the fourth row. The code is right, and the customer must wait all the same. That is the price of the pause: up to five minutes for somebody who has done nothing wrong. The last row shows that a used code is dead.</p>`],
["7. Where to count, and what to test", `<p>Why does the station count, and not each door? If only door 17 took a pause, the stranger would go on with door 18. Three tries at each of the 50 doors take 450 seconds, and by then the pause at the first door is over. So the stranger would never have to wait. But one counter for all has a downside as well: whoever types nonsense stops everybody. In an interview, name both sides.</p>
<p>A try costs one look into a dict, however many lockers there are. The customer has to type the door number and two more digits.</p>
<p>Test the right code during the pause, the same code twice, and an empty locker, which no code may open. Then two wrong codes and the right one: the counter must be back at 0. Not in here yet: the last day of a parcel, and the choice of the locker.</p>`]]},
faq:[
["The lesson's code asks only for the code, not for the door. Is that wrong?", `<p>No. What counts is how many of all possible codes open a door. With 50 full lockers and six digits, as in the lesson, it is one code in 20,000. With eight digits, it is one in two million. With six digits and the door number, it is one in a million. So a longer code can do the job of the door number. But count the wrong tries as well: without that, even eight digits would fail about one night in 200.</p>`],
["Why do the methods get <code>today</code>? The computer knows the date.", `<p>It does, but then a test of the last day has to wait for days, or trick the clock. If the day comes from outside, a test just says 1, then 2, then 5, and is done in a moment. In the real program, one place asks the clock and hands the day on. You can treat dice and random numbers in the same way: what you can't control in a test, hand in.</p>`],
["Random codes: what if two parcels get the same one?", `<p>If the code alone opens the door, that is a real bug. In the dict, the second parcel takes the place of the first, and the first customer opens the wrong door. With 50 parcels and a million codes, one new code in 20,000 is in use already. That's rare, but a big network hands out many codes. So draw again while the code is in use: <code>while code in by_code</code>. If people also type the door, two equal codes do no harm.</p>`],
["Is the locker free as soon as the code is right?", `<p>In this lesson's small version, yes. In a real station the door is open now, and the parcel is still inside. So give the locker one more state, <i>open</i>, and make it free only when the door is shut again. Some people forget to shut it, so after a few minutes somebody should get a message. In an interview, list the states, and say what takes a locker from one to the next.</p>`],
["Where does the rule \"smallest that fits\" belong?", `<p>Not in the locker. It knows its own size, but it can't see the others. The station sees all of them, so begin with a method there. When a second rule comes up, such as "a low door for somebody in a wheelchair", make the rule a strategy: a function that gets the free lockers and the parcel, and gives back one locker, or none. Then the station stays as it is.</p>`]],
myth:[
["The pickup code is a field of the class Locker", `A locker stays for years, a code for a few days. If the code sits in the locker, each new parcel wipes out the last one, and nobody can say who had door 17 on Monday. Make a class for one stay (<code>Assignment</code> in this lesson): parcel, locker, code, last day. When the parcel is gone, the stay ends and becomes history.`],
["The code proves that the right person is standing there", `It only proves that somebody has the code. Often that's what you want: a neighbour can fetch the parcel for you. But whoever reads the message on your phone can do that too, and later the station can't say who it was. For something like medicine, ask for a second proof that isn't in the message, such as a PIN that the customer has chosen.`],
["The daily sweep has to run on time, or old codes still work", `Only if nothing else looks at the date. Let the pickup compare it too: then a code dies on time, even if the sweep comes an hour late. Check when the code is used, and tidy up later. The sweep is there to empty the locker.`],
["\"Smallest that fits\" is the best rule on every day", `When the small and medium ones are full, the next small parcel gets the last large locker, and the TV after it finds nothing. If large parcels matter more, keep one large locker for them. Then you turn a small one away. The owner of the station has to decide, so make the rule easy to swap.`]]});
// ==== lld.elevator ====
MORE({id:"lld.elevator",
wk:{t:"The lift drives past you. Is it broken?",
h:`<p>A building has floors 0 to 5, and four people want to use the lift:</p>
<ul><li>Ana gets in at 0 and wants to go to 4.</li>
<li>Ben waits on 2 and wants to go to 4.</li>
<li>You wait on 3 and want to go down to 0.</li>
<li>Cho waits on 5 and wants to go down to 2.</li></ul>
<p>Next to the door there are buttons with an arrow up and an arrow down, and everybody has pressed the right one. The lift comes up, reaches your floor, and drives past you. Is it broken?</p>`,
steps:[
["1. The obvious way: stop wherever somebody has pressed", `<p>Put the floors into one set, <code>{0, 2, 3, 5}</code>. Go up and stop at each of them, then turn and serve what is left. The examples in this lesson work like that.</p>
<p>So on the way up, the lift stops at 3. The door opens, you get in and press 0. But Ana and Ben want to go to 4, and Cho waits on 5. The lift goes on up, and you with it.</p>`],
["2. What is wrong with that", `<p>You ride up to 5 and then down to 0. That's seven floors instead of three, and you take up a place all the way. Ana and Ben have to stand still at your floor until the door is shut again.</p>
<p>The lift could have known better: you had pressed the arrow <b>down</b>. But a set of floor numbers can't remember an arrow.</p>`],
["3. Keep the arrow", `<p>There are two kinds of buttons. Outside you say: "I'm here, and I want to go down." That's a <b>hall call</b>, a floor and a direction. Inside you say: "I want to get out at 0." That's a <b>car call</b>, only a floor. So the lift keeps three sets: the floors pressed inside, the calls for up, and the calls for down.</p>
<p>Now it asks at each floor:</p>
<ol><li>Does somebody inside want to get out here? Then stop.</li>
<li>Does somebody outside want to go my way? Then stop.</li>
<li>Is there nothing left to do further on? Then turn here, and stop if somebody wants to go the new way.</li></ol>
<p>If it's none of these, drive on.</p>`],
["4. Trace it, floor by floor", `<table class="trace"><tr><th>floor</th><th>way</th><th>stops?</th><th>why</th></tr>
<tr><td>0</td><td>up</td><td>yes</td><td>wants up</td></tr>
<tr><td>1</td><td>up</td><td>no</td><td>nobody</td></tr>
<tr><td>2</td><td>up</td><td>yes</td><td>wants up</td></tr>
<tr><td>3</td><td>up</td><td>no</td><td>you want down</td></tr>
<tr><td>4</td><td>up</td><td>yes</td><td>4 was pressed inside</td></tr>
<tr><td>5</td><td>down</td><td>yes</td><td>nothing above: turn</td></tr>
<tr><td>4</td><td>down</td><td>no</td><td>nobody</td></tr>
<tr><td>3</td><td>down</td><td>yes</td><td>wants down</td></tr>
<tr><td>2</td><td>down</td><td>yes</td><td>2 was pressed inside</td></tr>
<tr><td>1</td><td>down</td><td>no</td><td>nobody</td></tr>
<tr><td>0</td><td>down</td><td>yes</td><td>0 was pressed inside</td></tr></table>
<p>The lift passes floor 3 twice. The first time you get a "no", the second time a "yes". And on 5 it is the third question that counts: nobody wants to go further up, so the lift turns, and Cho gets in.</p>`],
["5. The code", `<pre><code class="py">class Lift:
    def __init__(self):
        self.floor = 0
        self.way = 1  # 1 up, -1 down
        self.inside = set()
        self.calls = {1: set(), -1: set()}

    def wanted(self):
        both = self.calls[1] | self.calls[-1]
        return self.inside | both

    def stops_here(self):
        # questions 1 and 2
        return (self.floor in self.inside
                or self.floor in self.calls[self.way])

    def more_ahead(self):
        # question 3
        return any((f - self.floor) * self.way &gt; 0
                   for f in self.wanted())

    def next_stop(self):
        if not self.wanted():
            return None
        while not self.stops_here():
            if self.more_ahead():
                self.floor += self.way
            else:
                self.way = -self.way  # turn
        self.inside.discard(self.floor)
        self.calls[self.way].discard(self.floor)
        return self.floor

lift = Lift()
lift.calls = {1: {0, 2}, -1: {3, 5}}
stops = []
for pressed in (4, 4, None, 2, 0, None, None):
    stops.append(lift.next_stop())
    if pressed is not None:
        lift.inside.add(pressed)
stops  # -&gt; [0, 2, 4, 5, 3, 2, 0]</code></pre>
<p>Floor f lies ahead when <code>(f - self.floor) * self.way</code> is above 0. That works for both ways. After a turn, the loop asks the first two questions again, now for the new way.</p>
<p>The last loop plays the people: what does somebody press inside at each stop? <code>None</code> means that nobody gets in. The lift learns where you want to go only when you are in it.</p>`],
["6. Who arrives when?", `<p>Say the lift needs 2 seconds for a floor and 8 seconds for a stop. After how many seconds does everybody arrive?</p>
<table class="trace"><tr><th>who</th><th>stops for all</th><th>looks at the arrow</th></tr>
<tr><td>Ana, 0 to 4</td><td>32</td><td>24</td></tr>
<tr><td>Ben, 2 to 4</td><td>32</td><td>24</td></tr>
<tr><td>you, 3 to 0</td><td>68</td><td>68</td></tr>
<tr><td>Cho, 5 to 2</td><td>56</td><td>56</td></tr></table>
<p>Ana and Ben are there sooner, and nobody is later. You don't lose a single second when the lift drives past: it has to come back down from 5 anyway. So it isn't broken. Many lifts have an arrow above the door that tells you if they are going your way.</p>`],
["7. Cost, and the cases to test", `<p>At each floor, the lift looks through all requests. There are never more of them than buttons in the building, so that takes no time you could notice.</p>
<p>Test these: nobody has pressed anything (<code>next_stop()</code> gives <code>None</code> and doesn't run for ever). Both arrows are pressed on one floor: the lift stops there on the way up, and again on the way down. Somebody gets out at 4, nobody waits above, and somebody at 4 wants to go down: the lift must turn there and not drive off first.</p>
<p>And if the lift is full? Leave out the second question, but don't delete the call: these people are still waiting.</p>`]]},
faq:[
["Does it help to press both arrows?", `<p>Hardly ever. For the program these are two calls, one in each set, and it can't know that both come from you. So the lift stops for you twice, on its way up and on its way down. If it comes the wrong way first, you can ride along, but you won't be there any sooner: the lift has to come back past your floor anyway. And at the second stop, everybody inside waits for a person who isn't there.</p>`],
["\"Distance plus 10\" for a lift that goes the wrong way: why 10?", `<p>That rule is in a question of <b>Test yourself</b>. The 10 stands for "comes much later": such a lift first drives to its last stop, and only then comes back. In a small building, 10 does the job. In a tower it doesn't: a lift that is 12 floors away and comes towards you costs 12. One that is next to you and drives away costs 1 + 10 = 11, so it wins. It is better to add up the real way: to the last stop, back to you, and a few floors more for each stop in between.</p>`],
["Ten people wait on floor 3. Does the lift know that?", `<p>No. The button only says that somebody is there, however often it is pressed. That's why a set is enough. The lift finds out at the door: it can weigh its load, and when it is full, some people stay behind. They have to press again, because their call was deleted when the door opened. So the number of calls tells you little about the number of people.</p>`],
["The dispatcher has chosen a lift for my call. May it change its mind?", `<p>Yes, as long as nobody has seen the answer. Things change all the time: somebody holds a door open, or presses eight buttons at once. A dispatcher that looks at its waiting calls again every few seconds can give yours to a lift that is closer now. But if a sign already says "lift B", people are standing in front of B. Then a change annoys them more than a short wait. So decide late, and keep to what you have shown.</p>`],
["Set or heap: where do I keep the stops?", `<p>Both work. A building has so few floors that <code>min(stops)</code> on a set takes no time that you could notice. A set also ignores a button that is pressed twice, and you can take any floor out again. A heap finds the next stop without looking at all of them, but it keeps doubles, and it is awkward to remove one from the middle. In an interview, name both, and say why you take the set here.</p>`]],
myth:[
["A lift that stands still has no direction", `If nobody wants it, it doesn't need one. But a lift that stands at 4 with its door open may still be on its way up, and the state <code>DoorsOpen</code> alone doesn't say so. So keep the direction in a field of its own, next to the state. If every stop wipes it out, the lift turns back for anybody close by, and LOOK is lost.`],
["A lift without calls has nothing to do", `It can go where the next call will probably come from: to the entrance in the morning, to the upper floors in the evening. A lift that sleeps at the top while people queue at the bottom wastes that chance. "Where do I wait?" is a rule for the dispatcher, so it can change with the time of day.`],
["Twice as many lifts means half the waiting", `In a quiet hour, that's roughly true, as long as the two are spread out. Side by side, they are hardly better than one, like two buses that arrive together after a long gap. In a rush, the second lift can save far more than half, because one alone may fall further and further behind. So keep the lifts apart, and test both times of day.`],
["LOOK always takes the shortest way", `A lift at 5 is going up, and somebody waits on 4 and on 9. LOOK goes to 9, then to 4: 4 + 5 = 9 floors. The other way round, it would be 1 + 5 = 6. LOOK promises something else: as long as there is room inside, a call waits for one trip up and one trip down at most.`]]});
// ==== lld.snake ====
MORE({id:"lld.snake",
wk:{t:"The fastest way to the end goes down a snake",
h:`<p>A board has 100 squares, two ladders and one snake: <code>{3: 45, 40: 97, 47: 36}</code>. Land on 3, and you climb to 45. Land on 47, and you slide down to 36. You start at 0, in front of the first square. Now imagine that you may choose each roll yourself, from 1 to 6. How many rolls do you need at least to land on 100?</p>`,
steps:[
["1. The obvious way: take the ladders, avoid the snake", `<p>Choose a 3 and climb to 45. Then take sixes up to 99, and a 1 at the end: 11 rolls. Or wait for the big ladder: six sixes to 36, a 4 to 40 and up to 97, then a 3. That's 8 rolls.</p>
<p>Is there a better way? That's hard to see just by looking at the board. And trying everything takes long: for 8 rolls there are 6<sup>8</sup> = 1,679,616 ways to choose, and each further roll makes it six times as many.</p>`],
["2. What to write down", `<p>Say you stand on 36 after two rolls. For the rest of the way, it doesn't matter how you got there. So one note for each square is enough: <b>from which square did I get here first?</b> If you come here again later, that is no better, and you can ignore it.</p>
<p>Then go in rounds. First find all the squares that you can reach with one roll. Then all the new ones after two rolls, and so on. This is <b>breadth-first search</b> (BFS). The round in which 100 turns up is the answer.</p>`],
["3. Trace it, round by round", `<table class="trace"><tr><th>rolls</th><th>squares that are new</th></tr>
<tr><td>1</td><td>1, 2, 4 to 6, 45</td></tr>
<tr><td>2</td><td>7 to 12, 36, 46, 48 to 51</td></tr>
<tr><td>3</td><td>13 to 18, 37 to 39, 41, 42, 52 to 57, 97</td></tr>
<tr><td>4</td><td>19 to 24, 43, 44, 58 to 63, 98 to 100</td></tr></table>
<p>100 is in the fourth row. So four rolls are enough, and three are not. The squares 3, 40 and 47 are missing: nobody can stay there. Whoever lands on them moves on at once.</p>`],
["4. The code", `<pre><code class="py">from collections import deque

def fastest(size, jumps):
    came_from = {0: None}
    queue = deque([0])
    while queue:
        here = queue.popleft()
        for roll in range(1, 7):
            n = here + roll
            n = jumps.get(n, n)
            if n &lt;= size and n not in came_from:
                came_from[n] = here
                queue.append(n)
    if size not in came_from:
        return None
    way = [size]
    while way[-1] != 0:
        way.append(came_from[way[-1]])
    return way[::-1]

fastest(100, {3: 45, 40: 97, 47: 36})  # -&gt; [0, 45, 36, 97, 100]</code></pre>
<p>The dict <code>came_from</code> does two jobs: it knows which squares you have seen, and where you came from. The line with <code>jumps.get</code> treats ladders and snakes alike. A roll that goes past the end doesn't count.</p>`],
["5. Read the way backwards", `<p>Where did 100 come from? From 97. That came from 36, that from 45, and that from the start. Now turn it round:</p>
<table class="trace"><tr><th>you are on</th><th>roll</th><th>you land on</th><th>you end on</th></tr>
<tr><td>0</td><td>3</td><td>3</td><td>45</td></tr>
<tr><td>45</td><td>2</td><td>47</td><td>36</td></tr>
<tr><td>36</td><td>4</td><td>40</td><td>97</td></tr>
<tr><td>97</td><td>3</td><td>100</td><td>100</td></tr></table>
<p>The second roll sends you down the snake, and you want that: it drops you four squares in front of the big ladder. If you never touch the snake, 8 rolls is the best you can do.</p>`],
["6. Why a simple rule misses it", `<p>"Take ladders, avoid snakes" judges each move alone, and from 47 back to 36 looks like a bad move. BFS judges nothing. It only notes where you can be after how many rolls.</p>
<p>That's also why you go round by round, and not up the board from square to square: here, the fastest way to 36 comes from 45, a square further up.</p>`],
["7. Cost, and the cases to test", `<p>Each square goes into the queue at most once, and you try six rolls from it. For 100 squares, that's about 600 small steps: O(n) time, and O(n) space for the notes.</p>
<p>Test a board without jumps: 17 rolls, which are sixteen sixes and a 4. Test a ladder that ends on 100. Then a board with nothing but six snakes next to each other, on 90 to 95. No roll gets past them, so nobody can ever win, and the function must return <code>None</code>. That is useful for the game as well: a <code>Board</code> can refuse to be built if nobody could win on it.</p>`]]},
faq:[
["Shouldn't there be a class Snake and a class Ladder?", `<p>Ask what one of them does that the other doesn't. A snake has a start and an end, and whoever lands on the start goes to the end. A ladder is just the same. So both classes would hold the same data and the same code. If you want a name for it, take one class <code>Jump(start, end)</code>. A second class is worth it when something behaves differently, such as a ladder that breaks after three people.</p>`],
["What if a ladder ends on the head of a snake?", `<p>That's a question about the rules, so ask it. Many boards don't allow it, and then the board should complain when it is built. If it is allowed, one look into the map isn't enough: <code>while pos in jumps: pos = jumps[pos]</code>. Now there is a new danger. With <code>{5: 20, 20: 5}</code>, this loop never ends. So check for circles, once, when the board is built.</p>`],
["Can't I just call <code>random.seed(1)</code> in the test?", `<p>That gives you the same rolls every time (as long as the version of Python stays the same), but not the rolls that you need. Which seed lets Ana land on 27 with her third roll? You would have to search for it. And if the program later rolls one die more, somewhere else, all the numbers after it change, and your test breaks. A die that you hand in rolls what you tell it: 3, 5, 2. Then everybody who reads the test sees what should happen.</p>`],
["Why a queue for the players? A number that counts up is shorter.", `<p>For a fixed group, <code>turn = (turn + 1) % n</code> is fine. The queue pays off when the order changes. Ben has finished? Don't put him back. Ana may roll again after a 6? Put her at the front instead of the end, with <code>turns.appendleft(p)</code>. With a number, Ben's leaving moves everybody behind him one place up in the list, and it is easy to skip somebody.</p>`],
["Where does the rule \"roll again after a 6\" go?", `<p>Into the <code>Game</code>. The die only knows numbers, and the board only knows squares. Who comes next concerns the whole round, and the game looks after that. For a single rule, one <code>if</code> is enough. If more of them come, such as "after three sixes in a row you lose your turn", make each one a small object, and let the game ask them after every roll. Then each family can choose its own rules.</p>`]],
myth:[
["Two dice are the same as <code>randint(2, 12)</code>", `Then a 12 would come as often as a 7. With two real dice, 6 of the 36 pairs give a 7, and only one gives a 12. So roll twice and add: <code>randint(1, 6) + randint(1, 6)</code>. A <code>Dice</code> class that knows how many dice it has keeps this in one place.`],
["The fewest rolls tell me how long a game takes", `They describe the luckiest game that is possible. On the board of the worked example, 4 rolls are enough if you may choose them. With a real die, a player needs about 27 on average. To find that number, you let the computer play many games, or you calculate with chances. BFS doesn't know it.`],
["Everybody has equally many turns, so the game is fair", `Whoever starts has a small advantage: if two players would arrive in the same round, the one who started is there first. On the board of 30 in this lesson's second example, the starter of two wins about 52 of 100 games. So draw lots for who starts, or play the last round to its end.`],
["My tests use fixed dice, so everything is tested", `They test the rules, but not the real die. It needs a test of its own: roll it 1,000 times, and see that 1 to 6 all come up, and nothing else. A typical slip is <code>random.randrange(1, 6)</code>, which never gives a 6. With fixed dice, no test would notice.`]]});
