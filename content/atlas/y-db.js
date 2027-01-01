// Databases & SQL lessons, made easier to learn: objectives (obj), the idea in plain words with a
// concrete scenario (lead), the simplest case traced step by step (ex0), common mistakes (pit),
// check-yourself questions (chk), and extra interview questions (q).
{
const tr = (head, rows) => `<table class="trace"><tr>${head.map(h => `<th>${h}</th>`).join("")}</tr>${rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join("")}</tr>`).join("")}</table>`;

MORE({id:"db.intro",
obj:["Say what a database gives you that a folder of files doesn't: queries, concurrency, crash safety, constraints","Describe tables, rows, columns and keys","Tell OLTP (many small reads and writes) from OLAP (big scans and summaries)"],
lead:`<p>A database is a program that stores data and answers questions about it safely while many people use it at once. You could keep orders in a CSV file, but then two people saving at the same moment overwrite each other, a crash halfway through a save corrupts the file, and finding "orders over 100 from London" means reading the whole thing.</p>
<p>A relational database stores data in <b>tables</b>: each row is one thing (an order), each column one fact about it (amount, date). You ask questions in <b>SQL</b> and the database decides how to find the answer quickly. Python ships with SQLite, a full SQL database in a single file, so you can try everything in this chapter right here.</p>`,
ex0:[{t:"Your first table, in SQLite",h:`<p>Create a table, add three rows, and ask for the big orders.</p>${tr(["Step","SQL","Result"],[["1","CREATE TABLE orders(id, city, amount)","empty table"],["2","INSERT three rows","3 rows"],["3","SELECT id FROM orders WHERE amount > 100","rows 1 and 3"]])}`,code:R`import sqlite3

con = sqlite3.connect(":memory:")          # a database that lives in memory
con.execute("CREATE TABLE orders(id INTEGER PRIMARY KEY, city TEXT, amount INTEGER)")
con.executemany("INSERT INTO orders VALUES (?, ?, ?)",
                [(1, "London", 120), (2, "Paris", 80), (3, "London", 300)])
print(con.execute("SELECT id FROM orders WHERE amount > 100").fetchall())   # [(1,), (3,)]`,run:true}],
pit:["Building SQL by gluing strings together (<code>\"... WHERE name = '\" + name + \"'\"</code>). Use <code>?</code> placeholders: it prevents SQL injection.","Storing a list in one text column (\"tags = 'a,b,c'\"). Use a separate table.","Picking a database by hype. Start with the questions your app will ask."],
chk:[{k:"pick",q:"Which job is OLAP?",o:["Insert an order when a customer checks out","Total revenue per country for last year","Look up one user by id"],a:1,why:"OLAP is big scans and summaries over many rows; the others are small OLTP operations."},
{k:"pick",q:"Why use <code>?</code> placeholders instead of formatting values into the SQL string?",o:["The driver removes dangerous words such as DROP from the values","The values are passed separately, so they can't change the SQL","The values are encrypted on the way, so nobody can read them"],a:1,why:"This prevents SQL injection: a value like <code>' OR 1=1 --</code> stays a value instead of becoming SQL. Nothing has to be removed from it."}],
q:[{q:"Your script copies 100,000 orders from a CSV file into the database. It takes 13 minutes, and the processor is hardly busy. What's wrong?",a:R`<p>It probably commits after every single row. With each commit, a database normally promises that the data survives a power cut. So it waits until the disk says "stored", and that takes a few milliseconds. With 8 ms per row, 100,000 rows take 800 seconds, and nearly all of that is waiting.</p><p>So I commit only after every 1,000 rows. That's 100 waits instead of 100,000, less than a second in all. If the database is on another computer, each trip there costs time too. So I send many rows in one <code>INSERT</code>.</p><p>The price: until the commit, nothing is safe. If the script crashes, up to 1,000 rows have to be done again. For an import, that's fine, because the file is still there. For a customer who has just read "Thank you for your order", it isn't. In a shop, each order gets its own commit.</p>`,f:[["The script crashes after 60,500 rows. What's in the database, and what do you do?","60,000 rows. The last 500 weren't committed, so the database throws them away. I start the script again from the beginning, and it skips what's already there. For that, the order number is the primary key, and in SQLite or PostgreSQL I write <code>INSERT … ON CONFLICT DO NOTHING</code>."],["Why not one single commit at the very end?","For a file of this size, that works well too: either everything is in, or nothing. With many millions of rows, I wouldn't do it, because after an error near the end, everything starts again. And a transaction that runs for hours can get in the way of others. In SQLite, nobody else can write until it's over."]]}]});

MORE({id:"db.sql",
obj:["Write SELECT … FROM … WHERE … ORDER BY … LIMIT queries","Handle NULL correctly with IS NULL and COALESCE","Read a query in the order the database runs it: FROM, WHERE, SELECT, ORDER BY, LIMIT"],
lead:`<p>A basic SQL query reads like a sentence: <b>SELECT</b> these columns <b>FROM</b> this table <b>WHERE</b> rows match a condition, <b>ORDER BY</b> some column, and give me the first few (<b>LIMIT</b>). You say what you want, not how to loop over rows.</p>
<p>The one trap everyone hits is <b>NULL</b>, which means "unknown". Any comparison with unknown is unknown, so <code>city = NULL</code> is never true, and <code>city != 'London'</code> skips rows whose city is NULL. Use <code>IS NULL</code>, <code>IS NOT NULL</code> and <code>COALESCE(city, 'none')</code>.</p>`,
ex0:[{t:"How the database runs a SELECT",h:`<p>Query: <code>SELECT name FROM customers WHERE city = 'London' ORDER BY name LIMIT 1</code></p>${tr(["Step","Rows left"],[["FROM customers","Ann London, Bob Paris, Cara London, Eve NULL"],["WHERE city = 'London'","Ann, Cara (Eve's NULL is not 'London')"],["SELECT name","Ann, Cara"],["ORDER BY name","Ann, Cara"],["LIMIT 1","Ann"]])}`,code:R`import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE customers(name TEXT, city TEXT)")
con.executemany("INSERT INTO customers VALUES (?, ?)",
                [("Bob", "Paris"), ("Cara", "London"), ("Ann", "London"), ("Eve", None)])
print(con.execute("SELECT name FROM customers WHERE city = 'London' ORDER BY name LIMIT 1").fetchall())  # [('Ann',)]
print(con.execute("SELECT name FROM customers WHERE city != 'London'").fetchall())   # [('Bob',)]  (Eve is missing!)
print(con.execute("SELECT name FROM customers WHERE city IS NULL").fetchall())       # [('Eve',)]`,run:true}],
pit:["Writing <code>= NULL</code> instead of <code>IS NULL</code>.","Expecting rows in insertion order without ORDER BY: SQL makes no promise.","Using a column alias from SELECT inside WHERE: WHERE runs before SELECT."],
chk:[{k:"pick",q:"Which condition finds customers with no city?",o:["<code>city = NULL</code>","<code>city IS NULL</code>","<code>city = ''</code>"],a:1,why:"NULL is never equal to anything, even NULL; IS NULL tests for it."},
{k:"out",q:"Table t has values 1, 2, NULL in column x. What does <code>SELECT COUNT(*) FROM t WHERE x != 2</code> return?",a:"1",why:"Only the row with 1 matches: NULL != 2 is unknown, not true."}],
q:[{q:"What is the difference between WHERE and HAVING?",a:"WHERE filters rows before grouping, so it can't use aggregates. HAVING filters groups after GROUP BY and can use aggregates such as <code>HAVING COUNT(*) > 2</code>. Filter in WHERE when you can: fewer rows reach the grouping step."}]});

