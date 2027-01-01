// Ladder problems for the distributed-systems lessons: each lesson gets a Warm-up (Easy), a Core
// (Medium) and a Challenge (Hard). These fill the missing steps.

// ---------- Warm-ups (Easy) ----------
P({id:"lq1",tp:"sysd",c:"dist.consistency",t:"Monotonic reads",d:"E",pr:1,p:`A user's reads return version numbers, in the order the user made them. <b>Monotonic reads</b> means a user never sees an older version after a newer one. Write <code>first_backwards(versions)</code> returning the index of the first read that is older than some earlier read, or −1 if the reads never go backwards.`,
sig:"first_backwards(versions)",st:R`def first_backwards(versions):
    pass`,
T:[["first_backwards([1, 2, 2, 3])","-1"],["first_backwards([1, 3, 2, 4])","2"],["first_backwards([])","-1"],["first_backwards([5, 4, 6, 1])","1"]],
h:["Keep the highest version seen so far; a read below it breaks the rule."],
sol:R`def first_backwards(versions):
    best = None
    for i, v in enumerate(versions):
        if best is not None and v < best:
            return i
        best = v if best is None else max(best, v)
    return -1`,
why:`Monotonic reads is what sticky sessions (always reading from the same replica) give you cheaply.`,
w:["Compare every pair of reads: O(n²).","Only the maximum so far matters.",["Track the highest version seen","Return the first read below it","−1 if none"],"Comparing only with the previous read misses 3, 2 after 5."]});

P({id:"lq2",tp:"sysd",c:"dist.consensus",t:"How big a majority?",d:"E",pr:1,p:`For a consensus cluster of <code>n</code> servers, write <code>cluster(n)</code> returning <code>(majority, tolerates)</code>: how many votes are needed for a majority, and how many servers can fail with the rest still forming one.`,
sig:"cluster(n)",st:R`def cluster(n):
    pass`,
T:[["cluster(3)","(2, 1)"],["cluster(4)","(3, 1)"],["cluster(5)","(3, 2)"],["cluster(1)","(1, 0)"]],
h:["A majority is more than half: n // 2 + 1.","The survivors must still be a majority: n − majority can fail."],
sol:R`def cluster(n):
    majority = n // 2 + 1
    return (majority, n - majority)`,
why:`4 servers tolerate the same single failure as 3, which is why clusters have an odd size.`,
w:["Guess n // 2 for the majority (wrong for even n).","Majority = n // 2 + 1; failures = n − majority.",["n // 2 + 1","n − majority"],"For n = 4 the majority is 3, not 2."]});

P({id:"lq3",tp:"sysd",c:"dist.clocks",t:"A Lamport clock for one process",d:"E",pr:1,p:`A process starts with clock 0. Events are <code>"local"</code>, <code>"send"</code> or <code>("recv", t)</code> where t is the timestamp on the message. Every event increments the clock by 1; a receive first sets the clock to <code>max(clock, t)</code>. Write <code>lamport(events)</code> returning the clock value after each event.`,
sig:"lamport(events)",st:R`def lamport(events):
    pass`,
T:[["lamport(['local', 'send', 'local'])","[1, 2, 3]"],["lamport([('recv', 7), 'local'])","[8, 9]"],["lamport(['local', ('recv', 0), 'send'])","[1, 2, 3]"],["lamport([])","[]"]],
h:["For a receive: clock = max(clock, t) + 1. Otherwise clock += 1."],
sol:R`def lamport(events):
    clock, out = 0, []
    for e in events:
        if isinstance(e, tuple):
            clock = max(clock, e[1])
        clock += 1
        out.append(clock)
    return out`,
why:`The max-then-increment rule is the whole trick that makes "cause has a smaller number than effect" true.`,
w:["Use wall-clock time (clocks disagree).","Max with the message's stamp, then add 1.",["Receive: take the max","Every event: add 1","Record the value"],"Forgetting the +1 after a receive, so send and receive share a number."]});

