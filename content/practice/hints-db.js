// Databases & SQL: each lesson's exercise (fill the blanks / fix the bugs; SQL ones run on the shared practice
// database from sql.js) and constraints for some of the lessons' existing problems. The hints are in content/hints/.
{
// ---------- db.intro ----------
P({id:"xe10",tp:"sql",c:"db.intro",t:"Your first database from Python (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Use Python's built-in <code>sqlite3</code>. <code>make_db(rows)</code> creates an in-memory database with a table <code>orders(id INTEGER PRIMARY KEY, city TEXT, amount INTEGER)</code> and inserts the rows. <code>big_orders(con, city, minimum)</code> returns the ids (sorted) of orders from that city with an amount of at least <code>minimum</code>; the city must be passed as a <b>placeholder value</b>, so input like <code>London' OR '1'='1</code> can't change the query. <code>total(con)</code> returns the sum of all amounts. <code>add_order(con, row)</code> inserts a row and returns True, or False if the database rejects it (for example a duplicate id). Fill the blanks.`,
sig:"make_db(rows) / big_orders(con, city, minimum) / total(con) / add_order(con, row)",
st:R`import sqlite3

def make_db(rows):
    con = sqlite3.connect(":memory:")
    con.execute("CREATE TABLE orders(id INTEGER PRIMARY KEY, city TEXT, amount INTEGER)")
    con.executemany("INSERT INTO orders VALUES (?, ?, ?)", ___)
    return con

def big_orders(con, city, minimum):
    sql = "SELECT id FROM orders WHERE city = ? AND amount >= ? ORDER BY id"
    return [r[0] for r in con.execute(sql, (___, minimum)).fetchall()]

def total(con):
    return con.execute("SELECT ___(amount) FROM orders").fetchone()[0]

def add_order(con, row):
    try:
        con.execute("INSERT INTO orders VALUES (?, ?, ?)", row)
        return True
    except sqlite3.___:
        return False`,
setup:R`ROWS = [(1, "London", 120), (2, "Paris", 80), (3, "London", 300)]`,
T:[["big_orders(make_db(ROWS), 'London', 100)","[1, 3]"],["big_orders(make_db(ROWS), 'London', 200)","[3]"],["big_orders(make_db(ROWS), \"London' OR '1'='1\", 0)","[]"],["total(make_db(ROWS))","500"],["(lambda c: (add_order(c, (4, 'Rome', 5)), add_order(c, (1, 'Oslo', 9)), total(c)))(make_db(ROWS))","(True, False, 505)"]],
h:["What should be inserted?","Each ? gets one value, in order.","Which aggregate adds things up? Which error does a broken rule raise?"],
sol:R`import sqlite3

def make_db(rows):
    con = sqlite3.connect(":memory:")
    con.execute("CREATE TABLE orders(id INTEGER PRIMARY KEY, city TEXT, amount INTEGER)")
    con.executemany("INSERT INTO orders VALUES (?, ?, ?)", rows)
    return con

def big_orders(con, city, minimum):
    sql = "SELECT id FROM orders WHERE city = ? AND amount >= ? ORDER BY id"
    return [r[0] for r in con.execute(sql, (city, minimum)).fetchall()]

def total(con):
    return con.execute("SELECT SUM(amount) FROM orders").fetchone()[0]

def add_order(con, row):
    try:
        con.execute("INSERT INTO orders VALUES (?, ?, ?)", row)
        return True
    except sqlite3.IntegrityError:
        return False`,
why:`The database does the searching and adding up, and enforces the rules: a primary key rejects a duplicate id for every program that writes. Placeholders keep user input as data, which is the whole defence against SQL injection.`,
w:["Keep the orders in a list and loop over it, gluing values into SQL strings.","Let SQLite store, search and check; pass values with placeholders.",["CREATE TABLE with a primary key","executemany to insert the rows","SELECT … WHERE city = ? AND amount &gt;= ?","SUM(amount)","Catch IntegrityError on a rejected insert"],"Building the SQL with string formatting, so a quote in the input rewrites the query."]});

PX("sq1",{cons:["0 ≤ len(rows) ≤ 10⁴"]});
PX("zd7",{cons:["0 ≤ len(rows) ≤ 10⁴"]});
PX("ldb10",{cons:["Up to 10⁴ operations"]});
PX("ldb14",{cons:["0 ≤ len(rows) ≤ 1000: rows can be empty","Queries follow the stated grammar exactly"]});

// ---------- db.sql ----------
P({id:"xe11",tp:"sql",c:"db.sql",t:"Filter, NULLs and a second page (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Two queries on the practice database. <code>q_outside()</code> returns <code>(name, shown city)</code> for every customer who does <b>not</b> live in Paris, <b>including</b> customers whose city is missing (show it as <code>'unknown'</code>), sorted by name. <code>q_page()</code> returns <code>(name, price)</code> for the second page of products, 3 per page, sorted by price from highest, ties by name. Fill the blanks.${SQ_DOC}`,
sig:"q_outside() / q_page()",
st:R`def q_outside():
    return """
    SELECT name, ___(city, 'unknown') AS shown
    FROM customers
    WHERE city ___ 'Paris' OR city IS ___
    ORDER BY ___
    """

def q_page():
    return """
    SELECT name, price FROM products
    ORDER BY price ___, name
    LIMIT 3 ___ 3
    """`,
setup:SQ_DB,
T:[["run(q_outside())","[('Ann', 'London'), ('Cara', 'London'), ('Dev', 'Berlin'), ('Eve', 'unknown')]"],["run(q_outside(), customers=[(1, 'Zed', None, ''), (2, 'Al', 'Paris', ''), (3, 'Bo', 'Rome', '')])","[('Bo', 'Rome'), ('Zed', 'unknown')]"],["run(q_page())","[('Chair', 150), ('Lamp', 45), ('Mouse', 25)]"],["run(q_page(), products=[(1, 'A', 'x', 5), (2, 'B', 'x', 9), (3, 'C', 'x', 7), (4, 'D', 'x', 7), (5, 'E', 'x', 1)])","[('A', 5), ('E', 1)]"]],
h:["Which function swaps NULL for a default?","city != 'Paris' alone skips the missing cities.","Page 2 skips the first page."],
sol:R`def q_outside():
    return """
    SELECT name, COALESCE(city, 'unknown') AS shown
    FROM customers
    WHERE city != 'Paris' OR city IS NULL
    ORDER BY name
    """

def q_page():
    return """
    SELECT name, price FROM products
    ORDER BY price DESC, name
    LIMIT 3 OFFSET 3
    """`,
why:`The NULL rows are the classic trap: any comparison with NULL is unknown, so they need their own <code>IS NULL</code> check. Paging needs a complete, deterministic sort (here price, then name) or rows can jump between pages.`,
w:["Write WHERE city != 'Paris' and assume missing cities are included.","Handle NULL explicitly, then sort fully before paging.",["COALESCE(city, 'unknown') for display","WHERE city != 'Paris' OR city IS NULL","ORDER BY name","ORDER BY price DESC, name LIMIT 3 OFFSET 3"],"Forgetting that NULL != 'Paris' is not true, so customers with no city vanish."]});

// ---------- db.joins ----------
P({id:"xe12",tp:"sql",c:"db.joins",t:"Joins that lose rows (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`Three queries on the practice database, one bug in each. <code>q_managers()</code>: every employee with their manager's name, as <code>(employee, manager)</code>, sorted by employee name; an employee with no manager appears with None. <code>q_no_pending()</code>: names of customers who have no <code>'pending'</code> order, sorted. <code>q_paid_total()</code>: <code>(name, total of paid orders)</code> for <b>every</b> customer, 0 when they have none, sorted by customer id.${SQ_DOC}`,
sig:"q_managers() / q_no_pending() / q_paid_total()",
st:R`def q_managers():
    return """
    SELECT e.name, m.name
    FROM employees e
    JOIN employees m ON m.id = e.manager_id
    ORDER BY e.name
    """

def q_no_pending():
    return """
    SELECT c.name
    FROM customers c
    LEFT JOIN orders o ON o.customer_id = c.id
    WHERE o.status = 'pending' AND o.id IS NULL
    ORDER BY c.name
    """

def q_paid_total():
    return """
    SELECT c.name, SUM(o.amount)
    FROM customers c
    LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'paid'
    GROUP BY c.id, c.name
    ORDER BY c.id
    """`,
setup:SQ_DB,
T:[["run(q_managers())","[('Sam', 'Zoe'), ('Tom', 'Yan'), ('Uma', 'Will'), ('Vic', 'Will'), ('Will', 'Zoe'), ('Xi', 'Yan'), ('Yan', 'Zoe'), ('Zoe', None)]"],["run(q_managers(), employees=[(1, 'Al', 'x', 1, None), (2, 'Bo', 'x', 1, 1)])","[('Al', None), ('Bo', 'Al')]"],["run(q_no_pending())","[('Ann',), ('Cara',), ('Dev',), ('Eve',)]"],["run(q_no_pending(), orders=[(1, 1, 5, '', 'pending'), (2, 2, 5, '', 'paid')])","[('Bob',), ('Cara',), ('Dev',), ('Eve',)]"],["run(q_paid_total())","[('Ann', 240), ('Bob', 200), ('Cara', 0), ('Dev', 300), ('Eve', 0)]"],["run(q_paid_total(), orders=[(1, 2, 7, '', 'paid')])","[('Ann', 0), ('Bob', 7), ('Cara', 0), ('Dev', 0), ('Eve', 0)]"]],
h:["Zoe has no manager: which join keeps her?","After a LEFT JOIN, a WHERE condition on the right table removes the NULL rows.","What is SUM over no rows?"],
sol:R`def q_managers():
    return """
    SELECT e.name, m.name
    FROM employees e
    LEFT JOIN employees m ON m.id = e.manager_id
    ORDER BY e.name
    """

def q_no_pending():
    return """
    SELECT c.name
    FROM customers c
    LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'pending'
    WHERE o.id IS NULL
    ORDER BY c.name
    """

def q_paid_total():
    return """
    SELECT c.name, COALESCE(SUM(o.amount), 0)
    FROM customers c
    LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'paid'
    GROUP BY c.id, c.name
    ORDER BY c.id
    """`,
why:`All three bugs are about the rows with no match. Keep them with a LEFT JOIN, filter the right table in ON so they survive, and remember they bring NULLs with them, which need COALESCE before they reach a report.`,
w:["Use plain JOINs and filter everything in WHERE.","LEFT JOIN to keep unmatched rows, right-table filters in ON, COALESCE for empty sums.",["Self join with LEFT JOIN keeps the top manager","Anti-join: LEFT JOIN … ON key AND status = 'pending' WHERE o.id IS NULL","COALESCE(SUM(...), 0) for customers with no paid orders"],"Putting the right table's filter in WHERE, which silently turns a LEFT JOIN back into an inner join."]});

// ---------- db.groupby ----------
P({id:"xe13",tp:"sql",c:"db.groupby",t:"Groups, filters on totals and distinct counts (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Two summary queries on the practice database. <code>q_depts()</code>: for each department, <code>(dept, number of employees earning at least 100, their average salary rounded to 1 decimal)</code>, counting only those employees, and keeping only departments where that average is <b>above 120</b>; sorted by dept. <code>q_buyers()</code>: for each order date (<code>created</code>), <code>(date, number of different customers who ordered that day)</code>, sorted by date. Fill the blanks.${SQ_DOC}`,
sig:"q_depts() / q_buyers()",
st:R`def q_depts():
    return """
    SELECT dept, ___(*), ROUND(AVG(salary), 1)
    FROM employees
    ___ salary >= 100
    GROUP BY ___
    ___ AVG(salary) > 120
    ORDER BY dept
    """

def q_buyers():
    return """
    SELECT created, COUNT(___ customer_id)
    FROM orders
    GROUP BY created
    ORDER BY created
    """`,
setup:SQ_DB,
T:[["run(q_depts())","[('eng', 4, 165.0), ('sales', 2, 125.0)]"],["run(q_depts(), employees=[(1, 'A', 'x', 130, None), (2, 'B', 'x', 50, 1), (3, 'C', 'y', 110, 1)])","[('x', 1, 130.0)]"],["run(q_buyers())","[('2024-01-01', 1), ('2024-01-03', 2), ('2024-01-04', 1), ('2024-01-05', 2), ('2024-01-06', 1)]"],["run(q_buyers(), orders=[(1, 5, 1, 'd1', 'paid'), (2, 5, 1, 'd1', 'paid'), (3, 6, 1, 'd1', 'paid')])","[('d1', 2)]"]],
h:["Which aggregate counts rows?","One filter is on single rows, the other on the groups.","A customer who ordered twice that day counts once."],
sol:R`def q_depts():
    return """
    SELECT dept, COUNT(*), ROUND(AVG(salary), 1)
    FROM employees
    WHERE salary >= 100
    GROUP BY dept
    HAVING AVG(salary) > 120
    ORDER BY dept
    """

def q_buyers():
    return """
    SELECT created, COUNT(DISTINCT customer_id)
    FROM orders
    GROUP BY created
    ORDER BY created
    """`,
why:`The two filters run at different moments: WHERE before the groups exist, HAVING after. Putting each condition in the right place (and counting distinct values when duplicates would mislead) is most of the skill of summary queries.`,
w:["Filter on AVG in WHERE and count rows with COUNT(*) everywhere.","Row filters in WHERE, group filters in HAVING, DISTINCT when repeats must count once.",["WHERE salary &gt;= 100","GROUP BY dept","HAVING AVG(salary) &gt; 120","COUNT(DISTINCT customer_id) per day"],"Putting an aggregate condition in WHERE, which runs before the groups exist."]});

// ---------- db.window ----------
P({id:"xe14",tp:"sql",c:"db.window",t:"Ranks, running totals and yesterday (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`Three window-function queries on the practice database, one bug in each. <code>q_rank()</code>: <code>(dept, name, salary, rank)</code> where rank is the RANK of the salary <b>within the employee's department</b> (highest = 1), sorted by dept, rank, name. <code>q_running()</code>: for each day with paid orders, <code>(day, revenue, running total so far)</code>, sorted by day. <code>q_change()</code>: <code>(day, temp, change)</code> from the weather table, where change is today's temperature minus the <b>previous</b> day's (None on the first day), sorted by day.${SQ_DOC}`,
sig:"q_rank() / q_running() / q_change()",
st:R`def q_rank():
    return """
    SELECT dept, name, salary,
           RANK() OVER (ORDER BY salary DESC) AS rnk
    FROM employees
    ORDER BY dept, rnk, name
    """

def q_running():
    return """
    WITH daily AS (
        SELECT created AS day, SUM(amount) AS rev
        FROM orders WHERE status = 'paid' GROUP BY created)
    SELECT day, rev, SUM(rev) OVER () AS running
    FROM daily
    ORDER BY day
    """

def q_change():
    return """
    SELECT day, temp, temp - LEAD(temp) OVER (ORDER BY day)
    FROM weather
    ORDER BY day
    """`,
setup:SQ_DB,
T:[["run(q_rank())","[('eng', 'Zoe', 200, 1), ('eng', 'Xi', 160, 2), ('eng', 'Tom', 150, 3), ('eng', 'Yan', 150, 3), ('hr', 'Sam', 100, 1), ('sales', 'Vic', 130, 1), ('sales', 'Will', 120, 2), ('sales', 'Uma', 90, 3)]"],["run(q_rank(), employees=[(1, 'A', 'x', 5, None), (2, 'B', 'y', 9, None), (3, 'C', 'x', 7, None)])","[('x', 'C', 7, 1), ('x', 'A', 5, 2), ('y', 'B', 9, 1)]"],["run(q_running())","[('2024-01-01', 120, 120), ('2024-01-03', 280, 400), ('2024-01-05', 340, 740)]"],["run(q_change())","[('2024-01-01', 10, None), ('2024-01-02', 25, 15), ('2024-01-03', 20, -5), ('2024-01-04', 30, 10)]"],["run(q_change(), weather=[(1, 'd1', 3), (2, 'd2', 1)])","[('d1', 3, None), ('d2', 1, -2)]"]],
h:["Should Sam in hr be ranked against eng salaries?","Without an order, which rows does the window contain?","Which function looks back?"],
sol:R`def q_rank():
    return """
    SELECT dept, name, salary,
           RANK() OVER (PARTITION BY dept ORDER BY salary DESC) AS rnk
    FROM employees
    ORDER BY dept, rnk, name
    """

def q_running():
    return """
    WITH daily AS (
        SELECT created AS day, SUM(amount) AS rev
        FROM orders WHERE status = 'paid' GROUP BY created)
    SELECT day, rev, SUM(rev) OVER (ORDER BY day) AS running
    FROM daily
    ORDER BY day
    """

def q_change():
    return """
    SELECT day, temp, temp - LAG(temp) OVER (ORDER BY day)
    FROM weather
    ORDER BY day
    """`,
why:`Everything a window function does is set by its OVER clause: PARTITION BY says which rows belong together, ORDER BY says in what order (turning sums into running sums), and LAG/LEAD choose a direction. Read OVER first when a window query gives odd numbers.`,
w:["Use GROUP BY and self joins for ranks and running totals.","Window functions: PARTITION BY for groups, ORDER BY for running values, LAG for yesterday.",["RANK() OVER (PARTITION BY dept ORDER BY salary DESC)","SUM(rev) OVER (ORDER BY day)","temp − LAG(temp) OVER (ORDER BY day)"],"Leaving ORDER BY out of OVER, which turns a running total into a grand total on every row."]});

// ---------- db.cte ----------
P({id:"xe15",tp:"sql",c:"db.cte",t:"NOT EXISTS, a calendar and an org tree (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Three queries on the practice database. <code>q_quiet()</code>: names of customers with <b>no paid orders</b>, sorted by name. <code>q_calendar()</code>: <code>(day, paid revenue that day)</code> for <b>every</b> day from 2024-01-01 to 2024-01-06, with 0 on days without paid orders, sorted by day. <code>q_team()</code>: names of everyone who reports to employee 1, <b>directly or indirectly</b>, sorted by name. Fill the blanks.${SQ_DOC}`,
sig:"q_quiet() / q_calendar() / q_team()",
st:R`def q_quiet():
    return """
    SELECT name FROM customers c
    WHERE NOT ___ (SELECT 1 FROM orders o
                   WHERE o.customer_id = c.id AND o.status = 'paid')
    ORDER BY name
    """

def q_calendar():
    return """
    WITH ___ days(d) AS (
        SELECT '2024-01-01'
        UNION ___
        SELECT date(d, '+1 day') FROM days WHERE d < '2024-01-06'),
    paid AS (
        SELECT created, SUM(amount) AS rev
        FROM orders WHERE status = 'paid' GROUP BY created)
    SELECT d, COALESCE(rev, 0)
    FROM days ___ JOIN paid ON paid.created = days.d
    ORDER BY d
    """

def q_team():
    return """
    WITH RECURSIVE team(id, name) AS (
        SELECT id, name FROM employees WHERE manager_id = 1
        UNION ALL
        SELECT e.id, e.name FROM employees e JOIN team t ON e.manager_id = ___)
    SELECT name FROM team
    ORDER BY name
    """`,
setup:SQ_DB,
T:[["run(q_quiet())","[('Cara',), ('Eve',)]"],["run(q_quiet(), orders=[(1, 5, 10, 'd1', 'paid'), (2, 1, 10, 'd1', 'pending')])","[('Ann',), ('Bob',), ('Cara',), ('Dev',)]"],["run(q_calendar())","[('2024-01-01', 120), ('2024-01-02', 0), ('2024-01-03', 280), ('2024-01-04', 0), ('2024-01-05', 340), ('2024-01-06', 0)]"],["run(q_calendar(), orders=[(1, 1, 7, '2024-01-02', 'paid'), (2, 2, 3, '2024-01-02', 'paid'), (3, 1, 9, '2024-01-04', 'refunded')])","[('2024-01-01', 0), ('2024-01-02', 10), ('2024-01-03', 0), ('2024-01-04', 0), ('2024-01-05', 0), ('2024-01-06', 0)]"],["run(q_team())","[('Sam',), ('Tom',), ('Uma',), ('Vic',), ('Will',), ('Xi',), ('Yan',)]"],["run(q_team(), employees=[(1, 'A', 'x', 1, None), (2, 'B', 'x', 1, 1), (3, 'C', 'x', 1, 2), (4, 'D', 'x', 1, 3), (5, 'E', 'x', 1, None)])","[('B',), ('C',), ('D',)]"]],
h:["Which keyword checks whether the subquery returns any row?","Which two blanks make days a recursive list of rows?","Which join keeps the days that have no revenue? And which column of team links to a manager?"],
sol:R`def q_quiet():
    return """
    SELECT name FROM customers c
    WHERE NOT EXISTS (SELECT 1 FROM orders o
                   WHERE o.customer_id = c.id AND o.status = 'paid')
    ORDER BY name
    """

def q_calendar():
    return """
    WITH RECURSIVE days(d) AS (
        SELECT '2024-01-01'
        UNION ALL
        SELECT date(d, '+1 day') FROM days WHERE d < '2024-01-06'),
    paid AS (
        SELECT created, SUM(amount) AS rev
        FROM orders WHERE status = 'paid' GROUP BY created)
    SELECT d, COALESCE(rev, 0)
    FROM days LEFT JOIN paid ON paid.created = days.d
    ORDER BY d
    """

def q_team():
    return """
    WITH RECURSIVE team(id, name) AS (
        SELECT id, name FROM employees WHERE manager_id = 1
        UNION ALL
        SELECT e.id, e.name FROM employees e JOIN team t ON e.manager_id = t.id)
    SELECT name FROM team
    ORDER BY name
    """`,
why:`EXISTS turns "is there a matching row?" into a clean test that isn't confused by NULLs. A recursive CTE produces rows no table holds, such as every calendar day or every level of a hierarchy, and once those rows exist, the usual tools (LEFT JOIN, COALESCE, ORDER BY) finish the job.`,
w:["Write one join per hierarchy level and accept the missing days.","NOT EXISTS for absence; a recursive CTE to generate days and to walk the tree.",["NOT EXISTS (… o.customer_id = c.id AND paid)","WITH RECURSIVE days … UNION ALL … WHERE d < end","days LEFT JOIN paid, COALESCE(rev, 0)","team step: e.manager_id = t.id"],"Using an inner join for the calendar, which removes exactly the zero days you wanted to show."]});

// ---------- db.er ----------
const XE_ER = R`import sqlite3

def _db(ddl):
    con = sqlite3.connect(":memory:")
    con.executescript(ddl)
    return con

def cols(ddl, table):
    return [r[1] for r in _db(ddl).execute("PRAGMA table_info(%s)" % table)]

def pk(ddl, table):
    info = _db(ddl).execute("PRAGMA table_info(%s)" % table).fetchall()
    return [r[1] for r in sorted(info, key=lambda r: r[5]) if r[5] > 0]

def fks(ddl, table):
    return sorted((r[3], r[2], r[4] or "id") for r in _db(ddl).execute("PRAGMA foreign_key_list(%s)" % table))

def spend(ddl):
    con = _db(ddl)
    con.executescript("""
    INSERT INTO customers VALUES (1, 'Ann'), (2, 'Bob');
    INSERT INTO products VALUES (1, 'Pen', 2), (2, 'Lamp', 45);
    INSERT INTO orders VALUES (1, 1, '2024-01-01'), (2, 1, '2024-01-02'), (3, 2, '2024-01-02');
    INSERT INTO order_items VALUES (1, 1, 10), (1, 2, 1), (2, 2, 2), (3, 1, 3);
    """)
    return con.execute("""
    SELECT c.name, SUM(i.qty * p.price)
    FROM customers c JOIN orders o ON o.customer_id = c.id
    JOIN order_items i ON i.order_id = o.id
    JOIN products p ON p.id = i.product_id
    GROUP BY c.id ORDER BY c.name""").fetchall()
`;
P({id:"xe16",tp:"sql",c:"db.er",t:"A shop schema with the keys in the wrong places (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`Model this: "Customers place orders; each order belongs to one customer. An order contains several products, each with a quantity, and a product can appear in many orders." <code>schema()</code> should return the SQL that creates <code>customers(id, name)</code>, <code>products(id, name, price)</code>, <code>orders(id, customer_id, created)</code> and <code>order_items(order_id, product_id, qty)</code>, with foreign keys to the right tables and <code>(order_id, product_id)</code> as the primary key of order_items. The draft has three modelling bugs. The tests use helpers <code>cols(ddl, table)</code>, <code>fks(ddl, table)</code> (sorted (column, table, column) triples), <code>pk(ddl, table)</code> and <code>spend(ddl)</code>, which loads sample data and totals each customer's spending.`,
sig:"schema()",
st:R`def schema():
    return """
    CREATE TABLE customers(id INTEGER PRIMARY KEY, name TEXT NOT NULL,
                           order_id INTEGER REFERENCES orders(id));
    CREATE TABLE products(id INTEGER PRIMARY KEY, name TEXT NOT NULL,
                          price INTEGER NOT NULL CHECK (price >= 0));
    CREATE TABLE orders(id INTEGER PRIMARY KEY, created TEXT NOT NULL);
    CREATE TABLE order_items(
        order_id INTEGER NOT NULL REFERENCES orders(id),
        product_id INTEGER NOT NULL REFERENCES orders(id),
        qty INTEGER NOT NULL CHECK (qty > 0));
    """`,
setup:XE_ER,
T:[["cols(schema(), 'customers')","['id', 'name']"],["cols(schema(), 'orders')","['id', 'customer_id', 'created']"],["fks(schema(), 'orders')","[('customer_id', 'customers', 'id')]"],["fks(schema(), 'order_items')","[('order_id', 'orders', 'id'), ('product_id', 'products', 'id')]"],["pk(schema(), 'order_items')","['order_id', 'product_id']"],["spend(schema())","[('Ann', 155), ('Bob', 6)]"]],
h:["Can one customer row hold all of that customer's orders?","Which table should product_id point to?","What stops the same product appearing twice in one order?"],
sol:R`def schema():
    return """
    CREATE TABLE customers(id INTEGER PRIMARY KEY, name TEXT NOT NULL);
    CREATE TABLE products(id INTEGER PRIMARY KEY, name TEXT NOT NULL,
                          price INTEGER NOT NULL CHECK (price >= 0));
    CREATE TABLE orders(id INTEGER PRIMARY KEY,
                        customer_id INTEGER NOT NULL REFERENCES customers(id),
                        created TEXT NOT NULL);
    CREATE TABLE order_items(
        order_id INTEGER NOT NULL REFERENCES orders(id),
        product_id INTEGER NOT NULL REFERENCES products(id),
        qty INTEGER NOT NULL CHECK (qty > 0),
        PRIMARY KEY (order_id, product_id));
    """`,
why:`Every modelling decision follows from the cardinality: "one customer, many orders" puts the key on orders; "many orders, many products" needs a junction table whose two keys point at the two sides and whose primary key is the pair. The quantity lives on the junction row because it describes the link.`,
w:["Put an order_id on customers and a product_id on orders.","FK on the many side; a junction table for many-to-many, keyed by the pair.",["orders gets customer_id → customers(id)","order_items.product_id → products(id)","PRIMARY KEY (order_id, product_id)"],"Storing the reference on the \"one\" side, which allows only one order per customer."]});

// ---------- db.normalization ----------
P({id:"xe17",tp:"sql",c:"db.normalization",t:"Atomic values, dependencies and a lossless split (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`Three helpers for cleaning a flat export. <code>atomic(rows)</code> (1NF): rows are <code>(name, "a, b, c")</code> with a comma-separated list; return the sorted list of <code>(name, item)</code> pairs with spaces trimmed. <code>fd_holds(rows, a, b)</code>: rows are tuples; return True if the dependency <b>column a → column b</b> holds (rows that agree on column a agree on column b). <code>split(rows, a, b)</code>: split on a → b; return <code>(t1, t2)</code> where t1 is the sorted distinct <code>(row[a], row[b])</code> pairs and t2 is the sorted distinct rows with <b>only column b removed</b>, so the two tables can be joined back on column a. Each function has one bug. In the tests, <code>R</code> has columns (order_id, customer, city, amount).`,
sig:"atomic(rows) / fd_holds(rows, a, b) / split(rows, a, b)",
st:R`def atomic(rows):
    out = []
    for name, items in rows:
        for item in items.split(","):
            out.append((name, item))
    return sorted(out)

def fd_holds(rows, a, b):
    seen = {}
    for r in rows:
        if r[b] in seen and seen[r[b]] != r[a]:
            return False
        seen[r[b]] = r[a]
    return True

def split(rows, a, b):
    t1 = sorted({(r[a], r[b]) for r in rows})
    t2 = sorted({tuple(v for i, v in enumerate(r) if i not in (a, b)) for r in rows})
    return t1, t2`,
setup:R`R = [(1, "c7", "Oslo", 10), (2, "c7", "Oslo", 25), (3, "c9", "Rome", 10)]`,
T:[["atomic([('ana', 'sql, py'), ('ben', 'py')])","[('ana', 'py'), ('ana', 'sql'), ('ben', 'py')]"],["atomic([])","[]"],["fd_holds(R, 1, 2)","True"],["fd_holds(R, 3, 1)","False"],["fd_holds(R, 0, 3)","True"],["split(R, 1, 2)","([('c7', 'Oslo'), ('c9', 'Rome')], [(1, 'c7', 10), (2, 'c7', 25), (3, 'c9', 10)])"]],
h:["Print what split(\",\") gives for 'sql, py'.","Which column should be the dictionary key when checking a → b?","After the split, how would you join t2 back to t1?"],
sol:R`def atomic(rows):
    out = []
    for name, items in rows:
        for item in items.split(","):
            out.append((name, item.strip()))
    return sorted(out)

def fd_holds(rows, a, b):
    seen = {}
    for r in rows:
        if r[a] in seen and seen[r[a]] != r[b]:
            return False
        seen[r[a]] = r[b]
    return True

def split(rows, a, b):
    t1 = sorted({(r[a], r[b]) for r in rows})
    t2 = sorted({tuple(v for i, v in enumerate(r) if i != b) for r in rows})
    return t1, t2`,
why:`Normalising is mechanical once you see the dependency: find a → b, move (a, b) to its own table, and leave a behind as the link. Direction matters (customer → city is not city → customer), and a split that drops the link column loses information.`,
w:["Eyeball the spreadsheet and delete repeated columns.","Atomic cells, then check a → b, then split on it keeping a in both tables.",["strip the items after splitting","key the seen dict by column a","t2 drops only column b"],"Testing the dependency in the wrong direction, which can accept or reject the wrong split."]});

// ---------- db.indexes ----------
P({id:"xe18",tp:"sql",c:"db.indexes",t:"Page reads, the leftmost prefix and the right index (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`Three small index tools, one bug in each. <code>reads(n, f)</code>: the number of B-tree levels (page reads) needed to reach any of n keys with fan-out f, i.e. the smallest h ≥ 1 with f<sup>h</sup> ≥ n. <code>prefix_len(index_cols, eq_cols)</code>: how many <b>leading</b> columns of a composite index a query can use when it filters with = on the set eq_cols (stop at the first index column that isn't filtered). <code>index_sql()</code>: a CREATE INDEX statement so that <code>SELECT id, amount FROM orders WHERE customer_id = ? ORDER BY created DESC LIMIT 5</code> searches the index <b>and</b> needs no separate sort. The test helper <code>latest_plan(sql)</code> creates your index and returns <code>("search" or "scan", needs a temp sort?)</code> from SQLite's query plan.`,
sig:"reads(n, f) / prefix_len(index_cols, eq_cols) / index_sql()",
st:R`def reads(n, f):
    h, cap = 1, f
    while cap <= n:
        cap *= f
        h += 1
    return h

def prefix_len(index_cols, eq_cols):
    return sum(1 for c in index_cols if c in eq_cols)

def index_sql():
    return "CREATE INDEX idx_latest ON orders(created, customer_id)"`,
setup:R`import sqlite3

def latest_plan(index_sql):
    con = sqlite3.connect(":memory:")
    con.execute("CREATE TABLE orders(id INTEGER PRIMARY KEY, customer_id INT, status TEXT, created TEXT, amount INT)")
    con.executemany("INSERT INTO orders VALUES (?, ?, ?, ?, ?)",
                    [(i, i % 50, "paid", "2024-%02d-%02d" % (i % 12 + 1, i % 28 + 1), i) for i in range(1, 501)])
    if index_sql:
        con.execute(index_sql)
    q = "SELECT id, amount FROM orders WHERE customer_id = 7 ORDER BY created DESC LIMIT 5"
    plan = " / ".join(row[-1] for row in con.execute("EXPLAIN QUERY PLAN " + q))
    return ("search" if "SEARCH" in plan else "scan", "TEMP B-TREE" in plan)
`,
T:[["reads(1000000, 100)","3"],["reads(100, 100)","1"],["reads(1, 2)","1"],["prefix_len(('last', 'first'), {'last', 'first'})","2"],["prefix_len(('last', 'first'), {'first'})","0"],["prefix_len(('a', 'b', 'c'), {'a', 'c'})","1"],["latest_plan(index_sql())","('search', False)"]],
h:["With fan-out 100, how many keys can one level reach?","Can a phone book sorted by last name help you find everyone called 'Ann'?","Which column is tested with =, and which one is only sorted?"],
sol:R`def reads(n, f):
    h, cap = 1, f
    while cap < n:
        cap *= f
        h += 1
    return h

def prefix_len(index_cols, eq_cols):
    n = 0
    for c in index_cols:
        if c not in eq_cols:
            break
        n += 1
    return n

def index_sql():
    return "CREATE INDEX idx_latest ON orders(customer_id, created)"`,
why:`An index is only as useful as its column order. Sorted by (customer_id, created), the five newest orders of one customer sit next to each other in exactly the order asked for, so the database reads five entries and stops: no scan and no sort.`,
w:["Index every column on its own and hope.","Levels grow with log base f; only a leading run of columns is usable; equality first, then the sort column.",["loop while cap < n","count leading filtered columns, then stop","CREATE INDEX … (customer_id, created)"],"Putting the sort column first, which turns the search into a scan of the whole index."]});

// ---------- db.explain ----------
P({id:"xe19",tp:"sql",c:"db.explain",t:"Batch the N+1, page with a keyset, spot the scan (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Three fixes for a slow app. <code>db</code> is a connection wrapper that counts how many queries you send (<code>db.execute(sql, params)</code>). <code>names_for(db, posts)</code>: posts are <code>(post_id, author_id)</code> pairs; return the author name of each post, in order, using <b>one</b> query for all authors (no query per post). <code>page_after(db, last_id, size)</code>: keyset pagination over table items: the ids of the next <code>size</code> items after <code>last_id</code>, in id order. <code>scans(db, query)</code>: True if SQLite's plan for the query contains a full table scan (a plan line starting with "SCAN"). Fill the blanks. Tables: <code>authors(id, name)</code>, <code>items(id, label)</code> with ids 1–10, and <code>orders(id, customer_id, created)</code> with an index on customer_id.`,
sig:"names_for(db, posts) / page_after(db, last_id, size) / scans(db, query)",
st:R`def names_for(db, posts):
    ids = sorted({author for _, author in posts})
    marks = ", ".join("?" * len(ids))
    rows = db.execute("SELECT id, name FROM authors WHERE id ___ (" + marks + ")", ids)
    names = dict(rows.fetchall())
    return [names[author] for _, author in posts]

def page_after(db, last_id, size):
    sql = "SELECT id FROM items WHERE id ___ ? ORDER BY id ___ ?"
    return [row[0] for row in db.execute(sql, (last_id, size))]

def scans(db, query):
    plan = db.execute("EXPLAIN QUERY PLAN " + query).fetchall()
    return any(row[-1].startswith("___") for row in plan)`,
setup:R`import sqlite3

class CountingDB:
    def __init__(self):
        self.con = sqlite3.connect(":memory:")
        self.calls = 0
        self.con.executescript("""
        CREATE TABLE authors(id INTEGER PRIMARY KEY, name TEXT);
        INSERT INTO authors VALUES (1, 'Al'), (2, 'Bo'), (3, 'Cy');
        CREATE TABLE items(id INTEGER PRIMARY KEY, label TEXT);
        CREATE TABLE orders(id INTEGER PRIMARY KEY, customer_id INT, created TEXT);
        CREATE INDEX idx_cust ON orders(customer_id);
        """)
        self.con.executemany("INSERT INTO items VALUES (?, ?)", [(i, "item%d" % i) for i in range(1, 11)])

    def execute(self, sql, params=()):
        self.calls += 1
        return self.con.execute(sql, params)

def make_db():
    return CountingDB()

def names_calls(posts):
    db = CountingDB()
    out = names_for(db, posts)
    return (out, db.calls)
`,
T:[["names_calls([(1, 2), (2, 1), (3, 2)])","(['Bo', 'Al', 'Bo'], 1)"],["names_calls([(9, 3)])","(['Cy'], 1)"],["page_after(make_db(), 0, 3)","[1, 2, 3]"],["page_after(make_db(), 8, 5)","[9, 10]"],["scans(make_db(), 'SELECT * FROM orders WHERE customer_id = 3')","False"],["scans(make_db(), \"SELECT * FROM orders WHERE created > '2024'\")","True"]],
h:["Which operator tests membership in a list of values?","Keyset paging asks for rows after the last one seen; which clause caps the count?","What word does SQLite put at the start of a full-table-scan line?"],
sol:R`def names_for(db, posts):
    ids = sorted({author for _, author in posts})
    marks = ", ".join("?" * len(ids))
    rows = db.execute("SELECT id, name FROM authors WHERE id IN (" + marks + ")", ids)
    names = dict(rows.fetchall())
    return [names[author] for _, author in posts]

def page_after(db, last_id, size):
    sql = "SELECT id FROM items WHERE id > ? ORDER BY id LIMIT ?"
    return [row[0] for row in db.execute(sql, (last_id, size))]

def scans(db, query):
    plan = db.execute("EXPLAIN QUERY PLAN " + query).fetchall()
    return any(row[-1].startswith("SCAN") for row in plan)`,
why:`Most slow pages are fixed by doing less work, not faster work: one batched query instead of one per item, an index range instead of skipping rows with OFFSET, and checking the plan for SCAN before guessing. The placeholders keep the batched query safe from SQL injection.`,
w:["Loop and query per post; page with OFFSET; guess at speed.","Batch with IN, page with a keyset, and read the plan.",["WHERE id IN (?, ?, …) with the distinct ids","WHERE id > ? ORDER BY id LIMIT ?","plan line starts with SCAN → full scan"],"Paging with OFFSET, which gets slower with every page and can repeat rows when new ones arrive."]});

// ---------- db.acid ----------
P({id:"xe20",tp:"sql",c:"db.acid",t:"An atomic checkout and crash recovery (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`<code>checkout(con, item, qty)</code> sells qty units: inside one transaction it records the sale in <code>sales(id, item, qty)</code> and takes the units from <code>stock(item, units)</code>, which has <code>CHECK (units &gt;= 0)</code>. It returns True on success. If the item doesn't exist or there isn't enough stock, <b>nothing</b> may change (no sale row either) and it returns False. The connection uses <code>isolation_level=None</code>, so you run BEGIN, COMMIT and ROLLBACK yourself. <code>recover(log, start)</code> rebuilds state after a crash from a write-ahead log of <code>("set", tx, key, value)</code> and <code>("commit", tx)</code> records: starting from a copy of start, apply in log order only the sets of transactions that committed. There are three bugs. The test helper <code>after(*buys)</code> runs checkouts on a fresh shop (pen: 10, lamp: 2) and returns (results, stock, sales).`,
sig:"checkout(con, item, qty) / recover(log, start)",
st:R`import sqlite3

def checkout(con, item, qty):
    con.execute("BEGIN")
    try:
        con.execute("INSERT INTO sales(item, qty) VALUES (?, ?)", (item, qty))
        con.execute("UPDATE stock SET units = units - ? WHERE item = ?", (qty, item))
        con.execute("COMMIT")
        return True
    except sqlite3.IntegrityError:
        return False

def recover(log, start):
    state = dict(start)
    for rec in log:
        if rec[0] == "set":
            state[rec[2]] = rec[3]
    return state`,
setup:R`import sqlite3

def shop():
    con = sqlite3.connect(":memory:", isolation_level=None)
    con.execute("CREATE TABLE stock(item TEXT PRIMARY KEY, units INTEGER NOT NULL CHECK (units >= 0))")
    con.execute("CREATE TABLE sales(id INTEGER PRIMARY KEY, item TEXT, qty INTEGER)")
    con.executemany("INSERT INTO stock VALUES (?, ?)", [("pen", 10), ("lamp", 2)])
    return con

def after(*buys):
    con = shop()
    results = [checkout(con, item, qty) for item, qty in buys]
    stock = con.execute("SELECT item, units FROM stock ORDER BY item").fetchall()
    sales = con.execute("SELECT item, qty FROM sales ORDER BY id").fetchall()
    return (results, stock, sales)
`,
T:[["after(('pen', 3))","([True], [('lamp', 2), ('pen', 7)], [('pen', 3)])"],["after(('pen', 11))","([False], [('lamp', 2), ('pen', 10)], [])"],["after(('ghost', 1))","([False], [('lamp', 2), ('pen', 10)], [])"],["after(('lamp', 2), ('lamp', 1), ('pen', 1))","([True, False, True], [('lamp', 0), ('pen', 9)], [('lamp', 2), ('pen', 1)])"],["recover([('set', 1, 'a', 5), ('set', 2, 'b', 7), ('commit', 1)], {})","{'a': 5}"],["recover([('set', 1, 'a', 5), ('set', 2, 'a', 6), ('commit', 2), ('commit', 1)], {'a': 0, 'z': 1})","{'a': 6, 'z': 1}"]],
h:["After the CHECK fails, what happens to the sale row that was already inserted?","What does an UPDATE do when no row matches the WHERE?","Which transactions' writes should survive a crash?"],
sol:R`import sqlite3

def checkout(con, item, qty):
    con.execute("BEGIN")
    try:
        con.execute("INSERT INTO sales(item, qty) VALUES (?, ?)", (item, qty))
        n = con.execute("UPDATE stock SET units = units - ? WHERE item = ?", (qty, item)).rowcount
        if n != 1:
            con.execute("ROLLBACK")
            return False
        con.execute("COMMIT")
        return True
    except sqlite3.IntegrityError:
        con.execute("ROLLBACK")
        return False

def recover(log, start):
    committed = {rec[1] for rec in log if rec[0] == "commit"}
    state = dict(start)
    for rec in log:
        if rec[0] == "set" and rec[1] in committed:
            state[rec[2]] = rec[3]
    return state`,
why:`Atomicity is something you have to finish yourself in application code: every path out of a transaction ends in COMMIT or ROLLBACK, and "no row matched" counts as a failure. Recovery is the same rule seen from the log: work without a commit record never happened.`,
w:["Run the two statements and hope nothing fails between them.","One transaction; roll back on every failure path; redo only committed work.",["ROLLBACK in the except branch","check rowcount == 1 before COMMIT","collect committed ids, then replay their sets in order"],"Catching the error and returning False without ROLLBACK, which keeps the half-done work and leaves the transaction open."]});

// ---------- db.isolation ----------
P({id:"xe21",tp:"sql",c:"db.isolation",t:"Lost updates and write skew (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`Table <code>post(id, likes, version)</code> starts with post 1 at 0 likes, version 0. <code>like_atomic(con, post_id)</code>: add one like with a single atomic UPDATE. <code>try_write(con, post_id, seen_likes, seen_version)</code>: optimistic concurrency: set likes to seen_likes + 1 and bump the version, <b>only if</b> the version is still the one that was read; return True if the row was updated. Then two models of the on-call rule "a doctor may leave only if at least 2 doctors are on call": <code>leave_serial(on_call, wanting)</code> handles the requests one after another, each checking the current state; <code>leave_snapshot(on_call, wanting)</code> models snapshot isolation, where every request checks the snapshot taken at the start. Both return the sorted list of doctors still on call. Test helpers: <code>race()</code> has two requests read the post and then both call try_write; <code>atomic_twice()</code> calls like_atomic twice.`,
sig:"like_atomic / try_write / leave_serial / leave_snapshot",
st:R`def like_atomic(con, post_id):
    con.execute("UPDATE post SET likes = ___ WHERE id = ?", (post_id,))

def try_write(con, post_id, seen_likes, seen_version):
    cur = con.execute(
        "UPDATE post SET likes = ?, version = version + 1 WHERE id = ? AND version = ?",
        (seen_likes + 1, post_id, ___))
    return cur.___ == 1

def leave_serial(on_call, wanting):
    current = set(on_call)
    for d in wanting:
        if d in current and len(current) >= ___:
            current.discard(d)
    return sorted(current)

def leave_snapshot(on_call, wanting):
    snapshot = set(on_call)
    current = set(on_call)
    for d in wanting:
        if d in snapshot and len(___) >= 2:
            current.discard(d)
    return sorted(current)`,
setup:R`import sqlite3

def post_db():
    con = sqlite3.connect(":memory:")
    con.execute("CREATE TABLE post(id INTEGER PRIMARY KEY, likes INT, version INT)")
    con.execute("INSERT INTO post VALUES (1, 0, 0)")
    return con

def race():
    con = post_db()
    a = con.execute("SELECT likes, version FROM post WHERE id = 1").fetchone()
    b = con.execute("SELECT likes, version FROM post WHERE id = 1").fetchone()
    ra = try_write(con, 1, a[0], a[1])
    rb = try_write(con, 1, b[0], b[1])
    return (ra, rb, con.execute("SELECT likes, version FROM post").fetchone())

def atomic_twice():
    con = post_db()
    like_atomic(con, 1)
    like_atomic(con, 1)
    return con.execute("SELECT likes FROM post").fetchone()[0]
`,
T:[["atomic_twice()","2"],["race()","(True, False, (1, 1))"],["leave_serial(['ann', 'bob'], ['ann', 'bob'])","['bob']"],["leave_snapshot(['ann', 'bob'], ['ann', 'bob'])","[]"],["leave_serial(['ann', 'bob', 'cy'], ['cy', 'ann', 'bob'])","['bob']"],["leave_snapshot(['ann', 'bob', 'cy'], ['ann'])","['bob', 'cy']"]],
h:["How can the UPDATE use the row's own current value?","Which version should the WHERE compare with, and which cursor attribute counts changed rows?","How many doctors must be on call for one of them to leave? What does every request look at under snapshot isolation?"],
sol:R`def like_atomic(con, post_id):
    con.execute("UPDATE post SET likes = likes + 1 WHERE id = ?", (post_id,))

def try_write(con, post_id, seen_likes, seen_version):
    cur = con.execute(
        "UPDATE post SET likes = ?, version = version + 1 WHERE id = ? AND version = ?",
        (seen_likes + 1, post_id, seen_version))
    return cur.rowcount == 1

def leave_serial(on_call, wanting):
    current = set(on_call)
    for d in wanting:
        if d in current and len(current) >= 2:
            current.discard(d)
    return sorted(current)

def leave_snapshot(on_call, wanting):
    snapshot = set(on_call)
    current = set(on_call)
    for d in wanting:
        if d in snapshot and len(snapshot) >= 2:
            current.discard(d)
    return sorted(current)`,
why:`A lost update happens when a value is read, changed in the application and written back. Make the database do the read and write together (atomic update) or detect the conflict (version check, then retry). Write skew is subtler: each transaction is right about the snapshot it saw, so only serializable isolation or locking the rows the check read can protect the rule.`,
w:["Read, add one in Python, write back, and trust the isolation level.","Atomic updates and version checks for counters; serial checks (or locks) for rules across rows.",["likes = likes + 1","WHERE … AND version = seen_version, check rowcount","serial: check the current set","snapshot: everyone checks the old set → nobody on call"],"Assuming snapshot isolation prevents write skew: the two transactions write different rows, so no conflict is detected."]});

// ---------- db.mvcc ----------
P({id:"xe22",tp:"sql",c:"db.mvcc",t:"A tiny MVCC store (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`A store maps each key to a list of versions <code>[value, created_ts, deleted_ts]</code> (deleted_ts is None for the current version). <code>write(store, key, value, ts)</code>: never overwrite; mark the current version as deleted at ts (if there is one) and append <code>[value, ts, None]</code>; return the store. <code>read(store, key, ts)</code>: the value a snapshot at time ts sees: the version with created_ts ≤ ts and (deleted_ts is None or ts &lt; deleted_ts), or None. <code>vacuum(store, oldest)</code>: oldest is the timestamp of the oldest running snapshot; remove (in place) every version deleted at or before oldest, since no running or future snapshot can see it, and return how many were removed. There are three bugs. The helper <code>demo()</code> writes x = 'a' at 1, y = 'p' at 3 and x = 'b' at 5; <code>vac(oldest, ts)</code> vacuums a demo store and returns (removed, read of x at ts).`,
sig:"write(store, key, value, ts) / read(store, key, ts) / vacuum(store, oldest)",
st:R`def write(store, key, value, ts):
    versions = store.setdefault(key, [])
    if versions and versions[-1][2] is None:
        versions[-1][0] = value
        return store
    versions.append([value, ts, None])
    return store

def read(store, key, ts):
    for value, created, deleted in store.get(key, []):
        if created <= ts and (deleted is None or ts <= deleted):
            return value
    return None

def vacuum(store, oldest):
    removed = 0
    for key, versions in store.items():
        keep = [v for v in versions if v[2] is None]
        removed += len(versions) - len(keep)
        store[key] = keep
    return removed`,
setup:R`def demo():
    s = {}
    write(s, "x", "a", 1)
    write(s, "y", "p", 3)
    write(s, "x", "b", 5)
    return s

def vac(oldest, ts):
    s = demo()
    n = vacuum(s, oldest)
    return (n, read(s, "x", ts))
`,
T:[["demo()","{'x': [['a', 1, 5], ['b', 5, None]], 'y': [['p', 3, None]]}"],["[read(demo(), 'x', t) for t in (0, 1, 4, 5, 9)]","[None, 'a', 'a', 'b', 'b']"],["read(demo(), 'y', 2)","None"],["vac(4, 4)","(0, 'a')"],["vac(7, 7)","(1, 'b')"]],
h:["After writing 'b' at 5, what should a snapshot at 4 still read?","At ts = 5, the old version was replaced at exactly 5. Should it still be visible?","Which deleted versions might the snapshot at oldest still need?"],
sol:R`def write(store, key, value, ts):
    versions = store.setdefault(key, [])
    if versions and versions[-1][2] is None:
        versions[-1][2] = ts
    versions.append([value, ts, None])
    return store

def read(store, key, ts):
    for value, created, deleted in store.get(key, []):
        if created <= ts and (deleted is None or ts < deleted):
            return value
    return None

def vacuum(store, oldest):
    removed = 0
    for key, versions in store.items():
        keep = [v for v in versions if v[2] is None or v[2] > oldest]
        removed += len(versions) - len(keep)
        store[key] = keep
    return removed`,
why:`MVCC rests on three small rules: writes add versions, a snapshot sees what was current at its own time (boundaries matter), and cleanup waits for the oldest snapshot. Break any one of them and some reader sees the wrong data.`,
w:["Overwrite rows and lock readers out while writing.","Append versions, read by visibility rule, vacuum behind the oldest snapshot.",["mark old version deleted at ts, then append","visible iff created ≤ ts < deleted","keep current versions and those deleted after oldest"],"Using ≤ instead of < at the deletion boundary, which makes two versions visible at the same instant."]});

// ---------- db.nosql ----------
P({id:"xe23",tp:"sql",c:"db.nosql",t:"Partition keys, sort keys and a timeline (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`A wide-column style table for posts, modelled as a dict: partition key → {sort key: text}. <code>keys(user, ts)</code> returns <code>("USER#" + user, "POST#" + ts padded with zeros to 10 digits)</code>, so string order matches time order. <code>put(table, user, ts, text)</code> stores a post in its user's partition. <code>timeline(table, user, limit)</code> returns the texts of that user's newest posts, newest first, at most limit of them (reading only that one partition). <code>node_for(pk, n)</code> picks which of n nodes stores a partition: the SHA-256 of the key as an integer, modulo n. Fill the blanks. The helper <code>build()</code> stores ann's posts at times 5 ('a'), 30 ('b') and 100 ('c') and bob's at 7 ('x').`,
sig:"keys / put / timeline / node_for",
st:R`import hashlib

def keys(user, ts):
    return ("USER#" + user, "POST#" + str(ts).___(10))

def put(table, user, ts, text):
    pk, sk = keys(user, ts)
    table.setdefault(___, {})[sk] = text

def timeline(table, user, limit):
    part = table.get("USER#" + user, {})
    newest = sorted(part, reverse=___)[:limit]
    return [part[sk] for sk in newest]

def node_for(pk, n):
    h = int(hashlib.sha256(pk.encode()).hexdigest(), 16)
    return h ___ n`,
setup:R`def build():
    t = {}
    put(t, "ann", 5, "a")
    put(t, "ann", 30, "b")
    put(t, "ann", 100, "c")
    put(t, "bob", 7, "x")
    return t
`,
T:[["keys('ann', 42)","('USER#ann', 'POST#0000000042')"],["sorted(build())","['USER#ann', 'USER#bob']"],["timeline(build(), 'ann', 2)","['c', 'b']"],["timeline(build(), 'bob', 5)","['x']"],["timeline(build(), 'cy', 3)","[]"],["[node_for('USER#%d' % i, 3) for i in range(6)]","[0, 1, 2, 0, 1, 1]"]],
h:["Which string method pads with zeros on the left?","Which part of the key chooses the partition?","Newest first means which sort direction? And which operator maps a big number onto 0…n−1?"],
sol:R`import hashlib

def keys(user, ts):
    return ("USER#" + user, "POST#" + str(ts).zfill(10))

def put(table, user, ts, text):
    pk, sk = keys(user, ts)
    table.setdefault(pk, {})[sk] = text

def timeline(table, user, limit):
    part = table.get("USER#" + user, {})
    newest = sorted(part, reverse=True)[:limit]
    return [part[sk] for sk in newest]

def node_for(pk, n):
    h = int(hashlib.sha256(pk.encode()).hexdigest(), 16)
    return h % n`,
why:`The whole design follows from the one query that matters: "a user's newest posts". The partition key puts all of a user's posts on one node, the padded sort key keeps them in time order, and the read touches a single partition. Without the padding, post 100 would sort before post 30.`,
w:["Store posts in one big list and filter it on every read.","Partition by user, sort by padded time, hash the partition key to a node.",["sk = POST# + zero-padded ts","table[pk][sk] = text","sort the partition's keys descending, take limit","node = hash % n"],"Unpadded numeric sort keys, which sort as text (100 before 30 before 5)."]});

// ---------- db.lsm ----------
P({id:"xe24",tp:"sql",c:"db.lsm",t:"Tombstones and the read path of an LSM tree (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`A small LSM tree: <code>mem</code> is the memtable (a dict) and <code>tables</code> is a list of SSTables (dicts), <b>newest first</b>. A deleted key is stored as a tombstone, the value None. <code>delete(mem, key)</code> records a delete in the memtable. <code>flush(mem)</code> returns the memtable as an SSTable: a sorted list of (key, value) pairs, <b>including tombstones</b>, because older SSTables may still hold the key. <code>get(mem, tables, key)</code> returns the newest value: check mem, then the tables newest first, stop at the first one that has the key (a tombstone gives None); None if the key is nowhere. There are three bugs. In the tests, <code>T = [{'a': 2, 'c': None}, {'a': 1, 'b': 1, 'c': 3}]</code>, and <code>after_delete()</code> deletes b from a memtable, flushes it in front of T and reads b.`,
sig:"delete(mem, key) / flush(mem) / get(mem, tables, key)",
st:R`def delete(mem, key):
    mem.pop(key, None)

def flush(mem):
    return sorted((k, v) for k, v in mem.items() if v is not None)

def get(mem, tables, key):
    for t in [mem] + tables[::-1]:
        if key in t:
            return t[key]
    return None`,
setup:R`T = [{"a": 2, "c": None}, {"a": 1, "b": 1, "c": 3}]

def after_delete():
    m = {"b": 5}
    delete(m, "b")
    newest = dict(flush(m))
    return (m, get({}, [newest] + T, "b"))
`,
T:[["get({}, T, 'a')","2"],["get({}, T, 'c')","None"],["get({'b': 9}, T, 'b')","9"],["flush({'b': 1, 'a': None})","[('a', None), ('b', 1)]"],["after_delete()","({'b': None}, None)"]],
h:["Which table holds the newest value of a?","If the memtable simply forgets b, what will a read find in the older tables?","Why must a flushed SSTable keep the None entries?"],
sol:R`def delete(mem, key):
    mem[key] = None

def flush(mem):
    return sorted(mem.items())

def get(mem, tables, key):
    for t in [mem] + tables:
        if key in t:
            return t[key]
    return None`,
why:`In an LSM tree nothing is ever changed in place, so "deleted" has to be a fact that is written down and carried along: a tombstone in the memtable, still there after the flush, and found first by a newest-first read. Only compaction into the oldest level may finally drop it.`,
w:["Remove deleted keys from memory and search tables in any order.","Write tombstones, keep them on flush, read newest first.",["delete: mem[key] = None","flush: sorted(mem.items()) with tombstones","get: mem, then tables in newest-first order"],"Dropping tombstones early, which makes deleted keys come back from older SSTables."]});

// ---------- db.keys ----------
P({id:"xe25",tp:"sql",c:"db.keys",t:"Teams, members and the rules that protect them (fill the blanks)",d:"E",pr:1,kind:"fill",
p:`<code>schema()</code> creates <code>teams(id, name)</code> with team names unique, and <code>members(id, team_id, email, role)</code>: team_id is required, must refer to a team, and members are deleted with their team; email is required; role must be 'owner' or 'member'; and the same email may join several teams but only <b>once per team</b>. <code>join(con, team_id, email, role)</code> inserts a member and returns "ok", "duplicate" if that email is already in that team, or "invalid" if any other rule fails. Let the constraints decide; don't SELECT first. Fill the blanks. Test helpers: <code>attempt(ddl, statements)</code> reports "ok"/"rejected" per statement; <code>joins(*rows)</code> calls join for each row on a fresh database with teams 1 (red) and 2 (blue); <code>cascade()</code> adds one member to each team, deletes team 1 and lists the remaining members.`,
sig:"schema() / join(con, team_id, email, role)",
st:R`import sqlite3

def schema():
    return """
    CREATE TABLE teams(id INTEGER PRIMARY KEY, name TEXT NOT NULL ___);
    CREATE TABLE members(
        id INTEGER PRIMARY KEY,
        team_id INTEGER NOT NULL ___ teams(id) ON DELETE CASCADE,
        email TEXT NOT NULL,
        role TEXT NOT NULL ___ (role IN ('owner', 'member')),
        UNIQUE (team_id, ___));
    """

def join(con, team_id, email, role):
    try:
        con.execute("INSERT INTO members(team_id, email, role) VALUES (?, ?, ?)",
                    (team_id, email, role))
        return "ok"
    except sqlite3.IntegrityError as e:
        return "duplicate" if "___" in str(e) else "invalid"`,
setup:R`import sqlite3

def _con():
    con = sqlite3.connect(":memory:")
    con.execute("PRAGMA foreign_keys = ON")
    return con

def attempt(ddl, statements):
    con = _con()
    con.executescript(ddl)
    out = []
    for s in statements:
        try:
            con.execute(s)
            out.append("ok")
        except sqlite3.IntegrityError:
            out.append("rejected")
    return out

def club():
    con = _con()
    con.executescript(schema())
    con.execute("INSERT INTO teams VALUES (1, 'red'), (2, 'blue')")
    return con

def joins(*rows):
    con = club()
    return [join(con, *r) for r in rows]

def cascade():
    con = club()
    join(con, 1, "a@x", "owner")
    join(con, 2, "b@x", "member")
    con.execute("DELETE FROM teams WHERE id = 1")
    return con.execute("SELECT team_id, email FROM members").fetchall()
`,
T:[["attempt(schema(), [\"INSERT INTO teams VALUES (1, 'red')\", \"INSERT INTO teams VALUES (2, 'red')\"])","['ok', 'rejected']"],["joins((1, 'a@x', 'owner'), (1, 'a@x', 'member'), (2, 'a@x', 'member'))","['ok', 'duplicate', 'ok']"],["joins((1, 'b@x', 'boss'), (9, 'c@x', 'member'), (1, None, 'member'))","['invalid', 'invalid', 'invalid']"],["cascade()","[(2, 'b@x')]"]],
h:["Which constraint stops two teams having the same name?","Which keyword makes team_id point at teams(id), and which one tests the role?","Which pair must be unique, and which word appears in SQLite's error for a duplicate?"],
sol:R`import sqlite3

def schema():
    return """
    CREATE TABLE teams(id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE);
    CREATE TABLE members(
        id INTEGER PRIMARY KEY,
        team_id INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
        email TEXT NOT NULL,
        role TEXT NOT NULL CHECK (role IN ('owner', 'member')),
        UNIQUE (team_id, email));
    """

def join(con, team_id, email, role):
    try:
        con.execute("INSERT INTO members(team_id, email, role) VALUES (?, ?, ?)",
                    (team_id, email, role))
        return "ok"
    except sqlite3.IntegrityError as e:
        return "duplicate" if "UNIQUE" in str(e) else "invalid"`,
why:`Each sentence of the requirements became one constraint, and the application code shrank to "try the insert and translate the error". Because the database checks the composite UNIQUE atomically, two simultaneous joins with the same email can't both succeed.`,
w:["Check every rule with SELECTs in Python before inserting.","Put every rule in the schema; catch IntegrityError and read which constraint failed.",["name … UNIQUE","team_id … REFERENCES teams(id) ON DELETE CASCADE","role … CHECK (role IN (…))","UNIQUE (team_id, email)","\"UNIQUE\" in the error → duplicate"],"Making email UNIQUE on its own, which stops one person joining a second team."]});

// ---------- db.sqlinterview ----------
P({id:"xe26",tp:"sql",c:"db.sqlinterview",t:"Top N with ties, runs and duplicates (fix the bugs)",d:"E",pr:1,kind:"bug",
p:`Three classic interview queries on the practice database, one bug in each. <code>q_top2()</code>: <code>(dept, name, salary)</code> for employees whose salary is among the <b>top 2 distinct salaries</b> of their department (ties included), sorted by dept, salary descending, name. <code>q_runs()</code>: on <code>logs(id, num)</code> (consecutive ids), every run of the same num repeated on <b>consecutive ids</b> at least twice, as <code>(num, first id, last id, length)</code>, sorted by first id. <code>q_dedupe()</code>: the rows of <code>people(id, email)</code> left after removing duplicate emails, <b>keeping the smallest id</b> for each email, as <code>(id, email)</code> sorted by id.${SQ_DOC}`,
sig:"q_top2() / q_runs() / q_dedupe()",
st:R`def q_top2():
    return """
    SELECT dept, name, salary FROM (
        SELECT dept, name, salary,
               ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC) AS r
        FROM employees)
    WHERE r <= 2
    ORDER BY dept, salary DESC, name
    """

def q_runs():
    return """
    WITH g AS (
        SELECT id, num, id - ROW_NUMBER() OVER (ORDER BY id) AS grp
        FROM logs)
    SELECT num, MIN(id), MAX(id), COUNT(*)
    FROM g
    GROUP BY num, grp
    HAVING COUNT(*) >= 2
    ORDER BY MIN(id)
    """

def q_dedupe():
    return """
    SELECT id, email FROM (
        SELECT id, email,
               ROW_NUMBER() OVER (PARTITION BY email ORDER BY id DESC) AS rn
        FROM people)
    WHERE rn = 1
    ORDER BY id
    """`,
setup:SQ_DB,
T:[["run(q_top2())","[('eng', 'Zoe', 200), ('eng', 'Xi', 160), ('hr', 'Sam', 100), ('sales', 'Vic', 130), ('sales', 'Will', 120)]"],["run(q_top2(), employees=[(1, 'A', 'x', 9, None), (2, 'B', 'x', 9, None), (3, 'C', 'x', 8, None), (4, 'D', 'x', 7, None)])","[('x', 'A', 9), ('x', 'B', 9), ('x', 'C', 8)]"],["run(q_runs())","[(1, 1, 3, 3), (2, 6, 8, 3)]"],["run(q_runs(), logs=[(1, 4), (2, 5), (3, 4), (4, 4)])","[(4, 3, 4, 2)]"],["run(q_dedupe())","[(1, 'a@x.com'), (2, 'b@x.com'), (4, 'c@x.com')]"],["run(q_dedupe(), people=[(3, 'z'), (1, 'z'), (2, 'y')])","[(1, 'z'), (2, 'y')]"]],
h:["With salaries 9, 9, 8, 7, who should be in the top 2 distinct salaries?","Should the row numbers that measure a run count other nums' rows?","Which row does ROW_NUMBER label 1 when ordering by id descending?"],
sol:R`def q_top2():
    return """
    SELECT dept, name, salary FROM (
        SELECT dept, name, salary,
               DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC) AS r
        FROM employees)
    WHERE r <= 2
    ORDER BY dept, salary DESC, name
    """

def q_runs():
    return """
    WITH g AS (
        SELECT id, num, id - ROW_NUMBER() OVER (PARTITION BY num ORDER BY id) AS grp
        FROM logs)
    SELECT num, MIN(id), MAX(id), COUNT(*)
    FROM g
    GROUP BY num, grp
    HAVING COUNT(*) >= 2
    ORDER BY MIN(id)
    """

def q_dedupe():
    return """
    SELECT id, email FROM (
        SELECT id, email,
               ROW_NUMBER() OVER (PARTITION BY email ORDER BY id) AS rn
        FROM people)
    WHERE rn = 1
    ORDER BY id
    """`,
why:`All three patterns hang on the details of one window clause: which ranking function (ties!), which partition (per value, not global), and which order (first, not last). That's why interviewers add ties and duplicates to their test data, and why you should too.`,
w:["Use LIMIT and DISTINCT and hope the data has no ties.","DENSE_RANK for top-N with ties; id − ROW_NUMBER per value for runs; ROW_NUMBER from the smallest id to dedupe.",["DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC)","id − ROW_NUMBER() OVER (PARTITION BY num ORDER BY id)","ROW_NUMBER() OVER (PARTITION BY email ORDER BY id), keep 1"],"Forgetting PARTITION BY num in gaps and islands, which merges separate runs into one."]});
}
