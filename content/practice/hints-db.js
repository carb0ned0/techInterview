// Databases & SQL: each lesson's exercise (fill the blanks / fix the bugs; SQL ones run on the shared
// practice database from sql.js) and 3-level hints for the lessons' existing problems: what you need to
// know, how it connects to this problem, then the plan.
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
hz:["<code>executemany</code> runs one statement for every tuple in a list. Each <code>?</code> placeholder is filled, in order, from the tuple of parameters, and is always treated as a value, never as SQL. SQL aggregates such as SUM reduce a column to one value. Breaking a key or NOT NULL rule raises <code>sqlite3.IntegrityError</code>.","Insert the rows that were passed in. The first placeholder in the query is the city and the second the minimum. The total is the sum of the amount column. A duplicate id breaks the primary key, so catch the integrity error and report False.","Blanks: <code>rows</code>, <code>city</code>, <code>SUM</code>, <code>IntegrityError</code>."],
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

PX("sq1",{cons:["0 ≤ len(rows) ≤ 10⁴"],hz:[
"A table is a list of rows; <code>SELECT cols FROM t WHERE …</code> keeps the rows that match every condition and picks out some columns, in the original order.",
"Loop over the rows. A row matches when every column: value pair in <code>where</code> agrees with it (an empty where matches everything). For a match, build a tuple of the chosen columns.",
"For each row: if <code>all(row.get(k) == v for k, v in where.items())</code>, append <code>tuple(row[c] for c in cols)</code>. Return the list."]});
PX("zd7",{cons:["0 ≤ len(rows) ≤ 10⁴"],hz:[
"A simple query is a pipeline: filter (WHERE), sort (ORDER BY), cut (LIMIT), then project the columns (SELECT). Doing them in that order is what a database does logically.",
"Filter with the function if one is given, sort with the column as the key (reverse for desc), slice to the limit, and finally turn each row into a tuple. \"*\" means every column, in the first row's key order.",
"out = rows passing where; if order_by, sort by r[order_by] with reverse=desc; if limit is not None, slice; cols = list(rows[0]) for [\"*\"] (if rows) else columns; return tuples of those columns."]});
PX("ldb10",{cons:["Up to 10⁴ operations"],hz:[
"A log-structured store never overwrites: every set or delete is appended to a log, and an in-memory index maps each key to the position of its latest value. Compaction rewrites the log keeping only live entries.",
"set appends and points the index at the new position; del appends a tombstone and drops the key from the index; get follows the index into the log. Compaction builds a new log from the index's keys in sorted order and renumbers the index.",
"log, index, gets. set: index[k] = len(log); append (k, v). del: append (k, None); index.pop(k, None). get: log[index[k]][1] if k in index else None. compact: log = [(k, log[index[k]][1]) for k in sorted(index)]; rebuild the index. Return (gets, len(log))."]});
PX("ldb14",{cons:["Up to 1,000 rows","Queries follow the stated grammar exactly"],hz:[
"A query engine parses the SQL into parts (columns, conditions, order, limit) and then runs the same filter → sort → limit → project pipeline as any database. A regular expression with optional groups can pull the parts out; the <code>operator</code> module maps symbols to functions.",
"One regex captures the column list, the WHERE text, the ORDER BY column and direction, and the LIMIT. Split WHERE on \" AND \" and parse each condition into (column, op, value), where a quoted value is a string and anything else an int. Then apply the pipeline.",
"Match <code>SELECT (.+?) FROM \\w+(?: WHERE (.+?))?(?: ORDER BY (\\w+)(?: (ASC|DESC))?)?(?: LIMIT (\\d+))?$</code>. Parse conditions (put &lt;= and &gt;= before &lt; and &gt; in the regex). Filter with all conditions, sort if ordered (reverse for DESC), slice for LIMIT, and project: * means the first row's keys."]});
PX("bdb-intro-1",{hz:[
"A CSV's first line is the header (column names); each other line is a row. <code>dict(zip(names, values))</code> pairs them up; <code>str.isdigit()</code> tells whether a value is a whole number.",
"Split the text into lines and drop empty ones. The header gives the keys; every other line becomes a dict after converting all-digit values to int.",
"lines = non-empty lines; cols = lines[0].split(\",\"); for each other line, convert values with <code>int(v) if v.isdigit() else v</code> and append <code>dict(zip(cols, vals))</code>. Return the rows."]});
PX("bdb-intro-2",{hz:[
"WHERE keeps the rows for which a condition holds. A dict that maps each operator string to a small function avoids a long if/elif chain.",
"Choose the comparison function once from the operator, then filter the rows with it, keeping their order.",
"test = {\"=\": lambda a, b: a == b, \"!=\": …, \"&lt;\": …, \"&gt;\": …}[op]; return <code>[r for r in rows if test(r[col], value)]</code>."]});
PX("bdb-intro-3",{hz:[
"GROUP BY with COUNT(*) is counting rows per value of a column; ORDER BY 2 DESC, 1 sorts by the count (largest first) and then by the value.",
"Chain the earlier parts: parse the CSV, filter with where, then count each group value in a dict. Sort the items with a key of (−count, value).",
"counts = {}; for each filtered row, counts[row[group_col]] += 1 (starting at 0). Return <code>sorted(counts.items(), key=lambda kv: (-kv[1], kv[0]))</code>."]});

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
hz:["NULL means unknown, so <code>city != 'Paris'</code> is unknown (not true) when city is NULL, and those rows are dropped; <code>IS NULL</code> tests for missing values and <code>COALESCE</code> substitutes a default. ORDER BY can sort descending, and LIMIT … OFFSET … picks a page.","Show the city through COALESCE with 'unknown'. Keep rows whose city is not Paris, or whose city is missing. Sort by name. For the page, sort by price descending (then name) and skip the first 3 rows before taking 3.","Blanks: <code>COALESCE</code>, <code>!=</code>, <code>NULL</code>, <code>name</code>, <code>DESC</code>, <code>OFFSET</code>."],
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

PX("sq2",{hz:[
"A basic query is <code>SELECT columns FROM table WHERE condition ORDER BY column</code>. Text values go in single quotes.",
"Pick the name column from customers, keep rows whose city equals 'London', and sort by name (ascending is the default).",
"Read from customers, keep the rows whose city equals the text 'London' (in single quotes), select only the name column and sort by name."]});
PX("sq3",{hz:[
"<code>ORDER BY col DESC</code> sorts from highest to lowest, and <code>LIMIT n</code> keeps only the first n rows of the sorted result.",
"Sort all products by price, highest first, then cut the result to the first three.",
"Select name and price from products, sort by price from highest to lowest, and keep only the first 3 rows."]});
PX("sq4",{hz:[
"NULL means unknown, and any comparison with it (even <code>= NULL</code>) is unknown, which WHERE treats as false. The test for a missing value is <code>IS NULL</code>.",
"Filter customers with <code>city IS NULL</code> and sort the names.",
"Select names from customers where the city is missing, using the IS NULL test (not = NULL), and sort by name."]});
PX("ldb11",{hz:[
"<code>COALESCE(x, default)</code> returns x unless it is NULL. Dates stored as 'YYYY-MM-DD' text compare correctly as strings. ORDER BY can use a SELECT alias, because it runs after SELECT.",
"Filter on the join date, show the city through COALESCE with an alias, and sort by that alias first, then by name, so the 'unknown' rows sort among the cities by that word.",
"Filter customers to those who joined on or after 2023-03-01 (ISO dates compare correctly as text). Select the name and the city with COALESCE replacing a missing city by 'unknown', give that column an alias, and sort by the alias, then name."]});
PX("ldb15",{hz:[
"<code>CASE WHEN … THEN … ELSE … END</code> computes a value per row and takes the first matching branch. A CASE can also appear in ORDER BY to impose a custom order that isn't alphabetical.",
"Label each order with a CASE on amount (≥ 150 large, ≥ 60 medium, else small) and drop refunded orders. To sort large → medium → small, ORDER BY a second CASE that maps the same ranges to 1, 2, 3, then amount descending, then id.",
"Drop refunded orders in WHERE. Build the size label with a CASE that checks the large threshold first, then the medium one, with ELSE for small. To sort large → medium → small (not alphabetically), order by a second CASE that maps the sizes to 1, 2, 3, then by amount descending and id."]});
PX("bdb-sql-1",{hz:[
"WHERE can combine conditions with AND; ORDER BY sorts ascending by default.",
"Keep products whose category is 'tech' and whose price is under 1000, then sort by price.",
"Select name and price from products, keep rows that are in the tech category AND cost less than 1000, and sort by price ascending."]});
PX("bdb-sql-2",{hz:[
"<code>IN ('a', 'b')</code> tests membership in a list; <code>BETWEEN x AND y</code> is inclusive at both ends. ORDER BY can take several columns.",
"Filter on category IN the two names and price BETWEEN 40 AND 300; sort by price descending, then name.",
"Keep products whose category is in the list home, office (use IN) and whose price is between 40 and 300 inclusive (BETWEEN). Sort by price descending, then by name to break ties."]});
PX("bdb-sql-3",{hz:[
"Paging uses <code>LIMIT n OFFSET m</code>: skip m rows, keep the next n. It only makes sense after a complete, deterministic ORDER BY.",
"Page 2 with 3 per page skips the first 3 rows. Sort by price descending and break ties by name so the pages are stable.",
"Sort all products by price descending with name as the tie-breaker, skip the first 3 rows with OFFSET, and take the next 3 with LIMIT."]});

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
hz:["An INNER JOIN drops rows with no match; a LEFT JOIN keeps them with NULLs. A condition on the right table of a LEFT JOIN belongs in ON, because in WHERE it filters out the NULL rows. SUM over no rows is NULL, and COALESCE turns NULL into a default.","Zoe has no manager, so the inner join loses her. In the anti-join, <code>o.status = 'pending'</code> in WHERE can never be true together with <code>o.id IS NULL</code>, so the query returns nothing: the status test must be part of the join. Customers without paid orders get SUM = None instead of 0.","Use <code>LEFT JOIN employees m</code>; move the status check into the ON clause (<code>ON o.customer_id = c.id AND o.status = 'pending'</code>) and keep only <code>WHERE o.id IS NULL</code>; select <code>COALESCE(SUM(o.amount), 0)</code>."],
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