P({id:"lq4",tp:"sysd",c:"dist.2pc",t:"Which compensations run?",d:"E",pr:1,p:`A saga runs steps in order. <code>steps</code> is a list of <code>(name, compensation)</code>; <code>failed</code> is the index of the step that failed (or None if all succeeded). Write <code>to_undo(steps, failed)</code> returning the compensations to run, newest first. The failed step itself did nothing, so it isn't compensated.`,
sig:"to_undo(steps, failed)",st:R`def to_undo(steps, failed):
    pass`,
T:[["to_undo([('stock', 'release'), ('pay', 'refund'), ('ship', 'cancel')], 2)","['refund', 'release']"],["to_undo([('stock', 'release'), ('pay', 'refund')], 0)","[]"],["to_undo([('a', 'undo a'), ('b', 'undo b')], None)","[]"],["to_undo([('a', 'ua'), ('b', 'ub'), ('c', 'uc'), ('d', 'ud')], 3)","['uc', 'ub', 'ua']"]],
h:["The steps that succeeded are steps[:failed].","Reverse them and keep the compensation names."],
sol:R`def to_undo(steps, failed):
    if failed is None:
        return []
    return [comp for _, comp in reversed(steps[:failed])]`,
why:`Undoing in reverse is like unwinding a stack: the last thing done is the first thing undone.`,
w:["Undo every step, including the failed one.","Only the steps before the failure, in reverse.",["None → nothing to undo","Slice steps[:failed]","Reverse"],"Compensating the failed step that never took effect."]});

P({id:"lq5",tp:"sysd",c:"dist.mapreduce",t:"Send each key to a reducer",d:"E",pr:1,p:`The shuffle sends every key to reducer <code>h(key) % r</code>. Use this simple hash: <code>h(key) = sum of ord(c) for c in key</code>. Write <code>partition(keys, r)</code> returning a dict reducer → sorted list of distinct keys, with an entry for every reducer 0..r−1 (empty lists allowed).`,
sig:"partition(keys, r)",st:R`def partition(keys, r):
    pass`,
T:[["partition(['a', 'b', 'c', 'a'], 2)","{0: ['b'], 1: ['a', 'c']}"],["partition(['ab', 'ba', 'c'], 3)","{0: ['ab', 'ba', 'c'], 1: [], 2: []}"],["partition([], 2)","{0: [], 1: []}"],["partition(['x'], 1)","{0: ['x']}"]],
h:["Start with {i: set() for i in range(r)}.","Add each key to its bucket, then sort each bucket."],
sol:R`def partition(keys, r):
    out = {i: set() for i in range(r)}
    for k in keys:
        out[sum(ord(c) for c in k) % r].add(k)
    return {i: sorted(s) for i, s in out.items()}`,
why:`The same key always lands on the same reducer, which is what lets reduce see all of a key's values.`,
w:["Round-robin keys to reducers (splits a key's values).","Hash the key so equal keys meet.",["Hash each key","Modulo r","Collect, dedupe, sort"],"'ab' and 'ba' have the same simple hash: a weak hash spreads keys badly."]});

P({id:"lq6",tp:"sysd",c:"dist.blockchain",t:"Check the links",d:"E",pr:1,p:`Each block is a dict with <code>"hash"</code> and <code>"prev"</code> (the hash of the block before it; the first block's prev is <code>""</code>). Write <code>first_broken(chain)</code> returning the index of the first block whose prev doesn't match the previous block's hash, or −1 if every link is good (also check that block 0 has prev "").`,
sig:"first_broken(chain)",st:R`def first_broken(chain):
    pass`,
T:[["first_broken([{'hash': 'a1', 'prev': ''}, {'hash': 'b2', 'prev': 'a1'}, {'hash': 'c3', 'prev': 'b2'}])","-1"],["first_broken([{'hash': 'a1', 'prev': ''}, {'hash': 'b2', 'prev': 'zz'}])","1"],["first_broken([{'hash': 'a1', 'prev': 'x'}])","0"],["first_broken([])","-1"]],
h:["Block 0 needs prev == ''. Block i needs prev == chain[i − 1]['hash']."],
sol:R`def first_broken(chain):
    for i, block in enumerate(chain):
        expected = "" if i == 0 else chain[i - 1]["hash"]
        if block["prev"] != expected:
            return i
    return -1`,
why:`This check is why one changed block breaks every link after it.`,
w:["Check only the last block.","Compare each prev with the hash before it.",["Block 0: prev is ''","Block i: prev equals hash of i − 1","Return the first mismatch"],"Forgetting the genesis block's own rule."]});

