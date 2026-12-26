// Build-ups for the Databases & SQL lessons: one small program per lesson, written in parts.
// Each part adds a function; its tests keep the earlier parts' tests. SQL parts use the shared
// practice database from sql.js (SQ_DB, SQ_DOC).
{
const qst = n => "def " + n + "():\n    return \"\"\"\n    SELECT ...\n    \"\"\"";

SER("bdb.intro", {c:"db.intro", tp:"sql", sn:"A database from scratch"}, [
{id:"bdb-intro-1",d:"E",t:"Load a CSV into rows",p:`A table often starts life as a CSV file. Write <code>parse_csv(text)</code>: the first line holds the column names, each other non-empty line is one row; return a list of dicts. Values made only of digits become ints; everything else stays a string.`,
sig:"parse_csv(text)",st:R`def parse_csv(text):
    pass`,
T:[["parse_csv('id,name\\n1,Ann\\n2,Bob')","[{'id': 1, 'name': 'Ann'}, {'id': 2, 'name': 'Bob'}]"],["parse_csv('city,pop\\nOslo,700\\n\\n')","[{'city': 'Oslo', 'pop': 700}]"],["parse_csv('a,b')","[]"]],
h:["lines = [l for l in text.split('\\n') if l]; header = lines[0].split(',').","int(v) if v.isdigit() else v."],
sol:R`def parse_csv(text):
    lines = [l for l in text.split("\n") if l]
    cols = lines[0].split(",")
    rows = []
    for line in lines[1:]:
        vals = [int(v) if v.isdigit() else v for v in line.split(",")]
        rows.append(dict(zip(cols, vals)))
    return rows`,
w:["Hard-code the column names.","Read them from the header line.",["Split into lines, skip blanks","Header gives the keys","Convert digit strings to int"],"Treating the header as a data row."]},
{id:"bdb-intro-2",d:"E",t:"Filter rows like WHERE",p:`Write <code>where(rows, col, op, value)</code> keeping the rows where <code>row[col] op value</code> holds, for op "=", "!=", "&lt;" or "&gt;", in their original order.`,
sig:"where(rows, col, op, value)",st:R`def where(rows, col, op, value):
    pass`,
T:[["where(parse_csv('id,age\\n1,30\\n2,17\\n3,45'), 'age', '>', 18)","[{'id': 1, 'age': 30}, {'id': 3, 'age': 45}]"],["where(parse_csv('id,city\\n1,Oslo\\n2,Rome'), 'city', '!=', 'Oslo')","[{'id': 2, 'city': 'Rome'}]"],["where([], 'x', '=', 1)","[]"]],
h:["A dict of small functions: {'=': lambda a, b: a == b, ...}."],
sol:R`def where(rows, col, op, value):
    test = {"=": lambda a, b: a == b, "!=": lambda a, b: a != b,
            "<": lambda a, b: a < b, ">": lambda a, b: a > b}[op]
    return [r for r in rows if test(r[col], value)]`,
w:["An if/elif chain inside the loop.","Pick the comparison once, then filter.",["Map op to a function","Filter rows"],"Comparing '30' (text) with 18: the values must already be numbers."]},
{id:"bdb-intro-3",d:"M",t:"Count per group, like GROUP BY",p:`Write <code>report(text, col, op, value, group_col)</code>: load the CSV, filter it with where, then count rows per value of group_col. Return a list of <code>(group_value, count)</code> sorted by count (largest first), then value. It's <code>SELECT g, COUNT(*) FROM t WHERE … GROUP BY g ORDER BY 2 DESC, 1</code>.`,
sig:"report(text, col, op, value, group_col)",st:R`def report(text, col, op, value, group_col):
    pass`,
T:[["report('id,city,age\\n1,Oslo,30\\n2,Rome,40\\n3,Oslo,50\\n4,Rome,10', 'age', '>', 20, 'city')","[('Oslo', 2), ('Rome', 1)]"],["report('id,city,age\\n1,Oslo,30\\n2,Rome,40', 'age', '>', 99, 'city')","[]"],["report('n,t\\n1,b\\n2,a\\n3,b\\n4,a\\n5,c', 'n', '>', 0, 't')","[('a', 2), ('b', 2), ('c', 1)]"]],
h:["counts = {}; counts[r[group_col]] = counts.get(…, 0) + 1.","sorted(counts.items(), key=lambda kv: (−kv[1], kv[0]))."],
sol:R`def report(text, col, op, value, group_col):
    counts = {}
    for r in where(parse_csv(text), col, op, value):
        counts[r[group_col]] = counts.get(r[group_col], 0) + 1
    return sorted(counts.items(), key=lambda kv: (-kv[1], kv[0]))`,
w:["Count each group with a separate pass.","One pass with a dict of counts.",["Load","Filter","Count per group, then sort"],"Grouping before filtering changes the answer."]}]);

SER("bdb.sql", {c:"db.sql", tp:"sql", sn:"A product catalogue, query by query", setup:SQ_DB, sig:"query()"}, [
{id:"bdb-sql-1",d:"E",t:"SQL: tech products under 1000",p:`Write <code>q1()</code> returning SQL for the <code>(name, price)</code> of products in category 'tech' that cost under 1000, cheapest first.${SQ_DOC}`,
sig:"q1()",st:qst("q1"),
T:[["run(q1())","[('Mouse', 25), ('Monitor', 250)]"],["run(q1(), products=[(1, 'A', 'tech', 999), (2, 'B', 'tech', 1000), (3, 'C', 'home', 5)])","[('A', 999)]"],["run(q1(), products=[(1, 'Z', 'tech', 3), (2, 'Y', 'tech', 1)])","[('Y', 1), ('Z', 3)]"]],
h:["WHERE category = 'tech' AND price < 1000 ORDER BY price."],
sol:R`def q1():
    return """
    SELECT name, price FROM products
    WHERE category = 'tech' AND price < 1000
    ORDER BY price
    """`,
w:["Fetch everything and filter in Python.","Let WHERE and ORDER BY do it.",["WHERE both conditions","ORDER BY price"],"Using <= 1000 when the question says under."]},
{id:"bdb-sql-2",d:"E",t:"SQL: home and office, 40 to 300",p:`Write <code>q2()</code>: the <code>(name, price)</code> of products in category 'home' or 'office' priced from 40 to 300 inclusive, most expensive first, then name.${SQ_DOC}`,
sig:"q2()",st:qst("q2"),
T:[["run(q2())","[('Desk', 300), ('Chair', 150), ('Lamp', 45)]"],["run(q2(), products=[(1, 'A', 'office', 40), (2, 'B', 'home', 300), (3, 'C', 'home', 39), (4, 'D', 'tech', 100), (5, 'E', 'office', 300)])","[('B', 300), ('E', 300), ('A', 40)]"],["run(q2(), products=[])","[]"]],
h:["category IN ('home', 'office') AND price BETWEEN 40 AND 300 (BETWEEN includes both ends)."],
sol:R`def q2():
    return """
    SELECT name, price FROM products
    WHERE category IN ('home', 'office') AND price BETWEEN 40 AND 300
    ORDER BY price DESC, name
    """`,
w:["A long chain of ORs.","IN for a list of values, BETWEEN for a range.",["IN (...)","BETWEEN 40 AND 300","Sort with a tie-breaker"],"Mixing AND and OR without brackets: category = 'home' OR category = 'office' AND price … groups wrongly."]},
{id:"bdb-sql-3",d:"E",t:"SQL: page 2 of the products",p:`Write <code>q3()</code>: list all products as <code>(name, price)</code>, most expensive first (ties by name), and return only <b>page 2</b> with 3 products per page.${SQ_DOC}`,
sig:"q3()",st:qst("q3"),
T:[["run(q3())","[('Chair', 150), ('Lamp', 45), ('Mouse', 25)]"],["run(q3(), products=[(1, 'A', 't', 1), (2, 'B', 't', 2), (3, 'C', 't', 3), (4, 'D', 't', 4)])","[('A', 1)]"],["run(q3(), products=[(1, 'A', 't', 1)])","[]"]],
h:["LIMIT 3 OFFSET 3 skips page 1."],
sol:R`def q3():
    return """
    SELECT name, price FROM products
    ORDER BY price DESC, name
    LIMIT 3 OFFSET 3
    """`,
w:["Fetch everything and slice in Python.","LIMIT and OFFSET.",["ORDER BY with a tie-breaker","LIMIT 3 OFFSET 3"],"Paginating without a unique tie-breaker: rows can repeat or vanish between pages."]}]);

SER("bdb.joins", {c:"db.joins", tp:"sql", sn:"Order details from three angles", setup:SQ_DB}, [
{id:"bdb-joins-1",d:"E",t:"SQL: paid orders with customer names",p:`Write <code>q1()</code>: for every <b>paid</b> order, <code>(order id, customer name, amount)</code>, sorted by order id.${SQ_DOC}`,
sig:"q1()",st:qst("q1"),
T:[["run(q1())","[(1, 'Ann', 120), (2, 'Ann', 80), (3, 'Bob', 200), (5, 'Ann', 40), (6, 'Dev', 300)]"],["run(q1(), orders=[(1, 2, 9, '', 'paid'), (2, 2, 8, '', 'pending')])","[(1, 'Bob', 9)]"],["run(q1(), orders=[(1, 99, 9, '', 'paid')])","[]"]],
h:["orders o JOIN customers c ON c.id = o.customer_id WHERE o.status = 'paid'."],
sol:R`def q1():
    return """
    SELECT o.id, c.name, o.amount
    FROM orders o JOIN customers c ON c.id = o.customer_id
    WHERE o.status = 'paid'
    ORDER BY o.id
    """`,
w:["Look up each customer name separately (N+1 queries).","One join.",["Join on customer_id","Filter paid","Sort"],"Forgetting the join condition gives every order × every customer."]},
{id:"bdb-joins-2",d:"M",t:"SQL: customers with no paid order",p:`Write <code>q2()</code>: the names of customers who have <b>no paid order</b> (no orders at all, or only other statuses), sorted by name. Use a LEFT JOIN.${SQ_DOC}`,
sig:"q2()",st:qst("q2"),
T:[["run(q2())","[('Cara',), ('Eve',)]"],["run(q2(), orders=[])","[('Ann',), ('Bob',), ('Cara',), ('Dev',), ('Eve',)]"],["run(q2(), orders=[(1, 1, 5, '', 'paid'), (2, 2, 5, '', 'paid'), (3, 3, 5, '', 'paid'), (4, 4, 5, '', 'paid'), (5, 5, 5, '', 'paid')])","[]"]],
h:["LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'paid'.","Keep rows where o.id IS NULL."],
sol:R`def q2():
    return """
    SELECT c.name
    FROM customers c
    LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'paid'
    WHERE o.id IS NULL
    ORDER BY c.name
    """`,
w:["NOT IN (SELECT customer_id …) breaks if that column has NULLs.","LEFT JOIN with the filter in ON, then IS NULL.",["LEFT JOIN paid orders","Keep the unmatched","Sort"],"Putting status = 'paid' in WHERE removes the NULL rows you're looking for."]},
{id:"bdb-joins-3",d:"M",t:"SQL: customers in the same city",p:`Write <code>q3()</code>: every pair of different customers who live in the same city, as <code>(name1, name2)</code> with name1's id smaller than name2's, sorted by name1, name2. Customers with no city are not neighbours.${SQ_DOC}`,
sig:"q3()",st:qst("q3"),
T:[["run(q3())","[('Ann', 'Cara')]"],["run(q3(), customers=[(1, 'A', 'X', ''), (2, 'B', 'X', ''), (3, 'C', 'X', ''), (4, 'D', None, ''), (5, 'E', None, '')])","[('A', 'B'), ('A', 'C'), ('B', 'C')]"],["run(q3(), customers=[(1, 'A', 'X', '')])","[]"]],
h:["customers a JOIN customers b ON a.city = b.city AND a.id < b.id.","NULL = NULL is not true, so customers without a city never match."],
sol:R`def q3():
    return """
    SELECT a.name, b.name
    FROM customers a JOIN customers b ON a.city = b.city AND a.id < b.id
    ORDER BY a.name, b.name
    """`,
w:["a.id != b.id (every pair appears twice).","a.id < b.id keeps each pair once.",["Join the table to itself","Same city, smaller id first","Sort"],"Matching a row with itself."]}]);

SER("bdb.groupby", {c:"db.groupby", tp:"sql", sn:"A sales dashboard", setup:SQ_DB}, [
{id:"bdb-groupby-1",d:"E",t:"SQL: orders per status",p:`Write <code>q1()</code>: <code>(status, number of orders)</code> for every status, sorted by status.${SQ_DOC}`,
sig:"q1()",st:qst("q1"),
T:[["run(q1())","[('paid', 5), ('pending', 1), ('refunded', 1)]"],["run(q1(), orders=[(1, 1, 1, '', 'x'), (2, 1, 1, '', 'x')])","[('x', 2)]"],["run(q1(), orders=[])","[]"]],
h:["GROUP BY status with COUNT(*)."],
sol:R`def q1():
    return """
    SELECT status, COUNT(*) FROM orders
    GROUP BY status ORDER BY status
    """`,
w:["One query per status.","GROUP BY.",["GROUP BY status","COUNT(*)","Sort"],"Selecting a column that isn't grouped."]},
{id:"bdb-groupby-2",d:"M",t:"SQL: daily revenue and buyers",p:`Write <code>q2()</code>: for each day (<code>created</code>) with paid orders, <code>(day, revenue, number of different customers)</code>, sorted by day.${SQ_DOC}`,
sig:"q2()",st:qst("q2"),
T:[["run(q2())","[('2024-01-01', 120, 1), ('2024-01-03', 280, 2), ('2024-01-05', 340, 2)]"],["run(q2(), orders=[(1, 1, 5, 'd1', 'paid'), (2, 1, 5, 'd1', 'paid'), (3, 2, 1, 'd1', 'paid'), (4, 3, 9, 'd2', 'pending')])","[('d1', 11, 2)]"],["run(q2(), orders=[(1, 1, 5, 'd1', 'refunded')])","[]"]],
h:["COUNT(DISTINCT customer_id) counts each customer once per day."],
sol:R`def q2():
    return """
    SELECT created, SUM(amount), COUNT(DISTINCT customer_id)
    FROM orders WHERE status = 'paid'
    GROUP BY created ORDER BY created
    """`,
w:["COUNT(customer_id) (counts orders, not customers).","COUNT(DISTINCT …).",["Filter paid","Group by day","SUM and COUNT DISTINCT"],"A customer with two orders on one day counted twice."]},
{id:"bdb-groupby-3",d:"M",t:"SQL: each customer's share of revenue",p:`Write <code>q3()</code>: for each customer with paid orders, <code>(customer_id, paid total, percent of all paid revenue)</code> with the percent rounded to 1 decimal, sorted by total (largest first), then customer_id.${SQ_DOC}`,
sig:"q3()",st:qst("q3"),
T:[["run(q3())","[(4, 300, 40.5), (1, 240, 32.4), (2, 200, 27.0)]"],["run(q3(), orders=[(1, 1, 1, '', 'paid'), (2, 2, 3, '', 'paid')])","[(2, 3, 75.0), (1, 1, 25.0)]"],["run(q3(), orders=[(1, 7, 10, '', 'paid')])","[(7, 10, 100.0)]"]],
h:["A scalar subquery gives the grand total: (SELECT SUM(amount) FROM orders WHERE status = 'paid').","Multiply by 100.0 before dividing to avoid integer division."],
sol:R`def q3():
    return """
    SELECT customer_id, SUM(amount) AS total,
           ROUND(100.0 * SUM(amount) / (SELECT SUM(amount) FROM orders WHERE status = 'paid'), 1)
    FROM orders WHERE status = 'paid'
    GROUP BY customer_id
    ORDER BY total DESC, customer_id
    """`,
w:["Compute the grand total in Python and paste it into the SQL.","A scalar subquery for the total.",["Group paid orders by customer","Divide by the grand total","Round, sort"],"Integer division: 240 / 740 is 0 in SQLite unless one side is a float."]}]);

SER("bdb.window", {c:"db.window", tp:"sql", sn:"A salary leaderboard", setup:SQ_DB}, [
{id:"bdb-window-1",d:"E",t:"SQL: rank salaries",p:`Write <code>q1()</code>: <code>(name, salary, rank)</code> for every employee, where rank is the DENSE_RANK by salary (highest = 1). Sort by rank, then name.${SQ_DOC}`,
sig:"q1()",st:qst("q1"),
T:[["run(q1())","[('Zoe', 200, 1), ('Xi', 160, 2), ('Tom', 150, 3), ('Yan', 150, 3), ('Vic', 130, 4), ('Will', 120, 5), ('Sam', 100, 6), ('Uma', 90, 7)]"],["run(q1(), employees=[(1, 'A', 'x', 5, None), (2, 'B', 'x', 5, None), (3, 'C', 'x', 1, None)])","[('A', 5, 1), ('B', 5, 1), ('C', 1, 2)]"],["run(q1(), employees=[])","[]"]],
h:["DENSE_RANK() OVER (ORDER BY salary DESC)."],
sol:R`def q1():
    return """
    SELECT name, salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk
    FROM employees
    ORDER BY rnk, name
    """`,
w:["Count higher salaries with a subquery per row.","One window function.",["DENSE_RANK over salary DESC","Sort by rank, name"],"RANK would skip numbers after a tie."]},
{id:"bdb-window-2",d:"M",t:"SQL: above or below the team average",p:`Write <code>q2()</code>: <code>(name, dept, salary − department average)</code> rounded to 1 decimal, sorted by dept, then name. Use <code>AVG(...) OVER (PARTITION BY dept)</code>.${SQ_DOC}`,
sig:"q2()",st:qst("q2"),
T:[["run(q2())","[('Tom', 'eng', -15.0), ('Xi', 'eng', -5.0), ('Yan', 'eng', -15.0), ('Zoe', 'eng', 35.0), ('Sam', 'hr', 0.0), ('Uma', 'sales', -23.3), ('Vic', 'sales', 16.7), ('Will', 'sales', 6.7)]"],["run(q2(), employees=[(1, 'A', 'x', 10, None), (2, 'B', 'x', 20, None), (3, 'C', 'y', 7, None)])","[('A', 'x', -5.0), ('B', 'x', 5.0), ('C', 'y', 0.0)]"],["run(q2(), employees=[(1, 'A', 'x', 3, None)])","[('A', 'x', 0.0)]"]],
h:["salary − AVG(salary) OVER (PARTITION BY dept)."],
sol:R`def q2():
    return """
    SELECT name, dept, ROUND(salary - AVG(salary) OVER (PARTITION BY dept), 1)
    FROM employees
    ORDER BY dept, name
    """`,
w:["GROUP BY dept, then join back to employees.","A partitioned window average keeps every row.",["AVG OVER PARTITION BY dept","Subtract and round","Sort"],"GROUP BY would collapse each department to one row."]},
{id:"bdb-window-3",d:"M",t:"SQL: change from the day before",p:`Write <code>q3()</code>: for each day in <code>weather</code>, <code>(day, temp, change)</code> where change is temp minus the previous day's temp (NULL for the first day). Sort by day.${SQ_DOC}`,
sig:"q3()",st:qst("q3"),
T:[["run(q3())","[('2024-01-01', 10, None), ('2024-01-02', 25, 15), ('2024-01-03', 20, -5), ('2024-01-04', 30, 10)]"],["run(q3(), weather=[(1, 'b', 5), (2, 'a', 9)])","[('a', 9, None), ('b', 5, -4)]"],["run(q3(), weather=[(1, 'x', 0)])","[('x', 0, None)]"]],
h:["temp − LAG(temp) OVER (ORDER BY day)."],
sol:R`def q3():
    return """
    SELECT day, temp, temp - LAG(temp) OVER (ORDER BY day)
    FROM weather
    ORDER BY day
    """`,
w:["Self join on the previous date (breaks with gaps).","LAG reads the previous row.",["LAG(temp) OVER (ORDER BY day)","Subtract","Sort"],"Ordering the window by id instead of day."]}]);

SER("bdb.cte", {c:"db.cte", tp:"sql", sn:"Exploring an org chart", setup:SQ_DB}, [
{id:"bdb-cte-1",d:"E",t:"SQL: above their team's average",p:`Write <code>q1()</code> using a CTE that computes each department's average salary, then return the names of employees who earn more than their department's average, sorted by name.${SQ_DOC}`,
sig:"q1()",st:qst("q1"),
T:[["run(q1())","[('Vic',), ('Will',), ('Zoe',)]"],["run(q1(), employees=[(1, 'A', 'x', 10, None), (2, 'B', 'x', 10, None)])","[]"],["run(q1(), employees=[(1, 'A', 'x', 1, None), (2, 'B', 'x', 9, None), (3, 'C', 'y', 4, None), (4, 'D', 'y', 5, None)])","[('B',), ('D',)]"]],
h:["WITH avg_dept AS (SELECT dept, AVG(salary) AS a FROM employees GROUP BY dept)."],
sol:R`def q1():
    return """
    WITH avg_dept AS (SELECT dept, AVG(salary) AS a FROM employees GROUP BY dept)
    SELECT e.name FROM employees e JOIN avg_dept d ON d.dept = e.dept
    WHERE e.salary > d.a
    ORDER BY e.name
    """`,
w:["A correlated subquery per row (works, but slower to read).","A CTE of averages, joined back.",["CTE: average per dept","Join","Filter and sort"],"Comparing with the company-wide average instead of the department's."]},
{id:"bdb-cte-2",d:"M",t:"SQL: everyone under a manager",p:`Write <code>q2()</code>: the names of everyone who reports to Yan (employee id 2) directly or indirectly, sorted by name. Use a recursive CTE.${SQ_DOC}`,
sig:"q2()",st:qst("q2"),
T:[["run(q2())","[('Tom',), ('Xi',)]"],["run(q2(), employees=[(1, 'A', 'x', 1, None), (2, 'B', 'x', 1, 1), (3, 'C', 'x', 1, 2), (4, 'D', 'x', 1, 3), (5, 'E', 'x', 1, 1)])","[('C',), ('D',)]"],["run(q2(), employees=[(2, 'Solo', 'x', 1, None)])","[]"]],
h:["Start: SELECT id, name FROM employees WHERE manager_id = 2.","Recurse: join employees whose manager_id is an id already in the CTE."],
sol:R`def q2():
    return """
    WITH RECURSIVE under(id, name) AS (
        SELECT id, name FROM employees WHERE manager_id = 2
        UNION ALL
        SELECT e.id, e.name FROM employees e JOIN under u ON e.manager_id = u.id)
    SELECT name FROM under ORDER BY name
    """`,
w:["One self join per level (you don't know how deep it goes).","A recursive CTE walks any depth.",["Direct reports","Add their reports, repeatedly","Sort"],"Starting from Yan herself, which includes her in the answer."]},
{id:"bdb-cte-3",d:"H",t:"SQL: each person's chain of command",p:`Write <code>q3()</code>: for every employee, <code>(name, chain)</code> where chain lists them and their managers up to the top, joined by <code>' > '</code> (for example <code>'Xi > Yan > Zoe'</code>). Sort by name.${SQ_DOC}`,
sig:"q3()",st:qst("q3"),
T:[["run(q3())","[('Sam', 'Sam > Zoe'), ('Tom', 'Tom > Yan > Zoe'), ('Uma', 'Uma > Will > Zoe'), ('Vic', 'Vic > Will > Zoe'), ('Will', 'Will > Zoe'), ('Xi', 'Xi > Yan > Zoe'), ('Yan', 'Yan > Zoe'), ('Zoe', 'Zoe')]"],["run(q3(), employees=[(1, 'A', 'x', 1, None), (2, 'B', 'x', 1, 1), (3, 'C', 'x', 1, 2)])","[('A', 'A'), ('B', 'B > A'), ('C', 'C > B > A')]"],["run(q3(), employees=[(1, 'Top', 'x', 1, None)])","[('Top', 'Top')]"]],
h:["Recurse from each employee upwards, carrying (start_name, current_manager_id, chain_so_far).","Stop when the manager id is NULL; keep the row where that happens."],
sol:R`def q3():
    return """
    WITH RECURSIVE up(start, mgr, chain) AS (
        SELECT name, manager_id, name FROM employees
        UNION ALL
        SELECT u.start, e.manager_id, u.chain || ' > ' || e.name
        FROM up u JOIN employees e ON e.id = u.mgr)
    SELECT start, chain FROM up WHERE mgr IS NULL ORDER BY start
    """`,
w:["Walk the chain in Python with one query per step.","A recursive CTE that climbs to the root, building a string.",["Start from every employee","Climb one manager per round, appending names","Keep the rows that reached the top"],"Recursing downward from the root gives chains in the wrong order."]}]);

{
const ER_H = R`import sqlite3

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

def run_on(ddl, inserts, q):
    con = _db(ddl)
    con.executescript(inserts)
    return con.execute(q).fetchall()
`;
SER("bdb.er", {c:"db.er", tp:"sql", sn:"Model a lending library", setup:ER_H}, [
{id:"bdb-er-1",d:"E",t:"Tables for authors and books",p:`Write <code>schema()</code> returning the SQL that creates two tables: <code>authors(id, name)</code> and <code>books(id, title, author_id)</code>, in that column order. Ids are <code>INTEGER PRIMARY KEY</code>; name and title are <code>TEXT NOT NULL</code>; author_id is <code>INTEGER NOT NULL</code> and references authors(id). (One author writes many books: the foreign key goes on books.)`,
sig:"schema()",st:R`def schema():
    return """
    CREATE TABLE authors(...);
    CREATE TABLE books(...);
    """`,
T:[["cols(schema(), 'books')","['id', 'title', 'author_id']"],["fks(schema(), 'books')","[('author_id', 'authors', 'id')]"],["pk(schema(), 'authors')","['id']"]],
h:["author_id INTEGER NOT NULL REFERENCES authors(id)."],
sol:R`def schema():
    return """
    CREATE TABLE authors(id INTEGER PRIMARY KEY, name TEXT NOT NULL);
    CREATE TABLE books(id INTEGER PRIMARY KEY, title TEXT NOT NULL,
                       author_id INTEGER NOT NULL REFERENCES authors(id));
    """`,
w:["Store the author's name on every book (repeated data).","A foreign key from books to authors.",["authors table","books table with author_id","REFERENCES authors(id)"],"Putting a book_id on authors: an author can have many books."]},
{id:"bdb-er-2",d:"M",t:"Tables for a lending library",p:`Write <code>schema2()</code> returning the SQL for everything in <code>schema()</code> (given: authors and books) plus <code>members(id, name)</code> and <code>loans(book_id, member_id, loaned_on, due, returned_on)</code>. Loans is the many-to-many link between books and members: both ids are NOT NULL foreign keys, the three dates are TEXT (returned_on may be NULL), and the primary key is (book_id, member_id, loaned_on) so the same member can borrow the same book again later.`,
sig:"schema2()",st:R`def schema2():
    return schema() + """
    ...
    """`,
T:[["cols(schema2(), 'loans')","['book_id', 'member_id', 'loaned_on', 'due', 'returned_on']"],["pk(schema2(), 'loans')","['book_id', 'member_id', 'loaned_on']"],["fks(schema2(), 'loans')","[('book_id', 'books', 'id'), ('member_id', 'members', 'id')]"]],
h:["PRIMARY KEY (book_id, member_id, loaned_on) at the end of the column list."],
sol:R`def schema2():
    return schema() + """
    CREATE TABLE members(id INTEGER PRIMARY KEY, name TEXT NOT NULL);
    CREATE TABLE loans(book_id INTEGER NOT NULL REFERENCES books(id),
                       member_id INTEGER NOT NULL REFERENCES members(id),
                       loaned_on TEXT, due TEXT, returned_on TEXT,
                       PRIMARY KEY (book_id, member_id, loaned_on));
    """`,
w:["A borrowed_by column on books (only one borrower ever).","A loans table linking books and members.",["members table","loans with two foreign keys","Composite primary key"],"Primary key (book_id, member_id) alone forbids borrowing the same book twice."]},
{id:"bdb-er-3",d:"M",t:"Who has an overdue book?",p:`Write <code>overdue()</code> returning a query over the library's tables: <code>(member name, book title, due)</code> for loans not yet returned whose due date is before '2024-06-01', sorted by due, then member name.`,
sig:"overdue()",st:R`def overdue():
    return """
    SELECT ...
    """`,
setup:ER_H + R`
DATA = """
INSERT INTO authors VALUES (1, 'Austen'), (2, 'Orwell');
INSERT INTO books VALUES (1, 'Emma', 1), (2, '1984', 2), (3, 'Persuasion', 1);
INSERT INTO members VALUES (1, 'Ana'), (2, 'Ben');
INSERT INTO loans VALUES (1, 1, '2024-05-01', '2024-05-15', NULL),
                         (2, 1, '2024-05-02', '2024-05-16', '2024-05-10'),
                         (3, 2, '2024-05-20', '2024-06-03', NULL),
                         (2, 2, '2024-04-01', '2024-04-15', NULL);
"""`,
T:[["run_on(schema2(), DATA, overdue())","[('Ben', '1984', '2024-04-15'), ('Ana', 'Emma', '2024-05-15')]"],["run_on(schema2(), DATA.replace(\"'2024-05-15', NULL\", \"'2024-05-15', '2024-05-14'\"), overdue())","[('Ben', '1984', '2024-04-15')]"],["run_on(schema2(), '', overdue())","[]"]],
h:["Join loans to members and books; WHERE returned_on IS NULL AND due < '2024-06-01'."],
sol:R`def overdue():
    return """
    SELECT m.name, b.title, l.due
    FROM loans l
    JOIN members m ON m.id = l.member_id
    JOIN books b ON b.id = l.book_id
    WHERE l.returned_on IS NULL AND l.due < '2024-06-01'
    ORDER BY l.due, m.name
    """`,
w:["Store an is_overdue flag that someone must keep updating.","Compute it from due and returned_on.",["Join the three tables","Not returned and past due","Sort"],"returned_on = NULL is never true: use IS NULL."]}]);
}

SER("bdb.normalization", {c:"db.normalization", tp:"sql", sn:"Normalise a messy spreadsheet"}, [
{id:"bdb-normalization-1",d:"E",t:"Does the dependency hold?",p:`<code>rows</code> is a list of dicts. Write <code>fd_holds(rows, lhs, rhs)</code>: True if rows that agree on every column in the list <code>lhs</code> also agree on every column in <code>rhs</code>.`,
sig:"fd_holds(rows, lhs, rhs)",st:R`def fd_holds(rows, lhs, rhs):
    pass`,
setup:R`SHEET = [{"order": 1, "cust": "c7", "city": "Oslo", "amount": 10}, {"order": 2, "cust": "c7", "city": "Oslo", "amount": 20},
         {"order": 3, "cust": "c9", "city": "Rome", "amount": 10}]`,
T:[["fd_holds(SHEET, ['cust'], ['city'])","True"],["fd_holds(SHEET, ['amount'], ['cust'])","False"],["fd_holds(SHEET, ['order'], ['cust', 'city', 'amount'])","True"],["fd_holds([], ['a'], ['b'])","True"]],
h:["seen = {}; key = tuple of lhs values; value = tuple of rhs values; a different value for a seen key breaks it."],
sol:R`def fd_holds(rows, lhs, rhs):
    seen = {}
    for r in rows:
        k = tuple(r[c] for c in lhs)
        v = tuple(r[c] for c in rhs)
        if seen.setdefault(k, v) != v:
            return False
    return True`,
w:["Compare every pair of rows.","One dict from lhs values to rhs values.",["Key from lhs","Value from rhs","Conflict → False"],"Only checking that lhs values are unique (that's a key, not a dependency)."]},
{id:"bdb-normalization-2",d:"M",t:"Split a table on a dependency",p:`Write <code>decompose(rows, lhs, rhs)</code> splitting on the dependency lhs → rhs. Return <code>(t1, t2)</code>: t1 holds the columns lhs + rhs, t2 holds every column except rhs (in the original column order); each is a sorted list of distinct tuples.`,
sig:"decompose(rows, lhs, rhs)",st:R`def decompose(rows, lhs, rhs):
    pass`,
T:[["decompose(SHEET, ['cust'], ['city'])","([('c7', 'Oslo'), ('c9', 'Rome')], [(1, 'c7', 10), (2, 'c7', 20), (3, 'c9', 10)])"],["decompose([{'a': 1, 'b': 2, 'c': 3}], ['a'], ['b'])","([(1, 2)], [(1, 3)])"],["decompose([{'a': 1, 'b': 2}, {'a': 1, 'b': 2}], ['a'], ['b'])","([(1, 2)], [(1,)])"]],
h:["cols = list(rows[0]); c1 = lhs + rhs; c2 = [c for c in cols if c not in rhs].","sorted(set(tuple(r[c] for c in c1) for r in rows))."],
sol:R`def decompose(rows, lhs, rhs):
    cols = list(rows[0])
    c1 = list(lhs) + list(rhs)
    c2 = [c for c in cols if c not in rhs]
    t1 = sorted(set(tuple(r[c] for c in c1) for r in rows))
    t2 = sorted(set(tuple(r[c] for c in c2) for r in rows))
    return (t1, t2)`,
w:["Keep the flat table and live with the repeats.","Move the dependent columns to their own table.",["Columns for each table","Project and dedupe","Sort"],"Forgetting to keep lhs in t2: then you can't join back."]},
{id:"bdb-normalization-3",d:"M",t:"Is the split lossless?",p:`A split is <b>lossless</b> if joining the two tables back on lhs gives exactly the original rows. Write <code>lossless(rows, lhs, rhs)</code>: decompose, join every t2 row with every t1 row that has the same lhs values, rebuild full rows in the original column order, and compare the set of rebuilt rows with the set of original rows.`,
sig:"lossless(rows, lhs, rhs)",st:R`def lossless(rows, lhs, rhs):
    pass`,
T:[["lossless(SHEET, ['cust'], ['city'])","True"],["lossless(SHEET, ['amount'], ['cust'])","False"],["lossless([{'a': 1, 'b': 1, 'c': 1}, {'a': 1, 'b': 2, 'c': 2}], ['a'], ['b'])","False"],["lossless([{'a': 1, 'b': 1, 'c': 1}, {'a': 1, 'b': 1, 'c': 2}], ['a'], ['b'])","True"]],
h:["Turn each t1 tuple into a dict with c1 and each t2 tuple into a dict with c2; merge when the lhs values agree.","Splitting on a dependency that holds is always lossless; splitting on one that doesn't creates rows that never existed."],
sol:R`def lossless(rows, lhs, rhs):
    cols = list(rows[0])
    c1 = list(lhs) + list(rhs)
    c2 = [c for c in cols if c not in rhs]
    t1, t2 = decompose(rows, lhs, rhs)
    rebuilt = set()
    for a in t1:
        da = dict(zip(c1, a))
        for b in t2:
            db = dict(zip(c2, b))
            if all(da[c] == db[c] for c in lhs):
                full = {**db, **da}
                rebuilt.add(tuple(full[c] for c in cols))
    return rebuilt == set(tuple(r[c] for c in cols) for r in rows)`,
w:["Assume any split is fine.","Join back and compare.",["Decompose","Join on lhs","Compare the sets"],"Splitting on a dependency that doesn't hold invents rows (test 2)."]}]);

SER("bdb.indexes", {c:"db.indexes", tp:"sql", sn:"An index built by hand"}, [
{id:"bdb-indexes-1",d:"E",t:"Build a sorted index",p:`An index is a sorted list of (value, row position). Write <code>build_index(rows, col)</code> returning that list for column col of a list of dicts, sorted by value, then position.`,
sig:"build_index(rows, col)",st:R`def build_index(rows, col):
    pass`,
setup:R`PEOPLE = [{"name": "Ann", "age": 31}, {"name": "Bob", "age": 25}, {"name": "Cy", "age": 31}, {"name": "Di", "age": 19}]`,
T:[["build_index(PEOPLE, 'age')","[(19, 3), (25, 1), (31, 0), (31, 2)]"],["build_index(PEOPLE, 'name')","[('Ann', 0), ('Bob', 1), ('Cy', 2), ('Di', 3)]"],["build_index([], 'x')","[]"]],
h:["sorted((r[col], i) for i, r in enumerate(rows))."],
sol:R`def build_index(rows, col):
    return sorted((r[col], i) for i, r in enumerate(rows))`,
w:["Search the rows each time (a full scan).","Sort once, search many times.",["Pair each value with its position","Sort"],"Storing only values: you need the position to fetch the row."]},
{id:"bdb-indexes-2",d:"M",t:"Range lookup in an index",p:`Write <code>range_lookup(index, lo, hi)</code> returning the positions of rows with lo ≤ value ≤ hi, in index order, using binary search (<code>bisect</code>) to find where the range starts and ends.`,
sig:"range_lookup(index, lo, hi)",st:R`import bisect

def range_lookup(index, lo, hi):
    pass`,
T:[["range_lookup(build_index(PEOPLE, 'age'), 20, 31)","[1, 0, 2]"],["range_lookup(build_index(PEOPLE, 'age'), 40, 50)","[]"],["range_lookup(build_index(PEOPLE, 'age'), 19, 19)","[3]"],["range_lookup(build_index(PEOPLE, 'name'), 'B', 'D')","[1, 2]"]],
h:["start = bisect.bisect_left(index, (lo, -1)); end = bisect.bisect_right(index, (hi, float('inf'))).","Positions are ints ≥ 0, so (lo, −1) sorts before every (lo, pos)."],
sol:R`import bisect

def range_lookup(index, lo, hi):
    start = bisect.bisect_left(index, (lo, -1))
    end = bisect.bisect_right(index, (hi, float("inf")))
    return [pos for _, pos in index[start:end]]`,
w:["Scan the whole index.","Binary-search both ends, then slice.",["Find the start","Find the end","Return the positions"],"bisect on (hi, 0) cuts off rows equal to hi with positions above 0."]},
{id:"bdb-indexes-3",d:"M",t:"Use a composite index by its prefix",p:`Write <code>prefix_lookup(rows, cols, prefix)</code>: build an index on the tuple of columns <code>cols</code> (sorted list of (tuple_of_values, position)), then return the positions whose key starts with the tuple <code>prefix</code> (len(prefix) ≤ len(cols)), in index order. Binary-search to the first candidate, then walk while the prefix matches. (Searching on a later column alone would need a scan: that's the leftmost-prefix rule.)`,
sig:"prefix_lookup(rows, cols, prefix)",st:R`def prefix_lookup(rows, cols, prefix):
    pass`,
setup:R`PEOPLE = [{"name": "Ann", "age": 31}, {"name": "Bob", "age": 25}, {"name": "Cy", "age": 31}, {"name": "Di", "age": 19}]
STAFF = [{"last": "Lee", "first": "Ann"}, {"last": "Kim", "first": "Bo"}, {"last": "Lee", "first": "Al"}, {"last": "Lee", "first": "Ann"}]`,
T:[["prefix_lookup(STAFF, ['last', 'first'], ('Lee',))","[2, 0, 3]"],["prefix_lookup(STAFF, ['last', 'first'], ('Lee', 'Ann'))","[0, 3]"],["prefix_lookup(STAFF, ['last', 'first'], ('Park',))","[]"],["prefix_lookup(PEOPLE, ['age'], (31,))","[0, 2]"],["prefix_lookup(STAFF, ['last', 'first'], ())","[1, 2, 0, 3]"]],
h:["idx = sorted((tuple(r[c] for c in cols), i) for i, r in enumerate(rows)).","i = bisect.bisect_left(idx, (prefix,)); walk while idx[i][0][:len(prefix)] == prefix."],
sol:R`def prefix_lookup(rows, cols, prefix):
    idx = sorted((tuple(r[c] for c in cols), i) for i, r in enumerate(rows))
    i = bisect.bisect_left(idx, (tuple(prefix),))
    out = []
    while i < len(idx) and idx[i][0][:len(prefix)] == tuple(prefix):
        out.append(idx[i][1])
        i += 1
    return out`,
w:["One index per column and intersect the results.","A composite index sorted by (last, first).",["Build tuple keys","Binary-search to the prefix","Walk while it matches"],"Comparing a tuple with a list: (31,) != [31]."]}]);

{
const EX_H = R`
def uses(index_sql, q):
    """Return (searches_with_an_index, needs_a_temp_sort) for q on an empty orders table."""
    con = sqlite3.connect(":memory:")
    con.execute("CREATE TABLE orders(id INTEGER PRIMARY KEY, customer_id INTEGER, amount INTEGER, created TEXT, status TEXT)")
    if index_sql:
        con.execute(index_sql)
    plan = [r[-1] for r in con.execute("EXPLAIN QUERY PLAN " + q)]
    return (any(p.startswith("SEARCH") for p in plan), any("TEMP B-TREE" in p for p in plan))
`;
SER("bdb.explain", {c:"db.explain", tp:"sql", sn:"Tune slow queries with EXPLAIN", setup:SQ_DB + EX_H}, [
{id:"bdb-explain-1",d:"E",t:"An index for a lookup",p:`The query <code>SELECT amount FROM orders WHERE customer_id = ?</code> scans the whole table. Write <code>index1()</code> returning a <code>CREATE INDEX</code> statement that lets SQLite SEARCH instead. The test helper <code>uses(index_sql, query)</code> returns (searches with an index, needs a temporary sort).`,
sig:"index1()",st:R`def index1():
    return "CREATE INDEX ..."`,
T:[["uses(index1(), 'SELECT amount FROM orders WHERE customer_id = 3')","(True, False)"],["uses(None, 'SELECT amount FROM orders WHERE customer_id = 3')","(False, False)"],["uses(index1(), 'SELECT amount FROM orders WHERE customer_id = 3 AND amount > 5')[0]","True"]],
h:["CREATE INDEX idx_orders_customer ON orders(customer_id)."],
sol:R`def index1():
    return "CREATE INDEX idx_orders_customer ON orders(customer_id)"`,
w:["Index every column.","Index the column in the WHERE.",["CREATE INDEX name ON orders(customer_id)"],"Indexing amount: the filter is on customer_id."]},
{id:"bdb-explain-2",d:"M",t:"An index that removes the sort",p:`<code>SELECT id FROM orders WHERE status = 'paid' ORDER BY created</code> should search an index <b>and</b> need no temporary sort. Write <code>index2()</code> returning one CREATE INDEX statement that achieves both.`,
sig:"index2()",st:R`def index2():
    return "CREATE INDEX ..."`,
T:[["uses(index2(), \"SELECT id FROM orders WHERE status = 'paid' ORDER BY created\")","(True, False)"],["uses('CREATE INDEX i ON orders(status)', \"SELECT id FROM orders WHERE status = 'paid' ORDER BY created\")","(True, True)"],["uses(index2(), \"SELECT id FROM orders WHERE status = 'paid'\")[0]","True"]],
h:["Equality column first, then the ORDER BY column: (status, created)."],
sol:R`def index2():
    return "CREATE INDEX idx_orders_status_created ON orders(status, created)"`,
w:["An index on status alone (still sorts).","A composite index: equality column, then the sort column.",["(status, created)"],"(created, status) can't jump straight to status = 'paid'."]},
{id:"bdb-explain-3",d:"M",t:"Make a WHERE index-friendly",p:`This query can't use an index on <code>created</code> because it wraps the column in a function: <code>SELECT id FROM orders WHERE strftime('%Y-%m', created) = '2024-01' ORDER BY id</code>. Write <code>rewrite()</code> returning an equivalent query (same rows, same order) that compares <code>created</code> directly with a range.${SQ_DOC}`,
sig:"rewrite()",st:R`def rewrite():
    return """
    SELECT id FROM orders WHERE ...
    """`,
T:[["uses('CREATE INDEX ic ON orders(created)', rewrite())[0]","True"],["run(rewrite())","[(1,), (2,), (3,), (4,), (5,), (6,), (7,)]"],["run(rewrite(), orders=[(1, 1, 1, '2023-12-31', 'paid'), (2, 1, 1, '2024-01-31', 'paid'), (3, 1, 1, '2024-02-01', 'paid')])","[(2,)]"]],
h:["created >= '2024-01-01' AND created < '2024-02-01' (ISO dates compare as text)."],
sol:R`def rewrite():
    return """
    SELECT id FROM orders
    WHERE created >= '2024-01-01' AND created < '2024-02-01'
    ORDER BY id
    """`,
w:["Add an index on strftime(...) (possible, but rewriting is simpler).","Compare the raw column with a half-open range.",["Lower bound inclusive","Upper bound exclusive","Same ORDER BY"],"created <= '2024-01-31' misses times later on the 31st if the column ever holds timestamps."]}]);
}

{
const AC_H = R`import sqlite3

def bal(con):
    return dict(con.execute("SELECT name, balance FROM acct ORDER BY name").fetchall())

def ok(con, sql):
    try:
        con.execute(sql)
        return True
    except sqlite3.IntegrityError:
        return False
`;
SER("bdb.acid", {c:"db.acid", tp:"sql", sn:"A bank on SQLite", setup:AC_H}, [
{id:"bdb-acid-1",d:"E",t:"Open a bank on SQLite",p:`Write <code>open_bank(accounts)</code>: create an in-memory SQLite database with <code>sqlite3.connect(":memory:", isolation_level=None)</code> (so you control BEGIN and COMMIT yourself), a table <code>acct(name TEXT PRIMARY KEY, balance INTEGER NOT NULL CHECK (balance &gt;= 0))</code>, insert every name → balance from the dict, and return the connection. Helpers: <code>bal(con)</code> reads balances; <code>ok(con, sql)</code> runs SQL and returns False if a constraint rejects it.`,
sig:"open_bank(accounts)",st:R`import sqlite3

def open_bank(accounts):
    pass`,
T:[["bal(open_bank({'ann': 100, 'bob': 5}))","{'ann': 100, 'bob': 5}"],["ok(open_bank({'ann': 1}), \"UPDATE acct SET balance = -1 WHERE name = 'ann'\")","False"],["ok(open_bank({'ann': 1}), \"INSERT INTO acct VALUES ('ann', 3)\")","False"]],
h:["con.execute(CREATE TABLE …); con.executemany('INSERT INTO acct VALUES (?, ?)', accounts.items())."],
sol:R`import sqlite3

def open_bank(accounts):
    con = sqlite3.connect(":memory:", isolation_level=None)
    con.execute("CREATE TABLE acct(name TEXT PRIMARY KEY, balance INTEGER NOT NULL CHECK (balance >= 0))")
    con.executemany("INSERT INTO acct VALUES (?, ?)", list(accounts.items()))
    return con`,
w:["Check balances in Python before every update.","Let a CHECK constraint guard the rule.",["Connect","Create the table with the CHECK","Insert the accounts"],"Forgetting the CHECK, so a bug can make a balance negative."]},
{id:"bdb-acid-2",d:"M",t:"An atomic transfer",p:`Write <code>transfer(con, src, dst, amount)</code>: inside <code>BEGIN</code> … <code>COMMIT</code>, subtract from src and add to dst. If either account doesn't exist (an UPDATE changed 0 rows) or the CHECK fails, <code>ROLLBACK</code> and return False; otherwise return True.`,
sig:"transfer(con, src, dst, amount)",st:R`def transfer(con, src, dst, amount):
    pass`,
T:[["(lambda c: (transfer(c, 'ann', 'bob', 30), bal(c)))(open_bank({'ann': 100, 'bob': 0}))","(True, {'ann': 70, 'bob': 30})"],["(lambda c: (transfer(c, 'ann', 'bob', 300), bal(c)))(open_bank({'ann': 100, 'bob': 0}))","(False, {'ann': 100, 'bob': 0})"],["(lambda c: (transfer(c, 'ann', 'zed', 10), bal(c)))(open_bank({'ann': 100, 'bob': 0}))","(False, {'ann': 100, 'bob': 0})"],["(lambda c: (transfer(c, 'bob', 'ann', 0), bal(c)))(open_bank({'ann': 1, 'bob': 0}))","(True, {'ann': 1, 'bob': 0})"]],
h:["cur = con.execute('UPDATE … WHERE name = ?', …); cur.rowcount tells you how many rows changed.","Wrap the updates in try/except sqlite3.IntegrityError."],
sol:R`def transfer(con, src, dst, amount):
    con.execute("BEGIN")
    try:
        a = con.execute("UPDATE acct SET balance = balance - ? WHERE name = ?", (amount, src)).rowcount
        b = con.execute("UPDATE acct SET balance = balance + ? WHERE name = ?", (amount, dst)).rowcount
        if a != 1 or b != 1:
            con.execute("ROLLBACK")
            return False
        con.execute("COMMIT")
        return True
    except sqlite3.IntegrityError:
        con.execute("ROLLBACK")
        return False`,
w:["Two separate autocommitted updates (a crash in between loses money).","One transaction around both.",["BEGIN","Both updates, check rowcount","COMMIT, or ROLLBACK on any problem"],"Returning on an error without ROLLBACK leaves the transaction open."]},
{id:"bdb-acid-3",d:"M",t:"A batch of transfers, all or nothing",p:`Payroll runs many transfers that must all happen or none. Write <code>batch(con, transfers)</code> for a list of <code>(src, dst, amount)</code>: do them all inside <b>one</b> transaction; if any of them fails (missing account or CHECK), roll back everything and return False.`,
sig:"batch(con, transfers)",st:R`def batch(con, transfers):
    pass`,
T:[["(lambda c: (batch(c, [('ann', 'bob', 10), ('ann', 'cy', 20)]), bal(c)))(open_bank({'ann': 100, 'bob': 0, 'cy': 0}))","(True, {'ann': 70, 'bob': 10, 'cy': 20})"],["(lambda c: (batch(c, [('ann', 'bob', 10), ('bob', 'cy', 50)]), bal(c)))(open_bank({'ann': 100, 'bob': 0, 'cy': 0}))","(False, {'ann': 100, 'bob': 0, 'cy': 0})"],["(lambda c: (batch(c, [('ann', 'bob', 60), ('bob', 'cy', 50)]), bal(c)))(open_bank({'ann': 100, 'bob': 0, 'cy': 0}))","(True, {'ann': 40, 'bob': 10, 'cy': 50})"],["(lambda c: (batch(c, []), bal(c)))(open_bank({'ann': 1}))","(True, {'ann': 1})"]],
h:["Same body as transfer, but BEGIN once before the loop and COMMIT once after it.","Order matters: bob can pay cy only after receiving from ann."],
sol:R`def batch(con, transfers):
    con.execute("BEGIN")
    try:
        for src, dst, amount in transfers:
            a = con.execute("UPDATE acct SET balance = balance - ? WHERE name = ?", (amount, src)).rowcount
            b = con.execute("UPDATE acct SET balance = balance + ? WHERE name = ?", (amount, dst)).rowcount
            if a != 1 or b != 1:
                con.execute("ROLLBACK")
                return False
        con.execute("COMMIT")
        return True
    except sqlite3.IntegrityError:
        con.execute("ROLLBACK")
        return False`,
w:["Call transfer() in a loop (each commits on its own: a failure halfway leaves half the payroll paid).","One transaction for the whole batch.",["BEGIN once","Every transfer","COMMIT once, or ROLLBACK all"],"Committing inside the loop."]}]);
}

SER("bdb.isolation", {c:"db.isolation", tp:"sql", sn:"A like counter under concurrency"}, [
{id:"bdb-isolation-1",d:"E",t:"The counter that loses updates",p:`Requests update a counter by reading it into a local variable and later writing local + delta. A schedule interleaves steps <code>(tx, "read")</code> and <code>(tx, "write", delta)</code>. Write <code>naive(schedule, start)</code> returning the final counter.`,
sig:"naive(schedule, start)",st:R`def naive(schedule, start):
    pass`,
T:[["naive([(1, 'read'), (1, 'write', 1), (2, 'read'), (2, 'write', 1)], 10)","12"],["naive([(1, 'read'), (2, 'read'), (1, 'write', 1), (2, 'write', 1)], 10)","11"],["naive([], 3)","3"]],
h:["local[tx] = value on read; value = local[tx] + delta on write."],
sol:R`def naive(schedule, start):
    value, local = start, {}
    for step in schedule:
        if step[1] == "read":
            local[step[0]] = value
        else:
            value = local[step[0]] + step[2]
    return value`,
w:["Assume requests never overlap.","Simulate the interleaving step by step.",["Read into a local","Write local + delta"],"Test 2 shows the lost update: 11, not 12."]},
{id:"bdb-isolation-2",d:"M",t:"Optimistic concurrency with versions",p:`A row has a version number (starting at 0). A read remembers (value, version). A write succeeds only if the row's version is still the one the transaction read: then value = read value + delta and the version goes up by 1. Otherwise the write fails. Write <code>optimistic(schedule, start)</code> returning <code>(value, failed)</code> with failed the sorted list of transactions whose write failed.`,
sig:"optimistic(schedule, start)",st:R`def optimistic(schedule, start):
    pass`,
T:[["optimistic([(1, 'read'), (2, 'read'), (1, 'write', 1), (2, 'write', 1)], 10)","(11, [2])"],["optimistic([(1, 'read'), (1, 'write', 1), (2, 'read'), (2, 'write', 1)], 10)","(12, [])"],["optimistic([(1, 'read'), (2, 'read'), (3, 'read'), (3, 'write', 5), (1, 'write', 1), (2, 'write', 1)], 0)","(5, [1, 2])"]],
h:["local[tx] = (value, version).","On write compare version with local[tx][1]."],
sol:R`def optimistic(schedule, start):
    value, version, local, failed = start, 0, {}, []
    for step in schedule:
        tx = step[0]
        if step[1] == "read":
            local[tx] = (value, version)
        elif local[tx][1] == version:
            value, version = local[tx][0] + step[2], version + 1
        else:
            failed.append(tx)
    return (value, sorted(failed))`,
w:["Lock the row on every read (slow when conflicts are rare).","Check a version number at write time.",["Remember the version read","Write only if unchanged","Record failures"],"Bumping the version on a failed write."]},
{id:"bdb-isolation-3",d:"M",t:"Retry the failed transactions",p:`Write <code>with_retries(schedule, start)</code>: run optimistic, then re-run each failed transaction (in sorted order) as a fresh read followed by its write with the same delta. Return the final value, which should now equal start plus every delta.`,
sig:"with_retries(schedule, start)",st:R`def with_retries(schedule, start):
    pass`,
T:[["with_retries([(1, 'read'), (2, 'read'), (1, 'write', 1), (2, 'write', 1)], 10)","12"],["with_retries([(1, 'read'), (2, 'read'), (3, 'read'), (3, 'write', 5), (1, 'write', 1), (2, 'write', 1)], 0)","7"],["with_retries([], 4)","4"]],
h:["delta_of = {tx: delta for each write step}.","After optimistic, add each failed transaction's delta (a fresh read sees the current value, so the write simply succeeds)."],
sol:R`def with_retries(schedule, start):
    value, failed = optimistic(schedule, start)
    delta_of = {s[0]: s[2] for s in schedule if s[1] == "write"}
    retry = []
    for tx in failed:
        retry += [(tx, "read"), (tx, "write", delta_of[tx])]
    value, _ = optimistic(retry, value)
    return value`,
w:["Give up on conflicts (likes go missing).","Retry the failed transactions from a fresh read.",["Run optimistically","Collect the failed deltas","Replay them"],"Retrying with the old read value: that's the lost update again."]}]);

SER("bdb.mvcc", {c:"db.mvcc", tp:"sql", sn:"A tiny MVCC store"}, [
{id:"bdb-mvcc-1",d:"E",t:"Writes that add versions",p:`The store maps key → list of versions <code>[value, created_tx, deleted_tx]</code> (deleted_tx None while current). Write <code>put(store, key, value, tx)</code>: mark the key's current version as deleted by tx (if there is one), append <code>[value, tx, None]</code>, and return the store (modify it in place).`,
sig:"put(store, key, value, tx)",st:R`def put(store, key, value, tx):
    pass`,
T:[["put({}, 'x', 'a', 1)","{'x': [['a', 1, None]]}"],["put(put({}, 'x', 'a', 1), 'x', 'b', 2)","{'x': [['a', 1, 2], ['b', 2, None]]}"],["put(put({}, 'x', 'a', 1), 'y', 'z', 2)","{'x': [['a', 1, None]], 'y': [['z', 2, None]]}"]],
h:["versions = store.setdefault(key, []); if versions and versions[−1][2] is None: versions[−1][2] = tx."],
sol:R`def put(store, key, value, tx):
    versions = store.setdefault(key, [])
    if versions and versions[-1][2] is None:
        versions[-1][2] = tx
    versions.append([value, tx, None])
    return store`,
w:["Overwrite the value.","Close the old version and append a new one.",["Find the current version","Mark it deleted by tx","Append the new version"],"Forgetting to close the previous version, so two versions look current."]},
{id:"bdb-mvcc-2",d:"M",t:"Which version does a snapshot see?",p:`A snapshot is the set of transaction ids that had committed when it was taken. Write <code>get(store, key, snapshot)</code>: return the value of the newest version created by a transaction in the snapshot and not deleted by a transaction in the snapshot; None if there is none.`,
sig:"get(store, key, snapshot)",st:R`def get(store, key, snapshot):
    pass`,
setup:R`S = {"x": [["a", 1, 3], ["b", 3, 5], ["c", 5, None]], "y": [["q", 4, None]]}`,
T:[["get(S, 'x', {1})","'a'"],["get(S, 'x', {1, 3})","'b'"],["get(S, 'x', {1, 3, 5})","'c'"],["get(S, 'y', {1, 3})","None"],["get(S, 'x', {1, 5})","'c'"]],
h:["Walk versions newest first; check created in snapshot and (deleted is None or deleted not in snapshot)."],
sol:R`def get(store, key, snapshot):
    for value, created, deleted in reversed(store.get(key, [])):
        if created in snapshot and (deleted is None or deleted not in snapshot):
            return value
    return None`,
w:["Return the newest version (it may be uncommitted).","The newest version visible to this snapshot.",["Newest first","Creator committed in the snapshot","Deleter not in the snapshot"],"Treating 'deleted by an uncommitted transaction' as deleted."]},
{id:"bdb-mvcc-3",d:"M",t:"Vacuum old versions",p:`Old versions pile up. Write <code>vacuum(store, oldest)</code>: <code>oldest</code> is the snapshot of the oldest transaction still running. A version can be removed when its deleted_tx is in that snapshot (every running transaction already sees the newer version). Remove such versions in place and return how many were removed.`,
sig:"vacuum(store, oldest)",st:R`def vacuum(store, oldest):
    pass`,
T:[["(lambda s: (vacuum(s, {1, 3}), s))({'x': [['a', 1, 3], ['b', 3, 5], ['c', 5, None]]})","(1, {'x': [['b', 3, 5], ['c', 5, None]]})"],["(lambda s: (vacuum(s, {1, 3, 5}), get(s, 'x', {1, 3, 5})))({'x': [['a', 1, 3], ['b', 3, 5], ['c', 5, None]]})","(2, 'c')"],["vacuum({'x': [['a', 1, None]]}, {1})","0"],["(lambda s: (vacuum(s, {1}), get(s, 'x', {1})))(put(put({}, 'x', 'a', 1), 'x', 'b', 2))","(0, 'a')"]],
h:["keep = [v for v in versions if v[2] is None or v[2] not in oldest]."],
sol:R`def vacuum(store, oldest):
    removed = 0
    for key, versions in store.items():
        keep = [v for v in versions if v[2] is None or v[2] not in oldest]
        removed += len(versions) - len(keep)
        store[key] = keep
    return removed`,
w:["Delete every old version immediately (a running snapshot may still need it).","Remove versions no running snapshot can see.",["For each key","Drop versions deleted by a tx visible to the oldest snapshot","Count them"],"A long-running transaction keeps oldest small, so nothing can be vacuumed: that's table bloat."]}]);

SER("bdb.nosql", {c:"db.nosql", tp:"sql", sn:"Chat messages on a wide-column store"}, [
{id:"bdb-nosql-1",d:"E",t:"Partition key for chat messages",p:`One partition per chat would grow forever, so messages are bucketed by time. Write <code>partition(chat, ts, bucket)</code> returning the partition key <code>"chat#n"</code> where n = ts // bucket.`,
sig:"partition(chat, ts, bucket)",st:R`def partition(chat, ts, bucket):
    pass`,
T:[["partition('c1', 125, 100)","'c1#1'"],["partition('c1', 99, 100)","'c1#0'"],["partition('team', 0, 3600)","'team#0'"]],
h:["f'{chat}#{ts // bucket}'."],
sol:R`def partition(chat, ts, bucket):
    return f"{chat}#{ts // bucket}"`,
w:["Partition by message id (a chat's messages scatter everywhere).","Chat id plus a time bucket.",["Integer-divide the time","Join with #"],"Partitioning by chat alone: a busy chat's partition grows without limit."]},
{id:"bdb-nosql-2",d:"E",t:"Store messages by partition",p:`Write <code>store(messages, bucket)</code> for a list of <code>(chat, ts, text)</code>: return a dict partition key → list of <code>(ts, text)</code> sorted newest first (the clustering order).`,
sig:"store(messages, bucket)",st:R`def store(messages, bucket):
    pass`,
T:[["store([('c1', 5, 'hi'), ('c1', 150, 'yo'), ('c1', 20, 'ok')], 100)","{'c1#0': [(20, 'ok'), (5, 'hi')], 'c1#1': [(150, 'yo')]}"],["store([('a', 1, 'x'), ('b', 1, 'y')], 10)","{'a#0': [(1, 'x')], 'b#0': [(1, 'y')]}"],["store([], 10)","{}"]],
h:["table.setdefault(partition(...), []).append((ts, text)); then sort each list with reverse=True."],
sol:R`def store(messages, bucket):
    table = {}
    for chat, ts, text in messages:
        table.setdefault(partition(chat, ts, bucket), []).append((ts, text))
    for rows in table.values():
        rows.sort(reverse=True)
    return table`,
w:["One big list for everything.","Group by partition, sort within it.",["Compute the partition","Append","Sort newest first"],"Sorting oldest first: then 'latest messages' needs to read the whole partition."]},
{id:"bdb-nosql-3",d:"M",t:"The latest n messages",p:`Write <code>latest(table, chat, now, bucket, n)</code>: read partitions starting from now's bucket and moving back one bucket at a time (down to bucket 0) until you have n messages. Return <code>(texts, partitions_read)</code>: up to n texts, newest first, and how many partitions you read.`,
sig:"latest(table, chat, now, bucket, n)",st:R`def latest(table, chat, now, bucket, n):
    pass`,
T:[["latest(store([('c1', 5, 'hi'), ('c1', 150, 'yo'), ('c1', 20, 'ok')], 100), 'c1', 180, 100, 2)","(['yo', 'ok'], 2)"],["latest(store([('c1', 5, 'hi'), ('c1', 150, 'yo'), ('c1', 20, 'ok')], 100), 'c1', 180, 100, 5)","(['yo', 'ok', 'hi'], 2)"],["latest(store([('c1', 5, 'hi')], 100), 'c1', 350, 100, 1)","(['hi'], 4)"],["latest({}, 'c1', 10, 100, 3)","([], 1)"]],
h:["b = now // bucket; while b >= 0 and len(out) < n: read table.get(f'{chat}#{b}', []); b −= 1."],
sol:R`def latest(table, chat, now, bucket, n):
    out, b, reads = [], now // bucket, 0
    while b >= 0 and len(out) < n:
        out += [text for _, text in table.get(f"{chat}#{b}", [])]
        reads += 1
        b -= 1
    return (out[:n], reads)`,
w:["Scan every partition of the table.","Walk back bucket by bucket from now.",["Start at now's bucket","Read until you have n","Count the reads"],"Empty buckets still cost a read: very small buckets make quiet chats slow."]}]);

SER("bdb.lsm", {c:"db.lsm", tp:"sql", sn:"A mini LSM tree", setup:R`def new(limit):
    return {"mem": {}, "tables": [], "limit": limit}`}, [
{id:"bdb-lsm-1",d:"E",t:"LSM writes and flushes",p:`The database is a dict <code>{"mem": {}, "tables": [], "limit": n}</code> (made by <code>new(n)</code>). Write <code>put(db, key, value)</code>: store the write in mem (value None means delete: keep it as a tombstone); when mem holds <code>limit</code> keys, flush it: append <code>sorted(mem.items())</code> to tables (newest last) and empty mem. Return db.`,
sig:"put(db, key, value)",st:R`def put(db, key, value):
    pass`,
T:[["put(new(2), 'b', 1)","{'mem': {'b': 1}, 'tables': [], 'limit': 2}"],["put(put(new(2), 'b', 1), 'a', 2)","{'mem': {}, 'tables': [[('a', 2), ('b', 1)]], 'limit': 2}"],["put(put(put(new(2), 'b', 1), 'b', 3), 'c', None)","{'mem': {}, 'tables': [[('b', 3), ('c', None)]], 'limit': 2}"]],
h:["db['mem'][key] = value; if len(db['mem']) >= db['limit']: flush."],
sol:R`def put(db, key, value):
    db["mem"][key] = value
    if len(db["mem"]) >= db["limit"]:
        db["tables"].append(sorted(db["mem"].items()))
        db["mem"] = {}
    return db`,
w:["Write each change straight into a sorted file (random writes).","Buffer in memory, flush sorted runs.",["Write to mem","Flush when full","Newest table last"],"Deleting the key from mem instead of writing a tombstone."]},
{id:"bdb-lsm-2",d:"M",t:"LSM reads",p:`Write <code>get(db, key)</code>: look in mem first, then the tables from newest to oldest; the first place that has the key wins (a tombstone means None). Return None if the key is nowhere.`,
sig:"get(db, key)",st:R`def get(db, key):
    pass`,
T:[["get(put(put(put(new(2), 'a', 1), 'b', 2), 'a', 9), 'a')","9"],["get(put(put(put(new(2), 'a', 1), 'b', 2), 'a', None), 'a')","None"],["get(put(put(put(new(1), 'a', 1), 'a', 2), 'b', 3), 'a')","2"],["get(new(3), 'z')","None"]],
h:["Tables are sorted lists of pairs: dict(table) is simplest (or bisect for speed)."],
sol:R`def get(db, key):
    if key in db["mem"]:
        return db["mem"][key]
    for table in reversed(db["tables"]):
        d = dict(table)
        if key in d:
            return d[key]
    return None`,
w:["Search the oldest table first (returns stale values).","Newest first, stop at the first hit.",["mem","Tables newest first","Tombstone → None"],"Skipping a tombstone and returning an older value."]},
{id:"bdb-lsm-3",d:"M",t:"LSM compaction",p:`Write <code>compact(db)</code>: merge all tables into one sorted table keeping the newest value per key and dropping tombstones (it's the only table left, so nothing older can resurface). Replace db["tables"] with that single table (or an empty list if nothing is left) and return its length. mem is untouched.`,
sig:"compact(db)",st:R`def compact(db):
    pass`,
T:[["(lambda d: (compact(d), d['tables']))(put(put(put(put(new(2), 'a', 1), 'b', 2), 'a', None), 'c', 3))","(2, [[('b', 2), ('c', 3)]])"],["(lambda d: (compact(d), get(d, 'b')))(put(put(put(put(new(1), 'a', 1), 'b', 2), 'b', 5), 'a', 4))","(2, 5)"],["(lambda d: (compact(d), d['tables']))(new(2))","(0, [])"]],
h:["merged = {}; for table in db['tables'] (oldest first): merged.update(table).","Drop keys whose value is None; sort."],
sol:R`def compact(db):
    merged = {}
    for table in db["tables"]:
        merged.update(dict(table))
    live = sorted((k, v) for k, v in merged.items() if v is not None)
    db["tables"] = [live] if live else []
    return len(live)`,
w:["Never compact (reads check more and more tables).","Merge tables, newest wins, drop tombstones.",["Merge oldest to newest","Drop tombstones","Keep one table"],"Dropping tombstones while older tables still exist would bring deleted keys back."]}]);

{
const KY_H = R`import sqlite3

def fresh(ddl):
    con = sqlite3.connect(":memory:")
    con.execute("PRAGMA foreign_keys = ON")
    con.executescript(ddl)
    return con

def attempt(ddl, statements):
    con, out = fresh(ddl), []
    for s in statements:
        try:
            con.execute(s)
            out.append("ok")
        except sqlite3.IntegrityError:
            out.append("rejected")
    return out
`;
SER("bdb.keys", {c:"db.keys", tp:"sql", sn:"Constraints for a shop", setup:KY_H}, [
{id:"bdb-keys-1",d:"E",t:"Constraints on a users table",p:`Write <code>schema()</code> returning SQL for <code>users(id, email, age)</code>: id is an INTEGER PRIMARY KEY, email is TEXT that must be present and unique, age is an INTEGER that must be at least 13 when given. The helper <code>attempt(ddl, statements)</code> runs each statement and reports "ok" or "rejected".`,
sig:"schema()",st:R`def schema():
    return """
    CREATE TABLE users(...);
    """`,
T:[["attempt(schema(), [\"INSERT INTO users VALUES (1, 'a@x', 20)\", \"INSERT INTO users VALUES (2, 'a@x', 30)\"])","['ok', 'rejected']"],["attempt(schema(), [\"INSERT INTO users VALUES (1, NULL, 20)\", \"INSERT INTO users VALUES (2, 'b@x', 12)\", \"INSERT INTO users VALUES (3, 'c@x', NULL)\"])","['rejected', 'rejected', 'ok']"],["attempt(schema(), [\"INSERT INTO users VALUES (1, 'a@x', 20)\", \"INSERT INTO users VALUES (1, 'b@x', 20)\"])","['ok', 'rejected']"]],
h:["email TEXT NOT NULL UNIQUE, age INTEGER CHECK (age >= 13).","A CHECK passes when the value is NULL."],
sol:R`def schema():
    return """
    CREATE TABLE users(id INTEGER PRIMARY KEY,
                       email TEXT NOT NULL UNIQUE,
                       age INTEGER CHECK (age >= 13));
    """`,
w:["Validate in application code only.","Declare the rules in the table.",["PRIMARY KEY","NOT NULL UNIQUE","CHECK"],"Forgetting NOT NULL: UNIQUE alone allows many NULL emails."]},
{id:"bdb-keys-2",d:"M",t:"Orders that belong to users",p:`Write <code>schema2()</code> returning the SQL of <code>schema()</code> (given: the users table) plus <code>orders(id, user_id, amount)</code>: id INTEGER PRIMARY KEY; user_id INTEGER NOT NULL referencing users(id) so that deleting a user deletes their orders (<code>ON DELETE CASCADE</code>); amount INTEGER NOT NULL greater than 0.`,
sig:"schema2()",st:R`def schema2():
    return schema() + """
    CREATE TABLE orders(...);
    """`,
T:[["attempt(schema2(), [\"INSERT INTO users VALUES (1, 'a@x', 20)\", 'INSERT INTO orders VALUES (1, 1, 5)', 'INSERT INTO orders VALUES (2, 99, 5)', 'INSERT INTO orders VALUES (3, 1, 0)'])","['ok', 'ok', 'rejected', 'rejected']"],["(lambda c: (c.execute(\"INSERT INTO users VALUES (1, 'a@x', 20)\"), c.execute('INSERT INTO orders VALUES (1, 1, 5)'), c.execute('DELETE FROM users WHERE id = 1'), c.execute('SELECT COUNT(*) FROM orders').fetchone()[0])[-1])(fresh(schema2()))","0"],["attempt(schema2(), ['INSERT INTO orders VALUES (1, NULL, 5)'])","['rejected']"]],
h:["user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE."],
sol:R`def schema2():
    return schema() + """
    CREATE TABLE orders(id INTEGER PRIMARY KEY,
                        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                        amount INTEGER NOT NULL CHECK (amount > 0));
    """`,
w:["Delete a user's orders by hand in every code path.","A foreign key with ON DELETE CASCADE.",["REFERENCES users(id)","ON DELETE CASCADE","CHECK (amount > 0)"],"In SQLite, foreign keys do nothing unless PRAGMA foreign_keys = ON (the helper turns it on)."]},
{id:"bdb-keys-3",d:"M",t:"A sign-up that can't register twice",p:`Write <code>signup(con, email, age)</code>: insert a user (let the id be assigned automatically) and return "ok"; if the email is already taken return "taken"; if any other rule fails (missing email, too young) return "invalid". Don't check with a SELECT first: let the constraint decide, then look at the error message.`,
sig:"signup(con, email, age)",st:R`def signup(con, email, age):
    pass`,
T:[["(lambda c: [signup(c, 'a@x', 20), signup(c, 'a@x', 30), signup(c, 'b@x', 10), signup(c, None, 20)])(fresh(schema2()))","['ok', 'taken', 'invalid', 'invalid']"],["(lambda c: [signup(c, 'z@x', None), signup(c, 'y@x', 13)])(fresh(schema2()))","['ok', 'ok']"],["(lambda c: (signup(c, 'q@x', 40), c.execute('SELECT id, email FROM users').fetchall()))(fresh(schema2()))","('ok', [(1, 'q@x')])"]],
h:["try: con.execute('INSERT INTO users(email, age) VALUES (?, ?)', (email, age)).","except sqlite3.IntegrityError as e: 'UNIQUE' in str(e) → 'taken'."],
sol:R`def signup(con, email, age):
    try:
        con.execute("INSERT INTO users(email, age) VALUES (?, ?)", (email, age))
        return "ok"
    except sqlite3.IntegrityError as e:
        return "taken" if "UNIQUE" in str(e) else "invalid"`,
w:["SELECT to see if the email exists, then INSERT (two requests can both pass the SELECT).","INSERT and let UNIQUE reject the duplicate.",["Insert with placeholders","Catch IntegrityError","Tell taken from invalid"],"Formatting the email into the SQL string (injection)."]}]);
}

SER("bdb.sqlinterview", {c:"db.sqlinterview", tp:"sql", sn:"An interview question set", setup:SQ_DB}, [
{id:"bdb-sqlinterview-1",d:"E",t:"SQL: duplicate emails",p:`Write <code>q1()</code>: every email that appears more than once in <code>people</code>, sorted.${SQ_DOC}`,
sig:"q1()",st:qst("q1"),
T:[["run(q1())","[('a@x.com',), ('b@x.com',)]"],["run(q1(), people=[(1, 'x'), (2, 'y')])","[]"],["run(q1(), people=[(1, 'x'), (2, 'x'), (3, 'x')])","[('x',)]"]],
h:["GROUP BY email HAVING COUNT(*) > 1."],
sol:R`def q1():
    return """
    SELECT email FROM people
    GROUP BY email HAVING COUNT(*) > 1
    ORDER BY email
    """`,
w:["Self join people on email (returns pairs, needs DISTINCT).","GROUP BY with HAVING.",["Group by email","Keep groups larger than 1","Sort"],"Returning an email three times when it appears three times."]},
{id:"bdb-sqlinterview-2",d:"M",t:"SQL: was the first order paid?",p:`Write <code>q2()</code>: the names of customers whose <b>first</b> order (earliest created, ties by lowest id) has status 'paid', sorted by name.${SQ_DOC}`,
sig:"q2()",st:qst("q2"),
T:[["run(q2())","[('Ann',), ('Bob',), ('Dev',)]"],["run(q2(), orders=[(1, 1, 5, '2024-01-02', 'paid'), (2, 1, 5, '2024-01-01', 'pending'), (3, 2, 5, '2024-01-01', 'paid'), (4, 2, 5, '2024-01-01', 'refunded')])","[('Bob',)]"],["run(q2(), orders=[])","[]"]],
h:["ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY created, id) AS rn in a CTE.","Keep rn = 1 AND status = 'paid', join customers."],
sol:R`def q2():
    return """
    WITH firsts AS (
        SELECT customer_id, status,
               ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY created, id) AS rn
        FROM orders)
    SELECT c.name FROM firsts f JOIN customers c ON c.id = f.customer_id
    WHERE f.rn = 1 AND f.status = 'paid'
    ORDER BY c.name
    """`,
w:["MIN(created) per customer, then join back (ties give two rows).","Number each customer's orders, keep number 1.",["ROW_NUMBER per customer","Filter rn = 1 and paid","Join names"],"Filtering status = 'paid' before numbering finds the first paid order instead."]},
{id:"bdb-sqlinterview-3",d:"H",t:"SQL: orders on consecutive days",p:`Write <code>q3()</code>: the names of customers who placed orders (any status) on two consecutive calendar days, sorted by name. Dates are 'YYYY-MM-DD' text; SQLite's <code>julianday()</code> turns them into day numbers.${SQ_DOC}`,
sig:"q3()",st:qst("q3"),
T:[["run(q3())","[]"],["run(q3(), orders=[(1, 1, 5, '2024-01-31', 'paid'), (2, 1, 5, '2024-02-01', 'paid'), (3, 2, 5, '2024-01-01', 'paid'), (4, 2, 5, '2024-01-03', 'paid')])","[('Ann',)]"],["run(q3(), orders=[(1, 3, 5, '2024-03-01', 'paid'), (2, 3, 5, '2024-03-02', 'pending'), (3, 3, 5, '2024-03-03', 'paid')])","[('Cara',)]"]],
h:["Self join orders a and b on the same customer with julianday(b.created) − julianday(a.created) = 1.","SELECT DISTINCT: a customer can have several such pairs."],
sol:R`def q3():
    return """
    SELECT DISTINCT c.name
    FROM orders a
    JOIN orders b ON b.customer_id = a.customer_id
                 AND julianday(b.created) - julianday(a.created) = 1
    JOIN customers c ON c.id = a.customer_id
    ORDER BY c.name
    """`,
w:["Compare the date strings' last two characters (breaks at month ends: test 2).","Turn dates into day numbers and look for a difference of 1.",["Self join on customer","Day difference = 1","DISTINCT names"],"Forgetting DISTINCT when a customer has a run of three days."]}]);
}
