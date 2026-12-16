// More runnable practice for distributed systems (dist.*) and databases (db.*).

// ---------- dist ----------
P({id:"zd1",tp:"sysd",c:"dist.intro",t:"After a network split, which side keeps working?",d:"M",pr:2,p:`Nodes are named strings; <code>links</code> is a list of working connections (undirected). Write <code>partitions(nodes, links)</code> returning the groups of nodes that can still talk to each other (each group sorted, groups sorted), and <code>has_quorum(nodes, links)</code> returning the group that holds a strict majority of all nodes, or None. Only a majority group may keep accepting writes.`,
sig:"partitions(nodes, links)",st:R`def partitions(nodes, links):
    pass

def has_quorum(nodes, links):
    pass`,
setup:R`N5 = ["a", "b", "c", "d", "e"]`,
T:[["partitions(N5, [('a', 'b'), ('b', 'c'), ('d', 'e')])","[['a', 'b', 'c'], ['d', 'e']]"],["has_quorum(N5, [('a', 'b'), ('b', 'c'), ('d', 'e')])","['a', 'b', 'c']"],["has_quorum(['a', 'b', 'c', 'd'], [('a', 'b'), ('c', 'd')])","None"],["partitions(['x'], [])","[['x']]"]],
h:["Union-find or BFS over the adjacency list."],
sol:R`def partitions(nodes, links):
    adj = {n: set() for n in nodes}
    for a, b in links:
        adj[a].add(b)
        adj[b].add(a)
    seen, groups = set(), []
    for n in nodes:
        if n in seen:
            continue
        stack, g = [n], []
        seen.add(n)
        while stack:
            x = stack.pop()
            g.append(x)
            for y in adj[x]:
                if y not in seen:
                    seen.add(y)
                    stack.append(y)
        groups.append(sorted(g))
    return sorted(groups)

def has_quorum(nodes, links):
    for g in partitions(nodes, links):
        if len(g) * 2 > len(nodes):
            return g
    return None`,
why:`Networks split. Requiring a strict majority means at most one side can keep going, which prevents "split brain" where both sides accept conflicting writes. With 4 nodes split 2–2, nobody can.`,
w:["Letting every side keep working.","Find the connected groups; only a majority group continues.",["Build adjacency","Find connected components","Check for a strict majority"],"An even split has no majority: that's why clusters use odd sizes."]});

P({id:"zd2",tp:"sysd",c:"dist.consistency",t:"Deliver messages in causal order",d:"M",pr:2,p:`Messages arrive as <code>(id, deps)</code> where deps are ids that must be delivered first (a reply depends on the message it replies to). Write <code>causal_deliver(arrivals)</code> returning the order in which ids are delivered: deliver a message as soon as all its deps are delivered, otherwise hold it; after each delivery, deliver any held messages that became ready (in arrival order, repeatedly).`,
sig:"causal_deliver(arrivals)",
T:[["causal_deliver([('reply', ['q']), ('other', []), ('q', []), ('thanks', ['reply'])])","['other', 'q', 'reply', 'thanks']"],["causal_deliver([('a', []), ('b', ['a'])])","['a', 'b']"],["causal_deliver([('c', ['b']), ('b', ['a']), ('a', [])])","['a', 'b', 'c']"]],
h:["Keep a held list; after delivering, loop over held until a pass delivers nothing."],
sol:R`def causal_deliver(arrivals):
    done, held, order = set(), [], []
    for mid, deps in arrivals:
        held.append((mid, deps))
        progress = True
        while progress:
            progress = False
            for m in list(held):
                if set(m[1]) <= done:
                    held.remove(m)
                    done.add(m[0])
                    order.append(m[0])
                    progress = True
    return order`,
why:`Causal consistency guarantees nobody sees a reply before the question. It's weaker (and cheaper) than strong consistency but avoids the most confusing anomalies in chats and feeds.`,
w:["Delivering in arrival order.","Hold a message until everything it depends on has been delivered.",["Add the arrival to held","Deliver anything ready","Repeat until nothing changes"],"Delivering one message can unblock a chain of others."]});

