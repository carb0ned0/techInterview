// Build-ups for the distributed-systems lessons: one small program per lesson, written in parts.
// Each part adds a function; its tests keep the earlier parts' tests.

SER("bdist.intro", {c:"dist.intro", tp:"sysd", sn:"A payment client that survives a bad network"}, [
{id:"bdist-intro-1",d:"E",t:"Exponential backoff with a cap",p:`Retrying instantly hammers a struggling server. Write <code>backoff(base, cap, attempt)</code>: the wait before retry number <code>attempt</code> (0 for the first retry) is <code>base · 2<sup>attempt</sup></code>, but never more than <code>cap</code>.`,
sig:"backoff(base, cap, attempt)",st:R`def backoff(base, cap, attempt):
    pass`,
T:[["backoff(100, 10000, 0)","100"],["backoff(100, 10000, 3)","800"],["backoff(100, 1000, 5)","1000"],["backoff(1, 1, 10)","1"]],
h:["min(cap, base * 2 ** attempt)."],
sol:R`def backoff(base, cap, attempt):
    return min(cap, base * 2 ** attempt)`,
w:["A fixed wait between retries (everyone retries in lockstep).","Double the wait each time, up to a cap.",["base · 2^attempt","Cap it"],"No cap: the 20th retry would wait days."]},
{id:"bdist-intro-2",d:"M",t:"Retry until it works",p:`Write <code>call_with_retry(results, max_attempts, base, cap)</code>. <code>results</code> lists what each attempt would return: "ok", "timeout" or "error". Try up to max_attempts times, stopping at the first "ok". If <code>results</code> is shorter than that, the missing attempts fail too (and are still waited for). Before attempt i (i ≥ 1) wait <code>backoff(base, cap, i − 1)</code>. Return <code>(outcome, total_wait)</code> where outcome is "ok" or "gave up".`,
sig:"call_with_retry(results, max_attempts, base, cap)",st:R`def call_with_retry(results, max_attempts, base, cap):
    pass`,
T:[["call_with_retry(['ok'], 3, 100, 1000)","('ok', 0)"],["call_with_retry(['timeout', 'error', 'ok'], 5, 100, 1000)","('ok', 300)"],["call_with_retry(['timeout', 'timeout', 'timeout', 'ok'], 3, 100, 150)","('gave up', 250)"],["call_with_retry([], 2, 10, 100)","('gave up', 10)"]],
h:["Loop i over range(max_attempts); add the backoff when i > 0; stop at 'ok'.","An attempt beyond the end of results counts as a timeout."],
sol:R`def call_with_retry(results, max_attempts, base, cap):
    total = 0
    for i in range(max_attempts):
        if i > 0:
            total += backoff(base, cap, i - 1)
        if i < len(results) and results[i] == "ok":
            return ("ok", total)
    return ("gave up", total)`,
w:["Retry forever.","Retry a fixed number of times with growing waits.",["Wait before each retry","Stop at ok","Give up after max_attempts"],"Waiting before the very first attempt."]},
{id:"bdist-intro-3",d:"M",t:"Retries that don't charge twice",p:`A client charges a card with an idempotency key and retries. Each attempt's fate is "lost_request" (the server never saw it), "lost_reply" (the server did the work but the reply was lost) or "ok". The server remembers keys it has processed and charges each key once. Write <code>charge(fates, amount, max_attempts, use_key)</code> returning <code>(total_charged, outcome)</code> where outcome is "ok" as soon as an attempt succeeds, else "gave up" after max_attempts (an attempt is "ok" for the client only when its fate is "ok"). With <code>use_key=False</code> the server can't tell retries apart and charges every attempt it sees. If <code>fates</code> ends before max_attempts, the client gives up.`,
sig:"charge(fates, amount, max_attempts, use_key)",st:R`def charge(fates, amount, max_attempts, use_key):
    pass`,
T:[["charge(['ok'], 5, 3, True)","(5, 'ok')"],["charge(['lost_reply', 'ok'], 5, 3, True)","(5, 'ok')"],["charge(['lost_reply', 'ok'], 5, 3, False)","(10, 'ok')"],["charge(['lost_request', 'lost_reply', 'lost_reply'], 5, 3, True)","(5, 'gave up')"],["charge(['lost_request', 'lost_request'], 5, 2, False)","(0, 'gave up')"]],
h:["The server sees the attempt unless the fate is lost_request.","Keep a set of processed keys; with use_key every attempt carries the same key."],
sol:R`def charge(fates, amount, max_attempts, use_key):
    seen, total, outcome = set(), 0, "gave up"
    for i in range(min(max_attempts, len(fates))):
        fate = fates[i]
        if fate != "lost_request":
            key = "k1" if use_key else i
            if key not in seen:
                seen.add(key)
                total += amount
        if fate == "ok":
            outcome = "ok"
            break
    return (total, outcome)`,
w:["Never retry (a lost reply looks like a failure forever).","Retry with the same key; the server dedupes.",["Server sees all but lost requests","Charge each key once","Client stops at ok"],"A new key per retry: that's the same as no key."]}]);

