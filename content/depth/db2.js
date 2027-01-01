// ==== db.sqlinterview ====
MORE({id:"db.sqlinterview",
wk:{t:"The favourite film of each class: a whole question, from start to end",
h:`<p>The interviewer shows you two small tables and says: "The school is planning a film night. Which film does each class like best?"</p>
<p><b>classes:</b> 7a, 7b, 7c<br><b>votes:</b> 7a Moon, 7a Fog, 7a Moon, 7b Ice, 7b NULL, 7b Fog, 7b NULL</p>
<p>That sounds like a complete question. It isn't.</p>`,
steps:[
["1. The obvious way: write a query straight away", `<pre><code>SELECT class, film, MAX(COUNT(*))
FROM votes
GROUP BY class</code></pre>
<p>Many people begin like this. SQLite, PostgreSQL and MySQL all refuse it, because you can't take the MAX of a COUNT in one step. So people change a word here and a word there, and in the end something comes out that looks like an answer.</p>
<p>The query wants two things at once: count the votes, and compare the counts. And nobody has asked yet what the two votes without a film mean.</p>`],
["2. Ask three questions first", `<p>They are the same in nearly every SQL task: ties, missing values, empty groups. You ask, and the interviewer answers:</p>
<ul><li>"What if two films have the same number of votes?" Show both.</li><li>"Some votes have no film. Do they count?" No, leave them out.</li><li>"What about a class that hasn't voted?" It must still be in the list.</li></ul>
<p>Now you can write down the right answer before you write any SQL: 7a Moon, 7b Fog and Ice, 7c nothing. Later you compare your result with it.</p>`],
["3. Say the steps, and what one row is", `<p>"The best in each group" is a pattern that you know: rank, then filter. Here you have to count first. Say each step as a sentence, and add what <b>one row</b> of its result stands for. This is what you carry from step to step:</p>
<ol><li>Count the votes. One row is one film in one class.</li><li>Give each film its place within the class. One row is still one film in one class.</li><li>Start from the list of classes, and put the films in place 1 next to it. One row is one class with one favourite film, or with none.</li></ol>
<p>If you can't say what one row is, the step isn't clear yet.</p>`],
["4. Trace it", `<table class="trace"><tr><th>class</th><th>film</th><th>votes</th><th>place</th></tr>
<tr><td>7a</td><td>Moon</td><td>2</td><td>1</td></tr>
<tr><td>7a</td><td>Fog</td><td>1</td><td>2</td></tr>
<tr><td>7b</td><td>Fog</td><td>1</td><td>1</td></tr>
<tr><td>7b</td><td>Ice</td><td>1</td><td>1</td></tr></table>
<p>These are the first two steps. Class 7c isn't there, because it has nothing to count. The third step brings it back:</p>
<table class="trace"><tr><th>class</th><th>favourite film</th></tr>
<tr><td>7a</td><td>Moon</td></tr>
<tr><td>7b</td><td>Fog</td></tr>
<tr><td>7b</td><td>Ice</td></tr>
<tr><td>7c</td><td>NULL</td></tr></table>`],
["5. The code: one CTE for each step", `<pre><code class="py">import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE classes (name TEXT);
CREATE TABLE votes (class TEXT, film TEXT);
INSERT INTO classes VALUES ('7a'), ('7b'), ('7c');
INSERT INTO votes VALUES
  ('7a', 'Moon'), ('7a', 'Fog'), ('7a', 'Moon'), ('7b', 'Ice'),
  ('7b', NULL), ('7b', 'Fog'), ('7b', NULL);
""")

sql = """
WITH counted AS (
  SELECT class, film, COUNT(*) AS votes
  FROM votes
  WHERE film IS NOT NULL
  GROUP BY class, film
),
ranked AS (
  SELECT class, film,
         RANK() OVER (PARTITION BY class
                      ORDER BY votes DESC) AS place
  FROM counted
)
SELECT c.name, r.film
FROM classes c
LEFT JOIN ranked r ON r.class = c.name AND r.place = 1
ORDER BY c.name, r.film"""
rows = db.execute(sql).fetchall()
rows  # -&gt; [('7a', 'Moon'), ('7b', 'Fog'), ('7b', 'Ice'), ('7c', None)]</code></pre>
<p>It's the answer from step 2. The condition <code>r.place = 1</code> has to be in ON. In WHERE it would throw 7c out again, because its place is NULL.</p>`],
["6. What if you hadn't asked?", `<table class="trace"><tr><th>forgotten</th><th>7b gets</th><th>7c gets</th></tr>
<tr><td>nothing</td><td>Fog, Ice</td><td>NULL</td></tr>
<tr><td>NULLs</td><td>NULL</td><td>NULL</td></tr>
<tr><td>ties</td><td>Fog or Ice</td><td>NULL</td></tr>
<tr><td>no votes</td><td>Fog, Ice</td><td>no row</td></tr></table>
<p>The first line is right. In the second, the votes without a film are counted too. GROUP BY puts them into one group with 2 votes, and "no film" wins in 7b. In the third, ROW_NUMBER stands where RANK should be. One of the two films is gone, and chance decides which. In the last, a plain JOIN loses 7c.</p>
<p>All three wrong queries run without an error. That's why you ask before you write.</p>`],
["7. Cost, and one more case", `<p>To count, the database reads the v votes once. With a hash table that's O(v). After that it has only k rows, one for each film in a class, and sorts them: O(k log k). Usually k is much smaller than v, so the counting takes most of the time.</p>
<p>At the end, name one more case that you would test: a class in which <b>every</b> vote is empty. It should look like 7c. Here it does, because its votes are gone after the first step, and the LEFT JOIN brings the class back.</p>`]]},
faq:[
["The top 3: ROW_NUMBER, RANK or DENSE_RANK?", `<p>It depends on what there should be three of. Take the salaries 90, 80, 80, 80, 70 and keep the numbers up to 3. ROW_NUMBER gives three <b>rows</b>: 90, 80, 80. Chance decides which 80 is left out. RANK gives four rows, 90 and all the 80s: everybody with fewer than three people above them. DENSE_RANK gives all five, because they are three different <b>amounts</b>. Say these three readings aloud, and ask which one is meant.</p>`],
["How do I subtract a row number from a real date?", `<p>Every database writes it in its own way. SQLite: <code>julianday(day) - rn</code>. MySQL: <code>DATE_SUB(day, INTERVAL rn DAY)</code>. PostgreSQL: <code>day - CAST(rn AS int)</code>. Don't write a plain <code>day - rn</code> in SQLite. A date is a text there, and <code>'2026-01-31' - 1</code> gives 2025, without an error. If you forget the name of the function in an interview, say what it should do and go on.</p>`],
["Which database should I write for?", `<p>Ask. If it doesn't matter, name the one you know best and stay with it. The patterns are the same everywhere. The differences are small: the functions for dates, or <code>LIMIT 3</code>, which is <code>TOP 3</code> in SQL Server. Nobody expects you to know every name. "Here I need a function that adds 7 days" is a good sentence in an interview.</p>`],
["How do I check my query if I can't run it?", `<p>Run it on paper. Make up four or five rows, and choose awkward ones: a tie, a NULL, a group with nothing in it. Then write down the result of every step, as in the trace above, and talk while you do it. You find your mistakes before the interviewer does, and they can see how you work.</p>`],
["What if I get stuck in the middle?", `<p>Go back to the last step with the right rows, and say what they are: "I have one row for each user and day." Then say what is missing: "I need the day before next to it." That often leads you to the pattern, here LAG. And the interviewer can help you much better when they know exactly where you are.</p>`]],
myth:[
["The row before is the one with the id minus 1", `Ids have gaps, because rows are deleted and some numbers are never used. Then a join on <code>a.id - 1</code> finds no partner, and rows are missing from the answer. LAG takes the row that really comes before. And ask what "before" means: often it's the date, not the id.`],
["If rows come twice, DISTINCT repairs the query", `It only hides that a join has multiplied the rows. A SUM over them is still too big. And two orders that happen to look the same become one. Find the join that makes the copies. Then group before you join, or use EXISTS.`],
["A NULL can't be in first place", `In PostgreSQL it can. <code>ORDER BY salary DESC</code> puts NULL first there, so the "top earner" is somebody whose salary nobody knows. SQLite and MySQL put it last. With <code>WHERE salary IS NOT NULL</code>, you are right everywhere.`],
["One short, clever query makes the best impression", `The interviewer has to follow it, and you have to explain it. Three steps with good names are easier to read and to check. They are also easier to change when the next question starts with "And now also …".`]]});
// ==== db.normalization ====
MORE({id:"db.normalization",
wk:{t:"A bakery's delivery list: which column belongs where?",
h:`<p>A bakery writes down its deliveries. Each shop gets bread once a day, and one driver brings it. The last column is the driver's phone number.</p>
<table><tr><th>day</th><th>shop</th><th>street</th><th>loaves</th><th>driver</th><th>phone</th></tr>
<tr><td>Mon</td><td>Oak</td><td>Hill</td><td>40</td><td>Ana</td><td>5551</td></tr>
<tr><td>Mon</td><td>Elm</td><td>Lake</td><td>25</td><td>Ana</td><td>5551</td></tr>
<tr><td>Tue</td><td>Oak</td><td>Hill</td><td>40</td><td>Ben</td><td>5557</td></tr>
<tr><td>Tue</td><td>Elm</td><td>Lake</td><td>40</td><td>Ana</td><td>5551</td></tr>
<tr><td>Wed</td><td>Oak</td><td>Hill</td><td>35</td><td>Ben</td><td>5557</td></tr></table>
<p>Which columns should stay in this table, and which should move out?</p>`,
steps:[
["1. The obvious way: move out what repeats", `<p>You see "Hill" three times and think: these are copies, they need a table of their own. That's right. But "40" is there three times too. Does the number 40 need a table of its own?</p>
<p>No. Oak got 40 loaves on Monday and 40 on Tuesday, and Elm got 40 on Tuesday. Those are three facts that happen to look the same. "Oak is in Hill Street" is <b>one</b> fact, written down three times. So it doesn't help to look for equal values. You need a better question.</p>`],
["2. Ask what you need to know", `<p>Put your hand over one cell and ask: <b>what do I have to know to say what is under it?</b> Find the smallest answer.</p>
<p>For the street, the shop is enough: Oak is always in Hill Street. For the loaves, the shop isn't enough, because Oak got 40 and also 35. You need the day too. This question is what you carry from column to column. It's the arrow of the lesson in plain words: shop → street.</p>`],
["3. Trace it, column by column", `<table class="trace"><tr><th>column</th><th>you need</th><th>a fact about</th></tr>
<tr><td>street</td><td>shop</td><td>the shop</td></tr>
<tr><td>loaves</td><td>day, shop</td><td>the delivery</td></tr>
<tr><td>driver</td><td>day, shop</td><td>the delivery</td></tr>
<tr><td>phone</td><td>driver</td><td>the driver</td></tr></table>
<p>Day and shop together are the key of the list: they name one delivery. The loaves and the driver need the whole key, so they stay. The street needs only <b>part of the key</b>, and that breaks 2NF. The phone needs the driver, and the driver is <b>not in the key at all</b>. That breaks 3NF.</p>
<p>Be careful: rows can show that a rule is wrong, but never that it's right. Does every driver really have only one number? You have to ask the bakery.</p>`],
["4. One table for each thing", `<p>Each thing in the last column gets a table of its own. The street moves to the shop, and the phone moves to the driver. In the deliveries, the names of the shop and the driver stay. They are the links, the foreign keys.</p>
<table class="trace"><tr><th>table</th><th>columns</th><th>rows</th></tr>
<tr><td>shops</td><td>shop, street</td><td>2</td></tr>
<tr><td>drivers</td><td>driver, phone</td><td>2</td></tr>
<tr><td>deliveries</td><td>day, shop, loaves, driver</td><td>5</td></tr></table>
<p>"Oak is in Hill Street" is now written down once.</p>`],
["5. The code: split it, then put it back together", `<pre><code class="py">import sqlite3

rows = [("Mon", "Oak", "Hill", 40, "Ana", "5551"),
        ("Mon", "Elm", "Lake", 25, "Ana", "5551"),
        ("Tue", "Oak", "Hill", 40, "Ben", "5557"),
        ("Tue", "Elm", "Lake", 40, "Ana", "5551"),
        ("Wed", "Oak", "Hill", 35, "Ben", "5557")]
db = sqlite3.connect(":memory:")
db.execute("""CREATE TABLE flat (day TEXT, shop TEXT,
  street TEXT, loaves INT, driver TEXT, phone TEXT)""")
db.executemany("INSERT INTO flat VALUES (?,?,?,?,?,?)", rows)
db.executescript("""
CREATE TABLE shops (shop TEXT PRIMARY KEY, street TEXT);
CREATE TABLE drivers (driver TEXT PRIMARY KEY, phone TEXT);
CREATE TABLE deliveries (
  day TEXT, shop TEXT REFERENCES shops (shop),
  loaves INT, driver TEXT REFERENCES drivers (driver),
  PRIMARY KEY (day, shop));
INSERT INTO shops SELECT DISTINCT shop, street FROM flat;
INSERT INTO drivers SELECT DISTINCT driver, phone FROM flat;
INSERT INTO deliveries
  SELECT day, shop, loaves, driver FROM flat;
""")
sql = """
SELECT d.day, d.shop, s.street, d.loaves, d.driver, v.phone
FROM deliveries d
JOIN shops s ON s.shop = d.shop
JOIN drivers v ON v.driver = d.driver"""
sorted(db.execute(sql)) == sorted(rows)  # -&gt; True</code></pre>
<p>Two joins give back exactly the five old rows. Nothing was lost.</p>`],
["6. A split that goes wrong", `<p>Suppose you take out the drivers together with the day: <code>rides(day, driver)</code>. The rest stays: <code>(day, shop, loaves)</code>. That looks tidy. Now join the two on the day, and look at Tuesday:</p>
<table class="trace"><tr><th>day</th><th>shop</th><th>driver</th><th>was it so?</th></tr>
<tr><td>Tue</td><td>Oak</td><td>Ana</td><td>no</td></tr>
<tr><td>Tue</td><td>Oak</td><td>Ben</td><td>yes</td></tr>
<tr><td>Tue</td><td>Elm</td><td>Ana</td><td>yes</td></tr>
<tr><td>Tue</td><td>Elm</td><td>Ben</td><td>no</td></tr></table>
<p>Two of these deliveries never happened. You get <b>more</b> rows than before, and still something is lost: who went where. A split is safe if the column that both tables share is the <b>key of one of them</b>. The shop is the key of <code>shops</code>. The day is the key of neither.</p>`],
["7. Cost, and the cases to test", `<p>To print the old list, you now need two joins. Each delivery looks up one shop and one driver by their keys, and that is cheap. In return, Ana's new phone number changes one row and not three.</p>
<p>Test the changes that hurt the old list. Ana gets a new number. A shop signs up and hasn't had a delivery yet. All of Ben's deliveries are deleted, and his number should still be there. Then ask one question about time: if Oak moves, should last year's list still show the old street? If yes, the street <b>on that day</b> is a fact about the delivery, and it's right to store it there.</p>`]]},
faq:[
["Oak still stands in three rows of the deliveries. Isn't that a copy too?", `<p>The name is repeated, but the fact isn't. Each row says where <b>this</b> delivery went, and that's something new every time. The name is only the link to the shop. But what if the shop gets a new name? Then you would have to change the link in every row. That's why most real tables use a number as the key, such as <code>shop_id</code>. It says nothing about the shop, so it can stay the same whatever happens to the shop. The name then stands in <code>shops</code>, once.</p>`],
["Do I have to go through 1NF, 2NF and 3NF one after the other?", `<p>No. In practice you ask which things there are, give each one a table, and put every column next to the thing it describes. Most tables are then in 3NF already. The normal forms help you to check a table that somebody else made, and to say what is wrong with it. In an interview, name the column, say what it depends on, and say where it should go. The number of the normal form comes last.</p>`],
["If I store a copy on purpose, how do I keep it right?", `<p>First decide which one is the original. Programs change only that one. Then decide who updates the copy: your program in the same transaction, a trigger in the database, or a job that runs every few minutes. With a job, the copy is a little old for a while, so ask if that's all right. In any case, write a small script that works out the copy again from the original. One day you will need it.</p>`],
["How do I split a table that is already full of data?", `<p>Create the new table with its key, and fill it with <code>INSERT INTO shops SELECT DISTINCT shop, street FROM flat</code>. If this fails because a shop comes twice, the old rows say two different things about it. Find these shops and decide what is right, before you go on. Then let your programs read and write the new table. Drop the old column at the very end, when nobody uses it any more.</p>`]],
myth:[
["My table has an id as its key, so it's normalised", `An id doesn't move any fact to a better place. In <code>order_items(id, order_id, product_id, product_name)</code>, the name still depends on <code>product_id</code>, and it's still copied into every order with that product. Look at what each column depends on, not at what the key looks like.`],
["Storing the number 17 for Leeds is normalising", `It saves space, but no repeated fact has gone. "This customer lives in Leeds" was written down once, and it still is. A table for cities is worth it if you know something about the city itself, such as its country, or if only certain cities are allowed.`],
["1NF means that a value can't be divided", `A date has a day, a month and a year, and it's still one value: the database can compare dates, sort them and take out the month. What counts is what you want to do with a value. A cell with three phone numbers is different. You want to find, change or delete a single one, and the database sees only one long text.`],
["An untidy table is a denormalised table", `Denormalising is something you do on purpose. You know the tidy design, you copy one fact to make reading faster, and you have a plan for keeping the copy right. A table that nobody has thought about is just not normalised yet.`]]});
// ==== db.indexes ====
MORE({id:"db.indexes",
wk:{t:"Index or whole table? Count the pages",
h:`<p>A shop has 1,000,000 orders and an index on the customer. Customer 4711 has 10 orders. How much does the database have to read to find them, with the index and without it? And when is the index <b>not</b> worth it?</p>
<p>Suppose that one page holds 100 orders or 200 entries of an index. These numbers are made up, but the sizes are realistic.</p>`,
steps:[
["1. The slow way: read everything", `<p>Without an index, nothing shows where the orders of customer 4711 are. So the database looks at all of them. It doesn't fetch single rows from the disk, it fetches <b>pages</b>: blocks with many rows in them. A million orders, 100 on each page, make 10,000 pages. All of them are read, for 10 orders.</p>
<p>Fetching a page from the disk takes far longer than comparing the rows in it. So count pages, not rows. That's the number to carry along.</p>`],
["2. The way through the index", `<p>For each order, the index has one small entry: the customer, and where the row is. A million entries, 200 on each page, make 5,000 pages at the bottom. 25 pages above them say which of the 5,000 is the right one. And one page at the top, the root, says which of the 25.</p>
<table class="trace"><tr><th>read</th><th>it leads to</th><th>pages so far</th></tr>
<tr><td>root</td><td>1 of 25 pages</td><td>1</td></tr>
<tr><td>middle page</td><td>1 of 5,000 pages</td><td>2</td></tr>
<tr><td>bottom page</td><td>10 rows</td><td>3</td></tr>
<tr><td>10 table pages</td><td>the 10 orders</td><td>13</td></tr></table>
<p>13 pages, not 10,000. The ten orders came in at different times, so they are all over the table, and each one costs a page of its own.</p>`],
["3. Now look for more rows", `<p>The last line of that table decides everything: <b>one table page for each row that you find</b>. What if the search doesn't find 10 orders but many more? The whole table always costs 10,000 pages.</p>
<table class="trace"><tr><th>orders found</th><th>index reads</th><th>better</th></tr>
<tr><td>10</td><td>13</td><td>index</td></tr>
<tr><td>1,000</td><td>1,007</td><td>index</td></tr>
<tr><td>10,000</td><td>10,052</td><td>table</td></tr>
<tr><td>300,000</td><td>301,502</td><td>table</td></tr></table>
<p>10,000 orders are only 1% of the table, and the index has already lost its lead. With 300,000 orders it's 30 times worse, because it comes back to every page about 30 times. So when a database ignores your index, it's often right.</p>`],
["4. The code", `<pre><code class="py">from math import ceil

ROWS, ROWS_ON_PAGE, ENTRIES_ON_PAGE = 1_000_000, 100, 200

def whole_table():
    return ceil(ROWS / ROWS_ON_PAGE)

def with_index(found):
    level = ceil(ROWS / ENTRIES_ON_PAGE)     # the bottom pages
    above = 0
    while level &gt; 1:                         # the levels above
        level = ceil(level / ENTRIES_ON_PAGE)
        above += 1
    entries = ceil(found / ENTRIES_ON_PAGE)
    return above + entries + found           # one page per row

found = (10, 1_000, 10_000, 300_000)
pages = [with_index(k) for k in found]
(pages, whole_table())  # -&gt; ([13, 1007, 10052, 301502], 10000)</code></pre>
<p>The 10000 at the end is what the whole table costs. The first two numbers are below it, the other two above.</p>
<p>The loop in the code is short because each level divides by 200. Even 8 million entries (200 × 200 × 200) need only three levels.</p>`],
["5. What makes the index win again", `<p>The expensive part is one page for each row. It gets cheap in two cases:</p>
<ul><li><b>The rows lie side by side.</b> New orders are often added at the end of the table, so the orders of one week are neighbours. An index on the date finds 10,000 of them on about 100 pages.</li>
<li><b>The table isn't needed.</b> If the index also contains the amount, the database can add up the amounts without looking at a single order. That's a covering index.</li></ul>
<table class="trace"><tr><th>search</th><th>index reads</th></tr>
<tr><td>10,000 rows, all over the table</td><td>10,052</td></tr>
<tr><td>10,000 rows, side by side</td><td>152</td></tr>
<tr><td>300,000 rows, covering index</td><td>1,502</td></tr></table>
<p>In the last line, entries with an amount are a bit bigger, so a real index needs somewhat more. It still wins easily.</p>`],
["6. How close is this to a real database?", `<p>The idea is right, but the limit isn't exactly 1%. Pages that lie side by side are cheaper to read than pages all over the disk, and that helps when the whole table is read. Pages that are in memory already cost almost nothing. PostgreSQL can also collect the places first, sort them, and then read each page only once. And in MySQL, an index like this one gives you only the primary key, so every row needs a second walk down a tree.</p>
<p>Test with a realistic number of rows: 50 rows fit on one page, and then there is nothing that an index could save. And test a rare value and a common one. It's the same query, but the database may use the index for one and read the whole table for the other.</p>`]]},
faq:[
["A hash table finds a key in one step. Why do databases use a tree?", `<p>A hash table answers only one question: where is exactly this value? It scatters the values, so neighbours aren't side by side. "Between 10 and 20", "sorted by date" or "starts with Sm" would need the whole table again. A tree is sorted, so it can do all of these. And it's hardly slower: it usually has three or four levels, and the upper ones are nearly always in memory. PostgreSQL has hash indexes too, but they are rarely needed.</p>`],
["Should I create one index on (a, b), or two single ones?", `<p>For <code>a = 1 AND b = 2</code>, take one index on (a, b). It leads straight to the rows where both are true. With two single indexes, the database usually uses one and checks the other condition on each row that it finds. Some databases can combine two indexes, but that's more work. If you also search by b alone, add an index on b. You don't need one on a alone, because (a, b) can do that too.</p>`],
["Do primary keys and foreign keys already have an index?", `<p>A primary key has one, and so has every column that is UNIQUE. The database needs it to notice when a value comes twice. Foreign keys are different: MySQL creates an index for them, PostgreSQL and SQLite don't. There, <code>orders.customer_id</code> needs an index from you. Without it, "all orders of this customer" reads the whole table, and so does the check when somebody deletes a customer.</p>`],
["Can I create an index while the app is running?", `<p>Yes, but read first how your database does it. In PostgreSQL, a plain <code>CREATE INDEX</code> blocks every write to the table until it's done, and with a big table that can take long. <code>CREATE INDEX CONCURRENTLY</code> is slower, but people can go on writing. MySQL normally allows reads and writes while it builds the index. Choose a quiet hour all the same: it's a lot of work for the disk.</p>`],
["How do I find an index that nobody needs?", `<p>The database counts for you. In PostgreSQL, the view <code>pg_stat_user_indexes</code> shows how often each index has been used. MySQL has a list called <code>sys.schema_unused_indexes</code>. Watch it for some weeks, because some reports run only once a month. If you also read from replicas, look there too: each server counts for itself. And keep the index of a primary key or a UNIQUE rule, even if no search uses it. It stops duplicates.</p>`]],
myth:[
["An index on a yes/no column is always useless", `What counts is how many rows have the value that you look for. If 50 of a million jobs have <code>failed = 1</code>, an index finds them without looking at the others. For <code>failed = 0</code> it hardly helps. PostgreSQL and SQLite can build a tiny index only for the rare rows: <code>CREATE INDEX … WHERE failed = 1</code>.`],
["The conditions in WHERE must be in the same order as the index", `<code>WHERE b = 2 AND a = 1</code> uses an index on (a, b) just as well as the other way round. The database sorts that out for you. Only the order of the columns <b>in the index</b> matters, because its entries are sorted that way.`],
["The column with the most different values must come first", `If you compare both columns with <code>=</code>, you end up at the same entries either way. So your other queries decide: first comes the column that you also search by alone. A column with a range, such as <code>date &gt; …</code>, goes after them.`],
["Indexes make every write slower", `An INSERT, yes: the row has to go into each index. But UPDATE and DELETE first have to find their rows. Without an index on the column in their WHERE, they read the whole table. So the right index can make them much faster.`]]});
// ==== db.acid ====
MORE({id:"db.acid",
wk:{t:"The import that stopped in the middle",
h:`<p>A school collects money for a trip. Somebody has typed the gifts into a file, one on each line, and a program copies them into the table <code>gifts</code>:</p>
<p>Ada 20, Ben 5, Cem 10, Dia -30, Eli 15</p>
<p>The minus is a typing mistake: Dia gave 30. The table has a rule, <code>CHECK (amount &gt; 0)</code>, so it refuses this line. You correct the file and start the program again. What is in the table now?</p>`,
steps:[
["1. The obvious way: one INSERT after the other", `<p>The program reads a line, sends an INSERT and goes on to the next line. It says nothing about transactions. Then most databases treat every statement as a transaction of its own: as soon as it's done, it's saved for good. That is called <b>autocommit</b>.</p>
<p>With a file without mistakes, this works. So nobody notices the problem while trying it out.</p>`],
["2. Trace it", `<table class="trace"><tr><th>run</th><th>line</th><th>rows</th><th>total</th></tr>
<tr><td>1</td><td>Ada 20</td><td>1</td><td>20</td></tr>
<tr><td>1</td><td>Ben 5</td><td>2</td><td>25</td></tr>
<tr><td>1</td><td>Cem 10</td><td>3</td><td>35</td></tr>
<tr><td>1</td><td>Dia -30, error</td><td>3</td><td>35</td></tr>
<tr><td>2</td><td>Ada 20</td><td>4</td><td>55</td></tr>
<tr><td>2</td><td>Ben 5</td><td>5</td><td>60</td></tr>
<tr><td>2</td><td>Cem 10</td><td>6</td><td>70</td></tr>
<tr><td>2</td><td>Dia 30</td><td>7</td><td>100</td></tr>
<tr><td>2</td><td>Eli 15</td><td>8</td><td>115</td></tr></table>
<p>There should be 5 rows and a total of 80. Now there are 8 rows and 115, because Ada, Ben and Cem are in the table twice. The second run didn't report any error.</p>`],
["3. The question to ask at every line", `<p>Carry this question along: <b>if it stops right here, can I start again without any damage?</b> After the first INSERT, the answer is already no.</p>
<p>Could the program repair that? It could check first whether a row is there already. But perhaps two people are called Ada, and both gave 20. It could go on from line 4. Then somebody has to know exactly where it stopped, even after a power cut. Both ideas make the program longer, and both can go wrong again.</p>`],
["4. All lines in one transaction", `<p>Send BEGIN before the first line and COMMIT after the last. If a line fails, send ROLLBACK: everything since BEGIN is undone.</p>
<p>Count the rows at four moments, once in the program itself and once as somebody else:</p>
<table class="trace"><tr><th>moment</th><th>program</th><th>others</th></tr>
<tr><td>run 1, after Cem</td><td>3</td><td>0</td></tr>
<tr><td>run 1, ROLLBACK</td><td>0</td><td>0</td></tr>
<tr><td>run 2, after Eli</td><td>5</td><td>0</td></tr>
<tr><td>run 2, COMMIT</td><td>5</td><td>5</td></tr></table>
<p>After the error, the table is as it was before. So you can start again, without thinking about it. That's what atomicity is good for in daily work. And with the normal settings, nobody else sees half a list. That's isolation.</p>`],
["5. The code", `<pre><code class="py">import sqlite3

db = sqlite3.connect(":memory:")
db.execute("""CREATE TABLE gifts
              (name TEXT, amount INT CHECK (amount &gt; 0))""")

def load(lines):
    try:
        with db:                        # all lines, or none
            for line in lines:
                db.execute("INSERT INTO gifts VALUES (?, ?)", line)
    except sqlite3.IntegrityError:
        print("a line is wrong, nothing was saved")

lines = [("Ada", 20), ("Ben", 5), ("Cem", 10),
         ("Dia", -30), ("Eli", 15)]
load(lines)
lines[3] = ("Dia", 30)                  # the corrected file
load(lines)
find = "SELECT COUNT(*), SUM(amount) FROM gifts"
db.execute(find).fetchone()  # -&gt; (5, 80)</code></pre>
<p>There is no BEGIN in it: with its normal settings, Python's <code>sqlite3</code> sends one before the first INSERT. <code>with db:</code> sends COMMIT if the block ends well, and ROLLBACK if an error comes out of it.</p>`],
["6. The cost, and a much bigger file", `<p>One transaction is also faster. At each COMMIT, the database normally waits until its log is safely on the disk. 100,000 lines one by one mean 100,000 waits. In one transaction, there is one.</p>
<p>But a transaction can also be too big. It holds its locks until it ends, and if the last of ten million lines is wrong, all the work before it is undone. So load a huge file in parts, for example 10,000 lines at a time. The trick: in the same transaction as each part, save the number of its last line. Then the rows and this number always fit together. After a crash, you go on from there.</p>`],
["7. The cases to test", `<p>Put a mistake into the first line, then into the last one. Both times, the table must stay as it was. Kill the program just before the COMMIT: after a restart, none of its rows may be there.</p>
<p>Then start the import a second time by accident, with a correct file. Everything is in the table twice, because each run is a good transaction of its own. Against this, a rule helps: save the name of the file in the same transaction, in a column that is UNIQUE. The second run is refused, and all its rows are undone.</p>`]]},
faq:[
["I inserted rows, and after a restart they are gone. Why?", `<p>Probably nobody said COMMIT. Some libraries begin a transaction for you, for example Python's <code>sqlite3</code> with its normal settings. Your program sees the new rows, because it's inside this transaction. But without <code>con.commit()</code>, they are thrown away when the connection closes. So commit, or put the changes into a <code>with con:</code> block. To check, open a second connection and look whether the rows are there.</p>`],
["The connection breaks during COMMIT. Is my change saved?", `<p>The error can't tell you. Perhaps the COMMIT never arrived. Or it worked, and only the answer got lost. So don't just send everything again. Give the job an id of its own, and save this id in the same transaction, in a UNIQUE column. If the first try was saved, the second one is refused, and nothing happens twice. This is called an idempotency key.</p>`],
["Can I undo something after the COMMIT?", `<p>Not with ROLLBACK, that works only before it. Afterwards you need a new transaction that puts things right. Banks do the same: they don't rub out a wrong entry, they add a second one that cancels it, and both stay visible. If somebody has deleted a whole table, you need a backup. If the log files since then were kept too, many databases can go back to the minute before the mistake.</p>`],
["Does a single UPDATE need BEGIN and COMMIT?", `<p>With autocommit, no. One statement is all or nothing by itself, even if it changes 10,000 rows. If it breaks a rule at row 9,000, the rows before it are undone too. You need BEGIN and COMMIT as soon as <b>two or more</b> statements belong together, such as an order and the lines in it. But if your library begins transactions for you, every change needs a COMMIT, even a single one.</p>`],
["How do I send an email only if the transaction worked?", `<p>Don't send it from inside, because you can't take it back if the transaction fails later. If you send it after the COMMIT, a crash in between means that nobody ever sends it. The usual way is a table called an <b>outbox</b>. In the same transaction as the order, you add a row: "email to Ada". A second program reads this table, sends the emails and marks them as sent. In a bad moment it sends one twice, but none is lost.</p>`]],
myth:[
["If one statement fails, the database undoes the whole transaction", `Not every database does that. PostgreSQL refuses to go on until you send ROLLBACK. SQLite and MySQL normally undo only the statement that failed. If your program then sends COMMIT, the half that worked is saved. So send ROLLBACK after an error, as <code>with con:</code> does.`],
["Inside a transaction, nobody can get in my way", `It protects you from stopping in the middle, but not always from others. Two transactions can both read "1 seat left" and both sell it. Check and change in one step: <code>UPDATE … SET seats = seats - 1 WHERE seats &gt; 0</code>. Then look whether a row was changed.`],
["The C in ACID and the C in CAP mean the same", `In ACID, it means that the rules of the data hold: no negative balance, no order without a customer. In CAP, it's about copies on several machines: every reader gets the newest value. A database can keep one of these promises without the other.`],
["When COMMIT returns, the change is always on the disk", `With the normal settings of PostgreSQL and MySQL, it is, at least in the log. But both have a setting that skips the wait: <code>synchronous_commit</code> and <code>innodb_flush_log_at_trx_commit</code>. Commits get faster, but a power cut can take the last ones, although your program was told that they were saved.`]]});
// ==== db.nosql ====
MORE({id:"db.nosql",
wk:{t:"A trail and its reports: inside one document, or next to it?",
h:`<p>A hiking app has a page for each trail. It shows a description and the <b>three newest reports</b> from walkers, such as "the bridge is closed". The app uses a document database. Do the reports go inside the trail's document, or does each report get a document of its own?</p>
<p>The numbers for one popular trail (made up): the description has 4 KB, and a report has 0.5 KB. Every day 2,000 people open the page, and 10 people write a report.</p>`,
steps:[
["1. The obvious way: everything inside", `<p>That's what documents are good at. What is shown together is stored together, and one request brings the whole page:</p>
<pre><code>{ "name": "Lake Path",
  "text": "From the mill …",
  "reports": [
    "3 May: bridge closed",
    "1 May: very muddy" ] }</code></pre>
<p>This is called <b>embedding</b>. In the first week it's perfect. But nobody has said how long the list may get.</p>`],
["2. Watch the document grow", `<table class="trace"><tr><th>reports</th><th>document</th><th>the page needs</th></tr>
<tr><td>3</td><td>5.5 KB</td><td>5.5 KB</td></tr>
<tr><td>100</td><td>54 KB</td><td>5.5 KB</td></tr>
<tr><td>3,000</td><td>1,504 KB</td><td>5.5 KB</td></tr></table>
<p>The page still shows three reports. But a document database normally loads a document as a whole, even if your program asks for only a part of it. After 300 days there are 3,000 reports, and each visit reads about 270 times as much as it needs.</p>
<p>And one day nobody can add a report any more. MongoDB, for example, takes no document over 16 MB. With 10 reports a day, that's about nine years away. With 1,000 a day, it's about a month.</p>`],
["3. The other way: every report on its own", `<p>Now do it as in SQL. Each report becomes its own document, with the id of its trail in it. That's called <b>referencing</b>. With an index on the trail and the day, the database finds the three newest quickly, however many reports there are.</p>
<p>That's a good answer, but it has a price. Each visit now reads four documents, the trail and three reports, and that usually takes two requests. (MongoDB can join them in one, with <code>$lookup</code>, but it still reads all four.) And all 3,000 reports are treated alike, although the page shows only three of them.</p>`],
["4. Three questions to carry along", `<p>Ask them about everything that could go inside:</p>
<ul><li>Is it <b>read together</b> with the rest?</li>
<li>Is there a <b>limit</b> to its size?</li>
<li>Does it <b>belong to this document only</b>?</li></ul>
<p>The description: three times yes, so it goes inside. The reports: only the newest three are read together with the trail, and there is no limit. So don't decide about "the reports". Decide about two things: <b>all of them</b> are stored outside, where they need no limit, and a <b>copy of the newest three</b> goes inside. MongoDB's handbook calls this the <b>subset pattern</b>.</p>`],
["5. Trace it", `<table class="trace"><tr><th>what happens</th><th>outside</th><th>copy inside</th></tr>
<tr><td>report 1</td><td>1</td><td>1</td></tr>
<tr><td>report 2</td><td>1, 2</td><td>2, 1</td></tr>
<tr><td>report 3</td><td>1, 2, 3</td><td>3, 2, 1</td></tr>
<tr><td>report 4</td><td>1, 2, 3, 4</td><td>4, 3, 2</td></tr>
<tr><td>report 5</td><td>1, 2, 3, 4, 5</td><td>5, 4, 3</td></tr>
<tr><td>4 is deleted</td><td>1, 2, 3, 5</td><td>5, 3, 2</td></tr></table>
<p>A new report goes to the front, and the oldest of the three drops out. So the trail's document never gets bigger than 5.5 KB. Look at the last row: when one of the three is deleted, the next older one has to come back in. You find it outside.</p>`],
["6. The code", `<pre><code class="py">SHOWN = 3
trail = {"name": "Lake Path",
         "newest": []}       # inside: the copy
reports = []                 # outside: the originals

def add(report):
    reports.append(report)
    newest = [report, *trail["newest"]]
    trail["newest"] = newest[:SHOWN]

def remove(report):
    reports.remove(report)   # then copy the last ones again
    trail["newest"] = reports[-SHOWN:][::-1]

for n in (1, 2, 3, 4, 5):
    add(n)
remove(4)
trail["newest"], len(reports)  # -&gt; ([5, 3, 2], 4)</code></pre>
<p>In MongoDB, one command puts the report at the front and cuts the list: <code>$push</code> with <code>$each</code>, <code>$position: 0</code> and <code>$slice: 3</code>.</p>`],
["7. The cost of one day, and the cases to test", `<p>2,000 visits and 10 new reports, when the trail already has 3,000 reports:</p>
<table class="trace"><tr><th>design</th><th>requests to read</th><th>data read</th><th>writes</th></tr>
<tr><td>all inside</td><td>2,000</td><td>3,008 MB</td><td>10</td></tr>
<tr><td>all outside</td><td>4,000</td><td>11 MB</td><td>10</td></tr>
<tr><td>copy of three</td><td>2,000</td><td>11 MB</td><td>20</td></tr></table>
<p>The third design writes twice, but only 10 times a day. In return, 2,000 visits get their page with one small read. If people wrote more often than they read, "all outside" would be better.</p>
<p>Test a trail with no reports, and one with two. Change a report that is also in the copy: both must change. And stop the program between the two writes. If the original is written first, nothing is lost, and you can make the copy again. (MongoDB can also put both writes into one transaction, but that costs more.)</p>`]]},
faq:[
["Partition key, sort key, primary key: which is which?", `<p>The partition key decides which machine a row lies on. The sort key (Cassandra says clustering key) decides its place among all rows with the same partition key. Together they are the primary key, and only the two together have to be unique. That can go wrong. If the key is <code>chat</code> and <code>time</code>, two messages in the same chat and the same millisecond have the same key. Cassandra and DynamoDB then normally keep only the second one, without an error. So add something unique at the end, such as the id of the message.</p>`],
["I changed my name, and the next page still shows the old one. Why?", `<p>Usually each value is stored on several machines, so that nothing is lost when one of them breaks. Many stores say "saved" before every copy has the new value. If your next read goes to a copy that is a moment behind, you see the old name. This is called eventual consistency. Where it hurts, ask for more: DynamoDB offers strongly consistent reads, and in Cassandra you can demand that a majority of the copies confirms each write and answers each read. Both cost more, so use them only where it matters.</p>`],
["My documents get a new field. What happens to the old ones?", `<p>Nothing: they stay as they are. So you have two choices. A script goes through all old documents and adds the field, in small portions, while the app keeps running. Or your program fills the gap whenever it reads an old document, and saves it in the new shape the next time it's changed. For the second way, put a number into each document, such as <code>"version": 2</code>. Then the program knows which shape it has in front of it.</p>`],
["PostgreSQL can store JSON too. Is that the same as a document database?", `<p>On one machine, nearly. A <code>jsonb</code> column takes objects with any fields, and an index can help to search inside them. So if only one part of your data has different fields each time, such as the products of a shop, you don't need a second database for it. The rest keeps its joins and its rules. The big difference comes with the size: many document databases can spread their data over several machines. PostgreSQL doesn't do that by itself.</p>`],
["After a year, somebody asks a question that fits no key. What now?", `<p>First ask how often. If it's for one report, don't disturb the running store: copy the data to a database for reports and ask there. If the app needs it all day, store the data a second time under a key that fits. First let every write go to both places, and only then copy the old data over. In the other order, you'd miss what changes during the copying. Some stores do both jobs for you, for example DynamoDB with a global secondary index. But it's still a second copy that costs space and writes.</p>`]],
myth:[
["Cassandra has SELECT and WHERE, so I can ask anything, as in SQL", `The words are the same, the rules aren't. There is no JOIN. <code>WHERE</code> normally has to name the partition key. Without it, Cassandra refuses, unless the column has an index or you add <code>ALLOW FILTERING</code>. And you can normally sort only by the clustering key, inside one partition. So write down your questions before you create the table.`],
["Friends form a network, so a social app needs a graph database", `"Who are my friends?" is a lookup by one key, and every kind of database is good at that. A graph database pays off when a question follows the connections over several steps, for example: "through which people do I know Kim?" In SQL, each step is another join.`],
["If my filter lets three rows through, only three rows are read", `In DynamoDB, a filter works <b>after</b> the reading. Say a customer has 5,000 orders and three of them are open. If "open" isn't part of the key, DynamoDB reads all 5,000 and charges you for them. What you search by all day belongs in the key or in an index.`],
["My API sends JSON, so I need a document database", `JSON is only the shape in which the data travels. Your program can take it apart and put it into tables, and many web apps do exactly that. Choose by the questions: do you always need the whole thing, or do you combine its parts in new ways?`]]});
// ==== db.explain ====
MORE({id:"db.explain",
wk:{t:"Two seconds for a list of courses: which line is to blame?",
h:`<p>A sports centre shows the 200 courses of week 18, each with the number of people who have signed up:</p>
<pre><code>SELECT name, (
  SELECT count(*)
  FROM signups
  WHERE course = courses.id
) AS people
FROM courses
WHERE week = 18;</code></pre>
<p>The page takes almost two seconds. This is what <code>EXPLAIN ANALYZE</code> reports in PostgreSQL. It's shortened, the numbers are made up, and the times are in milliseconds:</p>
<pre><code>Seq Scan on courses
 time=1785.00 rows=200 loops=1
 SubPlan 1
 -&gt; Aggregate
   time=8.91 rows=1 loops=200
   -&gt; Seq Scan on signups
     time=8.90 rows=12 loops=200
     Rows Removed by Filter: 99988</code></pre>
<p><code>Seq Scan</code> reads a whole table. <code>SubPlan</code> is the query in the brackets, and <code>Aggregate</code> does its counting. Which line is the slow one?</p>`,
steps:[
["1. The obvious way: look for the biggest time", `<p>The biggest time is 1,785, and it stands under <code>Seq Scan on courses</code>. So reading the courses is slow, and an index on <code>week</code> will help? Many people stop here. They create the index, and the page still takes almost two seconds.</p>
<p>The other times look harmless. 8.9 milliseconds is nothing. But what exactly do they measure?</p>`],
["2. Two rules for the numbers", `<ul><li><b>The time of a step includes the steps below it.</b> The lines further to the right belong to the line above them. They bring it the rows that it needs, and it waits for them.</li>
<li><b>Time and rows are for one run.</b> <code>loops</code> says how often the step ran. The numbers next to it are the average of these runs.</li></ul>
<p>So carry two numbers along for each step. The first is <b>time × loops</b>: all its runs together. From that, subtract what you got for the step right below it. What is left is the time that the step needs <b>by itself</b>.</p>`],
["3. Trace it, from the inside out", `<p>Begin with the line furthest to the right:</p>
<table class="trace"><tr><th>step</th><th>time × loops</th><th>all runs</th><th>by itself</th></tr>
<tr><td>signups</td><td>8.90 × 200</td><td>1,780</td><td>1,780</td></tr>
<tr><td>count</td><td>8.91 × 200</td><td>1,782</td><td>2</td></tr>
<tr><td>courses</td><td>1,785 × 1</td><td>1,785</td><td>3</td></tr></table>
<p>The last column adds up to 1,785, the time of the whole query. And 1,780 of it belongs to the line with the <b>smallest</b> time. Reading the courses takes only 3.</p>`],
["4. Why is this step so slow?", `<p>The plan says that too. <code>loops=200</code>: the small query in the brackets runs again for every course. <code>Rows Removed by Filter: 99988</code>: each run reads all 100,000 signups, keeps 12 and throws away the rest.</p>
<p>To read the table once is quick. But 200 times is 20 million rows, to count 2,400 signups. No index leads to the signups of one course, so every run has to look at everything.</p>`],
["5. Compare the repairs", `<p>Now count the rows that are read. There are 2,000 courses in the table, 200 of them in week 18:</p>
<table class="trace"><tr><th>repair</th><th>courses</th><th>signups</th></tr>
<tr><td>none</td><td>2,000</td><td>20,000,000</td></tr>
<tr><td>index on week</td><td>200</td><td>20,000,000</td></tr>
<tr><td>one pass</td><td>2,000</td><td>100,000</td></tr>
<tr><td>index on course</td><td>2,000</td><td>2,400</td></tr></table>
<p>The index on <code>week</code> repairs the wrong line. The last one leads each run straight to its 12 signups:</p>
<pre><code>CREATE INDEX signups_course
  ON signups (course);</code></pre>
<p>"One pass" is the same question, written with <code>LEFT JOIN</code> and <code>GROUP BY</code>. Then PostgreSQL can read the signups once and count them for all courses on the way. It's a good repair too, and it needs no index. But write <code>count(signups.course)</code> then, not <code>count(*)</code>. Otherwise a course without signups gets a 1.</p>`],
["6. The code", `<pre><code class="py">def all_runs(step):
    name, ms, loops, below = step
    return ms * loops

def by_itself(step):
    name, ms, loops, below = step
    own = all_runs(step) - sum(all_runs(s) for s in below)
    found = [(round(own), name)]
    for s in below:
        found += by_itself(s)
    return found

signups = ("signups", 8.90, 200, [])
count = ("count", 8.91, 200, [signups])
courses = ("courses", 1785, 1, [count])
max(by_itself(courses))  # -&gt; (1780, 'signups')</code></pre>
<p>Each step is its name, its time, its loops, and a list of the steps right below it. A join has two steps below it, and then both are subtracted.</p>`],
["7. The cost, and what to test", `<p>The new index isn't free: every new signup has to go into it too. That's little work, compared with 20 million rows.</p>
<p>After the repair, read the plan again. The line for the signups should now name the index. It still has <code>loops=200</code>, but a tiny time. Test with as many rows as in real life: with 50 signups in a test database, the slow plan is fast as well. And test a week with one very popular course: even with the index, all its signups have to be counted.</p>
<p>If a plan has the word <code>Gather</code> in it, several workers did the work at the same time. Below it, <code>loops</code> counts the workers too. Then time × loops can be more than the time you really waited.</p>`]]},
faq:[
["Is it safe to run <code>EXPLAIN ANALYZE</code> on the live database?", `<p>Plain <code>EXPLAIN</code> only makes the plan. That's safe and quick. With <code>ANALYZE</code>, the query really runs, and only its result is thrown away. So a slow query puts the same load on the database once more. And a <code>DELETE</code> really deletes. If you have to test one, put it between <code>BEGIN;</code> and <code>ROLLBACK;</code>, so that it's undone. Until then it keeps its rows locked, so a copy of the database is the better place.</p>`],
["What does <code>cost=0.00..189.00</code> mean? Is it a time?", `<p>No, it's a guess in points. In PostgreSQL's standard settings, one point is the work of reading one page in order. The first number is the work until the first row comes out, the second until the last. The planner works this out for several ways and takes the cheapest. So costs are good for comparing plans of the same query. But 189 doesn't say how long you wait. Only <code>ANALYZE</code> measures real times, and they stand in brackets of their own.</p>`],
["Seq Scan, Index Scan, Index Only Scan, Bitmap Heap Scan: which is which?", `<p>A <b>Seq Scan</b> reads the whole table. An <b>Index Scan</b> finds the entries in the index and gets each row from the table. An <b>Index Only Scan</b> finds every column it needs in the index itself, so it can mostly skip the table. A <b>Bitmap Heap Scan</b> first collects from the index which pages it needs, and then reads each page once. That suits a medium number of rows. SQLite uses other words: <code>SCAN</code> reads everything, and <code>SEARCH</code> uses an index or the primary key.</p>`],
["One query takes 20 seconds, another 5 milliseconds. Which one do I repair first?", `<p>Multiply by how often each one runs. A report that takes 20 seconds once a night costs 20 seconds a day. A query of 5 milliseconds that runs a million times a day costs 5,000 seconds, so begin with that one. It's the same trap as in the plan: a small number, many times. In PostgreSQL, the extension <code>pg_stat_statements</code> does the sum for you: <code>calls</code> says how often, and <code>total_exec_time</code> is everything together. And if somebody sits and waits for the report, repair it too.</p>`],
["The second run is much faster than the first. Which time counts?", `<p>Both are true. In the first run, many pages came from the disk. After that they're in memory, so the second run finds them there. For a page that people open all day, the later runs are closer to real life. For a report once a month, it's the first one. So run the query a few times, before and after your repair. In PostgreSQL, <code>EXPLAIN (ANALYZE, BUFFERS)</code> also shows how many pages were already in memory (<code>hit</code>) and how many had to be fetched (<code>read</code>). From version 18 on, <code>ANALYZE</code> alone shows this too.</p>`]],
myth:[
["N+1 queries are bad, so one big query is always best", `What's bad is that the number of queries grows with the list. Two or three are fine. One big query can even be worse. Take 10 posts with 50 comments and 20 likes each. Join all three, and every post comes back 50 × 20 times: 10,000 rows. Three separate queries bring 710.`],
["Each step of a plan finishes before the next one starts", `Most steps hand on every row as soon as they have it, like people who pass buckets along a line. That's why <code>LIMIT 10</code> can stop a long scan early. Only some steps have to wait for all the rows first, such as a sort.`],
["If the planner expects too few rows, <code>ANALYZE</code> repairs it", `Only if the statistics are old or missing. The planner also thinks that columns have nothing to do with each other. With <code>city = 'Lyon' AND country = 'France'</code>, it multiplies both shares and expects too few rows. In PostgreSQL, <code>CREATE STATISTICS</code> can tell it that the two belong together. After that, run <code>ANALYZE</code> once more.`],
["If the planner ignores my index, I should force it", `MySQL lets you do that with <code>FORCE INDEX</code>. But what you force stays while the data changes, and in a year it may be the slow way. First find out why the index is ignored: perhaps too many rows match, or the column is inside a function, or the statistics are old.`]]});
// ==== db.isolation ====
MORE({id:"db.isolation",
wk:{t:"Two bands, one room: each looks first, and both get it",
h:`<p>Bands book a practice room in an app. For today, band A wants room 5 from 16 to 18 o'clock, and band B wants it from 17 to 19. Both press "Book" at the same moment. For each band, the program runs this transaction:</p>
<pre><code>BEGIN;
-- look
SELECT id FROM bookings
WHERE room = 5 AND day = :today
  AND start &lt; :finish
  AND finish &gt; :start;
-- no row found? Then book
INSERT INTO bookings …
COMMIT;</code></pre>
<p>(Two bookings overlap if each of them starts before the other one ends.) Can it happen that both get the room?</p>`,
steps:[
["1. The obvious way: look first, then book", `<p>It sounds safe. Each band looks before it books, and all of it is inside a transaction. If the bands come one after the other, it works.</p>
<p>But what if both are at work at the same time? Two turns of each band matter: first it <b>looks</b>, then it <b>books</b>. (The INSERT and its COMMIT count as one turn. With the usual levels, nobody else sees the booking before the COMMIT.) Four turns can happen in only six different orders. So don't guess. Try all six.</p>`],
["2. Try every order", `<p><code>ABAB</code> means: A looks, B looks, A books, B books. The first letter of each band is its look, the second is its booking. A band that saw "taken" doesn't book.</p>
<table class="trace"><tr><th>turns</th><th>A sees</th><th>B sees</th><th>booked by</th></tr>
<tr><td>AABB</td><td>free</td><td>taken</td><td>A</td></tr>
<tr><td>ABAB</td><td>free</td><td>free</td><td>A and B</td></tr>
<tr><td>ABBA</td><td>free</td><td>free</td><td>A and B</td></tr>
<tr><td>BAAB</td><td>free</td><td>free</td><td>A and B</td></tr>
<tr><td>BABA</td><td>free</td><td>free</td><td>A and B</td></tr>
<tr><td>BBAA</td><td>taken</td><td>free</td><td>B</td></tr></table>
<p>Four of the six orders put two bands into one room. It happens whenever both have looked before the first one books. In real life the turns are only milliseconds apart. So it works in nearly every test, and it goes wrong on a busy evening.</p>`],
["3. Three repairs that don't help", `<ul><li><b>REPEATABLE READ.</b> Now each band has a snapshot of its own, but both snapshots show a free room. And each band adds a new row, so there is no row that both have changed.</li>
<li><b>UNIQUE (room, day, start).</b> 16 and 17 are different values, so both rows are allowed.</li>
<li><b>SELECT … FOR UPDATE</b> on the bookings. It locks the rows that it finds. It finds none, so in PostgreSQL it locks nothing. (MySQL's default level also locks the gap where such a row would go. There it does help: one of the two has to wait or gets an error.)</li></ul>
<p>Each band checks a rule and then writes a row of its own. That's <b>write skew</b>, as with the two doctors on call. But here you can't lock the row that matters, because it doesn't exist yet when you look. Such a row is called a <b>phantom</b>: it changes the answer to a question that you have already asked.</p>`],
["4. What to carry along: one row that both need", `<p>A lock helps only if both want the same thing. The two bookings are different, but the room is the same, and it's a row in the table <code>rooms</code>. So each band locks this row first, and only then looks:</p>
<pre><code>BEGIN;
-- lock
SELECT id FROM rooms
WHERE id = 5 FOR UPDATE;
-- then look and book as before</code></pre>
<p>If A has the lock, B waits at this point until A has committed. Then B looks, and A's booking is already there.</p>`],
["5. Try every order again", `<table class="trace"><tr><th>turns</th><th>with the lock</th><th>booked by</th></tr>
<tr><td>AABB</td><td>AABB</td><td>A</td></tr>
<tr><td>ABAB</td><td>AABB</td><td>A</td></tr>
<tr><td>ABBA</td><td>AABB</td><td>A</td></tr>
<tr><td>BAAB</td><td>BBAA</td><td>B</td></tr>
<tr><td>BABA</td><td>BBAA</td><td>B</td></tr>
<tr><td>BBAA</td><td>BBAA</td><td>B</td></tr></table>
<p>Whoever comes first gets both turns before the other one can start. So every order ends like one of the two safe ones, as if one band had come after the other. A result like that is called <b>serializable</b>. The second band sees "taken" and can choose another time.</p>`],
["6. The code", `<pre><code class="py">from itertools import permutations

WANT = {"A": (16, 18), "B": (17, 19)}

def is_free(booked, start, finish):
    return all(f &lt;= start or s &gt;= finish for s, f in booked)

def run(order, lock):
    turns, saw, booked, holder = list(order), {}, [], None
    while turns:
        me = turns.pop(0)
        if lock and holder not in (None, me):
            turns.append(me)            # wait, and try later
        elif me not in saw:             # first turn: look
            saw[me] = is_free(booked, *WANT[me])
            holder = me
        else:                           # second turn: book
            if saw[me]:
                booked.append(WANT[me])
            holder = None               # COMMIT frees the lock
    return booked

def clashes(lock):
    orders = set(permutations("AABB"))  # all six
    return sum(len(run(o, lock)) == 2 for o in orders)

clashes(lock=False), clashes(lock=True)  # -&gt; (4, 0)</code></pre>
<p>This test doesn't run once and hope. It goes through every order. That's a good idea for anything that happens at the same time.</p>`],
["7. Other ways, their price, and what to test", `<ul><li><b>SERIALIZABLE:</b> PostgreSQL and MySQL then notice the danger by themselves. One band gets an error, and your program has to start its transaction again.</li>
<li><b>One row for each hour</b>, with UNIQUE (room, day, hour): A books 16 and 17, B books 17 and 18. The second 17 is refused.</li>
<li><b>A rule in the table:</b> with an <code>EXCLUDE</code> constraint, PostgreSQL refuses times that overlap in the same room.</li></ul>
<p>The lock costs little. Only bookings for this one room wait for each other, and only for milliseconds. Test 16 to 18 and 18 to 20: both must be possible. And in PostgreSQL, keep the default level, READ COMMITTED, for the lock. With REPEATABLE READ, B's snapshot is older than the waiting, so B still sees a free room.</p>`]]},
faq:[
["Non-repeatable read, phantom, lost update, write skew: how do I keep them apart?", `<p>Ask what you do, and what has changed:</p><ul><li>You read twice, and the value in a row has changed: <b>non-repeatable read</b>.</li><li>You read twice, and the list of rows has changed: <b>phantom</b>.</li><li>You read and then write, and both of you write the same row: <b>lost update</b>.</li><li>You read and then write, and each of you writes a different row: <b>write skew</b>.</li></ul><p>A <b>dirty read</b> comes even earlier: you see something that isn't committed yet.</p>`],
["Which level should I use?", `<p>Begin with the default of your database. Then look for the places where your program reads, decides and writes. Protect those with one atomic <code>UPDATE</code>, with a lock or with a constraint. For a report made of several queries, use REPEATABLE READ in PostgreSQL or MySQL. Then all its numbers come from the same moment. If nearly every transaction decides something, for example about money, SERIALIZABLE is safer. Then your program must be able to start any transaction again.</p>`],
["How do I start a transaction again properly?", `<p>Repeat all of it from <code>BEGIN</code> on, with new reads. If you send only the last statement again, your program still works with the old numbers. So put the whole transaction into a function, and call it up to three or five times, with a short random wait in between. In PostgreSQL, the error code 40001 tells you to try again, and so does 40P01 for a deadlock. Inside, do nothing that can't be undone, such as sending an email.</p>`],
["Somebody edits a form for ten minutes. May I keep the row locked?", `<p>No. A lock lasts as long as its transaction, and a transaction should be over in milliseconds. If this person goes to lunch, everybody else waits. Instead, read the row together with its version number and end the transaction. When the person saves, write only if nothing has changed, and count the version up: <code>SET …, version = 4 WHERE id = 7 AND version = 3</code>. If no row was changed, somebody else was faster. Then show both versions and let the person decide.</p>`],
["What if two transactions wait for each other?", `<p>That's a <b>deadlock</b>. A has locked row 1 and wants row 2. B has locked row 2 and wants row 1. The database notices this and stops one of them with an error, so that the other can go on. Your program then starts the stopped one again. You can make it rare: if you lock several rows, always do it in the same order, for example the smallest id first. And keep transactions short.</p>`]],
myth:[
["The names of the levels mean the same in every database", `Look yours up. At REPEATABLE READ, PostgreSQL stops you with an error if somebody else has changed the same row in the meantime. MySQL lets your <code>UPDATE</code> through, so a number that you read before can overwrite theirs. And Oracle's SERIALIZABLE works with a snapshot: there, both doctors on call can still go home (write skew).`],
["SERIALIZABLE lets only one transaction run at a time", `Usually they still run at the same time. Only the result must be one that they could also reach one after the other. PostgreSQL watches who has read what, and stops a transaction when this is in danger. MySQL locks what you read. So expect errors and waiting, not a queue.`],
["<code>SELECT … FOR UPDATE</code> stops others from reading the row", `In PostgreSQL and MySQL, a plain <code>SELECT</code> can still read the last committed version. Only those wait who want to change the row, or who ask for a lock on it too. So the lock works only if every program that decides about this row asks for it.`],
["My app has few users, so nothing happens at the same moment", `One user is enough. A double click can send two requests. A phone with a bad connection may send the same one again. A job at night may change rows that somebody is still working on. And if it goes wrong only once a month, the reason is very hard to find.`]]});
// ==== db.mvcc ====
MORE({id:"db.mvcc",
wk:{t:"Only three jobs in the table, and every look gets slower",
h:`<p>A shop sends its emails through a small table in PostgreSQL. For every email, the shop adds a row to <code>jobs</code>. A program, the worker, takes the oldest row, sends the email and deletes the row. So only about three jobs are waiting at any time.</p>
<p>In the morning, the worker finds its next job at once. Then it gets slower and slower, and at noon it can't keep up any more. One thing is different today: since nine o'clock, a big report has been running, one long SELECT. But it reads <b>other tables</b> of the same database. What does it have to do with the emails?</p>`,
steps:[
["1. The obvious thought: a small table is fast", `<p><code>SELECT count(*) FROM jobs</code> says 3. So the table can't be the problem, and everybody looks at the network and at the email service.</p>
<p>But <code>count(*)</code> shows only the rows that <b>you</b> can see. A DELETE doesn't take the row out of the table. It only writes on it: "deleted by transaction 4". The old version stays, because somebody with an older snapshot may still need it. A cleanup takes it away later. In PostgreSQL, that's VACUUM.</p>`],
["2. The question to carry along", `<p>When may an old version go? Transactions are numbered in the order in which they come. So you only have to remember one number: <b>the oldest snapshot that is still in use</b>.</p>
<ul><li>Deleted before this snapshot: nobody can see the version any more. It can go.</li>
<li>Deleted after it: the version has to stay.</li></ul>
<p>PostgreSQL's rule is as simple as that. It doesn't ask which tables the report reads. It doesn't even ask whether the report could see the row: the version of a job that came and went after nine o'clock has to stay too.</p>`],
["3. Trace it", `<p>Only the deletes and the report get a number here, and the cleanup runs after every line. In the third column are the old versions that must stay, each with the number that deleted it.</p>
<table class="trace"><tr><th>nr</th><th>what happens</th><th>must stay</th><th>one look reads</th></tr>
<tr><td>1</td><td>job 1 done</td><td>none</td><td>1</td></tr>
<tr><td>2</td><td>job 2 done</td><td>none</td><td>1</td></tr>
<tr><td>3</td><td>report begins</td><td>none</td><td>1</td></tr>
<tr><td>4</td><td>job 3 done</td><td>4</td><td>2</td></tr>
<tr><td>5</td><td>job 4 done</td><td>4, 5</td><td>3</td></tr>
<tr><td>6</td><td>job 5 done</td><td>4, 5, 6</td><td>4</td></tr>
<tr><td>7</td><td>report ends</td><td>none</td><td>1</td></tr></table>
<p>The report began at number 3. So everything that is deleted by 4 or later has to stay until the report ends.</p>`],
["4. Why does that slow down the worker?", `<p>The worker wants the <b>oldest</b> job, so it begins at the lowest job number. But that's exactly where the old versions are. After line 6 it reads: job 3, deleted. Job 4, deleted. Job 5, deleted. Job 6: here it is.</p>
<p>Imagine a queue in a shop where people stay in line after they have been served. To find the next customer, you have to walk past all of them. And you do that again for every single customer.</p>`],
["5. The same for a whole morning", `<p>Say that the shop sends 10 emails a second, and that the database can go past a million old versions in a second. (These are example numbers. Measure your own.)</p>
<table class="trace"><tr><th>report runs for</th><th>old versions</th><th>one look, in ms</th><th>10 looks, in ms</th></tr>
<tr><td>1 minute</td><td>600</td><td>0.6</td><td>6</td></tr>
<tr><td>1 hour</td><td>36,000</td><td>36</td><td>360</td></tr>
<tr><td>2 hours</td><td>72,000</td><td>72</td><td>720</td></tr>
<tr><td>3 hours</td><td>108,000</td><td>108</td><td>1,080</td></tr></table>
<p>Every second, 10 emails come in, so the worker has to look 10 times. After three hours, that alone takes more than a second. From now on it falls behind, and the emails pile up.</p>`],
["6. The code", `<pre><code class="py">def look_reads(events):
    old, report, reads = [], None, []
    for nr, event in enumerate(events, 1):
        if event == "job done":
            old.append(nr)           # a version, deleted by nr
        elif event == "report begins":
            report = nr
        elif event == "report ends":
            report = None
        oldest = report or nr + 1    # the oldest snapshot in use
        old = [d for d in old if d &gt; oldest]    # the cleanup
        reads.append(len(old) + 1)   # and the job itself
    return reads

day = ["job done", "job done", "report begins", "job done",
       "job done", "job done", "report ends"]
look_reads(day)  # -&gt; [1, 1, 1, 2, 3, 4, 1]</code></pre>
<p>If no report is running, <code>oldest</code> is the number after the newest one. Then every deleted version may go.</p>`],
["7. The repair, and what to test", `<p>Stop the report, and the next cleanup can take away all 108,000 versions. So that it doesn't happen again:</p>
<ul><li><b>Set limits.</b> <code>statement_timeout</code> ends a query that runs too long. <code>idle_in_transaction_session_timeout</code> closes a connection whose transaction is open but does nothing.</li>
<li><b>Move big reports away</b>, for example to a data warehouse with its own copy of the data.</li>
<li><b>Watch two numbers:</b> the age of the oldest transaction (in <code>pg_stat_activity</code>), and the old versions in each table (<code>n_dead_tup</code> in <code>pg_stat_user_tables</code>).</li></ul>
<p>Test your queue for an hour while another connection keeps an old snapshot open. In a short test, everything looks fine.</p>`]]},
faq:[
["Why is <code>COUNT(*)</code> slow? Can't the database store the number of rows?", `<p>Which number? With MVCC, two people can see different numbers of rows at the same moment, and both are right. Perhaps somebody has added 100 rows and hasn't committed yet. So PostgreSQL and MySQL's InnoDB count what <b>you</b> can see, and with a big table that takes time. If a rough number is enough, PostgreSQL has an estimate ready: <code>SELECT reltuples FROM pg_class WHERE relname = 'orders'</code>.</p>`],
["I deleted half of the rows. Why is the file as big as before?", `<p>In PostgreSQL, DELETE only marks the rows. VACUUM then makes their space free, but <b>inside</b> the file: new rows can go there, and the file usually keeps its size. If the table will grow again, that's fine. If you really need the space on the disk, the whole table has to be written again: with <code>REPACK</code> from version 19 on, with <code>VACUUM FULL</code> before that. Meanwhile nobody can use the table, not even to read. <code>REPACK (CONCURRENTLY)</code> avoids nearly all of this waiting.</p>`],
["The example is about PostgreSQL. Would the same happen in MySQL?", `<p>Yes, and for nearly the same reason. InnoDB, MySQL's standard engine, only marks a deleted row at first. The row stays in the table until no open snapshot can need it. Then a cleanup called purge takes it away. So a long report slows down the queue there too. With changed rows, it's different. The table holds only the newest version, and what's needed to get back to the older ones lies in a separate place, called undo. The longer a report runs while others change rows, the bigger that gets.</p>`],
["MVCC and snapshot isolation: is that the same?", `<p>No. MVCC is a technique: the database keeps several versions of a row. Snapshot isolation is a promise: everything that you read in a transaction comes from one moment. With several versions, this promise is easy to keep. But the same versions also serve READ COMMITTED, where every statement gets a new snapshot. Then two SELECTs in one transaction can show different values. So MVCC alone isn't enough. If several numbers have to fit together, use REPEATABLE READ in PostgreSQL or MySQL.</p>`],
["Does every open transaction hold back the cleanup?", `<p>No. In PostgreSQL, look for two things: an old snapshot, and an old transaction that has changed something. At READ COMMITTED, a snapshot lasts only as long as one statement. So a SELECT that runs for three hours holds back the cleanup for three hours. At REPEATABLE READ, the snapshot stays until the transaction ends. And a transaction that has changed a row, even only one, holds back the cleanup until it ends, also while it does nothing.</p>`]],
myth:[
["The old versions are a history that I can look up later", `In PostgreSQL and MySQL, they stay only as long as an open snapshot may need them. Then the cleanup takes them away, without telling you. If you want to know last week's prices, store them yourself: in a table of their own, with the day from which each price counts.`],
["Readers and writers never wait for each other, so I can add a column at any time", `That's true for the rows, not for the table itself. In PostgreSQL, most kinds of <code>ALTER TABLE</code> need the table for themselves. If a long report is reading it, the ALTER waits, and everybody who comes later waits behind it, even with a simple SELECT. Set a <code>lock_timeout</code> first.`],
["After a ROLLBACK, nothing is left behind", `No row that anybody can see. But in PostgreSQL, the new versions are already in the table, and they need space until the cleanup. So an import that fails after a million rows leaves a million dead rows behind.`],
["If I change one small field, only this field is written", `PostgreSQL writes a new version of the whole row. (Only very long values that didn't change are left where they are.) Often every index gets a new entry too. So a counter that changes all the time doesn't belong in a row with 50 columns. Give it a small table of its own.`]]});