P({id:"lq7",tp:"sysd",c:"dist.gossip",t:"Who looks dead?",d:"E",pr:1,p:`<code>last_seen</code> maps node → the time its heartbeat counter last went up. Write <code>suspects(last_seen, now, timeout)</code> returning the sorted nodes not heard from for <b>more than</b> <code>timeout</code>.`,
sig:"suspects(last_seen, now, timeout)",st:R`def suspects(last_seen, now, timeout):
    pass`,
T:[["suspects({'a': 10, 'b': 3, 'c': 9}, 12, 5)","['b']"],["suspects({'a': 0}, 5, 5)","[]"],["suspects({}, 100, 1)","[]"],["suspects({'x': 1, 'y': 1}, 10, 2)","['x', 'y']"]],
h:["now − last_seen[n] > timeout."],
sol:R`def suspects(last_seen, now, timeout):
    return sorted(n for n, t in last_seen.items() if now - t > timeout)`,
why:`A timeout is a guess: too short gives false alarms, too long reacts slowly.`,
w:["Declare dead on the first missed heartbeat.","Wait longer than the timeout.",["Age = now − last seen","Keep ages above timeout","Sort"],"Using ≥ instead of >: exactly the timeout isn't late yet."]});

// ---------- Core (Medium) ----------
P({id:"lq8",tp:"sysd",c:"dist.quorum",t:"Quorum read with read repair",d:"M",pr:2,p:`<code>replicas</code> maps name → <code>(version, value)</code>. A read contacts the replicas in <code>ask</code> (in order) but only the first <code>r</code> that are not in <code>down</code> answer. Write <code>quorum_read(replicas, ask, r, down)</code>: return the value with the highest version among the answers, and repair: every answering replica with an older version gets the newest <code>(version, value)</code> (update <code>replicas</code> in place). If fewer than r replicas answer, return None and change nothing.`,
sig:"quorum_read(replicas, ask, r, down)",st:R`def quorum_read(replicas, ask, r, down):
    pass`,
setup:R`def demo(reps, ask, r, down):
    v = quorum_read(reps, ask, r, down)
    return v, dict(sorted(reps.items()))`,
T:[["demo({'a': (2, 'x'), 'b': (1, 'old'), 'c': (2, 'x')}, ['a', 'b', 'c'], 2, set())","('x', {'a': (2, 'x'), 'b': (2, 'x'), 'c': (2, 'x')})"],["demo({'a': (1, 'p'), 'b': (3, 'q'), 'c': (2, 'r')}, ['a', 'b', 'c'], 2, {'b'})","('r', {'a': (2, 'r'), 'b': (3, 'q'), 'c': (2, 'r')})"],["demo({'a': (1, 'p'), 'b': (3, 'q')}, ['a', 'b'], 2, {'a'})","(None, {'a': (1, 'p'), 'b': (3, 'q')})"],["demo({'a': (5, 'n'), 'b': (4, 'm'), 'c': (1, 'k')}, ['c', 'b', 'a'], 3, set())","('n', {'a': (5, 'n'), 'b': (5, 'n'), 'c': (5, 'n')})"]],
h:["answered = [n for n in ask if n not in down][:r].","Find the max by version, then overwrite older answerers."],
sol:R`def quorum_read(replicas, ask, r, down):
    answered = [n for n in ask if n not in down][:r]
    if len(answered) < r:
        return None
    best = max((replicas[n] for n in answered), key=lambda x: x[0])
    for n in answered:
        if replicas[n][0] < best[0]:
            replicas[n] = best
    return best[1]`,
why:`Read repair lets frequently read keys heal themselves without a separate background process.`,
w:["Read every replica (slow, and fails when any is down).","Take the first r live answers, pick the newest, fix the rest.",["Filter down nodes, take r","Highest version wins","Write it back to older answerers"],"Repairing replicas that didn't answer: you don't know their state."]});

