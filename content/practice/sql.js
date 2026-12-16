// Practice for the Databases & SQL lessons: runnable SQL problems (your query runs against a real
// SQLite database rebuilt for every test), Python problems for the ideas underneath (indexes,
// transactions, isolation, MVCC, LSM trees), practice questions, and free LeetCode SQL picks.

// ---------- the shared practice database ----------
const SQ_DB = R`import sqlite3
SCHEMA = """
CREATE TABLE customers(id INTEGER PRIMARY KEY, name TEXT, city TEXT, joined TEXT);
CREATE TABLE orders(id INTEGER PRIMARY KEY, customer_id INTEGER, amount INTEGER, created TEXT, status TEXT);
CREATE TABLE products(id INTEGER PRIMARY KEY, name TEXT, category TEXT, price INTEGER);
CREATE TABLE employees(id INTEGER PRIMARY KEY, name TEXT, dept TEXT, salary INTEGER, manager_id INTEGER);
CREATE TABLE students(id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE courses(id INTEGER PRIMARY KEY, title TEXT);
CREATE TABLE enrollments(student_id INTEGER, course_id INTEGER);
CREATE TABLE logs(id INTEGER PRIMARY KEY, num INTEGER);
CREATE TABLE weather(id INTEGER PRIMARY KEY, day TEXT, temp INTEGER);
CREATE TABLE people(id INTEGER PRIMARY KEY, email TEXT);
"""
DATA = {
    "customers": [(1, "Ann", "London", "2023-01-05"), (2, "Bob", "Paris", "2023-02-11"), (3, "Cara", "London", "2023-03-20"),
                  (4, "Dev", "Berlin", "2023-03-22"), (5, "Eve", None, "2023-04-01")],
    "orders": [(1, 1, 120, "2024-01-01", "paid"), (2, 1, 80, "2024-01-03", "paid"), (3, 2, 200, "2024-01-03", "paid"),
               (4, 3, 50, "2024-01-04", "refunded"), (5, 1, 40, "2024-01-05", "paid"), (6, 4, 300, "2024-01-05", "paid"),
               (7, 2, 60, "2024-01-06", "pending")],
    "products": [(1, "Laptop", "tech", 1200), (2, "Mouse", "tech", 25), (3, "Desk", "home", 300), (4, "Lamp", "home", 45),
                 (5, "Pen", "office", 2), (6, "Monitor", "tech", 250), (7, "Chair", "home", 150)],
    "employees": [(1, "Zoe", "eng", 200, None), (2, "Yan", "eng", 150, 1), (3, "Xi", "eng", 160, 2), (4, "Will", "sales", 120, 1),
                  (5, "Vic", "sales", 130, 4), (6, "Uma", "sales", 90, 4), (7, "Tom", "eng", 150, 2), (8, "Sam", "hr", 100, 1)],
    "students": [(1, "Ali"), (2, "Bea"), (3, "Cy"), (4, "Di")],
    "courses": [(1, "SQL"), (2, "Python"), (3, "Networks")],
    "enrollments": [(1, 1), (1, 2), (2, 1), (2, 2), (2, 3), (3, 3)],
    "logs": [(1, 1), (2, 1), (3, 1), (4, 2), (5, 1), (6, 2), (7, 2), (8, 2)],
    "weather": [(1, "2024-01-01", 10), (2, "2024-01-02", 25), (3, "2024-01-03", 20), (4, "2024-01-04", 30)],
    "people": [(1, "a@x.com"), (2, "b@x.com"), (3, "a@x.com"), (4, "c@x.com"), (5, "b@x.com")],
}
def run(q, **over):
    """Build a fresh database (tables can be replaced: run(q, orders=[...])) and return the query's rows."""
    con = sqlite3.connect(":memory:")
    con.executescript(SCHEMA)
    for t, rows in {**DATA, **over}.items():
        if rows:
            con.executemany("INSERT INTO %s VALUES (%s)" % (t, ",".join("?" * len(rows[0]))), rows)
    return con.execute(q).fetchall()
`;
const SQ_DOC = `<details class="sqdoc"><summary>The practice database (click to see the tables)</summary><p class="small">Every test builds a fresh in-memory SQLite database with these tables, runs the SQL your <code>query()</code> returns, and compares the rows. Some tests swap in different rows to catch queries that only work on this data.</p>
<pre>customers(id, name, city, joined)
  1 Ann London 2023-01-05 · 2 Bob Paris · 3 Cara London · 4 Dev Berlin · 5 Eve NULL
orders(id, customer_id, amount, created, status)
  1 c1 120 2024-01-01 paid · 2 c1 80 01-03 paid · 3 c2 200 01-03 paid · 4 c3 50 01-04 refunded
  5 c1 40 01-05 paid · 6 c4 300 01-05 paid · 7 c2 60 01-06 pending
products(id, name, category, price)
  Laptop tech 1200 · Mouse tech 25 · Desk home 300 · Lamp home 45 · Pen office 2 · Monitor tech 250 · Chair home 150
employees(id, name, dept, salary, manager_id)
  1 Zoe eng 200 – · 2 Yan eng 150 →1 · 3 Xi eng 160 →2 · 4 Will sales 120 →1
  5 Vic sales 130 →4 · 6 Uma sales 90 →4 · 7 Tom eng 150 →2 · 8 Sam hr 100 →1
students(id, name) · courses(id, title) · enrollments(student_id, course_id)
logs(id, num) · weather(id, day, temp) · people(id, email)</pre></details>`;
const SQ_ST = R`def query():
    return """
    SELECT ...
    """`;

// ---------- db.intro ----------
P({id:"sq1",tp:"sql",c:"db.intro",t:"A table is a list of rows",d:"E",pr:1,p:`Before SQL, do it by hand. <code>rows</code> is a list of dicts (one per row). Write <code>select(rows, cols, where)</code> that returns a list of tuples with the values of <code>cols</code>, for the rows where every <code>column: value</code> pair in <code>where</code> matches. Keep the original row order. This is exactly what <code>SELECT cols FROM t WHERE ...</code> does.`,
sig:"select(rows, cols, where)",
setup:R`R = [{"id": 1, "name": "Ann", "city": "London"}, {"id": 2, "name": "Bob", "city": "Paris"}, {"id": 3, "name": "Cara", "city": "London"}]`,
T:[["select(R, ['name'], {'city': 'London'})","[('Ann',), ('Cara',)]"],["select(R, ['id', 'city'], {})","[(1, 'London'), (2, 'Paris'), (3, 'London')]"],["select(R, ['name'], {'city': 'London', 'id': 3})","[('Cara',)]"],["select(R, ['name'], {'city': 'Rome'})","[]"]],
h:[`Loop over rows; skip a row if any <code>row[k] != v</code> for the pairs in where.`,`Build the tuple with <code>tuple(row[c] for c in cols)</code>.`],
sol:R`def select(rows, cols, where):
    out = []
    for row in rows:
        if all(row.get(k) == v for k, v in where.items()):
            out.append(tuple(row[c] for c in cols))
    return out`,
why:`A database does the same filter-then-project, but with indexes so it doesn't have to look at every row.`,
w:["Nested loops comparing every column would work but are hard to read.","Filter (WHERE) first, then project (SELECT the columns you want).",["For each row, check all where pairs match.","If so, build a tuple of the chosen columns.","Return the list in the original order."],"An empty where matches every row: all() of nothing is True."]});

// ---------- db.sql ----------
P({id:"sq2",tp:"sql",c:"db.sql",t:"London customers, A to Z",d:"E",pr:1,p:`Return the SQL that lists the <b>names</b> of customers who live in London, sorted alphabetically.${SQ_DOC}`,
sig:"query()",st:SQ_ST,setup:SQ_DB,
T:[["run(query())","[('Ann',), ('Cara',)]"],["run(query(), customers=[(1, 'Zed', 'London', ''), (2, 'Amy', 'London', ''), (3, 'Max', 'Leeds', '')])","[('Amy',), ('Zed',)]"],["run(query(), customers=[(1, 'Kim', 'Paris', '')])","[]"]],
h:[`<code>SELECT name FROM customers WHERE ... ORDER BY ...</code>`,`Strings compare with = and single quotes: <code>city = 'London'</code>.`],
sol:R`def query():
    return """
    SELECT name FROM customers
    WHERE city = 'London'
    ORDER BY name
    """`,
why:`SELECT picks columns, WHERE filters rows, ORDER BY sorts. Without ORDER BY the order is not guaranteed.`,
w:["Reading the whole table and filtering in Python wastes the database's work.","Let SQL filter and sort.",["SELECT name FROM customers","WHERE city = 'London'","ORDER BY name"],"Double quotes mean an identifier in standard SQL; use single quotes for text."]});

P({id:"sq3",tp:"sql",c:"db.sql",t:"Three most expensive products",d:"E",pr:1,p:`Return the <b>name and price</b> of the 3 most expensive products, most expensive first.${SQ_DOC}`,
sig:"query()",st:SQ_ST,setup:SQ_DB,
T:[["run(query())","[('Laptop', 1200), ('Desk', 300), ('Monitor', 250)]"],["run(query(), products=[(1, 'A', 'x', 5), (2, 'B', 'x', 9)])","[('B', 9), ('A', 5)]"],["run(query(), products=[(1, 'A', 'x', 1), (2, 'B', 'x', 4), (3, 'C', 'x', 3), (4, 'D', 'x', 2)])","[('B', 4), ('C', 3), ('D', 2)]"]],
h:[`ORDER BY price DESC, then LIMIT.`],
sol:R`def query():
    return """
    SELECT name, price FROM products
    ORDER BY price DESC
    LIMIT 3
    """`,
why:`ORDER BY ... DESC LIMIT k is the SQL "top k". With an index on price the database can stop after k rows.`,
w:["Fetching all rows and sorting in Python moves every row over the wire.","Sort descending and keep the first three.",["SELECT name, price FROM products","ORDER BY price DESC","LIMIT 3"],"LIMIT without ORDER BY returns any 3 rows."]});

P({id:"sq4",tp:"sql",c:"db.sql",t:"Customers with no city",d:"E",pr:2,p:`Return the names of customers whose <code>city</code> is missing (NULL), sorted by name. Then think: why doesn't <code>city = NULL</code> work?${SQ_DOC}`,
sig:"query()",st:SQ_ST,setup:SQ_DB,
T:[["run(query())","[('Eve',)]"],["run(query(), customers=[(1, 'B', None, ''), (2, 'A', None, ''), (3, 'C', 'X', '')])","[('A',), ('B',)]"],["run(query(), customers=[(1, 'A', 'X', '')])","[]"]],
h:[`NULL means "unknown": any comparison with it is unknown, so use <code>IS NULL</code>.`],
sol:R`def query():
    return """
    SELECT name FROM customers
    WHERE city IS NULL
    ORDER BY name
    """`,
why:`NULL = NULL is not true (it's NULL), so rows with NULL never match =. IS NULL and IS NOT NULL are the only safe tests.`,
w:["WHERE city = NULL returns nothing, silently.","Use IS NULL.",["SELECT name FROM customers","WHERE city IS NULL","ORDER BY name"],"NOT IN with a NULL in the list also returns nothing: a classic bug."]});