SER("bdist.consistency", {c:"dist.consistency", tp:"sysd", sn:"A replicated store you can audit"}, [
{id:"bdist-consistency-1",d:"E",t:"What a replica knows so far",p:`The leader's log is a list of <code>(key, value)</code> writes. A replica that has applied the first <code>upto</code> entries holds the result of those writes. Write <code>state(log, upto)</code> returning that dict.`,
sig:"state(log, upto)",st:R`def state(log, upto):
    pass`,
T:[["state([('x', 1), ('y', 2), ('x', 3)], 3)","{'x': 3, 'y': 2}"],["state([('x', 1), ('y', 2), ('x', 3)], 1)","{'x': 1}"],["state([('x', 1)], 0)","{}"]],
h:["dict(log[:upto]) keeps the last value per key."],
sol:R`def state(log, upto):
    out = {}
    for k, v in log[:upto]:
        out[k] = v
    return out`,
w:["Copy the leader's whole state each time.","Replay the log prefix.",["Slice the log","Apply in order"],"Applying the whole log regardless of upto."]},
{id:"bdist-consistency-2",d:"E",t:"Which reads were stale?",p:`<code>progress</code> maps replica → how many log entries it has applied. Write <code>audit(log, progress, reads)</code>: for each read <code>(replica, key)</code> return <code>(value_seen, stale)</code> where value_seen is the replica's value (None if missing) and stale is True when it differs from the leader's value (the full log).`,
sig:"audit(log, progress, reads)",st:R`def audit(log, progress, reads):
    pass`,
T:[["audit([('x', 1), ('x', 2)], {'a': 2, 'b': 1}, [('a', 'x'), ('b', 'x')])","[(2, False), (1, True)]"],["audit([('x', 1), ('y', 5)], {'a': 1}, [('a', 'y')])","[(None, True)]"],["audit([('x', 1)], {'a': 0}, [])","[]"]],
h:["leader = state(log, len(log)); a replica's view = state(log, progress[r])."],
sol:R`def audit(log, progress, reads):
    leader = state(log, len(log))
    out = []
    for r, key in reads:
        seen = state(log, progress[r]).get(key)
        out.append((seen, seen != leader.get(key)))
    return out`,
w:["Assume replicas are always up to date.","Compare each replica's view with the leader's.",["Leader state from the full log","Replica state from its progress","Compare"],"Using the replica's progress for the leader too."]},
{id:"bdist-consistency-3",d:"M",t:"Read your own writes from replicas",p:`A user's session remembers <code>last</code>: the log length right after their own latest write. Write <code>session_read(log, progress, last, key, order)</code>: try replicas in <code>order</code> and read from the first whose progress ≥ last; if none has caught up, read from the leader. Return <code>(source, value)</code> where source is the replica name or "leader".`,
sig:"session_read(log, progress, last, key, order)",st:R`def session_read(log, progress, last, key, order):
    pass`,
T:[["session_read([('x', 1), ('x', 2)], {'a': 1, 'b': 2}, 2, 'x', ['a', 'b'])","('b', 2)"],["session_read([('x', 1), ('x', 2)], {'a': 1, 'b': 1}, 2, 'x', ['a', 'b'])","('leader', 2)"],["session_read([('x', 1), ('x', 2)], {'a': 1}, 1, 'x', ['a'])","('a', 1)"],["session_read([('y', 7)], {'a': 1}, 0, 'x', ['a'])","('a', None)"]],
h:["for r in order: if progress[r] >= last: return (r, state(log, progress[r]).get(key))."],
sol:R`def session_read(log, progress, last, key, order):
    for r in order:
        if progress[r] >= last:
            return (r, state(log, progress[r]).get(key))
    return ("leader", state(log, len(log)).get(key))`,
w:["Always read from the leader (it becomes the bottleneck).","Use any replica that has caught up to the user's own last write.",["Try replicas in order","Pick the first with progress ≥ last","Fall back to the leader"],"Comparing against the leader's log length instead of the user's last write: you'd lose the benefit of replicas."]}]);