PX("sq5",{hz:[
"A JOIN combines rows from two tables when the join condition holds, usually a foreign key equal to a primary key: here <code>orders.customer_id = customers.id</code>. Table aliases (<code>orders o</code>) keep column names short and unambiguous.",
"Join orders to customers on that condition; every order has a customer, so an inner join is right. Select the order id, the customer's name and the amount.",
"Give orders and customers short aliases, join them where the customer's id equals the order's customer_id, select the order id, customer name and amount, and sort by order id."]});
PX("sq6",{hz:[
"A LEFT JOIN keeps every row of the left table and fills the right side with NULL when there is no match. That gives the anti-join: rows with no partner have a NULL right-side id.",
"Left-join customers to their orders and keep only the rows where the order id is NULL: those customers never ordered.",
"Start from customers and LEFT JOIN orders on the customer id. Customers with no orders get NULLs in the order columns, so keep rows where the order id IS NULL, select the name and sort."]});
PX("sq7",{hz:[
"A self join uses the same table twice under two aliases, so a row can be compared with a related row of the same table, here an employee with their manager.",
"Alias employees as e (the employee) and m (the manager), join on <code>m.id = e.manager_id</code>, and compare the two salaries. People with no manager have no partner, so the inner join drops them, which is fine here.",
"Join employees to itself: one copy as the employee, a second copy as the manager, matched on manager id = manager's id. Keep rows where the employee's salary is greater than the manager's, select the employee's name and sort."]});
PX("sq8",{hz:[
"To include customers with zero orders you need a LEFT JOIN. <code>COUNT(o.id)</code> counts only non-NULL values, so it gives 0 for a customer whose only row has NULLs, while <code>COUNT(*)</code> would give 1.",
"Left-join customers to orders, group by customer, and count the order ids. Group by the id as well as the name, in case two customers share a name. Sort by the count descending, then name.",
"LEFT JOIN customers to their orders so customers without orders stay. Group by the customer, count the order ids (not *, which would count the NULL row as 1), then sort by that count descending and name."]});
PX("ldb16",{hz:[
"\"Best row per group\" is solved with <code>ROW_NUMBER() OVER (PARTITION BY group ORDER BY …)</code> and keeping row 1. To keep customers who have no such row, LEFT JOIN from customers, putting <code>rn = 1</code> in the ON clause.",
"In a CTE, rank each customer's paid orders by amount descending, then created, then id. Left-join customers to that CTE on the customer id and rn = 1, so customers without paid orders get NULLs.",
"Step 1: in a CTE, number each customer's paid orders with ROW_NUMBER, biggest amount first (earlier date, then id, breaking ties). Step 2: LEFT JOIN customers to that CTE on the customer id, putting the condition rn = 1 inside the ON clause so customers with no paid orders keep a row of NULLs. Step 3: sort by customer id."]});
PX("bdb-joins-1",{hz:[
"An inner join pairs each order with its customer through <code>orders.customer_id = customers.id</code>; WHERE then filters the joined rows.",
"Join orders to customers, keep only orders with status 'paid', and select the order id, the name and the amount.",
"Inner join orders to customers on the customer id, keep only paid orders in WHERE, select order id, name and amount, and sort by order id."]});
PX("bdb-joins-2",{hz:[
"An anti-join with a condition: in a LEFT JOIN, a condition on the right table placed in ON only limits which rows can match, while in WHERE it would remove the unmatched rows.",
"Left-join customers to their <b>paid</b> orders (status in the ON clause). Customers left with a NULL order id have no paid order at all.",
"LEFT JOIN customers to orders with both conditions in ON: same customer AND status paid. Then keep rows where the order id IS NULL. (Putting the status test in WHERE instead would remove the NULL rows you want.)"]});
PX("bdb-joins-3",{hz:[
"A self join pairs rows of the same table. To list each unordered pair once, require <code>a.id &lt; b.id</code>, which also stops a row pairing with itself. NULL = NULL isn't true, so missing cities never match.",
"Join customers a and b on the same city with a.id smaller than b.id, then sort by both names.",
"Join customers to itself on equal city. Require the first copy's id to be smaller than the second's, which removes self-pairs and keeps each pair once. Select both names and sort by the first, then the second. NULL cities never match, so Eve drops out by herself."]});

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
hz:["WHERE filters single rows before grouping; GROUP BY makes one group per value; HAVING filters whole groups using aggregates. COUNT(*) counts rows, and COUNT(DISTINCT col) counts different values.","The salary ≥ 100 test is about each employee, so it goes in WHERE; then group by department. The average-above-120 test is about the group, so it goes in HAVING. For buyers per day, count distinct customer ids, so repeat customers count once.","Blanks: <code>COUNT</code>, <code>WHERE</code>, <code>dept</code>, <code>HAVING</code>, <code>DISTINCT</code>."],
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

PX("sq9",{hz:[
"GROUP BY makes one output row per value of a column, and an aggregate such as SUM combines each group's rows. WHERE filters rows before grouping.",
"Keep only paid orders, group them by customer, sum each group's amounts, and sort by that sum descending (ORDER BY can use the alias).",
"Keep paid orders with WHERE, group by customer, sum the amounts under an alias, and sort by that total, highest first."]});
PX("sq10",{hz:[
"HAVING filters groups after aggregation, the way WHERE filters rows before it. COUNT(*) counts the rows in each group.",
"Filter to paid orders, group by customer, and keep groups with at least two rows.",
"Keep paid orders with WHERE, group by customer, keep groups whose row count is at least 2 with HAVING, and sort by customer id."]});
PX("sq11",{hz:[
"Several aggregates can be computed in one pass over each group: COUNT, MIN, MAX and AVG. ROUND(x, 1) rounds to one decimal.",
"Group the products by category and select the category with each of the four aggregates of price.",
"Group products by category. For each group select the category, the row count, the minimum and maximum price, and the average price rounded to 1 decimal. Sort by category."]});
PX("ldb12",{hz:[
"A condition on an aggregate (a group's total) must go in HAVING, because WHERE runs before the groups exist.",
"Group all orders by status, count and sum each group, keep groups whose sum is at least 100, and sort by the total descending, then status.",
"Group all orders by status (no WHERE). Select the status, the row count and the summed amount under an alias. Keep groups whose sum is at least 100 with HAVING, and sort by the total descending, then status."]});
PX("ldb17",{hz:[
"To keep groups with no matching facts, start from the table listing every member (customers) and LEFT JOIN the facts, filtering the facts in ON. A join can repeat a customer once per order, so count customers with <code>COUNT(DISTINCT c.id)</code>. SUM over nothing is NULL, so wrap it in COALESCE.",
"Left-join customers to their paid orders. Group by the city with NULL replaced by 'unknown' (group by the same COALESCE expression). Per group: distinct customers, and the paid total or 0.",
"LEFT JOIN customers to orders with the paid condition inside ON, so customers with no paid orders still count. Group by the city with COALESCE turning NULL into 'unknown'. Count distinct customer ids (a customer with several orders appears on several rows), sum the amounts with COALESCE to 0, and sort by revenue descending, then city."]});
PX("bdb-groupby-1",{hz:[
"GROUP BY a column plus COUNT(*) gives the number of rows for each value.",
"Group orders by status and count each group, sorted by status.",
"Group orders by status, select the status and the row count, and sort by status."]});
PX("bdb-groupby-2",{hz:[
"One GROUP BY can compute several aggregates. COUNT(DISTINCT col) counts different values, so a customer who ordered twice that day counts once.",
"Filter to paid orders, group by the date, and select the sum of amounts and the number of distinct customers.",
"Keep paid orders, group by the created date, and for each day select the date, the summed amount and the number of distinct customer ids. Sort by date."]});
PX("bdb-groupby-3",{hz:[
"A share of the total needs the grand total next to each group's total: a scalar subquery <code>(SELECT SUM(…) …)</code> returns one value usable in every row. Multiply by 100.0 so the division isn't integer division.",
"Group paid orders by customer for each total, divide by the subquery's total of all paid orders, multiply by 100.0 and round to 1 decimal. Sort by total descending, then customer id.",
"Keep paid orders and group by customer. Select the customer's sum, and the share: 100.0 times that sum divided by a scalar subquery that sums all paid orders (use 100.0 so the division isn't integer division), rounded to 1 decimal. Sort by total descending, then customer id."]});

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
hz:["PARTITION BY restarts a window function for each group. ORDER BY inside OVER makes an aggregate cumulative (rows up to the current one); an empty OVER () means the whole result. LAG reads the previous row, LEAD the next.","The rank is computed across all employees instead of per department. <code>SUM(rev) OVER ()</code> gives the grand total on every row, not a running total. LEAD subtracts tomorrow's temperature instead of yesterday's.","Fix 1: add a PARTITION BY on the department to the RANK window. Fix 2: give the SUM window an ORDER BY on the day. Fix 3: switch LEAD to LAG, keeping the day ordering."],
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

