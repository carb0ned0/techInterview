// Ladder problems for the Databases & SQL lessons: each lesson gets a Warm-up (Easy), a Core
// (Medium) and a Challenge (Hard). These fill the missing steps. SQL problems use the shared
// practice database from sql.js (SQ_DB, SQ_DOC, SQ_ST).

// ---------- Warm-ups (Easy) ----------
P({id:"ldb1",tp:"sql",c:"db.window",t:"Number each customer's orders",d:"E",pr:1,p:`For every order return <code>(customer_id, order id, n)</code> where n numbers that customer's orders by date, 1 = first (ties by order id). Sort by customer_id, then n. Use <code>ROW_NUMBER() OVER (PARTITION BY … ORDER BY …)</code>.${SQ_DOC}`,
sig:"query()",st:SQ_ST,setup:SQ_DB,
T:[["run(query())","[(1, 1, 1), (1, 2, 2), (1, 5, 3), (2, 3, 1), (2, 7, 2), (3, 4, 1), (4, 6, 1)]"],["run(query(), orders=[(1, 7, 5, '2024-02-02', 'paid'), (2, 7, 5, '2024-02-01', 'paid'), (3, 7, 5, '2024-02-01', 'paid')])","[(7, 2, 1), (7, 3, 2), (7, 1, 3)]"],["run(query(), orders=[(4, 2, 1, '2024-01-01', 'paid')])","[(2, 4, 1)]"]],
h:["PARTITION BY customer_id restarts the numbering for each customer.","ORDER BY created, id inside OVER breaks ties by id."],
sol:R`def query():
    return """
    SELECT customer_id, id,
           ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY created, id) AS n
    FROM orders
    ORDER BY customer_id, n
    """`,
why:`"Number the rows within each group" is the first step of most top-N-per-group and first/last-event questions.`,
w:["A correlated subquery counting earlier orders for each row (slow, and ties are tricky).","One window function partitioned by customer.",["PARTITION BY customer_id","ORDER BY created, id","Sort the output"],"Forgetting the tie-breaker: two orders on the same day get an arbitrary order."]});

P({id:"ldb2",tp:"sql",c:"db.cte",t:"Big spenders, with a CTE",d:"E",pr:1,p:`Using <code>WITH totals AS (...)</code>, first compute each customer's total of <b>paid</b> orders, then return the names of customers whose total is above 150, sorted by name.${SQ_DOC}`,
sig:"query()",st:SQ_ST,setup:SQ_DB,
T:[["run(query())","[('Ann',), ('Bob',), ('Dev',)]"],["run(query(), orders=[(1, 3, 151, '', 'paid'), (2, 4, 150, '', 'paid'), (3, 5, 500, '', 'refunded')])","[('Cara',)]"],["run(query(), orders=[(1, 2, 100, '', 'paid'), (2, 2, 60, '', 'paid')])","[('Bob',)]"]],
h:["totals: SELECT customer_id, SUM(amount) AS total FROM orders WHERE status = 'paid' GROUP BY customer_id.","Then join totals to customers and filter total > 150."],
sol:R`def query():
    return """
    WITH totals AS (
        SELECT customer_id, SUM(amount) AS total
        FROM orders WHERE status = 'paid'
        GROUP BY customer_id)
    SELECT c.name
    FROM totals t JOIN customers c ON c.id = t.customer_id
    WHERE t.total > 150
    ORDER BY c.name
    """`,
why:`Naming the intermediate result makes the query read like the steps you'd say out loud.`,
w:["Nest the aggregate inside the WHERE of another query (hard to read).","Compute totals in a CTE, then filter.",["CTE: paid totals per customer","Join to customers","Filter and sort"],"Counting refunded or pending orders in the total."]});

P({id:"ldb3",tp:"sql",c:"db.er",t:"Courses per student, including none",d:"E",pr:1,p:`Students and courses are linked by the join table <code>enrollments</code>. Return <code>(student name, number of courses)</code> for <b>every</b> student, including students who take no course (0). Sort by name.${SQ_DOC}`,
sig:"query()",st:SQ_ST,setup:SQ_DB,
T:[["run(query())","[('Ali', 2), ('Bea', 3), ('Cy', 1), ('Di', 0)]"],["run(query(), enrollments=[])","[('Ali', 0), ('Bea', 0), ('Cy', 0), ('Di', 0)]"],["run(query(), students=[(1, 'Zed')], enrollments=[(1, 1), (1, 3)])","[('Zed', 2)]"]],
h:["students LEFT JOIN enrollments keeps students with no rows.","COUNT(e.course_id) counts only real matches (NULLs aren't counted)."],
sol:R`def query():
    return """
    SELECT s.name, COUNT(e.course_id)
    FROM students s LEFT JOIN enrollments e ON e.student_id = s.id
    GROUP BY s.id, s.name
    ORDER BY s.name
    """`,
why:`A many-to-many relationship lives in its own table; counting through it with a LEFT JOIN is everyday SQL.`,
w:["An inner join (students with no courses disappear).","LEFT JOIN, then count the joined column.",["LEFT JOIN the join table","GROUP BY student","COUNT the joined column"],"COUNT(*) gives 1, not 0, for a student with no enrollments."]});

P({id:"ldb4",tp:"sql",c:"db.explain",t:"Read a query plan",d:"E",pr:1,p:`<code>plan</code> is a list of lines from SQLite's <code>EXPLAIN QUERY PLAN</code>, such as <code>"SCAN orders"</code>, <code>"SEARCH users USING INDEX idx_email (email=?)"</code> or <code>"USE TEMP B-TREE FOR ORDER BY"</code>. Write <code>read_plan(plan)</code> returning <code>(scanned, sorts)</code>: the sorted list of tables that are fully scanned (lines starting with "SCAN ", table name is the next word), and whether the plan builds a temporary B-tree.`,
sig:"read_plan(plan)",st:R`def read_plan(plan):
    pass`,
T:[["read_plan(['SCAN orders', 'USE TEMP B-TREE FOR ORDER BY'])","(['orders'], True)"],["read_plan(['SEARCH users USING INDEX idx_email (email=?)'])","([], False)"],["read_plan(['SCAN b', 'SCAN a', 'SEARCH c USING INTEGER PRIMARY KEY (rowid=?)'])","(['a', 'b'], False)"],["read_plan([])","([], False)"]],
h:["line.startswith('SCAN ') → line.split()[1].","'TEMP B-TREE' in line."],
sol:R`def read_plan(plan):
    scanned = sorted(line.split()[1] for line in plan if line.startswith("SCAN "))
    sorts = any("TEMP B-TREE" in line for line in plan)
    return (scanned, sorts)`,
why:`A SCAN of a big table and a TEMP B-TREE are the two things to look for first in a slow query's plan.`,
w:["Guess why the query is slow.","Look for scans and temporary sorts in the plan.",["Collect SCAN lines","Check for TEMP B-TREE","Return both"],"Counting SEARCH lines as scans: SEARCH uses an index."]});