SER("bdist.quorum", {c:"dist.quorum", tp:"sysd", sn:"A Dynamo-style key-value store"}, [
{id:"bdist-quorum-1",d:"E",t:"A quorum write",p:`<code>replicas</code> maps name → dict key → <code>(version, value)</code>. Write <code>write(replicas, key, version, value, live, w)</code>: store the value on every replica named in <code>live</code> (update in place) and return True when at least w replicas stored it.`,
sig:"write(replicas, key, version, value, live, w)",st:R`def write(replicas, key, version, value, live, w):
    pass`,
setup:R`def fresh():
    return {"a": {}, "b": {}, "c": {}}

def show(reps):
    return {n: reps[n] for n in sorted(reps)}`,
T:[["write(fresh(), 'k', 1, 'v', ['a', 'b'], 2)","True"],["write(fresh(), 'k', 1, 'v', ['a'], 2)","False"],["(lambda r: (write(r, 'k', 1, 'v', ['a', 'c'], 2), show(r)))(fresh())","(True, {'a': {'k': (1, 'v')}, 'b': {}, 'c': {'k': (1, 'v')}})"]],
h:["for n in live: replicas[n][key] = (version, value)."],
sol:R`def write(replicas, key, version, value, live, w):
    for n in live:
        replicas[n][key] = (version, value)
    return len(live) >= w`,
w:["Wait for every replica (one slow node blocks all writes).","Wait for w acknowledgements.",["Store on each live replica","Compare the count with w"],"Returning success before checking the count."]},
{id:"bdist-quorum-2",d:"E",t:"A quorum read",p:`Write <code>read(replicas, key, ask, r)</code>: the first r replicas in <code>ask</code> answer; return the value with the highest version among them (None if none of them has the key).`,
sig:"read(replicas, key, ask, r)",st:R`def read(replicas, key, ask, r):
    pass`,
T:[["read({'a': {'k': (2, 'new')}, 'b': {'k': (1, 'old')}, 'c': {}}, 'k', ['b', 'a', 'c'], 2)","'new'"],["read({'a': {'k': (2, 'new')}, 'b': {'k': (1, 'old')}, 'c': {}}, 'k', ['b', 'c', 'a'], 2)","'old'"],["read({'a': {}, 'b': {}}, 'k', ['a', 'b'], 2)","None"]],
h:["answers = [replicas[n][key] for n in ask[:r] if key in replicas[n]].","max by version."],
sol:R`def read(replicas, key, ask, r):
    answers = [replicas[n][key] for n in ask[:r] if key in replicas[n]]
    return max(answers)[1] if answers else None`,
w:["Ask one replica (it may be stale).","Ask r and keep the newest version.",["Take the first r","Collect their versions","Return the newest value"],"Picking the first answer instead of the highest version."]},
{id:"bdist-quorum-3",d:"M",t:"Repair replicas that drifted",p:`Replicas drift apart when writes reach only some of them. Write <code>anti_entropy(replicas)</code>: for every key on any replica, copy the highest-version <code>(version, value)</code> to every replica that is missing it or has an older version (update in place). Return how many (replica, key) entries were changed.`,
sig:"anti_entropy(replicas)",st:R`def anti_entropy(replicas):
    pass`,
T:[["anti_entropy({'a': {'k': (2, 'x')}, 'b': {'k': (1, 'y')}, 'c': {}})","2"],["(lambda r: (anti_entropy(r), show(r)))({'a': {'k': (1, 'x')}, 'b': {'j': (3, 'z')}})","(2, {'a': {'k': (1, 'x'), 'j': (3, 'z')}, 'b': {'j': (3, 'z'), 'k': (1, 'x')}})"],["anti_entropy({'a': {'k': (1, 'x')}, 'b': {'k': (1, 'x')}})","0"],["(lambda r: (write(r, 'k', 1, 'v', ['a'], 1), anti_entropy(r), read(r, 'k', ['c'], 1)))(fresh())","(True, 2, 'v')"]],
h:["First find the best version per key across all replicas.","Then compare every replica against it."],
sol:R`def anti_entropy(replicas):
    best = {}
    for data in replicas.values():
        for k, vv in data.items():
            if k not in best or vv[0] > best[k][0]:
                best[k] = vv
    changed = 0
    for data in replicas.values():
        for k, vv in best.items():
            if k not in data or data[k][0] < vv[0]:
                data[k] = vv
                changed += 1
    return changed`,
w:["Rely only on reads to repair data (rarely read keys never heal).","Periodically sync every key to its newest version.",["Find the newest version per key","Push it to replicas that lack it","Count the fixes"],"Copying a lower version over a higher one."]}]);