// ---------- Challenges (Hard) ----------
P({id:"lq9",tp:"sysd",c:"dist.intro",t:"Fencing tokens stop a zombie client",d:"H",pr:3,p:`A lock service grants a lease for <code>lease</code> time units. Each grant comes with a <b>fencing token</b>: 1 for the first grant, then 2, 3, ... The storage remembers the highest token it has seen and rejects any write with a smaller token. Events (in time order) are <code>("acquire", client, time)</code> and <code>("write", client, time, value)</code>.<ul><li>acquire: granted if nobody holds the lock or the holder's lease has expired (time ≥ granted_at + lease); the client gets the next token. Otherwise ignored.</li><li>write: the client sends the last token it was ever granted (even if its lease has expired: it may not know, for example after a long pause). A client never granted a token can't write. The storage accepts if token ≥ highest seen and then stores the value and raises highest seen.</li></ul>Write <code>run(events, lease)</code> returning <code>(final_value, rejected)</code>: the stored value (None if nothing accepted) and the list of <code>(client, value)</code> writes that were rejected, in order.`,
sig:"run(events, lease)",st:R`def run(events, lease):
    pass`,
T:[["run([('acquire', 'A', 0), ('write', 'A', 1, 'a1'), ('acquire', 'B', 12), ('write', 'B', 13, 'b1'), ('write', 'A', 14, 'a2')], 10)","('b1', [('A', 'a2')])"],["run([('acquire', 'A', 0), ('acquire', 'B', 5), ('write', 'B', 6, 'b'), ('write', 'A', 7, 'a')], 10)","('a', [('B', 'b')])"],["run([('acquire', 'A', 0), ('acquire', 'B', 10), ('write', 'A', 11, 'late'), ('write', 'B', 12, 'ok')], 10)","('ok', [])"],["run([('write', 'C', 0, 'x')], 5)","(None, [('C', 'x')])"]],
h:["Track holder, granted_at, next token, each client's last token, and the storage's highest token.","A zombie (A after B was granted) still sends its old, smaller token, so storage rejects it."],
sol:R`def run(events, lease):
    holder, granted_at, next_token = None, None, 1
    token_of = {}
    highest, value, rejected = 0, None, []
    for e in events:
        if e[0] == "acquire":
            _, client, t = e
            if holder is None or t >= granted_at + lease:
                holder, granted_at = client, t
                token_of[client] = next_token
                next_token += 1
        else:
            _, client, t, v = e
            tok = token_of.get(client)
            if tok is not None and tok >= highest:
                highest, value = tok, v
            else:
                rejected.append((client, v))
    return (value, rejected)`,
why:`A lease alone can't stop a paused client that wakes up and writes; the storage checking tokens can.`,
w:["Trust the client to know its lease expired (a GC pause breaks that).","The storage rejects tokens older than the newest it has seen.",["Grant: free or expired → next token","Write: compare token with highest seen","Collect rejections"],"Rejecting based on lease time at the storage: storage clocks can't be trusted either."]});

P({id:"lq10",tp:"sysd",c:"dist.consistency",t:"Is this history linearizable?",d:"H",pr:3,p:`Clients read and write one register (initial value 0). Each operation is <code>(start, end, kind, value)</code> with kind "w" (wrote value) or "r" (read value). The history is <b>linearizable</b> if you can put all operations in one order such that (1) if a ended before b started (a.end &lt; b.start), a comes first, and (2) every read returns the value of the latest write before it in that order (0 if none). Write <code>linearizable(ops)</code> (at most 7 operations: trying orders is fine).`,
sig:"linearizable(ops)",st:R`def linearizable(ops):
    pass`,
T:[["linearizable([(0, 2, 'w', 1), (3, 4, 'r', 1)])","True"],["linearizable([(0, 2, 'w', 1), (3, 4, 'r', 0)])","False"],["linearizable([(0, 5, 'w', 1), (1, 2, 'r', 0), (3, 4, 'r', 1)])","True"],["linearizable([(0, 5, 'w', 1), (1, 2, 'r', 1), (3, 4, 'r', 0)])","False"],["linearizable([(0, 3, 'w', 1), (0, 3, 'w', 2), (4, 5, 'r', 2), (6, 7, 'r', 1)])","False"],["linearizable([])","True"]],
h:["Try permutations of the operations; skip one that puts b before a when a.end < b.start.","Then replay it: keep the current value, check each read."],
sol:R`from itertools import permutations

def linearizable(ops):
    for order in permutations(ops):
        pos = {id(o): i for i, o in enumerate(order)}
        if any(a[1] < b[0] and pos[id(a)] > pos[id(b)] for a in ops for b in ops):
            continue
        cur, ok = 0, True
        for start, end, kind, v in order:
            if kind == "w":
                cur = v
            elif v != cur:
                ok = False
                break
        if ok:
            return True
    return False`,
why:`Tools like Jepsen's Knossos check real databases exactly this way (with smarter search).`,
w:["Sort by start time and replay (misses legal reorderings of overlapping ops).","Search all orders that respect real time.",["Generate orders","Reject ones that break real-time order","Replay reads against the latest write"],"Once a read sees 1, a later read can't see 0 again: that's the stale-read pattern."]});