P({id:"zd3",tp:"sysd",c:"dist.quorum",t:"Choose R and W for N replicas",d:"E",pr:2,p:`Write <code>choices(n)</code> returning every <code>(r, w)</code> with 1 ≤ r, w ≤ n such that reads see the latest write (<code>r + w &gt; n</code>) and two writes can't both succeed on disjoint sets (<code>2w &gt; n</code>), sorted by r + w, then r. Write <code>tolerates(n, r, w)</code> returning <code>(read_failures, write_failures)</code>: how many replicas can be down while reads and writes still succeed.`,
sig:"choices(n)",st:R`def choices(n):
    pass

def tolerates(n, r, w):
    pass`,
T:[["choices(3)","[(1, 3), (2, 2), (2, 3), (3, 2), (3, 3)]"],["len(choices(5))","12"],["[tolerates(3, 2, 2), tolerates(5, 1, 5), tolerates(5, 3, 3)]","[(1, 1), (4, 0), (2, 2)]"]],
h:["Failures tolerated = n - r for reads, n - w for writes."],
sol:R`def choices(n):
    out = [(r, w) for r in range(1, n + 1) for w in range(1, n + 1) if r + w > n and 2 * w > n]
    return sorted(out, key=lambda p: (p[0] + p[1], p[0]))

def tolerates(n, r, w):
    return n - r, n - w`,
why:`R = W = 2 of 3 is the common default: one replica can fail for both reads and writes. R = 1, W = N makes reads fast but any single failure blocks writes.`,
w:["Picking numbers without checking overlap.","Enumerate and filter by the two overlap rules; failures tolerated are n - r and n - w.",["Loop over r and w","Keep overlapping quorums","Sort","Compute tolerances"],"r + w > n is about reads seeing writes; 2w > n is about writes conflicting."]});

P({id:"zd4",tp:"sysd",c:"dist.mapreduce",t:"A reduce-side join with MapReduce",d:"M",pr:2,p:`Join users and orders the MapReduce way. Write <code>mapper(record)</code>: a user <code>("user", id, name)</code> emits <code>(id, ("U", name))</code>; an order <code>("order", oid, user_id, amount)</code> emits <code>(user_id, ("O", amount))</code>. Write <code>reducer(key, values)</code> emitting <code>(name, total)</code> if the key has a user (total 0 if no orders) and nothing otherwise. Write <code>run(records)</code> doing map, shuffle (group by key) and reduce, returning results sorted by name.`,
sig:"run(records)",st:R`def mapper(record):
    pass

def reducer(key, values):
    pass

def run(records):
    pass`,
setup:R`RECS = [("user", 1, "ana"), ("order", 100, 1, 30), ("order", 101, 2, 5), ("user", 2, "bo"), ("order", 102, 1, 12),
        ("user", 3, "cy"), ("order", 103, 9, 99)]`,
T:[["run(RECS)","[('ana', 42), ('bo', 5), ('cy', 0)]"],["list(reducer(7, [('O', 3)]))","[]"],["run([])","[]"]],
h:["mapper and reducer can be generators; shuffle with a dict key → list."],
sol:R`def mapper(record):
    if record[0] == "user":
        yield record[1], ("U", record[2])
    else:
        yield record[2], ("O", record[3])

def reducer(key, values):
    names = [v for t, v in values if t == "U"]
    if names:
        yield names[0], sum(v for t, v in values if t == "O")

def run(records):
    groups = {}
    for rec in records:
        for k, v in mapper(rec):
            groups.setdefault(k, []).append(v)
    out = []
    for k, vs in groups.items():
        out.extend(reducer(k, vs))
    return sorted(out)`,
why:`Joins are the hardest common job in MapReduce: tag each record with its source, shuffle by the join key, and combine in the reducer. Spark does the same under the hood for a shuffle join.`,
w:["Loading one dataset into memory on every mapper.","Emit both datasets keyed by the join key, tagged by source.",["Map with tags","Shuffle by key","Reduce: combine user and orders"],"Orders with no matching user (user 9) produce nothing: it's an inner join on users."]});

