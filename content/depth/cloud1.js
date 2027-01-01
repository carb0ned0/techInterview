// ==== cloud.k8s ====
MORE({id:"cloud.k8s",
wk:{t:"Look, don't listen: how 3 copies stay 3 copies",
h:`<p>You want 3 copies of a shop running. A small program, the watcher, has to take care of that. Then comes a bad day:</p>
<ol><li>Somebody deletes a pod by mistake.</li><li>A machine dies with two of the pods on it. At that moment the watcher itself is being restarted.</li><li>The watcher is back. Nothing else happens.</li><li>A sale starts: you ask for 5 copies.</li><li>In the evening you ask for 2.</li></ol>
<p>How must the watcher work, so that the number is right in the end?</p>`,
steps:[
["1. The obvious way: act on every message", `<p>The watcher waits for messages. "One pod is gone": it starts one. "The goal went up by 2": it starts two. "The goal went down by 3": it stops three. That sounds right. Now the bad day:</p>
<table class="trace"><tr><th>step</th><th>message</th><th>action</th><th>running</th></tr>
<tr><td>1</td><td>1 gone</td><td>start 1</td><td>3</td></tr><tr><td>2</td><td>lost</td><td>none</td><td>1</td></tr>
<tr><td>3</td><td>none</td><td>none</td><td>1</td></tr><tr><td>4</td><td>goal +2</td><td>start 2</td><td>3</td></tr>
<tr><td>5</td><td>goal −3</td><td>stop 3</td><td>0</td></tr></table>
<p>You asked for 2 copies, and <b>none is running</b>: the shop is closed. In step 2 one message got lost. From then on the number was wrong by 2, and every later step carried the old mistake along.</p>`],
["2. Look at what is there", `<p>Change the question. Don't ask "what has happened?". Ask <b>"how many should there be, and how many are there?"</b>. The difference says what to do. A lost message does no harm, because the watcher doesn't need it: it looks for itself.</p>
<p>What has to be kept? Only one number, the goal. It is written down outside the watcher, so that a restart can't lose it. Everything else the watcher reads again in each round.</p>`],
["3. Trace it", `<table class="trace"><tr><th>step</th><th>goal</th><th>seen</th><th>action</th><th>running</th></tr>
<tr><td>1</td><td>3</td><td>2</td><td>start 1</td><td>3</td></tr><tr><td>2</td><td>3</td><td>away</td><td>none</td><td>1</td></tr>
<tr><td>3</td><td>3</td><td>1</td><td>start 2</td><td>3</td></tr><tr><td>4</td><td>5</td><td>3</td><td>start 2</td><td>5</td></tr>
<tr><td>5</td><td>2</td><td>5</td><td>stop 3</td><td>2</td></tr></table>
<p>Step 2 is as bad as before: the watcher is away, and one copy is left. But step 3 repairs it, although nobody told the watcher what it had missed. Steps 4 and 5 need no extra rule: a new goal is only a new difference.</p>`],
["4. The code", `<pre><code class="py">def run(steps, running):
    log = []
    for gone, goal, watching in steps:
        running -= gone               # the world changes
        if watching:
            missing = goal - running  # look and compare
            running += missing        # start some, or stop some
        log.append(running)
    return log

steps = [(1, 3, True), (2, 3, False), (0, 3, True),
         (0, 5, True), (0, 2, True)]
run(steps, running=3)  # -&gt; [3, 1, 3, 5, 2]</code></pre>
<p>Each entry of <code>steps</code> says how many pods disappear, what the goal is, and whether the watcher is there. In step 5 <code>missing</code> is −3: three copies are too many, so three are stopped.</p>
<p>The first way would be <code>running += gone + change</code>, where <code>change</code> is the change of the goal. It adds to a number that it never checks.</p>`],
["5. The same thing in Kubernetes", `<p>You write your goal into a Deployment, and the API server keeps it. These are the lines that matter here:</p>
<pre><code>kind: Deployment
spec:
  replicas: 3</code></pre>
<p>The watcher is called a <b>controller</b>, and its comparing is called <b>reconciling</b>. Controllers do receive messages when something changes, so that they can act quickly. But such a message only means "look again", never "start one". And after a restart, a controller first reads the whole list of what is there.</p>`],
["6. Cost, and the cases to test", `<p>Every round counts the n pods again, even when nothing has changed: O(n). That is the price for a number that never stays wrong for long.</p>
<p>Test a round with too many copies, for example because somebody started one by hand. Test a goal of 0. And run two rounds in a row: <b>the second one must do nothing</b>. An action that you can repeat without changing the result is called idempotent. It is a good word for an interview, together with this example.</p>`]]},
faq:[
["Docker or Kubernetes: which one do I need?", `<p>They do different jobs. With Docker you build an image and run containers on one machine. Kubernetes looks after many machines: it decides where each container runs, and it replaces what is lost. It starts the images that you built with Docker or a similar tool. For one small program on one machine, Docker is enough.</p>`],
["Why are there pods, and not just containers?", `<p>A pod holds containers that must always be together: on the same machine, with one shared network address. Most pods have only one. A second container is usually a helper, for example one that collects the logs. Don't put a web app and its database into one pod: with five copies of the app you would also get five databases.</p>`],
["Is a crashed container restarted or replaced?", `<p>There are two cases. If the program in a container stops, the pod stays where it is, and by default the container in it is started again. If the pod itself is gone, because it was deleted or its machine died, a controller creates a new pod. In a Deployment, the new one has another name and another address, and it may run on another machine. Pods never move.</p>`],
["How fast does Kubernetes react when a machine dies?", `<p>More slowly than most people expect. After less than a minute without a sign of life, the machine counts as not ready, and its pods get no more traffic. But with the default settings Kubernetes waits five more minutes before it replaces them, because the machine may come back. You can set a shorter wait. Until the new pods run, the other copies carry the load, so run a few more than you need.</p>`],
["Can I run my database in Kubernetes?", `<p>You can. A StatefulSet gives each copy a fixed name and its own storage. But a new pod doesn't bring back lost data. Backups, replicas and careful updates are still your job, or the job of an extra program called an operator. That is why many teams use a managed database from their cloud provider.</p>`]],
myth:[
["With Kubernetes, any app can run in many copies", `Kubernetes can start ten copies, but the app has to allow it. If each copy keeps logins or uploaded files for itself, people lose them when their next request reaches another copy. Keep such data outside the pods, for example in a database.`],
["<code>Running</code> means that the pod is ready for traffic", `<code>Running</code> only says that the pod is on a machine and that at least one container in it runs or is just starting. The program inside may still be loading. The readiness probe decides about traffic. Without one, a container counts as ready as soon as it has started.`],
["A Secret is encrypted", `By default its text is only written in another form, base64, which anybody can turn back. So it is a labelled box and not a safe. Limit who may read Secrets, and check whether your cluster encrypts them when it stores them.`]]});
// ==== cloud.intro ====
MORE({id:"cloud.intro",
wk:{t:"Buy ten servers, or rent them by the hour?",
h:`<p>A website helps pupils with their homework. At night hardly anybody is there, in the evening it's full. This is how many servers it needs, one number for every four hours, starting at midnight:</p>
<p><code>[1, 1, 3, 4, 10, 3]</code></p>
<ul><li>A server of its own costs the site 1 euro for four hours, busy or not. That's the price, spread over the years, plus electricity, space and repairs.</li>
<li>A rented one costs 2 euros for four hours, twice as much.</li></ul>
<p>(All the numbers are made up.) Should the site buy or rent?</p>`,
steps:[
["1. The obvious way: buy what you need on average", `<p>The six numbers add up to 22. So on average the site needs a bit less than 4 servers. Buy 4, and most of the day is fine.</p>
<p>But from 16:00 to 20:00 it needs 10. Then at best four out of ten pupils get an answer, just when the homework has to be done. An average is no help here: nobody visits a site "on average".</p>`],
["2. The safe way: buy for the busiest time", `<p>So buy 10. Now the evening works. But at night, 9 of the 10 servers do nothing, and they cost the same as in the evening: 10 servers × 6 blocks × 1 euro = <b>60 euros a day</b>.</p>
<p>That's the trouble with servers of your own. The busiest time of the day decides how many you have, and you pay for this number around the clock.</p>`],
["3. Rent, and give back", `<p>In the cloud, the number can change at any time. Take one server at night and ten in the evening, and at 20:00 give back seven of them. You pay for each one only while you have it.</p>
<p>So there's only one thing to carry along: <b>how many do I need right now?</b> You don't have to sit there and count. A rule can do it: it watches how busy the servers are, and adds some or gives some back. This is what <b>elasticity</b> means.</p>`],
["4. Trace it", `<table class="trace"><tr><th>from</th><th>need</th><th>own, idle</th><th>rent, euros</th></tr>
<tr><td>0:00</td><td>1</td><td>9</td><td>2</td></tr><tr><td>4:00</td><td>1</td><td>9</td><td>2</td></tr>
<tr><td>8:00</td><td>3</td><td>7</td><td>6</td></tr><tr><td>12:00</td><td>4</td><td>6</td><td>8</td></tr>
<tr><td>16:00</td><td>10</td><td>0</td><td>20</td></tr><tr><td>20:00</td><td>3</td><td>7</td><td>6</td></tr>
<tr><td>sum</td><td>22</td><td>38</td><td>44</td></tr></table>
<p>Renting costs <b>44 euros</b> a day and owning costs 60, although every rented hour is twice as expensive. The third column shows why. If the servers are your own, you pay for 60 blocks of four hours, and 38 of them go by unused.</p>`],
["5. The code", `<pre><code class="py">def own(need):
    # 1 euro each, all day long
    return max(need) * len(need) * 1

def rent(need):
    # 2 euros each, only when needed
    return sum(need) * 2

day = [1, 1, 3, 4, 10, 3]
own(day), rent(day)  # -&gt; (60, 44)</code></pre>
<p>One word makes the difference: <code>max</code> or <code>sum</code>. With servers of your own, you pay for the highest number of the day, again and again. With rented ones, you pay for each number once.</p>`],
["6. When is it the other way round?", `<p>Ask how full your own servers would be. Here 22 of 60 blocks are used, that's 37%. Renting costs twice as much, so it wins as long as this number is below one half. If it cost three times as much, the limit would be one third, and buying would win here.</p>
<p>Now take a site that needs 4 servers all day and all night: <code>[4, 4, 4, 4, 4, 4]</code>. Owning costs 24 euros, renting 48. So "the cloud is cheaper" isn't a rule. It's cheaper <b>when your need goes up and down a lot</b>. For a need that stays the same, the big providers give a discount if you commit to a year or more.</p>`],
["7. What this sum leaves out", `<ul><li><b>A surprise.</b> A TV show talks about the site, and in the evening it needs 16 servers. With your own, 6 are missing, and you can't buy them within an hour. Rented, they cost 12 euros more on that day. Often this is a better reason for the cloud than the price.</li>
<li><b>The start.</b> A rented server isn't there at once either. It has to boot and load your program first, which often takes a minute or more. So add servers before the rush begins.</li>
<li><b>Other costs.</b> Data that leaves the cloud usually costs extra, and so do disks and backups. And both ways need people: somebody has to set up the servers, update them and watch them.</li>
<li><b>Nobody gives them back.</b> Rent 10 and forget about them, and you pay 120 euros a day: twice as much as for your own.</li></ul>`]]},
faq:[
["Can I practise in the cloud without getting a huge bill?", `<p>Yes, with three habits. Set a budget alarm before you start anything: it sends you an email, but it usually doesn't switch anything off. Delete everything when you've finished, and look at the bill the next day. And never put an access key into code that others can see: thieves search for such keys, and can then start hundreds of machines at your cost. The big providers also give beginners some credit for free. Find out what happens when it's used up: does everything stop, or do you start to pay?</p>`],
["Containers and functions: are they IaaS or PaaS?", `<p>They lie in between, so don't fight about the word. A function is a piece of code that the provider runs when something happens. Many people count that as PaaS, or call it FaaS (functions as a service). A container is a program, packed with all it needs. There it depends on who looks after the machines under it. Ask about the jobs: who updates the operating system? Who starts more copies? Who gets up at night when a machine breaks? The more often the answer is "the provider", the further you are from IaaS.</p>`],
["How hard is it to leave a provider again?", `<p>That depends on what you use. A container or a PostgreSQL database runs almost the same elsewhere. But if you use a database that only one provider has, you must rewrite the code that talks to it. And moving a lot of data without losing any of it takes time. This is called lock-in. It doesn't make such services wrong, because they save you work every day. Just ask what leaving would cost, before you build on one.</p>`],
["If it's a public cloud, can everybody see my data?", `<p>No. "Public" means that anybody can rent there, like in a hotel. It doesn't mean that the rooms are open. Many customers share the same buildings and often the same machines, and the provider keeps them apart. In a <b>private cloud</b>, the machines serve only one company. <b>Hybrid</b> means that a company uses both and connects them. When data in a cloud can suddenly be seen by everybody, the cause is usually a wrong setting by the customer.</p>`],
["If I use two zones, is my data in both of them?", `<p>Not by itself. It depends on the service. Amazon S3 normally keeps every file in at least three zones, without being asked. The disk of a virtual machine is usually in one zone only. And many managed databases have a second copy in another zone only if you switch that on, and it costs extra. So ask this about every service that you use: what is left of it when this zone goes dark?</p>`]],
myth:[
["When I stop a machine, I stop paying", `Usually you only stop paying for the processor and the memory. The disk is still there with everything on it, and you go on paying for it and for its backups. A fixed public address costs money too. If you really don't need the machine any more, save your data, then delete the machine and its disk.`],
["In the cloud, my app grows by itself", `With virtual machines, only if you set it up. A rule has to say when to add one, when to take one away, and how many there may be at most. Other services, such as functions, do grow without a rule of yours. Give them a limit too: otherwise an attack or a mistake in your code makes the bill grow as well.`],
["The contract says 99.99%, so it can't be down for more than an hour a year", `It's a promise, not a law of nature. If the service is down for longer, you can ask for a credit on your next bill. Nobody pays for the orders that you've lost. And for virtual machines, the highest promise often counts only if you use more than one zone.`],
["My data is safer on a server in my own office", `A big provider guards its buildings and replaces broken disks day and night. Few offices can do that. But there's a new danger: whoever gets into your main account can copy or delete everything, from anywhere in the world. So protect this account first, with a second factor such as a code on your phone.`]]});
// ==== cloud.aws ====
MORE({id:"cloud.aws",
wk:{t:"One order, three programs: why does only one of them hear of it?",
h:`<p>A shop has three small programs. For every order, <b>mail</b> writes to the customer, <b>parcel</b> tells the warehouse what to pack, and <b>stats</b> counts for the boss.</p>
<p>Six orders come in, numbers 1 to 6. While 3 and 4 arrive, <b>parcel</b> is down, because it's getting an update. How does each program hear of every order?</p>`,
steps:[
["1. The obvious way: one queue for all three", `<p>You've learned that a queue keeps work safe until somebody has time for it. So the shop puts each order into an SQS queue, and all three programs take orders out of it. Say they take turns:</p>
<table class="trace"><tr><th>order</th><th>mail</th><th>parcel</th><th>stats</th></tr>
<tr><td>1</td><td>yes</td><td>no</td><td>no</td></tr><tr><td>2</td><td>no</td><td>yes</td><td>no</td></tr>
<tr><td>3</td><td>no</td><td>no</td><td>yes</td></tr><tr><td>4</td><td>yes</td><td>no</td><td>no</td></tr>
<tr><td>5</td><td>no</td><td>yes</td><td>no</td></tr><tr><td>6</td><td>no</td><td>no</td><td>yes</td></tr></table>
<p>Customer 1 gets an email, but no parcel. Customer 2 gets a parcel, but no email. And the boss sees 2 orders instead of 6. Yet no program has a bug, and no message was lost. Each one was given to <b>one</b> program, and then it was gone.</p>`],
["2. What does each building block promise?", `<ul><li><b>A queue (SQS) shares out work.</b> It keeps each message until one reader has done the job. If you have ten copies of the same program, that's just what you want. Here you have three different ones.</li>
<li><b>A topic (SNS) spreads news.</b> Everybody who has subscribed gets a copy, at once. But it isn't made for waiting. If a subscriber's web address doesn't answer, the topic tries a few more times. Then, by default, it throws this copy away.</li></ul>
<p>So with a topic instead of the queue, mail and stats hear of all six orders. But if the update takes longer than these few tries, parcel misses 3 and 4: nobody was there to take them.</p>`],
["3. Put the two together", `<p>The topic can copy, but it can't wait. The queue can wait, but it can't copy. So put one behind the other. The shop sends each order to the topic, and <b>every program gets a queue of its own</b>, which subscribes to the topic.</p>
<p>What do you have to carry along? For each program, the orders that are waiting in its queue. This pattern is called <b>fan-out</b>, because in a drawing the arrows spread out like a fan.</p>`],
["4. Trace it", `<table class="trace"><tr><th>order</th><th>mail, stats</th><th>parcel</th><th>its queue</th></tr>
<tr><td>1</td><td>1</td><td>1</td><td>empty</td></tr><tr><td>2</td><td>2</td><td>2</td><td>empty</td></tr>
<tr><td>3</td><td>3</td><td>away</td><td>3</td></tr><tr><td>4</td><td>4</td><td>away</td><td>3, 4</td></tr>
<tr><td>5</td><td>5</td><td>3, 4, 5</td><td>empty</td></tr><tr><td>6</td><td>6</td><td>6</td><td>empty</td></tr></table>
<p>The second and third columns show which orders each program works on at that moment. The last one shows what is still waiting for parcel after that. While parcel is away, its queue remembers the orders for it. The other two don't notice anything. And the shop doesn't either: it has said each order once, to the topic.</p>`],
["5. The code", `<pre><code class="py">PROGRAMS = ["mail", "parcel", "stats"]

def shop(orders, away):
    queues = {p: [] for p in PROGRAMS}
    done = {p: [] for p in PROGRAMS}
    for order in orders:
        # the topic: a copy for each queue
        for p in PROGRAMS:
            queues[p].append(order)
        # whoever is there does all that waits
        for p in PROGRAMS:
            if (p, order) not in away:
                done[p] += queues[p]
                queues[p] = []
    return done

away = {("parcel", 3), ("parcel", 4)}
shop([1, 2, 3, 4, 5, 6], away)["parcel"]  # -&gt; [1, 2, 3, 4, 5, 6]</code></pre>
<p>The first inner loop is the topic, the lists are the queues, and the second loop is the three programs. That's the whole trick: copy first, then let each program take its time.</p>`],
["6. The cases to test", `<ul><li><b>A fourth program.</b> Give it a queue, and let this queue subscribe to the topic. The code of the shop stays as it is. But the new program hears only of orders from now on, because a normal topic doesn't keep the old ones.</li>
<li><b>Away for too long.</b> Normally, SQS keeps a message for 4 days. You can raise that to 14, but not further. So set an alarm on the age of the oldest message.</li>
<li><b>The same order twice.</b> In their standard form, both blocks deliver at least once, and not always in the right order. So now and then parcel gets order 3 again, and has to notice that it has already been packed.</li>
<li><b>Another cloud.</b> In Google's Pub/Sub, every subscription keeps the messages for its reader: topic and queue in one service. The names differ, but the two jobs are the same.</li></ul>`]]},
faq:[
["The company uses Azure, but I only know AWS. Is that a problem?", `<p>Usually not. Say the job first and the name second: "a queue, for example SQS". Then everybody can follow you. The big clouds share the ideas: machines, object storage, databases, queues, rights. But limits, prices and some guarantees differ. So don't claim that it's exactly the same there. Say "I'd check the limits in your cloud". And if the job advert names one cloud, learn what its most important services are called.</p>`],
["EC2, containers or Lambda: where should my program run?", `<p>Ask how much of the machine you want to look after. With Lambda it's only your code, and you pay only while it runs. That's good for short jobs that come now and then. But each call has a time limit, so a job that computes for many hours doesn't fit. With containers on Fargate, your program can run all day, and there's still no server that you have to update. With EC2 you get a whole machine, for special hardware or for software that needs full control. If you aren't sure, begin with the one that gives you the least work.</p>`],
["RDS or DynamoDB: which database do I take?", `<p>If you aren't sure, take an SQL database (RDS). It also answers questions that you haven't thought of yet, such as "all orders of May, by city". DynamoDB is strong when you always ask in the same way, with a key that you know: "the cart of user 17". Then it stays fast, even when the table gets huge. But you have to know these questions before you build the table. A new kind of question can later mean a new index, or a new table.</p>`],
["SNS, EventBridge, Kinesis: don't they all do the same?", `<p>All three bring news to several readers, but each has its own strength. SNS is the simple one: a copy for everybody who has subscribed. EventBridge looks into each event and sends it on by rules, and many AWS services report to it by themselves. Kinesis is a stream: it keeps the data for a day or longer, in order within each part (shard), so a reader can go back and read it again. That suits clicks or sensor values, which come in huge numbers.</p>`],
["What does \"managed\" take off my hands, and what not?", `<p>Take a managed database. The provider installs it, keeps it patched, makes the backups and replaces a broken machine. You still decide how big it is, when it gets a new major version, which indexes it has, who may connect, how long the backups are kept, and whether a second copy stands by. And a slow query stays slow. Nobody but you checks whether a backup can really be restored, either. So try that once, before you need it.</p>`]],
myth:[
["SQS sends the messages to my program", `A queue calls nobody. Your program has to ask it "Is there something for me?", again and again. That's called polling. With long polling, each question waits up to 20 seconds for an answer, which saves many empty ones. With Lambda it looks different, but only because AWS does the asking for you.`],
["Multi-AZ makes my database faster", `In the usual form of RDS, the second copy only stands by. It takes over when the first one fails, and nobody can read from it. Writing can even take a little longer, because both copies need the new data. If you want more reading, add read replicas. They can be a moment behind.`],
["CloudWatch tells me when something goes wrong", `It collects numbers and logs, but by itself it wakes nobody. You have to set an alarm, with a limit and with somebody who gets the message. And some numbers are missing at first. How much memory an EC2 machine uses, you see only once a program on it reports that, normally the CloudWatch agent.`]]});
// ==== cloud.vpc ====
MORE({id:"cloud.vpc",
wk:{t:"The server doesn't answer: which door is closed?",
h:`<p>You've started a web server in the cloud. The program is running, and the server has a public address. You open it in the browser, on port 443. The browser waits and waits, and then says: "timed out". These are the settings:</p>
<ul><li>security group: lets in port 80</li>
<li>network ACL of the subnet: lets port 443 in, and port 443 out</li>
<li>route table of the subnet: whatever isn't for the VPC itself goes to the NAT gateway</li></ul>
<p>What's wrong?</p>`,
steps:[
["1. The obvious way: open something, try again", `<p>Many people begin with the security group and allow everything: all ports, for everybody. Then they try again. "Timed out", just like before. So that wasn't the mistake?</p>
<p>It was one of them. But there are more behind it, and from outside they all look the same. That's the trap: when there are several mistakes, a right repair changes nothing that you can see. So people take it back, or they leave everything open "for now". Then the server still doesn't answer, but it has lost its protection.</p>`],
["2. Follow the packet, there and back", `<p>Don't guess. Walk the way of the packet, from the browser to the server <b>and back again</b>. There are six doors on it, and one closed door is enough to stop it:</p>
<ol><li><b>Address:</b> does the server have a public address?</li>
<li><b>ACL in:</b> does the subnet let port 443 in?</li>
<li><b>Group:</b> does the security group let port 443 in?</li>
<li><b>Program:</b> is a program waiting on port 443?</li>
<li><b>ACL out:</b> may the reply leave the subnet? It goes to the port that the visitor's computer has picked for this connection, for example 50123.</li>
<li><b>Route:</b> does the reply go to the internet gateway (igw)?</li></ol>
<p>On the way back, nobody asks the security group again. It's stateful, so it remembers the connection. The ACL doesn't.</p>`],
["3. Trace it", `<table class="trace"><tr><th>door</th><th>needs</th><th>has</th><th>open?</th></tr>
<tr><td>address</td><td>public</td><td>public</td><td>yes</td></tr>
<tr><td>ACL in</td><td>443</td><td>443</td><td>yes</td></tr>
<tr><td>group</td><td>443</td><td>80</td><td>no</td></tr>
<tr><td>program</td><td>443</td><td>443</td><td>yes</td></tr>
<tr><td>ACL out</td><td>50123</td><td>443</td><td>no</td></tr>
<tr><td>route</td><td>igw</td><td>nat</td><td>no</td></tr></table>
<p>Three doors are closed, and only one of them is on the way in. The other two stop the reply. That's the half that is easily forgotten.</p>`],
["4. Repair only what is wrong", `<ul><li><b>Group:</b> allow port 443 from everywhere. Nothing else.</li>
<li><b>ACL out:</b> allow the ports 1024 to 65535, because the visitor's computer picks one of these for the reply. (A new VPC has an ACL that lets everything through. Here, somebody has written a stricter one.)</li>
<li><b>Route:</b> a subnet whose way out is the NAT gateway is a private one. Don't change its route, because other machines live there too. Start the web server in a public subnet instead.</li></ul>`],
["5. The code", `<pre><code class="py">def closed(s, reply_port=50123):
    doors = {
        "address": s["address"] == "public",
        "ACL in": 443 in s["acl_in"],
        "group": 443 in s["group"],
        "program": 443 in s["program"],
        "ACL out": reply_port in s["acl_out"],
        "route": s["route"] == "igw",
    }
    return [name for name in doors if not doors[name]]

server = {"address": "public", "acl_in": [443],
          "group": [80], "program": [443],
          "acl_out": [443], "route": "nat"}
closed(server)  # -&gt; ['group', 'ACL out', 'route']</code></pre>
<p>This program doesn't send a single packet. It only reads the settings, so it finds all three mistakes in one go. Give it the wide open group from step 1, <code>range(65536)</code>, and it still names two closed doors.</p>`],
["6. \"Timed out\" or \"refused\"?", `<p>The message in the browser is a hint that saves you half of the work:</p>
<ul><li><b>Timed out:</b> the packet or the reply got lost on the way. Look at the doors of the network. None of them says a word when it throws a packet away. (A firewall on the machine itself often keeps silent, too.)</li>
<li><b>Connection refused</b>, and at once: the packet has usually reached the machine, and an answer has come back. So the network is fine, but no program is waiting on this port. Look at door 4.</li></ul>`],
["7. The cases to test", `<ul><li><b>Call the server from inside the VPC,</b> by its private address. Doors 1 and 6 don't count then, because inside, every subnet has a way to every other. If the server answers here, its program is fine.</li>
<li><b>Put the server behind a load balancer.</b> Now only the load balancer needs a public address and a public subnet. The server can stay in a private one. This is the usual way to build it.</li>
<li><b>A hundred servers.</b> Nobody checks six doors for each of them by hand. On AWS, the Reachability Analyzer reads the settings, much like our code, and names what blocks the way. Whether your program is running, you still have to check yourself.</li></ul>`]]},
faq:[
["If the security group keeps strangers out, why do I need private subnets?", `<p>Because people make mistakes, and a rule is quickly changed. Somebody opens a port "just for ten minutes" and forgets about it. In a public subnet, that can put the machine on the internet. In a private one, there's still no way in. So two things have to go wrong before a stranger gets in, not one. This is called defence in depth. App servers and databases don't have to be reached from the internet anyway, so you lose nothing by it. Only their way out can cost something: the NAT gateway.</p>`],
["I've never made a VPC, but my server has an address. Why?", `<p>Because AWS has made one for you. A new account has a <b>default VPC</b> in every region. Its subnets are public, and a machine that you start there gets a public address, unless you change that. This is handy for trying things out. But then the security group is the only door between your machine and the world. For real work, make a VPC of your own, with private subnets for everything that nobody has to reach from outside.</p>`],
["How do I log in to a server that has no public address?", `<p>Not by opening port 22 to the world. On AWS, a common way is Session Manager. A small program on the server opens a connection outwards, to AWS, and through it you get your command line. No port has to be open for visitors, IAM decides who may log in, and there's a record of who did. The server needs a way out for this: a NAT gateway or private endpoints. The older way is a bastion: one well-guarded machine in a public subnet that everybody has to go through.</p>`],
["I've deleted the rule. Why is the old connection still open?", `<p>A security group remembers the connections that it has let in. Without the rule, it lets in no new ones, but those that are already open often go on. (If the rule was open to the whole world, they may break at once, because then there was nothing to remember.) To cut a connection immediately, put a deny rule into the network ACL. It remembers nothing and checks every single packet. That matters when you want to throw out an attacker.</p>`],
["Why does every drawing show each subnet twice?", `<p>Because a subnet lies in one zone only. If your app has to survive the failure of a zone, it needs the same set of subnets in a second one: for the load balancer, for the app servers and for the database. On AWS, an Application Load Balancer even demands it. Normally you have to give it subnets in at least two zones, and it puts a part of itself into each. The subnets themselves cost nothing. What you put into them does, for example a second NAT gateway.</p>`]],
myth:[
["Machines in the same security group can talk to each other", `Only if a rule says so. A group isn't a room that they share, it's a list of rules that each of them carries. To let them talk, add a rule that names the group itself as the source. The default group of a VPC has this rule from the start, and that may be where the idea comes from.`],
["With a security group, I can block one single address", `It only has rules that allow. If port 443 is open to everybody, you can't take one address out again. A network ACL can: it has deny rules too, and the first rule that fits decides. For attackers who keep changing their address, a web application firewall (WAF) is the better tool.`],
["If VPC A is peered with B, and B with C, then A reaches C", `Peering isn't passed on. A and C need a connection of their own. With 10 VPCs that all have to reach each other, that makes 45 connections. That's why bigger companies often put a hub in the middle, a transit gateway. Then each VPC needs only one connection, to the hub.`],
["In a public subnet, every machine can be reached from the internet", `With IPv4, only if it also has a public address, and if its security group lets visitors in. Without a public address, the way is closed in both directions: the machine can't even fetch updates, because the internet gateway serves only public addresses. So it takes three things: the route, the address and the rule.`]]});
// ==== cloud.iam ====
MORE({id:"cloud.iam",
wk:{t:"Allowed here, not allowed there: what may this role really do?",
h:`<p>Every night, a program writes a report. It works with a role. Several policies speak about this role, and they don't agree:</p>
<ul><li><b>The role's own policies</b> allow: read, write, delete, vm, stop log. But one of their statements <b>denies</b> delete.</li>
<li><b>The permission boundary</b>, an upper limit for this role, allows: read, write, delete, email, stop log.</li>
<li><b>The SCP</b> of the organisation, a limit for the whole account, allows: read, write, delete, email, vm.</li></ul>
<p>The short names mean: read, write and delete files, send email, start a virtual machine (vm), and switch off the audit log (stop log). Which of the six may the program do?</p>`,
steps:[
["1. The obvious way: add everything up", `<p>Look for each action in the three lists. If one of them allows it, it's allowed. In this way you'd find all six: read, write, delete, email, vm and stop log.</p>
<p>That's wrong for four of them. A program that only writes a report could then delete files, start expensive machines and switch off the log. The mistake: these lists don't all have the same job.</p>`],
["2. Two kinds of lists: gifts and limits", `<p>The role's own policies are a <b>gift</b>: they give the program something. The boundary and the SCP are <b>limits</b>. Their "allow" only means: "up to here, others may give you something". They give nothing themselves.</p>
<p>It's like a voucher for the cinema that says "for children under 12". Being 10 years old doesn't get you in. You need the voucher <b>and</b> the right age.</p>`],
["3. Three questions for every action", `<ol><li>Does any list <b>deny</b> it? Then it's a no, whatever the others say.</li>
<li>Do <b>all the limits</b> allow it? If one doesn't, it's a no.</li>
<li>Has anybody <b>given</b> it? If not, it's a no. This is the default deny: silence means no.</li></ol>
<p>Only what gets through all three is allowed.</p>`],
["4. Trace it", `<table class="trace"><tr><th>action</th><th>role</th><th>boun&shy;dary</th><th>SCP</th><th>may?</th></tr>
<tr><td>read</td><td>yes</td><td>yes</td><td>yes</td><td>yes</td></tr>
<tr><td>write</td><td>yes</td><td>yes</td><td>yes</td><td>yes</td></tr>
<tr><td>delete</td><td>deny</td><td>yes</td><td>yes</td><td>no</td></tr>
<tr><td>email</td><td>no</td><td>yes</td><td>yes</td><td>no</td></tr>
<tr><td>vm</td><td>yes</td><td>no</td><td>yes</td><td>no</td></tr>
<tr><td>stop log</td><td>yes</td><td>yes</td><td>no</td><td>no</td></tr></table>
<p>In the three columns in the middle, "no" means that this list doesn't mention the action. Only two of six are left. The other four fail, and each one for a different reason.</p>`],
["5. The code", `<pre><code class="py">role = {"read", "write", "delete", "vm", "stop log"}
deny = {"delete"}
boundary = {"read", "write", "delete", "email", "stop log"}
scp = {"read", "write", "delete", "email", "vm"}

def may(action):
    if action in deny:
        return False
    if action not in boundary or action not in scp:
        return False
    return action in role

sorted(filter(may, role | boundary | scp))  # -&gt; ['read', 'write']</code></pre>
<p>With sets you can also write it in one line: <code>(role &amp; boundary &amp; scp) - deny</code>. The obvious way was <code>role | boundary | scp</code>. One sign makes the difference: <code>|</code> adds the lists up, <code>&amp;</code> keeps only what they have in common.</p>`],
["6. The same error, four repairs", `<p>Four times, the program gets the answer "access denied". But the repair is a different one each time:</p>
<ul><li><b>email:</b> add it to the role's policy. The limits allow it already.</li>
<li><b>vm:</b> the role has it already. The boundary would have to change.</li>
<li><b>stop log:</b> only the organisation can change this, and it has a good reason. Whoever breaks in likes to switch off the log first.</li>
<li><b>delete:</b> one more "allow" is no use. The deny would have to go.</li></ul>
<p>So read the error message to the end. On AWS it often names the list, for example: "because no permissions boundary allows the … action".</p>`],
["7. The cases to test", `<ul><li><b>A role without any policy.</b> It may do nothing, although both limits are wide.</li>
<li><b>An administrator with "allow everything".</b> Inside these limits, and with this deny, only read, write and email are left. So limits hold back even an administrator.</li>
<li><b>No boundary and no SCP.</b> Then there's no limit, and only the gifts and the denies count. Small accounts often look like this.</li>
<li><b>A policy on the bucket itself.</b> It's missing here. It can give something too, and across two accounts, both sides have to say yes.</li></ul>`]]},
faq:[
["User or role: what's the difference?", `<p>A user is a fixed identity with a password or an access key, and these normally stay valid until somebody changes them. A role has no password. A program, a person or another account takes it on for a while and gets credentials that expire by themselves. So give programs a role. And let people log in through the company's login (SSO), which hands out roles as well. An IAM user is then only needed for the rare program that can't work with roles.</p>`],
["How does my program get its credentials if I don't put any in?", `<p>You attach a role to the server or to the function. The platform then provides temporary credentials, and the provider's library (SDK) knows where to look for them. In your code there's only <code>boto3.client("s3")</code>, without any key. On your laptop the same line works too: there, the library takes the login that you've set up. So the code is the same everywhere, and there's nothing in it that could leak.</p>`],
["My access key was public for two minutes. Is that bad?", `<p>Yes. Treat it as stolen, because programs search public code for keys all day long. First switch the key off. Deleting the file isn't enough: the old version stays in the Git history, and somebody may have a copy. Then look in the log (CloudTrail) at what the key was used for. Look for machines that you don't know, in every region, and for new users and keys. And then give the program a role instead of a new key.</p>`],
["I've allowed everything on my bucket. Why can't I open a file in it?", `<p>Often, the policy names only the bucket. <code>arn:aws:s3:::reports</code> is the bucket itself: you need it to list the names in it. The files are <code>arn:aws:s3:::reports/*</code>, and you need that one to read and write them. So name both. If it still doesn't work, the files may be encrypted with a key that you aren't allowed to use. Then the right <code>kms:Decrypt</code> is missing.</p>`]],
myth:[
["Temporary credentials can't be stolen", `They can be stolen like any others, for example from a log file or through a hole in your app. But they stop working by themselves, for example after an hour. So a thief has little time, even if nobody notices anything. A stolen access key works until somebody switches it off.`],
["Somebody who may only read can't do any harm", `Nothing gets broken, but what can be read can also be copied: customer data, backups, even passwords that somebody has written into a setting. With secret data, reading is the damage. So limit reading as well, to what is really needed.`],
["IAM also looks after the customers who log in to my shop", `IAM decides who may use the cloud itself: start machines, read buckets, change settings. Your customers have nothing to do with that. They log in to your app, and for this you need something else: a table of users in your database, or a login service such as Cognito.`],
["My second factor (MFA) also protects my access keys", `It protects the login in the browser. A program with an access key isn't asked for a second factor, unless a policy demands one. So whoever steals the key doesn't need your phone. That's one more reason to do without such keys.`]]});
// ==== cloud.vm ====
MORE({id:"cloud.vm",
wk:{t:"Twenty copies for three customers: where do the walls go?",
h:`<p>You run online shops for three customers, on one big machine with 32 GB of memory. Customer A needs 12 copies of the shop program, B needs 6 and C needs 2. Each copy takes 0.5 GB.</p>
<p>Every customer may add code of their own, and you can't check all of it. An operating system with its own kernel takes 1 GB. (All the numbers are made up.) How do you divide the machine?</p>`,
steps:[
["1. The safe way: a virtual machine for each copy", `<p>Twenty copies, twenty virtual machines. In each of them there's an operating system and one copy of the shop: 1 + 0.5 = 1.5 GB. Together that's <b>30 GB</b>. It just fits.</p>
<p>But look at where the memory goes: 20 of the 30 GB are operating systems. If customer A needs two more copies for a sale, there's no room left.</p>`],
["2. The light way: everything in containers", `<p>Containers share the kernel of the machine. So you pay for one operating system and twenty copies: 1 + 20 × 0.5 = <b>11 GB</b>. About two thirds of the machine are still free.</p>
<p>But now three customers who don't know each other stand on the same kernel. Say somebody breaks into the shop of C, and this kernel has a security hole. Then the attacker may get out of the container and reach the 18 copies of A and B.</p>`],
["3. What decides? Count the kernels", `<p>Two numbers describe each solution:</p>
<ul><li><b>How many kernels are there?</b> Each one costs 1 GB. That's the price.</li>
<li><b>How many strangers share a kernel with you?</b> That's the danger.</li></ul>
<p>Are the 12 copies of A strangers to each other? No. It's the same code with the same data. A thick wall between them costs a lot and protects nobody. Thick walls are needed only between the customers.</p>`],
["4. Put the wall where the trust ends", `<p>So give each <b>customer</b> a virtual machine, and run this customer's copies in it as containers:</p>
<table class="trace"><tr><th>customer</th><th>copies</th><th>a VM per copy</th><th>one VM</th></tr>
<tr><td>A</td><td>12</td><td>18 GB</td><td>7 GB</td></tr><tr><td>B</td><td>6</td><td>9 GB</td><td>4 GB</td></tr>
<tr><td>C</td><td>2</td><td>3 GB</td><td>2 GB</td></tr><tr><td>sum</td><td>20</td><td>30 GB</td><td>13 GB</td></tr></table>
<p>For A, that's 1 GB for the operating system and 12 × 0.5 GB for the copies. Whoever breaks out of a container of C is still inside C's virtual machine.</p>`],
["5. Compare, and the code", `<table class="trace"><tr><th>a VM for</th><th>kernels</th><th>GB</th><th>at risk</th></tr>
<tr><td>each copy</td><td>20</td><td>30</td><td>0</td></tr>
<tr><td>nobody</td><td>1</td><td>11</td><td>18</td></tr>
<tr><td>each customer</td><td>3</td><td>13</td><td>0</td></tr></table>
<p>"At risk" are the copies of other customers that somebody can reach after breaking out of one container, in the worst case. In the last row there are none, and it takes only 2 GB more than containers alone.</p>
<pre><code class="py">def memory(kernels, system=1.0, copy=0.5):
    # each number: so many copies share one kernel
    return sum(system + n * copy for n in kernels)

designs = [[1] * 20, [20], [12, 6, 2]]
[memory(d) for d in designs]  # -&gt; [30.0, 11.0, 13.0]</code></pre>
<p>One short list describes a whole design. Every number in it is one kernel, and says how many copies run on it.</p>`],
["6. A hundred tiny customers", `<p>Now take 100 customers with one copy each. A virtual machine for each of them costs 100 × 1.5 = 150 GB. Containers only would take 51 GB, but then 100 strangers share one kernel.</p>
<p>So the wall itself has to get thinner. A <b>micro-VM</b> is a virtual machine with a tiny system and hardly any devices. Say it takes 0.05 GB instead of 1. Then the hundred walls and copies together need 100 × 0.55 = 55 GB. That's almost as little as with containers, and everybody has a kernel of their own. This is why AWS Lambda normally runs the functions of its customers in micro-VMs.</p>`],
["7. What this sum leaves out", `<ul><li><b>Only your own code?</b> Then nobody is a stranger, and containers alone are often enough.</li>
<li><b>One greedy copy.</b> Without a limit, it can take the memory of its neighbours. So give each container a limit.</li>
<li><b>The hypervisor.</b> The software that runs the virtual machines needs some memory of its own. Our sum doesn't count it.</li>
<li><b>The machine breaks.</b> Then all 20 copies are gone, however good the walls are. In real life, spread them over two machines at least.</li>
<li><b>No wall is perfect.</b> Hypervisors have had security holes too. But they're much harder to get through than a shared kernel.</li></ul>
<p>In an interview, one sentence is enough: containers for what belongs together, and a virtual machine around each group of them.</p>`]]},
faq:[
["Is the image of a virtual machine the same as a container image?", `<p>No, only the word is the same. The image of a virtual machine is a copy of a whole disk: the operating system with its kernel, and your program. AWS calls it an AMI. A new server starts from it. A container image holds only your program and the files that it needs, but no kernel. It can have just a few megabytes, and it takes a running computer to start it. The lesson on Docker shows how to build one.</p>`],
["Can I move my old program from a virtual machine into a container?", `<p>Usually yes, if it runs on Linux. Ask three questions first. Where does it write its data? A container can be replaced at any time, so the data has to go into a database or a volume. What else runs beside it, such as a timer or a mail program? Each of these gets a container of its own. And does it need special changes to the kernel? Then leave it in a virtual machine. If it runs well where it is, you don't have to move it at all.</p>`],
["What exactly is a vCPU?", `<p>A share of a real processor. On many machine types, one vCPU is one of the two threads of a core, so 2 vCPUs are only one real core. On others, each vCPU is a whole core. And the cheap "burstable" types run at full speed only for a while, or cost more if they do it for longer. So two machines with 4 vCPUs can be very different in speed. Try your own program on them before you choose.</p>`],
["What happens to my virtual machine when the computer under it breaks?", `<p>It stops, like any computer that loses its power. Nobody can move it to another machine at that moment, because it's too late. But it can be started again on a healthy one, by you or by a rule. A network disk such as EBS survives this, because it isn't in the broken computer. What was only in memory, or on a disk inside that computer, is gone. That's why you keep nothing important there.</p>`]],
myth:[
["Programs in a virtual machine run much slower", `The processor carries out most instructions of the guest directly, and nobody has to translate them. So pure calculation is almost as fast as without a virtual machine. Disk and network can cost more, because the hypervisor has to help there. And each guest needs memory for its own system.`],
["A container starts in milliseconds, so my app does too", `Only the container does. The program inside still has to load, and a big one can take half a minute for that. On a new machine, the image has to be downloaded first. So don't measure until the start, measure until the first answer.`],
["Spot machines are cheap because they are slower", `They are the same machines as the others. What you give up is certainty: when the provider needs the room for customers who pay the full price, it takes the machine back at short notice. So the low price suits work that may be interrupted, such as converting videos, but not your only database.`]]});
// ==== cloud.docker ====
MORE({id:"cloud.docker",
wk:{t:"The guestbook that forgets its guests",
h:`<p>A small website has a guestbook. It's a file, <code>book.txt</code>. This file is part of the image, and at first it's empty. You start two containers from this image, A and B. Then this happens:</p>
<ol><li>Both have started.</li><li>Ana visits A and writes her name into the book.</li><li>A is restarted.</li><li>A is deleted, and a new container takes its place. This happens with every new version.</li></ol>
<p>What does a visitor of A read after each step? And a visitor of B?</p>`,
steps:[
["1. The obvious way: copy everything", `<p>Each container must be able to change its files without disturbing the other. The obvious way is a full copy: every container gets all the files of the image for itself.</p>
<p>That works, but it's slow and it wastes space. Say the image has 300 MB. Then twenty containers need 6,000 MB, and each start has to wait until 300 MB are copied. And yet hardly any of these files will ever be changed.</p>`],
["2. Write down only what is different", `<p>So all the containers read from the same image, and nobody may write into it. Each container gets one thin layer of its own on top, the writable layer. It's like a clear sheet on a map, and at first it's empty. There are two rules:</p>
<ul><li><b>Reading:</b> look into your own layer first. If the file isn't there, take it from the image below.</li>
<li><b>Writing:</b> only into your own layer. If the file comes from the image, it's copied up first.</li></ul>
<p>What do you have to carry along? For each container, what is in its own layer.</p>`],
["3. Trace it", `<table class="trace"><tr><th>step</th><th>A reads</th><th>B reads</th><th>files in A's layer</th></tr>
<tr><td>start both</td><td>empty</td><td>empty</td><td>0</td></tr>
<tr><td>Ana writes</td><td>Ana</td><td>empty</td><td>1</td></tr>
<tr><td>restart A</td><td>Ana</td><td>empty</td><td>1</td></tr>
<tr><td>replace A</td><td>empty</td><td>empty</td><td>0</td></tr></table>
<p>After Ana's visit, there's one file in A's layer: the changed copy of the book. B never hears of it, because B doesn't look into A's layer. <code>docker restart</code> does no harm: it's still the same container, with the same layer. But a <b>new</b> container begins with an empty layer. So it reads the book from the image, and there it's as empty as on the first day.</p>`],
["4. The code", `<pre><code class="py">from collections import ChainMap

image = {"app.py": "version 1",
         "book.txt": "empty"}

def start():
    # own layer, then the image
    return ChainMap({}, image)

a, b = start(), start()
a["book.txt"] = "Ana"
seen = [a["book.txt"],
        b["book.txt"]]

# A is deleted, a new one starts
a = start()
seen.append(a["book.txt"])
seen  # -&gt; ['Ana', 'empty', 'empty']</code></pre>
<p>A <code>ChainMap</code> follows just these two rules. When it reads, it looks through its dicts from front to back. When it writes, it uses only the first one. So <code>image</code> never changes.</p>`],
["5. Where does the guestbook belong?", `<p>Outside. A <b>volume</b> is a folder that Docker keeps for you, apart from all the containers. When you start a container, you say where it should appear in it:</p>
<pre><code>docker run -v guests:/data site</code></pre>
<p>And you change the app: it now keeps the book in <code>/data/book.txt</code>. This path leads into the volume, not into the layer. Here are the same four steps, when both containers use the volume:</p>
<table class="trace"><tr><th>step</th><th>A reads</th><th>B reads</th></tr>
<tr><td>start both</td><td>empty</td><td>empty</td></tr>
<tr><td>Ana writes</td><td>Ana</td><td>Ana</td></tr>
<tr><td>restart A</td><td>Ana</td><td>Ana</td></tr>
<tr><td>replace A</td><td>Ana</td><td>Ana</td></tr></table>
<p>Ana's name stays, and B sees it too.</p>`],
["6. What it costs, and the cases to test", `<ul><li><b>Twenty containers.</b> The 300 MB are there only once, plus the little that each one has changed. There's nothing to copy, so a new container is ready quickly.</li>
<li><b>One huge file.</b> If you change one byte in a 2 GB file of the image, Docker usually copies the whole file into the layer first. So a database file belongs in a volume for the sake of speed, too.</li>
<li><b>Delete a file of the image.</b> It's gone only in this one container. The image still has it, and so does the next container.</li>
<li><b>Two containers write into one file.</b> In a shared volume, they can spoil each other's entries. That's one more reason to keep a real guestbook in a database.</li></ul>
<p>And a good habit: <code>docker diff</code> shows what a container has written into its own layer. If there's something in it that you'd miss, it's in the wrong place.</p>`]]},
faq:[
["RUN, CMD, ENTRYPOINT: what's the difference?", `<p><code>RUN</code> works while the image is being built, for example to install something. The result is stored in the image. <code>CMD</code> says what a container starts by default. If you write another command after the image name in <code>docker run</code>, that one is used instead. <code>ENTRYPOINT</code> is the part that normally stays: CMD, or what you write yourself, is added to it as arguments. For that, write it as a list, like <code>["python", "app.py"]</code>. For many apps, CMD alone is enough.</p>`],
["My app and my database run in two containers. Why can't they find each other?", `<p>Often because the app looks for the database at <code>localhost</code>. Inside a container, that's the container itself, and there's no database in it. Create a network and put both into it: Docker Compose does this by itself. Then each finds the other by its name, for example <code>db:5432</code>. You don't have to publish a port for that. Publishing is only for callers from outside.</p>`],
["The image runs on my laptop. Why does the server say \"exec format error\"?", `<p>Most often because the image was built for another type of processor. Newer Macs have an ARM processor, and many servers have an x86 one. So tell Docker what to build for: <code>docker build --platform linux/amd64 .</code> You can also build one image for both types. By the way, clouds rent out servers with ARM processors too, often at a lower price. There, your image may fit just as it is.</p>`],
["Does my container get security updates by itself?", `<p>No. An image stays as it was on the day it was built. If somebody finds a hole in one of its libraries later, the hole is still in there. So build the image again regularly, and put new containers in place of the old ones. <code>docker build --pull --no-cache .</code> fetches the newest base image and doesn't reuse old layers. If you've pinned the base image, change that line from time to time, too. The kernel isn't in the image: it gets its updates on the server.</p>`],
["My disk is full. What is Docker keeping there?", `<p>Old images, stopped containers, the build cache, and volumes. <code>docker system df</code> shows how much space each of them takes. <code>docker system prune</code> then deletes what isn't in use: stopped containers with all they have written, images that have lost their name, and the cache. With <code>-a</code>, all the images that no container uses go as well. Volumes stay, because there may be data in them that you still need. Look at those one by one.</p>`]],
myth:[
["The same Dockerfile always gives the same image", `Only if everything in it is fixed. <code>apt-get install</code> and <code>flask&gt;=3</code> fetch what is newest on that day, and even a tag like <code>python:3.12-slim</code> gets new content from time to time. That's why you build once and take this one image to every server. Don't build it again for each of them.`],
["<code>EXPOSE 8000</code> opens the port", `It's only a note that says "my program listens on 8000". Nobody gets in from outside because of it. You open the way when you start the container: <code>docker run -p 8000:8000</code>. Then every computer that can reach yours can use it. Only for yourself? Write <code>-p 127.0.0.1:8000:8000</code>.`],
["One process per container means that only one process may run", `It means one job. A web server may start ten workers, and that's still one job. But don't put the app and its database into one container. They are updated at different times and need different numbers of copies, and if one crashes, the other should go on.`],
["A stopped container is gone", `It's still there, with everything it has written. <code>docker ps</code> doesn't show it, but <code>docker ps -a</code> does, and <code>docker start</code> wakes it up. It stays until you delete it, for example with <code>docker rm</code>. For short jobs, use <code>docker run --rm</code>: then the container tidies up after itself.`]]});
// ==== cloud.cicd ====
MORE({id:"cloud.cicd",
wk:{t:"How many changes belong in one release?",
h:`<p>A small team looks after the booking page of a swimming pool. It makes 20 changes a month. This month, number 13 breaks something that no test finds. But of course nobody knows that beforehand.</p>
<p>A release takes 4 hours by hand: copy the files, go through a long list, try out every page. If something is broken afterwards, the team goes back to the version before. Then it looks through the changes of this release, an hour for each. (All the numbers are made up.) How many changes should go into one release?</p>`,
steps:[
["1. The obvious way: one big release a month", `<p>Every release can break something, and each one costs 4 hours. So the team does it rarely: once a month, with all 20 changes. That sounds careful.</p>
<p>Then the page is broken. Which change was it? It can be any of the 20, so the search takes up to 20 hours. And until it's over, the users don't get the 19 good changes either, because all 20 went back together.</p>`],
["2. What to carry along: the suspects", `<p>After the last release, everything still worked. If this one breaks something, the mistake is most likely in what has changed <b>since then</b>. So the number of suspects is the number of changes in one release.</p>
<p>For each size, carry along two numbers: how many releases there are in a month, because each one costs time, and how many suspects there are when one goes wrong.</p>`],
["3. Trace it: where is number 13?", `<table class="trace"><tr><th>size</th><th>releases</th><th>this one breaks</th><th>suspects</th></tr>
<tr><td>20</td><td>1</td><td>1 to 20</td><td>20</td></tr>
<tr><td>10</td><td>2</td><td>11 to 20</td><td>10</td></tr>
<tr><td>5</td><td>4</td><td>11 to 15</td><td>5</td></tr>
<tr><td>1</td><td>20</td><td>13</td><td>1</td></tr></table>
<p>With 5 changes in each release, it's the third one that breaks. Changes 1 to 10 are online already, and they stay there. With single changes, there's only one suspect: the page worked, number 13 went out, and now it's broken. Only this one goes back.</p>`],
["4. So why doesn't everybody do that?", `<p>Because each release has a price. By hand, 20 releases take 80 hours. So the team builds a pipeline. It tests, builds and puts the new version online by itself. A person only watches, and that takes 3 minutes. Here are the hours for a whole month, releases and search together, in the worst case:</p>
<table class="trace"><tr><th>size</th><th>by hand</th><th>with a pipeline</th></tr>
<tr><td>20</td><td>24</td><td>20.05</td></tr>
<tr><td>10</td><td>18</td><td>10.1</td></tr>
<tr><td>5</td><td>21</td><td>5.2</td></tr>
<tr><td>1</td><td>81</td><td>2</td></tr></table>
<p>By hand, 10 changes at a time are the best of these four. With the pipeline, it's one at a time. The team makes the same mistake as before. Only the price of a release has changed, and now small steps are the best choice.</p>`],
["5. The code", `<pre><code class="py">def hours(size, price, changes=20):
    releases = changes / size
    suspects = size  # an hour each
    return releases * price + suspects

def best(price):
    sizes = [1, 2, 4, 5, 10, 20]
    return min(sizes,
        key=lambda n: hours(n, price))

# 4 hours, or 3 minutes
[best(4), best(3 / 60)]  # -&gt; [10, 1]</code></pre>
<p>The two parts of the sum pull in opposite directions. Big releases save work when you release, small ones save work when you search. If a release costs next to nothing, only the search counts.</p>`],
["6. The price, and the cases to test", `<ul><li><b>No mistake at all.</b> Then there's nothing to search, and one big release is the cheapest. Small steps are useful because people make mistakes.</li>
<li><b>Two mistakes in one release.</b> They hide each other: you repair the first, and the page is still broken. In small releases, each one shows by itself.</li>
<li><b>A faster search.</b> If a test can show the mistake, <code>git bisect</code> finds it among 20 changes in 5 tries at most. But the good changes still go back with the bad one.</li>
<li><b>Waiting.</b> A change that is ready on the 2nd helps nobody until the end of the month. This sum leaves that out.</li>
<li><b>The repair.</b> It has to go online too. That's one more release for every size, so the best choice stays the same.</li>
<li><b>The pipeline itself.</b> Here it saves 16 hours a month. If it takes 40 hours to build, it has paid for itself after two and a half months. And it needs care from then on.</li></ul>
<p>So in an interview, don't just say "we release often". Say why: few suspects, and only a small step back.</p>`]]},
faq:[
["My branch was green. Why is main red after the merge?", `<p>Because your tests ran before the two changes came together. Say you change a function so that it returns the price in cents. On the same day, a teammate writes a page that expects euros. Each branch is green on its own, and Git sees no conflict, but together they are wrong. So test your branch once more with the newest main before you merge. In big teams, a merge queue does that: it puts the changes in a row and tests each one together with those before it.</p>`],
["It's urgent. May I repair it directly on the server?", `<p>Better not. Your repair isn't in Git, so the next release overwrites it, and the mistake is back. And if the quick repair breaks something else, nobody knows what has changed. Often there's a faster way: go back to the version before. Then the users can work again, and you have time to send a proper repair through the pipeline. Does that take too long? Then don't go around the pipeline, make it faster.</p>`],
["The pipeline is green, but the site is broken. How can that be?", `<p>Green means that everything you test works. It says nothing about the cases that nobody thought of. And in production there's more of everything: more data, more users at the same time, older browsers, other settings. So the work doesn't end with the release. Watch the errors and the response times for a while, and go back quickly if they get worse. Then write the test that was missing, so that the same mistake is caught next time.</p>`],
["Staging or a canary: don't both do the same?", `<p>No. Staging is a copy of the system without real users. You can try things there without harming anybody. But its data and its load are only similar to the real ones. A canary runs in the real system, for a small part of the real users. It shows what staging can't: odd input, real load, other people's browsers. But if something is wrong, real people feel it. That's why many teams use both: first staging, for the big mistakes, then a canary.</p>`],
["My project is small. Where do I start?", `<p>With one step: run your tests on every push. On GitHub, that takes one small file in the folder <code>.github/workflows</code>. Later, let the pipeline build the program too, and after that let it put the new version online. Each step is useful by itself, so you can stop at any point. You have no tests yet? Then begin with a single one: does the program start at all? Even that finds many mistakes.</p>`]],
myth:[
["We have Jenkins, so we do continuous integration", `Jenkins is a tool. CI is a habit: everybody brings small changes into main at least once a day, and when main turns red, that's repaired before anything else. If your branch lives for three weeks, you haven't integrated anything in all that time, however green it is.`],
["A rollback undoes everything", `Only the program goes back. The emails are sent, the cards are charged, and the new version may have written data in a form that the old one can't read. So ask before each release: can the version before live with what this one leaves behind?`],
["If the canary looks good, the release is good", `Some mistakes need time, or a special day. A memory leak may show only after days, and a mistake in the monthly bills only on the day when they are sent. And with 1% of the users, a rare case may not come up at all. So keep watching after everybody has the new version.`],
["The pipeline is only a helper, so it needs no protection", `It may put code into production, so it holds important keys. Whoever can change its steps can change your product. Give it only the rights that it needs, keep passwords in its secret store and not in a file, and take steps written by others only in a version that can't change, fixed by its commit hash.`]]});
