// ==== dist.intro ====
MORE({id:"dist.intro",
wk:{t:"The server is back, and twelve phones bring it down again",
h:`<p>A game server restarts after an update. In that minute 12 phones lose their connection, and now all of them want to get back in. The server can answer <b>3 phones per second</b>. If more of them ask in the same second, it starts on all of them at once and gets so slow that each one gets a timeout. When should a phone ask again, so that everybody gets in?</p>
<p>(The numbers are small so that you can follow them. At the end come 50,000 phones. To keep it simple, a phone notices the timeout within the same second.)</p>`,
steps:[
["1. The obvious way: ask again every second", `<p>At second 0, all 12 phones ask. That is more than 3, so all 12 get a timeout. At second 1, all 12 ask again, and the same thing happens. It goes on like this for ever.</p>
<p>Now look for what is broken. Nothing is: the server runs, and the network is fine. It is the phones that keep each other out, because they all come at the same moment. This is called a <b>thundering herd</b>.</p>`],
["2. Wait longer each time: the herd stays together", `<p>The usual advice is <b>exponential backoff</b>: wait 1 second, then 2, then 4, then 8. That gives the server some rest. But look at how many phones come each time:</p>
<table class="trace"><tr><th>try</th><th>second</th><th>asking</th><th>answered</th></tr>
<tr><td>1</td><td>0</td><td>12</td><td>0</td></tr>
<tr><td>2</td><td>1</td><td>12</td><td>0</td></tr>
<tr><td>3</td><td>3</td><td>12</td><td>0</td></tr>
<tr><td>4</td><td>7</td><td>12</td><td>0</td></tr>
<tr><td>5</td><td>15</td><td>12</td><td>0</td></tr></table>
<p>They all failed in the same second, and they all follow the same rule. So they wait equally long, and they meet again. Waiting longer makes the crowds <b>rarer, but not smaller</b>.</p>`],
["3. What each phone has to carry along", `<p>The phones must come at different times. But nobody gives out times, and no phone knows how many others there are. So each one picks one of the next few seconds <b>at random</b>. This random part is called <b>jitter</b>. The seconds that a phone can pick from are its <b>window</b>.</p>
<p>How long should the window be? If each of the 12 phones asks only once in 4 seconds, about 3 come per second, and the server can manage that. But a phone can't work this out, because it doesn't know about the other 11. It has to find out by trying: it starts with a window of 1 second and <b>doubles it after every timeout</b>. The window is the only number that a phone has to remember.</p>`],
["4. Trace it", `<p>The first window is only 1 second long, so there's nothing to choose yet, and at second 1 all 12 are back. After that they spread out:</p>
<table class="trace"><tr><th>second</th><th>asking</th><th>answered</th><th>waiting</th></tr>
<tr><td>0</td><td>12</td><td>0</td><td>12</td></tr>
<tr><td>1</td><td>12</td><td>0</td><td>12</td></tr>
<tr><td>2</td><td>8</td><td>0</td><td>12</td></tr>
<tr><td>3</td><td>7</td><td>0</td><td>12</td></tr>
<tr><td>4</td><td>3</td><td>3</td><td>9</td></tr>
<tr><td>5</td><td>2</td><td>2</td><td>7</td></tr>
<tr><td>6</td><td>3</td><td>3</td><td>4</td></tr>
<tr><td>7</td><td>1</td><td>1</td><td>3</td></tr>
<tr><td>9</td><td>1</td><td>1</td><td>2</td></tr>
<tr><td>10</td><td>1</td><td>1</td><td>1</td></tr>
<tr><td>11</td><td>1</td><td>1</td><td>0</td></tr></table>
<p>At second 4 the crowd is small enough for the first time. From then on, every phone that asks gets in.</p>
<p>The last phone had bad luck. It picked 1 second out of 1, then 1 out of 2, then 1 out of 4, and met the crowd every time. Then its window was 8 seconds long. It picked the 8, and at second 11 it was alone.</p>`],
["5. The code", `<pre><code class="py">import random

def rush(phones, room, jitter, cap=64):   # cap: longest window
    random.seed(2)               # the same picks in every run
    due = {0: [1] * phones}      # second -&gt; windows of those who ask
    answered = 0
    for now in range(300):
        asking = due.pop(now, [])
        if len(asking) &lt;= room:  # few enough: all get in
            answered += len(asking)
            continue
        for window in asking:    # too many at once: all time out
            wait = window
            if jitter:
                wait = 1 + int(random.random() * window)
            later = due.setdefault(now + wait, [])
            later.append(min(cap, 2 * window))
    return answered

[rush(12, 3, jitter=False), rush(12, 3, jitter=True)]  # -&gt; [0, 12]</code></pre>
<p>The two runs differ in one thing only: a phone waits for the whole window, or for a random part of it. After five minutes, nobody is in without jitter, and everybody is in with it. Take another number for <code>seed</code>, and the phones get in at other times, but they all get in.</p>
<p>So you need both. <b>Backoff makes room, and jitter spreads the phones over it.</b></p>`],
["6. Now with 50,000 phones", `<p>Say that a bigger server can answer 2,000 phones per second. So each of the 50,000 may ask only once in 25 seconds, on average. But a random pick is, on average, only about half the window. So how many come per second if they all use the same window, and does that fit?</p>
<table class="trace"><tr><th>window</th><th>average wait</th><th>phones per second</th><th>fits?</th></tr>
<tr><td>1 s</td><td>1 s</td><td>50,000</td><td>no</td></tr>
<tr><td>2 s</td><td>1.5 s</td><td>33,333</td><td>no</td></tr>
<tr><td>4 s</td><td>2.5 s</td><td>20,000</td><td>no</td></tr>
<tr><td>8 s</td><td>4.5 s</td><td>11,111</td><td>no</td></tr>
<tr><td>16 s</td><td>8.5 s</td><td>5,882</td><td>no</td></tr>
<tr><td>32 s</td><td>16.5 s</td><td>3,030</td><td>no</td></tr>
<tr><td>64 s</td><td>32.5 s</td><td>1,538</td><td>yes</td></tr></table>
<p>With doubling, the seventh window is long enough. If the window grew by one second each time, it would take about fifty. That is why the backoff is <b>exponential</b>.</p>
<p>Real programs stop doubling at a longest wait, the <b>cap</b>. Don't make it too short. With a cap of 10 seconds, about 9,000 phones would come every second, again and again, and nobody would get in.</p>`],
["7. Cost, and the cases to test", `<p>You pay with patience and with extra requests. The last phone got in at second 11. With a perfect plan it would have been second 3. And if you add up the column "asking" in step 4, you get 51 requests, 39 of them for nothing. But a perfect plan needs somebody who gives out times, and here there is nobody.</p>
<p>The server can help too: take the first 3 and turn the others away at once, instead of starting on all of them. This is called load shedding. Do both, because saying no costs work as well.</p>
<p>Test 3 phones: all get in at second 0. Test 4: one too many is enough for trouble. And before you retry anything, ask whether it may happen twice. A login may. A payment needs an idempotency key.</p>`]]},
faq:[
["How does the server know when I really want two of the same?", `<p>It goes by the key, not by what you buy. Two coffees on purpose are two orders, so the app makes two keys. One order that is sent three times keeps its one key. So the app has to make the key once for each order, for example when the checkout opens, and not each time somebody presses the button.</p>`],
["After a timeout, can't I ask the server whether it was done?", `<p>Yes, and asking is safe, because it changes nothing. But be careful with the answer "no". Your first request may still be on its way, and it may arrive just after your question. If you send a new payment now, there may be two. So send the <b>same</b> request again, with the same idempotency key. Then it doesn't matter how many copies arrive.</p>`],
["TCP already sends lost packets again. Why do I need retries as well?", `<p>TCP repairs small gaps while the connection lasts. If the line is cut for too long, or the server crashes, you get an error, or you hear nothing until your own timeout ends. And TCP can't tell you whether the work was done. It only knows that the bytes reached the other machine, not what the program there did with them. So "was it done?" is always a question for your own program.</p>`],
["Some systems promise \"exactly once\". How can they, if messages get lost?", `<p>They mean the effect, not the delivery. If no answer comes, the sender sends the message again, so it can arrive twice. But the receiver remembers the number of every message it has done, and skips the second copy. So it is delivered at least once, and done once. This works only if the number is saved together with the result, in one step. With an email, that usually isn't possible: if the program crashes after sending it and before saving the number, the email goes out again.</p>`],
["If this is so hard, why not use one big computer?", `<p>Often you should. Inside one machine no message gets lost on the way, and many sites run well on one. You need several when the work is too much for one, when the service has to go on while one machine is broken, or when people far away shouldn't have to wait for a distant server. These are good reasons. "The big companies do it" isn't one.</p>`]],
myth:[
["An error message means that nothing was done", `The error can come from a machine in between. A load balancer that gets no answer in time says "504 Gateway Timeout", while the server behind it may be finishing your order. Only a clear no from the server itself, such as "card refused", tells you that nothing was charged.`],
["With a longer timeout, I can be sure", `You guess wrong less often, but you are never sure: a crashed server doesn't answer after an hour either. And while your program waits, your user waits too, and the connection and the memory for the request stay in use. A busy service can run out of both.`],
["A node that doesn't answer has stopped", `Maybe only the line is cut. Then the node is alive, goes on working, and believes that <b>you</b> have stopped. If both sides go on making decisions, these can contradict each other. That is why only a side with more than half of all nodes may decide.`],
["The more often I retry, the safer it gets", `Say that a click passes through three services on its way to the database, and each of them tries 3 times. Then the database can get 3 × 3 × 3 = 27 requests for one click, just when it has too much to do. Let one place do the retrying, and only a few times.`]]});
// ==== dist.consistency ====
MORE({id:"dist.consistency",
wk:{t:"Which copy may answer you? One small number decides",
h:`<p>A climbing club has a page with the time of the next training. Its database has a <b>leader</b> in another country, which takes all changes, and a <b>copy</b> nearby, which gets each change a moment later. The changes are numbered: 1, 2, 3. An answer from the copy takes 5 ms, an answer from the leader 100 ms. (Example numbers.)</p>
<p>Kim, the trainer, changes the time twice. In between, Kim and Lou look at the page. Who should answer them: the copy or the leader?</p>`,
steps:[
["1. Two obvious ways, and both hurt", `<p><b>Always ask the copy.</b> That takes only 5 ms. But Kim enters "Monday, 5 pm", the page loads again, and it's empty: the copy hasn't heard of the change yet. So Kim thinks that it's lost, and enters it once more.</p>
<p><b>Always ask the leader.</b> Now everybody sees the newest. But every look takes 100 ms, 20 times as long, although most of the time the copy has the same answer.</p>`],
["2. Fresh enough for whom?", `<p>Notice who was surprised: Kim, who knows about the change. Lou knows nothing of it. If Lou sees the old page for a moment longer, it's as if Lou had looked a little earlier.</p>
<p>So each person carries along one small number: <b>the newest change that this person has made or seen</b>. It is sent with every look. If the copy has got at least that far, it answers. If not, it passes the question on to the leader.</p>
<p>This one number keeps two promises. You always see your own changes (<b>read your writes</b>), and you never see something older than before (<b>monotonic reads</b>).</p>`],
["3. Trace it", `<table class="trace"><tr><th>event</th><th>copy has</th><th>needs</th><th>from</th><th>sees</th></tr>
<tr><td>1. Kim: change 1</td><td>0</td><td>-</td><td>-</td><td>-</td></tr>
<tr><td>2. Kim looks</td><td>0</td><td>1</td><td>far</td><td>1</td></tr>
<tr><td>3. Lou looks</td><td>1</td><td>0</td><td>near</td><td>1</td></tr>
<tr><td>4. Kim: change 2</td><td>1</td><td>-</td><td>-</td><td>-</td></tr>
<tr><td>5. Lou looks</td><td>1</td><td>1</td><td>near</td><td>1</td></tr>
<tr><td>6. Kim looks</td><td>1</td><td>2</td><td>far</td><td>2</td></tr>
<tr><td>7. Kim looks</td><td>2</td><td>2</td><td>near</td><td>2</td></tr>
<tr><td>8. Lou looks</td><td>2</td><td>1</td><td>near</td><td>2</td></tr></table>
<p>"Needs" is the number that the person carries along. "Near" means that the copy answers, "far" that the leader does. Change 1 reaches the copy between lines 2 and 3, and change 2 between lines 6 and 7.</p>
<p>In line 2, the copy has nothing yet, but Kim needs change 1. So the leader has to answer.</p>
<p>In line 5, Lou gets change 1, although change 2 exists. That is a stale read, but it breaks no promise that was made to Lou.</p>
<p>In line 7, the copy has caught up, and Kim's look is quick again.</p>`],
["4. The code", `<pre><code class="py">def day(events, carry):
    leader = copy = far = 0
    known = {"Kim": 0, "Lou": 0}     # newest change made or seen
    sees = []
    for who, what in events:
        if what == "change":
            leader += 1
            known[who] = leader
        elif what == "arrives":      # the copy gets the next change
            copy += 1
        else:
            if copy &gt;= known[who] or not carry:
                answer = copy        # nearby: 5 ms
            else:
                answer = leader      # far away: 100 ms
                far += 1
            known[who] = max(known[who], answer)
            sees.append(answer)
    return sees, far

events = [("Kim", "change"), ("Kim", "looks"), ("copy", "arrives"),
          ("Lou", "looks"), ("Kim", "change"), ("Lou", "looks"),
          ("Kim", "looks"), ("copy", "arrives"), ("Kim", "looks"),
          ("Lou", "looks")]
day(events, carry=True)  # -&gt; ([1, 1, 1, 2, 2, 2], 2)</code></pre>
<p>Without the number (<code>carry=False</code>), the result is <code>([0, 1, 1, 1, 2, 2], 0)</code>. Nobody asks the leader, but the first and the fourth look are Kim's, and both miss what Kim has just changed.</p>
<p>In a real database with one leader, the number is a position in the leader's log. So one number covers all the data, not only one page.</p>`],
["5. The number can travel", `<p>Go back to line 5. This time, Kim sends Lou a message just before it: "New time, have a look!" Lou opens the page and still sees "Monday, 5 pm". Now that is a surprise.</p>
<p>The repair: put Kim's number into the link. Then Lou's look needs change 2, and it goes to the leader. Whoever hears about a change can now see it, too. That is <b>causal consistency</b>: nobody sees an effect (the message) without its cause (the new time).</p>
<p>But what if Kim phones Lou? A phone call carries no number, so the database can't know that Lou's look has to do with Kim's change. Only the strictest promise helps here: each look must show the newest finished change, whoever made it. That is <b>linearizability</b>.</p>`],
["6. What each promise costs", `<p>You have your own number with you. But the newest change of all is known only to the leader. Even a copy that has everything can't be sure that it has everything. So for the strictest promise, every look has to go to the leader. Here is who answers the six looks under each promise, and how long that takes in all:</p>
<table class="trace"><tr><th>promise</th><th>near</th><th>far</th><th>time</th></tr>
<tr><td>eventual</td><td>6</td><td>0</td><td>30 ms</td></tr>
<tr><td>your own changes</td><td>4</td><td>2</td><td>220 ms</td></tr>
<tr><td>linearizable</td><td>0</td><td>6</td><td>600 ms</td></tr></table>
<p>A promise about <b>you</b> is cheap. A promise about <b>everybody</b> needs somebody who knows about everybody, and that one is far away.</p>
<p>In most apps, people look far more often than they change something. Then nearly every look is answered nearby, and still you always see your own changes.</p>`],
["7. What can go wrong, and what to test", `<p>If the copy falls far behind, more and more looks go to the leader, until it has too much to do. So measure how far behind the copy is. And let a look wait a few milliseconds before it goes to the leader: often the change arrives in that time.</p>
<p>Test a look right after your own change. Test a copy that is exactly as far as your number: it may answer, so the code needs <code>&gt;=</code> and not <code>&gt;</code>. And test two copies, one of them further behind: if the second look asks that one, you must not go back in time.</p>`]]},
faq:[
["If I always read from the leader, is that linearizable?", `<p>Nearly. It's true as long as there is really only one leader. But say that the line to the leader is cut, and the others choose a new one. The old leader may not know that yet, and goes on answering with old data. So in a strict system, the leader checks with a majority before it answers. Or it holds a lease: for a few seconds, nobody else may become leader.</p>`],
["Two people change the same thing at the same moment. What do the copies agree on?", `<p>If one leader takes all changes, it puts them in a row, and all copies follow it. If several copies take changes, they need a rule, because "eventual" only promises that all end up the same, not which change wins. Often the one with the later time stays, and the other is gone without a word. Some stores keep both and let the app decide. And some data can be merged without a loss, for example a list to which people only add. So always ask: what happens to the change that loses?</p>`],
["Where does sequential consistency fit in?", `<p>Just below linearizable. Everybody sees all changes in <b>one and the same order</b>, but maybe with a delay. Think of a match on TV: your neighbours' picture may come a few seconds later than yours, yet you both see the goals in the same order. With causal consistency, that holds only for changes that depend on each other. The goals of two different matches may come in a different order for each of you. And eventual consistency promises no order at all, only the same score in the end.</p>`],
["What does the C in ACID mean, then?", `<p>That the rules of your data hold before and after each transaction, for example "the stock is never below zero". It says nothing about copies. The C in CAP means linearizable: every read gets the newest finished write. So when somebody says "consistent", ask back: are the rules kept, or is the answer the newest?</p>`],
["Which promise does my database give me?", `<p>Look at two things: where a read goes, and what a write waits for. If you read from the leader, you normally get the newest data. If you read from a copy that is updated a moment later, you get eventual consistency. Some databases let you choose for each single read. So look up what you get if you choose nothing. Often it is the quicker way, not the stricter one.</p>`]],
myth:[
["Linearizable means that all copies are the same at every moment", `The copies may well differ. The promise is only that nobody can notice it: a read that would show old data has to wait, or another copy answers it. It's about what you see, not about what is on the disks.`],
["With eventual consistency, data gets lost", `An old answer isn't a lost change. The change is stored, and it arrives later. Data gets lost in other ways: two changes at once and a rule that keeps only one of them, or a leader that dies before it has passed on a change.`],
["The strongest promise is always the safest choice", `It makes requests wait for other machines, and these may be far away. If too many of them can't be reached, there is no answer at all. A like counter that shows an error is worse than one that is 3 likes behind.`],
["If I see my own changes, that works on all my devices", `Often the number of your last change is kept in the app or the browser. Your laptop knows nothing of what you have just changed on your phone, so it may still show the old state. If that matters, the number has to be stored with your account.`]]});
// ==== dist.quorum ====
MORE({id:"dist.quorum",
wk:{t:"Two answers or three? Count the hours in which nobody can buy",
h:`<p>A shop keeps every cart on 3 servers. Each server is down 1% of the time, for updates, restarts and faults. (An example number: measure your own.) A write waits for W servers, and a read asks R servers. How should the shop choose W and R, so that no cart is forgotten and people can nearly always buy?</p>`,
steps:[
["1. The obvious way: wait for all three", `<p>If a write waits for all 3 servers, each of them has the newest cart, and a read may ask any one. A single server is up 99% of the time. That sounds good enough.</p>
<p>But now a write needs <b>all three at the same moment</b>: 0.99 × 0.99 × 0.99 = 97.03%. The missing 2.97% of a month are more than 21 hours in which nobody can put anything into a cart.</p>`],
["2. What to carry along: how many may be missing", `<p>Ask two questions about every setting. <b>Are the reads fresh?</b> Yes, if R + W is more than 3, because then every read meets a server that has the newest cart. <b>How many servers may be missing?</b> For a write it's 3 − W, for a read 3 − R.</p>
<p>Three settings give fresh reads and don't ask more servers than they need: W = 3 with R = 1, W = 2 with R = 2, and W = 1 with R = 3. Each pair adds up to 4. But they share out the risk in different ways.</p>`],
["3. Trace it: how many are down, and how often?", `<p>Each server is up or down, so three servers can be in 2 × 2 × 2 = 8 states. Group them by the number of servers that are down. Then ask for each group: does a write get through?</p>
<table class="trace"><tr><th>down</th><th>how often</th><th>W = 1</th><th>W = 2</th><th>W = 3</th></tr>
<tr><td>0</td><td>97.0299%</td><td>yes</td><td>yes</td><td>yes</td></tr>
<tr><td>1</td><td>2.9403%</td><td>yes</td><td>yes</td><td>no</td></tr>
<tr><td>2</td><td>0.0297%</td><td>yes</td><td>no</td><td>no</td></tr>
<tr><td>3</td><td>0.0001%</td><td>no</td><td>no</td><td>no</td></tr></table>
<p>Call the servers A, B and C. The second line has three states: only A is down, only B, or only C. Each of them happens 0.01 × 0.99 × 0.99 of the time. Together that makes 2.94%.</p>
<p>Now add up the lines with a "yes". For W = 3 it's only the first line: 97.0299%. For W = 2 it's the first two: 99.9702%. You wait for one answer less, and the time without writes shrinks to about a hundredth.</p>`],
["4. The settings side by side", `<p>Reads work in the same way, with R in the place of W. This is the time in a month of 30 days in which writes or reads don't work:</p>
<table class="trace"><tr><th>W</th><th>R</th><th>fresh?</th><th>no writes</th><th>no reads</th></tr>
<tr><td>3</td><td>1</td><td>yes</td><td>21.4 h</td><td>2.6 s</td></tr>
<tr><td>2</td><td>2</td><td>yes</td><td>12.9 min</td><td>12.9 min</td></tr>
<tr><td>1</td><td>3</td><td>yes</td><td>2.6 s</td><td>21.4 h</td></tr>
<tr><td>1</td><td>1</td><td>no</td><td>2.6 s</td><td>2.6 s</td></tr></table>
<p>A shop needs both, writes and reads. <b>With 2 and 2, each of them is off for only about 13 minutes a month.</b></p>
<p>The last line looks even better, but its reads aren't always fresh: a read can ask a server that has missed the last change. That is the empty cart from the start of this lesson.</p>`],
["5. The code", `<pre><code class="py">from math import comb

def works(n, need, down=0.01):
    # how often are enough of the n servers up?
    may_be_down = range(n - need + 1)
    return sum(comb(n, k) * down**k * (1 - down)**(n - k)
               for k in may_be_down)

def minutes_off(n, need):
    return round((1 - works(n, need)) * 30 * 24 * 60, 1)

[minutes_off(3, need) for need in (1, 2, 3)]  # -&gt; [0.0, 12.9, 1283.1]</code></pre>
<p><code>comb(3, 1)</code> is 3: there are three ways to choose the one server that is down. 1,283 minutes are the 21.4 hours from the table, and the 2.6 seconds are rounded to 0.0 minutes.</p>`],
["6. The same table holds for slow servers", `<p>Often a server isn't down, only slow. It is tidying up its memory (garbage collection), or its disk is busy, and an answer takes 300 ms instead of 5. Say that this happens 1% of the time, too.</p>
<p>A write goes to all three servers at once, and it is finished as soon as W answers are in. So it's slow only if too many servers are slow. That is the same calculation: with W = 3, about 3 writes in 100 are slow. With W = 2, it's about 3 in 10,000. <b>A quorum hides the slowest server.</b></p>`],
["7. What it leaves out, and what to test", `<p>The numbers are right only if the servers fail <b>independently</b>. If all three hang on one cable, or get the same bad update in the same minute, they are down together, and no quorum helps. So put them in different places, and update one after the other.</p>
<p>With 5 servers and W = R = 3, writes would be off for only about 26 seconds a month. But you pay for two more servers, and each write waits for 3 answers.</p>
<p>Test 1 of 1: one server alone is off for 432 minutes. And test 4 of 3 servers: that can never work, so the result must be the whole month, 43,200 minutes.</p>`]]},
faq:[
["Where does the version number come from?", `<p>In a simple design, the server that handles your write first asks a read quorum for the highest version, and takes the next number. But two writers can do that at the same moment and get the same number. Then the store needs a second rule: the name of the writer decides, or both values are kept until the app merges them. Some stores use the time instead, for example Cassandra. That is simpler, but if the clocks differ, a newer write can lose.</p>`],
["Two people write at the same moment. Is R + W &gt; N enough?", `<p>No. Take 4 servers with W = 2 and R = 3. That adds up to 5, so the rule holds. But one write can reach A and B, and the other one C and D. Both count as saved, and neither knows of the other. So there is a second rule: <b>W must be more than half of N</b>. Then two writes always share a server. That one sees both, and can refuse the one that comes too late.</p>`],
["Is a quorum the same as consensus?", `<p>No. A quorum only says how many must take part. Consensus, for example Raft, uses quorums to do more: all servers agree on <b>one order</b> of all changes, and what is decided is never taken back. With quorum writes alone, two writers can still get in each other's way. That is fine for carts and profiles. For a lock, or to choose a leader, you need consensus.</p>`],
["Can I choose a different W and R for each request?", `<p>In some stores you can: every write and every read says how many answers it wants. But the rule is about the pair. Say that there are 3 servers. One part of your program writes with W = 1, and another part reads with R = 2. That read can miss the write, although 2 looks careful. So decide once for each kind of data, and make sure that both sides keep to it.</p>`],
["My database has one leader. Do quorums matter to me?", `<p>Yes, but in another place. One server puts all writes in order, and you can read the newest from it. But you decide how many servers must have a change before it counts as saved. If the leader waits for one of its two followers, then two of three have it: that is W = 2. If the leader dies now, nothing is lost, as long as a follower that has the change takes over.</p>`]],
myth:[
["W = 2 means that only two servers store the value", `The write goes to all N servers. W only says how many answers you wait for before you tell the customer "saved". With 3 servers, the third one usually has the value a moment later, too.`],
["W only decides how fresh my reads are", `It also decides how safe a write is. With W = 1, a single server has confirmed it. If its disk breaks before the others have the value, a change that was "saved" is gone, and no R brings it back.`],
["If two of three servers agree, they are right", `Nobody votes here. Two servers can have missed the same change. The highest version number wins, even if only one server has it.`],
["Asking two servers costs no more than asking one", `It doesn't take much longer, because both are asked at the same time. But it keeps two servers busy instead of one. So with R = 2, the same servers manage only about half as many reads.`]]});
// ==== dist.gossip ====
MORE({id:"dist.gossip",
wk:{t:"Ten seconds of silence: who is dead, and who is only far away?",
h:`<p>You are a server in a cluster without a boss. You hear of the others only by gossip: each server raises its own counter again and again, and the new numbers reach you through random partners. So even a healthy server is silent for a few seconds now and then.</p>
<p>Now you have heard nothing new of A for 10 seconds, and nothing of B either. Before that, the gaps between two pieces of news were 2, 1, 3 and 2 seconds for A, and 4, 2, 9 and 9 seconds for B, which is in another country. Should you worry?</p>`,
steps:[
["1. The obvious way: one limit for all", `<p>"Whoever is silent for 10 seconds is dead." That is easy to write. But look at B: two of its last four gaps were 9 seconds long, and B was fine each time. With this limit, you would soon declare it dead for nothing. And a false alarm is expensive: the others have to do B's work, and some systems even start to copy all its data to new places.</p>
<p>So make it 40 seconds? That is better for B. But if A really dies, you wait for 40 seconds, although A was never silent for more than 3. <b>One limit is too strict for one server and too slow for the other.</b></p>`],
["2. What to carry along: the usual gap", `<p>For each server, remember what is normal. The average gap is 2 seconds for A and 6 seconds for B. Now treat it like a game of chance, to keep the calculation simple. In each second, news of A comes with a chance of 1 in 2, like heads when you toss a coin. News of B comes with a chance of 1 in 6, like a six in a board game.</p>
<p>Now ask: <b>if the server is healthy, how rare is such a silence?</b> For A it means ten tosses without heads: 1/2 × 1/2 × … = 1 in 1,024. For B it means ten rolls without a six: 5/6 × 5/6 × … = about 1 in 6. So A is a reason to worry, and B isn't.</p>`],
["3. Trace it: count the zeros", `<p>Numbers like "1 in 1,024" soon get very long. So count their zeros: 1 in 10 gives 1, 1 in 100 gives 2, 1 in 1,000 gives 3. This is the level of suspicion. It is written with the Greek letter φ (phi), and it gave the <b>phi accrual detector</b> its name. (Accrual means that it adds up.)</p>
<table class="trace"><tr><th>silence</th><th>φ of A</th><th>φ of B</th></tr>
<tr><td>2 s</td><td>0.6</td><td>0.2</td></tr>
<tr><td>5 s</td><td>1.5</td><td>0.4</td></tr>
<tr><td>10 s</td><td>3.0</td><td>0.8</td></tr>
<tr><td>20 s</td><td>6.0</td><td>1.6</td></tr>
<tr><td>30 s</td><td>9.0</td><td>2.4</td></tr>
<tr><td>40 s</td><td>12.0</td><td>3.2</td></tr></table>
<p>After 10 seconds, A has reached 3.0. B gets there only after 38. The table never says "dead" or "alive". The level rises until the next news comes, and you decide where to draw the line.</p>`],
["4. The code", `<pre><code class="py">from math import log10

def phi(gaps, silence):
    usual = sum(gaps) / len(gaps)
    chance = (1 - 1 / usual) ** silence   # so long, and yet alive
    return round(-log10(chance), 1)       # count the zeros

a, b = [2, 1, 3, 2], [4, 2, 9, 9]
[phi(a, 10), phi(b, 10)]  # -&gt; [3.0, 0.8]</code></pre>
<p><code>log10(1000)</code> is 3: the logarithm counts the zeros. A real detector keeps many more gaps and forgets the oldest, so it gets used to a network that becomes slower. It may also work out the chance with another formula. The idea stays the same.</p>`],
["5. How many zeros are enough?", `<p>1 in 1,000 sounds very sure. But look at how often you ask. Say that you listen to 1,000 servers like A. Each of them gives you 43,200 gaps a day, and together that is 43 million. So even rare things happen all the time:</p>
<table class="trace"><tr><th>line at φ</th><th>A dead after</th><th>B dead after</th><th>false alarms a day</th></tr>
<tr><td>3</td><td>10 s</td><td>38 s</td><td>42,188</td></tr>
<tr><td>6</td><td>20 s</td><td>76 s</td><td>41</td></tr>
<tr><td>8</td><td>27 s</td><td>102 s</td><td>0.3</td></tr></table>
<p>One more zero means ten times fewer false alarms, and you pay for it with a longer wait. That is the choice you have to make. Cassandra, for example, draws the line at 8 if you don't change it.</p>`],
["6. Don't only wait: ask", `<p>In real life, silence isn't only bad luck with a coin. A server that is tidying up its memory says nothing for seconds, and then it goes on as if nothing had happened. The calculation can't see that. It knows only how long A has been silent, not why.</p>
<p>So you can use two levels. At φ = 3 you don't say "dead" yet. You knock at A's door: you send it a ping. If no answer comes, maybe only the line between you two is broken. So you ask a few others to knock as well. That is the indirect probe from <b>SWIM</b>. If one of them gets an answer, all is well, and you know it after a moment. Waiting for φ = 8 would have taken 17 seconds more. If nobody gets an answer, A is a suspect, and it still has some time to object.</p>`],
["7. Cost, and what to test", `<p>For each server you keep some gaps and the time of its last news. That is little, even for thousands of servers.</p>
<p>Test a server that has brought news in every single second so far. Its usual gap is 1, so the chance of any silence is 0, and <code>log10(0)</code> is an error. Test a new server without any gaps: it needs a careful value to start with.</p>
<p>And test a pause of your <b>own</b> machine. If you freeze for 20 seconds, it looks as if everybody else had been silent. When all the others seem dead at once, it's probably you.</p>`]]},
faq:[
["A server restarts, and its counter begins at 0 again. Won't the others ignore it?", `<p>They would, because a lower number looks like old news. So each entry has a second number, which says which life of the server this is, for example the time of its last start. It is compared first, and the counter only if the two are equal. So a new life with counter 0 beats an old one with counter 90,000.</p>`],
["Why random partners? A fixed plan would need fewer messages.", `<p>That's true. In a chain or a tree, everybody could hear the news exactly once. But if one server in the plan is down, all those behind it hear nothing, until somebody notices and makes a new plan. With random partners, the same news arrives by many ways. Some messages are for nothing, and in return no single server matters.</p>`],
["Gossip, heartbeat, failure detector: what is what?", `<p>A heartbeat is a sign of life: "I'm here, number 512." Gossip is a way to pass on news, and heartbeats are only one kind of news. A failure detector is the rule that turns silence into a suspicion. You can have one without the others: a leader can send heartbeats straight to its followers, without gossip. And gossip can also spread settings, or a new version of the data.</p>`],
["Why not take a dead server off the list at once?", `<p>Because it would come back. Some servers haven't heard of its death yet, and their lists still have the old entry. In the next exchange, your list would take it over like something new. So the entry stays for a while, marked as dead, until the news has had enough time to reach everybody. Databases with many copies often do the same with deleted values. There the mark is called a tombstone.</p>`],
["How do I know when everybody has heard the news?", `<p>You don't. Nobody has the full picture, and that is the price for having no boss. If each server tells one other per round, it is nearly certain after about three times log₂ N rounds (30 for 1,000 servers), but nobody gets told. So gossip is good for news that may arrive a little late. If all have to agree before you go on, for example on a new leader, you need consensus. There, nothing counts until a majority has answered.</p>`]],
myth:[
["Twice as many servers need twice as long", `They need only one or two rounds more, because at first the number of those who know nearly doubles in every round. If each server tells one other per round, a thousand servers need about 18 rounds, and a million about 35.`],
["With random partners, somebody may never hear the news", `In a single round you can be missed: when nearly everybody knows and tells one other, the chance that nobody picks you is about 37%. Ten rounds in a row, that is about 1 in 22,000. So they must not stop telling too soon. To be safe, many systems also compare all their data now and then (anti-entropy).`],
["All servers have the same list at every moment", `News is always on its way somewhere, so the lists differ a little. One server may still count on A while another has given it up. So never let each server choose a leader from its own list: they could choose two.`],
["A dead server is noticed at once, because its connections break", `If only the program crashes, its machine often closes the connections, and the others notice. But if the power fails or a cable is cut, nobody says goodbye. Nothing more comes, and that looks just like a slow server.`]]});
// ==== dist.mapreduce ====
MORE({id:"dist.mapreduce",
wk:{t:"Two machines, two dishes: why does the wrong one win?",
h:`<p>A website for recipes collects stars, from 1 to 5. The ratings are spread over two machines. Machine 1 has 5, 5, 4 and 4 stars for soup, and 2 stars for pizza. Machine 2 has 1 star for soup, and 3, 4 and 5 stars for pizza.</p>
<p>Which dish has the better average? For nine ratings, a pencil is enough. But the real site has 2 billion of them, on many machines. So look for a way that still works there.</p>`,
steps:[
["1. The slow way: send every rating", `<p><b>Map:</b> each machine reads its own ratings and makes one pair for each: (soup, 5), (soup, 5), (soup, 4) and so on. <b>Shuffle:</b> all pairs for soup go to one reducer, and all pairs for pizza to another. <b>Reduce:</b> each reducer adds up the stars and divides by the number of ratings. Soup gets 3.8 and pizza 3.5, so soup wins.</p>
<p>That is right, but slow. Nine ratings made nine pairs to send, and 2 billion ratings make 2 billion pairs. Reading is quick, because all machines read their own disks at the same time. But then everything has to go through the network, and they all share it.</p>`],
["2. The quick way, and why it's wrong", `<p>So let each machine work ahead, and send only its own average for each dish. That makes four numbers instead of nine. Such a step before the shuffle is called a <b>combiner</b>. Then the reducer takes the average of the averages:</p>
<table class="trace"><tr><th>average of</th><th>soup</th><th>pizza</th></tr>
<tr><td>machine 1</td><td>4.5</td><td>2.0</td></tr>
<tr><td>machine 2</td><td>1.0</td><td>4.0</td></tr>
<tr><td>these two</td><td>2.75</td><td>3.0</td></tr>
<tr><td>all ratings</td><td>3.8</td><td>3.5</td></tr></table>
<p>Now pizza wins, and that is wrong. Look at the 1.0 of machine 2. It comes from a single person, but it counts as much as the 4.5, which comes from four. <b>An average doesn't say how many ratings are behind it.</b></p>`],
["3. What to carry along: a sum and a count", `<p>So don't send the average. Send the two numbers that it is made of: the <b>sum</b> of the stars, and the <b>count</b> of the ratings. For soup, machine 1 sends 18 stars from 4 people, and machine 2 sends 1 star from 1 person.</p>
<p>You can add these up, and nothing gets lost: 19 stars from 5 people. Each person counts once, no matter which machine has the rating. Divide only at the very end, when everything is together: 19 / 5 = 3.8.</p>`],
["4. Trace it: four pairs instead of nine", `<p>First, map and combiner run on each machine. What it sends for each dish is a sum and a count:</p>
<table class="trace"><tr><th>machine</th><th>dish</th><th>stars</th><th>sends</th></tr>
<tr><td>1</td><td>soup</td><td>5 5 4 4</td><td>18, 4</td></tr>
<tr><td>1</td><td>pizza</td><td>2</td><td>2, 1</td></tr>
<tr><td>2</td><td>soup</td><td>1</td><td>1, 1</td></tr>
<tr><td>2</td><td>pizza</td><td>3 4 5</td><td>12, 3</td></tr></table>
<p>Then the shuffle brings the pairs of each dish together, and a reducer adds them up:</p>
<table class="trace"><tr><th>dish</th><th>sum</th><th>count</th><th>average</th></tr>
<tr><td>soup</td><td>18 + 1 = 19</td><td>4 + 1 = 5</td><td>3.8</td></tr>
<tr><td>pizza</td><td>2 + 12 = 14</td><td>1 + 3 = 4</td><td>3.5</td></tr></table>
<p>Soup wins with 3.8, the same as in the slow way. But only four pairs had to be sent.</p>`],
["5. The code: one function, two jobs", `<pre><code class="py">def mapper(ratings):
    return [(dish, (stars, 1)) for dish, stars in ratings]

def add_up(pairs):              # the combiner, and also the reducer
    total = {}
    for dish, (stars, count) in pairs:
        s, c = total.get(dish, (0, 0))
        total[dish] = (s + stars, c + count)
    return list(total.items())

def averages(machines):
    sent = []
    for ratings in machines:    # in real life, all at the same time
        sent += add_up(mapper(ratings))
    total = add_up(sent)        # here, one call plays all reducers
    return {dish: s / c for dish, (s, c) in total}

one = [("soup", 5), ("soup", 5), ("soup", 4), ("soup", 4),
       ("pizza", 2)]
two = [("soup", 1), ("pizza", 3), ("pizza", 4), ("pizza", 5)]
averages([one, two])  # -&gt; {'soup': 3.8, 'pizza': 3.5}</code></pre>
<p>The function <code>add_up</code> has two jobs. It is the combiner on each machine, and after the shuffle it is the reducer. That works because what comes out has the same form as what goes in.</p>
<p>And it has to work that way. Hadoop, for example, may run the combiner once, several times or not at all, and the result must be the same each time. That's why even the mapper sends <code>(stars, 1)</code>, and not only the stars.</p>`],
["6. What else can be packed before the trip?", `<p><b>Sums, counts, the smallest and the largest value:</b> yes. It doesn't matter in which order and in which groups you put them together.</p>
<p><b>The median</b> (the value in the middle): not directly, because two medians don't give you the median of all. But there are only five possible ratings. So each machine can send five counts for each dish, and counts can be added up. From the totals you can tell which value is in the middle.</p>
<p><b>The number of different people:</b> not as a number, because the same person can be on both machines. Send each name once, or a small summary that allows a good estimate, such as a <b>HyperLogLog</b>.</p>`],
["7. Cost, and what to test", `<p>Say that 1,000 map tasks share the 2 billion ratings, and that there are 10,000 dishes. If each task packs its whole piece, it sends at most one pair per dish. Together that's at most 10 million pairs instead of 2 billion, so at least 200 times fewer. But this only helps if the same dish comes up many times in one piece. If each dish came up only once, nothing would be saved.</p>
<p>Test a dish that only one machine has, and a machine without any ratings. And run the job with and without the combiner: the result must be the same both times.</p>`]]},
faq:[
["Is this the same as map() and reduce() in Python?", `<p>Only the idea is the same: map works on each item alone, and reduce makes one value out of many. But Python does all of it on one machine, one item after the other. MapReduce is useful because of everything around it: the data is spread over many machines, the shuffle brings equal keys together, and broken tasks are started again. Python's two functions do none of that.</p>`],
["Can the reducers start while some mappers are still working?", `<p>They can already fetch the pairs that are ready, and Hadoop does that. But they can't finish adding up, because the last mapper may still have a value for one of their keys. So the whole job waits for the slowest map task. That's why many frameworks can start a very slow task a second time on another machine, and take whichever is ready first.</p>`],
["How many map tasks and how many reducers do I need?", `<p>The map tasks follow from the input: one for each split. If a split has 128 MB, 10 TB make roughly 80,000 map tasks. They don't all run at once: a machine takes a new one when it has finished one. The number of reducers is your choice. With too few, each gets a huge pile. With too many, you end up with thousands of tiny files, because each reducer writes its own.</p>`],
["How do I find the ten most frequent words?", `<p>In two rounds. The first one counts all words, and each reducer keeps only its own ten best. In the second round, a single task finds the ten best of those. That's safe, because a reducer has the full count of each of its words. A mapper hasn't, so it must not throw anything away: a word can be in place 11 on every machine and still be the most frequent of all.</p>`],
["A task ran twice, and both copies finished. Does everything count double?", `<p>No. The framework takes only one result for each task, usually the first one that is ready, and ignores the other. But that protects only the result itself. If your mapper sends an email for each line, or writes to a database, that really happens twice. So a task should only read its input and return its output.</p>`]],
myth:[
["The shuffle sorts, so the whole result is sorted", `Only within each file. In Hadoop, a reducer gets its keys in order, so the file it writes is sorted. But <code>hash(key)</code> spreads the keys over the reducers without any order, so "cat" can be in the last file and "zoo" in the first. If you need one order, give each reducer a range of keys instead, such as a to f.`],
["Spark only works if all the data fits into memory", `Spark works on the data in pieces, and what doesn't fit into memory can go to the disk. That's slower, but it works. The trouble begins when a single task needs too much at once, for example if you collect all values of a huge key in one list.`],
["Twice as many machines, half the time", `Only for the parts that can be split. A job is finished when its slowest task is finished. If 40% of all pairs have the same key, their reducer needs just as long with 2,000 machines as with 1,000. And starting tasks and sending data takes time too.`],
["With a lot of data, I always need a cluster", `First ask what has to stay in memory. If you read a file line by line and keep only the totals, one machine can work through far more data than its memory holds. A cluster has its own costs: tasks must be started, data must be sent, and more can break.`]]});
// ==== dist.blockchain ====
MORE({id:"dist.blockchain",
wk:{t:"When is it safe to hand over the bike?",
h:`<p>You sell your bike for 500 coins. The buyer's payment is in the newest block of a proof-of-work chain. But the buyer could be a cheat who has <b>a quarter of all the computing power</b> in the network. Then 1 of 4 new blocks comes from the cheat on average, and 3 come from the others. How many blocks do you wait for before you hand over the bike?</p>
<p>(Example numbers. Every block costs the same work here, so the longest chain is also the one with the most work.)</p>`,
steps:[
["1. The obvious way: it's in a block, so it's paid", `<p>Everybody can see the payment, and all the hashes fit. So here is the bike. What could go wrong?</p>
<p>The cheat has prepared something. Before paying you, they found a block <b>in secret</b>. In it, the same 500 coins go to another account of their own. This block and the one with your payment follow the same older block. So the chain has a fork, and you know only one side of it.</p>
<p>The cheat takes the bike and goes on building the secret side. When it's longer than the public one, they show it. It's valid, and it has more work in it, so all computers switch to it. On that side, the 500 coins are already spent, so your payment can't be added there any more. This trick is called a <b>double spend</b>.</p>`],
["2. What to carry along: two lengths", `<p>So it's a race. Count the blocks on both sides of the fork: <b>public</b> and <b>secret</b>. At the start, public is 0 and secret is 1, because the cheat pays only after finding the first secret block. Then every new block goes to one of the two sides: to the secret one with a chance of 1 in 4, otherwise to the public one.</p>
<p>You see only the public side. So your rule can use only that number: "I wait until there are n public blocks." The block with your payment is the first of them. (Each of these blocks is called a <b>confirmation</b>.) The cheat wins if the secret side is ever longer after that.</p>`],
["3. Trace one race", `<p>In this race you wait for 2 blocks. The first column says who finds each new block. The last one is the cheat's lead: secret minus public.</p>
<table class="trace"><tr><th>block</th><th>public</th><th>secret</th><th>lead</th></tr>
<tr><td>start</td><td>0</td><td>1</td><td>1</td></tr>
<tr><td>1: others</td><td>1</td><td>1</td><td>0</td></tr>
<tr><td>2: others</td><td>2</td><td>1</td><td>−1</td></tr>
<tr><td>3: cheat</td><td>2</td><td>2</td><td>0</td></tr>
<tr><td>4: others</td><td>3</td><td>2</td><td>−1</td></tr>
<tr><td>5: cheat</td><td>3</td><td>3</td><td>0</td></tr>
<tr><td>6: cheat</td><td>3</td><td>4</td><td>1</td></tr></table>
<p>After block 2 you have your two public blocks, and you hand over the bike. The cheat is one block behind. But three of the next four blocks are theirs. After block 6 they are in front, they show the secret side, and your coins are gone.</p>
<p>The others are three times as fast, so that was luck. How often does it happen?</p>`],
["4. The code: run the race 10,000 times", `<pre><code class="py">import random

def race(share, n):
    public, secret = 0, 1          # one block found in advance
    while public - secret &lt; 20:    # 20 behind: the cheat gives up
        if public &gt;= n and secret &gt; public:
            return True            # the bike and the coins are gone
        if random.random() &lt; share:
            secret += 1
        else:
            public += 1
    return False

def percent(share, n):
    random.seed(2)                 # the same luck in every run
    won = sum(race(share, n) for _ in range(10_000))
    return round(won / 100)        # 100 of the races are 1%

[percent(0.25, n) for n in (1, 2, 4, 6)]  # -&gt; [50, 31, 14, 7]</code></pre>
<p><code>random.random()</code> gives a number between 0 and 1, and it's below 0.25 in a quarter of all cases. That is the cheat's luck.</p>
<p>If you wait for 1 block only, the cheat wins every second race. If you wait for 6, it's still 7 in 100.</p>`],
["5. How many blocks are enough?", `<p>You can also work the chances out exactly (step 6 shows the idea). This is how often the cheat wins with a tenth, a quarter or half of all the computing power:</p>
<table class="trace"><tr><th>you wait for</th><th>1/10</th><th>1/4</th><th>1/2</th></tr>
<tr><td>1 block</td><td>20%</td><td>50%</td><td>100%</td></tr>
<tr><td>2 blocks</td><td>5.6%</td><td>31%</td><td>100%</td></tr>
<tr><td>3 blocks</td><td>1.7%</td><td>21%</td><td>100%</td></tr>
<tr><td>4 blocks</td><td>0.55%</td><td>14%</td><td>100%</td></tr>
<tr><td>5 blocks</td><td>0.18%</td><td>9.8%</td><td>100%</td></tr>
<tr><td>6 blocks</td><td>0.059%</td><td>6.9%</td><td>100%</td></tr></table>
<p>Read each column from top to bottom. Against a weak cheat, every further block helps a lot. Against a strong one it helps less. And <b>with half of the power, waiting doesn't help at all</b>: sooner or later, the cheat gets in front. That's why people speak of a <b>51% attack</b>.</p>`],
["6. Why half is the limit", `<p>Take the cheat with a quarter of the power. What is the chance that they ever catch up by one block? Call it c. If the next block is theirs (1 in 4), they've done it. If not (3 in 4), they now have to catch up by two blocks, and for that they need the same luck twice: c × c. So:</p>
<p>c = 1/4 + 3/4 × c × c</p>
<p>That fits for c = 1/3, because 1/4 + 3/4 × 1/9 = 1/3. (It fits for c = 1 too, but somebody who is slower than the others can't be sure to win.) So for each block that the cheat is further behind, only a third of the chance is left.</p>
<p>In general, c is the cheat's share divided by the share of the others: 1/4 ÷ 3/4 = 1/3. For a tenth it's 1/9. For half it's 1, and that means: always. (With more than half, it stays at 1.)</p>
<p>In the table, the chance falls more slowly than that. The cheat isn't asleep while you wait. They find secret blocks as well, so on average, each block of waiting puts them less than one block further behind.</p>`],
["7. Choose your number, and test it", `<p>No number makes the trick impossible, only rare. That is what "probabilistic finality" means. So ask two things: how strong could a cheat be, and how much can you lose? You often hear "wait for six blocks". Against a tenth of the power, that brings the risk below 1 in 1,000. Against a quarter, you need 20 blocks for the same. And add a few more: a patient cheat can delay the payment until they have a better start than one block.</p>
<p>In Bitcoin a block takes about ten minutes, so six take about an hour. For a coffee, nobody has to wait that long. Whoever finds a block gets a reward, but only if the block stays in the chain that counts. So a cheat who loses the race has worked for nothing, and in Bitcoin that costs far more than a coffee. For a house, wait a day.</p>
<p>Test n = 0: the cheat is ahead from the start, so it must be 100. Test a share of 0 with n = 1: it must be 0. With a share of 0.5, the code gives a little less than 100, because this cheat gives up when they are 20 blocks behind.</p>`]]},
faq:[
["Why do people spend so much electricity on a puzzle?", `<p>For the reward. In Bitcoin, whoever finds a block may give themselves some new coins in it, and they get the fees of the payments that they put in. But this counts only if the block stays in the chain. So for most miners, the best way to earn is to follow the rules.</p>
<p>Sometimes two miners find a block at the same moment. Then the side that gets the next block first is longer, and all switch to it. The other miner gets nothing. Payments that were only in the lost block go back to the waiting list.</p>`],
["What can somebody do who has more than half of the computing power?", `<p>They win every race in the end. So they can take back their own payments. And they can keep other people's payments out, by ignoring every block that contains them.</p>
<p>But they can't take your coins, because that needs your signature. And they can't give themselves more coins than the rules allow: the other computers check every block, and throw it away if it breaks a rule.</p>`],
["The five banks from the start of this lesson know each other. Do they need a puzzle?", `<p>No. The puzzle is there because anybody can join an open network, even under a thousand made-up names. Five known banks can vote on each block instead. The usual protocols for this need more than two thirds of the votes. So with 5 members, one may lie, and for two liars you need 7. That's fast, and a block is final at once. But first ask whether one neutral operator would be enough.</p>`],
["What if an entry is wrong, or has to be deleted?", `<p>The old block stays as it is. A mistake needs a new entry that takes the old one back. And if you've paid the wrong person, only that person can send the coins back.</p>
<p>Deleting is even harder, because nobody can reach all the copies. So never write personal data into a blockchain: people may have the right to have it deleted. Keep it in a normal database, together with a random value. In the chain, store only a hash of both. Without the random value, somebody could find the data by guessing.</p>`],
["Why not make bigger blocks, or make them more often?", `<p>A new block needs a moment to reach everybody. If blocks come more often, more miners work on an old end of the chain without knowing it. That means more forks, and more honest work that counts for nothing. Bigger blocks travel more slowly too, and they fill the disks. Then fewer people can afford to check everything themselves, and the others have to trust them. That's just what you wanted to avoid.</p>`]],
myth:[
["What is written in a blockchain is true", `The chain only shows that nobody has changed it since. If somebody enters "these apples are organic", the chain keeps that for ever, true or not. It can check its own rules, such as "nobody spends the same coin twice", but not the world outside.`],
["Payments in a blockchain are secret", `In most public chains, everybody can read every payment: from which account, to which account, and how much. Only the names are missing. Once somebody knows that an account is yours, they can see all its payments, the old ones too.`],
["The more miners there are, the faster it gets", `In Bitcoin and similar chains, the puzzle gets harder when more computers join, so that the time between two blocks stays about the same. More computing power makes the chain safer, not faster.`],
["All blockchains are equally hard to rewrite", `What protects a proof-of-work chain is the work of its honest members. If the network is small, a cheat can rent more computing power than all the others have together, for just a few hours. Several small coins have been attacked like this.`]]});
// ==== dist.consensus ====
MORE({id:"dist.consensus",
wk:{t:"When may the app say \"The seat is yours\"?",
h:`<p>A cinema sells tickets online. Five servers, A to E, keep the same list of sold seats with Raft, and A is the leader. Now Kim wants seat 7. A writes that into its log and sends it to the other four at the same time. Each of them saves it on its disk and then answers: B after 8 ms, C after 12, D after 75 and E after 90. (Example numbers: D and E are in another country.) When may Kim's phone show "The seat is yours"?</p>`,
steps:[
["1. At once? Or when all five have it?", `<p><b>At once</b>, because A has written it down? Imagine that A's power fails right after that, before the entry has reached anybody else. The others choose a new leader. It knows nothing about Kim, so it sells seat 7 again. Two people come to the cinema with a ticket for the same seat.</p>
<p><b>When all five have it?</b> Then nothing can be forgotten. But if E is switched off for an hour, nobody can buy a ticket in that hour.</p>
<p>So the right number of copies is somewhere in between. Which one is it, and why?</p>`],
["2. The question to carry along", `<p>After every answer, ask: <b>if the leader dies now, can somebody become the next leader without knowing about Kim?</b></p>
<p>Think of how a leader is chosen. It needs 3 of the 5 votes, and nobody votes for a server whose log is behind their own. So a server that has Kim's entry says no to everybody who doesn't have it.</p>
<p>That means: look at every group of three that could choose the next leader. If at least one of the three has the entry, nobody can get all three votes without knowing about Kim.</p>`],
["3. Trace it: who could choose the next leader?", `<p>Say that A has just died. B, C, D and E are left, and any three of them can choose a leader. That makes four groups. Each line of the table says which servers have the entry, and then who in each group knows about Kim:</p>
<table class="trace"><tr><th>copies on</th><th>BCD</th><th>BCE</th><th>BDE</th><th>CDE</th></tr>
<tr><td>A</td><td>-</td><td>-</td><td>-</td><td>-</td></tr>
<tr><td>AB</td><td>B</td><td>B</td><td>B</td><td>-</td></tr>
<tr><td>ABC</td><td>BC</td><td>BC</td><td>B</td><td>C</td></tr></table>
<p>With the entry only on A, all four groups can choose a leader who knows nothing. With A and B, one dangerous group is left: C, D and E. With A, B and C, there is none.</p>
<p>In real life, nobody has to go through the groups. Three servers have the entry, three choose the leader, and 3 + 3 is more than 5. So <b>the two groups always share a server</b>. That's why A's entry is committed as soon as a majority has it.</p>`],
["4. Now with the clock", `<p>The answers come in one after the other:</p>
<table class="trace"><tr><th>ms</th><th>saved on</th><th>copies</th><th>safe?</th></tr>
<tr><td>0</td><td>A</td><td>1</td><td>no</td></tr>
<tr><td>8</td><td>B</td><td>2</td><td>no</td></tr>
<tr><td>12</td><td>C</td><td>3</td><td>yes</td></tr>
<tr><td>75</td><td>D</td><td>4</td><td>yes</td></tr>
<tr><td>90</td><td>E</td><td>5</td><td>yes</td></tr></table>
<p>After 12 ms, A may tell Kim: "The seat is yours." D and E get the entry a little later, but Kim doesn't have to wait for them.</p>`],
["5. The code", `<pre><code class="py">from itertools import combinations

def safe(copies, servers):
    votes = len(servers) // 2 + 1    # needed to become leader
    return all(set(group) &amp; copies   # somebody in it knows
               for group in combinations(servers, votes))

def saved_after(answers, servers="ABCDE"):
    copies = set()
    for server in sorted(answers, key=answers.get):
        copies.add(server)
        if safe(copies, servers):
            return answers[server]   # ms until it is safe

saved_after({"A": 0, "B": 8, "C": 12, "D": 75, "E": 90})  # -&gt; 12</code></pre>
<p><code>&amp;</code> gives what two sets have in common, and an empty set counts as false. <code>combinations</code> goes through all groups of that size. So <code>safe</code> asks: does every possible group share a server with the copies? Nobody told the code that it takes three. It finds that out by trying all the groups.</p>`],
["6. The cost, and what happens when servers are down", `<p>Every purchase costs one trip to the others and back, and the second-fastest answer decides how long it takes. Now leave some servers out of <code>answers</code>, as if they were down, and call the function again:</p>
<table class="trace"><tr><th>down</th><th>saved after</th></tr>
<tr><td>nobody</td><td>12 ms</td></tr>
<tr><td>E</td><td>12 ms</td></tr>
<tr><td>B</td><td>75 ms</td></tr>
<tr><td>B, C</td><td>90 ms</td></tr>
<tr><td>B, C, D</td><td>never</td></tr></table>
<p>If a slow server fails, no buyer notices. If a quick one fails, every buyer waits for a slow one. If you want to stay quick even then, you need one more server near A: three instead of two, and each in a building of its own.</p>
<p>If three are down, nothing can be sold. That is on purpose. A can't see whether B, C and D are dead or only cut off. If they are alive, they may have chosen another leader, and that one may be selling seat 7 right now.</p>`],
["7. And if the leader dies too early?", `<p>Say that A dies when only A and B have the entry. Kim has heard nothing yet. If B asks for votes first, it wins, because its log is ahead of the others, and Kim's entry stays. If C asks first, D and E vote for it, and the entry on B is removed. Both are fine, because nobody has said "yours" to Kim. <b>Not committed doesn't mean lost. It means not promised.</b> So the app has to ask again. It uses the same order number, so that Kim can't get two tickets.</p>
<p>One detail: if B wins, Kim's entry comes from an older term. Then it doesn't count as committed just because a majority has it. First, an entry from B's own term has to be on a majority. After that, both count. Without this rule, a server with an entry from a term in between could still win an election and replace Kim's.</p>
<p>Test three servers, with <code>servers="ABC"</code>: the result must be 8. Test five servers when only A and E answer: the result must be <code>None</code>. Then the app may not guess. It has to say that it doesn't know yet.</p>
<p>If you try four servers, the code is content with 2 copies, because 2 + 3 is more than 4. Raft still waits for more than half. Then one rule is enough, for votes and for copies.</p>`]]},
faq:[
["Like the team at the start, we have only two buildings. How do we share out five servers?", `<p>There is no good way with two. Put 3 in one and 2 in the other: if the first building fails, the 2 that are left are no majority, and everything stops. Two and two is no better: if only the cable between them is cut, neither side can go on.</p>
<p>You need a third place, and one server there is enough: 2 + 2 + 1. Then any one building can fail, and at least three servers are left.</p>`],
["What must a server still know after a restart?", `<p>Three things: the current term, whom it voted for in this term, and its log. It has to write them to its disk before it answers anybody. Imagine that it forgot its vote. Then it could vote again in the same term, for somebody else, and there could be two leaders. That is also why these servers need fast disks: each one has to save the entry before it may answer.</p>`],
["Doesn't the log get longer and longer?", `<p>It would. So from time to time, each server saves its whole state, for example the list of all sold seats, and throws away the log up to that point. That is called a snapshot. A server that was away for a long time gets the snapshot first, and then only the newer entries. A new, empty server catches up in the same way.</p>`],
["A server is broken for good. How do I replace it?", `<p>The list of members is an entry in the log too, so a majority has to agree to every change. Say that one of three servers is dead. First take it off the list, then add the new one. The other way round is risky: with 4 members you need 3 votes, and one of the four is dead. If the new one doesn't start either, nothing works any more.</p>
<p>And change only one server at a time. If some counted with the old list and some with a very different one, two groups could each find a majority.</p>`],
["What is Paxos, and do I have to know it?", `<p>Paxos is older and has the same goal. In its basic form, the servers agree on one value, in two rounds. First, a server asks for promises: "Ignore everybody with a lower number than mine, and tell me what you have accepted so far." Then it asks them to accept a value: the reported one with the highest number, or its own if there was none. Each round needs a majority. For a whole list, one leader does the first round only once, and that's close to Raft. In an interview, explain Raft, and say what both have in common: nothing counts without a majority.</p>`]],
myth:[
["There is only one leader at any moment", `There's at most one per term, and that isn't the same. A leader that is cut off doesn't know that the others have chosen a new one. So for a while, two servers believe that they lead. The old one can't commit anything, because it can't reach a majority. But it may still answer questions with old data, if it doesn't check first.`],
["The server with the longest log becomes the leader", `The first one that gets a majority wins. And the voters compare the term of the last entry first. The length counts only if the terms are the same. A long log can be full of entries from an old leader that were never committed.`],
["Raft also protects against servers that lie", `Raft expects that a server may crash, be slow or be cut off, but never that it cheats. A server that votes twice in one term could already cause two leaders. Against liars you need other protocols (Byzantine fault tolerance), and more servers: 3f + 1 instead of 2f + 1 for f bad ones.`],
["With a lock from etcd, only one program works at a time", `A program can freeze for some seconds. Its lock runs out, and another one gets it. Then the first wakes up and goes on writing. So hand out a number with each lock that grows every time (a fencing token), and let the storage refuse any number lower than the highest it has seen.`]]});
// ==== dist.clocks ====
MORE({id:"dist.clocks",
wk:{t:"Two phones, one shopping list, and no signal",
h:`<p>Kim and Lou share a shopping list. Each phone has its own copy, and whenever there is a signal, the phones compare their copies. This morning, both lists say milk and jam: Kim wrote down the milk, and Lou the jam. Now both are in the underground, without a signal. Kim adds bread at 10:02, and Lou adds eggs at 10:05. At 10:10 the phones are online again. Which list should win?</p>`,
steps:[
["1. The obvious way: the newest list wins", `<p>Each phone writes a time on its list. Lou's change is the later one, so Lou's list replaces Kim's: milk, jam, eggs. The bread is gone, and nobody is told.</p>
<p>"Then the clocks were wrong", you might say. But they were right. And if Lou's clock were 4 minutes slow, something else would be missing:</p>
<table class="trace"><tr><th>Lou's clock</th><th>Lou's time</th><th>winner</th><th>missing</th></tr>
<tr><td>right</td><td>10:05</td><td>Lou</td><td>bread</td></tr>
<tr><td>4 min slow</td><td>10:01</td><td>Kim</td><td>eggs</td></tr></table>
<p>So better clocks don't help here. They only decide which of the two changes gets lost. <b>The mistake is to look for a winner at all.</b> Kim and Lou both changed the morning's list, and neither knew of the other.</p>`],
["2. The next idea: count the changes", `<p>Forget the time, and give the list a version number. This morning's list is version 2, because it has been changed twice. Kim adds bread: that is version 3. Lou adds eggs: that is version 3 as well. Two different lists, and the same number.</p>
<p>And if Lou adds butter too, that is version 4. It looks newer than Kim's version 3, so it wins, and the bread is lost again. One number says how many changes there were. It doesn't say <b>which</b> changes are in the list. A Lamport clock is one number too, so it has the same gap.</p>`],
["3. What to carry along: one number for each phone", `<p>Write two numbers on every list: how many of <b>Kim's</b> changes are in it, and how many of <b>Lou's</b>. Each phone raises only its own number. That is a vector clock. This morning, both lists carry [1,1].</p>
<p>(If you number all events, receiving a message counts as well. Here only changes to the list count, so comparing two lists raises nothing. A vector clock that is used like this is also called a <b>version vector</b>.)</p>
<p>When two lists meet, compare them number by number:</p>
<ul><li>One list is at least as big in every place. Then it has everything that the other one has. Take it.</li>
<li>Each list is ahead in one place. Then each has a change that the other doesn't know. That's a conflict: keep both and put them together.</li></ul>`],
["4. Trace it", `<p>[2,1] means: 2 changes by Kim and 1 by Lou are in this list. Each line shows the numbers after the event.</p>
<table class="trace"><tr><th>event</th><th>Kim</th><th>Lou</th><th>result</th></tr>
<tr><td>morning</td><td>[1,1]</td><td>[1,1]</td><td>-</td></tr>
<tr><td>Kim: bread</td><td>[2,1]</td><td>[1,1]</td><td>-</td></tr>
<tr><td>Lou: eggs</td><td>[2,1]</td><td>[1,2]</td><td>-</td></tr>
<tr><td>compare</td><td>[2,2]</td><td>[2,2]</td><td>merge</td></tr>
<tr><td>Lou: butter</td><td>[2,2]</td><td>[2,3]</td><td>-</td></tr>
<tr><td>compare</td><td>[2,3]</td><td>[2,3]</td><td>take Lou's</td></tr></table>
<p>When the phones are online again, [2,1] meets [1,2]. Kim is ahead in the first place, and Lou in the second: a conflict. So both lists are put together: milk, jam, bread, eggs. The new pair takes the bigger number in each place, [2,2], because the changes of both are in it now.</p>
<p>In the last line, there is no conflict. Lou added the butter to a list that already had Kim's bread in it. That is the difference between <b>newer</b> and <b>concurrent</b>.</p>`],
["5. The code", `<pre><code class="py">def merge(a, b):
    """Each list: (items, [changes by Kim, changes by Lou])"""
    (items_a, n_a), (items_b, n_b) = a, b
    if all(x &gt;= y for x, y in zip(n_a, n_b)):
        return a                     # a has everything that b has
    if all(x &lt;= y for x, y in zip(n_a, n_b)):
        return b
    items = sorted(set(items_a) | set(items_b))   # conflict
    return items, [max(x, y) for x, y in zip(n_a, n_b)]

kim = (["milk", "jam", "bread"], [2, 1])
lou = (["milk", "jam", "eggs"], [1, 2])
merge(kim, lou)  # -&gt; (['bread', 'eggs', 'jam', 'milk'], [2, 2])</code></pre>
<p>There is no time of day in it. And it doesn't matter who begins: <code>merge(lou, kim)</code> gives the same. So both phones can work it out for themselves, and both end up with the same list.</p>`],
["6. The numbers find the conflict. You have to solve it", `<p>Putting two lists together works well as long as people only add things. But say that Kim buys the milk and crosses it off, while Lou adds eggs. Put both lists together, and the milk is back.</p>
<p>So don't delete the milk. Keep it with a mark: "milk: bought". Then the merge sees the mark and can let it win. (Databases call such a mark a tombstone.)</p>
<p>Other data need other rules. If two people change the same sentence, somebody has to look at it. The numbers only tell you <b>that</b> neither side knew of the other. What happens then is a decision for your app.</p>`],
["7. The cost, and what to test", `<p>Every copy of the list carries one number for each phone. For two phones that is nothing. But with thousands of users, the numbers would soon need more room than the list. So databases that work like this usually count for each server that keeps a copy, not for each user. There are only a few of those.</p>
<p>Test two equal lists: nothing may change. Test a phone that was off for a week: say that Kim changed nothing, and Lou made five changes. Then [1,1] meets [1,6]. Lou's list is at least as big in both places, so it's no conflict, however much has changed.</p>
<p>And test a third phone. Old lists have no number for it yet, and that must count as 0. This code gets it wrong: <code>zip</code> stops at the shorter list, so the new phone's change can be overlooked. A dict with a number for each name solves that: <code>n.get(name, 0)</code> gives 0 for a name that is missing.</p>`]]},
faq:[
["My database has one leader. Do I need any of this?", `<p>For the order of the changes, no. All of them go through the leader, and their place in its log is their order. What you may need is a version number in each row: "save this only if the row is still at version 7". Then two people can't overwrite each other without noticing.</p>
<p>Vector clocks are for systems in which several places take changes without asking each other: phones without a signal, or a database that you can write to in two countries.</p>`],
["NTP sets the clocks. Why aren't they exactly right then?", `<p>Your computer asks a time server: "What time is it?" When the answer arrives, it is already a little old. So your computer measures how long question and answer took together, and it assumes that each took half of that. If the way back took longer than the way there, the result is wrong, and nothing shows it. And until the next question, your clock goes on running a little too fast or too slow.</p>`],
["When is a normal timestamp good enough?", `<p>Whenever a small error hurts nobody: "posted 5 minutes ago", the time under a photo, a copy in a cache that runs out after an hour, or a line in a log file. Use the time to inform people. Don't let it decide which of two changes survives, or who may enter first.</p>`],
["A vector clock can do more. Why does anybody still use Lamport clocks?", `<p>Because one number is enough for many jobs, however many servers there are. Say that all servers have to agree who gets a lock first. They sort the requests by Lamport number, and by the server's name if two are equal. Every server gets the same order, and no answer comes before its question. A vector clock is for another job: finding out whether two changes clash. For that it needs one number per server.</p>`],
["My logs show an answer before its question. How can that be?", `<p>The two lines come from two machines, and their clocks don't agree. If the second clock is slow, the answer gets an earlier time than the question. So don't subtract the time of one machine from the time of another. To find out how long a request took, measure its start and its end on the same machine, with a monotonic clock. And to put the lines in order, send an id along with the request, and let every machine write down who called it.</p>`]],
myth:[
["All our servers use UTC, so their times can be compared", `UTC only does away with time zones. Each server still has its own clock, and it runs a little too fast or too slow. Two servers can both show UTC and still be apart: usually by a little, and by much more if nobody notices that one has lost its time server.`],
["Concurrent means at the same moment", `It means that neither side knew of the other. Two phones without a signal can be changed hours apart, and the two changes are still concurrent. When they meet, both have to be looked at.`],
["A Lamport number shows how much time has passed", `It only counts. The step from 5 to 6 can take a millisecond or a year. If you need the time of day as well, use a hybrid logical clock: it carries both.`],
["A monotonic clock is the right clock for all my servers", `It never goes backwards, so it's right for measuring how long something took on one machine. But it usually starts counting when the machine is switched on. On another machine, its numbers mean nothing.`]]});
