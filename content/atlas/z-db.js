// Databases & SQL, in the lesson layout: the opening problem (hook), Test yourself
// (multiple choice mixed with "what does this print?" and code questions, most of them running real SQL on
// an in-memory sqlite3 database), the Learn exercise (exr), summary and glossary, and the best video found
// for each lesson (vbest) with more from the same teacher.
var TEACH = Object.assign(typeof TEACH !== "undefined" ? TEACH : {}, {
  "CMU Database Group": { w: "Carnegie Mellon's database group, led by Andy Pavlo; its free lecture series (Intro to Database Systems, 15-445/645) is the best-known university database course online.",
    l: [["15-445/645 Intro to Database Systems (Fall 2022)", "https://15445.courses.cs.cmu.edu/fall2022/", "the course page: slides, notes, homework and the BusTub projects"],
        ["Lecture notes for the whole course", "https://15445.courses.cs.cmu.edu/fall2022/schedule.html", "every lecture also has written notes, linked from the schedule"]] },
  "Database Star": { w: "Ben Brumm's database channel and site, with hundreds of clear, practical SQL guides that have helped working developers for years.",
    l: [["Database Star guides", "https://www.databasestar.com/", "written SQL guides for every topic in this chapter"]] },
  "techTFQ": { w: "Thoufiq Mohammed's channel, one of the most-watched for SQL interview practice, solving real queries step by step.",
    l: [["techTFQ blog", "https://techtfq.com/blog", "the queries and datasets from the videos, written up"]] },
  "Decomplexify": { w: "a channel that explains database design (keys, normalisation, ER diagrams) with unusually clear worked examples; its normalisation video is among the most-watched on the topic.",
    l: [["Decomplexify on YouTube", "https://www.youtube.com/@Decomplexify", "the full set of database-design videos"]] },
  "Hussein Nasser": { w: "a backend engineer and author of a popular database engineering course; his videos explain how databases behave under the hood, with live demos in PostgreSQL.",
    l: [["Hussein Nasser's site", "https://hnasr.com/", "his courses, articles and podcast on backend engineering"]] },
  "Strange Loop Conference": { w: "a respected developer conference; this talk is by Martin Kleppmann, author of Designing Data-Intensive Applications.",
    l: [["Hermitage: testing the \"I\" in ACID", "https://martin.kleppmann.com/2014/11/25/hermitage-testing-the-i-in-acid.html", "Kleppmann's tests of which anomalies each real database allows"],
        ["Transactions: myths, surprises and opportunities (slides)", "https://martin.kleppmann.com/2015/09/26/transactions-at-strange-loop.html", "the slides and references for the talk"]] },
  "Fireship": { w: "Jeff Delaney's channel of fast, dense overviews of programming tools and ideas, watched by millions of developers.",
    l: [["Fireship", "https://fireship.io/", "courses and written tutorials"]] },
});
{
MORE({id:"db.intro",
hook:{s:`<p>A small shop keeps its orders in <code>orders.csv</code>. On a busy Saturday two staff members save the file at the same moment, and one person's orders vanish. A power cut in the middle of a save leaves half a file. And answering "which orders over 100 came from London?" means reading every line of a file that's now 2 GB.</p>`,
 q:`What does a database do that a file can't, and how do you start using one from code?`,
 a:`what a database gives you (queries, safe concurrent changes, crash safety, rules the data must obey), how relational data is laid out in tables, rows, columns and keys, and how to talk to a database safely from Python with SQLite.`},
mcq:[["Two people save changes to the same CSV file at the same moment. What does a database do that the file doesn't?",["It coordinates the two changes, so neither is silently lost","It lets only one person at a time connect to the data","It saves so quickly that two changes can't happen at once"],0,"With a file, the last writer wins and the other changes disappear. A database runs each change as a transaction and controls how concurrent ones interact."],
 ["What does a primary key guarantee?",["Every row has its own value there, and it's never empty","Queries return the rows in the order of that column","The value exists as a key in another table as well"],0,"A primary key is unique and NOT NULL, so every row can be found and referenced (by foreign keys in other tables). Without ORDER BY, the order of results is still not guaranteed."],
 ["SQL is \"declarative\". What does that mean?",["You say what you want, and the database works out how to get it","You say step by step how the database should search the table","You declare variables and then change them line by line"],0,"<code>SELECT name FROM customers WHERE city = 'London'</code> doesn't say whether to scan the table or use an index: the query planner chooses."],
 ["Where should a product's list of tags be stored?",["In a separate table with one row per product and tag","In one text column of the product, such as <code>'red,sale,new'</code>","In numbered columns of the product: <code>tag1</code>, <code>tag2</code>, <code>tag3</code>"],0,"A separate table lets you query, index and constrain tags (\"all products tagged sale\"). A comma-separated column has to be split by hand and can't be indexed properly. Numbered columns run out, and every search has to look at each of them."],
 {k:"out",code:R`import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE orders(id INTEGER PRIMARY KEY, city TEXT, amount INTEGER)")
con.executemany("INSERT INTO orders VALUES (?, ?, ?)",
                [(1, "London", 120), (2, "Paris", 80), (3, "London", 300)])
print(con.execute("SELECT id FROM orders WHERE amount > 100 ORDER BY id").fetchall())
sql = "SELECT COUNT(*), SUM(amount) FROM orders WHERE city = ?"
print(con.execute(sql, ("London",)).fetchone())`,a:"[(1,), (3,)]\n(2, 420)",why:"<code>fetchall()</code> returns a list of row tuples, so a single column still comes back as one-item tuples. The second query counts and sums the two London orders: 120 + 300."},
 {k:"out",code:R`import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE users(name TEXT, plan TEXT)")
con.executemany("INSERT INTO users VALUES (?, ?)", [("ann", "pro"), ("bob", "free")])
name = "x' OR '1'='1"
unsafe = con.execute("SELECT name FROM users WHERE name = '" + name + "'").fetchall()
safe = con.execute("SELECT name FROM users WHERE name = ?", (name,)).fetchall()
print(len(unsafe), len(safe))`,a:"2 0",why:"Gluing the input into the SQL turns it into <code>WHERE name = 'x' OR '1'='1'</code>, which matches every row: SQL injection. With a <code>?</code> placeholder the input is only ever a value, and no user is literally called that."},
 {k:"val",q:"How many rows end up in the table?",code:R`import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE books(id INTEGER PRIMARY KEY, title TEXT NOT NULL)")
added = 0
for row in [(1, "SICP"), (2, "DDIA"), (1, "Dune"), (3, None)]:
    try:
        con.execute("INSERT INTO books VALUES (?, ?)", row)
        added += 1
    except sqlite3.IntegrityError:
        pass
answer = added`,a:"2",ev:"answer",why:"The third row reuses id 1, which breaks the primary key, and the fourth has no title, which breaks NOT NULL. The database enforces these rules for every program that writes to it."},
 {k:"pick",q:"The program prints \"saved!\", but after a restart the new order is gone. What's missing?",code:R`con = sqlite3.connect("shop.db")
con.execute("INSERT INTO orders VALUES (4, 'Rome', 50)")
print("saved!")
con.close()`,o:["<code>con.commit()</code> before closing","A PRIMARY KEY on the table","A call to <code>fetchall()</code>"],a:0,why:"Python's sqlite3 opens a transaction for the INSERT. Until it's committed, the change isn't durable, and closing the connection rolls it back."}],
sum:`<p>A <b>database</b> stores data durably and answers questions about it while many users read and write at once. Compared with files it gives you a query language, <b>transactions</b> (all-or-nothing changes, safe concurrency), crash recovery, <b>constraints</b> the data must obey, indexes for fast lookups, and access control. A <b>relational</b> database (PostgreSQL, MySQL, SQLite) keeps data in <b>tables</b>: each row is one thing, each column one fact about it. A <b>primary key</b> identifies each row; a <b>foreign key</b> points at a row in another table.</p><p>SQL is declarative: you say <i>what</i> you want and the engine decides <i>how</i>. From Python, <code>sqlite3</code> gives you a real SQL database in one file (or in memory). Always pass values with <code>?</code> placeholders (gluing strings invites SQL injection), and remember to <code>commit()</code>. Workloads come in two shapes: <b>OLTP</b> (many small reads and writes, like placing orders) and <b>OLAP</b> (big scans and summaries, like yearly reports).</p>`,
gl:[["database","A system that stores data durably and lets many users query and change it safely."],["table, row, column","A table holds one kind of thing; each row is one item; each column is one fact about it."],["primary key","A column (or columns) whose value uniquely identifies each row and is never NULL."],["foreign key","A column that refers to the primary key of a row in another table."],["SQL","The declarative language for defining, querying and changing relational data."],["transaction","A group of changes that succeed or fail together."],["SQL injection","An attack where input glued into a query changes its meaning; prevented by placeholders."],["OLTP / OLAP","Many small reads and writes (online transactions) versus big scans and summaries (analytics)."]],
exr:"xe10",
vbest:{y:"uikbtpVZS2s",t:"01 - Relational Model & Relational Algebra (CMU Intro to Database Systems / Fall 2022)",c:"CMU Database Group",m:"1:19:39"},
vmore:[["Lecture 1 notes: Relational model","https://15445.courses.cs.cmu.edu/fall2022/notes/01-introduction.pdf","the lecture written up: why not flat files, tables, keys and relational algebra"],["15-445/645 course page","https://15445.courses.cs.cmu.edu/fall2022/","the rest of the course, lecture by lecture"]]});

MORE({id:"db.sql",
hook:{s:`<p>A manager asks two quick questions: "Which customers live outside London?" and "Who has no city on file?" The intern writes <code>WHERE city != 'London'</code> and <code>WHERE city = NULL</code>. The first list is missing Eve, and the second comes back completely empty, even though Eve has no city. No error, no warning: just wrong answers.</p>`,
 q:`How do you write these queries correctly, and why did both checks silently go wrong?`,
 a:`how to read and write SELECT … FROM … WHERE … ORDER BY … LIMIT, the order in which the parts of a query take effect, and how NULL (unknown) behaves, with IS NULL and COALESCE to handle it.`},
mcq:[["In PostgreSQL, <code>SELECT price * 1.2 AS with_tax FROM products WHERE with_tax &gt; 100</code> fails. Why?",["WHERE runs before SELECT, so the alias doesn't exist yet","An alias can stand for a plain column, but not for a calculation","WHERE can't compare a calculated value with a whole number"],0,"The logical order is FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT. Repeat the expression in WHERE (or use a subquery). ORDER BY runs after SELECT, so it can use the alias."],
 ["A query has no ORDER BY. In what order do the rows come back?",["No guaranteed order","Always insertion order","Always primary-key order"],0,"The engine returns rows in whatever order is convenient (it may change with an index or a parallel plan). If order matters, say ORDER BY."],
 ["Which condition finds names that start with \"An\"?",["<code>name LIKE 'An%'</code>","<code>name = 'An*'</code>","<code>name LIKE '%An'</code>"],0,"In LIKE, <code>%</code> means any run of characters and <code>_</code> exactly one. <code>'%An'</code> would match names that <b>end</b> with An."],
 ["Which prices does <code>WHERE price BETWEEN 40 AND 300</code> include?",["40, 300 and everything in between","Only values strictly between them","40 up to 299"],0,"BETWEEN is inclusive at both ends: it's shorthand for <code>price &gt;= 40 AND price &lt;= 300</code>."],
 {k:"out",code:R`import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE c(name TEXT, city TEXT)")
con.executemany("INSERT INTO c VALUES (?, ?)", [("Ann", "London"), ("Bob", "Paris"), ("Eve", None)])
q = lambda sql: [r[0] for r in con.execute(sql).fetchall()]
print(q("SELECT name FROM c WHERE city != 'London' ORDER BY name"))
print(q("SELECT name FROM c WHERE city = NULL"))
print(q("SELECT COALESCE(city, '?') FROM c ORDER BY name"))`,a:"['Bob']\n[]\n['London', 'Paris', '?']",why:"NULL means unknown, so <code>NULL != 'London'</code> is unknown, not true, and Eve is left out. <code>city = NULL</code> is unknown for every row, so nothing matches: use IS NULL. COALESCE returns its first non-NULL argument."},
 {k:"out",code:R`import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE p(name TEXT, price INT)")
con.executemany("INSERT INTO p VALUES (?, ?)",
                [("pen", 2), ("lamp", 45), ("desk", 300), ("mug", 45), ("chair", 150)])
sql = "SELECT name FROM p ORDER BY price DESC, name LIMIT 2 OFFSET 2"
print(con.execute(sql).fetchall())`,a:"[('lamp',), ('mug',)]",why:"Sorted by price, highest first: desk, chair, then lamp and mug tie at 45 and are ordered by name, then pen. OFFSET 2 skips two rows and LIMIT 2 keeps the next two: page 2 with 2 per page."},
 {k:"val",q:"How many orders are labelled 'medium'?",code:R`import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE o(id INT, amount INT)")
con.executemany("INSERT INTO o VALUES (?, ?)", [(1, 200), (2, 60), (3, 59), (4, 150)])
sql = """SELECT COUNT(*) FROM o
         WHERE CASE WHEN amount >= 150 THEN 'large'
                    WHEN amount >= 60 THEN 'medium' ELSE 'small' END = 'medium'"""
answer = con.execute(sql).fetchone()[0]`,a:"1",ev:"answer",why:"CASE takes the first branch that matches: 200 and 150 are large, 60 is medium, 59 is small. So only order 2 is medium."},
 {k:"pick",q:"Run on PostgreSQL, which line causes an error?",code:R`SELECT name, price * 1.2 AS with_tax
FROM products
WHERE with_tax > 100
ORDER BY with_tax DESC`,o:["line 1","line 2","line 3","line 4"],a:2,why:"WHERE is evaluated before SELECT, so <code>with_tax</code> doesn't exist there; write <code>WHERE price * 1.2 &gt; 100</code>. ORDER BY on line 4 is fine because it runs after SELECT. (SQLite happens to allow the alias, but don't rely on it.)"}],
sum:`<p>A basic query reads like a sentence: <code>SELECT</code> these columns <code>FROM</code> a table <code>WHERE</code> rows match, <code>ORDER BY</code> something, <code>LIMIT</code> n (with <code>OFFSET</code> for later pages). Its parts take effect in a different order: FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT, which is why a SELECT alias can't be used in WHERE but can in ORDER BY. Without ORDER BY, row order is not guaranteed. Useful helpers: AND/OR, IN, BETWEEN (inclusive), LIKE with % and _, and CASE for labels.</p><p><b>NULL</b> means unknown, and any comparison with unknown is unknown, which WHERE treats as false. So <code>= NULL</code> matches nothing, and <code>!= 'London'</code> quietly skips rows whose city is NULL. Use <code>IS NULL</code> / <code>IS NOT NULL</code>, and <code>COALESCE(col, default)</code> to substitute a value.</p>`,
gl:[["SELECT","Chooses which columns (or expressions) appear in the result."],["WHERE","Keeps only the rows for which a condition is true."],["ORDER BY","Sorts the result; without it, order is not guaranteed."],["LIMIT / OFFSET","Keep at most n rows, after skipping the first m."],["NULL","A missing or unknown value; comparisons with it are unknown."],["IS NULL","The correct test for a missing value."],["COALESCE","Returns the first argument that isn't NULL."],["CASE","An if/else expression inside SQL, often used for labels and custom sort orders."]],
exr:"xe11",
vbest:{y:"vHYeChEf2lA",t:"CS50 SQL - Lecture 0 - Querying",c:"CS50",m:"1:19:14"},
vmore:[["CS50 SQL lecture 0 notes","https://cs50.harvard.edu/sql/notes/0/","SELECT, WHERE, LIKE, NULL, ORDER BY and LIMIT written up with every example"],["CS50's Introduction to Databases with SQL","https://cs50.harvard.edu/sql/","the whole free course, with problem sets checked online"]]});

MORE({id:"db.joins",
hook:{s:`<p>A "revenue per customer" report lists only 4 of the shop's 5 customers: the newest one, who hasn't ordered yet, has vanished. Someone then joins in the payments table to show how each order was paid, and suddenly total revenue jumps from 150 to 250 with no new sales.</p>`,
 q:`Why do rows disappear, or multiply, when you combine tables, and how do you control which ones you get?`,
 a:`how INNER, LEFT, self and cross joins decide which rows survive and where NULLs appear, how to find rows with no match (anti-joins), and why joining one-to-many tables multiplies rows.`},
mcq:[["How does a database usually join a big table to a small one when there's no index on the join column?",["It hashes the small table, then looks up each row of the big one","It compares each row of one table with each row of the other","It sorts both tables and then walks through them side by side"],0,"This is a hash join: it builds a hash table from the smaller side and reads each table only once. With an index on the inner table a nested-loop join is fast; with both inputs already sorted, a merge join is. The planner picks. SQLite has no hash join and builds a temporary index instead."],
 ["Which join returns every combination of rows from the two tables?",["CROSS JOIN","FULL OUTER JOIN","LEFT JOIN"],0,"A cross join pairs every left row with every right row: 3 × 4 = 12 rows. It's useful for generating combinations (every product × every month), and a disaster when you forget a join condition."],
 ["Which query finds customers with no orders even if <code>orders.customer_id</code> contains NULLs?",["<code>WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)</code>","<code>WHERE c.id NOT IN (SELECT DISTINCT o.customer_id FROM orders o)</code>","<code>JOIN orders o ON o.customer_id != c.id</code>"],0,"If the subquery returns a NULL, <code>x NOT IN (…, NULL)</code> is never true, so NOT IN returns nothing, and DISTINCT doesn't remove the NULL. NOT EXISTS (or LEFT JOIN … IS NULL) is safe. A join on <code>!=</code> pairs customers with other people's orders."],
 ["What is a self join for?",["Relating rows of one table, such as employees and managers","Comparing a table with its backup to find changed rows","Keeping the rows that have no match in the other table"],0,"Give the table two aliases (<code>employees e</code> and <code>employees m</code>) and join <code>e.manager_id = m.id</code>. Finding rows without a match is an anti-join."],
 {k:"out",code:R`import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE c(id INT, name TEXT);
CREATE TABLE o(id INT, cid INT);
INSERT INTO c VALUES (1, 'Ann'), (2, 'Bob'), (3, 'Cy');
INSERT INTO o VALUES (10, 1), (11, 1), (12, 2), (13, 9);
""")
n = lambda sql: con.execute(sql).fetchone()[0]
print(n("SELECT COUNT(*) FROM c JOIN o ON o.cid = c.id"))
print(n("SELECT COUNT(*) FROM c LEFT JOIN o ON o.cid = c.id"))
print(n("SELECT COUNT(*) FROM c CROSS JOIN o"))`,a:"3\n4\n12",why:"The inner join keeps the 3 matching pairs (order 13 points at no customer). The left join adds Cy with NULLs: 4 rows. The cross join pairs everything: 3 × 4 = 12."},
 {k:"out",code:R`import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE orders(id INT, total INT);
CREATE TABLE payments(order_id INT, amount INT);
INSERT INTO orders VALUES (10, 100), (11, 50);
INSERT INTO payments VALUES (10, 60), (10, 40), (11, 50);
""")
print(con.execute("SELECT SUM(total) FROM orders").fetchone()[0])
sql = "SELECT SUM(o.total) FROM orders o JOIN payments p ON p.order_id = o.id"
print(con.execute(sql).fetchone()[0])`,a:"150\n250",why:"Order 10 was paid in two parts, so the join produces two rows for it and its total of 100 is counted twice. Aggregate before joining, or sum only columns from the \"many\" side."},
 {k:"val",q:"Who earns more than their manager?",code:R`import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE emp(id INT, name TEXT, salary INT, boss INT);
INSERT INTO emp VALUES (1, 'Zoe', 200, NULL), (2, 'Yan', 150, 1),
                       (3, 'Xi', 160, 2), (4, 'Will', 210, 1);
""")
sql = """SELECT e.name FROM emp e JOIN emp m ON m.id = e.boss
         WHERE e.salary > m.salary ORDER BY e.name"""
answer = [r[0] for r in con.execute(sql)]`,a:["['Will', 'Xi']"],ev:"answer",why:"The self join pairs each employee with their boss: Yan (150) vs Zoe (200), Xi (160) vs Yan (150), Will (210) vs Zoe (200). Zoe has no boss, so the inner join drops her."},
 {k:"pick",q:"This should list every customer, with their paid orders if they have any. Customers without a paid order are missing. Which line should change?",code:R`SELECT c.name, o.id
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.status = 'paid'
ORDER BY c.name`,o:["line 1","line 2","line 3","line 4"],a:3,why:"For a customer with no paid order, the left join fills <code>o.status</code> with NULL, and <code>NULL = 'paid'</code> isn't true, so WHERE removes them: it's an inner join again. Move the condition into the join: <code>ON o.customer_id = c.id AND o.status = 'paid'</code>."}],
sum:`<p>Tables are split so each fact is stored once, and <b>joins</b> put them back together. An <b>INNER JOIN</b> keeps only pairs that match on both sides. A <b>LEFT JOIN</b> keeps every row of the left table and fills the right side with NULL when nothing matches. A <b>CROSS JOIN</b> pairs everything, and a <b>self join</b> relates rows of one table (employee → manager) using two aliases.</p><p>Three patterns come up constantly. The <b>anti-join</b> ("customers with no orders"): LEFT JOIN … WHERE right.id IS NULL, or NOT EXISTS; avoid NOT IN when the subquery can return NULL. Conditions on the right table of a LEFT JOIN go in <b>ON</b>, not WHERE, or the NULL rows are filtered out. And joins <b>multiply rows</b>: joining a one-to-many relationship repeats the "one" side, which inflates sums, so aggregate first. Inside the engine, joins run as nested loops (with an index), hash joins or merge joins.</p>`,
gl:[["join","Combining rows of two tables using a condition, usually key = foreign key."],["INNER JOIN","Keeps only row pairs that satisfy the join condition."],["LEFT JOIN","Keeps every left row; right-side columns are NULL where nothing matches."],["anti-join","Rows of A with no match in B: LEFT JOIN … IS NULL, or NOT EXISTS."],["self join","Joining a table to itself under two aliases."],["CROSS JOIN","Every combination of rows from both tables."],["hash join","Build a hash table from one input, probe it with the other."],["fan-out","Rows multiplying when joining a one-to-many relationship."]],
exr:"xe12",
vbest:{y:"_2t18Hy9Z0Y",t:"CS50 SQL - Lecture 1 - Relating",c:"CS50",m:"1:41:40"},
vmore:[["CS50 SQL lecture 1 notes","https://cs50.harvard.edu/sql/notes/1/","relationships, subqueries, joins and sets written up with every example"],["CS50's Introduction to Databases with SQL","https://cs50.harvard.edu/sql/","the full course; problem set 1 practises joins"]]});

MORE({id:"db.groupby",
hook:{s:`<p>The sales director asks for "revenue per city, only cities above 1,000, and include cities with no sales yet, so we can see where to push". The analyst's first try, <code>WHERE SUM(amount) &gt; 1000</code>, is rejected with an error. The second try runs, but the cities with no sales are nowhere to be seen.</p>`,
 q:`How do you turn thousands of rows into one line per group, filter on the totals, and still keep the groups that have nothing in them?`,
 a:`how GROUP BY puts rows into buckets and aggregates (COUNT, SUM, AVG, MIN, MAX) summarise each bucket, why WHERE filters rows but HAVING filters groups, what COUNT(*) and COUNT(col) really count, and how a LEFT JOIN keeps empty groups.`},
mcq:[["What's the difference between <code>COUNT(*)</code> and <code>COUNT(bonus)</code>?",["<code>COUNT(bonus)</code> leaves out the rows in which bonus is NULL","<code>COUNT(bonus)</code> counts each different bonus only once","<code>COUNT(bonus)</code> adds up the bonuses instead of counting them"],0,"COUNT(*) counts rows. COUNT(column), SUM, AVG, MIN and MAX ignore NULLs, which is also why AVG(bonus) averages only the people who have a bonus. To count each different bonus once, you'd write COUNT(DISTINCT bonus)."],
 ["What's wrong with <code>SELECT dept, name, MAX(salary) FROM emp GROUP BY dept</code>?",["<code>name</code> is neither grouped nor aggregated","<code>dept</code> is selected although it's already grouped","<code>MAX(salary)</code> can't be used together with GROUP BY"],0,"Each group becomes one row, so every selected column must be in GROUP BY or inside an aggregate. PostgreSQL refuses this query, and so does MySQL with its default settings. SQLite runs it and, only because there's a single MAX, takes the name from the row with that salary. Don't rely on that in other databases."],
 ["How do you count orders per customer, including customers with zero orders?",["<code>customers LEFT JOIN orders</code>, then <code>COUNT(o.id)</code> per customer","<code>customers LEFT JOIN orders</code>, then <code>COUNT(*)</code> per customer","<code>orders LEFT JOIN customers</code>, then <code>COUNT(o.id)</code> per customer"],0,"Customers with no orders don't appear in the orders table at all, so start from customers: a LEFT JOIN keeps every row of its left table. COUNT(o.id) gives 0 for them, while COUNT(*) would count the NULL row as 1."],
 ["In what order do WHERE, GROUP BY and HAVING run?",["WHERE, then GROUP BY, then HAVING","GROUP BY, then WHERE, then HAVING","WHERE, then HAVING, then GROUP BY"],0,"WHERE filters single rows, GROUP BY forms the groups, and HAVING filters the groups. That's why an aggregate like SUM(amount) can't appear in WHERE: the groups don't exist yet. Conditions on single rows belong in WHERE (it's also cheaper: fewer rows to group)."],
 {k:"out",code:R`import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE e(name TEXT, dept TEXT, bonus INT)")
con.executemany("INSERT INTO e VALUES (?, ?, ?)",
                [("Ann", "eng", 10), ("Bo", "eng", None), ("Cy", "ops", 5), ("Di", None, None)])
sql = "SELECT COUNT(*), COUNT(bonus), COUNT(DISTINCT dept), AVG(bonus) FROM e"
print(con.execute(sql).fetchone())`,a:"(4, 2, 2, 7.5)",why:"There are 4 rows, but only 2 have a bonus. COUNT(DISTINCT dept) counts the different non-NULL values: eng and ops. AVG ignores NULLs, so it's (10 + 5) / 2."},
 {k:"out",code:R`import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE o(cust TEXT, amount INT)")
con.executemany("INSERT INTO o VALUES (?, ?)",
                [("a", 50), ("b", 70), ("a", 80), ("c", 200), ("b", 10)])
sql = """SELECT cust, COUNT(*), SUM(amount) FROM o
         GROUP BY cust HAVING SUM(amount) >= 100 ORDER BY cust"""
for row in con.execute(sql):
    print(row)`,a:"('a', 2, 130)\n('c', 1, 200)",why:"The groups are a (50 + 80 = 130), b (70 + 10 = 80) and c (200). HAVING keeps the groups whose total is at least 100, so b is dropped."},
 {k:"val",q:"Which emails appear more than once?",code:R`import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE people(id INT, email TEXT)")
con.executemany("INSERT INTO people VALUES (?, ?)",
                [(1, "a@x.com"), (2, "b@x.com"), (3, "a@x.com"),
                 (4, "c@x.com"), (5, "b@x.com"), (6, "a@x.com")])
sql = "SELECT email FROM people GROUP BY email HAVING COUNT(*) > 1 ORDER BY email"
answer = [r[0] for r in con.execute(sql)]`,a:["['a@x.com', 'b@x.com']"],ev:"answer",why:"Group by email and keep groups with more than one row: a@x.com appears 3 times and b@x.com twice. This is the classic \"find duplicates\" query."},
 {k:"pick",q:"Which line makes this query fail?",code:R`SELECT dept, AVG(salary)
FROM employees
WHERE AVG(salary) > 100
GROUP BY dept`,o:["line 1","line 2","line 3","line 4"],a:2,why:"WHERE runs before grouping, so there is no average to compare yet. A condition on an aggregate goes in HAVING, after GROUP BY: <code>GROUP BY dept HAVING AVG(salary) &gt; 100</code>."}],
sum:`<p><b>GROUP BY</b> puts rows that share a value into buckets, and an <b>aggregate</b> turns each bucket into one row: COUNT, SUM, AVG, MIN, MAX. Every selected column must be grouped or aggregated. The logical order is WHERE (filter rows) → GROUP BY → <b>HAVING</b> (filter groups) → SELECT → ORDER BY, so conditions on totals go in HAVING, and row conditions in WHERE.</p><p>Watch the NULLs. <b>COUNT(*)</b> counts rows, <b>COUNT(col)</b> counts non-NULL values, <b>COUNT(DISTINCT col)</b> counts different values, and AVG/SUM ignore NULLs. Groups with no rows don't exist in the data, so to show "zero" groups start from the table that lists every group and LEFT JOIN the facts, counting a right-side column and wrapping sums in COALESCE(…, 0).</p>`,
gl:[["GROUP BY","Collects rows with equal values into groups, one output row per group."],["aggregate function","Reduces many values to one: COUNT, SUM, AVG, MIN, MAX."],["HAVING","Filters groups after aggregation."],["COUNT(*)","The number of rows, NULLs included."],["COUNT(col)","The number of non-NULL values in a column."],["COUNT(DISTINCT col)","The number of different non-NULL values."]],
exr:"xe13",
vbest:{y:"x2_mOJ3skSc",t:"SQL Group By: An Explanation and How To Use It",c:"Database Star",m:"5:05"},
vmore:[["SQL GROUP BY and HAVING: The Complete Guide","https://www.databasestar.com/sql-group-by/","the written guide, with many more examples"],["SQL COUNT Function Explained with Examples","https://www.databasestar.com/sql-count/","COUNT(*), COUNT(col) and COUNT(DISTINCT) side by side"]]});

MORE({id:"db.window",
hook:{s:`<p>HR wants a table with every employee, their rank inside their own team, and how far they are above or below the team's average salary. Finance wants revenue by day with a running total and the change from the day before. GROUP BY can produce the team averages, but then the individual employees disappear into one row per team.</p>`,
 q:`How do you compute a value from related rows (a rank, a team average, a running total, yesterday's number) while keeping every row?`,
 a:`window functions: OVER with PARTITION BY and ORDER BY, the ranking functions (ROW_NUMBER, RANK, DENSE_RANK), running totals and moving averages with frames, LAG and LEAD for neighbours, and the top-N-per-group pattern.`},
mcq:[["How is a window function different from GROUP BY?",["It keeps every row and adds a value computed from related rows","It returns one row per group, but sorts the groups as well","It runs before WHERE, so it also sees rows that are filtered out"],0,"<code>AVG(salary) OVER (PARTITION BY dept)</code> puts the department average next to each employee; <code>GROUP BY dept</code> returns one row per department. Both work only on the rows that WHERE has kept."],
 ["Why can't you write <code>WHERE rn = 1</code> in the same query that defines <code>rn</code> with ROW_NUMBER()?",["WHERE runs before the row numbers are computed","WHERE needs an index on the column it compares","WHERE is for groups; single rows are filtered with HAVING"],0,"Like aggregates, window functions run late (after WHERE, GROUP BY and HAVING). Wrap the query and filter outside: <code>SELECT … FROM (…) WHERE rn = 1</code>."],
 ["What does PARTITION BY do inside OVER?",["It starts the calculation again for each group","It turns each group into a single row of the result","It sorts the rows inside each group"],0,"Without PARTITION BY the whole result is one window; with it, ranks, running totals and averages start again for each partition, for example for each department. Every row stays in the result. Sorting is the job of ORDER BY inside OVER."],
 ["What does <code>AVG(x) OVER (ORDER BY day ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)</code> compute?",["The average of this row and the two rows before it","The average of the two rows before this one, without it","The average of the rows from the start up to this one"],0,"The frame clause limits the window to nearby rows: a 3-row moving average. On the first rows the frame is simply shorter."],
 {k:"out",code:R`import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE s(name TEXT, pay INT)")
con.executemany("INSERT INTO s VALUES (?, ?)", [("a", 300), ("b", 200), ("c", 200), ("d", 100)])
sql = """SELECT name, RANK() OVER (ORDER BY pay DESC),
                DENSE_RANK() OVER (ORDER BY pay DESC)
         FROM s ORDER BY name"""
for row in con.execute(sql):
    print(row)`,a:"('a', 1, 1)\n('b', 2, 2)\n('c', 2, 2)\n('d', 4, 3)",why:"Ties share a rank in both. RANK then skips (two people at 2, so the next is 4), while DENSE_RANK doesn't (the next is 3). ROW_NUMBER would give every row a different number."},
 {k:"out",code:R`import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE d(day INT, amount INT)")
con.executemany("INSERT INTO d VALUES (?, ?)", [(1, 5), (2, 3), (3, 4), (4, 10)])
sql = """SELECT day, SUM(amount) OVER (ORDER BY day),
                amount - LAG(amount) OVER (ORDER BY day)
         FROM d ORDER BY day"""
for row in con.execute(sql):
    print(row)`,a:"(1, 5, None)\n(2, 8, -2)\n(3, 12, 1)\n(4, 22, 6)",why:"With ORDER BY inside OVER, SUM becomes a running total: 5, 8, 12, 22. LAG reads the previous row's amount; the first day has no previous row, so the change is NULL (None)."},
 {k:"val",q:"Who is the top earner in each department?",code:R`import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE e(id INT, name TEXT, dept TEXT, pay INT)")
con.executemany("INSERT INTO e VALUES (?, ?, ?, ?)", [(1, "Zoe", "eng", 200),
                (2, "Yan", "eng", 200), (3, "Will", "ops", 120), (4, "Vic", "ops", 130)])
sql = """SELECT name FROM (SELECT name, dept, ROW_NUMBER() OVER
           (PARTITION BY dept ORDER BY pay DESC, id) AS rn FROM e)
         WHERE rn = 1 ORDER BY dept"""
answer = [r[0] for r in con.execute(sql)]`,a:["['Zoe', 'Vic']"],ev:"answer",why:"Each department is numbered separately, highest pay first. Zoe and Yan tie in eng, and the tie-breaker (smaller id) picks Zoe. In ops, Vic earns more than Will."},
 {k:"pick",q:"Which line makes this query fail?",code:R`SELECT name, dept,
       RANK() OVER (PARTITION BY dept ORDER BY salary DESC) AS rnk
FROM employees
WHERE rnk <= 3`,o:["line 1","line 2","line 3","line 4"],a:3,why:"WHERE runs before the window function, so <code>rnk</code> doesn't exist yet. Put the ranking in a subquery or CTE and filter <code>rnk &lt;= 3</code> outside."}],
sum:`<p>A <b>window function</b> computes a value for each row from a set of related rows (its window) <i>without</i> collapsing them. The window is set with <code>OVER (PARTITION BY … ORDER BY … [frame])</code>: PARTITION BY restarts the calculation per group, ORDER BY orders the rows inside it, and a frame such as <code>ROWS BETWEEN 2 PRECEDING AND CURRENT ROW</code> limits it to nearby rows. Any aggregate can be used this way: <code>AVG(salary) OVER (PARTITION BY dept)</code> puts the team average next to each person, and <code>SUM(x) OVER (ORDER BY day)</code> is a running total.</p><p>The ranking functions differ only on ties: <b>ROW_NUMBER</b> always gives distinct numbers (add a tie-breaker so it's deterministic), <b>RANK</b> shares and then skips, and <b>DENSE_RANK</b> shares without gaps. <b>LAG</b> and <b>LEAD</b> read the previous or next row. Window functions run after WHERE, so "top N per group" means ranking in a CTE or subquery and filtering outside.</p>`,
gl:[["window function","Computes a value for each row from related rows, keeping every row."],["OVER","The clause that defines a window function's window."],["PARTITION BY","Splits the rows into groups whose windows are computed separately."],["ROW_NUMBER","1, 2, 3 … with no ties."],["RANK / DENSE_RANK","Ties share a rank; RANK leaves gaps after ties, DENSE_RANK doesn't."],["LAG / LEAD","The value from the previous / next row in the window order."],["frame","The subset of the window used for each row, e.g. the 2 rows before and the current one."]],
exr:"xe14",
vbest:{y:"Ww71knvhQ-s",t:"SQL Window Function | How to write SQL Query using RANK, DENSE RANK, LEAD/LAG | SQL Queries Tutorial",c:"techTFQ",m:"24:55"},
vmore:[["SQL Window Function: Frame Clause, CUME_DIST (part 2)","https://www.youtube.com/watch?v=zAmJPdZu8Rg","the follow-up: frames, FIRST_VALUE, LAST_VALUE, NTILE and running calculations"],["techTFQ blog","https://techtfq.com/blog","the datasets and queries from the videos"]]});

MORE({id:"db.cte",
hook:{s:`<p>Two requests arrive on the same morning. A director wants the names of everyone in her part of the company, at any depth: her reports, their reports, and so on down. Finance wants revenue for <i>every</i> day of the month, with a 0 on days nobody bought anything. A join only goes one level deep for each copy of the table, and the orders table has no rows at all for quiet days.</p>`,
 q:`How do you build a query in readable steps, test "does a matching row exist", and walk a hierarchy of unknown depth or generate rows that aren't in any table?`,
 a:`CTEs (WITH name AS (…)) to name steps, scalar and correlated subqueries, EXISTS and the NOT IN + NULL trap, and recursive CTEs: an anchor query plus a step that refers to itself, repeated until no new rows appear.`},
mcq:[["What is a CTE?",["A named subquery that you can use like a table in one query","A saved query that later queries can use like a table","A copy of a table that stays until the connection closes"],0,"<code>WITH totals AS (SELECT …) SELECT … FROM totals</code>: the name exists only for that one query. It makes multi-step queries readable, much like helper variables in code. A query that's saved for later use is a view, and a table that lasts as long as the connection is a temporary table."],
 ["<code>employees.manager_id</code> contains a NULL (the top boss). What does <code>SELECT name FROM employees WHERE id NOT IN (SELECT manager_id FROM employees)</code> return?",["No rows at all","Everyone who manages nobody","An error"],0,"<code>x NOT IN (1, 2, NULL)</code> means x ≠ 1 AND x ≠ 2 AND x ≠ NULL, and x ≠ NULL is unknown, so no row passes. Use NOT EXISTS, or filter the NULLs out of the subquery."],
 ["How does a recursive CTE run?",["It repeats a step on the newest rows until no more are added","It runs the whole query once for every row of the table","It repeats the anchor query until its result stops changing"],0,"The anchor (e.g. the top boss) seeds the result. Each round, the recursive part finds rows linked to the previous round (their reports). When a round produces no rows, it stops."],
 ["What makes a subquery <i>correlated</i>?",["It uses a column of the outer query","It reads the same table as the outer query","It returns a single value to the outer query"],0,"<code>WHERE amount &gt; (SELECT AVG(amount) FROM orders o2 WHERE o2.customer_id = o.customer_id)</code> uses the outer row's customer, so logically it runs once per outer row. An uncorrelated subquery such as <code>(SELECT MAX(salary) FROM employees)</code> runs once, even if the outer query reads the same table."],
 {k:"out",code:R`import sqlite3

con = sqlite3.connect(":memory:")
sql = """WITH RECURSIVE n(x) AS (
           SELECT 1
           UNION ALL
           SELECT x * 2 FROM n WHERE x < 20)
         SELECT x FROM n"""
print([row[0] for row in con.execute(sql)])`,a:"[1, 2, 4, 8, 16, 32]",why:"The condition is checked on the <i>previous</i> row: 16 &lt; 20 is true, so 32 is produced. Then 32 &lt; 20 is false and the recursion stops. The stop test filters the input of a round, not its output."},
 {k:"out",code:R`import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE t(a INT)")
con.execute("CREATE TABLE s(b INT)")
con.executemany("INSERT INTO t VALUES (?)", [(1,), (2,), (3,)])
con.executemany("INSERT INTO s VALUES (?)", [(2,), (None,)])
q1 = "SELECT COUNT(*) FROM t WHERE a NOT IN (SELECT b FROM s)"
q2 = "SELECT COUNT(*) FROM t WHERE NOT EXISTS (SELECT 1 FROM s WHERE s.b = t.a)"
print(con.execute(q1).fetchone()[0])
print(con.execute(q2).fetchone()[0])`,a:"0\n2",why:"NOT IN compares with every value, and comparing with NULL is unknown, so no row qualifies. NOT EXISTS only asks whether a matching row exists; NULL never matches, so 1 and 3 are counted."},
 {k:"val",q:"What is the second highest distinct pay?",code:R`import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE p(pay INT)")
con.executemany("INSERT INTO p VALUES (?)", [(50,), (80,), (80,), (30,)])
sql = "SELECT MAX(pay) FROM p WHERE pay < (SELECT MAX(pay) FROM p)"
answer = con.execute(sql).fetchone()[0]`,a:["50"],ev:"answer",why:"The scalar subquery finds the top pay (80). The outer query takes the largest pay below it, so both 80s are skipped and the answer is 50. With only one distinct pay, MAX over no rows gives NULL."},
 {k:"pick",q:"This query never finishes. Which line needs a condition so the recursion stops?",code:R`WITH RECURSIVE days(d) AS (
    SELECT '2024-01-01'
    UNION ALL
    SELECT date(d, '+1 day') FROM days
)
SELECT d FROM days`,o:["line 1","line 2","line 3","line 4","line 6"],a:3,why:"The recursive step always adds the next day, so a new row appears every round. Add <code>WHERE d &lt; '2024-01-31'</code> on line 4 so a round eventually produces nothing."}],
sum:`<p>A <b>CTE</b> (<code>WITH name AS (…)</code>) names an intermediate result so a query reads as a list of steps: compute the totals, then join them to customers. A <b>subquery</b> is a query inside another one: a scalar subquery returns one value (<code>salary &lt; (SELECT MAX(salary) …)</code>), and a <b>correlated</b> subquery uses the outer row's columns, so it's evaluated per row. <b>EXISTS</b> asks whether any matching row exists. Prefer <code>NOT EXISTS</code> to <code>NOT IN</code>: if the subquery returns a NULL, NOT IN matches nothing.</p><p>A <b>recursive CTE</b> has an <b>anchor</b> query (the starting rows) and a recursive part that joins back to the CTE itself, combined with UNION ALL. Each round adds rows linked to the previous round, and it stops when a round adds none. That walks trees of any depth (org charts, category paths, chains of command) and generates series such as a calendar to LEFT JOIN against. Always make sure the step eventually produces nothing: a WHERE on the counter or the data's own end.</p>`,
gl:[["CTE","A named subquery written with WITH and used like a table in one query."],["subquery","A query nested inside another query."],["correlated subquery","A subquery that refers to the outer row, so it's evaluated per row."],["EXISTS","True if the subquery returns at least one row."],["NOT IN trap","If the list contains NULL, <code>x NOT IN (…)</code> is never true."],["recursive CTE","WITH RECURSIVE: an anchor plus a step that refers to the CTE itself, repeated until no new rows appear."],["anchor","The non-recursive starting query of a recursive CTE."]],
exr:"xe15",
vbest:{y:"QNfnuK-1YYY",t:"SQL WITH Clause | How to write SQL Queries using WITH Clause | SQL CTE (Common Table Expression)",c:"techTFQ",m:"24:48"},
vmore:[["Recursive SQL Queries Tutorial | Learn to write SQL Queries using Recursion","https://www.youtube.com/watch?v=7hZYh9qXxe4","recursive CTEs step by step: number series, org charts and hierarchy levels"],["REAL SQL Interview Problem | Hierarchical data in SQL","https://www.youtube.com/watch?v=LZGaRcDxj8I","a recursive interview question on a manager hierarchy"]]});

MORE({id:"db.er",
hook:{s:`<p>The product spec says: "Customers place orders. An order contains several products, each with a quantity. A product can appear in many orders." Before any query can be written, someone has to decide which tables exist, which columns they hold and how they point at each other. Get it wrong (say, a <code>product_id</code> column on orders) and an order can only ever hold one product, or every new product means a schema change.</p>`,
 q:`How do you turn a description of a feature into tables, and where does each foreign key go?`,
 a:`entities, attributes and relationships; one-to-many with the foreign key on the "many" side; many-to-many with a junction table (which also holds facts about the link, like quantity); one-to-one; and the constraints (PRIMARY KEY, FOREIGN KEY, NOT NULL, UNIQUE, CHECK) that make the database enforce the model.`},
mcq:[["One customer has many orders. Where does the foreign key go?",["On orders: a customer_id column","On customers: an order_id column","In both tables"],0,"Each order belongs to exactly one customer, so each order row can store one customer_id. A customer can't store \"many\" order ids in one column."],
 ["Students take many courses, and each course has many students. How do you model it?",["A third table, enrolments, with a student_id and a course_id","A course_id column on students and a student_id column on courses","A list of course ids in one text column on students"],0,"Many-to-many needs a third table (a junction table) with one row per pairing and a foreign key to each side. Its primary key is usually the pair (student_id, course_id), which also stops duplicate enrolments."],
 ["Each order can contain several products, with a quantity for each. Where does <code>quantity</code> belong?",["On order_items, which links orders to products","On products, next to each product's price","On orders, next to the customer id and the date"],0,"Quantity describes the link (this product in this order), not the order alone or the product alone, so it lives on the junction row."],
 ["Each user has at most one profile and each profile belongs to one user. Which design enforces that?",["<code>profiles.user_id</code> as a foreign key with UNIQUE","<code>profiles.user_id</code> as a foreign key with an index","<code>users.profile_id</code> as a plain foreign key"],0,"A one-to-one relationship is a one-to-many with the \"many\" side limited to one: UNIQUE makes a second profile for the same user fail. A normal index or a plain foreign key allows the same value twice. Add NOT NULL so that every profile has a user. Keeping the profile's columns in the users table works too."],
 {k:"out",code:R`import sqlite3

con = sqlite3.connect(":memory:")
con.execute("PRAGMA foreign_keys = ON")
con.execute("CREATE TABLE a(id INTEGER PRIMARY KEY)")
con.execute("CREATE TABLE b(id INTEGER PRIMARY KEY, a_id INTEGER REFERENCES a(id))")
con.execute("INSERT INTO a VALUES (1)")
for a_id in [1, 2, None]:
    try:
        con.execute("INSERT INTO b(a_id) VALUES (?)", (a_id,))
        print(a_id, "ok")
    except sqlite3.IntegrityError:
        print(a_id, "rejected")`,a:"1 ok\n2 rejected\nNone ok",why:"With foreign keys switched on (SQLite needs the PRAGMA), a reference to a missing row (2) is rejected. A NULL reference is allowed: if every b must have an a, the column also needs NOT NULL."},
 {k:"out",code:R`import sqlite3

con = sqlite3.connect(":memory:")
con.execute("""CREATE TABLE enroll(student INT, course TEXT,
               PRIMARY KEY (student, course))""")
con.executemany("INSERT INTO enroll VALUES (?, ?)", [(1, "sql"), (1, "py"), (2, "sql")])
try:
    con.execute("INSERT INTO enroll VALUES (1, 'sql')")
except sqlite3.IntegrityError:
    print("duplicate")
for row in con.execute("SELECT course, COUNT(*) FROM enroll GROUP BY course ORDER BY course"):
    print(row)`,a:"duplicate\n('py', 1)\n('sql', 2)",why:"The composite primary key makes each (student, course) pair unique, so enrolling student 1 in sql twice fails. Counting rows per course then gives true head counts."},
 {k:"val",q:"Normalised into students, courses and enrolments tables, how many rows does each table get?",code:R`pairs = [("Ali", "SQL"), ("Ali", "Python"), ("Bea", "SQL"),
         ("Cy", "Python"), ("Bea", "Python"), ("Ali", "SQL")]
students = {s for s, _ in pairs}
courses = {c for _, c in pairs}
enrolments = set(pairs)
answer = (len(students), len(courses), len(enrolments))`,a:["(3, 2, 5)"],ev:"answer",why:"Each entity appears once in its own table: 3 students, 2 courses. The junction table holds one row per distinct pairing; the repeated (Ali, SQL) is the same enrolment, so there are 5."},
 {k:"pick",q:"A post has many comments. Which line puts the relationship on the wrong side?",code:R`CREATE TABLE posts(
    id INTEGER PRIMARY KEY,
    title TEXT NOT NULL,
    comment_id INTEGER REFERENCES comments(id)
);
CREATE TABLE comments(id INTEGER PRIMARY KEY, body TEXT NOT NULL);`,o:["line 2","line 3","line 4","line 6"],a:2,why:"With comment_id on posts, a post could have only one comment. The foreign key belongs on the \"many\" side: <code>comments.post_id REFERENCES posts(id)</code>."}],
sum:`<p><b>Data modelling</b> turns a feature description into tables. The nouns are <b>entities</b> (customer, order, product), which become tables. Their facts are <b>attributes</b>, which become columns. The verbs between them are <b>relationships</b>, which become foreign keys. An <b>ER diagram</b> draws exactly this: boxes for entities and lines marked with cardinalities.</p><p>The cardinality decides the shape. <b>One-to-many</b>: the foreign key goes on the "many" side (<code>orders.customer_id</code>). <b>Many-to-many</b>: a <b>junction table</b> with a foreign key to each side, a composite primary key, and any facts about the link itself (quantity, grade, role). <b>One-to-one</b>: a foreign key with UNIQUE, or simply the same table. Then let the database enforce the model with constraints: PRIMARY KEY, FOREIGN KEY (switched on in SQLite with <code>PRAGMA foreign_keys = ON</code>), NOT NULL, UNIQUE and CHECK.</p>`,
gl:[["entity","A thing the system stores facts about; becomes a table."],["attribute","A fact about an entity; becomes a column."],["cardinality","How many of one entity relate to the other: 1:1, 1:N or M:N."],["foreign key","A column that must match a key in another table."],["junction table","A table that links two others in a many-to-many relationship."],["composite key","A primary key made of several columns, like (student_id, course_id)."],["constraint","A rule the database enforces: NOT NULL, UNIQUE, CHECK, PRIMARY KEY, FOREIGN KEY."]],
exr:"xe16",
vbest:{y:"LowjDtiNlk4",t:"Entity Relationship Diagrams",c:"Decomplexify",m:"20:32"},
vmore:[["10 Relational Database Mistakes, Ranked","https://www.youtube.com/watch?v=mD1gdCM3hnw","common modelling mistakes and how to avoid them"]]});

MORE({id:"db.normalization",
hook:{s:`<p>The orders spreadsheet has columns order id, customer, customer city, product, price. Ann moves from London to Leeds, someone edits two of her five rows, and now the data says she lives in both cities. Then her only order is cancelled, the row is deleted, and the company forgets she exists. A shop without orders yet can't be recorded at all. None of this is a bug in the code: it comes from the shape of the table.</p>`,
 q:`Which table shapes cause these update, insert and delete anomalies, and how do you split them so each fact is stored once?`,
 a:`functional dependencies ("customer → city"), the normal forms 1NF, 2NF and 3NF (the key, the whole key and nothing but the key), BCNF in one line, lossless splitting, and when denormalising on purpose is worth the cost.`},
mcq:[["A customer's city is copied onto each of their orders. Someone updates it on one order only. What is this called?",["An update anomaly: two copies of the same fact now disagree","An insert anomaly: a fact can't be stored without an order","A lost update: one write overwrites another made at the same time"],0,"When a fact is stored in many rows, every change must touch all of them, and missing one leaves the data contradicting itself. Storing the city once, in customers, removes the problem."],
 ["A <code>phones</code> column holds values like <code>'555-1234, 555-9876'</code>. Which normal form does that break?",["1NF: the values in the column aren't atomic","2NF: the column depends on only part of the key","3NF: the column depends on another non-key column"],0,"Atomic means one value per cell. You can't index, join or constrain a single number inside a comma list. 1NF moves each number into its own row, e.g. phones(customer_id, phone)."],
 ["order_items has the key (order_id, product_id) and also a product_name column. What is wrong?",["product_name depends on only part of the key, which breaks 2NF","product_name depends on a non-key column, which breaks 3NF","Nothing: product_name depends on the key, as it should"],0,"The name depends on product_id alone, a partial dependency: 2NF asks for the whole key. The same product name is then repeated in every order that contains it. It belongs in products, keyed by product_id."],
 ["When is denormalising (storing a copy, such as an order count on customers) a reasonable choice?",["When reads far outnumber writes and the join or count is too slow","When writes far outnumber reads and each update takes too long","When a fact has to be correct in every place the moment it changes"],0,"Denormalisation trades write work and the risk of drift for faster reads. Do it on purpose, for a measured need, with triggers, jobs or application code that keep the copy correct."],
 {k:"out",code:R`import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE flat(student TEXT, teacher TEXT, email TEXT)")
con.executemany("INSERT INTO flat VALUES (?, ?, ?)",
                [("ana", "Lee", "lee@uni"), ("ben", "Lee", "lee@uni")])
con.execute("UPDATE flat SET email = 'lee@new' WHERE student = 'ana'")
sql = "SELECT DISTINCT email FROM flat WHERE teacher = 'Lee' ORDER BY email"
print(con.execute(sql).fetchall())`,a:"[('lee@new',), ('lee@uni',)]",why:"The teacher's email is a fact about the teacher, but it's stored once per student. The update touched only Ana's row, so teacher Lee now has two emails. A teachers table would hold it once."},
 {k:"out",code:R`rows = [("c1", "Oslo", 10), ("c1", "Oslo", 30), ("c2", "Rome", 10)]

def holds(a, b):
    seen = {}
    for r in rows:
        if seen.setdefault(r[a], r[b]) != r[b]:
            return False
    return True

print(holds(0, 1), holds(2, 0), holds(1, 0))`,a:"True False True",why:"customer → city holds (c1 is always Oslo). amount → customer fails: 10 belongs to both c1 and c2. city → customer happens to hold in this small sample, which shows that data can only disprove a dependency; whether it's a real rule comes from the business."},
 {k:"val",q:"Ann moves city. How many rows must change in the flat table, and how many in the normalised one?",code:R`import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE flat(order_id INT, customer TEXT, city TEXT);
INSERT INTO flat VALUES (1, 'Ann', 'London'), (2, 'Ann', 'London'),
                        (3, 'Bob', 'Paris'), (4, 'Ann', 'London');
CREATE TABLE customers(name TEXT PRIMARY KEY, city TEXT);
INSERT INTO customers VALUES ('Ann', 'London'), ('Bob', 'Paris');
""")
a = con.execute("UPDATE flat SET city = 'Leeds' WHERE customer = 'Ann'").rowcount
b = con.execute("UPDATE customers SET city = 'Leeds' WHERE name = 'Ann'").rowcount
answer = (a, b)`,a:["(3, 1)"],ev:"answer",why:"In the flat table the city is copied onto each of Ann's three orders, so all three must change. In the normalised design it's stored once, so one row changes, and there's no way to miss a copy."},
 {k:"pick",q:"Which column breaks 3NF in this table?",code:R`CREATE TABLE orders(
    id INTEGER PRIMARY KEY,
    customer_id INTEGER NOT NULL,
    customer_city TEXT,
    amount INTEGER NOT NULL
);`,o:["line 2","line 3","line 4","line 5"],a:2,why:"customer_city depends on customer_id, which isn't the key: a transitive dependency (id → customer_id → city). Move the city to customers and join when you need it."}],
sum:`<p><b>Normalisation</b> means storing each fact exactly once, so changes can't make the data contradict itself. A flat table that repeats facts suffers <b>anomalies</b>: an <b>update anomaly</b> (change one copy and miss others), an <b>insert anomaly</b> (you can't record a customer until they order) and a <b>delete anomaly</b> (deleting the last order loses the customer). The rules use <b>functional dependencies</b>: A → B means rows that agree on A always agree on B.</p><p><b>1NF</b>: atomic values, no lists or repeating columns. <b>2NF</b>: no column depends on just part of a composite key. <b>3NF</b>: no column depends on another non-key column. In one line: every column depends on "the key, the whole key, and nothing but the key". <b>BCNF</b> tightens this: the left side of every dependency must be a key. To fix a violation, split on the dependency (customer → city becomes customers(customer, city)) in a <b>lossless</b> way, so joining back gives the original rows. <b>Denormalise</b> on purpose for read-heavy cases, and keep the copies in sync.</p>`,
gl:[["functional dependency","A → B: rows that agree on A always agree on B."],["update anomaly","Changing one copy of a repeated fact leaves other copies stale."],["1NF","Every cell holds one atomic value; no repeating groups."],["2NF","No column depends on only part of a composite key."],["3NF","No column depends on another non-key column."],["BCNF","The left side of every non-trivial dependency is a superkey."],["lossless split","A decomposition whose tables join back to exactly the original rows."],["denormalisation","Storing copies on purpose for faster reads, at the cost of keeping them in sync."]],
exr:"xe17",
vbest:{y:"GFQaEYEc8_8",t:"Learn Database Normalization - 1NF, 2NF, 3NF, 4NF, 5NF",c:"Decomplexify",m:"28:34"},
vmore:[["Database Keys Made Easy - Primary, Foreign, Candidate, Surrogate, & Many More","https://www.youtube.com/watch?v=8wUUMOKAK-c","the candidate and super keys that the normal forms are defined with"]]});

MORE({id:"db.indexes",
hook:{s:`<p>The login query <code>SELECT * FROM users WHERE email = ?</code> took 2 ms when the app had a thousand users. With twenty million it takes four seconds, and the database CPU is pegged. Nothing in the query changed; the database simply reads every row to find one. One <code>CREATE INDEX</code> statement brings it back to a millisecond, but adding an index for every column would make every signup slower.</p>`,
 q:`How does an index turn a full table scan into a few page reads, which columns should it cover and in which order, and what does each index cost?`,
 a:`B-tree indexes and why they're only a few levels deep, the leftmost-prefix rule for composite indexes, covering indexes, the cases where the index can't be used (functions on the column, leading wildcards, low selectivity), and the write and storage cost.`},
mcq:[["There is an index on <code>(a, b)</code>. Which WHERE clause can search it?",["<code>a = 1</code> (and also <code>a = 1 AND b = 2</code>)","<code>b = 2</code> on its own","None of them; composite indexes only help ORDER BY"],0,"The index is sorted by a, then by b within each a, like a phone book sorted by last name, then first name. Without a value for a, the b values are scattered all over it."],
 ["What gets worse when you add an index?",["Inserts get slower, and the index itself takes up storage","Full table scans get slower, as each row becomes longer","Nothing, apart from the one-time work of building it"],0,"An index is a separate sorted structure. The rows stay as they are, but inserts, updates and deletes have to keep it up to date. An UPDATE or DELETE can still gain overall, if the index helps it to find its rows. Add the indexes your real queries need, and drop unused ones."],
 ["Why can't <code>WHERE name LIKE '%son'</code> use a B-tree index on name?",["The index is sorted by the first letters, and here they can be anything","<code>LIKE</code> compares text, and a B-tree index answers <code>=</code>, not patterns","The index stores the first few letters of a name, not the last ones"],0,"The index holds whole names, sorted from the first letter on. <code>LIKE 'son%'</code> is one range in it (from 'son' up to 'soo'), but <code>'%son'</code> could start with anything, so the whole index or table must be checked. A trigram index, or an index on the reversed name, handles that case."],
 ["What is a covering index?",["An index that holds every column a query needs","An index that holds every column of the table","An index that holds an entry for every row of the table"],0,"With an index on (customer_id, created), <code>SELECT created FROM orders WHERE customer_id = 7</code> can be answered from the index alone. SQLite shows this as USING COVERING INDEX."],
 {k:"out",code:R`import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE users(id INTEGER PRIMARY KEY, email TEXT)")
con.executemany("INSERT INTO users(email) VALUES (?)", [("u%d@x.com" % i,) for i in range(100)])
q = "EXPLAIN QUERY PLAN SELECT id FROM users WHERE email = 'u5@x.com'"

def kind():
    return "SEARCH" if any("SEARCH" in row[-1] for row in con.execute(q)) else "SCAN"

print(kind())
con.execute("CREATE INDEX idx_email ON users(email)")
print(kind())`,a:"SCAN\nSEARCH",why:"Without an index, SQLite must SCAN the whole table. After CREATE INDEX, the plan SEARCHes the B-tree for that email: a few page reads instead of every row."},
 {k:"out",code:R`def levels(n, f):
    h, cap = 1, f
    while cap < n:
        cap *= f
        h += 1
    return h

print(levels(10 ** 9, 2), levels(10 ** 9, 100), levels(10 ** 9, 500))`,a:"30 5 4",why:"Each level multiplies the reachable keys by the fan-out. A binary tree needs 30 levels for a billion keys, but a B-tree page holds hundreds of keys, so 4 or 5 page reads are enough. That's why indexes are B-trees and not binary trees."},
 {k:"val",q:"Which of these WHERE clauses can SEARCH the index on (customer_id, created)?",code:R`import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE orders(id INTEGER PRIMARY KEY, customer_id INT, created TEXT)")
con.executemany("INSERT INTO orders VALUES (?, ?, ?)",
                [(i, i % 20, "2024-%02d" % (i % 12 + 1)) for i in range(200)])
con.execute("CREATE INDEX idx ON orders(customer_id, created)")
wheres = ["customer_id = 3",
          "customer_id = 3 AND created > '2024-06'",
          "created > '2024-06'",
          "customer_id + 0 = 3"]
q = "EXPLAIN QUERY PLAN SELECT id FROM orders WHERE "
answer = [any("SEARCH" in row[-1] for row in con.execute(q + w)) for w in wheres]`,a:["[True, True, False, False]"],ev:"answer",why:"The first two use the leftmost column (and then the range on the second). created alone skips the first column, so the index can't be searched. <code>customer_id + 0</code> is an expression, not the column, so the index on customer_id doesn't apply either."},
 {k:"pick",q:"There is an index on <code>users(email)</code>, but this query scans the whole table. Which line is the reason?",code:R`SELECT id, name
FROM users
WHERE lower(email) = 'ann@x.com'
ORDER BY id`,o:["line 1","line 2","line 3","line 4"],a:2,why:"The index is sorted by email, not by lower(email), so wrapping the column in a function hides it from the index. Store emails in lowercase and compare the plain column, or create an expression index on lower(email)."}],
sum:`<p>Without an index, a filter means a <b>full table scan</b>. An <b>index</b> is a separate sorted structure, usually a <b>B-tree</b> (B+ tree), mapping column values to row locations. Each page holds hundreds of keys, so even a billion rows are only about 4 levels deep: a lookup reads a handful of pages. Because it's sorted, the same index serves equality, ranges, <code>ORDER BY</code> and prefix <code>LIKE 'abc%'</code>.</p><p>A <b>composite index</b> on (a, b) is sorted by a, then b. It helps filters on a, or on a and b, but not on b alone: the <b>leftmost-prefix rule</b>. Put equality columns first, then the range or sort column. A <b>covering index</b> holds every column a query needs, so the table isn't touched. The index is ignored when the column is wrapped in a function or expression, when a LIKE pattern starts with a wildcard, or when the filter matches most rows anyway. Every index takes space and slows inserts, because each new row goes into each index too. So index the columns your frequent queries filter, join and sort on, and check with EXPLAIN.</p>`,
gl:[["full table scan","Reading every row to find matches."],["index","A sorted structure mapping column values to rows, for fast lookups."],["B-tree","A balanced, shallow tree of sorted keys; the usual index structure."],["fan-out","How many children each tree page has; hundreds in a B-tree."],["composite index","An index over several columns, sorted by the first, then the next."],["leftmost-prefix rule","A composite index helps only queries that use its leading columns."],["covering index","An index containing every column a query needs."],["selectivity","How small a fraction of rows a filter matches; indexes pay off when it's small."]],
exr:"xe18",
vbest:{y:"qa5-mKVSQHQ",t:"CS50 SQL - Lecture 5 - Optimizing",c:"CS50",m:"1:28:53"},
vmore:[["CS50 SQL lecture 5 notes: Optimizing","https://cs50.harvard.edu/sql/notes/5/","the lecture's notes: indexes, B-trees, covering and partial indexes, with the queries"]]});

MORE({id:"db.explain",
hook:{s:`<p>The posts page got slow. The database log shows 101 queries per page load: one for the posts, then one per post to fetch its author. Elsewhere, page 1 of the admin list loads instantly but page 5,000 takes ten seconds, and a report that filters on <code>strftime('%Y', created)</code> ignores the index on created. Each problem is invisible in the SQL text and obvious in the query plan or the query log.</p>`,
 q:`How do you see what the database actually does with a query, and what are the usual fixes when it does too much work?`,
 a:`the optimiser and EXPLAIN (QUERY PLAN / ANALYZE), the red flags (scans of big tables, temporary sorts, bad row estimates from stale statistics), index-friendly WHERE clauses, the N+1 query problem, and keyset pagination instead of big OFFSETs.`},
mcq:[["What does EXPLAIN (EXPLAIN QUERY PLAN in SQLite) show?",["Which scans, indexes, join order and sorts will be used","How long each step of the query took the last time it was run","Which indexes you should add to make the query faster"],0,"The optimiser picks a plan from statistics about the data, and EXPLAIN shows it. Postgres's EXPLAIN ANALYZE also runs the query and adds real row counts and timings. Finding the slow step and the missing index is still your job."],
 ["A page lists 100 posts, then runs one query per post to fetch its author. What is this, and what is the fix?",["The N+1 query problem: fetch all the authors with one query","The N+1 query problem: add an index on the author's id","A cold cache: keep each author in memory after the first read"],0,"101 round trips cost far more than 2 queries, even when each one is fast. ORMs cause this through lazy loading; the fix is a JOIN or a batched <code>WHERE id IN (…)</code> (eager loading)."],
 ["Why does <code>ORDER BY id LIMIT 20 OFFSET 100000</code> get slow?",["The database reads the first 100,000 rows and throws them away","An OFFSET can't use the index on id, so the whole table is sorted","The database sends all 100,020 rows, and the app keeps the last 20"],0,"OFFSET means \"produce the rows, then skip them\", so the work grows with the page number, even with an index on id. Keyset paging (<code>WHERE id &gt; last_seen ORDER BY id LIMIT 20</code>) starts at the right place in the index, so every page costs the same."],
 ["The plan estimates 10 matching rows, but the query actually returns 2 million. What is the likely cause?",["The statistics about the table's data are out of date","The index on the table no longer fits in memory","The plan counts the pages to read, not the rows"],0,"Plans are chosen from estimates. When the statistics are out of date (after a big import, for example) the optimiser picks plans that suit a much smaller table. Refresh them with ANALYZE."],
 {k:"out",code:R`import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE orders(id INTEGER PRIMARY KEY, status TEXT, created TEXT)")
con.executemany("INSERT INTO orders(status, created) VALUES (?, ?)",
                [(("paid", "open")[i % 2], "2024-%02d" % (i % 12 + 1)) for i in range(100)])
q = "EXPLAIN QUERY PLAN SELECT id FROM orders WHERE status = 'paid' ORDER BY created"
for cols in [None, "status", "status, created"]:
    con.execute("DROP INDEX IF EXISTS i")
    if cols:
        con.execute("CREATE INDEX i ON orders(%s)" % cols)
    plan = " / ".join(row[-1] for row in con.execute(q))
    print(("SEARCH" in plan, "TEMP B-TREE" in plan))`,a:"(False, True)\n(True, True)\n(True, False)",why:"With no index: a scan plus a temporary B-tree to sort. An index on status lets SQLite search, but the matches still need sorting. An index on (status, created) returns the paid orders already in created order, so the sort disappears."},
 {k:"out",code:R`rows = [50, 40, 30, 20, 10]
page1 = rows[0:2]
rows = sorted(rows + [60], reverse=True)
page2_offset = rows[2:4]
last = page1[-1]
page2_keyset = [v for v in rows if v < last][:2]
print(page1, page2_offset, page2_keyset)`,a:"[50, 40] [40, 30] [30, 20]",why:"A new row arrived at the top between the two requests. OFFSET 2 now lands one row earlier and shows 40 again. The keyset version asks for rows after the last one seen (40), so it stays correct, and it's faster too."},
 {k:"val",q:"Which of the two queries can SEARCH the index on created?",code:R`import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE orders(id INTEGER PRIMARY KEY, created TEXT)")
con.executemany("INSERT INTO orders(created) VALUES (?)",
                [("2024-%02d-01" % (i % 12 + 1),) for i in range(100)])
con.execute("CREATE INDEX ic ON orders(created)")
wheres = ["strftime('%Y', created) = '2024'",
          "created >= '2024-01-01' AND created < '2025-01-01'"]
q = "EXPLAIN QUERY PLAN SELECT id FROM orders WHERE "
answer = [any("SEARCH" in row[-1] for row in con.execute(q + w)) for w in wheres]`,a:["[False, True]"],ev:"answer",why:"Both ask for the 2024 orders, but the first wraps created in a function, so the sorted index can't be searched. The second compares the bare column with a range, which is exactly what a B-tree is good at."},
 {k:"pick",q:"This code sends one query per post. Which line causes the N+1 problem?",code:R`posts = db.execute("SELECT id, author_id, title FROM posts").fetchall()
for post_id, author_id, title in posts:
    name = db.execute("SELECT name FROM authors WHERE id = ?", (author_id,)).fetchone()[0]
    print(title, "by", name)`,o:["line 1","line 2","line 3","line 4"],a:2,why:"The query inside the loop runs once per post. Fetch every author in one query (a JOIN with posts, or <code>WHERE id IN (…)</code> with the distinct author ids) and look the names up in a dict."}],
sum:`<p>The <b>optimiser</b> turns SQL into a <b>plan</b> (scan or index search per table, join order and algorithm, sorts), choosing by estimated cost from table statistics. <b>EXPLAIN</b> shows the plan (in SQLite, <code>EXPLAIN QUERY PLAN</code>); Postgres's <b>EXPLAIN ANALYZE</b> runs the query and adds real row counts and timings. Red flags: a SCAN of a big table for a selective filter, a temporary B-tree for ORDER BY, and estimates far from the actual rows (stale statistics: run <b>ANALYZE</b>).</p><p>Common fixes: add or reorder an index (equality columns, then the sort column); keep WHERE clauses <b>index-friendly</b> by comparing bare columns with ranges rather than wrapping them in functions; select only the columns you need. Two application-level problems matter as much: the <b>N+1 query</b> pattern (one query per item in a loop; fix with a JOIN or an IN list), and deep <b>OFFSET</b> paging (fix with <b>keyset pagination</b>, <code>WHERE key &gt; last_seen ORDER BY key LIMIT n</code>). Measure before and after each change.</p>`,
gl:[["optimiser","The part of the database that chooses how to execute a query."],["query plan","The chosen steps: scans, index searches, join order, sorts."],["EXPLAIN","Shows the plan; EXPLAIN ANALYZE also runs the query and reports real numbers."],["statistics","Data about table contents that the optimiser uses to estimate costs; refreshed by ANALYZE."],["sargable","A condition the database can answer with an index, such as a bare column compared with a range."],["N+1 queries","One query for a list plus one more per item, instead of a JOIN or batch."],["keyset pagination","Paging with WHERE key &gt; last_seen instead of OFFSET."]],
exr:"xe19",
vbest:{y:"P7EUFtjeAmI",t:"Postgres Explain Explained - How Databases Prepare Optimal Query Plans to Execute SQL",c:"Hussein Nasser",m:"10:17"},
vmore:[["dont use offset in your SQL","https://www.youtube.com/watch?v=WDJRRNCGIRs","why OFFSET paging slows down as the page number grows, and the keyset alternative"],["what is a database index?","https://www.youtube.com/watch?v=Jemuod4wKWo","how indexes change the plans that EXPLAIN shows"]]});

MORE({id:"db.acid",
hook:{s:`<p>A transfer runs two statements: take 80 from Ann, give 80 to Bob. The server crashes between them. Without transactions, Ann has lost the money and Bob never got it. In the opposite order, the bank has created money from nothing. The same thing happens if the second statement breaks a rule (Ann can't go below zero) instead of crashing. Customers expect both steps to happen, or neither, even if the power goes out.</p>`,
 q:`How does a database make a group of changes happen all together or not at all, keep its rules intact, and still have them after a crash?`,
 a:`transactions (BEGIN, COMMIT, ROLLBACK) and the four ACID properties: atomicity, consistency, isolation and durability; how a write-ahead log provides atomicity and durability; and why transactions should be short.`},
mcq:[["What does <b>atomicity</b> guarantee for a transfer of two UPDATEs?",["That both updates happen, or neither does","That a committed transfer survives a power cut","That two transfers at once don't disturb each other"],0,"If the server crashes before COMMIT, or your program sends ROLLBACK after an error, the database undoes the partial work, so the transfer doesn't stop halfway. Surviving a power cut after the commit is durability, and keeping two transfers apart is isolation."],
 ["What does <b>durability</b> mean, and how is it usually achieved?",["A committed change survives a crash: its log record is on disk before COMMIT returns","A crash leaves no half-done work: the log is used to undo the unfinished part","A change is permanent once its statement has run: it goes straight to the table on disk"],0,"The commit record is forced to disk (fsync) before the commit is acknowledged. After a crash the log is replayed, so committed work isn't lost. Undoing half-done work is atomicity, and before COMMIT nothing is promised yet."],
 ["In ACID, what does <b>consistency</b> refer to?",["Constraints and other rules hold before and after each transaction","The replicas return the same value once a transaction has committed","A row read twice in one transaction has the same value both times"],0,"Rules such as <code>CHECK (balance &gt;= 0)</code>, foreign keys and UNIQUE are enforced: a change that would break one is rejected. Replicas that agree are the \"consistency\" of distributed systems, a different idea. Reading the same value twice is a matter of isolation."],
 ["Why should a transaction never wait for user input?",["It keeps its locks all that time, so others have to wait for them","If the user walks away, the half-done changes become permanent","Its changes are already visible, so others act on unconfirmed data"],0,"Locks taken inside a transaction are held until COMMIT or ROLLBACK, and old row versions can't be cleaned up either. Do the slow work first, then open a short transaction just for the writes. Unfinished changes are hidden from others by default, and they're rolled back if the connection breaks."],
 {k:"out",code:R`import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE acct(name TEXT, bal INT CHECK (bal >= 0))")
con.executemany("INSERT INTO acct VALUES (?, ?)", [("ann", 50), ("bob", 0)])
con.commit()
try:
    with con:
        con.execute("UPDATE acct SET bal = bal + 80 WHERE name = 'bob'")
        con.execute("UPDATE acct SET bal = bal - 80 WHERE name = 'ann'")
except sqlite3.IntegrityError:
    print("failed")
print(con.execute("SELECT name, bal FROM acct ORDER BY name").fetchall())`,a:"failed\n[('ann', 50), ('bob', 0)]",why:"Bob's credit succeeded, but Ann's debit broke the CHECK. <code>with con:</code> wraps the block in a transaction and rolls back on an exception, so Bob's +80 is undone too: all or nothing."},
 {k:"out",code:R`import sqlite3

con = sqlite3.connect(":memory:", isolation_level=None)
con.execute("CREATE TABLE acct(name TEXT, bal INT CHECK (bal >= 0))")
con.executemany("INSERT INTO acct VALUES (?, ?)", [("ann", 50), ("bob", 0)])
try:
    con.execute("UPDATE acct SET bal = bal + 80 WHERE name = 'bob'")
    con.execute("UPDATE acct SET bal = bal - 80 WHERE name = 'ann'")
except sqlite3.IntegrityError:
    print("failed")
print(con.execute("SELECT name, bal FROM acct ORDER BY name").fetchall())`,a:"failed\n[('ann', 50), ('bob', 80)]",why:"With <code>isolation_level=None</code> and no BEGIN, each statement commits on its own. The first one is already permanent when the second fails, so 80 has been created from nothing. Group related writes in one transaction."},
 {k:"val",q:"The server crashed at the end of this log. What does recovery restore?",code:R`log = [("set", 1, "x", 10), ("set", 2, "y", 20), ("commit", 1),
       ("set", 3, "x", 99), ("set", 2, "x", 5), ("commit", 2)]
committed = {rec[1] for rec in log if rec[0] == "commit"}
state = {}
for rec in log:
    if rec[0] == "set" and rec[1] in committed:
        state[rec[2]] = rec[3]
answer = state`,a:["{'x': 5, 'y': 20}"],ev:"answer",why:"Transactions 1 and 2 have commit records, so their writes are replayed in log order: x = 10, y = 20, then x = 5. Transaction 3 never committed, so its x = 99 is ignored."},
 {k:"pick",q:"Which line makes this transaction hold its locks far too long?",code:R`con.execute("BEGIN")
con.execute("UPDATE seats SET held_by = ? WHERE id = ?", (user, seat))
answer = ask_user_to_confirm()
con.execute("COMMIT" if answer else "ROLLBACK")`,o:["line 1","line 2","line 3","line 4"],a:2,why:"Waiting for a person (seconds or minutes) inside the transaction keeps the seat row locked and blocks everyone else. Record a short-lived hold, or ask first and then run a quick transaction."}],
sum:`<p>A <b>transaction</b> groups statements into one unit: <code>BEGIN</code> … <code>COMMIT</code>, or <code>ROLLBACK</code> to undo everything. Its guarantees are <b>ACID</b>. <b>Atomicity</b>: all of it happens or none of it, even after an error or crash. <b>Consistency</b>: constraints and invariants (CHECK, UNIQUE, foreign keys) hold after every committed transaction. <b>Isolation</b>: concurrent transactions don't see each other's half-done work, to a configurable degree (the lesson on isolation levels). <b>Durability</b>: once COMMIT returns, the change survives a crash.</p><p>Most databases get atomicity and durability from a <b>write-ahead log</b> (WAL): changes are appended to the log, and the log is flushed to disk before the commit is acknowledged. After a crash the database replays the log, redoing committed work and undoing uncommitted work. In Python's sqlite3, <code>with con:</code> commits on success and rolls back on an exception. Keep transactions short, and never wait for a user or a slow network call inside one.</p>`,
gl:[["transaction","A group of statements that succeeds or fails as one unit."],["COMMIT / ROLLBACK","Make a transaction's changes permanent / undo them all."],["atomicity","All of a transaction's changes happen, or none do."],["consistency (ACID)","Constraints and invariants hold before and after each transaction."],["isolation","Concurrent transactions don't see each other's uncommitted work."],["durability","Committed changes survive crashes."],["write-ahead log","A log of changes forced to disk before commit, replayed after a crash."]],
exr:"xe20",
vbest:{y:"pomxJOFVcQs",t:"Relational Database ACID Transactions (Explained by Example)",c:"Hussein Nasser",m:"42:43"},
vmore:[["What happens when databases crash mid backend request?","https://hnasr.substack.com/p/what-happens-when-databases-crash","his article on how the WAL and commit flushing recover from a crash"],["Pessimistic concurrency control vs Optimistic concurrency control in Database Systems Explained","https://www.youtube.com/watch?v=I8IlO0hCSgY","the next step: how transactions running at the same time are kept apart"]]});

MORE({id:"db.isolation",
hook:{s:`<p>Two users press Like at the same moment. Each request reads 41 likes and writes 42, so one like disappears. In the hospital rota app, two doctors on call each check "is someone else still on call?", both see yes, both sign off, and nobody is on call that night. Every statement was inside a transaction, and each transaction was correct on its own. The trouble is in how they overlap.</p>`,
 q:`What can go wrong when transactions run at the same time, what does each isolation level prevent, and how do you fix the cases it doesn't?`,
 a:`the anomalies (dirty read, non-repeatable read, phantom, lost update, write skew), the four isolation levels and what each allows, serializability, and the practical fixes: atomic updates, SELECT … FOR UPDATE, optimistic version checks, and SERIALIZABLE with retries.`},
mcq:[["What is a <b>dirty read</b>?",["Reading a change that another transaction hasn't committed yet","Reading a row twice and getting two different committed values","Repeating a range query and finding rows that are new"],0,"If that transaction rolls back, you have used a value that never existed. READ UNCOMMITTED allows it; every higher level, including Postgres's default READ COMMITTED, prevents it. The other two are a non-repeatable read and a phantom."],
 ["Under READ COMMITTED, a transaction reads a row twice and gets two different values, because another transaction committed in between. What is this called?",["A non-repeatable read","A dirty (uncommitted) read","A phantom read"],0,"Each statement sees the latest committed data. REPEATABLE READ (snapshot isolation) gives the whole transaction one snapshot, so both reads match. It isn't a dirty read, because the other change was committed, and a phantom is a new row in a repeated range query."],
 ["Two on-call doctors each check \"at least 2 on call?\", see yes, and each removes only their own row. Under snapshot isolation both succeed. What is this anomaly, and what prevents it?",["Write skew: use SERIALIZABLE, or lock the rows you checked","Lost update: use an atomic UPDATE, or check a version number","Dirty read: use READ COMMITTED, or repeat the check"],0,"They wrote different rows, so no write conflict was detected, but together they broke the rule. SERIALIZABLE stops it, and so does locking the rows the decision was based on with SELECT … FOR UPDATE. In a lost update, both would have written the same row."],
 ["Which is the simplest fix for a lost update on a like counter?",["Let the database do it: <code>SET likes = likes + 1</code>","Put the <code>SELECT</code> and the <code>UPDATE</code> into one transaction","Repeat the <code>SELECT</code> just before the <code>UPDATE</code>"],0,"The database does the read and the write as one step on the latest value, so concurrent increments can't overwrite each other. A transaction around a separate read and write isn't enough at the usual default levels: both can still read the same old number. For more complex logic, use SELECT … FOR UPDATE or a version check."],
 {k:"out",code:R`import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE post(id INT, likes INT)")
con.execute("INSERT INTO post VALUES (1, 0)")
a = con.execute("SELECT likes FROM post").fetchone()[0]
b = con.execute("SELECT likes FROM post").fetchone()[0]
con.execute("UPDATE post SET likes = ?", (a + 1,))
con.execute("UPDATE post SET likes = ?", (b + 1,))
lost = con.execute("SELECT likes FROM post").fetchone()[0]
con.execute("UPDATE post SET likes = 0")
for _ in range(2):
    con.execute("UPDATE post SET likes = likes + 1")
print(lost, con.execute("SELECT likes FROM post").fetchone()[0])`,a:"1 2",why:"Both requests read 0 before either wrote, so both write 1: a lost update. The atomic form <code>likes = likes + 1</code> reads and writes in one step, so two increments give 2."},
 {k:"out",code:R`committed = {"x": 1}
snapshot = dict(committed)
first = committed["x"]
committed["x"] = 2
rc_second = committed["x"]
rr_second = snapshot["x"]
print(first, rc_second, rr_second)`,a:"1 2 1",why:"A model of two isolation levels. Our transaction reads x, then another transaction commits x = 2. READ COMMITTED reads the latest committed value, so the second read differs (a non-repeatable read). REPEATABLE READ keeps reading from the snapshot taken when the transaction started."},
 {k:"val",q:"Which precedence edges does this schedule produce?",code:R`s = [(1, "r", "x"), (2, "w", "x"), (2, "r", "y"), (1, "w", "y")]
edges = set()
for i, (t1, o1, x1) in enumerate(s):
    for t2, o2, x2 in s[i + 1:]:
        if t1 != t2 and x1 == x2 and "w" in (o1, o2):
            edges.add((t1, t2))
answer = sorted(edges)`,a:["[(1, 2), (2, 1)]"],ev:"answer",why:"T1 reads x before T2 writes it (1 → 2), and T2 reads y before T1 writes it (2 → 1). The cycle means no serial order of T1 and T2 gives the same result, so the schedule isn't serializable."},
 {k:"pick",q:"Two buyers run this at the same time. Which line can make the shop oversell?",code:R`row = con.execute("SELECT stock FROM items WHERE id = ?", (item,)).fetchone()
if row[0] >= qty:
    con.execute("UPDATE items SET stock = ? WHERE id = ?", (row[0] - qty, item))`,o:["line 1","line 2","line 3"],a:2,why:"It writes a value computed from a read that may already be stale, overwriting the other buyer's change. Do it in one statement: <code>UPDATE items SET stock = stock - ? WHERE id = ? AND stock &gt;= ?</code>, then check rowcount."}],
sum:`<p>Isolation controls how much concurrent transactions can see of each other. The anomalies: a <b>dirty read</b> sees uncommitted data; a <b>non-repeatable read</b> gets different values for the same row within one transaction; a <b>phantom</b> is a new row appearing in a repeated range query; a <b>lost update</b> is two read-modify-write cycles overwriting each other; <b>write skew</b> is two transactions each checking a rule and writing <i>different</i> rows, together breaking it.</p><p>The levels, weakest first: <b>READ UNCOMMITTED</b>, <b>READ COMMITTED</b> (the Postgres default: no dirty reads), <b>REPEATABLE READ</b> / snapshot isolation (one snapshot per transaction; the MySQL InnoDB default) and <b>SERIALIZABLE</b> (the result equals some serial order; the database may abort a transaction, which you retry). A schedule is conflict-serializable when its precedence graph has no cycle. Practical fixes: atomic updates (<code>x = x + 1</code>), <code>SELECT … FOR UPDATE</code> to lock the rows a decision depends on, optimistic concurrency with a version column, or SERIALIZABLE plus retries.</p>`,
gl:[["isolation level","How strongly concurrent transactions are separated."],["dirty read","Reading another transaction's uncommitted change."],["non-repeatable read","The same row read twice in one transaction gives different values."],["phantom","New rows appear when a range query is repeated."],["lost update","Two read-modify-write cycles overwrite each other."],["write skew","Two transactions write different rows based on a check that their combined writes break."],["snapshot isolation","Each transaction reads from one consistent snapshot taken at its start."],["serializable","Concurrent execution equivalent to some one-at-a-time order."]],
exr:"xe21",
vbest:{y:"5ZjhNTM8XU8",t:"\"Transactions: myths, surprises and opportunities\" by Martin Kleppmann",c:"Strange Loop Conference",m:"41:08"},
vmore:[["Hermitage: Testing the \"I\" in ACID","https://martin.kleppmann.com/2014/11/25/hermitage-testing-the-i-in-acid.html","the speaker's article testing which anomalies each database's levels really prevent"],["Talk page with slides","https://martin.kleppmann.com/2015/09/26/transactions-at-strange-loop.html","the slides and references for the talk"]]});

MORE({id:"db.mvcc",
hook:{s:`<p>A finance report runs for twenty minutes, summing every account. Meanwhile customers keep transferring money. If the report simply read the live rows, it would count some transfers twice and miss others, and the totals wouldn't balance. If it locked the table, every payment would wait twenty minutes. Postgres, MySQL InnoDB and Oracle do neither: the report sees the data exactly as it was when it started, while writes carry on.</p>`,
 q:`How can a reader see a consistent snapshot without blocking writers, and what does that cost?`,
 a:`multi-version concurrency control: updates add row versions tagged with transaction ids or timestamps, visibility rules decide which version a snapshot sees, writers still conflict with writers (first committer wins), and old versions must be cleaned up (VACUUM), which long transactions hold back.`},
mcq:[["Under MVCC, what happens when a transaction updates a row?",["It adds a new version and keeps the old one for older snapshots","It changes the row in place and makes readers wait for the commit","It changes a copy of the table and swaps it in at the commit"],0,"Each version records who created it and who replaced it. Older snapshots keep reading the old version; snapshots taken after the commit see the new one."],
 ["What is the main benefit of MVCC?",["Readers and writers don't block each other","Two writers can change the same row at once","Each reader sees the newest value of a row"],0,"A long report reads its snapshot while updates continue, with no read locks. It sees the values from its snapshot, not the newest ones, and two writers on the same row still conflict."],
 ["Two transactions under PostgreSQL's REPEATABLE READ (snapshot isolation) both update the same row. What happens?",["Only one of them commits: the other is aborted and has to retry","They both commit without waiting, and the later value stays","They both commit, and the row then has two current versions"],0,"MVCC removes read-write blocking, not write-write conflicts. Under snapshot isolation, the first committer wins: Postgres (REPEATABLE READ) makes the second writer wait, and aborts it with a serialization error if the first one commits. MySQL's REPEATABLE READ is less strict: there, the second update goes on with the newest row."],
 ["Why can a transaction left open for hours make a Postgres database grow?",["VACUUM must keep every old version that its snapshot might need","Its snapshot is a private copy of each table that it has read","VACUUM can't start on a table while a transaction is still open"],0,"VACUUM does run, but it can only remove versions that no running snapshot can see. One old snapshot holds back that limit for every table, so dead versions pile up (bloat). Keep transactions short, and watch for sessions idle in transaction."],
 {k:"out",code:R`versions = [("v1", 1, 5), ("v2", 5, 9), ("v3", 9, None)]

def read(ts):
    for value, created, deleted in versions:
        if created <= ts and (deleted is None or ts < deleted):
            return value
    return None

print(read(0), read(4), read(5), read(12))`,a:"None v1 v2 v3",why:"A snapshot at ts sees the version created at or before ts and not yet replaced at ts. At 0 nothing exists yet. At 5 the v1 version has just been replaced (ts &lt; 5 is false), so v2 is visible."},
 {k:"out",code:R`commits = []

def commit(name, start, now, key):
    if any(k == key and start < t for k, t in commits):
        return name + " aborts"
    commits.append((key, now))
    return name + " commits"

print(commit("A", 1, 5, "x"), commit("B", 2, 6, "x"), commit("C", 7, 8, "x"))`,a:"A commits B aborts C commits",why:"B started at 2, before A committed x at 5, so B's snapshot never saw A's write: committing would lose it, so B aborts (first committer wins). C started at 7, after A's commit, so it saw the new value and may write."},
 {k:"val",q:"Running snapshots are at 12 and 20. How many versions can VACUUM remove?",code:R`versions = [(1, 3, 8), (1, 8, 15), (1, 15, None),
            (2, 4, 11), (2, 11, None)]
active = [12, 20]
horizon = min(active)
removable = [v for v in versions if v[2] is not None and v[2] <= horizon]
answer = len(removable)`,a:["2"],ev:"answer",why:"A version replaced at or before the oldest snapshot (12) is invisible to every running and future snapshot: (1, 3, 8) and (2, 4, 11). The version replaced at 15 is still needed by the snapshot at 12."},
 {k:"pick",q:"Which line destroys data that older snapshots should still see?",code:R`def update(versions, value, ts):
    current = versions[-1]
    current[2] = ts
    current[0] = value
    versions.append([value, ts, None])`,o:["line 2","line 3","line 4","line 5"],a:2,why:"Marking the old version as replaced (line 3) and appending a new one (line 5) is correct MVCC. Line 4 also overwrites the old version's value, so a snapshot taken before ts now reads the new value."}],
sum:`<p><b>Multi-version concurrency control</b> never overwrites a row in place. An update adds a new <b>version</b> and marks the old one as replaced; each version records the transaction (or timestamp) that created it and the one that deleted or replaced it. A transaction reads from a <b>snapshot</b>: it sees only versions committed before the snapshot was taken (per transaction under repeatable read, per statement under read committed). So a long report sees one consistent picture, and <b>readers and writers don't block each other</b>.</p><p>Writers still conflict with writers: if two transactions update the same row, the second one has to wait. When the first commits, the second goes on with the newest row or is aborted and retried, depending on the database and isolation level. Old versions accumulate and are removed by garbage collection (Postgres's <b>VACUUM</b>, InnoDB's undo-log purge) once no running snapshot can see them. A transaction left open for hours holds back that cleanup and causes <b>bloat</b>. MVCC is how Postgres, MySQL InnoDB and Oracle implement snapshot isolation.</p>`,
gl:[["MVCC","Keeping several versions of each row so readers use snapshots instead of locks."],["row version","One value of a row, tagged with the transactions that created and replaced it."],["snapshot","The set of versions visible to a transaction: those committed before the snapshot was taken, usually at its first statement."],["visibility rule","created ≤ snapshot and (not replaced, or replaced after the snapshot)."],["first committer wins","Of two transactions writing the same row, the later committer aborts."],["VACUUM","Postgres's cleanup of row versions no snapshot can see."],["bloat","Space taken by dead versions that haven't been cleaned up."]],
exr:"xe22",
vbest:{y:"tUFha9-DuSk",t:"#20 - MVCC: Multi-Version Concurrency Control (CMU Intro to Database Systems)",c:"CMU Database Group",m:"1:23:20"},
vmore:[["Lecture notes: Multi-Version Concurrency Control","https://15445.courses.cs.cmu.edu/fall2022/notes/18-multiversioning.pdf","the course's written notes: version storage, garbage collection and index management"],["#19 - Multi-Version Concurrency Control (CMU Intro to Database Systems)","https://www.youtube.com/watch?v=niLwbfE3V9Q","the same topic from another year of the course"]]});

MORE({id:"db.nosql",
hook:{s:`<p>A chat app stores billions of messages, and almost every request is the same: "the latest 50 messages of this chat". A session cache needs a value by key in under a millisecond. A product catalogue has thousands of product types, each with different attributes. A relational database can do all three, but at some scale each fits a different shape of storage better, and each of those shapes asks you to model the data differently.</p>`,
 q:`What kinds of NoSQL databases exist, when does each fit, and how do you design data for them?`,
 a:`key-value, document, wide-column, graph and other stores; designing around access patterns instead of entities; partition and sort keys; embedding versus referencing; hot partitions; and the joins and transactions you give up.`},
mcq:[["Which kind of store fits a session cache read by session id thousands of times a second?",["A key-value store that keeps its data in memory","A graph database that links users to sessions","A data warehouse that stores its data by column"],0,"The only access pattern is get/put by key. A key-value store such as Redis does that in memory with very low latency, often with expiry built in. A graph database is made for following relationships, and a data warehouse for reports over many rows."],
 ["What is the basic modelling rule for Cassandra or DynamoDB?",["Start from the queries, so that each one reads a single partition","Start from the entities, and split them until no fact is stored twice","Start from the write load, and spread the rows over random partition keys"],0,"These stores don't join. You design a table (or an index) per access pattern, duplicating data where needed, so each query is a single-partition read. Random keys would spread the writes well, but then a query has to ask every partition."],
 ["One celebrity's partition receives most writes and that node is overloaded. What is this, and a common fix?",["A hot partition: split its key into buckets, such as key#0 to key#9","A hot partition: add nodes, so that its rows are spread over them","A network partition: add replicas, so that another node takes over"],0,"A partition lives on one node and its replicas, so a skewed key concentrates the load, and extra nodes don't help. Buckets in the key spread the writes, at the cost of reading all the buckets. A network partition is something else: nodes that can't reach each other."],
 ["When does a document store (like MongoDB) fit well?",["When a record is read as one unit and its fields vary, as with products","When many entities are joined in new ways each week, as in reports","When the records share their columns and have many links, as in accounting"],0,"Embedding related data in one document makes the common read a single fetch. Data with many-to-many relationships and ad-hoc joins still suits a relational database."],
 {k:"out",code:R`print(sorted(["5", "30", "100"]), sorted(["005", "030", "100"]))`,a:"['100', '30', '5'] ['005', '030', '100']",why:"Sort keys in DynamoDB-style and wide-column stores are often strings, and strings sort character by character. Zero-padding numbers (or ISO dates) makes string order match numeric order."},
 {k:"out",code:R`keys = range(12)
moved = sum(1 for k in keys if k % 3 != k % 4)
print(moved, "of", len(keys))`,a:"9 of 12",why:"With partition = hash mod N, going from 3 to 4 nodes moves most keys to a different node. That's why distributed stores use consistent hashing, where adding a node moves only about 1/N of the keys."},
 {k:"val",q:"What does this single-table query return?",code:R`items = [("USER#42", "PROFILE"), ("USER#42", "ORDER#2026-02-11"),
         ("USER#7", "ORDER#2026-01-09"), ("USER#42", "ORDER#2026-01-03")]
answer = [sk for pk, sk in sorted(items)
          if pk == "USER#42" and sk.startswith("ORDER#")]`,a:["['ORDER#2026-01-03', 'ORDER#2026-02-11']"],ev:"answer",why:"One partition (USER#42) holds several item types. A prefix condition on the sort key selects just the orders, and ISO dates in the key make them come back in date order."},
 {k:"pick",q:"The app always asks for the latest messages of one chat. Which line makes that query hit every node?",code:R`CREATE TABLE messages (
    chat_id text,
    sent_at timestamp,
    body text,
    PRIMARY KEY ((sent_at), chat_id)
);`,o:["line 2","line 3","line 4","line 5"],a:3,why:"The partition key is the part in the inner parentheses. Partitioning by sent_at scatters one chat over the whole cluster. Use <code>PRIMARY KEY ((chat_id), sent_at)</code> with descending clustering order, so a chat's messages sit together, newest first."}],
sum:`<p>"NoSQL" covers several families. <b>Key-value</b> stores (Redis, DynamoDB) get and put values by key, very fast, and are also used for caches, counters and queues. <b>Document</b> stores (MongoDB, Firestore) hold JSON-like documents with flexible fields; you <b>embed</b> what's read together and <b>reference</b> what's shared or large. <b>Wide-column</b> stores (Cassandra, Bigtable) use a <b>partition key</b> to place data on a node and a <b>clustering</b> (sort) key to order it within the partition, giving huge write throughput. <b>Graph</b> databases (Neo4j) traverse relationships; there are also time-series, search and vector stores.</p><p>The modelling rule flips: design around the <b>queries</b>, not the entities. Each access pattern should read one partition, so you duplicate data across tables or indexes and give up joins (and often multi-item transactions). Choose partition keys that spread load and avoid <b>hot partitions</b> (bucket popular keys). Keep sort keys sortable as strings (zero-padded numbers, ISO dates). Use a relational database when you need flexible queries, joins and strong transactions.</p>`,
gl:[["key-value store","Stores values by key with get/put; e.g. Redis."],["document store","Stores JSON-like documents with flexible fields; e.g. MongoDB."],["wide-column store","Rows grouped by partition key and ordered by clustering key; e.g. Cassandra."],["partition key","Decides which node stores the data; queries should target one partition."],["sort key","Orders items inside a partition and allows range or prefix queries."],["embedding","Storing related data inside the same document."],["hot partition","A partition receiving far more traffic than others."],["single-table design","Several entity types in one table, distinguished by key prefixes."]],
exr:"xe23",
vbest:{y:"W2Z7fbCLSTw",t:"7 Database Paradigms",c:"Fireship",m:"9:53"},
vmore:[["MongoDB in 100 Seconds","https://www.youtube.com/watch?v=-bt_y4Loofg","a quick look at the document model in practice"]]});

MORE({id:"db.lsm",
hook:{s:`<p>A metrics service ingests a million data points a second. On a B-tree engine, every insert finds its page and rewrites it in place: random writes all over the disk, and the disks can't keep up. Cassandra, RocksDB and LevelDB take the opposite approach. They never update in place: they append writes, sort them in memory, write whole sorted files at once and tidy up later. Writes become cheap. The question is what reads and deletes cost in return.</p>`,
 q:`How does a log-structured merge tree store data, how do reads and deletes work in it, and when would you pick it over a B-tree?`,
 a:`the memtable, SSTables and the write-ahead log, reading newest-first, tombstones for deletes, compaction, Bloom filters, and the trade-off between read, write and space amplification compared with in-place B-trees.`},
mcq:[["Why are writes fast in an LSM tree?",["They go to a log and to memory, and later to disk as one sorted file","They stay in memory without a log until the memtable is flushed","They go straight to the right page on disk, found with a Bloom filter"],0,"Sequential I/O is far cheaper than random I/O on both disks and SSDs. The log keeps the memtable safe from crashes until it's flushed. Changing the right page in place is what a B-tree does."],
 ["How is a delete done in an LSM tree?",["By writing a tombstone that hides the older values","By removing the key from every SSTable that has it","By removing the key from the memtable before the flush"],0,"SSTables are immutable, and older ones may still hold the key. The tombstone is the newest entry for the key, so reads stop at it and return nothing. Compaction removes the data later."],
 ["What does a Bloom filter do for each SSTable?",["It says \"not here\" or \"maybe here\", so reads can skip many files","It says \"here\" or \"not here\", so reads know which file to open","It stores where a key is in the file, so reads can jump to it"],0,"A small bit array per file: no false negatives, some false positives. Most files that don't have the key are skipped without a disk read. Finding the place inside a file is the job of the file's index."],
 ["Which workload suits an LSM engine better than a B-tree engine?",["Heavy write ingestion such as metrics, logs or events","Mostly point reads and range scans of rarely changing data","Tiny tables that fit in one page"],0,"LSM trades read and compaction work for write throughput. Read-heavy transactional workloads with in-place updates are where B-tree engines (Postgres, InnoDB) shine."],
 {k:"out",code:R`mem = {"a": 3}
tables = [{"b": None}, {"a": 1, "b": 2, "c": 5}]

def get(key):
    for t in [mem] + tables:
        if key in t:
            return t[key]
    return None

print([get(k) for k in "abcd"])`,a:"[3, None, 5, None]",why:"Reads check the memtable, then SSTables newest first, and stop at the first hit. a is found in the memtable (3); b hits a tombstone in the newer table, so the old 2 stays hidden; c comes from the oldest table; d is nowhere."},
 {k:"out",code:R`tables = [{"a": None, "b": 4}, {"a": 1, "c": 2}]
merged = {}
for t in reversed(tables):
    merged.update(t)
print(sorted((k, v) for k, v in merged.items() if v is not None))`,a:"[('b', 4), ('c', 2)]",why:"Compaction applies tables oldest first, so newer values overwrite older ones. a's newest entry is a tombstone, so once everything is merged into one table it can be dropped."},
 {k:"val",q:"Which probes does this tiny Bloom filter answer with \"maybe\"?",code:R`def positions(key):
    return [ord(key[0]) % 8, len(key) % 8]

bits = [False] * 8
for key in ["ab", "cde"]:
    for p in positions(key):
        bits[p] = True
answer = [all(bits[p] for p in positions(q)) for q in ["ab", "cx", "hello"]]`,a:["[True, True, False]"],ev:"answer",why:"\"ab\" was added, so it's a true maybe. \"cx\" was never added, but its bits (3 and 2) were set by other keys: a false positive. \"hello\" needs bit 0, which is unset, so the answer is a certain no."},
 {k:"pick",q:"<code>tables</code> is newest first. Which line makes compaction keep stale values?",code:R`def compact(tables):
    merged = {}
    for t in tables:
        merged.update(t)
    return sorted((k, v) for k, v in merged.items() if v is not None)`,o:["line 2","line 3","line 4","line 5"],a:1,why:"Iterating newest first means older tables are applied last and overwrite newer values. Loop over <code>reversed(tables)</code> so the newest value is written last."}],
sum:`<p>A <b>B-tree</b> engine (Postgres, InnoDB) keeps one copy of each key in pages and updates them in place: reads are fast, writes are random I/O. A <b>log-structured merge tree</b> (RocksDB, LevelDB, Cassandra) never updates in place. A write goes to a <b>write-ahead log</b> and an in-memory sorted <b>memtable</b>. When the memtable is full it's flushed as an immutable sorted file, an <b>SSTable</b>. Writes are sequential and fast.</p><p>A read checks the memtable, then SSTables from newest to oldest, stopping at the first hit; a <b>Bloom filter</b> per file skips files that certainly don't hold the key. A delete writes a <b>tombstone</b>, which hides older values until <b>compaction</b> merges SSTables, keeps the newest value per key and finally drops tombstones. The trade-off is in amplification: LSM has lower write amplification and better compression, but more read work and background compaction; B-trees read faster but rewrite whole pages for small changes.</p>`,
gl:[["memtable","An in-memory sorted table that receives new writes."],["SSTable","An immutable sorted file written when the memtable is flushed."],["tombstone","A marker recording a delete, hiding older values of the key."],["compaction","Merging SSTables, keeping the newest values and dropping dead data."],["Bloom filter","A bit array that says \"definitely not\" or \"maybe\" for a key."],["write amplification","Bytes written to disk per byte of user data."],["LSM tree","A storage engine built from a memtable plus layers of SSTables."]],
exr:"xe24",
vbest:{y:"I6jB0nM9SKU",t:"The Secret Sauce Behind NoSQL: LSM Tree",c:"ByteByteGo",m:"7:35"},
vmore:[["8 Key Data Structures That Power Modern Databases","https://www.youtube.com/watch?v=W_v05d_2RTo","B-trees, LSM trees, Bloom filters and more, side by side"],["ByteByteGo blog","https://blog.bytebytego.com/","written explainers with the same diagrams"]]});

MORE({id:"db.keys",
hook:{s:`<p>The sign-up code checks "is this email already taken?" with a SELECT, then INSERTs. Two sign-up requests for the same email arrive a few milliseconds apart; both SELECTs find nothing, both INSERTs succeed, and the app now has two accounts that share one email. Elsewhere a batch job inserted orders for a customer id that doesn't exist, and a price of −5 slipped in through an admin script. Every one of these bugs is a missing rule in the schema.</p>`,
 q:`How do keys and constraints make the database itself refuse bad data, whichever code path writes it?`,
 a:`primary keys (surrogate versus natural, composite), foreign keys and ON DELETE actions, UNIQUE (including multi-column), NOT NULL and CHECK, how NULL behaves in each, and why uniqueness under concurrency must be a constraint rather than a check in application code.`},
mcq:[["Why do many schemas use a generated id as the primary key instead of the email?",["An email can change, and every foreign key would have to follow","A primary key has to be a number, and an email is text","A text column can't have an index, so lookups would be slow"],0,"A surrogate key (auto-increment integer or UUID) never needs to change. The natural key still gets a UNIQUE constraint so duplicates are impossible. Text as such isn't the problem: a text column can be a primary key and have an index."],
 ["Why is \"SELECT to check the email isn't taken, then INSERT\" not enough?",["Two requests can both pass the check before either one inserts","The SELECT locks the table, so the INSERT fails or has to wait","Without an index on email, the SELECT can miss existing rows"],0,"This is a check-then-act race. A UNIQUE constraint is checked by the database as part of the INSERT, so the second one fails, and the application turns that error into \"email already taken\"."],
 ["What does <code>REFERENCES users(id) ON DELETE CASCADE</code> do when a user is deleted?",["The rows that reference the user are deleted too","The delete is refused while rows reference the user","The user_id in the referencing rows is set to NULL"],0,"Without an action the delete is refused while references exist (RESTRICT / NO ACTION); SET NULL clears the reference; CASCADE removes the dependent rows. In SQLite, foreign keys work only after <code>PRAGMA foreign_keys = ON</code>."],
 ["A column is UNIQUE but nullable. In SQLite and PostgreSQL, how many rows can have NULL in it?",["Any number, since NULLs don't count as equal","One, since a second NULL would be a duplicate","None, since UNIQUE also means NOT NULL"],0,"UNIQUE compares values, and NULL means unknown. If the column is required, add NOT NULL. A PRIMARY KEY should always be NOT NULL."],
 {k:"out",code:R`import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE u(email TEXT UNIQUE)")
out = []
for e in [None, None, "a", "a"]:
    try:
        con.execute("INSERT INTO u VALUES (?)", (e,))
        out.append("ok")
    except sqlite3.IntegrityError:
        out.append("rejected")
print(*out)`,a:"ok ok ok rejected",why:"The second NULL doesn't clash with the first, because NULLs are never equal. The second \"a\" does. A required unique column needs NOT NULL as well as UNIQUE."},
 {k:"out",code:R`import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE p(name TEXT, price INT CHECK (price > 0))")
for price in [5, 0, None]:
    try:
        con.execute("INSERT INTO p VALUES ('x', ?)", (price,))
        print(price, "ok")
    except sqlite3.IntegrityError:
        print(price, "rejected")`,a:"5 ok\n0 rejected\nNone ok",why:"A CHECK fails only when its condition is false. With a NULL price, <code>price &gt; 0</code> is unknown, so the row is accepted. Combine CHECK with NOT NULL when the value is required."},
 {k:"val",q:"Which of these column sets could be a key for the rows?",code:R`rows = [("ann", "red", "a@x"), ("ann", "blue", "b@x"), ("bob", "red", "c@x")]
cols = {"name": 0, "team": 1, "email": 2}
options = [("email",), ("name",), ("name", "team")]

def unique(opt):
    keys = [tuple(r[cols[c]] for c in opt) for r in rows]
    return len(set(keys)) == len(keys)

answer = [opt for opt in options if unique(opt)]`,a:["[('email',), ('name', 'team')]"],ev:"answer",why:"Email is different on every row. Name alone repeats (two Anns), but name together with team is unique: a composite key. (Data can only show that a key fails; whether it's truly unique is a business rule.)"},
 {k:"pick",q:"Every order must belong to a user, but this schema accepts orders with no user. Which line needs fixing?",code:R`CREATE TABLE orders(
    id INTEGER PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    amount INTEGER NOT NULL CHECK (amount > 0)
);`,o:["line 2","line 3","line 4"],a:1,why:"A foreign key only checks values that are present; a NULL user_id passes. Write <code>user_id INTEGER NOT NULL REFERENCES users(id)</code>."}],
sum:`<p><b>Constraints</b> are rules the database checks on every write, so bad data can't get in through any code path. A <b>primary key</b> identifies each row: unique and not null. It's usually a <b>surrogate</b> key (an auto-increment integer or UUID with no business meaning) rather than a <b>natural</b> key (email, ISBN) that might change; a <b>composite</b> key combines columns, like (order_id, product_id). A <b>foreign key</b> requires the value to exist in another table, with an <b>ON DELETE</b> action (RESTRICT, CASCADE, SET NULL). In SQLite, enable it with <code>PRAGMA foreign_keys = ON</code>.</p><p><b>UNIQUE</b> (on one or several columns) forbids duplicates, <b>NOT NULL</b> makes a value required, and <b>CHECK</b> enforces a condition such as <code>price &gt; 0</code>. Watch NULL: UNIQUE allows many NULLs, and CHECK and FOREIGN KEY both pass when the value is NULL, so add NOT NULL where a value is required. Under concurrency, enforce uniqueness with the constraint itself and handle the error; a SELECT-then-INSERT check races.</p>`,
gl:[["primary key","The column(s) that uniquely identify each row; unique and not null."],["surrogate key","A generated id with no business meaning."],["natural key","A key taken from the data itself, like an email or ISBN."],["composite key","A key made of several columns."],["foreign key","A column whose value must exist as a key in another table."],["ON DELETE CASCADE","Deleting a parent row also deletes the rows that reference it."],["UNIQUE","No two rows may share the value (NULLs excepted)."],["CHECK","A condition every row must satisfy (unknown counts as passing)."]],
exr:"xe25",
vbest:{y:"QzRW6bfv3Fo",t:"CS50 SQL - Lecture 2 - Designing",c:"CS50",m:"1:21:24"},
vmore:[["CS50 SQL lecture 2 notes: Designing","https://cs50.harvard.edu/sql/notes/2/","the lecture's notes: primary and foreign keys, constraints and schema design"]]});

MORE({id:"db.sqlinterview",
hook:{s:`<p>The interviewer shares a schema and asks: "the top three salaries in each department", "users who logged in on three days in a row", "remove the duplicate emails, keeping the first". Each sounds new, but nearly every SQL round is built from about half a dozen patterns. Once you recognise the pattern, the query is mostly a template plus care with ties, NULLs and empty groups.</p>`,
 q:`Which patterns cover most SQL interview questions, and how do you plan and check a query instead of writing it in one go?`,
 a:`top-N per group with window ranks, comparing with the previous row (LAG or a self join), consecutive runs (gaps and islands), de-duplication, "has no matching row" (anti-join), and a habit of building queries in CTE steps and testing them on ties, NULLs and empty groups.`},
mcq:[["\"Top 3 salaries per department, including ties\". Which tool fits best?",["<code>DENSE_RANK()</code> per department, then keep ranks 1 to 3","<code>ROW_NUMBER()</code> per department, then keep numbers 1 to 3","<code>GROUP BY dept</code>, then <code>ORDER BY salary DESC LIMIT 3</code>"],0,"Write <code>DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC)</code> and filter it in an outer query: that gives the top 3 distinct salaries. ROW_NUMBER breaks ties arbitrarily, RANK skips places after ties, and LIMIT works on the whole result, not per group."],
 ["How do you find consecutive runs (gaps and islands) of rows with the same value?",["Group by the value and by <code>id - ROW_NUMBER()</code> per value","Group by the value and keep the groups with <code>COUNT(*) > 1</code>","Join the table to itself on the value and count the pairs"],0,"Number the rows of each value in id order. Ids 1, 2, 3 with row numbers 1, 2, 3 give the differences 0, 0, 0; after a gap the difference jumps. So within one value, each distinct difference is one island. Grouping by the value alone would put all its islands together."],
 ["\"Customers who never ordered\". Which pattern is it?",["An anti-join: <code>LEFT JOIN orders</code>, keep <code>o.id IS NULL</code>","An inner join: <code>JOIN orders</code>, keep <code>COUNT(o.id) = 0</code>","A grouping: <code>GROUP BY</code> customer in orders, keep <code>COUNT(*) = 0</code>"],0,"Absence is found by keeping the unmatched rows; NOT EXISTS does the same. Avoid <code>NOT IN</code> with a subquery that can return NULL. An inner join, or a grouping of orders alone, never contains the customers without orders, so no count there is ever 0."],
 ["Before writing a long query in an interview, what is the most useful habit?",["Plan it in named steps (CTEs) and check each one's output","Write the whole query in one go and repair it when it fails","Look for the shortest query, with as few steps as possible"],0,"Saying the steps out loud (\"first rank per department, then filter\") also shows the interviewer your reasoning, and each step is easy to verify. At the end, test the edge cases: ties, NULLs and empty groups."],
 {k:"out",code:R`import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE logs(id INT, num INT)")
con.executemany("INSERT INTO logs VALUES (?, ?)",
                [(1, 7), (2, 7), (3, 8), (4, 7), (5, 7), (6, 7)])
sql = """SELECT num, MIN(id), COUNT(*) FROM (
           SELECT id, num, id - ROW_NUMBER() OVER (PARTITION BY num ORDER BY id) AS g
           FROM logs)
         GROUP BY num, g ORDER BY MIN(id)"""
for row in con.execute(sql):
    print(row)`,a:"(7, 1, 2)\n(8, 3, 1)\n(7, 4, 3)",why:"For num 7 the row numbers are 1, 2, 3, 4, 5 on ids 1, 2, 4, 5, 6, so id − row number is 0, 0, 1, 1, 1: two islands. Grouping by (num, difference) gives each run's start and length."},
 {k:"out",code:R`import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE people(id INT, email TEXT)")
con.executemany("INSERT INTO people VALUES (?, ?)",
                [(1, "a"), (2, "b"), (3, "a"), (4, "a"), (5, "b")])
con.execute("DELETE FROM people WHERE id NOT IN "
            "(SELECT MIN(id) FROM people GROUP BY email)")
print(con.execute("SELECT id, email FROM people ORDER BY id").fetchall())`,a:"[(1, 'a'), (2, 'b')]",why:"The subquery keeps the smallest id per email (1 for a, 2 for b); every other row is a duplicate and is deleted. The subquery can't return NULL here, so NOT IN is safe."},
 {k:"val",q:"Which days were warmer than the day before?",code:R`import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE w(day TEXT, temp INT)")
con.executemany("INSERT INTO w VALUES (?, ?)",
                [("d1", 10), ("d2", 25), ("d3", 20), ("d4", 30)])
sql = """SELECT day FROM (SELECT day, temp, LAG(temp) OVER (ORDER BY day) AS prev FROM w)
         WHERE temp > prev ORDER BY day"""
answer = [r[0] for r in con.execute(sql)]`,a:["['d2', 'd4']"],ev:"answer",why:"LAG brings yesterday's temperature onto each row. d1 has no previous day (NULL), and <code>temp &gt; NULL</code> is unknown, so it's left out without any special case."},
 {k:"pick",q:"This should return the top 2 distinct salaries per department, with ties. Which line is wrong?",code:R`SELECT dept, name, salary FROM (
    SELECT dept, name, salary,
           ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC) AS r
    FROM employees)
WHERE r <= 2`,o:["line 1","line 3","line 4","line 5"],a:1,why:"ROW_NUMBER gives tied salaries different numbers, so a tie for first or second place drops someone. DENSE_RANK keeps ties and counts distinct salaries."}],
sum:`<p>Most SQL interview questions reuse a few patterns. <b>Top N per group</b>: rank inside the group with a window function (DENSE_RANK to keep ties, ROW_NUMBER with a tie-breaker for exactly N), then filter in an outer query. <b>Compare with the previous row</b>: LAG/LEAD, or a self join on id + 1. <b>Consecutive runs</b> (gaps and islands): within each value, <code>id − ROW_NUMBER()</code> is constant along a run, so group by it. <b>Duplicates</b>: GROUP BY … HAVING COUNT(*) &gt; 1 to find them; keep MIN(id) or ROW_NUMBER = 1 to remove them. <b>Absence</b> (an anti-join): LEFT JOIN … IS NULL or NOT EXISTS. <b>Running totals</b>: SUM() OVER (ORDER BY …).</p><p>Work in steps: name each step as a CTE, check its output, then combine. Before you call it finished, test the edges: ties, NULLs (comparisons with NULL are unknown), groups with no rows (LEFT JOIN plus COALESCE), and duplicates in the data. Saying the plan out loud first is half the interview.</p>`,
gl:[["top N per group","Rank within each group with a window function, then filter."],["gaps and islands","Finding runs of consecutive rows; id − ROW_NUMBER() is constant within a run."],["anti-join","Keeping rows with no match: LEFT JOIN … IS NULL or NOT EXISTS."],["de-duplication","Keeping one row per duplicate group, e.g. the smallest id."],["DENSE_RANK","A rank that shares places on ties and has no gaps."],["LAG","The value from the previous row in a window order."],["edge cases","Ties, NULLs, empty groups and duplicates: the inputs that break queries."]],
exr:"xe26",
vbest:{y:"ZML_EJrBhnY",t:"Top 10 SQL Interview Queries | Popular SQL Queries for SQL Interview",c:"techTFQ",m:"36:33"},
vmore:[["Top 25 SQL Interview Questions and Answers(The BEST SQL Interview Questions)","https://www.youtube.com/watch?v=AK7_m-aThfw","more patterns worked through with the same approach"]]});
}
