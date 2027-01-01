// Distributed-systems lessons, made easier to learn: objectives (obj), the idea in plain words with
// a concrete scenario (lead), the simplest case traced step by step (ex0), common mistakes (pit),
// check-yourself questions (chk), and extra interview questions (q).
{
const tr = (head, rows) => `<table class="trace"><tr>${head.map(h => `<th>${h}</th>`).join("")}</tr>${rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join("")}</tr>`).join("")}</table>`;

MORE({id:"dist.intro",
obj:["Name the failures a distributed system must survive: crashes, lost or slow messages, partitions, bad clocks","Explain why a timeout can't tell a dead server from a slow one","Make a retried request safe with an idempotency key"],
lead:`<p>A distributed system is several computers that talk over a network and have to act like one. On one machine a function call either returns or throws. Across a network there is a third outcome: <b>you hear nothing</b>. The request may have been lost, the server may have crashed before or after doing the work, or the reply may still be on its way.</p>
<p>Picture paying for a coffee with your phone. The app sends "charge 3 euros" and the screen spins. Did the charge go through? If the app retries blindly you might pay twice. Almost every idea in this chapter (timeouts, retries, idempotency keys, quorums, consensus) is a way of acting sensibly when you can't know what happened on the other side.</p>`,
ex0:[{t:"A retry made safe with an idempotency key",h:`<p>The client sends the same key with every retry; the server remembers keys it has already done.</p>${tr(["Request","Key","Server sees the key before?","Effect"],[["charge 3","k1","no","balance 10 → 7, remember k1"],["(reply lost, client retries) charge 3","k1","yes","return the saved result, balance stays 7"],["charge 2","k2","no","balance 7 → 5"]])}`,code:R`done = {}          # key -> saved result
balance = 10

def charge(key, amount):
    global balance
    if key in done:                 # a retry: don't charge again
        return done[key]
    balance -= amount
    done[key] = balance
    return balance

print(charge("k1", 3))   # 7
print(charge("k1", 3))   # 7  (the retry is harmless)
print(charge("k2", 2))   # 5`,run:true}],
pit:["Treating a timeout as \"it failed\". It might have succeeded: retries must be idempotent.","Assuming the network is reliable, fast and in order. Messages get lost, delayed, duplicated and reordered.","Retrying everyone at the same moment after an outage (a thundering herd). Add exponential backoff with jitter."],
chk:[{k:"pick",q:"A request to another service times out. What do you know?",o:["The work wasn't done, so it's safe to send it again","The work was done, and only the reply got lost","The work may have been done, but you can't be sure"],a:2,why:"A timeout only says no reply arrived in time; the work may or may not have happened. That's why a retry has to be idempotent."},
{k:"pick",q:"Which operation is naturally idempotent?",o:["<code>balance -= 5</code>","<code>set status = 'shipped'</code>","<code>append a row to the log</code>"],a:1,why:"Setting a value to the same thing twice has the same effect as once; subtracting or appending twice doesn't."}],
q:[{q:"What is an idempotency key and where do you store it?",a:R`<p>It's an ID that the client makes up once per action, for example a UUID for "pay this basket". It sends the same ID with every retry, usually in the HTTP header <code>Idempotency-Key</code>. So the server can tell a retry from a second order.</p><p>I store it in the database of the service that does the work: the key, a hash of the request, and the answer. Best in the same transaction as the work. Otherwise, a crash in between leaves a payment without its key, and the retry pays again.</p><p>If a key comes again, I only send the stored answer. If two equal requests arrive at the same moment, a unique constraint lets in only one. If a known key comes with a different request, I refuse it, for example with a 422. That's a mistake in the client. After a day or so, I delete old keys.</p>`}]});