P({id:"zd5",tp:"sysd",c:"dist.blockchain",t:"A Merkle root of transactions",d:"M",pr:2,p:`Write <code>merkle_root(txs)</code>: hash each transaction string with SHA-256 (hex), then repeatedly hash pairs (<code>sha256(left + right)</code> on the hex strings); if a level has an odd count, duplicate the last hash (Bitcoin's rule). An empty list returns the hash of the empty string. Write <code>proof(txs, i)</code> returning the list of <code>(sibling_hash, "L"|"R")</code> needed to rebuild the root from transaction i, and <code>verify(tx, proof, root)</code>.`,
sig:"merkle_root(txs)",st:R`def merkle_root(txs):
    pass

def proof(txs, i):
    pass

def verify(tx, proof, root):
    pass`,
setup:R`TX = ["a->b 5", "b->c 2", "c->a 1", "d->a 9", "e->f 3"]`,
T:[["merkle_root(TX)[:16]","'9ec66b6f556bda9a'"],["all(verify(TX[i], proof(TX, i), merkle_root(TX)) for i in range(5))","True"],["verify('a->b 500', proof(TX, 0), merkle_root(TX))","False"],["len(proof(TX, 4))","3"]],
h:["At each level the sibling of index i is i ^ 1; it's on the left if i is odd."],
sol:R`import hashlib

def H(s):
    return hashlib.sha256(s.encode()).hexdigest()

def levels(txs):
    level = [H(t) for t in txs] or [H("")]
    out = [level]
    while len(level) > 1:
        if len(level) % 2:
            level = level + [level[-1]]
            out[-1] = level
        level = [H(level[i] + level[i + 1]) for i in range(0, len(level), 2)]
        out.append(level)
    return out

def merkle_root(txs):
    return levels(txs)[-1][0]

def proof(txs, i):
    path = []
    for level in levels(txs)[:-1]:
        sib = i ^ 1
        path.append((level[sib], "L" if i % 2 else "R"))
        i //= 2
    return path

def verify(tx, proof, root):
    h = H(tx)
    for sib, side in proof:
        h = H(sib + h) if side == "L" else H(h + sib)
    return h == root`,
why:`A Merkle proof lets a light client check that a transaction is in a block with log₂(n) hashes instead of downloading the whole block. Git, certificate transparency and IPFS use the same tree.`,
w:["Hashing the concatenation of all transactions.","Hash pairs level by level; a proof is the sibling at each level.",["Hash leaves","Pair up, duplicating an odd last","Record siblings for the proof","Recompute the root to verify"],"Left/right order matters when re-hashing."]});

P({id:"zd6",tp:"sysd",c:"dist.gossip",t:"How many rounds until everyone has heard?",d:"M",pr:2,p:`Write <code>rounds_to_spread(peers, start)</code>. <code>peers[node]</code> is the list of nodes it contacts, one per round, cycling (round r uses <code>peers[node][r % len(peers[node])]</code>). In each round, every node that knew the rumour at the start of the round pushes it to its contact. Return the number of rounds until all nodes know, or -1 if that doesn't happen within <code>10 * len(peers)</code> rounds.`,
sig:"rounds_to_spread(peers, start)",
setup:R`RING = {i: [(i + 1) % 8] for i in range(8)}
SMART = {i: [(i + 1) % 8, (i + 2) % 8, (i + 4) % 8] for i in range(8)}
SPLIT = {0: [1], 1: [0], 2: [3], 3: [2]}`,
T:[["rounds_to_spread(RING, 0)","7"],["rounds_to_spread(SMART, 0)","3"],["rounds_to_spread(SPLIT, 0)","-1"],["rounds_to_spread({0: [0]}, 0)","0"]],
h:["Take a snapshot of who knows at the start of each round before adding new nodes."],
sol:R`def rounds_to_spread(peers, start):
    know, r = {start}, 0
    while len(know) < len(peers):
        if r >= 10 * len(peers):
            return -1
        snapshot = list(know)
        for n in snapshot:
            ps = peers[n]
            know.add(ps[r % len(ps)])
        r += 1
    return r`,
why:`Gossip spreads information in O(log n) rounds when contacts are well mixed, but only O(n) along a ring. Real systems pick random peers each round for this reason.`,
w:["Assuming gossip is always fast.","Simulate rounds with a snapshot of informed nodes.",["Start with one node","Each informed node pushes to this round's contact","Count rounds","Give up after a bound"],"Nodes informed during a round only start pushing next round."]});

