// More for the database lessons: deeper notes, runnable SQL examples (SQLite via Python),
// more questions and follow-ups, and new lessons on keys/constraints and classic SQL interview problems.
{
const SETUP = R`import sqlite3
db = sqlite3.connect(":memory:")
def q(sql, *args):
    cur = db.execute(sql, args)
    rows = cur.fetchall()
    if cur.description:
        print(" | ".join(d[0] for d in cur.description))
        for r in rows: print(" | ".join(str(x) for x in r))
    print()
    return rows
`;

MORE({id:"db.intro",
deep:`<p><b>What a database gives you that files don't:</b> a query language (find, filter, join, aggregate without writing loops), concurrency control (many users at once without corrupting data), transactions (all-or-nothing changes), durability (data survives crashes via write-ahead logs), indexes (fast lookups), constraints (rules the data must obey), access control and backups. <b>Kinds:</b> relational (PostgreSQL, MySQL, SQLite, SQL Server), key-value, document, wide-column, graph, time-series, search, vector and analytical (columnar) databases.</p>`,
ex:[{t:"Your first database, in memory",code:SETUP + R`db.execute("CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT NOT NULL, year INTEGER, price REAL)")
db.executemany("INSERT INTO books (title, year, price) VALUES (?, ?, ?)",
               [("Clean Code", 2008, 30.5), ("SICP", 1985, 45.0), ("DDIA", 2017, 40.0)])
q("SELECT title, year FROM books WHERE year > 2000 ORDER BY year")
q("SELECT COUNT(*) AS n, ROUND(AVG(price), 2) AS avg_price FROM books")`,run:true}],
q:[{q:"What's the difference between OLTP and OLAP databases?",a:`<p>OLTP (online transaction processing) handles many small reads and writes of individual records with low latency: orders, users, payments (PostgreSQL, MySQL). OLAP (online analytical processing) runs large scans and aggregations over huge datasets for reporting: columnar warehouses like BigQuery, Snowflake, ClickHouse. Data usually flows from OLTP systems into OLAP via ETL or streaming.</p>`,
 f:[["Why are analytical databases columnar?","Queries read a few columns over many rows; storing each column contiguously reads only those columns and compresses very well."]]},
 {q:"Why might you use SQLite in production?",a:`<p>It's an embedded, serverless database in a single file: perfect for mobile apps, desktop apps, browsers, edge devices, tests and small websites with modest write concurrency. It's extremely reliable and fast for local access. It's not designed for many concurrent writers over a network.</p>`,
 f:[["What's its main concurrency limit?","One writer at a time (WAL mode allows readers concurrently with the writer)."]]}],
fx:{0:[["When are plain files fine?","Append-only logs, configuration, static assets and data processed in batch by one program."]]}});

MORE({id:"db.sql",
deep:`<p><b>Logical order of a SELECT:</b> FROM/JOIN → WHERE → GROUP BY → HAVING → SELECT (expressions, window functions) → DISTINCT → ORDER BY → LIMIT/OFFSET. That's why you can't use a SELECT alias in WHERE (it doesn't exist yet) but can in ORDER BY. <b>NULL</b> means unknown: comparisons with NULL yield unknown (so <code>WHERE x = NULL</code> matches nothing; use <code>IS NULL</code>), aggregates ignore NULLs except <code>COUNT(*)</code>, and <code>COALESCE(x, default)</code> substitutes a value.</p>`,
ex:[{t:"NULL traps and CASE expressions",code:SETUP + R`db.execute("CREATE TABLE emp (name TEXT, dept TEXT, salary INT, bonus INT)")
db.executemany("INSERT INTO emp VALUES (?,?,?,?)", [("Ann","eng",120,10), ("Bo","eng",100,None),
               ("Cy","ops",90,5), ("Di",None,80,None)])
q("SELECT COUNT(*) AS all_rows, COUNT(bonus) AS with_bonus, AVG(bonus) AS avg_bonus FROM emp")
q("SELECT name FROM emp WHERE dept = NULL")          # matches nothing!
q("SELECT name FROM emp WHERE dept IS NULL")
q("""SELECT name, salary + COALESCE(bonus, 0) AS total,
            CASE WHEN salary >= 100 THEN 'senior' ELSE 'junior' END AS band
     FROM emp ORDER BY total DESC""")
q("SELECT name FROM emp WHERE dept NOT IN ('ops') ")   # Di (NULL dept) silently excluded`,run:true}],
q:[{q:"Why does WHERE dept NOT IN ('ops', NULL) return no rows?",a:`<p><code>x NOT IN (a, NULL)</code> means x ≠ a AND x ≠ NULL. The comparison with NULL is unknown, so the whole condition is never true. Avoid NULLs in NOT IN lists (or use NOT EXISTS, which handles them sensibly).</p>`,
 f:[["Does the same trap apply to a subquery?","Yes: NOT IN (SELECT col ...) returns nothing if the subquery yields any NULL; NOT EXISTS is the safe choice."]]},
 {q:"What's the difference between DELETE, TRUNCATE and DROP?",a:`<p>DELETE removes rows matching a condition, row by row, firing triggers and logging each (can be rolled back). TRUNCATE removes all rows quickly by deallocating storage (minimal logging; in some databases not transactional). DROP removes the table itself, with its structure and indexes.</p>`,
 f:[["Which can you undo inside a transaction in PostgreSQL?","All three, since PostgreSQL DDL is transactional; in MySQL, TRUNCATE and DROP cause implicit commits."]]}]});

MORE({id:"db.joins",
deep:`<p><b>Join types:</b> INNER (matching rows only), LEFT (all left rows, NULLs where no match), RIGHT, FULL OUTER (all rows from both), CROSS (every combination), SELF (a table joined to itself, e.g. employee → manager). <b>Anti-join</b> ("rows in A with no match in B"): LEFT JOIN … WHERE b.id IS NULL, or NOT EXISTS. <b>Semi-join</b> ("rows in A with at least one match"): EXISTS, which avoids duplicating A's rows. <b>Watch for</b> row multiplication: joining one-to-many twice (orders × items × payments) inflates sums.</p>`,
ex:[{t:"Anti-joins, semi-joins and the row-multiplication trap",code:SETUP + R`db.executescript("""
CREATE TABLE customers(id INT, name TEXT);
CREATE TABLE orders(id INT, customer_id INT, total INT);
CREATE TABLE payments(order_id INT, amount INT);
INSERT INTO customers VALUES (1,'Ana'),(2,'Ben'),(3,'Cy');
INSERT INTO orders VALUES (10,1,100),(11,1,50),(12,2,70);
INSERT INTO payments VALUES (10,60),(10,40),(11,50),(12,70);
""")
q("SELECT c.name FROM customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL")  # never ordered
q("SELECT name FROM customers c WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)")
q("""SELECT c.name, SUM(o.total) AS wrong_total FROM customers c
     JOIN orders o ON o.customer_id = c.id JOIN payments p ON p.order_id = o.id GROUP BY c.name""")
q("""SELECT c.name, SUM(o.total) AS right_total FROM customers c
     JOIN orders o ON o.customer_id = c.id GROUP BY c.name""")`,run:true}],
q:[{q:"Find customers who bought product A but never product B.",a:`<p>Semi-join plus anti-join: customers WHERE EXISTS (an order line for A) AND NOT EXISTS (an order line for B). Or group by customer with conditional counts: HAVING SUM(product = 'A') &gt; 0 AND SUM(product = 'B') = 0.</p>`,
 f:[["Which version scales better?","Both can be efficient with indexes on (customer_id, product); the GROUP BY version scans once, the EXISTS version can stop early per customer."]]},
 {q:"How does a database execute a join internally?",a:`<p>Three main algorithms: nested loop (for each outer row, look up matches, ideally via an index on the inner table; best when the outer side is small), hash join (build a hash table on the smaller input, probe with the larger; good for large unsorted equi-joins), and merge join (both inputs sorted on the key, walk them together). The optimiser picks based on statistics.</p>`,
 f:[["Why does a missing index on a foreign key hurt joins?","The nested loop must scan the inner table for every outer row, turning O(n log m) into O(n·m)."]]}],
fx:{0:[["Next to it, you also want to see the manager's manager. What do you add?","One more LEFT JOIN: a third copy of the table, joined to the manager's <code>manager_id</code>. It has to be a LEFT JOIN again. With an INNER JOIN, the CEO and everybody who works directly for the CEO would vanish, because there's nobody two levels above them. Each further level needs another join. If you don't know how many levels there are, take a recursive query."]]}});

MORE({id:"db.groupby",
deep:`<p>Every column in SELECT must be either in GROUP BY or inside an aggregate. WHERE filters rows before grouping; HAVING filters groups after aggregation. <b>Conditional aggregation</b> (<code>SUM(CASE WHEN … THEN 1 ELSE 0 END)</code>) pivots data into columns in one pass. <code>COUNT(DISTINCT x)</code> counts unique values. Grouping by an expression (date of a timestamp) builds time series.</p>`,
ex:[{t:"Conditional aggregation and HAVING",code:SETUP + R`db.executescript("""
CREATE TABLE orders(id INT, customer TEXT, status TEXT, amount INT, day TEXT);
INSERT INTO orders VALUES (1,'ana','paid',100,'2026-01-01'),(2,'ana','refunded',40,'2026-01-01'),
 (3,'ben','paid',70,'2026-01-02'),(4,'ana','paid',30,'2026-01-02'),(5,'cy','failed',90,'2026-01-02'),
 (6,'ben','paid',20,'2026-01-03');
""")
q("""SELECT day,
       COUNT(*) AS orders,
       SUM(CASE WHEN status = 'paid' THEN amount ELSE 0 END) AS revenue,
       SUM(status = 'refunded') AS refunds,
       COUNT(DISTINCT customer) AS customers
     FROM orders GROUP BY day ORDER BY day""")
q("""SELECT customer, SUM(amount) AS paid FROM orders WHERE status = 'paid'
     GROUP BY customer HAVING SUM(amount) >= 90 ORDER BY paid DESC""")`,run:true}],
q:[{q:"Find duplicate emails in a users table.",a:`<p><code>SELECT email, COUNT(*) FROM users GROUP BY email HAVING COUNT(*) &gt; 1</code>. To delete duplicates keeping the lowest id: delete rows whose id isn't the MIN(id) per email (or use ROW_NUMBER() over a partition by email and delete rows numbered above 1).</p>`,
 f:[["How do you stop duplicates happening again?","Add a unique constraint (on lower(email) if case shouldn't matter)."]]},
 {q:"What's the difference between COUNT(*), COUNT(col) and COUNT(DISTINCT col)?",a:`<p>COUNT(*) counts rows; COUNT(col) counts rows where col isn't NULL; COUNT(DISTINCT col) counts unique non-NULL values.</p>`,
 f:[["How do you count distinct pairs?","COUNT(DISTINCT a || '|' || b) in some databases, or SELECT COUNT(*) FROM (SELECT DISTINCT a, b FROM t)."]]}]});

MORE({id:"db.window",
deep:`<p>Window functions compute across related rows without collapsing them: <code>func() OVER (PARTITION BY … ORDER BY … ROWS/RANGE frame)</code>. Ranking: ROW_NUMBER (unique), RANK (gaps after ties), DENSE_RANK (no gaps). Offsets: LAG/LEAD (previous/next row's value). Running totals: SUM() OVER (ORDER BY …). Moving averages: AVG() OVER (ORDER BY … ROWS BETWEEN 6 PRECEDING AND CURRENT ROW). Window results can't be filtered in WHERE directly; wrap in a CTE or subquery.</p>`,
ex:[{t:"Running totals, LAG for day-over-day change, and a 3-day moving average",code:SETUP + R`db.executescript("""
CREATE TABLE sales(day TEXT, amount INT);
INSERT INTO sales VALUES ('d1',100),('d2',120),('d3',90),('d4',150),('d5',130);
""")
q("""SELECT day, amount,
       SUM(amount) OVER (ORDER BY day) AS running_total,
       amount - LAG(amount) OVER (ORDER BY day) AS change,
       ROUND(AVG(amount) OVER (ORDER BY day ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 1) AS avg3
     FROM sales""")
db.executescript("CREATE TABLE scores(name TEXT, score INT); INSERT INTO scores VALUES ('a',90),('b',85),('c',90),('d',80);")
q("""SELECT name, score, ROW_NUMBER() OVER w AS row_number, RANK() OVER w AS rank, DENSE_RANK() OVER w AS dense
     FROM scores WINDOW w AS (ORDER BY score DESC)""")`,run:true}],
q:[{q:"Find the second-highest salary in each department.",a:`<p>Use DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC) in a CTE and select rows where the rank = 2. DENSE_RANK handles ties so two people sharing the top salary don't push the "second-highest" value out.</p>`,
 f:[["What if a department has only one distinct salary?","It returns no row for that department; if you need NULL instead, LEFT JOIN the departments to the result."]]},
 {q:"Compute each user's session count, where a new session starts after 30 minutes of inactivity.",a:`<p>Use LAG(ts) OVER (PARTITION BY user_id ORDER BY ts) to get the previous event time; flag a new session when the gap is &gt; 30 minutes (or previous is NULL); then SUM(flag) OVER (PARTITION BY user_id ORDER BY ts) assigns session numbers; finally count distinct session numbers per user. This "gaps and islands" pattern recurs often.</p>`,
 f:[["The question only asks for the number of sessions. Which of these steps can you leave out?","The running sum. Every session begins with exactly one flag, so the number of flags is the number of sessions: group by user and take <code>SUM(flag)</code>. You need the running sum when every event has to know its session, for example to work out how long each one lasted."]]}]});

MORE({id:"db.cte",
deep:`<p><b>CTEs</b> (<code>WITH name AS (…)</code>) name intermediate results to make queries readable; some databases materialise them, others inline them. <b>Recursive CTEs</b> have an anchor part and a recursive part joined with UNION ALL, perfect for hierarchies (org charts, categories, bill of materials) and graph walks with a depth limit. <b>Correlated subqueries</b> run per outer row (EXISTS, scalar lookups); uncorrelated ones run once.</p>`,
ex:[{t:"A recursive CTE: generate a calendar and walk a category tree",code:SETUP + R`q("""WITH RECURSIVE days(d) AS (
       SELECT date('2026-01-01')
       UNION ALL SELECT date(d, '+1 day') FROM days WHERE d < '2026-01-05')
     SELECT d FROM days""")
db.executescript("""
CREATE TABLE cats(id INT, name TEXT, parent INT);
INSERT INTO cats VALUES (1,'Electronics',NULL),(2,'Computers',1),(3,'Laptops',2),(4,'Phones',1),(5,'Gaming laptops',3);
""")
q("""WITH RECURSIVE tree(id, path, depth) AS (
       SELECT id, name, 0 FROM cats WHERE parent IS NULL
       UNION ALL
       SELECT c.id, tree.path || ' > ' || c.name, depth + 1 FROM cats c JOIN tree ON c.parent = tree.id)
     SELECT depth, path FROM tree ORDER BY path""")`,run:true}],
q:[{q:"Fill missing dates with zero in a daily revenue report.",a:R`<p>I make a list of all days and join the revenue to it. So a day without an order still has its row:</p>
<pre><code>WITH RECURSIVE days(day) AS (
  SELECT '2026-03-01'
  UNION ALL
  SELECT date(day, '+1 day') FROM days
  WHERE day &lt; '2026-03-31'
), sums AS (
  SELECT date(created_at) AS day, SUM(amount) AS revenue
  FROM orders
  GROUP BY date(created_at)
)
SELECT days.day, COALESCE(sums.revenue, 0) AS revenue
FROM days LEFT JOIN sums ON sums.day = days.day
ORDER BY days.day</code></pre>
<p>That's SQLite. In PostgreSQL, <code>generate_series</code> makes the days without recursion.</p>
<p>One trap: a condition on the orders, such as "only from France", belongs in <code>sums</code>. If I join the orders directly and write it into a WHERE at the end, the empty days are gone again, because their country is NULL.</p>`,f:[["Why does a plain GROUP BY miss those days?","It only produces groups for days that have rows."]]},
 {q:"When would you use a subquery instead of a join?",a:`<p>EXISTS/NOT EXISTS subqueries express "has / has no match" without duplicating rows; scalar subqueries fetch one value per row (e.g. latest order date); a derived-table subquery pre-aggregates before joining, avoiding row multiplication. Modern optimisers often transform between forms, so choose for clarity.</p>`,
 f:[["What's a correlated subquery's performance risk?","It may run once per outer row; with an index on the correlation column it's usually fine, without one it's O(n·m)."]]}],
fx:{0:[["The list should show only people who still work here (<code>active = 1</code>). Where do you put this condition?","Into the last SELECT, after the search. If you put it into the recursive part, the search stops at everybody who has left. Then the people below them are missing too, although they still work here. So first walk down the whole tree, and then filter. Inside, the condition is right only if you want to cut off the whole branch."]]}});

MORE({id:"db.er",
deep:`<p><b>From requirements to tables:</b> identify entities (nouns) and their attributes; relationships and cardinalities (one-to-one, one-to-many: foreign key on the "many" side; many-to-many: a junction table with two foreign keys plus attributes of the relationship, like quantity or role); choose primary keys (surrogate IDs usually); add constraints (NOT NULL, UNIQUE, CHECK, FOREIGN KEY); and index foreign keys and frequent filters.</p>`,
ex:[{t:"An e-commerce schema with constraints, tested",code:SETUP + R`db.execute("PRAGMA foreign_keys = ON")
db.executescript("""
CREATE TABLE users(id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE);
CREATE TABLE products(id INTEGER PRIMARY KEY, name TEXT NOT NULL, price_cents INT NOT NULL CHECK (price_cents >= 0));
CREATE TABLE orders(id INTEGER PRIMARY KEY, user_id INT NOT NULL REFERENCES users(id),
                    status TEXT NOT NULL CHECK (status IN ('cart','paid','shipped')), created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE order_items(order_id INT REFERENCES orders(id), product_id INT REFERENCES products(id),
                         qty INT NOT NULL CHECK (qty > 0), unit_price_cents INT NOT NULL,
                         PRIMARY KEY (order_id, product_id));
CREATE INDEX idx_orders_user ON orders(user_id);
INSERT INTO users(email) VALUES ('ana@x.com');
INSERT INTO products(name, price_cents) VALUES ('Pen', 150), ('Book', 1299);
INSERT INTO orders(user_id, status) VALUES (1, 'paid');
INSERT INTO order_items VALUES (1, 1, 3, 150), (1, 2, 1, 1299);
""")
q("SELECT o.id, SUM(qty * unit_price_cents) / 100.0 AS total FROM orders o JOIN order_items i ON i.order_id = o.id GROUP BY o.id")
for bad in ["INSERT INTO users(email) VALUES ('ana@x.com')", "INSERT INTO orders(user_id, status) VALUES (99, 'paid')",
            "INSERT INTO order_items VALUES (1, 1, 0, 150)"]:
    try: db.execute(bad)
    except sqlite3.IntegrityError as e: print("rejected:", e)`,run:true}],
q:[{q:"Why store unit_price on order_items instead of reading the product's price?",a:`<p>Prices change. The order must record what the customer actually paid at the time; reading the current product price would rewrite history and break invoices, refunds and reporting.</p>`,
 f:[["What other data should be snapshotted like this?","Shipping address, tax rate and product name at purchase time."]]},
 {q:"How do you model a user who can have many roles in many organisations?",a:`<p>A memberships junction table (user_id, org_id, role) with a unique constraint on (user_id, org_id, role) or (user_id, org_id) if one role per org. Foreign keys to users and orgs, and an index on org_id for "who is in this org" queries.</p>`,
 f:[["How would you add permissions per role?","A roles table and a role_permissions junction table, or a fixed set of permissions in code mapped from role names."]]}],
fx:{0:[["Which indexes would you add?","Foreign keys (orders.user_id, order_items.product_id), plus columns used for frequent filters such as orders(status, created_at)."]]}});

MORE({id:"db.normalization",
deep:`<p><b>Normal forms in practice:</b> 1NF: atomic values, no repeating groups (no "phone1, phone2" columns or comma lists). 2NF: no column depends on only part of a composite key. 3NF: no column depends on another non-key column (zip → city). BCNF tightens 3NF. The goal is that each fact is stored once, so updates can't create inconsistencies (update, insert and delete anomalies). Denormalise deliberately for read performance, with a plan to keep copies in sync.</p>`,
ex:[{t:"An update anomaly, then the normalised fix",code:SETUP + R`db.executescript("""
CREATE TABLE enrol_bad(student TEXT, course TEXT, teacher TEXT, teacher_email TEXT);
INSERT INTO enrol_bad VALUES ('ana','db','Lee','lee@uni'),('ben','db','Lee','lee@uni'),('cy','os','Kim','kim@uni');
UPDATE enrol_bad SET teacher_email = 'lee@new' WHERE student = 'ana';   -- forgot the other rows
""")
q("SELECT DISTINCT teacher, teacher_email FROM enrol_bad WHERE teacher = 'Lee'")   # two emails for one teacher!
db.executescript("""
CREATE TABLE teachers(name TEXT PRIMARY KEY, email TEXT);
CREATE TABLE courses(name TEXT PRIMARY KEY, teacher TEXT REFERENCES teachers(name));
CREATE TABLE enrolments(student TEXT, course TEXT REFERENCES courses(name), PRIMARY KEY(student, course));
INSERT INTO teachers VALUES ('Lee','lee@uni'),('Kim','kim@uni');
INSERT INTO courses VALUES ('db','Lee'),('os','Kim');
INSERT INTO enrolments VALUES ('ana','db'),('ben','db'),('cy','os');
UPDATE teachers SET email = 'lee@new' WHERE name = 'Lee';                -- one place to change
""")
q("""SELECT e.student, c.name AS course, t.email FROM enrolments e
     JOIN courses c ON c.name = e.course JOIN teachers t ON t.name = c.teacher""")`,run:true}],
q:[{q:"Is storing a JSON column a violation of 1NF?",a:`<p>Strictly, a JSON document isn't atomic. In practice, a JSON column is fine for data you read and write as a whole and don't query or join on heavily (user preferences, flexible attributes). If you filter, aggregate or enforce constraints on inner fields, model them as columns or tables (or use generated columns and indexes on JSON paths).</p>`,
 f:[["How does PostgreSQL help with JSON?","jsonb with GIN indexes supports efficient containment and key queries."]]}],
fx:{0:[["What's an insert anomaly in your example?","You can't store a new product before somebody orders it: its name only stands in order rows, and a row there needs an order_id."]]}});

MORE({id:"db.indexes",
deep:`<p><b>B-tree index</b>: a balanced tree of sorted keys pointing to rows; supports equality, ranges, sorting and prefix matching. <b>Composite indexes</b> follow the leftmost-prefix rule: (a, b, c) helps filters on a, a+b, a+b+c, and a=? ORDER BY b. Put equality columns first, then the range/sort column. A <b>covering index</b> includes all columns a query needs, avoiding table lookups (index-only scan). Other types: hash, GIN (full text, arrays, JSON), GiST (geo), BRIN (huge naturally ordered tables), partial indexes (<code>WHERE deleted_at IS NULL</code>). <b>Costs:</b> slower writes, more storage, and planner choices.</p>`,
ex:[{t:"Watch the query plan change when an index is added",code:SETUP + R`import random, time
random.seed(1)
db.execute("CREATE TABLE events(id INTEGER PRIMARY KEY, user_id INT, kind TEXT, ts INT)")
db.executemany("INSERT INTO events(user_id, kind, ts) VALUES (?,?,?)",
               [(random.randrange(10_000), random.choice("abc"), i) for i in range(200_000)])
sql = "SELECT COUNT(*) FROM events WHERE user_id = 42 AND ts > 100000"
def timed():
    t = time.perf_counter(); db.execute(sql).fetchall(); return f"{(time.perf_counter() - t) * 1000:.1f} ms"
q("EXPLAIN QUERY PLAN " + sql); print("without index:", timed(), "\n")
db.execute("CREATE INDEX idx_user_ts ON events(user_id, ts)")
q("EXPLAIN QUERY PLAN " + sql); print("with (user_id, ts) index:", timed())`,run:true}],
q:[{q:"Why might the database ignore your index?",a:`<p>The query isn't selective (it matches a large fraction of rows, so a sequential scan is cheaper), the predicate wraps the column in a function or cast (<code>WHERE lower(email) = …</code> without an expression index), types mismatch, the column order doesn't fit the leftmost-prefix rule, statistics are stale, or a leading wildcard is used (<code>LIKE '%abc'</code>).</p>`,
 f:[["How do you index a case-insensitive email lookup?","An expression index on lower(email), and query with lower(email) = lower(?)."]]}],
fx:{1:[["Does it also help with ORDER BY last_name DESC, first_name ASC?","Only halfway. The database can read the index backwards, but then both columns run from Z to A. So it still has to sort the first names within each last name, and some databases sort everything again. With DESC for both columns, there's nothing left to sort. If you need the mixed order often, give it an index of its own: (last_name DESC, first_name ASC)."]]}});

MORE({id:"db.explain",
deep:`<p><b>Reading a plan:</b> look for sequential scans on large tables in selective queries, row estimates far from actual rows (stale statistics → ANALYZE), nested loops over large inputs without an index, sorts spilling to disk, and functions on indexed columns. <b>Common fixes:</b> add or reorder an index, rewrite OR conditions as UNION, avoid SELECT *, paginate with keyset (WHERE id &gt; last) instead of large OFFSETs, batch N+1 queries, and pre-aggregate.</p>`,
ex:[{t:"The N+1 query problem and its fix",code:SETUP + R`import time
db.executescript("CREATE TABLE authors(id INTEGER PRIMARY KEY, name TEXT); CREATE TABLE posts(id INTEGER PRIMARY KEY, author_id INT, title TEXT);")
db.executemany("INSERT INTO authors(name) VALUES (?)", [(f"author{i}",) for i in range(2000)])
db.executemany("INSERT INTO posts(author_id, title) VALUES (?,?)", [(i % 2000 + 1, f"post{i}") for i in range(4000)])
calls = 0
def run(sql, *a):
    global calls; calls += 1; return db.execute(sql, a).fetchall()

t = time.perf_counter(); calls = 0
posts = run("SELECT id, author_id, title FROM posts")
out = [(p[2], run("SELECT name FROM authors WHERE id = ?", p[1])[0][0]) for p in posts]   # one query per post
print(f"N+1: {calls} queries, {(time.perf_counter() - t) * 1000:.0f} ms")

t = time.perf_counter(); calls = 0
out2 = run("SELECT p.title, a.name FROM posts p JOIN authors a ON a.id = p.author_id")
print(f"join: {calls} query, {(time.perf_counter() - t) * 1000:.0f} ms, same rows: {sorted(out) == sorted(out2)}")`,run:true}],
q:[{q:"Why is OFFSET 100000 LIMIT 20 slow, and what's the alternative?",a:`<p>The database must produce and discard the first 100,000 rows. Keyset (seek) pagination uses the last seen sort key: <code>WHERE (created_at, id) &lt; (?, ?) ORDER BY created_at DESC, id DESC LIMIT 20</code>, which jumps straight there via an index.</p>`,
 f:[["What's the trade-off of keyset pagination?","You can't jump to an arbitrary page number; it suits infinite scroll and 'next page' navigation."]]}],
fx:{0:[["What tools help find slow queries in production?","Slow query logs, pg_stat_statements (PostgreSQL) or performance_schema (MySQL), and APM traces showing per-query time."]]}});

MORE({id:"db.acid",
deep:`<p><b>Atomicity</b> via undo/redo logs (all changes or none), <b>consistency</b> as constraints and invariants holding after each transaction, <b>isolation</b> via locks or MVCC (concurrent transactions don't interfere beyond the chosen level), <b>durability</b> via a write-ahead log flushed (fsync) before acknowledging commit. Keep transactions short; never wait on user input or slow network calls inside one.</p>`,
ex:[{t:"A transfer that fails halfway rolls back completely",code:SETUP + R`db.executescript("CREATE TABLE acct(name TEXT PRIMARY KEY, bal INT CHECK (bal >= 0)); INSERT INTO acct VALUES ('ana',100),('ben',20);")
def transfer(src, dst, amt):
    try:
        with db:                                   # BEGIN ... COMMIT, or ROLLBACK on exception
            db.execute("UPDATE acct SET bal = bal + ? WHERE name = ?", (amt, dst))   # credit first
            db.execute("UPDATE acct SET bal = bal - ? WHERE name = ?", (amt, src))   # may violate CHECK
        return "committed"
    except sqlite3.IntegrityError as e:
        return f"rolled back ({e})"
print(transfer("ana", "ben", 30)); q("SELECT * FROM acct")
print(transfer("ben", "ana", 500)); q("SELECT * FROM acct")      # ana's credit was undone too`,run:true}],
q:[{q:"What is a savepoint?",a:`<p>A named point inside a transaction you can roll back to without aborting the whole transaction: <code>SAVEPOINT s1; …; ROLLBACK TO s1;</code>. Useful for optional sub-steps or retrying part of a batch.</p>`,
 f:[["How do ORMs use savepoints?","Nested transaction blocks (Django atomic inside atomic) are implemented with savepoints."]]}],
fx:{0:[["At the same moment, somebody transfers money from B to A. What can go wrong?","The two can block each other. The first has locked A and waits for B, the second has locked B and waits for A. That's a deadlock. Most databases notice it and stop one of the two with an error, so your program has to start that one again. It can't happen if every transfer takes the account with the smaller number first, whatever the direction."]]}});

MORE({id:"db.isolation",
deep:`<p><b>Anomalies:</b> dirty read (seeing uncommitted data), non-repeatable read (a row changes between two reads), phantom (new rows appear in a repeated range query), lost update (two read-modify-write cycles overwrite each other), write skew (two transactions read overlapping data and write different rows, together violating a rule, e.g. both on-call doctors go off duty). <b>Levels:</b> Read Uncommitted, Read Committed (default in PostgreSQL), Repeatable Read / Snapshot (default in MySQL InnoDB), Serializable. <b>Fixes for lost updates:</b> atomic updates (<code>SET n = n + 1</code>), SELECT … FOR UPDATE, optimistic version checks, or Serializable.</p>`,
ex:[{t:"Lost update vs atomic update vs optimistic locking",code:SETUP + R`db.executescript("CREATE TABLE post(id INT PRIMARY KEY, likes INT, version INT); INSERT INTO post VALUES (1, 0, 0);")
# Two requests interleave: both read 0, both write 1.
a = db.execute("SELECT likes FROM post WHERE id=1").fetchone()[0]
b = db.execute("SELECT likes FROM post WHERE id=1").fetchone()[0]
db.execute("UPDATE post SET likes=? WHERE id=1", (a + 1,)); db.execute("UPDATE post SET likes=? WHERE id=1", (b + 1,))
q("SELECT likes AS after_lost_update FROM post")
db.execute("UPDATE post SET likes = likes + 1 WHERE id=1"); db.execute("UPDATE post SET likes = likes + 1 WHERE id=1")
q("SELECT likes AS after_atomic_updates FROM post")
# Optimistic: write only if the version is unchanged
v = db.execute("SELECT version FROM post WHERE id=1").fetchone()[0]
first = db.execute("UPDATE post SET likes=likes+1, version=version+1 WHERE id=1 AND version=?", (v,)).rowcount
second = db.execute("UPDATE post SET likes=likes+1, version=version+1 WHERE id=1 AND version=?", (v,)).rowcount
print("first writer updated", first, "row; second writer updated", second, "-> must re-read and retry")`,run:true}],
q:[{q:"Explain write skew with the on-call doctors example. Which isolation level prevents it?",a:R`<p>Write skew means: two transactions read the same data, and each checks a rule. Then each changes a <b>different</b> row, and together they break the rule.</p><p>Here the rule is: at least one doctor is on call. Two are on call, and both want to go home. Under snapshot isolation, each transaction sees the data from its own start, so both count two doctors. Each thinks "one is left", and signs off its own doctor. They've changed different rows, so the database sees no conflict. Both commit, and nobody is on call.</p><p><b>Serializable</b> prevents it. The result must be the same as if one had run after the other, so the database stops one of them, and my program tries again. (Oracle's level with this name isn't strict enough.) At a lower level, I lock the rows that I read, with <code>FOR UPDATE</code>, or turn the rule into a constraint.</p>`,
 f:[["You mentioned a constraint, but a CHECK sees only one row. How would that work with several doctors?","Give the rule a row of its own: in a table of shifts, a column <code>on_call</code> holds the number of doctors, with <code>CHECK (on_call >= 1)</code>. Whoever goes off duty also subtracts 1 there, in the same transaction. Now both doctors change the same row, so the second one has to wait for the first. Then the number would fall to 0, and the database refuses."]]}],
fx:{0:[["You take the atomic UPDATE. Now one post gets 5,000 likes a second. What goes wrong?","They all want to change the same row, and each one has to wait until the one before has committed. If a commit takes 1 ms, only 1,000 a second get through, and the queue grows. So collect the likes somewhere else, for example in Redis, and add them to the row once a second. Or spread the counter over 20 rows, and add these up when somebody reads it."]]}});

MORE({id:"db.mvcc",
deep:`<p>Each write creates a new row version tagged with the creating transaction's ID (and the old version is marked as deleted by it). A transaction reads using a <b>snapshot</b>: it sees only versions committed before the snapshot was taken. That is at the first statement of the transaction, or at every statement under Read Committed. Readers never block writers and vice versa. Costs: old versions accumulate and must be cleaned up (PostgreSQL VACUUM; MySQL purges undo logs); long-running transactions prevent cleanup and cause bloat.</p>`,
ex:[{t:"A toy MVCC store: snapshots see a consistent past",code:R`class MVCC:
    def __init__(self): self.versions, self.next_tx, self.committed = {}, 1, set()
    def begin(self):
        tx = self.next_tx; self.next_tx += 1
        return {"id": tx, "snapshot": set(self.committed), "writes": {}}
    def write(self, tx, key, value): tx["writes"][key] = value
    def read(self, tx, key):
        if key in tx["writes"]: return tx["writes"][key]                 # see your own writes
        visible = [(t, v) for t, v in self.versions.get(key, []) if t in tx["snapshot"]]
        return max(visible)[1] if visible else None                       # newest visible version
    def commit(self, tx):
        for k, v in tx["writes"].items(): self.versions.setdefault(k, []).append((tx["id"], v))
        self.committed.add(tx["id"])

db = MVCC()
t1 = db.begin(); db.write(t1, "x", "v1"); db.commit(t1)
reader = db.begin()                              # snapshot taken now
writer = db.begin(); db.write(writer, "x", "v2"); db.commit(writer)
print("long-running reader sees:", db.read(reader, "x"))        # v1: consistent snapshot
print("new transaction sees:", db.read(db.begin(), "x"))        # v2
print("versions kept for x:", db.versions["x"])`,run:true}],
q:[{q:"Why can a long-running transaction hurt a PostgreSQL database?",a:`<p>VACUUM can't remove row versions that the old transaction might still need to see, so dead tuples accumulate (table and index bloat), queries slow down, and in extreme cases transaction ID wraparound protection forces aggressive vacuuming. Monitor and time out idle-in-transaction sessions.</p>`,
 f:[["How would you find such a transaction?","Query pg_stat_activity for old xact_start values and 'idle in transaction' state."]]}],
fx:{0:[["Two people book the same seat, both with <code>WHERE id = 7 AND buyer IS NULL</code>. The second UPDATE has to wait. What does it do then?",R`At READ COMMITTED, PostgreSQL's default, it looks again. When the first has committed, the second takes the newest version of the row and checks the <code>WHERE</code> once more. The seat has a buyer now, so nothing is changed. There's no error, only the answer "0 rows", and your program has to look at this number. At REPEATABLE READ, PostgreSQL refuses the second UPDATE with an error, and you start again.`]]}});

MORE({id:"db.nosql",
deep:`<p><b>Modelling rule for NoSQL:</b> design tables around queries, not entities. In Cassandra/DynamoDB, choose a partition key that spreads load and groups the data each query needs, and a sort (clustering) key to order within the partition. Duplicate data into several tables or indexes, one per access pattern. DynamoDB "single-table design" stores several entity types in one table with composite keys (PK = USER#42, SK = ORDER#2026-01-03).</p>`,
ex:[{t:"Single-table design: several access patterns from one key layout",code:R`import bisect
table = []   # sorted list of (PK, SK, item): what a partition + sort key gives you
def put(pk, sk, item): bisect.insort(table, (pk, sk, item))
def query(pk, sk_prefix=""):          # one partition, range on the sort key
    lo = bisect.bisect_left(table, (pk, sk_prefix, {}))
    out = []
    for p, s, it in table[lo:]:
        if p != pk or not s.startswith(sk_prefix): break
        out.append((s, it))
    return out

put("USER#42", "PROFILE", {"name": "Ana"})
put("USER#42", "ORDER#2026-01-03#9", {"total": 30})
put("USER#42", "ORDER#2026-02-11#12", {"total": 55})
put("USER#7", "PROFILE", {"name": "Ben"})
print(query("USER#42"))                     # profile + orders in one request
print(query("USER#42", "ORDER#2026-02"))    # orders in February`,run:true}],
q:[{q:"What is a hot partition and how do you avoid it?",a:`<p>When one partition key receives far more traffic than others (a celebrity user, today's date as the key), that partition's node is overloaded while others idle. Avoid by choosing high-cardinality keys, adding a suffix (write sharding: key#0..key#9), and caching hot reads.</p>`,
 f:[["Why is the date a bad partition key for an events table?","All of today's writes hit one partition."]]}],
fx:{0:[["A user was away for a year. How do you find the latest 50 activities without trying every empty month?","Keep a small table with the months in which each user was active, and write to it together with the activity. Read the newest months from there, and then only those partitions. Without this table, you go back month by month and have to stop at some limit, because an empty month doesn't tell you whether there's anything older."]]}});

MORE({id:"db.lsm",
deep:`<p><b>Comparing engines:</b> B-trees update pages in place (one copy of each key; fast reads; random writes and page splits; write amplification from rewriting whole pages). LSM trees append to a log and memtable, then flush sorted runs and merge them in the background (sequential writes, high write throughput, good compression; reads may check several levels, helped by Bloom filters; compaction costs CPU and I/O). PostgreSQL, MySQL InnoDB: B-trees. RocksDB, Cassandra, ScyllaDB, LevelDB: LSM.</p>`,
ex:[{t:"A miniature LSM tree: memtable, flushed runs, reads newest-first, compaction",code:R`import bisect
class LSM:
    def __init__(self, limit=3): self.mem, self.runs, self.limit = {}, [], limit
    def put(self, k, v):
        self.mem[k] = v
        if len(self.mem) >= self.limit:
            self.runs.insert(0, sorted(self.mem.items())); self.mem = {}     # flush a sorted run
    def get(self, k):
        if k in self.mem: return self.mem[k], "memtable"
        for i, run in enumerate(self.runs):                                 # newest run first
            j = bisect.bisect_left(run, (k,))
            if j < len(run) and run[j][0] == k: return run[j][1], f"run {i}"
        return None, "missing"
    def compact(self):
        merged = {}
        for run in reversed(self.runs): merged.update(run)                  # newer values win
        self.runs = [sorted((k, v) for k, v in merged.items() if v is not None)]   # drop tombstones

db = LSM()
for k, v in [("a", 1), ("b", 2), ("c", 3), ("a", 10), ("d", 4), ("b", None)]: db.put(k, v)   # None = tombstone
print([db.get(k) for k in "abcd"], "runs:", len(db.runs))
db.compact(); print("after compaction:", db.runs)`,run:true}],
q:[{q:"What are read, write and space amplification?",a:`<p>Write amplification: bytes written to disk per byte written by the application (compaction rewrites data several times). Read amplification: disk reads per lookup (checking several LSM levels). Space amplification: disk space used relative to live data (old versions awaiting compaction). Compaction strategies (leveled or tiered) trade these against each other.</p>`,
 f:[["Can you have all three low at the same time?","Not in general: if you merge less, there are more files to search and more old values on the disk. But you get close with measurements that never change and are deleted after 30 days. Merge each day's files once, when the day is over. Then each value is written only twice, apart from the log. A question about a past day opens one file, and after 30 days that file goes as a whole."]]}],
fx:{0:[["The same email must not be stored twice. What does this rule cost in an LSM tree?","Part of the advantage. A plain write only appends, and needn't know what's already there. Now the database has to search before every write, through every file that could hold this email. Bloom filters rule out nearly all of them, but every write is still a read as well. In a B-tree, the check is nearly free: it has to find the right page anyway."]]}});

CON({id:"db.keys",d:"db",lv:1,after:"db.er",n:"Keys and constraints: primary, foreign, unique, check",
eli5:`Keys are how a database tells things apart and links them: every student gets a unique ID card (primary key), and each library loan writes down the ID of the student who borrowed (foreign key). Constraints are the school rules the database enforces itself.`,
body:`<ul><li><b>Primary key:</b> uniquely identifies each row; NOT NULL and UNIQUE; usually a surrogate ID (auto-increment integer, UUIDv7). A <b>natural key</b> comes from the data (ISBN, country code); a <b>composite key</b> combines columns (order_id, product_id).</li>
<li><b>Foreign key:</b> a column referencing another table's key, guaranteeing the referenced row exists. ON DELETE options: RESTRICT/NO ACTION (block), CASCADE (delete children), SET NULL.</li>
<li><b>Unique:</b> no two rows share the value(s); NULLs are usually allowed multiple times.</li>
<li><b>Check:</b> a boolean rule per row (price ≥ 0, status in a list).</li>
<li><b>NOT NULL</b> and <b>DEFAULT</b>.</li></ul>
<p>Constraints are the last line of defence: application checks can race (two requests both see "email not taken"), but a unique constraint makes the database reject the second insert. Name constraints so error messages are clear, and index foreign key columns.</p>`,
keys:["Primary key: unique + not null; surrogate IDs are the default.","Foreign keys guarantee references exist; choose ON DELETE behaviour.","Unique constraints beat check-then-insert races.","Index foreign key columns."],
q:[{q:"Surrogate key or natural key: which would you choose for a users table?",a:`<p>A surrogate key (an ID). Natural candidates like email change (users update emails), may be reused, and are long to repeat in every foreign key. Keep email as a UNIQUE column for lookups and enforcement.</p>`,
 f:[["When is a natural key reasonable?","For stable, standardised identifiers such as ISO country or currency codes."],["Your id is a 32-bit integer. When does that become a problem?","At 2,147,483,647, the highest value of a signed 32-bit number: after that, every insert fails. A table of users rarely gets that far, but a table of events with 100 new rows per second is there in about eight months. Changing the type of such a big table is slow and risky, so take 64 bits from the start."]]},
 {q:"Two users sign up with the same email at the same moment. How do you guarantee only one succeeds?",a:`<p>A UNIQUE constraint (on the normalised email). Both requests may pass the application's "is it taken?" check, but the database rejects the second insert with a constraint violation, which the application turns into a friendly "email already registered" error.</p>`,
 f:[["Why is check-then-insert alone unsafe?","The check and the insert aren't atomic; another transaction can insert between them."]]},
 {q:"Should you use ON DELETE CASCADE?",a:`<p>For true ownership (deleting an order deletes its order lines), yes. Avoid it where deletions should be deliberate or audited (deleting a customer shouldn't silently erase invoices); prefer RESTRICT or soft deletes there. Cascades across many tables can also delete far more than expected.</p>`,
 f:[["What is a soft delete?","Marking rows as deleted (deleted_at timestamp) instead of removing them, filtering them out in queries; partial unique indexes then apply only to live rows."]]}],
ex:[{t:"Constraints catching bad data, and cascades",code:SETUP + R`db.execute("PRAGMA foreign_keys = ON")
db.executescript("""
CREATE TABLE authors(id INTEGER PRIMARY KEY, email TEXT NOT NULL,
                     CONSTRAINT uq_author_email UNIQUE (email));
CREATE TABLE books(id INTEGER PRIMARY KEY, author_id INT NOT NULL REFERENCES authors(id) ON DELETE CASCADE,
                   isbn TEXT UNIQUE, price INT CHECK (price >= 0));
INSERT INTO authors(email) VALUES ('ann@x'),('bo@x');
INSERT INTO books(author_id, isbn, price) VALUES (1,'111',20),(1,'222',15),(2,'333',30);
""")
for sql in ["INSERT INTO authors(email) VALUES ('ann@x')",
            "INSERT INTO books(author_id, isbn, price) VALUES (9, '444', 10)",
            "INSERT INTO books(author_id, isbn, price) VALUES (2, '555', -1)",
            "INSERT INTO authors(email) VALUES (NULL)"]:
    try: db.execute(sql); print("accepted:", sql)
    except sqlite3.IntegrityError as e: print("rejected:", e)
db.execute("DELETE FROM authors WHERE id = 1")
q("SELECT * FROM books")                 # Ann's books were cascaded away`,run:true}],
rel:{c:["db.er","db.indexes","db.acid"]}});

CON({id:"db.sqlinterview",d:"db",lv:2,after:"db.cte",n:"Classic SQL interview problems, solved",
eli5:`Most SQL interview questions are a handful of patterns in disguise: rank within groups, compare a row with the previous one, find what's missing, or count things in a time window. Learn the patterns and the questions start to look familiar.`,
body:`<p><b>The patterns that cover most SQL rounds:</b></p>
<ul><li><b>Top-N per group:</b> ROW_NUMBER/DENSE_RANK OVER (PARTITION BY group ORDER BY metric DESC), filter rank ≤ N.</li>
<li><b>Nth highest:</b> DENSE_RANK = N, or LIMIT 1 OFFSET N−1 on distinct values.</li>
<li><b>Compare with previous/next row:</b> LAG/LEAD (day-over-day growth, consecutive events).</li>
<li><b>Gaps and islands:</b> consecutive days of activity (date − ROW_NUMBER days is constant within a streak).</li>
<li><b>Anti-join:</b> customers who never ordered (LEFT JOIN … IS NULL / NOT EXISTS).</li>
<li><b>Running totals and moving averages:</b> SUM/AVG OVER (ORDER BY …).</li>
<li><b>Pivot:</b> SUM(CASE WHEN …) per column.</li>
<li><b>Retention / cohorts:</b> first activity date per user, then activity N days later.</li>
<li><b>Duplicates:</b> GROUP BY … HAVING COUNT(*) &gt; 1, or ROW_NUMBER to keep one.</li>
<li><b>Self-join:</b> employees earning more than their managers; pairs of users.</li></ul>
<p>Always clarify ties, NULLs, time zones and what to return for empty groups, and state the dialect you're writing.</p>`,
keys:["Top-N per group → window rank + filter.","Streaks → date minus row number groups consecutive days.","Never did X → anti-join.","Ask about ties, NULLs and empty groups."],
q:[{q:"Find users who logged in on at least 3 consecutive days.",a:`<p>Deduplicate to one row per user per day. Compute grp = date − ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY date) days; consecutive days share the same grp. Group by (user_id, grp) and keep groups with COUNT(*) ≥ 3.</p>`,
 f:[["Why deduplicate first?","Two logins on the same day would get different row numbers and break the arithmetic."],["How would you return each user's longest streak?","Count per (user_id, grp), then take MAX per user."]]},
 {q:"Compute day-7 retention: of users who signed up each day, what fraction were active exactly 7 days later?",a:`<p>Cohort = signup date per user. LEFT JOIN activity on user and activity_date = signup_date + 7 days. Group by signup date: COUNT(DISTINCT active users) / COUNT(DISTINCT users).</p>`,
 f:[["Why LEFT JOIN?","So users with no day-7 activity still count in the denominator."]]},
 {q:"Find employees who earn more than their managers.",a:`<p>Self-join: <code>SELECT e.name FROM emp e JOIN emp m ON e.manager_id = m.id WHERE e.salary &gt; m.salary</code>.</p>`,
 f:[["What about comparing with the department average?","Use AVG(salary) OVER (PARTITION BY dept) in a CTE and filter salary > avg."]]}],
ex:[{t:"Five classic problems on one dataset",code:SETUP + R`db.executescript("""
CREATE TABLE emp(id INT, name TEXT, dept TEXT, salary INT, manager_id INT);
INSERT INTO emp VALUES (1,'Asha','eng',200,NULL),(2,'Ben','eng',150,1),(3,'Cy','eng',210,1),
 (4,'Dee','ops',120,1),(5,'Eli','ops',120,4),(6,'Fay','ops',90,4),(7,'Gus','eng',150,2);
CREATE TABLE logins(user_id TEXT, day TEXT);
INSERT INTO logins VALUES ('ana','2026-01-01'),('ana','2026-01-02'),('ana','2026-01-02'),('ana','2026-01-03'),
 ('ana','2026-01-05'),('ben','2026-01-01'),('ben','2026-01-03'),('ben','2026-01-04');
""")
print("1) top 2 salaries per dept (ties kept)")
q("""WITH r AS (SELECT name, dept, salary, DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC) rk FROM emp)
     SELECT dept, name, salary FROM r WHERE rk <= 2 ORDER BY dept, salary DESC""")
print("2) second-highest distinct salary overall")
q("SELECT DISTINCT salary FROM emp ORDER BY salary DESC LIMIT 1 OFFSET 1")
print("3) earns more than their manager")
q("SELECT e.name, e.salary, m.name AS manager, m.salary AS mgr_salary FROM emp e JOIN emp m ON e.manager_id = m.id WHERE e.salary > m.salary")
print("4) streaks of 3+ consecutive login days")
q("""WITH d AS (SELECT DISTINCT user_id, day FROM logins),
     g AS (SELECT user_id, day, julianday(day) - ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY day) AS grp FROM d)
     SELECT user_id, MIN(day) AS start, COUNT(*) AS days FROM g GROUP BY user_id, grp HAVING COUNT(*) >= 3""")
print("5) managers with no direct reports in eng")
q("""SELECT m.name FROM emp m WHERE EXISTS (SELECT 1 FROM emp r WHERE r.manager_id = m.id)
     AND NOT EXISTS (SELECT 1 FROM emp r WHERE r.manager_id = m.id AND r.dept = 'eng')""")`,run:true}],
rel:{c:["db.window","db.cte","db.joins"]}});
}