MORE({id:"db.joins",
obj:["Combine tables with INNER, LEFT and self joins","Predict which rows a join keeps and where NULLs appear","Find rows with no match using LEFT JOIN … IS NULL or NOT EXISTS"],
lead:`<p>Data is split across tables so each fact is stored once: customers in one table, orders in another, linked by <code>orders.customer_id</code>. A <b>join</b> puts them back together for a query.</p>
<p>An <b>INNER JOIN</b> keeps only pairs that match on both sides: customers who never ordered vanish. A <b>LEFT JOIN</b> keeps every row from the left table and fills the right side with NULL when there's no match, which is how you find "customers with no orders": left join, then keep rows where the order id is NULL.</p>`,
ex0:[{t:"INNER vs LEFT join, row by row",h:`<p>customers: Ann (1), Bob (2), Cy (3). orders: #10 for 1, #11 for 1, #12 for 2.</p>${tr(["Customer","Matching orders","INNER JOIN rows","LEFT JOIN rows"],[["Ann","10, 11","Ann 10, Ann 11","Ann 10, Ann 11"],["Bob","12","Bob 12","Bob 12"],["Cy","none","(dropped)","Cy NULL"]])}`,code:R`import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE customers(id INTEGER, name TEXT);
CREATE TABLE orders(id INTEGER, customer_id INTEGER);
INSERT INTO customers VALUES (1, 'Ann'), (2, 'Bob'), (3, 'Cy');
INSERT INTO orders VALUES (10, 1), (11, 1), (12, 2);
""")
inner = "SELECT c.name, o.id FROM customers c JOIN orders o ON o.customer_id = c.id ORDER BY o.id"
left = "SELECT c.name, o.id FROM customers c LEFT JOIN orders o ON o.customer_id = c.id ORDER BY c.id, o.id"
print(con.execute(inner).fetchall())   # [('Ann', 10), ('Ann', 11), ('Bob', 12)]
print(con.execute(left).fetchall())    # [('Ann', 10), ('Ann', 11), ('Bob', 12), ('Cy', None)]`,run:true}],
pit:["Putting a filter on the right table in WHERE after a LEFT JOIN: it removes the NULL rows and turns it back into an inner join. Put it in the ON clause.","Forgetting that a join can multiply rows: one customer with 3 orders appears 3 times.","Using <code>NOT IN (subquery)</code> when the subquery can return NULL: it returns nothing."],
chk:[{k:"pick",q:"Which join keeps customers who have no orders?",o:["INNER JOIN","customers LEFT JOIN orders","orders LEFT JOIN customers"],a:1,why:"A left join keeps every row of the left table, here customers."},
{k:"val",q:"Ann has 2 orders, Bob 1, Cy 0. How many rows does <code>customers LEFT JOIN orders</code> return?",a:"4",why:"Ann ×2, Bob ×1, and Cy once with NULLs."}],
q:[{q:"What is a self join and when do you use one?",a:"Joining a table to itself under two aliases, for example <code>employees e JOIN employees m ON m.id = e.manager_id</code> to put each employee next to their manager, or comparing a row with the previous day's row."}]});

MORE({id:"db.groupby",
obj:["Summarise rows with GROUP BY and COUNT, SUM, AVG, MIN, MAX","Filter groups with HAVING","Know which columns you're allowed to SELECT next to an aggregate"],
lead:`<p><b>GROUP BY</b> sorts rows into buckets that share a value, then an aggregate turns each bucket into one row: "revenue per customer" is <code>GROUP BY customer_id</code> with <code>SUM(amount)</code>. Every column you SELECT must either be in the GROUP BY or inside an aggregate; otherwise the database wouldn't know which row's value to show.</p>
<p>Think of sorting receipts into one pile per customer, then writing a total on top of each pile. <b>HAVING</b> throws away whole piles afterwards ("only customers who spent over 100").</p>`,
ex0:[{t:"Revenue per customer, bucket by bucket",h:`${tr(["Order","customer","amount","Bucket totals after"],[["1","Ann","120","Ann 120"],["2","Ann","80","Ann 200"],["3","Bob","200","Ann 200, Bob 200"],["4","Ann","40","Ann 240, Bob 200"]])}<p>HAVING SUM(amount) > 210 keeps only Ann.</p>`,code:R`import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE orders(id INTEGER, customer TEXT, amount INTEGER)")
con.executemany("INSERT INTO orders VALUES (?, ?, ?)",
                [(1, "Ann", 120), (2, "Ann", 80), (3, "Bob", 200), (4, "Ann", 40)])
q = "SELECT customer, SUM(amount), COUNT(*) FROM orders GROUP BY customer ORDER BY customer"
print(con.execute(q).fetchall())   # [('Ann', 240, 3), ('Bob', 200, 1)]
print(con.execute(q.replace("ORDER", "HAVING SUM(amount) > 210 ORDER")).fetchall())   # [('Ann', 240, 3)]`,run:true}],
pit:["Selecting a column that isn't grouped or aggregated. PostgreSQL refuses, and so does MySQL with its default settings. SQLite shows the value of some row of the group; only with a single <code>MAX</code> or <code>MIN</code> does it take the row that has that value.","Using WHERE for an aggregate condition: WHERE runs before grouping, so use HAVING.","<code>AVG</code> on integers in some databases does integer division; multiply by 1.0 first."],
chk:[{k:"out",q:"Rows (a, 1), (a, 3), (b, 5). What does <code>SELECT k, SUM(v) FROM t GROUP BY k ORDER BY k</code> return?",a:"[('a', 4), ('b', 5)]",why:"Bucket a sums 1 + 3, bucket b has just 5."},
{k:"pick",q:"Where does <code>COUNT(*) > 1</code> go to keep only repeated emails?",o:["WHERE","HAVING","ORDER BY"],a:1,why:"It's a condition on a group, so it goes in HAVING."}],
q:[{q:"How do you count rows per category including categories with zero rows?",a:"Start from the table that lists every category and LEFT JOIN the facts, then <code>COUNT(fact.id)</code> (not COUNT(*), which would count the NULL row as 1): <code>SELECT c.name, COUNT(p.id) FROM categories c LEFT JOIN products p ON p.category_id = c.id GROUP BY c.name</code>."}]});