// ---------- db ----------
P({id:"zd7",tp:"sql",c:"db.intro",t:"SELECT … WHERE … ORDER BY … LIMIT, by hand",d:"E",pr:2,p:`Write <code>select(rows, columns, where=None, order_by=None, desc=False, limit=None)</code> over a list of dicts: filter with the <code>where</code> function, sort by the <code>order_by</code> column, cut to <code>limit</code>, and return tuples of the chosen columns (<code>["*"]</code> means all columns in the first row's key order). This is what a database does for a simple query.`,
sig:"select(rows, columns, where=None, order_by=None, desc=False, limit=None)",
setup:R`EMP = [{"name": "ana", "dept": "eng", "salary": 120}, {"name": "bo", "dept": "ops", "salary": 90},
       {"name": "cy", "dept": "eng", "salary": 135}, {"name": "di", "dept": "eng", "salary": 100}]`,
T:[["select(EMP, ['name', 'salary'], where=lambda r: r['dept'] == 'eng', order_by='salary', desc=True, limit=2)","[('cy', 135), ('ana', 120)]"],["select(EMP, ['*'], limit=1)","[('ana', 'eng', 120)]"],["select(EMP, ['name'], where=lambda r: r['salary'] > 999)","[]"]],
h:["Apply the steps in SQL's logical order: FROM, WHERE, ORDER BY, LIMIT, then SELECT columns."],
sol:R`def select(rows, columns, where=None, order_by=None, desc=False, limit=None):
    out = [r for r in rows if where is None or where(r)]
    if order_by:
        out.sort(key=lambda r: r[order_by], reverse=desc)
    if limit is not None:
        out = out[:limit]
    cols = list(rows[0].keys()) if columns == ["*"] and rows else columns
    return [tuple(r[c] for c in cols) for r in out]`,
why:`SQL is declarative, but every query runs as steps like these. Knowing the logical order (WHERE before SELECT, ORDER BY before LIMIT) explains many "why doesn't my alias work" errors.`,
w:["Selecting columns first, then trying to filter on dropped ones.","Run the clauses in logical order.",["Filter","Sort","Limit","Project columns"],"LIMIT without ORDER BY returns rows in no guaranteed order."]});