PX("sq12",{hz:[
"A window function adds a value to each row without collapsing rows. <code>RANK() OVER (PARTITION BY g ORDER BY x DESC)</code> ranks rows within each group g; tied rows share a rank and the next rank is skipped.",
"Partition by category and order by price descending inside the window, then sort the whole output by category, rank and name.",
"Select category, name and price from products. Add a RANK column whose window is partitioned by category and ordered by price, highest first, and give it an alias. Finally sort by category, then that alias, then name."]});
PX("sq13",{hz:[
"<code>SUM(x) OVER (ORDER BY day)</code> is a running total: each row sums everything up to and including itself. To get one row per day first, aggregate in a CTE.",
"A CTE groups paid orders by day with their revenue. The outer query adds the running sum of revenue ordered by day.",
"Step 1: a CTE that keeps only paid orders and groups them by their date, summing the amounts. Step 2: select from the CTE the day, its revenue and a window SUM of revenue ordered by day. Step 3: sort by day."]});
PX("sq14",{hz:[
"\"Top 1 per group\" is ROW_NUMBER over a partition, keeping row 1. Window functions can't be filtered in the same WHERE, so wrap the query in a subquery or CTE.",
"Number each department's employees by salary descending, with id as the tie-breaker so the smaller id wins. Keep rn = 1 in the outer query.",
"Inner query: every employee plus a ROW_NUMBER partitioned by department, ordered by salary (highest first) and then id. Outer query: keep the rows numbered 1 and sort by department."]});
PX("ldb1",{hz:[
"<code>ROW_NUMBER() OVER (PARTITION BY a ORDER BY b)</code> numbers rows 1, 2, 3… separately for each value of a, in the order of b.",
"Partition by customer and order by the date, with the order id as tie-breaker. Sort the output by customer, then the number.",
"Select the customer id and order id, plus a ROW_NUMBER whose window is partitioned by customer and ordered by date, then order id. Give it an alias and sort by customer, then that alias."]});
PX("ldb18",{hz:[
"A frame clause limits a window to nearby rows: <code>ROWS BETWEEN 2 PRECEDING AND CURRENT ROW</code> means this row and the two before it, by row position (not by calendar). AVG over that frame is a moving average.",
"Aggregate paid orders into one row per day in a CTE. Then average revenue over the 3-row frame ordered by day, and round to 2 decimals. The first rows simply have shorter frames.",
"Step 1: a CTE of paid orders grouped by date with their summed revenue. Step 2: for each day, a window AVG of revenue ordered by day with a frame of the 2 preceding rows and the current row. Step 3: round it to 2 decimals and sort by day."]});
PX("bdb-window-1",{hz:[
"DENSE_RANK gives tied rows the same rank and doesn't skip numbers afterwards (300, 200, 200, 100 → 1, 2, 2, 3).",
"Rank all employees by salary descending in one window (no partition), then sort by the rank and name.",
"Select name and salary, plus a DENSE_RANK whose window is ordered by salary, highest first (no PARTITION BY, since everyone is ranked together). Alias it and sort by that alias, then name."]});
PX("bdb-window-2",{hz:[
"An aggregate with <code>OVER (PARTITION BY g)</code> computes the group's value and repeats it on every row of the group, so you can compare each row with its group.",
"Subtract the department's average salary (a window average partitioned by dept) from each salary and round to 1 decimal.",
"For each employee, take the salary minus a window AVG of salary partitioned by department, and round that to 1 decimal. Return name, dept and the difference, sorted by dept and then name."]});
PX("bdb-window-3",{hz:[
"<code>LAG(col) OVER (ORDER BY …)</code> returns the previous row's value (NULL for the first row), which makes row-to-row differences easy.",
"Order the weather by day inside the window and subtract the previous temperature from the current one.",
"For each weather row, subtract LAG of the temperature (with the window ordered by day) from the current temperature. Return day, temp and that difference, sorted by day. The first day automatically gets NULL."]});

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
hz:["EXISTS (subquery) is true when the subquery returns at least one row. A recursive CTE needs WITH RECURSIVE and joins its anchor and its step with UNION ALL. A LEFT JOIN keeps every row of the left table.","\"No paid orders\" is NOT EXISTS with a correlated subquery. The calendar is a recursive CTE that adds one day per round, LEFT JOINed to the daily revenue so quiet days stay (as NULL, turned into 0 by COALESCE). The team walk adds employees whose manager is already in team.","Blanks in order: the existence keyword; the keyword that allows a CTE to refer to itself; the word after UNION that keeps every row; the join type that keeps all days; and the id column of the team alias."],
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

PX("sq15",{hz:[
"A scalar subquery returns a single value that you can compare against, such as <code>(SELECT MAX(salary) FROM employees)</code>. MAX over zero rows returns NULL, which is what this problem wants when there's no second salary.",
"The second highest distinct salary is the largest salary that is strictly smaller than the highest one. Duplicates of the top salary are automatically skipped by the strict comparison.",
"Inner query: the maximum salary. Outer query: the maximum of the salaries that are smaller than that value. If nothing is smaller, the outer MAX naturally returns NULL in a single row."]});
PX("sq16",{hz:[
"A recursive CTE has an anchor query (the starting rows) and a recursive part, combined with UNION ALL, that joins the table to the CTE itself. Each round adds the rows linked to the previous round, until no new rows appear.",
"The anchor is the boss, the employee with no manager, at level 0. The recursive part finds employees whose manager_id is an id already in the CTE and gives them that row's level + 1.",
"Define the CTE with columns id, name and level. Anchor: employees whose manager is NULL with level 0. Step: join employees to the CTE on manager id = CTE id, selecting level + 1. Finally select name and level and sort by level, then name."]});
PX("sq17",{hz:[
"A CTE (WITH name AS (…)) can compute a per-group value, such as an average per customer, and then be joined back to the detail rows like any table. A correlated subquery is the other option.",
"Compute each customer's average order amount in a CTE, join it to orders on customer_id, and compare each order's amount to its own customer's average.",
"CTE: customer_id and AVG(amount), grouped by customer. Main query: orders joined to the CTE on customer_id, keeping rows whose amount is greater than the average. Select the order id and sort by it."]});
PX("ldb2",{hz:[
"<code>WITH name AS (SELECT …)</code> defines a named result you can then select from and join like a table. It lets you compute totals first and filter them in a second, readable step.",
"The CTE sums the paid orders per customer. The main query joins those totals to customers to get the names and keeps totals above 150.",
"CTE totals: paid orders grouped by customer_id, with the summed amount. Main query: totals joined to customers on the id, filtered on total greater than 150, selecting the name and sorting by it."]});
PX("bdb-cte-1",{hz:[
"A CTE can hold one row per group (here, each department's average salary), which you then join back to the individual rows to compare them.",
"Join every employee to their own department's average from the CTE, and keep those whose salary is higher than it.",
"CTE: department and average salary, grouped by department. Main query: employees joined to the CTE on dept, keeping salary greater than the average; select the name and sort by it."]});
PX("bdb-cte-2",{hz:[
"WITH RECURSIVE lets a CTE refer to itself: an anchor query gives the first rows, and a step joined with UNION ALL repeatedly adds rows linked to the rows found so far.",
"Anchor: the people whose manager is Yan (id 2). Step: people whose manager is someone already in the CTE. The recursion stops by itself once a round finds no new reports.",
"Keep q1. q2: a recursive CTE with id and name, anchored on manager_id = 2, stepping by joining employees on manager id = CTE id. Select the names and sort them."]});
PX("bdb-cte-3",{hz:[
"A recursive CTE can walk <i>up</i> a tree as well as down, carrying values along. Text is joined with <code>||</code>, so a path can grow by one name each round.",
"Start one walk per employee with their name as the chain and their manager id as the next step. Each round looks up that manager, appends ' > ' and the manager's name, and moves to the manager's manager. A walk is complete when the next manager is NULL.",
"Anchor: every employee, keeping the starting name, the manager id and the chain (just the name). Step: join to employees on id = the stored manager id, keep the start, take that employee's manager id and append ' > ' plus their name. Finally keep rows whose manager id is NULL, select start and chain, and sort by start."]});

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
    return sorted((r[3], r[2], r[4]) for r in _db(ddl).execute("PRAGMA foreign_key_list(%s)" % table))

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
hz:["In a one-to-many relationship the foreign key goes on the \"many\" side. A many-to-many relationship uses a junction table with a foreign key to each side and usually a composite primary key over the pair.","Customer → orders is one-to-many, so the reference belongs on orders, not customers. order_items is the junction between orders and products, so its two columns must point at those two tables, and the pair should be its primary key.","Fix 1: drop order_id from customers and add customer_id (NOT NULL, referencing customers) to orders, between id and created. Fix 2: make product_id reference products. Fix 3: add a PRIMARY KEY over (order_id, product_id) to order_items."],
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