// ---------- db.joins ----------
P({id:"sq5",tp:"sql",c:"db.joins",t:"Orders with customer names",d:"E",pr:1,p:`For every order, return <code>(order id, customer name, amount)</code>, sorted by order id.${SQ_DOC}`,
sig:"query()",st:SQ_ST,setup:SQ_DB,
T:[["run(query())","[(1, 'Ann', 120), (2, 'Ann', 80), (3, 'Bob', 200), (4, 'Cara', 50), (5, 'Ann', 40), (6, 'Dev', 300), (7, 'Bob', 60)]"],["run(query(), orders=[(9, 2, 5, '', 'paid')])","[(9, 'Bob', 5)]"],["run(query(), orders=[(1, 99, 5, '', 'paid')])","[]"]],
h:[`<code>JOIN customers c ON c.id = o.customer_id</code>`,`Give tables short aliases so the columns are unambiguous.`],
sol:R`def query():
    return """
    SELECT o.id, c.name, o.amount
    FROM orders o
    JOIN customers c ON c.id = o.customer_id
    ORDER BY o.id
    """`,
why:`An inner join keeps only rows with a match on both sides, so an order for an unknown customer disappears.`,
w:["Looking up each customer with a separate query is the N+1 problem.","One join matches every order with its customer.",["FROM orders o JOIN customers c ON c.id = o.customer_id","SELECT o.id, c.name, o.amount","ORDER BY o.id"],"An inner join silently drops orders whose customer is missing."]});

P({id:"sq6",tp:"sql",c:"db.joins",t:"Customers who never ordered",d:"E",pr:1,p:`Return the names of customers with <b>no orders at all</b>, sorted by name.${SQ_DOC}`,
sig:"query()",st:SQ_ST,setup:SQ_DB,
T:[["run(query())","[('Eve',)]"],["run(query(), orders=[])","[('Ann',), ('Bob',), ('Cara',), ('Dev',), ('Eve',)]"],["run(query(), orders=[(1, 1, 1, '', 'x'), (2, 2, 1, '', 'x'), (3, 3, 1, '', 'x'), (4, 4, 1, '', 'x'), (5, 5, 1, '', 'x')])","[]"]],
h:[`LEFT JOIN keeps every customer; customers without orders get NULLs on the order side.`,`Then <code>WHERE o.id IS NULL</code>.`],
sol:R`def query():
    return """
    SELECT c.name
    FROM customers c
    LEFT JOIN orders o ON o.customer_id = c.id
    WHERE o.id IS NULL
    ORDER BY c.name
    """`,
why:`LEFT JOIN + IS NULL is the "anti-join". NOT EXISTS (SELECT 1 FROM orders WHERE customer_id = c.id) is equivalent and often clearer.`,
w:["NOT IN (SELECT customer_id FROM orders) breaks if any customer_id is NULL.","Anti-join: keep customers whose left join found nothing.",["FROM customers c LEFT JOIN orders o ON o.customer_id = c.id","WHERE o.id IS NULL","ORDER BY c.name"],"Putting a condition on o in WHERE (other than IS NULL) turns the LEFT JOIN back into an inner join."]});

P({id:"sq7",tp:"sql",c:"db.joins",t:"Earning more than their manager",d:"E",pr:1,p:`Return the names of employees who earn <b>more</b> than their own manager, sorted by name. (LeetCode 181.)${SQ_DOC}`,
sig:"query()",st:SQ_ST,setup:SQ_DB,
T:[["run(query())","[('Vic',), ('Xi',)]"],["run(query(), employees=[(1, 'Boss', 'x', 10, None), (2, 'A', 'x', 11, 1), (3, 'B', 'x', 9, 1)])","[('A',)]"],["run(query(), employees=[(1, 'Boss', 'x', 10, None)])","[]"]],
h:[`Join the table to itself: one copy for the employee, one for the manager.`],
sol:R`def query():
    return """
    SELECT e.name
    FROM employees e
    JOIN employees m ON m.id = e.manager_id
    WHERE e.salary > m.salary
    ORDER BY e.name
    """`,
why:`A self-join treats one table as two roles. Aliases (e, m) make it readable.`,
w:["Comparing each employee with a subquery per row works but is clumsy.","Self-join employee → manager, then compare salaries.",["FROM employees e JOIN employees m ON m.id = e.manager_id","WHERE e.salary > m.salary","SELECT e.name ORDER BY e.name"],"Equal salaries are not 'more': use >, not >=."]});

P({id:"sq8",tp:"sql",c:"db.joins",t:"Every customer and their order count",d:"M",pr:2,p:`Return <code>(name, number of orders)</code> for <b>every</b> customer, including those with zero, sorted by count descending, then name.${SQ_DOC}`,
sig:"query()",st:SQ_ST,setup:SQ_DB,
T:[["run(query())","[('Ann', 3), ('Bob', 2), ('Cara', 1), ('Dev', 1), ('Eve', 0)]"],["run(query(), orders=[])","[('Ann', 0), ('Bob', 0), ('Cara', 0), ('Dev', 0), ('Eve', 0)]"],["run(query(), customers=[(1, 'A', '', ''), (2, 'B', '', '')], orders=[(1, 2, 1, '', ''), (2, 2, 1, '', '')])","[('B', 2), ('A', 0)]"]],
h:[`LEFT JOIN, then GROUP BY the customer.`,`<code>COUNT(o.id)</code> counts only matched rows; <code>COUNT(*)</code> would count 1 for customers with no orders.`],
sol:R`def query():
    return """
    SELECT c.name, COUNT(o.id) AS n
    FROM customers c
    LEFT JOIN orders o ON o.customer_id = c.id
    GROUP BY c.id, c.name
    ORDER BY n DESC, c.name
    """`,
why:`COUNT(column) skips NULLs, which is exactly what you want after a LEFT JOIN.`,
w:["An inner join loses the zero-order customers.","LEFT JOIN keeps them; COUNT(o.id) gives them 0.",["FROM customers c LEFT JOIN orders o ON o.customer_id = c.id","GROUP BY c.id, c.name","SELECT c.name, COUNT(o.id) ORDER BY 2 DESC, 1"],"COUNT(*) counts the NULL row, so customers with no orders would show 1."]});

// ---------- db.groupby ----------
P({id:"sq9",tp:"sql",c:"db.groupby",t:"Revenue per customer",d:"E",pr:1,p:`Return <code>(customer_id, total amount)</code> of <b>paid</b> orders per customer, biggest total first.${SQ_DOC}`,
sig:"query()",st:SQ_ST,setup:SQ_DB,
T:[["run(query())","[(4, 300), (1, 240), (2, 200)]"],["run(query(), orders=[(1, 7, 5, '', 'paid'), (2, 7, 6, '', 'paid'), (3, 8, 20, '', 'refunded')])","[(7, 11)]"],["run(query(), orders=[(1, 1, 5, '', 'pending')])","[]"]],
h:[`WHERE filters rows before grouping; GROUP BY customer_id; SUM(amount).`],
sol:R`def query():
    return """
    SELECT customer_id, SUM(amount) AS total
    FROM orders
    WHERE status = 'paid'
    GROUP BY customer_id
    ORDER BY total DESC
    """`,
why:`GROUP BY collapses rows with the same key into one; aggregates (SUM, COUNT, AVG, MIN, MAX) summarise each group.`,
w:["Summing in Python after fetching every order is slow on real data.","Filter, group, sum, sort.",["WHERE status = 'paid'","GROUP BY customer_id","SELECT customer_id, SUM(amount) ORDER BY 2 DESC"],"Filtering paid orders in HAVING instead of WHERE doesn't work: status isn't a group-level value."]});

P({id:"sq10",tp:"sql",c:"db.groupby",t:"Customers with at least 2 paid orders",d:"E",pr:1,p:`Return the ids of customers with <b>two or more paid</b> orders, sorted.${SQ_DOC}`,
sig:"query()",st:SQ_ST,setup:SQ_DB,
T:[["run(query())","[(1,)]"],["run(query(), orders=[(1, 5, 1, '', 'paid'), (2, 5, 1, '', 'paid'), (3, 6, 1, '', 'paid')])","[(5,)]"],["run(query(), orders=[(1, 5, 1, '', 'paid'), (2, 5, 1, '', 'refunded')])","[]"]],
h:[`HAVING filters groups after aggregation: <code>HAVING COUNT(*) &gt;= 2</code>.`],
sol:R`def query():
    return """
    SELECT customer_id
    FROM orders
    WHERE status = 'paid'
    GROUP BY customer_id
    HAVING COUNT(*) >= 2
    ORDER BY customer_id
    """`,
why:`WHERE filters rows, HAVING filters groups. The order: FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY.`,
w:["You can't write WHERE COUNT(*) >= 2: WHERE runs before groups exist.","Group, then keep groups with HAVING.",["WHERE status = 'paid'","GROUP BY customer_id","HAVING COUNT(*) >= 2"],"Forgetting the paid filter counts refunded orders too."]});

P({id:"sq11",tp:"sql",c:"db.groupby",t:"Category price summary",d:"E",pr:2,p:`For each product category return <code>(category, number of products, cheapest, most expensive, average price rounded to 1 decimal)</code>, sorted by category.${SQ_DOC}`,
sig:"query()",st:SQ_ST,setup:SQ_DB,
T:[["run(query())","[('home', 3, 45, 300, 165.0), ('office', 1, 2, 2, 2.0), ('tech', 3, 25, 1200, 491.7)]"],["run(query(), products=[(1, 'A', 'z', 1), (2, 'B', 'z', 2)])","[('z', 2, 1, 2, 1.5)]"],["run(query(), products=[(1, 'A', 'b', 10), (2, 'B', 'a', 3)])","[('a', 1, 3, 3, 3.0), ('b', 1, 10, 10, 10.0)]"]],
h:[`COUNT(*), MIN(price), MAX(price), ROUND(AVG(price), 1)`],
sol:R`def query():
    return """
    SELECT category, COUNT(*), MIN(price), MAX(price), ROUND(AVG(price), 1)
    FROM products
    GROUP BY category
    ORDER BY category
    """`,
why:`One pass over the table computes several aggregates at once.`,
w:["Running one query per category repeats the scan.","GROUP BY category with five aggregates.",["GROUP BY category","SELECT category, COUNT(*), MIN(price), MAX(price), ROUND(AVG(price), 1)","ORDER BY category"],"AVG of integers is a float in SQLite but integer division in some databases: round deliberately."]});

// ---------- db.window ----------
P({id:"sq12",tp:"sql",c:"db.window",t:"Rank products within each category",d:"M",pr:1,p:`Return <code>(category, name, price, rank)</code> where rank is 1 for the most expensive product <b>in its category</b>. Use RANK (ties share a rank). Sort by category, then rank, then name.${SQ_DOC}`,
sig:"query()",st:SQ_ST,setup:SQ_DB,
T:[["run(query())","[('home', 'Desk', 300, 1), ('home', 'Chair', 150, 2), ('home', 'Lamp', 45, 3), ('office', 'Pen', 2, 1), ('tech', 'Laptop', 1200, 1), ('tech', 'Monitor', 250, 2), ('tech', 'Mouse', 25, 3)]"],["run(query(), products=[(1, 'A', 'x', 5), (2, 'B', 'x', 5), (3, 'C', 'x', 1)])","[('x', 'A', 5, 1), ('x', 'B', 5, 1), ('x', 'C', 1, 3)]"],["run(query(), products=[(1, 'A', 'x', 5)])","[('x', 'A', 5, 1)]"]],
h:[`<code>RANK() OVER (PARTITION BY category ORDER BY price DESC)</code>`],
sol:R`def query():
    return """
    SELECT category, name, price,
           RANK() OVER (PARTITION BY category ORDER BY price DESC) AS rnk
    FROM products
    ORDER BY category, rnk, name
    """`,
why:`A window function computes a value per row using other rows, without collapsing them like GROUP BY.`,
w:["A correlated subquery counting pricier products per row works but is O(n²).","PARTITION BY splits into groups; ORDER BY inside OVER decides the rank order.",["RANK() OVER (PARTITION BY category ORDER BY price DESC)","Select it next to the normal columns","ORDER BY category, rnk, name"],"RANK leaves gaps after ties (1, 1, 3); DENSE_RANK doesn't (1, 1, 2); ROW_NUMBER never ties."]});