MORE({id:"dist.consistency",
obj:["Describe linearizable, sequential, causal and eventual consistency in plain words","Spot a stale read or a broken read-your-writes in a trace","Choose the weakest model a feature can live with"],
lead:`<p>When data is copied to several servers, a read might hit a copy that hasn't heard about the latest write. A <b>consistency model</b> is the promise about what reads may return. The strongest, <b>linearizability</b>, says the system behaves like a single copy: once a write finishes, every later read sees it.</p>
<p>Weaker models are cheaper and survive network problems better. Think of a social feed: if you post a comment and refresh, you must see it (<b>read your writes</b>), but it's fine if a friend in another country sees it a second later (<b>eventual consistency</b>). A reply must never appear before the comment it answers (<b>causal consistency</b>).</p>`,
ex0:[{t:"Checking read-your-writes in a trace",h:`<p>Walk the events, remembering the latest version each user wrote; a read of an older version by the same user breaks the promise.</p>${tr(["Event","Last version Ann wrote","OK?"],[["Ann writes v1","1","yes"],["Ann reads v1","1","yes"],["Ann writes v2","2","yes"],["Ann reads v1","2","no: she can't see her own write"]])}`,code:R`def read_your_writes(events):
    wrote = {}                      # user -> latest version they wrote
    bad = []
    for i, (user, op, version) in enumerate(events):
        if op == "w":
            wrote[user] = version
        elif version < wrote.get(user, 0):
            bad.append(i)
    return bad

ev = [("ann", "w", 1), ("ann", "r", 1), ("ann", "w", 2), ("ann", "r", 1), ("bob", "r", 1)]
print(read_your_writes(ev))   # [3]  (Bob reading v1 is fine: he wrote nothing)`,run:true}],
pit:["Saying \"consistency\" without saying which model: the C in ACID and the C in CAP mean different things.","Assuming eventual consistency means \"a few milliseconds\". There's no upper bound on how stale a read can be.","Mixing up linearizability (one object, real-time order) and serializability (transactions over many objects)."],
chk:[{k:"pick",q:"You post a comment, refresh, and it's gone; a second later it appears. Which guarantee was broken?",o:["Linearizability across regions","Read your writes","Durability"],a:1,why:"Your own write wasn't visible to your own next read."},
{k:"pick",q:"Which model guarantees a reply never appears before the message it answers?",o:["Eventual","Causal","Read your writes"],a:1,why:"Causal consistency keeps cause-before-effect order for everyone."}],
q:[{q:"Ana takes her boss off the list of people who may see her photos. Then she uploads a photo, and the boss sees it. How can that happen?",a:"<p>The two changes travelled separately, and the second one was faster. The list and the photos are in different stores, and each has several copies. The boss's request reached a copy that already had the new photo. But the permission was checked at a copy that still had the old list.</p><p>What's missing is <b>causal consistency</b>. The photo came after the change of the list, so nobody may see it together with the older list.</p><p>My repair: when Ana uploads the photo, I ask the leader which version her list has now, say 8, and store this number with the photo. Whoever checks the permission needs a list of at least version 8. If the nearest copy is still at 7, it waits a moment or asks the leader. That costs little, because most of the time the copies caught up long ago.</p>",f:[["Why don't you check every permission at the leader?","That would be right too. But then every look at a photo needs a trip to the leader, perhaps on another continent. And if the leader can't be reached, nobody sees any photos. With the stored number, only the few looks right after a change go the long way."],["Does your repair also hide her older photos from the boss at once?","No. They carry the number of an older list, so a copy with the old list may still answer for them. That lasts only until the change arrives there. If that's too long for me, I limit the age: a copy that hasn't heard from the leader for 10 seconds mustn't answer."]]},
{q:"Why is linearizability expensive in a multi-region system?",a:"Every write (and strongly consistent read) needs agreement from a majority of replicas, so it pays at least one cross-region round trip, and during a partition the minority side has to stop answering. That's the latency and availability cost CAP and PACELC describe."}]});