MORE({id:"db.window",
obj:["Compute a value per row from related rows without collapsing them (OVER, PARTITION BY, ORDER BY)","Rank with ROW_NUMBER, RANK and DENSE_RANK","Use running totals and LAG / LEAD to compare a row with its neighbours"],
lead:`<p>GROUP BY squashes each group into one row. A <b>window function</b> keeps every row and adds a column computed over a "window" of related rows. <code>RANK() OVER (PARTITION BY dept ORDER BY salary DESC)</code> gives each employee their rank inside their own department, and you still see every employee.</p>
<p>Picture a race results sheet: each runner keeps their own line, but a new column says "3rd in age group". Other favourites: <code>SUM(amount) OVER (ORDER BY day)</code> for a running total (if two rows share a day, add a tie-breaker such as <code>ORDER BY day, id</code>, or both get the same total), and <code>LAG(temp) OVER (ORDER BY day)</code> to look at the row before, which is yesterday's as long as no day is missing.</p>`,
ex0:[{t:"ROW_NUMBER, RANK and DENSE_RANK on a tie",h:`${tr(["name","salary","ROW_NUMBER","RANK","DENSE_RANK"],[["Zoe","200","1","1","1"],["Xi","160","2","2","2"],["Yan","150","3","3","3"],["Tom","150","4","3","3"],["Sam","100","5","5","4"]])}`,code:R`import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE emp(name TEXT, salary INTEGER)")
con.executemany("INSERT INTO emp VALUES (?, ?)",
                [("Zoe", 200), ("Xi", 160), ("Yan", 150), ("Tom", 150), ("Sam", 100)])
q = """SELECT name,
          ROW_NUMBER() OVER (ORDER BY salary DESC, name DESC),
          RANK()       OVER (ORDER BY salary DESC),
          DENSE_RANK() OVER (ORDER BY salary DESC)
       FROM emp ORDER BY salary DESC, name DESC"""
for row in con.execute(q):
    print(row)`,run:true}],
pit:["Filtering on a window function in WHERE: windows are computed after WHERE. Wrap the query in a CTE and filter outside.","Forgetting ORDER BY inside OVER: SUM then gives every row the total of all rows instead of a running total, and LAG has no order to go by.","Using ROW_NUMBER when ties should share a rank (use RANK or DENSE_RANK)."],
chk:[{k:"pick",q:"Salaries 300, 200, 200, 100. Which function numbers them 1, 2, 2, 3?",o:["ROW_NUMBER","RANK","DENSE_RANK"],a:2,why:"DENSE_RANK leaves no gap after a tie; RANK would give 1, 2, 2, 4."},
{k:"out",q:"Daily amounts 5, 3, 4 (in day order). What does <code>SUM(amount) OVER (ORDER BY day)</code> give?",a:"5, 8, 12",why:"A running total adds each day to everything before it."}],
q:[{q:"What does the frame clause <code>ROWS BETWEEN 6 PRECEDING AND CURRENT ROW</code> do?",a:"It limits the window to the current row and the 6 rows before it, so <code>AVG(x) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW)</code> is a 7-day moving average. Without a frame, an ordered window defaults to everything from the start up to the current row (a running total)."}]});

MORE({id:"db.cte",
obj:["Break a hard query into named steps with WITH (common table expressions)","Use subqueries in WHERE, FROM and SELECT, including correlated ones","Walk a hierarchy with a recursive CTE"],
lead:`<p>A <b>CTE</b> is a named temporary result you define at the top of a query with <code>WITH name AS (...)</code> and then use like a table. It turns one unreadable nested query into a few small steps you can test one at a time, like helper variables in code.</p>
<p>A <b>recursive CTE</b> has a starting query plus a part that refers to itself, and it repeats until no new rows appear. That's how SQL walks a tree: start from the boss, then add everyone whose manager is already in the result, again and again.</p>`,
ex0:[{t:"A recursive CTE walking an org chart",h:`<p>Zoe manages Yan and Will; Yan manages Xi.</p>${tr(["Round","New rows (name, level)"],[["start","Zoe 0"],["1","Yan 1, Will 1 (their manager Zoe is in the result)"],["2","Xi 2 (manager Yan is in the result)"],["3","none → stop"]])}`,code:R`import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE emp(id INTEGER, name TEXT, manager_id INTEGER)")
con.executemany("INSERT INTO emp VALUES (?, ?, ?)",
                [(1, "Zoe", None), (2, "Yan", 1), (3, "Will", 1), (4, "Xi", 2)])
q = """WITH RECURSIVE chain(id, name, level) AS (
         SELECT id, name, 0 FROM emp WHERE manager_id IS NULL
         UNION ALL
         SELECT e.id, e.name, c.level + 1 FROM emp e JOIN chain c ON e.manager_id = c.id)
       SELECT name, level FROM chain ORDER BY level, name"""
print(con.execute(q).fetchall())   # [('Zoe', 0), ('Will', 1), ('Yan', 1), ('Xi', 2)]`,run:true}],
pit:["A recursive CTE on data with a cycle loops forever: track the path or cap the depth.","A correlated subquery runs once per outer row; on big tables a join or a window function is often faster.","Using UNION (which removes duplicates) when you mean UNION ALL (faster, keeps every row)."],
chk:[{k:"pick",q:"A table has one row for each folder on a computer: its name, and the name of the folder that it's in. Which of these questions needs a recursive CTE?",o:[R`Which folders are directly in "Photos"?`,"How many folders are directly in each folder?",R`Which folders are gone if you delete "Photos"?`],a:2,why:R`If "Photos" goes, the folders in it go too, then the folders in those, and so on. You don't know in advance how many levels there are, so no fixed number of joins is enough. The other two questions look only one level down, and a plain query can do that. Counting for each folder sounds like many rounds, but one GROUP BY does it.`},
{k:"pick",q:"Which is a correlated subquery?",o:["<code>WHERE e.pay > (SELECT AVG(x.pay) FROM emp x WHERE x.dept = 'ops')</code>","<code>WHERE e.pay > (SELECT AVG(x.pay) FROM emp x WHERE x.dept = e.dept)</code>","<code>WHERE e.dept IN (SELECT x.dept FROM emp x WHERE x.pay > 100)</code>"],a:1,why:"It refers to the outer row (<code>e.dept</code>), so it's evaluated per row. The other two subqueries can run once, on their own."}],
q:[{q:"For every manager, you want to know how many people work below them, at any depth. How do you do that in one query?",a:R`<p>With pairs of boss and person. The usual recursive CTE starts with one boss, this one with all of them, and each row remembers whom it counts for:</p>
<pre><code>WITH RECURSIVE below(boss, person) AS (
  SELECT manager_id, id FROM emp
  WHERE manager_id IS NOT NULL
  UNION ALL
  SELECT b.boss, e.id
  FROM below b JOIN emp e ON e.manager_id = b.person
)
SELECT boss, COUNT(*) FROM below GROUP BY boss</code></pre>
<p>The first part pairs everybody with their own manager. Each round goes one level further down, and <code>boss</code> stays the same. In the end, each person is in the list once for every manager above them.</p>
<p>With 10,000 people and at most 6 managers above anybody, that's at most 60,000 rows, fine for a report.</p>
<p>People without a team are missing. To show them with 0, I start from <code>emp</code>, LEFT JOIN the list, and count <code>person</code> instead of <code>*</code>.</p>`,f:[["Can the same query also give the total salary of each team?",R`Yes. I join <code>emp</code> once more to get each person's salary, and write <code>SUM(e.salary)</code> next to the count. The pairs stay the same. They answer any question about "all the people below".`],["Now this number is shown on a page that everybody opens all day. What do you change?","I store the pairs in a table of their own (a closure table), so that no recursion is needed for reading. The price comes when a team moves: then the pairs of everybody in it have to change, in the same transaction."]]}]});