P({id:"sq13",tp:"sql",c:"db.window",t:"Running revenue by day",d:"M",pr:2,p:`Using <b>paid</b> orders, return <code>(day, revenue that day, running total so far)</code> sorted by day.${SQ_DOC}`,
sig:"query()",st:SQ_ST,setup:SQ_DB,
T:[["run(query())","[('2024-01-01', 120, 120), ('2024-01-03', 280, 400), ('2024-01-05', 340, 740)]"],["run(query(), orders=[(1, 1, 5, 'd2', 'paid'), (2, 1, 3, 'd1', 'paid'), (3, 1, 4, 'd1', 'paid')])","[('d1', 7, 7), ('d2', 5, 12)]"],["run(query(), orders=[(1, 1, 5, 'd1', 'pending')])","[]"]],
h:[`First group by day (a subquery or CTE), then <code>SUM(rev) OVER (ORDER BY day)</code>.`],
sol:R`def query():
    return """
    WITH daily AS (
        SELECT created AS day, SUM(amount) AS rev
        FROM orders WHERE status = 'paid'
        GROUP BY created
    )
    SELECT day, rev, SUM(rev) OVER (ORDER BY day) AS running
    FROM daily
    ORDER BY day
    """`,
why:`SUM() OVER (ORDER BY ...) is a cumulative sum: each row adds everything up to and including itself.`,
w:["A self-join summing all earlier days is O(n²).","Aggregate per day, then a running window sum.",["CTE daily: GROUP BY created, SUM(amount)","SELECT day, rev, SUM(rev) OVER (ORDER BY day)","ORDER BY day"],"Without grouping first, two orders on the same day produce two rows."]});

P({id:"sq14",tp:"sql",c:"db.window",t:"Top earner per department",d:"M",pr:1,p:`Return <code>(dept, name, salary)</code> for the single highest-paid employee in each department (if tied, the smaller id wins), sorted by dept.${SQ_DOC}`,
sig:"query()",st:SQ_ST,setup:SQ_DB,
T:[["run(query())","[('eng', 'Zoe', 200), ('hr', 'Sam', 100), ('sales', 'Vic', 130)]"],["run(query(), employees=[(1, 'A', 'x', 5, None), (2, 'B', 'x', 5, None)])","[('x', 'A', 5)]"],["run(query(), employees=[(1, 'A', 'x', 1, None), (2, 'B', 'y', 2, None), (3, 'C', 'y', 3, None)])","[('x', 'A', 1), ('y', 'C', 3)]"]],
h:[`<code>ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC, id)</code>, then keep rn = 1.`,`You can't filter a window function in WHERE of the same SELECT: wrap it in a subquery.`],
sol:R`def query():
    return """
    SELECT dept, name, salary FROM (
        SELECT dept, name, salary,
               ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC, id) AS rn
        FROM employees
    )
    WHERE rn = 1
    ORDER BY dept
    """`,
why:`"Top N per group" = ROW_NUMBER over a partition + filter in an outer query. It's one of the most-asked SQL patterns.`,
w:["GROUP BY dept with MAX(salary) gives the salary but not reliably the name.","Number rows inside each department, keep number 1.",["Inner query: ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC, id)","Outer query: WHERE rn = 1","ORDER BY dept"],"Use RANK instead if ties should all be returned."]});

// ---------- db.cte ----------
P({id:"sq15",tp:"sql",c:"db.cte",t:"Second highest salary",d:"M",pr:1,p:`Return one row with the second highest <b>distinct</b> salary, or NULL if there isn't one. (LeetCode 176.)${SQ_DOC}`,
sig:"query()",st:SQ_ST,setup:SQ_DB,
T:[["run(query())","[(160,)]"],["run(query(), employees=[(1, 'A', 'x', 5, None)])","[(None,)]"],["run(query(), employees=[(1, 'A', 'x', 5, None), (2, 'B', 'x', 5, None), (3, 'C', 'x', 3, None)])","[(3,)]"]],
h:[`The max of salaries below the max: <code>SELECT MAX(salary) FROM employees WHERE salary &lt; (SELECT MAX(salary) FROM employees)</code>.`,`MAX over zero rows is NULL, which is what we want.`],
sol:R`def query():
    return """
    SELECT MAX(salary)
    FROM employees
    WHERE salary < (SELECT MAX(salary) FROM employees)
    """`,
why:`A scalar subquery returns one value you can compare against. ORDER BY ... LIMIT 1 OFFSET 1 needs DISTINCT and returns no row (not NULL) when missing.`,
w:["ORDER BY salary DESC LIMIT 1 OFFSET 1 breaks on duplicates and returns no row instead of NULL.","Max of everything below the max.",["Inner: SELECT MAX(salary) FROM employees","Outer: MAX(salary) WHERE salary < inner","Zero rows → MAX gives NULL"],"Ties at the top must not count as the second highest."]});

P({id:"sq16",tp:"sql",c:"db.cte",t:"Org chart levels (recursive CTE)",d:"H",pr:2,p:`Return <code>(name, level)</code> for every employee, where the top boss (no manager) is level 0, their reports level 1, and so on. Sort by level, then name.${SQ_DOC}`,
sig:"query()",st:SQ_ST,setup:SQ_DB,
T:[["run(query())","[('Zoe', 0), ('Sam', 1), ('Will', 1), ('Yan', 1), ('Tom', 2), ('Uma', 2), ('Vic', 2), ('Xi', 2)]"],["run(query(), employees=[(1, 'A', 'x', 1, None), (2, 'B', 'x', 1, 1), (3, 'C', 'x', 1, 2), (4, 'D', 'x', 1, 3)])","[('A', 0), ('B', 1), ('C', 2), ('D', 3)]"],["run(query(), employees=[(1, 'A', 'x', 1, None), (2, 'B', 'x', 1, None)])","[('A', 0), ('B', 0)]"]],
h:[`<code>WITH RECURSIVE chain(id, name, level) AS (anchor UNION ALL recursive step)</code>`,`Anchor: employees with manager_id IS NULL at level 0. Step: join employees whose manager is in chain, level + 1.`],
sol:R`def query():
    return """
    WITH RECURSIVE chain(id, name, level) AS (
        SELECT id, name, 0 FROM employees WHERE manager_id IS NULL
        UNION ALL
        SELECT e.id, e.name, c.level + 1
        FROM employees e JOIN chain c ON e.manager_id = c.id
    )
    SELECT name, level FROM chain
    ORDER BY level, name
    """`,
why:`A recursive CTE is SQL's loop: it's how you walk trees and graphs (org charts, category trees, bill of materials) inside the database.`,
w:["Joining the table to itself a fixed number of times only works for a known depth.","Recursive CTE: start at the roots, repeatedly add the next level.",["Anchor: roots at level 0","UNION ALL step: employees whose manager is in the chain, level + 1","Select and sort"],"A cycle in the data makes it loop forever: real code adds a depth limit."]});

P({id:"sq17",tp:"sql",c:"db.cte",t:"Orders above the customer's average",d:"M",pr:2,p:`Return the ids of orders whose amount is greater than <b>that customer's</b> average order amount, sorted by id.${SQ_DOC}`,
sig:"query()",st:SQ_ST,setup:SQ_DB,
T:[["run(query())","[(1,), (3,)]"],["run(query(), orders=[(1, 1, 10, '', ''), (2, 1, 30, '', ''), (3, 2, 5, '', '')])","[(2,)]"],["run(query(), orders=[(1, 1, 10, '', ''), (2, 1, 10, '', '')])","[]"]],
h:[`A CTE with each customer's average, joined back to orders.`,`Or a correlated subquery: <code>amount &gt; (SELECT AVG(amount) FROM orders o2 WHERE o2.customer_id = o.customer_id)</code>.`],
sol:R`def query():
    return """
    WITH avgs AS (
        SELECT customer_id, AVG(amount) AS a FROM orders GROUP BY customer_id
    )
    SELECT o.id FROM orders o
    JOIN avgs ON avgs.customer_id = o.customer_id
    WHERE o.amount > avgs.a
    ORDER BY o.id
    """`,
why:`CTEs name intermediate results so a query reads top to bottom like steps.`,
w:["A correlated subquery is correct but recomputes the average per row (the optimiser may or may not fix that).","Compute averages once in a CTE, join back.",["avgs: GROUP BY customer_id, AVG(amount)","JOIN orders to avgs on customer_id","WHERE amount > average"],"Customers with one order never qualify: an order can't beat its own average."]});

// ---------- db.er ----------
P({id:"sq18",tp:"sql",c:"db.er",t:"Many-to-many: students and courses",d:"M",pr:2,p:`Students and courses are many-to-many through <code>enrollments(student_id, course_id)</code>. Return <code>(student name, number of courses)</code> for every student, including students in no course, sorted by count descending then name.${SQ_DOC}`,
sig:"query()",st:SQ_ST,setup:SQ_DB,
T:[["run(query())","[('Bea', 3), ('Ali', 2), ('Cy', 1), ('Di', 0)]"],["run(query(), enrollments=[])","[('Ali', 0), ('Bea', 0), ('Cy', 0), ('Di', 0)]"],["run(query(), students=[(1, 'X')], enrollments=[(1, 1), (1, 2), (1, 3)])","[('X', 3)]"]],
h:[`LEFT JOIN students to enrollments and COUNT the matched course ids.`],
sol:R`def query():
    return """
    SELECT s.name, COUNT(e.course_id) AS n
    FROM students s
    LEFT JOIN enrollments e ON e.student_id = s.id
    GROUP BY s.id, s.name
    ORDER BY n DESC, s.name
    """`,
why:`A many-to-many relationship always becomes a third "junction" table holding pairs of foreign keys.`,
w:["Storing a comma-separated list of course ids in the student row breaks joins and integrity.","Junction table + LEFT JOIN + COUNT.",["FROM students s LEFT JOIN enrollments e ON e.student_id = s.id","GROUP BY s.id","COUNT(e.course_id), sort"],"Students with no enrollments disappear with an inner join."]});

