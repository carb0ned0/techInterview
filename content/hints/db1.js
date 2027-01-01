// ==== db.intro ====
HZ("xe10",
"<code>executemany</code> runs one statement for every tuple in a list. Each <code>?</code> placeholder is filled, in order, from the tuple of parameters, and is always treated as a value, never as SQL. SQL aggregates such as SUM reduce a column to one value. Breaking a key or NOT NULL rule raises <code>sqlite3.IntegrityError</code>.",
"Insert the rows that were passed in. The first placeholder in the query is the city and the second the minimum. The total is the sum of the amount column. A duplicate id breaks the primary key, so catch the integrity error and report False.",
"Blanks: <code>rows</code>, <code>city</code>, <code>SUM</code>, <code>IntegrityError</code>.");
HZ("sq1",
"A table is a list of rows; <code>SELECT cols FROM t WHERE …</code> keeps the rows that match every condition and picks out some columns, in the original order.",
"Loop over the rows. A row matches when every column: value pair in <code>where</code> agrees with it (an empty where matches everything). For a match, build a tuple of the chosen columns.",
"For each row: if <code>all(row.get(k) == v for k, v in where.items())</code>, append <code>tuple(row[c] for c in cols)</code>. Return the list.");
HZ("zd7",
"A simple query is a pipeline: filter (WHERE), sort (ORDER BY), cut (LIMIT), then project the columns (SELECT). Doing them in that order is what a database does logically.",
"Filter with the function if one is given, sort with the column as the key (reverse for desc), slice to the limit, and finally turn each row into a tuple. \"*\" means every column, in the first row's key order.",
"out = rows passing where; if order_by, sort by r[order_by] with reverse=desc; if limit is not None, slice; cols = list(rows[0]) for [\"*\"] (if rows) else columns; return tuples of those columns.");
HZ("bdb-intro-1",
"A CSV's first line is the header (column names); each other line is a row. <code>dict(zip(names, values))</code> pairs them up; <code>str.isdigit()</code> tells whether a value is a whole number.",
"Split the text into lines and drop empty ones. The header gives the keys; every other line becomes a dict after converting all-digit values to int.",
"lines = non-empty lines; cols = lines[0].split(\",\"); for each other line, convert values with <code>int(v) if v.isdigit() else v</code> and append <code>dict(zip(cols, vals))</code>. Return the rows.");
HZ("bdb-intro-2",
"WHERE keeps the rows for which a condition holds. A dict that maps each operator string to a small function avoids a long if/elif chain.",
"Choose the comparison function once from the operator, then filter the rows with it, keeping their order.",
"test = {\"=\": lambda a, b: a == b, \"!=\": …, \"&lt;\": …, \"&gt;\": …}[op]; return <code>[r for r in rows if test(r[col], value)]</code>.");
HZ("ldb10",
"A log-structured store never overwrites: every set or delete is appended to a log, and an in-memory index maps each key to the position of its latest value. Compaction rewrites the log keeping only live entries.",
"set appends and points the index at the new position; del appends a tombstone and drops the key from the index; get follows the index into the log. Compaction builds a new log from the index's keys in sorted order and renumbers the index.",
"log, index, gets. set: index[k] = len(log); append (k, v). del: append (k, None); index.pop(k, None). get: log[index[k]][1] if k in index else None. compact: log = [(k, log[index[k]][1]) for k in sorted(index)]; rebuild the index. Return (gets, len(log)).");
HZ("bdb-intro-3",
"GROUP BY with COUNT(*) is counting rows per value of a column; ORDER BY 2 DESC, 1 sorts by the count (largest first) and then by the value.",
"Chain the given functions: parse the CSV, filter with where, then count each group value in a dict. Sort the items with a key of (−count, value).",
"counts = {}; for each filtered row, counts[row[group_col]] += 1 (starting at 0). Return <code>sorted(counts.items(), key=lambda kv: (-kv[1], kv[0]))</code>.");
HZ("ldb14",
"A query engine parses the SQL into parts (columns, conditions, order, limit) and then runs the same filter → sort → limit → project pipeline as any database. A regular expression with optional groups can pull the parts out; the <code>operator</code> module maps symbols to functions.",
"One regex captures the column list, the WHERE text, the ORDER BY column and direction, and the LIMIT. Split WHERE on \" AND \" and parse each condition into (column, op, value), where a quoted value is a string and anything else an int. Then apply the pipeline.",
"Match <code>SELECT (.+?) FROM \\w+(?: WHERE (.+?))?(?: ORDER BY (\\w+)(?: (ASC|DESC))?)?(?: LIMIT (\\d+))?$</code>. Parse conditions (put &lt;= and &gt;= before &lt; and &gt; in the regex). Filter with all conditions, sort if ordered (reverse for DESC), slice for LIMIT, and project: * means the first row's keys.");
// ==== db.sql ====
HZ("xe11",
"NULL means unknown, so <code>city != 'Paris'</code> is unknown (not true) when city is NULL, and those rows are dropped; <code>IS NULL</code> tests for missing values and <code>COALESCE</code> substitutes a default. ORDER BY can sort descending, and LIMIT … OFFSET … picks a page.",
"Show the city through COALESCE with 'unknown'. Keep rows whose city is not Paris, or whose city is missing. Sort by name. For the page, sort by price descending (then name) and skip the first 3 rows before taking 3.",
"Blanks: <code>COALESCE</code>, <code>!=</code>, <code>NULL</code>, <code>name</code>, <code>DESC</code>, <code>OFFSET</code>.");
HZ("sq2",
"A basic query is <code>SELECT columns FROM table WHERE condition ORDER BY column</code>. Text values go in single quotes.",
"Pick the name column from customers, keep rows whose city equals 'London', and sort by name (ascending is the default).",
"Read from customers, keep the rows whose city equals the text 'London' (in single quotes), select only the name column and sort by name.");
HZ("sq3",
"<code>ORDER BY col DESC</code> sorts from highest to lowest, and <code>LIMIT n</code> keeps only the first n rows of the sorted result.",
"Sort all products by price, highest first, then cut the result to the first three.",
"Select name and price from products, sort by price from highest to lowest, and keep only the first 3 rows.");
HZ("sq4",
"NULL means unknown, and any comparison with it (even <code>= NULL</code>) is unknown, which WHERE treats as false. The test for a missing value is <code>IS NULL</code>.",
"Filter customers with <code>city IS NULL</code> and sort the names.",
"Select names from customers where the city is missing, using the IS NULL test (not = NULL), and sort by name.");
HZ("bdb-sql-1",
"WHERE can combine conditions with AND; ORDER BY sorts ascending by default.",
"Keep products whose category is 'tech' and whose price is under 1000, then sort by price.",
"Select name and price from products, keep rows that are in the tech category AND cost less than 1000, and sort by price ascending.");
HZ("bdb-sql-2",
"<code>IN ('a', 'b')</code> tests membership in a list; <code>BETWEEN x AND y</code> is inclusive at both ends. ORDER BY can take several columns.",
"Filter on category IN the two names and price BETWEEN 40 AND 300; sort by price descending, then name.",
"Keep products whose category is in the list home, office (use IN) and whose price is between 40 and 300 inclusive (BETWEEN). Sort by price descending, then by name to break ties.");
HZ("bdb-sql-3",
"Paging uses <code>LIMIT n OFFSET m</code>: skip m rows, keep the next n. It only makes sense after a complete, deterministic ORDER BY.",
"Page 2 with 3 per page skips the first 3 rows. Sort by price descending and break ties by name so the pages are stable.",
"Sort all products by price descending with name as the tie-breaker, skip the first 3 rows with OFFSET, and take the next 3 with LIMIT.");
HZ("ldb11",
"<code>COALESCE(x, default)</code> returns x unless it is NULL. Dates stored as 'YYYY-MM-DD' text compare correctly as strings. ORDER BY can use a SELECT alias, because it runs after SELECT.",
"Filter on the join date, show the city through COALESCE with an alias, and sort by that alias first, then by name, so the 'unknown' rows sort among the cities by that word.",
"Filter customers to those who joined on or after 2023-03-01 (ISO dates compare correctly as text). Select the name and the city with COALESCE replacing a missing city by 'unknown', give that column an alias, and sort by the alias, then name.");
HZ("ldb15",
"<code>CASE WHEN … THEN … ELSE … END</code> computes a value per row and takes the first matching branch. A CASE can also appear in ORDER BY to impose a custom order that isn't alphabetical.",
"Label each order with a CASE on amount (≥ 150 large, ≥ 60 medium, else small) and drop refunded orders. To sort large → medium → small, ORDER BY a second CASE that maps the same ranges to 1, 2, 3, then amount descending, then id.",
"Drop refunded orders in WHERE. Build the size label with a CASE that checks the large threshold first, then the medium one, with ELSE for small. To sort large → medium → small (not alphabetically), order by a second CASE that maps the sizes to 1, 2, 3, then by amount descending and id.");
// ==== db.joins ====
HZ("xe12",
"An INNER JOIN drops rows with no match; a LEFT JOIN keeps them with NULLs. A condition on the right table of a LEFT JOIN belongs in ON, because in WHERE it filters out the NULL rows. SUM over no rows is NULL, and COALESCE turns NULL into a default.",
"Zoe has no manager, so the inner join loses her. In the anti-join, <code>o.status = 'pending'</code> in WHERE can never be true together with <code>o.id IS NULL</code>, so the query returns nothing: the status test must be part of the join. Customers without paid orders get SUM = None instead of 0.",
"Use <code>LEFT JOIN employees m</code>; move the status check into the ON clause (<code>ON o.customer_id = c.id AND o.status = 'pending'</code>) and keep only <code>WHERE o.id IS NULL</code>; select <code>COALESCE(SUM(o.amount), 0)</code>.");
HZ("sq5",
"A JOIN combines rows from two tables when the join condition holds, usually a foreign key equal to a primary key: here <code>orders.customer_id = customers.id</code>. Table aliases (<code>orders o</code>) keep column names short and unambiguous.",
"Join orders to customers on that condition; every order has a customer, so an inner join is right. Select the order id, the customer's name and the amount.",
"Give orders and customers short aliases, join them where the customer's id equals the order's customer_id, select the order id, customer name and amount, and sort by order id.");
HZ("bdb-joins-1",
"An inner join pairs each order with its customer through <code>orders.customer_id = customers.id</code>; WHERE then filters the joined rows.",
"Join orders to customers, keep only orders with status 'paid', and select the order id, the name and the amount.",
"Inner join orders to customers on the customer id, keep only paid orders in WHERE, select order id, name and amount, and sort by order id.");
HZ("sq6",
"A LEFT JOIN keeps every row of the left table and fills the right side with NULL when there is no match. That gives the anti-join: rows with no partner have a NULL right-side id.",
"Left-join customers to their orders and keep only the rows where the order id is NULL: those customers never ordered.",
"Start from customers and LEFT JOIN orders on the customer id. Customers with no orders get NULLs in the order columns, so keep rows where the order id IS NULL, select the name and sort.");
HZ("sq7",
"A self join uses the same table twice under two aliases, so a row can be compared with a related row of the same table, here an employee with their manager.",
"Alias employees as e (the employee) and m (the manager), join on <code>m.id = e.manager_id</code>, and compare the two salaries. People with no manager have no partner, so the inner join drops them, which is fine here.",
"Join employees to itself: one copy as the employee, a second copy as the manager, matched on manager id = manager's id. Keep rows where the employee's salary is greater than the manager's, select the employee's name and sort.");
HZ("sq8",
"To include customers with zero orders you need a LEFT JOIN. <code>COUNT(o.id)</code> counts only non-NULL values, so it gives 0 for a customer whose only row has NULLs, while <code>COUNT(*)</code> would give 1.",
"Left-join customers to orders, group by customer, and count the order ids. Group by the id as well as the name, in case two customers share a name. Sort by the count descending, then name.",
"LEFT JOIN customers to their orders so customers without orders stay. Group by the customer, count the order ids (not *, which would count the NULL row as 1), then sort by that count descending and name.");
HZ("bdb-joins-2",
"An anti-join with a condition: in a LEFT JOIN, a condition on the right table placed in ON only limits which rows can match, while in WHERE it would remove the unmatched rows.",
"Left-join customers to their <b>paid</b> orders (status in the ON clause). Customers left with a NULL order id have no paid order at all.",
"LEFT JOIN customers to orders with both conditions in ON: same customer AND status paid. Then keep rows where the order id IS NULL. (Putting the status test in WHERE instead would remove the NULL rows you want.)");
HZ("bdb-joins-3",
"A self join pairs rows of the same table. To list each unordered pair once, require <code>a.id &lt; b.id</code>, which also stops a row pairing with itself. NULL = NULL isn't true, so missing cities never match.",
"Join customers a and b on the same city with a.id smaller than b.id, then sort by both names.",
"Join customers to itself on equal city. Require the first copy's id to be smaller than the second's, which removes self-pairs and keeps each pair once. Select both names and sort by the first, then the second. NULL cities never match, so Eve drops out by herself.");
HZ("ldb16",
"\"Best row per group\" is solved with <code>ROW_NUMBER() OVER (PARTITION BY group ORDER BY …)</code> and keeping row 1. To keep customers who have no such row, LEFT JOIN from customers, putting <code>rn = 1</code> in the ON clause.",
"In a CTE, rank each customer's paid orders by amount descending, then created, then id. Left-join customers to that CTE on the customer id and rn = 1, so customers without paid orders get NULLs.",
"Step 1: in a CTE, number each customer's paid orders with ROW_NUMBER, biggest amount first (earlier date, then id, breaking ties). Step 2: LEFT JOIN customers to that CTE on the customer id, putting the condition rn = 1 inside the ON clause so customers with no paid orders keep a row of NULLs. Step 3: sort by customer id.");
// ==== db.groupby ====
HZ("xe13",
"WHERE filters single rows before grouping; GROUP BY makes one group per value; HAVING filters whole groups using aggregates. COUNT(*) counts rows, and COUNT(DISTINCT col) counts different values.",
"The salary ≥ 100 test is about each employee, so it goes in WHERE; then group by department. The average-above-120 test is about the group, so it goes in HAVING. For buyers per day, count distinct customer ids, so repeat customers count once.",
"Blanks: <code>COUNT</code>, <code>WHERE</code>, <code>dept</code>, <code>HAVING</code>, <code>DISTINCT</code>.");
HZ("bdb-groupby-1",
"GROUP BY a column plus COUNT(*) gives the number of rows for each value.",
"Group orders by status and count each group, sorted by status.",
"Group orders by status, select the status and the row count, and sort by status.");
HZ("sq11",
"Several aggregates can be computed in one pass over each group: COUNT, MIN, MAX and AVG. ROUND(x, 1) rounds to one decimal.",
"Group the products by category and select the category with each of the four aggregates of price.",
"Group products by category. For each group select the category, the row count, the minimum and maximum price, and the average price rounded to 1 decimal. Sort by category.");
HZ("sq9",
"GROUP BY makes one output row per value of a column, and an aggregate such as SUM combines each group's rows. WHERE filters rows before grouping.",
"Keep only paid orders, group them by customer, sum each group's amounts, and sort by that sum descending (ORDER BY can use the alias).",
"Keep paid orders with WHERE, group by customer, sum the amounts under an alias, and sort by that total, highest first.");
HZ("sq10",
"HAVING filters groups after aggregation, the way WHERE filters rows before it. COUNT(*) counts the rows in each group.",
"Filter to paid orders, group by customer, and keep groups with at least two rows.",
"Keep paid orders with WHERE, group by customer, keep groups whose row count is at least 2 with HAVING, and sort by customer id.");
HZ("bdb-groupby-2",
"One GROUP BY can compute several aggregates. COUNT(DISTINCT col) counts different values, so a customer who ordered twice that day counts once.",
"Filter to paid orders, group by the date, and select the sum of amounts and the number of distinct customers.",
"Keep paid orders, group by the created date, and for each day select the date, the summed amount and the number of distinct customer ids. Sort by date.");
HZ("ldb12",
"A condition on an aggregate (a group's total) must go in HAVING, because WHERE runs before the groups exist.",
"Group all orders by status, count and sum each group, keep groups whose sum is at least 100, and sort by the total descending, then status.",
"Group all orders by status (no WHERE). Select the status, the row count and the summed amount under an alias. Keep groups whose sum is at least 100 with HAVING, and sort by the total descending, then status.");
HZ("bdb-groupby-3",
"A share of the total needs the grand total next to each group's total: a scalar subquery <code>(SELECT SUM(…) …)</code> returns one value usable in every row. Multiply by 100.0 so the division isn't integer division.",
"Group paid orders by customer for each total, divide by the subquery's total of all paid orders, multiply by 100.0 and round to 1 decimal. Sort by total descending, then customer id.",
"Keep paid orders and group by customer. Select the customer's sum, and the share: 100.0 times that sum divided by a scalar subquery that sums all paid orders (use 100.0 so the division isn't integer division), rounded to 1 decimal. Sort by total descending, then customer id.");
HZ("ldb17",
"To keep groups with no matching facts, start from the table listing every member (customers) and LEFT JOIN the facts, filtering the facts in ON. A join can repeat a customer once per order, so count customers with <code>COUNT(DISTINCT c.id)</code>. SUM over nothing is NULL, so wrap it in COALESCE.",
"Left-join customers to their paid orders. Group by the city with NULL replaced by 'unknown' (group by the same COALESCE expression). Per group: distinct customers, and the paid total or 0.",
"LEFT JOIN customers to orders with the paid condition inside ON, so customers with no paid orders still count. Group by the city with COALESCE turning NULL into 'unknown'. Count distinct customer ids (a customer with several orders appears on several rows), sum the amounts with COALESCE to 0, and sort by revenue descending, then city.");
// ==== db.er ====
HZ("xe16",
"In a one-to-many relationship the foreign key goes on the \"many\" side. A many-to-many relationship uses a junction table with a foreign key to each side and usually a composite primary key over the pair.",
"Customer → orders is one-to-many, so the reference belongs on orders, not customers. order_items is the junction between orders and products, so its two columns must point at those two tables, and the pair should be its primary key.",
"Fix 1: drop order_id from customers and add customer_id (NOT NULL, referencing customers) to orders, between id and created. Fix 2: make product_id reference products. Fix 3: add a PRIMARY KEY over (order_id, product_id) to order_items.");
HZ("bdb-er-1",
"Each entity becomes a table. In a one-to-many relationship the foreign key goes on the \"many\" side, written as <code>col INTEGER NOT NULL REFERENCES other(id)</code>.",
"One author writes many books, so books carries author_id pointing at authors. Both tables get an INTEGER PRIMARY KEY id, and the text columns get NOT NULL.",
"Return two CREATE TABLE statements in one string: authors with id and name, then books with id, title and author_id referencing authors(id), using the column types and constraints from the statement, in that column order.");
HZ("ldb3",
"Students and courses are linked through the junction table enrollments. LEFT JOIN keeps every student, and COUNT(e.course_id) counts only real matches (0 for none).",
"Go from students to enrollments with a LEFT JOIN, group per student and count the matched course ids. You don't need the courses table, because only the number is asked for.",
"From students LEFT JOIN enrollments on the student id; group by the student's id and name; select the name and the count of course ids; sort by name.");
HZ("bdb-er-2",
"A many-to-many relationship (books and members) needs a junction table with a foreign key to each side. Facts about the link itself, such as dates, live on the junction row. A composite primary key decides which rows count as duplicates.",
"loans links books and members. Because a member can borrow the same book again later, the pair alone can't be the key; adding loaned_on makes each loan unique.",
"Keep schema(). schema2 returns schema() plus a members table (id, name) and a loans table: book_id and member_id as NOT NULL references, three TEXT date columns, and a primary key over book id, member id and loan date.");
HZ("bdb-er-3",
"Joins follow the foreign keys you modelled: loans → members via member_id and loans → books via book_id. A missing value is tested with IS NULL, and ISO date strings compare correctly as text.",
"Start from loans, join members and books to get the name and title, and keep loans that are not returned and whose due date is before 2024-06-01.",
"From loans join members on the member id and books on the book id; filter returned_on IS NULL and due before '2024-06-01'; select member name, book title and due; sort by due, then name.");
HZ("sq18",
"A many-to-many relationship is stored in a junction table (here enrollments). A LEFT JOIN keeps rows with no match, and COUNT(column) ignores NULLs, so unmatched rows count 0.",
"Start from students so nobody is lost, LEFT JOIN their enrollments, group per student, and count the course ids from the joined side.",
"From students LEFT JOIN enrollments on the student id, group by the student's id and name, select the name and the count of course ids under an alias, and sort by that count descending, then name.");
HZ("sq19",
"\"Takes every course\" is relational division. A simple way: for each student, count the distinct courses they take, and compare that with the total number of courses from a scalar subquery.",
"Join students to enrollments, group per student, and keep the groups whose distinct course count equals the number of rows in courses.",
"Join students and enrollments, group by the student, use HAVING to compare COUNT(DISTINCT course id) with a subquery counting all courses, select the name and sort.");
// ==== db.keys ====
HZ("xe25",
"UNIQUE forbids duplicate values (on one column, or on a combination with <code>UNIQUE (a, b)</code>). <code>REFERENCES table(col)</code> declares a foreign key; CHECK (condition) enforces a rule on each row. SQLite's IntegrityError message names the constraint that failed, such as \"UNIQUE constraint failed: …\".",
"Team names need a single-column unique rule. team_id is a foreign key to teams. The role rule is a condition on the row. \"Once per team\" means the pair (team, email) is unique. join tells duplicates apart from other failures by looking for the unique-constraint word in the error text.",
"Blanks in order: the keyword for a unique column; the foreign-key keyword; the keyword for a row condition; the second column of the composite unique pair; the word that appears in a uniqueness error (in capitals).");
HZ("bdb-keys-1",
"PRIMARY KEY identifies each row. NOT NULL plus UNIQUE makes a value required and unrepeatable. CHECK (condition) rejects rows where the condition is false; a NULL makes it unknown, which passes, matching \"when given\".",
"id gets INTEGER PRIMARY KEY, email gets TEXT NOT NULL UNIQUE, and age gets INTEGER with a CHECK that it's at least 13.",
"Return one CREATE TABLE users statement with those three column definitions, in the order id, email, age.");
HZ("ldb9",
"Columns can serve as a key only if no two rows share the same combination of values in them, and no row has a missing (None) value there. A set of seen tuples catches duplicates in one pass.",
"Build each row's tuple of values for cols. Fail if it contains None or has been seen before; otherwise remember it.",
"seen = set(). For each row: key = tuple of its values for cols; if None is in key or key is in seen, return False; add key to seen. Return True.");
HZ("sq22",
"Column constraints: PRIMARY KEY identifies the row; NOT NULL makes a value required; UNIQUE forbids duplicates; CHECK (condition) enforces a rule; REFERENCES other(col) makes a foreign key.",
"Map each requirement to a constraint: id is the primary key, email is required and unique, age has a CHECK of at least 13, and team_id references teams(id).",
"Return a CREATE TABLE users statement with four columns, each with the constraints just listed, in the order id, email, age, team_id.");
HZ("bdb-keys-2",
"A foreign key is written <code>REFERENCES users(id)</code>; adding <code>ON DELETE CASCADE</code> deletes the referencing rows when the user is deleted. NOT NULL makes the reference required, and CHECK enforces amount &gt; 0.",
"schema2 returns schema() followed by a CREATE TABLE orders with id as the primary key, a required user_id referencing users with the cascade action, and a required positive amount.",
"schema2 returns schema() concatenated with the orders CREATE TABLE statement containing those three columns and their constraints.");
HZ("bdb-keys-3",
"Let the UNIQUE constraint detect duplicates: an INSERT that breaks a constraint raises sqlite3.IntegrityError, and its message says which kind failed (it contains \"UNIQUE\" for a duplicate).",
"Insert email and age (no id, so it's assigned). If it works, the answer is ok. If it raises IntegrityError, look at the message: a uniqueness failure means taken, anything else (NOT NULL, CHECK) means invalid.",
"In try: execute the INSERT with parameters and return 'ok'. In except IntegrityError as e: return 'taken' if 'UNIQUE' is in str(e), else 'invalid'.");
HZ("zd13",
"A candidate key is a set of columns whose combined values are unique for every row, with no smaller subset that also is. <code>itertools.combinations</code> lists the column sets of each size.",
"Try column sets from size 1 upwards. Skip any set that contains a key you already found (it wouldn't be minimal). A set is a key if the number of distinct value tuples equals the number of rows.",
"cols = sorted column names. For size from 1 to len(cols), for each combination: skip it if some found key is a subset of it; otherwise, if the set of value tuples over the rows has len(rows) elements, add it. Return the keys sorted.");
// ==== db.window ====
HZ("xe14",
"PARTITION BY restarts a window function for each group. ORDER BY inside OVER makes an aggregate cumulative (rows up to the current one); an empty OVER () means the whole result. LAG reads the previous row, LEAD the next.",
"The rank is computed across all employees instead of per department. <code>SUM(rev) OVER ()</code> gives the grand total on every row, not a running total. LEAD subtracts tomorrow's temperature instead of yesterday's.",
"Fix 1: add a PARTITION BY on the department to the RANK window. Fix 2: give the SUM window an ORDER BY on the day. Fix 3: switch LEAD to LAG, keeping the day ordering.");
HZ("bdb-window-1",
"DENSE_RANK gives tied rows the same rank and doesn't skip numbers afterwards (300, 200, 200, 100 → 1, 2, 2, 3).",
"Rank all employees by salary descending in one window (no partition), then sort by the rank and name.",
"Select name and salary, plus a DENSE_RANK whose window is ordered by salary, highest first (no PARTITION BY, since everyone is ranked together). Alias it and sort by that alias, then name.");
HZ("ldb1",
"<code>ROW_NUMBER() OVER (PARTITION BY a ORDER BY b)</code> numbers rows 1, 2, 3… separately for each value of a, in the order of b.",
"Partition by customer and order by the date, with the order id as tie-breaker. Sort the output by customer, then the number.",
"Select the customer id and order id, plus a ROW_NUMBER whose window is partitioned by customer and ordered by date, then order id. Give it an alias and sort by customer, then that alias.");
HZ("bdb-window-2",
"An aggregate with <code>OVER (PARTITION BY g)</code> computes the group's value and repeats it on every row of the group, so you can compare each row with its group.",
"Subtract the department's average salary (a window average partitioned by dept) from each salary and round to 1 decimal.",
"For each employee, take the salary minus a window AVG of salary partitioned by department, and round that to 1 decimal. Return name, dept and the difference, sorted by dept and then name.");
HZ("bdb-window-3",
"<code>LAG(col) OVER (ORDER BY …)</code> returns the previous row's value (NULL for the first row), which makes row-to-row differences easy.",
"Order the weather by day inside the window and subtract the previous temperature from the current one.",
"For each weather row, subtract LAG of the temperature (with the window ordered by day) from the current temperature. Return day, temp and that difference, sorted by day. The first day automatically gets NULL.");
HZ("sq12",
"A window function adds a value to each row without collapsing rows. <code>RANK() OVER (PARTITION BY g ORDER BY x DESC)</code> ranks rows within each group g; tied rows share a rank and the next rank is skipped.",
"Partition by category and order by price descending inside the window, then sort the whole output by category, rank and name.",
"Select category, name and price from products. Add a RANK column whose window is partitioned by category and ordered by price, highest first, and give it an alias. Finally sort by category, then that alias, then name.");
HZ("sq14",
"\"Top 1 per group\" is ROW_NUMBER over a partition, keeping row 1. Window functions can't be filtered in the same WHERE, so wrap the query in a subquery or CTE.",
"Number each department's employees by salary descending, with id as the tie-breaker so the smaller id wins. Keep rn = 1 in the outer query.",
"Inner query: every employee plus a ROW_NUMBER partitioned by department, ordered by salary (highest first) and then id. Outer query: keep the rows numbered 1 and sort by department.");
HZ("sq13",
"<code>SUM(x) OVER (ORDER BY day)</code> is a running total: each row sums everything up to and including itself. To get one row per day first, aggregate in a CTE.",
"A CTE groups paid orders by day with their revenue. The outer query adds the running sum of revenue ordered by day.",
"Step 1: a CTE that keeps only paid orders and groups them by their date, summing the amounts. Step 2: select from the CTE the day, its revenue and a window SUM of revenue ordered by day. Step 3: sort by day.");
HZ("ldb18",
"A frame clause limits a window to nearby rows: <code>ROWS BETWEEN 2 PRECEDING AND CURRENT ROW</code> means this row and the two before it, by row position (not by calendar). AVG over that frame is a moving average.",
"Aggregate paid orders into one row per day in a CTE. Then average revenue over the 3-row frame ordered by day, and round to 2 decimals. The first rows simply have shorter frames.",
"Step 1: a CTE of paid orders grouped by date with their summed revenue. Step 2: for each day, a window AVG of revenue ordered by day with a frame of the 2 preceding rows and the current row. Step 3: round it to 2 decimals and sort by day.");
// ==== db.cte ====
HZ("xe15",
"EXISTS (subquery) is true when the subquery returns at least one row. A recursive CTE needs WITH RECURSIVE and joins its anchor and its step with UNION ALL. A LEFT JOIN keeps every row of the left table.",
"\"No paid orders\" is NOT EXISTS with a correlated subquery. The calendar is a recursive CTE that adds one day per round, LEFT JOINed to the daily revenue so quiet days stay (as NULL, turned into 0 by COALESCE). The team walk adds employees whose manager is already in team.",
"Blanks in order: the existence keyword; the keyword that allows a CTE to refer to itself; the word after UNION that keeps every row; the join type that keeps all days; and the id column of the team alias.");
HZ("sq15",
"A scalar subquery returns a single value that you can compare against, such as <code>(SELECT MAX(salary) FROM employees)</code>. MAX over zero rows returns NULL, which is what this problem wants when there's no second salary.",
"The second highest distinct salary is the largest salary that is strictly smaller than the highest one. Duplicates of the top salary are automatically skipped by the strict comparison.",
"Inner query: the maximum salary. Outer query: the maximum of the salaries that are smaller than that value. If nothing is smaller, the outer MAX naturally returns NULL in a single row.");
HZ("bdb-cte-1",
"A CTE can hold one row per group (here, each department's average salary), which you then join back to the individual rows to compare them.",
"Join every employee to their own department's average from the CTE, and keep those whose salary is higher than it.",
"CTE: department and average salary, grouped by department. Main query: employees joined to the CTE on dept, keeping salary greater than the average; select the name and sort by it.");
HZ("ldb2",
"<code>WITH name AS (SELECT …)</code> defines a named result you can then select from and join like a table. It lets you compute totals first and filter them in a second, readable step.",
"The CTE sums the paid orders per customer. The main query joins those totals to customers to get the names and keeps totals above 150.",
"CTE totals: paid orders grouped by customer_id, with the summed amount. Main query: totals joined to customers on the id, filtered on total greater than 150, selecting the name and sorting by it.");
HZ("bdb-cte-2",
"WITH RECURSIVE lets a CTE refer to itself: an anchor query gives the first rows, and a step joined with UNION ALL repeatedly adds rows linked to the rows found so far.",
"Anchor: the people whose manager is Yan (id 2). Step: people whose manager is someone already in the CTE. The recursion stops by itself once a round finds no new reports.",
"Keep q1. q2: a recursive CTE with id and name, anchored on manager_id = 2, stepping by joining employees on manager id = CTE id. Select the names and sort them.");
HZ("sq17",
"A CTE (WITH name AS (…)) can compute a per-group value, such as an average per customer, and then be joined back to the detail rows like any table. A correlated subquery is the other option.",
"Compute each customer's average order amount in a CTE, join it to orders on customer_id, and compare each order's amount to its own customer's average.",
"CTE: customer_id and AVG(amount), grouped by customer. Main query: orders joined to the CTE on customer_id, keeping rows whose amount is greater than the average. Select the order id and sort by it.");
HZ("bdb-cte-3",
"A recursive CTE can walk <i>up</i> a tree as well as down, carrying values along. Text is joined with <code>||</code>, so a path can grow by one name each round.",
"Start one walk per employee with their name as the chain and their manager id as the next step. Each round looks up that manager, appends ' > ' and the manager's name, and moves to the manager's manager. A walk is complete when the next manager is NULL.",
"Anchor: every employee, keeping the starting name, the manager id and the chain (just the name). Step: join to employees on id = the stored manager id, keep the start, take that employee's manager id and append ' > ' plus their name. Finally keep rows whose manager id is NULL, select start and chain, and sort by start.");
HZ("sq16",
"A recursive CTE has an anchor query (the starting rows) and a recursive part, combined with UNION ALL, that joins the table to the CTE itself. Each round adds the rows linked to the previous round, until no new rows appear.",
"The anchor is the boss, the employee with no manager, at level 0. The recursive part finds employees whose manager_id is an id already in the CTE and gives them that row's level + 1.",
"Define the CTE with columns id, name and level. Anchor: employees whose manager is NULL with level 0. Step: join employees to the CTE on manager id = CTE id, selecting level + 1. Finally select name and level and sort by level, then name.");