PX("sq18",{hz:[
"A many-to-many relationship is stored in a junction table (here enrollments). A LEFT JOIN keeps rows with no match, and COUNT(column) ignores NULLs, so unmatched rows count 0.",
"Start from students so nobody is lost, LEFT JOIN their enrollments, group per student, and count the course ids from the joined side.",
"From students LEFT JOIN enrollments on the student id, group by the student's id and name, select the name and the count of course ids under an alias, and sort by that count descending, then name."]});
PX("sq19",{hz:[
"\"Takes every course\" is relational division. A simple way: for each student, count the distinct courses they take, and compare that with the total number of courses from a scalar subquery.",
"Join students to enrollments, group per student, and keep the groups whose distinct course count equals the number of rows in courses.",
"Join students and enrollments, group by the student, use HAVING to compare COUNT(DISTINCT course id) with a subquery counting all courses, select the name and sort."]});
PX("ldb3",{hz:[
"Students and courses are linked through the junction table enrollments. LEFT JOIN keeps every student, and COUNT(e.course_id) counts only real matches (0 for none).",
"Go from students to enrollments with a LEFT JOIN, group per student and count the matched course ids. You don't need the courses table, because only the number is asked for.",
"From students LEFT JOIN enrollments on the student id; group by the student's id and name; select the name and the count of course ids; sort by name."]});
PX("bdb-er-1",{hz:[
"Each entity becomes a table. In a one-to-many relationship the foreign key goes on the \"many\" side, written as <code>col INTEGER NOT NULL REFERENCES other(id)</code>.",
"One author writes many books, so books carries author_id pointing at authors. Both tables get an INTEGER PRIMARY KEY id, and the text columns get NOT NULL.",
"Return two CREATE TABLE statements in one string: authors with id and name, then books with id, title and author_id referencing authors(id), using the column types and constraints from the statement, in that column order."]});
PX("bdb-er-2",{hz:[
"A many-to-many relationship (books and members) needs a junction table with a foreign key to each side. Facts about the link itself, such as dates, live on the junction row. A composite primary key decides which rows count as duplicates.",
"loans links books and members. Because a member can borrow the same book again later, the pair alone can't be the key; adding loaned_on makes each loan unique.",
"Keep schema(). schema2 returns schema() plus a members table (id, name) and a loans table: book_id and member_id as NOT NULL references, three TEXT date columns, and a primary key over book id, member id and loan date."]});
PX("bdb-er-3",{hz:[
"Joins follow the foreign keys you modelled: loans → members via member_id and loans → books via book_id. A missing value is tested with IS NULL, and ISO date strings compare correctly as text.",
"Start from loans, join members and books to get the name and title, and keep loans that are not returned and whose due date is before 2024-06-01.",
"From loans join members on the member id and books on the book id; filter returned_on IS NULL and due before '2024-06-01'; select member name, book title and due; sort by due, then name."]});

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
hz:["1NF means one atomic value per cell, cleanly trimmed. A dependency a → b is checked by remembering, for each value of column a, the b value first seen with it. A lossless split on a → b keeps column a in both tables, because it's the join key.","atomic leaves a leading space on every item after the first. fd_holds keys its dictionary by column b, so it actually tests b → a, the reverse direction. split removes column a from t2 as well as b, so nothing links the two tables any more.","Fix 1: strip each item before appending it. Fix 2: key the dictionary by the row's column a value and compare the stored value with column b. Fix 3: when building t2, skip only index b."],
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

PX("sq20",{hz:[
"A functional dependency A → B holds in the data when no two rows agree on all A columns but disagree on B. A dictionary from the A values (as a tuple) to the B value seen first lets you check this in one pass.",
"Build each row's key from the lhs columns. If the key was seen before with a different rhs value, the dependency is broken. An empty table trivially satisfies it.",
"Keep a dict. For each row, make a tuple of its lhs values; if that tuple is in the dict with a different rhs value, return False; otherwise remember the rhs value for it. After the loop, return True."]});
PX("sq21",{hz:[
"Normalising means each fact is stored once: customer → city goes in a customers table, order → customer in an orders table, and the order lines in their own table. Sets remove the duplicate copies.",
"Read each flat row once and add its pieces to three sets: (customer, city), (order_id, customer) and (order_id, product, price). Sort each set at the end.",
"Create three empty sets. Unpack each row into its five fields and add the three tuples. Return the three sets as sorted lists, in the order customers, orders, lines."]});
PX("ldb19",{hz:[
"The closure of a set of attributes X is everything X determines through repeated use of the FDs. X is a superkey if its closure is all the attributes. BCNF requires every non-trivial FD (rhs not inside lhs) to have a superkey on the left.",
"Write a closure helper that keeps applying FDs whose lhs is already covered until nothing new is added. Then report each FD that is non-trivial and whose lhs closure isn't the full attribute set.",
"closure(x): start with the set of x's letters; loop, and for every FD with lhs inside the set and rhs not yet inside, add the rhs and note a change; stop when a full pass changes nothing. Then go through the FDs in order and keep those where rhs isn't a subset of lhs and closure(lhs) differs from the set of all attributes."]});
PX("bdb-normalization-1",{hz:[
"lhs → rhs holds when rows with equal lhs values always have equal rhs values. With several columns on each side, compare tuples.",
"Map each row's lhs tuple to its rhs tuple. If a later row has the same lhs tuple but a different rhs tuple, the dependency fails.",
"For each row, build the lhs tuple and the rhs tuple. Use setdefault to store the rhs tuple the first time; if the stored value differs from the current one, return False. Return True at the end."]});
PX("bdb-normalization-2",{hz:[
"Splitting on a dependency lhs → rhs moves (lhs, rhs) into its own table and removes rhs from the original, keeping lhs there as the link. Converting rows to tuples in a set removes duplicates.",
"t1's columns are lhs followed by rhs. t2's columns are every original column except the rhs ones, in their original order (lhs stays, so the tables can be joined).",
"Keep part 1. Take the column order from the first row. Build the two column lists, project every row onto each list as a tuple, put them in sets, and return both as sorted lists."]});
PX("bdb-normalization-3",{hz:[
"A decomposition is lossless if joining the parts back on the shared columns (lhs) gives exactly the original set of rows, with nothing missing and nothing extra.",
"Decompose, then pair every t2 row with every t1 row that has the same lhs values. Merge each matching pair into a full row in the original column order, and compare the set you get with the original set of rows.",
"Keep parts 1 and 2. Recompute the two column lists, call decompose, and turn each tuple back into a dict with zip. For every matching pair (equal on all lhs columns), merge the dicts and add the full tuple to a set. Return whether that set equals the set of original row tuples."]});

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
hz:["One B-tree level reaches f keys, two reach f², and so on; you stop as soon as the capacity is at least n. A composite index is sorted by its first column, then the second, so only a leading run of filtered columns can be used. Put equality columns first, then the sort or range column.","reads keeps going when the capacity equals n exactly, so it counts one level too many. prefix_len counts every filtered column wherever it sits, ignoring the leftmost-prefix rule. The index starts with created, so the equality filter on customer_id can't be searched.","Fix 1: loop only while the capacity is strictly less than n. Fix 2: walk the index columns in order, count while each one is in eq_cols, and stop at the first that isn't. Fix 3: put customer_id first and created second in the index."],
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