MORE({id:"db.er",
obj:["Turn a feature description into entities, attributes and relationships","Model one-to-many with a foreign key and many-to-many with a junction table","Draw and read an ER diagram's crow's-foot notation"],
lead:`<p>Data modelling is deciding what tables you need before writing any SQL. Read the feature description and underline the nouns: <b>entities</b> become tables (customer, order, product), their facts become columns, and the verbs between them are <b>relationships</b>.</p>
<p>The relationship decides the shape. One customer has many orders: put <code>customer_id</code> on orders (<b>one-to-many</b>). An order has many products and a product is in many orders: you need a third table between them, a <b>junction table</b> (also called join table): order_items(order_id, product_id, quantity) (<b>many-to-many</b>).</p>`,
ex0:[{t:"From a sentence to tables",h:`<p>"Students enrol in courses; a course has many students."</p>${tr(["Noun or verb","Becomes"],[["student","students(id, name)"],["course","courses(id, title)"],["enrols in (many-to-many)","enrolments(student_id, course_id, enrolled_on)"]])}`,code:R`import sqlite3

con = sqlite3.connect(":memory:")
con.executescript("""
CREATE TABLE students(id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE courses(id INTEGER PRIMARY KEY, title TEXT);
CREATE TABLE enrolments(student_id INTEGER REFERENCES students(id),
                         course_id INTEGER REFERENCES courses(id),
                         PRIMARY KEY (student_id, course_id));
INSERT INTO students VALUES (1, 'Ali'), (2, 'Bea');
INSERT INTO courses VALUES (1, 'SQL'), (2, 'Python');
INSERT INTO enrolments VALUES (1, 1), (1, 2), (2, 1);
""")
q = """SELECT c.title, COUNT(*) FROM courses c JOIN enrolments e ON e.course_id = c.id
       GROUP BY c.title ORDER BY c.title"""
print(con.execute(q).fetchall())   # [('Python', 1), ('SQL', 2)]`,run:true}],
pit:["Putting a many-to-many in comma-separated columns instead of a junction table.","Forgetting attributes that belong to the relationship itself (quantity on order_items, the date on enrolments).","Copying values that change (a product's current price) instead of storing what was true at the time."],
chk:[{k:"pick",q:"A user can belong to many teams and a team has many users. How many tables?",o:["2: users and teams with a team_id on users","3: users, teams and a memberships junction table","1: users with a teams column"],a:1,why:"Many-to-many needs a junction table."},
{k:"pick",q:"Where does the foreign key go for \"one customer has many orders\"?",o:["customer_id on orders","order_id on customers","In both tables"],a:0,why:"The many side points to the one side."}],
q:[{q:"How do you model a comment that can belong to either a post or a photo?",a:"Options: two nullable foreign keys (post_id, photo_id) with a CHECK that exactly one is set (keeps referential integrity); separate post_comments and photo_comments tables; or a polymorphic (commentable_type, commentable_id) pair, which is flexible but loses foreign-key checks."}]});

MORE({id:"db.normalization",
obj:["Spot update, insert and delete anomalies in a flat table","Normalise to 1NF, 2NF and 3NF using functional dependencies","Decide when denormalising for read speed is worth it"],
lead:`<p>Normalisation means <b>storing each fact once</b>. If a customer's city is copied onto every one of their orders, changing the city means updating many rows, and if you miss one the data contradicts itself (an <b>update anomaly</b>). Splitting into customers and orders removes the copies.</p>
<p>The rules are built on <b>functional dependencies</b>: "customer_id → city" means knowing the customer tells you the city. 3NF in one line: every non-key column depends on <i>the key, the whole key, and nothing but the key</i>. Read-heavy systems sometimes copy data back on purpose (<b>denormalise</b>) to avoid joins, and accept the cost of keeping copies in sync.</p>`,
ex0:[{t:"Finding the repeated fact",h:`${tr(["order_id","customer_id","city","amount"],[["1","7","London","120"],["2","7","London","80"],["3","9","Paris","200"]])}<p>customer_id → city, and city is repeated per order. Move it: customers(customer_id, city), orders(order_id, customer_id, amount).</p>`,code:R`rows = [(1, 7, "London", 120), (2, 7, "London", 80), (3, 9, "Paris", 200)]

def holds(rows, a, b):
    """Does column a determine column b?"""
    seen = {}
    for r in rows:
        if seen.setdefault(r[a], r[b]) != r[b]:
            return False
    return True

print(holds(rows, 1, 2))   # True:  customer_id -> city, so city belongs in customers
print(holds(rows, 2, 3))   # False: city doesn't determine amount`,run:true}],
pit:["Normalising so far that every page needs eight joins: stop at 3NF unless you have a reason.","Denormalising before measuring a real read problem.","Thinking a dependency holds because today's sample data agrees; it's a rule about all possible data."],
chk:[{k:"pick",q:"A table repeats the customer's email on every order. What goes wrong when the customer changes email?",o:["Insert anomaly","Update anomaly","Nothing"],a:1,why:"Some rows may keep the old email, so the data contradicts itself."},
{k:"pick",q:"order_items(order_id, product_id, product_name, quantity) with key (order_id, product_id). Which column breaks 2NF?",o:["quantity","product_name","product_id"],a:1,why:"product_name depends on product_id alone, only part of the key. quantity needs both columns, and product_id is itself part of the key."}],
q:[{q:"Give an example where you would deliberately denormalise.",a:"<p>In a feed. Each post shows its author's name and the number of likes. Without copies, every page needs a join with the users and has to count the likes. But the feed is read far more often than any of it changes. So I store <code>author_name</code> and <code>like_count</code> in the row of the post, and one query on one table is enough.</p><p>The price: the same name stands in many rows. If somebody changes it, all their posts have to follow. So the change creates an event, and a worker updates the copies. For a few seconds, some posts show the old name, and nobody minds. The number of likes goes up in the same transaction as the new like.</p><p>I only do this if a frequent read is too slow, and if a copy may be out of date for a moment. Before that, I try an index.</p>"},
{q:"What is BCNF and how does it differ from 3NF?",a:"Boyce–Codd normal form requires every determinant (the left side of any functional dependency) to be a candidate key. 3NF allows an exception when the dependent column is part of some candidate key. BCNF removes slightly more redundancy but can make some dependencies impossible to enforce without a join."}]});