P({id:"sq19",tp:"sql",c:"db.er",t:"Who takes every course?",d:"H",pr:3,p:`Return the names of students enrolled in <b>every</b> course, sorted. (Relational division: a classic hard SQL question.)${SQ_DOC}`,
sig:"query()",st:SQ_ST,setup:SQ_DB,
T:[["run(query())","[('Bea',)]"],["run(query(), enrollments=[(1, 1), (1, 2), (1, 3), (3, 1), (3, 2), (3, 3)])","[('Ali',), ('Cy',)]"],["run(query(), enrollments=[])","[]"]],
h:[`Count each student's distinct courses and compare with the total number of courses.`],
sol:R`def query():
    return """
    SELECT s.name
    FROM students s
    JOIN enrollments e ON e.student_id = s.id
    GROUP BY s.id, s.name
    HAVING COUNT(DISTINCT e.course_id) = (SELECT COUNT(*) FROM courses)
    ORDER BY s.name
    """`,
why:`"For all" in SQL is usually HAVING COUNT(DISTINCT x) = (total), or a double NOT EXISTS.`,
w:["Checking each course one by one needs a query per course.","Count distinct courses per student; compare with the total.",["JOIN students to enrollments","GROUP BY student","HAVING COUNT(DISTINCT course_id) = (SELECT COUNT(*) FROM courses)"],"Without DISTINCT, a duplicate enrollment row would fake a full set."]});

// ---------- db.normalization ----------
P({id:"sq20",tp:"sql",c:"db.normalization",t:"Does a functional dependency hold?",d:"E",pr:2,p:`A functional dependency <code>A → B</code> means rows that agree on columns A always agree on column B. Write <code>fd_holds(rows, lhs, rhs)</code>: <code>rows</code> is a list of dicts, <code>lhs</code> a list of column names, <code>rhs</code> one column. Return True if the dependency holds in the data.`,
sig:"fd_holds(rows, lhs, rhs)",
setup:R`R = [{"order": 1, "cust": "Ann", "city": "London", "item": "Pen"},
     {"order": 1, "cust": "Ann", "city": "London", "item": "Ink"},
     {"order": 2, "cust": "Bob", "city": "Paris", "item": "Pen"},
     {"order": 3, "cust": "Ann", "city": "Leeds", "item": "Cup"}]`,
T:[["fd_holds(R, ['order'], 'cust')","True"],["fd_holds(R, ['cust'], 'city')","False"],["fd_holds(R, ['order', 'item'], 'city')","True"],["fd_holds(R, ['item'], 'cust')","False"],["fd_holds([], ['a'], 'b')","True"]],
h:[`Map each lhs value tuple to the first rhs value you see; a different value later breaks the dependency.`],
sol:R`def fd_holds(rows, lhs, rhs):
    seen = {}
    for r in rows:
        key = tuple(r[c] for c in lhs)
        if key in seen and seen[key] != r[rhs]:
            return False
        seen.setdefault(key, r[rhs])
    return True`,
why:`Normal forms are defined by functional dependencies: 2NF/3NF/BCNF say non-key columns must depend on the key, the whole key and nothing but the key.`,
w:["Comparing every pair of rows is O(n²).","One dict from lhs-tuple to the rhs value seen.",["For each row build key = tuple of lhs values","If key seen with a different rhs → False","Otherwise remember it; True at the end"],"Here cust → city fails (Ann moved), which is exactly the update anomaly normalisation prevents."]});

P({id:"sq21",tp:"sql",c:"db.normalization",t:"Normalise a flat orders table",d:"M",pr:2,p:`A spreadsheet export repeats customer details on every line: rows are <code>(order_id, customer, city, product, price)</code>. Write <code>normalise(rows)</code> returning a tuple of three sorted lists: <code>customers</code> as <code>(customer, city)</code>, <code>orders</code> as <code>(order_id, customer)</code> and <code>lines</code> as <code>(order_id, product, price)</code>, each without duplicates. Assume each customer has one city.`,
sig:"normalise(rows)",
setup:R`R = [(1, "Ann", "London", "Pen", 2), (1, "Ann", "London", "Ink", 5), (2, "Bob", "Paris", "Pen", 2), (3, "Ann", "London", "Cup", 7)]`,
T:[["normalise(R)","([('Ann', 'London'), ('Bob', 'Paris')], [(1, 'Ann'), (2, 'Bob'), (3, 'Ann')], [(1, 'Ink', 5), (1, 'Pen', 2), (2, 'Pen', 2), (3, 'Cup', 7)])"],["normalise([])","([], [], [])"],["normalise([(5, 'Z', 'Rome', 'A', 1), (5, 'Z', 'Rome', 'A', 1)])","([('Z', 'Rome')], [(5, 'Z')], [(5, 'A', 1)])"]],
h:[`Use sets to drop duplicates, then sort each.`,`Each fact should live in exactly one place: a customer's city, an order's customer, a line's product and price.`],
sol:R`def normalise(rows):
    customers, orders, lines = set(), set(), set()
    for oid, cust, city, product, price in rows:
        customers.add((cust, city))
        orders.add((oid, cust))
        lines.add((oid, product, price))
    return sorted(customers), sorted(orders), sorted(lines)`,
why:`After splitting, changing Ann's city is one update in one row, not one per order line: no update anomaly.`,
w:["Keeping the flat table means updating Ann's city in many rows (and missing some).","One table per entity, linked by keys.",["customers: (customer, city)","orders: (order_id, customer)","lines: (order_id, product, price)"],"Real schemas use surrogate ids instead of names as keys, because names aren't unique."]});

// ---------- db.keys ----------
P({id:"sq22",tp:"sql",c:"db.keys",t:"Write the constraints",d:"M",pr:1,p:`Return a <code>CREATE TABLE users</code> statement with: <code>id</code> integer primary key; <code>email</code> text, required and unique; <code>age</code> integer that must be at least 13; <code>team_id</code> integer that must refer to <code>teams(id)</code>. The test creates <code>teams</code> (ids 1 and 2), turns on foreign keys, runs your SQL, tries several inserts, and reports which ones the database accepted.`,
sig:"schema()",st:R`def schema():
    return """
    CREATE TABLE users (
        ...
    )
    """`,
setup:R`import sqlite3
INSERTS = [(1, "a@x.com", 20, 1), (2, "a@x.com", 30, 1), (3, None, 30, 1), (4, "d@x.com", 12, 2), (5, "e@x.com", 40, 9), (1, "f@x.com", 40, 2), (6, "g@x.com", 13, 2)]
def try_inserts(sql):
    con = sqlite3.connect(":memory:")
    con.execute("PRAGMA foreign_keys = ON")
    con.execute("CREATE TABLE teams(id INTEGER PRIMARY KEY)")
    con.executemany("INSERT INTO teams VALUES (?)", [(1,), (2,)])
    con.executescript(sql)
    ok = []
    for row in INSERTS:
        try:
            con.execute("INSERT INTO users(id, email, age, team_id) VALUES (?, ?, ?, ?)", row)
            ok.append(True)
        except sqlite3.Error:
            ok.append(False)
    return ok`,
T:[["try_inserts(schema())","[True, False, False, False, False, False, True]"],["try_inserts(schema())[1]","False"],["try_inserts(schema())[4]","False"]],
h:[`<code>email TEXT NOT NULL UNIQUE</code>, <code>CHECK (age &gt;= 13)</code>`,`<code>team_id INTEGER REFERENCES teams(id)</code>`],
sol:R`def schema():
    return """
    CREATE TABLE users (
        id INTEGER PRIMARY KEY,
        email TEXT NOT NULL UNIQUE,
        age INTEGER CHECK (age >= 13),
        team_id INTEGER REFERENCES teams(id)
    )
    """`,
why:`Constraints make the database reject bad data no matter which app or script writes it. Application checks alone get bypassed.`,
w:["Validating only in application code lets a second service or a manual fix insert bad rows.","Declare the rules in the schema.",["PRIMARY KEY on id (rejects the duplicate id 1)","NOT NULL UNIQUE on email (rejects the repeat and the NULL)","CHECK (age >= 13) and REFERENCES teams(id)"],"SQLite ignores foreign keys unless PRAGMA foreign_keys = ON: other databases enforce them always."]});

// ---------- db.indexes ----------
P({id:"sq23",tp:"sql",c:"db.indexes",t:"Make the query use an index",d:"M",pr:1,p:`The app runs <code>SELECT * FROM orders WHERE customer_id = ? AND status = 'paid'</code> constantly. Return a <code>CREATE INDEX</code> statement so SQLite's plan uses an index for it instead of scanning the table. The test runs <code>EXPLAIN QUERY PLAN</code> after creating your index.`,
sig:"index_sql()",st:R`def index_sql():
    return ""`,
setup:R`import sqlite3
def plan(sql):
    con = sqlite3.connect(":memory:")
    con.execute("CREATE TABLE orders(id INTEGER PRIMARY KEY, customer_id INTEGER, amount INTEGER, created TEXT, status TEXT)")
    con.executescript(sql or "")
    rows = con.execute("EXPLAIN QUERY PLAN SELECT * FROM orders WHERE customer_id = 7 AND status = 'paid'").fetchall()
    return " ".join(str(r[-1]) for r in rows)
def uses_index(sql):
    return "USING INDEX" in plan(sql) or "USING COVERING INDEX" in plan(sql)
def both_columns(sql):
    p = plan(sql)
    return "customer_id=?" in p.replace(" ", "") and "status=?" in p.replace(" ", "")`,
T:[["uses_index(index_sql())","True"],["both_columns(index_sql())","True"],["uses_index('')","False"]],
h:[`<code>CREATE INDEX idx_orders_cust_status ON orders(customer_id, status)</code>`,`A composite index on both filtered columns lets the database jump straight to matching rows.`],
sol:R`def index_sql():
    return "CREATE INDEX idx_orders_cust_status ON orders(customer_id, status)"`,
why:`Without an index the plan says SCAN orders (read every row). With it: SEARCH orders USING INDEX ... (customer_id=? AND status=?).`,
w:["An index on status alone helps little: 'paid' matches most rows.","Index the columns the WHERE uses, most selective first.",["CREATE INDEX ... ON orders(customer_id, status)","Check EXPLAIN QUERY PLAN shows SEARCH ... USING INDEX","Both columns appear in the index condition"],"Every index slows writes and takes space: add the ones your queries need, not one per column."]});

P({id:"sq24",tp:"sql",c:"db.indexes",t:"How many page reads? B-tree vs scan",d:"E",pr:2,p:`A B-tree with fan-out <code>f</code> (children per page) finds any of <code>n</code> keys by reading one page per level. Write <code>btree_reads(n, f)</code>: the smallest number of levels h ≥ 1 with f<sup>h</sup> ≥ n. Use integers only (no logarithms: floats round badly).`,
sig:"btree_reads(n, f)",
T:[["btree_reads(1000000, 100)","3"],["btree_reads(1000000000, 500)","4"],["btree_reads(50, 100)","1"],["btree_reads(1, 2)","1"],["btree_reads(1000000, 2)","20"]],
h:[`Start with h = 1 and capacity = f; multiply by f until capacity ≥ n.`],
sol:R`def btree_reads(n, f):
    h, cap = 1, f
    while cap < n:
        cap *= f
        h += 1
    return h`,
why:`With fan-out in the hundreds, a billion rows need only 3–4 page reads, versus reading every page in a full scan. That's why indexes are B-trees, not binary trees.`,
w:["math.log(n, f) can give 2.9999999 or 3.0000001 and round the wrong way.","Multiply capacity by f until it covers n.",["h = 1, cap = f","while cap < n: cap *= f, h += 1","return h"],"A binary tree (f = 2) needs 20 levels for a million keys: 20 random disk reads instead of 3."]});