P({id:"ldb5",tp:"sql",c:"db.acid",t:"An all-or-nothing transfer",d:"E",pr:1,p:`<code>accounts</code> maps name → balance. Write <code>transfer(accounts, src, dst, amount)</code> returning a <b>new</b> dict after moving the money, or the unchanged accounts (as a new dict) if the transfer can't happen: unknown account, amount ≤ 0, or src would go below 0. Never leave a half-done transfer, and don't modify the input.`,
sig:"transfer(accounts, src, dst, amount)",st:R`def transfer(accounts, src, dst, amount):
    pass`,
T:[["transfer({'ann': 100, 'bob': 0}, 'ann', 'bob', 30)","{'ann': 70, 'bob': 30}"],["transfer({'ann': 100, 'bob': 0}, 'ann', 'bob', 150)","{'ann': 100, 'bob': 0}"],["transfer({'ann': 100}, 'ann', 'cy', 10)","{'ann': 100}"],["transfer({'ann': 5, 'bob': 5}, 'bob', 'ann', 0)","{'ann': 5, 'bob': 5}"],["transfer({'ann': 5, 'bob': 5}, 'bob', 'ann', 5)","{'ann': 10, 'bob': 0}"]],
h:["Check everything first, then change a copy.","new = dict(accounts)."],
sol:R`def transfer(accounts, src, dst, amount):
    new = dict(accounts)
    if src not in new or dst not in new or amount <= 0 or new[src] < amount:
        return new
    new[src] -= amount
    new[dst] += amount
    return new`,
why:`Working on a copy and swapping it in at the end is the same idea as a database transaction: the change is invisible until it's complete.`,
w:["Subtract, then check, then try to undo.","Validate first, then apply both changes together.",["Copy","Validate","Apply both sides"],"Mutating the input dict, so a failure leaves it changed."]});

P({id:"ldb6",tp:"sql",c:"db.isolation",t:"Spot a dirty read",d:"E",pr:1,p:`A schedule is a list of steps <code>(tx, op, item)</code> with op "r" (read), "w" (write), "c" (commit; item None) or "a" (abort; item None). A <b>dirty read</b> is a read of an item whose latest write came from a <b>different</b> transaction that hasn't committed or aborted yet. Write <code>dirty_reads(schedule)</code> returning the list of indices of dirty-read steps.`,
sig:"dirty_reads(schedule)",st:R`def dirty_reads(schedule):
    pass`,
T:[["dirty_reads([(1, 'w', 'x'), (2, 'r', 'x'), (1, 'c', None)])","[1]"],["dirty_reads([(1, 'w', 'x'), (1, 'c', None), (2, 'r', 'x')])","[]"],["dirty_reads([(1, 'w', 'x'), (1, 'r', 'x')])","[]"],["dirty_reads([(1, 'w', 'x'), (2, 'w', 'y'), (2, 'r', 'x'), (1, 'r', 'y'), (3, 'r', 'z')])","[2, 3]"]],
h:["Track last_writer[item] and the set of finished transactions.","A read is dirty if last_writer exists, is another tx, and isn't finished."],
sol:R`def dirty_reads(schedule):
    last_writer, finished, out = {}, set(), []
    for i, (tx, op, item) in enumerate(schedule):
        if op == "w":
            last_writer[item] = tx
        elif op in ("c", "a"):
            finished.add(tx)
        elif op == "r":
            w = last_writer.get(item)
            if w is not None and w != tx and w not in finished:
                out.append(i)
    return out`,
why:`Read committed, the default in PostgreSQL, exists to stop exactly this.`,
w:["Flag every read after a write (reading your own write is fine).","Only reads of another transaction's uncommitted write.",["Remember who wrote each item last","Remember who finished","Check each read"],"Flagging a transaction reading its own uncommitted write."]});

P({id:"ldb7",tp:"sql",c:"db.mvcc",t:"An update makes a new version",d:"E",pr:1,p:`Row versions are dicts <code>{"row": id, "value": v, "created": tx, "deleted": tx_or_None}</code>. Under MVCC an update doesn't overwrite: it marks the current version (deleted is None) as deleted by the updating transaction and appends a new version. Write <code>update(versions, row, value, tx)</code> that returns a new list (copy the dicts you change); if the row has no current version, return an unchanged copy.`,
sig:"update(versions, row, value, tx)",st:R`def update(versions, row, value, tx):
    pass`,
T:[["update([{'row': 1, 'value': 'a', 'created': 3, 'deleted': None}], 1, 'b', 7)","[{'row': 1, 'value': 'a', 'created': 3, 'deleted': 7}, {'row': 1, 'value': 'b', 'created': 7, 'deleted': None}]"],["update([{'row': 1, 'value': 'a', 'created': 3, 'deleted': 5}], 1, 'b', 7)","[{'row': 1, 'value': 'a', 'created': 3, 'deleted': 5}]"],["len(update([{'row': 1, 'value': 'a', 'created': 3, 'deleted': None}, {'row': 2, 'value': 'z', 'created': 4, 'deleted': None}], 2, 'y', 9))","3"],["update([], 1, 'x', 2)","[]"]],
h:["Find the version with row == row and deleted is None.","Replace it with {**v, 'deleted': tx}, then append the new version."],
sol:R`def update(versions, row, value, tx):
    out, found = [], False
    for v in versions:
        if v["row"] == row and v["deleted"] is None:
            out.append({**v, "deleted": tx})
            found = True
        else:
            out.append(dict(v))
    if found:
        out.append({"row": row, "value": value, "created": tx, "deleted": None})
    return out`,
why:`Because the old version stays, a reader whose snapshot is older than tx keeps seeing 'a'.`,
w:["Overwrite the value in place (readers see half-done work).","Close the old version, add a new one.",["Find the live version","Mark it deleted by tx","Append the new version"],"Updating a row whose latest version is already deleted."]});