MORE({id:"db.indexes",
obj:["Explain how a B-tree index turns a full scan into a few page reads","Pick columns and column order for a composite index (the leftmost-prefix rule)","Weigh the costs: slower writes, more storage, and when the index isn't used"],
lead:`<p>Without an index, finding <code>WHERE email = 'a@x.com'</code> means reading every row: a <b>full table scan</b>. An index is a separate sorted structure, usually a <b>B-tree</b>, that maps column values to row locations, like the index at the back of a book. Because each tree node holds hundreds of keys, a table of a billion rows is only about 4 levels deep: 4 page reads instead of millions.</p>
<p>A composite index on <code>(last_name, first_name)</code> is sorted by last name, then first name, like a phone book. It helps queries on last_name, or last_name and first_name, but not first_name alone (the <b>leftmost-prefix rule</b>). Every index also has to be updated on every insert, so add the ones your queries need, not one per column.</p>`,
ex0:[{t:"Watching SQLite switch from a scan to an index",h:`${tr(["Step","Query plan says"],[["Before the index","SCAN users (reads every row)"],["CREATE INDEX idx_email ON users(email)","-"],["After the index","SEARCH users USING INDEX idx_email (email=?)"]])}`,code:R`import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE users(id INTEGER PRIMARY KEY, email TEXT, name TEXT)")
con.executemany("INSERT INTO users(email, name) VALUES (?, ?)",
                [("u%d@x.com" % i, "n%d" % i) for i in range(1000)])
q = "EXPLAIN QUERY PLAN SELECT name FROM users WHERE email = 'u5@x.com'"
print(con.execute(q).fetchall()[0][-1])   # SCAN users
con.execute("CREATE INDEX idx_email ON users(email)")
print(con.execute(q).fetchall()[0][-1])   # SEARCH users USING INDEX idx_email (email=?)`,run:true}],
pit:["Wrapping the indexed column in a function (<code>WHERE lower(email) = ...</code>): the index on email can't be used.","A leading wildcard (<code>LIKE '%son'</code>) can't use a B-tree index.","Indexing a column with very few distinct values (a boolean): scanning is often just as fast."],
chk:[{k:"pick",q:"A table of users has an index on the email, and each login looks up one email. The table grows from 1 million rows to 100 million. How many pages does a login have to read now?",o:["About one more than before","About 10 times as many as before","About 100 times as many as before"],a:0,why:"The index is a tree, and each page of it leads to hundreds of others. So one more level is enough for a table that is 100 times as big. That's why a login stays quick while the app grows. Without the index, the database would read every row to find one, and that really would take 100 times as many pages."},
{k:"pick",q:"What gets slower when you add an index?",o:["SELECTs on that column","INSERTs and UPDATEs","Nothing"],a:1,why:"Every write must also update each index."}],
q:[{q:"What is a covering index?",a:"An index that contains every column a query needs, so the database answers from the index alone without visiting the table rows. For <code>SELECT name FROM users WHERE email = ?</code>, an index on (email, name) is covering."}]});

MORE({id:"db.explain",
obj:["Read a query plan: scan vs search, which index, join order, temporary sorts","Find the slow step of a query and fix it with an index or a rewrite","Replace OFFSET pagination with keyset (seek) pagination"],
lead:`<p>You write what you want; the database's <b>query planner</b> picks how to get it: which index to use, which table to read first, whether to sort. <code>EXPLAIN</code> (in SQLite, <code>EXPLAIN QUERY PLAN</code>; in PostgreSQL, <code>EXPLAIN ANALYZE</code>) shows that plan. It's the first thing to look at when a query is slow.</p>
<p>Look for three things: a <b>scan</b> of a big table where you expected a search, a <b>temporary B-tree</b> for ORDER BY or GROUP BY (a sort the index could have avoided), and estimated row counts far from the real ones (stale statistics, fix with ANALYZE).</p>`,
ex0:[{t:"An index that also removes the sort",h:`${tr(["Index","Plan for WHERE customer_id = 7 ORDER BY created"],[["none","SCAN orders + USE TEMP B-TREE FOR ORDER BY"],["(customer_id)","SEARCH orders USING INDEX + USE TEMP B-TREE FOR ORDER BY"],["(customer_id, created)","SEARCH orders USING COVERING INDEX (no sort: rows come out in order)"]])}`,code:R`import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE orders(id INTEGER PRIMARY KEY, customer_id INTEGER, created TEXT)")
q = "EXPLAIN QUERY PLAN SELECT id FROM orders WHERE customer_id = 7 ORDER BY created"
def plan():
    return [row[-1] for row in con.execute(q)]
print(plan())
con.execute("CREATE INDEX i1 ON orders(customer_id)")
print(plan())
con.execute("CREATE INDEX i2 ON orders(customer_id, created)")
print(plan())`,run:true}],
pit:["Guessing instead of reading the plan.","Testing on a tiny dev database: the planner chooses differently on millions of rows.","<code>OFFSET 100000</code>: the database still reads and throws away 100,000 rows."],
chk:[{k:"pick",q:"A plan says <code>USE TEMP B-TREE FOR ORDER BY</code>. What is it doing?",o:["Using your index","Sorting the rows itself","Creating a permanent index"],a:1,why:"It builds a temporary structure to sort, because no index gives the rows in that order."},
{k:"pick",q:"Which is keyset pagination?",o:["<code>ORDER BY id LIMIT 20 OFFSET :rows_seen</code>","<code>WHERE id &gt; :last_seen_id ORDER BY id LIMIT 20</code>","<code>WHERE row_no BETWEEN :first AND :last ORDER BY id</code>"],a:1,why:"It seeks straight to where the last page ended, using the index. With OFFSET or a row number, the database first has to go through all the rows before the page."}],
q:[{q:"What is the N+1 query problem and how do you fix it?",a:"Loading a list (1 query) and then running one more query per item to fetch related data (N queries), common with ORMs. Fix it with a join, an IN query that fetches all related rows at once, or the ORM's eager loading (select_related / prefetch_related)."},
{q:"Why do database statistics matter for performance?",a:"The planner estimates how many rows each step returns from stored statistics (row counts, distinct values, histograms). If they're stale it may pick a nested-loop join or a scan that's terrible for the real data. Running ANALYZE (or autovacuum's analyze) refreshes them."}]});

MORE({id:"db.acid",
obj:["Explain atomicity, consistency, isolation and durability with a bank transfer","Use BEGIN, COMMIT and ROLLBACK so a group of changes all happen or none do","Describe how a write-ahead log makes commits survive crashes"],
lead:`<p>A <b>transaction</b> groups several changes into one all-or-nothing unit. Moving 50 from Ann to Bob is two updates: take 50 from Ann, give 50 to Bob. If the power fails between them, money disappears, unless both updates are in one transaction.</p>
<p><b>ACID</b> names the promises. <b>Atomic</b>: all or nothing. <b>Consistent</b>: constraints (like "balance ≥ 0") hold before and after. <b>Isolated</b>: concurrent transactions don't see each other's half-done work. <b>Durable</b>: once COMMIT returns, the change survives a crash, because it was first written to a <b>write-ahead log</b> on disk.</p>`,
ex0:[{t:"A transfer that fails halfway is rolled back",h:`${tr(["Step","Ann","Bob"],[["start","100","0"],["BEGIN; take 150 from Ann","-50 (not committed)","0"],["CHECK(balance ≥ 0) fails","","",],["ROLLBACK","100","0"]])}`,code:R`import sqlite3

con = sqlite3.connect(":memory:", isolation_level=None)    # we control BEGIN / COMMIT
con.execute("CREATE TABLE acct(name TEXT PRIMARY KEY, balance INTEGER CHECK (balance >= 0))")
con.executemany("INSERT INTO acct VALUES (?, ?)", [("ann", 100), ("bob", 0)])

def transfer(src, dst, amount):
    try:
        con.execute("BEGIN")
        con.execute("UPDATE acct SET balance = balance + ? WHERE name = ?", (amount, dst))
        con.execute("UPDATE acct SET balance = balance - ? WHERE name = ?", (amount, src))
        con.execute("COMMIT")
        return "ok"
    except sqlite3.IntegrityError:
        con.execute("ROLLBACK")
        return "rolled back"

print(transfer("ann", "bob", 150), con.execute("SELECT * FROM acct").fetchall())
print(transfer("ann", "bob", 30), con.execute("SELECT * FROM acct").fetchall())`,run:true}],
pit:["Doing two related updates in autocommit mode: a crash between them leaves half the change.","Calling an external API (send an email, charge a card) inside a transaction: it can't be rolled back.","Keeping a transaction open while waiting for a user: it holds locks and blocks others."],
chk:[{k:"pick",q:"Which ACID property guarantees a committed transfer survives a power cut?",o:["Atomicity","Isolation","Durability"],a:2,why:"Durability: committed changes are on disk (in the log) before COMMIT returns."},
{k:"pick",q:"The second update of a transfer fails and the database undoes the first. Which property is that?",o:["Atomicity","Consistency","Durability"],a:0,why:"All or nothing is atomicity."}],
q:[{q:"How does a write-ahead log give durability and atomicity?",a:"Before changing data pages, the database appends a record of the change to a log and forces it to disk (fsync) at commit. After a crash it replays the log: redo committed transactions whose pages weren't written yet, undo changes from transactions that never committed. Pages themselves can be flushed lazily."},
{q:"What does the C in ACID mean, and who is responsible for it?",a:"That a transaction moves the database from one valid state to another, where valid means all declared rules hold: constraints, foreign keys, CHECKs, triggers. The database enforces the rules you declare; the application is responsible for transactions that make sense (for example, a transfer that debits and credits the same amount)."}]});