PX("sq23",{hz:[
"An index helps a WHERE clause when its leading columns are the ones the query filters with =. SQLite's EXPLAIN QUERY PLAN shows SEARCH … USING INDEX when one is used, and SCAN when it reads the whole table.",
"The query filters on customer_id and status with equality, so an index whose columns are those two (customer_id first is a good choice, as it's the more selective) lets SQLite search instead of scan.",
"Return a single CREATE INDEX statement on the orders table that lists customer_id and then status. Give it any unique name."]});
PX("sq24",{hz:[
"One B-tree level reaches f pages, two levels reach f × f, and h levels reach f<sup>h</sup>. You need the smallest h whose capacity is at least n. Integer multiplication avoids the rounding errors of logarithms.",
"Start with one level, whose capacity is f. While the capacity is still below n, multiply it by f and add a level.",
"Set h to 1 and the capacity to f. Loop while the capacity is less than n: multiply it by f and increase h. Return h. (n = 1 or n ≤ f gives 1.)"]});
PX("ldb13",{hz:[
"A composite index serves a query when its leading columns are the query's equality columns (in any order among themselves), and the next column is the range column or, if there's no range, the ORDER BY column. Python's <code>max</code> with a tuple key handles the tie-breaks.",
"Write serves(index, query): check that the first len(eq) index columns form exactly the set eq, then check the next column against the range column, or the order column if there's no range. Then score each candidate by how many queries it serves.",
"serves: if the index is shorter than eq or its first k columns differ from eq as a set, return False; pick the next needed column (range, else order); if none, return True; otherwise require the index to have a column at position k equal to it. Choose the candidate index i maximising (number served, −its length, −i) and return it."]});
PX("bdb-indexes-1",{hz:[
"An index is just a sorted list of (value, row position) pairs. Python sorts tuples by their first item, then the second, which is exactly value then position.",
"Pair each row's value in col with its position using enumerate, and sort the pairs.",
"Return sorted((row[col], i) for each position i and row in enumerate(rows))."]});
PX("bdb-indexes-2",{hz:[
"Binary search (<code>bisect</code>) finds positions in a sorted list in O(log n). On a list of (value, position) pairs, search with tuples: (lo, −1) sorts before every entry equal to lo, and (hi, infinity) sorts after every entry equal to hi.",
"Find where the range starts with bisect_left and where it ends with bisect_right, then return the positions of the entries in that slice, in index order.",
"Keep part 1. start = bisect_left(index, (lo, -1)); end = bisect_right(index, (hi, float('inf'))); return the second item of each entry in index[start:end]."]});
PX("bdb-indexes-3",{hz:[
"A composite index is sorted by the tuple of its columns, so all keys that start with a given prefix sit next to each other. Binary search finds the first one; a one-item tuple <code>(prefix,)</code> sorts before every entry whose key starts with that prefix.",
"Build the index as sorted (key tuple, position) pairs. bisect_left to the first candidate, then walk forward while the key's first len(prefix) values equal the prefix, collecting positions.",
"Keep parts 1 and 2. Build idx from tuple(row[c] for c in cols) and the position, sorted. i = bisect_left(idx, (tuple(prefix),)). While i is in range and idx[i]'s key starts with the prefix, append its position and move on. Return the list."]});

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
hz:["One query can fetch many rows by id with <code>WHERE id IN (?, ?, …)</code>. Keyset pagination filters on the key being greater than the last one seen and caps the page with LIMIT. In EXPLAIN QUERY PLAN, a full read of a table appears as a line starting with SCAN, an index lookup as SEARCH.","names_for builds one placeholder per distinct author and needs the membership operator. page_after wants ids strictly after last_id, ordered, and at most size of them. scans looks for plan lines that begin with the scan keyword.","Blanks in order: the list-membership keyword; the strictly-greater comparison; the keyword that limits the number of rows; the plan word for a full table scan (in capitals)."],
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

PX("sq25",{hz:[
"A composite index is sorted by its columns left to right. Equality filters can use columns from the left while they keep matching; a range filter can use one more column, and nothing after it.",
"Walk the index columns in order. Count each one that has an equality filter. At the first column without one, count it too if it's the range column, and then stop.",
"Set n = 0. For each index column: if it's in eq_cols, add 1 and continue; otherwise add 1 if it equals range_col, then break. Return n."]});
PX("zd8",{hz:[
"<code>EXPLAIN QUERY PLAN &lt;query&gt;</code> returns rows whose last column is a text detail like \"SEARCH users USING INDEX idx_city (city=?)\" or \"SCAN users\". A schema string can hold several statements separated by semicolons.",
"Create an in-memory database, run each non-empty statement from the schema, fetch the plan rows for the query, and check whether any detail mentions an index or the integer primary key.",
"Split the schema on ';' and execute every statement that isn't blank. Prefix the query with EXPLAIN QUERY PLAN and fetch all rows. If any row's last field contains one of the three marker phrases, return 'index'; otherwise return 'scan'."]});
PX("ldb4",{hz:[
"Each plan line starts with what the step does: SCAN (read the whole table), SEARCH (use an index or the key) or USE TEMP B-TREE (an extra sort or grouping structure). The table name is the second word of a SCAN line.",
"Collect the second word of every line that starts with \"SCAN \", sort them, and separately check whether any line mentions TEMP B-TREE.",
"scanned = the sorted list of line.split()[1] for lines starting with 'SCAN '. sorts = whether any line contains 'TEMP B-TREE'. Return the pair."]});
PX("ldb20",{hz:[
"Keyset pagination remembers the sort key of the last row shown and asks for rows strictly after it, instead of counting rows to skip. With a mixed order (amount descending, id ascending), the sort key (−amount, id) turns it into one ascending tuple comparison.",
"Sort all rows by (−amount, id). If there's a cursor, convert it to the same key and keep only rows whose key is greater. Take the first size rows as the page; the next cursor is the last page row's (amount, id), but only if rows remain after the page.",
"Define key(r) = (−r[1], r[0]) and sort by it. With a cursor, keep the rows with key greater than (−cursor amount, cursor id). Split into page = the first size rows and rest. Return the page ids and, if both the page and rest are non-empty, (amount, id) of the last page row, else None."]});
PX("bdb-explain-1",{hz:[
"An index on the filtered column lets SQLite SEARCH (jump to the matching rows) instead of SCAN (read every row). It's created with <code>CREATE INDEX name ON table(column)</code>.",
"The query filters orders by customer_id with equality, so an index whose first column is customer_id is what it needs.",
"Return a CREATE INDEX statement with a unique name on orders, over customer_id."]});
PX("bdb-explain-2",{hz:[
"A composite index is sorted by its first column, then the second. If the first column is the equality filter and the second is the ORDER BY column, the matching rows come out of the index already sorted, so no temporary B-tree is needed.",
"The query filters on status = 'paid' and sorts by created. Put status first (equality) and created second (sort) in a single index.",
"Keep index1. index2 returns one CREATE INDEX statement on orders over status, then created."]});
PX("bdb-explain-3",{hz:[
"Wrapping an indexed column in a function (strftime, lower, …) hides it from the index. An equivalent range on the bare column, like <code>col &gt;= start AND col &lt; end</code>, can be searched. ISO date strings sort correctly as text.",
"\"Created in January 2024\" is the same as created being at least '2024-01-01' and before '2024-02-01'. Keep the same SELECT list and ORDER BY so the result is identical.",
"Keep parts 1 and 2. rewrite returns: select id from orders where created is ≥ the first day of January 2024 and < the first day of February 2024, ordered by id."]});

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
hz:["A failed transaction must be undone with ROLLBACK, or its earlier statements stay (and the transaction stays open). An UPDATE that matches no row isn't an error: check <code>cursor.rowcount</code>. After a crash, only transactions with a commit record in the log are redone.","When the stock would go negative, the IntegrityError is caught but the sale insert is never undone. An unknown item updates 0 rows and the transaction commits a sale for something that doesn't exist. recover applies every set, including those from transactions that never committed.","Fix 1: run ROLLBACK in the except branch before returning False. Fix 2: keep the UPDATE's rowcount and, if it isn't 1, roll back and return False instead of committing. Fix 3: first collect the ids of committed transactions, then apply only sets whose transaction is in that set."],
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

