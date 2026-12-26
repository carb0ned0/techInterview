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
chk:[{k:"pick",q:"A request to another service times out. What do you know?",o:["It failed","It succeeded","You don't know: it may have done the work"],a:2,why:"A timeout only says no reply arrived in time; the work may or may not have happened."},
{k:"pick",q:"Which operation is naturally idempotent?",o:["<code>balance -= 5</code>","<code>set status = 'shipped'</code>","<code>append a row to the log</code>"],a:1,why:"Setting a value to the same thing twice has the same effect as once; subtracting or appending twice doesn't."}],
q:[{q:"What is an idempotency key and where do you store it?",a:"A unique id the client generates per logical operation (for example a UUID per checkout) and sends with every retry. The server stores key → result in a table with a unique constraint, ideally in the same transaction as the work, and returns the stored result on a repeat. Keys expire after a while (say 24 hours)."}]});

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
q:[{q:"How can you give users read-your-writes on top of eventually consistent replicas?",a:"Route a user's reads to the leader for a short time after they write; or remember the version (or timestamp) of their last write in the session and only read from a replica that has caught up to it; or read from the replica they wrote to (sticky sessions)."},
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
chk:[{k:"val",q:"N = 5, W = 3. What is the smallest R that makes every read overlap the latest write?",a:"3",why:"R + W must be greater than 5, so R ≥ 3."},
{k:"val",q:"N = 5, W = 4. How many replicas can be down and writes still succeed?",a:"1",why:"Writes need 4 of 5, so N − W = 1 can fail."}],
q:[{q:"What are read repair and hinted handoff?",a:"Read repair: when a quorum read sees an older version on some replica, the coordinator writes the newest value back to it. Hinted handoff: when a home replica is down, another node accepts the write with a hint saying who it belongs to and forwards it when the home replica returns."},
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
{k:"pick",q:"Why can't two leaders be elected in the same term?",o:["Clocks are synchronised","Each server votes once per term and two majorities must overlap","The old leader always steps down first"],a:1,why:"A server that voted for one candidate can't vote for another in that term, and any two majorities share a server."}],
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
{q:"Two replicas accepted different writes to the same key and their vector clocks are concurrent. What can the system do?",a:"Keep both versions (siblings) and let the application or the next reader merge them, as Dynamo-style stores do; or merge automatically with a CRDT (for example a set union or a counter); or fall back to last-write-wins and accept losing one."}]});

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
q:[{q:"What is the outbox pattern and how does it help a saga?",a:"Write the business change and an \"event to publish\" row in the same local transaction (the outbox table). A separate relay reads the outbox and publishes to the message broker, retrying until it succeeds. This avoids the dual-write problem where the database commits but the message is lost (or the other way round)."},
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
chk:[{k:"pick",q:"Why must every pair with the same key go to the same reducer?",o:["To balance the load","So one reducer sees all the values for that key","To keep the input order"],a:1,why:"Reduce needs the complete list of values for a key to produce the right total."},
{k:"pick",q:"What does a combiner do?",o:["Joins two datasets","Pre-aggregates on the mapper so less data is shuffled","Sorts the output"],a:1,why:"For sums and counts, adding up locally first shrinks what goes over the network."}],
q:[{q:"Why is Spark usually faster than classic Hadoop MapReduce?",a:"Hadoop writes every stage's output to disk and rereads it; Spark keeps intermediate data in memory when it can, plans the whole job as a graph of stages (so it can pipeline maps together) and reuses cached datasets across iterations, which matters for machine learning and interactive queries."},
{q:"What happens if a mapper machine dies halfway through a MapReduce job?",a:"The master notices missing heartbeats and reruns that mapper's input split on another machine. This works because map tasks are deterministic and their input lives in the replicated file system; reducers that already read the old output simply use the new copy."}]});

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
chk:[{k:"pick",q:"Why does changing an old block invalidate the rest of the chain?",o:["Blocks are encrypted","Each later block stores the hash of the one before","Miners check the timestamps"],a:1,why:"The stored hashes no longer match, from the changed block onwards."},
{k:"pick",q:"Which situation suits a normal database better than a blockchain?",o:["One company records its own orders","Strangers who don't trust each other share a ledger","Nobody may be able to censor transactions"],a:0,why:"With one trusted operator, you don't need costly trustless consensus."}],
q:[{q:"What is proof of stake and how does it differ from proof of work?",a:"Validators lock up (stake) coins and are chosen to propose and vote on blocks in proportion to their stake; misbehaving costs them the stake (slashing). It replaces burning electricity with putting money at risk, so it uses far less energy and gives faster finality, but rich participants get more influence."},
{q:"What is a Merkle tree used for in a blockchain?",a:"It hashes transactions in pairs up to one root stored in the block header. A light client can check that a transaction is in a block with only log₂(n) hashes (a Merkle proof) instead of downloading every transaction."}]});

MORE({id:"dist.gossip",
obj:["Explain how gossip spreads information to N nodes in about log N rounds","Detect failures with heartbeats and suspicion timeouts","Describe how SWIM's indirect probes cut false alarms"],
lead:`<p>In gossip, every node periodically picks a few random peers and tells them what it knows: who's in the cluster, their latest heartbeat counters, maybe some data. News spreads like a rumour in a school: the number of people who know roughly doubles each round, so 10,000 nodes need only about 25 rounds, or about 11 if everyone tells three others.</p>
<p>Failure detection rides on top. Each node bumps its own heartbeat counter; if a node's counter hasn't gone up for a while, peers <b>suspect</b> it, and after a longer timeout declare it dead. Cassandra, Consul and DynamoDB use gossip because there's no central server to fail.</p>`,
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
{k:"pick",q:"In SWIM, A can't reach B. What does A do before suspecting B?",o:["Declares B dead","Asks a few other nodes to ping B for it","Restarts B"],a:1,why:"Indirect probes rule out a problem on the link between A and B only."}],
q:[{q:"How does a node join a gossip cluster?",a:"It's configured with a few seed nodes, contacts one, and receives the current membership list. It then starts gossiping its own heartbeat, and within a few rounds every node knows about it."}]});
}
