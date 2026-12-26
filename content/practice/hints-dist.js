// Distributed systems: each lesson's exercise (fill the blanks / fix the bugs), modelled in small,
// deterministic Python, and 3-level hints for the lessons' existing problems: what you need to know,
// how it connects to this problem, then the plan.
{
// ---------- dist.intro ----------
P({id:"xe1",tp:"sysd",c:"dist.intro",t:"Retries that don't double-charge (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`Three helpers for calling a payment server over an unreliable network. <code>backoff(base, cap, attempt, jitter)</code> is the wait before retry number <code>attempt</code>: <code>base · 2<sup>attempt</sup></code>, never more than <code>cap</code>, then multiplied by <code>jitter</code> (a fraction from 0 to 1 the caller picks at random). <code>pay(server, fates, amount, order_id)</code> retries a charge: <code>fates</code> says what happens to each attempt (<code>"ok"</code>, <code>"lost_request"</code> = never arrived, <code>"lost_reply"</code> = done but the answer was lost); it returns the number of attempts used, or −1 if none succeeded. The customer must be charged <b>at most once</b>. <code>has_majority(group, cluster_size)</code> says whether a group of nodes is a strict majority of the cluster. There are <b>three bugs</b>.`,
sig:"backoff(base, cap, attempt, jitter) / pay(server, fates, amount, order_id) / has_majority(group, cluster_size)",
st:R`def backoff(base, cap, attempt, jitter):
    return max(cap, base * 2 ** attempt) * jitter

class Server:
    def __init__(self, balance):
        self.balance = balance
        self.done = {}               # idempotency key -> saved result

    def charge(self, key, amount):
        if key in self.done:
            return self.done[key]
        self.balance -= amount
        self.done[key] = self.balance
        return self.balance

def pay(server, fates, amount, order_id):
    for i, fate in enumerate(fates):
        key = order_id + "-" + str(i)
        if fate == "lost_request":
            continue
        server.charge(key, amount)
        if fate == "ok":
            return i + 1
    return -1

def has_majority(group, cluster_size):
    return len(group) >= cluster_size // 2`,
setup:R`def run_pay(fates, amount=30):
    s = Server(100)
    n = pay(s, fates, amount, "order-7")
    return (n, s.balance)`,
T:[["backoff(100, 1000, 2, 1.0)","400.0"],["backoff(100, 1000, 6, 0.5)","500.0"],["run_pay(['lost_reply', 'lost_reply', 'ok'])","(3, 70)"],["run_pay(['lost_request', 'ok'])","(2, 70)"],["run_pay(['lost_request', 'lost_reply'])","(-1, 70)"],["has_majority(['a', 'b', 'c'], 5)","True"],["has_majority(['a', 'b'], 4)","False"]],
h:["Should the wait ever be bigger than the cap?","Two attempts for the same order must look like the same operation to the server.","Is half of the cluster a majority?"],
hz:["A capped backoff takes the smaller of the cap and the doubled wait. An idempotency key must name the <b>logical operation</b>, not the attempt, so the server can spot a repeat. A strict majority means more than half.","With <code>max</code> every wait is at least the cap. A key that includes the attempt number is different every time, so a lost reply followed by a retry charges twice. <code>&gt;= n // 2</code> lets 2 of 4 (a tie) count, and two such halves could both decide.","Use <code>min(cap, base * 2 ** attempt)</code>; make the key from <code>order_id</code> alone (same for every attempt); and return <code>len(group) * 2 &gt; cluster_size</code>."],
sol:R`def backoff(base, cap, attempt, jitter):
    return min(cap, base * 2 ** attempt) * jitter

class Server:
    def __init__(self, balance):
        self.balance = balance
        self.done = {}               # idempotency key -> saved result

    def charge(self, key, amount):
        if key in self.done:
            return self.done[key]
        self.balance -= amount
        self.done[key] = self.balance
        return self.balance

def pay(server, fates, amount, order_id):
    key = order_id                   # one key for the whole logical operation
    for i, fate in enumerate(fates):
        if fate == "lost_request":
            continue
        server.charge(key, amount)
        if fate == "ok":
            return i + 1
    return -1

def has_majority(group, cluster_size):
    return len(group) * 2 > cluster_size`,
why:`A timeout can't tell you whether the work happened, so the retry has to be harmless: the same key makes the server return its saved result. Backoff must be capped, and jitter spreads clients out. Only a strict majority may decide, because two strict majorities of one cluster always share a node, while two halves don't.`,
w:["Retry with a new request each time and hope the first one failed.","Same key for every attempt, capped backoff with jitter, strict majority for decisions.",["backoff: min(cap, base·2^attempt) × jitter","pay: build the key once from order_id","The server's done-table turns repeats into no-ops","has_majority: size × 2 &gt; cluster size"],"Putting the attempt number into the idempotency key, which makes every retry look new."]});

PX("sd60",{cons:["1 ≤ len(attempts) ≤ 100","Each attempt is \"ok\", \"lost_request\" or \"lost_response\""],hz:[
"The client only sees \"reply\" or \"no reply\". The server, though, does the work whenever the request <b>arrives</b>, whether or not the reply makes it back. An idempotent server charges each key at most once.",
"So count the attempts the server actually processed: those whose request arrived (\"ok\" and \"lost_response\"). Without idempotency every one of them is a charge; with it, all of them collapse into at most one.",
"Count attempts that are \"ok\" or \"lost_response\". Return that count, or <code>min(count, 1)</code> when idempotent is True."]});
PX("zd1",{cons:["1 ≤ len(nodes) ≤ 1000","Links are undirected and only join listed nodes"],hz:[
"The groups that can still talk are the <b>connected components</b> of a graph whose nodes are servers and whose edges are working links. A strict majority means more than half of <b>all</b> nodes, not of the nodes you can see.",
"Build an adjacency set for every node (each link goes both ways), then flood out from each unvisited node with a stack or BFS to collect its group. At most one group can be bigger than half, so check each group's size against the whole cluster.",
"partitions: for each node not yet seen, run DFS collecting its component, sort it, and append; return the sorted list of groups. has_quorum: return the first group with <code>len(g) * 2 &gt; len(nodes)</code>, else None."]});
PX("lq9",{cons:["Up to 10⁴ events, in time order","lease ≥ 1"],hz:[
"A lease is a lock that expires on its own, which is how a lock service survives a crashed holder. A <b>fencing token</b> is a number that grows with every grant; the storage rejects any write carrying a token lower than the highest it has seen, so a paused \"zombie\" holder can't overwrite newer data.",
"Track three things for the lock (holder, when it was granted, the next token) and two for the storage (highest token seen, current value). A write uses the token the client was last granted, which may be stale; the storage, not the client, decides by comparing tokens.",
"Loop over events. acquire: if no holder or <code>t &gt;= granted_at + lease</code>, make the client the holder at time t and give it <code>next_token</code> (then increment). write: look up the client's last token; if it exists and is ≥ highest, accept (update highest and value), otherwise append <code>(client, value)</code> to rejected. Return <code>(value, rejected)</code>."]});
PX("bdist-intro-1",{hz:[
"Exponential backoff doubles the wait after every failure: <code>base * 2 ** attempt</code>. A cap stops it growing forever.",
"The wait is the doubled value unless that is larger than the cap, so it is the smaller of the two.",
"Return <code>min(cap, base * 2 ** attempt)</code>."]});
PX("bdist-intro-2",{hz:[
"A retry loop tries up to a maximum number of times and stops at the first success. Before every attempt except the first it waits, using the given backoff with the number of earlier retries.",
"Attempt i (counting from 0) waits <code>backoff(base, cap, i - 1)</code> when i ≥ 1; keep a running total of waits. If there are fewer results than attempts, the missing ones aren't \"ok\".",
"Loop i over <code>range(max_attempts)</code>: add the backoff when i &gt; 0; if i is a valid index and <code>results[i] == \"ok\"</code>, return <code>(\"ok\", total)</code>. After the loop return <code>(\"gave up\", total)</code>."]});
PX("bdist-intro-3",{hz:[
"A server can only dedupe retries if they carry the same key. A \"lost_request\" never reached it; a \"lost_reply\" was processed even though the client saw a timeout.",
"Walk the attempts the client actually makes (at most max_attempts). Every attempt that reached the server is a charge unless its key was seen before: with use_key the key is the same for all attempts, without it every attempt is new. Stop at the first \"ok\".",
"Keep a <code>seen</code> set and a total. For each attempt up to <code>min(max_attempts, len(fates))</code>: if the fate isn't \"lost_request\", use key <code>\"k1\"</code> (with keys) or the attempt number (without), and add the amount if it's new. On \"ok\" set the outcome and break. Return <code>(total, outcome)</code>."]});

// ---------- dist.consistency ----------
P({id:"xe2",tp:"sysd",c:"dist.consistency",t:"Replica reads, sessions and causal order (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`A leader keeps a <b>log</b> of <code>(key, value)</code> writes; each replica has applied some prefix of it. <code>apply_upto(log, upto)</code> returns the data a replica holds after applying the first <code>upto</code> entries (a linearizable read would use the whole log). <code>pick_replica(progress, token)</code> gives <b>read-your-writes</b>: <code>token</code> is the log length right after the user's last write; return the first replica (in name order) that has applied at least that many entries, or <code>"leader"</code>. <code>monotonic(versions)</code> is True if a user's reads never go back to an older version. <code>causal_ok(order, parent)</code> is True if every reply in <code>order</code> comes after the message it answers (<code>parent</code> maps reply → message). Fill the blanks.`,
sig:"apply_upto(log, upto) / pick_replica(progress, token) / monotonic(versions) / causal_ok(order, parent)",
st:R`def apply_upto(log, upto):
    data = {}
    for key, value in log[:___]:
        data[key] = value
    return data

def pick_replica(progress, token):
    for name in sorted(progress):
        if progress[name] ___ token:
            return name
    return ___

def monotonic(versions):
    return all(versions[i] ___ versions[i + 1] for i in range(len(versions) - 1))

def causal_ok(order, parent):
    pos = {m: i for i, m in enumerate(order)}
    return all(pos[p] ___ pos[m] for m, p in parent.items())`,
T:[["apply_upto([('x', 1), ('y', 2), ('x', 3)], 2)","{'x': 1, 'y': 2}"],["apply_upto([('x', 1), ('y', 2), ('x', 3)], 3)","{'x': 3, 'y': 2}"],["pick_replica({'b': 5, 'a': 3, 'c': 7}, 4)","'b'"],["pick_replica({'a': 4}, 4)","'a'"],["pick_replica({'a': 1, 'b': 2}, 3)","'leader'"],["monotonic([1, 2, 2, 5])","True"],["monotonic([1, 3, 2])","False"],["causal_ok(['q', 'like', 'reply'], {'reply': 'q'})","True"],["causal_ok(['reply', 'q'], {'reply': 'q'})","False"]],
h:["Which part of the log has the replica applied?","A replica that has applied exactly the user's write is fine.","Equal versions in a row are allowed."],
hz:["A replica's data is the result of replaying a <b>prefix</b> of the leader's log. Read-your-writes means only a replica that has caught up to the user's last write may answer. Monotonic reads forbids going to an older version; causal order means a cause is delivered before its effect.","Slice the log up to <code>upto</code>. A replica qualifies when its progress is at least the token; if none does, the leader always has everything. Consecutive versions may stay the same or grow. The parent's position in the order must be smaller than the reply's.","Blanks: <code>upto</code>; <code>&gt;=</code> and <code>\"leader\"</code>; <code>&lt;=</code>; <code>&lt;</code>."],
sol:R`def apply_upto(log, upto):
    data = {}
    for key, value in log[:upto]:
        data[key] = value
    return data

def pick_replica(progress, token):
    for name in sorted(progress):
        if progress[name] >= token:
            return name
    return "leader"

def monotonic(versions):
    return all(versions[i] <= versions[i + 1] for i in range(len(versions) - 1))

def causal_ok(order, parent):
    pos = {m: i for i, m in enumerate(order)}
    return all(pos[p] < pos[m] for m, p in parent.items())`,
why:`Replicas differ only in how much of the log they have applied, so a stale read is simply a read from a shorter prefix. Remembering where your last write landed is enough to get read-your-writes cheaply, without making every read linearizable.`,
w:["Read from any replica and hope it's up to date.","Replicas hold log prefixes; sessions carry a log position; orders are checked with positions.",["apply_upto: replay log[:upto]","pick_replica: first replica with progress ≥ token, else the leader","monotonic: each version ≤ the next","causal_ok: parent's position &lt; reply's position"],"Using &gt; instead of ≥, which skips a replica that has applied exactly the user's write."]});

PX("sd61",{cons:["1 ≤ len(history) ≤ 10⁴","Versions are non-negative ints"],hz:[
"Read-your-writes: no read may return a version older than the client's own latest write. Monotonic reads: no read may return a version older than one the client already read. Both are about remembering a high-water mark.",
"Walk the history once keeping two maxima: the newest version written and the newest version read so far. Each read is compared against both; a write only raises the written maximum.",
"Keep <code>wrote = read = 0</code> and a set of broken names. For a write, raise <code>wrote</code>. For a read v: if v &lt; wrote add \"read-your-writes\", if v &lt; read add \"monotonic-reads\", then raise <code>read</code>. Return the sorted list."]});
PX("zd2",{cons:["1 ≤ len(arrivals) ≤ 1000","Every dependency eventually arrives"],hz:[
"Causal delivery holds back a message until everything it depends on has been delivered. Delivering one message can make others ready, which can make still others ready: a chain reaction.",
"Keep a set of delivered ids and a list of held messages in arrival order. After each arrival, sweep the held list repeatedly, delivering any message whose deps are all delivered, until a full sweep delivers nothing.",
"For each arrival append it to <code>held</code>; then loop: <code>progress = False</code>; for each held message (over a copy) whose <code>set(deps) &lt;= done</code>, remove it, add to <code>done</code>, append to the order, set progress. Stop when no progress. Return the order."]});
PX("lq1",{cons:["0 ≤ len(versions) ≤ 10⁵"],hz:[
"Monotonic reads means the versions a user sees never go down. To spot the first step back you only need the newest version seen so far.",
"A read goes backwards if it is smaller than the maximum of all earlier reads (not just the previous one). Update the maximum after each read.",
"Loop with <code>enumerate</code>, keeping <code>best</code> (None at first). If best isn't None and v &lt; best, return i. Otherwise set best to max(best, v). Return −1 at the end."]});
PX("lq10",{cons:["At most 7 operations","One register, initial value 0"],hz:[
"A history is linearizable if some total order of the operations (1) keeps every \"a finished before b started\" pair in that order, and (2) makes every read return the latest write before it. With 7 operations, trying all orders (7! = 5040) is fine.",
"Use <code>itertools.permutations</code> to generate candidate orders. Reject an order that puts b before a when <code>a.end &lt; b.start</code>. Otherwise replay it on a register starting at 0 and check every read.",
"For each permutation: build a position map; skip it if any pair breaks the real-time rule. Replay: a write sets cur, a read must equal cur. If a permutation passes, return True; after trying all, return False."]});
PX("bdist-consistency-1",{hz:[
"A replica rebuilds its data by replaying the leader's log in order; a later write to the same key overwrites an earlier one.",
"Only the first <code>upto</code> entries have been applied, so replay just that slice into a dict.",
"Loop over <code>log[:upto]</code> and set <code>out[k] = v</code>; return out."]});
PX("bdist-consistency-2",{hz:[
"A stale read returns a value different from the leader's current one. The leader's state is the full log replayed; a replica's state is a prefix.",
"Compute the leader's state once with state on the whole log. For each read, compute the replica's state from its progress and compare the key's value with the leader's.",
"leader = state(log, len(log)). For each (r, key): seen = state(log, progress[r]).get(key); append <code>(seen, seen != leader.get(key))</code>. Return the list."]});
PX("bdist-consistency-3",{hz:[
"Read-your-writes can be provided cheaply: remember where your last write landed in the log and only read from replicas that have applied at least that much.",
"Try the replicas in the given order and use the first whose progress is ≥ last. The leader always has everything, so it's the fallback.",
"Loop over order: if progress[r] ≥ last, return <code>(r, state(log, progress[r]).get(key))</code>. Otherwise return <code>(\"leader\", state(log, len(log)).get(key))</code>."]});

// ---------- dist.quorum ----------
P({id:"xe3",tp:"sysd",c:"dist.quorum",t:"Quorum reads with versions and repair (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`<code>replicas</code> maps a name to a dict <code>key → (version, value)</code>. <code>overlaps(n, r, w)</code> says whether every read set must meet every write set. <code>read(replicas, key, ask, r)</code> asks the first <code>r</code> replicas in <code>ask</code> (a missing key counts as <code>(0, None)</code>), returns the value with the <b>highest version</b>, and does <b>read repair</b>: every asked replica with an older version gets the newest <code>(version, value)</code>. <code>survives(n, r, w)</code> returns <code>(read failures, write failures)</code>: how many replicas can be down while reads, and writes, still succeed. There are <b>three bugs</b>.`,
sig:"overlaps(n, r, w) / read(replicas, key, ask, r) / survives(n, r, w)",
st:R`def overlaps(n, r, w):
    return r + w >= n

def read(replicas, key, ask, r):
    answers = [(name, replicas[name].get(key, (0, None))) for name in ask[:r]]
    newest = max(answers, key=lambda a: a[1][1])[1]
    for name, vv in answers:
        if vv[0] < newest[0]:
            replicas[name][key] = newest
    return newest[1]

def survives(n, r, w):
    return (n - w, n - r)`,
setup:R`def demo(ask, r):
    reps = {"a": {"k": (2, "apple")}, "b": {"k": (1, "zebra")}, "c": {}}
    v = read(reps, "k", ask, r)
    return (v, reps)`,
T:[["overlaps(3, 2, 2)","True"],["overlaps(4, 2, 2)","False"],["overlaps(5, 1, 5)","True"],["demo(['b', 'a'], 2)","('apple', {'a': {'k': (2, 'apple')}, 'b': {'k': (2, 'apple')}, 'c': {}})"],["demo(['c', 'b', 'a'], 2)","('zebra', {'a': {'k': (2, 'apple')}, 'b': {'k': (1, 'zebra')}, 'c': {'k': (1, 'zebra')}})"],["survives(5, 2, 4)","(3, 1)"],["survives(3, 2, 2)","(1, 1)"]],
h:["With N = 4, can two groups of 2 be disjoint?","What should max compare: the version or the value?","Reads need R replicas up; how many may be down?"],
hz:["The overlap rule is strict: R + W must be <b>greater</b> than N. The newest answer is chosen by its version number. A read needs R live replicas, so it survives N − R failures; a write needs W, so it survives N − W.","With R + W = N the read and write sets can be disjoint (2 + 2 of 4). <code>a[1][1]</code> is the value, so \"zebra\" beats \"apple\" alphabetically even though it's older. And the tuple from survives has its two parts swapped.","Use <code>r + w &gt; n</code>; compare answers by <code>a[1][0]</code> (the version); return <code>(n - r, n - w)</code>."],
sol:R`def overlaps(n, r, w):
    return r + w > n

def read(replicas, key, ask, r):
    answers = [(name, replicas[name].get(key, (0, None))) for name in ask[:r]]
    newest = max(answers, key=lambda a: a[1][0])[1]
    for name, vv in answers:
        if vv[0] < newest[0]:
            replicas[name][key] = newest
    return newest[1]

def survives(n, r, w):
    return (n - r, n - w)`,
why:`R + W &gt; N is what makes a read meet the latest write, and the version number is what tells the reader which answer that is. Read repair then spreads the newest version to the stale replicas the read happened to touch.`,
w:["Trust whichever replica answers first.","Overlap by counting, pick by version, repair what you saw.",["overlaps: r + w &gt; n","read: max by version, then copy it to older replicas","survives: reads lose N − R, writes lose N − W"],"Choosing the newest answer by its value or by a wall-clock timestamp."]});

PX("sd62",{cons:["1 ≤ r, w ≤ n ≤ 100"],hz:[
"Reads meet the latest write when R + W &gt; N. Two writes can't both succeed on disjoint replica sets when W &gt; N/2. An operation that needs k replicas still works with N − k of them down.",
"Each field is a direct formula on n, r and w, so no simulation is needed: two comparisons and two subtractions.",
"Return <code>{\"overlap\": r + w &gt; n, \"no_conflicting_writes\": w &gt; n / 2, \"write_tolerates\": n - w, \"read_tolerates\": n - r}</code>."]});
PX("zd3",{cons:["1 ≤ n ≤ 50"],hz:[
"A safe setting needs both r + w &gt; n (reads overlap writes) and 2w &gt; n (writes overlap each other). A read needing r replicas tolerates n − r failures; a write tolerates n − w.",
"Try every pair from 1 to n for both values and keep those meeting both rules; then sort with a key of (r + w, r).",
"choices: a comprehension over r and w in <code>range(1, n + 1)</code> with both conditions, sorted by <code>lambda p: (p[0] + p[1], p[0])</code>. tolerates: return <code>(n - r, n - w)</code>."]});
PX("lq8",{cons:["1 ≤ r ≤ len(ask) ≤ 100"],hz:[
"A quorum read collects R answers, returns the one with the highest version, and can repair: any answering replica that sent an older version gets the newest one written back.",
"Filter <code>ask</code> to the live replicas and keep the first r. If there aren't r of them, the read fails before touching anything. Otherwise compare answers by version (the first item of the tuple).",
"answered = live names from ask, first r. If fewer than r, return None. best = max of their (version, value) by version. For each answered replica with a lower version, set it to best. Return best's value."]});
PX("lq11",{cons:["1 ≤ n ≤ len(ring) ≤ 1000"],hz:[
"A <b>sloppy quorum</b> keeps writes available when home replicas are down: the write goes to the next healthy nodes on the ring instead, each storing a <b>hint</b> naming the home node it stands in for (hinted handoff).",
"First list the n home nodes (indices start … start + n − 1, wrapping). Live homes store the write with no hint. For each dead home in order, keep walking forward from just past the home range to find a live node not used yet; it stores the write with that home as its hint. A walk can't go around more than once.",
"homes = the n ring entries from start. targets = live homes with None. used = set(homes); pos = start + n. For each dead home: while pos &lt; start + len(ring), take ring[pos % size], advance pos, and if it's live and unused, mark it used, append (cand, home), break. Return (targets, len(targets) ≥ w)."]});
PX("bdist-quorum-1",{hz:[
"A quorum write sends the value to the replicas it can reach and succeeds when at least W of them store it.",
"Every live replica stores <code>(version, value)</code> under the key; success depends only on how many live replicas there were.",
"Loop over live setting <code>replicas[n][key] = (version, value)</code>; return <code>len(live) &gt;= w</code>."]});
PX("bdist-quorum-2",{hz:[
"A quorum read asks R replicas and returns the answer with the highest version. Tuples compare by their first item, so <code>max</code> of (version, value) pairs picks the newest.",
"Only the first r names in <code>ask</code> answer, and some may not have the key at all; skip those. With no answers, return None.",
"Collect <code>replicas[n][key]</code> for n in <code>ask[:r]</code> when the key is present; return <code>max(answers)[1]</code>, or None if the list is empty."]});
PX("bdist-quorum-3",{hz:[
"Anti-entropy is the background repair of a leaderless store: compare replicas and copy the newest version of every key to every replica that lacks it.",
"First find, across all replicas, the highest-version pair for each key. Then visit every replica and every key, overwriting missing or older entries, and count the changes.",
"Build <code>best</code>: for each replica's (k, vv), keep vv if k is new or its version is higher. Then for each replica and each (k, vv) in best: if k is missing or older, set it and add 1. Return the count."]});

// ---------- dist.consensus ----------
P({id:"xe4",tp:"sysd",c:"dist.consensus",t:"A tiny Raft: votes, elections and commits (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Four pieces of Raft. <code>majority(n)</code> is the number of votes that is more than half of n. <code>vote(voter, cand)</code> decides one vote: <code>voter</code> is a dict with <code>term</code>, <code>voted_for</code>, <code>last_term</code> and <code>last_index</code>; <code>cand</code> is <code>(id, term, last_term, last_index)</code>. A newer term resets the voter's vote; the voter refuses a stale term, a second candidate in the same term, or a candidate whose log is <b>less up to date</b> (compare (last term, last index) pairs). <code>elect(cand, voters)</code> is True if the candidate, voting for itself, wins a majority of the whole cluster. <code>commit_index(match, log_terms, current_term)</code>: <code>match</code> holds the highest index each server (leader included) has stored, and <code>log_terms[i - 1]</code> is the term of entry i; return the highest index stored on a majority whose entry is from the current term (0 if none). Fill the blanks.`,
sig:"majority(n) / vote(voter, cand) / elect(cand, voters) / commit_index(match, log_terms, current_term)",
st:R`def majority(n):
    return n // 2 + ___

def vote(voter, cand):
    cid, term, last_term, last_index = cand
    if term < voter["term"]:
        return False
    if term > voter["term"]:
        voter["term"], voter["voted_for"] = term, None
    if voter["voted_for"] not in (None, cid):
        return False
    if (last_term, last_index) ___ (voter["last_term"], voter["last_index"]):
        return False
    voter["voted_for"] = cid
    return True

def elect(cand, voters):
    votes = 1 + sum(1 for v in voters if vote(v, cand))
    return votes >= majority(len(voters) + ___)

def commit_index(match, log_terms, current_term):
    n = sorted(match, reverse=True)[len(match) // 2]
    while n > 0 and log_terms[n - 1] ___ current_term:
        n -= 1
    return n`,
setup:R`def V(term, voted_for, last_term, last_index):
    return {"term": term, "voted_for": voted_for, "last_term": last_term, "last_index": last_index}`,
T:[["[majority(3), majority(4), majority(5)]","[2, 3, 3]"],["vote(V(2, None, 2, 5), ('c', 3, 2, 5))","True"],["vote(V(3, None, 2, 5), ('c', 3, 1, 9))","False"],["vote(V(3, 'x', 1, 1), ('c', 3, 2, 2))","False"],["vote(V(4, None, 1, 1), ('c', 3, 2, 2))","False"],["vote(V(3, 'x', 1, 1), ('c', 4, 2, 2))","True"],["elect(('c', 3, 2, 5), [V(2, None, 2, 5), V(3, 'x', 2, 5), V(2, None, 3, 1), V(1, None, 1, 9)])","True"],["elect(('c', 3, 2, 5), [V(3, 'x', 2, 5), V(2, None, 3, 1), V(4, None, 1, 1)])","False"],["commit_index([5, 5, 4, 2, 1], [1, 1, 2, 3, 3], 3)","4"],["commit_index([5, 5, 3, 2, 1], [1, 1, 2, 3, 3], 3)","0"]],
h:["More than half of 4 is 3.","When is the candidate's log behind the voter's?","Who else counts in the cluster size?"],
hz:["A strict majority of n is <code>n // 2 + 1</code>. Raft compares logs by last term first, then last index; tuples in Python compare exactly that way. A leader may only commit (by counting) entries from its own term.","The vote is refused when the candidate's (last term, last index) is smaller than the voter's. The cluster is the voters plus the candidate itself. The majority index can land on an entry from an older term; then step down until you reach one from the current term (or 0).","Blanks: <code>1</code>; <code>&lt;</code>; <code>1</code>; <code>!=</code>."],
sol:R`def majority(n):
    return n // 2 + 1

def vote(voter, cand):
    cid, term, last_term, last_index = cand
    if term < voter["term"]:
        return False
    if term > voter["term"]:
        voter["term"], voter["voted_for"] = term, None
    if voter["voted_for"] not in (None, cid):
        return False
    if (last_term, last_index) < (voter["last_term"], voter["last_index"]):
        return False
    voter["voted_for"] = cid
    return True

def elect(cand, voters):
    votes = 1 + sum(1 for v in voters if vote(v, cand))
    return votes >= majority(len(voters) + 1)

def commit_index(match, log_terms, current_term):
    n = sorted(match, reverse=True)[len(match) // 2]
    while n > 0 and log_terms[n - 1] != current_term:
        n -= 1
    return n`,
why:`Every safety property here comes from majorities overlapping: one vote per term means two candidates can't both collect a majority, and the up-to-date check means the winner's log already contains every committed entry. Counting only current-term entries avoids a subtle case where an old entry on a majority could still be overwritten.`,
w:["Let the first node that notices a problem become leader.","Majorities that overlap, one vote per term, and an up-to-date-log check.",["majority: n // 2 + 1","vote: refuse if the candidate's (last term, last index) is smaller","elect: cluster size is voters + 1","commit: majority index, then step down to a current-term entry"],"Using ≥ half instead of more than half, which lets two candidates win with 4 nodes."]});

PX("sd63",{cons:["1 ≤ len(voters) ≤ 100","Terms and indexes are non-negative ints"],hz:[
"A Raft voter grants a vote only if the candidate's term isn't stale, it hasn't voted for someone else in that term (a higher term clears the old vote), and the candidate's log is at least as up to date: compare (last log term, last log index), which Python tuples do directly.",
"Go through the voters applying the three checks in order. The candidate always votes for itself, so it wins when 1 + granted is more than half of all servers (voters + 1).",
"For each voter: skip if term &lt; vterm; if term &gt; vterm treat voted as None; skip if voted is neither None nor the candidate; grant if <code>(lt, li) &gt;= (vlt, vli)</code>. Return <code>(granted, len(granted) + 1 &gt; (len(voters) + 1) / 2)</code>."]});
PX("sd64",{cons:["0 ≤ old_commit ≤ leader_last ≤ 10⁴","len(log_terms) = leader_last + 1"],hz:[
"An index is stored on a majority when the leader (which has everything) plus the followers whose match index reaches it are more than half the cluster. Raft only commits by counting for entries from the leader's current term; earlier ones become committed along with them.",
"Try candidate indexes from the leader's last entry down to just above the old commit index. The first one that is both on a majority and from the current term is the new commit index; if none qualifies, keep the old one.",
"total = len(match) + 1. For n from leader_last down to old_commit + 1: count = 1 + followers with m ≥ n; if count &gt; total / 2 and log_terms[n] == current_term, return n. Return old_commit."]});
PX("lq2",{cons:["1 ≤ n ≤ 10⁶"],hz:[
"A majority is strictly more than half. The cluster keeps working as long as a majority is still alive.",
"Votes needed = n // 2 + 1; the servers that can fail are everyone else.",
"Return <code>(n // 2 + 1, n - (n // 2 + 1))</code>."]});
PX("lq12",{cons:["Log lengths up to 10⁴","Terms in a log never decrease"],hz:[
"AppendEntries has a consistency check: the follower must already have the leader's entry at prev_index with the same term, or it rejects. If it accepts, conflicting entries (same index, different term) are deleted along with everything after them, and the new entries are appended.",
"Work on a copy. Entry k of the batch belongs at 0-based position prev_index + k. If the copy already has an entry there with the same term, it's a duplicate: skip it. If the term differs, cut the log there and append. The commit index can't go past the last new entry the leader just confirmed.",
"If prev_index &gt; 0 and (the log is too short or its term differs) return (False, copy, commit). Else copy; for each k, entry: i = prev_index + k; if i &lt; len: skip on equal term, else delete from i; append. Return (True, new, max(commit, min(leader_commit, prev_index + len(entries))))."]});
PX("bdist-consensus-1",{hz:[
"An index is \"on a majority\" when more than half of the servers have stored at least that much.",
"Sort the match indexes from highest to lowest. The value at position len // 2 is reached by that server and every server before it in the list, which is a majority.",
"Return <code>sorted(match, reverse=True)[len(match) // 2]</code>."]});
PX("bdist-consensus-2",{hz:[
"Raft's leader finds where a follower's log agrees with its own by probing: it sends prev = next − 1 and the follower accepts only if it has an entry at prev with the same term. Each rejection moves the probe one step back.",
"Start at prev = len(leader) and count rounds. Accept when prev is 0 (an empty prefix always matches) or the follower's log is long enough and its term at prev equals the leader's.",
"rounds = 0; loop: rounds += 1; if prev == 0 or (prev ≤ len(follower) and follower[prev − 1] == leader[prev − 1]) return (rounds, prev); else prev −= 1."]});
PX("bdist-consensus-3",{hz:[
"After the leader finds a follower's match point it overwrites the rest, so every live follower ends with the leader's whole log. A leader commits the highest index on a majority, but only if that entry is from its current term.",
"Sum the rounds find_match takes for each live follower. Build the match list: the leader and live followers have len(leader), down ones 0. Take majority_index of it, then step down while the entry's term isn't the current term.",
"total = 0; matches = [len(leader)]; for each follower: None → append 0; else add find_match's rounds and append len(leader). n = majority_index(matches); while n &gt; 0 and leader[n − 1] != term: n −= 1. Return (total, n)."]});

// ---------- dist.clocks ----------
P({id:"xe5",tp:"sysd",c:"dist.clocks",t:"Lamport and vector clocks (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`<code>lamport_recv(local, received)</code> is a process's Lamport clock after it receives a message stamped <code>received</code>. Vector clocks are dicts node → counter (missing means 0). <code>merge(a, b)</code> is their element-wise maximum (keys in sorted order). <code>compare(a, b)</code> returns <code>"before"</code>, <code>"after"</code>, <code>"equal"</code> or <code>"concurrent"</code>. <code>receive(vc, node, msg_vc)</code> is <code>node</code>'s clock after receiving a message: merge, then tick its own entry. There are <b>three bugs</b>.`,
sig:"lamport_recv(local, received) / merge(a, b) / compare(a, b) / receive(vc, node, msg_vc)",
st:R`def lamport_recv(local, received):
    return max(local, received)

def merge(a, b):
    keys = sorted(set(a) | set(b))
    return {k: min(a.get(k, 0), b.get(k, 0)) for k in keys}

def compare(a, b):
    keys = set(a) | set(b)
    less = any(a.get(k, 0) < b.get(k, 0) for k in keys)
    more = any(a.get(k, 0) > b.get(k, 0) for k in keys)
    if less:
        return "before"
    if more:
        return "after"
    return "equal"

def receive(vc, node, msg_vc):
    out = merge(vc, msg_vc)
    out[node] = out.get(node, 0) + 1
    return out`,
T:[["lamport_recv(4, 9)","10"],["lamport_recv(12, 3)","13"],["merge({'A': 3, 'B': 1}, {'B': 4, 'C': 2})","{'A': 3, 'B': 4, 'C': 2}"],["compare({'A': 1}, {'A': 2, 'B': 1})","'before'"],["compare({'A': 2, 'B': 1}, {'A': 1, 'B': 1})","'after'"],["compare({'A': 1}, {'B': 1})","'concurrent'"],["compare({'A': 2, 'B': 0}, {'A': 2})","'equal'"],["receive({'B': 1}, 'B', {'A': 2})","{'A': 2, 'B': 2}"]],
h:["A receive is an event too.","Merging keeps what either side has seen.","What if a is smaller in one place and bigger in another?"],
hz:["A Lamport receive sets the clock past both the local value and the message's stamp. Merging vector clocks keeps the highest count for each node, because it records everything either side has seen. Two vectors are concurrent when each is bigger somewhere.","<code>max(local, received)</code> forgets to count the receive itself, so it can equal the sender's stamp. <code>min</code> throws away knowledge. And compare checks <code>less</code> on its own, so a vector that is smaller in one entry but bigger in another is wrongly called \"before\".","Return <code>max(local, received) + 1</code>; use <code>max</code> in merge; in compare test <code>less and more</code> first and return \"concurrent\"."],
sol:R`def lamport_recv(local, received):
    return max(local, received) + 1

def merge(a, b):
    keys = sorted(set(a) | set(b))
    return {k: max(a.get(k, 0), b.get(k, 0)) for k in keys}

def compare(a, b):
    keys = set(a) | set(b)
    less = any(a.get(k, 0) < b.get(k, 0) for k in keys)
    more = any(a.get(k, 0) > b.get(k, 0) for k in keys)
    if less and more:
        return "concurrent"
    if less:
        return "before"
    if more:
        return "after"
    return "equal"

def receive(vc, node, msg_vc):
    out = merge(vc, msg_vc)
    out[node] = out.get(node, 0) + 1
    return out`,
why:`Logical clocks never look at the wall clock: they only count events and pass the counts along with messages. That's enough to guarantee causes get smaller stamps than their effects, and vector clocks go further, spotting the concurrent writes that last-write-wins would silently lose.`,
w:["Stamp every event with time.time() and sort by it.","Count events; merge with max on receive; compare entry by entry.",["Lamport receive: max(local, received) + 1","Vector merge: element-wise max","Compare: smaller somewhere and bigger somewhere → concurrent","Receive: merge, then tick your own entry"],"Calling two vectors \"before\" as soon as one entry is smaller, which hides conflicts."]});

PX("sd65",{cons:["Up to 10⁴ events","Every receive's message was sent earlier"],hz:[
"A Lamport clock is a counter per process. Local events and sends add 1 (a send stamps its message with the new value); a receive sets the clock to max(own, stamp) + 1, so effects always get bigger numbers than their causes.",
"You need two dictionaries: each process's current clock and each message's stamp. Process the events in order, update the right process, and record the value assigned.",
"For each event: c = clock.get(p, 0). recv: c = max(c, stamp[msg]) + 1; otherwise c += 1 and, for a send, stamp[msg] = c. Store clock[p] = c and append c."]});
PX("sd66",{cons:["Up to 100 processes per vector","Missing entries mean 0"],hz:[
"Vector clocks compare entry by entry over the union of keys (missing = 0). a is before b when it is ≤ everywhere and &lt; somewhere; if it is smaller in one entry and bigger in another, the events are concurrent. Merge takes the element-wise maximum.",
"Compute two flags over all keys: is a smaller anywhere, is a bigger anywhere. The four combinations map to concurrent, before, after and equal. For merge, take the max per key and drop zeros.",
"compare: keys = set(a) | set(b); less = any(a &lt; b), more = any(a &gt; b); return \"concurrent\" if both, \"before\" if less, \"after\" if more, else \"equal\". merge: for sorted keys take the max, keep nonzero values."]});
PX("lq3",{cons:["0 ≤ len(events) ≤ 10⁵"],hz:[
"Every event ticks a Lamport clock by 1; a receive first jumps the clock up to the message's timestamp if that is higher.",
"Plain events are strings and receives are tuples, so check the type. For a receive, take max(clock, t) before adding 1.",
"clock = 0; for each event: if it's a tuple, clock = max(clock, e[1]); clock += 1; append clock. Return the list."]});
PX("lq13",{cons:["n ≤ 10, up to 200 events","Every receive's message was sent earlier"],hz:[
"Each process keeps a vector with one counter per process. Every event ticks its own entry; a receive first takes the element-wise max with the vector that came with the message. Two events are concurrent when neither vector is ≤ the other in every position.",
"Simulate the events to give each one a vector stamp (copy the list, or later events will change it). Then compare every pair (i, j) with i &lt; j using an \"all ≤\" helper in both directions.",
"clocks = n lists of n zeros; for each event: on recv merge with sent[msg]; tick clocks[p][p]; on send save a copy in sent; append a copy to stamps. Return the pairs (i, j) where neither le(stamps[i], stamps[j]) nor le(stamps[j], stamps[i])."]});
PX("bdist-clocks-1",{hz:[
"Lamport clocks: every event ticks the process's counter by 1; a send attaches the new value; a receive first raises the counter to the attached value if that's bigger.",
"Keep each process's clock in a dict and each message's attached stamp in another. For a receive, take the max before ticking.",
"For each event: c = clock.get(p, 0); if recv, c = max(c, sent[msg]); c += 1; if send, sent[msg] = c; store and append c."]});
PX("bdist-clocks-2",{hz:[
"Lamport stamps respect causality but can tie. Breaking ties with the process id (then the index) gives a total order every server computes identically.",
"Get the the given stamps, then sort the event indices with a key of (stamp, process id, index).",
"s = stamps(events); return <code>sorted(range(len(events)), key=lambda i: (s[i], events[i][0], i))</code>."]});
PX("bdist-clocks-3",{hz:[
"An order respects causality if every receive comes after its send and each process's own events keep their original order.",
"Build a position map for the proposed order and a map from message to the index of its send. Check each receive against its send, then check every pair of events from the same process.",
"pos = {event: position}. For each receive, if pos[send] &gt; pos[recv] return False. For every i &lt; j with the same process, if pos[i] &gt; pos[j] return False. Return True."]});

// ---------- dist.2pc ----------
P({id:"xe6",tp:"sysd",c:"dist.2pc",t:"Two-phase commit over a lossy network, and a saga (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`A <code>Participant</code> prepares (votes <code>"yes"</code> and holds its locks in state <code>"prepared"</code>, or votes <code>"no"</code>) and later finishes with the coordinator's decision. <code>two_phase(parts, lost)</code> runs 2PC over a fake network: the prepare reply of every participant named in <code>lost</code> never arrives, which the coordinator treats as a timeout. It must commit only if <b>every</b> vote is yes, and must send its decision to <b>every</b> participant (a prepared one waits for it, holding locks). <code>saga(steps, fail_at)</code> runs <code>(action, compensation)</code> steps; the step at index <code>fail_at</code> fails (None: none do). It returns the log: each completed action, then <code>"FAIL action"</code> and the compensations of the completed steps, <b>newest first</b>. There are <b>three bugs</b>.`,
sig:"two_phase(parts, lost) / saga(steps, fail_at)",
st:R`class Participant:
    def __init__(self, name, can_commit):
        self.name, self.can_commit, self.state = name, can_commit, "none"

    def prepare(self):
        if self.can_commit:
            self.state = "prepared"
            return "yes"
        self.state = "aborted"
        return "no"

    def finish(self, decision):
        self.state = "committed" if decision == "commit" else "aborted"

def two_phase(parts, lost):
    votes = {}
    for p in parts:
        vote = p.prepare()
        votes[p.name] = "timeout" if p.name in lost else vote
    decision = "commit" if any(v == "yes" for v in votes.values()) else "abort"
    for p in parts:
        if votes[p.name] == "yes":
            p.finish(decision)
    return decision

def saga(steps, fail_at):
    log, done = [], []
    for i, (action, comp) in enumerate(steps):
        if i == fail_at:
            log.append("FAIL " + action)
            for c in done:
                log.append(c)
            return log
        log.append(action)
        done.append(comp)
    return log`,
setup:R`def run2pc(spec, lost=()):
    parts = [Participant(n, ok) for n, ok in spec]
    d = two_phase(parts, set(lost))
    return (d, {p.name: p.state for p in parts})

TRIP = [("reserve", "release"), ("charge", "refund"), ("ship", "cancel")]`,
T:[["run2pc([('db', True), ('queue', True)])","('commit', {'db': 'committed', 'queue': 'committed'})"],["run2pc([('db', True), ('stock', False)])","('abort', {'db': 'aborted', 'stock': 'aborted'})"],["run2pc([('db', True), ('pay', True)], ['pay'])","('abort', {'db': 'aborted', 'pay': 'aborted'})"],["saga(TRIP, 2)","['reserve', 'charge', 'FAIL ship', 'refund', 'release']"],["saga(TRIP, None)","['reserve', 'charge', 'ship']"],["saga(TRIP, 0)","['FAIL reserve']"]],
h:["One no is enough to abort.","A participant whose reply was lost may still be prepared and holding locks.","Undo like a stack: last done, first undone."],
hz:["2PC commits only on unanimous yes; anything else (a no, a timeout) means abort. The decision goes to every participant, because a prepared participant can't finish without it. Saga compensations run in reverse order of the completed steps.","<code>any</code> commits as soon as one participant says yes. Sending only to yes-voters leaves a participant whose reply was lost stuck in \"prepared\" forever. Looping over <code>done</code> forwards undoes the oldest step first.","Use <code>all(...)</code> for the decision; call <code>p.finish(decision)</code> for every p (no condition); loop over <code>reversed(done)</code>."],
sol:R`class Participant:
    def __init__(self, name, can_commit):
        self.name, self.can_commit, self.state = name, can_commit, "none"

    def prepare(self):
        if self.can_commit:
            self.state = "prepared"
            return "yes"
        self.state = "aborted"
        return "no"

    def finish(self, decision):
        self.state = "committed" if decision == "commit" else "aborted"

def two_phase(parts, lost):
    votes = {}
    for p in parts:
        vote = p.prepare()
        votes[p.name] = "timeout" if p.name in lost else vote
    decision = "commit" if all(v == "yes" for v in votes.values()) else "abort"
    for p in parts:
        p.finish(decision)
    return decision

def saga(steps, fail_at):
    log, done = [], []
    for i, (action, comp) in enumerate(steps):
        if i == fail_at:
            log.append("FAIL " + action)
            for c in reversed(done):
                log.append(c)
            return log
        log.append(action)
        done.append(comp)
    return log`,
why:`2PC is safe because the coordinator only commits when every participant has promised it can, and because every participant hears the one decision, including those whose vote was lost. A saga gives up isolation instead, and undoes completed steps newest first, like unwinding a stack.`,
w:["Commit as soon as most participants agree.","Unanimous yes to commit; decision to everyone; compensations in reverse.",["Collect votes; a lost reply is a timeout","decision = commit only if all are yes","Send the decision to every participant","Saga: on failure, run the completed steps' compensations from newest to oldest"],"Telling only the yes-voters, which strands a prepared participant whose reply was lost."]});

PX("sd67",{cons:["0 ≤ number of participants ≤ 100"],hz:[
"Two-phase commit decides <b>commit</b> only if every participant voted yes in the prepare phase; a no or a timeout means <b>abort</b>. Phase two sends that one decision to every participant.",
"The decision is a single all-yes check over the votes. The messages list pairs every participant (including ones that timed out) with the same decision, sorted.",
"decision = \"commit\" if <code>all(v == \"yes\" ...)</code> else \"abort\". Return <code>(decision, sorted((p, decision) for p in votes))</code>."]});
PX("sd68",{cons:["1 ≤ len(steps) ≤ 100","fail_at is None or a valid index"],hz:[
"A saga runs local steps in order. When a step fails, the steps that already succeeded are undone by their compensations in reverse order; the failed step did nothing, so it isn't undone.",
"Keep a log of what ran and a list of completed steps. At the failing index, log the failure, then one \"undo\" entry per completed step, newest first, and stop.",
"Loop with enumerate: if i == fail_at, append \"FAIL step\", extend with \"undo s\" for s in <code>reversed(done)</code>, return. Otherwise append the step to both lists. Return the log."]});
PX("lq4",{cons:["0 ≤ len(steps) ≤ 1000"],hz:[
"Saga compensations undo completed steps, newest first. The step that failed made no change, so it has nothing to undo.",
"The completed steps are exactly those before the failed index. Reverse them and take each one's compensation. If nothing failed, nothing is undone.",
"If failed is None return []. Otherwise return <code>[comp for _, comp in reversed(steps[:failed])]</code>."]});
PX("lq14",{cons:["1 ≤ number of participants ≤ 100"],hz:[
"In 2PC the coordinator's logged decision is final. Without it, participants can still reason: a commit anywhere means the decision was commit; an abort, or a participant that never prepared (so never voted yes), means commit was impossible. If everyone is merely prepared, nobody can know: that's 2PC's blocking case.",
"Work out one outcome for the whole group, in priority order: logged decision first, then \"any committed\", then \"any aborted or none\", else blocked. Everyone gets the same outcome.",
"If decision is \"commit\" → \"committed\"; \"abort\" → \"aborted\"; else seen = set(states.values()) and pick \"committed\", \"aborted\" or \"blocked\" by the rules. Return <code>{p: out for p in states}</code>."]});
PX("bdist-2pc-1",{hz:[
"A saga runs its steps one after another and stops at the first failure.",
"Keep a list of the names that succeeded. On a failing step, report its name together with what was done so far.",
"Loop over (name, ok): if not ok return <code>(\"failed:\" + name, done)</code>; else append name. After the loop return <code>(\"done\", done)</code>."]});
PX("bdist-2pc-2",{hz:[
"Compensations undo completed steps newest first, and because they can fail too, each is retried a few times (here up to 3).",
"For each name in reverse, walk through its list of outcomes; a try past the end of the list counts as a failure. Record how many tries were used and whether it finally worked, and track whether every compensation succeeded.",
"For name in reversed(done): tries = 0, ok = False; while tries &lt; 3 and not ok: ok = tries &lt; len(res) and res[tries] == \"ok\"; tries += 1. Append (name, tries, ok); all_ok = all_ok and ok. Return (log, all_ok)."]});
PX("bdist-2pc-3",{hz:[
"A full saga: run the steps; on failure compensate; if a compensation still fails after its retries, a human has to fix it.",
"Combine run_steps and compensate. A \"done\" status means completed. Otherwise compensate the done list and look at the log for entries that never succeeded.",
"status, done = run_steps(steps). If done: \"completed\". log, ok = compensate(done, outcomes). If ok: \"rolled back\". Else \"stuck: \" + \", \".join of the names whose ok is False, in log order."]});

// ---------- dist.mapreduce ----------
P({id:"xe7",tp:"sysd",c:"dist.mapreduce",t:"Word count with a combiner and a shuffle (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`A small MapReduce. <code>mapper(doc)</code> returns <code>(word, count)</code> pairs for one document, already summed inside the mapper (a <b>combiner</b>), in order of first appearance; words are lowercased. <code>part(key, r)</code> picks the reducer: the sum of the character codes of the key, modulo r. <code>shuffle(outputs, r)</code> takes one list of pairs per mapper and returns r dicts; dict i maps each key sent to reducer i to the list of its values, in arrival order. <code>reduce_all(parts)</code> sums each key's values and returns one dict sorted by key. Fill the blanks.`,
sig:"mapper(doc) / part(key, r) / shuffle(outputs, r) / reduce_all(parts)",
st:R`def mapper(doc):
    counts = {}
    for w in doc.lower().split():
        counts[w] = counts.get(w, 0) + ___
    return list(counts.items())

def part(key, r):
    return sum(ord(c) for c in key) ___ r

def shuffle(outputs, r):
    parts = [{} for _ in range(r)]
    for pairs in outputs:
        for k, v in pairs:
            parts[part(k, r)].setdefault(k, []).append(___)
    return parts

def reduce_all(parts):
    out = {}
    for p in parts:
        for k, vs in p.items():
            out[k] = ___(vs)
    return dict(sorted(out.items()))`,
setup:R`def wc(docs, r=2):
    return reduce_all(shuffle([mapper(d) for d in docs], r))`,
T:[["mapper('The cat the')","[('the', 2), ('cat', 1)]"],["[part('a', 2), part('ab', 3)]","[1, 0]"],["shuffle([[('a', 1), ('b', 2)], [('a', 3)]], 2)","[{'b': [2]}, {'a': [1, 3]}]"],["wc(['a b a', 'b c'])","{'a': 2, 'b': 2, 'c': 1}"],["wc(['to be or not to be', 'to do'], 3)","{'be': 2, 'do': 1, 'not': 1, 'or': 1, 'to': 3}"],["wc([])","{}"]],
h:["Each word adds one to its count.","Which operator gives a number from 0 to r − 1?","The shuffle moves values; the reducer adds them."],
hz:["Map emits counts per word; a combiner sums them inside the mapper. A partition function must send the same key to the same reducer every time and give a number from 0 to r − 1. The reducer combines all values of a key; for counts that's a sum.","Each occurrence adds 1 to the word's running count. The remainder after dividing by r picks the reducer. The shuffle appends the pair's value to its key's list in the right reducer, and the reducer adds each list up.","Blanks: <code>1</code>, <code>%</code>, <code>v</code>, <code>sum</code>."],
sol:R`def mapper(doc):
    counts = {}
    for w in doc.lower().split():
        counts[w] = counts.get(w, 0) + 1
    return list(counts.items())

def part(key, r):
    return sum(ord(c) for c in key) % r

def shuffle(outputs, r):
    parts = [{} for _ in range(r)]
    for pairs in outputs:
        for k, v in pairs:
            parts[part(k, r)].setdefault(k, []).append(v)
    return parts

def reduce_all(parts):
    out = {}
    for p in parts:
        for k, vs in p.items():
            out[k] = sum(vs)
    return dict(sorted(out.items()))`,
why:`Each phase has one job: map turns input into pairs (and the combiner shrinks them early), the partition function guarantees one key goes to one reducer, and reduce combines values in an order-independent way, so the job can be split and retried freely.`,
w:["Load every document on one machine and count with one dictionary.","Map with a combiner, partition by key, reduce with an order-free sum.",["mapper: count words within the document","part: sum of character codes % r","shuffle: append each value to its key's list in reducer part(k, r)","reduce: sum each list"],"Choosing a reducer in a way that isn't fixed per key, so one word's counts are split across reducers."]});

PX("sd69",{cons:["Up to 1,000 documents","1 ≤ reducers ≤ 100"],hz:[
"MapReduce word count: map emits (word, 1), an optional combiner sums pairs inside each mapper, the shuffle sends each pair to the reducer its key maps to (here <code>len(word) % reducers</code>), and reducers sum. The pairs that cross the network are what the shuffle moves.",
"Process one document at a time: build its pairs, combine them per word if asked, then drop each pair into its reducer's bucket while counting. Finally sum each word's counts across the buckets.",
"buckets = r empty lists, shuffled = 0. For each doc: pairs = (w, 1) for lowercase words; if combine, sum them into a dict and use its items. Append each pair to <code>buckets[len(w) % r]</code> and count it. Sum per word over all buckets; return (sorted dict, shuffled)."]});
PX("zd4",{cons:["Up to 10⁴ records","Each user id appears in at most one user record"],hz:[
"A reduce-side join tags each record with where it came from and emits it under the join key, so a user and all its orders meet in the same reducer call. Generators (<code>yield</code>) let a mapper or reducer emit zero or more pairs.",
"The mapper keys users by their id and orders by their user_id, tagging values \"U\" or \"O\". The reducer finds the user's name among the values (if there is none, it emits nothing) and sums the order amounts. The runner groups by key between the two.",
"mapper: yield (id, (\"U\", name)) or (user_id, (\"O\", amount)). reducer: names = U values; if any, yield (names[0], sum of O values). run: group mapper output by key with setdefault, extend the output with each reducer call, return sorted."]});
PX("lq5",{cons:["0 ≤ len(keys) ≤ 10⁴","1 ≤ r ≤ 100"],hz:[
"The shuffle sends each key to reducer h(key) % r, so the same key always lands in the same place. Here h is the sum of the character codes (<code>ord</code>).",
"Start with an empty set for every reducer (so empty reducers still appear), add each key to the set of its reducer, then sort each set.",
"out = {i: set() for i in range(r)}; for each key add it to <code>out[sum(ord(c) for c in k) % r]</code>; return <code>{i: sorted(s) for i, s in out.items()}</code>."]});
PX("lq15",{cons:["Up to 1,000 keys","1 ≤ r ≤ 100, limit ≥ 1"],hz:[
"Salting splits a hot key into k smaller pieces (k = ceil(count / limit)) so they can go to different reducers. Then load balancing: the greedy rule \"biggest job first, onto the least-loaded worker\" (LPT scheduling) keeps loads close.",
"Turn every key into pieces: one piece if it's under the limit, otherwise k pieces of size count // k, with the first count % k pieces one bigger. Sort all pieces by size descending, then key, then piece number, and place each on the least-loaded reducer (lowest index on ties).",
"pieces = []; for each key: k = −(−c // limit) if c &gt; limit else 1; append (c // k + (1 if j &lt; c % k else 0), key, j) for j in range(k). Sort by (−size, key, j). load = [0] * r; for each piece add its size to <code>min(range(r), key=lambda i: (load[i], i))</code>. Return load."]});
PX("bdist-mapreduce-1",{hz:[
"The map phase runs the mapper on every input record; each call returns a list of (key, value) pairs.",
"Call the mapper on each document in order and collect all the pairs into one list.",
"pairs = []; for each doc, <code>pairs.extend(mapper(d))</code>; return pairs."]});
PX("bdist-mapreduce-2",{hz:[
"The shuffle groups pairs by key and sends each key to one reducer, chosen by a partition function: here the sum of the character codes of <code>str(key)</code>, modulo r.",
"Make r empty dicts. For each pair, pick the dict for its key's reducer and append the value to that key's list, keeping input order.",
"parts = [{} for _ in range(r)]; for k, v in pairs: <code>parts[sum(ord(c) for c in str(k)) % r].setdefault(k, []).append(v)</code>. Return parts."]});
PX("bdist-mapreduce-3",{hz:[
"A whole job is map, then shuffle, then reduce: the reducer is called once per key with all of its values.",
"Chain map_phase and shuffle, then visit every reducer's dict and call the reducer for each key, collecting (key, result) pairs.",
"For each part in <code>shuffle(map_phase(docs, mapper), r)</code>, for each (k, vs) append <code>(k, reducer(k, vs))</code>. Return the sorted list."]});

// ---------- dist.blockchain ----------
P({id:"xe8",tp:"sysd",c:"dist.blockchain",t:"A hash chain with proof of work (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`A block is a dict with <code>prev</code> (the previous block's hash, <code>""</code> for the first), <code>data</code>, <code>nonce</code> and <code>hash</code>. <code>block_hash(prev, data, nonce)</code> is the first 12 hex characters of the SHA-256 of <code>"prev|data|nonce"</code>: it must depend on <b>all three</b>, or rewriting history goes unnoticed. <code>mine(prev, data, difficulty)</code> finds the smallest nonce whose hash starts with <code>difficulty</code> zeros. <code>valid(chain, difficulty)</code> checks every block's hash, its leading zeros, and its <b>link</b> to the block before. <code>heaviest(chains)</code> is the fork choice: the chain with the most work, which here means the most blocks (the first one on ties). There are <b>three bugs</b>.`,
sig:"block_hash(prev, data, nonce) / mine(prev, data, difficulty) / valid(chain, difficulty) / heaviest(chains)",
st:R`import hashlib

def block_hash(prev, data, nonce):
    text = data + "|" + str(nonce)
    return hashlib.sha256(text.encode()).hexdigest()[:12]

def mine(prev, data, difficulty):
    nonce = 0
    while not block_hash(prev, data, nonce).startswith("0" * difficulty):
        nonce += 1
    return {"prev": prev, "data": data, "nonce": nonce, "hash": block_hash(prev, data, nonce)}

def valid(chain, difficulty):
    for i, b in enumerate(chain):
        expected_prev = "" if i == 0 else chain[i - 1]["hash"]
        if b["hash"] != block_hash(b["prev"], b["data"], b["nonce"]):
            return False
        if not b["hash"].startswith("0" * difficulty):
            return False
    return True

def heaviest(chains):
    return min(chains, key=len)`,
setup:R`def build(datas, d=1):
    chain, prev = [], ""
    for x in datas:
        b = mine(prev, x, d)
        chain.append(b)
        prev = b["hash"]
    return chain

def tamper():
    c = build(["a pays b 5", "b pays c 2"])
    c[0] = mine("", "a pays b 500", 1)     # rewrite and re-mine block 0
    return valid(c, 1)`,
T:[["valid(build(['a', 'b', 'c']), 1)","True"],["tamper()","False"],["block_hash('x', 'd', 0) != block_hash('y', 'd', 0)","True"],["mine('', 'genesis', 2)['hash'][:2]","'00'"],["(lambda c: c[1]['prev'] == c[0]['hash'])(build(['x', 'y']))","True"],["heaviest([['g', 'a'], ['g', 'b', 'c'], ['g', 'd', 'e']])","['g', 'b', 'c']"]],
h:["Does the hash change if prev changes?","expected_prev is computed but never used.","Most work wins."],
hz:["A block's hash must cover everything that defines it, including the link to its parent; validation must check each block's hash, its difficulty, and that its prev matches the previous block's hash. Fork choice follows the chain with the most work.","Leaving <code>prev</code> out of the text means a block's hash doesn't depend on its parent. <code>valid</code> works out the expected prev but never compares it, so a rewritten, re-mined block passes. And <code>min</code> picks the lightest chain.","Build the text as <code>prev + \"|\" + data + \"|\" + str(nonce)</code>; add <code>if b[\"prev\"] != expected_prev: return False</code>; use <code>max(chains, key=len)</code>."],
sol:R`import hashlib

def block_hash(prev, data, nonce):
    text = prev + "|" + data + "|" + str(nonce)
    return hashlib.sha256(text.encode()).hexdigest()[:12]

def mine(prev, data, difficulty):
    nonce = 0
    while not block_hash(prev, data, nonce).startswith("0" * difficulty):
        nonce += 1
    return {"prev": prev, "data": data, "nonce": nonce, "hash": block_hash(prev, data, nonce)}

def valid(chain, difficulty):
    for i, b in enumerate(chain):
        expected_prev = "" if i == 0 else chain[i - 1]["hash"]
        if b["prev"] != expected_prev:
            return False
        if b["hash"] != block_hash(b["prev"], b["data"], b["nonce"]):
            return False
        if not b["hash"].startswith("0" * difficulty):
            return False
    return True

def heaviest(chains):
    return max(chains, key=len)`,
why:`Tamper evidence needs both halves: each hash must include the parent's hash, and the validator must check the links. Proof of work then makes rewriting expensive, and following the heaviest chain lets untrusted nodes converge on one history.`,
w:["Trust any chain whose blocks each have a correct-looking hash.","Hash everything including prev; validate links, hashes and work; follow the heaviest chain.",["block_hash covers prev, data and nonce","mine: smallest nonce with the required zeros","valid: link, hash and difficulty for every block","heaviest: max by work"],"Checking each block on its own and forgetting the link to its parent."]});

PX("sd70",{cons:["difficulty ≤ 3 (each extra zero is 16× more work)","Up to 20 blocks"],hz:[
"Proof of work: try nonces 0, 1, 2, … until the SHA-256 hex digest of the block's fields starts with enough zeros. A chain is valid when every stored hash matches its fields, meets the difficulty, and every block's prev equals the previous block's hash (\"0\" for the first).",
"Write one helper that hashes the formatted string, use it both when mining and when validating, and thread the previous hash through the chain as you build it.",
"_hash = sha256 of <code>f\"{index}|{prev}|{data}|{nonce}\"</code>. mine: loop nonce from 0 until the hash has the prefix, return the dict. build: prev = \"0\"; mine each data with its index and update prev. valid: walk the chain recomputing each hash and checking prefix and prev link."]});
PX("zd5",{cons:["Up to 1,000 transactions"],hz:[
"A Merkle tree hashes every transaction, then repeatedly hashes adjacent pairs until one root is left (duplicating the last hash when a level is odd). A proof for one leaf is the list of sibling hashes on its path to the root, with which side each sibling is on.",
"Build all levels once (padding odd levels so siblings always exist). At each level the sibling of position i is <code>i ^ 1</code>; record it and whether it sits on the left or right, then move to i // 2. Verification re-hashes upwards in that order and compares with the root.",
"levels: start with leaf hashes (or [H(\"\")]); while more than one, pad if odd, hash pairs. merkle_root = last level's only hash. proof: for each level but the last, append (level[i ^ 1], \"L\" if i is odd else \"R\"), i //= 2. verify: h = H(tx); combine with each sibling on its side; compare with root."]});
PX("lq6",{cons:["0 ≤ len(chain) ≤ 10⁵"],hz:[
"In a hash chain each block's prev must equal the hash of the block before it; the first block's prev is the empty string.",
"Walk the chain with enumerate and work out what each block's prev should be: \"\" for index 0, otherwise the previous block's hash. The first mismatch is the answer.",
"For i, block: expected = \"\" if i == 0 else chain[i − 1][\"hash\"]; if block[\"prev\"] != expected return i. Return −1."]});
PX("lq16",{cons:["Up to 10⁴ blocks","Exactly one genesis block"],hz:[
"Fork choice in proof of work: every block points to its parent, forming a tree. Each tip's chain weight is the total work from genesis to it, and nodes follow the heaviest. Blocks that can't be traced back to genesis (orphans) don't count.",
"Compute each block's total work recursively with memoisation: genesis has its own work, a block whose parent is known and valid adds its work to the parent's, anything else is invalid (None). Pick the block with the highest total (smallest id on ties) and walk parents back to genesis.",
"Map id → (parent, work). tot(b): memoised; genesis → w; parent known and tot(parent) not None → tot(parent) + w; else None. tip = min over valid blocks of (−total, id). Follow parents to None, then reverse the path."]});
PX("bdist-blockchain-1",{hz:[
"A cryptographic hash turns any text into a fixed-size fingerprint; <code>hashlib.sha256(text.encode()).hexdigest()</code> gives it as 64 hex characters.",
"Format the four fields into one string with | between them, hash it, and keep the first 16 characters.",
"Return <code>hashlib.sha256(f\"{index}|{prev}|{data}|{nonce}\".encode()).hexdigest()[:16]</code>."]});
PX("bdist-blockchain-2",{cons:["difficulty ≤ 3"],hz:[
"Mining is a brute-force search: there's no shortcut to a hash with leading zeros, so you try nonces in order.",
"Start at nonce 0 and keep increasing it until block_hash starts with the required number of zeros.",
"nonce = 0; loop: h = block_hash(index, prev, data, nonce); if h starts with \"0\" * difficulty return (nonce, h); nonce += 1."]});
PX("bdist-blockchain-3",{hz:[
"A block is valid when its index matches its position, its prev links to the previous block (\"\" for the first), its stored hash is the real hash of its fields, and that hash meets the difficulty.",
"Check the four conditions for each block in order; the first block that fails any of them is the answer.",
"For i, b: prev = \"\" if i == 0 else chain[i − 1][\"hash\"]; if b[\"index\"] != i or b[\"prev\"] != prev or b[\"hash\"] != block_hash(...) or not b[\"hash\"].startswith(\"0\" * difficulty): return i. Return −1."]});

// ---------- dist.gossip ----------
P({id:"xe9",tp:"sysd",c:"dist.gossip",t:"Gossip heartbeats and careful suspicion (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`A node's table maps node → <code>(heartbeat counter, local time it last went up)</code>. <code>merge(mine, theirs, now)</code> takes every entry from <code>theirs</code> whose heartbeat is <b>higher</b> than mine (or that I don't know), stamping it with my own time <code>now</code>; keys come out sorted. <code>suspects(table, now, timeout)</code> lists (sorted) the nodes whose counter hasn't gone up for <b>more than</b> <code>timeout</code>. <code>swim_check(direct_ok, helpers_ok)</code> follows SWIM: alive if my direct ping got a reply, or if <b>any</b> of the helpers I asked got one; otherwise "suspect". <code>rounds_to_reach(n, fanout)</code> counts gossip rounds until n nodes know, if each node that knows tells <code>fanout</code> new nodes per round. Fill the blanks.`,
sig:"merge(mine, theirs, now) / suspects(table, now, timeout) / swim_check(direct_ok, helpers_ok) / rounds_to_reach(n, fanout)",
st:R`def merge(mine, theirs, now):
    out = dict(mine)
    for node, (hb, _) in theirs.items():
        if node not in out or hb ___ out[node][0]:
            out[node] = (hb, now)
    return dict(sorted(out.items()))

def suspects(table, now, timeout):
    return sorted(n for n, (_, t) in table.items() if now - t ___ timeout)

def swim_check(direct_ok, helpers_ok):
    if direct_ok:
        return "alive"
    if ___(helpers_ok):
        return "alive"
    return "suspect"

def rounds_to_reach(n, fanout):
    knows, rounds = 1, 0
    while knows < n:
        knows = min(n, knows * (fanout + ___))
        rounds += 1
    return rounds`,
T:[["merge({'a': (10, 100), 'b': (5, 90)}, {'b': (8, 95), 'c': (1, 50)}, 101)","{'a': (10, 100), 'b': (8, 101), 'c': (1, 101)}"],["merge({'a': (5, 90)}, {'a': (3, 99)}, 100)","{'a': (5, 90)}"],["suspects({'a': (1, 100), 'b': (1, 60), 'c': (1, 71)}, 101, 30)","['b']"],["swim_check(False, [False, True, False])","'alive'"],["swim_check(False, [False, False])","'suspect'"],["swim_check(True, [])","'alive'"],["[rounds_to_reach(16, 1), rounds_to_reach(10000, 1), rounds_to_reach(1000, 2)]","[4, 14, 7]"]],
h:["Only newer news replaces what I have.","Exactly timeout units of silence is still fine.","One helper's reply is enough."],
hz:["Heartbeat counters only increase, so a higher counter is newer news. A node becomes suspect only after a silence longer than the timeout. SWIM's indirect probes mean one successful reply from any helper proves the node is up. In gossip, every knower plus the nodes it tells know next round.","Replace an entry only when their heartbeat is strictly higher. Compare the silence (<code>now - t</code>) with the timeout using a strict comparison. Python's <code>any</code> is True if at least one item is True. Each round the number who know multiplies by the fanout plus the knower itself.","Blanks: <code>&gt;</code>, <code>&gt;</code>, <code>any</code>, <code>1</code>."],
sol:R`def merge(mine, theirs, now):
    out = dict(mine)
    for node, (hb, _) in theirs.items():
        if node not in out or hb > out[node][0]:
            out[node] = (hb, now)
    return dict(sorted(out.items()))

def suspects(table, now, timeout):
    return sorted(n for n, (_, t) in table.items() if now - t > timeout)

def swim_check(direct_ok, helpers_ok):
    if direct_ok:
        return "alive"
    if any(helpers_ok):
        return "alive"
    return "suspect"

def rounds_to_reach(n, fanout):
    knows, rounds = 1, 0
    while knows < n:
        knows = min(n, knows * (fanout + 1))
        rounds += 1
    return rounds`,
why:`Gossip works because state only moves forward (higher counters win) and spreads exponentially. Failure detection works when it measures silence on the observer's own clock and double-checks before accusing a node, so a slow network doesn't look like a dead server.`,
w:["Ping every node from one central checker and declare a node dead on the first missed reply.","Merge by highest counter, time silence on your own clock, and confirm through other nodes.",["merge: take higher heartbeats, stamp with now","suspects: silence &gt; timeout","swim_check: direct reply, else any helper's reply","rounds: knows × (fanout + 1) per round"],"Stamping entries with the other node's time, so clock differences look like silence."]});

PX("sd71",{cons:["Up to 1,000 nodes per table"],hz:[
"Gossip membership: each node keeps a heartbeat counter per node plus the local time that counter last increased. Counters only go up, so a higher counter is newer. A node is suspect when its counter hasn't moved for longer than the timeout.",
"Merging copies my table and, for every entry in theirs, takes it only if it's new to me or has a higher counter, stamping it with my current time. Suspicion just compares each entry's time with now.",
"merge: out = dict(mine); for node, (hb, _) in theirs: if node not in out or hb &gt; out[node][0]: out[node] = (hb, now); return it sorted. suspects: sorted nodes with <code>now - t &gt; timeout</code>."]});
PX("zd6",{cons:["Up to 200 nodes","Every peer list is non-empty"],hz:[
"In push gossip, each round every node that already knows the rumour tells one contact. The nodes that know only at the start of a round push in that round, so take a snapshot first. If the contact graph can't reach everyone, it never finishes.",
"Keep a set of nodes that know. Each round, for every node in the snapshot, add its contact for this round, which cycles through its peer list with <code>r % len(peers)</code>. Stop when everyone knows, or give up after 10 × N rounds.",
"know = {start}, r = 0. While len(know) &lt; len(peers): if r ≥ 10 * len(peers) return −1; for n in list(know): know.add(peers[n][r % len(peers[n])]); r += 1. Return r."]});
PX("lq7",{cons:["0 ≤ number of nodes ≤ 10⁵"],hz:[
"A node is suspected when it hasn't been heard from for longer than the timeout: <code>now - last_seen &gt; timeout</code> (strictly more).",
"Check every node in the dict and keep those whose silence is longer than the timeout, then sort them.",
"Return <code>sorted(n for n, t in last_seen.items() if now - t &gt; timeout)</code>."]});
PX("lq17",{cons:["Up to 20 nodes and 100 rounds"],hz:[
"Gossip failure detection: every live node bumps its own heartbeat each round; pairs that talk merge tables, taking higher heartbeats and recording the round they learned them. A node looks failed when its entry hasn't changed for t_fail rounds. Crashed nodes neither bump nor gossip.",
"Simulate round by round. Step 1 bumps the live nodes' own entries. Step 2 handles each pair: copy both tables first so the exchange is symmetric, then update each side wherever the other has a higher heartbeat, stamping round r. Skip pairs where either node is dead.",
"table[n][m] = (0, 0) for all. For r in 1..R: bump live nodes' own entry to (hb + 1, r); for each live pair copy ta, tb and update both ways with (higher hb, r). At the end, for each node alive at R, list m ≠ n with <code>R - table[n][m][1] &gt;= t_fail</code>, sorted."]});
PX("bdist-gossip-1",{hz:[
"Heartbeat counters only grow, so when two tables disagree the higher counter is the newer information.",
"Start from a copy of my table and, for every node in theirs, keep the larger of the two counters (a node only they know just gets theirs).",
"out = dict(mine); for n, hb in theirs: <code>out[n] = max(out.get(n, hb), hb)</code>. Return out."]});
PX("bdist-gossip-2",{hz:[
"A gossip round has two steps: every node bumps its own counter, then each chosen pair exchanges tables so both end up with the merged view.",
"Copy all the tables first so the input isn't changed. Bump each node's own entry, then process the pairs in order, giving both nodes their own copy of the merge.",
"new = copies of every table; for each n: new[n][n] = new[n].get(n, 0) + 1. For (a, b) in pairs: m = merge(new[a], new[b]); new[a], new[b] = dict(m), dict(m). Return new."]});
PX("bdist-gossip-3",{hz:[
"A node has failed, from my point of view, if its heartbeat counter hasn't gone up over the last timeout rounds.",
"Compare my latest table with the one from timeout rounds earlier; a node missing from the old table counts as 0 there. Without enough history, don't accuse anyone.",
"If len(history) &lt; timeout + 1 return []. old = history[−1 − timeout], new = history[−1]. Return sorted n in new, n ≠ me, with <code>new[n] &lt;= old.get(n, 0)</code>."]});
}