// ---------- db.explain ----------
P({id:"sq25",tp:"sql",c:"db.explain",t:"The leftmost-prefix rule",d:"M",pr:1,p:`A composite index on columns <code>index_cols</code> (in order) can only be used from the left. Write <code>usable(index_cols, eq_cols, range_col=None)</code>: how many leading index columns a query can use when it filters with equality on <code>eq_cols</code> (a set) and optionally a range (<code>&lt;</code>, <code>&gt;</code>, BETWEEN) on <code>range_col</code>. Equality columns are used left to right while they match; a range column can be used once, and nothing after it.`,
sig:"usable(index_cols, eq_cols, range_col=None)",
T:[["usable(['a', 'b', 'c'], {'a', 'b'})","2"],["usable(['a', 'b', 'c'], {'b', 'c'})","0"],["usable(['a', 'b', 'c'], {'a', 'c'})","1"],["usable(['a', 'b', 'c'], {'a'}, 'b')","2"],["usable(['a', 'b', 'c'], {'a', 'c'}, 'b')","2"],["usable(['a', 'b'], set(), 'a')","1"]],
h:[`Walk the index columns in order: count equality matches; at the first non-equality column, add 1 if it's the range column, then stop.`],
sol:R`def usable(index_cols, eq_cols, range_col=None):
    n = 0
    for col in index_cols:
        if col in eq_cols:
            n += 1
        else:
            if col == range_col:
                n += 1
            break
    return n`,
why:`An index on (a, b, c) is sorted by a, then b, then c, like a phone book sorted by surname then first name. You can't look up by first name alone.`,
w:["Thinking an index on (a, b, c) helps any query on b or c is the most common indexing mistake.","Use columns left to right; a range ends the run.",["For each index column in order","Equality on it → count it, continue","Otherwise: count it if it's the range column, then stop"],"WHERE a = 1 AND c = 3 uses only a: the index can't skip over b."]});

// ---------- db.acid ----------
P({id:"sq26",tp:"sql",c:"db.acid",t:"An atomic money transfer",d:"M",pr:1,p:`<code>accounts(id, balance)</code> starts with account 1 = 100 and account 2 = 50. Write <code>transfer(con, src, dst, amount)</code> using the sqlite3 connection <code>con</code>. Move the money inside one transaction and return True. If the source lacks the funds, or either account doesn't exist, change nothing and return False.`,
sig:"transfer(con, src, dst, amount)",
setup:R`import sqlite3
def bank():
    con = sqlite3.connect(":memory:")
    con.execute("CREATE TABLE accounts(id INTEGER PRIMARY KEY, balance INTEGER NOT NULL)")
    con.executemany("INSERT INTO accounts VALUES (?, ?)", [(1, 100), (2, 50)])
    con.commit()
    return con
def case(src, dst, amount):
    con = bank()
    ok = transfer(con, src, dst, amount)
    return ok, con.execute("SELECT id, balance FROM accounts ORDER BY id").fetchall()`,
T:[["case(1, 2, 30)","(True, [(1, 70), (2, 80)])"],["case(1, 2, 500)","(False, [(1, 100), (2, 50)])"],["case(1, 99, 10)","(False, [(1, 100), (2, 50)])"],["case(2, 1, 50)","(True, [(1, 150), (2, 0)])"]],
h:[`<code>with con:</code> commits if the block finishes and rolls back if it raises.`,`Check <code>cursor.rowcount</code> after each UPDATE: 0 means the condition or the account didn't match.`],
sol:R`def transfer(con, src, dst, amount):
    try:
        with con:
            cur = con.execute("UPDATE accounts SET balance = balance - ? WHERE id = ? AND balance >= ?", (amount, src, amount))
            if cur.rowcount != 1:
                raise ValueError("insufficient funds or no such account")
            cur = con.execute("UPDATE accounts SET balance = balance + ? WHERE id = ?", (amount, dst))
            if cur.rowcount != 1:
                raise ValueError("no such account")
        return True
    except ValueError:
        return False`,
why:`Atomicity: both updates happen or neither does. The transfer to account 99 is the real test: the debit already ran, and only the rollback undoes it.`,
w:["Two separate committed updates can leave money debited but never credited.","One transaction; raise to roll back.",["with con: (transaction)","Debit with a balance check, verify rowcount","Credit, verify rowcount; any failure raises → rollback → False"],"Reading the balance, checking in Python, then updating is a race: two transfers can both pass the check. Put the check in the UPDATE."]});

// ---------- db.isolation ----------
P({id:"sq27",tp:"sql",c:"db.isolation",t:"Is this schedule serializable?",d:"H",pr:2,p:`A schedule is a list of operations <code>(txn, op, item)</code> with op <code>"r"</code> or <code>"w"</code>, in the order they ran. Two operations conflict if they're from different transactions, touch the same item, and at least one is a write. Build the precedence graph (edge T1 → T2 when an op of T1 conflicts with a later op of T2) and return True if it has no cycle (the schedule is conflict-serializable).`,
sig:"serializable(schedule)",
T:[["serializable([(1, 'r', 'x'), (1, 'w', 'x'), (2, 'r', 'x'), (2, 'w', 'x')])","True"],["serializable([(1, 'r', 'x'), (2, 'r', 'x'), (1, 'w', 'x'), (2, 'w', 'x')])","False"],["serializable([(1, 'r', 'x'), (2, 'r', 'x')])","True"],["serializable([(1, 'w', 'a'), (2, 'r', 'a'), (2, 'w', 'b'), (3, 'r', 'b'), (3, 'w', 'c'), (1, 'r', 'c')])","False"],["serializable([])","True"]],
h:[`For every pair i &lt; j of conflicting ops, add edge txn_i → txn_j.`,`Then detect a cycle with DFS (three colours) or Kahn's algorithm.`],
sol:R`def serializable(schedule):
    g = {}
    for i, (t1, o1, x1) in enumerate(schedule):
        g.setdefault(t1, set())
        for t2, o2, x2 in schedule[i + 1:]:
            if t1 != t2 and x1 == x2 and "w" in (o1, o2):
                g[t1].add(t2)
                g.setdefault(t2, set())
    state = {}
    def cyc(u):
        state[u] = 1
        for v in g[u]:
            if state.get(v) == 1 or (v not in state and cyc(v)):
                return True
        state[u] = 2
        return False
    return not any(u not in state and cyc(u) for u in g)`,
why:`The second test is the lost update: both read x, then both write it. One write overwrites the other. Serializable isolation forbids exactly these cycles.`,
w:["Trying every serial order of n transactions is n!.","Conflicts give ordering constraints; a cycle means no serial order satisfies them.",["Add an edge for each conflicting pair (earlier → later)","DFS with colours to find a cycle","No cycle → serializable"],"Two reads never conflict: only pairs with at least one write."]});

// ---------- db.mvcc ----------
P({id:"sq28",tp:"sql",c:"db.mvcc",t:"Read from a snapshot",d:"M",pr:2,p:`In MVCC, an update writes a new version instead of overwriting. Each version of a row is <code>(value, begin_ts, end_ts)</code>: it's visible to a snapshot taken at time <code>ts</code> when <code>begin_ts ≤ ts</code> and (end_ts is None or <code>ts &lt; end_ts</code>). Write <code>read(versions, ts)</code> returning the visible value, or None if no version is visible (not created yet, or deleted).`,
sig:"read(versions, ts)",
setup:R`V = [("v1", 1, 5), ("v2", 5, 9), ("v3", 9, None)]
D = [("x", 2, 4)]`,
T:[["read(V, 3)","'v1'"],["read(V, 5)","'v2'"],["read(V, 100)","'v3'"],["read(V, 0)","None"],["read(D, 4)","None"],["read([], 1)","None"]],
h:[`Return the value of the first version whose interval contains ts.`],
sol:R`def read(versions, ts):
    for value, begin, end in versions:
        if begin <= ts and (end is None or ts < end):
            return value
    return None`,
why:`Readers see a consistent snapshot without locking, and writers never block readers. Old versions are cleaned up later (Postgres VACUUM).`,
w:["Locking the row for every read blocks writers and kills throughput.","Keep versions with lifetimes; a reader picks the one alive at its timestamp.",["For each version","begin ≤ ts and (end is None or ts < end) → return value","Nothing visible → None"],"end is exclusive: at ts = 5 the new version v2 is visible, not v1."]});

// ---------- db.lsm ----------
P({id:"sq29",tp:"sql",c:"db.lsm",t:"LSM tree: the read path",d:"M",pr:2,p:`An LSM tree keeps recent writes in a <code>memtable</code> (a dict) and older data in a list of <code>sstables</code> (dicts), <b>newest first</b>. A deleted key is stored as a tombstone: the value <code>None</code>. Write <code>get(memtable, sstables, key)</code>: return the newest value for key, or None if it was deleted or never written.`,
sig:"get(memtable, sstables, key)",
setup:R`M = {"a": 1, "d": None}
S = [{"b": 2, "a": 0}, {"c": 3, "d": 4, "b": 1}]`,
T:[["get(M, S, 'a')","1"],["get(M, S, 'b')","2"],["get(M, S, 'c')","3"],["get(M, S, 'd')","None"],["get(M, S, 'z')","None"],["get({}, [{'k': None}, {'k': 5}], 'k')","None"]],
h:[`Look in the memtable, then each sstable in order. Stop at the first table that contains the key, even if its value is None.`],
sol:R`def get(memtable, sstables, key):
    for table in [memtable] + sstables:
        if key in table:
            return table[key]
    return None`,
why:`Writes are fast (append to memory, flush whole sorted files), reads may check several files. Bloom filters let reads skip files that can't contain the key.`,
w:["Returning the first non-None value would resurrect deleted keys.","Newest table that has the key wins, tombstones included.",["Search memtable first","Then sstables, newest to oldest","First table containing key → return its value (None = deleted)"],"A tombstone must hide older values: that's the whole point of writing it."]});

P({id:"sq30",tp:"sql",c:"db.lsm",t:"LSM tree: compaction",d:"M",pr:3,p:`Compaction merges sstables into one. Write <code>compact(sstables)</code> (newest first) returning a sorted list of <code>(key, value)</code>: for each key keep the newest value, and drop keys whose newest value is a tombstone (None).`,
sig:"compact(sstables)",
T:[["compact([{'b': 2, 'a': None}, {'a': 1, 'c': 3}])","[('b', 2), ('c', 3)]"],["compact([{'x': 1}, {'x': 2}, {'x': 3}])","[('x', 1)]"],["compact([])","[]"],["compact([{'k': None}])","[]"]],
h:[`Go oldest to newest and let newer values overwrite; then drop None values.`],
sol:R`def compact(sstables):
    merged = {}
    for table in reversed(sstables):
        merged.update(table)
    return sorted((k, v) for k, v in merged.items() if v is not None)`,
why:`Compaction reclaims space from overwritten and deleted keys and keeps reads fast by reducing the number of files.`,
w:["Concatenating tables keeps stale versions and deleted keys.","Replay oldest → newest so newer values overwrite, then drop tombstones.",["merged = {}","for table in reversed(sstables): merged.update(table)","Return sorted pairs whose value isn't None"],"Real systems can only drop a tombstone once no older file can still hold the key."]});

