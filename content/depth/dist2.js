// ==== dist.2pc ====
MORE({id:"dist.2pc",
wk:{t:"30 coins, two banks, and a plug that gets pulled",
h:`<p>Kim has 100 coins at bank A, and Lou has 50 at bank B. Kim sends Lou 30. Each bank has its own database, so no single transaction covers both. And the power can fail at any moment, everywhere at once. After the restart, each computer knows only what is on its disk. How do you make sure that no coin is lost and none is made up?</p>
<p>There is an easy test: whenever the power fails, the two accounts together must hold 150 after the restart.</p>`,
steps:[
["1. The obvious way: take, then give", `<p>Bank A takes 30 coins off Kim's account. Then bank B adds 30 to Lou's. Pull the plug after each step, start everything again, and add up:</p>
<table class="trace"><tr><th>plug pulled after</th><th>A</th><th>B</th><th>together</th></tr>
<tr><td>nothing yet</td><td>100</td><td>50</td><td>150</td></tr>
<tr><td>1: A takes</td><td>70</td><td>50</td><td>120</td></tr>
<tr><td>2: B gives</td><td>70</td><td>80</td><td>150</td></tr></table>
<p>After step 1, 30 coins are gone. So give first, and take afterwards? Then the same crash leaves 100 and 80, together 180: now 30 coins come out of nowhere. <b>No order of the two steps is safe</b>, because there is always a moment between them.</p>`],
["2. What to carry along: notes on the disk", `<p>After a restart, somebody has to know how far things had got. So write it down. A third computer, the coordinator, leads the transfer, and there are two kinds of notes:</p>
<ul><li><b>"Ready"</b>, on the disk of each bank (phase 1, prepare). Bank A checks that Kim has 30 coins. Bank B checks that it can add them. Each locks its account, so that nobody else changes it now. The amounts are still the old ones, but each bank promises: I can do my part, even after a crash. That is its yes.</li>
<li><b>"Commit"</b>, on the disk of the coordinator. It writes this word only when both have said yes. Then the banks change the accounts (phase 2).</li></ul>
<p>When everything starts again, one question is enough: <b>does the coordinator's disk say "commit"?</b> If it does, finish the work. If it doesn't, nobody can have heard "commit", so drop it and unlock the accounts.</p>
<p>(What if only bank A restarts, and finds its "ready"? Then it may not drop anything. The coordinator is still running. It may have A's yes already, and then it can write "commit" at any moment. So A asks, and waits for a clear "commit" or "abort".)</p>`],
["3. Trace it: pull the plug after every step", `<p>The note is the one on the coordinator's disk. A and B are the accounts after the restart, when everybody has read the notes:</p>
<table class="trace"><tr><th>plug pulled after</th><th>note</th><th>A</th><th>B</th><th>sum</th></tr>
<tr><td>nothing yet</td><td>-</td><td>100</td><td>50</td><td>150</td></tr>
<tr><td>1: A ready</td><td>-</td><td>100</td><td>50</td><td>150</td></tr>
<tr><td>2: B ready</td><td>-</td><td>100</td><td>50</td><td>150</td></tr>
<tr><td>3: decision</td><td>commit</td><td>70</td><td>80</td><td>150</td></tr>
<tr><td>4: A takes</td><td>commit</td><td>70</td><td>80</td><td>150</td></tr>
<tr><td>5: B gives</td><td>commit</td><td>70</td><td>80</td><td>150</td></tr></table>
<p>The sum is right in every line. And look where the accounts change: exactly at step 3. <b>One word on one disk decides for both banks.</b> Before it is written, the transfer can still be dropped. After that it counts, even if no bank has changed an account yet. This moment is called the commit point.</p>`],
["4. The code", `<pre><code class="py">def prepare(disk, bank, change):
    if disk[bank] + change &gt;= 0:         # enough coins? then yes
        disk["ready"][bank] = change     # promised, not done yet

def decide(disk):
    both = len(disk["ready"]) == 2
    disk["decision"] = "commit" if both else "abort"

def finish(disk, bank):                  # one local transaction
    change = disk["ready"].pop(bank, 0)
    if disk["decision"] == "commit":
        disk[bank] += change

def transfer(coins, done):     # crash after this many steps
    disk = {"A": 100, "B": 50, "ready": {}, "decision": None}
    steps = [(prepare, "A", -coins), (prepare, "B", coins),
             (decide,), (finish, "A"), (finish, "B")]
    for step, *args in steps[:done]:
        step(disk, *args)
    for bank in "AB":                    # after the restart
        finish(disk, bank)
    return disk["A"], disk["B"]

{sum(transfer(30, done)) for done in range(6)}  # -&gt; {150}</code></pre>
<p><code>disk</code> stands for the disks of all three computers. Each entry of <code>steps</code> is a function and what it needs. The last line collects the sums of all six cases in a set. Only one value is in it: 150.</p>
<p><code>finish</code> runs in the normal case and again after the restart. That does no harm. It takes the note away and changes the account in one local transaction, so a second call finds no note and does nothing.</p>`],
["5. The price: a locked account", `<p>Between "ready" and the decision, bank A doesn't know whether the 30 coins still belong to Kim. So the account stays locked, and other payments from it have to wait. That takes at least a message to the coordinator and one back.</p>
<p>Say that this is 40 ms, because the banks are in different countries. Then one account can take part in at most 1,000 ÷ 40 = 25 transfers per second, however fast the computers are. For Kim that's plenty. For the account of a big shop it isn't.</p>`],
["6. The weak spot: the coordinator stays away", `<p>In the table, everybody came back. Now both banks have written "ready", and then the coordinator falls silent. May bank A give up after an hour, and unlock the account?</p>
<p>No. Maybe the word "commit" is already on the coordinator's disk, and B will hear it tomorrow. Then Kim has 100 and Lou has 80: together 180. And if A takes the 30 coins without asking, there may be no "commit", and then it's 70 and 50: together 120. Every guess can be wrong. And asking each other doesn't help, because neither bank has heard the decision. So both wait and keep their locks.</p>
<p>That's why many large databases don't leave the coordinator's note on one disk. A group of servers keeps it, with Raft or Paxos. If one of them dies, the others still know the decision.</p>`],
["7. What to test", `<p>Pull the plug after every single step, as the last line of the code does. Then break a rule on purpose, to see whether your test notices. Let <code>decide</code> write "commit" without counting, and call it before B is ready. A crash right after that leaves 70 and 50, so the set becomes <code>{120, 150}</code>.</p>
<p>Test a no: <code>transfer(120, 5)</code> must give <code>(100, 50)</code>, because Kim doesn't have 120 coins. And call <code>finish</code> twice in a row: the second call must change nothing.</p>`]]},
faq:[
["Does two-phase commit change both databases at the same moment?", `<p>No. One of them hears "commit" a little earlier than the other. In between, somebody who reads both can see that the money has left bank A and hasn't arrived at bank B. Two-phase commit only promises that both carry out the same decision in the end. If nobody may ever see the state in between, readers have to respect the locks as well and wait. Or the database shows them both accounts as they were at one single moment (a snapshot).</p>`],
["Do real banks send money to each other like this?", `<p>Usually not. No bank wants another one to decide how long its accounts stay locked. Very roughly, it goes like this: your bank takes the money off your account at once and notes that it is on its way. Then it tells the other bank, and repeats the message until that one confirms. If the other bank can't take the money, for example because the account is closed, it comes back as a new entry. So it works like a saga. For a while the money is on neither account, but it is written down.</p>`],
["Two-phase commit and two-phase locking: is that the same?", `<p>No, only the names are alike. Two-phase <b>locking</b> keeps transactions apart that run at the same time, even inside one database. First a transaction only collects locks. As soon as it lets go of one, it may not take any new ones. That gives isolation. Two-phase <b>commit</b> joins several databases: first all of them vote, then all commit or all abort. That gives atomicity. A distributed database can use both together.</p>`],
["How is this different from Raft? There is a leader and a vote there too.", `<p>In two-phase commit, everybody has a different part to do: one bank takes, the other gives. So <b>all</b> of them must say yes, and if a single one is missing, nothing gets committed. In Raft, all servers store the same thing. So <b>more than half</b> are enough: with three servers, the work goes on when one breaks. The two work well together: each bank can keep its data on a Raft group, and two-phase commit runs between the groups.</p>`],
["What if a step can't be undone, like an email or a parcel?", `<p>Put it at the end. In a saga, the steps that you can undo come first, such as reserving the lamp. Then comes the step that decides, often the payment. After it, there are only steps that you can repeat until they work, such as sending the email. So before the decision you can go back, and after it you only go forwards. If an email went out by mistake, only a second one helps: "Sorry, we had to cancel your order."</p>`]],
myth:[
["A timeout puts an end to the waiting", `It depends on who is waiting. The coordinator may stop waiting for a vote and decide on "abort". A participant that hasn't voted yet may give up as well. But after its yes, it has promised to follow the decision, and no timeout changes that.`],
["After a compensation, it is as if nothing had happened", `A refund is a second entry, not an eraser. The customer sees both on the bank statement, and somebody else was told "sold out" in the meantime. So ask for every step: who can notice it, and what do we tell them?`],
["Nobody uses two-phase commit any more", `Between the services of different teams, people avoid it. But many databases that spread their data over several machines use it inside, for transactions that touch more than one of them. There, one team looks after the whole system, and usually several servers keep each decision, so a single crash doesn't block everybody.`],
["With microservices, I always need a saga", `If two things must always change together, they probably belong in one service with one database. Then a normal transaction is enough. So first look at where you draw the borders between your services, and use a saga for what is left.`]]});