P({id:"lq11",tp:"sysd",c:"dist.quorum",t:"Sloppy quorum with hinted handoff",d:"H",pr:3,p:`Nodes sit on a ring (the list <code>ring</code>, wrapping around). A key's <b>home</b> replicas are the <code>n</code> nodes starting at index <code>start</code>. Write <code>sloppy_write(ring, start, n, w, down)</code>: every live home node stores the write normally (hint None). For each dead home node (in ring order), the write goes to the next live node <b>after</b> the home range, walking forward and wrapping, that hasn't been used yet, stored with a hint naming the dead home. Return <code>(targets, ok)</code>: targets is a list of <code>(node, hint)</code> (live homes first in ring order, then the stand-ins), ok is True when at least w nodes stored it. Assume n ≤ len(ring).`,
sig:"sloppy_write(ring, start, n, w, down)",st:R`def sloppy_write(ring, start, n, w, down):
    pass`,
T:[["sloppy_write(['a', 'b', 'c', 'd', 'e'], 0, 3, 2, set())","([('a', None), ('b', None), ('c', None)], True)"],["sloppy_write(['a', 'b', 'c', 'd', 'e'], 0, 3, 3, {'b'})","([('a', None), ('c', None), ('d', 'b')], True)"],["sloppy_write(['a', 'b', 'c', 'd', 'e'], 3, 3, 2, {'d', 'a'})","([('e', None), ('b', 'd'), ('c', 'a')], True)"],["sloppy_write(['a', 'b', 'c'], 0, 3, 2, {'a', 'b'})","([('c', None)], False)"],["sloppy_write(['a', 'b', 'c', 'd'], 1, 2, 2, {'b', 'c', 'd'})","([('a', 'b')], False)"]],
h:["homes = [ring[(start + i) % len(ring)] for i in range(n)].","Stand-ins come from positions start + n, start + n + 1, ... (wrapping), skipping dead nodes, homes and nodes already used; stop after one full lap."],
sol:R`def sloppy_write(ring, start, n, w, down):
    size = len(ring)
    homes = [ring[(start + i) % size] for i in range(n)]
    targets = [(h, None) for h in homes if h not in down]
    used = set(homes)
    pos = start + n
    for h in homes:
        if h not in down:
            continue
        while pos < start + size:
            cand = ring[pos % size]
            pos += 1
            if cand not in down and cand not in used:
                used.add(cand)
                targets.append((cand, h))
                break
    return (targets, len(targets) >= w)`,
why:`Sloppy quorums keep writes available during failures, at the price of the overlap guarantee: a later read of the home nodes may miss the write until handoff.`,
w:["Fail the write when a home node is down (less available).","Borrow the next healthy node and leave a hint.",["Write to live homes","Walk past the home range for stand-ins","Count successes against w"],"Reusing a stand-in for two dead homes, or picking a home node as a stand-in."]});

P({id:"lq12",tp:"sysd",c:"dist.consensus",t:"Raft: a follower handles AppendEntries",d:"H",pr:3,p:`A follower's log is a list of <code>(term, command)</code>; log index i (1-based) is <code>log[i − 1]</code>. The leader sends <code>prev_index</code>, <code>prev_term</code>, <code>entries</code> (a list of (term, command) that go after prev_index) and <code>leader_commit</code>. Write <code>append_entries(log, commit, prev_index, prev_term, entries, leader_commit)</code> returning <code>(success, new_log, new_commit)</code>:<ul><li>If prev_index &gt; 0 and the log has no entry at prev_index, or that entry's term ≠ prev_term: fail, return the log and commit unchanged.</li><li>Otherwise, for each new entry at index prev_index + 1 + k: if the log has an entry there with a different term, delete it and everything after it; then append any entries not already present.</li><li>new_commit = max(commit, min(leader_commit, index of the last new entry)) where the last new entry index is prev_index + len(entries).</li></ul>Don't modify the input list.`,
sig:"append_entries(log, commit, prev_index, prev_term, entries, leader_commit)",st:R`def append_entries(log, commit, prev_index, prev_term, entries, leader_commit):
    pass`,
T:[["append_entries([(1, 'x')], 0, 1, 1, [(1, 'y')], 1)","(True, [(1, 'x'), (1, 'y')], 1)"],["append_entries([(1, 'x')], 0, 2, 1, [(1, 'z')], 2)","(False, [(1, 'x')], 0)"],["append_entries([(1, 'x'), (1, 'y'), (1, 'q')], 1, 1, 1, [(2, 'y2')], 2)","(True, [(1, 'x'), (2, 'y2')], 2)"],["append_entries([(1, 'x'), (2, 'y')], 1, 1, 1, [(2, 'y')], 1)","(True, [(1, 'x'), (2, 'y')], 1)"],["append_entries([(1, 'x'), (1, 'y')], 0, 1, 2, [(2, 'z')], 2)","(False, [(1, 'x'), (1, 'y')], 0)"],["append_entries([], 0, 0, 0, [(1, 'a'), (1, 'b')], 5)","(True, [(1, 'a'), (1, 'b')], 2)"]],
h:["Check the consistency point first: prev_index == 0, or log[prev_index − 1][0] == prev_term.","Walk the entries: same index and same term → already there; different term → truncate there, then append the rest."],
sol:R`def append_entries(log, commit, prev_index, prev_term, entries, leader_commit):
    if prev_index > 0 and (len(log) < prev_index or log[prev_index - 1][0] != prev_term):
        return (False, list(log), commit)
    new = list(log)
    for k, entry in enumerate(entries):
        i = prev_index + k                     # 0-based position of this entry
        if i < len(new):
            if new[i][0] == entry[0]:
                continue
            del new[i:]
        new.append(entry)
    last_new = prev_index + len(entries)
    return (True, new, max(commit, min(leader_commit, last_new)))`,
why:`This one rule (match at prev_index, truncate on conflict) is what makes every follower's log converge on the leader's.`,
w:["Always replace the follower's log with the leader's (sends huge messages).","Match at prev_index, then fix only the conflicting tail.",["Check prev_index and prev_term","Skip matching entries, truncate at the first conflict","Append and advance commit"],"Truncating even when the entries match: a delayed, old message would erase newer entries."]});