// ---------- db.nosql ----------
P({id:"sq31",tp:"sql",c:"db.nosql",t:"Embed for a document store",d:"E",pr:2,p:`Document databases (MongoDB, DynamoDB) favour storing what's read together in one document. Write <code>embed(customers, orders)</code>: customers are <code>(id, name)</code>, orders <code>(id, customer_id, amount)</code>. Return a list of dicts <code>{"id", "name", "orders": [{"id", "amount"}, ...]}</code>, customers sorted by id, each customer's orders sorted by id. Ignore orders for unknown customers.`,
sig:"embed(customers, orders)",
T:[["embed([(2, 'Bob'), (1, 'Ann')], [(11, 1, 5), (10, 1, 7), (12, 2, 1)])","[{'id': 1, 'name': 'Ann', 'orders': [{'id': 10, 'amount': 7}, {'id': 11, 'amount': 5}]}, {'id': 2, 'name': 'Bob', 'orders': [{'id': 12, 'amount': 1}]}]"],["embed([(1, 'Ann')], [])","[{'id': 1, 'name': 'Ann', 'orders': []}]"],["embed([], [(1, 1, 1)])","[]"]],
h:[`Build a dict id → document, then append each order to its customer's list.`],
sol:R`def embed(customers, orders):
    docs = {cid: {"id": cid, "name": name, "orders": []} for cid, name in customers}
    for oid, cid, amount in sorted(orders):
        if cid in docs:
            docs[cid]["orders"].append({"id": oid, "amount": amount})
    return [docs[k] for k in sorted(docs)]`,
why:`One read fetches the customer and their orders, no join. The cost: an order that belongs to many documents must be duplicated, and documents can grow without bound.`,
w:["Storing orders separately and joining in the app recreates SQL badly.","Group child rows under their parent document.",["docs = {id: {...,'orders': []}}","For each order (sorted), append to its customer","Return docs in id order"],"Unbounded arrays (a customer with a million orders) break document size limits: then reference instead of embed."]});

// ---------- db.sqlinterview ----------
P({id:"sq32",tp:"sql",c:"db.sqlinterview",t:"Three in a row",d:"M",pr:1,p:`<code>logs(id, num)</code> has consecutive ids. Return the distinct numbers that appear at least <b>three times in a row</b>, sorted. (LeetCode 180.)${SQ_DOC}`,
sig:"query()",st:SQ_ST,setup:SQ_DB,
T:[["run(query())","[(1,), (2,)]"],["run(query(), logs=[(1, 5), (2, 5), (3, 6), (4, 5), (5, 5)])","[]"],["run(query(), logs=[(1, 7), (2, 7), (3, 7), (4, 7), (5, 8), (6, 8), (7, 8)])","[(7,), (8,)]"]],
h:[`LAG(num, 1) and LAG(num, 2) give the two previous values on each row.`,`Or self-join logs three times on id, id + 1, id + 2.`],
sol:R`def query():
    return """
    SELECT DISTINCT num FROM (
        SELECT num,
               LAG(num, 1) OVER (ORDER BY id) AS p1,
               LAG(num, 2) OVER (ORDER BY id) AS p2
        FROM logs
    )
    WHERE num = p1 AND num = p2
    ORDER BY num
    """`,
why:`LAG and LEAD let a row look at its neighbours: the standard tool for "consecutive" questions.`,
w:["A triple self-join on id works but assumes ids have no gaps.","Compare each row with the previous two using LAG.",["Inner: num, LAG(num,1), LAG(num,2) OVER (ORDER BY id)","Outer: WHERE num = p1 AND num = p2","DISTINCT, sorted"],"Four in a row would list the number twice without DISTINCT."]});

P({id:"sq33",tp:"sql",c:"db.sqlinterview",t:"Warmer than yesterday",d:"E",pr:1,p:`Return the ids of days in <code>weather(id, day, temp)</code> that were warmer than the previous day, sorted. (LeetCode 197, using LAG.)${SQ_DOC}`,
sig:"query()",st:SQ_ST,setup:SQ_DB,
T:[["run(query())","[(2,), (4,)]"],["run(query(), weather=[(1, 'd1', 5), (2, 'd2', 4), (3, 'd3', 3)])","[]"],["run(query(), weather=[(7, 'd2', 9), (8, 'd1', 1)])","[(7,)]"]],
h:[`<code>LAG(temp) OVER (ORDER BY day)</code> is yesterday's temperature.`],
sol:R`def query():
    return """
    SELECT id FROM (
        SELECT id, temp, LAG(temp) OVER (ORDER BY day) AS prev
        FROM weather
    )
    WHERE temp > prev
    ORDER BY id
    """`,
why:`Order by the date, not the id: ids may not follow dates (third test).`,
w:["Joining on id = id + 1 breaks when ids and dates don't line up.","LAG over the date order.",["Inner: LAG(temp) OVER (ORDER BY day) AS prev","Outer: WHERE temp > prev","ORDER BY id"],"The first day has prev = NULL, and NULL comparisons are never true, so it's excluded automatically."]});

P({id:"sq34",tp:"sql",c:"db.sqlinterview",t:"Top 3 salaries per department",d:"H",pr:1,p:`Return <code>(dept, name, salary)</code> for employees whose salary is among the top three <b>distinct</b> salaries in their department. Sort by dept, salary descending, then name. (LeetCode 185.)${SQ_DOC}`,
sig:"query()",st:SQ_ST,setup:SQ_DB,
T:[["run(query())","[('eng', 'Zoe', 200), ('eng', 'Xi', 160), ('eng', 'Tom', 150), ('eng', 'Yan', 150), ('hr', 'Sam', 100), ('sales', 'Vic', 130), ('sales', 'Will', 120), ('sales', 'Uma', 90)]"],["run(query(), employees=[(1, 'A', 'x', 9, None), (2, 'B', 'x', 9, None), (3, 'C', 'x', 8, None), (4, 'D', 'x', 7, None), (5, 'E', 'x', 6, None)])","[('x', 'A', 9), ('x', 'B', 9), ('x', 'C', 8), ('x', 'D', 7)]"],["run(query(), employees=[(1, 'A', 'x', 1, None)])","[('x', 'A', 1)]"]],
h:[`DENSE_RANK (not RANK or ROW_NUMBER), because ties share a place and the next salary is still "second".`],
sol:R`def query():
    return """
    SELECT dept, name, salary FROM (
        SELECT dept, name, salary,
               DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC) AS r
        FROM employees
    )
    WHERE r <= 3
    ORDER BY dept, salary DESC, name
    """`,
why:`Choosing between ROW_NUMBER, RANK and DENSE_RANK is the whole question: "top three distinct salaries" means DENSE_RANK.`,
w:["ROW_NUMBER cuts ties arbitrarily; RANK skips places after ties.","DENSE_RANK per department, keep ≤ 3.",["DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC)","Outer WHERE r <= 3","Sort as asked"],"With salaries 9, 9, 8, 7, 6, the answer has four people: both 9s, the 8 and the 7."]});

P({id:"sq35",tp:"sql",c:"db.sqlinterview",t:"Delete duplicate emails",d:"M",pr:2,p:`<code>people(id, email)</code> has duplicate emails. Return SQL that <b>deletes</b> every duplicate, keeping the row with the smallest id, <b>followed by</b> <code>SELECT id, email FROM people ORDER BY id</code> so the test can see the result. Separate the two statements with a semicolon. (LeetCode 196.)`,
sig:"query()",st:SQ_ST,
setup:SQ_DB+R`
def run_script(sql):
    con = sqlite3.connect(":memory:")
    con.executescript(SCHEMA)
    con.executemany("INSERT INTO people VALUES (?, ?)", DATA["people"])
    *changes, last = [s for s in sql.split(";") if s.strip()]
    for s in changes:
        con.execute(s)
    return con.execute(last).fetchall()
def run_with(sql, rows):
    DATA["people"], old = rows, DATA["people"]
    try:
        return run_script(sql)
    finally:
        DATA["people"] = old`,
T:[["run_script(query())","[(1, 'a@x.com'), (2, 'b@x.com'), (4, 'c@x.com')]"],["run_with(query(), [(3, 'z'), (1, 'z'), (2, 'y')])","[(1, 'z'), (2, 'y')]"],["run_with(query(), [(1, 'q')])","[(1, 'q')]"]],
h:[`Keep the MIN(id) per email: <code>DELETE FROM people WHERE id NOT IN (SELECT MIN(id) FROM people GROUP BY email)</code>.`],
sol:R`def query():
    return """
    DELETE FROM people
    WHERE id NOT IN (SELECT MIN(id) FROM people GROUP BY email);
    SELECT id, email FROM people ORDER BY id
    """`,
why:`"Find the keeper per group, delete everything else" is the general recipe for de-duplication.`,
w:["Deleting in a Python loop row by row is slow and racy.","One DELETE keeping MIN(id) per email.",["Subquery: SELECT MIN(id) FROM people GROUP BY email","DELETE rows whose id is not a keeper","Then SELECT to show the result"],"MySQL refuses a subquery on the table being deleted from; wrap it in a derived table there."]});