MORE({id:"db.isolation",
obj:["Name the anomalies: dirty read, non-repeatable read, phantom, lost update, write skew","Match isolation levels (read committed, repeatable read / snapshot, serializable) to the anomalies they prevent","Fix a lost update with an atomic UPDATE, SELECT … FOR UPDATE or a version check"],
lead:`<p>Isolation is about what happens when transactions run at the same time. Perfect isolation (<b>serializable</b>) means the result is the same as if they had run one after another, but it costs locking or aborted retries, so databases offer weaker levels by default.</p>
<p>The classic bug is the <b>lost update</b>. Two requests both read a like counter of 10, both add 1, both write 11: one like vanished. The fix is to let the database do the read-modify-write in one step (<code>UPDATE posts SET likes = likes + 1</code>), lock the row (<code>SELECT … FOR UPDATE</code>), or check a version number when writing.</p>`,
ex0:[{t:"A lost update, step by step",h:`${tr(["Time","Request A","Request B","likes in the table"],[["1","read 10","","10"],["2","","read 10","10"],["3","write 10 + 1","","11"],["4","","write 10 + 1","11 (A's like is lost)"]])}`,code:R`likes = 10

a_read = likes          # A reads 10
b_read = likes          # B reads 10
likes = a_read + 1      # A writes 11
likes = b_read + 1      # B writes 11: A's increment is gone
print(likes)            # 11, not 12

likes = 10
likes += 1              # an atomic UPDATE likes = likes + 1 for A
likes += 1              # and for B
print(likes)            # 12`,run:true}],
pit:["Assuming your database's default is serializable: PostgreSQL defaults to read committed, MySQL InnoDB to repeatable read.","Doing read-modify-write in application code without a lock or version check.","Forgetting that serializable transactions can be aborted and must be retried."],
chk:[{k:"pick",q:"<code>x</code> is 10. One transaction adds 5 to it, another one doubles it. They run at the same moment with the strictest level, SERIALIZABLE, and in the end both are committed. What can <code>x</code> be now?",o:["15 or 20","25 or 30","Only 30","15, 20, 25 or 30"],a:1,why:"SERIALIZABLE promises a result that the two could also reach one after the other. Add, then double: 30. Double, then add: 25. With 15 or 20, one of the two changes would be lost, and this level prevents that. But it doesn't promise which of the two comes first, so 30 isn't the only possible result."},
{k:"pick",q:"Which statement avoids a lost update on a counter?",o:["Read the value, add 1 in Python, write it back","<code>UPDATE t SET n = n + 1 WHERE id = ?</code>","Read it twice to be sure"],a:1,why:"The database does the read and write atomically on the row."}],
q:[{q:"What is optimistic concurrency control?",a:"Don't lock when reading; store a version number on each row and update with <code>UPDATE … SET …, version = version + 1 WHERE id = ? AND version = ?</code>. If zero rows changed, someone else updated first: reload and retry. It's good when conflicts are rare."},
{q:"What is a phantom read?",a:"A transaction runs the same range query twice (for example <code>WHERE room = 5 AND day = '2024-06-01'</code>) and the second time sees a new row that another transaction inserted. Row locks can't prevent it because the row didn't exist; you need predicate or range locks (serializable) or a unique constraint."}]});

MORE({id:"db.mvcc",
obj:["Explain how MVCC keeps several versions of a row so readers don't block writers","Decide which version a snapshot sees using transaction ids","Explain why old versions must be cleaned up (vacuum) and why long transactions hurt"],
lead:`<p><b>Multi-version concurrency control</b> means an update doesn't overwrite a row; it adds a new version and marks the old one as replaced. Each version records which transaction created it and which one deleted it. A transaction reading the table gets a <b>snapshot</b>: it sees only versions committed before the snapshot was taken, usually at its first statement.</p>
<p>So a long report can read a consistent picture while others keep writing: readers never block writers and writers never block readers. The price: old versions pile up and must be cleaned away (PostgreSQL's <b>VACUUM</b>) once no running snapshot can still see them.</p>`,
ex0:[{t:"Which version does each snapshot see?",h:`<p>Row versions: v1 created by tx 5, replaced by tx 9. v2 created by tx 9.</p>${tr(["Reader snapshot taken after tx","Sees v1?","Sees v2?"],[["7","yes (5 committed, 9 not yet)","no"],["10","no (replaced by 9)","yes"]])}`,code:R`versions = [("v1", 5, 9), ("v2", 9, None)]      # (value, created_by, deleted_by)

def visible(snapshot_tx):
    """Committed transactions are those with id < snapshot_tx."""
    for value, made, gone in versions:
        if made < snapshot_tx and (gone is None or gone >= snapshot_tx):
            return value

print(visible(7))    # v1
print(visible(10))   # v2`,run:true}],
pit:["Leaving a transaction open for hours: no row version that was replaced since then can be vacuumed, so tables bloat.","Thinking MVCC prevents all anomalies: snapshot isolation still allows write skew.","Disabling autovacuum to \"save resources\"."],
chk:[{k:"pick",q:"Under MVCC, a long report reads a table while others update it. What happens?",o:["The writers wait until the report has finished","The report reads its snapshot, and writers carry on","The report sees each update as soon as it's committed"],a:1,why:"Readers read old versions; writers create new ones. So nobody waits, and the report stays consistent although the table changes."},
{k:"pick",q:"When can an old row version be removed?",o:["As soon as the transaction that replaced it has committed","When no running transaction's snapshot can still see it","When the transaction that created it has finished"],a:1,why:"As long as some snapshot might read it, it must stay. The commit of the new version isn't enough: an older report may still be running."}],
q:[{q:R`You move a long report to a read replica in PostgreSQL. After a while, it stops with "canceling statement due to conflict with recovery". Why?`,a:"<p>Because the clean-up on the primary has caught up with the report. The report reads old versions of rows, the ones that belong to its snapshot. But the primary doesn't know about this snapshot, so VACUUM removes them there. The removal is in the log that the primary sends, and the replica has to repeat it. Now it can either fall behind or stop the report. By default, it waits up to 30 seconds, and then stops the report.</p><p>So I decide who pays:</p><ul><li><b>The replica</b>: with a higher <code>max_standby_streaming_delay</code>, it waits longer. Meanwhile, its data gets older.</li><li><b>The primary</b>: with <code>hot_standby_feedback</code>, it keeps the old versions. Its tables grow, as if the report ran there.</li><li><b>The report</b>: I cut it into shorter pieces, or start it again when it's stopped.</li></ul>",f:[["Which of the three do you choose?","It depends on what else the replica does. If it's only there for reports, I let it wait for an hour, and nobody minds. If it also answers the website, or has to take over when the primary fails, it mustn't fall behind. Then the reports get a replica of their own."],["With <code>hot_standby_feedback</code>, is the report safe from everything?","No, it only makes sure that the old versions stay. If somebody deletes the table on the primary, or adds a column to it, the replica has to repeat that, and nobody may be reading the table at that moment. So it waits its 30 seconds again, and then stops the report. Such changes have to wait until the reports are done."]]},
{q:"How does PostgreSQL know which transactions were committed when a snapshot was taken?",a:"A snapshot records xmin (the oldest still-running transaction id), xmax (the next id to be assigned) and the list of ids running in between. A version is visible if its creating transaction is below xmax, not in the running list and committed (checked in the commit log), and its deleting transaction isn't."}]});