P({id:"zd8",tp:"sql",c:"db.explain",t:"Does SQLite use the index? Read the query plan",d:"M",pr:2,p:`Write <code>plan(schema, query)</code> that creates an in-memory <code>sqlite3</code> database, runs the schema statements (separated by ";"), then <code>EXPLAIN QUERY PLAN</code> for the query, and returns <code>"index"</code> if any plan step uses an index (its detail contains "USING INDEX", "USING COVERING INDEX" or "USING INTEGER PRIMARY KEY"), otherwise <code>"scan"</code>.`,
sig:"plan(schema, query)",
setup:R`SCHEMA = "CREATE TABLE users(id INTEGER PRIMARY KEY, email TEXT, city TEXT, age INT); CREATE INDEX idx_city_age ON users(city, age)"`,
T:[["plan(SCHEMA, \"SELECT * FROM users WHERE city = 'Oslo' AND age > 30\")","'index'"],["plan(SCHEMA, 'SELECT * FROM users WHERE age > 30')","'scan'"],["plan(SCHEMA, 'SELECT * FROM users WHERE id = 7')","'index'"],["plan(SCHEMA, \"SELECT * FROM users WHERE email = 'a@b.c'\")","'scan'"]],
h:["cur.execute('EXPLAIN QUERY PLAN ' + query).fetchall(); the detail is the last column."],
sol:R`import sqlite3

def plan(schema, query):
    db = sqlite3.connect(":memory:")
    for stmt in schema.split(";"):
        if stmt.strip():
            db.execute(stmt)
    rows = db.execute("EXPLAIN QUERY PLAN " + query).fetchall()
    keys = ("USING INDEX", "USING COVERING INDEX", "USING INTEGER PRIMARY KEY")
    return "index" if any(any(k in str(r[-1]) for k in keys) for r in rows) else "scan"`,
why:`EXPLAIN is how you check, not guess, whether a query uses an index. A composite index on (city, age) helps "city = ? AND age > ?" but not "age > ?" alone: the leftmost-prefix rule.`,
w:["Adding indexes and hoping.","Ask the database for its plan and look for index use.",["Create the schema","EXPLAIN QUERY PLAN","Check each step's detail"],"An index on (city, age) can't serve a filter on age alone."]});

P({id:"zd9",tp:"sql",c:"db.acid",t:"Crash recovery from a write-ahead log",d:"M",pr:2,p:`A WAL records <code>("begin", tx)</code>, <code>("set", tx, key, value)</code>, <code>("commit", tx)</code> and <code>("abort", tx)</code>. After a crash, write <code>recover(wal, start)</code> that applies, in log order, only the sets of transactions that committed, starting from the <code>start</code> dict (don't modify it). Transactions with no commit record (in flight at the crash) or aborted are ignored.`,
sig:"recover(wal, start)",
setup:R`WAL = [("begin", 1), ("set", 1, "a", 10), ("begin", 2), ("set", 2, "b", 5), ("commit", 1), ("set", 2, "a", 99),
       ("begin", 3), ("set", 3, "c", 1), ("abort", 3), ("begin", 4), ("set", 4, "a", 11), ("commit", 4)]`,
T:[["recover(WAL, {'a': 0, 'b': 0})","{'a': 11, 'b': 0}"],["recover([], {'x': 1})","{'x': 1}"],["recover(WAL + [('commit', 2)], {})","{'a': 11, 'b': 5}"]],
h:["First pass: collect committed tx ids. Second pass: apply their sets in order."],
sol:R`def recover(wal, start):
    committed = {r[1] for r in wal if r[0] == "commit"}
    state = dict(start)
    for r in wal:
        if r[0] == "set" and r[1] in committed:
            state[r[2]] = r[3]
    return state`,
why:`Atomicity and durability come from the log: a transaction counts only once its commit record is safely on disk. Recovery replays committed work and drops everything else.`,
w:["Applying every set in the log.","Redo only transactions whose commit record exists.",["Find committed transactions","Replay their writes in log order","Ignore the rest"],"Log order matters: tx 4's a = 11 comes after tx 1's a = 10."]});