MORE({id:"dist.quorum",
obj:["Use the rule R + W > N to get reads that overlap the latest write","Work out how many failures a quorum setting tolerates for reads and writes","Explain sloppy quorums, hinted handoff and read repair"],
lead:`<p>With N copies of the data, you don't have to wait for all of them. Wait for <b>W</b> copies to confirm a write and ask <b>R</b> copies on a read. If <b>R + W > N</b>, the read set and the write set must share at least one server, so at least one answer is the latest version: pick the answer with the highest version number.</p>
<p>It's like a class of 5 where any 3 people heard the announcement. Ask any 3 people and at least one of them was there. The dial lets you trade: W = N makes writes slow but reads cheap; W = 1 makes writes fast but needs R = N for the overlap.</p>`,
ex0:[{t:"Why R + W > N guarantees an overlap",h:`<p>N = 3 replicas, W = 2, R = 2. The write lands on A and B; C is behind.</p>${tr(["Read asks","Versions seen","Highest","Latest?"],[["A, B","2, 2","2","yes"],["A, C","2, 1","2","yes"],["B, C","2, 1","2","yes"]])}<p>Every pair contains A or B, so the read always sees version 2.</p>`,code:R`from itertools import combinations

versions = {"A": 2, "B": 2, "C": 1}     # the write reached A and B (W = 2)
R = 2
for group in combinations(versions, R):
    best = max(versions[s] for s in group)
    print(group, "->", best)
# every read of 2 replicas returns version 2`,run:true}],
pit:["Forgetting that R + W > N alone isn't linearizable: concurrent writes and sloppy quorums can still return stale data.","Counting failures wrong: writes survive N − W failures, reads survive N − R.","Picking the newest value by wall-clock time instead of a version number."],
chk:[{k:"val",q:"N = 5, W = 4. How many replicas can be down and writes still succeed?",a:"1",why:"Writes need 4 of 5, so N − W = 1 can fail."},
{k:"val",q:"N = 5, W = 3. What is the smallest R that makes every read overlap the latest write?",a:"3",why:"R + W must be greater than 5, so R ≥ 3."}],
q:[{q:"What are read repair and hinted handoff?",a:R`<p>They are two ways to help a server that has missed a write, and they start at different moments.</p>
<p><b>Hinted handoff</b> starts with a write that can't reach one of its servers. Another server takes it, with a note: "this belongs to B". When B is back, it gets the write, and the note is thrown away. So a short failure heals by itself.</p>
<p><b>Read repair</b> starts with a read that gets different answers. The coordinator returns the newest one and writes it back to the server that was behind. So what is read often is soon right everywhere.</p>
<p>Both leave gaps. Notes are thrown away after a while or get lost, and what nobody reads is never repaired. So the servers also compare their copies in the background (anti-entropy). With Merkle trees, they find the differences without sending all the data.</p>`},
{q:"Why might you choose N = 3, W = 1, R = 1?",a:"For speed and availability when stale reads are acceptable, such as view counters or caches. There's no overlap guarantee (1 + 1 is not > 3), so reads can be stale until anti-entropy catches the replicas up."}]});

MORE({id:"dist.consensus",
obj:["Say what consensus solves: getting a group to agree on one value or one log even when some members fail","Walk through Raft: terms, elections, log replication and the commit rule","Explain why a majority (quorum) makes two leaders impossible in one term"],
lead:`<p>Consensus means a group of servers agreeing on a value (or a sequence of values, a log) so that once it's decided, it never changes, even if some servers crash. It's what makes a replicated database act like one machine.</p>
<p><b>Raft</b> makes this understandable. Time is split into <b>terms</b>. In each term at most one leader is elected by a <b>majority vote</b>. The leader appends client commands to its log and copies them to followers; an entry is <b>committed</b> once a majority has stored it. Two majorities of the same cluster always overlap, so two leaders can't win the same term and a committed entry is never lost.</p>`,
ex0:[{t:"Counting votes in a Raft election",h:`<p>Five servers. Candidate C is in term 4 and votes for itself.</p>${tr(["Voter","Voted already this term?","Grants?","Votes so far"],[["C (itself)","-","yes","1"],["A","no","yes","2"],["B","yes, for D","no","2"],["E","no","yes","3 → majority of 5, C leads"]])}`,code:R`def wins(cluster_size, votes):
    return votes > cluster_size // 2    # a strict majority

votes = 1                               # the candidate votes for itself
for voter, already_voted in [("A", False), ("B", True), ("E", False)]:
    if not already_voted:
        votes += 1
print(votes, wins(5, votes))   # 3 True`,run:true}],
pit:["Thinking consensus is about speed. It's about safety; it adds round trips to every write.","Using an even cluster size: 4 nodes tolerate 1 failure, the same as 3, but need more votes.","Counting an entry as committed when the leader has it. It needs a majority (and in Raft, an entry from the leader's own term)."],
chk:[{k:"val",q:"How many server failures can a 5-node Raft cluster survive and keep working?",a:"2",why:"It needs 3 of 5 for a majority, so 2 can fail."},
{k:"pick",q:"Why can't two leaders be elected in the same term?",o:["Each term has a fixed length, and all the clocks are in sync","Each server votes once per term, and two majorities overlap","Each new leader has to wait until the old one has stepped down"],a:1,why:"A server that voted for one candidate can't vote for another in that term, and any two majorities share a server."}],
q:[{q:"What is a split vote in Raft and how is it resolved?",a:"Two or more candidates start elections at once and none gets a majority. Each server waits a randomised election timeout (for example 150–300 ms) before trying again, so one candidate usually starts first and wins the next term."}]});