SER("bdist.consensus", {c:"dist.consensus", tp:"sysd", sn:"Log replication on a Raft leader"}, [
{id:"bdist-consensus-1",d:"E",t:"What does a majority have?",p:`<code>match</code> lists, for every server including the leader, the highest log index it has stored. Write <code>majority_index(match)</code>: the highest index stored on a majority of servers.`,
sig:"majority_index(match)",st:R`def majority_index(match):
    pass`,
T:[["majority_index([5, 5, 3])","5"],["majority_index([7, 2, 2, 7, 1])","2"],["majority_index([4])","4"],["majority_index([9, 1, 1, 1])","1"]],
h:["Sort in descending order; the value at position len // 2 is held by at least a majority."],
sol:R`def majority_index(match):
    return sorted(match, reverse=True)[len(match) // 2]`,
w:["Try every index and count servers that have it.","Sort descending and read the middle.",["Sort descending","Take index n // 2"],"Taking the median of an ascending sort for even n (one short of a majority)."]},
{id:"bdist-consensus-2",d:"M",t:"Where does the follower's log match?",p:`Logs are lists of terms (entry i has term log[i − 1]). The leader starts with next = len(leader) + 1 and sends AppendEntries with prev = next − 1. The follower accepts if prev is 0, or it has an entry at prev with the same term as the leader's. On rejection the leader decrements next and tries again. Write <code>find_match(leader, follower)</code> returning <code>(rounds, prev)</code>: how many AppendEntries it took and the prev index that was accepted.`,
sig:"find_match(leader, follower)",st:R`def find_match(leader, follower):
    pass`,
T:[["find_match([1, 1, 2], [1, 1, 2])","(1, 3)"],["find_match([1, 1, 2, 3], [1, 1])","(3, 2)"],["find_match([1, 2, 2], [1, 1, 1, 1])","(3, 1)"],["find_match([1], [])","(2, 0)"]],
h:["prev = len(leader); loop: if prev == 0 or (prev <= len(follower) and follower[prev − 1] == leader[prev − 1]): return.","Otherwise prev −= 1 and count another round."],
sol:R`def find_match(leader, follower):
    prev, rounds = len(leader), 0
    while True:
        rounds += 1
        if prev == 0 or (prev <= len(follower) and follower[prev - 1] == leader[prev - 1]):
            return (rounds, prev)
        prev -= 1`,
w:["Send the whole log every time.","Walk back one entry per rejection until the logs agree.",["Start at the end of the leader's log","Check the follower's entry at prev","Step back on mismatch"],"Comparing only indices, not terms: same length doesn't mean same entries."]},
{id:"bdist-consensus-3",d:"H",t:"Replicate and commit a log",p:`Write <code>replicate(leader, followers, term)</code>. Each follower is a log (list of terms) or None if it is down. For each live follower, find the match point, then make its log equal to the leader's. Afterwards every live follower and the leader have match index len(leader); down followers have 0. The leader commits the highest N ≤ majority_index(matches) whose entry has the current <code>term</code> (0 if there is none). Return <code>(total_rounds, commit)</code>.`,
sig:"replicate(leader, followers, term)",st:R`def replicate(leader, followers, term):
    pass`,
T:[["replicate([1, 1, 2], [[1, 1], [1]], 2)","(5, 3)"],["replicate([1, 1, 2], [None, None], 2)","(0, 0)"],["replicate([1, 1], [[1, 1], [1]], 2)","(3, 0)"],["replicate([1, 2, 3], [[1, 2, 2, 2], None, [1]], 3)","(5, 3)"]],
h:["matches = [len(leader)] + [len(leader) if f is not None else 0 for f in followers].","N = majority_index(matches); step N down while N > 0 and leader[N − 1] != term."],
sol:R`def replicate(leader, followers, term):
    total = 0
    matches = [len(leader)]
    for f in followers:
        if f is None:
            matches.append(0)
            continue
        rounds, _ = find_match(leader, f)
        total += rounds
        matches.append(len(leader))
    n = majority_index(matches)
    while n > 0 and leader[n - 1] != term:
        n -= 1
    return (total, n)`,
w:["Commit as soon as the leader has the entry.","Commit only what a majority stores, from the current term.",["Bring each live follower up to date","Majority index over all servers","Step back to an entry of this term"],"Committing an old-term entry by counting replicas: Raft's Figure 8 shows how that can be overwritten."]}]);

SER("bdist.clocks", {c:"dist.clocks", tp:"sysd", sn:"Ordering a group chat across servers"}, [
{id:"bdist-clocks-1",d:"E",t:"Lamport stamps for many processes",p:`Events in order are <code>(p, "local")</code>, <code>(p, "send", msg)</code> or <code>(p, "recv", msg)</code>; every process starts at 0. Each event increments its process's clock; a send attaches the new value to msg; a receive first sets the clock to max(clock, attached). Write <code>stamps(events)</code> returning each event's clock value.`,
sig:"stamps(events)",st:R`def stamps(events):
    pass`,
T:[["stamps([(0, 'local'), (0, 'send', 'm'), (1, 'recv', 'm')])","[1, 2, 3]"],["stamps([(1, 'local'), (1, 'local'), (0, 'send', 'x'), (1, 'recv', 'x')])","[1, 2, 1, 3]"],["stamps([])","[]"]],
h:["clock = {} with .get(p, 0); sent = {}."],
sol:R`def stamps(events):
    clock, sent, out = {}, {}, []
    for e in events:
        p = e[0]
        c = clock.get(p, 0)
        if e[1] == "recv":
            c = max(c, sent[e[2]])
        c += 1
        if e[1] == "send":
            sent[e[2]] = c
        clock[p] = c
        out.append(c)
    return out`,
w:["One global counter (needs a central server).","A counter per process, merged on receive.",["Per-process clock","Max on receive, then +1","Remember stamps of sent messages"],"Forgetting that a receive takes the max before incrementing."]},
{id:"bdist-clocks-2",d:"E",t:"One order everyone agrees on",p:`Write <code>total_order(events)</code> returning the event indices sorted by (Lamport stamp, process id, index). Every server computing this gets the same order, and causes come before their effects.`,
sig:"total_order(events)",st:R`def total_order(events):
    pass`,
T:[["total_order([(1, 'local'), (0, 'local')])","[1, 0]"],["total_order([(0, 'send', 'm'), (1, 'local'), (1, 'local'), (1, 'recv', 'm')])","[0, 1, 2, 3]"],["total_order([(0, 'local'), (0, 'local')])","[0, 1]"]],
h:["s = stamps(events); sorted(range(n), key=lambda i: (s[i], events[i][0], i))."],
sol:R`def total_order(events):
    s = stamps(events)
    return sorted(range(len(events)), key=lambda i: (s[i], events[i][0], i))`,
w:["Sort by wall-clock time (servers disagree).","Sort by Lamport stamp, break ties by process id.",["Compute stamps","Sort with a tie-breaker"],"Without the process tie-breaker, two servers may order equal stamps differently."]},
{id:"bdist-clocks-3",d:"M",t:"Does this order respect causality?",p:`Write <code>respects(order, events)</code>: True if, in <code>order</code> (a list of event indices), every receive comes after its matching send, and each process's events stay in their original relative order.`,
sig:"respects(order, events)",st:R`def respects(order, events):
    pass`,
T:[["respects([0, 1], [(0, 'send', 'm'), (1, 'recv', 'm')])","True"],["respects([1, 0], [(0, 'send', 'm'), (1, 'recv', 'm')])","False"],["respects([1, 0], [(0, 'local'), (0, 'local')])","False"],["(lambda ev: respects(total_order(ev), ev))([(0, 'send', 'a'), (1, 'local'), (1, 'recv', 'a'), (1, 'send', 'b'), (0, 'recv', 'b')])","True"]],
h:["pos[i] = position of event i in order.","Check pos[send of m] < pos[recv of m], and for the same process, i < j implies pos[i] < pos[j]."],
sol:R`def respects(order, events):
    pos = {e: i for i, e in enumerate(order)}
    send_at = {e[2]: i for i, e in enumerate(events) if e[1] == "send"}
    for i, e in enumerate(events):
        if e[1] == "recv" and pos[send_at[e[2]]] > pos[i]:
            return False
    for i in range(len(events)):
        for j in range(i + 1, len(events)):
            if events[i][0] == events[j][0] and pos[i] > pos[j]:
                return False
    return True`,
w:["Trust any order that looks plausible.","Check sends before receives and per-process order.",["Position of each event","Each receive after its send","Same-process events keep their order"],"Checking only messages: a process's own events must also stay in order."]}]);