P({id:"zd10",tp:"sql",c:"db.isolation",t:"Lost updates without locking",d:"M",pr:2,p:`Two or more transactions each add to a shared counter by reading it into a local variable, then writing local + delta. Write <code>run(schedule, start)</code> where schedule is a list of <code>(tx, "read")</code> or <code>(tx, "write", delta)</code> steps interleaved in time; return the final counter. Write <code>lost(schedule, start)</code> returning how much was lost compared with applying all deltas.`,
sig:"run(schedule, start)",st:R`def run(schedule, start):
    pass

def lost(schedule, start):
    pass`,
setup:R`SERIAL = [("A", "read"), ("A", "write", 10), ("B", "read"), ("B", "write", 5)]
RACE = [("A", "read"), ("B", "read"), ("A", "write", 10), ("B", "write", 5)]`,
T:[["[run(SERIAL, 100), run(RACE, 100)]","[115, 105]"],["[lost(SERIAL, 100), lost(RACE, 100)]","[0, 10]"],["run([('A', 'read'), ('B', 'read'), ('C', 'read'), ('C', 'write', 1), ('B', 'write', 2), ('A', 'write', 3)], 0)","3"]],
h:["Keep a dict tx → value read; a write sets counter = read + delta."],
sol:R`def run(schedule, start):
    counter, seen = start, {}
    for step in schedule:
        tx, op = step[0], step[1]
        if op == "read":
            seen[tx] = counter
        else:
            counter = seen[tx] + step[2]
    return counter

def lost(schedule, start):
    total = start + sum(s[2] for s in schedule if s[1] == "write")
    return total - run(schedule, start)`,
why:`Read-modify-write under weak isolation loses updates. Fixes: an atomic UPDATE counter = counter + 5, SELECT … FOR UPDATE, optimistic version checks, or serializable isolation.`,
w:["Trusting that two quick updates can't overlap.","Simulate the interleaving and compare with the serial result.",["Record what each transaction read","Each write overwrites with its stale view","Compare with the sum of deltas"],"The last writer wins and silently erases the others."]});

P({id:"zd11",tp:"sql",c:"db.mvcc",t:"Which old row versions can be vacuumed?",d:"M",pr:2,p:`Each row version is <code>(row_id, created_tx, deleted_tx_or_None)</code>. A snapshot taken at transaction id s sees a version if <code>created_tx ≤ s</code> and (not deleted or <code>deleted_tx &gt; s</code>). Write <code>visible(versions, s)</code> returning the sorted <code>(row_id, created_tx)</code> pairs a snapshot sees, and <code>vacuum(versions, active)</code> returning the versions no active snapshot (list of ids) and no future snapshot can see: deleted with <code>deleted_tx ≤ min(active)</code> (or any deleted version if there are no active snapshots), in input order.`,
sig:"visible(versions, s)",st:R`def visible(versions, s):
    pass

def vacuum(versions, active):
    pass`,
setup:R`V = [(1, 10, 20), (1, 20, None), (2, 12, 15), (3, 18, 25), (3, 25, None), (4, 30, None)]`,
T:[["[visible(V, 14), visible(V, 22)]","[[(1, 10), (2, 12)], [(1, 20), (3, 18)]]"],["vacuum(V, [16, 30])","[(2, 12, 15)]"],["vacuum(V, [])","[(1, 10, 20), (2, 12, 15), (3, 18, 25)]"]],
h:["Anything deleted at or before the oldest active snapshot is invisible to all current and future snapshots."],
sol:R`def visible(versions, s):
    return sorted((r, c) for r, c, d in versions if c <= s and (d is None or d > s))

def vacuum(versions, active):
    horizon = min(active) if active else float("inf")
    return [v for v in versions if v[2] is not None and v[2] <= horizon]`,
why:`MVCC lets readers see a consistent snapshot without blocking writers, but old versions pile up. Postgres's VACUUM removes them once no snapshot can see them; a long-running transaction blocks that cleanup.`,
w:["Deleting old versions immediately.","Keep versions until the oldest active snapshot is past their deletion.",["Visibility rule","Find the oldest active snapshot","Collect dead versions older than it"],"A long transaction (snapshot 16) keeps version (3, 18, 25) alive."]});

