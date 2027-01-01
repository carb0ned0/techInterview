// Domains: databases + SQL, operating systems, networking, hardware.
{
const K = (d) => (id, lv, n, eli5, body, keys, q, c, extra) => CON(Object.assign({id: d + "." + id, d, lv, pr: lv <= 1 ? 1 : lv <= 2 ? 2 : 3, n, eli5, body, keys, q, rel: {c: c || []}}, extra || {}));
const DB = K("db"), OS = K("os"), NET = K("net"), HW = K("hw");
// A small company database every SQL example starts from (SQLite runs in your browser).
const SQL0 = R`import sqlite3
db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE dept(id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE emp(id INTEGER PRIMARY KEY, name TEXT, dept_id INTEGER REFERENCES dept(id),
                 salary INTEGER, manager_id INTEGER, hired TEXT);
INSERT INTO dept VALUES (1,'Engineering'),(2,'Sales'),(3,'Legal');
INSERT INTO emp VALUES
 (1,'Asha',1,150,NULL,'2019-01-10'),(2,'Ben',1,120,1,'2020-03-01'),(3,'Chen',1,120,1,'2021-07-15'),
 (4,'Dara',2,90,NULL,'2018-05-20'),(5,'Eli',2,70,4,'2022-02-02'),(6,'Fay',NULL,60,1,'2023-09-09');
""")
def q(sql):
    cur = db.execute(sql)
    print([c[0] for c in cur.description])
    for row in cur.fetchall(): print(row)
`;

// ---------- Databases ----------
DB("intro",0,"What is a database?",
`A database is a super-organised filing cabinet that many people can use at once, that keeps its pages in order, and that can find a page quickly if it has a good index.`,
`<p>A database stores data durably and lets many users read and change it safely. A <b>relational database</b> (PostgreSQL, MySQL, SQLite) organises data in <b>tables</b> (rows and columns) linked by <b>keys</b>: a <b>primary key</b> uniquely identifies a row; a <b>foreign key</b> points to a row in another table. You talk to it with <b>SQL</b>. The database engine handles storage, indexes, concurrency (transactions), crash recovery and query optimisation.</p>`,
["Tables, rows, columns, keys.","Primary key = unique id; foreign key = link.","SQL says what you want; the engine decides how.","Durability + concurrency + recovery are why you use a DB instead of files."],
[{q:"Why use a database instead of saving data in files?",a:`<p>Databases give safe concurrent access (transactions, locking), durability and crash recovery, fast lookups via indexes, a query language for ad-hoc questions, integrity constraints (unique, foreign keys), and access control. Doing all that with files means rebuilding a database badly.</p>`,f:[["What's a primary key vs a unique key?","Both enforce uniqueness; a table has one primary key (non-null, the row's identity, often the clustered index) but can have many unique constraints."]]}],
["db.sql","db.er"]);

DB("sql",1,"SQL basics: SELECT, WHERE, ORDER BY",
`SQL is how you ask the filing cabinet questions: “Show me the names of everyone in Engineering, highest paid first.”`,
`<p>Query order as written: <code>SELECT cols FROM table WHERE filter GROUP BY … HAVING … ORDER BY … LIMIT n</code>. Logical execution order: FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT (which is why you can't use a SELECT alias in WHERE). Also: INSERT, UPDATE, DELETE, CREATE TABLE; NULL handling with <code>IS NULL</code> and <code>COALESCE</code>; <code>DISTINCT</code>; <code>LIKE</code>; <code>IN</code>; <code>BETWEEN</code>.</p>`,
["Logical order: FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT.","NULL = unknown: use IS NULL, never = NULL.","Always think about duplicates and NULLs."],
[{q:"In what order does SQL logically process a SELECT query?",a:`<p>FROM (and JOINs) → WHERE → GROUP BY → HAVING → SELECT (expressions and aliases) → DISTINCT → ORDER BY → LIMIT/OFFSET. That's why WHERE can't reference SELECT aliases or aggregates (use HAVING for aggregates), but ORDER BY can use aliases.</p>`,
 f:[["Why does WHERE salary = NULL return nothing?","Comparisons with NULL yield UNKNOWN, not TRUE; use IS NULL."],["Does the database really work in this order?","No, the order only says what the result must look like. The database usually filters before it joins, although the join comes first in the list, because then it has fewer rows to join. <code>EXPLAIN</code> shows the way that it has really chosen."]]}],
["db.joins","db.groupby"],{code:SQL0+R`q("SELECT name, salary FROM emp WHERE salary >= 90 ORDER BY salary DESC")
q("SELECT name FROM emp WHERE dept_id IS NULL")`});

DB("joins",1,"Joins",
`Two lists: one of students and their class number, one of class numbers and teachers. A join lines them up so you can see each student next to their teacher.`,
`<ul><li><b>INNER JOIN:</b> only rows that match in both tables.</li>
<li><b>LEFT JOIN:</b> every row from the left table, with NULLs where the right has no match (find “X without Y”: <code>WHERE right.id IS NULL</code>).</li>
<li><b>RIGHT / FULL OUTER JOIN:</b> keep unmatched rows from the right / both sides.</li>
<li><b>CROSS JOIN:</b> every combination.</li>
<li><b>Self join:</b> a table joined to itself (employee → manager).</li></ul>
<p>Engines execute joins with nested loops (with an index on the inner table), hash joins (build a hash table of the smaller side) or merge joins (both sides sorted).</p>`,
["INNER = matches only; LEFT = keep all left rows.","Anti-join: LEFT JOIN … WHERE right.key IS NULL.","Self join for hierarchies.","Index the join columns."],
[{q:"Find all employees with their manager's name, including employees without a manager.",a:`<p>A self LEFT JOIN: <code>SELECT e.name, m.name AS manager FROM emp e LEFT JOIN emp m ON e.manager_id = m.id</code>. Employees without a manager show NULL.</p>`,
 f:[["How do you find departments with no employees?","SELECT d.name FROM dept d LEFT JOIN emp e ON e.dept_id = d.id WHERE e.id IS NULL (or NOT EXISTS)."],["In the result, somebody has NULL as their manager. Is it certain that they have none?","No. The same NULL appears if <code>manager_id</code> points to a row that doesn't exist any more. So look at both: if <code>e.manager_id</code> is filled and <code>m.id</code> is NULL, the manager's row is missing. A foreign key prevents that: normally, the database then refuses to delete somebody who still leads others."]]}],
["db.sql","db.explain"],{code:SQL0+R`q("SELECT e.name, d.name AS dept FROM emp e JOIN dept d ON e.dept_id = d.id")
q("SELECT e.name, m.name AS manager FROM emp e LEFT JOIN emp m ON e.manager_id = m.id")
q("SELECT d.name FROM dept d LEFT JOIN emp e ON e.dept_id = d.id WHERE e.id IS NULL")`});

DB("groupby",1,"GROUP BY and aggregates",
`Sort all receipts into piles by shop, then for each pile write the total and the count.`,
`<p><code>GROUP BY</code> collapses rows with the same key into one, computing aggregates: COUNT, SUM, AVG, MIN, MAX. <code>HAVING</code> filters groups after aggregation (WHERE filters rows before). Every selected column must be grouped or aggregated. <code>COUNT(*)</code> counts rows; <code>COUNT(col)</code> skips NULLs; <code>COUNT(DISTINCT col)</code> counts unique values.</p>`,
["WHERE filters rows; HAVING filters groups.","COUNT(*) vs COUNT(col) differ on NULLs.","Non-aggregated selected columns must be in GROUP BY."],
[{q:"Find departments whose average salary is above 100.",a:`<p><code>SELECT dept_id, AVG(salary) FROM emp GROUP BY dept_id HAVING AVG(salary) > 100</code>. HAVING because the condition uses an aggregate.</p>`,
 f:[["How do you show the name of the department instead of its id?","Join the table of departments, and group by id and name: <code>GROUP BY d.id, d.name</code>. If you group only by the name, two departments that are both called Support become one group, and you get one average for both."]]}],
["db.window","db.sql"],{code:SQL0+R`q("SELECT dept_id, COUNT(*) AS n, AVG(salary) AS avg_sal FROM emp GROUP BY dept_id")
q("SELECT dept_id, AVG(salary) FROM emp GROUP BY dept_id HAVING AVG(salary) > 100")`});

DB("window",2,"Window functions",
`Like GROUP BY, but instead of squashing each group into one row, every row keeps its place and gets a note like “you're #2 in your department”.`,
`<p><code>func() OVER (PARTITION BY … ORDER BY …)</code> computes across related rows without collapsing them. <b>Ranking:</b> ROW_NUMBER (unique), RANK (gaps after ties), DENSE_RANK (no gaps). <b>Offsets:</b> LAG/LEAD (previous/next row). <b>Running totals:</b> SUM(x) OVER (ORDER BY date). Classic interview uses: top-N per group, second-highest salary, month-over-month change, running totals, de-duplication.</p>`,
["Top N per group → ROW_NUMBER/DENSE_RANK + filter in an outer query.","RANK leaves gaps; DENSE_RANK doesn't.","LAG/LEAD for change over time."],
[{q:"Find the highest-paid employee(s) in each department.",a:`<p><code>SELECT * FROM (SELECT name, dept_id, salary, DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) r FROM emp) WHERE r = 1</code>. DENSE_RANK keeps ties.</p>`,
 f:[["Second-highest salary overall?","DENSE_RANK() OVER (ORDER BY salary DESC) = 2, or SELECT MAX(salary) FROM emp WHERE salary < (SELECT MAX(salary) FROM emp)."],["ROW_NUMBER vs RANK vs DENSE_RANK on 100, 90, 90, 80?","ROW_NUMBER 1, 2, 3, 4; RANK 1, 2, 2, 4; DENSE_RANK 1, 2, 2, 3."]]}],
["db.groupby","db.cte"],{code:SQL0+R`q("""SELECT name, dept_id, salary,
  DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS r
  FROM emp WHERE dept_id IS NOT NULL""")
q("SELECT name, hired, SUM(salary) OVER (ORDER BY hired, name) AS running FROM emp")`});

DB("cte",2,"CTEs, subqueries and recursive queries",
`A CTE is writing a helper list on a sticky note first (“high earners”), then asking your real question using that list.`,
`<p>A <b>common table expression</b> (<code>WITH name AS (…)</code>) names a subquery, making complex queries readable step by step. <b>Correlated subqueries</b> run per outer row (often rewritable as joins). <b>EXISTS</b> checks presence efficiently. <b>Recursive CTEs</b> walk hierarchies (org charts, category trees) and generate series.</p>`,
["WITH makes multi-step queries readable.","EXISTS / NOT EXISTS handle NULLs better than IN / NOT IN.","Recursive CTE = anchor UNION ALL recursive step."],
[{q:"List everyone who reports (directly or indirectly) to Asha.",a:`<p>A recursive CTE: the anchor selects Asha's direct reports; the recursive part joins emp to the CTE on manager_id; UNION ALL accumulates until no new rows appear.</p>`,
 f:[["The table has a million people. What makes this query fast?","An index on <code>manager_id</code>. In each round, the database looks for the people whose manager was found in the round before. With the index, it goes straight to them. Without it, it may have to read the whole table once in every round."]]}],
["db.window","db.joins"],{code:SQL0+R`q("""WITH RECURSIVE reports(id, name, depth) AS (
  SELECT id, name, 1 FROM emp WHERE manager_id = 1
  UNION ALL
  SELECT e.id, e.name, r.depth + 1 FROM emp e JOIN reports r ON e.manager_id = r.id)
SELECT * FROM reports""")`});

DB("er",1,"Data modelling and ER diagrams",
`Before building a school database, draw boxes for Students, Classes and Teachers, and lines saying “a student takes many classes; a class has many students”.`,
`<p>Entities become tables, attributes become columns, relationships become foreign keys. <b>One-to-many:</b> the foreign key goes on the “many” side (emp.dept_id). <b>Many-to-many:</b> a junction table (enrolments(student_id, class_id)). <b>One-to-one:</b> a foreign key with a unique constraint, or the same table. Choose keys (surrogate ids vs natural keys), constraints, and indexes from the access patterns.</p>`,
["1:N → FK on the many side.","M:N → junction table.","Model from the questions you need to answer."],
[{q:"Design the tables for a simple e-commerce site.",a:`<p>users(id, email UNIQUE, …), products(id, name, price, stock), orders(id, user_id FK, status, created_at), order_items(order_id FK, product_id FK, quantity, unit_price) as the many-to-many between orders and products, payments(id, order_id FK, amount, status), addresses(id, user_id FK, …). Store unit_price on order_items because product prices change.</p>`,f:[["T-shirts come in five sizes and three colours, and each combination has its own stock. What changes?","The stock moves into a new table, <code>variants(id, product_id, size, colour, stock)</code>, with one row for each combination: 15 for one shirt. The order items point to the variant now, because that's what goes into the parcel. Name and price stay in products, so they are still written down once. If a variant can have a price of its own, the price moves too."]]}],
["db.normalization","hld.datamodel"]);

DB("normalization",2,"Normalisation (and when to denormalise)",
`Don't write a customer's address on every one of their 100 orders. Write it once and point to it, so a change happens in one place.`,
`<p>Normalisation removes redundancy to prevent update anomalies. <b>1NF:</b> atomic values, no repeating groups. <b>2NF:</b> no partial dependency on part of a composite key. <b>3NF:</b> no transitive dependencies (non-key columns depend only on the key). <b>BCNF:</b> every determinant is a candidate key. <b>Denormalise</b> deliberately for read performance (duplicated counters, precomputed joins, reporting tables), accepting extra write work.</p>`,
["Normalise for correctness (OLTP).","3NF: “the key, the whole key, and nothing but the key”.","Denormalise for heavy reads or analytics."],
[{q:"Explain 1NF, 2NF and 3NF with an example.",a:`<p>An orders table with “items: pen, book” violates 1NF (non-atomic); split into rows. With key (order_id, product_id), storing product_name depends only on product_id: a 2NF violation, so move it to products. Storing customer_city that depends on customer_id (not on the order) is a transitive dependency: a 3NF violation, so move it to customers.</p>`,f:[["Each order item has a quantity and a price. You also store <code>line_total</code>, one times the other. Does that break a normal form?","Yes, 3NF: it depends on quantity and price, and neither of them is part of the key. If somebody changes the quantity and forgets the total, the row contradicts itself. So let the query work it out. Or make it a generated column: then the database works it out, and nobody can change it by hand."]]}],
["db.er"]);

DB("indexes",2,"Indexes and B-trees",
`An index is the alphabetical index at the back of a book. Without it you read every page; with it you jump straight to the right one.`,
`<p>Most relational indexes are <b>B+ trees</b>: shallow, sorted, with leaves linked for range scans. Lookups, ranges and ORDER BY on indexed columns become O(log n). <b>Composite indexes</b> follow the leftmost-prefix rule: (a, b) helps queries on a or a+b, not b alone. A <b>covering index</b> contains all the needed columns (no table lookup). Costs: extra storage and slower writes (each index updated). Other types: hash, GIN (full text, JSON), GiST (geo), BRIN.</p>`,
["Index columns used in WHERE, JOIN, ORDER BY.","Composite index: leftmost prefix rule; put equality columns first.","Each index slows inserts and takes space.","Functions on a column (LOWER(email)) bypass a plain index."],
[{q:"How does a database index work, and what are its costs?",a:`<p>A B+ tree keeps keys sorted in a shallow balanced tree whose nodes match disk pages, so finding a key takes a few page reads instead of scanning the table; linked leaves make range queries fast. Costs: storage, slower inserts/updates/deletes (indexes must be maintained), and the planner may ignore indexes on low-selectivity columns.</p>`,
 f:[["Tonight you load ten million rows into a new table that needs five indexes. When do you create them?","After the loading. Otherwise every row also needs its spot in five sorted trees: 50 million single insertions, many of them in random places. Afterwards, the database sorts the keys of each index once and writes the tree in one go. That's quicker, above all when the trees don't fit into memory. Only the primary key, or another unique index, may come first: then each duplicate is refused at once."],["Clustered vs non-clustered index?","A clustered index defines the table's physical order (one per table; InnoDB's primary key); non-clustered indexes store keys with pointers to rows."]]},
 {q:"You have an index on (last_name, first_name). Which queries can use it?",a:`<p>WHERE last_name = ?; WHERE last_name = ? AND first_name = ?; ORDER BY last_name, first_name; and range scans on last_name. WHERE first_name = ? alone generally can't use it efficiently.</p>`,f:[]}],
["dsa.bst","db.explain"]);

DB("explain",3,"Query optimisation and EXPLAIN",
`EXPLAIN is asking the database “how are you planning to find this?” before it starts, so you can spot when it's about to read the whole library.`,
`<p>The optimiser picks a plan (scan type, join order, join algorithm) using table statistics. <code>EXPLAIN</code> (or <code>EXPLAIN ANALYZE</code> for actual timings) shows it. Red flags: sequential scans on large tables for selective filters, huge row-estimate errors, nested loops over big inputs, sorts spilling to disk. Fixes: add or adjust indexes, rewrite queries (avoid SELECT *, functions on indexed columns, OR chains), update statistics, paginate with keysets, and fix N+1 query patterns in application code.</p>`,
["Measure with EXPLAIN ANALYZE before changing.","Look for seq scans, bad estimates, spills.","N+1 queries from ORMs are a top real-world cause.","Keyset pagination beats big OFFSETs."],
[{q:"A query got slow in production. How do you investigate?",a:`<p>Reproduce it and run EXPLAIN ANALYZE to see the plan: full scans, wrong join order, misestimated rows. Check indexes on filter and join columns, whether statistics are stale, lock waits, and whether data volume changed. Then fix (an index, query rewrite, ANALYZE) and verify the plan and timings improved.</p>`,
 f:[["You run the same query by hand, and it's fast. Why can it still be slow in the app?","Perhaps the values are different: one customer has 10 orders, another has 2 million. Or the time goes elsewhere: the call waits for a lock, or for a free connection. So log the slow calls with their values, and test with exactly those."]]}],
["db.indexes"],{code:SQL0+R`q("EXPLAIN QUERY PLAN SELECT * FROM emp WHERE salary > 100")
db.execute("CREATE INDEX idx_salary ON emp(salary)")
q("EXPLAIN QUERY PLAN SELECT * FROM emp WHERE salary > 100")`});

DB("acid",2,"Transactions and ACID",
`Transferring money: take from one account, add to another. ACID makes sure it either fully happens or doesn't happen at all, even if the power goes out halfway.`,
`<p>A <b>transaction</b> groups operations into one unit (BEGIN … COMMIT / ROLLBACK). <b>Atomicity:</b> all or nothing. <b>Consistency:</b> constraints hold before and after. <b>Isolation:</b> concurrent transactions don't see each other's partial work (to a configurable level). <b>Durability:</b> once committed, it survives crashes, usually via a <b>write-ahead log</b> (WAL) flushed before commit.</p>`,
["Atomic, Consistent, Isolated, Durable.","WAL gives atomicity and durability.","Keep transactions short to reduce lock contention."],
[{q:"Explain ACID with a bank transfer.",a:`<p>Transfer 100 from A to B: atomicity means the debit and credit both commit or neither does; consistency means constraints (no negative balance) hold; isolation means no other transaction reads the half-finished transfer, with the money gone from A but not yet in B (how strict that is depends on the isolation level); durability means once the user sees “done”, the change survives a crash because it's in the write-ahead log.</p>`,
 f:[["While the transfer runs, a report reads account A, then account B. Can it still count the 100 twice?","Yes, because isolation has levels, and the default is often not the strictest one. In PostgreSQL, each query normally sees what was committed when that query began. So the report reads A, the transfer commits, and then the report reads B: the 100 are in both numbers. Read both in one query, or choose the stricter level REPEATABLE READ: then all the numbers come from the same moment."],["What does BASE mean?","Basically Available, Soft state, Eventually consistent: the trade-off many NoSQL systems make instead of ACID."]]}],
["db.isolation","db.mvcc"],{code:SQL0+R`try:
    with db:                                   # one transaction
        db.execute("UPDATE emp SET salary = salary - 10 WHERE id = 1")
        raise RuntimeError("crash halfway!")
except RuntimeError as e:
    print("rolled back:", e)
q("SELECT name, salary FROM emp WHERE id = 1")   # still 150`});

DB("isolation",3,"Isolation levels and anomalies",
`If two people edit the same shared spreadsheet at once, how much of each other's half-finished work should they see? Isolation levels are the rules.`,
`<table><tr><th>Level</th><th>Prevents</th><th>Still allows</th></tr>
<tr><td>Read uncommitted</td><td>-</td><td>Dirty reads</td></tr>
<tr><td>Read committed (Postgres default)</td><td>Dirty reads</td><td>Non-repeatable reads, phantoms, lost updates</td></tr>
<tr><td>Repeatable read (MySQL default; snapshot in PG)</td><td>+ non-repeatable reads</td><td>Write skew (phantoms in some engines; in MySQL also a lost update, if you read with a plain SELECT and then write)</td></tr>
<tr><td>Serializable</td><td>Everything</td><td>Throughput cost, retries</td></tr></table>
<p><b>Lost update:</b> two read-modify-writes overwrite each other; fix with <code>SELECT … FOR UPDATE</code>, atomic <code>UPDATE x = x + 1</code>, or optimistic versioning. <b>Write skew:</b> two transactions each check a condition and write different rows, breaking an invariant (two doctors both leave on-call).</p>`,
["Know dirty read, non-repeatable read, phantom, lost update, write skew.","Atomic updates or SELECT FOR UPDATE prevent lost updates.","Serializable is safest; be ready to retry."],
[{q:"Two requests increment a like counter at the same time and one increment is lost. Why, and how do you fix it?",a:`<p>Both read 10, both write 11: a lost update under read committed. Fix with an atomic statement (<code>UPDATE posts SET likes = likes + 1</code>), a row lock (<code>SELECT … FOR UPDATE</code>), or optimistic concurrency (a version column; update only if the version is unchanged, else retry).</p>`,
 f:[["How do you stop one user from liking a post twice?","With a second table, because a counter doesn't know who has liked: one row for each like, and a unique constraint on user and post. Only if this insert works, add 1 to the counter, in the same transaction. So a double click counts once, and the table and the counter always agree."]]}],
["db.acid","db.mvcc","lld.concurrency"]);

DB("mvcc",4,"MVCC",
`Instead of making readers wait while someone edits a page, the database keeps the old version of the page around, so readers see a consistent snapshot while the writer works on a new copy.`,
`<p><b>Multi-version concurrency control</b> stores several versions of rows tagged with transaction ids. Each transaction reads from a snapshot, so <b>readers don't block writers and writers don't block readers</b>. Writers still conflict with writers (locks or first-committer-wins). Old versions are cleaned up later (PostgreSQL VACUUM; InnoDB undo logs). It underlies snapshot isolation in PostgreSQL, MySQL InnoDB and Oracle.</p>`,
["Readers see a snapshot; no read locks.","Write-write conflicts still need handling.","Old versions need garbage collection (VACUUM)."],
[{q:"How does MVCC let reads and writes proceed concurrently?",a:`<p>An update creates a new row version instead of overwriting; each transaction sees only versions committed before its snapshot. Readers never wait for writers, and writers only conflict with other writers on the same row. Old versions are removed once no transaction can see them.</p>`,f:[["What's the cost of MVCC?","Storage bloat from old versions, cleanup work (VACUUM), and long-running transactions preventing cleanup."]]}],
["db.isolation"]);

DB("nosql",2,"NoSQL databases",
`Not every collection fits a spreadsheet. Some data is best as labelled lockers (key-value), some as folders of documents, some as giant time-ordered logs, some as a web of connections.`,
`<p><b>Key-value</b> (Redis, DynamoDB): get/put by key, extreme speed and scale. <b>Document</b> (MongoDB, Firestore): JSON documents with flexible schemas, queries within a document. <b>Wide-column</b> (Cassandra, ScyllaDB, Bigtable): partition key + clustering key, massive write throughput, tunable consistency. <b>Graph</b> (Neo4j): relationship traversals. <b>Time-series</b> (InfluxDB, TimescaleDB), <b>search</b> (Elasticsearch), <b>vector</b> (pgvector, Pinecone). Design around queries, since joins are limited.</p>`,
["Pick by access pattern.","Cassandra: one table per query, partition key decides the node.","Redis is also a cache, queue, rate limiter and leaderboard."],
[{q:"How would you model a user's activity timeline in Cassandra?",a:`<p>Table activity_by_user with partition key (user_id, month bucket) to bound partition size and clustering key activity_time DESC. “Latest 50 activities” usually reads one partition, and early in a month also the one before it. Duplicate data into other tables for other query patterns.</p>`,f:[["Why bucket by month?","Unbounded partitions grow huge and become hot; bucketing caps their size."]]}],
["hld.sqlnosql","db.lsm"]);

DB("lsm",4,"Storage engines: B-trees vs LSM trees",
`A B-tree edits the library's catalogue in place. An LSM tree jots new entries in a notebook, and every so often merges notebooks into a tidy sorted catalogue.`,
`<p><b>B-tree engines</b> (PostgreSQL, InnoDB) update pages in place: fast reads, random writes. <b>LSM trees</b> (RocksDB, Cassandra, LevelDB) append writes to a WAL and an in-memory memtable, flush sorted SSTables to disk, and merge them in the background (<b>compaction</b>). Writes are sequential and fast; reads may check several files, helped by <b>Bloom filters</b> and caches. Trade-offs: read, write and space amplification.</p>`,
["B-tree: read-optimised, in-place updates.","LSM: write-optimised, compaction in the background.","Bloom filters skip SSTables that can't contain a key."],
[{q:"Why do write-heavy databases use LSM trees?",a:R`<p>Because an LSM tree never overwrites anything on the disk, it only adds at the end. Disks, SSDs too, do that much faster than changing small pieces all over the place. In a B-tree, each row has its place, so writes with random keys hit pages everywhere.</p>
<p>In an LSM tree, a write is two quick steps: a line in the write-ahead log, in case of a crash, and an entry in a sorted table in memory (the memtable). When this table is full, it goes to disk in one piece, as a sorted file (an SSTable).</p>
<p>The bill comes later. A read looks in memory first, then in the files, from new to old. A Bloom filter per file can say "surely not in here", so most files are skipped. And in the background, files are merged and old values thrown out (compaction), which keeps the disk busy.</p>`,f:[["What is a Bloom filter?","A bit array with k hash functions that answers “definitely not present” or “maybe present”: no false negatives, tunable false positives, very little memory."]]}],
["hld.kvstore","db.indexes"]);

// ---------- Operating systems ----------
OS("intro",0,"What an operating system does",
`The operating system is the building manager of your computer: it decides which program gets the CPU, hands out memory, and controls who can touch the disk, the network and the screen.`,
`<p>The OS (Linux, Windows, macOS, Android) manages hardware for programs: <b>processes</b> and <b>scheduling</b> (sharing CPUs), <b>memory</b> (virtual memory, isolation), <b>files</b> (file systems), <b>devices</b> (drivers), <b>networking</b> and <b>security</b> (users, permissions). The <b>kernel</b> runs in privileged mode; programs run in user mode and ask the kernel for services through <b>system calls</b>.</p>`,
["Kernel vs user space.","Abstractions: process, virtual memory, file, socket.","Programs get services through system calls."],
[{q:"What happens, at a high level, when you run a program?",a:`<p>The shell calls fork() to create a process and exec() to load the program; the kernel sets up a new virtual address space, maps the code and libraries, creates the stack and heap, and schedules the process. The program runs in user mode, making system calls for I/O, until it exits and the parent collects its status.</p>`,f:[["The program file is 300 MB, but the program starts at once. Has all of it been read?","No, the kernel only notes where each part of the file belongs in memory, and reads a part when the program touches it for the first time. So the start is quick, and parts that you never use often stay on the disk. The second start is often quicker still, because much of the file is still in memory."]]}],
["os.process","os.syscalls"]);

OS("process",1,"Processes vs threads",
`A process is a separate kitchen with its own ingredients. Threads are several cooks in the same kitchen: they share ingredients (fast), but can bump into each other.`,
`<p>A <b>process</b> has its own address space, file descriptors and resources; processes are isolated, and communicate via IPC (pipes, sockets, shared memory). A <b>thread</b> is an execution path within a process: threads share memory and resources but have their own stack and registers. Threads are cheaper to create and switch, and share data easily, but need synchronisation. A <b>context switch</b> saves and restores CPU state; switching processes also switches the address space (more expensive).</p>`,
["Process = isolation; thread = shared memory.","Crash in a thread can kill the process.","Python: processes for CPU-bound work (GIL), threads/async for I/O."],
[{q:"What's the difference between a process and a thread?",a:`<p>A process is an independent program instance with its own virtual memory and resources; a thread is a unit of execution inside a process, sharing its memory and open files but with its own stack and registers. Threads are lighter and communicate through shared memory (needing locks); processes are isolated and communicate via IPC.</p>`,
 f:[["One thread closes a file while another one is still reading from it. What happens?","The other thread's next read fails, because open files belong to the process, not to the thread. In C it can be worse: if a new file is opened right away, it may get the same number, and the other thread reads on in the wrong file. So decide which thread owns the file, and only that one closes it."],["What's in a context switch?","Saving registers, program counter and stack pointer of the current thread, loading another's, and for processes switching page tables (flushing TLB entries), which is why switches cost microseconds."]]}],
["os.concurrency","pydeep.gil"]);

OS("concurrency",2,"Concurrency vs parallelism",
`Concurrency is one chef juggling several dishes by switching between them. Parallelism is several chefs each cooking a dish at the same moment.`,
`<p><b>Concurrency</b> is structuring a program to handle many tasks that overlap in time (interleaving), even on one core. <b>Parallelism</b> is executing multiple tasks simultaneously on multiple cores. I/O-bound work benefits from concurrency (threads, async event loops); CPU-bound work needs parallelism (multiple processes or cores). Hazards of shared state: race conditions, deadlocks, starvation.</p>`,
["Concurrency = dealing with many things; parallelism = doing many at once.","I/O-bound → async/threads; CPU-bound → processes.","Shared mutable state needs synchronisation."],
[{q:"Explain concurrency vs parallelism with an example.",a:`<p>A web server handling 10,000 connections with an async event loop on one core is concurrent: it switches between requests while they wait on I/O. Resizing 1,000 images on an 8-core machine with 8 processes is parallel. A system can be both.</p>`,f:[["Which would you use for a web scraper in Python, and why?","asyncio or threads: the work is I/O-bound (waiting on the network), so the GIL isn't a bottleneck and you can overlap thousands of requests."]]}],
["os.race","pydeep.async","pydeep.threads"]);

OS("race",2,"Race conditions, mutexes and critical sections",
`Two people withdraw from the same account at the same moment: both see 100, both take 80, and the bank loses money. A mutex makes them take turns.`,
`<p>A <b>race condition</b> occurs when the result depends on the timing of concurrent operations on shared data, typically <b>check-then-act</b> or <b>read-modify-write</b> (<code>count += 1</code> is three steps). A <b>critical section</b> is code that must not run concurrently; a <b>mutex</b> (lock) enforces that. Alternatives: atomic operations (compare-and-swap), immutable data, message passing (queues), thread confinement.</p>`,
["count += 1 is not atomic.","Protect check-then-act with one lock.","Keep critical sections small.","Prefer queues and immutability where possible."],
[{q:"What is a race condition? Give an example and a fix.",a:R`<p>A race condition is a bug in which the result depends on which thread comes first. Each thread is right on its own. It only goes wrong if another one comes in between two steps that belong together.</p>
<p>Say an account holds 100, and two threads each want to take 80. Both check <code>balance &gt;= 80</code>, both see enough money, and both subtract. Now the balance is −60. A simple counter has the same problem. Two threads each add 1 to it 100,000 times, and at the end it can be less than 200,000. Sometimes both read the same old number, and then one overwrites the other's step.</p>
<p>The fix is to turn these steps into one piece: a lock around the check and the change together. If the balance is in a database, the condition goes into the update itself: <code>UPDATE accounts SET balance = balance - 80 WHERE id = 7 AND balance &gt;= 80</code>. Then I check whether a row has changed.</p>`,
 f:[["Is it enough to put the lock around the line that subtracts?","No. Then both threads can still check first, one after the other, and both see enough money. After that they subtract in turn, safely, and the balance is negative all the same. The lock has to cover the check and the change together."]]}],
["os.semaphore","os.deadlock","lld.concurrency"]);

OS("semaphore",3,"Semaphores, condition variables and producer–consumer",
`A car park with a sign showing free spaces: cars enter while the number is above zero and wait when it hits zero. That counter is a semaphore.`,
`<p>A <b>semaphore</b> is a counter with atomic wait (decrement, block at 0) and signal (increment); it limits concurrent access to N resources (a connection pool). A binary semaphore acts like a lock. A <b>condition variable</b> lets threads wait until a condition holds (“queue not empty”), with notify. The classic <b>producer–consumer</b> uses a bounded buffer plus synchronisation; in Python, <code>queue.Queue</code> does it all for you.</p>`,
["Semaphore = counter of available resources.","Mutex = ownership; semaphore = signalling and counting.","Always wait on condition variables in a while loop."],
[{q:"Mutex vs semaphore?",a:`<p>A mutex provides mutual exclusion and is owned: only the thread that locked it should unlock it. A semaphore is a counter allowing up to N concurrent holders and can be signalled by any thread, useful for resource pools and signalling between threads.</p>`,f:[["A semaphore guards ten connections, and each request needs two of them. What can go wrong?","Ten requests can each take one, and then all of them wait for a second one that nobody gives back: a deadlock. So let a request take both in one step, under a lock. Or let in at most nine requests at a time: then one of them always gets its second."]]}],
["os.race","dsa.queue"]);

OS("deadlock",3,"Deadlocks",
`Two people in a narrow corridor, each refusing to step back until the other does. Nobody ever moves.`,
`<p>Four <b>Coffman conditions</b> must all hold: mutual exclusion, hold and wait, no preemption, circular wait. Prevent by breaking one: <b>acquire locks in a global order</b> (breaks circular wait, the most practical), acquire all at once, use timeouts/try-lock and back off, or avoid locks. Detect with wait-for graphs (databases detect and abort a victim). Related: <b>livelock</b> (busy but no progress), <b>starvation</b>.</p>`,
["Four conditions: mutual exclusion, hold-and-wait, no preemption, circular wait.","Consistent lock ordering is the standard fix.","Databases detect deadlocks and abort one transaction: retry it."],
[{q:"What causes a deadlock and how do you prevent it?",a:`<p>Threads each hold a resource and wait for one held by another, forming a cycle. All four Coffman conditions hold. Prevent it by imposing a global lock order (e.g. always lock the lower account id first in transfers), using timeouts with retry, or reducing lock scope so threads never hold multiple locks.</p>`,f:[["One single lock for all accounts would also prevent it. Why not do that?","It works: with only one lock, nobody can hold one and wait for another. But then only one transfer runs at a time, in the whole bank. If each takes 1 ms, that's at most 1,000 per second, and more processors don't help. For a small program, that's enough, and I'd begin with it. For many users, lock each account and keep to the order."]]}],
["os.race","db.isolation"]);

OS("scheduling",2,"CPU scheduling",
`A teacher deciding which student to help next: first come first served, shortest question first, or a few minutes each in turn.`,
`<p>The scheduler decides which ready thread runs on each core. Algorithms: FCFS, shortest job first, priority, <b>round robin</b> (time slices), multilevel feedback queues; Linux used CFS (fair share of CPU) and now EEVDF. Goals trade off throughput, latency (responsiveness), fairness, and avoiding starvation. Preemptive schedulers can interrupt a running thread when its time slice ends.</p>`,
["Round robin = time slices for fairness.","Preemption keeps systems responsive.","I/O-bound tasks get priority boosts for interactivity."],
[{q:"Why do operating systems use preemptive scheduling?",a:`<p>So no single process can monopolise the CPU: a timer interrupt lets the scheduler switch tasks, keeping interactive programs responsive and preventing a buggy infinite loop from freezing the system.</p>`,f:[]}],
["os.process"]);

OS("vm",3,"Virtual memory and paging",
`Each program gets its own pretend map of memory numbered from 0. The OS secretly translates those pretend addresses to real locations, and can even park unused pages on disk.`,
`<p>Each process sees a private <b>virtual address space</b>. The MMU translates virtual pages (typically 4 KB) to physical frames using <b>page tables</b>; the <b>TLB</b> caches translations. Benefits: isolation, more address space than RAM, sharing (libraries, copy-on-write after fork), lazy allocation. A <b>page fault</b> occurs when a page isn't in RAM; the OS loads it (from disk or swap). Too much swapping = <b>thrashing</b>.</p>`,
["Virtual → physical via page tables; TLB caches.","Isolation: processes can't read each other's memory.","Page faults are normal; thrashing is not.","Copy-on-write makes fork cheap."],
[{q:"What is virtual memory and why is it useful?",a:`<p>An abstraction where each process has its own address space mapped to physical memory by the OS and MMU. It isolates processes, allows using disk as overflow, enables sharing of code pages and copy-on-write, and simplifies programs (they always see the same memory layout).</p>`,f:[["What happens on a page fault?","The CPU traps to the kernel, which finds the page (in swap, a file, or allocates a zeroed page), loads it into a free frame (evicting another if needed), updates the page table and resumes the instruction."]]}],
["os.stackheap","hw.memory"]);

OS("stackheap",2,"Stack vs heap memory",
`The stack is a pile of sticky notes for the function you're in right now, thrown away when you finish. The heap is a storage room for things that need to live longer, which someone must eventually clean up.`,
`<p>The <b>stack</b> holds function call frames (local variables, return addresses): allocation is just moving a pointer, so it's very fast and freed automatically on return, but small (MBs). Deep recursion → stack overflow. The <b>heap</b> holds dynamically allocated data that outlives a call: flexible and large, but slower to allocate and must be freed (manually in C, by GC in Python/Java, by ownership in Rust). In Python, all objects live on the heap; the frames reference them.</p>`,
["Stack: fast, automatic, limited size, per thread.","Heap: flexible, large, managed by GC or programmer.","Stack overflow vs memory leak."],
[{q:"Why is stack allocation faster than heap allocation?",a:`<p>Stack allocation just bumps the stack pointer, and memory is freed by moving it back on return; it's also cache-hot. Heap allocation must find a free block (allocator bookkeeping), may need locking between threads, and freeing involves GC or explicit calls.</p>`,f:[]}],
["lang.memory","os.vm"]);

OS("syscalls",3,"System calls",
`A program can't open the safe (hardware) itself. It fills in a request slip (system call) and hands it to the guard (kernel), who does the job and returns the result.`,
`<p>System calls are the interface from user programs to the kernel: open/read/write/close (files), fork/exec/wait (processes), mmap (memory), socket/connect/accept (network), and epoll/kqueue (I/O readiness). A syscall switches to kernel mode (costly compared to a function call). Tools like <code>strace</code> show them. Language runtimes wrap them (Python's <code>open</code> → the <code>openat</code> syscall; asyncio → epoll).</p>`,
["Syscalls cross into kernel mode.","Batch I/O to reduce syscall overhead.","epoll/kqueue power event loops (asyncio, Node, Nginx)."],
[{q:"Your Python script prints a line a second. In the terminal, you see it at once. In a file, nothing appears for minutes, and after a crash, lines are missing. Why?",a:R`<p>Because the lines wait inside my program. <code>print</code> doesn't make a system call each time. It puts the text into a buffer, and only now and then does a <code>write</code> hand all of it to the kernel.</p>
<p>When that happens depends on where the output goes. In a terminal, somebody is watching, so it happens after every line. With a file or a pipe, only when the buffer is full. At 30 letters a second, even a small buffer of 8 KB takes more than four minutes to fill.</p>
<p>At a normal end, and even after an uncaught error, Python still empties the buffer. But <code>kill -9</code>, or the kernel when memory runs out, ends the program on the spot, and the buffer is gone with it.</p>
<p>The cure is <code>print(line, flush=True)</code> or <code>python -u</code>. The price is at least one system call per line. For one line a second, that's nothing. For a million, I'd keep the buffer.</p>`,f:[["Errors and normal lines go into the same file. The error stands above lines that were printed before it. How can that be?","Errors go out on a stream of their own, stderr, and Python empties that one after every line. The normal lines still wait in the buffer of stdout. So the file shows the order in which the lines were handed over, and not the order in which they were printed."],["The program runs in a container, still without this cure. You end it with <code>docker stop</code>, and the last lines are missing. Isn't that a normal end?","No. <code>docker stop</code> sends SIGTERM, and Python has no handler for it. So the program ends at once, or, as process 1 of the container, it ignores the signal and is killed after ten seconds. Either way, nobody empties the buffer. A handler that calls <code>sys.exit()</code> turns this into a normal end."]]}],
["os.intro","pydeep.async"]);

OS("fs",2,"File systems",
`A file system is the library's catalogue: it knows which shelves (disk blocks) hold each book (file) and keeps the folder tree in order.`,
`<p>Files are stored in blocks; metadata (size, permissions, block locations) lives in <b>inodes</b> (Unix); directories map names to inodes. <b>Journaling</b> (ext4, NTFS) logs metadata changes so crashes don't corrupt the structure. Copy-on-write file systems (btrfs, ZFS, APFS) enable snapshots. Writes go to the page cache first; <code>fsync</code> forces them to disk (critical for databases).</p>`,
["Inode = metadata; directory = name → inode.","Journaling protects consistency on crash.","Writes are buffered: fsync for durability."],
[{q:"What happens if the power fails right after a program calls write()?",a:`<p>write() usually just copies data into the OS page cache, so it may never reach disk. Programs that need durability call fsync (or open with O_SYNC) and check its result; journaling keeps the file system's own structure consistent.</p>`,f:[["Why doesn't <code>write()</code> go straight to the disk, if that's safer?","Because the program would then wait for the disk each time, and a thousand small writes would mean a thousand trips. In the cache, the kernel joins them into a few big ones and stores them a little later, on Linux usually within about half a minute. So a program calls <code>fsync</code> only where a loss would hurt, as many databases do at each commit."]]}],
["hw.storage","db.acid"]);

OS("linux",1,"Linux and the command line",
`Linux is the operating system behind most servers, phones (Android) and supercomputers. The command line is how engineers talk to it directly, quickly and scriptably.`,
`<p>Essentials: navigating (<code>ls, cd, pwd</code>), files (<code>cat, less, cp, mv, rm, mkdir, find</code>), text (<code>grep, sed, awk, sort, uniq, wc, head, tail -f</code>), pipes and redirection (<code>|, &gt;, &gt;&gt;, 2&gt;&amp;1</code>), processes (<code>ps, top/htop, kill, &amp;, jobs</code>), permissions (<code>chmod, chown</code>, rwx), networking (<code>curl, ss/netstat, ping, dig</code>), disk (<code>df -h, du -sh</code>), and services (<code>systemctl, journalctl</code>).</p>`,
["Pipes compose small tools.","tail -f + grep for live logs.","chmod 755 / 644 meanings.","Know how to find what's using CPU, memory, disk and ports."],
[{q:"A server is slow. Which commands do you run first?",a:`<p><code>uptime</code> (load), <code>top/htop</code> (CPU, memory, offending processes), <code>free -h</code> (memory/swap), <code>df -h</code> and <code>du</code> (disk full?), <code>iostat</code>/<code>vmstat</code> (I/O wait), <code>ss -tulpn</code> (connections/ports), and the application logs via <code>journalctl</code> or <code>tail -f</code>.</p>`,
 f:[["How do you find the 10 most frequent IPs in an access log?","awk '{print $1}' access.log | sort | uniq -c | sort -rn | head"]]}],
["swe.cli"]);

OS("boot",3,"How a computer boots",
`Pressing the power button starts a relay race: firmware wakes the hardware, hands over to a bootloader, which starts the kernel, which starts all the services.`,
`<p>Power on → firmware (UEFI/BIOS) runs self-tests and finds a boot device → bootloader (GRUB, systemd-boot) loads the kernel and initramfs → the kernel initialises drivers and mounts the root file system → it starts PID 1 (<b>systemd</b>) → systemd starts services in dependency order → login prompt or display manager.</p>`,
["Firmware → bootloader → kernel → init (systemd) → services.","initramfs provides drivers needed to mount root.","Secure Boot verifies signatures along the chain."],
[{q:"Describe the Linux boot process.",a:`<p>UEFI firmware initialises hardware and loads the bootloader from the EFI partition; the bootloader loads the kernel and initramfs into memory; the kernel decompresses, initialises CPU, memory and drivers, mounts the root file system (using initramfs modules), then runs /sbin/init (systemd), which brings up services according to unit dependencies.</p>`,f:[]}],
["os.intro"]);

// ---------- Networking ----------
NET("internet",0,"How the internet works",
`The internet is a worldwide postal system for tiny parcels of data. Every computer has an address, and routers pass parcels along, hop by hop, until they arrive.`,
`<p>Data is split into <b>packets</b> carrying source and destination <b>IP addresses</b>. Routers forward packets hop by hop across networks run by ISPs, which connect at exchange points and via undersea cables. <b>TCP</b> reassembles packets reliably and in order; <b>DNS</b> turns names into IP addresses; <b>HTTP</b> is the language of the web on top. It's a network of networks with no central control.</p>`,
["Packets + IP addresses + routers.","Layers: link → IP → TCP/UDP → application.","DNS maps names to addresses."],
[{q:"Explain how the internet works to a non-technical person.",a:`<p>When you load a website, your computer asks a directory service (DNS) for the site's address, then sends small numbered parcels of data to that address. Routers pass them hop by hop, like post offices, until they reach the server, which sends the page back in parcels that your computer reassembles in order.</p>`,f:[]}],
["net.url","net.osi"]);

NET("url",1,"What happens when you type a URL and press Enter",
`Like ordering from a restaurant you've never visited: look up the address, call to make sure they're open, speak securely, order, and get your meal brought out in courses.`,
`<ol><li>Browser parses the URL; checks its caches (HSTS, DNS, HTTP cache).</li>
<li><b>DNS</b> resolution: browser → OS → resolver → root → TLD → authoritative server → IP address.</li>
<li><b>TCP</b> connection (3-way handshake) to port 443 (or QUIC/UDP for HTTP/3).</li>
<li><b>TLS</b> handshake: certificate verification, key exchange.</li>
<li><b>HTTP request</b> (GET /, headers, cookies) → load balancer / CDN → web server → app → database.</li>
<li><b>Response</b>: status, headers, HTML.</li>
<li>Browser <b>renders</b>: parse HTML → DOM, CSS → CSSOM, run JS, fetch subresources, layout, paint, composite.</li></ol>`,
["DNS → TCP → TLS → HTTP → server → render.","Caches at every step.","Go as deep as the interviewer wants on any step."],
[{q:"What happens when you type google.com into a browser and press Enter?",a:R`<p>The browser needs an address, a safe connection and a page, and then it draws. At each step, it first checks what it has cached.</p>
<ul>
<li><b>Address:</b> it asks DNS for the IP address of google.com.</li>
<li><b>Connection:</b> it connects to port 443 over TCP (or QUIC) and does the TLS handshake. In it, the server proves with its certificate that it's really google.com.</li>
<li><b>Request:</b> it sends a GET with headers: which host it wants, the cookies, and which kinds of content it can read (<code>Accept</code>). A server nearby answers it or passes it on.</li>
<li><b>Page:</b> back come a status code, headers and HTML. (Here, the first answer is a redirect to www.google.com.) The browser builds the DOM and fetches the styles, scripts and pictures that the HTML names, where possible over the connection that's already open. Then it works out where everything goes (layout), and paints.</li>
</ul>`,
 f:[["How does the browser know the certificate is genuine?","It checks the certificate chain up to a trusted root CA in its store, the domain name, validity dates and revocation status, and that the server proves possession of the private key during the handshake."],["The page stays white for five seconds. How do you find the slow step?","The network tab in the browser's developer tools shows for each request how long DNS, the connection, TLS and the waiting took. A long wait before the first byte of the HTML usually points to the server. If the HTML comes quickly and the page is still white, a script or a style sheet is probably holding it up."]]}],
["net.dns","net.tls","web.dom"]);

NET("osi",1,"OSI and TCP/IP models",
`Sending a letter: you write it (application), put it in an envelope (transport), add the street address (network), and the van carries it on roads (link/physical). Each layer only cares about its own job.`,
`<table><tr><th>OSI</th><th>TCP/IP</th><th>Examples</th></tr>
<tr><td>7 Application, 6 Presentation, 5 Session</td><td>Application</td><td>HTTP, DNS, TLS, SSH</td></tr>
<tr><td>4 Transport</td><td>Transport</td><td>TCP, UDP (and QUIC, which runs on top of UDP)</td></tr>
<tr><td>3 Network</td><td>Internet</td><td>IP, ICMP, routers</td></tr>
<tr><td>2 Data link, 1 Physical</td><td>Link</td><td>Ethernet, Wi-Fi, switches, cables</td></tr></table>
<p>Each layer adds a header (encapsulation) on the way down and strips it on the way up. “L4 vs L7 load balancer” refers to these layers.</p>`,
["Know the 4-layer TCP/IP model well.","Encapsulation: each layer wraps the one above.","Switches = L2, routers = L3, L4/L7 load balancers."],
[{q:"What layers does an HTTP request pass through?",a:R`<p>All of them. On the way down, each layer puts its own header in front. On the way up, each one is taken off again:</p>
<ul><li><b>Application:</b> the browser writes the HTTP request, and TLS encrypts it.</li>
<li><b>Transport:</b> TCP (in HTTP/3: QUIC on top of UDP) cuts it into segments, with ports and with numbers for the order.</li>
<li><b>Network:</b> IP adds the addresses of sender and receiver.</li>
<li><b>Link:</b> Ethernet or Wi-Fi packs each packet into a frame for the next device, with its MAC address, and sends it as signals.</li></ul>
<p>Every router opens only the frame, reads the IP address and packs the packet into a new frame for the next hop. So the frame changes at each hop, but the packet stays nearly the same.</p>
<p>The server unpacks in the other order: frame, packet, segment. The port, 443, says which program gets the data, and there TLS decrypts the request.</p>`}],
["net.tcpudp","net.ip"]);

NET("ip",1,"IP addresses, subnets and ports",
`An IP address is a building's street address; a port is the apartment number inside, so the parcel reaches the right program.`,
`<p><b>IPv4</b>: 32 bits (e.g. 192.168.1.10); <b>IPv6</b>: 128 bits. <b>CIDR</b> notation (10.0.0.0/24) defines a subnet: /24 = 256 addresses. Private ranges (10.x, 172.16–31.x, 192.168.x) aren't routable on the internet (NAT). <b>Ports</b> (0–65535) identify services: 22 SSH, 53 DNS, 80 HTTP, 443 HTTPS, 5432 Postgres, 6379 Redis. A connection is identified by (src IP, src port, dst IP, dst port, protocol).</p>`,
["/24 = 256 addresses; /16 = 65,536.","Private IPs + NAT.","Common ports: 22, 53, 80, 443.","5-tuple identifies a connection."],
[{q:"How many usable hosts are in a /26 subnet?",a:`<p>32 − 26 = 6 host bits → 64 addresses, minus network and broadcast addresses = 62 usable (cloud providers often reserve a few more).</p>`,f:[]}],
["net.nat","net.routing"]);

NET("dns",1,"DNS",
`DNS is the internet's phone book: you look up a name (example.com) and get its number (IP address).`,
`<p>Resolution: stub resolver → recursive resolver (ISP, 1.1.1.1, 8.8.8.8) → root servers → TLD servers (.com) → authoritative servers for the domain. Answers are cached according to <b>TTL</b>. Record types: <b>A/AAAA</b> (IPv4/IPv6), <b>CNAME</b> (alias), <b>MX</b> (mail), <b>TXT</b> (verification, SPF), <b>NS</b>, <b>SRV</b>. DNS is also used for load balancing (multiple A records, geo-DNS) and failover.</p>`,
["Recursive resolver does the work; caches by TTL.","A, AAAA, CNAME, MX, TXT, NS.","Low TTLs before migrations.","DNS runs over UDP port 53 (TCP for large answers; DoH/DoT)."],
[{q:"How does DNS resolution work?",a:`<p>The OS asks a recursive resolver; if not cached, it asks a root server, which refers it to the .com TLD servers, which refer it to the domain's authoritative name servers, which return the A/AAAA record. The resolver caches the result for its TTL and returns it.</p>`,
 f:[["What happens to your website if your domain's name servers are down for an hour?","Fewer and fewer people find it, although the web server is fine: resolvers normally answer only until the TTL of their copy is over. With a TTL of 5 minutes, the site is soon gone for most people; with 24 hours, only about one copy in 24 runs out during that hour. That's why a domain has several name servers, ideally in different networks."]]}],
["net.url","hld.cdn"]);

NET("tcpudp",1,"TCP vs UDP",
`TCP is a registered letter: numbered, signed for, resent if lost, delivered in order. UDP is a postcard: fast and cheap, but it might get lost or arrive out of order.`,
`<p><b>TCP:</b> connection-oriented, reliable (acks, retransmission), ordered, flow control (receiver window) and congestion control (slow start, back-off). Used for web, APIs, databases, email. <b>UDP:</b> connectionless, no guarantees, low overhead and latency. Used for DNS, video calls, games, live audio and video, and as the base for <b>QUIC</b> (HTTP/3), which rebuilds reliability in user space without TCP's head-of-line blocking.</p>`,
["TCP: reliable, ordered, congestion control.","UDP: fast, no guarantees; app decides.","QUIC = reliable streams over UDP with built-in TLS."],
[{q:"Why would a video call use UDP instead of TCP?",a:`<p>Late data is useless in real time: TCP would stall to retransmit a lost packet (head-of-line blocking), freezing audio and video. Over UDP the app skips or conceals lost packets and keeps playing, adapting quality to the network.</p>`,
 f:[["What is TCP congestion control?","Algorithms (slow start, congestion avoidance, CUBIC, BBR) that adjust the sending rate based on packet loss or delay, to avoid overwhelming the network."]]}],
["net.handshake","net.http2"]);

NET("handshake",2,"TCP handshake and connection lifecycle",
`Before talking on a walkie-talkie: “Can you hear me?” – “Yes, can you hear me?” – “Yes.” Now the conversation can start.`,
`<p><b>3-way handshake:</b> SYN → SYN-ACK → ACK establishes sequence numbers on both sides (one round trip before data). <b>Teardown:</b> FIN/ACK from each side; the closer waits in TIME_WAIT. Implications: connection setup costs latency (so reuse connections via keep-alive and pools), and SYN floods attack the half-open state (mitigated by SYN cookies).</p>`,
["SYN, SYN-ACK, ACK = 1 RTT.","Reuse connections: keep-alive and pools.","TIME_WAIT absorbs delayed packets and can answer again if the last ACK was lost."],
[{q:"Why do applications use connection pools for databases and HTTP?",a:`<p>Each new connection costs a TCP handshake, often a TLS handshake, and server-side setup (authentication, memory). Reusing open connections removes that latency and load, and caps concurrent connections to protect the server.</p>`,f:[]}],
["net.tcpudp","net.tls"]);

NET("http",1,"HTTP: methods, status codes, headers",
`HTTP is the polite conversation between your browser and a server: “GET me this page, please.” – “200 OK, here it is.” or “404, never heard of it.”`,
`<p>Requests have a method, path, headers and optional body; responses have a status, headers and body. Methods: GET (read; <b>safe</b>, which means that it changes nothing on the server, and <b>idempotent</b>, which means that repeating it has no further effect), POST (create/actions), PUT (replace; idempotent), PATCH (partial update), DELETE (idempotent). Status: 2xx success (200, 201, 204), 3xx redirects (301, 302, 304), 4xx client errors (400, 401 unauthenticated, 403 forbidden, 404, 409 conflict, 429 rate limited), 5xx server errors (500, 502 bad gateway, 503 unavailable, 504 gateway timeout). Headers: Content-Type, Authorization, Cache-Control, ETag, Cookie, CORS headers.</p>`,
["Idempotent: GET, PUT, DELETE (not POST).","401 = who are you? 403 = I know you, but no.","502/504 usually mean an upstream problem.","HTTP is stateless: cookies/tokens add state."],
[{q:"What's the difference between PUT and POST, and why does idempotency matter?",a:`<p>PUT replaces a resource at a known URL, so repeating it leaves the same result (idempotent); POST typically creates a new resource or triggers an action, so repeating it may create duplicates. Idempotency matters because networks fail and clients retry: idempotent requests are safe to retry, and for POSTs you add idempotency keys.</p>`,
 f:[["What do 502 and 504 mean?","502: the proxy/gateway got an invalid response from the upstream server. 504: the upstream didn't respond in time."]]}],
["net.http2","web.rest"]);

NET("http2",3,"HTTP/1.1 vs HTTP/2 vs HTTP/3",
`HTTP/1.1 is a checkout lane where the next order starts only when the last one is finished; HTTP/2 lets many orders share a lane in interleaved pieces; HTTP/3 moves onto a new road (QUIC) so one dropped parcel doesn't block the rest.`,
`<p><b>HTTP/1.1:</b> text, one request at a time per connection (browsers open ~6 connections). <b>HTTP/2:</b> binary framing, <b>multiplexing</b> many streams over one TCP connection, header compression (HPACK), but TCP-level head-of-line blocking remains. <b>HTTP/3:</b> over <b>QUIC</b> (UDP): streams are independent at the transport level, faster handshakes (TLS 1.3 built in, 0-RTT resumption), and connection migration (Wi-Fi → mobile).</p>`,
["HTTP/2: multiplexing + header compression.","HTTP/3: QUIC over UDP, no TCP head-of-line blocking.","gRPC runs on HTTP/2."],
[{q:"What problem does HTTP/3 solve that HTTP/2 doesn't?",a:`<p>HTTP/2 multiplexes streams over one TCP connection, so a single lost packet stalls all streams until it's retransmitted (TCP head-of-line blocking). HTTP/3 uses QUIC over UDP, where each stream is independent, so loss only affects that stream; it also has faster connection setup and survives network changes.</p>`,f:[]}],
["net.http","net.tcpudp"]);

NET("tls",2,"TLS and HTTPS",
`HTTPS is passing notes in a locked box. Only you and the website have the key, and a trusted notary (the certificate authority) vouches that the box really belongs to the website.`,
`<p>TLS provides <b>encryption</b> (privacy), <b>integrity</b> (tamper detection) and <b>authentication</b> (the server proves its identity with a certificate signed by a trusted CA). TLS 1.3 handshake (1 RTT): client hello with key shares → server hello + certificate + finished; both derive symmetric session keys via ephemeral Diffie-Hellman (<b>forward secrecy</b>). Bulk data uses fast symmetric ciphers (AES-GCM, ChaCha20). mTLS adds client certificates (service-to-service).</p>`,
["Asymmetric crypto for the handshake; symmetric for data.","Certificates chain to trusted root CAs.","TLS 1.3: 1-RTT, forward secrecy.","mTLS for zero-trust service meshes."],
[{q:"How does HTTPS keep data secure?",a:`<p>The TLS handshake authenticates the server via its CA-signed certificate and uses ephemeral Diffie-Hellman to agree on session keys without sending them. Afterwards all data is encrypted and integrity-protected with symmetric keys, so eavesdroppers can't read or modify it, and forward secrecy protects past sessions even if the server's key leaks later.</p>`,
 f:[["Why not use asymmetric encryption for all the data?","It's orders of magnitude slower; it's used only to authenticate and agree on keys, then symmetric ciphers handle bulk data."]]}],
["sec.publickey","net.url"]);

NET("sockets",3,"Sockets",
`A socket is a phone handset for a program: one end plugs into the network, and the program talks and listens through it.`,
`<p>A socket is an OS endpoint for network communication. Server: <code>socket → bind → listen → accept</code> (one new socket per client). Client: <code>socket → connect</code>. Then <code>send/recv</code>. Servers handle many clients with threads, processes, or non-blocking sockets plus an event loop (epoll). WebSockets are an application protocol on top of a TCP socket.</p>`,
["Server: bind, listen, accept; client: connect.","Each accepted client = new socket.","Scale with event loops (epoll), not one thread per client."],
[{q:"Your client sends a small header, then a small body, and waits for the answer. On a fast local network, each request takes 40 ms. Where does the time go?",a:"<p>Into waiting, on both sides at once. Two good ideas get in each other's way.</p><p>My side doesn't like to send many small packets. The header goes out at once, but TCP holds back the body until the header is confirmed. That's Nagle's algorithm. The other side confirms late (delayed ACK), because it hopes to send the confirmation along with an answer. On Linux, it often waits about 40 ms. But the server can't answer yet, because it's still missing the body. So nothing happens until the 40 ms are over.</p><p>The best repair: I put header and body together and send them with one <code>sendall</code>. Or I switch off the first idea, with the option <code>TCP_NODELAY</code>. Then a request takes about as long as the way there and back, on a local network usually less than a millisecond.</p>",f:[["You've switched it off. Can you now call <code>send</code> as often as you like?","No. Now nearly every small <code>send</code> becomes a packet of its own, with at least 40 bytes of headers. 100 pieces of 10 bytes are then 5,000 bytes on the line, and in one packet only 1,040. So I still collect what belongs together, and send it at once."],["Why were these two ideas built in at all?","For programs that send every key press on its own: one byte of content, and 40 bytes of headers. The first idea collects such pieces, and the second one saves packets that contain nothing but a confirmation. Each is good on its own. Only a program that sends twice and then waits gets stuck between them."]]}],
["os.syscalls","hld.realtime"]);

NET("nat",3,"NAT",
`An office with one public phone number: the receptionist notes which extension made each outgoing call, so replies get routed back to the right desk.`,
`<p><b>Network address translation</b> lets many devices with private IPs share one public IP. The router rewrites source IP/port on outgoing packets and keeps a translation table to route replies back. Consequences: inbound connections to devices behind NAT are hard (peer-to-peer apps use STUN/TURN/ICE, which WebRTC uses), and cloud private subnets reach the internet via NAT gateways.</p>`,
["Many private IPs ↔ one public IP.","Translation table maps ports back.","P2P needs NAT traversal (STUN/TURN)."],
[{q:"Why can't someone on the internet directly connect to your laptop at home?",a:`<p>Your laptop has a private IP behind the router's NAT; unsolicited inbound packets have no matching translation entry, so the router doesn't know where to send them (and the firewall drops them) unless port forwarding or NAT traversal is set up.</p>`,f:[]}],
["net.ip","sec.firewall"]);

NET("routing",3,"Routing",
`Each router is a crossroads signpost: it doesn't know the whole route, only which road to send you down next to get closer to your destination.`,
`<p>Routers forward packets using <b>routing tables</b> (longest-prefix match on the destination IP). Inside networks, protocols like OSPF compute shortest paths; between networks (autonomous systems), <b>BGP</b> exchanges reachability and policies, the glue of the internet (BGP misconfigurations cause major outages). <code>traceroute</code> shows the hops.</p>`,
["Longest-prefix match.","BGP between networks, OSPF within.","traceroute shows the path."],
[{q:"What is BGP and why does it matter?",a:"<p>BGP, the Border Gateway Protocol, is how the networks of the internet tell each other which addresses they can reach. There are tens of thousands of such networks: internet providers, clouds, big companies. Each one is called an <b>autonomous system</b>.</p><p>From these announcements, each network chooses where it sends a packet next. The shortest way doesn't always win. A network decides by its own rules, and often prefers the way that costs it less money.</p><p>BGP matters because all of this is built on trust. A wrong or missing announcement can make big services unreachable worldwide. In 2008, Pakistan Telecom announced addresses of YouTube, and much of YouTube's traffic went there. In 2021, a faulty command cut Facebook's own backbone. Its DNS servers then withdrew their announcements, and nobody could find Facebook any more.</p>",f:[]}],
["net.ip"]);

NET("proxy",2,"Forward proxies, reverse proxies and gateways",
`A forward proxy is an assistant who makes calls on your behalf. A reverse proxy is a company receptionist who takes all incoming calls and routes them to the right employee.`,
`<p>A <b>forward proxy</b> sits in front of clients (corporate filtering, privacy, caching). A <b>reverse proxy</b> sits in front of servers (Nginx, Envoy, Cloudflare): TLS termination, load balancing, caching, compression, rate limiting, request routing. An <b>API gateway</b> is a reverse proxy with API concerns (auth, quotas, versioning). A <b>service mesh</b> puts a proxy (sidecar) beside every service for mTLS, retries and observability.</p>`,
["Forward = client side; reverse = server side.","Reverse proxies terminate TLS and balance load.","API gateway = reverse proxy + API features."],
[{q:"What's the difference between a forward proxy and a reverse proxy?",a:`<p>A forward proxy acts for clients, hiding them from servers (outbound filtering, caching). A reverse proxy acts for servers, hiding them from clients and providing load balancing, TLS termination, caching and security at the edge.</p>`,f:[]}],
["hld.lb","hld.microservices"]);

// ---------- Hardware ----------
HW("binary",0,"Binary, bits and bytes",
`Computers only understand on and off. With enough switches you can count anything: 0 = off, 1 = on, and each extra switch doubles how many numbers you can make.`,
`<p>A <b>bit</b> is 0 or 1; a <b>byte</b> is 8 bits (256 values). Binary place values are powers of 2 (1, 2, 4, 8…). <b>Hexadecimal</b> (base 16) writes a byte as two digits (0xFF = 255). Negative integers use <b>two's complement</b>. Text is encoded as numbers (ASCII; <b>UTF-8</b> uses 1–4 bytes per character). Floats use <b>IEEE 754</b> (why 0.1 + 0.2 ≠ 0.3). Units: KB/MB/GB (powers of 1000) vs KiB/MiB (powers of 1024).</p>`,
["Byte = 8 bits = 256 values.","Hex: 2 digits per byte.","UTF-8 is variable length.","Floats are approximations."],
[{q:"You cut names to 20 bytes, so that they fit into a field. Some of them now end in a question mark in a diamond. Why, and how do you cut them right?",a:R`<p>The cut went through the middle of a character. In UTF-8, a plain letter takes one byte, an é two, and most emojis four. If byte 20 is the first half of an é, the second half is gone. What's left of it isn't a character, so many programs show the diamond instead. Others stop with an error.</p>
<p>So I cut between two characters. The bytes show where that is: only a byte that continues a character begins with the bits 10. I look at the first byte that would be cut off. If it begins with 10, I move the cut one to the left and look again. That's three steps at most.</p>
<p>In Python, one line does the same: <code>name.encode()[:20].decode(errors="ignore")</code> drops the half character at the end.</p>
<p>One limit stays. What people see as one sign can be several characters, such as the emoji of a family. A cut between those gives no diamond, but another picture.</p>`,f:[["The field holds 20 bytes. How many characters fit for sure?",R`Five, because the longest ones take four bytes each. Of the common Chinese characters, six fit: they take three bytes each, and two bytes stay empty. Of plain English letters, 20 fit. So if the form promises "up to 20 characters", the field needs room for 80 bytes.`],["Now nobody cuts anything, but a long text from the network has a few diamonds in it. Where do they come from?","The text arrives in blocks, and a block can end in the middle of a character. If the program turns each block into text by itself, both halves are broken. So it has to keep the unfinished bytes and put them in front of the next block. Many languages have a ready-made decoder that does this."]]}],
["dsa.bits","py.vars"],{code:R`print(bin(10), hex(255), int("1010", 2))
print(0.1 + 0.2, 0.1 + 0.2 == 0.3)
import math; print(math.isclose(0.1 + 0.2, 0.3))
print("é".encode("utf-8"), len("é".encode("utf-8")), "bytes")`});

HW("logic",1,"Logic gates",
`Logic gates are tiny decision makers: AND says yes only if both inputs are yes, OR says yes if either is, NOT flips the answer. Billions of them together make a computer.`,
`<p>Gates (AND, OR, NOT, NAND, NOR, XOR) are built from transistors. NAND alone can build every other gate. Combining gates creates <b>adders</b> (XOR for the sum bit, AND for the carry), multiplexers, and with feedback, <b>latches and flip-flops</b> that store bits, the basis of registers and memory. A CPU's ALU is a large network of these circuits.</p>`,
["Truth tables for AND, OR, XOR, NOT.","NAND is universal.","Half adder = XOR + AND.","Flip-flops store state."],
[{q:"How does a computer add two numbers at the hardware level?",a:`<p>A full adder per bit computes sum = a XOR b XOR carry_in and carry_out = (a AND b) OR (carry_in AND (a XOR b)). Chaining 64 of them (with faster carry-lookahead logic) adds 64-bit numbers in the ALU.</p>`,f:[]}],
["hw.transistor","hw.cpu"]);

HW("transistor",1,"Transistors and chips",
`A transistor is a microscopic switch controlled by electricity. A modern chip packs tens of billions of them onto something the size of a fingernail.`,
`<p>In a MOSFET transistor, the voltage on the gate decides if current can flow between source and drain: an electrically controlled switch. An nMOS transistor conducts when its gate is high, a pMOS transistor when it is low, and CMOS pairs the two to build gates with low power. Moore's law (transistor counts doubling ~every 2 years) has slowed; progress now comes from 3D transistors (FinFET, gate-all-around), chiplets, advanced packaging and specialised accelerators.</p>`,
["Transistor = voltage-controlled switch.","CMOS gates use little power when idle.","Scaling now via 3D designs, chiplets, specialisation."],
[{q:"Why has CPU clock speed stopped increasing much since the mid-2000s?",a:`<p>Power density and heat: higher frequencies need higher voltage, and power grows roughly with voltage² × frequency (the end of Dennard scaling). The industry shifted to more cores, wider execution, caches and specialised accelerators instead.</p>`,f:[]}],
["hw.chips","hw.logic"]);

HW("chips",2,"How chips are made",
`Making a chip is like printing an incredibly detailed city map, layer by layer, with light, onto a silicon disc, then cutting the disc into hundreds of tiny cities.`,
`<p>Purified silicon becomes wafers; <b>photolithography</b> (today EUV light from ASML machines) projects circuit patterns onto photoresist, a film that light changes, so that parts of it can be washed off; etching, deposition and doping build transistors and a dozen or more metal wiring layers; wafers are tested, diced and packaged. Leading foundries: TSMC, Samsung, Intel. Designers (Apple, Nvidia, AMD) are often “fabless”. This supply chain is strategically critical worldwide.</p>`,
["Lithography defines features; EUV for the smallest nodes.","Foundry vs fabless model.","Yield (working chips per wafer) drives cost."],
[{q:"What does “fabless” mean, and why is TSMC important?",a:`<p>Fabless companies design chips but outsource manufacturing to foundries. TSMC manufactures most of the world's leading-edge chips (for Apple, Nvidia, AMD and others), making it central to the tech supply chain.</p>`,f:[]}],
["hw.transistor"]);

HW("cpu",1,"How a CPU works",
`A CPU is a super-fast kitchen worker following a recipe card: fetch the next instruction, understand it, do it, write down the result, repeat, billions of times a second.`,
`<p>The <b>fetch–decode–execute</b> cycle: the program counter points to the next instruction; the control unit decodes it; the ALU performs arithmetic or logic on <b>registers</b>; results go to registers or memory. Modern CPUs add multiple cores, deep pipelines, out-of-order and superscalar execution, branch prediction, SIMD vector units and several cache levels. Clock speed (GHz) × instructions per cycle × cores ≈ throughput.</p>`,
["Fetch, decode, execute, write back.","Registers are the fastest storage.","Performance = clock × IPC × cores (and memory behaviour)."],
[{q:"What are registers, cache and RAM, and how do they differ?",a:`<p>Registers are tiny storage inside the CPU core, accessed in a cycle. Caches (L1/L2/L3) are small, fast on-chip memories holding recently used data (1–40 ns). RAM is large main memory (~100 ns). Each level is bigger and slower; programs are fast when their data fits in the faster levels.</p>`,f:[]}],
["hw.cache","hw.pipeline","hw.isa"]);

HW("cache",2,"CPU caches and locality",
`Your desk (cache) is tiny but instant; the bookshelf (RAM) is bigger but you have to get up; the library (disk) is huge and far away. Keep what you use often on the desk.`,
`<p>Caches store recently used memory in <b>cache lines</b> (64 bytes). <b>Temporal locality:</b> recently used data is likely reused. <b>Spatial locality:</b> nearby data is likely used next, so sequential array access is fast and pointer chasing (linked lists, trees) is slow. Multi-core caches are kept consistent with coherence protocols (MESI); <b>false sharing</b> (two threads writing different variables on the same line) hurts performance.</p>`,
["Cache line = 64 bytes.","Sequential access beats random access by a lot.","Arrays are cache-friendly; linked lists aren't.","Watch false sharing in multithreaded code."],
[{q:"Why can iterating a 2-D array row by row be much faster than column by column?",a:`<p>In row-major layout (C, NumPy default), each row is contiguous, so row-wise iteration uses every byte of each cache line fetched; column-wise access jumps a whole row each step, causing a cache miss nearly every access.</p>`,f:[]}],
["hw.memory","dsa.arrays"]);

HW("memory",2,"Memory: RAM and the memory hierarchy",
`RAM is the computer's workbench: everything being worked on right now sits there. It's fast but forgets everything when the power goes off.`,
`<p><b>DRAM</b> stores bits as charge in capacitors that must be refreshed; it's volatile. <b>SRAM</b> (caches) is faster but bigger per bit. The hierarchy: registers → L1 → L2 → L3 → DRAM → SSD → HDD → network/cloud storage, each bigger and slower than the one before: a few times slower between caches, hundreds of times from DRAM to an SSD. Memory bandwidth and latency often limit performance more than CPU speed; GPUs use high-bandwidth memory (HBM) for AI.</p>`,
["Volatile vs persistent storage.","Each level is bigger and slower; the big jump is from memory to disk.","Bandwidth often limits AI and data workloads."],
[{q:"A customer had 100 points. Suddenly it's 65,636, and no log shows a change. What do you suspect?",a:R`<p>A single wrong bit. The two numbers differ by exactly 65,536, and that's 2<sup>16</sup>. So one bit went from 0 to 1, and no other changed.</p>
<p>First I'd still look for a bug, because bugs are far more common. Perhaps some code keeps yes/no flags in the upper bits of the same number, and set one by mistake.</p>
<p>If the code is clean, I suspect the memory. DRAM keeps each bit as a tiny charge, and a weak cell or a stray particle can change it. That's why most servers have ECC memory. It stores a few extra bits with each small piece of data. With them, it repairs one wrong bit and at least notices two.</p>
<p>So I'd check which machine it was, and if it has ECC. One wrong bit in years is bad luck. If the same machine shows more of them, a memory module is probably failing, and I'd take the machine out.</p>`,f:[["How do you get the right number back?","I don't just take off 65,536, because I don't know what else is wrong. Each change of the points should be a row of its own, so I add these rows up again. If that gives 100, I correct the total and write down why. Then a job compares the total with the rows for all the other customers too."],["Where else can a bit go wrong, and who notices it there?","On the network and on the drive. Both store or send extra bits to check the data, so most errors are noticed, and some are even repaired. In memory without ECC, nobody checks. So for important files, I work out a checksum right at the source and compare it at the very end. Then it doesn't matter where on the way something went wrong."]]}],
["hw.cache","hw.storage","llm.inference"]);

HW("storage",2,"Storage: SSDs and HDDs",
`A hard disk is a record player with a needle that must move to the right spot; an SSD is a wall of tiny electronic boxes you can open instantly.`,
`<p><b>HDDs:</b> spinning platters and moving heads: cheap per TB, slow random access (~10 ms for each seek and rotation), decent sequential speed. <b>SSDs:</b> NAND flash: no moving parts, ~100 µs random reads, very high throughput over NVMe. Flash wears out with writes and erases in large blocks (a controller handles wear levelling and garbage collection). Databases are designed around these characteristics (sequential logs, LSM trees, page sizes).</p>`,
["HDD: seeks dominate; SSD: fast random access.","NVMe SSDs: GB/s throughput.","Sequential writes are friendlier to both."],
[{q:"Why do databases care so much about sequential vs random I/O?",a:`<p>Random I/O is far slower than sequential, especially on HDDs (seeks), and even SSDs perform better with larger sequential writes. That's why databases use write-ahead logs (sequential appends), LSM trees and page caching.</p>`,f:[]}],
["os.fs","db.lsm"]);

HW("gpu",2,"GPUs",
`A CPU is a few brilliant professors solving hard problems one at a time. A GPU is thousands of students each doing simple sums at once, perfect when you have millions of identical sums.`,
`<p>GPUs have thousands of simple cores, working in groups (often 32) that run the same instruction over many data elements (SIMT), plus very high memory bandwidth. Designed for graphics (each pixel processed independently), they now dominate <b>AI</b> (matrix multiplications), scientific computing and video encoding. Programmed via CUDA (Nvidia), ROCm (AMD), Metal, or higher-level frameworks (PyTorch). Tensor cores accelerate low-precision matrix maths.</p>`,
["Massive parallelism for data-parallel work.","AI = matrix multiplies → GPUs.","Memory bandwidth and interconnects (NVLink) matter."],
[{q:"Why are GPUs better than CPUs for training neural networks?",a:`<p>Training is dominated by large matrix multiplications where the same operation applies to huge arrays independently. GPUs run thousands of these operations in parallel with specialised tensor cores and high-bandwidth memory, giving orders of magnitude more throughput than a CPU's few powerful cores.</p>`,f:[]}],
["gfx.cuda","hw.ai","gfx.pipeline"]);

HW("ai",3,"AI accelerators: TPUs, NPUs and friends",
`Instead of a general toolbox, AI chips are a single giant tool shaped exactly for the one job neural networks need: multiplying huge grids of numbers.`,
`<p>Specialised chips trade flexibility for efficiency on neural network maths: Google <b>TPUs</b> (systolic arrays for matrix multiplication), <b>NPUs</b> in phones and laptops (on-device AI), AWS Trainium/Inferentia, and Nvidia's data-centre GPUs with tensor cores. Key ideas: low-precision arithmetic (BF16, FP8, INT4), huge on-chip memory and bandwidth (HBM), and fast chip-to-chip interconnects for training giant models across thousands of chips.</p>`,
["Systolic arrays for matrix multiply.","Low precision = more throughput per watt.","Interconnect bandwidth limits distributed training."],
[{q:"Why do AI chips use lower-precision numbers like FP8 or INT4?",a:`<p>Neural networks tolerate reduced precision, and smaller numbers mean more operations per chip area and watt, less memory traffic and more model in memory, so inference and training are faster and cheaper with little accuracy loss.</p>`,f:[]}],
["hw.gpu","llm.inference"]);

HW("isa",3,"Instruction sets: x86, ARM, RISC-V",
`An instruction set is the vocabulary a CPU understands. x86 and ARM are two big languages; RISC-V is a new, open one anyone can use for free.`,
`<p>The <b>ISA</b> defines the instructions, registers and memory model software compiles to. <b>x86-64</b> (Intel, AMD): CISC heritage, dominant in PCs and servers. <b>ARM</b>: RISC, power-efficient, dominant in phones and now laptops (Apple Silicon) and cloud servers (Graviton). <b>RISC-V</b>: open-standard RISC, growing in embedded and custom chips. Compilers translate the same code to each; binaries aren't portable across ISAs.</p>`,
["RISC = simple, uniform instructions; CISC = complex instructions.","ARM chips often do more work per watt, mostly because of how they are built, not because of the instruction set.","RISC-V is open and royalty-free."],
[{q:"Why did Apple move Macs from x86 to ARM?",a:`<p>Better performance per watt (longer battery, less heat), control over chip design (integrating CPU, GPU, neural engine and unified memory) and a shared architecture with iPhones and iPads.</p>`,f:[]}],
["hw.cpu","lang.compiler"]);

HW("pipeline",3,"Pipelining and branch prediction",
`An assembly line: while one car gets painted, the next gets wheels. A CPU overlaps instructions the same way, and guesses which way “if” statements will go so the line never stops.`,
`<p>CPUs split instructions into stages (fetch, decode, execute, memory, write-back) and overlap them. <b>Hazards</b> (data dependencies, branches) stall the pipeline. <b>Branch predictors</b> guess the direction of branches; a misprediction flushes the pipeline (~15–20 cycles). Out-of-order execution and speculative execution keep units busy (and led to Spectre/Meltdown vulnerabilities). Predictable branches (sorted data) can make code much faster.</p>`,
["Pipelining overlaps instruction stages.","Mispredicted branches cost ~15–20 cycles.","Speculative execution → Spectre-class bugs."],
[{q:"Why can processing a sorted array be faster than an unsorted one, for the same loop?",a:`<p>A loop with a branch like <code>if x > 128</code> is highly predictable on sorted data (all false then all true), so the branch predictor is nearly always right; on random data it mispredicts ~50% of the time, flushing the pipeline each time.</p>`,f:[]}],
["hw.cpu"]);

HW("embedded",2,"Embedded systems and microcontrollers",
`The small, single-purpose computers hidden inside washing machines, cars, watches and sensors.`,
`<p>Microcontrollers (Arduino/AVR, ESP32, STM32, Raspberry Pi Pico) combine a CPU, a little RAM and flash, and I/O pins (GPIO, ADC, PWM, I2C, SPI, UART) on one chip. They run bare-metal code or a real-time OS (FreeRTOS, Zephyr) with tight timing and power constraints. MicroPython brings Python to them. IoT devices add connectivity (Wi-Fi, BLE, LoRa) and need secure updates.</p>`,
["Microcontroller = CPU + memory + I/O on one chip.","Real-time constraints: deadlines matter.","Interrupts, timers, low-power modes.","Raspberry Pi (Linux) vs microcontroller (no OS)."],
[{q:"What's the difference between a Raspberry Pi and an Arduino?",a:`<p>A Raspberry Pi is a full single-board computer running Linux, good for complex software and networking. An Arduino is a microcontroller running a single program with no OS, giving precise, low-power, real-time control of hardware pins.</p>`,f:[]}],
["hw.cpu"]);

HW("8bit",3,"Build a computer from scratch (8-bit)",
`Building a tiny computer from basic chips on a breadboard is the best way to see that there's no magic: it's just gates, clocks and wires.`,
`<p>Projects like Ben Eater's breadboard computer or the Nand2Tetris course build a CPU from logic gates: clock, registers, ALU, RAM, program counter, instruction decoder (microcode), output. Then an assembler, a VM, a compiler and an OS. This connects hardware to software intuitively and makes concepts like registers, buses and instruction cycles concrete.</p>`,
["Clock + registers + ALU + memory + control = CPU.","Microcode maps instructions to control signals.","Nand2Tetris: from NAND gates to Tetris."],
[{q:"What are the minimal components of a CPU?",a:`<p>A clock, a program counter, an instruction register and decoder (control logic), general-purpose registers, an ALU, a bus connecting them, and memory for code and data.</p>`,f:[]}],
["hw.cpu","hw.logic"]);

HW("quantum",4,"Quantum computing (what it is and isn't)",
`A normal bit is a coin lying heads or tails. A qubit is a spinning coin. Quantum computers choreograph many spinning coins so the wrong answers cancel out and the right one shows up more often.`,
`<p>Qubits use <b>superposition</b> and <b>entanglement</b>; algorithms use <b>interference</b> to amplify correct answers. Quantum computers aren't faster at everything: known big speedups are for specific problems: factoring (Shor's algorithm, which threatens RSA, hence <b>post-quantum cryptography</b>), unstructured search (Grover, quadratic), and simulating molecules and materials. Today's devices are noisy with limited qubits; error correction is the main challenge.</p>`,
["Not a general speed-up.","Shor's threatens RSA/ECC → post-quantum crypto migration.","Noise and error correction are the bottleneck."],
[{q:"Will quantum computers make normal computers obsolete?",a:`<p>No. They offer speedups only for specific problem classes (factoring, certain simulations, some optimisation) and need classical computers to control them. Practical impact today is mainly in research and in driving the move to post-quantum cryptography.</p>`,f:[]}],
["sec.publickey"]);
}