MORE({id:"db.nosql",
obj:["Name the four NoSQL families: key-value, document, wide-column, graph, and a typical use of each","Design keys and partitions from the queries you need (query-first modelling)","Spot and fix a hot partition"],
lead:`<p>"NoSQL" covers databases that drop some relational features (joins, a fixed schema, multi-row transactions) to scale out across many machines or to fit a data shape better. <b>Key-value</b> (Redis, DynamoDB) is a giant dictionary. <b>Document</b> (MongoDB) stores JSON-like objects. <b>Wide-column</b> (Cassandra) stores rows grouped by a partition key and sorted by a clustering key. <b>Graph</b> (Neo4j) stores nodes and edges.</p>
<p>The big mindset change: in SQL you model the data and then write any query; in Cassandra or DynamoDB you <b>start from the queries</b> and design one table per access pattern, because the partition key decides which machine holds the data and you can only query efficiently by it.</p>`,
ex0:[{t:"Choosing a partition key from the query",h:`<p>Query: "the latest 20 messages in a chat".</p>${tr(["Partition key","Clustering key","Result"],[["message_id","-","every message on a different partition: the query hits all of them"],["chat_id","sent_at DESC","one partition, already sorted: read the first 20"]])}`,code:R`from collections import defaultdict
import bisect

table = defaultdict(list)          # partition key -> rows sorted by clustering key

def insert(chat_id, sent_at, text):
    bisect.insort(table[chat_id], (-sent_at, text))   # newest first

for t, (chat, text) in enumerate([("c1", "hi"), ("c2", "yo"), ("c1", "how are you"), ("c1", "fine")]):
    insert(chat, t, text)

print([text for _, text in table["c1"][:2]])   # ['fine', 'how are you']: one partition read`,run:true}],
pit:["Choosing NoSQL for scale you don't have, then rebuilding joins and transactions in application code.","A partition key with few values (country, today's date) concentrates traffic on one node.","Modelling Cassandra tables like normalised SQL tables, then needing joins it doesn't have."],
chk:[{k:"pick",q:"Which store suits \"find friends of friends who like jazz\"?",o:["Key-value","Graph","Wide-column"],a:1,why:"Graph databases traverse relationships efficiently."},
{k:"pick",q:"An IoT table is partitioned by date. What goes wrong?",o:["A query for one day has to ask every partition","Today's writes all go to the same partition","Each new day needs a new node for its partition"],a:1,why:"Every device writes to today's partition, which becomes hot, while the others are idle. Add the device id or a bucket to the key. Reading one day is the easy part here: it's a single partition."}],
q:[{q:"When would you choose a document database over a relational one?",a:"When records are self-contained and read as a whole (a product with varying attributes, a user profile, a CMS page), the schema changes often, and you rarely need joins or multi-record transactions. If the data is highly connected or needs strong cross-record constraints, a relational database is usually better."},
{q:"What does DynamoDB single-table design mean?",a:"Putting several entity types in one table with generic keys (PK = 'USER#42', SK = 'ORDER#2024-01-05') so related items share a partition and one query fetches a user and their orders together. It's fast and cheap at scale but harder to read and to change when new access patterns appear."}]});

MORE({id:"db.lsm",
obj:["Describe the LSM write path: write-ahead log, memtable, flush to sorted SSTables","Follow the read path: memtable, then SSTables newest first, using Bloom filters","Compare B-trees and LSM trees using read, write and space amplification"],
lead:`<p>A B-tree updates pages in place, which means random disk writes. A <b>log-structured merge tree</b> never updates in place. Writes go to a log (for crash safety) and an in-memory sorted table, the <b>memtable</b>. When it fills up, it's written to disk in one go as an immutable sorted file, an <b>SSTable</b>. Writes are fast and sequential.</p>
<p>Reads pay instead: a key may be in the memtable or any SSTable, so check newest first; Bloom filters skip files that surely don't have the key. Background <b>compaction</b> merges SSTables, keeping only the newest value per key and dropping deleted keys (tombstones). RocksDB, Cassandra and LevelDB work this way.</p>`,
ex0:[{t:"Reading a key, newest first",h:`${tr(["Where","Contains","Looking for b"],[["memtable","a = 9","not here"],["SSTable 2 (newer)","b = 5, c = 1","found: b = 5, stop"],["SSTable 1 (older)","a = 1, b = 2","(not read: b = 2 is stale)"]])}`,code:R`memtable = {"a": 9}
sstables = [{"a": 1, "b": 2}, {"b": 5, "c": 1}]     # oldest first

def get(key):
    if key in memtable:
        return memtable[key]
    for table in reversed(sstables):                 # newest file first
        if key in table:
            return table[key]
    return None

print(get("b"), get("a"), get("z"))   # 5 9 None`,run:true}],
pit:["Deleting by removing the key from the memtable only: older SSTables still have it. Write a tombstone.","Forgetting compaction needs spare disk space and I/O; it can slow foreground traffic.","Choosing an LSM store for a read-heavy, update-in-place workload where a B-tree fits better."],
chk:[{k:"pick",q:"What does a Bloom filter tell the read path?",o:["That a file surely has the key, or surely doesn't","That a file surely doesn't have the key, or may have it","That a file has the newest value of the key, or an old one"],a:1,why:"A Bloom filter can rule a file out, saving a disk read. It can't confirm a key: a \"maybe\" can be a false alarm."},
{k:"pick",q:"Why are LSM writes fast?",o:["They skip the log and go straight to memory","They're buffered in memory, then written in sequence","They're stored unsorted, and sorted only when they're read"],a:1,why:"No random in-place page updates: the memtable is kept sorted and flushed as one sequential file. The log isn't skipped, but adding to its end is sequential too."}],
q:[{q:"Compare size-tiered and leveled compaction.",a:"Size-tiered merges SSTables of similar size into bigger ones: low write amplification, but a key can be in many files (worse reads) and it needs lots of temporary space. Leveled keeps each level as non-overlapping files 10× bigger than the last, so a key is in at most one file per level: better reads and space, more rewriting (higher write amplification)."},
{q:"How is a delete handled in an LSM tree?",a:"By writing a tombstone, a special marker meaning 'deleted as of now'. Reads that hit the tombstone return not found even if older files have a value. Compaction later drops both the tombstone and the older values, once it's sure no older file still holds the key."}]});