P({id:"lq13",tp:"sysd",c:"dist.clocks",t:"Vector clocks: find the concurrent events",d:"H",pr:3,p:`<code>n</code> processes are numbered 0..n−1, each starting with a vector of n zeros. Events in order are <code>(p, "local")</code>, <code>(p, "send", msg)</code> or <code>(p, "recv", msg)</code>. Every event increments the process's own entry; a send attaches the vector after incrementing; a receive first takes the element-wise max with the attached vector. Write <code>concurrent(n, events)</code> returning the sorted list of pairs <code>(i, j)</code>, i &lt; j, of event indices that are concurrent (neither vector is ≤ the other in every position).`,
sig:"concurrent(n, events)",st:R`def concurrent(n, events):
    pass`,
T:[["concurrent(2, [(0, 'local'), (1, 'local')])","[(0, 1)]"],["concurrent(2, [(0, 'send', 'm'), (1, 'recv', 'm')])","[]"],["concurrent(2, [(0, 'send', 'm'), (1, 'local'), (1, 'recv', 'm'), (0, 'local')])","[(0, 1), (1, 3), (2, 3)]"],["concurrent(3, [(0, 'send', 'a'), (1, 'recv', 'a'), (1, 'send', 'b'), (2, 'local'), (2, 'recv', 'b')])","[(0, 3), (1, 3), (2, 3)]"]],
h:["Store a copy of each event's vector; keep sent vectors in a dict by msg.","a ≤ b when every a[k] ≤ b[k]. Concurrent when neither a ≤ b nor b ≤ a."],
sol:R`def concurrent(n, events):
    clocks = [[0] * n for _ in range(n)]
    sent, stamps = {}, []
    for e in events:
        p = e[0]
        if e[1] == "recv":
            clocks[p] = [max(a, b) for a, b in zip(clocks[p], sent[e[2]])]
        clocks[p][p] += 1
        if e[1] == "send":
            sent[e[2]] = list(clocks[p])
        stamps.append(list(clocks[p]))
    le = lambda a, b: all(x <= y for x, y in zip(a, b))
    return [(i, j) for i in range(len(stamps)) for j in range(i + 1, len(stamps))
            if not le(stamps[i], stamps[j]) and not le(stamps[j], stamps[i])]`,
why:`Dynamo-style stores use exactly this test to decide whether two versions conflict.`,
w:["Compare Lamport numbers (can't detect concurrency).","Vectors: concurrent means neither is ≤ the other.",["Simulate the vectors","Save each event's copy","Compare all pairs"],"Appending the vector object itself instead of a copy: later events change it."]});