P({id:"ldb8",tp:"sql",c:"db.lsm",t:"Flush the memtable",d:"E",pr:1,p:`Writes go to the memtable in order: <code>(key, value)</code> sets a value, <code>(key, None)</code> deletes it. A delete must be kept as a <b>tombstone</b> (value None) so it hides older values in SSTables on disk. Write <code>flush(writes)</code> returning the SSTable: a list of <code>(key, value)</code> sorted by key, one entry per key with its latest value (None for a tombstone).`,
sig:"flush(writes)",st:R`def flush(writes):
    pass`,
T:[["flush([('b', 1), ('a', 2), ('b', 3)])","[('a', 2), ('b', 3)]"],["flush([('x', 1), ('x', None)])","[('x', None)]"],["flush([])","[]"],["flush([('k', None), ('k', 4), ('c', 0)])","[('c', 0), ('k', 4)]"]],
h:["A dict keeps the last write per key.","sorted(d.items())."],
sol:R`def flush(writes):
    mem = {}
    for k, v in writes:
        mem[k] = v
    return sorted(mem.items())`,
why:`SSTables are sorted so that later merges and lookups can work like merging sorted lists.`,
w:["Drop deleted keys from the flush (old values would reappear).","Keep the latest value per key, tombstones included.",["Apply writes to a dict","Sort by key","Return the pairs"],"Removing the key on delete instead of storing None."]});

P({id:"ldb9",tp:"sql",c:"db.keys",t:"Does this key identify every row?",d:"E",pr:1,p:`<code>rows</code> is a list of dicts. Write <code>is_unique(rows, cols)</code>: True if no two rows have the same values in all the columns of <code>cols</code> (so cols could be a key), and every row has a non-None value in each of those columns.`,
sig:"is_unique(rows, cols)",st:R`def is_unique(rows, cols):
    pass`,
setup:R`R = [{"id": 1, "email": "a@x", "team": "x"}, {"id": 2, "email": "b@x", "team": "x"}, {"id": 3, "email": "c@x", "team": "y"}]`,
T:[["is_unique(R, ['id'])","True"],["is_unique(R, ['team'])","False"],["is_unique(R, ['team', 'email'])","True"],["is_unique([{'a': None}], ['a'])","False"],["is_unique([], ['a'])","True"]],
h:["Build a tuple of the column values per row and put it in a set.","Fail on any None, or a tuple already in the set."],
sol:R`def is_unique(rows, cols):
    seen = set()
    for r in rows:
        key = tuple(r[c] for c in cols)
        if None in key or key in seen:
            return False
        seen.add(key)
    return True`,
why:`A primary key is exactly this: unique and NOT NULL.`,
w:["Compare every pair of rows: O(n²).","A set of key tuples.",["Make the tuple","Reject None or a repeat","True at the end"],"Allowing NULL in a primary-key column."]});

// ---------- Core (Medium) ----------
P({id:"ldb10",tp:"sql",c:"db.intro",t:"An append-only key-value store",d:"M",pr:2,p:`Some databases (like Bitcask) store data as an append-only log plus an in-memory index key → position in the log. Write <code>kv(ops)</code> for ops <code>("set", k, v)</code>, <code>("get", k)</code>, <code>("del", k)</code> and <code>("compact",)</code>:<ul><li>set appends <code>(k, v)</code> to the log and points the index at it.</li><li>del appends <code>(k, None)</code> and removes k from the index.</li><li>get reads the log at the index position (None if missing).</li><li>compact rewrites the log keeping only the live entries the index points to, in key order, and rebuilds the index.</li></ul>Return <code>(gets, log_length)</code>: the list of get results and the final number of log entries.`,
sig:"kv(ops)",st:R`def kv(ops):
    pass`,
T:[["kv([('set', 'a', 1), ('set', 'a', 2), ('get', 'a')])","([2], 2)"],["kv([('set', 'a', 1), ('set', 'a', 2), ('compact',), ('get', 'a')])","([2], 1)"],["kv([('set', 'a', 1), ('del', 'a'), ('get', 'a'), ('compact',)])","([None], 0)"],["kv([('set', 'b', 1), ('set', 'a', 2), ('del', 'b'), ('set', 'c', 3), ('compact',), ('get', 'c'), ('get', 'b')])","([3, None], 2)"],["kv([('get', 'z')])","([None], 0)"]],
h:["log = []; index = {}; a set does index[k] = len(log) before appending.","compact: new_log = [(k, log[index[k]][1]) for k in sorted(index)]."],
sol:R`def kv(ops):
    log, index, gets = [], {}, []
    for op in ops:
        if op[0] == "set":
            index[op[1]] = len(log)
            log.append((op[1], op[2]))
        elif op[0] == "del":
            log.append((op[1], None))
            index.pop(op[1], None)
        elif op[0] == "get":
            gets.append(log[index[op[1]]][1] if op[1] in index else None)
        else:
            log = [(k, log[index[k]][1]) for k in sorted(index)]
            index = {k: i for i, (k, _) in enumerate(log)}
    return (gets, len(log))`,
why:`Appending is the fastest way to write to disk; compaction pays back the space later. LSM trees build on the same idea.`,
w:["Rewrite the whole file on every set.","Append to a log, keep positions in a dict.",["set/del append","get follows the index","compact keeps live entries"],"Forgetting to rebuild the index after compaction, so positions point at the wrong entries."]});

P({id:"ldb11",tp:"sql",c:"db.sql",t:"A tidy customer directory",d:"M",pr:2,p:`Return <code>(name, city)</code> for customers who joined on or after <code>'2023-03-01'</code>, showing a missing city as <code>'unknown'</code>. Sort by the shown city, then name.${SQ_DOC}`,
sig:"query()",st:SQ_ST,setup:SQ_DB,
T:[["run(query())","[('Dev', 'Berlin'), ('Cara', 'London'), ('Eve', 'unknown')]"],["run(query(), customers=[(1, 'Al', None, '2023-03-01'), (2, 'Bo', 'Arles', '2023-02-28'), (3, 'Cy', 'Arles', '2024-01-01')])","[('Cy', 'Arles'), ('Al', 'unknown')]"],["run(query(), customers=[(1, 'Al', 'Rome', '2020-01-01')])","[]"]],
h:["COALESCE(city, 'unknown') AS city.","Dates stored as 'YYYY-MM-DD' text compare correctly as strings."],
sol:R`def query():
    return """
    SELECT name, COALESCE(city, 'unknown') AS shown_city
    FROM customers
    WHERE joined >= '2023-03-01'
    ORDER BY shown_city, name
    """`,
why:`ISO dates sort as text, and ORDER BY can use a SELECT alias (WHERE can't).`,
w:["Replace NULLs in Python after the query.","COALESCE in the SELECT, sort by the alias.",["Filter by joined","COALESCE the city","Sort by the shown city, then name"],"Using > instead of >=, which drops the boundary day."]});