PX("sq26",{hz:[
"A transaction makes several statements all-or-nothing. In Python's sqlite3, <code>with con:</code> commits when the block finishes and rolls back if an exception escapes it. <code>cursor.rowcount</code> tells you how many rows an UPDATE changed.",
"Subtract from the source only if it has enough (put <code>balance &gt;= amount</code> in the WHERE), then add to the destination. If either UPDATE changes no row, raise an exception inside the with block so everything is rolled back.",
"Inside try and a with con block: run the guarded debit and raise if its rowcount isn't 1; run the credit and raise if its rowcount isn't 1. After the block, return True. Catch your exception outside the block and return False."]});
PX("zd9",{hz:[
"A write-ahead log lists changes in order. After a crash, a transaction's changes count only if its commit record made it into the log; aborted and unfinished transactions are discarded.",
"First find the set of committed transaction ids. Then replay the log in order on a copy of the start state, applying only the sets that belong to committed transactions.",
"committed = the tx of every commit record. state = a copy of start. For each record that is a set and whose tx is committed, assign its value to its key. Return state."]});
PX("ldb5",{hz:[
"Atomic means all or nothing: either both balances change or neither does. Copying the dict first means the input is never touched, and an early return leaves no half-done change.",
"Copy the accounts, check every reason the transfer can't happen before changing anything, then do both changes on the copy.",
"Make a copy. If src or dst is missing, the amount isn't positive, or src has less than the amount, return the copy unchanged. Otherwise subtract from src, add to dst, and return the copy."]});
PX("ldb21",{hz:[
"Recovery has two passes. Redo repeats history: apply every logged change in order, committed or not. Undo then reverses the changes of \"loser\" transactions (begun but never committed), walking the log backwards and restoring old values.",
"Forward pass: track which transactions began and which committed, and apply every set's new value. Losers are begun minus committed. Backward pass: for each set by a loser, restore its old value, or delete the key if old is None.",
"Copy disk. Loop forward over the log: record begins and commits, and for sets assign the new value. Compute the losers. Loop over the reversed log: for sets by losers, pop the key when old is None, else put old back. Return the copy."]});
PX("bdb-acid-1",{hz:[
"<code>sqlite3.connect(\":memory:\", isolation_level=None)</code> turns off Python's automatic transactions, so you control BEGIN and COMMIT. Constraints such as PRIMARY KEY, NOT NULL and CHECK make the database reject bad data.",
"Create the acct table with the name as primary key and a CHECK that the balance isn't negative, then insert every (name, balance) pair from the dict.",
"Connect with isolation_level=None, execute the CREATE TABLE with the constraints from the statement, executemany an INSERT over the dict's items, and return the connection."]});
PX("bdb-acid-2",{hz:[
"BEGIN starts a transaction, COMMIT keeps it and ROLLBACK undoes it. An UPDATE that matches no row changes 0 rows without an error, and a CHECK violation raises sqlite3.IntegrityError.",
"Begin, debit src and credit dst, keeping both rowcounts. If either isn't 1, roll back and return False. If the CHECK fails, catch the error, roll back and return False. Otherwise commit.",
"Keep part 1. transfer: execute BEGIN; in try, run both UPDATEs and store their rowcounts; on a bad count ROLLBACK and return False; else COMMIT and return True. In the except for IntegrityError, ROLLBACK and return False."]});
PX("bdb-acid-3",{hz:[
"One transaction can hold many statements; a single ROLLBACK undoes all of them. That's how a batch becomes all or nothing.",
"Open one transaction before the loop. Run every transfer's two UPDATEs inside it; on the first failure (bad rowcount or IntegrityError) roll back everything and return False. Commit only after the loop.",
"Keep parts 1 and 2. batch: BEGIN; in try, loop over the transfers running both UPDATEs and checking both rowcounts (ROLLBACK and return False if one isn't 1); after the loop COMMIT and return True. On IntegrityError, ROLLBACK and return False."]});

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
hz:["An atomic update computes the new value from the column itself inside the UPDATE. Optimistic concurrency adds <code>AND version = the version I read</code> to the WHERE and checks how many rows changed. Snapshot isolation means each transaction decides from the data as it was when it started, not from other transactions' newer writes.","like_atomic sets likes from likes. try_write passes the version it read and returns whether exactly one row was updated; the second writer finds the version already bumped and updates nothing. leave_serial checks the live set, so the rule holds; leave_snapshot checks the unchanged snapshot, which is how write skew happens.","Blanks in order: the column plus one; the version that was read; the cursor attribute that reports changed rows; the minimum number on call; the name of the set taken at the start."],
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

PX("sq27",{hz:[
"Two operations conflict if they're from different transactions, touch the same item and at least one is a write. The precedence graph has an edge T1 → T2 when an operation of T1 conflicts with a later one of T2. A schedule is conflict-serializable exactly when this graph has no cycle.",
"Compare every operation with every later one to build the edges. Then run a depth-first search that marks nodes as \"in progress\" and \"done\": reaching an in-progress node again means a cycle.",
"For each index i and each later operation, add the edge t1 → t2 when they conflict (make sure every transaction appears in the graph). Write a DFS that sets state 1 on entry, returns True if it meets a state-1 neighbour or a recursive call finds a cycle, and sets state 2 on exit. Return True if no unvisited node leads to a cycle."]});
PX("zd10",{hz:[
"A lost update happens when transactions read a value into a local copy and later write copy + delta: a write based on a stale copy overwrites the other transaction's change.",
"run replays the steps: a read saves the counter's current value for that transaction; a write sets the counter to that saved value plus its delta. lost compares the start plus all deltas with what run returns.",
"run: counter = start, saved = {}; for each step, on a read store counter under its tx; on a write set counter to saved[tx] + delta. Return counter. lost: (start + the sum of every write's delta) minus run(schedule, start)."]});
PX("ldb6",{hz:[
"A dirty read reads an item whose latest write came from another transaction that hasn't finished (committed or aborted) yet. Track, per item, which transaction wrote it last, and which transactions have finished.",
"Walk the schedule once. Writes update the item's last writer; commits and aborts add the transaction to the finished set; a read is dirty if the item's last writer exists, is a different transaction, and isn't finished.",
"Keep last_writer = {}, finished = set(), out = []. For each index and (tx, op, item): on 'w' set last_writer[item] = tx; on 'c' or 'a' add tx to finished; on 'r' look up the writer and append the index when it's set, differs from tx and isn't finished. Return out."]});
PX("bdb-isolation-1",{hz:[
"A naive read-modify-write keeps a local copy per transaction: the read copies the shared value, and the write stores copy + delta, ignoring any change made in between.",
"Keep the shared value and a dict of local copies. Replay the steps: a read saves the current value for that transaction; a write replaces the value with its saved copy plus the delta.",
"value = start, local = {}. For each step: if it's a read, local[tx] = value; otherwise value = local[tx] + delta. Return value."]});
PX("bdb-isolation-2",{hz:[
"Optimistic concurrency doesn't lock: each write checks that the row's version is still the one it read. If someone else wrote in between, the version has moved on and the write is rejected.",
"Track the value, a version counter and, per transaction, the (value, version) it read. On a write, compare its saved version with the current one: equal means apply and bump the version; different means record a failure.",
"Keep part 1. optimistic: value = start, version = 0, local = {}, failed = []. On a read store (value, version) for the tx. On a write, if the saved version equals version, set value to the saved value + delta and add 1 to version; else append the tx to failed. Return (value, sorted failed)."]});
PX("bdb-isolation-3",{hz:[
"Optimistic concurrency turns a lost update into a failed write, and the fix is to retry: read again (getting the new value and version) and write again.",
"Run optimistic once. For each failed transaction, in sorted order, build a fresh read step followed by its original write step (same delta), and run those through optimistic starting from the value reached.",
"Keep parts 1 and 2. Get (value, failed) from optimistic. Map each tx to its delta from the write steps. Build a retry list of (tx, 'read') and (tx, 'write', delta) for each failed tx, run optimistic on it from value, and return the new value."]});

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
hz:["In MVCC a write keeps the old version (marking when it was replaced) and appends a new one. A version is visible at ts if it was created at or before ts and not yet replaced at ts. A version may be removed only when every running snapshot is past its deletion.","write overwrites the current value in place, so older snapshots lose it. read keeps a version visible at the very moment it was replaced, so at ts = 5 the old 'a' wins instead of 'b'. vacuum removes every replaced version, even ones the oldest snapshot still reads.","Fix 1: set the current version's deleted_ts to ts instead of changing its value, then fall through to the append. Fix 2: make the deletion test strict (ts must be less than deleted_ts). Fix 3: keep a version if it's current or if it was deleted after oldest."],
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