MORE({id:"db.keys",
obj:["Choose a primary key: surrogate (auto id, UUID) or natural (email, ISBN)","Protect data with FOREIGN KEY, UNIQUE, NOT NULL and CHECK constraints","Let the database, not application code, enforce uniqueness under concurrency"],
lead:`<p>Constraints are rules the database checks on every write, so bad data can't get in no matter which code path writes it. <b>PRIMARY KEY</b> identifies each row. <b>FOREIGN KEY</b> says a value must exist in another table (no order for customer 99 if there's no customer 99). <b>UNIQUE</b>, <b>NOT NULL</b> and <b>CHECK</b> (like <code>price &gt; 0</code>) cover the rest.</p>
<p>Why not check in Python instead? Two sign-ups with the same email can both run "is this email taken?" at the same moment, both see no, and both insert. A UNIQUE constraint makes the second insert fail, every time.</p>`,
ex0:[{t:"Constraints rejecting bad rows",h:`${tr(["Insert","Result"],[["user 1, a@x.com","ok"],["user 2, a@x.com","UNIQUE fails"],["order for user 99","FOREIGN KEY fails"],["order with amount −5","CHECK fails"]])}`,code:R`import sqlite3

con = sqlite3.connect(":memory:")
con.execute("PRAGMA foreign_keys = ON")      # SQLite checks foreign keys only when asked
con.executescript("""
CREATE TABLE users(id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE);
CREATE TABLE orders(id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id),
                    amount INTEGER CHECK (amount > 0));
""")
for sql in ["INSERT INTO users VALUES (1, 'a@x.com')", "INSERT INTO users VALUES (2, 'a@x.com')",
            "INSERT INTO orders VALUES (1, 99, 10)", "INSERT INTO orders VALUES (2, 1, -5)"]:
    try:
        con.execute(sql)
        print("ok")
    except sqlite3.IntegrityError as e:
        print("rejected:", e)`,run:true}],
pit:["Using a natural key that can change (email, phone) as the primary key that other tables reference.","Checking uniqueness only in application code (a race condition).","Forgetting that SQLite enforces foreign keys only after <code>PRAGMA foreign_keys = ON</code>."],
chk:[{k:"pick",q:"Two requests sign up the same email at once. What guarantees only one succeeds?",o:["Checking SELECT … WHERE email = ? first","A UNIQUE constraint on email","A try/except in Python"],a:1,why:"Only the database sees both inserts and can reject the second."},
{k:"pick",q:"Which constraint stops an order pointing to a customer that doesn't exist?",o:["PRIMARY KEY","CHECK","FOREIGN KEY"],a:2,why:"A foreign key requires the referenced row to exist. A CHECK looks only at the values in the row itself."}],
q:[{q:"UUID or auto-increment integer as a primary key?",a:"Auto-increment: small, fast, ordered (good for B-tree inserts), but leaks counts and needs a central counter. Random UUIDs (v4): generated anywhere and safe to expose, but bigger and scatter inserts across the index. Time-ordered ids (UUIDv7, ULID, Snowflake) give most benefits of both."}]});

MORE({id:"db.sqlinterview",
obj:["Recognise the classic SQL interview patterns: top-N per group, gaps and islands, consecutive rows, running totals, de-duplication","Plan a query in steps with CTEs before writing it","Test your query on edge cases: ties, NULLs, empty groups"],
lead:`<p>SQL interview questions repeat a small set of patterns. <b>Top N per group</b>: rank with a window function, then filter. <b>Compare with the previous row</b>: LAG or a self join. <b>Consecutive runs</b> (gaps and islands): the date minus the row number is constant within a run. <b>Duplicates</b>: GROUP BY … HAVING COUNT(*) > 1, or ROW_NUMBER to keep one.</p>
<p>The habit that matters most: say the steps out loud first ("first get each user's daily logins, then number them, then group by date minus number"), write each step as a CTE, and test on the awkward cases: ties, NULLs and a group with no rows.</p>`,
ex0:[{t:"Gaps and islands: date minus row number",h:`<p>One user's login days. Within a run of consecutive days, day − row_number stays the same.</p>${tr(["day","row_number","day − row_number","run"],[["1","1","0","A"],["2","2","0","A"],["3","3","0","A"],["5","4","1","B"],["6","5","1","B"]])}<p>Run A has 3 days: the user logged in 3 days in a row.</p>`,code:R`import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE logins(user_id TEXT, day INTEGER)")
con.executemany("INSERT INTO logins VALUES (?, ?)", [("u1", d) for d in (1, 2, 3, 5, 6)] + [("u2", 1), ("u2", 3)])
q = """WITH numbered AS (
         SELECT user_id, day, day - ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY day) AS grp FROM logins)
       SELECT user_id, MAX(cnt) FROM (SELECT user_id, grp, COUNT(*) AS cnt FROM numbered GROUP BY user_id, grp)
       GROUP BY user_id ORDER BY user_id"""
print(con.execute(q).fetchall())   # [('u1', 3), ('u2', 1)]`,run:true}],
pit:["Writing the whole query at once and debugging a 40-line block. Build it CTE by CTE.","Forgetting ties in top-N questions: ask whether ties share a place.","Counting the same login day twice: take DISTINCT days first.","Calling a column <code>user</code>: in PostgreSQL, that word means the account that runs the query, so <code>GROUP BY user</code> puts all rows into one group, without an error. Call it <code>user_id</code>."],
chk:[{k:"pick",q:"Which pattern answers \"the 3 highest-paid employees in each department\"?",o:["<code>GROUP BY</code> department with <code>MAX(salary)</code>, then keep the top 3 groups","<code>DENSE_RANK()</code> per department, highest salary first, then keep ranks 1 to 3","<code>ORDER BY</code> department, highest salary first, then keep 3 rows with <code>LIMIT 3</code>"],a:1,why:"A window rank per department, then a filter outside, is the top-N-per-group pattern. <code>MAX</code> gives only one salary per department, and <code>LIMIT 3</code> cuts the whole result, not each department."},
{k:"val",q:"Login days 10, 11, 12, 20. What is the longest run of consecutive days?",a:"3",why:"10, 11, 12 is a run of 3; 20 stands alone."}],
q:[{q:"How do you find the median salary in SQL without a MEDIAN function?",a:"Number the rows with ROW_NUMBER() OVER (ORDER BY salary) and count them with COUNT(*) OVER (); keep the row(s) whose number is in (FLOOR((n + 1) / 2), FLOOR((n + 2) / 2)) and AVG them. For an odd n that's one middle row, for an even n the two middle rows."}]});
}