SER("bdist.2pc", {c:"dist.2pc", tp:"sysd", sn:"An order saga with compensations"}, [
{id:"bdist-2pc-1",d:"E",t:"Run a saga until a step fails",p:`A saga is a list of <code>(name, ok)</code> local steps. Write <code>run_steps(steps)</code> returning <code>(status, done)</code>: run steps in order until one fails; status is "done" or "failed:" + the failing step's name; done lists the names of the steps that succeeded.`,
sig:"run_steps(steps)",st:R`def run_steps(steps):
    pass`,
T:[["run_steps([('stock', True), ('pay', True)])","('done', ['stock', 'pay'])"],["run_steps([('stock', True), ('pay', False), ('ship', True)])","('failed:pay', ['stock'])"],["run_steps([])","('done', [])"]],
h:["Loop; on a failure return immediately."],
sol:R`def run_steps(steps):
    done = []
    for name, ok in steps:
        if not ok:
            return ("failed:" + name, done)
        done.append(name)
    return ("done", done)`,
w:["Run every step regardless of failures.","Stop at the first failure.",["Run in order","Stop on failure","Report what succeeded"],"Running steps after a failure."]},
{id:"bdist-2pc-2",d:"M",t:"Undo steps, with retries",p:`Compensations can fail too, so they are retried (up to 3 tries each). Write <code>compensate(done, outcomes)</code>: undo the done steps newest first, and go on with the others when one still fails after 3 tries; <code>outcomes[name]</code> lists what each try returns ("ok" or "fail"; tries past the end of the list fail). Return <code>(log, all_ok)</code>: log is a list of <code>(name, tries_used, ok)</code>.`,
sig:"compensate(done, outcomes)",st:R`def compensate(done, outcomes):
    pass`,
T:[["compensate(['stock', 'pay'], {'stock': ['ok'], 'pay': ['fail', 'ok']})","([('pay', 2, True), ('stock', 1, True)], True)"],["compensate(['stock'], {'stock': ['fail', 'fail', 'fail', 'ok']})","([('stock', 3, False)], False)"],["compensate([], {})","([], True)"]],
h:["for name in reversed(done): try up to 3 times; tries = position of the first 'ok' + 1."],
sol:R`def compensate(done, outcomes):
    log, all_ok = [], True
    for name in reversed(done):
        tries, ok = 0, False
        res = outcomes.get(name, [])
        while tries < 3 and not ok:
            ok = tries < len(res) and res[tries] == "ok"
            tries += 1
        log.append((name, tries, ok))
        all_ok = all_ok and ok
    return (log, all_ok)`,
w:["Try each compensation once.","Retry each compensation a few times.",["Reverse order","Up to 3 tries","Record the result"],"Stopping all compensation after one fails: the others still need undoing."]},
{id:"bdist-2pc-3",d:"M",t:"Run or roll back a whole saga",p:`Write <code>saga(steps, outcomes)</code>: run the steps; if one fails, compensate the done steps. Return "completed", "rolled back", or "stuck: " + the names whose compensation never succeeded, joined with <code>", "</code> (in the order they were tried), for a human to fix.`,
sig:"saga(steps, outcomes)",st:R`def saga(steps, outcomes):
    pass`,
T:[["saga([('stock', True), ('pay', True)], {})","'completed'"],["saga([('stock', True), ('pay', True), ('ship', False)], {'stock': ['ok'], 'pay': ['ok']})","'rolled back'"],["saga([('stock', True), ('pay', True), ('ship', False)], {'stock': ['ok'], 'pay': []})","'stuck: pay'"],["saga([('a', True), ('b', True), ('c', False)], {})","'stuck: b, a'"]],
h:["status, done = run_steps(steps); if status == 'done' → completed.","log, ok = compensate(done, outcomes); list the names with ok False."],
sol:R`def saga(steps, outcomes):
    status, done = run_steps(steps)
    if status == "done":
        return "completed"
    log, ok = compensate(done, outcomes)
    if ok:
        return "rolled back"
    return "stuck: " + ", ".join(name for name, _, good in log if not good)`,
w:["Leave half-finished orders and hope.","Run, and on failure compensate; escalate what can't be undone.",["Run the steps","Compensate on failure","Report stuck compensations"],"Reporting 'rolled back' when a refund never went through."]}]);