PX("sq28",{hz:[
"Under MVCC each version has a lifetime from begin_ts (inclusive) to end_ts (exclusive, None meaning still current). A snapshot at ts sees the version whose lifetime contains ts.",
"Scan the versions and return the value of the one with begin_ts ≤ ts and either no end_ts or ts before it. If none matches (not created yet, or deleted), return None.",
"Loop over (value, begin, end); if begin ≤ ts and (end is None or ts < end), return value. After the loop return None."]});
PX("zd11",{hz:[
"A snapshot s sees a version created at or before s and not deleted at or before s. VACUUM can drop a version once no active snapshot (and no future one, which starts later) can see it: it was deleted at or before the oldest active snapshot.",
"visible filters the versions with that rule and returns sorted (row_id, created_tx) pairs. vacuum computes the horizon (the smallest active id, or infinity when nothing is active) and keeps the deleted versions at or below it.",
"visible: sorted (r, c) for each (r, c, d) with c ≤ s and (d is None or d > s). vacuum: horizon = min(active) if active else infinity; return, in input order, the versions with a deletion id that is not None and ≤ horizon."]});
PX("ldb7",{hz:[
"MVCC updates never overwrite: the current version (deleted is None) gets deleted = the updating transaction, and a new version is appended with created = that transaction. Copy dicts so the input isn't changed.",
"Build a new list: copy each version, setting deleted = tx on the row's current version and noting that you found it. If you found one, append the new version; otherwise return the plain copy.",
"out = [], found = False. For each version: if it's this row and current, append a copy with deleted set to tx and set found; else append a copy. If found, append {row, value, created: tx, deleted: None}. Return out."]});
PX("ldb22",{hz:[
"Snapshot isolation's first-committer-wins rule: a transaction aborts if another one committed after it started (and before it commits) and wrote an overlapping key. Only successful commits count against later transactions.",
"Process transactions in commit-time order, remembering (commit time, writes) of those that succeeded. A transaction aborts if any remembered commit is later than its start and shares a key with its writes.",
"Sort by commit time. done = [], out = []. For each (id, start, commit, writes): if any (c, w) in done has start < c and w overlaps writes, add id to out; else append (commit, writes) to done. Return sorted out."]});
PX("bdb-mvcc-1",{hz:[
"MVCC keeps every version: a write closes the current version (deleted_tx = the writer) and appends a new current one. The newest version is the last in the list.",
"Get or create the key's list. If its last version is current, set its deleted_tx to tx. Then append the new version.",
"versions = store.setdefault(key, []); if the list is non-empty and the last item's deleted_tx is None, set it to tx; append [value, tx, None]; return store."]});
PX("bdb-mvcc-2",{hz:[
"Here a snapshot is a set of committed transaction ids. A version is visible if its creator is in the snapshot and its deleter (if any) isn't. Checking from newest to oldest finds the right version first.",
"Walk the key's versions from the end; return the first value whose created_tx is in the snapshot and whose deleted_tx is None or outside the snapshot.",
"Keep part 1. For (value, created, deleted) in reversed(store.get(key, [])): if created is in snapshot and (deleted is None or deleted not in snapshot), return value. Return None."]});
PX("bdb-mvcc-3",{hz:[
"A version can be garbage-collected once every running transaction already sees its replacement: its deleted_tx is in the oldest running transaction's snapshot.",
"For each key, keep the versions that are current or whose deleter isn't in oldest, count how many were dropped, and store the filtered list back.",
"Keep parts 1 and 2. removed = 0; for each key and list: keep = versions with deleted None or deleted not in oldest; add the difference in length to removed; store keep. Return removed."]});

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
hz:["Sort keys are compared as strings, so numbers must be zero-padded (<code>str.zfill</code>) to sort correctly. The partition key groups the items a query reads together; the sort key orders them inside the partition. Hash partitioning maps a key's hash onto a node with the remainder operator.","keys pads the timestamp to 10 digits. put stores each post under its partition key, then its sort key. timeline reads one partition and sorts the sort keys in descending order to get the newest first. node_for reduces the hash to one of n nodes.","Blanks in order: the zero-padding string method; the partition-key variable; the boolean that makes sorted descending; the remainder operator."],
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

PX("sq31",{hz:[
"Document stores keep together what's read together: each customer document embeds its orders, so one read returns everything. Building a dict keyed by customer id lets you attach each order in one pass.",
"Create a document per customer with an empty orders list, then go through the orders sorted by id and append each one to its customer's list, skipping unknown customers. Return the documents sorted by customer id.",
"docs = {id: {'id', 'name', 'orders': []}} for each customer. For each (oid, cid, amount) in sorted orders, if cid is in docs, append {'id': oid, 'amount': amount}. Return [docs[k] for k in sorted(docs)]."]});
PX("zd12",{hz:[
"A partition lives on one node, so a very popular key overloads it (a hot partition). Bucketing appends a suffix like #0, #1, … so the same logical key spreads over several partitions; readers then have to query every bucket.",
"Count how many times each key has been written so far; with buckets > 1 the stored key is key#(count mod buckets). Hash the stored key with SHA-256, take it modulo the number of partitions, and add one to that partition's load.",
"seen = {}, load = [0] * partitions. For each key: n = seen.get(key, 0), then seen[key] = n + 1; build the stored key (with the bucket suffix only if buckets > 1); add 1 to load[int(sha256 hex, 16) % partitions]. Return load sorted descending. reads_needed returns buckets."]});
PX("ldb23",{hz:[
"A single-table query reads one partition (pk) and selects a range of sort keys, here those starting with a prefix, in ascending or descending order. Pagination continues strictly after the last key returned.",
"Collect the sort keys of matching items, sorted in the requested direction. If start_after is given, keep only keys beyond it in that direction. Take limit keys; return the last one as the next cursor only when more keys remain.",
"sks = sorted sort keys with this pk and the prefix (reverse when not forward). If start_after is set, keep keys greater than it (forward) or smaller (backward). page = the first limit. Return (page, page[-1] if more than limit keys remained, else None)."]});
PX("bdb-nosql-1",{hz:[
"Time bucketing keeps partitions bounded: integer division of the timestamp by the bucket size gives the bucket number, which becomes part of the partition key.",
"Combine the chat id and ts // bucket with a '#' between them.",
"Return the chat, then '#', then the integer quotient of ts by bucket, as one string."]});
PX("bdb-nosql-2",{hz:[
"Inside a wide-column partition, rows are kept in clustering order; for a chat that's newest first. A dict of lists modelled with setdefault plays the role of the table.",
"Append each (ts, text) to the list for its partition key from part 1, then sort every list in descending order.",
"Keep part 1. table = {}; for each message, setdefault(partition(chat, ts, bucket), []).append((ts, text)). Then sort each list with reverse=True. Return table."]});
PX("bdb-nosql-3",{hz:[
"With time-bucketed partitions, reading the latest messages means starting at the current bucket and walking backwards one bucket at a time until you have enough. Each step is one partition read.",
"Compute now's bucket number. While the bucket is ≥ 0 and you have fewer than n texts, add that partition's texts (already newest first), count the read and move to the previous bucket.",
"Keep parts 1 and 2. out = [], b = now // bucket, reads = 0. Loop while b ≥ 0 and len(out) < n: extend out with the texts of table.get(chat#b, []), add 1 to reads, subtract 1 from b. Return (out[:n], reads)."]});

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
hz:["SSTables are immutable, so a delete must be written as a new entry, a tombstone (None), that hides older values. Reads search from newest to oldest and stop at the first entry for the key. A flush writes the memtable exactly as it is, tombstones included.","get reverses the list, so it searches the oldest table first and returns stale values. delete removes the key from the memtable, so the old value in an SSTable becomes visible again. flush drops tombstones, so the delete is lost the moment the memtable reaches disk.","Fix 1: search the memtable and then the tables in the given order (no reversing). Fix 2: in delete, set the key's value to None instead of removing it. Fix 3: in flush, return every (key, value) pair, sorted, without filtering out None."],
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

PX("sq29",{hz:[
"An LSM read checks the memtable first, then each SSTable from newest to oldest, and the first place that has the key wins. A tombstone (None) means the key was deleted, so it hides older values.",
"Search the memtable and then the sstables list in order. As soon as one contains the key, return its value (which may be None). If none does, return None.",
"For each table in [memtable] + sstables: if key is in it, return table[key]. After the loop, return None."]});
PX("sq30",{hz:[
"Compaction merges SSTables, keeping only the newest value for each key; once everything is merged into one table, tombstones can be dropped because nothing older remains.",
"Apply the tables from oldest to newest into one dict, so newer values overwrite older ones. Then remove keys whose value is None and sort the rest.",
"merged = {}; for each table in reversed(sstables), merged.update(table). Return the sorted (key, value) pairs whose value isn't None."]});
PX("ldb8",{hz:[
"Flushing writes the memtable to disk as a sorted SSTable with one entry per key: its latest value. Deletes stay as tombstones (None) so they still hide older values on disk.",
"Replay the writes into a dict so later writes overwrite earlier ones (deletes included as None), then sort the items by key.",
"mem = {}; for each (key, value) set mem[key] = value. Return sorted(mem.items())."]});
PX("ldb24",{hz:[
"A Bloom filter sets k bit positions per added key; a probe is \"maybe present\" only if all its k positions are set. It never misses a real key, but other keys' bits can make it say maybe for absent ones (false positives). Double hashing derives the k positions from two hash values.",
"Write positions(key) from the given formulas for h1, h2 and h_i. Set the bits for every key. For each probe, answer whether all its bits are set, and count the probes answered True that aren't in keys.",
"positions: compute h1 and h2 as specified and return [(h1 + i * h2) % m for i in range(k)]. bits = [False] * m, set True for every position of every key. answers = [all bits at positions(q)] per probe. fp = count of probes with a True answer that aren't in keys. Return (answers, fp)."]});
PX("bdb-lsm-1",{hz:[
"Writes go to the memtable (a dict); a delete is stored as a tombstone, value None. When the memtable reaches its size limit it's flushed as an immutable sorted SSTable and emptied.",
"Store the key and value in mem. If mem now holds limit keys, append its sorted items to tables (newest last) and replace mem with an empty dict.",
"db['mem'][key] = value. If len(db['mem']) ≥ db['limit']: append sorted(db['mem'].items()) to db['tables'] and set db['mem'] = {}. Return db."]});
PX("bdb-lsm-2",{hz:[
"Reads go newest first: the memtable, then the SSTables from the newest to the oldest. The first place that has the key decides the answer, even if it's a tombstone.",
"Check mem first. Then walk the tables in reverse (here the newest is last), turning each sorted list into a dict to look the key up.",
"Keep part 1. If key is in db['mem'], return that value. For each table in reversed(db['tables']): d = dict(table); if key is in d return d[key]. Return None."]});
PX("bdb-lsm-3",{hz:[
"Compaction merges SSTables into one, keeping each key's newest value. Because the result is the only table left, tombstones have nothing older to hide and can be dropped.",
"Apply the tables oldest to newest into a dict (here the list is oldest first). Keep the non-None entries, sorted, as the single new table; store an empty list if nothing is left.",
"Keep parts 1 and 2. merged = {}; for each table in db['tables'], merged.update(dict(table)). live = sorted pairs with a value that isn't None. Set db['tables'] to [live] if live else []. Return len(live)."]});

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
hz:["UNIQUE forbids duplicate values (on one column, or on a combination with <code>UNIQUE (a, b)</code>). <code>REFERENCES table(col)</code> declares a foreign key; CHECK (condition) enforces a rule on each row. SQLite's IntegrityError message names the constraint that failed, such as \"UNIQUE constraint failed: …\".","Team names need a single-column unique rule. team_id is a foreign key to teams. The role rule is a condition on the row. \"Once per team\" means the pair (team, email) is unique. join tells duplicates apart from other failures by looking for the unique-constraint word in the error text.","Blanks in order: the keyword for a unique column; the foreign-key keyword; the keyword for a row condition; the second column of the composite unique pair; the word that appears in a uniqueness error (in capitals)."],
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