MORE({id:"dist.clocks",
obj:["Explain why wall clocks on different machines disagree and can jump backwards","Order events with Lamport timestamps","Tell \"happened before\" from \"concurrent\" with vector clocks"],
lead:`<p>Every computer has its own clock and they drift apart by milliseconds or more; time sync (NTP) can even move a clock backwards. So "the write with the later timestamp wins" can throw away the write that really happened last.</p>
<p>Logical clocks avoid wall time. A <b>Lamport clock</b> is a counter: increment it on every event, send it with every message, and on receiving set yours to <code>max(mine, received) + 1</code>. If A caused B, A's number is smaller. A <b>vector clock</b> keeps one counter per node, so it can also tell when two events were <b>concurrent</b> (neither caused the other), which is exactly when you have a conflict to resolve.</p>`,
ex0:[{t:"Lamport timestamps across two processes",h:`${tr(["Event","Process","Rule","Clock"],[["local work","P1","0 + 1","P1 = 1"],["send m (carries 2)","P1","1 + 1","P1 = 2"],["local work","P2","0 + 1","P2 = 1"],["receive m","P2","max(1, 2) + 1","P2 = 3"]])}<p>The receive (3) is after the send (2), as cause-before-effect requires.</p>`,code:R`p1 = p2 = 0
p1 += 1            # P1 local event       -> 1
p1 += 1            # P1 sends m with 2    -> 2
msg = p1
p2 += 1            # P2 local event       -> 1
p2 = max(p2, msg) + 1   # P2 receives m   -> 3
print(p1, p2)      # 2 3`,run:true}],
pit:["Using wall-clock timestamps for last-write-wins and silently losing writes.","Reading \"Lamport(a) < Lamport(b)\" as \"a happened before b\". It only works the other way round.","Letting vector clocks grow forever as nodes come and go; they need pruning."],
chk:[{k:"val",q:"P2's Lamport clock is 4. It receives a message stamped 9. What is P2's clock after the receive?",a:"10",why:"max(4, 9) + 1 = 10."},
{k:"pick",q:"Vector clocks [2, 0] and [1, 1]: how are the events related?",o:["The first happened before the second","The second happened before the first","They're concurrent"],a:2,why:"Neither vector is ≤ the other in every position."}],
q:[{q:"What is a hybrid logical clock?",a:"A timestamp that is a physical time plus a small logical counter. It stays close to wall time (so it's readable and useful for snapshots) but never goes backwards and still respects cause and effect like a Lamport clock. CockroachDB and others use it."},
{q:"You back up 20 database shards, each with everything up to 12:00. A payment is in the backup, but its order is missing. How can that be, and how do you prevent it?",a:R`<p>The shards' clocks don't agree, so "up to 12:00" is a different moment on each. Say the order reaches shard A 10 ms after noon, and A's clock is right: just too late for the backup. Ten milliseconds later, the payment reaches shard B, whose clock is 50 ms slow. It gets the time 11:59:59.970 and is in. So the backup has the effect without its cause.</p>
<p>The cure: let the time travel along. Every message carries the newest time that its sender has seen. If B's clock is behind that, B takes over this time and raises a small counter. That's a hybrid logical clock. Now a payment never gets an earlier time than its order, and a backup with the payment has the order too.</p>
<p>This doesn't help where the time isn't passed on, for example when somebody types the order number into another program.</p>`,f:[["When the backup begins, the clock of one shard shows only 11:59:58. What does this shard have to do?","It can't just copy what it has. It would go on giving new writes a time before 12:00, and those would be missing. So it waits until its clock has passed noon, or sets its hybrid clock to 12:00 at once. Writes that already have an earlier time are finished first."],["Why don't you stop all writes for a moment instead?","That works, and for a small shop it's the simplest way. But the pause lasts until the slowest of the 20 shards is ready, and in that time nobody can order anything. With times that travel along, the shop stays open."]]}]});

