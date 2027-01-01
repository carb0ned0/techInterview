// Distributed systems, in the lesson layout: the opening problem (hook), Test yourself
// (multiple choice mixed with "what does this print?" and code questions that model the ideas in small,
// deterministic Python), the Learn exercise (exr), summary and glossary, and the best video found for each
// lesson (vbest) with more from the same teacher.
var TEACH = Object.assign(typeof TEACH !== "undefined" ? TEACH : {}, {
  "Martin Kleppmann": { w: "a University of Cambridge researcher and the author of Designing Data-Intensive Applications, the standard book on data systems; his free Cambridge lecture series on distributed systems is a model of clarity.",
    l: [["Concurrent and Distributed Systems (Cambridge course page)", "https://www.cl.cam.ac.uk/teaching/2122/ConcDisSys/", "the course the videos come from, with slides and exercises"],
        ["Distributed Systems lecture notes", "https://www.cl.cam.ac.uk/teaching/2122/ConcDisSys/dist-sys-notes.pdf", "every lecture written up in one free PDF"],
        ["Designing Data-Intensive Applications", "https://dataintensive.net/", "his book: replication, partitioning, transactions and consensus in depth"]] },
  "MIT 6.824: Distributed Systems": { w: "MIT's graduate distributed-systems course, taught by Robert Morris; its lectures and labs (MapReduce, Raft, a sharded key-value store) are among the best free material on the subject.",
    l: [["6.824 / 6.5840 course page", "https://pdos.csail.mit.edu/6.824/", "schedule, papers, lecture notes and the labs"],
        ["Lab 1: MapReduce", "https://pdos.csail.mit.edu/6.824/labs/lab-mr.html", "build a working MapReduce with workers and a coordinator"]] },
  "3Blue1Brown": { w: "Grant Sanderson's channel, famous for animated explanations that build real intuition for maths and computer science from first principles.",
    l: [["But how does bitcoin actually work? (lesson page)", "https://www.3blue1brown.com/lessons/bitcoin", "the video with its written companion"]] },
  "DataStax Developers": { w: "the developer channel of DataStax, one of the main contributors to Apache Cassandra; its free DS201 course explains Cassandra's internals, including gossip and failure detection.",
    l: [["Internode communications (gossip)", "https://docs.datastax.com/en/cassandra-oss/3.x/cassandra/architecture/archGossipAbout.html", "how Cassandra nodes gossip their state every second"],
        ["Failure detection and recovery", "https://docs.datastax.com/en/cassandra-oss/3.x/cassandra/architecture/archDataDistributeFailDetect.html", "the phi accrual failure detector Cassandra uses"]] },
});
{
MORE({id:"dist.intro",
hook:{s:`<p>A shopper taps <b>Pay 30 euros</b>. The phone app waits 10 seconds, shows "Something went wrong, try again", and the shopper taps again. The next morning the bank statement shows <b>two</b> charges. Nobody's code crashed: the payment server did the first charge fine, but its reply was lost on the way back.</p><p>Later that week the payment server restarts after an upgrade, and 50,000 phones that were waiting all retry at the same moment, every 100 ms. The server never manages to come back up.</p>`,
 q:`Nothing was "broken" in either story. What does a network do that a single computer never does, and how do you write code that copes with it?`,
 a:`the ways a network lets you down (lost, slow, duplicated and reordered messages, crashed nodes, split networks), why a timeout can't tell you whether the work happened, and the habits that keep you safe: idempotent retries, backoff with jitter, and majority decisions.`},
mcq:[["Which of these is one of the \"fallacies of distributed computing\", the assumptions that break real systems?",["The network is reliable","Messages can be delayed","Nodes can crash and restart"],0,"The fallacies are things people wrongly assume: the network is reliable, latency is zero, bandwidth is infinite, the topology doesn't change, and so on. The other two options are simply true."],
 ["A client retries a \"charge 30 euros\" request after a timeout. What makes the retry safe?",["Waiting long enough that the first attempt must have finished","Sending the same idempotency key with every attempt","Sending a new, unique ID with every attempt, so that none gets mixed up"],1,"The server stores each key it has processed with its result. A repeat with the same key returns the saved result instead of charging again. A new ID makes each retry look like a new charge, and waiting longer doesn't help: the first attempt may already have been processed."],
 ["After an outage, 50,000 clients retry every 100 ms. What should they do instead?",["Retry every 10 seconds, all with the same fixed delay","Wait longer after each failure, plus a random extra time","Double the wait each time, the same for every client"],1,"Exponential backoff takes load off the server while it recovers, and jitter (the random part) spreads the retries out. Without jitter all 50,000 clients wait equally long and come back in synchronised waves (a thundering herd)."],
 ["Five nodes are split by a network fault into a group of 3 and a group of 2. Which group may keep accepting writes?",["Both groups, as all their nodes still work","Only the group of 3, because it's a majority","Only the group that the old leader is in"],1,"Two majorities of the same cluster always overlap, so at most one side can have one. If both sides accepted writes they could make conflicting decisions (split brain). An old leader that ends up in the group of 2 must stop: it can't reach a majority any more."],
 {k:"out",code:R`def backoff(base, cap, attempt):
    return min(cap, base * 2 ** attempt)

print([backoff(100, 1000, a) for a in range(5)])
print(backoff(100, 1000, 20))`,a:"[100, 200, 400, 800, 1000]\n1000",why:"Each retry doubles the wait (100, 200, 400, 800) until the cap stops it growing. Without a cap, attempt 20 would wait over a day."},
 {k:"out",code:R`done = {}
balance = 50

def charge(key, amount):
    global balance
    if key in done:
        return done[key]
    balance -= amount
    done[key] = balance
    return balance

calls = [("k1", 10), ("k1", 10), ("k2", 5), ("k1", 10)]
print([charge(k, a) for k, a in calls])
print(balance)`,a:"[40, 40, 35, 40]\n35",why:"The first k1 charges 10 and saves 40. Each later k1 is a retry, so the saved 40 comes back and nothing is charged. k2 is new and charges 5. The balance is 50 − 10 − 5 = 35."},
 {k:"val",q:"The server can't recognise retries. How many times is the card charged?",code:R`fates = ["lost_reply", "lost_request", "lost_reply", "ok"]
charged = 0
for fate in fates:
    if fate != "lost_request":
        charged += 1
    if fate == "ok":
        break
answer = charged`,a:"3",ev:"answer",why:"A lost request never reaches the server, but a lost reply means the server did the work and only the answer went missing. Two lost replies and the final ok are three real charges, though the client saw only one success."},
 {k:"pick",q:"This retry loop can still charge a customer twice. Which line is the problem?",code:R`def pay(api, order_id, amount):
    for attempt in range(3):
        key = new_random_id()
        try:
            return api.charge(amount, idempotency_key=key)
        except TimeoutError:
            wait(0.1 * 2 ** attempt)`,o:["line 2","line 3","line 5","line 7"],a:1,why:"A fresh key on every attempt means the server sees three different operations. The key must identify the logical operation, so make it once, before the loop (or derive it from <code>order_id</code>)."}],
sum:`<p>A distributed system is several computers that must act like one over a network, and the network is not a function call: messages get <b>lost, delayed, duplicated and reordered</b>, nodes crash and come back, clocks disagree, and the network can <b>split</b> into groups that can't reach each other. This is <b>partial failure</b>: some parts work while others don't, and nobody has the full picture. The key consequence is that a <b>timeout tells you nothing</b> about whether the work happened.</p><p>So you design for uncertainty. Make operations <b>idempotent</b> (an idempotency key per logical operation, remembered by the server) so retries are safe. Retry with <b>exponential backoff, a cap and jitter</b> so a recovering server isn't flattened. And when the network splits, let only the side with a <b>strict majority</b> keep deciding, because two majorities always share a node. Later lessons (quorums, consensus, clocks, two-phase commit) all build on these habits.</p>`,
gl:[["partial failure","Some nodes or links fail while the rest keep running, so parts of the system disagree about what happened."],["timeout","Giving up waiting after a set time; it can't tell a dead node from a slow one or a lost reply."],["idempotent","An operation that has the same effect whether it runs once or many times."],["idempotency key","A unique id per logical operation, sent with every retry so the server can do the work only once."],["exponential backoff","Doubling the wait after each failed attempt, up to a cap."],["jitter","A random part added to the wait so many clients don't retry at the same moment."],["network partition","A fault that splits the nodes into groups that can't reach each other."],["Byzantine failure","A node that behaves arbitrarily (wrong or conflicting messages), not just one that stops."]],
exr:"xe1",
vbest:{y:"y8f7ZG_UnGI",t:"Distributed Systems 2.3: System models",c:"Martin Kleppmann",m:"20:45"},
vmore:[["Distributed Systems 2.4: Fault tolerance","https://www.youtube.com/watch?v=43TDfUNsM3E","the next lecture: failure detectors, and why a timeout is only a guess"],["Distributed Systems lecture notes","https://www.cl.cam.ac.uk/teaching/2122/ConcDisSys/dist-sys-notes.pdf","section 2 writes up the network, node and timing models from the video"]]});

MORE({id:"dist.consistency",
hook:{s:`<p>Ana changes her profile photo and refreshes the page: the <b>old</b> photo is back. She refreshes again and sees the new one, then the old one once more. Meanwhile her friend Ben sees a reply, "Yes, 7 pm works!", appear in a group chat <b>before</b> the question it answers. Every write was saved; no data was lost.</p>`,
 q:`If all the data is safely stored, what exactly is the app doing wrong, and which promise would have prevented each surprise?`,
 a:`the promises a replicated system can make about what a read returns (linearizable, causal, read-your-writes, monotonic reads, eventual), how to spot a broken one in a trace, and how to pick the weakest promise a feature can live with.`},
mcq:[["A transfer has just completed. Everyone, anywhere in the world, who reads the balance from now on must see it. Which model is that?",["Eventual consistency","Linearizability","Monotonic reads"],1,"Linearizability means the system behaves like a single copy: once a write has completed, every read that starts afterwards sees it. Eventual consistency gives no such deadline."],
 ["Which statement about eventual consistency is true?",["Reads may be stale, with no limit on how old the value is","Reads may be stale, but only by a few milliseconds","Reads may be stale, but users do see their own writes"],0,"Eventual consistency only promises convergence: once writes stop, all replicas end up with the same data. In practice the lag is usually small, but under load or during a network problem it can be seconds or minutes. Seeing your own writes is an extra guarantee: read-your-writes."],
 ["What is the difference between linearizability and serializability?",["Linearizability is about transactions, serializability about single objects","Linearizability is about single objects, serializability about transactions","Linearizability allows stale reads for a while, serializability doesn't"],1,"Linearizability: each read or write of one object takes effect at one moment, in real-time order. Serializability: transactions over many objects behave as if they ran one at a time, in some order that may ignore real time. A database can have either one without the other."],
 ["Which feature can most safely live with eventual consistency?",["The like count on a post","Making sure a username is unique","Selling the last seat on a flight"],0,"A like count that's briefly off by a few hurts nobody. Uniqueness and the last seat need everyone to agree on one answer, which needs coordination."],
 {k:"out",code:R`log = [("x", 1), ("y", 2), ("x", 3)]
progress = {"a": 3, "b": 1, "c": 2}   # entries each replica applied

def value(replica, key):
    data = {}
    for k, v in log[:progress[replica]]:
        data[k] = v
    return data.get(key)

print([value(r, "x") for r in ["a", "b", "c"]])
print(value("b", "y"))`,a:"[3, 1, 1]\nNone",why:"Replica a has applied the whole log, so x is 3. Replicas b and c stop before the third entry, so they still say x is 1: stale reads. Replica b hasn't seen the write to y at all."},
 {k:"out",code:R`reads = [2, 3, 3, 1, 4]     # versions one user saw, in order
best = 0
for i, v in enumerate(reads):
    if v < best:
        print("went back at", i)
    best = max(best, v)
print("newest seen:", best)`,a:"went back at 3\nnewest seen: 4",why:"After seeing version 3 the user is shown version 1, an older one: monotonic reads is broken at index 3. Typically this happens when consecutive reads hit replicas with different lag."},
 {k:"val",q:"One register starts at 0 and the system is linearizable. The read at time 4–5 returned 7. What must the read at time 6–8 return?",code:R`# (start, end, kind, value)
ops = [(0, 2, "w", 5),
       (3, 9, "w", 7),
       (4, 5, "r", 7),
       (6, 8, "r", None)]`,a:"7",why:"The write of 7 is still running, so a read could return 5 or 7. But once a read has returned 7, the write must have taken effect before that read ended. Every read that starts later must see 7 too: a linearizable register never goes back."},
 {k:"pick",q:"This read is meant to give read-your-writes. Which line breaks it?",code:R`def read(progress, data, key, my_last_write):
    for name in sorted(progress):
        if progress[name] >= 0:
            return data[name].get(key)
    return data["leader"].get(key)`,o:["line 2","line 3","line 4","line 5"],a:1,why:"Every replica has applied at least 0 entries, so the first replica is always used, however far behind it is. The check must be <code>progress[name] &gt;= my_last_write</code>: only a replica that has caught up to the user's own write may answer."}],
sum:`<p>A <b>consistency model</b> is the promise a replicated system makes about what reads may return. From strongest to weakest: <b>linearizability</b> (it behaves like one copy; once a write completes, every later read sees it, and reads never go back), <b>sequential</b> (one agreed order that respects each client's own order), <b>causal</b> (effects never appear before their causes, so a reply comes after its question), the <b>session guarantees</b> (read-your-writes, monotonic reads), and <b>eventual</b> consistency (replicas converge once writes stop, with no bound on staleness).</p><p>Stronger promises need coordination between replicas, which costs latency and availability during network problems. So choose per feature: uniqueness and money need linearizability; feeds are fine with causal plus read-your-writes, which you can provide cheaply by remembering the log position of a user's last write and reading only from replicas that have caught up. And don't mix up linearizability (single objects, real time) with serializability (transactions).</p>`,
gl:[["consistency model","The promise a replicated system makes about which values reads may return."],["linearizability","The system acts like a single copy: a completed write is visible to every later read, and reads never go back."],["causal consistency","Operations that depend on each other are seen in the same order by everyone; unrelated ones may differ."],["eventual consistency","If writes stop, all replicas end up with the same data; reads in between may be stale."],["read-your-writes","A user always sees their own earlier writes."],["monotonic reads","A user never sees an older version after a newer one."],["stale read","A read that returns a value older than the latest completed write."],["serializability","Transactions behave as if they ran one at a time; a property of transactions, not of single objects."]],
exr:"xe2",
vbest:{y:"noUNH3jDLC0",t:"Distributed Systems 7.2: Linearizability",c:"Martin Kleppmann",m:"18:44"},
vmore:[["Distributed Systems 7.3: Eventual consistency","https://www.youtube.com/watch?v=9uCP3qHNbWw","the weaker end: convergence, and why eventual systems stay available"],["Please stop calling databases CP or AP","https://martin.kleppmann.com/2015/05/11/please-stop-calling-databases-cp-or-ap.html","why \"consistency\" needs a precise model, and what CAP really says"]]});

MORE({id:"dist.quorum",
hook:{s:`<p>A shop keeps every shopping cart on 3 servers. To be fast, a write waits for just <b>one</b> server to confirm, and a read asks just <b>one</b> server. Customers start complaining: they add a book, open the cart, and it's empty. So the team makes writes wait for <b>all three</b> servers. Now the cart is always right, but whenever a single server is down for maintenance, nobody can add anything at all.</p>`,
 q:`Is there a setting between "fast but forgetful" and "correct but fragile", and how do you know it's safe?`,
 a:`how quorums choose how many replicas a write waits for (W) and a read asks (R), why R + W &gt; N makes every read meet the latest write, how many failures each setting survives, and what version numbers, read repair and sloppy quorums add.`},
mcq:[["There are N = 5 replicas and writes wait for just W = 1. How many replicas must a read ask to be sure of seeing the latest write?",["1","3","5"],2,"You need R + W &gt; N, so R &gt; 4: the read must ask all 5. Fast writes are paid for with expensive reads."],
 ["A quorum read gets back (version 4, \"blue\") and (version 3, \"red\"). The second server's clock says \"red\" was written later. Which value is the answer?",["\"red\", because its timestamp is the later one","\"blue\", because it has the higher version number","Neither, because a third server has to decide"],1,"Servers' clocks drift, so wall-clock times can't be trusted to order writes. The version number that travels with the write decides. No third server is needed: with R + W &gt; N, at least one of the answers is the latest write."],
 ["What is read repair?",["A read writes the newest version back to a replica that was behind","A read that fails is sent again to a replica that is still up","A background job compares the replicas and copies missing data"],0,"A read compares several answers anyway, so it can fix a stale replica on the way. The background job is called anti-entropy: it also repairs the keys that nobody reads."],
 ["A key's home replica is unreachable, so the write is stored on another node with a note saying \"pass this on to node B when it's back\". What is this called?",["Read repair","Hinted handoff","Anti-entropy repair"],1,"A sloppy quorum counts stand-in nodes towards W so writes stay available during a failure. The hint lets the stand-in hand the data back later. The cost: a read quorum may miss the write until then."],
 {k:"out",code:R`from itertools import combinations

N, W, R = 5, 3, 2
written = {0, 1, 2}          # the write reached these replicas
misses = [g for g in combinations(range(N), R) if not written & set(g)]
print(len(misses), misses)`,a:"1 [(3, 4)]",why:"Here R + W = 5 is not more than N, so one read set, replicas 3 and 4, avoids every replica that has the write. Raise R to 3 and no read set can miss."},
 {k:"out",code:R`replicas = {"a": (3, "blue"), "b": (2, "red"),
            "c": (3, "blue"), "d": (1, "green")}

def read(ask, r):
    answers = [replicas[n] for n in ask[:r]]
    return max(answers)[1]

print(read(["b", "d"], 2), read(["d", "a", "b"], 2), read(["b", "c"], 2))`,a:"red blue blue",why:"Tuples compare by their first item, so <code>max</code> picks the highest version. Asking b and d gives red (version 2 beats 1), but it's stale: neither b nor d has version 3. The other two reads each include a replica with version 3."},
 {k:"val",q:"With N = 3, how many (R, W) settings give reads that overlap the latest write?",code:R`N = 3
good = [(r, w) for r in range(1, N + 1)
               for w in range(1, N + 1) if r + w > N]
answer = len(good)`,a:"6",ev:"answer",why:"The pairs are (1, 3), (2, 2), (2, 3), (3, 1), (3, 2) and (3, 3). (1, 1), (1, 2) and (2, 1) can miss the write."},
 {k:"pick",q:"This read repair never repairs anything. Which line is wrong?",code:R`def read_repair(replicas, ask, r):
    answers = ask[:r]
    best = max(replicas[n] for n in answers)
    for n in answers:
        if replicas[n][0] > best[0]:
            replicas[n] = best
    return best[1]`,o:["line 2","line 3","line 5","line 6"],a:2,why:"Nothing can have a higher version than the maximum, so the condition is never true. Stale replicas are the ones with a <b>lower</b> version: <code>replicas[n][0] &lt; best[0]</code>."}],
sum:`<p>With N copies of the data you don't have to wait for all of them. A write waits for <b>W</b> acknowledgements and a read asks <b>R</b> replicas. If <b>R + W &gt; N</b>, every read set shares at least one replica with every write set, so some answer carries the latest write; pick it by <b>version number</b>, never by wall-clock time. Writes survive N − W failures and reads survive N − R, so the common N = 3, W = 2, R = 2 tolerates one failure each way. And W &gt; N/2 stops two writes succeeding on disjoint groups.</p><p>Leaderless stores add repair on top. <b>Read repair</b> writes the newest version back to stale replicas a read happened to see; <b>anti-entropy</b> sweeps keys nobody reads. A <b>sloppy quorum</b> keeps writes available during a failure by storing them on stand-in nodes with a <b>hint</b>, and hinted handoff returns them later. Remember that quorums alone don't make reads linearizable: concurrent writes and sloppy quorums can still return stale data.</p>`,
gl:[["replica","One of the N copies of the data."],["quorum","The number of replicas that must take part for an operation to count: W for writes, R for reads."],["R + W &gt; N","The overlap rule: every read set shares a replica with every write set."],["version number","A counter attached to each write, used to pick the newest answer."],["read repair","A read writes the newest version back to replicas that returned an older one."],["anti-entropy","A background process that compares replicas and copies missing or newer data."],["sloppy quorum","Counting stand-in nodes towards the quorum when home replicas are unreachable."],["hinted handoff","A stand-in node later passes a write on to the home replica it was meant for."]],
exr:"xe3",
vbest:{y:"uNxl3BFcKSA",t:"Distributed Systems 5.2: Quorums",c:"Martin Kleppmann",m:"9:37"},
vmore:[["Distributed Systems 5.1: Replication","https://www.youtube.com/watch?v=mBUCF1WGI_I","the lecture before: why replicate, and how retries and versions interact"],["Distributed Systems lecture notes","https://www.cl.cam.ac.uk/teaching/2122/ConcDisSys/dist-sys-notes.pdf","section 5 covers replication, quorums and read repair in writing"]]});

MORE({id:"dist.consensus",
hook:{s:`<p>A team runs its database as a <b>primary</b> and a <b>backup</b> in two buildings. The backup pings the primary every second and takes over if the pings stop. One afternoon the cable between the buildings is cut. Both servers are fine, but each one thinks the other is dead, so now <b>both</b> are primary. For ten minutes both accept orders, and the two copies of the data quietly drift apart.</p>`,
 q:`How can a group of servers pick exactly one leader and agree on the order of every write, when any of them might crash and messages can be lost?`,
 a:`how consensus (Raft) does it: terms, elections won by a majority vote, a replicated log copied by the leader, and the rule that an entry is committed only once a majority has stored it, which is why two leaders can't both win.`},
mcq:[["A Raft cluster grows from 3 nodes to 4. How many failures can it now survive?",["1, the same as before","2","0"],0,"4 nodes need 3 votes for a majority, so only 1 can fail, the same as with 3 nodes. Even sizes add cost without adding fault tolerance, which is why clusters have 3, 5 or 7 nodes."],
 ["A Raft follower hears no heartbeat from the leader before its election timeout. What does it do?",["It starts a new term and asks the others for their votes","It makes itself the leader and tells the others about it","It waits, as only a leader can start a new term"],0,"Missing heartbeats suggest the leader is gone. The follower becomes a candidate, votes for itself and leads only if a majority votes for it. The new term number lets everyone recognise and ignore old messages from the previous leader."],
 ["Why are Raft election timeouts randomised?",["So that one follower usually starts first and wins the vote","So that an attacker can't guess who will be the next leader","So that slower servers get more time to copy the log first"],0,"If all followers timed out together, they'd all become candidates, split the votes and have to try again, perhaps many times. With random timeouts one of them usually asks for votes before the others wake up."],
 ["When is a Raft log entry committed?",["When the leader that created it has written it to its own disk","When the leader that created it has it on a majority of servers","When the leader that created it has it on every server that is up"],1,"A majority is enough because any future leader must win votes from a majority, and that majority overlaps the one holding the entry. Waiting for every server would let one slow node block everything. A new leader doesn't count copies of older entries: they're committed together with the first entry of its own term."],
 {k:"out",code:R`def commit_index(match):
    # highest log index stored on a majority of servers
    return sorted(match, reverse=True)[len(match) // 2]

print(commit_index([10, 8, 7, 3, 2]))
print(commit_index([10, 3, 2, 1, 1]))
print(commit_index([6, 6, 6, 1]))`,a:"7\n2\n6",why:"After sorting from highest, the item at position n // 2 is the largest index that at least a majority of servers have reached: 3 of 5 have 7; with two slow followers only index 2 is on 3 servers; 3 of 4 servers have 6."},
 {k:"out",code:R`for n in range(3, 7):
    majority = n // 2 + 1
    print(n, majority, n - majority)`,a:"3 2 1\n4 3 1\n5 3 2\n6 4 2",why:"A majority is more than half, and the cluster keeps working as long as a majority is alive, so it tolerates n − majority failures. 4 tolerates the same as 3, and 6 the same as 5."},
 {k:"val",q:"How many votes does candidate c get (including its own)?",code:R`cand_term, cand_log = 5, (3, 10)   # (last log term, last index)
# each voter: (current term, voted for, its last log entry)
voters = [(4, None, (3, 10)), (5, "x", (3, 8)),
          (5, None, (4, 2)), (3, None, (2, 50))]
votes = 1                          # the candidate votes for itself
for term, voted, log in voters:
    if term <= cand_term and voted in (None, "c") and cand_log >= log:
        votes += 1
answer = votes`,a:"3",ev:"answer",why:"The first voter grants (same log). The second already voted for x this term. The third has a log with a later last term (4 &gt; 3), so c's log is less up to date and the vote is refused. The fourth grants: a higher last term beats a longer log. 1 + 2 = 3, a majority of 5."},
 {k:"pick",q:"With 4 nodes, two candidates could both \"win\" the same term. Which line is wrong?",code:R`def wins(votes, cluster_size):
    return votes >= cluster_size // 2

def on_timeout(node):
    node.term += 1
    node.voted_for = node.id
    node.role = "candidate"`,o:["line 2","line 5","line 6","line 7"],a:0,why:"With 4 nodes, 2 votes pass <code>&gt;= 2</code>, and two disjoint pairs can both reach it. A win needs a strict majority: <code>votes &gt; cluster_size // 2</code>, that is 3 of 4. Two strict majorities always share a node, and a node votes once per term."}],
sum:`<p><b>Consensus</b> gets a group of servers to agree on a value, or a sequence of values (a <b>replicated log</b>), so that once something is decided it never changes, even when some servers crash or messages are lost. It's what lets etcd, ZooKeeper, Consul, CockroachDB and Kafka's KRaft act like one reliable machine for configuration, locks, leader election and metadata.</p><p><b>Raft</b> splits time into <b>terms</b>. A follower that misses heartbeats for a randomised timeout becomes a candidate and asks for votes; a voter grants at most one vote per term, and only to a candidate whose log is at least as up to date. A <b>strict majority</b> wins, and since two majorities always overlap, there's at most one leader per term. The leader appends commands to its log and copies them out; an entry is <b>committed</b> once a majority stores it (counting entries from the leader's own term), and then every server applies it in order. 2f + 1 servers survive f failures, so use odd sizes.</p>`,
gl:[["consensus","Getting several servers to agree on one value (or one log) that never changes once decided."],["term","A numbered period in Raft with at most one leader; higher terms override lower ones."],["election timeout","How long a follower waits without hearing from a leader before starting an election; randomised to avoid ties."],["replicated log","The ordered list of commands every server applies in the same order."],["commit index","The highest log entry known to be stored on a majority, safe to apply."],["majority (quorum)","More than half the servers; any two majorities share at least one server."],["split brain","Two nodes both acting as leader and accepting conflicting writes."],["state machine replication","Running the same commands in the same order on every server so they all reach the same state."]],
exr:"xe4",
vbest:{y:"uXEYuDwm7e4",t:"Distributed Systems 6.2: Raft",c:"Martin Kleppmann",m:"38:09"},
vmore:[["Distributed Systems 6.1: Consensus","https://www.youtube.com/watch?v=rN6ma561tak","the lecture before: what consensus is, and why it can't be solved with timeouts alone"],["Distributed Systems lecture notes","https://www.cl.cam.ac.uk/teaching/2122/ConcDisSys/dist-sys-notes.pdf","section 6 includes Raft's pseudocode, line by line"]]});

MORE({id:"dist.clocks",
hook:{s:`<p>A user changes her email address on her laptop, which talks to a server in Frankfurt. A few seconds later she notices a typo and fixes it on her phone, which talks to a server in Dublin. The two servers sync, and the database keeps the write with the <b>later timestamp</b>. The typo wins. Dublin's clock was running 9 seconds slow, so its newer write carried an older time.</p>`,
 q:`The fix really did happen last. Why did the database keep the typo, and how can servers order events without trusting their clocks?`,
 a:`why physical clocks can't order events across machines, and how logical clocks fix that: Lamport timestamps give an order that respects cause and effect, and vector clocks also detect concurrent updates, which are the real conflicts.`},
mcq:[["Server A's clock is 40 ms fast. A writes x = 1. 10 ms later (real time) server B writes x = 2. With last-write-wins by timestamp, which value survives?",["x = 1, because its timestamp is the later one","x = 2, because it was really written later","Both, because neither write saw the other one"],0,"A stamps its write 40 ms into the future, so B's later write carries an earlier time and loses. Last-write-wins with wall clocks silently drops writes whenever the skew is bigger than the gap between them."],
 ["Event a has Lamport timestamp 3 and event b has 7. What do you know?",["a happened before b, because its number is smaller","b didn't happen before a, but they may be concurrent","a and b are concurrent, as their numbers differ"],1,"Lamport clocks only work in one direction: if a happened before b, then L(a) &lt; L(b). A smaller number alone doesn't prove a causal link: a may have caused b, or the two may be concurrent."],
 ["What can vector clocks tell you that Lamport clocks can't?",["Whether two events were concurrent","How much real time passed between two events","Which of two concurrent events really came first"],0,"Each node keeps one counter per node. If neither vector is ≤ the other in every position, the events are concurrent (neither caused the other): a conflict the application must resolve. Like Lamport clocks, vector clocks know nothing about real time."],
 ["Why measure a timeout with a monotonic clock (Python's <code>time.monotonic()</code>) instead of the wall clock (<code>time.time()</code>)?",["The wall clock can be set forwards or back, the monotonic one can't","The wall clock differs between machines, the monotonic one doesn't","The wall clock counts whole seconds, the monotonic one smaller steps"],0,"NTP corrections can move the wall clock forwards or back, which can make an elapsed time negative or huge. Monotonic clocks are for measuring durations on one machine; they say nothing about other machines. Both functions return fractions of a second."],
 {k:"out",code:R`a = b = 0
a += 1                 # A: local event
a += 1; m1 = a         # A: send m1
b += 1                 # B: local event
b = max(b, m1) + 1     # B: receive m1
b += 1; m2 = b         # B: send m2
a = max(a, m2) + 1     # A: receive m2
print(a, b, m1, m2)`,a:"5 4 2 4",why:"A reaches 2 and stamps m1 with 2. B is at 1, so receiving m1 gives max(1, 2) + 1 = 3; sending m2 makes it 4. A receives m2: max(2, 4) + 1 = 5. Every receive ends up larger than its send."},
 {k:"out",code:R`def compare(a, b):
    keys = set(a) | set(b)
    less = any(a.get(k, 0) < b.get(k, 0) for k in keys)
    more = any(a.get(k, 0) > b.get(k, 0) for k in keys)
    return "concurrent" if less and more else "before" if less else "after" if more else "equal"

v1 = {"A": 1}
v2 = {"A": 1, "B": 1}       # B saw v1, then wrote
v3 = {"A": 2}               # A wrote again without seeing v2
print(compare(v1, v2), compare(v2, v3), compare(v3, v1))`,a:"before concurrent after",why:"v1 ≤ v2 everywhere, so v1 came before. v2 has more B but less A than v3: neither saw the other, so they are concurrent (a conflict). v3 has a higher A count than v1, so it came after."},
 {k:"val",q:"Node A receives a message. What is A's vector clock afterwards?",code:R`mine = {"A": 3, "B": 1}
msg = {"B": 4, "C": 2}
keys = sorted(set(mine) | set(msg))
merged = {k: max(mine.get(k, 0), msg.get(k, 0)) for k in keys}
merged["A"] += 1            # A ticks for the receive event
answer = merged`,a:["{'A': 4, 'B': 4, 'C': 2}","{A: 4, B: 4, C: 2}"],ev:"answer",why:"A receive takes the element-wise maximum (A 3, B 4, C 2), then the receiver increments its own entry, so A becomes 4."},
 {k:"pick",q:"Two servers run this code with clocks 50 ms apart. Which line lets a newer write be silently dropped?",code:R`def save(store, key, value, version):
    old = store.get(key)
    if old is None or version > old[0]:
        store[key] = (version, value)

save(db, "cart", ["book"], time.time())`,o:["line 2","line 3","line 4","line 6"],a:3,why:"The comparison is fine; the problem is what's compared. Using <code>time.time()</code> as the version makes the order depend on each server's clock. Use a version that follows causality (a counter or vector clock), or keep both versions when they're concurrent."}],
sum:`<p>Every machine's clock drifts, and NTP corrections can make it <b>jump</b>, even backwards. So timestamps from different machines can't reliably say which event came first, and <b>last-write-wins</b> by wall-clock time silently drops writes whenever the skew is bigger than the gap between them. On one machine, measure durations with a <b>monotonic</b> clock.</p><p>Logical clocks order events by cause instead of time. A <b>Lamport clock</b> is a counter: tick on every event, attach it to messages, and on receive take max(mine, received) + 1. If a caused b then L(a) &lt; L(b), and breaking ties by node id gives a total order everyone agrees on (but a smaller number doesn't prove causality). A <b>vector clock</b> keeps one counter per node, merges with element-wise max, and can tell <b>before</b>, <b>after</b> and <b>concurrent</b> apart; concurrent writes are real conflicts to keep and merge. Hybrid logical clocks and Spanner's TrueTime combine physical time with these ideas.</p>`,
gl:[["clock skew","The difference between two machines' clocks at the same moment."],["NTP","The Network Time Protocol, which keeps clocks roughly in sync and may step them forwards or backwards."],["monotonic clock","A clock that only moves forward; good for measuring durations on one machine."],["happened-before","a → b if a came first on the same node, or a sent a message that b received, or a chain of these."],["Lamport timestamp","A counter: tick on each event, and on receive take max(local, received) + 1."],["vector clock","One counter per node; comparing two vectors shows whether events are ordered or concurrent."],["concurrent events","Events where neither happened before the other."],["last-write-wins (LWW)","Keeping the write with the highest timestamp and discarding the rest."]],
exr:"xe5",
vbest:{y:"x-D8iFU1d-o",t:"Distributed Systems 4.1: Logical time",c:"Martin Kleppmann",m:"24:02"},
vmore:[["Distributed Systems 3.2: Clock synchronisation","https://www.youtube.com/watch?v=mAyW-4LeXZo","how NTP works, and why clocks still jump"],["Distributed Systems 3.1: Physical time","https://www.youtube.com/watch?v=FQ_2N3AQu0M","quartz drift, leap seconds and other reasons wall clocks lie"]]});

MORE({id:"dist.2pc",
hook:{s:`<p>A checkout calls the <b>payment</b> service, which charges the card, and then the <b>inventory</b> service, which replies "out of stock". Each service has its own database, so there's no single transaction to roll back. The customer has paid for a lamp that will never arrive, and support finds out a week later.</p>`,
 q:`When one business action spans several services, how do you make sure they all do their part, or that every part done is undone?`,
 a:`the two standard answers: two-phase commit (all participants vote, then all commit or all abort; atomic, but it blocks if the coordinator dies) and sagas (a chain of local steps, each with a compensation that undoes it), and when to use each.`},
mcq:[["In 2PC a participant voted yes, and then the coordinator crashed before sending the decision. What can the participant safely do on its own?",["Commit, because it has already voted yes","Abort, because the coordinator is gone","Nothing, because it can't know the decision"],2,"It can't see what the others know: one of them may have voted no (then it's abort), or may already have been told to commit. Either choice could disagree with the real decision, so the participant waits and keeps its locks. That's why 2PC is called blocking."],
 ["What does a saga give up compared with one ACID transaction?",["Isolation: other requests can see the state between steps","Durability: a completed step can be lost after a crash","Undoing: the earlier steps stay if a later one fails"],0,"Each step commits locally straight away, so a reader can see \"payment taken, stock not yet reserved\". Designs use pending states (\"order: PENDING\") to make that visible and safe. Committed steps are durable, and compensations undo them if a later step fails."],
 ["In a choreographed saga…",["each service reacts to the events that the others publish","one coordinator calls each step and runs the compensations","all services vote first, and then they commit together"],0,"Choreography keeps services decoupled but spreads the flow across many event handlers. With orchestration, one coordinator holds the whole flow, which is easier to follow and change. Voting before the commit is two-phase commit, not a saga."],
 ["A service must update its database <b>and</b> publish an \"OrderCreated\" event, without losing either. What does the outbox pattern do?",["It saves the event in the same transaction, and a relay publishes it","It publishes the event first, then saves the order","It runs a two-phase commit between the database and the message broker"],0,"The event goes into an outbox table in the same local transaction as the order, so either both are saved or neither is. A relay reads the table and publishes. It may publish twice after a crash, so consumers must be idempotent."],
 {k:"out",code:R`def decide(votes):
    return "commit" if all(v == "yes" for v in votes.values()) else "abort"

print(decide({"db": "yes", "queue": "yes"}))
print(decide({"db": "yes", "stock": "no"}))
print(decide({"db": "yes", "pay": "timeout"}))`,a:"commit\nabort\nabort",why:"The coordinator commits only if every participant voted yes. A no aborts, and so does a timeout: the coordinator can't wait forever, and aborting is always safe before a commit decision is logged."},
 {k:"out",code:R`def saga(steps, fail_at):
    done = []
    for i, (action, undo) in enumerate(steps):
        if i == fail_at:
            return ["FAIL " + action] + list(reversed(done))
        done.append(undo)
    return ["OK"]

trip = [("book flight", "cancel flight"), ("book hotel", "cancel hotel"),
        ("rent car", "return car")]
print(saga(trip, 2))
print(saga(trip, 0))`,a:"['FAIL rent car', 'cancel hotel', 'cancel flight']\n['FAIL book flight']",why:"Only completed steps are compensated, newest first, like unwinding a stack. When the first step fails nothing was done, so there is nothing to undo."},
 {k:"val",q:"The coordinator crashed before logging a decision. What outcome is safe for everyone?",code:R`decision = None
states = {"a": "prepared", "b": "prepared", "c": "none"}
if decision:
    outcome = decision
elif "committed" in states.values():
    outcome = "commit"
elif "aborted" in states.values() or "none" in states.values():
    outcome = "abort"
else:
    outcome = "blocked"
answer = outcome`,a:"abort",ev:"answer",why:"Participant c never prepared, so it never voted yes, so the coordinator can't have decided to commit. Everyone can abort. Had all three been prepared, nobody could know and they'd be blocked."},
 {k:"pick",q:"If this coordinator crashes in the middle of the loop, after restarting it can't tell what it promised. Which line is in the wrong place?",code:R`def coordinator(parts, log):
    votes = [p.prepare() for p in parts]
    decision = "commit" if all(v == "yes" for v in votes) else "abort"
    for p in parts:
        p.finish(decision)
    log.write(decision)`,o:["line 2","line 3","line 5","line 6"],a:3,why:"The decision must be written durably <b>before</b> any participant hears it. Then a restarted coordinator reads its log and resends the same decision, instead of telling the rest something different."}],
sum:`<p>When one action spans several databases or services you want <b>atomicity</b>: all or nothing. <b>Two-phase commit</b> uses a coordinator. Phase 1: every participant prepares (makes the change durable, holds its locks) and votes. Phase 2: the coordinator logs its decision (commit only if <b>all</b> voted yes; a no or a timeout means abort) and tells everyone. It's atomic, but <b>blocking</b>: a participant that voted yes can't decide alone if the coordinator dies, so it waits holding locks.</p><p>Across microservices, <b>sagas</b> are more common: a sequence of local transactions, each paired with a <b>compensation</b> (refund, release, cancel) that runs, newest first, if a later step fails. Sagas stay available but aren't isolated, so other requests see intermediate states; use pending states, make every step and compensation idempotent and retryable, and use the <b>outbox</b> pattern to publish events reliably. Run them by <b>orchestration</b> (one coordinator) or <b>choreography</b> (services react to each other's events).</p>`,
gl:[["atomic commit","All participants commit, or none do."],["two-phase commit (2PC)","A coordinator collects prepare votes, then tells every participant to commit (all yes) or abort."],["coordinator","The node that runs 2PC: it collects votes, logs the decision and announces it."],["blocking","Unable to make progress until a failed node recovers; 2PC participants block after voting yes."],["saga","A business transaction split into local steps, each with a compensating action."],["compensating action","A step that semantically undoes an earlier one, such as a refund."],["orchestration / choreography","A saga run by one central coordinator, versus by services reacting to each other's events."],["outbox pattern","Writing an outgoing event to a table in the same local transaction as the data change, then publishing it."]],
exr:"xe6",
vbest:{y:"-_rdWB9hN1c",t:"Distributed Systems 7.1: Two-phase commit",c:"Martin Kleppmann",m:"18:45"},
vmore:[["Distributed Systems 8.2: Google's Spanner","https://www.youtube.com/watch?v=oeycOVX70aE","how a real database runs 2PC over Raft-like replicated groups so it doesn't block"],["Distributed Systems lecture notes","https://www.cl.cam.ac.uk/teaching/2122/ConcDisSys/dist-sys-notes.pdf","section 7 writes up atomic commit and fault-tolerant 2PC"]]});

MORE({id:"dist.mapreduce",
hook:{s:`<p>You have 10 TB of web-server logs and need the number of requests for every URL. One machine would take about three days to work through it all. The company has a thousand machines, a few of which crash every day. And one URL, the home page, accounts for 40% of all requests.</p>`,
 q:`How do you spread a job like this over a thousand machines so that crashes halfway through don't matter, and why might the last 1% of the job still take hours?`,
 a:`the MapReduce model: map every chunk of input in parallel, shuffle so all values for a key reach one reducer, then reduce; how failures are handled by simply re-running tasks; and how combiners and salting fix a hot key.`},
mcq:[["A machine running a map task dies halfway through. What does the framework do?",["It lets another machine do this task from the beginning","It continues the task on another machine from the last record","It starts the whole job again, but without that machine"],0,"Only the dead machine's map tasks are repeated, not the whole job: this one, and finished ones whose output was lost with its disk. Input splits never change and the tasks are deterministic, so running them again gives the same output, and nobody has to save their progress. That's what makes failures cheap to handle."],
 ["One key has 40% of all the records. What happens, and what helps?",["One reducer gets too much work; a combiner or a salted key helps","One mapper gets too much work; smaller input splits would help","One reducer gets too much work; adding more reducers would help"],0,"All records for one key go to one reducer, however many reducers there are, so a hot key makes a straggler. A combiner adds up on each mapper before the shuffle. Salting turns key k into k#0, k#1, … spread over reducers, with a second small step to combine them."],
 ["Why is Spark usually faster than classic Hadoop MapReduce for multi-step jobs?",["It keeps data in memory instead of saving every step to disk","It sorts the data once at the start and then needs no shuffle","It gives up fault tolerance, so nothing has to be saved"],0,"Classic MapReduce writes every job's output to a distributed file system before the next job reads it. Spark plans the whole job as a graph of stages, works in memory inside a stage and can cache data for later steps. It still shuffles, and it recomputes lost data after a failure."],
 ["Values for a key reach the reducer in no particular order. Which reducer is safe?",["The sum of the values","The first value","The values joined into a string in arrival order"],0,"Sum (like count, min and max) gives the same answer in any order. A reducer that depends on order gives different results from run to run."],
 {k:"out",code:R`from collections import Counter

docs = ["to be or not to be", "to do"]
without = sum(len(d.split()) for d in docs)
with_combiner = sum(len(Counter(d.split())) for d in docs)
total = Counter()
for d in docs:
    total.update(d.split())
print(without, with_combiner)
print(total["to"], total["be"])`,a:"8 6\n3 2",why:"Without a combiner every word is its own (word, 1) pair: 8 pairs. A combiner sums inside each mapper first, so each mapper sends one pair per distinct word: 4 + 2 = 6. The final counts are the same either way."},
 {k:"out",code:R`def part(key, r):
    return sum(ord(c) for c in key) % r

keys = ["a", "b", "c", "ab"]
print([part(k, 2) for k in keys])
print([part(k, 3) for k in keys])`,a:"[1, 0, 1, 1]\n[1, 2, 0, 0]",why:"The character codes are a = 97, b = 98, c = 99, so \"ab\" sums to 195. The remainder picks the reducer. The same key always lands on the same reducer, which is the whole point."},
 {k:"val",q:"This builds an inverted index the MapReduce way. What is <code>answer</code>?",code:R`docs = {1: "red fish", 2: "blue fish", 3: "red car"}
pairs = [(w, d) for d, text in sorted(docs.items()) for w in text.split()]
index = {}
for w, d in pairs:
    index.setdefault(w, []).append(d)
answer = index["fish"] + index["red"]`,a:["[1, 2, 1, 3]"],ev:"answer",why:"Map emits (word, document id); grouping by word collects the documents that contain it: fish → [1, 2], red → [1, 3]. Search engines were MapReduce's first big use."},
 {k:"pick",q:"This word count says every word appears once. Which line is wrong?",code:R`def mapper(line):
    for w in line.split():
        yield (w, 1)

def reducer(word, ones):
    return (word, len(set(ones)))`,o:["line 2","line 3","line 5","line 6"],a:3,why:"All the values are 1, so the set of them is {1} and its length is 1. The reducer should add them up: <code>sum(ones)</code> (or <code>len(ones)</code>)."}],
sum:`<p><b>MapReduce</b> processes more data than one machine can handle. <b>Map</b> runs on every input split in parallel and emits (key, value) pairs. The <b>shuffle</b> sends every pair with the same key to the same reducer, using a partition function such as <code>hash(key) % reducers</code>. <b>Reduce</b> combines all the values of one key. Computation moves to where the data is stored, and since inputs are immutable and tasks deterministic, a failed task is simply run again elsewhere.</p><p>Performance is mostly about the shuffle. A <b>combiner</b> pre-aggregates inside each mapper so far fewer pairs cross the network. <b>Skew</b>, one hot key with a huge share of the records, overloads a single reducer; split it with <b>salting</b> and combine the pieces afterwards. Reducers must not depend on the order of values. Spark, Flink and SQL engines on data lakes replaced hand-written MapReduce, but the same partition, shuffle and aggregate model explains how they behave.</p>`,
gl:[["input split","A chunk of the input processed by one map task."],["map","The phase that turns each input record into (key, value) pairs."],["shuffle","Moving pairs across the network so each key's values reach a single reducer."],["reduce","The phase that combines all the values for one key."],["partition function","Decides which reducer a key goes to, e.g. hash(key) % reducers."],["combiner","A mini-reduce run inside each mapper to shrink the shuffle."],["data skew","Some keys having far more records than others, so a few tasks do most of the work."],["salting","Splitting a hot key into several sub-keys so its records spread across reducers."]],
exr:"xe7",
vbest:{y:"cQP8WApzIQQ",t:"Lecture 1: Introduction",c:"MIT 6.824: Distributed Systems",m:"1:19:35"},
vmore:[["MapReduce: Simplified Data Processing on Large Clusters (the paper, from the course reading list)","https://pdos.csail.mit.edu/6.824/papers/mapreduce.pdf","the Google paper discussed in the lecture; short and very readable"],["Lab 1: MapReduce","https://pdos.csail.mit.edu/6.824/labs/lab-mr.html","build your own coordinator and workers, with crash tests"]]});

MORE({id:"dist.blockchain",
hook:{s:`<p>Five banks want one shared record of the transfers between them. None of them will let another bank run the database, because whoever runs it could quietly edit last month's entries. Each bank keeping its own copy doesn't help either: when the copies disagree, who's right?</p>`,
 q:`How can computers that don't trust each other keep one shared history that nobody can secretly rewrite, and what does that cost compared with a normal database?`,
 a:`how a blockchain works as a distributed system: hash-linked blocks that make tampering evident, proof of work (or stake) as consensus among untrusted nodes, the heaviest-chain rule and finality, and when a plain database is the better choice.`},
mcq:[["What does a hash chain achieve on its own, without any consensus?",["It shows that data was changed, but not which copy is right","It stops anyone from changing old blocks: they're read-only","It shows which of two different copies is the original one"],0,"Anyone can rebuild a chain with new hashes. The chain only shows that something changed; consensus (proof of work, proof of stake or a BFT protocol) decides which history everyone accepts."],
 ["Why does proof of work make rewriting history expensive?",["You have to redo the work of the changed block and all later ones","You need the secret keys of all the miners who added later blocks","You have to break into every computer that keeps a copy"],0,"Each block's puzzle depends on the previous block's hash. Rewriting block k means re-mining k and everything after it, and catching up with a network that has most of the computing power."],
 ["How does proof of stake differ from proof of work?",["Validators risk a deposit instead of spending computing power","Validators are chosen by a central authority, not by work","Validators solve harder puzzles, so fewer of them are needed"],0,"Both make attacking expensive. Proof of work spends electricity; in proof of stake, validators lock up a deposit and lose it if they cheat, which uses far less energy. No central authority picks them: the chance to add a block usually depends on the size of the deposit."],
 ["Why does an exchange wait for several blocks on top of a deposit before crediting it?",["A heavier chain can still replace the newest blocks","The amount can't be read until the next blocks are mined","The signatures are checked only after several blocks"],0,"Proof-of-work chains only have probabilistic finality: a fork with more work can still replace the newest blocks, and each extra block on top makes that less likely. Amounts are readable at once, and signatures are checked before a block is accepted."],
 {k:"out",code:R`import hashlib

def h(text):
    return hashlib.sha256(text.encode()).hexdigest()[:8]

a = h("Ann pays Bob 5")
b = h("Ann pays Bob 5")
c = h("Ann pays Bob 50")
print(a == b, a == c, len(a))`,a:"True False 8",why:"A hash function is deterministic: the same input always gives the same hash. A tiny change to the input gives a completely different hash. Here only the first 8 hex characters are kept."},
 {k:"out",code:R`import hashlib

def h(prev, data):
    return hashlib.sha256((prev + data).encode()).hexdigest()[:6]

chain, prev = [], ""
for d in ["genesis", "A pays B 5", "B pays C 2", "C pays A 1"]:
    chain.append((d, prev))           # (data, hash of the block before)
    prev = h(prev, d)
chain[1] = ("A pays B 500", chain[1][1])   # rewrite block 1
bad = [i for i in range(1, len(chain))
       if chain[i][1] != h(chain[i - 1][1], chain[i - 1][0])]
print(bad)`,a:"[2]",why:"Block 2 stores the hash of block 1 as it was. Rewriting block 1 changes that hash, so block 2's link no longer matches. To hide the change you'd have to fix block 2, which changes its hash and breaks block 3, and so on to the end."},
 {k:"val",q:"On average, how many hashes must a miner try to find one that starts with 4 hex zeros?",code:R`difficulty = 4                  # leading hex zeros required
p = (1 / 16) ** difficulty      # chance that one random hash qualifies
answer = round(1 / p)`,a:"65536",ev:"answer",why:"Each hex digit is 0 with probability 1/16, so four zeros happen once in 16⁴ = 65,536 tries on average. Every extra zero multiplies the work by 16: that's how the network tunes difficulty."},
 {k:"pick",q:"This check accepts a chain in which block 1 was rewritten and given a fresh, correct hash. What is it missing?",code:R`def valid(chain):
    for i in range(1, len(chain)):
        block, before = chain[i], chain[i - 1]
        if block["hash"] != h(block["prev"], block["data"]):
            return False
    return True`,o:["A check that <code>block[\"prev\"] == before[\"hash\"]</code>","A check that the hash is 64 characters long","A check that the data isn't empty"],a:0,why:"Each block's own hash is right, but nothing checks the links between blocks, so a rewritten block with a recomputed hash slips through. The link check is what chains the blocks together."}],
sum:`<p>A <b>blockchain</b> is a replicated, append-only log for participants who don't trust each other. Each block stores the <b>hash of the previous block</b>, so changing any old block changes its hash and breaks every link after it: tampering becomes evident. A <b>Merkle tree</b> summarises a block's transactions in one root hash, so one transaction can be proven with a few hashes.</p><p>Detecting tampering isn't enough; nodes must also agree on one history without a trusted leader. That's <b>Byzantine-fault-tolerant consensus</b>. <b>Proof of work</b> makes each block costly to produce (find a nonce whose hash starts with enough zeros), and nodes follow the chain with the most work, so rewriting history means out-computing everyone; finality is only probabilistic, hence waiting for confirmations. <b>Proof of stake</b> replaces burned computation with deposits that cheaters lose. The cost is low throughput, high latency and (for proof of work) energy, so when the writers can trust one operator, a normal database with an append-only audit table is far better.</p>`,
gl:[["hash function","Turns any input into a fixed-size fingerprint; a tiny input change gives a completely different hash."],["hash chain","A list where each item stores the hash of the one before it, so changes are evident."],["proof of work","Making each block costly to create by requiring a hash below a target (leading zeros)."],["nonce","The number a miner varies until the block's hash meets the target."],["proof of stake","Choosing block producers by locked-up deposits that are lost if they cheat."],["fork","Two competing blocks (or chains) built on the same parent."],["finality","The point after which a block can't be reversed; probabilistic in proof of work."],["Merkle tree","A tree of hashes whose root summarises many transactions; any one can be proven with a short path."]],
exr:"xe8",
vbest:{y:"bBC-nXj3Ng4",t:"But how does bitcoin actually work?",c:"3Blue1Brown",m:"25:16"},
vmore:[["But how does bitcoin actually work? (lesson page)","https://www.3blue1brown.com/lessons/bitcoin","the same lesson with its written companion"],["How secure is 256 bit security?","https://www.youtube.com/watch?v=S9JGmA5_unY","why guessing a SHA-256 input is hopeless, which proof of work relies on"]]});

MORE({id:"dist.gossip",
hook:{s:`<p>A cluster of 2,000 servers has one central health checker that pings every server each second. It's a bottleneck, and when it goes down nobody knows who's alive. Worse, one day it freezes for a few seconds during a garbage-collection pause, misses everyone's replies, and declares 300 healthy servers dead. The cluster starts moving their data around and grinds to a halt.</p>`,
 q:`How can every server learn who is alive, with no central checker, and without crying wolf every time something is briefly slow?`,
 a:`how gossip protocols spread membership and heartbeat counters through random peer exchanges in about log N rounds, and how heartbeat timeouts, phi accrual detectors and SWIM's indirect probes detect failures without false alarms.`},
mcq:[["Why does gossip reach all N nodes in about log N rounds?",["The number of nodes that know roughly doubles every round","The nodes are sorted, so each round can skip half of them","A coordinator tells half of the remaining nodes every round"],0,"If every node that knows tells one new node, the count goes 1, 2, 4, 8… so 2<sup>k</sup> ≥ N after k = log₂ N rounds. A bigger fanout makes it faster still. The peers are picked at random: there's no sorted list and no coordinator."],
 ["What does a phi accrual failure detector output?",["A level of suspicion that grows while a heartbeat is overdue","A verdict, dead or alive, after a fixed number of missed heartbeats","A count of the nodes that have reported this node as unreachable"],0,"Instead of one fixed timeout, it learns how jittery each node's heartbeats normally are. A gap that's normal for a busy node isn't treated as death. Cassandra uses it."],
 ["A system declares a node dead after one missed heartbeat. What goes wrong?",["A short pause or network hiccup makes a healthy node look dead","A crashed node stays in the member list for far too long","Each missed heartbeat makes all other nodes send theirs again"],0,"From outside, slow and dead look identical, so a garbage-collection pause causes a false alarm and a needless failover. Detectors trade speed for accuracy: wait longer, use a suspicion phase, or ask others to check first."],
 ["Which of these is <b>not</b> a property of gossip?",["Updates arrive instantly and in order","There is no central coordinator","It tolerates lost messages and crashed nodes"],0,"Gossip is eventually consistent: news takes several rounds to spread and can arrive in any order, which is why heartbeat counters (higher wins) are used."],
 {k:"out",code:R`def rounds_to_reach(n, fanout=1):
    knows, rounds = 1, 0
    while knows < n:
        knows = min(n, knows * (fanout + 1))
        rounds += 1
    return rounds

print(rounds_to_reach(2), rounds_to_reach(100), rounds_to_reach(1000))
print(rounds_to_reach(1000, fanout=3))`,a:"1 7 10\n5",why:"With fanout 1 the count doubles: 2⁷ = 128 ≥ 100 and 2¹⁰ = 1024 ≥ 1000. With fanout 3 each knower tells 3 more, so the count multiplies by 4: 4⁵ = 1024. Ten times more nodes only adds a few rounds."},
 {k:"out",code:R`mine = {"a": 10, "b": 4, "c": 7}
theirs = {"b": 6, "c": 7, "d": 1}
keys = sorted(set(mine) | set(theirs))
merged = {n: max(mine.get(n, 0), theirs.get(n, 0)) for n in keys}
print(merged)`,a:"{'a': 10, 'b': 6, 'c': 7, 'd': 1}",why:"Heartbeat counters only go up, so the higher number is always the newer news. Merging takes the maximum per node and learns about nodes it hadn't heard of (d)."},
 {k:"val",q:"Which nodes are suspected?",code:R`last_change = {"a": 98, "b": 70, "c": 79, "d": 99}   # when each counter last went up
now, timeout = 100, 20
answer = [n for n in sorted(last_change) if now - last_change[n] > timeout]`,a:["['b', 'c']"],ev:"answer",why:"b hasn't changed for 30 time units and c for 21, both more than 20. a and d were heard from recently. Note the time is measured on this node's own clock: when the counter last went up here."},
 {k:"pick",q:"Nodes' clocks differ, and healthy nodes keep being flagged as dead. Which line is wrong?",code:R`def merge(mine, theirs, now):
    out = dict(mine)
    for node, (hb, t) in theirs.items():
        if node not in out or hb > out[node][0]:
            out[node] = (hb, t)
    return out`,o:["line 3","line 4","line 5","line 6"],a:2,why:"<code>t</code> is a time from the other node's clock. A node should record when <b>it</b> saw the counter go up (<code>now</code>, its own clock); then timeouts never compare two machines' clocks."}],
sum:`<p><b>Gossip</b> (epidemic) protocols spread information without a coordinator: every round, each node picks a few random peers and exchanges state, such as a membership list with <b>heartbeat counters</b>. The number of nodes that know roughly multiplies each round, so news reaches N nodes in about <b>log N</b> rounds, and lost messages or crashed nodes barely matter. The price is eventual consistency: updates take a while and arrive in any order, so merging keeps the <b>highest counter</b> per node.</p><p><b>Failure detection</b> rides on top. Each node bumps its own counter; if a node's counter hasn't gone up for a while, as measured on the observer's own clock, it becomes suspect. A single fixed timeout causes false alarms during pauses and network hiccups, so real systems use <b>phi accrual</b> detectors that adapt to each node's normal jitter (Cassandra), or <b>SWIM</b>, which asks a few other nodes to ping a silent node indirectly before suspecting it, then waits through a suspicion period before declaring it dead (Consul, memberlist). Anti-entropy is the same idea applied to data.</p>`,
gl:[["gossip protocol","Nodes periodically exchange state with random peers, so information spreads like a rumour."],["fanout","How many peers each node contacts per round."],["heartbeat counter","A number each node increases regularly; if it stops rising, the node may have failed."],["failure detector","The component that decides when a node is suspected or declared dead."],["false positive","Declaring a healthy but slow node dead."],["phi accrual detector","Outputs a suspicion level based on how overdue a heartbeat is compared with that node's usual gaps."],["SWIM","A membership protocol that uses indirect probes through other nodes before suspecting a node."],["anti-entropy","Background gossip that compares replicas and repairs differences."]],
exr:"xe9",
vbest:{y:"vEk3VDC0J7k",t:"DS201.10 Gossip | Foundations of Apache Cassandra",c:"DataStax Developers",m:"8:45"},
vmore:[["Internode communications (gossip)","https://docs.datastax.com/en/cassandra-oss/3.x/cassandra/architecture/archGossipAbout.html","what Cassandra nodes gossip every second, and how new nodes join through seeds"],["Failure detection and recovery","https://docs.datastax.com/en/cassandra-oss/3.x/cassandra/architecture/archDataDistributeFailDetect.html","the phi accrual detector and its threshold, in practice"]]});
}