P({id:"lq14",tp:"sysd",c:"dist.2pc",t:"2PC: recovering after the coordinator crashes",d:"H",pr:3,p:`After a crash, each participant's state is "none" (never prepared), "prepared", "committed" or "aborted". <code>decision</code> is the coordinator's logged decision: "commit", "abort" or None (it crashed before logging one). Write <code>recover(decision, states)</code> returning a dict participant → final outcome:<ul><li>If the coordinator logged a decision, every participant ends with it ("committed" or "aborted").</li><li>If not, participants ask each other: if any participant committed, everyone commits; else if any participant aborted or never prepared ("none"), it's safe for everyone to abort; else (everyone is prepared) the outcome is "blocked" for all.</li></ul>`,
sig:"recover(decision, states)",st:R`def recover(decision, states):
    pass`,
T:[["recover('commit', {'a': 'prepared', 'b': 'committed'})","{'a': 'committed', 'b': 'committed'}"],["recover(None, {'a': 'prepared', 'b': 'committed'})","{'a': 'committed', 'b': 'committed'}"],["recover(None, {'a': 'prepared', 'b': 'none'})","{'a': 'aborted', 'b': 'aborted'}"],["recover(None, {'a': 'prepared', 'b': 'prepared'})","{'a': 'blocked', 'b': 'blocked'}"],["recover('abort', {'a': 'prepared', 'b': 'none'})","{'a': 'aborted', 'b': 'aborted'}"],["recover(None, {'a': 'aborted', 'b': 'prepared', 'c': 'prepared'})","{'a': 'aborted', 'b': 'aborted', 'c': 'aborted'}"]],
h:["Map the decision to an outcome first.","Without a decision, look at the set of participant states in the order: committed, then aborted/none, then all prepared."],
sol:R`def recover(decision, states):
    if decision == "commit":
        out = "committed"
    elif decision == "abort":
        out = "aborted"
    else:
        seen = set(states.values())
        if "committed" in seen:
            out = "committed"
        elif "aborted" in seen or "none" in seen:
            out = "aborted"
        else:
            out = "blocked"
    return {p: out for p in states}`,
why:`"Everyone prepared, coordinator silent" is the case 2PC can't resolve: that's why it's called blocking.`,
w:["Let each participant decide alone (they could disagree).","Use the logged decision, else what the others know.",["Decision logged → apply it","Someone committed → commit","Someone not prepared → abort, else blocked"],"Aborting when everyone is prepared: the coordinator might already have told someone to commit."]});

P({id:"lq15",tp:"sysd",c:"dist.mapreduce",t:"Salting hot keys to balance reducers",d:"H",pr:3,p:`<code>counts</code> maps key → number of records. Any key with more than <code>limit</code> records is split into k = ceil(count / limit) salted pieces as equal as possible (the first count % k pieces get one extra). Then assign pieces to <code>r</code> reducers greedily: largest piece first (ties by key name, then piece number), each to the reducer with the least load so far (lowest index on ties). Write <code>balance(counts, r, limit)</code> returning the list of reducer loads.`,
sig:"balance(counts, r, limit)",st:R`def balance(counts, r, limit):
    pass`,
T:[["balance({'a': 10, 'b': 2, 'c': 2}, 2, 100)","[10, 4]"],["balance({'a': 10, 'b': 2, 'c': 2}, 2, 5)","[7, 7]"],["balance({'hot': 9, 'x': 1}, 3, 3)","[4, 3, 3]"],["balance({}, 2, 5)","[0, 0]"],["balance({'k': 7}, 3, 2)","[3, 2, 2]"]],
h:["Pieces: (size, key, piece_number). Sort by (−size, key, piece).","Each piece goes to min(range(r), key=lambda i: (load[i], i))."],
sol:R`def balance(counts, r, limit):
    pieces = []
    for key, c in counts.items():
        k = -(-c // limit) if c > limit else 1
        for j in range(k):
            pieces.append((c // k + (1 if j < c % k else 0), key, j))
    pieces.sort(key=lambda p: (-p[0], p[1], p[2]))
    load = [0] * r
    for size, _, _ in pieces:
        i = min(range(r), key=lambda i: (load[i], i))
        load[i] += size
    return load`,
why:`Salting turns one reducer doing 90% of the work into several sharing it; a second step then merges the salted partial results.`,
w:["Ignore skew and wait for the slowest reducer.","Split hot keys, then give big pieces out first.",["Split keys above the limit","Sort pieces biggest first","Assign to the lightest reducer"],"Splitting a key into pieces but forgetting the remainder records."]});