MORE({id:"dist.2pc",
obj:["Run two-phase commit: prepare, vote, then commit or abort","Explain why 2PC blocks when the coordinator dies after prepare","Design a saga with compensating steps and decide orchestration vs choreography"],
lead:`<p>When one business action touches several databases or services, you want all of them to do it or none. <b>Two-phase commit (2PC)</b> uses a coordinator. Phase 1: it asks every participant "can you commit?" and each one makes the change durable but doesn't finish it, then votes yes or no. Phase 2: if everyone said yes, it tells them to commit; otherwise to abort.</p>
<p>The weak spot: a participant that voted yes must wait for the decision, holding its locks, if the coordinator crashes. Microservices therefore usually use a <b>saga</b>: a chain of local transactions where each step has a <b>compensation</b> (refund the payment, release the seat) that undoes it if a later step fails.</p>`,
ex0:[{t:"A saga that fails at step 3",h:`${tr(["Step","Action","Result","Undo log"],[["1","reserve stock","ok","[release stock]"],["2","charge card","ok","[release stock, refund]"],["3","book courier","fails","run undo in reverse: refund, then release stock"]])}`,code:R`def saga(steps):
    undo = []
    for name, ok, compensation in steps:
        if not ok:
            return "failed at " + name + "; undo: " + ", ".join(reversed(undo))
        undo.append(compensation)
    return "done"

print(saga([("stock", True, "release stock"), ("charge", True, "refund"), ("courier", False, "cancel courier")]))
# failed at courier; undo: refund, release stock`,run:true}],
pit:["Forgetting that compensations must also be idempotent and retryable: they can fail too.","Thinking a saga is isolated. Other requests can see the half-finished state between steps.","Using 2PC across services owned by different teams: one slow participant blocks everyone."],
chk:[{k:"pick",q:"In 2PC, one participant votes no. What does the coordinator tell the others?",o:["Commit anyway","Abort","Retry phase 1"],a:1,why:"Commit needs every vote to be yes; a single no means abort for all."},
{k:"pick",q:"A saga ran steps A, B, C and step D fails. In which order do compensations run?",o:["A, B, C","C, B, A","Only C"],a:1,why:"Undo in reverse, like unwinding a stack."}],
q:[{q:"What is the outbox pattern and how does it help a saga?",a:R`<p>The outbox makes sure that a change and the message about it belong together. In a saga, one step often starts the next with a message. If a service saves order 17 and crashes before it sends its message, the order is there, but the payment never starts.</p><p>So it writes both into its own database in <b>one</b> transaction: the order, and a row in the table <code>outbox</code>, "order 17 created". A small program, the relay, reads this table or the database's log and passes the messages on to the broker. If the broker is down, it tries again later.</p><p>Sending the message inside the transaction wouldn't help. The broker isn't part of it, so the message could be out, and then the commit fails.</p><p>But after a crash, the relay may send a message twice. So each has an ID, and the receivers skip the ones they know.</p>`},
{q:"Why is 2PC called a blocking protocol?",a:"After a participant votes yes it can neither commit nor abort on its own: it must wait for the coordinator's decision. If the coordinator crashes at that moment, the participant holds its locks until the coordinator recovers. Three-phase commit and consensus-based commit (such as Spanner's Paxos groups) reduce this."}]});