// ---------- practice sets ----------
PRAC("db.intro", {lc:["big-countries","recyclable-and-low-fat-products","find-customer-referee"], q:[
["Why use a database instead of saving data to JSON files?", "A database handles many readers and writers at once (concurrency control), survives crashes without corrupting data (transactions, a write-ahead log), answers queries quickly with indexes, and enforces rules (types, unique keys, foreign keys). JSON files give you none of that."],
["What's a schema, and what does \"schema-on-write\" vs \"schema-on-read\" mean?", "A schema is the declared shape of the data: tables, columns, types, constraints. Schema-on-write (SQL databases) checks data when it's stored. Schema-on-read (many NoSQL stores, data lakes) stores anything and interprets it when reading, which is flexible but pushes validation into every reader."],
["What's the difference between OLTP and OLAP workloads?", "OLTP (online transaction processing): many small reads and writes of individual rows, like placing an order. Row-oriented databases (Postgres, MySQL). OLAP (analytics): few huge queries scanning millions of rows for aggregates, like revenue by month. Column-oriented warehouses (BigQuery, Snowflake)."],
["Name the parts of the SQL language and give an example of each.", "DDL defines structure (CREATE TABLE, ALTER, DROP). DML changes data (INSERT, UPDATE, DELETE). DQL queries it (SELECT). DCL controls access (GRANT, REVOKE). TCL controls transactions (BEGIN, COMMIT, ROLLBACK)."],
["A teammate stores dates as strings like \"03/04/2024\". What can go wrong?", "Ambiguity (3 April or 4 March?), wrong sorting (strings sort character by character), no date arithmetic, and invalid values like \"31/02/2024\". Use a DATE/TIMESTAMP type, or at least ISO-8601 strings (2024-04-03), which sort correctly."],
]});
PRAC("db.sql", {lc:["big-countries","article-views-i","invalid-tweets","not-boring-movies","find-customer-referee"], q:[
["In what order does the database logically evaluate a SELECT statement?", "FROM (and JOINs) → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY → LIMIT. That's why you can't use a SELECT alias in WHERE, but you can in ORDER BY."],
["Why might <code>WHERE price * 1.2 &gt; 100</code> be slower than <code>WHERE price &gt; 100 / 1.2</code>?", "Wrapping the column in an expression usually prevents using an index on price, so the database computes it for every row. Keep the column bare on one side (a \"sargable\" predicate)."],
["What does <code>SELECT *</code> cost you in production code?", "It fetches columns you don't need (more I/O and network), prevents covering-index plans, and breaks code silently when columns are added, renamed or reordered. List the columns explicitly."],
["How do LIKE 'abc%' and LIKE '%abc' differ for performance?", "A prefix pattern ('abc%') can use a B-tree index because it's a range. A leading wildcard ('%abc') can't, so it scans every row. Full-text search or trigram indexes handle \"contains\" searches."],
["Explain three-valued logic with an example involving NULL.", "Comparisons can be TRUE, FALSE or UNKNOWN. <code>NULL = 5</code> and <code>NULL = NULL</code> are UNKNOWN, and WHERE keeps only TRUE rows. So <code>WHERE city &lt;&gt; 'London'</code> also drops rows where city is NULL. Use IS NULL or COALESCE to handle them deliberately."],
]});
PRAC("db.joins", {lc:["combine-two-tables","employees-earning-more-than-their-managers","customers-who-never-order","replace-employee-id-with-the-unique-identifier","product-sales-analysis-i","customer-who-visited-but-did-not-make-any-transactions","rising-temperature","students-and-examinations"], q:[
["Explain INNER, LEFT, RIGHT and FULL OUTER joins with one sentence each.", "INNER: only rows that match on both sides. LEFT: every left row, with NULLs where the right has no match. RIGHT: the mirror image. FULL OUTER: every row from both sides, matched where possible, NULLs elsewhere."],
["A join between orders (1M rows) and customers (10k rows) returns 3M rows. What happened?", "The join key isn't unique on the side you expected: duplicate customer ids (or joining on a non-key column like name) multiply rows. Check uniqueness with GROUP BY key HAVING COUNT(*) &gt; 1."],
["You LEFT JOIN orders and add <code>WHERE orders.status = 'paid'</code>. Customers with no orders vanish. Why, and how do you fix it?", "For those customers, orders.status is NULL, so the WHERE condition is UNKNOWN and filters them out: the LEFT JOIN has become an inner join. Move the condition into the ON clause: <code>LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'paid'</code>."],
["What's a CROSS JOIN and when is it actually useful?", "Every row of one table paired with every row of the other (m × n rows). Useful for generating combinations, like every student × every exam to find missing results, or every date × every product for a report with zeros."],
["How does a database execute a join? Name three algorithms.", "Nested loop (for each outer row, look up matches, ideally through an index: good for small inputs). Hash join (build a hash table on the smaller side, probe with the larger: good for big equality joins). Merge join (both inputs sorted on the key, walk them together)."],
]});
PRAC("db.groupby", {lc:["find-followers-count","customer-placing-the-largest-number-of-orders","average-time-of-process-per-machine","number-of-unique-subjects-taught-by-each-teacher","user-activity-for-the-past-30-days-i","biggest-single-number","managers-with-at-least-5-direct-reports"], q:[
["What's the difference between WHERE and HAVING? Give a query that needs both.", "WHERE filters rows before grouping; HAVING filters groups after aggregates are computed. Example: customers with more than 3 paid orders: <code>WHERE status = 'paid' GROUP BY customer_id HAVING COUNT(*) &gt; 3</code>."],
["Why is <code>SELECT dept, name, MAX(salary) FROM employees GROUP BY dept</code> wrong?", "name isn't grouped or aggregated, so which name is returned is undefined (Postgres rejects it; MySQL and SQLite pick an arbitrary row, usually not the top earner). Use a window function or join back on the max."],
["COUNT(*), COUNT(col) and COUNT(DISTINCT col): what does each count?", "COUNT(*) counts rows. COUNT(col) counts rows where col is not NULL. COUNT(DISTINCT col) counts the different non-NULL values."],
["How would you compute the percentage of orders that were refunded, in one query?", "<code>SELECT 100.0 * SUM(CASE WHEN status = 'refunded' THEN 1 ELSE 0 END) / COUNT(*) FROM orders</code>. Multiply by 100.0 first so it isn't integer division. Conditional aggregation (CASE inside SUM) is a very common interview trick."],
["What does GROUP BY do with NULL values in the grouping column?", "All NULLs form a single group, even though NULL = NULL isn't true in comparisons."],
]});
PRAC("db.window", {lc:["rank-scores","department-highest-salary","consecutive-numbers","game-play-analysis-iv","restaurant-growth","last-person-to-fit-in-the-bus"], q:[
["How is a window function different from GROUP BY?", "GROUP BY collapses each group into one row. A window function computes a value for every row using a \"window\" of related rows, and keeps all the rows, so you can show each employee next to their department's average."],
["ROW_NUMBER, RANK and DENSE_RANK for scores 90, 90, 80: what does each give?", "ROW_NUMBER: 1, 2, 3 (ties broken arbitrarily). RANK: 1, 1, 3 (gap after the tie). DENSE_RANK: 1, 1, 2 (no gap)."],
["Write a 7-day moving average of daily revenue.", "<code>AVG(revenue) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW)</code>. The frame clause defines which rows around the current one are included."],
["Why can't you write <code>WHERE ROW_NUMBER() OVER (...) = 1</code>?", "Window functions are computed after WHERE (at the SELECT stage). Compute the row number in a subquery or CTE, then filter in the outer query. Some databases also offer QUALIFY."],
["What do LAG and LEAD do? Give an interview use.", "They read a column from the previous (LAG) or next (LEAD) row in the window order. Uses: day-over-day change, finding consecutive events, session gaps (time since the previous click)."],
]});
PRAC("db.cte", {lc:["second-highest-salary","nth-highest-salary","department-top-three-salaries","investments-in-2016","exchange-seats"], q:[
["CTE vs subquery: when would you pick a CTE?", "When the query has several logical steps (a CTE names each one so it reads top to bottom), when the same intermediate result is used twice, or when you need recursion. Performance is usually the same; some databases may materialise CTEs."],
["What's a correlated subquery, and why can it be slow?", "A subquery that refers to the outer row, like <code>WHERE salary &gt; (SELECT AVG(salary) FROM employees e2 WHERE e2.dept = e.dept)</code>. Logically it runs once per outer row. Optimisers often rewrite it as a join, but a CTE or window function is often clearer."],
["EXISTS vs IN: which handles NULLs safely?", "EXISTS. <code>NOT IN (subquery)</code> returns no rows at all if the subquery returns any NULL. <code>NOT EXISTS</code> doesn't have that trap, and it can stop at the first match."],
["Give two real uses of recursive CTEs.", "Walking hierarchies (org charts, category trees, threaded comments), graph reachability (which accounts are connected through transfers), and generating series (all dates in a range)."],
["How does a recursive CTE terminate?", "Each iteration runs the recursive part on the rows produced by the previous one; when an iteration produces no new rows, it stops. Cycles in the data mean it never stops, so add a depth counter or track visited ids."],
]});
PRAC("db.er", {x:[["Model a ride-sharing app", "Draw (in words) the entities, key attributes and relationships for riders, drivers, cars, trips and payments. Mark each relationship's cardinality and say which side holds the foreign key.", "<b>Entities:</b> Rider(id, name, phone), Driver(id, name, licence), Car(id, plate, model, driver_id), Trip(id, rider_id, driver_id, car_id, pickup, dropoff, started_at, ended_at, status, fare), Payment(id, trip_id, amount, method, status). <b>Relationships:</b> Rider 1–N Trip (FK rider_id in Trip). Driver 1–N Trip (FK driver_id). Driver 1–N Car (FK driver_id in Car), or N–M through a DriverCar table if cars are shared. Trip 1–1 (or 1–N for retries) Payment (FK trip_id in Payment). Foreign keys live on the \"many\" side. Status columns model the trip lifecycle (requested, accepted, in_progress, completed, cancelled)."]], q:[
["One-to-one, one-to-many and many-to-many: how do you implement each in tables?", "One-to-many: a foreign key on the \"many\" side (orders.customer_id). One-to-one: a foreign key with a UNIQUE constraint (or share the primary key). Many-to-many: a junction table with two foreign keys (enrollments(student_id, course_id)) and usually a composite primary key."],
["Natural key vs surrogate key: what's the trade-off?", "A natural key is real data (email, ISBN): meaningful, but it can change or turn out not to be unique. A surrogate key (auto-increment or UUID) never changes and is compact, but you still need UNIQUE constraints on the natural columns."],
["UUID vs auto-increment integer primary keys?", "Auto-increment: small, fast, index-friendly, but reveals counts and needs a central counter. UUIDs: generated anywhere (good for distributed systems and merging data), unguessable, but larger, and random UUIDv4s fragment B-tree indexes. Time-ordered IDs (UUIDv7, Snowflake) get the best of both."],
["How would you model a product that can have many attributes depending on its category (shoes have size, laptops have RAM)?", "Options: a JSON column for category-specific attributes (simple, flexible, indexable in Postgres); one table per category (strongly typed, but many tables); or an entity–attribute–value table (flexible but painful to query). Most teams pick a JSON column today."],
["What's a soft delete, and what does it cost?", "Marking rows deleted (deleted_at timestamp) instead of removing them, so you can undo and audit. Costs: every query must filter <code>deleted_at IS NULL</code>, unique constraints must account for deleted rows, and the table keeps growing."],
]});
PRAC("db.normalization", {q:[
["Explain 1NF, 2NF and 3NF in one line each.", "1NF: each column holds one atomic value, no repeating groups. 2NF: no column depends on just part of a composite key. 3NF: no column depends on another non-key column (no transitive dependencies). \"The key, the whole key, and nothing but the key.\""],
["What are update, insert and delete anomalies? Give one example of each.", "With customer city repeated on every order: update anomaly: changing the city needs many rows updated, and missing one leaves contradictions. Insert anomaly: you can't store a customer until they order. Delete anomaly: deleting their last order loses the customer's details."],
["When would you deliberately denormalise?", "When reads dominate and joins are too slow or too expensive at scale: storing a precomputed order count on the customer, copying the author name onto posts, or star schemas in a warehouse. You pay with extra writes and the risk of copies drifting apart."],
["Is storing a JSON array of tags in one column a normalisation violation? Is it ever OK?", "Yes, it breaks 1NF. It's OK when you always read and write the tags together and rarely query by tag. If you need \"all posts tagged X\" or counts per tag, use a junction table (or a JSON/array type with a proper index)."],
["What's BCNF and how does it differ from 3NF?", "Boyce–Codd normal form: for every non-trivial dependency X → Y, X must be a superkey. 3NF allows an exception when Y is part of a candidate key. In practice they differ only for tables with overlapping candidate keys."],
]});
PRAC("db.keys", {q:[
["What's the difference between a primary key and a unique constraint?", "Both enforce uniqueness. A table has one primary key; it can't be NULL and identifies the row (other tables reference it). A table can have many unique constraints, and most databases allow NULLs in unique columns."],
["What happens to orders when you delete a customer, with ON DELETE CASCADE, SET NULL and RESTRICT?", "CASCADE: their orders are deleted too. SET NULL: orders stay, with customer_id set to NULL. RESTRICT (or NO ACTION, the default): the delete fails while orders reference the customer."],
["Why enforce rules in the database when the application already validates input?", "Several apps, scripts, migrations and manual fixes all write to the database; only constraints catch all of them. They also protect against race conditions: two requests checking \"is this email taken?\" at once can both pass, but a UNIQUE constraint lets only one insert succeed."],
["What's a composite primary key, and when is it natural?", "A primary key made of several columns. Natural for junction tables (student_id, course_id) and time series (sensor_id, timestamp), where the combination is the identity."],
["Give an example of a CHECK constraint that prevents a real bug.", "<code>CHECK (quantity &gt; 0)</code> on order lines, <code>CHECK (end_date &gt;= start_date)</code> on bookings, <code>CHECK (status IN ('pending', 'paid', 'refunded'))</code>, or <code>CHECK (balance &gt;= 0)</code> to stop overdrafts."],
]});
PRAC("db.indexes", {q:[
["What is an index, physically?", "Usually a B-tree: a sorted structure of (key, pointer to row) pairs spread over pages, with a few levels of internal pages above the leaves. Lookups and range scans walk from the root to a leaf in a handful of page reads."],
["Why not index every column?", "Each index slows every INSERT, UPDATE and DELETE (it must be updated too), uses disk and memory, and gives the planner more choices. Index the columns your frequent queries filter, join and sort on."],
["What's a covering index?", "An index containing every column a query needs, so the database answers from the index alone without visiting the table. Example: an index on (customer_id, created, amount) covers <code>SELECT created, amount FROM orders WHERE customer_id = ?</code>."],
["When does the database ignore an index you created?", "When the query wraps the column in a function or expression, uses a leading wildcard, compares mismatched types, doesn't use the leftmost column of a composite index, or when the filter matches so many rows that scanning is cheaper (low selectivity, like a boolean column)."],
["Clustered vs non-clustered index?", "A clustered index stores the table rows themselves in index order (InnoDB's primary key), so there's only one. A non-clustered (secondary) index stores keys plus a pointer (or primary key) to the row, so lookups need a second step."],
]});
PRAC("db.explain", {q:[
["What do you look for first in an EXPLAIN plan?", "Full table scans on big tables (Seq Scan / SCAN), the estimated vs actual row counts (a big mismatch means stale statistics), the join algorithm and order, and sorts or temporary tables that spill to disk."],
["A query was fast yesterday and slow today, with no code change. Name three possible causes.", "The data grew past a threshold where the planner switched plans; statistics are stale (run ANALYZE); a parameter value with very different selectivity; an index was dropped or became bloated; lock contention or a long-running transaction blocking it."],
["How do you fix an N+1 query problem?", "Fetch the related rows in one query: a JOIN, or <code>WHERE id IN (...)</code> with all the ids at once. ORMs offer eager loading (select_related / prefetch_related in Django, joinedload in SQLAlchemy)."],
["Why is OFFSET-based pagination slow for deep pages, and what's the alternative?", "OFFSET 100000 makes the database read and throw away 100,000 rows. Keyset (cursor) pagination remembers the last key: <code>WHERE id &gt; :last_id ORDER BY id LIMIT 20</code>, which uses the index and costs the same for every page."],
["What does EXPLAIN ANALYZE do that EXPLAIN doesn't?", "It actually runs the query and reports real row counts and timings per step next to the estimates. Be careful: running an UPDATE or DELETE with ANALYZE really changes data (wrap it in a transaction and roll back)."],
]});
PRAC("db.acid", {q:[
["Explain each letter of ACID with a bank-transfer example.", "Atomicity: the debit and credit both happen or neither does. Consistency: rules hold before and after (no negative balances, totals preserved). Isolation: a concurrent report doesn't see the money \"in flight\". Durability: once the bank says \"done\", a power cut doesn't lose it."],
["How does a database make commits durable without writing every page to disk immediately?", "A write-ahead log (WAL): before changing data pages, it appends the change to a sequential log and fsyncs it. On a crash it replays the log. Sequential appends are much faster than random page writes."],
["What's a savepoint?", "A named point inside a transaction you can roll back to without abandoning the whole transaction. Useful for \"try this step, undo just it on failure\"."],
["Your service does: begin; charge the card via an external API; insert the order; commit. What's wrong?", "The external call can't be rolled back: if the insert fails, the customer is charged with no order. Also, the transaction stays open during a slow network call, holding locks. Record a pending order first, call the API with an idempotency key, then update the order (or use an outbox / saga)."],
["Do NoSQL databases support transactions?", "Increasingly yes, with limits: MongoDB has multi-document transactions, DynamoDB has TransactWriteItems (up to 100 items), and Cassandra has lightweight transactions on a single partition. Many designs still avoid cross-partition transactions for speed."],
]});
PRAC("db.isolation", {q:[
["Name the four standard isolation levels and the anomaly each one prevents.", "Read uncommitted (prevents almost nothing: dirty reads possible). Read committed prevents dirty reads. Repeatable read also prevents non-repeatable reads. Serializable prevents all anomalies, including phantoms and write skew."],
["What's a lost update, and three ways to prevent it?", "Two transactions read the same value, both modify it, and the second write overwrites the first. Fixes: an atomic update (<code>SET stock = stock - 1</code>), <code>SELECT ... FOR UPDATE</code> (pessimistic lock), or optimistic locking with a version column (<code>UPDATE ... WHERE version = 7</code>, retry if 0 rows)."],
["Explain write skew with the classic on-call doctors example.", "Rule: at least one doctor on call. Two doctors each check \"is someone else on call?\" (yes), then each removes themselves. Each transaction was valid alone, but together they break the rule. Only serializable isolation (or explicit locking of the rows read) prevents it."],
["What's a phantom read?", "A transaction runs the same range query twice and the second time sees new rows another transaction inserted in between. Row locks can't prevent it because the rows didn't exist yet; predicate or range locks (or serializable snapshot isolation) do."],
["What's the default isolation level in Postgres and MySQL (InnoDB)?", "Postgres: read committed. MySQL InnoDB: repeatable read. Many teams run on the default without realising which anomalies it allows."],
]});
PRAC("db.mvcc", {q:[
["What problem does MVCC solve?", "Readers and writers blocking each other. With multiple versions, a reader sees a consistent snapshot of old versions while a writer creates new ones, so reads never wait for writes."],
["Where do old row versions live in Postgres vs MySQL InnoDB?", "Postgres keeps old versions in the table itself (new tuple per update), cleaned by VACUUM. InnoDB updates rows in place and keeps old versions in undo logs, which reconstruct older snapshots."],
["Why can a long-running transaction hurt a Postgres database?", "VACUUM can't remove row versions that the old transaction might still need to see, so dead tuples pile up (table bloat), queries slow down, and in the extreme the transaction-ID counter approaches wraparound."],
["Does MVCC prevent all concurrency anomalies?", "No. Snapshot isolation (what MVCC usually gives) still allows write skew. Postgres's serializable level adds conflict tracking (SSI) to detect and abort those cases."],
["What's a transaction ID (or timestamp) used for in MVCC?", "Each version records which transaction created it and which deleted it; a snapshot records which transactions were committed when it started. Visibility = created by a committed transaction in my snapshot, and not deleted by one."],
]});
PRAC("db.nosql", {x:[["Pick the store", "For each, choose a database type (relational, key-value, document, wide-column, graph, time-series, search) and say why: (1) shopping cart for an online store, (2) friend-of-a-friend recommendations, (3) metrics from 100k servers every 10 seconds, (4) product search with typo tolerance, (5) bank ledger.", "(1) Key-value (Redis/DynamoDB): read and written whole by session id, fast, can expire. (2) Graph (Neo4j) or a precomputed table: many-hop relationship queries are natural in a graph. (3) Time-series (Prometheus, InfluxDB, TimescaleDB): append-heavy, compressed by time, range queries and downsampling. (4) Search engine (Elasticsearch/OpenSearch): inverted index, fuzzy matching, ranking. (5) Relational (Postgres): transactions, constraints and auditability matter most."]], q:[
["Name four families of NoSQL databases with an example each.", "Key-value (Redis, DynamoDB), document (MongoDB, Couchbase), wide-column (Cassandra, HBase, Bigtable), graph (Neo4j, Neptune). Plus search engines (Elasticsearch) and time-series stores."],
["What does \"design for your access patterns\" mean in DynamoDB or Cassandra?", "You choose the partition and sort keys from the queries you'll run, because you can only query efficiently by key. Often you duplicate data into several tables or indexes, one per query, instead of joining at read time."],
["What makes a bad partition key?", "Low cardinality or skewed values that send most traffic to one partition (a \"hot partition\"): country, status, today's date. Good keys spread load evenly: user_id, or a composite with a random suffix."],
["When would you choose Postgres over MongoDB for a new product?", "Most of the time when data is relational (users, orders, payments), you need transactions and constraints, or you don't yet know your query patterns. Postgres also stores JSON well. MongoDB fits when documents really are self-contained and the schema changes often."],
["What's eventual consistency, as a user would experience it?", "After an update, some reads may still return the old value for a short time (you post a comment, refresh, and it's briefly missing). Eventually every replica agrees. Read-your-writes consistency hides it from the writer."],
]});
PRAC("db.lsm", {q:[
["Why are LSM trees faster for writes than B-trees?", "Writes go to an in-memory memtable (plus a sequential log), then are flushed as whole sorted files. No random in-place page updates, so write throughput is high, especially on disks where sequential I/O is much faster."],
["What are read, write and space amplification?", "Read amplification: how many places a read must check (several SSTables). Write amplification: how many times data is rewritten (compaction rewrites it repeatedly). Space amplification: extra disk used by stale versions and tombstones not yet compacted."],
["How do Bloom filters help LSM reads?", "Each SSTable keeps a Bloom filter of its keys. Before reading a file, check the filter: \"definitely not here\" skips it. Only \"maybe here\" costs a disk read."],
["Size-tiered vs levelled compaction?", "Size-tiered merges files of similar size: cheaper writes, more space and read amplification (Cassandra's default). Levelled keeps non-overlapping files per level: better reads and space, more write amplification (RocksDB, LevelDB)."],
["Name databases built on LSM trees and on B-trees.", "LSM: RocksDB, LevelDB, Cassandra, ScyllaDB, HBase, InfluxDB. B-tree: Postgres, MySQL InnoDB, SQLite, SQL Server, Oracle."],
]});
PRAC("db.sqlinterview", {lc:["duplicate-emails","delete-duplicate-emails","trips-and-users","friend-requests-ii-who-has-the-most-friends","confirmation-rate","monthly-transactions-i","immediate-food-delivery-ii","count-salary-categories","movie-rating","customers-who-bought-all-products"], q:[
["What's your step-by-step approach to a SQL interview question?", "Restate the output (one row per what?). Identify the tables and join keys. Decide filters (WHERE) vs group filters (HAVING). Pick the tool: GROUP BY, window function or self-join. Write it in CTE steps, then check edge cases: NULLs, ties, duplicates, empty groups."],
["How do you find the Nth highest salary in a way that handles ties and missing values?", "<code>SELECT DISTINCT salary FROM employees ORDER BY salary DESC LIMIT 1 OFFSET N-1</code>, wrapped in a SELECT so no row gives NULL. Or DENSE_RANK and filter rank = N."],
["How do you compute month-over-month growth in SQL?", "Aggregate per month in a CTE, then <code>LAG(total) OVER (ORDER BY month)</code> and compute <code>(total - prev) * 100.0 / prev</code>. Handle the first month (prev is NULL) and division by zero (NULLIF(prev, 0))."],
["How would you find users who were active on 3 consecutive days?", "The gaps-and-islands trick: number each user's distinct active days with ROW_NUMBER, subtract that number (as days) from the date; consecutive days share the same difference. Group by user and difference, keep groups with COUNT ≥ 3."],
["How do you pivot rows into columns, like revenue per month as columns?", "Conditional aggregation: <code>SUM(CASE WHEN month = 1 THEN amount END) AS jan, SUM(CASE WHEN month = 2 THEN amount END) AS feb</code> with GROUP BY the row key. Some databases also have a PIVOT keyword."],
]});
