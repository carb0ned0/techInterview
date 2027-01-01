// Distributed systems: each lesson's exercise (fill the blanks / fix the bugs), modelled in small, deterministic
// Python, and constraints for some of the lessons' existing problems. The hints are in content/hints/.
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

PX("sd60",{cons:["1 ≤ len(attempts) ≤ 100","Each attempt is \"ok\", \"lost_request\" or \"lost_response\""]});
PX("zd1",{cons:["1 ≤ len(nodes) ≤ 1000","Links are undirected and only join listed nodes"]});
PX("lq9",{cons:["Up to 10⁴ events, in time order","lease ≥ 1"]});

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

PX("sd61",{cons:["1 ≤ len(history) ≤ 10⁴","Versions are non-negative ints","the versions that a client writes always go up"]});
PX("zd2",{cons:["1 ≤ len(arrivals) ≤ 1000","Every dependency eventually arrives"]});
PX("lq1",{cons:["0 ≤ len(versions) ≤ 10⁵"]});
PX("lq10",{cons:["At most 7 operations","One register, initial value 0"]});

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

PX("sd62",{cons:["1 ≤ r, w ≤ n ≤ 100"]});
PX("zd3",{cons:["1 ≤ n ≤ 50"]});
PX("lq8",{cons:["1 ≤ r ≤ len(ask) ≤ 100"]});
PX("lq11",{cons:["1 ≤ n ≤ len(ring) ≤ 1000"]});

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

PX("sd63",{cons:["1 ≤ len(voters) ≤ 100","Terms and indexes are non-negative ints"]});
PX("sd64",{cons:["0 ≤ old_commit ≤ leader_last ≤ 10⁴","len(log_terms) = leader_last + 1"]});
PX("lq2",{cons:["1 ≤ n ≤ 10⁶"]});
PX("lq12",{cons:["Log lengths up to 10⁴","Terms in a log never decrease"]});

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

PX("sd65",{cons:["Up to 10⁴ events","Every receive's message was sent earlier"]});
PX("sd66",{cons:["Up to 100 processes per vector","Missing entries mean 0"]});
PX("lq3",{cons:["0 ≤ len(events) ≤ 10⁵"]});
PX("lq13",{cons:["n ≤ 10, up to 200 events","Every receive's message was sent earlier"]});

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

PX("sd67",{cons:["0 ≤ number of participants ≤ 100"]});
PX("sd68",{cons:["1 ≤ len(steps) ≤ 100","fail_at is None or a valid index"]});
PX("lq4",{cons:["0 ≤ len(steps) ≤ 1000"]});
PX("lq14",{cons:["1 ≤ number of participants ≤ 100"]});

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

PX("sd69",{cons:["Up to 1,000 documents","1 ≤ reducers ≤ 100"]});
PX("zd4",{cons:["Up to 10⁴ records","Each user id appears in at most one user record"]});
PX("lq5",{cons:["0 ≤ len(keys) ≤ 10⁴","1 ≤ r ≤ 100"]});
PX("lq15",{cons:["Up to 1,000 keys","1 ≤ r ≤ 100, limit ≥ 1"]});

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

PX("sd70",{cons:["difficulty ≤ 3 (each extra zero is 16× more work)","Up to 20 blocks"]});
PX("zd5",{cons:["Up to 1,000 transactions"]});
PX("lq6",{cons:["0 ≤ len(chain) ≤ 10⁵"]});
PX("lq16",{cons:["Up to 10⁴ blocks","Exactly one genesis block"]});
PX("bdist-blockchain-2",{cons:["difficulty ≤ 3"]});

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

PX("sd71",{cons:["Up to 1,000 nodes per table"]});
PX("zd6",{cons:["Up to 200 nodes","Every peer list is non-empty"]});
PX("lq7",{cons:["0 ≤ number of nodes ≤ 10⁵"]});
PX("lq17",{cons:["Up to 20 nodes and 100 rounds"]});
}
