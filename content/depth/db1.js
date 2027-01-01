// ==== db.intro ====
MORE({id:"db.intro",
wk:{t:"Two orders at the same moment: why is one of them gone?",
h:`<p>A small shop keeps its orders in one file, and both computers in the shop can open it. There are two orders in it: a mug and a lamp. Now the phone rings twice. Lena takes an order for a tent on her computer. At the same moment, Raj takes an order for a chair on his. Both press Save. What is in the file afterwards?</p>`,
steps:[
["1. The obvious way: open, add, save", `<p>The first program that most people write does three things. It <b>opens</b> the file and reads all the orders into a list. It <b>adds</b> the new order to this list. Then it <b>saves</b>: it writes the whole list back into the file. A text editor works like that too.</p>
<p>As long as one person works in the shop, nothing goes wrong. So nobody notices the mistake until two people have the file open at the same time.</p>`],
["2. Trace it slowly", `<table class="trace"><tr><th>what happens</th><th>that person's own list</th><th>the file</th></tr>
<tr><td>Lena opens the file</td><td>mug, lamp</td><td>mug, lamp</td></tr>
<tr><td>Raj opens the file</td><td>mug, lamp</td><td>mug, lamp</td></tr>
<tr><td>Lena adds a tent</td><td>mug, lamp, tent</td><td>mug, lamp</td></tr>
<tr><td>Raj adds a chair</td><td>mug, lamp, chair</td><td>mug, lamp</td></tr>
<tr><td>Lena saves</td><td>mug, lamp, tent</td><td>mug, lamp, tent</td></tr>
<tr><td>Raj saves</td><td>mug, lamp, chair</td><td>mug, lamp, chair</td></tr></table>
<p>The tent was in the file for a moment. Then it was gone.</p>`],
["3. What went wrong?", `<p>Nobody typed anything wrong, and no program reported an error. But Raj's list was a <b>copy</b>, and it was made before Lena saved. When he wrote it back, he put an old state over the new one. The mistake is so common that it has a name: a <b>lost update</b>.</p>
<p>So here is the question to carry along, for every program that changes shared data: <b>do I send back everything, or only my change?</b></p>`],
["4. Send only the change", `<p>With a database, nobody writes back a list. One program looks after the orders, and the others send it short messages in SQL. Lena's message is <code>INSERT INTO orders (item) VALUES ('tent')</code>, which means "add an order for a tent". Raj sends the same with a chair. Even if both arrive at once, the result is as if one came after the other:</p>
<table class="trace"><tr><th>message</th><th>orders after it</th></tr>
<tr><td>Lena: add a tent</td><td>1 mug, 2 lamp, 3 tent</td></tr>
<tr><td>Raj: add a chair</td><td>1 mug, 2 lamp, 3 tent, 4 chair</td></tr></table>
<p>Raj's chair is added to the newest state, not to an old copy. The database gives out the numbers too, so no two orders get the same one.</p>`],
["5. The code", `<pre><code class="py">import os, sqlite3, tempfile

# one database file that both people open
path = os.path.join(tempfile.mkdtemp(), "shop.db")
lena = sqlite3.connect(path)
raj = sqlite3.connect(path)
lena.execute("""CREATE TABLE orders
                (id INTEGER PRIMARY KEY, item TEXT)""")

add = "INSERT INTO orders (item) VALUES (?)"
for person, item in [(lena, "mug"), (lena, "lamp"),
                     (lena, "tent"), (raj, "chair")]:
    with person:
        person.execute(add, (item,))

find = "SELECT id, item FROM orders ORDER BY id"
rows = raj.execute(find).fetchall()
rows  # -&gt; [(1, 'mug'), (2, 'lamp'), (3, 'tent'), (4, 'chair')]</code></pre>
<p>When a <code>with person:</code> block ends without an error, the change is saved for good. That is called a commit. Here one program plays both people, with one connection for each.</p>
<p>Raj's connection was open before Lena added the tent, just as in step 2. Still nothing is lost: each <code>INSERT</code> brings only the new order, and SQLite lets only one connection write at a time. For two real computers you would use a database server, such as PostgreSQL.</p>`],
["6. Cost, and the cases to test", `<p>With the file, every new order means reading and writing all n orders again. The database only changes the place where the new order goes, so a long list hardly slows it down.</p>
<p>Test a change too, not only a new row. There are 5 lamps, and both people sell one. If each program reads the 5, takes one away and stores a 4, you have the old mistake again, <b>even with a database</b>. The right answer is 3. So send the change itself: <code>UPDATE stock SET pieces = pieces - 1 WHERE item = 'lamp'</code>.</p>`]]},
faq:[
["SQL, SQLite, MySQL, PostgreSQL: what is what?", `<p>SQL is the language. SQLite, MySQL and PostgreSQL are databases that understand it. MySQL and PostgreSQL run as programs of their own, often on another computer, and many programs talk to them. SQLite is built into your program and keeps everything in one file. Each of the three has a few words and rules of its own, so a query may need a small change when you move it. The basics are the same.</p>`],
["Isn't a spreadsheet a database too?", `<p>It looks like one, with its rows and columns. For a list that you keep yourself, it's a good tool. But normally any cell takes anything, even an order from a customer who isn't on your list. A database can refuse that. And a spreadsheet isn't made for many programs that read and write at once. It's for people who look and type. A database is for programs that ask and change things all day.</p>`],
["Couldn't each program just add a line to the end of the file?", `<p>That's better than writing everything back, and many programs keep their logs that way. But if two programs look up the last number at the same moment, both orders get the same new number. To cancel an order, you write the whole file again, or you add a line that says "cancelled", and then every program must understand such lines. And to find one order, you read every line. You can solve these problems one by one. In the end you have built a small database of your own.</p>`],
["Is the data in memory or on the disk?", `<p>Usually on the disk, so it's still there after a restart. The parts that were used recently are also kept in memory, because reading from there is much faster. When you commit, the database normally makes sure that your change is on the disk before it says "done". The name <code>:memory:</code> in our examples is an exception: that database is gone when you close it.</p>`],
["Database, table, schema: what is the difference?", `<p>A table holds one kind of thing, such as customers. A database holds all the tables that belong together. People also say "database" for the program that looks after them. The schema is the plan: which tables there are, which columns they have, and which rules the values must follow. The rows change all day, the schema only now and then. The word schema has other meanings too. In PostgreSQL, it is a named group of tables inside a database. In MySQL, it's another word for database.</p>`]],
myth:[
["Once it's in a database, data can't get lost", `Normally, a committed change survives a crash or a power cut. But a <code>DELETE</code> without a <code>WHERE</code> empties the whole table, and that change is kept just as safely. And if the disk breaks, the database on it is gone. So make backups, keep them in another place, and try out whether you can restore them.`],
["A database is always faster than a file", `If you need every line, a plain file is quick as well. And without an index, a database also looks at every row to find one. It's fast when it can go straight to the right place, as you do with the index at the back of a book.`],
["The id says where the row is: 3 is the third row", `In a spreadsheet, row 3 becomes row 2 when you delete the row above it. An id is different: it's a name, not a place. If you delete order 2, order 3 is still order 3. That's why other tables can use the id to point at this row.`],
["It's called relational because the tables are related", `In the theory behind these databases, a <b>relation</b> is a table: rows that all have the same columns. So a database with one single table is relational too. The links between tables have another name, <b>relationships</b>, and you make them with foreign keys.`]]});
// ==== db.sql ====
MORE({id:"db.sql",
wk:{t:"Under 900 in Leeds or York: why is a flat for 1,250 in the list?",
h:`<p>The table <code>flats</code> has seven flats, each with a city and the rent for one month. The rent of flat 5 isn't known yet, so it's <code>NULL</code>. You want to see the flats in Leeds or York for under 900, the cheapest first.</p>`,
steps:[
["1. The obvious way: write it as you say it", `<pre><code>SELECT id, city, rent
FROM flats
WHERE city = 'Leeds'
  OR city = 'York'
  AND rent &lt; 900
ORDER BY rent</code></pre>
<p>That's nearly word for word what you said, and there is no error. You get four flats. But the last one is flat 1 in Leeds, for 1,250. You said "under 900". How did it get in?</p>`],
["2. What WHERE asks each row", `<p><code>WHERE</code> takes one row at a time and asks one question: <b>is the whole condition true?</b> Only a clear yes lets the row through.</p>
<p>If AND and OR stand side by side, AND is worked out first. You know this from numbers: 2 + 3 × 4 is 14, because × goes before +. So the database reads your condition as if it had these brackets:</p>
<pre><code>city = 'Leeds'
OR (city = 'York'
    AND rent &lt; 900)</code></pre>
<p>In words: every flat in Leeds, whatever it costs, and the flats in York for under 900.</p>`],
["3. Trace it", `<table class="trace"><tr><th>flat</th><th>Leeds</th><th>York and under 900</th><th>whole condition</th></tr>
<tr><td>1 Leeds 1250</td><td>true</td><td>false</td><td>true</td></tr>
<tr><td>2 York 780</td><td>false</td><td>true</td><td>true</td></tr>
<tr><td>3 Hull 600</td><td>false</td><td>false</td><td>false</td></tr>
<tr><td>4 Leeds 820</td><td>true</td><td>false</td><td>true</td></tr>
<tr><td>5 York NULL</td><td>false</td><td>unknown</td><td>unknown</td></tr>
<tr><td>6 York 950</td><td>false</td><td>false</td><td>false</td></tr>
<tr><td>7 Leeds 700</td><td>true</td><td>false</td><td>true</td></tr></table>
<p>Look at flat 1. The part about York is false. But the flat is in Leeds, and with OR one true part is enough. So its rent makes no difference.</p>`],
["4. Put brackets round what belongs together", `<p>You meant two things, and both must be true: it's one of the two cities, <b>and</b> the rent is under 900. So the brackets go round the cities:</p>
<pre><code>(city = 'Leeds'
  OR city = 'York')
AND rent &lt; 900</code></pre>
<table class="trace"><tr><th>flat</th><th>Leeds or York</th><th>under 900</th><th>whole condition</th></tr>
<tr><td>1 Leeds 1250</td><td>true</td><td>false</td><td>false</td></tr>
<tr><td>2 York 780</td><td>true</td><td>true</td><td>true</td></tr>
<tr><td>3 Hull 600</td><td>false</td><td>true</td><td>false</td></tr>
<tr><td>4 Leeds 820</td><td>true</td><td>true</td><td>true</td></tr>
<tr><td>5 York NULL</td><td>true</td><td>unknown</td><td>unknown</td></tr>
<tr><td>6 York 950</td><td>true</td><td>false</td><td>false</td></tr>
<tr><td>7 Leeds 700</td><td>true</td><td>true</td><td>true</td></tr></table>
<p>Flats 2, 4 and 7 stay. Flat 5 is in the right city, but nobody knows if it costs less than 900. With AND, true and unknown make unknown, and that isn't a clear yes.</p>`],
["5. The code", `<pre><code class="py">import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE flats (id INT, city TEXT, rent INT)")
db.executemany("INSERT INTO flats VALUES (?, ?, ?)", [
    (1, "Leeds", 1250), (2, "York", 780), (3, "Hull", 600),
    (4, "Leeds", 820), (5, "York", None), (6, "York", 950),
    (7, "Leeds", 700)])

sql = """
SELECT id, rent
FROM flats
WHERE city IN ('Leeds', 'York')
  AND rent &lt; 900
ORDER BY rent"""
db.execute(sql).fetchall()  # -&gt; [(7, 700), (2, 780), (4, 820)]</code></pre>
<p><code>city IN ('Leeds', 'York')</code> means the same as the brackets with OR. It's shorter, and without the OR there is nothing to misread.</p>`],
["6. Cost, and the cases to test", `<p>The database looks at each of the n flats once: O(n). Then it sorts the k flats that are left: O(k log k). If people search like this all day, an index on city and rent lets it skip the other flats.</p>
<p>Test one row for every way to fail: the right city but too expensive, cheap enough but in the wrong city, and a rent that is missing. Then test the edge. With <code>&lt; 900</code>, a flat for exactly 900 is out. Is that what you meant?</p>`]]},
faq:[
["Can't I fetch everything and filter in Python?", `<p>You can, and with 100 rows nobody notices. With a million rows, all of them have to travel to your program, only for the few that you need. The database filters where the data is, and with an index it can skip most rows. So let it filter, sort and add up, and send you only the answer.</p>`],
["Do I have to write SQL in capital letters?", `<p>No, <code>select city from flats</code> works too. Capitals for the SQL words are a habit that makes a query easier to read. But the text in quotes is data, and there it can matter: in SQLite and PostgreSQL, <code>city = 'leeds'</code> doesn't find "Leeds". In MySQL it does, with the usual settings.</p>`],
["Single quotes or double quotes?", `<p>Single quotes for text: <code>'London'</code>. In standard SQL, double quotes stand for the name of a column or table. So with <code>city = "London"</code>, PostgreSQL looks for a column called London and reports an error. SQLite and MySQL often let it pass, so you only notice when you change to another database. For an apostrophe inside the text, write two: <code>'O''Brien'</code>.</p>`],
["What's wrong with <code>SELECT *</code>?", `<p>Nothing, while you're looking around in a table. In a program, write the names of the columns. Then the result stays the same when somebody adds a column, long texts that you don't need stay where they are, and the next reader sees what you use.</p>`],
["Where do rows without a value go when I sort?", `<p>That depends on the database. From small to large, SQLite and MySQL put NULL first, and PostgreSQL puts it last. So "cheapest first" can start with things that have no price at all. Say what you want: leave them out with <code>price IS NOT NULL</code>, or put them last, in all three, with <code>ORDER BY price IS NULL, price</code>.</p>`]],
myth:[
["<code>WHERE city = 'Leeds' OR 'York'</code> finds both cities", `OR joins two conditions, and the text <code>'York'</code> alone isn't one. PostgreSQL reports an error. SQLite and MySQL treat such a text as false, so you get only Leeds, and it looks like a normal answer. Write <code>city IN ('Leeds', 'York')</code>.`],
["<code>700 &lt; rent &lt; 900</code> works as it does in Python", `SQLite and MySQL work out <code>700 &lt; rent</code> first. That gives 0 or 1, and both are under 900, so every flat with a known rent gets through. PostgreSQL reports an error. Write <code>rent &gt; 700 AND rent &lt; 900</code>.`],
["DISTINCT looks only at the first column", `It compares whole rows. <code>SELECT DISTINCT city, rent</code> drops a row only if city <b>and</b> rent are the same as in another one, so Leeds can still come several times. Brackets, as in <code>DISTINCT(city), rent</code>, change nothing.`],
["LIMIT 10 makes a query fast", `It makes the answer short, not always the work. With ORDER BY, the database has to look at all the matching rows before it knows which ten come first. Only an index that is already in this order lets it stop early. Without ORDER BY it can stop after ten rows, but then nobody has said which ten.`]]});
// ==== db.joins ====
MORE({id:"db.joins",
wk:{t:"Which bus does each pupil take home? A join by hand",
h:`<p>A school has two lists. One says which bus each pupil takes home. The other says where each bus goes.</p>
<p><b>pupils:</b> Amy 2, Ben 1, Cem NULL, Dia 2, Eli 1<br><b>buses:</b> 1 Hill, 2 Lake, 3 Park</p>
<p>Cem walks home, so he has no number. Write down where everybody goes. Cem has to be on the list too, so that nobody is forgotten.</p>`,
steps:[
["1. The obvious way: compare every pair", `<p>Take Amy and go through all the buses: "is your number 2?" Then take Ben, and go through all the buses again. 5 pupils times 3 buses make 15 comparisons.</p>
<p>That is exactly what a join <b>means</b>: of all possible pairs, keep those where the <code>ON</code> condition is true. For one school you can even do it like this. But a million orders and a hundred thousand customers would take 100 billion comparisons. There must be a shorter way to the same answer.</p>`],
["2. What do you do again and again?", `<p>For every pupil you search the same three buses from the top. So do that work once: go through the buses one time, and note for each number where the bus goes. In Python, that's a dict: <code>{1: "Hill", 2: "Lake", 3: "Park"}</code>.</p>
<p>This dict is what you carry along. After that, each pupil needs <b>one look</b>, however many buses there are.</p>`],
["3. Trace it", `<table class="trace"><tr><th>pupil</th><th>bus</th><th>the dict says</th><th>row in the result</th></tr>
<tr><td>Amy</td><td>2</td><td>Lake</td><td>Amy, Lake</td></tr>
<tr><td>Ben</td><td>1</td><td>Hill</td><td>Ben, Hill</td></tr>
<tr><td>Cem</td><td>NULL</td><td>nothing</td><td>Cem, NULL</td></tr>
<tr><td>Dia</td><td>2</td><td>Lake</td><td>Dia, Lake</td></tr>
<tr><td>Eli</td><td>1</td><td>Hill</td><td>Eli, Hill</td></tr></table>
<p>Cem finds nothing. An INNER JOIN would drop him now. A LEFT JOIN keeps every row of the first table and fills the gap with NULL.</p>`],
["4. The code", `<pre><code class="py">import sqlite3

buses = [(1, "Hill"), (2, "Lake"), (3, "Park")]
pupils = [("Amy", 2), ("Ben", 1), ("Cem", None),
          ("Dia", 2), ("Eli", 1)]

def left_join(pupils, buses):
    goes_to = {}
    for number, place in buses:       # once through the buses
        goes_to[number] = place
    rows = []
    for name, bus in pupils:          # one look for each pupil
        rows.append((name, goes_to.get(bus)))
    return rows

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE pupils (name TEXT, bus INTEGER)")
db.execute("""CREATE TABLE buses
              (number INTEGER PRIMARY KEY, place TEXT)""")
db.executemany("INSERT INTO buses VALUES (?, ?)", buses)
db.executemany("INSERT INTO pupils VALUES (?, ?)", pupils)

sql = """
SELECT p.name, b.place
FROM pupils p
LEFT JOIN buses b
  ON b.number = p.bus
ORDER BY p.name"""
left_join(pupils, buses) == db.execute(sql).fetchall()  # -&gt; True</code></pre>
<p>Your function and the database give the same rows. For a number that isn't in the dict, <code>get</code> gives <code>None</code>, and that's how Python shows NULL.</p>`],
["5. Turn the question round", `<p>Now you want to know who sits on each bus. The buses must all be kept, so they come first: <code>FROM buses b LEFT JOIN pupils p ON p.bus = b.number</code>. One number can now lead to several pupils, so the dict needs a list for each bus.</p>
<table class="trace"><tr><th>bus</th><th>the dict says</th><th>rows in the result</th></tr>
<tr><td>1 Hill</td><td>Ben, Eli</td><td>2</td></tr>
<tr><td>2 Lake</td><td>Amy, Dia</td><td>2</td></tr>
<tr><td>3 Park</td><td>nobody</td><td>1, with NULL</td></tr></table>
<p>Three buses became five rows. And here is the rule behind it. If you join to a column where every value exists only once, like the number of a bus, each row of the first table finds <b>at most one</b> partner, so none of them comes back twice. In the other direction, a row comes back once for each partner.</p>`],
["6. Cost, and the cases to test", `<p>With n pupils and m buses, comparing all pairs is O(n · m). With the dict it's O(n + m), and the dict needs O(m) memory. Many databases do the same and call it a <b>hash join</b>. They usually build the dict from the smaller table. If there is an index on the bus number, a database can look there instead. Here the number is the primary key, so that's what SQLite does.</p>
<p>Test a pupil without a bus, a bus without pupils, two pupils on one bus, and a number that no bus has.</p>`]]},
faq:[
["What is the difference between LEFT JOIN and LEFT OUTER JOIN?", `<p>There is none: you can always leave out the word OUTER. In the same way, JOIN alone means INNER JOIN. "Outer" is the family name for the joins that keep rows without a partner: LEFT, RIGHT and FULL.</p>`],
["How do I join three tables?", `<p>One after the other. The result of the first join works like a table, and the next JOIN adds one more to it, with its own ON. In a library: take the loans, add the member for each loan, then add the book for each loan. Start with the table that has one row for each line you want to see, and count the rows after every step. If the number grows and you didn't expect it, look at the join you added last.</p>`],
["Does it matter which table comes first?", `<p>With INNER JOIN it doesn't. You get the same rows, and the database chooses for itself where to start. With LEFT JOIN it matters a lot, because all the rows of the first table are kept. That's also why you rarely need a RIGHT JOIN: swap the two tables and write LEFT.</p>`],
["What does <code>FROM a, b WHERE a.id = b.a_id</code> mean?", `<p>That's an older way to write an INNER JOIN, and the result is the same. The comma makes all pairs, and WHERE keeps the ones that match. If you forget the condition, there is no error, only far too many rows. With <code>JOIN … ON</code>, each condition stands next to its table, so you see at once if one is missing.</p>`],
["When is EXISTS better than a join?", `<p>When you need nothing from the second table except a yes or no. "Customers with the dates of their orders" needs a join. "Customers who have ordered something" doesn't: with a join, somebody with three orders comes out three times. <code>WHERE EXISTS (…)</code> gives each customer once, and the database can stop at the first order that it finds.</p>`]],
myth:[
["If both sides are NULL, they match", `NULL means unknown, and nobody can say that two unknown values are equal. So two people without a city aren't joined as if they lived in the same place. Careful when you join by hand: in Python, <code>None == None</code> is true.`],
["A join is the overlap of two circles", `That picture shows which rows have a partner, and no more. A join makes <b>pairs</b>. A customer with three orders comes out three times, each time next to another order, and every row has the columns of both tables. Two circles can't show that.`],
["You can only join a foreign key to a primary key", `ON takes any condition: the same city, a date between two others, a price in a range. A foreign key is a rule for writing, and it keeps wrong numbers out. It doesn't join anything. In the query you still say what belongs together.`],
["Joins are slow, so put everything into one table", `With an index on the join column, the database goes straight to the rows that match. To show one customer with ten orders, it doesn't read the orders of all the others. A slow join often means that this index is missing. One wide table repeats its facts, and one day two copies say different things.`]]});
// ==== db.groupby ====
MORE({id:"db.groupby",
wk:{t:"The best scorer of each team, with the name",
h:`<p>A table <code>scorers</code> has six players, three in each team, with the goals of this season:</p>
<p><b>Red:</b> Ana 7, Bo 9, Cleo 4<br><b>Blue:</b> Dev 6, Eda 6, Finn 2</p>
<p>For each team, who has scored the most?</p>`,
steps:[
["1. The obvious way: ask for the name too", `<pre><code>SELECT team, player,
       MAX(goals)
FROM scorers
GROUP BY team</code></pre>
<p>PostgreSQL refuses this query, and so does MySQL with its normal settings: <code>player</code> is neither in GROUP BY nor inside an aggregate. SQLite does answer, and for a single <code>MAX</code> it even takes the name from a row with the highest number: Bo for Red. But for Blue it shows only one of the two players with 6 goals. The other one is missing, and nobody tells you.</p>`],
["2. What is left of a group?", `<p>GROUP BY makes <b>one row</b> out of each team, with room for one value in each column. The team is no problem: it's the same for everybody in the group. <code>MAX(goals)</code> is one number, so it fits too. But Red has three players. Which name should the row show? The query doesn't say.</p>
<p>So ask two questions, one after the other. What is the highest number in each team? And who has it? From the first question to the second you carry a small table: <b>each team with its highest number</b>.</p>`],
["3. First question: the highest number", `<table class="trace"><tr><th>team</th><th>goals in the group</th><th>top</th></tr>
<tr><td>Red</td><td>7, 9, 4</td><td>9</td></tr>
<tr><td>Blue</td><td>6, 6, 2</td><td>6</td></tr></table>
<p>This is a plain GROUP BY: team and <code>MAX(goals)</code>, no names. The highest number is called <code>top</code> here and in the code. Six rows have become two.</p>`],
["4. Second question: who has it?", `<p>Now go back to all six players. Put the <code>top</code> of the team next to each of them, and compare it with the goals.</p>
<table class="trace"><tr><th>player</th><th>team</th><th>goals</th><th>top</th><th>stays?</th></tr>
<tr><td>Ana</td><td>Red</td><td>7</td><td>9</td><td>no</td></tr>
<tr><td>Bo</td><td>Red</td><td>9</td><td>9</td><td>yes</td></tr>
<tr><td>Cleo</td><td>Red</td><td>4</td><td>9</td><td>no</td></tr>
<tr><td>Dev</td><td>Blue</td><td>6</td><td>6</td><td>yes</td></tr>
<tr><td>Eda</td><td>Blue</td><td>6</td><td>6</td><td>yes</td></tr>
<tr><td>Finn</td><td>Blue</td><td>2</td><td>6</td><td>no</td></tr></table>
<p>To put a value from another table next to each row, you need a join. And this time nobody gets lost: Dev and Eda both stay.</p>`],
["5. The code", `<pre><code class="py">import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE scorers (player TEXT, team TEXT, goals INT)")
db.executemany("INSERT INTO scorers VALUES (?, ?, ?)", [
    ("Ana", "Red", 7), ("Bo", "Red", 9), ("Cleo", "Red", 4),
    ("Dev", "Blue", 6), ("Eda", "Blue", 6), ("Finn", "Blue", 2)])

sql = """
SELECT s.team, s.player
FROM scorers s
JOIN (SELECT team, MAX(goals) AS top
      FROM scorers
      GROUP BY team) t
  ON t.team = s.team
  AND t.top = s.goals
ORDER BY s.team, s.player"""
rows = db.execute(sql).fetchall()
rows  # -&gt; [('Blue', 'Dev'), ('Blue', 'Eda'), ('Red', 'Bo')]</code></pre>
<p>The query in brackets is the first question. Its answer works like a small table, here called <code>t</code>. The join needs both conditions. Without <code>t.team = s.team</code>, a player from Red with 6 goals would get in too, because 6 is the highest number of Blue.</p>`],
["6. Cost, and the cases to test", `<p>The table is read twice, once for the groups and once for the players. If the groups are kept in a hash table, that's O(n), plus the sorting at the end. The lesson on window functions shows a shorter way, with <code>RANK()</code>.</p>
<p>Test a tie, and ask if everybody in it should be shown. Test a team where no goals are known. Its highest number is NULL, NULL is equal to nothing, and the team is missing from the answer.</p>`]]},
faq:[
["What is the difference between GROUP BY and DISTINCT?", `<p>If you only list the groups, there is none: <code>SELECT DISTINCT city</code> and <code>SELECT city</code> with <code>GROUP BY city</code> both show every city once. Use DISTINCT when you only want to see which values there are. Use GROUP BY when you want to work something out for each of them, such as a count or a sum.</p>`],
["Can I group by two columns?", `<p>Yes. <code>GROUP BY city, year</code> makes one group for each pair that occurs: Leeds 2025, Leeds 2026, York 2025 and so on. Every column that you add can only split the groups further. If you add the order number, each group is a single order, and nothing is summed up any more.</p>`],
["What do COUNT and SUM give without GROUP BY?", `<p>Then all the rows are one group, and you get exactly one row, even if nothing matches. In that case COUNT gives 0, but SUM, AVG, MIN and MAX give NULL. With GROUP BY it's different: no rows, no groups, so the result is empty. If your program needs a number, write <code>COALESCE(SUM(amount), 0)</code>.</p>`],
["Where do rows go that have NULL in the group column?", `<p>They form one group of their own, and its name is NULL. That's surprising, because <code>NULL = NULL</code> isn't true in WHERE or in a join. But GROUP BY puts all missing values together, and DISTINCT does the same. To give this group a name, select <code>COALESCE(city, 'unknown')</code>.</p>`],
["How do I count per month when the column holds a date?", `<p>Group by the month that you work out from the date: <code>strftime('%Y-%m', day)</code> in SQLite, <code>date_trunc('month', day)</code> in PostgreSQL. Keep the year in it. With the month alone, January 2025 and January 2026 land in one group. And remember that a month without any rows doesn't show up at all.</p>`]],
myth:[
["The average of the group averages is the overall average", `You can only rely on that if all groups have the same size. Two ratings with an average of 5 and eight ratings with an average of 3 don't make 4. All ten together make 3.4. Carry the sum and the count of each group, add them up, and divide at the very end.`],
["GROUP BY also sorts the groups", `It often looks like that, because one way to build groups is to sort the rows first. Another way is a hash table, and then the groups come in any order. The database picks the way, and it may change its mind when the table grows. If you need an order, write ORDER BY.`],
["COUNT(1) is faster than COUNT(*)", `Both count the rows, and both give the same number. The star doesn't mean "read all the columns" here. It means "every row". So write <code>COUNT(*)</code>: it says what you want, and it isn't slower.`],
["<code>itertools.groupby</code> is the GROUP BY of Python", `It only puts neighbours together. With the teams Red, Blue, Red you get three groups. Sort by the team first, or collect the rows in a dict with one entry for each team. The dict is much closer to what SQL does.`]]});
// ==== db.er ====
MORE({id:"db.er",
wk:{t:"Playlists and songs: from four sentences to tables",
h:`<p>You build a music app. The owner tells you:</p>
<ol><li>A playlist belongs to one person. A person can have many playlists.</li><li>A song can be in many playlists.</li><li>The songs of a playlist have an order.</li><li>The same song may come twice in one playlist.</li></ol>
<p>Which tables do you need, and where do the foreign keys go?</p>`,
steps:[
["1. The obvious way: a song belongs to a playlist", `<p>On the screen, you see a playlist with its songs. So it feels natural to give each song a column <code>playlist_id</code>.</p>
<p>That works for the first playlist. Then Ida puts the song "Blue" into a second one. The column has room for one number only, so somebody stores "Blue" again, as a new row. Now one song has two rows. Correct the title in one of them, and the other one stays wrong.</p>`],
["2. Ask both ways", `<p>Forget the screen. Take two things at a time, such as a person and a playlist, and ask both ways: <b>how many playlists can one person have? How many people can one playlist have?</b> These two questions are what you carry through the whole model.</p>
<p>Don't guess the answers. Write down a few examples that must be allowed, and count.</p>`],
["3. Person and playlist: count the partners", `<p>Take the examples one after the other, and count the partners you have seen so far.</p>
<table class="trace"><tr><th>example</th><th>playlists of this person</th><th>people of this playlist</th></tr>
<tr><td>Ida, Morning</td><td>1</td><td>1</td></tr>
<tr><td>Ida, Sport</td><td>2</td><td>1</td></tr>
<tr><td>Tom, Rain</td><td>1</td><td>1</td></tr></table>
<p>The largest numbers are 2 and 1: a person has many playlists, a playlist has one person. The playlist has just one partner, so it can store it: the foreign key is <code>playlists.person_id</code>.</p>
<p>An example can prove "many". It can't prove "one". You only know that from the owner's first sentence.</p>`],
["4. Playlist and song: count again", `<table class="trace"><tr><th>example</th><th>songs of this playlist</th><th>playlists with this song</th></tr>
<tr><td>Morning, Blue</td><td>1</td><td>1</td></tr>
<tr><td>Morning, Stars</td><td>2</td><td>1</td></tr>
<tr><td>Sport, Blue</td><td>1</td><td>2</td></tr></table>
<p>2 and 2: many on both sides. Neither of the two has room for the link. So it gets a table of its own, a junction table. Let's call it <code>entries</code>: one row for each place in a playlist.</p>`],
["5. What belongs to the link, and what is its key?", `<p>Where does the order of the songs go? "Blue" can be first in one playlist and fifth in another. So the position isn't a fact about the song, and it isn't one about the playlist either. It belongs to the entry.</p>
<p>Now the key. In a junction table, people usually take the two ids together. Here that would be wrong: "Blue" may come twice in one playlist, and such a key would refuse the second one. What can't exist twice is a <b>place</b>: a playlist has only one song at position 3. So the key is <code>(playlist_id, position)</code>.</p>`],
["6. The code", `<pre><code class="py">import sqlite3

db = sqlite3.connect(":memory:")
db.execute("PRAGMA foreign_keys = ON")
db.executescript("""
CREATE TABLE people (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE songs (id INTEGER PRIMARY KEY, title TEXT);
CREATE TABLE playlists (
    id INTEGER PRIMARY KEY, name TEXT,
    person_id INTEGER NOT NULL REFERENCES people (id));
CREATE TABLE entries (
    playlist_id INTEGER NOT NULL REFERENCES playlists (id)
        ON DELETE CASCADE,
    position INTEGER NOT NULL,
    song_id INTEGER NOT NULL REFERENCES songs (id),
    PRIMARY KEY (playlist_id, position));
INSERT INTO people VALUES (1, 'Ida');
INSERT INTO songs VALUES (1, 'Blue'), (2, 'Stars');
INSERT INTO playlists VALUES (1, 'Morning', 1);
INSERT INTO entries VALUES (1, 1, 1), (1, 2, 2), (1, 3, 1);
""")
sql = """
SELECT s.title
FROM entries e
JOIN songs s ON s.id = e.song_id
WHERE e.playlist_id = 1
ORDER BY e.position"""
[title for (title,) in db.execute(sql)]  # -&gt; ['Blue', 'Stars', 'Blue']</code></pre>
<p>"Blue" comes twice, and still its title is stored once.</p>`],
["7. Cost, and sentences that test the model", `<p>To show a playlist with k songs, the database reads k entries and looks up k titles. But if you move a song from place 9 to place 2, all the songs in between get a new position. That is the price of this model. For very long lists, some apps leave gaps between the numbers, such as 10, 20, 30. Then a song that moves in between gets 15, and all the others keep their number.</p>
<p>Test a model with sentences, before there is any data. "Ida deletes a playlist": its entries go too, because of <code>ON DELETE CASCADE</code>, and the songs stay. "Two friends share a playlist": now a playlist has many people, so this link needs a table too. Ask the owner today, while a change is only a line on paper.</p>`]]},
faq:[
["How do I read the signs at the ends of the lines?", `<p>A sign says how many things of the box <b>next to it</b> belong to one thing of the other box. A circle means zero, a short bar means one, and a fork with three prongs, the "crow's foot", means many. Two signs give the least and the most. Circle and fork next to <code>orders</code>: a customer has zero or more orders. Two bars next to <code>customers</code>: an order has exactly one customer.</p>`],
["A column or a table of its own: how do I decide?", `<p>Take the city of a customer. Can one customer have several? Do you store facts about the city itself, such as its country? Do other tables point at it? If the answer is no three times, a column is enough. One yes, and it should be a table. Think longest about the first question, because "only one" often turns into "several" later.</p>`],
["Does a junction table need an id of its own?", `<p>Often it doesn't: the two foreign keys together are the key, and the same pair can't come twice. An extra id helps if other tables point at the row, for example an invoice for an enrolment, or if the same pair may come again. Even then, add a UNIQUE rule for whatever must not be repeated.</p>`],
["What if the rules change later?", `<p>Then you change the tables with a script. That's called a migration. Say a task had one helper, and now it may have several. You create a table <code>task_helpers</code>, copy every existing pair into it, change the queries, and remove the old column at the end. It can be done, but one question at the start would have been cheaper.</p>`],
["Is it <code>customer</code> or <code>customers</code>?", `<p>Both are common. What counts is that you do it the same way everywhere. This course mostly uses the plural for tables, and <code>customer_id</code> for a column that points at one row. Avoid names that are words of SQL, such as <code>order</code> or <code>group</code>: you would have to put them in quotes in every query.</p>`]],
myth:[
["Every customer in the old list has one address, so one column is enough", `Perhaps nobody has needed a second one yet, or the old form had room for only one. Old data shows how it was, not what must be possible. "At most one" is a rule, so ask the people who know the business. Only the opposite works: a single customer with two addresses proves that you need room for several.`],
["Every noun in the text becomes a table", `Some nouns are only facts about another thing, like the title of a song. Others aren't stored at all: the app, the screen, the button. A noun becomes a table if you store several facts about it, or if something else has to point at it.`],
["One-to-one means two tables", `Most of the time one table is simpler: put the columns together. Two tables are worth it if the second part is often missing, if it's large and rarely read, or if fewer people may see it, like the bank details of an employee.`],
["The lines show how the data flows", `They show what is linked to what, and how many of each. They don't say what happens first, who clicks where, or where the data travels. For steps in time you need another drawing, such as a flow chart.`]]});
// ==== db.keys ====
MORE({id:"db.keys",
wk:{t:"Never sell the same seat twice",
h:`<p>A small cinema has one show every evening. A ticket has a day, a seat and the name of the buyer. Four people want to buy, in this order:</p>
<ol><li>Ada: Friday, seat A1</li><li>Ben: Friday, seat A2</li><li>Cy: Saturday, seat A1</li><li>Dora: Friday, seat A1</li></ol>
<p>Three of them can have what they want. Dora can't, because that seat is Ada's. How do you make sure of it, even when many people buy at once?</p>`,
steps:[
["1. The obvious way: look first, then sell", `<p>The program asks: "is there a ticket for Friday, A1?" If there is none, it stores the new ticket. When you try it out alone, it always works.</p>
<p>Now Ada and Dora press "Buy" at the same moment. Both programs look, and both find nothing. Both programs store a ticket. On Friday, two people stand in front of one seat.</p>
<p>There is a gap between looking and storing. Looking twice doesn't help, because after the second look there is a gap again.</p>`],
["2. Let the table say no", `<p>The database sees every ticket, whichever program sends it. So give the rule to the table, as a UNIQUE constraint. Then nobody looks first. The program tries to store the ticket, and if the seat is taken, it gets an error.</p>
<p>One question is left, and it's the one to carry along: <b>what exactly must not come twice?</b></p>`],
["3. Trace four rules", `<p>Send the same four tickets to four tables, each with another rule. The heading shows the rule: "day, seat" stands for <code>UNIQUE (day, seat)</code>. A "no" means that the ticket is refused.</p>
<table class="trace"><tr><th>ticket</th><th>seat</th><th>day</th><th>day, seat</th><th>day, seat, buyer</th></tr>
<tr><td>Fri A1 Ada</td><td>sold</td><td>sold</td><td>sold</td><td>sold</td></tr>
<tr><td>Fri A2 Ben</td><td>sold</td><td>no</td><td>sold</td><td>sold</td></tr>
<tr><td>Sat A1 Cy</td><td>no</td><td>sold</td><td>sold</td><td>sold</td></tr>
<tr><td>Fri A1 Dora</td><td>no</td><td>no</td><td>no</td><td>sold</td></tr></table>
<p>The first rule is too strict: Cy can't sit on A1 on Saturday, because Ada sits there on Friday. The second one sells a single ticket each evening. The last one is too weak: Ada and Dora are different buyers, so both get the seat. Only <code>UNIQUE (day, seat)</code> stops Dora and nobody else.</p>`],
["4. How to find the right columns", `<p>Say the rule as a sentence: "For one day <b>and</b> one seat there is at most one ticket." The things after "for one" are your columns.</p>
<p>And notice the direction. <b>Fewer columns make the rule stricter, more columns make it weaker.</b> A longer list looks like more protection, but two rows only clash if they are the same in all of these columns.</p>`],
["5. The code", `<pre><code class="py">import sqlite3

db = sqlite3.connect(":memory:")
db.execute("""
CREATE TABLE tickets (
    day TEXT NOT NULL,
    seat TEXT NOT NULL,
    buyer TEXT NOT NULL,
    UNIQUE (day, seat))""")

def buy(day, seat, buyer):
    try:
        with db:
            db.execute("INSERT INTO tickets VALUES (?, ?, ?)",
                       (day, seat, buyer))
        return "sold"
    except sqlite3.IntegrityError:
        return "taken"

wishes = [("Fri", "A1", "Ada"), ("Fri", "A2", "Ben"),
          ("Sat", "A1", "Cy"), ("Fri", "A1", "Dora")]
[buy(*w) for w in wishes]  # -&gt; ['sold', 'sold', 'sold', 'taken']</code></pre>
<p>There is no SELECT in it. The same kind of error comes when a value is missing, so a real program looks at which rule was broken before it tells somebody "taken".</p>`],
["6. Cost, and the cases to test", `<p>For this rule the database keeps an index. Each new ticket costs one look into it, O(log n), and the index needs some space. In return, the gap is closed.</p>
<p>Test the same seat on another day, and another seat on the same day: both must work. Test a ticket without a seat. In most databases, UNIQUE alone lets NULL through as often as you like. That's why the code says <code>NOT NULL</code>. And test a ticket that somebody gives back. If you only mark the row as cancelled, it still blocks the seat. Delete it, or use a unique index that counts only valid tickets: SQLite and PostgreSQL allow a WHERE in it.</p>`]]},
faq:[
["Why are there gaps in my ids: 1, 2, 5?", `<p>In PostgreSQL and MySQL, a number that was given out normally doesn't come back, even if the insert was undone or the row was deleted. That's on purpose. Otherwise each insert would have to wait and see what becomes of the one before it. SQLite normally takes the highest id in the table plus 1, so there a number at the end can come back. Either way, an id is a name, never a count. If you need numbers without gaps, for example for invoices, you have to look after them yourself.</p>`],
["How do I find out which id my new row got?", `<p>Ask together with the insert. PostgreSQL and newer versions of SQLite have <code>INSERT … RETURNING id</code>, and Python's <code>sqlite3</code> has <code>cursor.lastrowid</code>. Don't ask for <code>MAX(id)</code> afterwards. Between your two statements somebody else may have added a row, and then you go on with the wrong id.</p>`],
["If the database checks everything, do I still need checks in my program?", `<p>Yes, for the people who use it. Your program can say "please enter your date of birth", right next to the field. The database only says that a rule was broken. So the two have different jobs: the program is friendly, and the database is strict. If a rule is missing somewhere, let it be missing in the program, not in the database.</p>`],
["Can I add a constraint when there are rows in the table already?", `<p>Yes, but the database normally checks all of them. If one breaks the rule, the command fails. So look for the bad rows first, for example with <code>GROUP BY email HAVING COUNT(*) &gt; 1</code>. Repair them, and then add the rule. For UNIQUE, <code>CREATE UNIQUE INDEX</code> works in all common databases. SQLite can't add a foreign key to a column that exists: there you make a new table with the rule and copy the rows. It's much less work to have the rules from the first day.</p>`]],
myth:[
["With ON DELETE CASCADE, deleting an order deletes the customer", `It only works downwards. Delete a customer, and the orders that point at them go too. Delete an order, and the customer stays. The rule belongs to the row with the foreign key: "if the row I point at goes, I go too".`],
["A foreign key can only point at a primary key", `It can point at any column that is UNIQUE, because the database has to find exactly one row for each value. Most foreign keys still point at the primary key. It's usually short, and it shouldn't change.`],
["NOT NULL makes sure that the field isn't empty", `In SQLite, PostgreSQL and MySQL, an empty text <code>''</code> is a value, and so is 0. Both get past NOT NULL. If a name must not be empty, say so with a second rule: <code>CHECK (name &lt;&gt; '')</code>.`],
["Nobody can guess a random id, so I don't need to check who is asking", `An id isn't a password. It turns up in links, in logs and in screenshots. For every request, check whether this person may see this row, whatever the id looks like.`]]});
// ==== db.window ====
MORE({id:"db.window",
wk:{t:"What was left on the card after each payment?",
h:`<p>A school canteen keeps all the payments with its cards in one table. An amount with a minus was spent, the others were paid in. The app should show every payment, and next to it the <b>balance</b>: what was left on that card afterwards.</p>
<table><tr><th>id</th><th>card</th><th>day</th><th>amount</th></tr>
<tr><td>1</td><td>Mia</td><td>1</td><td>20</td></tr>
<tr><td>2</td><td>Leo</td><td>1</td><td>10</td></tr>
<tr><td>3</td><td>Mia</td><td>2</td><td>-6</td></tr>
<tr><td>4</td><td>Leo</td><td>2</td><td>-4</td></tr>
<tr><td>5</td><td>Mia</td><td>2</td><td>-3</td></tr>
<tr><td>6</td><td>Leo</td><td>3</td><td>-4</td></tr>
<tr><td>7</td><td>Mia</td><td>4</td><td>10</td></tr></table>`,
steps:[
["1. The obvious way: add up from the start", `<p>Take a payment and all the earlier ones of the same card, and add up their amounts. Then take the next payment and do it all again. In SQL, that's a subquery for every row, or a join of the table with itself.</p>
<p>The answer is right, but look at the work. The first payment of a card means adding one number, the second two, the hundredth a hundred. A card with 1,000 payments takes 1 + 2 + … + 1,000 = 500,500 additions. Nearly all of them have been done before: you knew the balance after payment 99, and for payment 100 you start from the beginning again.</p>`],
["2. What to carry along", `<p>On paper, nobody works like that. You take the last balance and add the new payment. For this, the payments have to be in order:</p>
<ol><li>Put the payments of each card together.</li><li>Sort them by day. If two are on the same day, the smaller id comes first.</li><li>Walk down the list once and <b>carry the balance along</b>. When another card begins, start again at 0.</li></ol>`],
["3. Trace it", `<table class="trace"><tr><th>card</th><th>day</th><th>amount</th><th>before</th><th>after</th></tr>
<tr><td>Leo</td><td>1</td><td>10</td><td>0</td><td>10</td></tr>
<tr><td>Leo</td><td>2</td><td>-4</td><td>10</td><td>6</td></tr>
<tr><td>Leo</td><td>3</td><td>-4</td><td>6</td><td>2</td></tr>
<tr><td>Mia</td><td>1</td><td>20</td><td>0</td><td>20</td></tr>
<tr><td>Mia</td><td>2</td><td>-6</td><td>20</td><td>14</td></tr>
<tr><td>Mia</td><td>2</td><td>-3</td><td>14</td><td>11</td></tr>
<tr><td>Mia</td><td>4</td><td>10</td><td>11</td><td>21</td></tr></table>
<p>"Before" is what you carry when you come to a row, and "after" is the new column. In the fourth row, Mia's card begins. So Leo's 2 is forgotten, and she starts with 0. Seven rows went in and seven came out: each payment has kept its own line.</p>`],
["4. The same walk in SQL", `<p>A window function asks for exactly this walk:</p>
<ul><li><code>PARTITION BY card</code>: start again at 0 for every card.</li><li><code>ORDER BY day, id</code>: walk in this order.</li><li><code>SUM(amount)</code>: add the amount to what you carry, and write the result next to the row.</li></ul>
<pre><code class="py">import sqlite3

db = sqlite3.connect(":memory:")
db.execute("""CREATE TABLE payments
              (id INT, card TEXT, day INT, amount INT)""")
db.executemany("INSERT INTO payments VALUES (?, ?, ?, ?)", [
    (1, "Mia", 1, 20), (2, "Leo", 1, 10), (3, "Mia", 2, -6),
    (4, "Leo", 2, -4), (5, "Mia", 2, -3), (6, "Leo", 3, -4),
    (7, "Mia", 4, 10)])

sql = """
SELECT card, day, amount,
       SUM(amount) OVER (
           PARTITION BY card
           ORDER BY day, id
       ) AS balance
FROM payments
ORDER BY card, day, id"""
rows = db.execute(sql).fetchall()
[row[-1] for row in rows]  # -&gt; [10, 6, 2, 20, 14, 11, 21]</code></pre>`],
["5. Two payments on one day", `<p>Why is <code>id</code> in the ORDER BY? Leave it out, and look at Mia's card on day 2:</p>
<table class="trace"><tr><th>day</th><th>amount</th><th>ORDER BY day, id</th><th>ORDER BY day</th></tr>
<tr><td>1</td><td>20</td><td>20</td><td>20</td></tr>
<tr><td>2</td><td>-6</td><td>14</td><td>11</td></tr>
<tr><td>2</td><td>-3</td><td>11</td><td>11</td></tr>
<tr><td>4</td><td>10</td><td>21</td><td>21</td></tr></table>
<p>By the day alone, nobody can say which of the two came first. So SQL takes them as one step: it adds both amounts, and both rows show the balance after that. The 14 is never seen. Put something unique at the end of ORDER BY, such as the id, and each row has a place of its own.</p>`],
["6. Cost, and the cases to test", `<p>Sorting n payments costs O(n log n), and the walk is O(n). If there is an index on card, day and id, a database can read the rows in this order and leave out the sorting. The same walk also explains the other functions: carry a counter and you have ROW_NUMBER, carry the row before and you have LAG.</p>
<p>Test a card with a single payment, and two payments on one day. Then add a payment late, for a day in the past. All the balances after it have to change. Here they do, because the query works them out each time. If you had stored a balance in every row, you would have to correct them all yourself.</p>`]]},
faq:[
["Why is there an ORDER BY inside OVER and another one at the end?", `<p>They do two different jobs. The one inside OVER says in which order the rows are counted or added up. The one at the end sorts the finished list. Without it, the rows often come out in the order of the window, but that's luck, not a promise. One query can have three windows with three different orders, and a list can only have one. So if the order of the list matters, say it at the end as well.</p>`],
["Can I use GROUP BY and a window function in the same query?", `<p>Yes. The groups are made first, and the window then works on the finished groups. With <code>GROUP BY month</code>, <code>RANK() OVER (ORDER BY SUM(amount) DESC)</code> gives each month its place. Even <code>SUM(SUM(amount)) OVER (ORDER BY month)</code> is allowed: the inner SUM is the total of one month, the outer one adds up the months so far. If that's hard to read, make the groups in a CTE and use the window in the next step.</p>`],
["What is the difference between ROWS and RANGE?", `<p>Both say how far the window reaches. ROWS counts rows. RANGE looks at the value in ORDER BY, and rows with the same value belong together. If you write ORDER BY without a frame, you get RANGE, from the start up to the current row. That's why two payments on one day show the same balance if you order by the day alone. For "this row and the two before it", write ROWS.</p>`],
["How do I compare a day with the same day last week?", `<p><code>LAG(amount, 7)</code> looks back seven rows. That's the same day last week, if there is exactly one row for each day. In the first seven rows you get NULL, because there is no row so far back. If you calculate with it, the result is NULL too. That's honest: there is nothing to compare with. In most databases you can name another value: <code>LAG(amount, 7, 0)</code> gives 0 there. Be careful with it, because then it looks as if every day of the first week had jumped up from 0.</p>`],
["What does an empty <code>OVER ()</code> mean?", `<p>The window is the whole result. So a SUM over it gives every row the same number: the grand total. You need that for shares: <code>100.0 * amount / SUM(amount) OVER ()</code> gives each row's share of the total, in per cent. WHERE comes first, so only the rows that are left count towards the total. And write 100.0, not 100: when SQLite and PostgreSQL divide one integer by another, they cut off everything after the point.</p>`]],
myth:[
["ORDER BY inside OVER only sorts, the numbers stay the same", `With <code>SUM(x) OVER (PARTITION BY team)</code>, every row shows the total of the whole team. Add ORDER BY, and the same SUM gives the total up to this row. AVG, COUNT, MIN and MAX change in the same way. If you want one value for the whole group, leave ORDER BY out.`],
["LAG gives me the value of the day before", `It gives the <b>row</b> before. If there is no row for Tuesday, Wednesday is compared with Monday, and nobody tells you. In the same way, the last 7 rows aren't always the last 7 days. If days can be missing, make a list of all the days first. The next lesson shows how.`],
["LIMIT 3 gives the top three of every group", `LIMIT sees only the finished list and knows nothing about groups, so you get three rows in all. For three in each group, number the rows with PARTITION BY and keep the numbers up to 3 in an outer query.`],
["LAST_VALUE gives the last value of the group", `With ORDER BY, the window normally ends at the current row. So the last value in it is usually the row's own. Turn the order round and take the first one: <code>FIRST_VALUE(x) OVER (PARTITION BY team ORDER BY day DESC)</code>.`]]});
// ==== db.cte ====
MORE({id:"db.cte",
wk:{t:"Who has spent more than the average customer?",
h:`<p>A shop wants to send a voucher for 5 euros to every customer who has spent more than the average customer. The table <code>orders</code> has seven rows, each with a customer and an amount:</p>
<p><b>Ada:</b> 20, 15, 25<br><b>Ben:</b> 70<br><b>Cem:</b> 4, 6<br><b>Dia:</b> 40</p>
<p>Who gets a voucher?</p>`,
steps:[
["1. The obvious way: one query inside another", `<pre><code>SELECT customer, SUM(amount)
FROM orders
GROUP BY customer
HAVING SUM(amount) &gt; (
  SELECT AVG(t.total)
  FROM (SELECT SUM(amount) AS total
        FROM orders
        GROUP BY customer) t)</code></pre>
<p>The answer is right. But you have to read the query from the inside out, and the totals are in it <b>twice</b>.</p>
<p>Next month, somebody wants to count only the orders of this year. They add a condition to the upper part and forget the copy below. Now the totals of this year are compared with the average of all years. There is no error, but the wrong people get a voucher.</p>`],
["2. Say it in small sentences", `<p>How would you do it on paper? Not all at once:</p>
<ol><li>How much has each customer spent in all?</li><li>What is the average of these totals?</li><li>Who is above it?</li></ol>
<p>The first sentence gives you a small table: customer and total. The other two need nothing else. So this is what you carry along: <b>a small table with a name</b>. Let's call it <code>totals</code>. It's needed twice, but with a name you write it only once.</p>`],
["3. Trace it", `<table class="trace"><tr><th>customer</th><th>orders</th><th>total</th></tr>
<tr><td>Ada</td><td>20, 15, 25</td><td>60</td></tr>
<tr><td>Ben</td><td>70</td><td>70</td></tr>
<tr><td>Cem</td><td>4, 6</td><td>10</td></tr>
<tr><td>Dia</td><td>40</td><td>40</td></tr></table>
<p>That is <code>totals</code>. Together it's 180, and there are 4 customers, so the average is 45. Now compare:</p>
<table class="trace"><tr><th>customer</th><th>total</th><th>average</th><th>voucher</th></tr>
<tr><td>Ada</td><td>60</td><td>45</td><td>yes</td></tr>
<tr><td>Ben</td><td>70</td><td>45</td><td>yes</td></tr>
<tr><td>Cem</td><td>10</td><td>45</td><td>no</td></tr>
<tr><td>Dia</td><td>40</td><td>45</td><td>no</td></tr></table>`],
["4. The code", `<pre><code class="py">import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE orders (customer TEXT, amount INT)")
db.executemany("INSERT INTO orders VALUES (?, ?)", [
    ("Ada", 20), ("Ada", 15), ("Ada", 25), ("Ben", 70),
    ("Cem", 4), ("Cem", 6), ("Dia", 40)])

sql = """
WITH totals AS (
  SELECT customer, SUM(amount) AS total
  FROM orders
  GROUP BY customer
)
SELECT customer, total
FROM totals
WHERE total &gt; (SELECT AVG(total) FROM totals)
ORDER BY customer"""
db.execute(sql).fetchall()  # -&gt; [('Ada', 60), ('Ben', 70)]</code></pre>
<p>You can read it from top to bottom, like the three sentences. The part in brackets after WHERE is a subquery that gives one single number, the average.</p>`],
["5. The average of what?", `<p>There is a shorter query that looks right: take the orders with <code>amount</code> above <code>AVG(amount)</code>. But it answers another question. The average <b>order</b> is 180 / 7, about 25.7. Only Ben's 70 and Dia's 40 are above that. So Dia would get a voucher. Ada has spent 60 and gets nothing, because none of her three orders is big enough.</p>
<p>When you hear "average", ask at once: the average of what? The named step answers it for every reader: <code>AVG(total) FROM totals</code>.</p>`],
["6. What about somebody who never ordered?", `<p>Eli is a customer too, but he hasn't bought anything yet. So he isn't in <code>orders</code>, and nobody has counted him. Does he belong to "the average customer"?</p>
<table class="trace"><tr><th>who counts</th><th>average</th><th>voucher for</th></tr>
<tr><td>with orders</td><td>45</td><td>Ada, Ben</td></tr>
<tr><td>everybody</td><td>36</td><td>Ada, Ben, Dia</td></tr></table>
<p>With Eli, you divide the 180 by 5. The average falls, and now Dia is above it. Both answers can be right, so ask. In the query, only the first step changes. It starts from the table <code>customers</code>, adds the orders with a LEFT JOIN, and makes "no orders" a 0 with <code>COALESCE(SUM(amount), 0)</code>. The rest stays as it is.</p>`],
["7. Cost, and the cases to test", `<p>To get the totals, the database goes through all n orders. Some databases keep the result because it's used twice, others work it out twice. Both are O(n) if the groups are kept in a hash table. Avoid a query that adds up the orders again for every single customer.</p>
<p>Test a customer who has spent exactly the average: "more than" means no voucher. Test a shop where everybody has spent the same: nobody gets one. And test an empty table. Then there are no totals at all, so the list is empty too, without an error.</p>`]]},
faq:[
["Is a query with a CTE faster than a nested one?", `<p>Usually it makes no difference. Often the database puts the CTE back into the main query and plans both together. Or it works the step out once, keeps the rows and reads them again. That helps if you use the step twice. It hurts if a condition in the last SELECT throws most of these rows away again, because then they were made for nothing. So write the query so that people can read it. If it's slow, look at the query plan.</p>`],
["Should I use a CTE, a view or a temporary table?", `<p>A CTE lives for one query. A view is a query that is saved under a name. Many queries can use it, and each time it runs on the current data. A temporary table keeps the rows themselves, until you drop it or close the connection. You can give it an index and use it ten times, but it doesn't notice when the original rows change. So take a view for a step that many queries share, and a temporary table for a big result that you need several times.</p>`],
["How do I write a query with several steps?", `<p>Write WITH once and put commas between the steps: <code>WITH totals AS (…), best AS (…) SELECT …</code>. Each step can use the ones above it. If the result is wrong, check the steps one after the other: replace the last SELECT with <code>SELECT * FROM totals</code> and look at the rows. The mistake is in the first step that looks odd.</p>`],
["Does UNION instead of UNION ALL stop an endless loop?", `<p>Sometimes. With UNION, a row that is already in the result isn't added again. If Ann is above Ben and Ben is above Ann, the search ends when Ann turns up for the second time. But this works only if the <b>whole row</b> is the same. With a column for the level, "Ann, 1" and "Ann, 3" are two different rows, and the loop goes on. It's safer to limit the level, or to carry the path along and check it. In SQL Server you have no choice anyway: the part that repeats can only be added with UNION ALL.</p>`],
["How do I go up the tree instead of down?", `<p>Start with one person and turn the join round. On the way down, you look for everyone whose manager is already in the list: <code>ON e.manager_id = c.id</code>. On the way up, you look for the manager of the last one you found: <code>ON e.id = c.manager_id</code>. For that, the CTE has to carry the <code>manager_id</code> along. The top boss has NULL there, so nobody is found, and the search ends by itself.</p>`]],
myth:[
["The database works through the steps from top to bottom", `That's how you read them. The database only has to deliver the same result, and it may mix the steps. It can use a condition from your last SELECT while it's still reading the first table. And a step that nobody uses may not run at all.`],
["A recursive CTE calls itself, like a recursive function", `It works more like a loop. Each round takes the rows of the last round, looks for the next ones and adds them to the result. If a round finds nothing, the loop ends. No calls pile up that have to come back later.`],
["The boss is always in the first row, because the search starts there", `It often looks like that, but without ORDER BY no order is promised. Carry the level along and sort by it. If you want to see each team under its boss, carry a path such as "Zoe &gt; Yan &gt; Xi" and sort by the path.`],
["Inside EXISTS, <code>SELECT 1</code> is faster than <code>SELECT *</code>", `EXISTS only asks whether there is a row. The columns after SELECT are never fetched, so <code>*</code> and <code>1</code> cost the same. Many people write <code>SELECT 1</code> to show the reader that the columns don't matter.`]]});