P({id:"lq16",tp:"sysd",c:"dist.blockchain",t:"Fork choice: the heaviest chain",d:"H",pr:3,p:`Blocks arrive as <code>(id, parent, work)</code>, in any order (a child can come before its parent); the genesis block has parent None. Several blocks can share a parent (a fork). A block whose parent never arrived is an orphan and is ignored (so are its descendants). Write <code>best_chain(blocks)</code> returning the list of block ids from genesis to the tip with the greatest total work along its path (ties: the tip with the smaller id). Assume exactly one genesis block.`,
sig:"best_chain(blocks)",st:R`def best_chain(blocks):
    pass`,
T:[["best_chain([('g', None, 1), ('a', 'g', 2), ('b', 'a', 2)])","['g', 'a', 'b']"],["best_chain([('g', None, 1), ('a', 'g', 1), ('b', 'a', 1), ('c', 'g', 5)])","['g', 'c']"],["best_chain([('g', None, 1), ('x', 'zzz', 100), ('a', 'g', 1)])","['g', 'a']"],["best_chain([('g', None, 1), ('b', 'g', 3), ('a', 'g', 3)])","['g', 'a']"],["best_chain([('g', None, 1)])","['g']"]],
h:["Total work of a block = its work + its parent's total (only if the parent is reachable from genesis).","Blocks may arrive before their parent: group them by parent first, then walk down from the genesis block."],
sol:R`def best_chain(blocks):
    parent, children, total = {}, {}, {}
    todo = []
    for b, p, w in blocks:
        parent[b] = p
        children.setdefault(p, []).append((b, w))
        if p is None:
            total[b] = w
            todo.append(b)
    while todo:                        # down from the genesis block: an orphan is never reached
        b = todo.pop()
        for child, w in children.get(b, []):
            total[child] = total[b] + w
            todo.append(child)
    tip = min(total, key=lambda b: (-total[b], b))
    path = []
    while tip is not None:
        path.append(tip)
        tip = parent[tip]
    return path[::-1]`,
why:`Bitcoin follows the chain with the most work, not the most blocks, so an attacker needs most of the hash power to rewrite history.`,
w:["Pick the longest chain by block count.","Sum work along each path and follow the heaviest.",["Total work per block (skip orphans)","Pick the heaviest tip","Walk parents back to genesis"],"Counting orphans whose parent never arrived."]});

P({id:"lq17",tp:"sysd",c:"dist.gossip",t:"Simulate gossip failure detection",d:"H",pr:3,p:`Every node keeps a table node → <code>(heartbeat, round_last_changed)</code>, starting with every node at (0, 0). <code>dead</code> maps a node to the round from which it has crashed. In each round r = 1, 2, ...: (1) every live node increments its own heartbeat and sets its round_last_changed to r; (2) for each pair <code>(a, b)</code> in <code>rounds[r − 1]</code> where both are alive, they merge both ways: for every entry where the other's heartbeat is higher, take it and set round_last_changed to r (use the tables as they were at the start of the exchange). After the last round R, a live node considers a node failed if R − round_last_changed ≥ <code>t_fail</code> (never itself). Write <code>gossip(nodes, rounds, dead, t_fail)</code> returning a dict live node → sorted list of nodes it considers failed.`,
sig:"gossip(nodes, rounds, dead, t_fail)",st:R`def gossip(nodes, rounds, dead, t_fail):
    pass`,
T:[["gossip(['a', 'b'], [[('a', 'b')], [('a', 'b')]], {}, 2)","{'a': [], 'b': []}"],["gossip(['a', 'b', 'c'], [[('a', 'b')], [('b', 'c')], [('a', 'b')], [('b', 'c')]], {'c': 2}, 2)","{'a': ['c'], 'b': ['c']}"],["gossip(['a', 'b', 'c'], [[('a', 'b')], [('a', 'b')], [('a', 'b')]], {}, 3)","{'a': ['c'], 'b': ['c'], 'c': ['a', 'b']}"],["gossip(['x'], [[], []], {}, 1)","{'x': []}"]],
h:["alive(n, r) = n not in dead or r < dead[n].","Merge from copies: ta, tb = dict(table[a]), dict(table[b]), then update each from the other's copy."],
sol:R`def gossip(nodes, rounds, dead, t_fail):
    table = {n: {m: (0, 0) for m in nodes} for n in nodes}
    alive = lambda n, r: n not in dead or r < dead[n]
    R = len(rounds)
    for r in range(1, R + 1):
        for n in nodes:
            if alive(n, r):
                table[n][n] = (table[n][n][0] + 1, r)
        for a, b in rounds[r - 1]:
            if not (alive(a, r) and alive(b, r)):
                continue
            ta, tb = dict(table[a]), dict(table[b])
            for m in nodes:
                if tb[m][0] > ta[m][0]:
                    table[a][m] = (tb[m][0], r)
                if ta[m][0] > tb[m][0]:
                    table[b][m] = (ta[m][0], r)
    return {n: sorted(m for m in nodes if m != n and R - table[n][m][1] >= t_fail)
            for n in nodes if alive(n, R)}`,
why:`Nodes that never gossip directly still learn about each other through the middle node, which is why gossip needs no central server.`,
w:["Ping every node from every node each round (N² messages).","Exchange tables with a few peers; a stale heartbeat means suspicion.",["Bump own heartbeat","Merge tables pairwise","Flag entries unchanged for t_fail rounds"],"Merging in place, so b receives values a only just copied from b."]});