SER("bdist.mapreduce", {c:"dist.mapreduce", tp:"sysd", sn:"A tiny MapReduce framework"}, [
{id:"bdist-mapreduce-1",d:"E",t:"The map phase",p:`Write <code>map_phase(docs, mapper)</code>: call <code>mapper(doc)</code> on each document (it returns a list of (key, value) pairs) and return all the pairs in order.`,
sig:"map_phase(docs, mapper)",st:R`def map_phase(docs, mapper):
    pass`,
T:[["map_phase(['a b', 'a'], lambda d: [(w, 1) for w in d.split()])","[('a', 1), ('b', 1), ('a', 1)]"],["map_phase([], lambda d: [(d, 1)])","[]"],["map_phase(['x'], lambda d: [])","[]"]],
h:["Extend a list with mapper(d) for every d."],
sol:R`def map_phase(docs, mapper):
    pairs = []
    for d in docs:
        pairs.extend(mapper(d))
    return pairs`,
w:["Hard-code word counting into the framework.","Take the mapper as a function.",["Call mapper per doc","Concatenate the pairs"],"Appending the list instead of extending, giving a list of lists."]},
{id:"bdist-mapreduce-2",d:"E",t:"The shuffle phase",p:`Write <code>shuffle(pairs, r)</code> returning a list of r dicts; dict i maps each key sent to reducer i to the list of its values (in input order). A key goes to reducer <code>sum(ord(c) for c in str(key)) % r</code>.`,
sig:"shuffle(pairs, r)",st:R`def shuffle(pairs, r):
    pass`,
T:[["shuffle([('a', 1), ('b', 1), ('a', 2)], 2)","[{'b': [1]}, {'a': [1, 2]}]"],["shuffle([], 3)","[{}, {}, {}]"],["shuffle([(1, 'x'), (2, 'y')], 1)","[{1: ['x'], 2: ['y']}]"]],
h:["parts = [{} for _ in range(r)]; parts[h].setdefault(k, []).append(v)."],
sol:R`def shuffle(pairs, r):
    parts = [{} for _ in range(r)]
    for k, v in pairs:
        parts[sum(ord(c) for c in str(k)) % r].setdefault(k, []).append(v)
    return parts`,
w:["Send everything to one reducer.","Hash each key to a reducer.",["Hash the key","Group values per key in that reducer"],"[{}] * r makes r references to the same dict."]},
{id:"bdist-mapreduce-3",d:"M",t:"Run a MapReduce job",p:`Write <code>mapreduce(docs, mapper, reducer, r)</code>: map, shuffle into r reducers, then call <code>reducer(key, values)</code> for every key. Return the sorted list of <code>(key, result)</code>.`,
sig:"mapreduce(docs, mapper, reducer, r)",st:R`def mapreduce(docs, mapper, reducer, r):
    pass`,
T:[["mapreduce(['a b a', 'b c'], lambda d: [(w, 1) for w in d.split()], lambda k, vs: sum(vs), 2)","[('a', 2), ('b', 2), ('c', 1)]"],["mapreduce(['paris 20', 'rome 25', 'paris 23'], lambda d: [(d.split()[0], int(d.split()[1]))], lambda k, vs: max(vs), 3)","[('paris', 23), ('rome', 25)]"],["mapreduce(['1:cat dog', '2:dog'], lambda d: [(w, d.split(':')[0]) for w in d.split(':')[1].split()], lambda k, vs: sorted(vs), 2)","[('cat', ['1']), ('dog', ['1', '2'])]"],["mapreduce([], lambda d: [], lambda k, vs: 0, 4)","[]"]],
h:["parts = shuffle(map_phase(docs, mapper), r).","Collect reducer(k, vs) for every part and key, then sort."],
sol:R`def mapreduce(docs, mapper, reducer, r):
    out = []
    for part in shuffle(map_phase(docs, mapper), r):
        for k, vs in part.items():
            out.append((k, reducer(k, vs)))
    return sorted(out)`,
w:["Write a separate program for each job.","One framework, plug in the mapper and reducer.",["Map","Shuffle","Reduce each key, sort"],"Reducing values from different reducers for the same key separately (impossible here: the hash sends a key to one reducer)."]}]);