P({id:"ldb12",tp:"sql",c:"db.groupby",t:"Statuses worth reporting",d:"M",pr:2,p:`Return <code>(status, number of orders, total amount)</code> for each order status whose total is at least 100. Sort by total, largest first, then status.${SQ_DOC}`,
sig:"query()",st:SQ_ST,setup:SQ_DB,
T:[["run(query())","[('paid', 5, 740)]"],["run(query(), orders=[(1, 1, 60, '', 'pending'), (2, 2, 40, '', 'pending'), (3, 1, 99, '', 'paid'), (4, 1, 100, '', 'refunded')])","[('pending', 2, 100), ('refunded', 1, 100)]"],["run(query(), orders=[(1, 1, 5, '', 'paid')])","[]"]],
h:["GROUP BY status, then HAVING SUM(amount) >= 100."],
sol:R`def query():
    return """
    SELECT status, COUNT(*), SUM(amount) AS total
    FROM orders
    GROUP BY status
    HAVING SUM(amount) >= 100
    ORDER BY total DESC, status
    """`,
why:`HAVING is the WHERE for groups.`,
w:["Filter with WHERE SUM(...) (not allowed).","GROUP BY, then HAVING.",["Group by status","Aggregate","HAVING, then sort"],"Putting the aggregate condition in WHERE."]});

P({id:"ldb13",tp:"sql",c:"db.indexes",t:"Pick the best composite index",d:"H",pr:3,p:`Each query is <code>(eq_cols, range_col, order_col)</code>: a set of columns filtered with =, one column filtered with a range (or None), and one ORDER BY column (or None). An index (a tuple of columns) <b>serves</b> a query when its first len(eq_cols) columns are exactly eq_cols (any order), and then, if the query has a range_col, the next index column is the range_col; otherwise, if it has an order_col, the next index column is the order_col. (With no range and no order, the equality prefix is enough.) Write <code>best_index(queries, candidates)</code> returning the candidate that serves the most queries (ties: fewer columns, then the earlier candidate).`,
sig:"best_index(queries, candidates)",st:R`def best_index(queries, candidates):
    pass`,
setup:R`Q = [({"user_id"}, None, "created"), ({"user_id", "status"}, None, None), ({"user_id"}, "created", None), (set(), None, "created")]`,
T:[["best_index(Q, [('user_id',), ('user_id', 'created'), ('status', 'user_id')])","('user_id', 'created')"],["best_index(Q, [('created',), ('user_id', 'status'), ('status', 'user_id', 'created')])","('created',)"],["best_index([({'a'}, None, None)], [('a', 'b'), ('a',)])","('a',)"],["best_index([({'a', 'b'}, 'c', None)], [('b', 'a', 'c'), ('a', 'c', 'b')])","('b', 'a', 'c')"]],
h:["serves: k = len(eq); set(index[:k]) == eq and len(index) ≥ k; then check index[k] for the range or order column.","max over candidates with key (count, −len(index), −position)."],
sol:R`def best_index(queries, candidates):
    def serves(index, q):
        eq, rng, order = q
        k = len(eq)
        if len(index) < k or set(index[:k]) != set(eq):
            return False
        nxt = rng if rng is not None else order
        if nxt is None:
            return True
        return len(index) > k and index[k] == nxt
    best = max(range(len(candidates)),
               key=lambda i: (sum(serves(candidates[i], q) for q in queries), -len(candidates[i]), -i))
    return candidates[best]`,
why:`The usual rule of thumb, "equality columns first, then the range or sort column", falls straight out of how a sorted index can be read.`,
w:["One index per column (the database can usually use only one per table access).","Equality columns first, then the range or ORDER BY column.",["Check the equality prefix","Check the next column","Count and break ties"],"Putting the range column before an equality column: the index can't be used past the range."]});

// ---------- Challenges (Hard) ----------
P({id:"ldb14",tp:"sql",c:"db.intro",t:"A tiny SQL engine",d:"H",pr:3,p:`Write <code>run_sql(rows, sql)</code> that runs a small subset of SQL over <code>rows</code> (a list of dicts with the same keys; the table name is ignored):<pre>SELECT cols FROM t [WHERE cond [AND cond ...]] [ORDER BY col [ASC|DESC]] [LIMIT n]</pre>cols is <code>*</code> (every column, in the first row's key order) or a comma-separated list. Each cond is <code>col op value</code> with op one of = != &lt; &gt; &lt;= &gt;= and value an integer or a 'single-quoted string'. Keywords are upper case and parts are separated by spaces. Return a list of tuples.`,
sig:"run_sql(rows, sql)",st:R`def run_sql(rows, sql):
    pass`,
setup:R`T = [{"id": 1, "name": "Ann", "city": "London", "age": 31}, {"id": 2, "name": "Bob", "city": "Paris", "age": 25},
     {"id": 3, "name": "Cara", "city": "London", "age": 22}, {"id": 4, "name": "Dev", "city": "Berlin", "age": 40}]`,
T:[["run_sql(T, \"SELECT name FROM t WHERE city = 'London'\")","[('Ann',), ('Cara',)]"],["run_sql(T, 'SELECT name, age FROM t WHERE age >= 25 ORDER BY age DESC')","[('Dev', 40), ('Ann', 31), ('Bob', 25)]"],["run_sql(T, 'SELECT * FROM t ORDER BY name LIMIT 1')","[(1, 'Ann', 'London', 31)]"],["run_sql(T, \"SELECT id FROM t WHERE city != 'London' AND age < 30\")","[(2,)]"],["run_sql(T, 'SELECT id FROM t WHERE age > 100')","[]"],["run_sql([], 'SELECT * FROM t')","[]"]],
h:["A regex can split the clauses: r\"SELECT (.+?) FROM \\w+(?: WHERE (.+?))?(?: ORDER BY (\\w+)(?: (ASC|DESC))?)?(?: LIMIT (\\d+))?$\".","Parse each cond with r\"(\\w+) (=|!=|<=|>=|<|>) (.+)\"; strip quotes or int() the value; map ops to functions from the operator module."],
sol:R`import re, operator

OPS = {"=": operator.eq, "!=": operator.ne, "<": operator.lt, ">": operator.gt, "<=": operator.le, ">=": operator.ge}

def run_sql(rows, sql):
    m = re.match(r"SELECT (.+?) FROM \w+(?: WHERE (.+?))?(?: ORDER BY (\w+)(?: (ASC|DESC))?)?(?: LIMIT (\d+))?$", sql)
    cols, where, order, direction, limit = m.groups()
    conds = []
    for part in (where.split(" AND ") if where else []):
        col, op, val = re.match(r"(\w+) (=|!=|<=|>=|<|>) (.+)", part).groups()
        val = val[1:-1] if val.startswith("'") else int(val)
        conds.append((col, OPS[op], val))
    out = [r for r in rows if all(f(r[c], v) for c, f, v in conds)]
    if order:
        out.sort(key=lambda r: r[order], reverse=direction == "DESC")
    if limit:
        out = out[:int(limit)]
    names = list(rows[0].keys()) if cols == "*" and rows else [c.strip() for c in cols.split(",")]
    return [tuple(r[c] for c in names) for r in out]`,
why:`Every SQL database follows the same pipeline you just built: parse, filter (WHERE), sort, limit, project.`,
w:["Split on spaces and handle every keyword with if-statements (breaks on quoted values).","One regex for the clauses, another for each condition.",["Parse the clauses","Filter, then sort, then limit","Project the columns"],"Projecting before sorting, so ORDER BY a column you didn't select fails."]});