MORE({id:"dist.mapreduce",
obj:["Split a big batch job into map, shuffle and reduce","Choose a partition function so each key goes to exactly one reducer","Spot data skew and fix it with combiners or salting"],
lead:`<p>MapReduce is a recipe for processing more data than fits on one machine. <b>Map</b> runs on each chunk of input in parallel and emits <code>(key, value)</code> pairs. The <b>shuffle</b> sends every pair with the same key to the same reducer (usually <code>hash(key) % reducers</code>). <b>Reduce</b> combines all the values for one key.</p>
<p>Counting words in a library: each helper counts the words on their own shelf (map), then all the counts for "cat" go to one person, all the counts for "dog" to another (shuffle), and each person adds up their pile (reduce). Spark and Flink are the modern versions of the same idea.</p>`,
ex0:[{t:"Word count, step by step",h:`${tr(["Stage","Output"],[["map(\"a b a\")","(a,1) (b,1) (a,1)"],["map(\"b c\")","(b,1) (c,1)"],["shuffle by key","a: [1,1] · b: [1,1] · c: [1]"],["reduce (sum)","a 2 · b 2 · c 1"]])}`,code:R`from collections import defaultdict

docs = ["a b a", "b c"]
pairs = [(w, 1) for d in docs for w in d.split()]       # map
groups = defaultdict(list)
for k, v in pairs:                                       # shuffle
    groups[k].append(v)
print({k: sum(vs) for k, vs in sorted(groups.items())})  # reduce
# {'a': 2, 'b': 2, 'c': 1}`,run:true}],
pit:["Making reduce depend on value order: values for a key arrive in no particular order.","Ignoring skew: one huge key makes one reducer run for hours while the rest sit idle.","Emitting one pair per word without a combiner, so the shuffle moves far more data than needed."],
chk:[{k:"pick",q:"Why must every pair with the same key go to the same reducer?",o:["So that each reducer gets an equal share","So that one reducer sees all the values for that key","So that the values keep the order of the input"],a:1,why:"Reduce needs the complete list of values for a key to produce the right total. The shares aren't equal (a hot key overloads its reducer), and the values arrive in no particular order."},
{k:"pick",q:"What does a combiner do?",o:["Merges the outputs of all the reducers into one result","Runs a small reduce inside each mapper, before the shuffle","Decides which reducer each key is sent to"],a:1,why:"For sums and counts, adding up locally first shrinks what goes over the network. Choosing the reducer for a key is the job of the partition function."}],
q:[{q:"Why is Spark usually faster than classic Hadoop MapReduce?",a:"Hadoop writes every stage's output to disk and rereads it; Spark keeps intermediate data in memory when it can, plans the whole job as a graph of stages (so it can pipeline maps together) and reuses cached datasets across iterations, which matters for machine learning and interactive queries."},
{q:"What happens if a mapper machine dies halfway through a MapReduce job?",a:"The coordinator notices missing heartbeats and reruns that mapper's input split on another machine. This works because map tasks are deterministic and their input lives in the replicated file system. The map tasks that the dead machine had already finished run again too, because their output was on its own disk. Reducers that haven't fetched it yet take the new copy."}]});

MORE({id:"dist.blockchain",
obj:["Describe a blockchain as a replicated, append-only log where each block holds the hash of the previous one","Explain how proof of work makes rewriting history expensive","Decide when a normal database is the better choice"],
lead:`<p>A blockchain is a list of blocks where each block stores the <b>hash of the block before it</b>. Change any old block and its hash changes, which breaks the link in the next block, and the next, all the way to the end. That makes tampering obvious.</p>
<p>In a public chain nobody is trusted, so the network has to agree on the next block without a leader. <b>Proof of work</b> makes adding a block costly (find a number whose hash starts with several zeros); the chain with the most work in it wins (usually the longest one). It's a consensus protocol that tolerates liars, paid for with huge amounts of energy and very slow writes.</p>`,
ex0:[{t:"A tampered chain is easy to detect",h:`${tr(["Block","Data","prev hash stored","Matches hash of previous block?"],[["0","genesis","-","-"],["1","Ann pays Bob 5","h(block 0)","yes"],["2","Bob pays Cy 2","h(block 1)","yes"],["(change block 1 to \"pays 50\")","","h(old block 1)","no: block 2's link breaks"]])}`,code:R`import hashlib

def h(text):
    return hashlib.sha256(text.encode()).hexdigest()[:8]

chain = [("genesis", "")]
for data in ["Ann pays Bob 5", "Bob pays Cy 2"]:
    prev_data, prev_link = chain[-1]
    chain.append((data, h(prev_data + prev_link)))

def valid(chain):
    return all(chain[i][1] == h(chain[i - 1][0] + chain[i - 1][1]) for i in range(1, len(chain)))

print(valid(chain))                       # True
chain[1] = ("Ann pays Bob 50", chain[1][1])
print(valid(chain))                       # False`,run:true}],
pit:["Using a blockchain when all writers trust one operator: a signed, append-only database table does the job faster.","Thinking a hash chain stops tampering. It only detects it; consensus decides which copy is right.","Ignoring finality: a block can still be replaced by a longer chain for a while."],
chk:[{k:"pick",q:"Why does changing an old block invalidate the rest of the chain?",o:["All the blocks are encrypted with one shared key","Each block stores the hash of the block before it","Each block stores a copy of all earlier blocks"],a:1,why:"A changed block has a new hash, so the hash stored in the next block no longer matches. Repairing that link changes the next block's hash too, and so on to the end of the chain."},
{k:"pick",q:"Which situation suits a normal database better than a blockchain?",o:["One company records its own orders","Strangers who don't trust each other share a ledger","Nobody may be able to censor transactions"],a:0,why:"With one trusted operator, you don't need costly trustless consensus."}],
q:[{q:"What is proof of stake and how does it differ from proof of work?",a:"Validators lock up (stake) coins and are chosen to propose and vote on blocks in proportion to their stake; misbehaving costs them the stake (slashing). It replaces burning electricity with putting money at risk, so it uses far less energy and gives faster finality, but rich participants get more influence."},
{q:"An insurance contract runs as a program on a blockchain. It should pay if it rains too little. Why can't the program just ask a weather website?",a:"<p>Because every node runs the program itself, and all of them must get the same result. That's how they agree without a boss. If they asked the website, one would get 3 mm, the next one 4 mm a minute later, and a third one an error. And somebody who checks the chain next year has to get today's result again.</p><p>So the program may only use what's in the chain. Somebody has to write the rain into it, as a signed entry. That's called an <b>oracle</b>.</p><p>The price: now the insurance is only as honest as its oracle. If the oracle lies, the chain keeps the lie for ever. So I ask several oracles and take the middle value, and they lose a deposit if they cheat. And if everybody trusts one weather service anyway, I ask whether we need a blockchain at all.</p>",f:[["Five oracles report 3, 4, 4, 5 and 900 mm. Which number does the program take?","The one in the middle, the median: 4. The average would be about 183, because a single lie can move it as far as it likes. To push the median beyond all the honest numbers, three of the five have to lie together."],["The program needs a random number for a lottery. Can it roll a dice?","No, each node would roll something else. A number from the newest block isn't safe either, because whoever builds the block can influence it. One way: each player first sends only the hash of a long secret number, and later the number itself. All the numbers together decide, and whoever doesn't show theirs loses a deposit."]]}]});