SER("bdist.blockchain", {c:"dist.blockchain", tp:"sysd", sn:"A toy proof-of-work ledger"}, [
{id:"bdist-blockchain-1",d:"E",t:"Hash a block",p:`Write <code>block_hash(index, prev, data, nonce)</code>: the first 16 hex characters of the SHA-256 of the text <code>"index|prev|data|nonce"</code> (use <code>hashlib.sha256(text.encode()).hexdigest()</code>).`,
sig:"block_hash(index, prev, data, nonce)",st:R`import hashlib

def block_hash(index, prev, data, nonce):
    pass`,
T:[["len(block_hash(0, '', 'genesis', 0))","16"],["block_hash(1, 'ab', 'x', 0) == block_hash(1, 'ab', 'x', 0)","True"],["block_hash(1, 'ab', 'x', 0) == block_hash(1, 'ab', 'x', 1)","False"],["block_hash(0, '', 'genesis', 0)","'5fad82353a1b799c'"]],
h:["text = f'{index}|{prev}|{data}|{nonce}'."],
sol:R`import hashlib

def block_hash(index, prev, data, nonce):
    text = f"{index}|{prev}|{data}|{nonce}"
    return hashlib.sha256(text.encode()).hexdigest()[:16]`,
w:["Hash only the data (moving blocks wouldn't be detected).","Hash every field together.",["Join the fields","SHA-256","First 16 hex chars"],"Leaving prev out of the hash: then blocks aren't chained."]},
{id:"bdist-blockchain-2",d:"M",t:"Mine a block",p:`Write <code>mine(index, prev, data, difficulty)</code>: find the smallest nonce ≥ 0 whose block_hash starts with <code>difficulty</code> zeros; return <code>(nonce, hash)</code>.`,
sig:"mine(index, prev, data, difficulty)",st:R`def mine(index, prev, data, difficulty):
    pass`,
T:[["mine(1, 'ab', 'x', 0)[0]","0"],["mine(1, 'ab', 'x', 2)[1].startswith('00')","True"],["mine(0, '', 'genesis', 1)","(5, '01eb0d492a53d75b')"],["(lambda n, h: h == block_hash(2, 'cd', 'pay 5', n))(*mine(2, 'cd', 'pay 5', 2))","True"]],
h:["nonce = 0; while not block_hash(...).startswith('0' * difficulty): nonce += 1."],
sol:R`def mine(index, prev, data, difficulty):
    nonce = 0
    while True:
        h = block_hash(index, prev, data, nonce)
        if h.startswith("0" * difficulty):
            return (nonce, h)
        nonce += 1`,
w:["Pick a random nonce and hope.","Try nonces 0, 1, 2, ... until the hash has enough zeros.",["Start at 0","Hash","Stop when it starts with the zeros"],"Each extra zero makes mining 16 times slower: keep the difficulty small here."]},
{id:"bdist-blockchain-3",d:"M",t:"Find the first bad block",p:`A chain is a list of dicts <code>{"index", "prev", "data", "nonce", "hash"}</code>. Write <code>first_invalid(chain, difficulty)</code> returning the index in the list of the first block that is wrong, or −1: its index field must equal its position, its prev must be "" for block 0 or the previous block's hash, its hash must equal block_hash of its fields, and the hash must start with difficulty zeros.`,
sig:"first_invalid(chain, difficulty)",st:R`def first_invalid(chain, difficulty):
    pass`,
setup:R`def make_chain(datas, d):
    chain, prev = [], ""
    for i, data in enumerate(datas):
        nonce, h = mine(i, prev, data, d)
        chain.append({"index": i, "prev": prev, "data": data, "nonce": nonce, "hash": h})
        prev = h
    return chain

def tamper(chain, i, data):
    chain[i] = dict(chain[i], data=data)
    return chain`,
T:[["first_invalid(make_chain(['genesis', 'a pays b', 'b pays c'], 1), 1)","-1"],["first_invalid(tamper(make_chain(['genesis', 'a pays b', 'b pays c'], 1), 1, 'a pays b 100'), 1)","1"],["first_invalid(make_chain(['genesis', 'x'], 1), 3)","0"],["first_invalid([], 1)","-1"]],
h:["For each block check index, prev, recomputed hash and the zero prefix, in that order."],
sol:R`def first_invalid(chain, difficulty):
    for i, b in enumerate(chain):
        prev = "" if i == 0 else chain[i - 1]["hash"]
        if (b["index"] != i or b["prev"] != prev
                or b["hash"] != block_hash(b["index"], b["prev"], b["data"], b["nonce"])
                or not b["hash"].startswith("0" * difficulty)):
            return i
    return -1`,
w:["Trust the stored hashes.","Recompute every hash and check every link.",["Index matches position","prev links","Hash recomputes and meets the difficulty"],"Checking links but not recomputing the hash: edited data with an old hash would pass."]}]);