P({id:"ldb15",tp:"sql",c:"db.sql",t:"Sort by a CASE label",d:"H",pr:2,p:`For every order that is <b>not refunded</b>, return <code>(id, amount, size)</code> where size is 'large' when amount ≥ 150, 'medium' when amount ≥ 60, otherwise 'small'. Sort large first, then medium, then small; within a size by amount (largest first), then id.${SQ_DOC}`,
sig:"query()",st:SQ_ST,setup:SQ_DB,
T:[["run(query())","[(6, 300, 'large'), (3, 200, 'large'), (1, 120, 'medium'), (2, 80, 'medium'), (7, 60, 'medium'), (5, 40, 'small')]"],["run(query(), orders=[(1, 1, 150, '', 'paid'), (2, 1, 149, '', 'paid'), (3, 1, 59, '', 'pending'), (4, 1, 60, '', 'paid'), (5, 1, 500, '', 'refunded')])","[(1, 150, 'large'), (2, 149, 'medium'), (4, 60, 'medium'), (3, 59, 'small')]"],["run(query(), orders=[(1, 1, 10, '', 'paid'), (2, 1, 10, '', 'paid')])","[(1, 10, 'small'), (2, 10, 'small')]"]],
h:["CASE WHEN amount >= 150 THEN 'large' WHEN amount >= 60 THEN 'medium' ELSE 'small' END.","Sort by a second CASE that maps the label to 1, 2, 3 (alphabetical order would be wrong)."],
sol:R`def query():
    return """
    SELECT id, amount,
           CASE WHEN amount >= 150 THEN 'large'
                WHEN amount >= 60 THEN 'medium'
                ELSE 'small' END AS size
    FROM orders
    WHERE status != 'refunded'
    ORDER BY CASE WHEN amount >= 150 THEN 1 WHEN amount >= 60 THEN 2 ELSE 3 END,
             amount DESC, id
    """`,
why:`ORDER BY can sort by any expression, not only a column: a CASE turns a business order into numbers.`,
w:["ORDER BY size (alphabetical: large, medium, small happens to work here but not in general).","Sort by a CASE that gives each label a rank.",["CASE for the label","Filter refunded","ORDER BY a ranking CASE, amount, id"],"CASE checks branches in order: test ≥ 150 before ≥ 60."]});

P({id:"ldb16",tp:"sql",c:"db.joins",t:"Each customer's biggest paid order",d:"H",pr:3,p:`For <b>every</b> customer, return <code>(name, amount, created)</code> of their biggest paid order (on a tie, the earliest; then the lowest order id), or <code>(name, None, None)</code> if they have no paid order. Sort by customer id.${SQ_DOC}`,
sig:"query()",st:SQ_ST,setup:SQ_DB,
T:[["run(query())","[('Ann', 120, '2024-01-01'), ('Bob', 200, '2024-01-03'), ('Cara', None, None), ('Dev', 300, '2024-01-05'), ('Eve', None, None)]"],["run(query(), customers=[(1, 'Al', 'X', ''), (2, 'Bo', 'Y', '')], orders=[(1, 1, 50, '2024-02-02', 'paid'), (2, 1, 50, '2024-02-01', 'paid'), (3, 2, 90, '2024-01-01', 'pending')])","[('Al', 50, '2024-02-01'), ('Bo', None, None)]"],["run(query(), customers=[(7, 'Zed', None, '')], orders=[])","[('Zed', None, None)]"]],
h:["Rank paid orders per customer: ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY amount DESC, created, id).","LEFT JOIN customers to the ranked orders ON customer and rn = 1 (put rn = 1 in the ON clause, not WHERE)."],
sol:R`def query():
    return """
    WITH ranked AS (
        SELECT customer_id, amount, created,
               ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY amount DESC, created, id) AS rn
        FROM orders WHERE status = 'paid')
    SELECT c.name, r.amount, r.created
    FROM customers c
    LEFT JOIN ranked r ON r.customer_id = c.id AND r.rn = 1
    ORDER BY c.id
    """`,
why:`Filtering the right side inside ON keeps the LEFT JOIN's unmatched rows; the same filter in WHERE would delete them.`,
w:["MAX(amount) per customer, then join back to find the date (duplicates on ties).","Rank in a CTE, then LEFT JOIN on rank 1.",["Rank paid orders per customer","LEFT JOIN with rn = 1 in ON","Sort by customer id"],"WHERE r.rn = 1 removes customers with no paid orders."]});

