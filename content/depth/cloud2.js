// ==== cloud.serverless ====
MORE({id:"cloud.serverless",
wk:{t:"Three visitors, and the page tells each of them: you are number 1",
h:`<p>A youth club puts a page online. At the top it says: "You are visitor number …". A function answers each visit, and that takes a second. Six people come: at second 0, 5, 9, 9 and 20, and the last one over an hour later, at second 4,000. Afterwards three of them say: "I was number 1!" How can that be?</p>`,
steps:[
["1. The obvious way: count in a variable", `<p>The platform calls the function <code>handler</code> for each visit. The variable stands outside the handler, so it's still there at the next call:</p>
<pre><code>count = 0

def handler(event):
    global count
    count += 1
    return f"You are visitor number {count}"</code></pre>
<p>You try it out. You open the page three times, and it says 1, 2, 3. So you put it online. If this were one program that runs all day, the number would stay right until the next restart. But a function isn't one program that runs all day.</p>`],
["2. Who answers a call?", `<p>Your code runs in <b>instances</b>. Each one has its own copy of the program and its own memory. The platform follows three rules:</p>
<ol><li>Has an instance had nothing to do for too long? Then it's removed, with everything in its memory.</li>
<li>Is an instance free? Then it takes the call. (If several are free, here the first one takes it.) This is a warm start.</li>
<li>Is none free? Then a new one starts. It runs your file from the top, so it begins with <code>count = 0</code>. This is a cold start.</li></ol>
<p>An instance handles one call at a time. That's the normal case for a function like this on AWS Lambda. What "too long" means is up to the platform, and you can't rely on it. In this example it's 10 minutes.</p>
<p>So this is what to carry along for each instance: the second from which it's free again, and its own <code>count</code>.</p>`],
["3. Trace it", `<table class="trace"><tr><th>second</th><th>instance</th><th>it says</th><th>right</th></tr>
<tr><td>0</td><td>A, new</td><td>1</td><td>1</td></tr><tr><td>5</td><td>A</td><td>2</td><td>2</td></tr>
<tr><td>9</td><td>A</td><td>3</td><td>3</td></tr><tr><td>9</td><td>B, new</td><td>1</td><td>4</td></tr>
<tr><td>20</td><td>A</td><td>4</td><td>5</td></tr><tr><td>4,000</td><td>C, new</td><td>1</td><td>6</td></tr></table>
<p>At second 9, two people come at once. A can take only one of them, so B starts, and B knows nothing about A's visitors. At second 4,000, A and B have been gone for a long time, and C begins again at 0. There is no error message anywhere. The number is just wrong.</p>
<p>And your own test? It only ever saw the first three rows.</p>`],
["4. The number has to live outside", `<p>All instances need the same number, in a place that stays when they go: a database. This is how you add 1 and get the new number back, for example in PostgreSQL:</p>
<pre><code>UPDATE visits SET n = n + 1
RETURNING n;</code></pre>
<p>Let the database do the adding, in one command. If the function reads the number, adds 1 and writes it back, it can go wrong at second 9 again: both instances read 2, and both say 3.</p>`],
["5. The code", `<p>This program plays the platform with its three rules. It counts both ways: in the memory of each instance, and in a database.</p>
<pre><code class="py">def visitors(starts, takes=1, keep=600):
    instances, database, says = [], 0, []
    for now in starts:
        instances = [x for x in instances
                     if now - x["free"] &lt;= keep]     # rule 1
        free = [x for x in instances if x["free"] &lt;= now]
        if free:
            one = free[0]                            # rule 2
        else:
            one = {"count": 0}                       # rule 3
            instances.append(one)
        one["count"] += 1
        one["free"] = now + takes
        database += 1
        says.append(one["count"])
    return says, database

visitors([0, 5, 9, 9, 20, 4000])  # -&gt; ([1, 2, 3, 1, 4, 1], 6)</code></pre>
<p>The list is what the six visitors see if each instance counts for itself. The 6 is the number in the database, and it's right. Now try <code>takes=5</code>: then even four visitors are number 1. The slower a function is, the more instances have to work side by side.</p>`],
["6. So what may stay in the memory?", `<p>You have also read that you should open the database connection outside the handler, so that it stays in the memory. Isn't that the opposite? No. Ask of each thing: <b>if this instance is gone in a second, what is lost?</b></p>
<ul><li><b>Only a little time.</b> The connection, or a price list that you have loaded: a new instance gets them again. They may stay. (But load the list again from time to time, because prices change.)</li>
<li><b>Data.</b> The counter, a shopping cart, an uploaded file, the note "this order is paid": nobody can bring them back. They belong outside.</li></ul>`],
["7. Cost, and the cases to test", `<p>Each visit now makes a trip to the database. That often takes a few milliseconds, and it's the price for a number that is right. Also, all visits change the same row, so they have to wait for each other. For a youth club that's no problem. A page with thousands of visits a second could spread the count over several rows and add them up. Then the total is still right, but two visitors may be told the same number.</p>
<p>Test two calls <b>at the same moment</b>, and one call <b>after a long pause</b>. If you only click around alone, one call after the other, you find neither of the two mistakes. For the pause you don't have to wait: put a new version online, and the next call gets a new instance.</p>`]]},
faq:[
["Does every request need an instance of its own?", `<p>On AWS Lambda, normally yes: 100 requests at the same moment need 100 instances. On other platforms, such as Google Cloud Run, and in some newer kinds of Lambda functions, one instance can handle many requests at once. That suits work that mostly waits, for example for a database: you need fewer instances, fewer cold starts and fewer connections. But then your code must cope with several requests that share its variables at the same time.</p>`],
["How much memory should I give a function?", `<p>Try several sizes, because the smallest isn't always the cheapest. You pay for memory × time, and on AWS Lambda more memory also brings more computing power. Say that shrinking a photo takes 800 ms with 512 MB, and 400 ms with 1,024 MB. Both cost 0.4 GB-seconds, but the second is twice as fast. If your function mostly waits for something else, more memory hardly makes it faster. Then it only costs more.</p>`],
["My job takes many hours. Can I still use functions?", `<p>Yes, if you can cut it into pieces. 10,000 photos are 10,000 small jobs: one function puts a message for each photo into a queue, and another one handles one photo for each message. Every call is short, many run side by side, and after an error only one photo has to be done again. A job that you can't cut, such as one long calculation, fits better into a container that starts for this job and stops when it's done.</p>`],
["How do I try out a function on my own computer?", `<p>The handler is a normal function. So call it in a test, with an example event that you have saved. Put the real work into a second function that knows nothing about events, and most of your tests won't need the cloud at all. What such a test doesn't show you: a missing permission, the time limit, and what an event really looks like. For that, keep a small copy of everything in the cloud, only for testing.</p>`],
["Am I stuck with one provider for ever?", `<p>The handler itself is often easy to move. What ties you down is everything around it: the queue, the database, the permissions, the form of the events. So keep your own rules, such as how a price is worked out, in code that knows nothing about the provider. But don't build a second layer around everything, only for a move that may never come. It costs work every day.</p>`]],
myth:[
["If I call my function every five minutes, it never starts cold", `Such a call usually keeps <b>one</b> instance warm. If each instance takes one call at a time and 20 people come at once, 19 more have to start. And the platform may replace the warm one at any time. If you need more than that, pay for a fixed number of instances that are kept ready.`],
["Every call starts from scratch, so nothing can be left over", `A warm instance still has the global variables and the files in <code>/tmp</code> from the calls before. If the data of one user is still lying there, the next user may get to see it. So keep nothing there that belongs to one person.`],
["I can answer first and do the rest in the background", `On AWS Lambda, an instance is normally frozen as soon as the function has ended. A thread that is still sending an email stops in the middle. It goes on at the next call, or never. Put the email into a queue, and let another function send it.`],
["A function that nobody calls can't cost anything", `It costs no computing time. But the things around it may cost money all the same: saved logs, a database, instances that you keep ready. And a mistake can call it for you: a function that starts at every new file in a folder, and saves its result in the same folder, can start itself again and again. AWS stops some of these loops by itself, but not all.`]]});
// ==== cloud.terraform ====
MORE({id:"cloud.terraform",
wk:{t:"Whose database is that? How the tool knows what it may delete",
h:`<p>Two teams share one cloud account. Your team describes its things in files, and a tool has to make the cloud match them. This is how it looks today:</p>
<ul><li><b>In your files:</b> the server <code>web</code>, the storage <code>docs</code> and the queue <code>mail</code>, which is new. And you have just taken the old server <code>test</code> out of the files.</li>
<li><b>In the cloud:</b> <code>web</code>, <code>test</code> and <code>pay</code>. Your <code>docs</code> are missing, because somebody deleted the storage by mistake. And <code>pay</code> is a database of the other team, with everybody's wages.</li></ul>
<p>What should the tool create, and what should it delete?</p>`,
steps:[
["1. The obvious way: compare files and cloud", `<p>Two rules seem to be enough. In the files but not in the cloud: create it. In the cloud but not in the files: delete it.</p>
<table class="trace"><tr><th>thing</th><th>files</th><th>cloud</th><th>action</th></tr>
<tr><td>docs</td><td>yes</td><td>no</td><td>create</td></tr><tr><td>mail</td><td>yes</td><td>no</td><td>create</td></tr>
<tr><td>pay</td><td>no</td><td>yes</td><td>delete</td></tr><tr><td>test</td><td>no</td><td>yes</td><td>delete</td></tr>
<tr><td>web</td><td>yes</td><td>yes</td><td>none</td></tr></table>
<p>Four of the five rows are right. But <code>pay</code> would be gone, and next month nobody would get any money. So never delete anything? Then <code>test</code> runs on for years, and you pay for it.</p>`],
["2. What is missing?", `<p>Look at the rows of <code>pay</code> and <code>test</code>. They are the same: not in the files, but in the cloud. With these two lists, nobody can tell them apart. The difference lies in the past: <b>your tool created <code>test</code>, and it didn't create <code>pay</code></b>.</p>
<p>So the tool has to carry along a third list: everything that it has created itself, or that you have handed over to it. Terraform calls this list the <b>state</b>. For each name, the state also says which real thing in the cloud is meant. Here it contains <code>web</code>, <code>docs</code> and <code>test</code>.</p>`],
["3. Trace it", `<p>Now the tool works in two steps. First it asks the cloud about each thing in the state: is it still there? What is left is the list "mine": <code>web</code> and <code>test</code>. Then it compares your files with this list only. (In the example further up, <code>actual</code> is already such a list. That's why the old security group may be deleted there.)</p>
<table class="trace"><tr><th>thing</th><th>files</th><th>state</th><th>cloud</th><th>action</th></tr>
<tr><td>docs</td><td>yes</td><td>yes</td><td>no</td><td>create</td></tr><tr><td>mail</td><td>yes</td><td>no</td><td>no</td><td>create</td></tr>
<tr><td>pay</td><td>no</td><td>no</td><td>yes</td><td>none</td></tr><tr><td>test</td><td>no</td><td>yes</td><td>yes</td><td>delete</td></tr>
<tr><td>web</td><td>yes</td><td>yes</td><td>yes</td><td>none</td></tr></table>
<p>Now the two rows are different. The tool never even asks about <code>pay</code>, because it is neither in the files nor in the state. And the storage <code>docs</code> comes back, but empty: the tool can build it again, but it doesn't know what was in it.</p>`],
["4. The code", `<pre><code class="py">def plan(files, state, cloud):
    mine = state &amp; cloud      # which of my things are still there?
    create = sorted(files - mine)
    delete = sorted(mine - files)
    return create, delete

files = {"web", "docs", "mail"}
state = {"web", "docs", "test"}
cloud = {"web", "test", "pay"}
plan(files, state, cloud)  # -&gt; (['docs', 'mail'], ['test'])</code></pre>
<p>These are sets: <code>a &amp; b</code> is what's in both, and <code>a - b</code> is what's only in <code>a</code>. The real tool doesn't stop at the names. It also compares the settings of each thing, such as the size of a server, and plans a change where they differ.</p>`],
["5. And if the state is lost?", `<p>Say that the state was only on your laptop, and the laptop is gone. A colleague runs the tool with the same files and an empty state:</p>
<table class="trace"><tr><th>thing</th><th>files</th><th>state</th><th>cloud</th><th>action</th></tr>
<tr><td>docs</td><td>yes</td><td>no</td><td>no</td><td>create</td></tr><tr><td>mail</td><td>yes</td><td>no</td><td>no</td><td>create</td></tr>
<tr><td>pay</td><td>no</td><td>no</td><td>yes</td><td>none</td></tr><tr><td>test</td><td>no</td><td>no</td><td>yes</td><td>none</td></tr>
<tr><td>web</td><td>yes</td><td>no</td><td>yes</td><td>create</td></tr></table>
<p>Two rows are wrong now. <code>test</code> runs on, because nobody knows any more that it's yours. And the tool wants to create <code>web</code> a second time. Either you get two servers, or the cloud refuses, because the name is taken.</p>
<p>To repair this, somebody has to find your things in the cloud again, and hand each of them over to the tool (<code>import</code>). So the state belongs in a safe place that the whole team shares. Choose one that keeps older versions, and that has a lock, so that only one person changes it at a time.</p>`],
["6. Cost, and the cases to test", `<p>Comparing the lists takes hardly any time. Asking the cloud does: with 2,000 things in the state, the tool normally asks about all of them, even before a tiny change. This is one reason why big teams split their things into several states. Another one: a mistake then usually hits only the things in one state.</p>
<p>The most important test: <b>run it twice</b>. The second plan must be empty, because the goal has been reached. Then try an empty state, as above. And try a thing that you take out of the files after somebody has already deleted it by hand: then the tool has nothing left to do, and there must be no error.</p>`]]},
faq:[
["What is the difference between Terraform and Ansible?", `<p>Terraform builds the house, and Ansible furnishes it. Terraform creates servers, networks and databases, and remembers in its state what it has made. Ansible logs in to machines that are already there, installs programs and changes settings. Each of them can do a bit of the other's job, but this is what they are best at. If your servers start from a finished image or only run containers, there's often little left to furnish.</p>`],
["I only renamed a server in the files. Why does the plan want to destroy it?", `<p>The state knows the server under the name that it has in your code, for example <code>aws_instance.web</code>. Now this name is gone, and there is a new one. To the tool, that looks like two changes: destroy one server, create another. So tell it that both names mean the same thing. In Terraform you do that with a <code>moved</code> block, which says from where to where. Then only the entry in the state changes, and the server runs on.</p>`],
["What happens if apply breaks off in the middle?", `<p>Terraform doesn't undo anything by itself. What has been created stays, and normally the state remembers it. So find the cause, often a missing permission or a name that is taken, and run it again: it does only what is still missing. If a thing was only half finished, it's marked in the state, and the next run removes it and builds it anew.</p>`],
["How does the password get into the database, if it mustn't be in the code?", `<p>Keep it in a secret store, and let the code say only where it lies. Or let the cloud make one up: some database services can create the password themselves and put it into the store. But take care: a password that passes through Terraform usually ends up in the state, as plain text. Newer versions can pass such a value on without saving it, if you ask for that. In any case, protect the state like a secret.</p>`],
["Is this worth it for one small project?", `<p>For one server that you can set up again in ten minutes, not really. It's worth it as soon as you need the same thing twice, or two people change it, or you couldn't say from memory how it was set up. And it's worth it while you are learning: with one command you remove everything that you've built this way. So nothing that you have forgotten runs on and costs money.</p>`]],
myth:[
["If the plan looks right, nothing can go wrong any more", `The plan compares lists. Whether the cloud says yes, you see only when you apply it: a name is taken, a limit is reached, a permission is missing. So try a change in a test environment first, if you have one.`],
["With the old version of the files, I get everything back", `You get the setup back, but not what was in it. If a change has destroyed a database, the old files build a new one, and it's empty. For the data you need a backup.`],
["The plan shows no changes, so nobody has touched anything by hand", `The tool looks only at things that are in its state. If somebody has created something new by hand, no plan will mention it. To find such things, compare the state with a list of everything in the account.`],
["The same files work with every cloud provider", `The tool works with many providers, but each file is written for one. An <code>aws_instance</code> is a server at AWS. Another provider has other building blocks with other settings, so you have to write that part anew. What stays the same is the way of working: files, plan, review.`]]});
// ==== cloud.observability ====
MORE({id:"cloud.observability",
wk:{t:"Three of eight orders hang: what do they have in common?",
h:`<p>An alarm rings in a ticket shop: too many orders take longer than a second. For each order, the shop writes one line: which server worked on it, whether the customer had the old or the new app, how they paid, and how long it took. These are the last eight:</p>
<table class="trace"><tr><th>no.</th><th>server</th><th>app</th><th>paid by</th><th>ms</th></tr>
<tr><td>1</td><td>A</td><td>new</td><td>card</td><td>90</td></tr><tr><td>2</td><td>B</td><td>old</td><td>card</td><td>110</td></tr>
<tr><td>3</td><td>A</td><td>old</td><td>gift</td><td>5,200</td></tr><tr><td>4</td><td>B</td><td>new</td><td>card</td><td>80</td></tr>
<tr><td>5</td><td>B</td><td>new</td><td>gift</td><td>5,100</td></tr><tr><td>6</td><td>A</td><td>old</td><td>card</td><td>100</td></tr>
<tr><td>7</td><td>A</td><td>new</td><td>card</td><td>120</td></tr><tr><td>8</td><td>B</td><td>old</td><td>gift</td><td>5,300</td></tr></table>
<p>"Gift" means that somebody paid with a gift card. What makes an order slow?</p>`,
steps:[
["1. The obvious way: look at one case", `<p>Somebody calls: "My order took over five seconds!" You look it up. It's number 3: server A, old app, gift card. Server A sounds guilty, so you restart it. An hour later the next call comes, and this time it was server B.</p>
<p>One order has many properties, and each of them could be the cause. So a single case can't tell you which one it is. The average doesn't help either. It's about 2,000 ms, and none of the eight orders is even close to that.</p>`],
["2. Make two piles and compare them", `<p>Put the slow orders (over 1,000 ms) on one pile and the fast ones on another. Then take each property and ask: in how many of the slow orders do I find it, and in how many of the fast ones?</p>
<p>A property that has nothing to do with the problem usually turns up about equally often in both piles. The cause turns up <b>often among the slow ones, and rarely among the fast ones</b>. So this is what to carry along: two counts for each property.</p>`],
["3. Count both piles", `<table class="trace"><tr><th>property</th><th>slow</th><th>fast</th><th>apart</th></tr>
<tr><td>server A</td><td>1 of 3</td><td>3 of 5</td><td>−27</td></tr><tr><td>server B</td><td>2 of 3</td><td>2 of 5</td><td>27</td></tr>
<tr><td>app old</td><td>2 of 3</td><td>2 of 5</td><td>27</td></tr><tr><td>app new</td><td>1 of 3</td><td>3 of 5</td><td>−27</td></tr>
<tr><td>card</td><td>0 of 3</td><td>5 of 5</td><td>−100</td></tr><tr><td>gift</td><td>3 of 3</td><td>0 of 5</td><td>100</td></tr></table>
<p>The last column says how far the two shares are apart. For server B, 2 of 3 is 67%, and 2 of 5 is 40%: that makes 27. With so few orders, 27 means nothing, because a single order already counts for 20 or 33. But the gift card is in <b>all</b> of the slow orders, and in <b>none</b> of the fast ones. That's the clue.</p>`],
["4. The code", `<pre><code class="py">def share(pile, value):
    return sum(value in order for order in pile) / len(pile)

def clues(orders, limit=1000):
    slow = [o for o in orders if int(o[-1]) &gt; limit]
    fast = [o for o in orders if int(o[-1]) &lt;= limit]
    values = {v for o in orders for v in o[:-1]}
    found = [(round(100 * (share(slow, v) - share(fast, v))), v)
             for v in values]
    return sorted(found, reverse=True)

rows = ["A new card 90", "B old card 110", "A old gift 5200",
        "B new card 80", "B new gift 5100", "A old card 100",
        "A new card 120", "B old gift 5300"]
orders = [row.split() for row in rows]
clues(orders)[0]  # -&gt; (100, 'gift')</code></pre>
<p>It compares every property that you have written down, also the ones that you'd never have suspected. That's the point: you don't need the right idea first.</p>`],
["5. From the place to the reason", `<p>A comparison gives you a clue, and not a proof. So open the trace of one slow order, for example number 5. It shows how long each step took:</p>
<pre><code>order 5            5,100 ms
  check the seats     20 ms
  gift card        5,040 ms
  save the order      40 ms</code></pre>
<p>So the time really is lost at the gift card. Why? Search the logs for the trace id of this order:</p>
<pre><code>gift: no answer in 2,500 ms
gift: no answer in 2,500 ms
gift: backup says OK, 40 ms</code></pre>
<p>The gift card service is down. The program waits for it twice, and then asks a backup. Look at the times again: 5,100, 5,200, 5,300. When slow requests all take nearly the same time, a little more than a round number, somebody is often waiting for a time limit, a timeout.</p>
<p>The metric said <b>that</b> something is wrong, the trace said <b>where</b>, and the log said <b>why</b>.</p>`],
["6. Cost, and the cases to test", `<p>The program looks at each order once for each property. For a few thousand orders that's nothing. What costs money is writing down and keeping every line. So many teams keep all the slow orders and only some of the fast ones (tail-based sampling). But do keep some: <b>without the fast ones, there is nothing to compare with</b>.</p>
<ul><li><b>No slow order at all, or no fast one:</b> this code divides by 0. Check for that first.</li>
<li><b>A property that is different every time,</b> such as the order number: each value occurs only once, so it can't tell you anything.</li>
<li><b>Two causes at once:</b> then often no row reaches 100. Take out the orders that the first cause explains, and compare the rest again.</li>
<li><b>A cause that nobody wrote down,</b> such as the city: then no row stands out. So write down more than you need today.</li></ul>`]]},
faq:[
["What is the difference between monitoring and observability?", `<p>Monitoring asks questions that you have thought of in advance: is the error rate above 1%? Is the disk nearly full? Observability means that you can also answer new questions with the data that is already there: why are only the orders with a gift card slow? For that, every event must have been written down with enough details. You need both. Monitoring wakes you up, and observability helps you find the cause.</p>`],
["What belongs in a log line, and what doesn't?", `<p>Write down what you will want to search for: the time, what happened, the trace id, the number of the order, how long it took and how it ended. Leave out passwords, card numbers and login tokens, and also names and email addresses: an internal user number is usually enough. Many people can read the logs, and they are often kept for a long time and copied to other systems.</p>`],
["Do I have to change every function to get traces?", `<p>Usually not. For many web frameworks, database drivers and HTTP clients, OpenTelemetry has ready-made parts. They start a span for each request and each query, and they pass the trace id on. Add your own spans only for steps that matter to you, such as "work out the price". And check the places where the chain can break. At a queue, for example, the trace id has to travel with the message.</p>`],
["The trace has a gap: for two seconds, it shows no step at all. What is that?", `<p>It's time that nobody has measured. Often it's your own code between two calls. Or the request was waiting: for a free database connection, for a free thread, or while the program was tidying up its memory. Look at the metrics of the same moment. Were all the connections in use? If that doesn't answer it, put a span of your own around the gap and look again.</p>`],
["How long should I keep all this data?", `<p>As long as you still have questions about it. Metrics are small, so many teams keep them for a year or longer, to compare this summer with the last one. Logs take a lot of space, and after some weeks hardly anybody reads them. Traces are mostly needed for a few days. Some logs have to be kept longer, because a law or a contract says so. And personal data should go as soon as you no longer need it.</p>`]],
myth:[
["The CPU is at 30%, so the server is fine", `The users may be waiting all the same. If every request waits for a slow database, the CPU has hardly anything to do. So a quiet CPU proves nothing. Look first at what the users notice: how many requests fail, and how long they take.`],
["If the p99 is bad, only 1% of the users notice it", `It's 1% of the <b>requests</b>. Say that slow requests hit everybody by chance. Then somebody who sends 100 requests during a visit gets at least one slow one with a probability of 63%. And your best customers often send the most requests.`],
["OpenTelemetry gives me the dashboards and the alarms", `It collects the data and sends it on, in a form that many tools understand. Another system has to store it, draw it and ring the alarm. The advantage: you can change that system later without rebuilding your program.`],
["The dashboard says 1,204 orders, so that is what we have sold", `Dashboards are made for a quick look, not for exact counting. A few events can get lost when a program crashes, and some are left out on purpose to save money. What has to be exact, such as sales, comes from the database.`]]});
// ==== cloud.gitops ====
MORE({id:"cloud.gitops",
wk:{t:"One bad change out of four: take it back, and keep the other three",
h:`<p>A pizza service keeps the settings for production in Git: the version of the app, the number of copies, how many seconds the app waits for the bank, and whether the sale is on. In the morning it says: app 1.4, 3 copies, 5 seconds, no sale. Then four people change one thing each:</p>
<ol><li>9:00: 5 copies instead of 3</li><li>11:00: app 1.5 instead of 1.4</li><li>13:00: 10 seconds instead of 5, because the bank has become slower</li><li>15:00: the sale is on</li></ol>
<p>At 16:00 it turns out that app 1.5 loses orders. How do you get rid of it quickly, without breaking anything else?</p>`,
steps:[
["1. The obvious way: bring back the old file", `<p>With the file from 9:00, all was well. So you take it and put it in the place of the new one.</p>
<table class="trace"><tr><th>file</th><th>app</th><th>copies</th><th>wait</th><th>sale</th></tr>
<tr><td>now</td><td>1.5</td><td>5</td><td>10</td><td>on</td></tr><tr><td>9:00</td><td>1.4</td><td>5</td><td>5</td><td>off</td></tr></table>
<p>No more orders get lost. But now the app gives up on the bank after 5 seconds again, so payments fail. And the sale is over, although it's on every poster in town. You wanted to undo one change, and you have undone three. The work of two other people is gone.</p>`],
["2. Look at the change, not at the file", `<p>Git can show every commit as a change: from what, to what. The commit of 11:00 says: app, from 1.4 to 1.5. The opposite is easy to find: app, from 1.5 to 1.4. Make this opposite, and add it <b>at the end</b>, as a new commit. That is what <code>git revert</code> does.</p>
<p>So don't carry along just the newest file, but the list of the changes. What should run now is the start, with all the changes made to it, one after the other.</p>`],
["3. Trace it", `<table class="trace"><tr><th>time</th><th>app</th><th>copies</th><th>wait</th><th>sale</th></tr>
<tr><td>start</td><td>1.4</td><td>3</td><td>5</td><td>off</td></tr><tr><td>9:00</td><td>1.4</td><td>5</td><td>5</td><td>off</td></tr>
<tr><td>11:00</td><td>1.5</td><td>5</td><td>5</td><td>off</td></tr><tr><td>13:00</td><td>1.5</td><td>5</td><td>10</td><td>off</td></tr>
<tr><td>15:00</td><td>1.5</td><td>5</td><td>10</td><td>on</td></tr><tr><td>16:05</td><td>1.4</td><td>5</td><td>10</td><td>on</td></tr></table>
<p>Compare the last two rows: only the app is different. The 10 seconds and the sale have stayed. And the history still tells the whole story: that 1.5 was wanted from 11:00 to 16:05, who took it back, and why.</p>`],
["4. The code", `<pre><code class="py">def state(start, changes):
    now = dict(start)
    for key, old, new in changes:
        now[key] = new
    return now

def revert(start, changes, i):
    key, old, new = changes[i]
    if state(start, changes)[key] != new:
        raise ValueError("conflict: a person has to decide")
    return changes + [(key, new, old)]   # the opposite, at the end

start = {"app": "1.4", "copies": 3, "wait": 5, "sale": "off"}
changes = [("copies", 3, 5), ("app", "1.4", "1.5"),
           ("wait", 5, 10), ("sale", "off", "on")]
after = state(start, revert(start, changes, 1))
list(after.values())  # -&gt; ['1.4', 5, 10, 'on']</code></pre>
<p>The list only ever gets longer. Nothing in it is deleted or rewritten, so everybody else can go on working with it.</p>`],
["5. What does the agent do with it?", `<p>It reads the newest state and compares it with the cluster. There is one difference, the version of the app. So it hands the old number to the cluster, and the cluster replaces the copies step by step. The agent doesn't know that this is a step back. For the agent, it's a change like any other.</p>
<p>That's good for you. In an emergency you don't need a special way that nobody has ever tried out. You go back by the same road that you use every day to go forward.</p>`],
["6. Cost, and the cases to test", `<p>It costs one small commit, a short look by a second person, and some minutes until all copies have been replaced. Try it out on a quiet day, and look at these cases:</p>
<ul><li><b>Somebody has changed the same line again,</b> for example to 1.6, or the line right next to it. Then Git isn't sure any more that the opposite still fits. It reports a conflict, and a person has to decide.</li>
<li><b>Version 1.5 has changed the database.</b> Git brings back the old program, but not the old tables. So change a database in small steps. After each step, the old and the new version of the program must both still work.</li>
<li><b>Somebody repairs it by hand in the cluster.</b> Git still says 1.5, so the agent may bring it back. If it has to be done by hand, switch off the agent's automatic mode first, and correct Git as well.</li>
<li><b>The image of 1.4 has been deleted</b> to save space. Then there is nothing to go back to. So keep the last few versions.</li></ul>`]]},
faq:[
["My autoscaler changes the number of copies. Doesn't the agent set it back each time?", `<p>It does, if the number is in Git and the agent corrects everything by itself. Then the two work against each other: one starts pods, and the other stops them. Each value should have only one owner. If the autoscaler decides about the number, leave it out of the files, or tell the agent to ignore this field. What stays in Git is the rule for the autoscaler: at least 3 copies, at most 20.</p>`],
["How soon after the merge is the new version running?", `<p>The agent usually looks into the repository every few minutes. If you set up a webhook, the Git server, for example GitHub, tells it at once that there is something new. Then the pods are replaced step by step, until the last new one is ready. So expect some minutes in all. And don't go by the merge, but by the agent: it reports when the cluster has reached the new state.</p>`],
["Why do the deployment files often get a repository of their own?", `<p>Because a change from 3 copies to 5 shouldn't build the whole app and run all its tests. And because of loops: if a robot writes each new version number into the same repository that it builds from, it can start itself again and again. With two repositories, you can also decide separately who may change the code and who may change production. And the history of production stays easy to read.</p>`],
["What happens if Git is down?", `<p>What is running goes on running. The agent just can't see anything new. But you can't release anything the normal way, and you can't take anything back. So write down in advance how to change the cluster directly in an emergency, and who may do it. Pause the agent first: it may still have the last files that it read, and undo your change. And afterwards, put the change into Git as well.</p>`],
["Does this only work with Kubernetes?", `<p>No, but there it's easiest. GitOps needs a goal that is written down in files, and a program that compares it with reality and closes the gap, again and again. Kubernetes is built around exactly this idea, so the best-known agents are made for it. With Terraform you can do something similar: run a plan every hour, and report each difference. For a single server, even a small script can do it, as long as it also notices changes made by hand.</p>`]],
myth:[
["Our files are in Git and a pipeline deploys them, so that is GitOps", `It's a good half of it. But the pipeline runs once after each commit. If somebody changes the cluster an hour later, it doesn't notice. In GitOps, an agent goes on comparing the whole time.`],
["With GitOps, nobody can change production by hand any more", `Whoever has the rights still can. The agent notices it and, if you have switched that on, sets it back. So also take these rights away from most people, and keep one way open for emergencies.`],
["The change is merged, so the new version is running", `Merged means that it <b>should</b> run. Perhaps the image doesn't exist, or the new pods crash when they start. Then Git says 1.5, and the cluster still runs 1.4. So let the agent tell your team when it's done, and also when it fails.`],
["The agent reports that everything is in sync, so all is well", `In sync means that the cluster looks like Git. If there is a mistake in Git, the agent rolls out the mistake, quickly and everywhere. It doesn't know whether customers can still pay. For that you need health checks and alarms.`]]});
// ==== cloud.sre ====
MORE({id:"cloud.sre",
wk:{t:"May a new version go out today? Ask the last seven days",
h:`<p>A cinema chain gets 10,000 orders a day in its app. The team has set itself a goal: over seven days, 99.9% of the orders must work. In seven days there are 70,000 orders, so 70 of them may fail. That is the error budget. And there is a rule: as long as something is left of it, new versions may go out. These are the failed orders of two weeks, from Monday to Sunday (the numbers are made up):</p>
<ul><li>first week: 4, 6, 3, 5, 4, 3, <b>55</b></li><li>second week: 4, 5, 3, 2, 4, 3, 2</li></ul>
<p>On the first Sunday, the app was down for a while. On which days may a new version go out?</p>`,
steps:[
["1. The obvious way: count from Monday to Sunday", `<p>Every Monday the count starts at 0. You add up the failed orders and look at what is left of the 70. As long as something is left, a new version may go out (a release):</p>
<table class="trace"><tr><th>day</th><th>failed</th><th>so far</th><th>left</th><th>release</th></tr>
<tr><td>Sat</td><td>3</td><td>25</td><td>45</td><td>yes</td></tr><tr><td>Sun</td><td>55</td><td>80</td><td>−10</td><td>no</td></tr>
<tr><td>Mon</td><td>4</td><td>4</td><td>66</td><td>yes</td></tr><tr><td>Tue</td><td>5</td><td>9</td><td>61</td><td>yes</td></tr></table>
<p>On Sunday evening it says: stop. On Monday everything is allowed again, as if nothing had happened. But nobody has repaired anything. Only the calendar has moved on. And why should the day of the week matter? An outage on a Monday stays in this count for seven days, and the same outage on a Sunday for one evening.</p>`],
["2. Look back over the last seven days", `<p>Somebody who got no ticket on Sunday is still angry on Monday. So the count shouldn't start again on a fixed day. Ask every day: <b>how many orders have failed in the last seven days?</b> This is called a rolling window.</p>
<p>You don't have to add up seven numbers each time. Carry along the sum, and the seven numbers behind it. Every day, add the newest number, and take away the one that is now too long ago.</p>`],
["3. Trace it", `<table class="trace"><tr><th>day</th><th>failed</th><th>7 days</th><th>left</th><th>release</th></tr>
<tr><td>Sat</td><td>3</td><td>25</td><td>45</td><td>yes</td></tr><tr><td>Sun</td><td>55</td><td>80</td><td>−10</td><td>no</td></tr>
<tr><td>Mon</td><td>4</td><td>80</td><td>−10</td><td>no</td></tr><tr><td>Tue</td><td>5</td><td>79</td><td>−9</td><td>no</td></tr>
<tr><td>Wed</td><td>3</td><td>79</td><td>−9</td><td>no</td></tr><tr><td>Thu</td><td>2</td><td>76</td><td>−6</td><td>no</td></tr>
<tr><td>Fri</td><td>4</td><td>76</td><td>−6</td><td>no</td></tr><tr><td>Sat</td><td>3</td><td>76</td><td>−6</td><td>no</td></tr>
<tr><td>Sun</td><td>2</td><td>23</td><td>47</td><td>yes</td></tr></table>
<p>The first row adds up only six days, because the list begins on a Monday. Now look at the second Monday. The 4 of the first Monday drops out, and a new 4 comes in, so the sum stays at 80. The bad Sunday now counts for a whole week, although every day after it was fine. When it drops out as well, the sum falls from 76 to 23, and new versions may go out again.</p>`],
["4. The code", `<pre><code class="py">from collections import deque

def stops(failed, allowed=70, days=7):
    window, total, out = deque(), 0, []
    for day, today in enumerate(failed, 1):
        window.append(today)
        total += today
        if len(window) &gt; days:
            total -= window.popleft()     # too long ago
        if total &gt;= allowed:
            out.append(day)
    return out

failed = [4, 6, 3, 5, 4, 3, 55, 4, 5, 3, 2, 4, 3, 2]
stops(failed)  # -&gt; [7, 8, 9, 10, 11, 12, 13]</code></pre>
<p>These are the days without new versions: from day 7, the bad Sunday, to day 13, the Saturday after it.</p>`],
["5. What does \"no\" mean?", `<p>It doesn't mean that everybody goes home. Repairs may go out, and urgent security fixes too. But nothing new, because every change is a risk, and there is no room left for one. The team uses the time for two questions: why did it happen on Sunday, and how can we notice it sooner?</p>
<p>All this was agreed on when everybody was calm. So on Monday morning nobody has to argue. And the rule works the other way round, too: as long as plenty is left, the team may take risks.</p>`],
["6. Cost, and the cases to test", `<p>Each day costs one addition and one subtraction, and you keep seven numbers. Many teams take four weeks instead. Then 280 orders may fail, so this one Sunday wouldn't stop anything. But it would be remembered for four weeks. And unlike a month, four weeks always have the same number of weekends.</p>
<ul><li><b>Exactly 70 failed.</b> The goal is only just met, and nothing is left. Decide in advance what the rule says then. This code says no.</li>
<li><b>Ten failures every day.</b> No single day looks bad, and yet nothing is left after a week. A rule that only looks for bad days would miss that.</li>
<li><b>A quiet day.</b> If only 2,000 orders come in, this day adds 2 to the budget, and not 10. So in real life, add up all the orders of the seven days as well, and work out the share.</li></ul>`]]},
faq:[
["Does a wrong address (404) count as a failure?", `<p>Usually not. The visitor asked for something that doesn't exist, and the service gave the right answer. It's the same with a wrong password. Count what the service has done wrong: an error 500, no answer at all, or an answer that came too late. But keep an eye on the others too. If the number of 404s doubles after a release, you have probably broken a link yourself.</p>`],
["SRE or DevOps: what is the difference?", `<p>DevOps is an idea: those who build a program and those who run it work together, in small steps and with a lot of automation. SRE is one way to put this into practice, with numbers and fixed rules: a goal for the reliability, an error budget, and a limit for work that is done by hand. So they don't compete. A company can work in the DevOps way without anybody having the title SRE.</p>`],
["The outage was our provider's fault. Does it count against our goal?", `<p>Yes. The goal describes what your users get, and they don't mind whose fault it was. But write down the cause next to it. After some months you'll see how much of the budget the provider has used. Then you can decide: keep the last answers in a cache, add a second provider, or lower the goal. Just don't take such outages out of the count. Then the number would look fine while your users are angry.</p>`],
["Does a small team need all of this?", `<p>No. Begin with one goal for the thing that matters most, for example "99.9% of the orders work". Set one alarm that rings when this goal is in danger. And after every outage, write half a page: what happened, and what do we change? More goals, fixed roles and a team of its own are worth it when many services and many people are involved.</p>`],
["What should I ask about on-call in an interview?", `<p>Ask how many people share it, and how often it would be your turn. How many alarms were there last month, and how many of them at night? Is there a second person whom you can wake up? Is it paid, or do you get free time for it? And what has changed since the last big incident? If nobody can tell you how many alarms there are, you have learned something too.</p>`]],
myth:[
["SRE is just a new name for the people who run the servers", `They do run services. But a large part of their time is meant for programming, so that work by hand disappears. At Google, where the role comes from, the work by hand should take up less than half of the time. A team that only puts out fires isn't doing SRE yet.`],
["Toil is all the work that I don't like", `Toil is work by hand that comes back again and again, leaves nothing lasting, and grows with the service, although a program could do it. Restarting the same server every Monday is toil. A long meeting may be boring, but it isn't toil.`],
["Blameless means that nobody is responsible for anything", `The review doesn't look for a culprit. But every improvement gets a name and a date, and somebody checks that it's done. What goes away is the fear. Somebody who is punished for telling the truth won't tell it the next time.`],
["Every outage has exactly one cause", `Usually several things had to come together: a mistake in the code, a missing test, an alarm that came too late. With that test, or with an earlier alarm, hardly anybody would have noticed. So each of them is a chance to improve something, not only the first one that you find.`]]});
// ==== cloud.cost ====
MORE({id:"cloud.cost",
wk:{t:"The bill is up by 60%: what is growth, and what is a mistake?",
h:`<p>A small online shop sells phone cases. In May it had 2,000 orders, and in June 3,000. That's good news. But the cloud bill has gone up as well, from $200 to $320 (the numbers are made up):</p>
<table class="trace"><tr><th>part</th><th>May, $</th><th>June, $</th></tr>
<tr><td>servers</td><td>120</td><td>185</td></tr><tr><td>database</td><td>50</td><td>52</td></tr>
<tr><td>network</td><td>10</td><td>52</td></tr><tr><td>logs</td><td>20</td><td>31</td></tr></table>
<p>More orders cost more, that's normal. But is that all?</p>`,
steps:[
["1. The obvious way: take what has grown most", `<p>The servers cost $65 more than in May. That's over half of the whole increase, and they were the biggest item before, too. So take smaller servers?</p>
<p>But there are 50% more orders, and somebody has to do that work. With smaller servers the pages get slow, on the busiest evenings first. <b>More expensive doesn't mean wasted.</b> If you only look at the difference from May, you can't tell growth from waste.</p>`],
["2. Ask what June should have cost", `<p>Imagine that only the number of orders has changed, and nothing else. There were 3,000 instead of 2,000, so 1.5 times as many. Multiply each number of May by 1.5, and you get a <b>fair</b> price for June.</p>
<p>Take this away from the real price. What is left is the <b>extra</b>: the money that the growth doesn't explain. So you need just one more number for the whole bill, the 1.5.</p>`],
["3. Trace it", `<table class="trace"><tr><th>part</th><th>May</th><th>fair</th><th>June</th><th>extra</th></tr>
<tr><td>servers</td><td>120</td><td>180</td><td>185</td><td>5</td></tr><tr><td>database</td><td>50</td><td>75</td><td>52</td><td>−23</td></tr>
<tr><td>network</td><td>10</td><td>15</td><td>52</td><td>37</td></tr><tr><td>logs</td><td>20</td><td>30</td><td>31</td><td>1</td></tr>
<tr><td>sum</td><td>200</td><td>300</td><td>320</td><td>20</td></tr></table>
<p>The servers are fine: $5 is next to nothing. The problem is the network. It was the smallest item in May, and now it costs more than three times as much as it should.</p>
<p>Look at the last row, too. For the whole bill, the extra is only $20. The database hides the rest. It was big enough for 3,000 orders already, so it hardly got more expensive. If you compare only the totals, you see $20 and not $37.</p>`],
["4. The code", `<pre><code class="py">def biggest_extra(may, june, growth):
    extra = []
    for part, cost in june.items():
        fair = may.get(part, 0) * growth
        extra.append((cost - fair, part))
    return max(extra)

may = {"servers": 120, "database": 50, "network": 10, "logs": 20}
june = {"servers": 185, "database": 52, "network": 52, "logs": 31}
biggest_extra(may, june, 3000 / 2000)  # -&gt; (37.0, 'network')</code></pre>
<p>What does <code>may.get(part, 0)</code> do? If something is new in June, its fair price is 0, and all of it counts as extra. That's what you want: somebody should say what it's for.</p>`],
["5. From the number to the reason", `<p>The calculation tells you where to look, but not why. So look at the network costs day by day. Until 10 June they were 50 cents a day, and that's fair: 30 × $0.50 = $15. From 11 June on they were $2.35 a day. On that day a new version of the app went out. It sends every photo in full size, even where the phone shows it as small as a stamp.</p>
<p>Check it: 10 × $0.50 + 20 × $2.35 = $52. That's the whole amount, so there's no second reason to look for. Now send small photos again. And set an alarm on the daily cost of each part. Then you'll know after a day or two next time, and not at the end of the month.</p>`],
["6. What does one order cost?", `<p>In May, one order cost 10 cents: $200 for 2,000 orders. In June it was 10.7 cents. With small photos it would have been 9.4 cents, because then 3,000 orders share only $283.</p>
<p>So a bill can go up while each order gets cheaper. That's healthy: things like the database have to be there anyway, and now more orders share them. If the cost per order goes up, look closer, even in a month when everybody is happy about the growth.</p>`],
["7. Cost, and the cases to test", `<p>The code looks at each part once, so even a bill with thousands of lines is quick. The hard question is a different one: what should each cost grow with?</p>
<ul><li><b>It doesn't follow the orders.</b> Backups grow with the data that you keep. A test server shouldn't grow at all, so its factor is 1.</li>
<li><b>Fewer orders than before.</b> With half of May's orders, the factor is 0.5, so the fair price of the database is $25. If it still costs $52, it shows an extra of $27, because it doesn't shrink by itself. That's no mistake in the code. It's a good question: would a smaller one do now?</li>
<li><b>The length of the month.</b> March has 31 days, and February usually 28. Whatever runs day and night costs 11% more in March, although nobody has changed anything.</li></ul>`]]},
faq:[
["What exactly is a tag, and why is mine missing on the bill?", `<p>A tag is a small label on a thing in the cloud: a name and a value, for example <code>team=search</code>. With tags, the bill can be added up by team or by product. At AWS this doesn't happen by itself. You have to switch on each tag for the bill once, and then it can take a day until it shows up. Check the spelling too, because <code>Team</code> and <code>team</code> are two different tags there. And some costs can't have a tag at all, so a part without an owner usually remains.</p>`],
["I've found something that nobody seems to need. May I delete it?", `<p>Not at once. First find out whose it is. If it has no label, the log of all actions in your account may tell you who created it (at AWS: CloudTrail). Ask them, and name a date. Then switch it off, but keep its data, and wait until the next month has begun. Some things are needed only at the end of a month, such as the program that writes the invoices. If nobody has missed it, make a last copy of the data if it could matter, and delete it.</p>`],
["When is saving not worth the effort?", `<p>When your time costs more than it brings. Say you need two days, and they cost the company $1,000. If that saves $30 a month, it takes almost three years to pay off. So begin with the biggest items. And some costs are there on purpose: the second zone, the backups, the spare room for a busy evening. Without them the bill is smaller, until the day when you need them. So ask what something is for before you cut it.</p>`],
["How do I estimate the cost in a system design interview?", `<p>Roughly, and aloud. Three sums usually cover most of it: machines × hours, GB stored, and GB sent to the users. A month has about 730 hours. So ten servers at 10 cents an hour cost $730 a month, and sending 10,000 GB at 9 cents costs $900. You don't have to know the exact prices. Say "I assume 10 cents an hour", and go on. What counts is that you find the biggest item, and have an idea how to make it smaller.</p>`],
["Savings plan or reserved instance: what is the difference?", `<p>With both you commit for one or three years and get a lower price. The difference is what you promise. With a reserved instance it's a certain kind of machine, for example ten of one type in one region. With a savings plan it's an amount of money, for example $5 an hour. So you can move to newer machines later and keep the discount, as long as the plan covers them. Usually, the more freedom you want, the smaller the discount is.</p>`]],
myth:[
["A discount of 40% makes the bill 40% smaller", `It only counts for what you've committed to. Say the servers are half of the bill, and you commit to half of them. Then a quarter of the bill gets 40% cheaper, and the whole bill falls by 10%. Storage, data and logs cost the same as before.`],
["When I delete a machine, everything that belonged to it is gone", `Often something stays behind: an extra disk, old backups, a fixed address, a load balancer. Each of them goes on costing money. A tool like Terraform helps here. It keeps a list of what it has created, and can delete all of it together.`],
["Saving means taking smaller machines", `Less work often helps more. Without an index, the database may read a million rows for every visitor. With one, a much smaller machine may be enough, and the page gets faster as well. So first look for work that nobody needs, for example the same answer calculated again and again.`],
["One big server is cheaper than four small ones", `Within one family, twice the size usually costs twice as much. So the price isn't the reason. Four small ones can be switched off one by one at night, and if one breaks, three go on. A big one is better for a program that needs a lot of memory at once, or that can't be split.`]]});