PX("sq22",{hz:[
"Column constraints: PRIMARY KEY identifies the row; NOT NULL makes a value required; UNIQUE forbids duplicates; CHECK (condition) enforces a rule; REFERENCES other(col) makes a foreign key.",
"Map each requirement to a constraint: id is the primary key, email is required and unique, age has a CHECK of at least 13, and team_id references teams(id).",
"Return a CREATE TABLE users statement with four columns, each with the constraints just listed, in the order id, email, age, team_id."]});
PX("zd13",{hz:[
"A candidate key is a set of columns whose combined values are unique for every row, with no smaller subset that also is. <code>itertools.combinations</code> lists the column sets of each size.",
"Try column sets from size 1 upwards. Skip any set that contains a key you already found (it wouldn't be minimal). A set is a key if the number of distinct value tuples equals the number of rows.",
"cols = sorted column names. For size from 1 to len(cols), for each combination: skip it if some found key is a subset of it; otherwise, if the set of value tuples over the rows has len(rows) elements, add it. Return the keys sorted."]});
PX("ldb9",{hz:[
"Columns can serve as a key only if no two rows share the same combination of values in them, and no row has a missing (None) value there. A set of seen tuples catches duplicates in one pass.",
"Build each row's tuple of values for cols. Fail if it contains None or has been seen before; otherwise remember it.",
"seen = set(). For each row: key = tuple of its values for cols; if None is in key or key is in seen, return False; add key to seen. Return True."]});
PX("bdb-keys-1",{hz:[
"PRIMARY KEY identifies each row. NOT NULL plus UNIQUE makes a value required and unrepeatable. CHECK (condition) rejects rows where the condition is false; a NULL makes it unknown, which passes, matching \"when given\".",
"id gets INTEGER PRIMARY KEY, email gets TEXT NOT NULL UNIQUE, and age gets INTEGER with a CHECK that it's at least 13.",
"Return one CREATE TABLE users statement with those three column definitions, in the order id, email, age."]});
PX("bdb-keys-2",{hz:[
"A foreign key is written <code>REFERENCES users(id)</code>; adding <code>ON DELETE CASCADE</code> deletes the referencing rows when the user is deleted. NOT NULL makes the reference required, and CHECK enforces amount &gt; 0.",
"schema2 returns the part 1 SQL followed by a CREATE TABLE orders with id as the primary key, a required user_id referencing users with the cascade action, and a required positive amount.",
"Keep part 1. schema2 returns schema() concatenated with the orders CREATE TABLE statement containing those three columns and their constraints."]});
PX("bdb-keys-3",{hz:[
"Let the UNIQUE constraint detect duplicates: an INSERT that breaks a constraint raises sqlite3.IntegrityError, and its message says which kind failed (it contains \"UNIQUE\" for a duplicate).",
"Insert email and age (no id, so it's assigned). If it works, the answer is ok. If it raises IntegrityError, look at the message: a uniqueness failure means taken, anything else (NOT NULL, CHECK) means invalid.",
"Keep parts 1 and 2. In try: execute the INSERT with parameters and return 'ok'. In except IntegrityError as e: return 'taken' if 'UNIQUE' is in str(e), else 'invalid'."]});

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
hz:["ROW_NUMBER numbers tied rows differently; DENSE_RANK gives ties the same rank with no gaps, so rank ≤ 2 means the top two distinct values. For gaps and islands, id minus a row number counted <i>within each value</i> stays constant along a run. To keep the first row of each duplicate group, number the rows from the smallest id.","q_top2 uses ROW_NUMBER, so the tied 9s take both places and the 8 is lost. q_runs numbers all rows together, so id − row number is the same for every row and runs of one num merge across gaps. q_dedupe orders by id descending, so it keeps the largest id of each email.","Fix 1: replace ROW_NUMBER with DENSE_RANK in q_top2. Fix 2: add PARTITION BY num to the window in q_runs. Fix 3: order the dedupe window by id ascending."],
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

PX("sq32",{hz:[
"LAG(num, k) OVER (ORDER BY id) brings the value from k rows earlier onto the current row. A number appears three times in a row exactly when a row equals both of the two rows before it. Window results must be filtered in an outer query.",
"In a subquery, add the previous value and the one before it to every row. Outside, keep rows where num equals both, and return the distinct nums.",
"Inner query: num with LAG(num, 1) and LAG(num, 2), both ordered by id. Outer query: where num equals both lagged values, select DISTINCT num and sort."]});
PX("sq33",{hz:[
"LAG(temp) OVER (ORDER BY day) is yesterday's temperature on each row; the first day gets NULL, and a comparison with NULL is never true, so it drops out by itself.",
"Compute each day's previous temperature in a subquery, then keep the days whose temperature is greater than it.",
"Inner query: id, temp and LAG(temp) ordered by day as prev. Outer query: where temp > prev, select id, sorted by id."]});
PX("sq34",{hz:[
"\"Top three distinct salaries per department\" is top-N per group with ties: DENSE_RANK partitioned by department and ordered by salary descending gives every tie the same rank without gaps.",
"Rank employees inside their department in a subquery, then keep ranks 1 to 3 outside and sort as asked.",
"Inner query: dept, name, salary and DENSE_RANK over (partition by dept, order by salary descending). Outer query: keep rank ≤ 3, sort by dept, salary descending, name."]});
PX("sq35",{hz:[
"To keep one row per duplicate group, find the row to keep (the smallest id per email) and delete everything else. Several SQL statements can be returned separated by a semicolon.",
"A subquery grouping people by email gives MIN(id) per email. Delete the rows whose id isn't in that list, then select the remaining rows sorted by id.",
"First statement: DELETE FROM people where id is not in (the smallest id per email, from a GROUP BY subquery). Second statement, after a semicolon: SELECT id, email FROM people ORDER BY id."]});
PX("bdb-sqlinterview-1",{hz:[
"Duplicates are values whose group has more than one row: GROUP BY the column, then HAVING COUNT(*) > 1 filters the groups.",
"Group people by email and keep the groups with more than one row, sorted by email.",
"Select email from people, group by email, keep groups whose row count is above 1, order by email."]});
PX("bdb-sqlinterview-2",{hz:[
"\"The first row per group\" is ROW_NUMBER partitioned by the group and ordered by the rule for first (date, then id); keep row 1. A CTE makes that step readable.",
"In a CTE, number each customer's orders by created, then id. Join row 1 of each customer to customers and keep those whose status is paid.",
"CTE firsts: customer_id, status and ROW_NUMBER over (partition by customer, order by created, id). Main query: join to customers on the id, keep rn = 1 and status 'paid', select the name, sort by name."]});
PX("bdb-sqlinterview-3",{hz:[
"Consecutive days can be found with a self join: pair two orders of the same customer whose dates differ by exactly one day. julianday() turns 'YYYY-MM-DD' text into day numbers you can subtract.",
"Join orders to orders on the same customer, with the second date one day after the first, then join customers for the name. A customer can match several pairs, so use DISTINCT.",
"From orders a join orders b on the same customer and julianday(b.created) − julianday(a.created) = 1; join customers on a's customer id; select DISTINCT name, sorted."]});
}
