// Low-level design, continued (lesson layout): hook, level names, Test yourself, the Learn exercise,
// summary, glossary and videos for the later low-level design lessons. Teachers are listed in z-lld.js.
{
MORE({id:"lld.movie",
hook:{s:`<p>Friday, 8 p.m.: two people pick seat F7 for the same show within a second of each other, both pay, and one of them arrives to find someone in their seat. Another user selects six seats and closes the tab; the seats stay "reserved" all evening and the show looks sold out.</p>`,
 q:`How do you model shows and seats so a seat is held briefly while someone pays, released if they don't, and never sold twice?`,
 a:`how to design a movie booking system: cinemas, screens, shows and a seat status per show; holding seats with an expiry during payment; making holds atomic so two users can't take the same seat; and pricing and finding seats together.`},
mcq:[["Why keep a seat's status per show (a ShowSeat) rather than on the Seat itself?",["A status per show takes less memory than one per seat","The same seat can be free at 6 p.m. and booked at 9 p.m.","The row and number of a seat can change between shows","A status per show is enough to stop two users booking one seat"],1,"A Seat is fixed (row, number, type). Whether it's free depends on the show, so status lives on the seat-in-a-show. To stop two users booking it, you still need an atomic hold."],
 ["Ann's hold on A1 expired at minute 5. She pays at minute 6. What should happen?",["Book it: she was the first to hold the seat","Refuse it: her hold is over, and the seat may be taken","Book it: her payment makes the hold valid again","Take the money and book the seat when it's free again"],1,"Once the hold has expired, somebody else may already hold the seat. So the payment step must check that the hold is still hers and hasn't run out, and it must do that before it charges her card."],
 ["What makes taking a hold safe when two users try at the same moment?",["A check of the status, followed by an update in a second query","One atomic step that both checks the seat and takes it","A second check of the seat's status just before the update","A shorter hold, so that the two are less likely to meet"],1,"Read-then-write in two steps is a race. Make the check and the change one atomic operation (a lock, a conditional update <code>… WHERE status = 'free'</code> or a unique constraint), and see whether it succeeded."],
 ["A user asks to hold four seats and one of them is already taken. What should happen?",["Hold the three free ones and say that one is missing","Hold none of them and ask the user to choose again","Hold all four; the first to pay gets the shared seat","Hold three and pick the nearest free seat as the fourth"],1,"Groups want to sit together. A partial hold is surprising and blocks seats for others, so a request is all or nothing: either all seats are held or none are."]],
sum:`<p>A booking system models <b>cinemas</b>, <b>screens</b> with fixed <b>seats</b>, <b>movies</b> and <b>shows</b> (a movie on a screen at a time). Each seat has a status <b>per show</b>: free → held (by a user, until an expiry time) → booked, or back to free when the hold lapses or payment fails.</p><p>Holds are <b>all or nothing</b> for a group of seats and must be <b>atomic</b>: a lock in one process, or a conditional update or unique constraint in the database when many servers share the data. Payment confirms only seats still held by that user. Pricing (row, time, age, promotions) and "find seats together" are separate pieces you can swap or extend.</p>`,
gl:[["show","One screening of a movie on a screen at a given time."],["ShowSeat","A seat in one show, with its own status."],["hold","A temporary reservation that expires if it isn't paid for."],["expiry","The time after which a hold no longer counts."],["all or nothing","Either every requested seat is held, or none is."],["conditional update","An update that only applies if the row still has the expected value."]],
exr:"xc22",
vbest:{y:"fhdPyoO6aXI",t:"System Design Interview: Design Ticketmaster w/ a Ex-Meta Staff Engineer",c:"Hello Interview",m:"58:39"},
vmore:[["Movie ticket booking: problem breakdown", "https://www.hellointerview.com/learn/low-level-design/problem-breakdowns/bookmyshow", "the low-level design version: classes, code and a concurrent-booking test"]]});

MORE({id:"lld.ratelimiter",
hook:{s:`<p>A script hammers your public <code>/search</code> endpoint 2,000 times a second with one API key, and the database slows down for every customer. Your first fix, "100 requests per minute", lets 200 requests through in two seconds whenever a burst straddles the minute boundary.</p>`,
 q:`How do you cap each client's request rate fairly, allow short bursts, and tell clients when they can try again?`,
 a:`how to design a rate limiter: the token bucket (capacity plus refill rate), how it compares with fixed windows, sliding logs, sliding window counters and leaky buckets, per-user and per-plan limits, and what to return when a request is refused.`},
mcq:[["Capacity 10, refill 2 tokens per second, empty at t = 0. How many tokens are there at t = 3 with no requests in between?",["3","6","10","0"],1,"3 seconds × 2 tokens = 6, which is still under the capacity of 10."],
 ["What's the weakness of a fixed window (\"100 per minute, counter resets on the minute\")?",["It has to store the time of each request in the window","Around the reset, up to twice the limit can get through","A client that stops for a minute is still refused afterwards","Requests above the limit are counted in the next minute"],1,"100 requests at 0:59 and 100 more at 1:00 are both allowed, so 200 get through within two seconds. A sliding log avoids this, because it always counts the last 60 seconds. Its price: it has to store the time of each request."],
 ["What should the API return for a refused request?",["200 OK, with an error message in the body","429 Too Many Requests, with a Retry-After header","500 Internal Server Error, with the limit in the body","401 Unauthorized, with a request to log in again"],1,"429 tells clients it's their rate, not a server bug, and Retry-After says when to try again, so well-behaved clients back off correctly."],
 ["The API runs on 8 servers. How do you enforce one limit per user across all of them?",["Each server keeps a counter per user in its own memory","All servers add to one shared counter per user, atomically","Each client counts its own requests and sends the number along","All servers read a shared counter, add one and write it back"],1,"Per-server counters let a user get 8 × the limit. The check and the increment must happen atomically in the shared store, such as Redis with INCR or a script. With a separate read and write, two servers can read the same count."]],
sum:`<p>A rate limiter answers "may this request go through?" per key (user, API key or IP). A <b>fixed window</b> counter is simplest but lets bursts through at the boundary; a <b>sliding log</b> is exact but stores every timestamp; a <b>sliding window counter</b> estimates the last window from two counters; a <b>leaky bucket</b> smooths output to a steady rate.</p><p>The <b>token bucket</b> is the usual choice: up to <b>capacity</b> tokens, refilled at a <b>rate</b>, refilled lazily on each request, one token per request. It allows short bursts but limits the average. Different plans get different buckets; refused requests get <b>429</b> with <b>Retry-After</b>; with many servers, keep the state in a shared store and update it atomically.</p>`,
gl:[["token bucket","Tokens refill at a steady rate up to a capacity; each request spends one."],["burst","Many requests close together, allowed up to the bucket's capacity."],["fixed window","Count requests per clock window; reset at each boundary."],["sliding log","Keep every request's time and count those in the last window."],["sliding window counter","Estimate the last window from the current and previous counts."],["leaky bucket","A queue that drains at a fixed rate; overflow is dropped."],["429 / Retry-After","The HTTP status for \"too many requests\", and when to try again."]],
exr:"xc23",
vbest:{y:"YXkOdWBwqaA",t:"Rate Limiter System Design: Token Bucket, Leaky Bucket, Scaling",c:"ByteByteGo",m:"7:46"},
vmore:[["Design a rate limiter", "https://bytebytego.com/courses/system-design-interview/design-a-rate-limiter", "the full chapter: every algorithm, with diagrams"],
 ["Rate limiting fundamentals", "https://blog.bytebytego.com/p/rate-limiting-fundamentals", "a shorter newsletter article on the same ideas"]]});

MORE({id:"lld.logger",
hook:{s:`<p>A service logs every request with <code>print(f"...")</code> into a file. In production the disk fills overnight, nobody can turn the debug noise off without a deploy, and the payments team wants errors sent to their alert channel, without the chatter.</p>`,
 q:`How should a logging library decide which messages to keep, how they look and where they go, without slowing the app down?`,
 a:`how to design a logging framework like Python's <code>logging</code> module: levels that filter early, loggers in a dotted hierarchy, pluggable handlers and formatters, lazy message formatting, and keeping I/O off the hot path with queues, buffering and rotation.`},
mcq:[["A logger's level is WARNING. Which call produces output?",["<code>log.debug(\"cache miss\")</code>","<code>log.info(\"user logged in\")</code>","<code>log.error(\"payment failed\")</code>","None of them"],2,"Only messages at or above the logger's level pass: ERROR ≥ WARNING; DEBUG and INFO are dropped."],
 ["Why write <code>log.debug(\"user %s\", user)</code> instead of <code>log.debug(f\"user {user}\")</code>?",["The <code>%s</code> form turns any object into text, which an f-string can't","The text is only built if the message is really logged","An f-string can't be used as the text of a logging call","The message is written in the background, after the call"],1,"An f-string is built before <code>debug</code> even checks the level. With <code>%</code>-style arguments the logger formats lazily, so calls that are filtered out cost almost nothing."],
 ["Everything should go to a file, but only errors to the alert channel. How?",["One logger at ERROR with a file handler and an alert handler","One logger with a file handler at DEBUG and an alert handler at ERROR","One handler with level DEBUG for the file and ERROR for the alerts","An <code>if</code> at each log call: errors go to the alerts, the rest to the file"],1,"Handlers have their own levels. The logger decides whether a message is recorded at all, so it must let everything through; each handler then decides whether it wants the message."],
 ["Writing logs to a slow disk is slowing down requests. What's the standard fix?",["Write each record to the disk immediately, so that nothing piles up","Put records on a queue for a background thread to write","Switch logging off in production, and on again after an error","Write with <code>print</code>, which skips the logger and its handlers"],1,"The request thread only puts the record on the queue, which is fast; the slow I/O happens elsewhere. Python has <code>QueueHandler</code> and <code>QueueListener</code> for this."]],
sum:`<p>A logging framework does three jobs. It <b>filters</b> by level (DEBUG &lt; INFO &lt; WARNING &lt; ERROR &lt; CRITICAL), first at the logger and then at each handler. It <b>formats</b> records with a formatter (time, level, logger name, message). And it <b>routes</b> them through handlers to the console, files, the network or a queue. Python's <code>logging</code> module is exactly this design.</p><p>Loggers form a <b>dotted hierarchy</b> (<code>app.db</code> under <code>app</code>): a logger without its own level uses its parent's, and records <b>propagate</b> up to the parents' handlers. Keep logging cheap: filter early, format lazily, write through a queue or buffer, <b>rotate</b> files by size or time, and prefer <b>structured</b> (key=value or JSON) records that tools can search.</p>`,
gl:[["level","How important a message is: DEBUG, INFO, WARNING, ERROR, CRITICAL."],["logger","A named source of log records, like <code>app.db</code>."],["handler","Sends records somewhere (console, file, network) and has its own level."],["formatter","Turns a record into text."],["propagation","Passing a record up to the parent loggers' handlers."],["rotation","Starting a new log file when the current one is too big or too old."],["structured logging","Logging key=value or JSON fields instead of free text."]],
exr:"xc24",
vbest:{y:"9L77QExPmI0",t:"Modern Python logging",c:"mCoding",m:"21:32"}});

MORE({id:"lld.atm",
hook:{s:`<p>A customer withdraws 200. The bank debits the account, then the cash dispenser jams. The customer walks away with no money and a lower balance. At another machine, someone with a stolen card keeps guessing PINs, because nothing ever stops them.</p>`,
 q:`How do you model an ATM session so each step allows only valid actions, the notes are counted out correctly, and the bank and the cash drawer never disagree?`,
 a:`how to design an ATM: a session state machine (card, PIN, transaction, eject), limits on PIN attempts, dispensing notes through a chain of denominations from limited cassettes, and keeping the debit and the cash consistent by reversing on failure.`},
mcq:[["The bank approved a withdrawal but the dispenser jammed. What should happen?",["Keep the debit, and let the customer claim it later","Reverse the debit, log the incident and tell the customer","Keep the debit, and try again until the cash comes out","End the session, and leave it to the nightly check"],1,"Debit and dispense must succeed together. When the second step fails, undo the first with a compensating transaction, so the bank and the cash drawer agree."],
 ["Which pattern fits \"give 500s, pass the rest to the 200s, then to the 100s\"?",["Observer (publish-subscribe)","Chain of Responsibility","State machine","Template Method"],1,"Each dispenser handles what it can and passes the remainder to the next one in the chain."],
 ["A user presses \"Withdraw\" before entering their PIN. Where is that refused?",["In the cash dispenser: it won't give notes without a PIN","In the session: the card-inserted state doesn't allow it","At the bank: the ATM sends each request and lets it decide","In the card reader: it reads the card only after the PIN"],1,"A state machine lists which actions each state accepts. Invalid actions are refused before anything else happens, so neither the bank nor the cash dispenser hears about them."],
 ["What should happen after three wrong PINs in a row?",["Give the card back and let the customer start again","Keep the card in the machine and end the session","Reset the counter after a minute and let them go on","Send the PIN to the customer's phone"],1,"Limiting attempts stops someone guessing PINs. With the card back, or with a new counter, they could just go on guessing. The bank releases the card later."]],
sum:`<p>An ATM is a <b>state machine</b> around money: idle → card inserted → authenticated → transaction → eject. Each state lists the actions it allows. PIN entry has a <b>try limit</b> (after three wrong tries the card is kept). Withdrawals are checked against the balance, daily limits and amounts the machine can pay out.</p><p>Cash comes from <b>cassettes</b> holding limited numbers of each note. A <b>chain of dispensers</b> (largest note first) is the classic design, but greedy can fail with limited stock, so check that the exact amount can be paid before debiting. The debit and the dispense must agree: if the cash can't be delivered, <b>reverse</b> the debit, log the incident and reconcile the cassettes each night.</p>`,
gl:[["session","One customer's interaction, from card in to card out."],["state machine","States plus the events allowed in each and where they lead."],["cassette","A container holding one denomination of notes."],["chain of responsibility","Handlers in a chain, each doing its part and passing the rest on."],["reversal","A compensating transaction that undoes a debit."],["reconciliation","Comparing counted notes with what the machine says it paid out."]],
exr:"xc25",
vbest:{y:"GSuaqBR0Wpc",t:"Design ATM Machine (LLD) | Cash Withdrawal Flow | State + COR Pattern",c:"Shubh Patel",m:"30:25"}});

MORE({id:"lld.notify",
hook:{s:`<p>Your shop sends "Your order has shipped" by email, SMS and push from twelve different places in the code. When a background job retries, customers get the text twice. One customer got an SMS at 3 a.m.; another got English although they chose Spanish.</p>`,
 q:`How do you build one notification service that sends through many channels, respects each user's preferences, and never spams or sends duplicates?`,
 a:`how to design a notification service: channels behind one interface, user preferences and quiet hours, templates per channel and language, rate limits and digests, and retries with idempotency so a retried event doesn't send twice.`},
mcq:[["Where should \"Ann doesn't want SMS\" be checked?",["In each part of the app, just before it sends a notification","In the notification service, when it chooses the channels","In the SMS class, just before it calls the provider","In the retry job, when a message couldn't be delivered"],1,"Callers just say \"notify Ann about this event\". The service applies preferences, quiet hours and limits in one place, so they work the same for every event."],
 ["A background job retries an event after a timeout. How do you stop the user getting the SMS twice?",["Wait longer before each retry, so the first one can finish","Give each event an id, and skip ids that were already sent","Give each retry a new id, so that the two can be told apart","Retry only once, so that the user gets two texts at most"],1,"The id (an idempotency key) stays the same on each retry, so the service can see that this event has already been handled. Retries are necessary for reliability; idempotency makes them safe."],
 ["Product wants WhatsApp messages next month. What's the cleanest change?",["Add an <code>elif</code> for WhatsApp to the notifier's <code>send</code> method","Add a WhatsApp class that has the same Channel interface","Add a flag to the SMS class that sends texts by WhatsApp","Add a second notifier that handles only WhatsApp"],1,"With channels behind one interface the service is open for extension: you write the new class, register it and add its texts. No other class has to change."],
 ["The SMS provider is down. What should the service do?",["Retry at once, without a pause, until it answers","Retry with growing delays, then switch to another channel","Stop all channels until SMS works again","Mark the message as sent, so that it isn't tried again"],1,"Failures in one channel shouldn't stop others. Retries with growing delays, plus a fallback (another provider or channel), keep messages flowing."]],
sum:`<p>A notification service turns an <b>event</b> ("order shipped") into messages for each user. Channels (email, SMS, push) sit behind one <b>Channel interface</b>, so adding one is a new class. <b>Templates</b> are separate from sending and exist per event, channel and language (SMS and push need short text; email has a subject).</p><p>Before sending, apply the user's <b>preferences</b>, <b>quiet hours</b> (non-urgent push and SMS wait until morning) and <b>rate limits</b> or digests. Deliver through a queue with <b>retries and backoff</b> and a <b>fallback</b> channel, and use an <b>idempotency key</b> per event, so that a retry can see what was sent already. A crash between sending and writing that down can still send twice, unless the provider checks the key too.</p>`,
gl:[["channel","A way to reach a user: email, SMS, push."],["preference","Which channels a user accepts for which kinds of event."],["quiet hours","Times when non-urgent messages wait."],["template","Text with placeholders, filled in per user, channel and language."],["idempotency key","A unique event id used to skip duplicates."],["backoff","Waiting longer between each retry."],["digest","Many low-priority messages batched into one."]],
exr:"xc26",
vbest:{y:"oNalXg67XEE",t:"Observer Pattern Tutorial: I NEVER Knew Events Were THIS Powerful",c:"ArjanCodes",m:"15:17"},
vmore:[["betterpython", "https://github.com/ArjanCodes/betterpython", "the code from his Better Python series, including the event examples"],
 ["ArjanCodes blog", "https://www.arjancodes.com/blog/", "written articles on design patterns and software design in Python"]]});

// Test yourself: output and code-reading questions.
MORE({id:"lld.movie",mcq:[
{k:"out",code:R`holds = {}                            # seat -> (user, expires)
def hold(user, seat, now, mins=10):
    h = holds.get(seat)
    if h and h[0] != user and now < h[1]:
        return False
    holds[seat] = (user, now + mins); return True

print(hold("ana", "A1", 0), hold("bo", "A1", 5), hold("bo", "A1", 10), holds["A1"])`,a:"True False True ('bo', 20)",why:"Bo can't take A1 at minute 5 because Ana's hold runs until 10. At minute 10 her hold has expired, so Bo gets it until 20. No cleanup job was needed: expiry is checked when the seat is asked for."},
{k:"out",code:R`free = {"A1", "A2", "A3"}
def hold_all(seats):
    if not set(seats) <= free:
        return False
    free.difference_update(seats); return True

print(hold_all(["A1", "A2"]), hold_all(["A2", "A3"]), sorted(free))`,a:"True False ['A3']",why:"The second request needs A2, which is taken, so it holds nothing at all: A3 stays free. That's all or nothing."},
{k:"val",q:"What is <code>answer</code> (the seat map, X = booked)?",code:R`booked = {"A2", "B1", "B3"}
rows, cols = 2, 4
answer = ["".join("X" if chr(65 + r) + str(c + 1) in booked else "." for c in range(cols))
          for r in range(rows)]`,a:["['.X..', 'X.X.']"],ev:"answer",why:"Row letters come from <code>chr(65 + r)</code> (A, B) and seat numbers start at 1, so A2 is the second seat of the first row."},
{k:"pick",q:"Two servers run <code>book()</code> for the same seat at the same moment, and both succeed. What's the safest fix?",code:R`def book(db, show, seat, user):
    row = db.query("SELECT status FROM show_seat WHERE show=? AND seat=?", show, seat)
    if row.status == "free":
        db.execute("UPDATE show_seat SET status='booked', user=? WHERE show=? AND seat=?",
                   user, show, seat)
        return True
    return False`,o:["Add <code>AND status='free'</code> to the UPDATE and check that one row changed","Run the SELECT a second time just before the UPDATE","Put a <code>threading.Lock</code> around the two queries in <code>book()</code>","Cache the status in each server's memory, so the check is faster"],a:0,why:"The read and the write are separate steps, so both servers can read \"free\". With the check inside the UPDATE the database does both in one step, and the booking succeeded only if exactly one row changed. A lock in memory doesn't help: each server has its own."}]});
MORE({id:"lld.ratelimiter",mcq:[
{k:"out",code:R`def fixed_window(times, limit, w):
    counts, out = {}, []
    for t in times:
        counts[t // w] = counts.get(t // w, 0) + 1
        out.append(counts[t // w] <= limit)
    return out

r = fixed_window([58, 59, 59, 60, 60, 61], 3, 60)
print(r, sum(r))`,a:"[True, True, True, True, True, True] 6",why:"The limit is 3 per minute, yet 6 requests pass within 4 seconds, because they fall on both sides of the window boundary at 60. That's the fixed window's weakness."},
{k:"out",code:R`class Bucket:
    def __init__(self, cap, rate):
        self.cap, self.rate, self.tokens, self.last = cap, rate, cap, 0
    def allow(self, now):
        self.tokens = min(self.cap, self.tokens + (now - self.last) * self.rate)
        self.last = now
        if self.tokens >= 1:
            self.tokens -= 1; return True
        return False
b = Bucket(2, 0.5)
print([b.allow(t) for t in (0, 0, 0, 1, 2, 10)])`,a:"[True, True, False, False, True, True]",why:"A burst of 2 is allowed, then it's empty. Half a token refills per second: at t = 1 there's 0.5 (refused), at t = 2 there's 1 (allowed). After a long pause the bucket is full again, but capped at 2."},
{k:"val",q:"What is <code>answer</code> (sliding log, 2 requests per 10 seconds)?",code:R`from collections import deque
log, limit, window = deque(), 2, 10
def allow(t):
    while log and t - log[0] >= window:
        log.popleft()
    if len(log) < limit:
        log.append(t); return True
    return False
answer = [allow(t) for t in (0, 3, 5, 10, 12, 13)]`,a:["[True, True, False, True, False, True]","True, True, False, True, False, True"],ev:"answer",why:"At 10 the request from 0 has left the window, making room. At 12 the log holds 3 and 10, so it's refused. At 13 the request from 3 leaves, making room again."},
{k:"pick",q:"This runs on 8 servers sharing one Redis. Under load, users get more than LIMIT requests. Why?",code:R`def allow(user):              # simplified: one window
    count = redis.get(user) or 0
    if count >= LIMIT:
        return False
    redis.set(user, count + 1)
    return True`,o:["Two servers can read the same count before either writes it back","Each server has a count of its own, so the limit applies eight times","The check <code>count &gt;= LIMIT</code> lets one request too many through each time","<code>redis.get</code> gives None at first, so the first request isn't counted"],a:0,why:"<code>get</code> and <code>set</code> are separate steps, so this is check-then-act across servers. An atomic INCR returns the new count in one step; compare that with the limit."}]});
MORE({id:"lld.logger",mcq:[
{k:"out",code:R`import logging, io
buf = io.StringIO()
log = logging.getLogger("shop.cart")
h = logging.StreamHandler(buf)
h.setFormatter(logging.Formatter("%(levelname)s %(name)s: %(message)s"))
log.addHandler(h); log.setLevel(logging.INFO); log.propagate = False
log.debug("hidden"); log.info("added %d items", 3); log.warning("low stock")
print(buf.getvalue().splitlines())`,a:"['INFO shop.cart: added 3 items', 'WARNING shop.cart: low stock']",why:"The DEBUG call is filtered by the logger's level. The handler writes to a string buffer through a formatter, and the <code>%d</code> argument is only filled in for records that are kept."},
{k:"out",code:R`levels = {"": "WARNING", "app": None, "app.db": "DEBUG", "app.web": None}
def effective(name):
    while levels[name] is None:
        name = name.rsplit(".", 1)[0] if "." in name else ""
    return levels[name]

print(effective("app.web"), effective("app.db"), effective("app"))`,a:"WARNING DEBUG WARNING",why:"A logger without its own level asks its parent, up to the root. <code>app.db</code> has its own level (DEBUG); <code>app.web</code> and <code>app</code> inherit the root's WARNING."},
{k:"val",q:"What is <code>answer</code> (rotation at 2 lines per file)?",code:R`files, max_lines = {"app.log": []}, 2
def write(line):
    if len(files["app.log"]) == max_lines:
        if "app.log.1" in files: files["app.log.2"] = files["app.log.1"]
        files["app.log.1"] = files["app.log"]; files["app.log"] = []
    files["app.log"].append(line)
for i in range(5):
    write("line" + str(i))
answer = files`,a:["{'app.log': ['line4'], 'app.log.1': ['line2', 'line3'], 'app.log.2': ['line0', 'line1']}"],ev:"answer",why:"Each time the current file is full, the backups shift down one place (app.log.1 → app.log.2), the current file becomes app.log.1, and a fresh app.log starts."},
{k:"pick",q:"Production runs at level INFO, yet profiling shows <code>expensive_summary</code> takes 30% of the time. Why?",code:R`def handle(order):
    log.debug(f"order details: {expensive_summary(order)}")
    process(order)`,o:["The f-string is built before <code>log.debug</code> checks the level","<code>log.debug</code> makes a record of each message and drops it later","INFO is below DEBUG, so the debug messages are still written","An f-string is much slower than <code>%s</code> with the same values"],a:0,why:"The summary is computed and then thrown away. Guard it with <code>if log.isEnabledFor(logging.DEBUG):</code>. Writing <code>log.debug(\"%s\", expensive_summary(order))</code> doesn't help here: Python works out the arguments before it calls <code>debug</code>."}]});
MORE({id:"lld.atm",mcq:[
{k:"out",code:R`class Dispenser:
    def __init__(self, note, count, nxt=None):
        self.note, self.count, self.nxt = note, count, nxt
    def dispense(self, amount, out):
        k = min(self.count, amount // self.note)
        if k: out[self.note] = k
        rest = amount - k * self.note
        if rest and self.nxt: return self.nxt.dispense(rest, out)
        return rest
chain, out = Dispenser(500, 1, Dispenser(200, 5, Dispenser(100, 5))), {}
print(chain.dispense(1300, out), out)`,a:"0 {500: 1, 200: 4}",why:"The 500 dispenser has only one note, so it pays 500 and passes 800 on. The 200s cover it exactly and the 100s aren't needed. The returned 0 means nothing is left to pay."},
{k:"out",code:R`def greedy(amount, notes):
    out = {}
    for n in sorted(notes, reverse=True):
        k = min(notes[n], amount // n)
        if k: out[n] = k; amount -= k * n
    return out if amount == 0 else None

print(greedy(380, {100: 5, 50: 2, 20: 10}), greedy(380, {100: 5, 20: 10}))`,a:"None {100: 3, 20: 4}",why:"With 50s available, greedy takes 3 × 100 and one 50, leaving 30, which 20s can't make. 380 = 3 × 100 + 4 × 20 was possible all along. Check that the amount can be paid before debiting."},
{k:"val",q:"What is <code>answer</code>?",code:R`bank, log = {"acct": 500}, []
def withdraw(amount, dispenser_ok):
    bank["acct"] -= amount; log.append(("debit", amount))
    if not dispenser_ok:
        bank["acct"] += amount; log.append(("reverse", amount))
        return "failed"
    return "ok"
answer = (withdraw(200, False), withdraw(100, True), bank["acct"], len(log))`,a:["('failed', 'ok', 400, 3)"],ev:"answer",why:"The failed withdrawal is debited and then reversed, so only the successful 100 changes the balance. Keeping both log entries leaves an audit trail."},
{k:"pick",q:"Which is the most serious problem in this session class?",code:R`class Session:
    def __init__(self, bank):
        self.bank, self.state, self.tries = bank, "card_inserted", 0
    def enter_pin(self, ok):
        if ok:
            self.state = "authenticated"
            return "ok"
        self.tries += 1
        return "wrong"
    def withdraw(self, amount):
        return self.bank.withdraw(amount)`,o:["<code>withdraw</code> doesn't check the state, so no PIN is needed","<code>tries</code> is counted but has no limit, so a PIN can be guessed","<code>enter_pin</code> returns strings, so callers have to compare text","The state is a string, so a typing mistake isn't noticed"],a:0,why:"Each action must check the current state: <code>withdraw</code> should refuse unless it's authenticated. The missing limit on tries is a real problem too, but with this bug a thief doesn't need a PIN at all. The strings are only a matter of style."}]});
MORE({id:"lld.notify",mcq:[
{k:"out",code:R`prefs = {"ana": ["email", "sms"], "bo": ["push"]}
def channels(user, hour, quiet=(22, 7)):
    loud = not (hour >= quiet[0] or hour < quiet[1])
    return [c for c in prefs.get(user, ["email"]) if c == "email" or loud]

print(channels("ana", 12), channels("ana", 23), channels("bo", 3), channels("cy", 3))`,a:"['email', 'sms'] ['email'] [] ['email']",why:"Quiet hours run from 22:00 to 07:00 across midnight, so SMS and push wait then; email never does. Users without preferences get the email default."},
{k:"out",code:R`seen, sent = set(), []
def handle(event_id, user, text):
    if event_id in seen:
        return "duplicate"
    seen.add(event_id)
    sent.append((user, text)); return "sent"

events = [("e1", "ana", "shipped"), ("e2", "bo", "paid"), ("e1", "ana", "shipped")]
print([handle(*e) for e in events], len(sent))`,a:"['sent', 'sent', 'duplicate'] 2",why:"The retried e1 has the same id, so it's skipped. That's idempotency: handling the same event twice has the same effect as handling it once."},
{k:"val",q:"What is <code>answer</code>?",code:R`def render(template, data, channel):
    text = template.format(**data)
    limit = {"sms": 20, "push": 30}.get(channel)
    return text if limit is None or len(text) <= limit else text[:limit - 3] + "..."

t = "Hi {name}, order {order} has shipped."
answer = [render(t, {"name": "Ana", "order": 42}, c) for c in ("sms", "push")]`,a:["['Hi Ana, order 42 ...', 'Hi Ana, order 42 has shipped.']"],ev:"answer",why:"The filled-in text is 29 characters. It's over the SMS limit of 20, so it's cut to 17 characters plus \"...\"; it fits the push limit of 30."},
{k:"pick",q:"Product wants WhatsApp messages next month. What's the better design?",code:R`class Notifier:
    def send(self, user, kind, text):
        if kind == "email":
            mail_server.send(user.email, text)
        elif kind == "sms":
            sms_gateway.send(user.phone, text)
        elif kind == "push":
            push_service.send(user.device, text)`,o:["One more <code>elif</code> per channel, with all the senders in one method","One class per channel with the same <code>send</code>, looked up by name","One subclass of Notifier per channel, chosen when the app starts","One function per channel, called from the same chain of <code>elif</code>"],a:1,why:"The notifier keeps a dict from name to channel and calls <code>send(user, text)</code> on it. Each new channel is then a new class, and the notifier doesn't change (open for extension, closed for modification). The lookup happens for each message; a choice made when the app starts would give every user the same channel."}]});
MORE({id:"lld.lru",
hook:{s:`<p>An image service keeps every thumbnail it has ever generated in a dict, "for speed". After a week the process is using 30 GB and the operating system kills it. The restart empties the cache, every request goes to the database at once, and the database falls over.</p>`,
 q:`How do you keep a fixed-size cache of the most useful items, with O(1) lookups and evictions?`,
 a:`how to design an LRU cache: a hash map plus a doubly linked list (or Python's <code>OrderedDict</code>) for O(1) get and put, sentinel nodes, thread safety, and when LFU or TTL eviction fits better.`},
mcq:[["Capacity 2: put a, put b, get a, put c. Which key is evicted?",["a","b","c","None"],1,"Getting a makes it the most recently used, so b is now the least recently used and makes room for c."],
 ["Why a doubly linked list rather than a singly linked one?",["Without <code>prev</code>, adding a node at the front takes O(n)","Without <code>prev</code>, unlinking a node from the middle takes O(n)","Without <code>prev</code>, finding the node for a key takes O(n)","Without <code>prev</code>, getting back to the first node takes O(n)"],1,"To unlink a node you need the node before it. The dict gives you the node itself, and <code>prev</code> gives you its neighbour. With only <code>next</code> pointers you'd have to walk the list from the head to find it. The front needs no <code>prev</code>: the head points to it."],
 ["Which <code>OrderedDict</code> operations give you an LRU cache?",["<code>move_to_end(key)</code> on every use and <code>popitem(last=True)</code> to evict","<code>move_to_end(key)</code> on every use and <code>popitem(last=False)</code> to evict","<code>move_to_end(key)</code> on <code>put</code> but not on <code>get</code>, and <code>popitem(last=False)</code> to evict","<code>d[key] = d[key]</code> on every use and <code>popitem(last=False)</code> to evict"],1,"<code>popitem(last=False)</code> removes the first item, the one unused for the longest; the default removes the newest. A <code>get</code> counts as a use too, and assigning to a key that exists doesn't move it. Both calls are O(1), because an OrderedDict is a hash map plus a doubly linked list."],
 ["When is <code>@functools.lru_cache</code> a bad idea?",["When the function is pure and its arguments are hashable","When the result depends on outside data that changes","When the function calls itself with smaller arguments","When many calls to the function have the same arguments"],1,"Caching assumes that the same arguments always give the same answer. If the answer depends on the time or a database, the cached one goes stale: use a cache with expiry, or none. The other three cases suit a cache well."]],
sum:`<p>An <b>LRU</b> (least recently used) cache holds at most <b>capacity</b> items and, when full, evicts the one unused for the longest. O(1) <b>get</b> and <b>put</b> need two structures at once: a <b>hash map</b> from key to node, and a <b>doubly linked list</b> in usage order, with <b>sentinel</b> head and tail nodes so inserts and removals never special-case the ends. Every use moves a node to the front; eviction removes the node at the back.</p><p>In Python, <code>OrderedDict</code> with <code>move_to_end</code> and <code>popitem(last=False)</code> does the same, and <code>functools.lru_cache</code> wraps functions. Make it thread-safe with one lock around each operation. Choose <b>LFU</b> when popularity matters more than recency, and add a <b>TTL</b> when data goes stale.</p>`,
gl:[["LRU","Least recently used: evict the item unused for the longest time."],["eviction","Removing an item to make room for a new one."],["hit ratio","The fraction of lookups answered from the cache."],["doubly linked list","Nodes with both next and prev pointers, so any node can be unlinked in O(1)."],["sentinel node","A dummy head or tail node that removes edge cases."],["LFU","Least frequently used: evict the item used the fewest times."],["TTL","Time to live: an entry expires a fixed time after it was stored."]],
exr:"xc27",
vbest:{y:"7ABFKPK2hD4",t:"LRU Cache - Twitch Interview Question - Leetcode 146",c:"NeetCode",m:"17:49"},
vmore:[["LRU Cache: practice problem", "https://neetcode.io/problems/lru-cache", "solve it yourself, with his written and video solutions"]]});

MORE({id:"lld.template",
hook:{s:`<p>Three exporters, for CSV, HTML and Markdown, each contain a copy of the same 40-line function: fetch the rows, write a header, write each row, write a footer. A fix for empty reports went into two of them. The third still crashes on an empty report.</p>`,
 q:`How do you write a fixed sequence of steps once and let each variant fill in only the parts that differ?`,
 a:`the Template Method pattern: a base-class method that fixes the order of the steps, abstract steps that subclasses must provide, optional hooks with defaults, the Hollywood principle, and when to prefer Strategy instead.`},
mcq:[["In Template Method, who decides the order of the steps?",["Each subclass","The base class's template method","The caller","The steps decide among themselves"],1,"The skeleton lives in one place. Subclasses fill in steps but can't change the sequence."],
 ["What is a hook?",["A step without a body that every subclass has to write","An optional step with a default that subclasses may override","The base-class method that fixes the order of the steps","A subclass method that calls the steps of its base class"],1,"The default often does nothing. Hooks are extension points: <code>setUp</code> and <code>tearDown</code> in unittest are the classic examples."],
 ["What goes wrong if a subclass overrides the template method itself?",["Python raises an error as soon as the subclass is created","The fixed order of steps no longer applies to that subclass","The steps run twice: in the base class and in the subclass","The other subclasses get the changed order as well"],1,"The subclass can now skip or reorder steps, and a fix to the sequence in the base class no longer reaches it. Subclasses should override steps and hooks, not the skeleton. Some languages can mark the template method as final."],
 ["The steps should be swappable at runtime, in any combination. Which pattern fits better?",["Template Method","Strategy","Factory","Adapter"],1,"Strategy takes the varying steps in as objects (composition), so you can choose and combine them while the program runs. Template Method fixes the variation when the class is written (inheritance)."]],
sum:`<p><b>Template Method</b> puts the skeleton of an algorithm in a base-class method and leaves some steps to subclasses. <b>Abstract steps</b> must be provided; <b>hooks</b> are optional steps with a default. The base class calls the subclass, not the other way round: the <b>Hollywood principle</b>, \"don't call us, we'll call you\".</p><p>It removes duplication between variants that share a sequence (exporters, importers, games, test cases with <code>setUp</code>/<code>tearDown</code>) and keeps fixes to the sequence in one place. Subclasses must not override the template method itself. When variations need to be mixed or changed at runtime, use <b>Strategy</b> (composition) instead.</p>`,
gl:[["template method","A base-class method that fixes the order of an algorithm's steps."],["abstract step","A step the base class declares and subclasses must provide."],["hook","An optional step with a default that subclasses may override."],["Hollywood principle","\"Don't call us, we'll call you\": the framework calls your code."],["skeleton","The fixed sequence of steps."],["inversion of control","The framework, not your code, decides when your code runs."]],
exr:"xc28",
vbest:{y:"7ocpwK9uesw",t:"Template Method Pattern – Design Patterns (ep 13)",c:"Christopher Okhravi",m:"50:42"},
vmore:[["Design Patterns playlist", "https://www.youtube.com/playlist?list=PLrhzvIcii6GNjpARdnO4ueTUAVR9eMBpc", "the whole series, one pattern per episode"]]});

MORE({id:"lld.composite",
hook:{s:`<p>A shop adds gift boxes that hold products and other boxes. The price function becomes a tower of <code>isinstance</code> checks, three levels deep, and the first box inside a box inside a box inside a box gets the wrong price.</p>`,
 q:`How do you treat one item and a group of items the same way, however deeply they nest, and walk the tree without building huge lists?`,
 a:`the Composite and Iterator patterns: leaves and containers sharing one interface, operations that recurse through the children, generators that walk a tree lazily, and printing, searching and pricing trees.`},
mcq:[["A folder holds files of size 2 and 4 and a subfolder holding a file of size 7. What is its <code>size()</code>?",["6","7","13","3"],2,"A folder's size is the sum of its children's sizes, and the subfolder answers the same question recursively: 2 + 4 + 7."],
 ["Why use <code>yield from child.walk()</code> in a tree's <code>walk()</code>?",["It visits the tree without recursion, so deep trees are no problem","It passes on the child's items one by one, without building lists","It collects the child's items in a list and returns them at once","It walks all the children at the same time, in parallel"],1,"Items are produced one at a time as the caller asks, so you can stop early and never hold the whole tree in a list. It's still recursion: each level has a generator of its own."],
 ["How do you price a bundle that can contain other bundles, each with its own discount?",["A bundle lists all products inside it and applies its own discount","A bundle adds up its children's <code>price()</code> and applies its own discount","A bundle adds up all the discounts inside it and applies the sum once","A bundle asks its parent for the discount and applies it to each child"],1,"Product and Bundle share one method, <code>price()</code>. Each node answers for itself, so recursion handles any depth and each discount applies at its own level."],
 ["You need many new operations (export, validate, render) over a fixed set of node classes, without editing each class every time. Which pattern helps?",["Singleton","Visitor","Adapter","Proxy"],1,"A Visitor holds one operation for every node type; the nodes only need an <code>accept</code> method."]],
sum:`<p><b>Composite</b> gives leaves (a file, a product, a person) and containers (a folder, a bundle, a team) the <b>same interface</b>, so callers never check which one they have. Container operations <b>recurse</b>: a folder's size is the sum of its children's sizes; a bundle's price is its children's prices minus its discount. This handles any nesting depth.</p><p><b>Iterator</b> gives a way to walk the tree. In Python, a generator <code>__iter__</code> or <code>walk()</code> with <code>yield from</code> produces nodes lazily, so callers can stop early. To add many operations over a fixed set of node classes, use a <b>Visitor</b>.</p>`,
gl:[["composite","A container that holds components and is a component itself."],["leaf","A component with no children."],["component interface","The methods leaves and containers share."],["recursion","Solving a problem by asking the same question of smaller parts."],["iterator","An object that hands out items one at a time."],["yield from","Passes on every item from another generator."],["visitor","An object holding one operation for every node type."]],
exr:"xc29",
vbest:{y:"EWDmWbJ4wRA",t:"Composite Pattern – Design Patterns (ep 14)",c:"Christopher Okhravi",m:"1:11:23"},
vmore:[["Iterator Pattern – Design Patterns (ep 16)", "https://www.youtube.com/watch?v=uNTNEfwYXhI", "his episode on the Iterator pattern"],
 ["Design Patterns playlist", "https://www.youtube.com/playlist?list=PLrhzvIcii6GNjpARdnO4ueTUAVR9eMBpc", "the whole series"]]});

MORE({id:"lld.proxy",
hook:{s:`<p>A document viewer opens a 300-page catalogue and loads all 900 high-resolution images up front: 40 seconds before the first page appears, and 2 GB of memory. The same app lets any logged-in user call <code>delete()</code> on any document.</p>`,
 q:`How can a stand-in object control access to a real one (loading it lazily, caching it, checking permissions) without callers noticing, and how do a million similar objects share their common data?`,
 a:`the Proxy pattern (lazy, caching, protection and remote proxies), how it differs from a decorator, and the Flyweight pattern for sharing immutable state between many objects.`},
mcq:[["An image viewer loads a large image only when it's scrolled into view. Which kind of proxy is that?",["Protection proxy","Virtual proxy","Remote proxy","Caching proxy"],1,"A virtual (or lazy) proxy stands in for the image and creates the real one the first time it's needed."],
 ["In a Flyweight, what is stored per object?",["Its whole state: position, mesh, texture and colour","Its extrinsic state, such as its position","Its intrinsic state, such as its texture","A copy of the shared state, in case it has to change"],1,"The intrinsic state (mesh, texture, colour) is the same for every tree of a type, so it lives once in a shared flyweight. A million trees can share two TreeType objects; each tree keeps just its position and a reference."],
 ["Proxy and Decorator look the same in code. What's the difference?",["A decorator adds behaviour; a proxy changes the interface","A decorator adds behaviour; a proxy controls access to its subject","A decorator wraps one object; a proxy stands in front of a whole subsystem","A decorator controls access; a proxy adds features that you can stack"],1,"The structure is identical: same interface, wraps an object. The intent differs: decorators are meant to be stacked, while a proxy decides when, whether or where its subject is reached."],
 ["Why put permission checks in a protection proxy instead of inside the service?",["A proxy can refuse a call, but a service has to answer it","The service keeps to its own job, and the checks sit in one place","The check runs only once per user instead of on every call","Even code that has the real service can't skip the check"],1,"Separating access control from the work keeps both simpler, and trusted internal code can still use the service directly. The proxy must check <i>before</i> forwarding, on every call."]],
sum:`<p>A <b>Proxy</b> has the same interface as a real object (the <b>subject</b>) and sits in front of it to control access. A <b>virtual proxy</b> creates an expensive object lazily; a <b>caching proxy</b> answers repeated requests from memory; a <b>protection proxy</b> checks permissions before forwarding; a <b>remote proxy</b> hides a network call. Callers use it just like the real object, but a call can now be refused or take longer. In Python, <code>__getattr__</code> makes generic forwarding proxies easy.</p><p><b>Flyweight</b> saves memory when there are huge numbers of similar objects: the shared, immutable <b>intrinsic</b> state lives in a few flyweights handed out by a factory cache, and each object keeps only its <b>extrinsic</b> state (position, owner) plus a reference.</p>`,
gl:[["proxy","A stand-in with the same interface that controls access to a real object."],["subject","The real object behind a proxy."],["virtual proxy","Creates the real object only when it's first needed."],["caching proxy","Remembers results so repeated requests skip the real object."],["protection proxy","Checks permissions before forwarding a call."],["flyweight","A shared object holding state common to many objects."],["intrinsic / extrinsic state","Shared, unchanging data versus per-object data passed in or stored separately."]],
exr:"xc30",
vbest:{y:"NwaabHqPHeM",t:"Proxy Pattern – Design Patterns (ep 10)",c:"Christopher Okhravi",m:"37:35"},
vmore:[["Design Patterns playlist", "https://www.youtube.com/playlist?list=PLrhzvIcii6GNjpARdnO4ueTUAVR9eMBpc", "the whole series, one pattern per episode"]]});

MORE({id:"lld.chess",
hook:{s:`<p>The first version of a chess program has a 400-line <code>move()</code> function with a branch for every piece type. Adding castling breaks the knight. And the game happily lets a player move a pinned piece, leaving their own king in check.</p>`,
 q:`How do you model chess so each piece knows its own moves, the shared rules live in one place, and moves that expose your king are rejected?`,
 a:`how to design a chess game: Board, Piece subclasses, Player, Move and Game; generating moves with direction vectors; checking legality by testing whether your own king is attacked afterwards; moves as commands for undo; and detecting checkmate and stalemate.`},
mcq:[["How many squares can a rook reach from any square of an empty 8 × 8 board?",["7","14","16","28"],1,"7 other squares along its row plus 7 along its column, wherever it stands."],
 ["Where should the \"this move would leave my king in check\" test live?",["In each Piece subclass, which knows how that piece moves","In the game rules, which try each candidate move on the board","In the King class, which watches the squares around the king","In the user interface, which greys out forbidden moves"],1,"Pieces only know their movement patterns. Whether a move is legal depends on the whole position, so the game checks it once for all pieces: make the move, test whether your king is attacked, undo it."],
 ["What do checkmate and stalemate have in common, and what separates them?",["The king is attacked in both; only in stalemate can it escape","No legal moves in both; only in checkmate is the king attacked","The king is stuck in both; only in stalemate can other pieces move","Both end the game with a winner; only checkmate needs a check"],1,"The side to move has no legal move in both. If its king is in check it's checkmate, otherwise it's stalemate, which is a draw. So one function (\"no legal moves\") plus one test (\"in check?\") detects both."],
 ["Why represent each move as an object (the Command pattern)?",["It runs faster than changing the board directly","It can undo itself, which gives you history and replays","It decides by itself whether it's legal","It keeps the movement pattern of each piece in one place"],1,"A Move knows how to do and undo itself, so a list of moves is the history: you can step back, replay it or write it down. Undo is also what the legality check uses: make the move, test for check, undo it."]],
sum:`<p>Chess is a test of clean <b>polymorphism</b>. A <b>Board</b> maps squares to pieces; each <b>Piece</b> subclass knows how it moves. Sliding pieces (rook, bishop, queen) share one helper: walk each <b>direction vector</b> until the edge or a piece (capture an enemy, stop before your own). Knights and kings take single steps from a list of offsets.</p><p>The <b>Game</b> holds whose turn it is and the move history. A candidate move is <b>legal</b> only if your own king isn't attacked afterwards: make the move, test, undo. Represent moves as <b>commands</b> to get undo and history for free. No legal moves means <b>checkmate</b> (if in check) or <b>stalemate</b>. Special rules (castling, en passant, promotion) become extra move types.</p>`,
gl:[["candidate move","A move that follows a piece's movement pattern, before checking the king's safety."],["legal move","A candidate move that doesn't leave your own king in check."],["direction vector","A (dx, dy) step a piece repeats or takes once."],["sliding piece","A rook, bishop or queen: it moves any distance until blocked."],["check","The king is attacked."],["checkmate / stalemate","No legal moves, with or without being in check."],["FEN","A text format describing a chess position."]],
exr:"xc31",
vbest:{y:"RVHNcng0oF0",t:"System Design Interview: Chess Game | Low Level Design | Design Principles | LLD | Machine Coding",c:"Udit Agarwal",m:"55:42"}});

MORE({id:"lld.hotel",
hook:{s:`<p>A small hotel's booking site checks "is room 12 free on the 10th?" one date at a time. A guest staying 10–14 March and another arriving on the 14th are reported as a clash, so the hotel loses a booking. A week later, two websites sell its last double room for the same weekend.</p>`,
 q:`How do you model rooms, nights and reservations so availability is correct, prices are worked out night by night, and the last room is never sold twice?`,
 a:`how to design a hotel booking system: hotels, room types, rooms, guests and reservations; stays as half-open date ranges; availability by room type and night; pricing night by night; and reserving every night of a stay atomically.`},
mcq:[["Stay A is [3, 6) and stay B is [6, 9). Do they clash?",["Yes: both stays include the night of day 6","No: A leaves on the day that B arrives","Yes: the room needs an empty night between two stays","No: two stays clash only if they start on the same day"],1,"Half-open intervals: two stays overlap only if a_in &lt; b_out and b_in &lt; a_out. Here 6 &lt; 6 is false: A doesn't use the night of day 6."],
 ["Weekday rate 100, weekend rate 150. A stay covers the nights of Thursday, Friday and Saturday; Friday and Saturday are weekend nights. What's the total?",["300","350","400","450"],2,"Price night by night: 100 + 150 + 150 = 400."],
 ["How would you answer \"is a deluxe room free from 10 to 14 March?\" quickly?",["Go through all reservations and compare their dates with the stay","Keep a count per room type and night, and look at all four nights","Keep a count per room type and night, and look at the first night","Count the deluxe rooms that are free today and subtract arrivals"],1,"Hotels sell nights of a room type. With a count of booked rooms per type and night, the answer takes four lookups: the nights of 10, 11, 12 and 13 March must each have a room left."],
 ["A guest wants to extend their stay by two nights. What happens in the design?",["The check-out date moves, since the guest already has the room","The two extra nights are checked and priced like a new booking","The whole stay is cancelled and booked again at today's prices","The two extra nights are added at the price of the first night"],1,"Extensions reuse the same availability and pricing rules, just for the new nights. If the room type is full on one of them, the hotel can offer another type."]],
sum:`<p>A hotel sells <b>nights</b>, not rooms. A stay is a <b>half-open interval</b> [check-in, check-out): it uses each night from check-in up to the night before check-out, so one guest can leave the morning another arrives. Two stays clash if <code>a_in &lt; b_out and b_in &lt; a_out</code>. Model hotels, <b>room types</b>, rooms, guests and reservations.</p><p>Track <b>inventory per room type per night</b>, and usually assign the actual room at check-in. A booking must reserve <b>every night or none</b>, atomically (a transaction with a constraint), so the last room isn't sold twice. Prices are computed <b>night by night</b> (weekends, seasons, occupancy), while cancellation and pricing rules are strategies that change without touching reservations.</p>`,
gl:[["half-open interval","[start, end): includes start, excludes end."],["night","The unit a hotel sells: one room type for one date."],["room type","A category such as single, double or suite, with its own inventory and prices."],["inventory","How many rooms of a type are still free on each night."],["reservation","A guest's booking of a room type for a range of nights."],["overbooking","Selling more rooms than exist, expecting some no-shows."]],
exr:"xc32",
vbest:{y:"pYYmvaKy-yQ",t:"Database Design for a Hotel Management System",c:"Database Star",m:"12:14"},
vmore:[["Database design articles", "https://www.databasestar.com/database-design/", "his written guides to designing tables and relationships"]]});

// Test yourself: output and code-reading questions.
MORE({id:"lld.lru",mcq:[
{k:"out",code:R`from collections import OrderedDict
cache, cap, out = OrderedDict(), 2, []
for op, *args in [("put", "a", 1), ("put", "b", 2), ("get", "a"), ("put", "c", 3), ("get", "b"), ("get", "c")]:
    if op == "get":
        if args[0] in cache: cache.move_to_end(args[0]); out.append(cache[args[0]])
        else: out.append(-1)
    else:
        cache[args[0]] = args[1]; cache.move_to_end(args[0])
        if len(cache) > cap: cache.popitem(last=False)
print(out, list(cache))`,a:"[1, -1, 3] ['a', 'c']",why:"Getting a refreshes it, so putting c evicts b (the least recently used). The OrderedDict's order is the usage order, oldest first."},
{k:"out",code:R`from functools import lru_cache

@lru_cache(maxsize=2)
def square(n):
    return n * n

for n in [1, 2, 1, 3, 2, 1]:
    square(n)
info = square.cache_info()
print(info.hits, info.misses, info.currsize)`,a:"1 5 2",why:"Only the second call with 1 is a hit. Calling 3 evicts 2, calling 2 evicts 1, and calling 1 evicts 3: with only two slots, this pattern keeps missing."},
{k:"val",q:"What is <code>answer</code> (LRU hits with 2 and with 3 slots)?",code:R`from collections import OrderedDict
def lru_hits(trace, cap):
    d, hits = OrderedDict(), 0
    for k in trace:
        if k in d: hits += 1; d.move_to_end(k)
        else:
            d[k] = 1
            if len(d) > cap: d.popitem(last=False)
    return hits
answer = (lru_hits("abacabad", 2), lru_hits("abacabad", 3))`,a:["(3, 4)","3, 4"],ev:"answer",why:"With 2 slots, c pushes out b and later b pushes out c, so only the a's after the first are hits (3). With 3 slots, the second b is also a hit (4)."},
{k:"pick",q:"Two threads share this cache. One calls <code>get(\"x\")</code> while the other evicts \"x\". What can happen, and what's the simplest fix?",code:R`class LRU:
    def __init__(self, cap):
        self.cap, self.d = cap, OrderedDict()

    def get(self, key):
        if key not in self.d:
            return -1
        self.d.move_to_end(key)
        return self.d[key]`,o:["<code>move_to_end</code> raises KeyError: hold one lock around all of <code>get</code> and <code>put</code>","<code>move_to_end</code> raises KeyError: hold a lock around that one line","<code>get</code> puts \"x\" back into the cache: evict it once more after the call","Nothing: each call on an OrderedDict is one step, so no lock is needed"],a:0,why:"The other thread can evict \"x\" between the <code>in</code> check and <code>move_to_end</code>. Each step is safe on its own, but the check and the use together aren't. One lock around the whole <code>get</code> and the whole <code>put</code> makes each operation atomic; a lock around one line doesn't."}]});
MORE({id:"lld.template",mcq:[
{k:"out",code:R`class Beverage:
    def prepare(self):
        steps = ["boil", self.brew(), "pour"]
        return steps + [self.extras()] if self.wants_extras() else steps
    def wants_extras(self): return True
class Tea(Beverage):
    def brew(self): return "steep tea"
    def extras(self): return "lemon"
class Coffee(Beverage):
    def brew(self): return "drip coffee"
    def wants_extras(self): return False
print(Tea().prepare(), Coffee().prepare())`,a:"['boil', 'steep tea', 'pour', 'lemon'] ['boil', 'drip coffee', 'pour']",why:"<code>prepare</code> is the template method: the order never changes. <code>brew</code> is a required step; <code>wants_extras</code> is a hook with a default that Coffee overrides."},
{k:"out",code:R`from abc import ABC, abstractmethod
class Exporter(ABC):
    def export(self, rows):
        return "\n".join([self.header()] + [self.row(r) for r in rows])
    @abstractmethod
    def row(self, r): ...
    def header(self): return "--"
class Csv(Exporter):
    def row(self, r): return ",".join(map(str, r))
try: Exporter()
except TypeError: print("abstract")
print(Csv().export([(1, 2), (3, 4)]))`,a:"abstract\n--\n1,2\n3,4",why:"An abstract step can't be left out: the base class can't be instantiated. Csv provides <code>row</code>, keeps the default header and inherits the skeleton unchanged."},
{k:"val",q:"What is <code>answer</code>?",code:R`log = []
class Job:
    def run(self):
        self.before(); log.append("work:" + self.name()); self.after()
    def before(self): pass
    def after(self): log.append("done")
class Backup(Job):
    def name(self): return "backup"
    def before(self): log.append("lock")
class Report(Job):
    def name(self): return "report"
Backup().run(); Report().run()
answer = log`,a:["['lock', 'work:backup', 'done', 'work:report', 'done']"],ev:"answer",why:"Both jobs run the same skeleton. Backup fills in the optional <code>before</code> hook; Report keeps the default, which does nothing."},
{k:"pick",q:"Why is <code>HtmlExporter</code> a problem?",code:R`class Exporter:
    def export(self, rows):
        if not rows:
            return ""
        return "\n".join([self.header()] + [self.row(r) for r in rows])

class HtmlExporter(Exporter):
    def export(self, rows):
        return "<table>" + "".join(self.row(r) for r in rows) + "</table>"
    def row(self, r):
        return "<tr>" + str(r) + "</tr>"`,o:["It replaces <code>export</code>, so the empty-rows rule and the header are skipped","It has no <code>header</code> method, so creating an HtmlExporter raises an error","It puts all rows on one line, but HTML needs a new line for each row","It changes <code>row</code>, so a CSV exporter would now return HTML rows as well"],a:0,why:"<code>export</code> is the template method, and overriding the skeleton defeats the pattern. Override only the steps, and add hooks (such as <code>before_rows</code>/<code>after_rows</code>) for the table tags."}]});
MORE({id:"lld.composite",mcq:[
{k:"out",code:R`class File:
    def __init__(self, name, size): self.name, self.sz = name, size
    def size(self): return self.sz
class Folder:
    def __init__(self, name, *kids): self.name, self.kids = name, kids
    def size(self): return sum(k.size() for k in self.kids)
root = Folder("root", File("a", 2), Folder("src", File("b", 4), Folder("empty")), File("c", 7))
print(root.size(), root.kids[1].size(), root.kids[1].kids[1].size())`,a:"13 4 0",why:"Every node answers <code>size()</code>; folders ask their children. An empty folder sums nothing, which is 0. No caller ever checks whether it has a file or a folder."},
{k:"out",code:R`class Node:
    def __init__(self, name, *kids): self.name, self.kids = name, kids
    def walk(self, depth=0):
        yield depth, self.name
        for k in self.kids:
            yield from k.walk(depth + 1)

tree = Node("menu", Node("drinks", Node("tea"), Node("coffee")), Node("cake"))
for depth, name in tree.walk():
    print("." * depth + name)`,a:"menu\n.drinks\n..tea\n..coffee\n.cake",why:"<code>walk</code> yields the node, then everything its children yield, one level deeper: a pre-order traversal produced lazily."},
{k:"val",q:"What is <code>answer</code>?",code:R`seen = []
class Node:
    def __init__(self, name, *kids): self.name, self.kids = name, kids
    def walk(self):
        seen.append(self.name); yield self.name
        for k in self.kids: yield from k.walk()

tree = Node("a", Node("b", Node("c")), Node("d"))
first = next(n for n in tree.walk() if n.startswith("b"))
answer = (first, seen)`,a:["('b', ['a', 'b'])"],ev:"answer",why:"Generators are lazy: the search stops at b, so c and d are never visited. A version that built the full list first would visit every node."},
{k:"pick",q:"A bundle inside a bundle gets the wrong price, and with one more level the code crashes. What's the design fix?",code:R`def price(item):
    if isinstance(item, Product):
        return item.price
    if isinstance(item, Bundle):
        total = 0
        for x in item.items:
            if isinstance(x, Product): total += x.price
            elif isinstance(x, Bundle): total += sum(y.price for y in x.items)
        return total * (1 - item.discount)`,o:["Give both classes a <code>price()</code>, and let a bundle sum its children's prices","Add another <code>elif</code> with a loop for the third level of bundles","Turn each bundle into a flat list of its products when it's created","Let a nested bundle use the discount of the outermost bundle"],a:0,why:"The hand-written levels stop at two and also skip inner discounts; a flat list of products would lose those discounts too. With Composite each node prices itself, recursively, so any depth works."}]});
MORE({id:"lld.proxy",mcq:[
{k:"out",code:R`loads = []
def load(path):
    loads.append(path); return "pixels of " + path
class LazyImage:
    def __init__(self, path): self.path, self._data = path, None
    @property
    def data(self):
        if self._data is None: self._data = load(self.path)
        return self._data
pages = [LazyImage("p1.png"), LazyImage("p2.png"), LazyImage("p3.png")]
print(pages[1].data, pages[1].data == pages[1].data, loads)`,a:"pixels of p2.png True ['p2.png']",why:"Creating the three proxies loads nothing. Only the page that's actually viewed is loaded, once; later reads reuse the stored data."},
{k:"out",code:R`class Counting:
    def __init__(self, obj): self._obj, self.calls = obj, {}
    def __getattr__(self, name):
        attr = getattr(self._obj, name)
        if not callable(attr): return attr
        def wrapper(*a):
            self.calls[name] = self.calls.get(name, 0) + 1
            return attr(*a)
        return wrapper
items = Counting([3, 1, 2])
items.append(5); items.sort(); items.append(0)
print(items._obj, items.calls)`,a:"[1, 2, 3, 5, 0] {'append': 2, 'sort': 1}",why:"<code>__getattr__</code> runs only for names the proxy itself doesn't have, so every list method is forwarded through a counting wrapper. The list can't tell it's behind a proxy."},
{k:"val",q:"What is <code>answer</code>?",code:R`class TreeType:
    def __init__(self, species, texture): self.species, self.texture = species, texture
types = {}
def tree(x, y, species):
    key = (species, species + ".png")
    if key not in types: types[key] = TreeType(*key)
    return (x, y, types[key])

forest = [tree(i, i * 2, ["oak", "pine"][i % 2]) for i in range(1000)]
answer = (len(forest), len(types), forest[0][2] is forest[2][2])`,a:["(1000, 2, True)"],ev:"answer",why:"A thousand trees share two TreeType flyweights. Each tree stores only its coordinates and a reference, and trees of the same species point to the same object."},
{k:"pick",q:"What's wrong with this protection proxy?",code:R`class GuardedDocs:
    def __init__(self, docs, roles):
        self.docs, self.roles = docs, roles

    def delete(self, user, doc_id):
        result = self.docs.delete(doc_id)
        if self.roles.get(user) != "admin":
            raise PermissionError(user)
        return result`,o:["It deletes the document before it checks the user's role","<code>roles.get(user)</code> raises KeyError for a user without a role","It returns the result, which a protection proxy has to hide","It checks the role in <code>delete</code> instead of in <code>__init__</code>"],a:0,why:"When the error is raised, the document is already gone. A protection proxy must decide before the call reaches the real object: move the check above the forwarding line. (For an unknown user <code>roles.get</code> returns None, so the check refuses them.)"}]});
MORE({id:"lld.chess",mcq:[
{k:"out",code:R`def knight(sq):
    f, r = ord(sq[0]) - 97, int(sq[1]) - 1
    jumps = [(1, 2), (2, 1), (2, -1), (1, -2), (-1, -2), (-2, -1), (-2, 1), (-1, 2)]
    return sorted(chr(97 + f + a) + str(r + b + 1) for a, b in jumps
                  if 0 <= f + a < 8 and 0 <= r + b < 8)

print(knight("a1"), len(knight("d4")), len(knight("b1")))`,a:"['b3', 'c2'] 8 3",why:"A knight has 8 jumps; the board's edges cut them down. In the corner only 2 remain, in the centre all 8, and from b1 three (a3, c3, d2)."},
{k:"out",code:R`def slide(start, dirs, own, enemy):
    out = []
    for dx, dy in dirs:
        x, y = ord(start[0]) - 97 + dx, int(start[1]) - 1 + dy
        while 0 <= x < 8 and 0 <= y < 8:
            s = chr(97 + x) + str(y + 1)
            if s in own: break
            out.append(s)
            if s in enemy: break
            x, y = x + dx, y + dy
    return sorted(out)
print(slide("c1", [(1, 1), (-1, 1)], {"d2"}, {"a3"}))`,a:"['a3', 'b2']",why:"Up-right is blocked at once by a friendly piece on d2. Up-left reaches b2, then captures on a3 and stops. Rooks, bishops and queens all use this one helper with different directions."},
{k:"val",q:"What is <code>answer</code>?",code:R`def status(legal_moves, in_check):
    if legal_moves:
        return "play"
    return "checkmate" if in_check else "stalemate"

answer = [status(["e4"], True), status([], True), status([], False)]`,a:["['play', 'checkmate', 'stalemate']"],ev:"answer",why:"Being in check with a legal reply is just check. With no legal moves, check decides between checkmate and stalemate."},
{k:"pick",q:"Undoing a capture with this Move loses a piece. Why?",code:R`class Move:
    def __init__(self, frm, to):
        self.frm, self.to = frm, to

    def do(self, board):
        board[self.to] = board.pop(self.frm)

    def undo(self, board):
        board[self.frm] = board.pop(self.to)`,o:["<code>do()</code> overwrites the captured piece without saving it","<code>undo()</code> puts the captured piece back on the wrong square","<code>undo()</code> takes the moved piece off the board altogether","<code>do()</code> swaps <code>frm</code> and <code>to</code>, so the wrong piece is taken"],a:0,why:"A command must save whatever it needs to reverse itself: here, the piece that was on the target square (if any). Store it in <code>do()</code> and put it back in <code>undo()</code>."}]});
MORE({id:"lld.hotel",mcq:[
{k:"out",code:R`def clash(a, b):
    return a[0] < b[1] and b[0] < a[1]

stays = [(3, 6), (6, 9), (5, 7), (1, 3)]
print([clash(stays[0], s) for s in stays[1:]])`,a:"[False, True, False]",why:"Stays are half-open [in, out). Back-to-back stays (6, 9) and (1, 3) don't share a night with (3, 6); only (5, 7) overlaps, on night 5."},
{k:"out",code:R`from datetime import date, timedelta
def nights(check_in, check_out):
    d, end = date.fromisoformat(check_in), date.fromisoformat(check_out)
    while d < end:
        yield d; d += timedelta(days=1)

stay = list(nights("2024-03-14", "2024-03-17"))
print([d.strftime("%a %d") for d in stay])
print(sum(150 if d.weekday() in (4, 5) else 100 for d in stay))`,a:"['Thu 14', 'Fri 15', 'Sat 16']\n400",why:"Check-out on the 17th means three nights. <code>weekday()</code> is 4 for Friday and 5 for Saturday, so two weekend nights at 150 and one weekday night at 100."},
{k:"val",q:"What is <code>answer</code> (2 double rooms)?",code:R`rooms, used = {"double": 2}, {}
def book(kind, a, b):
    if any(used.get((kind, n), 0) >= rooms[kind] for n in range(a, b)):
        return False
    for n in range(a, b): used[(kind, n)] = used.get((kind, n), 0) + 1
    return True

answer = [book("double", 1, 4), book("double", 2, 3), book("double", 2, 5), book("double", 3, 5)]`,a:["[True, True, False, True]","True, True, False, True"],ev:"answer",why:"Night 2 is full after the first two bookings, so the stay 2–5 is refused as a whole (no nights reserved). The stay 3–5 only needs nights 3 and 4, which still have a room."},
{k:"pick",q:"Two websites book the same room for the same weekend at the same moment, and both succeed. What's the fix?",code:R`def book(db, room, check_in, check_out):
    for night in range(check_in, check_out):
        if db.is_booked(room, night):
            return False
    for night in range(check_in, check_out):
        db.mark_booked(room, night)
    return True`,o:["One transaction with a unique constraint on (room, night)","A second check of each night just before it's marked","One loop that checks and marks each night in turn","A short random delay before the two loops"],a:0,why:"Check-then-act across two requests is a race. A unique constraint makes the database refuse the duplicate, and the transaction ensures no partial booking is left behind."}]});
}