P({id:"zd12",tp:"sql",c:"db.nosql",t:"Avoid a hot partition by bucketing the key",d:"M",pr:2,p:`Writes for a popular key overload one partition. Write <code>partition_load(writes, partitions, buckets)</code>: each write is a key string; with <code>buckets</code> &gt; 1 the stored key becomes <code>key#b</code> where b = (n-th write of that key) % buckets (round-robin). The partition is <code>int(sha256(stored_key).hexdigest(), 16) % partitions</code>. Return the sorted list of per-partition write counts (descending). Then <code>reads_needed(buckets)</code> is simply the number of keys a reader must query to get all of a key's data.`,
sig:"partition_load(writes, partitions, buckets)",st:R`def partition_load(writes, partitions, buckets):
    pass

def reads_needed(buckets):
    pass`,
setup:R`WRITES = ["celebrity"] * 90 + ["u1", "u2", "u3", "u4", "u5"] * 2`,
T:[["partition_load(WRITES, 8, 1)[0]","90"],["max(partition_load(WRITES, 8, 8)) < 40","True"],["sum(partition_load(WRITES, 8, 4))","100"],["reads_needed(4)","4"]],
h:["Count writes per stored key with a dict, then add each to its partition."],
sol:R`import hashlib

def partition_load(writes, partitions, buckets):
    seen, load = {}, [0] * partitions
    for k in writes:
        n = seen.get(k, 0)
        seen[k] = n + 1
        stored = f"{k}#{n % buckets}" if buckets > 1 else k
        load[int(hashlib.sha256(stored.encode()).hexdigest(), 16) % partitions] += 1
    return sorted(load, reverse=True)

def reads_needed(buckets):
    return buckets`,
why:`Partitioned stores (DynamoDB, Cassandra) are only as fast as their busiest partition. Spreading a hot key over N buckets multiplies write capacity by N at the cost of N reads.`,
w:["One partition key per celebrity.","Add a bucket suffix to spread writes, accept fan-out reads.",["Assign buckets round-robin","Hash the suffixed key","Count per partition","Reads must query every bucket"],"Bucketing trades write hot spots for read fan-out."]});

P({id:"zd13",tp:"sql",c:"db.keys",t:"Find the candidate keys of a table",d:"H",pr:2,p:`A candidate key is a minimal set of columns whose values are unique across all rows. Write <code>candidate_keys(rows)</code> for a list of dicts (same columns), returning the sorted list of candidate keys, each a sorted tuple of column names. Check column sets from smallest to largest; skip supersets of keys already found.`,
sig:"candidate_keys(rows)",
setup:R`ROWS = [
    {"id": 1, "email": "a@x", "first": "ana", "last": "li", "team": "web"},
    {"id": 2, "email": "b@x", "first": "bo", "last": "li", "team": "web"},
    {"id": 3, "email": "c@x", "first": "ana", "last": "wu", "team": "ops"},
]`,
T:[["candidate_keys(ROWS)","[('email',), ('first', 'last'), ('first', 'team'), ('id',)]"],["candidate_keys([{'a': 1, 'b': 1}, {'a': 1, 'b': 2}, {'a': 2, 'b': 1}])","[('a', 'b')]"],["candidate_keys([{'a': 1}])","[('a',)]"]],
h:["itertools.combinations(cols, size); unique if len(set(projections)) == len(rows)."],
sol:R`from itertools import combinations

def candidate_keys(rows):
    cols = sorted(rows[0])
    keys = []
    for size in range(1, len(cols) + 1):
        for combo in combinations(cols, size):
            if any(set(k) <= set(combo) for k in keys):
                continue
            if len({tuple(r[c] for c in combo) for r in rows}) == len(rows):
                keys.append(combo)
    return sorted(keys)`,
why:`Choosing a primary key means finding what is actually unique. Data can only suggest keys (three rows make many things look unique); the real rules come from the domain.`,
w:["Assuming id is the only key.","Test column combinations for uniqueness, smallest first, skipping supersets.",["Enumerate combinations by size","Skip supersets of found keys","Check uniqueness of projections"],"(first, last) is unique in this sample but two people can share a name: data can't prove a key."]});
