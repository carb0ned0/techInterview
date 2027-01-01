// ==== hld.sharding ====
MORE({id:"hld.sharding",
wk:{t:"Which shard key? Count the visits to the machines",
h:`<p>An app lends out bikes. The table with all trips has outgrown one machine, so it is split over 10. Every trip has its own id, a rider and a bike. These requests arrive (invented numbers):</p>
<table class="trace"><tr><th>request</th><th>per second</th><th>what it knows</th></tr>
<tr><td>start or end a trip</td><td>500</td><td>trip, rider, bike</td></tr><tr><td>my trips</td><td>3,000</td><td>rider</td></tr>
<tr><td>open a receipt link</td><td>1,000</td><td>trip</td></tr><tr><td>history of one bike</td><td>500</td><td>bike</td></tr></table>
<p>The receipt link is in an email, and it holds nothing but the trip's id. Which of the three should decide the machine: the trip's id, the rider or the bike?</p>`,
steps:[
["1. The obvious key: the trip's own id", `<p>Every trip has a different id, so a hash of the id spreads the rows evenly. 5,000 requests for 10 machines: that should be 500 for each.</p>
<p>But look at "my trips". It knows the rider, and not the ids of the trips. They can be anywhere, so it has to ask all 10 machines. And a machine that finds nothing has worked too.</p>`],
["2. Count visits, not requests", `<p>A <b>visit</b> is one machine working on one request. There are only two cases. If the request knows the shard key, it goes to 1 machine. If it doesn't, it goes to all 10. With the trip's id as the key, "my trips" alone makes 3,000 × 10 = 30,000 visits.</p>
<p>So go through the requests, multiply "how often" by "how many machines", and carry the sum along. At the end, divide it by the number of machines. That is the work for each of them.</p>`],
["3. Trace it, with the rider as the key", `<table class="trace"><tr><th>request</th><th>per second</th><th>asks</th><th>visits so far</th></tr>
<tr><td>start or end a trip</td><td>500</td><td>1</td><td>500</td></tr><tr><td>my trips</td><td>3,000</td><td>1</td><td>3,500</td></tr>
<tr><td>open a receipt link</td><td>1,000</td><td>all 10</td><td>13,500</td></tr><tr><td>history of one bike</td><td>500</td><td>all 10</td><td>18,500</td></tr></table>
<p>18,500 visits for 10 machines: 1,850 for each, every second. The two kinds of request that don't know the rider are only 1,500 of the 5,000. But they cause 15,000 of the 18,500 visits.</p>`],
["4. Compare the keys, then buy ten more machines", `<p>Visits per second for each machine:</p>
<table class="trace"><tr><th>shard key</th><th>10 machines</th><th>20 machines</th></tr>
<tr><td>trip</td><td>3,650</td><td>3,575</td></tr><tr><td>rider</td><td>1,850</td><td>1,675</td></tr><tr><td>bike</td><td>4,100</td><td>4,050</td></tr></table>
<p>The rider wins. But look at the last column: twice as many machines, and hardly less work for each. The reason is that a request which asks everybody <b>asks the new machines too</b>. With the trip's id as the key, "my trips" and the bike histories bring 3,500 visits a second to every machine, however many you buy.</p>`],
["5. The code", `<pre><code class="py">def load(requests, key, machines):
    visits = 0
    for rate, knows in requests:
        asked = 1 if key in knows else machines
        visits += rate * asked
    return visits / machines

requests = [
    (500, {"trip", "rider", "bike"}),  # start or end a trip
    (3000, {"rider"}),                 # my trips
    (1000, {"trip"}),                  # open a receipt link
    (500, {"bike"}),                   # history of one bike
]
keys = ["trip", "rider", "bike"]
[load(requests, k, 10) for k in keys]  # -&gt; [3650.0, 1850.0, 4100.0]</code></pre>`],
["6. Help the requests that still ask everybody", `<ul><li><b>Receipts:</b> let every trip id begin with the rider's id, such as <code>rider42-0017</code>. Whoever knows the trip now knows the rider too.</li>
<li><b>Bike histories:</b> keep a second copy of the trips, sharded by bike. Every trip is now written twice, and the copy may be a moment behind.</li></ul>
<table class="trace"><tr><th>design</th><th>10 machines</th><th>20 machines</th></tr>
<tr><td>by rider</td><td>1,850</td><td>1,675</td></tr><tr><td>and the rider in the trip id</td><td>950</td><td>725</td></tr><tr><td>and a second copy by bike</td><td>550</td><td>275</td></tr></table>
<p>Now twice the machines means half the work for each. That is what you wanted from sharding.</p>`],
["7. What the count leaves out, and what to test", `<p>The count treats all riders alike. That is fine here, because one person rides one bike at a time. A key like the city would fail: all the work of the biggest city would land on one machine. So check the biggest value of a key too, not only the average.</p>
<p>Test the code with 1 machine: every key must give the same number. And add a request that asks everybody, but only once a minute. It changes almost nothing: a rare request may ask all shards.</p>
<p>This takes two minutes on paper. In an interview, it turns "I would shard by rider" into a reason.</p>`]]},
faq:[
["Is partitioning the same as sharding?", `<p>Partitioning is the general word: a table is cut into parts. All the parts can stay in one database, for example one part for each month, so that an old month is quick to delete. Sharding means that the parts live on different machines. Only then do more machines share the work. Many people and products use both words for the same thing, so ask which one is meant.</p>`],
["Do I still need replicas when the data is sharded?", `<p>Yes. Each shard holds different data, so no shard can stand in for another one. If a machine breaks and there is no copy, its part of the data is gone. And the more machines you have, the more often one of them breaks. So a shard is usually a small group: a leader that takes the writes, and one or two replicas. The lesson on replication shows how that works.</p>`],
["Who knows which machine a request must go to?", `<p>There are three common ways. The app works it out itself, with a library. Or a router stands in front of the shards and passes every request on. Or the app asks any machine, and that one forwards the request. In all three, somebody needs the current map from keys to machines. When data moves, the map has to change too, or requests end up in the wrong place.</p>`],
["Can I still join two tables?", `<p>Yes, if the rows that belong together are on the same shard. Shard both tables by the same key, for example customers and orders by <code>customer_id</code>. Then a join for one customer needs one machine. A small table that rarely changes, such as a list of countries, can be copied to every shard. A join over all customers has to ask every shard, so people usually run it in a separate database for reports.</p>`],
["What if one change touches two shards?", `<p>An ordinary transaction works inside one shard. So first try a key that keeps together what changes together. If that isn't possible, there are two common ways. In <b>two-phase commit</b>, both shards promise to save before either of them does. That is safe but slow, and it can get stuck when a machine fails. Some databases have it built in. In a <b>saga</b>, the steps run one after the other, and when one fails, the earlier ones are undone by opposite steps, such as a refund.</p>`]],
myth:[
["Sharding makes every query faster", `A lookup by key was fast before: with an index, a huge table costs hardly more than a small one. What grows is how much the whole system can store and do at the same time. A small lookup that has to ask every shard even gets slower, because it waits for the slowest answer. Only a query that reads very much gains, because the shards share the reading.`],
["A good hash gives every shard the same work", `It spreads the keys, but not the work for each key. If one key is asked for a thousand times more often than the others, it still lives on one shard. Put a cache in front of it, or split this one key into several and put the parts together when you read.`],
["Some databases shard by themselves, so there is nothing to decide", `They move data and split full shards for you. But you still choose the key, often called the partition key. A bad choice has the same price as everywhere: one overloaded part, or queries that have to ask all of them.`],
["A shard is always one machine", `A shard is a part of the data. It is often on several machines, as copies. And many small shards can share one machine, so that some of them can move to a new one later. That is the idea of logical shards.`]]});
// ==== hld.replication ====
MORE({id:"hld.replication",
wk:{t:"How many followers does a growing site need?",
h:`<p>A recipe site gets 28,000 reads and 2,000 writes per second. One machine can do 10,000 operations per second, reads and writes together. (These are example numbers. Measure your own.)</p>
<p>The leader takes all the writes, and the followers answer all the reads. How many followers do you need now? And how many in one, two and three years, if reads and writes double every year?</p>`,
steps:[
["1. The obvious way: divide the reads", `<p>28,000 reads, 10,000 for each machine: 2.8, so 3 followers. The reads double every year, and so does the result: 5.6, 11.2, 22.4. Rounded up, that makes 3 followers now, then 6, then 12, then 23.</p>
<p>You set up the three followers, and all three are overloaded on the first day. Something is missing in this calculation.</p>`],
["2. What every follower does on the side", `<p>A follower is a full copy. So it has to repeat <b>every single write</b> of the leader, or it would fall further and further behind. These 2,000 writes per second come first. Only the rest is left for reads: 10,000 − 2,000 = 8,000.</p>
<p>So the number to carry along is the <b>room for reads</b>: what one machine can do, minus all the writes. Now 28,000 / 8,000 = 3.5, and that means 4 followers.</p>`],
["3. Trace it while the site grows", `<p>The first line is today, and each line after it is one year later. The last column says how many followers you need:</p>
<table class="trace"><tr><th>writes</th><th>reads</th><th>room for reads</th><th>needed</th></tr>
<tr><td>2,000</td><td>28,000</td><td>8,000</td><td>4</td></tr><tr><td>4,000</td><td>56,000</td><td>6,000</td><td>10</td></tr>
<tr><td>8,000</td><td>112,000</td><td>2,000</td><td>56</td></tr><tr><td>16,000</td><td>224,000</td><td>none</td><td>never enough</td></tr></table>
<p>After two years there is 4 times as much traffic, but you need 14 times as many followers. Each of them spends most of its time repeating writes. After three years, the writes alone are more than one machine can do. The leader is overloaded too, and no number of followers can help.</p>`],
["4. The code", `<pre><code class="py">import math

def followers(writes, reads, capacity=10_000):
    room = capacity - writes   # every follower repeats all writes
    if room &lt;= 0:
        return None            # no number of followers is enough
    return math.ceil(reads / room)

years = [(2_000, 28_000), (4_000, 56_000),
         (8_000, 112_000), (16_000, 224_000)]
[followers(w, r) for w, r in years]  # -&gt; [4, 10, 56, None]</code></pre>
<p><code>math.ceil</code> rounds up, because there are no half machines.</p>`],
["5. What helps when the writes grow", `<p>Followers share the reads, but nobody shares the writes. To share those, split the data into shards. Each shard has its own leader, its own followers, and only its part of the writes. Here is the third line again, with 112,000 reads, if every request can go straight to one shard. The last column counts all machines, the leaders too:</p>
<table class="trace"><tr><th>shards</th><th>writes each</th><th>followers each</th><th>in all</th></tr>
<tr><td>1</td><td>8,000</td><td>56</td><td>57</td></tr><tr><td>2</td><td>4,000</td><td>10</td><td>22</td></tr><tr><td>4</td><td>2,000</td><td>4</td><td>20</td></tr></table>
<p>The same traffic, with 20 machines instead of 57. That is the sentence for the interview: <b>replicas for reads, shards for writes</b>. And before both of them, try a cache, because a read that never reaches the database needs no follower.</p>`],
["6. What the calculation leaves out, and what to test", `<p>In real databases, repeating a write is often cheaper than doing it the first time. But it is never free, so the same thing happens, only later.</p>
<p>Plan at least one follower more than the result. If one breaks, the others have to answer its reads too.</p>
<p>Test the code with 0 writes: now the obvious way is right. Test 10,000 writes: there is no room left, and without the check, the code would divide by zero. With even more writes, it would return a negative number of followers.</p>`]]},
faq:[
["How far behind is a follower, usually?", `<p>If the machines are close together and not too busy, much less than a second. But that is no promise. The gap grows when the leader writes faster than the follower can repeat it, when one huge change keeps the follower busy, or when the network is slow. Then it can be minutes. So measure the lag all the time, and send no reads to a follower that is too far behind.</p>`],
["Why does a new comment appear, vanish, and appear again?", `<p>Two followers are behind by different amounts, and each reload asks another one. The first has the comment already, the second doesn't. To the user, time seems to run backwards. The fix is cheap: send the same user to the same follower each time. Then the page may be a little old, but it never goes back in time, as long as that follower is running. This promise is called <b>monotonic reads</b>.</p>`],
["How does a new follower catch up with years of data?", `<p>It doesn't repeat the whole history. First it gets a copy of all the data, a snapshot, while the leader goes on working. The snapshot comes with a position in the log: "this is how things were after entry 5,000". Then the follower asks for all entries after that one and repeats them, until it has caught up. A follower that was off for an hour needs only the second part, if the leader still has those entries.</p>`],
["How do the others know that the leader is dead?", `<p>They can't be sure. The leader sends a sign of life, a heartbeat, again and again. If none has come for a while, it counts as dead. But maybe it is only slow, or the network between them is cut. If you wait too short a time, you replace a healthy leader. If you wait too long, nobody can write in the meantime. That is also why an old leader must be locked out (fencing): it may come back and not know that it was replaced.</p>`],
["What happens when a synchronous follower breaks?", `<p>The leader waits for an answer that never comes. So writes stop, although the leader is fine. That is the price of waiting for one certain machine. A common way out is to wait for any one of several followers, so that another can step in. Some systems stop waiting after a while and go on alone. Then writes work again, but until the follower is back, a crash of the leader can lose data.</p>`]],
myth:[
["With three replicas, I don't need a backup", `A wrong DELETE is copied to all followers within moments, like any other change. Replicas help when a machine breaks. Against mistakes you need a backup: an older state, kept somewhere else, that you can go back to. And practise going back before you need it.`],
["Read-your-writes means that everybody sees my change at once", `It is a promise to you alone. Other people may still get the old value from a follower for a moment. For most pages that is fine: you know that you have changed your photo, and they don't.`],
["With automatic failover, nobody notices when the leader dies", `The system has to notice the silence, choose a new leader and tell all the others. That usually takes seconds, sometimes minutes. In the meantime no write is accepted. So the app must be able to try again, without doing the same thing twice.`],
["With synchronous replication, a read is never old", `That depends on what a follower confirms. In many databases it only says "I have stored the change", and shows it a moment later. A read in between still gets the old value. Look for a setting that waits until the change is visible.`]]});
// ==== hld.consistenthash ====
MORE({id:"hld.consistenthash",
wk:{t:"Where does the second copy go, and why just there?",
h:`<p>A photo album keeps its pictures on three servers: A, B and C. Every picture must be on <b>two</b> of them, so that it is still there when one server dies. Each server has three points on the ring (virtual nodes). Real hashes are huge numbers. This ring goes only from 0 to 99, so that you can follow it with your finger. At 5 is a point of B, at 18 a point of C, and so on:</p>
<p><code>5&nbsp;B</code> <code>18&nbsp;C</code> <code>27&nbsp;C</code> <code>41&nbsp;B</code> <code>50&nbsp;A</code> <code>58&nbsp;A</code> <code>73&nbsp;B</code> <code>86&nbsp;C</code> <code>94&nbsp;A</code></p>
<p>The key of one picture is hashed to 12. Which two servers store it?</p>`,
steps:[
["1. The obvious way: take the next two points", `<p>Walk clockwise from 12. The next point is 18, the one after it is 27. So store the picture at these two.</p>
<p>But both points belong to C. Two copies, and both on the same server. If C dies, the picture is gone. And that isn't rare: with 10 servers and 100 points each, it would happen to about one key in ten.</p>`],
["2. What to carry along", `<p>You want two different <b>servers</b>, not two different points. So carry along the list of servers that you have chosen. At each point, look at its server. If it is new, put it on the list. If it is on the list already, walk on. Stop when the list has two names.</p>`],
["3. Trace it for the key at 12", `<table class="trace"><tr><th>point</th><th>server</th><th>what to do</th><th>copies on</th></tr>
<tr><td>18</td><td>C</td><td>new: take it</td><td>C</td></tr><tr><td>27</td><td>C</td><td>again: walk on</td><td>C</td></tr>
<tr><td>41</td><td>B</td><td>new: take it</td><td>C, B</td></tr></table>
<p>The picture is on C and on B. C is its owner, and B has the second copy.</p>`],
["4. The code", `<pre><code class="py">from bisect import bisect_left

def copies(ring, key, count):
    start = bisect_left(ring, (key,))     # first point at or after key
    chosen = []
    for step in range(len(ring)):         # at most once around
        point, server = ring[(start + step) % len(ring)]
        if server not in chosen:
            chosen.append(server)
        if len(chosen) == count:
            break
    return chosen

ring = [(5, "B"), (18, "C"), (27, "C"), (41, "B"), (50, "A"),
        (58, "A"), (73, "B"), (86, "C"), (94, "A")]
copies(ring, 12, 2)  # -&gt; ['C', 'B']</code></pre>
<p>The <code>% len(ring)</code> closes the ring: after the last point comes the first one again.</p>`],
["5. C dies: who has the pictures now?", `<p>All three points of C disappear, and every key walks again. Here are four keys, before and after:</p>
<table class="trace"><tr><th>key</th><th>copies on</th><th>without C</th><th>new copy on</th></tr>
<tr><td>12</td><td>C, B</td><td>B, A</td><td>A</td></tr><tr><td>45</td><td>A, B</td><td>A, B</td><td>none</td></tr>
<tr><td>80</td><td>C, A</td><td>A, B</td><td>B</td></tr><tr><td>97</td><td>B, C</td><td>B, A</td><td>A</td></tr></table>
<p>The first name is always the owner. Look at the keys that C owned, 12 and 80. Their new owner <b>had the picture already</b>. That isn't luck. The second copy goes to the first server after C that isn't C. And when C is gone, the walk ends at exactly that server.</p>
<p>So every picture can still be read at once. Only a key that had a copy on C needs one new copy, and that can be made in the background.</p>`],
["6. Cost, and the cases to test", `<p>Binary search finds the start: O(log P) for P points on the ring. Then the walk needs only a few steps when there are many servers, because most points belong to a server that isn't on the list yet.</p>
<p>Test a key that lies exactly on a point: 18 belongs to C. Test a key after the last point: 97 starts again at 5. And ask for 4 copies on 3 servers: you get 3, because the loop stops after one round. A loop that only waits for the fourth name would never end.</p>
<p>Some real systems go one step further. They also walk on when the next server stands in the same building as one on the list, so that one power cut can't take both copies.</p>`]]},
faq:[
["Where is the ring stored?", `<p>Nowhere special. It is a sorted list, and the clients of a cache work it out from the names of the servers. With the same names, the same number of points and the same hash function, all get the same ring. So only the list of servers has to be shared. If two clients have different lists for a moment, they look for some keys in different places. A cache then misses a few times, or gives an old value. A database needs more care: its servers tell each other who takes part and which points belong to whom.</p>`],
["Does the ring move the data too?", `<p>No. It only says who is responsible from now on. In a cache, nobody has to move anything: the new server starts empty, and the first request for each of its keys gets the value from the database again. In a database that wouldn't work, because there is no other place to get the value from. So the new server first receives the data for its keys, and only then does it answer for them.</p>`],
["How many virtual nodes should a server have?", `<p>More points make the shares more equal. In a simulation of many rings with 10 servers, the fullest server typically held about 3 times the average with 1 point for each server, 1.5 times with 10 points, and less than 1.2 times with 100. After that you win little. But every point is one more entry in the list, and in a database it is one more small piece of data to look after. So many systems use between ten and a few hundred.</p>`],
["What is the difference from logical shards?", `<p>With both, a new machine moves only a small part of the data. With logical shards there is a fixed number of buckets, and a table says which machine has which bucket. You decide what moves, but somebody has to keep the table. With a ring there is no table, because the place is calculated. In return, chance decides which keys move.</p>`],
["Should a server that only restarts leave the ring?", `<p>Better not. If it leaves, its keys belong to its neighbours, and a minute later they all go back: two moves for nothing. So many systems wait before they take a silent server off the ring. Until then, the servers with the other copies answer. For a cache there is one more danger: a server that was only cut off for a while may come back with old values.</p>`]],
myth:[
["A virtual node is a small virtual machine", `It is only an entry in a sorted list: a point on the ring and the name of a real server. A hundred virtual nodes are a hundred entries, not a hundred machines. And when the real server dies, all its virtual nodes are gone at the same time.`],
["A request travels round the ring from server to server", `The ring exists only in the calculation. Whoever needs a key finds its owner in the sorted list, and then talks to that server directly. Only in some peer-to-peer networks, where nobody knows all the servers, is a request passed on.`],
["With virtual nodes, no server can get too much work", `They make the number of keys about equal. But if everybody asks for the same key, all these requests still go to the one server that owns it. Such a hot key needs more copies, or a small cache in front of it.`],
["As soon as I have several servers, I need consistent hashing", `Only if a server keeps something that belongs to a key, such as cached values or stored rows. If every server can answer every request, a normal load balancer is simpler and shares the work better.`]]});
// ==== hld.kafka ====
MORE({id:"hld.kafka",
wk:{t:"A crash in the middle, and the total is still right",
h:`<p>A school collects donations. Each one is an event in Kafka, all in one partition: <code>5, 10, 20, 40</code>, at the offsets 0 to 3. A program reads them and keeps the total in a database, for the big screen in the hall.</p>
<p>While it works on the third donation, the power goes off. The program starts again and goes on at its bookmark, the committed offset. The right total is 75. What does the screen show?</p>`,
steps:[
["1. The obvious order: add first, then move the bookmark", `<p>The bookmark is the offset of the next event to read. The power goes off after the program has added the 20, but before it has moved the bookmark:</p>
<table class="trace"><tr><th>offset</th><th>event</th><th>total</th><th>bookmark</th></tr>
<tr><td>0</td><td>5</td><td>5</td><td>1</td></tr><tr><td>1</td><td>10</td><td>15</td><td>2</td></tr><tr><td>2</td><td>20</td><td>35</td><td>2 (crash)</td></tr>
<tr><td>2</td><td>20</td><td>55</td><td>3</td></tr><tr><td>3</td><td>40</td><td>95</td><td>4</td></tr></table>
<p>The bookmark still says 2, so the 20 is read and added again. The screen shows <b>95</b>. This is what "at least once" means.</p>`],
["2. The other order is wrong too", `<p>Then move the bookmark first, and add afterwards? Now the power goes off when the bookmark says 3 already, but the 20 hasn't been added. After the restart, the program goes on with the 40. The screen shows 5 + 10 + 40 = <b>55</b>, and this program will never read the 20 again. This is "at most once".</p>
<p>So the order isn't the problem. The problem is that there are <b>two</b> things to save, and a crash can come between them.</p>`],
["3. Save both in one step", `<p>The total and the bookmark belong together. The total says: "this is the sum of everything before the bookmark". So don't keep the bookmark in Kafka and the total somewhere else. Keep both in the database, and save them in <b>one transaction</b>. A transaction is saved as a whole or not at all, also when the power goes off.</p>`],
["4. Trace it", `<table class="trace"><tr><th>offset</th><th>event</th><th>total</th><th>bookmark</th></tr>
<tr><td>0</td><td>5</td><td>5</td><td>1</td></tr><tr><td>1</td><td>10</td><td>15</td><td>2</td></tr><tr><td>2</td><td>20</td><td>15 (crash)</td><td>2 (crash)</td></tr>
<tr><td>2</td><td>20</td><td>35</td><td>3</td></tr><tr><td>3</td><td>40</td><td>75</td><td>4</td></tr></table>
<p>The crash comes in the middle again. But this time neither number has changed, so the second try starts from a clean state. The screen shows <b>75</b>.</p>`],
["5. The code", `<pre><code class="py">def consume(log, db, crash_at=None):
    while db["next"] &lt; len(log):
        offset = db["next"]
        total = db["total"] + log[offset]
        if offset == crash_at:
            return                      # power off: nothing is saved
        db.update(total=total, next=offset + 1)   # one transaction

log = [5, 10, 20, 40]
db = {"total": 0, "next": 0}
consume(log, db, crash_at=2)
consume(log, db)                        # started again
db  # -&gt; {'total': 75, 'next': 4}</code></pre>
<p>The event 20 was read twice, but it counts once. That is all that "exactly once" can mean.</p>`],
["6. The same thing with real Kafka", `<p>When the program starts, it asks the database for the bookmark and tells Kafka to go on from there (<code>seek</code>). It keeps one bookmark for each partition.</p>
<p>If the result is a new event in another topic, you don't need a database for this. Kafka's own transactions save the new event and the bookmark together.</p>
<p>And if the result is an email? You can't put an email into a transaction. Then choose which mistake is better, one email too many or one too few, and say so in the interview.</p>`],
["7. Cost, and the cases to test", `<p>One transaction for each event is slow. So real programs read a batch, for example 500 events, add them all up, and save the total and the new bookmark once. If they crash, only this batch is done again.</p>
<p>Test a crash at the first event and at the last one. Test two crashes in a row. And start the program when nothing new has arrived: the total must stay the same.</p>
<p>One more case for experts: during a rebalance, two programs can believe for a moment that the same partition is theirs. So let the transaction check that the bookmark is still the one you started from.</p>`]]},
faq:[
["How many partitions does a topic need?", `<p>Start from the consumers. If 1,000 events per second arrive at the busiest time, and one consumer manages 200, you need at least 5 consumers in the group, and so at least 5 partitions. Take more, because after a break the group also has to work off what has piled up. You can add partitions later. But then a key may land in a different partition than before, and the order between its old and its new events is no longer certain. Taking partitions away again isn't possible.</p>`],
["How can Kafka be fast when it writes everything to disk?", `<p>It only adds to the end of a file. A disk is fast when it can go straight on, and slow when it has to jump around. Also, many small events are sent and written together, as one batch. And most consumers read what was written a moment ago. That is usually still in the memory of the server, so it doesn't have to come from the disk at all. And normally Kafka doesn't wait until the disk has finished: the copies on other servers are the safety net.</p>`],
["What happens to an event that always fails?", `<p>If the consumer tries it again and again, it gets stuck, and everything behind that event in the same partition has to wait. So decide in advance: try it a few times, then write it to a separate topic for broken events (a dead-letter topic), move the bookmark on, and raise an alarm. Somebody can look at it later. Be careful if the order matters: later events with the same key may need the one that you put aside.</p>`],
["Can I look up one event by its key?", `<p>No. Kafka finds events by their position, or by time, but not by what is in them. To find "order 4711" you would have to read the whole partition. If you want to look things up, let a consumer read the events and keep the latest state in a database, a cache or a search index. Kafka keeps the history. The table next to it answers "how is it now?".</p>`],
["Does Kafka push events to the consumers?", `<p>No, the consumers ask: "what comes after my bookmark?". So each one takes only as much as it can manage. A slow consumer isn't flooded, and it doesn't slow the others down. It falls behind, and you see that as growing lag. If there is nothing new, the server holds the question for a moment before it answers, so that consumers don't ask in vain all the time.</p>`]],
myth:[
["Kafka keeps an event until everybody has read it", `It deletes old events by age or by size, as set for the topic, whether anybody has read them or not. A group that is down for longer than the retention time misses events. So keep them much longer than your longest repair could take, and watch the lag.`],
["A new event with the same key replaces the old one", `Both stay in the log. The key isn't a name that exists only once: it decides the partition. Only when a topic uses compaction does Kafka clean up later, and then it keeps at least the last event of each key.`],
["A new consumer group starts with the oldest event", `With the usual default setting it starts at the end, and gets only what arrives from now on. If it should read the history, say so before its first start: <code>auto.offset.reset=earliest</code>. Once the group has a bookmark, it goes on from there.`],
["Exactly once means that no customer ever gets two emails", `Kafka's promise covers reading from Kafka and writing back to Kafka. If the program crashes right after it has sent an email, it will send it again. Effects outside need their own protection, for example an id by which the other side recognises a repeat.`]]});
// ==== hld.realtime ====
MORE({id:"hld.realtime",
wk:{t:"The message that came while nobody was listening",
h:`<p>A shop has a help chat on its website. It uses long polling: the browser asks for news, and the server holds the request until there is some. Three messages reach the server: message 1 at second 4, message 2 at second 5, and message 3 at second 12.</p>
<p>After each answer, the browser asks again. The customer is on a train with a weak signal, so the next request needs 2 seconds to reach the server. Which messages does the customer see?</p>`,
steps:[
["1. The obvious server: tell whoever is waiting", `<p>A message comes in. If a request is waiting, send the message to it.</p>
<table class="trace"><tr><th>second</th><th>what happens</th><th>on the page</th></tr>
<tr><td>0</td><td>request comes, waits</td><td>nothing</td></tr><tr><td>4</td><td>message 1: sent</td><td>1</td></tr>
<tr><td>5</td><td>message 2: nobody waits</td><td>1</td></tr><tr><td>6</td><td>request comes, waits</td><td>1</td></tr><tr><td>12</td><td>message 3: sent</td><td>1, 3</td></tr></table>
<p>Message 2 is lost. It came in the two seconds when no request was waiting. And there is no error anywhere, only a chat that makes no sense.</p>`],
["2. What to carry along: the last number", `<p>The server must not forget a message just because nobody is waiting. So it keeps them in a list, each with its number. And in every request, the browser says what it has already: <code>after=1</code> means "I have everything up to 1. What comes next?"</p>
<p>Now the server has only one question to answer: is there anything newer than that number? If yes, it answers at once. If not, it holds the request.</p>`],
["3. Trace it", `<table class="trace"><tr><th>second</th><th>what happens</th><th>last number</th></tr>
<tr><td>0</td><td>request after=0: waits</td><td>0</td></tr><tr><td>4</td><td>message 1: sent</td><td>1</td></tr><tr><td>5</td><td>message 2: only stored</td><td>1</td></tr>
<tr><td>6</td><td>request after=1: gets 2 at once</td><td>2</td></tr><tr><td>8</td><td>request after=2: waits</td><td>2</td></tr><tr><td>12</td><td>message 3: sent</td><td>3</td></tr></table>
<p>Message 2 is one second late, but it is there. The gap of two seconds is still the same. It just does no harm any more.</p>`],
["4. The code", `<pre><code class="py">def answer(log, after, now):
    # the server: all messages with a bigger number
    return [n for n, (time, text) in enumerate(log, 1)
            if time &lt;= now and n &gt; after]

def browser(log, travel, end):
    last, ready, page = 0, 0, []
    for now in range(end + 1):
        if now &lt; ready:
            continue                  # the request is on its way
        new = answer(log, last, now)  # nothing new: it waits
        if new:
            page += [(n, now) for n in new]
            last = new[-1]            # goes into the next request
            ready = now + travel
    return page

log = [(4, "Hello"), (5, "How can I help?"), (12, "Still there?")]
browser(log, travel=2, end=15)  # -&gt; [(1, 4), (2, 6), (3, 12)]</code></pre>
<p>Each pair says: this message is on the page at this second.</p>`],
["5. What if an answer gets lost on the way?", `<p>The train enters a tunnel while the answer with message 2 is on its way. It never arrives, so the browser's number stays at 1. After the tunnel, the browser asks with <code>after=1</code> again, and this time message 2 arrives. That is the trick: <b>the number moves only when a message has really arrived</b>. The server doesn't have to guess who got what.</p>
<p>The opposite can happen too: a message comes twice. Then the browser ignores every number that isn't bigger than its own.</p>`],
["6. The same number helps in the other three ways", `<ul><li><b>Short polling:</b> the same parameter. Each answer then holds only what is new.</li>
<li><b>Server-sent events:</b> give every event an id. When the line breaks, the browser connects again by itself and sends the last id it saw (<code>Last-Event-ID</code>).</li>
<li><b>WebSocket:</b> here you do it yourself. The first thing to say after a reconnect is "I have everything up to 1".</li></ul>`],
["7. Cost, and the cases to test", `<p>The server has to store messages for a while: at least for the longest break that you want to survive. If a browser comes back with a number that is too old, tell it to load the whole chat again.</p>
<p>Test two messages in the same gap: one answer must bring both. Test a message that comes in the same second as the request. And test a line that breaks in the middle of an answer.</p>`]]},
faq:[
["Is this the same as a push notification?", `<p>No. The four ways in this lesson work only while the page or the app is open and has a connection. A push notification goes through a service of the company that makes the phone's system, and that one can reach the phone even when your app is closed. But it has little room for text, and it may come late or not at all. So chat apps use both: the open line for people who are looking, the notification for all others.</p>`],
["What if somebody has a phone and a laptop open?", `<p>Then one user has two connections, often on two different servers. So the registry keeps a list for each user, not just one server. A new message goes to all of them. "I have read this" is a message too, so that the laptop stops showing what was read on the phone. And the user is offline only when the last connection is gone.</p>`],
["Why does my page hang when it is open in many tabs?", `<p>This happens with server-sent events and long polling over the older HTTP/1.1. Each tab keeps one connection open, and a browser allows only about six for one site, all tabs together. Then the next tab can't even load the page. With HTTP/2 or newer, many streams share one connection, and the problem is gone. Another way: one tab keeps the stream and passes the news on to the others.</p>`],
["When do I need WebRTC?", `<p>For voice and video calls. There, a late piece is worth nothing: it is better to skip it than to wait for it. WebRTC sends the sound and the picture straight from one device to the other, if the networks allow it, and mostly over UDP, where a lost packet doesn't hold up the next one. You still need a server, because the two devices have to find each other first. That part often runs over a WebSocket.</p>`],
["What if a client reads more slowly than the server sends?", `<p>What it hasn't read yet piles up in the memory of the server. With thousands of slow phones, that memory runs full. So set a limit for each connection. For prices or scores, throw the old values away, because only the newest one counts. For chat messages, close the connection: the messages are in the database, and the client gets them later with its last number.</p>`]],
myth:[
["A server can hold only 65,535 connections, because it has no more ports", `All of them use the same port of the server. A connection is known by four things together: address and port of the client, address and port of the server. The real limits are memory and how many files the system may keep open. Ports run out only between two fixed addresses, such as one load balancer and one server behind it.`],
["A WebSocket runs over TCP, so no message can get lost", `TCP takes care only while the connection lives. When it breaks, no side knows for sure which of the last messages arrived. So number the messages, and let the client say which one it saw last.`],
["WebSockets are the most modern way, so they are always the best", `They bring extra work: reconnecting, your own message format, and proxies that must let them through. If only the server talks, server-sent events are plain HTTP and reconnect by themselves. And if news once a minute is enough, let the page ask once a minute.`],
["Long polling means asking less often", `It means that the server waits with its answer until there is news. After each answer the browser asks again at once, so nearly always one request is waiting. That is why news arrives quickly, although only the browser ever asks.`]]});
// ==== hld.search ====
MORE({id:"hld.search",
wk:{t:"The spam page comes first. How do you stop it?",
h:`<p>A camping shop lets its sellers write their own pages. These are the six pages:</p>
<ol><li>cheap cheap cheap cheap shoes</li><li>cheap tent for two people</li><li>a cheap pan for camping</li><li>cheap socks for cold days</li><li>strong tent with two doors</li><li>a warm hat for children</li></ol>
<p>A customer searches for <code>cheap tent</code>. The shop shows every page that has at least one of the two words, the best one first. You see at once that this is page 2. How does the computer find that out?</p>`,
steps:[
["1. The obvious way: count the words", `<p>The posting lists say on which pages a word is, and how often. Add up both words for each page:</p>
<table class="trace"><tr><th>page</th><th>cheap</th><th>tent</th><th>points</th></tr>
<tr><td>1</td><td>4</td><td>0</td><td>4</td></tr><tr><td>2</td><td>1</td><td>1</td><td>2</td></tr><tr><td>3</td><td>1</td><td>0</td><td>1</td></tr><tr><td>4</td><td>1</td><td>0</td><td>1</td></tr><tr><td>5</td><td>0</td><td>1</td><td>1</td></tr></table>
<p>Page 1 wins, and it doesn't even have a tent. Its seller has written "cheap" four times to be found more easily. In the early days of web search, that was a common trick.</p>`],
["2. A rare word says more", `<p>"cheap" is on four of the six pages, so it hardly helps you to choose. "tent" is on only two. So give every word a <b>weight</b>. Divide the number of all pages by the number of pages that have the word, and take the logarithm (the key <code>ln</code> on a calculator). The rarer the word, the bigger its weight. The logarithm only keeps the numbers small: a word that is 100 times as rare doesn't get 100 times the weight.</p>
<table class="trace"><tr><th>word</th><th>on pages</th><th>weight</th></tr>
<tr><td>cheap</td><td>4 of 6</td><td>0.405</td></tr><tr><td>tent</td><td>2 of 6</td><td>1.099</td></tr></table>
<p>Page 2 now gets 0.405 + 1.099, about 1.50 points. Page 1 gets 4 × 0.405, about 1.62. That is closer, but the spam page is still first.</p>`],
["3. The fourth time adds very little", `<p>Are shoes four times as cheap because the page says so four times? No. So the points must grow more and more slowly. If a word is on a page n times, let it count as n × 2.2 / (n + 1.2):</p>
<table class="trace"><tr><th>times on the page</th><th>counts as</th></tr>
<tr><td>1</td><td>1.00</td></tr><tr><td>2</td><td>1.38</td></tr><tr><td>4</td><td>1.69</td></tr><tr><td>20</td><td>2.08</td></tr></table>
<p>However often you repeat a word, it never counts as more than 2.2. So the trick isn't worth it any more.</p>
<p>Where do the numbers come from? The 1.2 is a setting: the smaller it is, the less a repeat counts. The 2.2 is always 1 more, so that a word that is there once counts as exactly 1.</p>`],
["4. All three ways side by side", `<table class="trace"><tr><th>page</th><th>count</th><th>with weights</th><th>and slowed down</th></tr>
<tr><td>1</td><td>4</td><td>1.62</td><td>0.69</td></tr><tr><td>2</td><td>2</td><td>1.50</td><td>1.50</td></tr><tr><td>3</td><td>1</td><td>0.41</td><td>0.41</td></tr><tr><td>4</td><td>1</td><td>0.41</td><td>0.41</td></tr><tr><td>5</td><td>1</td><td>1.10</td><td>1.10</td></tr></table>
<p>Now page 2 is first, and page 5 with the other tent is second. The spam page is only third. This is the heart of <b>BM25</b>, the usual way to rank pages by their words: rare words count more, and repeating helps less and less.</p>`],
["5. The code", `<pre><code class="py">import math

index = {                               # word -&gt; {page: how often}
    "cheap": {1: 4, 2: 1, 3: 1, 4: 1},
    "tent": {2: 1, 5: 1},
}

def best_first(query, pages=6, k=1.2):
    points = {}
    for word in query.split():
        hits = index.get(word, {})
        if not hits:
            continue                    # no page has this word
        weight = math.log(pages / len(hits))
        for page, n in hits.items():
            slowed = n * (k + 1) / (n + k)
            points[page] = points.get(page, 0) + weight * slowed
    return sorted(points, key=points.get, reverse=True)

best_first("cheap tent")  # -&gt; [2, 5, 1, 3, 4]</code></pre>`],
["6. What is missing, the cost, and the cases to test", `<p>Real BM25 also looks at the length of the text. A word in a short text says more than the same word in a long one. Here all pages have five words, so it makes no difference. And it works out the weight a little differently, with the same idea.</p>
<p>The cost depends on the lists of the words you ask for: here 4 + 2 entries. Page 6 is never touched, and a million more pages without these words wouldn't make this search slower.</p>
<p>Many shops show only pages that have <b>all</b> the words. Then the lists are intersected first, and the points only sort what is left.</p>
<p>Test a word that no page has: without the check, the code would divide by zero. Test a word that every page has: its weight is 0, so it doesn't change the order. It only adds pages with 0 points at the end.</p>`]]},
faq:[
["Do I need a search engine, or is my database enough?", `<p>Often the database is enough. PostgreSQL and MySQL have a full-text search with an inverted index of their own. Then there is no second system to run, and nothing to keep in sync. A search engine is worth it when you need more: it should forgive typing errors, let you tune the ranking, count the results for each filter, or answer very many searches. In an interview, start with the database and say when you would switch.</p>`],
["Why can't I find something that I have just saved?", `<p>Two delays add up. First, the change has to travel from the database to the search engine. Then the engine collects new texts for a moment before it makes them searchable, because that is much cheaper than doing it one by one. Together that is often a second or more. So after saving, don't lead people to a list of search results. Show them the saved thing itself, straight from the database.</p>`],
["How does the search for an exact phrase work?", `<p>The index can also note <b>where</b> in the text a word stands. For "hot chocolate", the engine first takes the pages that have both words. Then it compares the positions: does "chocolate" come right after "hot"? So "chocolate cake and hot tea" is left out. This makes the index bigger, but the texts themselves can stay closed.</p>`],
["How do you delete a page that is in hundreds of lists?", `<p>Not at once. Many engines write their lists to disk in blocks that never change afterwards (segments). A deleted page only gets a mark: "leave this out". To change a page, the engine marks the old version and adds the new one. From time to time it merges small blocks into a bigger one, and only then are the marked pages really gone.</p>`],
["If words like \"the\" are thrown away, who finds \"to be or not to be\"?", `<p>Nobody. That is why many engines keep these words today. They do no harm to the ranking, because a word that is on nearly every page has a weight close to 0 anyway. Throwing them away saves space and time, because their lists are the longest of all. So it is a choice, and you can make it for each field: titles and names need every word.</p>`]],
myth:[
["Vector search makes the keyword index unnecessary", `Vectors are good at meaning: a search for "sofa" also finds "couch". They are weak where every letter counts, as in an order number, a name or a product code. That is why many systems ask both and mix the results (hybrid search).`],
["An index makes everything faster", `It makes searching faster and saving slower. A new page with 300 different words means 300 lists to extend, and the index needs space of its own. That is the trade: work once when you save, so that every search is quick.`],
["A search engine understands what I mean", `A keyword index only compares words. If you search for "sofa", a page that says "couch" stays hidden, unless somebody has entered the two as synonyms. So when people find nothing, first compare the words they type with the words in your texts.`],
["Cutting words down to their root always helps", `It finds more, and sometimes too much. The well-known Porter method turns both "universe" and "university" into "univers", so a search for one also finds the other. Try it with real searches, and leave names and codes as they are.`]]});
// ==== hld.geo ====
MORE({id:"hld.geo",
wk:{t:"The two nearest charging points: when may you stop looking?",
h:`<p>The battery of your electric car is nearly empty. The app must show the <b>two</b> nearest charging points, because the first one may be taken. You are at (21, 22): 21 km from the left edge of the map and 22 km from the bottom. The map is cut into squares, 10 km wide and 10 km high. In the picture, each dot or letter is one square, and the numbers at the edge count the squares from 0.</p>
<pre>5  E  .  .  .  .
4  .  .  .  .  .
3  .  .  .  B  .
2  C  .  A* .  .     * = you
1  .  .  .  .  .
0  .  .  .  D  .
   0  1  2  3  4</pre>
<p>The charging points are A (24, 26), B (37, 34), C (9, 27), D (36, 2) and E (5, 52).</p>`,
steps:[
["1. The slow way: measure all of them", `<p>For each point, count the km to the side and the km up or down. Multiply each number by itself, add the two results and take the root. For A that is √(3 × 3 + 4 × 4) = 5.</p>
<table class="trace"><tr><th>point</th><th>side</th><th>up or down</th><th>distance</th></tr>
<tr><td>A</td><td>3</td><td>4</td><td>5</td></tr><tr><td>B</td><td>16</td><td>12</td><td>20</td></tr><tr><td>C</td><td>12</td><td>5</td><td>13</td></tr><tr><td>D</td><td>15</td><td>20</td><td>25</td></tr><tr><td>E</td><td>16</td><td>30</td><td>34</td></tr></table>
<p>The right answer is A and C. This way is never wrong. But a whole country has many thousands of charging points, and the app would measure every one of them for every driver.</p>`],
["2. The short cut: nine squares", `<p>Write each point into the list of its square. To find your own square, divide both numbers by 10 and round down: (21, 22) is in square (2, 2). Now open only this square and the 8 around it. You find A and B. Two wanted, two found. Finished?</p>
<p>No. B is 20 km away, and C is only 13. The nine squares are not a circle around you. To the top right corner they reach 26 km. To the left they end after 11 km, and C is just behind that line.</p>`],
["3. What to carry along: how far have you really seen?", `<p>Search in rings. Ring 0 is your own square, ring 1 is the 8 squares around it, ring 2 is the 16 squares around those. After each ring, ask: up to which distance have I seen <b>everything</b>, in every direction?</p>
<p>After ring 1 there is at least one whole square between you and the unknown, wherever you stand in your own square. So you have seen everything up to 10 km. After ring 2 it's 20 km, and after ring r it's r × 10 km.</p>
<p>That gives the rule: stop when the second best point is not farther away than that. Nothing outside can be nearer.</p>`],
["4. Ring by ring", `<table class="trace"><tr><th>ring</th><th>new</th><th>second best</th><th>seen up to</th></tr>
<tr><td>0</td><td>A 5</td><td>none</td><td>0</td></tr><tr><td>1</td><td>B 20</td><td>20</td><td>10</td></tr><tr><td>2</td><td>C 13, D 25</td><td>13</td><td>20</td></tr></table>
<p>After ring 1 you have two points, but B is 20 km away and you are only sure up to 10. So go on. Ring 2 brings C, and C pushes B out. Now 13 is less than 20: stop. The answer is A and C. E was never measured.</p>
<p>Look at ring 0: after your own square alone, you are sure of nothing. You may stand right at its edge. That is why real systems usually start with nine squares at once.</p>`],
["5. The code", `<pre><code class="py">import math

SIZE = 10
points = {"A": (24, 26), "B": (37, 34), "C": (9, 27),
          "D": (36, 2), "E": (5, 52)}
grid = {}                              # square -&gt; names of its points
for name, (x, y) in points.items():
    grid.setdefault((x // SIZE, y // SIZE), []).append(name)

def squares(mine, ring):               # only the squares of this ring
    span = range(-ring, ring + 1)
    return [(mine[0] + i, mine[1] + j) for i in span for j in span
            if max(abs(i), abs(j)) == ring]

def nearest(me, k, last_ring=5):       # 5 rings reach the whole map
    mine = (me[0] // SIZE, me[1] // SIZE)
    found = []
    for ring in range(last_ring + 1):
        for square in squares(mine, ring):
            for name in grid.get(square, []):
                found.append((math.dist(me, points[name]), name))
        found.sort()
        if len(found) &gt;= k and found[k - 1][0] &lt;= ring * SIZE:
            break                      # nothing outside can be nearer
    return [name for distance, name in found[:k]]

nearest((21, 22), 2)  # -&gt; ['A', 'C']</code></pre>`],
["6. The cost, and the cases to test", `<p>You opened 1 + 8 + 16 = 25 squares and measured 4 distances. The work depends on how many rings you need and how full they are, not on how big the country is. A real system asks for all squares of a ring in one request, so that it doesn't wait 16 times.</p>
<p>Ask for six points when there are only five: the loop must end at the edge of the map and return the five. Put a point exactly on a line: (20, 22) belongs to the square on the right. Let the first rings be empty.</p>
<p>The best test is the slow way from step 1. Make many random maps and compare: both ways must always give the same distances. On such maps, a program that stops as soon as it has enough points is soon caught.</p>`]]},
faq:[
["The nearest restaurant is across the river, and there is no bridge. What now?", `<p>The index only knows the straight line. For the first step that's fine, because it is quick. Take more candidates than you need, for example 30 for a list of 10. Then ask a routing service how long the way to each of the 30 really takes, and sort by that. Working out a route costs far more than working out a distance, so you do it only for these few. A taxi app can choose the driver in the same way.</p>`],
["Does latitude or longitude come first?", `<p>Both orders exist, and mixing them up is a common bug. People mostly say latitude first. But GeoJSON, PostGIS, MongoDB and Redis want longitude first, like x before y. Often nothing complains when you swap them: Berlin (52.5 north, 13.4 east) then lies in the sea near Yemen. So use the names <code>lat</code> and <code>lon</code> instead of a bare pair of numbers, and test with a place that you know.</p>`],
["Why does H3 use hexagons? Squares are so much simpler.", `<p>A square has two kinds of neighbours: four at its sides, and four at its corners, which are about 1.4 times as far away. A hexagon has six, all about equally far. That helps when you compare cells with their neighbours, for example the demand for taxis. There is a price: four small squares fill a big square exactly, but small hexagons never fill a big hexagon exactly. For a plain "what is near me?", squares do the job just as well.</p>`],
["How exact does a stored position have to be?", `<p>One degree of latitude is about 111 km. So five decimal places are about one metre, and six are about 10 centimetres. The position from a phone is often several metres off, so even more digits only look exact. Sometimes fewer are better: if other people can see the position, round it. Two decimal places, about one kilometre, show the part of town but not the front door.</p>`],
["My delivery areas are shapes, not points. Does this still work?", `<p>Yes, with the same two moves: first a cheap filter, then the exact check. PostGIS uses an <b>R-tree</b>: it draws a box around each shape, and bigger boxes around boxes that are close together. For an address, it follows only the boxes that contain it. Then it checks exactly whether the address is inside the shape. Another way is to cover each shape with cells and store their names. S2 and H3 have functions for that.</p>`]],
myth:[
["One degree is the same distance everywhere", `Only from south to north: there, a degree is about 111 km. From west to east it's about 111 km at the equator, half of that in Oslo, and nothing at the poles: the lines of longitude come closer and closer until they meet. So don't sort places by the difference in degrees. Turn it into metres first.`],
["A geohash is a hash, so nobody can tell the place from it", `The name misleads. A password hash is made so that nobody can turn it back. A geohash is only another way to write where something is, and everybody can decode it. With nine characters, the cell is at most about 5 metres wide. So treat it like an address.`],
["The smaller the cells, the faster the search", `Small cells hold few places, but you need more of them. With cells of 100 metres and a search 5 km around you, you need a block of 101 × 101 cells. If you ask for each of them, that's more than 10,000 look-ups, and in the countryside nearly all come back empty. The size has to fit the usual search.`],
["This is only useful for maps", `The same trick helps whenever you look for neighbours. Many games cut their world into squares: to find out who bumps into whom, they compare each figure only with those in its own square and the ones around it, not with everybody.`]]});
// ==== hld.microservices ====
MORE({id:"hld.microservices",
wk:{t:"Where to cut a shop into services: count who has to act",
h:`<p>A web shop is one program. Its three teams wait for each other before every release, so they want three services. The code has three areas: <code>search</code>, <code>cart</code> and <code>pay</code>. Each area has a page, rules and a table. Here are the last six changes, and the parts they touched:</p>
<table class="trace"><tr><th>change</th><th>parts</th></tr>
<tr><td>photos</td><td>search: page, rules, table</td></tr>
<tr><td>gift wrap</td><td>cart: page, rules, table</td></tr>
<tr><td>sorting</td><td>search: page, rules</td></tr>
<tr><td>new card</td><td>pay: page, rules</td></tr>
<tr><td>vouchers</td><td>cart: page, rules<br>pay: rules</td></tr>
<tr><td>receipts</td><td>pay: page, rules, table</td></tr></table>
<p>Where should the cuts go?</p>`,
steps:[
["1. The obvious cut: by kind of work", `<p>One service for all pages, one for all rules, one for all tables. It looks tidy, like a drawer with one box for forks, one for knives and one for spoons.</p>
<p>Now follow one change: every search result should show a photo. The table needs a place for the photo. The rules have to read it. The page has to show it. That is <b>three services for one small wish</b>: three releases in the right order, and three teams that have to agree.</p>
<p>Go through the list: not one change gets by with a single service. The teams still wait for each other, and now there is a network between them as well.</p>`],
["2. What to count", `<p>The goal was to release without waiting. So measure exactly that. For each change, count <b>how many services have to act</b>. If it is 1, one team can do it alone. If it is 2 or more, teams have to plan it together.</p>
<p>Then compare the cuts: with which one can the most changes go out alone?</p>`],
["3. Two other cuts", `<p><b>By area:</b> one service for search, one for the cart, one for payment. Each has its own page, its own rules and its own table. This is what "split by business capability" means.</p>
<p><b>By area, but with one shared database:</b> less work at first, because the tables stay where they are. But now every service may read every table. When a table changes, all three teams have to check that their code still works. So a changed table counts for all three services.</p>`],
["4. Trace it", `<table class="trace"><tr><th>change</th><th>by kind</th><th>by area, one database</th><th>by area, own tables</th></tr>
<tr><td>photos</td><td>3</td><td>3</td><td>1</td></tr>
<tr><td>gift wrap</td><td>3</td><td>3</td><td>1</td></tr>
<tr><td>sorting</td><td>2</td><td>1</td><td>1</td></tr>
<tr><td>new card</td><td>2</td><td>1</td><td>1</td></tr>
<tr><td>vouchers</td><td>2</td><td>2</td><td>2</td></tr>
<tr><td>receipts</td><td>3</td><td>3</td><td>1</td></tr>
<tr><td>alone</td><td>0</td><td>2</td><td>5</td></tr></table>
<p>The last row counts the 1s above it: the changes that one team can release alone. By area and with own tables, that is five of six. The shared database throws most of it away again: only sorting and the new card are left. This is called a <b>distributed monolith</b>: three services on paper, and still half of the changes need all three teams.</p>`],
["5. The code", `<pre><code class="py">def alone(changes, who_acts):
    count = 0
    for parts in changes:
        acting = set()
        for part in parts.split():
            acting |= who_acts(part)
        if len(acting) == 1:
            count += 1
    return count

def by_kind(part):
    return {part.split(".")[1]}

def one_database(part):
    area, kind = part.split(".")
    return {"search", "cart", "pay"} if kind == "table" else {area}

def by_area(part):
    return {part.split(".")[0]}

changes = ["search.page search.rules search.table",  # photos
           "cart.page cart.rules cart.table",        # gift wrap
           "search.page search.rules",               # sorting
           "pay.page pay.rules",                     # new card
           "cart.page cart.rules pay.rules",         # vouchers
           "pay.page pay.rules pay.table"]           # receipts
cuts = [by_kind, one_database, by_area]
[alone(changes, cut) for cut in cuts]  # -&gt; [0, 2, 5]</code></pre>
<p>Each cut is a function: it gets a part and says who has to act when this part changes. <code>|=</code> adds these names to the set, and a set holds each name only once.</p>`],
["6. The change that still needs two teams", `<p>Vouchers touch the cart and the payment. Two services never switch at the same second, so the teams don't even try. They go one after the other:</p>
<ol><li>Payment learns to accept a voucher. An order without one still works.</li><li>Then the cart starts to send vouchers.</li></ol>
<p>Between the two releases nothing is broken. The other way round, the cart would send something that payment doesn't know yet.</p>
<p>One such change in six is fine. If the cart and the payment turned up together in most changes, they should stay <b>one</b> service.</p>`],
["7. What the count doesn't tell you", `<p>Leave everything in one service, and all six changes need only one. So the count says <b>where</b> to cut, not <b>whether</b> to cut. That reason has to come from somewhere else: here from three teams that queue for one release. The count doesn't show the price either. Calls between the areas now cross the network, and each one can fail.</p>
<p>The program looks at each touched part once: O(n) for n parts. Test a change that touches nothing: it must not count as alone. And test a new look for all three pages. Here the cut by kind wins, with 1 service against 3. Such changes exist, but most wishes go through one area, from the page down to the table. In a real project you don't have to guess: the history in version control shows what was changed together.</p>`]]},
faq:[
["How small should a microservice be?", `<p>Lines of code don't matter. A good size is one piece of the business that one team can change and release alone, like payment. A service is too small if it has to be released together with another one again and again, or if it can't answer anything without asking others first. Then join the two. One team can look after several services, but one service shouldn't belong to several teams.</p>`],
["Does every service need its own database server?", `<p>No. What counts is that nobody else touches its tables. Several services can live on one database server, each with its own set of tables (a schema) and its own login, which can't open the tables of the others. That is cheaper, and you can move one out later. The catch: they share the power of that server, and when it is down, they all stop.</p>`],
["How do I show data from two services on one page?", `<p>You can't write a JOIN any more, because the tables belong to different services. There are two ways. Ask both services and put the answers together: always fresh, but every call can fail. Or keep a copy of the few fields you need, and update it when the other service sends an event: fast, but the copy can be a little behind. Long lists and reports usually go the second way.</p>`],
["Should a service call another one, or send it a message?", `<p>Ask yourself: do I need the answer to go on? The cart needs the price now, so it calls and waits, with a timeout. The email about the order can leave a minute later, so a message in a queue is better. It waits there until the email service has time, even if that service is down for a while.</p>`],
["We have a monolith. How do we take a service out of it?", `<p>One piece at a time, while everything keeps running. Choose an area with few ties to the rest. First tidy up inside the monolith: other code may use this area only through a few functions, and no longer through its tables. Then build the service, move the data, and let a router in front send these requests to it. When it runs well, delete the old code. After each piece, ask whether the next one is worth it. This way of working is called the <b>strangler fig</b> pattern.</p>`]],
myth:[
["A monolith can't handle many users", `You can run many copies of it behind a load balancer. The limit comes later, and usually from the one database, or from too many people working on one program. Services help when one part needs far more machines than the rest.`],
["A monolith is messy code, and microservices are clean code", `The words only say how the code is released: in one piece or in many. A monolith can have very clear modules. And if you split messy code, you get the same mess, now with a network in between.`],
["When one service fails, the others just carry on", `Only if they are built for it. A caller that waits without a timeout soon has all its threads waiting, and then it is down as well. What keeps them apart is a timeout and a plan B for every call.`],
["It runs in Docker containers, so it is microservices", `A container is only a way to pack and start a program. A monolith can run in one too, even in ten copies. A microservice has its own job and its own data, and it is released on its own.`]]});