MORE({id:"dist.gossip",
obj:["Explain how gossip spreads information to N nodes in about log N rounds","Detect failures with heartbeats and suspicion timeouts","Describe how SWIM's indirect probes cut false alarms"],
lead:`<p>In gossip, every node periodically picks a few random peers and tells them what it knows: who's in the cluster, their latest heartbeat counters, maybe some data. News spreads like a rumour in a school: the number of people who know roughly doubles each round, so 10,000 nodes need only about 25 rounds, or about 11 if everyone tells three others.</p>
<p>Failure detection rides on top. Each node bumps its own heartbeat counter; if a node's counter hasn't gone up for a while, peers <b>suspect</b> it, and after a longer timeout declare it dead. Cassandra, Consul and Amazon's original Dynamo use gossip, because then no central server can fail.</p>`,
ex0:[{t:"Rumour spreading: how many nodes know after each round",h:`<p>16 nodes; each node that knows tells one random node per round (ignoring repeats, the count doubles).</p>${tr(["Round","Nodes that know"],[["0","1"],["1","2"],["2","4"],["3","8"],["4","16 = everyone (log₂16 = 4)"]])}`,code:R`import math

def rounds_to_reach(n, fanout=1):
    knows, rounds = 1, 0
    while knows < n:
        knows = min(n, knows * (fanout + 1))   # every knower tells fanout new nodes
        rounds += 1
    return rounds

print(rounds_to_reach(16))         # 4
print(rounds_to_reach(10000))      # 14
print(math.ceil(math.log2(10000))) # 14`,run:true}],
pit:["Declaring a node dead on one missed heartbeat: a GC pause or a busy network looks the same.","Gossiping the whole state every round to every node: messages grow with cluster size.","Expecting gossip to be instant or ordered. It's eventually consistent by design."],
chk:[{k:"val",q:"With perfect doubling, how many rounds until 64 nodes all know a rumour that starts at 1 node?",a:"6",why:"2⁶ = 64."},
{k:"pick",q:"In SWIM, A can't reach B. What does A do before suspecting B?",o:["Waits for two more heartbeats from B","Asks a few other nodes to ping B for it","Asks every other node to vote on B"],a:1,why:"If one of them reaches B, then B is alive and only the link between A and B has a problem."}],
q:[{q:"How does a node join a gossip cluster?",a:"It's configured with a few seed nodes, contacts one, and receives the current membership list. It then starts gossiping its own heartbeat, and within a few rounds every node knows about it."}]});
}