P({id:"ldb17",tp:"sql",c:"db.groupby",t:"Customers and revenue per city",d:"H",pr:3,p:`For each city (a missing city counts as <code>'unknown'</code>), return <code>(city, number of customers, total paid revenue)</code>, with revenue 0 for cities whose customers have no paid orders. Sort by revenue (largest first), then city.${SQ_DOC}`,
sig:"query()",st:SQ_ST,setup:SQ_DB,
T:[["run(query())","[('Berlin', 1, 300), ('London', 2, 240), ('Paris', 1, 200), ('unknown', 1, 0)]"],["run(query(), customers=[(1, 'A', 'X', ''), (2, 'B', 'X', ''), (3, 'C', 'Y', '')], orders=[(1, 1, 10, '', 'paid'), (2, 1, 10, '', 'paid'), (3, 3, 5, '', 'pending')])","[('X', 2, 20), ('Y', 1, 0)]"],["run(query(), orders=[])","[('Berlin', 1, 0), ('London', 2, 0), ('Paris', 1, 0), ('unknown', 1, 0)]"]],
h:["customers LEFT JOIN orders ON customer AND status = 'paid' (status in ON keeps customers without paid orders).","A customer with 3 orders appears 3 times after the join: count with COUNT(DISTINCT c.id); sum with COALESCE(SUM(o.amount), 0)."],
sol:R`def query():
    return """
    SELECT COALESCE(c.city, 'unknown') AS city,
           COUNT(DISTINCT c.id),
           COALESCE(SUM(o.amount), 0) AS revenue
    FROM customers c
    LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'paid'
    GROUP BY COALESCE(c.city, 'unknown')
    ORDER BY revenue DESC, city
    """`,
why:`Joins multiply rows; aggregating after a join needs COUNT(DISTINCT …) for the "one" side.`,
w:["COUNT(*) after the join (counts orders, not customers).","LEFT JOIN with the filter in ON, COUNT DISTINCT, COALESCE the sum.",["LEFT JOIN paid orders","Group by the shown city","COUNT DISTINCT customers, COALESCE revenue"],"Filtering status in WHERE drops cities with no paid orders."]});

P({id:"ldb18",tp:"sql",c:"db.window",t:"A 3-day moving average of revenue",d:"H",pr:3,p:`Group <b>paid</b> orders by day (<code>created</code>), then return <code>(day, revenue, moving_avg)</code> where moving_avg is the average revenue of that day and the up to two previous days <b>that have revenue</b> (previous rows, not calendar days), rounded to 2 decimals. Sort by day.${SQ_DOC}`,
sig:"query()",st:SQ_ST,setup:SQ_DB,
T:[["run(query())","[('2024-01-01', 120, 120.0), ('2024-01-03', 280, 200.0), ('2024-01-05', 340, 246.67)]"],["run(query(), orders=[(1, 1, 10, 'd1', 'paid'), (2, 1, 20, 'd2', 'paid'), (3, 1, 30, 'd3', 'paid'), (4, 1, 40, 'd4', 'paid'), (5, 1, 99, 'd4', 'refunded')])","[('d1', 10, 10.0), ('d2', 20, 15.0), ('d3', 30, 20.0), ('d4', 40, 30.0)]"],["run(query(), orders=[(1, 1, 7, 'x', 'paid')])","[('x', 7, 7.0)]"]],
h:["CTE daily: SELECT created AS day, SUM(amount) AS revenue … WHERE status = 'paid' GROUP BY created.","AVG(revenue) OVER (ORDER BY day ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)."],
sol:R`def query():
    return """
    WITH daily AS (
        SELECT created AS day, SUM(amount) AS revenue
        FROM orders WHERE status = 'paid'
        GROUP BY created)
    SELECT day, revenue,
           ROUND(AVG(revenue) OVER (ORDER BY day ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2)
    FROM daily
    ORDER BY day
    """`,
why:`Aggregate first, then window: windows run after GROUP BY, so they can work on the daily totals.`,
w:["A self join of each day with the two before it (messy with gaps).","Aggregate per day in a CTE, then a framed window average.",["Daily paid totals","AVG OVER a 3-row frame","Round and sort"],"Leaving out the frame: the default is a running average from the first day."]});

P({id:"ldb19",tp:"sql",c:"db.normalization",t:"Find the BCNF violations",d:"H",pr:3,p:`A relation has attributes <code>attrs</code> (a string of single letters, e.g. "ABCD") and functional dependencies <code>fds</code>, a list of <code>(lhs, rhs)</code> strings meaning lhs → rhs. The <b>closure</b> of a set X is every attribute you can reach from X by repeatedly applying FDs whose lhs is inside what you have. A relation is in BCNF when every non-trivial FD (rhs not all inside lhs) has a superkey lhs (its closure is all of attrs). Write <code>bcnf_violations(attrs, fds)</code> returning the list of FDs that violate BCNF, in input order.`,
sig:"bcnf_violations(attrs, fds)",st:R`def bcnf_violations(attrs, fds):
    pass`,
T:[["bcnf_violations('ABC', [('A', 'B'), ('B', 'C')])","[('B', 'C')]"],["bcnf_violations('AB', [('A', 'B')])","[]"],["bcnf_violations('ABCD', [('AB', 'C'), ('C', 'D'), ('D', 'A')])","[('C', 'D'), ('D', 'A')]"],["bcnf_violations('ABC', [('AB', 'A'), ('A', 'BC')])","[]"],["bcnf_violations('SPN', [('S', 'N'), ('SP', 'N')])","[('S', 'N')]"]],
h:["closure(X): start with set(X); loop until nothing changes, adding rhs for every FD whose lhs ⊆ current set.","Skip trivial FDs (set(rhs) ⊆ set(lhs)); report the rest whose closure isn't all attrs."],
sol:R`def bcnf_violations(attrs, fds):
    def closure(x):
        have = set(x)
        changed = True
        while changed:
            changed = False
            for lhs, rhs in fds:
                if set(lhs) <= have and not set(rhs) <= have:
                    have |= set(rhs)
                    changed = True
        return have
    return [(l, r) for l, r in fds if not set(r) <= set(l) and closure(l) != set(attrs)]`,
why:`Attribute closure is the tool behind every normal-form test and key-finding algorithm.`,
w:["Check FDs against the sample rows (data can't prove a rule).","Compute each lhs's closure from the FDs.",["Write closure","Skip trivial FDs","Report lhs that aren't superkeys"],"Stopping the closure after one pass: one FD can unlock another."]});

