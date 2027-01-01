// ==== hld.cqrs ====
MORE({id:"hld.cqrs",
wk:{t:"Two children, one last place: who gets into the course?",
h:`<p>A swimming course has 5 places. The club writes down everything that happens: Ana joined, Ben joined, Cho joined, Ben left, Dan joined, Eve joined.</p>
<p>Now the parents of Finn and the parents of Gita press "join" at the same second. How does the club make sure that the course is never overfull?</p>`,
steps:[
["1. The obvious way: a table of who is in", `<p>One row for each child who is in the course. Joining adds a row, leaving deletes it. The number of free places is 5 minus the number of rows. For many apps that is enough.</p>
<p>But then the trainer asks: "Ben was here last week. Where is he?" The table doesn't know. His row is gone, and with it the only sign that he was ever here. So this club stores the changes themselves, as events. It never overwrites or deletes one.</p>`],
["2. Work out who is in from the events", `<table class="trace"><tr><th>event</th><th>who is in</th><th>free</th></tr>
<tr><td>1 Ana joined</td><td>Ana</td><td>4</td></tr>
<tr><td>2 Ben joined</td><td>Ana, Ben</td><td>3</td></tr>
<tr><td>3 Cho joined</td><td>Ana, Ben, Cho</td><td>2</td></tr>
<tr><td>4 Ben left</td><td>Ana, Cho</td><td>3</td></tr>
<tr><td>5 Dan joined</td><td>Ana, Cho, Dan</td><td>2</td></tr>
<tr><td>6 Eve joined</td><td>Ana, Cho, Dan, Eve</td><td>1</td></tr></table>
<p>Going through the events from the first to the last is called <b>replaying</b>. One place is free, and the list also says what happened to Ben.</p>`],
["3. Both press at the same second", `<p>Joining has two parts: first read the events and count, then add a new one. Something else can happen in between:</p>
<table class="trace"><tr><th>time</th><th>parents of</th><th>do</th><th>free</th></tr>
<tr><td>1</td><td>Finn</td><td>read: 1 free</td><td>1</td></tr>
<tr><td>2</td><td>Gita</td><td>read: 1 free</td><td>1</td></tr>
<tr><td>3</td><td>Finn</td><td>add: Finn joined</td><td>0</td></tr>
<tr><td>4</td><td>Gita</td><td>add: Gita joined</td><td>−1</td></tr></table>
<p>Both checked the rule, and both were right when they looked. Still, there are now 6 children on 5 places. It isn't enough to check. What you checked must <b>still be true when you write</b>.</p>`],
["4. What to carry along: how far you have read", `<p>Each request remembers how many events it has read: 6. When it writes, it says: <b>add this, but only if the log still ends at 6</b>. The log compares and adds in one step, so nobody can get in between.</p>
<table class="trace"><tr><th>child</th><th>has read</th><th>log ends at</th><th>answer</th></tr>
<tr><td>Finn</td><td>6</td><td>6</td><td>in</td></tr>
<tr><td>Gita</td><td>6</td><td>7</td><td>read again</td></tr>
<tr><td>Gita</td><td>7</td><td>7</td><td>full</td></tr></table>
<p>Gita's parents get an honest "full" instead of a place that doesn't exist. Nobody had to wait for a lock. This is called <b>optimistic concurrency</b>: you go ahead as if you were alone, and you notice it if you weren't.</p>`],
["5. The code", `<pre><code class="py">PLACES = 5

def children(log):
    inside = []
    for what, name in log:       # replay: no rules in here
        if what == "joined":
            inside.append(name)
        else:
            inside.remove(name)
    return inside

def join(log, name, seen):       # seen: how many events were read
    if len(children(log[:seen])) &gt;= PLACES:
        return "full"
    if len(log) != seen:         # somebody was faster
        return "read again"
    log.append(("joined", name))
    return "in"

log = [("joined", "Ana"), ("joined", "Ben"), ("joined", "Cho"),
       ("left", "Ben"), ("joined", "Dan"), ("joined", "Eve")]
tries = [("Finn", 6), ("Gita", 6), ("Gita", 7)]
answers = [join(log, name, seen) for name, seen in tries]
answers  # -&gt; ['in', 'read again', 'full']</code></pre>
<p>With a real database, comparing and adding must be <b>one</b> step. A table with the columns <code>course</code> and <code>number</code> can do that, with a unique index on both together. Then both requests try to write event 7 of this course, and the database refuses the second one.</p>`],
["6. And the number on the website?", `<p>The page says "1 place free". It doesn't replay anything. It reads a small table with one line for each course, and this table is updated from the events. It is a read model, and it can be a second behind. So Gita's parents may see a free place that is already gone. No harm is done, because the page only shows. <b>The log decides.</b></p>
<p>That is the idea of CQRS: one side decides and writes, the other side shows. Never check the rule against the table of the website.</p>`],
["7. Cost, and the cases to test", `<p>Each try replays the events of this course: O(n) for n events. That is little, because every course has its own log. For an account with a million events you would start from a snapshot. And if a thousand people want the same place at once, most of them read again and again. Then it is better to put the requests for one course into a queue and handle them one by one.</p>
<p>Test two free places and two children: both must get in, the second one after reading again. Test a course with no events. And test parents who press twice: with this code, their child can be in the course twice. That needs one more rule in <code>join</code>: whoever is in can't join again.</p>`]]},
faq:[
["What is the difference between a command and an event?", `<p>A command is a wish, and it can be refused: "let Finn join". An event is a fact: "Finn joined". That is why events are named in the past tense. The rules are checked when a command arrives. When events are replayed, nothing is checked again, because it has already happened.</p>`],
["Does CQRS need two databases?", `<p>No. It starts with two kinds of code: one changes data and checks the rules, the other only reads. Both can use the same database, for example with an extra table that has one ready line for each course. A second database is worth it when reading needs something that the first one can't do well, such as full-text search. It also adds delay and work, so wait until you need it.</p>`],
["Why does event sourcing nearly always come with CQRS?", `<p>Because a log answers one question well: what happened to this one account? For "which accounts have less than 10 euros?" you would have to replay every account. So you build a table for such questions and update it from the events: a read model. The other way round, it isn't needed. CQRS also works with normal tables and without events.</p>`],
["What do I do when a wrong event is in the log?", `<p>Leave it there, and add another one that puts it right, for example "correction: Ben is still in". Bookkeepers do the same. Every read model gets the correction as its next event, so it repairs itself. And later you can see both: the mistake, and the moment when it was corrected.</p>`],
["Is event sourcing the same as sending events through Kafka?", `<p>No. Sending events tells <b>other</b> services that something has happened. Event sourcing means that a service works out <b>its own</b> state from stored events. You can do one without the other. And a message log isn't automatically a good store for events: you must be able to load the events of one account quickly, and to refuse a new event if somebody else was faster.</p>`]],
myth:[
["A history table next to the data is event sourcing", `There, the row with the current value is the truth, and the history is an extra. If the code forgets to write it, nobody notices. In event sourcing there is no other truth: a change that isn't in the log hasn't happened.`],
["With events you can answer every question about the past", `Only if the answer was written down. "Ben left" doesn't say why. So think about what people may want to know later, for example the reason, and put it into the event from the start.`],
["With CQRS, users always see old data", `The delay comes from updating the read model later, not from having two models. If both are in one database, one transaction can update both, and nothing is behind. The price is that every write takes longer.`],
["If one part uses CQRS, the whole system should", `Use it where reading and writing really differ, or where the history counts. The address book next to it can stay a simple table. One system can have both.`]]});
// ==== hld.availability ====
MORE({id:"hld.availability",
wk:{t:"A server dies: for how long do users see errors?",
h:`<p>A ticket site runs on two servers, A and B. A load balancer sends every second request to A and the others to B. Each server could carry all of them alone. Every 10 seconds the load balancer asks both: "Are you there?" This is the health check. At second 44, A crashes. For how long do users get errors?</p>`,
steps:[
["1. The quick answer: not at all", `<p>There are two servers, so B takes over. The formula for two copies sees it like that too: 1 − 0.01² = 99.99%. But it counts only the time in which <b>both</b> are down, as if the switch took no time.</p>
<p>It does take time. The load balancer can't see that A is dead. It goes on sending every second request there, and each of them fails, until something tells it to stop. (Some load balancers then try the other server. This one doesn't.)</p>`],
["2. When is a server dead?", `<p>A dead server doesn't say so. It only stops answering. So a check counts as missed when no answer has come after a second or two. (We leave out these seconds below.) But a healthy server can miss a check too, because it is busy for a moment. Here that happens at second 20. If one missed check were enough, A would be thrown out for nothing.</p>
<p>So for each server the load balancer carries along two numbers: <b>how many checks in a row were missed</b>, and how many in a row were good. The rule here: after 3 missed ones, A gets no more requests. After 2 good ones, it is back.</p>`],
["3. Trace it", `<table class="trace"><tr><th>sec</th><th>answer</th><th>missed</th><th>good</th><th>A is</th></tr>
<tr><td>0</td><td>yes</td><td>0</td><td>1</td><td>in</td></tr>
<tr><td>10</td><td>yes</td><td>0</td><td>2</td><td>in</td></tr>
<tr><td>20</td><td>no</td><td>1</td><td>0</td><td>in</td></tr>
<tr><td>30</td><td>yes</td><td>0</td><td>1</td><td>in</td></tr>
<tr><td>40</td><td>yes</td><td>0</td><td>2</td><td>in</td></tr>
<tr><td>50</td><td>no</td><td>1</td><td>0</td><td>in</td></tr>
<tr><td>60</td><td>no</td><td>2</td><td>0</td><td>in</td></tr>
<tr><td>70</td><td>no</td><td>3</td><td>0</td><td>out</td></tr>
<tr><td>80</td><td>no</td><td>4</td><td>0</td><td>out</td></tr>
<tr><td>90</td><td>no</td><td>5</td><td>0</td><td>out</td></tr>
<tr><td>100</td><td>yes</td><td>0</td><td>1</td><td>out</td></tr>
<tr><td>110</td><td>yes</td><td>0</td><td>2</td><td>in</td></tr></table>
<p>From second 44 to second 70, every request to A fails. That is <b>half of all requests, for 26 seconds</b>.</p>
<p>The miss at second 20 does no harm: the next good check sets the number back to 0. At second 95 somebody starts A again. It gets requests only after two good checks.</p>`],
["4. The code", `<pre><code class="py">def changes(answers, every=10, out_after=3, in_after=2):
    missed = good = 0
    state, log = "in", []
    for i, ok in enumerate(answers):
        missed = 0 if ok else missed + 1
        good = good + 1 if ok else 0
        if state == "in" and missed == out_after:
            state = "out"
            log.append((i * every, state))
        elif state == "out" and good == in_after:
            state = "in"
            log.append((i * every, state))
    return log

# the answers at second 0, 10, 20 and so on: 1 is yes, 0 is no
answers = [1, 1, 0, 1, 1, 0, 0, 0, 0, 0, 1, 1]
changes(answers)  # -&gt; [(70, 'out'), (110, 'in')]</code></pre>
<p>Try <code>out_after=1</code> with the same answers. The crash is noticed at second 50, after 6 seconds instead of 26. But at second 20, A is thrown out as well, although it is healthy.</p>`],
["5. From seconds to nines", `<p>At worst, A dies right after a good check. Then three checks have to fail: about 3 × 10 = 30 seconds. In that time half of the requests fail, which is as bad as 15 seconds with everything down.</p>
<p>Now compare: another site has only one server, and a person who gets up at night and repairs it in 50 minutes. Say that each of the two sites has two crashes in a month of 30 days:</p>
<table class="trace"><tr><th>who helps</th><th>one crash</th><th>two crashes</th><th>available</th></tr>
<tr><td>a person</td><td>50 min</td><td>100 min</td><td>99.7685%</td></tr>
<tr><td>health check</td><td>15 s</td><td>30 s</td><td>99.9988%</td></tr></table>
<p>A target of 99.9% allows 43 minutes in such a month. With a person, a single crash already takes longer than that. So the time you lose is <b>how often × how long</b>. You can't prevent every crash, but you can make each one short.</p>
<p>The second row is true only as long as B is fine while A is down, and the load balancer itself never fails. So real systems have a second one of that, too.</p>`],
["6. Quicker isn't always better", `<p>Check every second, and the errors end sooner. But the stricter the rule, the more healthy servers it throws out.</p>
<p>Think of a rush: all servers are slow, because there is too much to do. A strict rule throws one of them out. The others get its share, become slower still, and are thrown out too. In the end no server is left, although none was broken. That is why some load balancers ignore the checks when too many servers seem dead at once.</p>`],
["7. Cost, and the cases to test", `<p>A check costs one tiny request, and the load balancer keeps two numbers for each server. That is next to nothing.</p>
<p>Test a single missed check: nothing may happen. Test a crash right after a good check: that is the longest wait. And test a server that misses every second check. It never misses three in a row, so it is never thrown out, and still many of its users get errors. That is why a good load balancer also counts how many real requests fail.</p>`]]},
faq:[
["Availability, reliability, fault tolerance: what is the difference?", `<p>Available means: it is up when I ask. Reliable means: it works for a long time without failing. Fault-tolerant means: it goes on working although one of its parts has failed. A service that stops for one second in every hour is available more than 99.9% of the time. But it isn't reliable: every hour it cuts somebody off. Fault tolerance is one way to reach the other two.</p>`],
["Does planned maintenance count as downtime?", `<p>For the people who want to use the service, yes: they only see that nothing works. Some contracts leave out maintenance that was announced, so read how the number is defined. It is better to need no break at all. Update one server after the other while the rest carry on. Change a database in small steps, so that the old and the new program can both work with it.</p>`],
["Is availability counted in minutes or in requests?", `<p>Both are used. Ten minutes of outage at night and ten at noon are the same in minutes, but at noon far more requests fail. And often a service isn't completely down: for an hour, one request in twenty fails. Minutes can't show that, requests can. So with a lot of traffic, it is usually better to count the share of requests that went well. Always say which one you mean.</p>`],
["My service needs five others. Can it be better than they are?", `<p>Yes, if it doesn't need them at that moment. A service counts in the chain only if you can't answer without it. So keep the last answer in a cache, leave out what is only nice to have, and put work that can wait into a queue. Say that each of the five has 99.9%. If you need them all, about 99.5% is left for you. If you can do without three of them, it is 99.8%.</p>`],
["How do I choose a target in an interview?", `<p>Ask what happens when the service is down. If people just come back later, as with a photo app, 99.9% is fine. If every minute costs sales, as in a checkout, aim for 99.99%. Then say what that costs: 99.99% leaves about 4 minutes a month, so no repair may wait for a person. One system can have several targets. The checkout needs a better one than the reviews below a product.</p>`]],
myth:[
["Two servers at 70% load are safe, because one of them can fail", `When one fails, the other has to carry 140%. It can't, so it fails too. A second server helps only if the rest can carry everything. With two servers, each must stay below 50%. With four, below 75%.`],
["Most outages come from broken machines", `Very often the cause is a change: a new version or a new setting. A second server doesn't help if both get the same bad update. So change one server first, watch it, and keep the way back short.`],
["My cloud provider guarantees 99.99%, so it will be up", `Such a promise is about money. If the provider misses the number, you can ask for part of your money back. Your users had the outage all the same. So plan for the day on which the provider is down.`],
["99.9% means that everybody is served well", `It is an average. If the app never works for one user in a thousand, the number can be 99.9% as well. So look at it separately for each country, each kind of phone and each important page.`]]});
// ==== hld.metrics ====
MORE({id:"hld.metrics",
wk:{t:"One more label, and the disk is full: count the series",
h:`<p>A shop counts its requests in a metric with two labels: the page, and the status (200 is fine, 500 is an error). Then support asks: "Which customers get errors?" So somebody adds a third label, the number of the user. A week later, the disk of the metrics database is full. What happened?</p>`,
steps:[
["1. The obvious idea: just add the label", `<p>It is one line of code, and in the test all is well: three testers, a few requests. In a normal table, one more column isn't expensive either.</p>
<p>But a metrics database isn't a table with one row for each request. It keeps one <b>series</b> for each combination of labels, for example "cart, 200". A series is a counter, and its value is stored again and again, here every 10 seconds.</p>`],
["2. What do you pay for?", `<p>Not for requests. A series with a single request gets a new value every 10 seconds, just like a series with a million. That is why metrics are cheap: a million visits to the cart are still one series.</p>
<p>You pay for <b>different combinations</b>. So that is what to carry along: a set of all the combinations that have turned up so far.</p>`],
["3. Trace it", `<p>Eight requests, and the number of series after each one:</p>
<table class="trace"><tr><th>request</th><th>labels: page, status</th><th>and user</th></tr>
<tr><td>cart 200 u1</td><td>1</td><td>1</td></tr>
<tr><td>cart 200 u2</td><td>1</td><td>2</td></tr>
<tr><td>home 200 u1</td><td>2</td><td>3</td></tr>
<tr><td>cart 200 u3</td><td>2</td><td>4</td></tr>
<tr><td>cart 500 u2</td><td>3</td><td>5</td></tr>
<tr><td>home 200 u4</td><td>3</td><td>6</td></tr>
<tr><td>cart 200 u1</td><td>3</td><td>6</td></tr>
<tr><td>home 200 u2</td><td>3</td><td>7</td></tr></table>
<p>In the middle, the number soon stands still: there are only so many pages and statuses. On the right it grows with every new user. Only the seventh request adds nothing: its page, status and user are the same as in the first one.</p>`],
["4. The code", `<pre><code class="py">def series(requests, labels):
    seen = set()
    for r in requests:
        seen.add(tuple(r[name] for name in labels))
    return len(seen)

rows = ["cart 200 u1", "cart 200 u2", "home 200 u1", "cart 200 u3",
        "cart 500 u2", "home 200 u4", "cart 200 u1", "home 200 u2"]
names = ["page", "status", "user"]
requests = [dict(zip(names, row.split())) for row in rows]

[series(requests, names[:k]) for k in (1, 2, 3)]  # -&gt; [2, 3, 7]</code></pre>
<p>With the page alone there are 2 series, with the status 3, with the user 7. The set throws away what is there already, so repeated requests cost nothing.</p>`],
["5. From eight requests to a real shop", `<p>Say the shop has 20 pages, 5 statuses and 50 servers, and the server is a label too. That makes at most 20 × 5 × 50 = 5,000 series. With one value every 10 seconds, each series gets 8,640 values a day, and a stored value takes, say, 2 bytes.</p>
<p>Now add the user. A million people come in a day, and each one leaves, say, 5 new combinations:</p>
<table class="trace"><tr><th>labels</th><th>series</th><th>disk a day, up to</th></tr>
<tr><td>page, status, server</td><td>5,000</td><td>86 MB</td></tr>
<tr><td>and user</td><td>5,000,000</td><td>86 GB</td></tr></table>
<p>One line of code, and <b>a thousand times as much data</b>. The memory is often full even before the disk, because the database keeps a list there to find each series quickly.</p>`],
["6. Where does the user belong?", `<p>In the logs and the traces. A log line costs only once, at the moment when something happens. If 2,000 requests fail in a day, that is 2,000 lines, each with the user, the page and the reason.</p>
<p>That answers support's question exactly. And the metric goes on doing its own job: it says <b>how many</b> requests fail, and it can ring the alarm. The logs say <b>who</b> had the problem and <b>why</b>.</p>`],
["7. Before you add a label", `<p>Ask: how many different values can it have, and can that number grow without end? Then multiply. "Phone or computer" doubles the series. A country can already mean 200 times as many. Look out for hidden numbers, too: the address <code>/product/4711</code> is different for every product. Use the pattern <code>/product/{id}</code> as the label.</p>
<p>The program adds each request to the set once: O(n) for n requests. Test the same request twice (no new series), a label that always has the same value (nothing changes) and no labels at all (exactly one series).</p>`]]},
faq:[
["Counter, gauge or histogram: which one do I take?", `<p>A counter only goes up: requests since the start. A gauge goes up and down: the memory in use, the length of a queue. A histogram counts how many values fall into each range: up to 100 ms, up to 300 ms, and so on. So ask what you want to know. How often? A counter. How much right now? A gauge. How is it spread? A histogram.</p>`],
["How do I choose the buckets of a histogram?", `<p>Start from your promise. If the target is "faster than 300 ms", one bucket must end at exactly 300. Otherwise you can't count how many requests kept the promise. Around that point choose narrow buckets, further away wide ones. A percentile can only be as exact as the bucket it falls into. But don't take too many: in many systems, each bucket is a series of its own.</p>`],
["Can't I log every request and count later?", `<p>For a small site, yes. With a lot of traffic it gets expensive: one line for each request, instead of one number every 10 seconds. And an alarm that first has to search through millions of lines comes late. So many teams use metrics for the alarm, keep a log line for every error, and keep only some of the lines for requests that went well.</p>`],
["At night I have only 20 requests an hour. Does the alarm still work?", `<p>Not well. If 1 of 20 fails, that is 5%. With a target of 99.9%, this is a burn rate of 50, and one single error wakes somebody up. Three things help: ring only if at least a few requests have failed, look at a longer window, or send test requests of your own all the time, so that there is always something to measure.</p>`],
["Who notices when the monitoring itself is down?", `<p>Nobody, unless you plan for it: no data looks just like no errors. So let an alarm ring when a server stops sending numbers. For the monitoring itself, turn it round. It sends a sign of life every minute to a second, very small system somewhere else. When the sign stops, that system rings.</p>`]],
myth:[
["p99 is the slowest that a request can be", `One request in 100 is slower still, and it may be much slower. With a million requests a day, that is 10,000. So look at the p99.9 or at the slowest request as well, especially for the checkout.`],
["No errors on the dashboard means that all is well", `Maybe no requests arrive at all, or the server has stopped reporting. So watch the traffic too. When it drops to zero in the middle of the day, that is a reason for an alarm, even with 0 errors.`],
["With traces, I don't need logs any more", `A trace shows that the call to the bank took 3 seconds. Why it did is often only in the log. Write the trace id into every log line: then you can jump from the slow call straight to its lines.`],
["The best month is one that uses none of the error budget", `Then you were probably too careful. The budget is there to be spent: on new versions, on trying things out, on a test of the failover. If it is always left over, you can release faster.`]]});
// ==== hld.kvstore ====
MORE({id:"hld.kvstore",
wk:{t:"The deleted photo that came back",
h:`<p>A photo app keeps each photo in a key-value store, with copies on three nodes: A, B and C. A write counts when 2 of them have confirmed it (W = 2), and a read asks 2 of them (R = 2). Ana deletes a photo, and the app says "deleted". The next day the photo is back, and nobody has uploaded it again. How can that happen?</p>`,
steps:[
["1. The obvious way: take the value out", `<p>A put stores a value on the nodes, so a delete takes it away from them. A and B do that and confirm. That makes two, W = 2 is reached, and the app may say "deleted".</p>
<p>C is down that afternoon and hears nothing of it. That looks harmless: such things happen all the time, and R + W &gt; N is still true. Another node can keep a note for C, too (hinted handoff). But notes are thrown away after a while, and they can get lost. So the store must not depend on them.</p>`],
["2. Trace it", `<p>What each node has after each step (v1 is version 1, the photo):</p>
<table class="trace"><tr><th>what happens</th><th>A</th><th>B</th><th>C</th></tr>
<tr><td>photo added</td><td>v1</td><td>v1</td><td>v1</td></tr>
<tr><td>deleted, C is away</td><td>none</td><td>none</td><td>v1</td></tr>
<tr><td>C is back, read B and C: photo</td><td>none</td><td>v1</td><td>v1</td></tr>
<tr><td>read A and B: photo</td><td>v1</td><td>v1</td><td>v1</td></tr></table>
<p>Look at the third row. B says "I have nothing", and C says "I have version 1". The rule is that the newest version wins. So the photo wins against nothing, and <b>read repair</b> copies it back to B. The next read does the same for A. The store has repaired itself, but in the wrong direction.</p>`],
["3. What is missing: a version for \"nothing\"", `<p>B's answer can mean two things: "this was deleted", or "I have never heard of it". They must not look the same. The first is news, the second is a gap.</p>
<p>So a delete has to be a <b>write</b>. It puts a marker in the place of the photo, with the next version number: "version 2, gone". This marker is called a <b>tombstone</b>, and from now on every node carries it along like any other value.</p>`],
["4. The same day with a marker", `<table class="trace"><tr><th>what happens</th><th>A</th><th>B</th><th>C</th></tr>
<tr><td>photo added</td><td>v1</td><td>v1</td><td>v1</td></tr>
<tr><td>deleted, C is away</td><td>v2 gone</td><td>v2 gone</td><td>v1</td></tr>
<tr><td>C is back, read B and C: gone</td><td>v2 gone</td><td>v2 gone</td><td>v2 gone</td></tr>
<tr><td>read A and B: gone</td><td>v2 gone</td><td>v2 gone</td><td>v2 gone</td></tr></table>
<p>Now version 1 from C meets version 2 from B, and loses. The same read repair that brought the photo back before now takes it away from C.</p>`],
["5. The code", `<pre><code class="py">def read(nodes, key, asked):
    answers = [nodes[n].get(key, (0, None)) for n in asked]
    version, value = max(answers, key=lambda a: a[0])
    if version &gt; 0:
        for n in asked:                       # read repair
            nodes[n][key] = (version, value)
    return value

def day(marker):
    nodes = {n: {"photo": (1, "beach")} for n in "ABC"}
    for n in "AB":                            # C is away
        if marker:
            nodes[n]["photo"] = (2, None)
        else:
            del nodes[n]["photo"]
    return read(nodes, "photo", "BC")         # C is back

[day(marker=False), day(marker=True)]  # -&gt; ['beach', None]</code></pre>
<p>The two days differ in one line only: take the entry out, or write <code>(2, None)</code>. The function <code>read</code> is the same for both.</p>`],
["6. How long does the marker stay?", `<p>Markers need space, so one day they have to go. But not before every node has seen them. Say that markers are thrown away after 7 days, and C is away for 10. When C comes back, A and B have nothing again, C has version 1, and the story starts from the beginning.</p>
<p>So there are two rules. Within those 7 days, the nodes must compare all their data at least once, for example with Merkle trees. Then a node that missed the marker gets it too, even for a photo that nobody looks at. And if a node was away for longer than that, don't let it bring its old data along: empty it, and fill it again from the others.</p>`],
["7. Cost, and the cases to test", `<p>A delete costs as much as a write, and at first it makes the store bigger, not smaller. The space comes back only when old entries are cleaned up (compaction). Until then the markers lie in the files like normal entries. So a store in which a lot is deleted can get slower.</p>
<p>Test a read of a key that never existed: nothing may be written. Test a delete while all three nodes are up. And test a new photo under the same name after the delete. It needs version 3, or the marker wins against it.</p>`]]},
faq:[
["Which of the many machines do I send my request to?", `<p>To any of them. The node that gets your request becomes its coordinator. It works out from the key which three nodes have it, asks them, waits for enough answers and replies to you. Many client programs know the ring themselves and go straight to one of the three. That saves one trip through the network.</p>`],
["The store reports an error. Is my value saved or not?", `<p>You can't know. Say that W = 2, but only one node has confirmed in time. You get an error, and yet that one node has your value. Nobody takes it back, and a later repair may even spread it. So an error means "not sure", not "not saved". Usually you just send the same put again: storing the same value twice changes nothing.</p>`],
["How do I find all carts that contain milk?", `<p>Not with a get, because the store finds things only by their key. It would have to look through every cart on every machine. If you ask this often, save a second entry the other way round: the key is "milk", the value is a list of carts. Then you must keep both up to date. If you have many such questions, another kind of database fits better.</p>`],
["Why three copies, and not two or ten?", `<p>With two copies, safe reads and writes need W = 1 and R = 2, or the other way round. So one broken node stops either the reads or the writes. With three, W = 2 and R = 2 are enough, and one node may be down without stopping anything. Five copies survive two broken nodes, but they need more space and more work for every write. For most data, three is a good middle.</p>`],
["Is Redis a store like this, too?", `<p>It is a key-value store, but it is built differently. Redis keeps the data in memory. In a cluster, each key has one primary, which takes all the writes and passes them on to its replicas a moment later. So normally a write counts as soon as one machine has it. If this machine dies at the wrong moment, its last writes can be lost. In return it is very fast. That is why it is often used as a cache.</p>`]],
myth:[
["With enough machines, no key can be too busy", `All requests for one key go to the same few nodes, however many machines you have. If half the country looks at one key, more machines don't help. Put a cache in front of it, or split the key into several.`],
["A get costs next to nothing: it is only a dictionary", `It is a dictionary on another machine, so every get is a trip through the network. A loop with 100 gets makes 100 trips, one after the other. Ask for many keys in one request.`],
["The more machines, the less often something breaks", `It is the other way round. Say that a machine breaks once in three years. With 1,000 machines, that is about one every day. So broken nodes are normal here, and the repair has to work without people.`]]});
// ==== hld.idgen ====
MORE({id:"hld.idgen",
wk:{t:"Random numbers: when do two guests get the same one?",
h:`<p>At a festival, several helpers hand out wristbands. Each band gets a random number with four digits, from 0000 to 9999. The helpers can't talk to each other, and nobody checks anything. 100 guests come. How likely is it that two of them have the same number?</p>`,
steps:[
["1. The quick guess", `<p>There are 10,000 numbers and only 100 guests. Just one number in a hundred is used, so the risk must be about 1%.</p>
<p>That sounds right, but it answers another question: "Will the <b>next</b> guest get a number that is taken?" For that one guest it is 1%. But a clash between <b>any</b> two guests is a clash, and each of the 100 had a chance to cause one.</p>`],
["2. Count the pairs", `<p>Two guests are a pair, and each pair has a chance of 1 in 10,000 to be equal. So the number of pairs counts, not the number of guests. 10 guests make 45 pairs. 100 guests make 100 × 99 / 2 = 4,950. That is almost half of 10,000, so the risk must be far above 1%.</p>
<p>With 10 times as many guests there are 110 times as many pairs. That is why it goes wrong so suddenly.</p>`],
["3. What to carry along", `<p>For the exact answer, look at the opposite: <b>the chance that all guests so far have different numbers</b>. The first guest can't clash. The second one must miss 1 number, so 9,999 of 10,000 are fine. The third must miss 2, so 9,998 are fine. Go on like this and multiply all these shares. What is then missing to 100% is the risk of a clash.</p>`],
["4. Trace it", `<table class="trace"><tr><th>guests</th><th>pairs</th><th>all different</th><th>a clash</th></tr>
<tr><td>2</td><td>1</td><td>99.99%</td><td>0.01%</td></tr>
<tr><td>10</td><td>45</td><td>99.55%</td><td>0.45%</td></tr>
<tr><td>50</td><td>1,225</td><td>88.45%</td><td>11.55%</td></tr>
<tr><td>100</td><td>4,950</td><td>60.86%</td><td>39.14%</td></tr>
<tr><td>119</td><td>7,021</td><td>49.42%</td><td>50.58%</td></tr>
<tr><td>200</td><td>19,900</td><td>13.49%</td><td>86.51%</td></tr></table>
<p>With 100 guests the risk is 39%, not 1%. From 119 guests on, a clash is more likely than not, although nearly 99% of the numbers are still free. This is called the <b>birthday effect</b> or birthday paradox: in a class of 23, it is more likely than not that two pupils share a birthday.</p>`],
["5. The code", `<pre><code class="py">def clash(numbers, guests):
    different = 1.0
    for taken in range(guests):
        different *= 1 - taken / numbers
    return 1 - different

risks = [clash(10_000, n) for n in (10, 100, 200)]
[round(r, 4) for r in risks]  # -&gt; [0.0045, 0.3914, 0.8651]</code></pre>
<p>Try <code>clash(365, 23)</code> for the birthdays: it gives a little more than 0.5.</p>`],
["6. From wristbands to servers", `<p>The rule to remember: it gets dangerous near the <b>square root</b> of how many numbers there are. For 10,000 numbers that is 100. Each extra bit doubles the numbers. So this is what a billion random IDs mean:</p>
<table class="trace"><tr><th>random bits</th><th>a clash in a billion IDs</th></tr>
<tr><td>32</td><td>certain</td></tr>
<tr><td>64</td><td>1 in 37</td></tr>
<tr><td>122 (UUIDv4)</td><td>1 in 11 billion billion</td></tr></table>
<p>So that is why a UUID is so long: the length replaces the check. A Snowflake ID gets by with 64 bits because nothing in it is random. Its machine number makes sure that two machines can't make the same ID.</p>`],
["7. Cost, and the cases to test", `<p>The loop takes one step for each guest: O(n). For a billion IDs, use an estimate instead: n² / (2 × numbers). For 10 guests it gives 0.5%, which is close to 0.45%. It is good only while the risk is small.</p>
<p>Test one guest (the risk is 0). Test one guest more than there are numbers (the risk is 1, because two must share). And what if you need short codes, for example for links? Then a clash will come. So let the database refuse a code that exists, with a unique index, and draw a new one.</p>`]]},
faq:[
["Which kind of ID should I take?", `<p>With one database, its own counter is fine. If several programs or devices make IDs, take UUIDv7: it needs no setup, and it sorts by time. If an ID has to fit into 64 bits and you make very many of them, take Snowflake, but then you must look after machine numbers and clocks. If people have to type the code, make it short and random, and let the database refuse a code that exists.</p>`],
["Servers come and go. How does each one get its machine number?", `<p>It borrows one. When a server starts, it asks a small central store for a free number, and then renews the loan every few seconds. If the server dies, the loan runs out, and later another one may have the number. The store is asked for each server and not for each ID, so it isn't a bottleneck. One rule matters: a server that can't renew its loan must stop making IDs before the loan runs out.</p>`],
["Why does Snowflake count from its own start date and not from 1970?", `<p>Because 41 bits of milliseconds last for less than 70 years. Most computers count time from 1970, and from there the bits would be used up in 2039. If you start on 1 January 2025 instead, they last until 2094. Choose the date once, write it down and never change it: with another start date, new IDs could repeat old ones.</p>`],
["Why does my ID end in the wrong digits in the browser?", `<p>JavaScript stores a normal number with 53 exact bits, and a Snowflake ID can need 63. The rest gets rounded: 1234567890123456789 turns into 1234567890123456800. Then your page asks for an order that doesn't exist. So send such IDs as text, in quotes. The same happens in some spreadsheets.</p>`],
["There are gaps in my IDs. Is something lost?", `<p>No. An ID only has to be different from the others. A counter in a database leaves gaps too, for example when a transaction is cancelled (rolled back). And if a server gets a block of 1,000 numbers and restarts, the rest of the block is gone. If you need numbers without gaps, as for some invoices, keep a counter in a table and raise it in the same transaction that saves the invoice. That is slower, because the invoices have to wait for each other.</p>`]],
myth:[
["The larger ID was always made later", `With Snowflake, that is true only for IDs from the same machine. The clocks of two machines can differ by some milliseconds. So an ID from the clock that is behind can be smaller and still newer. If it matters who came first, let one place decide.`],
["A UUID gives nothing away", `UUIDv4 is random and says nothing. But UUIDv7 and Snowflake begin with the time, so everybody who sees the ID can read when the account or the order was made. If that is a secret, show another, random ID.`],
["Any random number will do for a UUID", `It must come from the secure source of the system, as in <code>uuid.uuid4()</code>. A simple generator that starts with the same seed on two servers gives both of them the same numbers, in the same order.`],
["Counters can't work with two databases", `They can: one counts 1, 3, 5 and the other 2, 4, 6. The two never clash. But a third database is hard to add later, and a larger number no longer means newer.`]]});
// ==== hld.bloom ====
MORE({id:"hld.bloom",
wk:{t:"How many different members came? Count them with coin flips",
h:`<p>A sports centre has two doors, A and B. At each door there is a card reader. Many members come in several times a day, through either door. In the evening the centre wants to know how many <b>different</b> members came. But a reader has so little memory that it can't keep a list of all the cards.</p>`,
steps:[
["1. The ways that come to mind first", `<p>Count how often the doors open? Then somebody who comes three times counts three times. Let each reader count its different members, and add up the two results? Then everybody who used both doors counts twice.</p>
<p>A list of all card numbers at each door gives the right answer: put the two lists together and throw out the doubles. But a list grows with every new card. For a website with 100 million visitors and 16 bytes for each number, that is 1.6 GB, for one page and one day.</p>`],
["2. A rare event tells you how many tried", `<p>Imagine a hall full of people. Each has a coin with a 0 on one side and a 1 on the other, and flips it until the 1 comes. Half of them need one flip, a quarter need two, an eighth need three. Only 1 in 1,024 gets ten zeros in a row and so needs more than ten flips.</p>
<p>Now you hear only one thing: the record was 11 flips. Then there were probably one or two thousand people in the hall. You haven't counted anybody, and you have kept one small number.</p>`],
["3. What to carry along", `<p>Who flips the coin for a card? A <b>hash function</b>. It turns the card into a long row of bits that look like coin flips. The same card always gets the same bits, so coming twice can't change the record.</p>
<p>One record alone is a bad guess, because a single lucky card can push it up. So the first bits of the hash choose a <b>group</b>, and each group keeps its own record. Carry along <b>one small number for each group: the most flips that any of its cards has needed</b>. Here we take four groups: 00, 01, 10 and 11.</p>`],
["4. Trace the two doors", `<p>At door A:</p>
<table class="trace"><tr><th>card</th><th>hash bits</th><th>flips</th><th>numbers</th></tr>
<tr><td>Ana</td><td>11 01</td><td>2</td><td>0 0 0 2</td></tr>
<tr><td>Zoe</td><td>01 0001</td><td>4</td><td>0 4 0 2</td></tr>
<tr><td>Ana</td><td>11 01</td><td>2</td><td>0 4 0 2</td></tr>
<tr><td>Leo</td><td>01 01</td><td>2</td><td>0 4 0 2</td></tr></table>
<p>The first two bits are the group, and the flips end with the first 1. Ana's second visit changes nothing. Nor does Leo, who is new, because group 01 has a 4 already. So you can't see one visitor more or less. But the more cards come, the higher the records get.</p>
<p>At door B, which starts with four zeros too:</p>
<table class="trace"><tr><th>card</th><th>hash bits</th><th>flips</th><th>numbers</th></tr>
<tr><td>Ana</td><td>11 01</td><td>2</td><td>0 0 0 2</td></tr>
<tr><td>Ben</td><td>00 00001</td><td>5</td><td>5 0 0 2</td></tr>
<tr><td>Cho</td><td>10 1</td><td>1</td><td>5 0 1 2</td></tr></table>`],
["5. Put the two doors together", `<p>In each group, take the <b>larger</b> of the two numbers:</p>
<table class="trace"><tr><th>group</th><th>00</th><th>01</th><th>10</th><th>11</th></tr>
<tr><td>door A</td><td>0</td><td>4</td><td>0</td><td>2</td></tr>
<tr><td>door B</td><td>5</td><td>0</td><td>1</td><td>2</td></tr>
<tr><td>both</td><td>5</td><td>4</td><td>1</td><td>2</td></tr></table>
<p>One reader that had seen every card would have exactly the same four numbers. So Ana, who used both doors, isn't counted twice. This method is called <b>HyperLogLog</b>, and this step is why it suits many servers: each one keeps its own numbers, and in the evening only these few numbers are sent.</p>`],
["6. The code, with 1,024 groups", `<pre><code class="py">import hashlib

def note(numbers, card):
    h = hashlib.sha256(card.encode()).digest()
    bits = f"{int.from_bytes(h[:8], 'big'):064b}"
    cut = len(numbers).bit_length() - 1    # 1,024 groups: 10 bits
    group = int(bits[:cut], 2)
    flips = (bits[cut:] + "1").index("1") + 1
    numbers[group] = max(numbers[group], flips)

def estimate(numbers):
    m = len(numbers)
    return round(0.72 * m * m / sum(2.0 ** -n for n in numbers))

a, b = [0] * 1024, [0] * 1024
for i in range(7_000):
    note(a, f"card {i}")
for i in range(4_000, 10_000):
    note(b, f"card {i}")
both = [max(x, y) for x, y in zip(a, b)]
[estimate(a) + estimate(b), estimate(both)]  # -&gt; [12936, 9930]</code></pre>
<p>There were 7,000 cards at A, 6,000 at B, and 10,000 different ones. Adding up counts far too many. The numbers put together are only 0.7% off. That is a bit lucky, as step 7 shows.</p>
<p>How does <code>estimate</code> work? A record of 3 stands for about 2 × 2 × 2 = 8 cards in its group. The function takes the harmonic mean of these guesses, which is an average in which one lucky group counts little. Then it multiplies by the number of groups. The 0.72 comes from mathematicians: without it, the result would be too high.</p>`],
["7. Cost, and the cases to test", `<p>Each card costs one hash and one comparison: O(1). The memory never grows. A number stays below 64, so 6 bits are enough for it:</p>
<table class="trace"><tr><th>groups</th><th>memory</th><th>usual error</th></tr>
<tr><td>64</td><td>48 bytes</td><td>13%</td></tr>
<tr><td>1,024</td><td>768 bytes</td><td>3.25%</td></tr>
<tr><td>16,384</td><td>12 KB</td><td>0.81%</td></tr></table>
<p>Test the same card a thousand times, and the same cards in another order: the numbers must not change. Then test very few cards. With no card at all the formula says 737, and with 20 cards it says 747, because it isn't made for groups that are still empty. So real HyperLogLogs count a small crowd in another way, for example by how many groups are still 0.</p>`]]},
faq:[
["If I must check every maybe anyway, what does the filter save?", `<p>Every look at the disk after a "no". Say a file on disk gets a million questions about keys that it doesn't have. Without the filter that is a million reads. With 1% wrong maybes it is about 10,000. But for a key that is in the file, the filter saves nothing: it says maybe, and the read has to happen anyway. So a filter pays off where most questions are about things that aren't there.</p>`],
["When should I just take a normal set?", `<p>Whenever it fits. A set is exact, you can delete from it, and it can list its items. A million web addresses of 50 letters need more than 100 MB in a Python set, which is no problem for a laptop. A Bloom filter with 1% wrong maybes needs 1.2 MB for them. That matters if there are billions of items, or if every phone has to download the list.</p>`],
["My filter is full. Can I make it bigger?", `<p>Not by adding bits. The places of an item depend on the size of the filter, and the items aren't stored, so nobody can put them into their new places. Build a larger filter from the real data. Or put a second filter next to the first: new items go into the second, and a question goes to both. Better plan with some room: with twice as many items as planned, 1% wrong maybes turn into about 16%.</p>`],
["Which hash function do I take?", `<p>One that spreads well and gives the same result on every machine and after every start. Python's own <code>hash()</code> doesn't: for text, it normally changes with every start of the program. A filter that was saved yesterday would then say "no" to items that are in it. SHA-256 from <code>hashlib</code> works and is fine for learning. Libraries take faster ones, such as MurmurHash or xxHash.</p>`],
["When is a nearly right number not good enough?", `<p>When money or somebody's rights depend on it. An invoice for "about 10,000 calls" won't do. And if an account is blocked after five wrong passwords, a Count-Min sketch can block somebody who typed only one, because others fell on the same counters. Count such things exactly. A nearly right number is fine for a chart, a trend, or a top 10 in which nobody minds if places 9 and 10 swap.</p>`]],
myth:[
["1% false positives means that 99 of 100 maybes are right", `The 1% is about the items that were <b>never added</b>: 1 in 100 of them gets a maybe. Ask about a million addresses, of which only 1,000 were added. You get 1,000 right maybes and about 10,000 wrong ones, so ten of eleven maybes are wrong. The filter still did its job: about 989,000 looks were saved.`],
["More hash functions make the filter more exact", `Only up to a point, because each one also sets more bits. With 10 bits for each item, 7 hash functions give about 0.8% wrong maybes. With 20 of them, 86% of the bits are 1, and the wrong maybes rise to more than 5%.`],
["A filter holds no names, so I can give it to anybody", `Whoever has it can ask it. Is Ben's address on the list of this clinic? A "no" is certain, and a "maybe" is a strong hint, because only 1 in 100 strangers gets one. Guard a filter like the list it was made from.`],
["HyperLogLog is never more than 0.8% wrong", `0.8% is the usual distance, not a limit. About one count in three is further away, and now and then one is 2% off. So write "about" next to such a number, and don't look for a reason when it changes by 1% from one day to the next.`]]});
// ==== hld.chat ====
MORE({id:"hld.chat",
wk:{t:"Bo leaves the house: why do his messages stop?",
h:`<p>Bo is at home. His phone is on the Wi-Fi and has an open line (a WebSocket) to gateway s1. The registry says where he is: <code>bo: s1</code>. He has all messages up to number 41.</p>
<p>At second 10 he leaves the house, and the phone changes to mobile data. Ann sends him number 42 at second 11, and number 43 at second 45. When does he see them?</p>`,
steps:[
["1. The obvious way: write it in, cross it out", `<p>Each gateway looks after its own lines. When a phone connects, the gateway writes into the registry: "Bo is with me." When the line ends, it crosses Bo out. A server with a message for Bo looks him up there. If it finds a gateway, the message goes to it. If it finds nothing, Bo is offline and gets a push notification.</p>
<p>That seems to cover everything. But when Bo walks out of the Wi-Fi, his phone can't say goodbye any more. The old line is dead, and s1 doesn't know. That is why a gateway asks every line now and then: "Are you still there?" Here, s1 asks at second 30, waits ten seconds for an answer, and gives up at second 40.</p>`],
["2. Trace it", `<table class="trace"><tr><th>second</th><th>what happens</th><th>registry: Bo is at</th><th>Bo has up to</th></tr>
<tr><td>0</td><td>connects to s1</td><td>s1</td><td>41</td></tr>
<tr><td>10</td><td>leaves the Wi-Fi</td><td>s1</td><td>41</td></tr>
<tr><td>11</td><td>42 goes to s1: dead line</td><td>s1</td><td>41</td></tr>
<tr><td>13</td><td>connects to s2, asks for all after 41</td><td>s2</td><td>42</td></tr>
<tr><td>40</td><td>s1 gives up, crosses Bo out</td><td>nowhere</td><td>42</td></tr>
<tr><td>45</td><td>43: only a push</td><td>nowhere</td><td>42</td></tr></table>
<p>Number 42 went into a dead line, and that did no harm. It was stored first, so Bo got it two seconds later, when his phone asked for everything after 41.</p>
<p>Number 43 is the strange one. Bo is looking at the chat, and his line to s2 works. Still, the registry says that he is offline.</p>`],
["3. Who made the mistake?", `<p>It was s1. It was right about one thing: the old line was dead. But it crossed out an entry that s2 had written in the meantime. And s2 doesn't write it again, because its own line is fine. So nothing comes through Bo's open line any more, until his phone happens to connect again.</p>
<p>Such a mistake is hard to find. It needs a phone that changes its network, and old news that arrives late. When you test at your desk, you hardly ever see it. With millions of phones, it happens all day.</p>`],
["4. What to carry along: which line it was", `<p>The entry has to say more than "Bo is at s1". Give each line a number of its own and write down both: <code>bo: s1, line 1</code>. Now there is a safe rule for crossing out: <b>only if the entry is still about my own line</b>.</p>
<p>Isn't the name of the gateway enough? No. The phone could also have come back to s1. Then the old line and the new one are both at s1, and s1 would cross out the good entry.</p>
<p>One more thing: looking and crossing out have to be <b>one step</b> in the registry. With two steps, s2 could write its entry between them, and s1 would then delete it. In Redis, a short script does both at once.</p>`],
["5. Trace it again", `<p>Up to second 11 nothing changes. Then:</p>
<table class="trace"><tr><th>second</th><th>what happens</th><th>registry: Bo is at</th><th>Bo has up to</th></tr>
<tr><td>13</td><td>connects to s2, asks for all after 41</td><td>s2, line 2</td><td>42</td></tr>
<tr><td>40</td><td>s1 gives up: not its line</td><td>s2, line 2</td><td>42</td></tr>
<tr><td>45</td><td>43 goes to s2</td><td>s2, line 2</td><td>43</td></tr></table>
<p>The entry says line 2, and s1 wanted to cross out line 1. So it leaves the entry alone, and number 43 arrives at once.</p>`],
["6. The code", `<pre><code class="py">class Registry:
    def __init__(self):
        # user -&gt; (gateway, line)
        self.at = {}

    def connect(self, user, line):
        self.at[user] = line

    def careless(self, user, line):
        self.at.pop(user, None)

    def careful(self, user, line):
        if self.at.get(user) == line:
            del self.at[user]

def where_is_bo(cross_out):
    reg = Registry()
    reg.connect("bo", ("s1", 1))     # second 0: Wi-Fi
    reg.connect("bo", ("s2", 2))     # second 13: mobile data
    cross_out(reg, "bo", ("s1", 1))  # second 40: line 1 is dead
    return reg.at.get("bo")          # second 45

rules = [Registry.careless, Registry.careful]
[where_is_bo(rule) for rule in rules]  # -&gt; [None, ('s2', 2)]</code></pre>
<p>The two rules differ in one line: the question "is this still mine?"</p>`],
["7. Cost, and the cases to test", `<p>Every message needs one look into the registry for each receiver, so the registry is kept in memory. It is written when a phone connects and when a line ends.</p>
<p>What if s1 itself crashes? Then nobody crosses out its entries. So each entry also gets a time limit, and the gateway renews it as long as the line is alive. Here the same rule counts: it only renews an entry that is still about its own line. Until second 40, s1 thinks that the old line is alive, and it could write over the good entry of s2.</p>
<p>Renewing has a price: 100 million open lines, renewed once a minute, are about 1.7 million writes a second. With a longer limit there are fewer, but then it takes longer until the entries of a crashed gateway are gone.</p>
<p>And if an entry is wrong all the same, for example because two connects reached the registry in the wrong order? Then a message comes late, but it isn't lost. The phone can ask from time to time: "Is there anything after 42?" <b>The registry may be wrong for a moment. The stored chat may not.</b></p>
<p>Test a phone that comes back to the same gateway. Test the normal order: the line ends, and only later does Bo connect again. And test a user with a phone and a laptop: that needs one entry for each device.</p>`]]},
faq:[
["There are thousands of chat servers. Who gives out the next number?", `<p>One place for each chat, not one for the whole app. For example, a store like Redis keeps one counter per chat and raises it by one in a single step: two servers that ask at the same moment get two different numbers. Or all messages of a chat go through the same server, and that one counts. Even a busy group usually writes only a few messages a second, so one counter is enough. And two chats never have to wait for each other.</p>`],
["Why does a message need two IDs?", `<p>They answer two different questions. The phone makes the first one before it sends: "Do you have this message already?" If the tick doesn't come, the phone sends the message again with the same ID, and the server keeps only one. The server gives the second one, the sequence number: "Where does this message stand in the chat?" The phone can't know that, because others may be writing at the same moment.</p>`],
["I'm in 300 chats. Does my phone ask about every one when it comes back?", `<p>No, that would be 300 questions, and most answers would be "nothing new". So the server keeps one more small list for each user: my chats, and when the last message came in each. In the data model it is called <code>user_inbox</code>. The phone reads this list first, and then loads only the chats in which something has happened. The price: each new message has to update the lists of all members. In a channel with 100,000 members that is too much, so there the phone asks for news only when you open it.</p>`],
["Does a photo travel through the WebSocket, too?", `<p>Better not. A big file would hold up all the small messages behind it, and every byte would have to pass through the chat servers. So the phone first uploads the photo to blob storage over normal HTTPS. Then it sends a short message with the link, and the others load the photo from there. In a group it is stored once, however many people look at it. With end-to-end encryption, the phone encrypts the photo first and puts the key into the message.</p>`],
["How does \"delete for everyone\" work if all phones have the message?", `<p>Deleting is a kind of message, too. The server adds "number 42 is deleted" to the chat, with the next number, and sends it to all members. Each app then takes number 42 off the screen. A phone that is offline gets this later, together with everything else it has missed. Until then, its owner can still read the message. Edits and reactions can work in the same way. But nobody can take back a screenshot.</p>`]],
myth:[
["Two ticks mean that Bo has read my message", `The second tick only says that Bo's phone has it, and the phone may be in his bag. "Read" is a message of its own: the app sends it when he opens the chat. Many apps let people switch it off, so if it doesn't come, that proves nothing.`],
["If Bo is offline, the message travels inside the push notification", `The notification is only a knock at the door. It may show the first words, but nothing depends on it: it can come late, get lost or be switched off, and Bo still gets everything. When his app connects, it fetches all messages after the last number it has.`],
["With end-to-end encryption, the server knows nothing about me", `It can't read the text. But it has to deliver it, so it knows at least who gets a message, when, and how big it is. There is a price, too: the server can't search your old messages for you, so your phone has to do that.`],
["The more messages people send, the more gateways you need", `Mostly, the open lines decide. Somebody who writes nothing all day still needs one, and it takes memory and a short "are you there?" now and then. So count how many people are online at the same time, not only how much they write.`]]});
// ==== hld.feed ====
MORE({id:"hld.feed",
wk:{t:"Push or pull? The day says one thing, the moment another",
h:`<p>Three accounts post in an app. Say that each follower opens the app 10 times a day. All the workers together can write 500,000 entries a second into the feeds.</p>
<table class="trace"><tr><th>account</th><th>followers</th><th>posts a day</th></tr>
<tr><td>Ann</td><td>200</td><td>2</td></tr>
<tr><td>weather service</td><td>100,000</td><td>48</td></tr>
<tr><td>star</td><td>50 million</td><td>2</td></tr></table>
<p>Whose posts do you push into the feeds, and whose posts do the readers pull? And where does a "star" begin?</p>`,
steps:[
["1. The obvious way: count the work of a whole day", `<p>Pushing costs one write for each post and each follower: posts × followers. Pulling costs one more list each time a follower looks: 10 × followers.</p>
<table class="trace"><tr><th>account</th><th>push: writes</th><th>pull: lists</th><th>so</th></tr>
<tr><td>Ann</td><td>400</td><td>2,000</td><td>push</td></tr>
<tr><td>weather</td><td>4.8 million</td><td>1 million</td><td>pull</td></tr>
<tr><td>star</td><td>100 million</td><td>500 million</td><td>push</td></tr></table>
<p>So push the star, and pull the weather service? For a star, the lesson says the opposite. Look at the two formulas again, and you see what is wrong. The followers are in both of them, so they cancel out. All that is left is: how often does somebody post, and how often do people look? The size of the account plays no part.</p>`],
["2. What the day hides", `<p>Nobody waits for a day. People wait for a post. So look at <b>one post</b>: how many writes does it bring at the same moment? The workers have to get through all of them, and every other post stands in the same queue, behind them.</p>
<p>That is the number to carry along: <b>for how long does one post keep the workers busy?</b> It is followers ÷ 500,000.</p>`],
["3. Trace it", `<table class="trace"><tr><th>account</th><th>writes at once</th><th>workers need</th><th>so</th></tr>
<tr><td>Ann</td><td>200</td><td>0.0004 s</td><td>push</td></tr>
<tr><td>weather</td><td>100,000</td><td>0.2 s</td><td>push</td></tr>
<tr><td>star</td><td>50 million</td><td>100 s</td><td>pull</td></tr></table>
<p>Nobody notices a fifth of a second. But after each post of the star, the feeds of everybody else get nothing new for 100 seconds. Ann's post waits, too, although it has only 200 followers.</p>
<p>And the 4.8 million writes a day for the weather service? The workers need less than ten seconds for them, spread over the whole day. That isn't worth a rule of its own.</p>`],
["4. Where does a star begin?", `<p>Now you don't have to guess. Decide for how long one post may hold up all the others. Say one second. In one second the workers do 500,000 writes, so <b>the line is at 500,000 followers</b>. Up to there you push, above it you pull.</p>
<p>With twice as many workers, the line is at a million. So the right number depends on your system. In an interview, you can work it out instead of naming one that you have read somewhere.</p>
<p>What if the star's writes got a slow queue of their own? Then Ann wouldn't have to wait. But some followers of the star would get the post minutes after the others, and all 50 million writes still have to be done.</p>`],
["5. The code", `<pre><code class="py">SPEED = 500_000   # feed writes a second
OPENS = 10        # looks a day, per follower

def by_day(followers, posts):
    writes, lists = followers * posts, followers * OPENS
    return "push" if writes &lt; lists else "pull"

def by_moment(followers, posts, patience=1):
    seconds = followers / SPEED
    return "push" if seconds &lt;= patience else "pull"

def plan(rule):
    accounts = [(200, 2), (100_000, 48), (50_000_000, 2)]
    return [rule(f, posts) for f, posts in accounts]

plan(by_moment)  # -&gt; ['push', 'push', 'pull']</code></pre>
<p><code>plan(by_day)</code> gives <code>['push', 'pull', 'push']</code>. The same three accounts, and two different answers.</p>`],
["6. What does it cost to pull the star?", `<p>500 million lists a day are about 5,800 a second. That is five times as many steps as pushing takes, and it is still the better deal, for two reasons.</p>
<ul><li>The work is spread over the day, and nobody else has to wait for it.</li>
<li>All these readers want the <b>same</b> list. So every server can keep a copy for a few seconds, and most reads never reach the storage. With 50 million writes to 50 million different feeds, no copy helps.</li></ul>
<p>One moment stays dangerous: right after a post, when very many people look at once. That is why the list of a star is kept in several copies.</p>`],
["7. Cost, and the cases to test", `<p>The decision is one comparison for each post, because the number of followers is stored with the account.</p>
<p>Test an account with exactly 500,000 followers. Test one that grows over the line: no post may be missing, and none may appear twice. And think of followers who haven't opened the app for weeks. Writing into their feeds is work for nothing, so leave them out. If they come back, build their feed once by pulling.</p>`]]},
faq:[
["An account grows over the line. What happens to its posts?", `<p>Nothing has to be moved. The old posts are in the feeds already and stay there. New ones are not pushed any more, and the readers fetch them from the author's own list. The old posts are in that list as well, so a post can come from both sides: keep each ID only once. The way back is harder, because the posts from the pull time are in nobody's feed. So don't switch back as soon as ten followers leave. Take a second, lower line for that, and go on pulling for some days.</p>`],
["I stop following somebody. Why don't I see their old posts any more?", `<p>Their post IDs were written into your feed before, so something has to be done. One way: the server goes through your feed once and takes them out. It is one short list, so that is cheap. Another way: it leaves them in, and skips them when it loads the posts. If you follow somebody new, it is the other way round: their latest posts are added to your feed once, so that you don't have to wait for the next one.</p>`],
["I have posted something, and a friend doesn't see it yet. Is it lost?", `<p>No. Your post was stored before the app said "posted". Only the entries in the feeds are written afterwards, in the background, and that can take some seconds. In your own app you would find such a delay strange. So the app shows your new post at once, without waiting for them. This rule has a name: people should always be able to <b>read their own writes</b>.</p>`],
["The feeds are only in memory. What if such a machine dies?", `<p>Then its feeds are gone, and that is no disaster, because they can be made again. Who follows whom, and all the posts, are stored safely in the database. So when you open the app, the server builds your feed once more by pulling, shows it and keeps it again. That first look takes longer. If a million people come at the same moment, it can even be too much for the database. That is why there is often a second copy of each feed.</p>`],
["In a ranked feed the scores change all the time. How can I scroll?", `<p>Between two pages, a post could jump from place 30 to place 5. Then you would never see it, and another post could show up twice. So the server ranks once, when you open the feed, and keeps this order for a few minutes. When you scroll, you only go further down in the stored list, and the cursor is your place in it. A new order comes when you refresh.</p>`]],
myth:[
["To delete a post, you must take it out of millions of feeds", `The feeds hold only its ID. The post itself is marked as deleted in one place. When a feed is shown, an ID without a post is skipped. Newer posts push it down the list, and in the end it drops off.`],
["Pulling is slow, so a good feed never pulls", `With 300 lists, yes: that is a lot of work for every look, and one of the answers nearly always comes late. Three are hardly noticeable. The server asks for them at the same time, so it waits for the slowest one, not for the sum. And the lists of stars are nearly always in a cache, because so many people want them.`],
["A feed is only for fun, so nothing in it has to be exact", `A post may come some seconds late, and a number of likes may be a little off. But who is allowed to see a post must be right every time. If you block somebody, your posts have to disappear for them, even if the IDs are still in their feed. So check that when the feed is read.`],
["With a ranked feed, you don't need push or pull any more", `A model can only sort the posts that you give it, and it can't look at every post in the world each time. First you still have to collect some hundred posts, and quickly. That is the job of push and pull. Ranking comes after it.`]]});