SER("bdist.gossip", {c:"dist.gossip", tp:"sysd", sn:"A gossip membership service"}, [
{id:"bdist-gossip-1",d:"E",t:"Merge two heartbeat tables",p:`A table maps node → heartbeat counter. Write <code>merge(mine, theirs)</code> returning a new dict with every node from both and the higher counter for each.`,
sig:"merge(mine, theirs)",st:R`def merge(mine, theirs):
    pass`,
T:[["merge({'a': 3, 'b': 1}, {'b': 4, 'c': 2})","{'a': 3, 'b': 4, 'c': 2}"],["merge({}, {'x': 1})","{'x': 1}"],["merge({'a': 5}, {'a': 2})","{'a': 5}"]],
h:["out = dict(mine); for n, hb in theirs.items(): out[n] = max(out.get(n, hb), hb)."],
sol:R`def merge(mine, theirs):
    out = dict(mine)
    for n, hb in theirs.items():
        out[n] = max(out.get(n, hb), hb)
    return out`,
w:["Overwrite with theirs (loses newer local values).","Take the maximum per node.",["Copy mine","Max with theirs"],"Mutating mine instead of returning a new dict."]},
{id:"bdist-gossip-2",d:"E",t:"One gossip round",p:`Write <code>gossip_round(tables, pairs)</code>: <code>tables</code> maps node → its table. For each pair (a, b) in order, both end up with merge(table[a], table[b]). First, every node increments its own counter by 1. Return the new tables (don't modify the input). A node that isn't in its own table yet counts from 0.`,
sig:"gossip_round(tables, pairs)",st:R`def gossip_round(tables, pairs):
    pass`,
T:[["gossip_round({'a': {'a': 0}, 'b': {'b': 0}}, [('a', 'b')])","{'a': {'a': 1, 'b': 1}, 'b': {'a': 1, 'b': 1}}"],["gossip_round({'a': {'a': 1}, 'b': {'b': 1}, 'c': {'c': 1}}, [('a', 'b'), ('b', 'c')])","{'a': {'a': 2, 'b': 2}, 'b': {'a': 2, 'b': 2, 'c': 2}, 'c': {'a': 2, 'b': 2, 'c': 2}}"],["gossip_round({'a': {'a': 5, 'b': 2}}, [])","{'a': {'a': 6, 'b': 2}}"]],
h:["new = {n: dict(t) for n, t in tables.items()}; new[n][n] = new[n].get(n, 0) + 1.","For each pair: m = merge(new[a], new[b]); new[a] = dict(m); new[b] = dict(m)."],
sol:R`def gossip_round(tables, pairs):
    new = {n: dict(t) for n, t in tables.items()}
    for n in new:
        new[n][n] = new[n].get(n, 0) + 1
    for a, b in pairs:
        m = merge(new[a], new[b])
        new[a], new[b] = dict(m), dict(m)
    return new`,
w:["Broadcast every table to every node.","Exchange with a partner and merge.",["Bump own counters","Merge pairwise in order"],"Sharing one dict object between a and b, so later updates leak."]},
{id:"bdist-gossip-3",d:"M",t:"Which nodes have failed?",p:`Write <code>failed(history, me, timeout)</code>: history is the list of node <code>me</code>'s table after each round. A node (other than me) is considered failed if its counter in the latest table is no higher than it was <code>timeout</code> rounds earlier (a node missing from that older table counts as 0). With fewer than timeout + 1 tables, nobody is failed. Return the sorted list.`,
sig:"failed(history, me, timeout)",st:R`def failed(history, me, timeout):
    pass`,
setup:R`def history_of(me, nodes, rounds):
    tables = {n: {} for n in nodes}
    out = []
    for pairs in rounds:
        tables = gossip_round(tables, pairs)
        out.append(tables[me])
    return out`,
T:[["failed([{'a': 1, 'b': 1}, {'a': 2, 'b': 1}, {'a': 3, 'b': 1}], 'a', 2)","['b']"],["failed([{'a': 1, 'b': 1}, {'a': 2, 'b': 2}], 'a', 1)","[]"],["failed([{'a': 1, 'b': 1}], 'a', 1)","[]"],["failed(history_of('a', 'abc', [[('a', 'c'), ('a', 'b')], [('a', 'b')], [('a', 'b')]]), 'a', 2)","['c']"]],
h:["old, new = history[−1 − timeout], history[−1].","Failed when new[n] <= old.get(n, 0)."],
sol:R`def failed(history, me, timeout):
    if len(history) < timeout + 1:
        return []
    old, new = history[-1 - timeout], history[-1]
    return sorted(n for n in new if n != me and new[n] <= old.get(n, 0))`,
w:["Ping every node directly each round.","Watch heartbeats that stop increasing.",["Compare the latest table with one from timeout rounds ago","Unchanged counters are suspects","Skip yourself"],"Flagging yourself, or nodes whose counter went up."]}]);