P({id:"ldb20",tp:"sql",c:"db.explain",t:"Keyset pagination",d:"H",pr:2,p:`Rows are <code>(id, amount)</code> in no particular order. The listing is ordered by amount (largest first), then id (smallest first). Write <code>keyset_page(rows, size, cursor)</code>: cursor is None for the first page, otherwise the <code>(amount, id)</code> of the last row of the previous page. Return <code>(ids, next_cursor)</code>: the ids of the next page (up to size rows that come strictly after the cursor) and the cursor for the page after it, or None if there are no more rows after this page.`,
sig:"keyset_page(rows, size, cursor)",st:R`def keyset_page(rows, size, cursor):
    pass`,
setup:R`ROWS = [(1, 50), (2, 80), (3, 80), (4, 20), (5, 50), (6, 99)]`,
T:[["keyset_page(ROWS, 2, None)","([6, 2], (80, 2))"],["keyset_page(ROWS, 2, (80, 2))","([3, 1], (50, 1))"],["keyset_page(ROWS, 2, (50, 5))","([4], None)"],["keyset_page(ROWS, 10, None)","([6, 2, 3, 1, 5, 4], None)"],["keyset_page([], 3, None)","([], None)"]],
h:["Sort key: (−amount, id). A row is after the cursor when its key > (−cursor_amount, cursor_id).","Take size rows; next_cursor is the last taken row's (amount, id) only if more rows follow."],
sol:R`def keyset_page(rows, size, cursor):
    key = lambda r: (-r[1], r[0])
    ordered = sorted(rows, key=key)
    if cursor is not None:
        start = (-cursor[0], cursor[1])
        ordered = [r for r in ordered if key(r) > start]
    page, rest = ordered[:size], ordered[size:]
    nxt = (page[-1][1], page[-1][0]) if page and rest else None
    return ([r[0] for r in page], nxt)`,
why:`In SQL this is WHERE (amount, id) < (?, ?) with an index on (amount, id): the database seeks straight to the page instead of skipping OFFSET rows.`,
w:["OFFSET-style slicing ordered[page * size:] (slow in SQL, and rows shift when new ones arrive).","Continue strictly after the last row's sort key.",["Sort by (−amount, id)","Keep rows after the cursor","Take size; set the next cursor"],"Using only amount as the cursor: rows with equal amounts get skipped or repeated."]});

P({id:"ldb21",tp:"sql",c:"db.acid",t:"Crash recovery: redo, then undo",d:"H",pr:3,p:`The database may write uncommitted changes to disk early and may not have written committed ones yet, so after a crash it must <b>redo</b> and <b>undo</b>. The log has <code>("begin", t)</code>, <code>("set", t, key, old, new)</code>, <code>("commit", t)</code> and <code>("abort", t)</code>. Write <code>recover(disk, log)</code> returning the recovered dict (don't modify the input):<ol><li>Redo: apply every set's new value in log order (repeat history).</li><li>Undo: for every transaction that began but never committed (including aborted ones), restore old values of its sets in reverse log order. If old is None the key didn't exist: remove it.</li></ol>`,
sig:"recover(disk, log)",st:R`def recover(disk, log):
    pass`,
T:[["recover({}, [('begin', 1), ('set', 1, 'x', None, 5), ('commit', 1)])","{'x': 5}"],["recover({'x': 5}, [('begin', 1), ('set', 1, 'x', None, 5)])","{}"],["recover({'a': 1}, [('begin', 1), ('set', 1, 'a', 1, 2), ('begin', 2), ('set', 2, 'b', None, 9), ('commit', 2), ('set', 1, 'a', 2, 3)])","{'a': 1, 'b': 9}"],["recover({'k': 0}, [('begin', 1), ('set', 1, 'k', 0, 1), ('abort', 1), ('begin', 2), ('set', 2, 'j', None, 7), ('commit', 2)])","{'k': 0, 'j': 7}"],["recover({'z': 1}, [])","{'z': 1}"]],
h:["Redo pass: for each set, db[key] = new.","Undo pass: losers = begun − committed; walk the log backwards and restore old for losers' sets."],
sol:R`def recover(disk, log):
    db = dict(disk)
    begun, committed = set(), set()
    for rec in log:
        if rec[0] == "begin":
            begun.add(rec[1])
        elif rec[0] == "commit":
            committed.add(rec[1])
        elif rec[0] == "set":
            db[rec[2]] = rec[4]
    losers = begun - committed
    for rec in reversed(log):
        if rec[0] == "set" and rec[1] in losers:
            if rec[3] is None:
                db.pop(rec[2], None)
            else:
                db[rec[2]] = rec[3]
    return db`,
why:`This is the core of ARIES, the recovery algorithm in most databases: repeat history, then roll back the losers.`,
w:["Replay only committed transactions on a clean copy (needs the disk to have no early writes).","Redo everything, then undo losers backwards.",["Redo every set","Find losers","Undo their sets newest first"],"Undoing forwards: with two sets to the same key you'd restore the wrong old value."]});

P({id:"ldb22",tp:"sql",c:"db.mvcc",t:"Snapshot isolation: first committer wins",d:"H",pr:3,p:`Under snapshot isolation, each transaction reads a snapshot from its start time and tries to commit at its commit time. It must <b>abort</b> if another transaction that committed successfully after it started (start &lt; other.commit &lt; its commit) wrote any of the same keys. Transactions are <code>(id, start, commit, writes)</code> with writes a set of keys; times are distinct. Write <code>aborted(txs)</code> returning the sorted ids that abort. Process commits in commit-time order: an aborted transaction's writes don't count against later ones.`,
sig:"aborted(txs)",st:R`def aborted(txs):
    pass`,
T:[["aborted([(1, 0, 5, {'x'}), (2, 1, 6, {'x'})])","[2]"],["aborted([(1, 0, 5, {'x'}), (2, 6, 8, {'x'})])","[]"],["aborted([(1, 0, 5, {'x'}), (2, 1, 6, {'y'})])","[]"],["aborted([(1, 0, 4, {'a'}), (2, 1, 6, {'a', 'b'}), (3, 2, 7, {'b'})])","[2]"],["aborted([(1, 0, 9, {'k'}), (2, 1, 3, {'k'}), (3, 2, 5, {'k'})])","[1, 3]"]],
h:["Sort by commit time; keep a list of (commit_time, writes) of successful commits.","A tx aborts if any successful commit has start < commit_time and shares a key."],
sol:R`def aborted(txs):
    done, out = [], []
    for tid, start, commit, writes in sorted(txs, key=lambda t: t[2]):
        if any(start < c and writes & w for c, w in done):
            out.append(tid)
        else:
            done.append((commit, writes))
    return sorted(out)`,
why:`This check prevents lost updates, but two transactions writing different keys both commit, which is why snapshot isolation still allows write skew (test 3).`,
w:["Lock every key read (that's two-phase locking, not snapshots).","At commit, look for a newer committed write to the same keys.",["Process in commit order","Compare with successful commits after my start","Abort on overlap"],"Counting an aborted transaction's writes, which never took effect."]});

P({id:"ldb23",tp:"sql",c:"db.nosql",t:"Query a single-table design",d:"H",pr:3,p:`In a DynamoDB-style table every item has a partition key <code>pk</code> and a sort key <code>sk</code> (both strings). Write <code>query(items, pk, prefix, limit, start_after=None, forward=True)</code>: select items with this pk whose sk starts with prefix, sorted by sk (descending if not forward), skip everything up to and including the sk <code>start_after</code> (if given, in that direction), and return <code>(sks, last_key)</code>: up to limit sort keys and the last returned sk if more matching items remain, else None.`,
sig:"query(items, pk, prefix, limit, start_after=None, forward=True)",st:R`def query(items, pk, prefix, limit, start_after=None, forward=True):
    pass`,
setup:R`ITEMS = [{"pk": "USER#1", "sk": "PROFILE"}, {"pk": "USER#1", "sk": "ORDER#2024-01-03"}, {"pk": "USER#1", "sk": "ORDER#2024-01-01"},
         {"pk": "USER#1", "sk": "ORDER#2024-02-10"}, {"pk": "USER#2", "sk": "ORDER#2024-01-05"}]`,
T:[["query(ITEMS, 'USER#1', 'ORDER#', 2)","(['ORDER#2024-01-01', 'ORDER#2024-01-03'], 'ORDER#2024-01-03')"],["query(ITEMS, 'USER#1', 'ORDER#', 2, 'ORDER#2024-01-03')","(['ORDER#2024-02-10'], None)"],["query(ITEMS, 'USER#1', 'ORDER#', 1, None, False)","(['ORDER#2024-02-10'], 'ORDER#2024-02-10')"],["query(ITEMS, 'USER#1', '', 10)","(['ORDER#2024-01-01', 'ORDER#2024-01-03', 'ORDER#2024-02-10', 'PROFILE'], None)"],["query(ITEMS, 'USER#9', '', 5)","([], None)"],["query(ITEMS, 'USER#1', 'ORDER#', 5, 'ORDER#2024-02-10', False)","(['ORDER#2024-01-03', 'ORDER#2024-01-01'], None)"]],
h:["Filter by pk and sk.startswith(prefix), sort sks (reverse if not forward).","After start_after: keep sks > start_after going forward, < going backward."],
sol:R`def query(items, pk, prefix, limit, start_after=None, forward=True):
    sks = sorted((it["sk"] for it in items if it["pk"] == pk and it["sk"].startswith(prefix)), reverse=not forward)
    if start_after is not None:
        sks = [s for s in sks if (s > start_after if forward else s < start_after)]
    page = sks[:limit]
    return (page, page[-1] if len(sks) > limit else None)`,
why:`Sort keys with prefixes and ISO dates let one partition serve "a user's profile" and "their latest orders" with no joins.`,
w:["Scan the whole table and filter (a DynamoDB Scan is slow and costly).","Query one partition, filter by sort-key prefix, page with the last key.",["Filter by pk and prefix","Sort in the right direction","Skip past start_after, take limit"],"Returning a last_key when nothing is left, so the client asks for an empty page."]});

P({id:"ldb24",tp:"sql",c:"db.lsm",t:"A Bloom filter",d:"H",pr:2,p:`A Bloom filter is an array of m bits and k hash functions. Adding a key sets the k bits <code>h_i(key)</code>; a key <i>might</i> be present only if all its k bits are set. Use double hashing: <code>h1 = sum(ord(c) * 31 ** i for i, c in enumerate(key)) % m</code>, <code>h2 = 1 + len(key) % (m − 1)</code>, and <code>h_i = (h1 + i * h2) % m</code> for i = 0..k−1. Write <code>bloom(keys, probes, m, k)</code> returning <code>(answers, false_positives)</code>: for each probe whether the filter says "maybe" (True) or "no" (False), and how many probes said maybe but were not among the keys.`,
sig:"bloom(keys, probes, m, k)",st:R`def bloom(keys, probes, m, k):
    pass`,
T:[["bloom(['cat', 'dog'], ['cat', 'dog'], 64, 3)","([True, True], 0)"],["bloom(['cat', 'dog'], ['cow', 'eel', 'fox'], 64, 3)","([False, False, False], 0)"],["bloom([], ['a'], 8, 2)","([False], 0)"],["bloom(['a', 'b', 'c', 'd', 'e', 'f'], ['x', 'y', 'z', 'w'], 8, 2)","([True, True, True, True], 4)"]],
h:["Write positions(key) returning the k indices; adding sets bits[p] = True for each.","A probe is maybe if all(bits[p] for p in positions(probe))."],
sol:R`def bloom(keys, probes, m, k):
    def positions(key):
        h1 = sum(ord(c) * 31 ** i for i, c in enumerate(key)) % m
        h2 = 1 + len(key) % (m - 1)
        return [(h1 + i * h2) % m for i in range(k)]
    bits = [False] * m
    for key in keys:
        for p in positions(key):
            bits[p] = True
    answers = [all(bits[p] for p in positions(q)) for q in probes]
    fp = sum(1 for q, a in zip(probes, answers) if a and q not in keys)
    return (answers, fp)`,
why:`"No" is always right, so an LSM tree can skip reading an SSTable; a small filter (8 m) fills up and starts saying maybe to everything.`,
w:["Store every key in a set per SSTable (too much memory).","k bits per key in a shared bit array.",["Compute k positions","Set them on add","All set → maybe"],"Thinking a Bloom filter can say 'yes': it only says 'maybe' or 'definitely not'."]});
