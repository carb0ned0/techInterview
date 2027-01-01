// ==== data.star ====
MORE({id:"data.star",
wk:{t:"The delivery fee that was counted three times",
h:`<p>An online shop had three orders:</p>
<ul><li>Order 1: a cup for 4 and a book for 16. Delivery: 5.</li>
<li>Order 2: a lamp for 30. Delivery: 5.</li>
<li>Order 3: a pen for 6, tea for 9 and a pan for 25. Delivery: 8.</li></ul>
<p>In the warehouse there is one row for each product in an order. The boss has two questions. How much did customers pay for delivery? And how much of that was for kitchen things, so for the cup, the tea and the pan?</p>`,
steps:[
["1. The obvious way: write the fee into every row", `<p>Each row gets everything that is known about its order:</p>
<table class="trace"><tr><th>order</th><th>product</th><th>price</th><th>delivery</th></tr>
<tr><td>1</td><td>cup</td><td>4</td><td>5</td></tr>
<tr><td>1</td><td>book</td><td>16</td><td>5</td></tr>
<tr><td>2</td><td>lamp</td><td>30</td><td>5</td></tr>
<tr><td>3</td><td>pen</td><td>6</td><td>8</td></tr>
<tr><td>3</td><td>tea</td><td>9</td><td>8</td></tr>
<tr><td>3</td><td>pan</td><td>25</td><td>8</td></tr></table>
<p>Now add up the last column: <b>39</b>. But the customers paid 5 + 5 + 8 = 18. Order 3 has three rows, so its fee counts three times. The prices are fine: they add up to 90, and that is right.</p>`],
["2. A quick repair, and it's wrong too", `<p>"Then count every fee only once." In SQL that is <code>SUM(DISTINCT delivery)</code>. It takes each <b>value</b> once, not each order: 5 + 8 = <b>13</b>. Orders 1 and 2 both paid 5, and one of them is lost.</p>
<p>This mistake is harder to find than the first one. As long as all the fees are different, the result is right. It goes wrong on the day when two orders pay the same.</p>`],
["3. Say what one row means", `<p>One row is <b>one product in one order</b>. This sentence is the grain. Now ask of every number: does it belong to exactly one row? The price does. The fee doesn't, because it belongs to the whole order. So it can't go into this table as it is.</p>
<p>There are two ways out:</p>
<ul><li>A second table with one row for each order. Each fee is in there once, and the sum is 18. But this table knows nothing about products, so it can't answer the second question.</li>
<li>Share the fee out. Each product takes a part of it, a bigger one if it costs more. Such a part does belong to one row, so it can answer both questions.</li></ul>`],
["4. What to carry along: what is left", `<p>Rounding is the trap. Share 5.00 among three equal products, and each gets 1.67. Together that's 5.01. So don't round each part on its own. For each order, carry two numbers along: how much of the <b>fee</b> is left, and how much of the <b>total</b> price of its products is left. Each product takes its part of what is left, and the last one takes all the rest:</p>
<table class="trace"><tr><th>product</th><th>price</th><th>fee</th><th>total</th><th>part</th></tr>
<tr><td>cup</td><td>4</td><td>5.00</td><td>20</td><td>1.00</td></tr>
<tr><td>book</td><td>16</td><td>4.00</td><td>16</td><td>4.00</td></tr>
<tr><td>lamp</td><td>30</td><td>5.00</td><td>30</td><td>5.00</td></tr>
<tr><td>pen</td><td>6</td><td>8.00</td><td>40</td><td>1.20</td></tr>
<tr><td>tea</td><td>9</td><td>6.80</td><td>34</td><td>1.80</td></tr>
<tr><td>pan</td><td>25</td><td>5.00</td><td>25</td><td>5.00</td></tr></table>
<p>The cup costs 4 of 20, so it takes a fifth of 5.00. Then 4.00 and 16 are left, and the book takes all of it. The parts add up to 18.00. The kitchen things have 1.00 + 1.80 + 5.00 = <b>7.80</b>.</p>`],
["5. The code", `<pre><code class="py">def share_out(lines, fees):              # all amounts in cents
    fee, total, facts = dict(fees), {}, []
    for order, _, price in lines:
        total[order] = total.get(order, 0) + price
    for order, product, price in lines:
        part = fee[order] * price // total[order] if price else 0
        fee[order] -= part               # what is left
        total[order] -= price
        facts.append((order, product, price, part))
    return facts

lines = [(1, "cup", 400), (1, "book", 1600), (2, "lamp", 3000),
         (3, "pen", 600), (3, "tea", 900), (3, "pan", 2500)]
category = {"cup": "kitchen", "book": "books", "lamp": "lights",
            "pen": "office", "tea": "kitchen", "pan": "kitchen"}

facts = share_out(lines, {1: 500, 2: 500, 3: 800})
kitchen = [f for f in facts if category[f[1]] == "kitchen"]
sum(f[3] for f in facts), sum(f[3] for f in kitchen)  # -&gt; (1800, 780)</code></pre>
<p>The category isn't in the sales table. It's in the product table, here a small dict. That is the star: numbers in the middle, descriptions around them.</p>`],
["6. What you have gained", `<p>Now every number in the table fits the sentence "one product in one order". So you can add up the fee by product, by customer or by day, and all the groups together always give 18. Such a number is called an <b>additive measure</b>. The sharing has a name too: allocation.</p>
<p>A programmer shouldn't decide alone how to share. By price, by weight, or the same for each product? Ask the people who read the report, and write the rule down.</p>`],
["7. Cost, and the cases to test", `<p>Two walks through the n rows: O(n). Run one check after every load: the parts of an order must add up to its fee, to the cent.</p>
<p>Test three products with the same price and a fee of 5.00: the parts are 1.66, 1.67 and 1.67. Test a fee of 0. Test an order that ends with a free gift: when its turn comes, nothing of the total is left. Without <code>if price else 0</code>, the code would divide by zero. And test an order in which everything is free: then every part is 0, and the fee is lost. The check finds it. Such an order needs another rule, for example the same part for each product.</p>`]]},
faq:[
["Isn't it bad to repeat the category in every product row?", `<p>In the app's database it often is. Many people change it there, and one day one row says "kitchen" and the next one "cooking". Normalising protects you from that. In the warehouse, usually a single job writes the product table, and it takes the text from one source. So the copies don't drift apart, and a report by category needs one join less. And it costs little space: one text for each product, not one for each sale.</p>`],
["Does the price go into the fact table or into the product table?", `<p>Ask what it describes. The price that somebody paid belongs to this one sale: fact table. Today's list price describes the product: product table. Both are called "price", but the first stays as it was, and the second changes. If you keep only the list price, last year's revenue changes with every new price. In the fact table, store the amount for the whole line, such as 12 euros for 3 cups. Amounts can be added up, prices for one piece can't.</p>`],
["There is no table for orders. Where does the order number go?", `<p>Into the fact table, as a plain column. A table of its own would hold little more than this number, because the customer, the day and the shop of the order already have their tables. Such a lonely number is called a <b>degenerate dimension</b>. You need it to count orders, to see what was bought together, and to find a single receipt again.</p>`],
["Can I join two fact tables, for example sales and returns?", `<p>Not row by row. If a product has 3 sales and 2 returns on one day, a join by product and day makes 6 rows: every sale counts twice, and every return three times. Add up each table first, to the same level, for example by product and month. Then join the two results. That works if both use the same product table and the same date table. Such shared tables are called <b>conformed dimensions</b>.</p>`],
["With a fast warehouse, why not one wide table for everything?", `<p>For one dashboard, a wide table is fine: build it from the star. As the only place for your data, it brings back old trouble. If a product gets a new category, you have to change it in every sale. And a product that nobody has bought yet doesn't appear at all. So keep the star as the source. The wide tables can be thrown away and built again at any time.</p>`]],
myth:[
["A date table is a waste, because SQL can work out the month", `The month, yes. But SQL doesn't know that this Friday was a holiday, or when your company's financial year begins. And a day without any sales has no row in the fact table. With a date table, the report can still show that day, with a zero.`],
["Type 2 is the best choice for every column", `Only where somebody asks about the past. A typing mistake in a name should be overwritten, or it lives on in the old rows. And a value that changes every day, such as the points on a customer card, would add a row for each customer every day. That belongs in a fact table.`],
["For monthly reports, it's enough to store monthly totals", `Until somebody asks about one product, or about Mondays. You can add up single lines to months at any time, but you can't take a month apart again. So store the finest grain that the source has, and build the monthly table from it.`],
["The warehouse makes sure that no key is there twice", `Many don't. In Snowflake, BigQuery and Redshift, a primary key on a normal table is only a note, and nobody checks it. If a customer is in the customer table twice with the same key, each of their sales counts twice. So look for doubled keys after every load.`]]});
// ==== data.parquet ====
MORE({id:"data.parquet",
wk:{t:"Twelve bike rides: how little can you read and still be right?",
h:`<p>A city lends out bikes. A file holds 12 rides with three columns: the day, the bike, and the minutes. The rides are in the order in which they came in, and the days are:</p>
<p><code>3, 1, 5, 2, 4, 1, 3, 2, 2, 5, 3, 4</code></p>
<p>The question: how many minutes did people ride on day 4? Two rides count, with 15 and 27 minutes, so the answer is 42. How many values does a program have to read to find that out?</p>`,
steps:[
["1. The slow way: read everything", `<p>In a CSV file, the rides stand one below the other: day, bike, minutes, then the next ride. A program can't see where day 4 is. And to get from one ride to the next, it has to read past the bike as well. So it reads all 12 × 3 = <b>36 values</b>.</p>`],
["2. Leave out a column", `<p>Nobody asked for the bike. So store the table by columns: all the days together, all the bikes together, all the minutes together. Now the program reads the days and the minutes and skips the bikes: 12 × 2 = <b>24 values</b>.</p>
<p>Here that saves a third. In a table with 40 columns, it would save 38 of 40.</p>`],
["3. Cut the rows into groups, and label each group", `<p>Four rides make one <b>row group</b>. For each group, the writer notes the smallest and the largest day. These labels stand in the <b>footer</b>, at the end of the file. (Real files usually have such labels for every column. Here, only the day matters.) The program reads the footer first, and asks of each group: could day 4 be in here?</p>
<table class="trace"><tr><th>group</th><th>days</th><th>min</th><th>max</th><th>read?</th></tr>
<tr><td>1</td><td>3 1 5 2</td><td>1</td><td>5</td><td>yes</td></tr>
<tr><td>2</td><td>4 1 3 2</td><td>1</td><td>4</td><td>yes</td></tr>
<tr><td>3</td><td>2 5 3 4</td><td>2</td><td>5</td><td>yes</td></tr></table>
<p>Nothing is saved: still 24 values. And look at group 1. There is no 4 in it, but the label says "1 to 5", so the program has to look inside. <b>A label can say "certainly not here". But for a day between its two numbers, it can only say "maybe".</b></p>`],
["4. Sort first, then write", `<p>The labels are useless because every group has early and late days. So sort the rides by day before you write the file:</p>
<table class="trace"><tr><th>group</th><th>days</th><th>min</th><th>max</th><th>read?</th></tr>
<tr><td>1</td><td>1 1 2 2</td><td>1</td><td>2</td><td>no</td></tr>
<tr><td>2</td><td>2 3 3 3</td><td>2</td><td>3</td><td>no</td></tr>
<tr><td>3</td><td>4 4 5 5</td><td>4</td><td>5</td><td>yes</td></tr></table>
<p>Two groups are out, and the program hasn't opened them. It reads 4 days and 4 minutes of group 3. This is what each idea has brought:</p>
<table class="trace"><tr><th>what is read</th><th>values</th></tr>
<tr><td>everything</td><td>36</td></tr>
<tr><td>two columns</td><td>24</td></tr>
<tr><td>two columns, labels</td><td>24</td></tr>
<tr><td>two columns, labels, sorted</td><td>8</td></tr></table>`],
["5. The code", `<pre><code class="py">def write(rides, size=4):
    groups, footer = [], []
    for i in range(0, len(rides), size):
        day, bike, minutes = zip(*rides[i:i + size])  # by column
        groups.append({"day": day, "bike": bike, "minutes": minutes})
        footer.append((min(day), max(day)))
    return groups, footer

def minutes_on(wanted, file):
    total = values = 0
    for group, (low, high) in zip(*file):
        if low &lt;= wanted &lt;= high:         # maybe in here: read it
            days, minutes = group["day"], group["minutes"]
            values += len(days) + len(minutes)
            total += sum(m for d, m in zip(days, minutes)
                         if d == wanted)
    return total, values

rides = [(3, "A", 12), (1, "B", 30), (5, "A", 8), (2, "C", 25),
         (4, "B", 15), (1, "A", 40), (3, "C", 10), (2, "B", 20),
         (2, "A", 35), (5, "C", 18), (3, "B", 22), (4, "A", 27)]
as_sent, by_day = write(rides), write(sorted(rides))
minutes_on(4, as_sent), minutes_on(4, by_day)  # -&gt; ((42, 24), (42, 8))</code></pre>
<p>Both files give 42. Sorting changes how much is read, not what comes out. And the check <code>d == wanted</code> stays: day 5 is in group 3 as well.</p>`],
["6. What sorting can't do", `<p>Now somebody asks for all the rides of bike A. In the sorted file, bike A is in all three groups, so nothing can be skipped. A file can have only one order. So sort by what people ask for most.</p>
<p>If they ask for a day <b>and</b> a bike, use two tools: one folder for each day (a partition), if there are enough rides in a day, and inside it, rides sorted by bike.</p>`],
["7. Cost, and the cases to test", `<p>You sort once, when you write: O(n log n) for n rides. After that, questions about one day are cheaper. The footer costs a little too, because it has to be read first. With real row groups of many thousand rows, that hardly counts. With thousands of tiny files, it does.</p>
<p>In the sorted file, test day 2: it lies on the border, so two groups are read, 16 values. Test day 9, which isn't there: the answer is 0, and not one value is read. And think of a file whose writer left the labels out. That is allowed. Then the program must read the group: <b>no label means "maybe"</b>.</p>`]]},
faq:[
["Why is the footer at the end of the file and not at the beginning?", `<p>The writer knows these numbers only when it has finished: where each column starts, and the smallest and largest values. At the end, it can write them down without going back. A reader jumps to the end first: the last bytes say how long the footer is. This has a catch: if the writing breaks off halfway, there is no footer, and a normal reader can't open the file. That's why programs often write under a temporary name first.</p>`],
["How can I look into a Parquet file?", `<p>Not with a text editor, because the content isn't text. With DuckDB, one line is enough: <code>SELECT * FROM 'rides.parquet' LIMIT 5</code>. Polars and pandas can open it too, with <code>read_parquet</code>. (pandas needs an extra package for that, usually pyarrow.) All three also show the type of each column, because the types are stored in the file.</p>`],
["Partition, file, row group, page: what is what?", `<p>Boxes inside boxes. A <b>partition</b> is a folder, for example for one day, with one or more files in it. A file is cut into <b>row groups</b>. In a row group, each column has its own stretch (a column chunk), and that is cut into <b>pages</b>, the smallest piece that is packed and unpacked at once. A query skips from the outside in: folders by their name, row groups by the footer, and with some readers even single pages.</p>`],
["My CSV file is zipped. Isn't that just as good?", `<p>It may be nearly as small, but it isn't as quick. An ordinary gzip file can only be unpacked from the beginning, so one program has to go through all of it, with all its columns. In Parquet, every page is packed on its own. A reader can jump to one column of one row group, and ten machines can each take another group. Also, a CSV doesn't say what is a number and what is a text.</p>`],
["Can I sort a file by two columns?", `<p>Yes, but how much the second one helps depends on the first. Sort by day and then by bike, and the bikes start again from A every day. If a row group holds a whole day or more, its label says "A to Z", and a question about bike A can't skip it. If one day fills ten groups, bike A is usually in one or two of them, and the rest can be skipped. Some table formats can also mix the two orders (Z-order). Then questions about either column can skip a good part, but neither is as quick as with a file sorted for it alone.</p>`]],
myth:[
["A Parquet file holds the whole first column, then the whole second one", `First it cuts the rows into groups, and only inside a group do the values stand column by column. So a writer needs only one group in memory, not the whole table. And one machine can work on one group alone, because all the values of a row are in the same group.`],
["The smaller the row groups, the more a query can skip", `Up to a point. Each group brings its own statistics and dictionaries, and reading it can be a separate trip to the disk. With a thousand tiny groups, the footer grows, the data packs badly, and the extra trips can cost more than what you save by skipping.`],
["Parquet is always smaller than CSV", `With a handful of rows it can be larger, because the schema and the statistics need space too. And values that hardly repeat, such as random ids, pack badly. It pays off with many rows, and with values that repeat or lie close together.`],
["You need Spark or a cluster to use Parquet", `The format comes from that world, but it's only a file. DuckDB, Polars and pandas read it on a laptop. It can be worth it even for a few million rows: opening it is usually quicker than parsing a CSV, and dates stay dates.`]]});
// ==== data.spark ====
MORE({id:"data.spark",
wk:{t:"Every sale needs its city: which of the two tables should travel?",
h:`<p>A chain of snack bars has 6 shops. Its sales lie on three machines, in the order in which they came in:</p>
<ul><li>Machine 0 has sales from the shops 1, 2, 3 and 5.</li>
<li>Machine 1 has sales from the shops 4, 2, 6 and 1.</li>
<li>Machine 2 has sales from the shops 3, 5, 6 and 4.</li></ul>
<p>A small table says in which city each shop is. It has 6 rows, and it lies on machine 0. Now every sale should get its city. Such a join is easy when matching rows are on the same machine, but here most of them aren't. How many rows have to travel?</p>`,
steps:[
["1. The obvious way: look it up, sale by sale", `<p>The small table lies on machine 0, so its four sales are easy. The others have to ask: "in which city is shop 4?". For each of their 8 sales, a question goes out and an answer comes back. That is 16 messages, and a lot of waiting. (A clever machine notes down the answers. Soon it has the whole small table. Keep that in mind for step 3.)</p>
<p>With 12 sales, nobody notices. With 12 million, there can be 8 million questions, and machine 0 has to answer them all. So don't ask row by row. Bring the rows to a place where they can meet. There are two ways to do that.</p>`],
["2. The first way: rows of one shop meet", `<p>All machines use the same rule: a row of shop s goes to machine <code>s&nbsp;%&nbsp;3</code>. That is what is left over when you divide s by 3. (Spark does the same with a hash of the key, a number made from it. So it also works for names.)</p>
<table class="trace"><tr><th>machine</th><th>shops</th><th>stay</th><th>travel</th></tr>
<tr><td>0</td><td>1 2 3 5</td><td>3</td><td>1 2 5</td></tr>
<tr><td>1</td><td>4 2 6 1</td><td>4 1</td><td>2 6</td></tr>
<tr><td>2</td><td>3 5 6 4</td><td>5</td><td>3 6 4</td></tr></table>
<p>8 of the 12 sales travel. The small table is shared out by the same rule, and 4 of its 6 rows have to leave machine 0. Together that's <b>12 rows</b>. Now each machine has everything about its own shops and can join alone. This is a <b>shuffle join</b>.</p>`],
["3. The second way: a copy for everybody", `<p>Leave the sales where they are, and give every machine the whole small table at once. Machine 0 has it already, and the other two get a copy: 2 × 6 = <b>12 rows</b>. Then each machine joins its own sales. This is a <b>broadcast join</b>.</p>
<p>12 rows against 12 rows: a draw. So does it matter which way you choose?</p>`],
["4. What to look at: which table grows?", `<p>Let the business grow. There are more and more sales, but still 6 shops and 3 machines:</p>
<table class="trace"><tr><th>sales</th><th>shuffle</th><th>broadcast</th></tr>
<tr><td>12</td><td>12</td><td>12</td></tr>
<tr><td>12,000</td><td>8,004</td><td>12</td></tr>
<tr><td>12,000,000</td><td>8,000,004</td><td>12</td></tr></table>
<p>With a shuffle, two of three sales travel, however many there are. With a broadcast, none of them does. <b>What a broadcast costs depends only on the small table and on the number of machines.</b></p>`],
["5. The code", `<pre><code class="py">def join(sales, shops):
    return [(shops[shop], amount) for shop, amount in sales]

def shuffle_join(parts, shops):
    n, moved = len(parts), 0
    inbox = [([], {}) for _ in parts]       # its sales, its shops
    for here, sales in enumerate(parts):
        for shop, amount in sales:
            to = shop % n
            inbox[to][0].append((shop, amount))
            moved += to != here             # True counts as 1
    for shop, city in shops.items():        # they lie on machine 0
        inbox[shop % n][1][shop] = city
        moved += shop % n != 0
    return [join(*box) for box in inbox], moved

def broadcast_join(parts, shops):
    moved = len(shops) * (len(parts) - 1)   # a copy for the others
    return [join(sales, shops) for sales in parts], moved

def compare(parts):                         # rows that travel
    return (shuffle_join(parts, shops)[1],
            broadcast_join(parts, shops)[1])

parts = [[(1, 10), (2, 20), (3, 5), (5, 8)],
         [(4, 7), (2, 9), (6, 12), (1, 6)],
         [(3, 11), (5, 4), (6, 3), (4, 15)]]
shops = {1: "Rome", 2: "Oslo", 3: "Rome", 4: "Lima", 5: "Oslo",
         6: "Lima"}
more = [sales * 1000 for sales in parts]    # 12,000 sales
compare(parts), compare(more)  # -&gt; ((12, 12), (8004, 12))</code></pre>
<p>Both ways give the same joined rows. They only end up on different machines.</p>`],
["6. When the small table isn't small", `<p>Now the other way round. Say that 200 GB of sales lie on 50 machines, and that the second table gets bigger. A shuffle then moves about 49 of 50 rows, from both tables. A broadcast sends 49 copies:</p>
<table class="trace"><tr><th>2nd table</th><th>shuffle</th><th>broadcast</th></tr>
<tr><td>5 MB</td><td>196 GB</td><td>245 MB</td></tr>
<tr><td>1 GB</td><td>197 GB</td><td>49 GB</td></tr>
<tr><td>10 GB</td><td>206 GB</td><td>490 GB</td></tr></table>
<p>With 5 MB, a broadcast sends about 800 times less. With 10 GB, it is the worse way. And there is a second limit, which you usually meet first: every machine needs the whole copy in its <b>memory</b>, and so does the driver, which hands it out. In memory, a table often takes several times as much room as in the file. If it doesn't fit, the job fails.</p>`],
["7. What Spark does by itself, and what to test", `<p>Spark chooses too. If it expects a table to have at most 10 MB (the default), it normally broadcasts it. You can also ask for it: <code>sales.join(broadcast(shops), "shop")</code>. And <code>explain()</code> shows the plan: <code>BroadcastHashJoin</code> is the second way, <code>SortMergeJoin</code> is the first.</p>
<p>Test a sale from shop 7, which isn't in the small table. A normal (inner) join drops it without a word, and the code above stops with a KeyError. Test a shop without sales. And test a shop that is in the small table twice: then a real join gives you each of its sales twice. No way of joining protects you from that.</p>`]]},
faq:[
["Partition, task, core, executor: how do they fit together?", `<p>A partition is one piece of the data. A task is the work on one piece. A core does one task at a time. An executor is a running program with a few cores, and its tasks share its memory. An example: 200 partitions, and 10 executors with 4 cores each. Then 40 tasks run at the same time, and the stage needs 5 rounds. Careful: the partition of a table on disk, for example the folder for one day, is something else. Spark can cut one such folder into many pieces.</p>`],
["Why does the second <code>count()</code> take as long as the first?", `<p>A DataFrame is a recipe, not a finished dish. So each action normally cooks from the beginning: read the files, filter, join. If you need the same result several times, call <code>cache()</code> on it. That is lazy as well: the first action fills the cache, and only the next ones are quick. When you're done, give the memory back with <code>unpersist()</code>. If you need a result only once, don't cache it.</p>`],
["I saved one table. Why did I get a folder with many files?", `<p>Each task writes its own part, at the same time as the others. A result with 8 partitions normally becomes 8 files, and the folder is the table. Spark, DuckDB and many other tools can read such a folder as one table. If you need a single file, for example to send it to somebody, call <code>coalesce(1)</code> before you write. Do that only with small results, because then one task has to write everything.</p>`],
["What is the difference between <code>repartition</code> and <code>coalesce</code>?", `<p><code>repartition(n)</code> deals all the rows out again, evenly. That is a full shuffle, and you can get more partitions or fewer. <code>coalesce(n)</code> only puts existing partitions together. It needs no shuffle, so it's cheap, but it can only make fewer, and they can be uneven. A trap: with <code>coalesce(1)</code>, the steps just before it run in a single task too. If they are heavy, <code>repartition(1)</code> can be quicker.</p>`],
["What happens if a machine dies in the middle of a job?", `<p>The driver notices it and gives the lost tasks to other machines. They can make the lost pieces again, because the driver remembers how each piece was made: from which file, and with which steps. This is called lineage. If pieces for a shuffle are gone, Spark has to repeat a part of the stage before as well. But if the driver itself dies, the whole job is over and has to start again.</p>`]],
myth:[
["Spark runs my lines in the order in which I wrote them", `First it collects them as a plan, and then it improves the plan. If you filter after a join, Spark can often filter before it. Columns that nobody uses aren't even read from a Parquet file. So write what is easiest to read. But Spark can't look inside your own Python functions, so it can't improve those.`],
["PySpark is slow, because Python is slow", `With DataFrames, Python only writes the plan. Spark's own engine does the work on the executors, just as it does for a program in Scala. Python gets in the way when you write a function of your own (a UDF): then the rows have to travel to a Python process and back.`],
["RDDs, the older way to use Spark, are faster than DataFrames", `It's usually the other way round. An RDD is a long list of objects, spread over the machines. Spark can't look into them, so it runs your functions as they are. In a DataFrame it knows the columns. So it can leave some out, filter earlier, choose a better join and store the rows more tightly.`],
["You need a cluster to learn Spark", `A laptop is enough. With Java and <code>pip install pyspark</code>, Spark runs in local mode: the cores of your computer take the place of the machines. The same program can run on a cluster later. Just don't judge it by the seconds. With small data, starting Spark can take longer than the work.`]]});
// ==== data.streaming ====
MORE({id:"data.streaming",
wk:{t:"One late click, and two visits become one",
h:`<p>A shop wants to count visits to its website. The rule: if a visitor doesn't click for more than 20 minutes, the visit is over. Here are the clicks of one visitor, in the order in which they arrive:</p>
<p><code>10:00</code>, <code>10:07</code>, <code>10:40</code>, <code>10:24</code>, <code>11:35</code></p>
<p>The fourth one is late. It was made on a phone without a network, and it arrives only after the click from 10:40, which was made on a laptop. How many visits were there?</p>`,
steps:[
["1. The slow way: wait until the day is over", `<p>At midnight, take all the clicks, sort them by time, and cut where more than 20 minutes lie between two of them:</p>
<p><code>10:00 10:07 10:24 10:40</code> and <code>11:35</code></p>
<p>That makes <b>2 visits</b>, and it is right. But the shop wants to know it during the day, for example to ask right after a visit: "did you find everything?". So the program has to work while the clicks come in. It can't sort what isn't there yet.</p>`],
["2. A first live version: remember the last click", `<p>For each visitor, the program keeps the time of the click that came last. If the next one is more than 20 minutes after it, a new visit begins:</p>
<table class="trace"><tr><th>click</th><th>after the last</th><th>visits</th></tr>
<tr><td>10:00</td><td>first</td><td>1</td></tr>
<tr><td>10:07</td><td>7 min</td><td>1</td></tr>
<tr><td>10:40</td><td>33 min</td><td>2</td></tr>
<tr><td>10:24</td><td>−16 min</td><td>2</td></tr>
<tr><td>11:35</td><td>71 min</td><td>3</td></tr></table>
<p>It counts <b>3 visits</b>. When the click from 10:24 arrives, it is compared only with the one from 10:40. Nobody remembers that there was a click at 10:07, just 17 minutes earlier. The late click fills the gap between two visits, and the program can't see it.</p>`],
["3. What to carry along: visits that can still change", `<p>Keep a small list for each visitor: the visits so far, each with its first and its last click. A new click <b>touches</b> a visit if it is at most 20 minutes before the first click or at most 20 minutes after the last one, or in between. There are three cases:</p>
<ul><li>It touches no visit: a new one begins.</li>
<li>It touches one visit: the click joins it, and the visit may get longer.</li>
<li>It touches two visits: they become one.</li></ul>
<p>A visit that grows like this is called a <b>session window</b>.</p>`],
["4. Trace it", `<table class="trace"><tr><th>click</th><th>touches</th><th>visits after it</th></tr>
<tr><td>10:00</td><td>0</td><td>10:00</td></tr>
<tr><td>10:07</td><td>1</td><td>10:00 to 10:07</td></tr>
<tr><td>10:40</td><td>0</td><td>10:00 to 10:07, 10:40</td></tr>
<tr><td>10:24</td><td>2</td><td>10:00 to 10:40</td></tr>
<tr><td>11:35</td><td>0</td><td>10:00 to 10:40, 11:35</td></tr></table>
<p>Now there are 2 visits, as in the slow way. But look at the fourth line. A click came in, and the number of visits went <b>down</b>, from 2 to 1. Whoever uses this number must be ready for corrections.</p>`],
["5. How long do you wait?", `<p>The list can't grow for ever. You can take a visit off the list when no click will touch it any more. But when is that? Nobody knows how late a click can be, so you have to decide. The <b>watermark</b> is the time of the newest click minus your waiting time. (In the real shop, the clicks of all visitors move it. Here we have only one visitor.) When the watermark is more than 20 minutes past the last click of a visit, the visit is reported and forgotten.</p>
<table class="trace"><tr><th>wait</th><th>first report</th><th>visits</th></tr>
<tr><td>5 min</td><td>10:40</td><td>10:00 to 10:07, 10:24 to 10:40, 11:35</td></tr>
<tr><td>30 min</td><td>11:35</td><td>10:00 to 10:40, 11:35</td></tr></table>
<p>If you wait 5 minutes, the first report comes with the click from 10:40. It is quick and wrong: when the late click arrives, the first visit is already forgotten, and one visit is cut in two. If you wait 30 minutes, the report is right, but it comes 55 minutes later. <b>The first report can't be both quick and safe.</b> Measure how late your events really are, then choose.</p>`],
["6. The code", `<pre><code class="py">GAP = 20                                 # minutes

def run(clicks, wait):
    visits, done, newest = [], [], 0
    for t in clicks:                     # in the order of arrival
        near = [v for v in visits if v[0] - GAP &lt;= t &lt;= v[1] + GAP]
        visits = [v for v in visits if v not in near]
        visits.append((min([t] + [v[0] for v in near]),
                       max([t] + [v[1] for v in near])))
        newest = max(newest, t)
        mark = newest - wait             # the watermark
        done += [v for v in visits if v[1] + GAP &lt; mark]
        visits = [v for v in visits if v[1] + GAP &gt;= mark]
    return done, visits

clicks = [0, 7, 40, 24, 95]              # minutes after 10:00
run(clicks, wait=30)  # -&gt; ([(0, 40)], [(95, 95)])</code></pre>
<p>The first list has the visits that were reported, the second one those that are still open. With <code>wait=5</code>, the first list is <code>[(0, 7), (24, 40)]</code>: the visit that was cut in two.</p>`],
["7. Cost, and the cases to test", `<p>The program keeps a few open visits for each visitor, not every click. So a click costs the same, however long the stream has been running. With a million visitors at once, that's a million small lists. This is the <b>state</b>. A crash must not wipe it out, so it is saved again and again (a checkpoint).</p>
<p>Test a click exactly 20 minutes after the last one: by our rule it still belongs to the visit. Test the same click twice: nothing changes, because the first and the last click stay the same. Test a click that is a whole day late: this code makes a visit of its own out of it, while a real engine normally drops it or puts it aside. And let everybody stop clicking: the last visit stays open, because the watermark moves only with new clicks.</p>`]]},
faq:[
["Kafka or Flink: which one do I need?", `<p>They do different jobs, and often you need both. Kafka takes events in, keeps them and hands them on. It doesn't count or join anything. Flink reads the events, for example from Kafka, does the counting and joining, and writes the results somewhere. The names can confuse you: Kafka Streams is a library for Java programs. With it, a normal program can do such work itself, without a Flink cluster.</p>`],
["Why does my last window never give a result?", `<p>Because the watermark moves only when newer events arrive. If the last event is from 22:10, time stands still there for the program, and a window that ends at 22:15 goes on waiting. In real life, the next event solves this. In a test, send one more event with a much later time. Flink has a second trap: the slowest partition counts, so one partition without events can hold up all the others. There is a setting for such idle partitions.</p>`],
["Watermark and allowed lateness: aren't they the same?", `<p>In short formulas they are often one number: how long you wait. In Flink they are two settings. The watermark decides when a window gives its <b>first</b> result. The allowed lateness decides how long the window is kept after that, so that a late event can still correct the result. Spark has only one setting, <code>withWatermark</code>. What comes in later than that may be thrown away.</p>`],
["Can't I just run the batch job every five minutes?", `<p>Often that is the better choice, because it's easier to test, to repeat and to pay for. It isn't enough when an answer is needed within a second or two, for example to stop a payment. It also gets hard when something crosses the border between two runs: a visit from 11:58 to 12:03 lies in two of them. Then you have to hand things over from run to run, and you slowly build your own stream processor.</p>`],
["Spark works in small batches. Is that real streaming?", `<p>It's the same idea in small steps. By default, Spark collects the events for a short moment and then processes them together. Flink takes each event as it comes. So Spark usually needs at least a tenth of a second for a result, often a few seconds. Flink can do it in milliseconds. (Since version 4.1, Spark also has a real-time mode for that, but not every kind of query can use it.) Both know event time, windows, watermarks and state. For a dashboard the difference hardly matters. For a card payment that is waiting for a yes, it can.</p>`]],
myth:[
["After the watermark, no older event can arrive", `It can. The watermark is an estimate, not a promise: "I have seen 12:10, so I no longer expect anything from before 12:05." A phone that was offline all night knows nothing about that. You decide what happens to such events: drop them, put them aside, or correct the result.`],
["The time in the event is always right", `It comes from the clock of the device, and that can be wrong. One phone that is a day ahead can pull the watermark a day ahead. Then windows close too early, and normal events count as too late. So check the time when an event comes in, and put events from the future aside.`],
["Streaming gives better numbers than batch", `It gives them earlier. An early number can still change when late events come in, and very late ones may be missing for good. That's why many teams work out the day again at night, with everything that has arrived, and compare the two.`],
["Kafka keeps events in order, so I can rely on the order", `Only within one partition, and only in the order in which they arrived there. If you read two partitions, a later event can reach you first. And the phone and the laptop of one person can send in any order. So go by the time in the event, not by its place in the queue.`]]});
// ==== data.airflow ====
MORE({id:"data.airflow",
wk:{t:"One task fails at 1:40: what has to run again?",
h:`<p>A sports app works out a ranking every night. Seven tasks do the work:</p>
<ul><li><code>results</code> and <code>players</code> fetch data from another website.</li>
<li><code>clean</code> tidies up the results. <code>archive</code> keeps a copy of the results as they came.</li>
<li><code>ranking</code> needs <code>clean</code> and <code>players</code>.</li>
<li><code>page</code> needs <code>ranking</code>, and <code>mail</code> needs <code>page</code>.</li></ul>
<p>The night starts at 1:00. At 1:40, <code>ranking</code> stops with an error: a club has a new name, and the program doesn't know it. You correct the program. And now, what has to run again?</p>`,
steps:[
["1. The obvious way: start everything again", `<p>With the corrected program, that works. But all seven tasks together are 86 minutes of work, for a mistake in one of them. And the other website gets every question a second time, although you already have its answers.</p>`],
["2. The quick way by hand: start only the one that failed", `<p>That is 30 minutes of work. But <code>page</code> and <code>mail</code> haven't run either, because they were waiting for <code>ranking</code>. If nobody thinks of them, the app still shows yesterday's ranking in the morning, and nobody gets an error. With seven tasks you may remember it. With 200 tasks you won't.</p>`],
["3. What to carry along: a state for each task", `<p>The orchestrator writes down how each task ended. At 1:40 its notes look like this:</p>
<table class="trace"><tr><th>task</th><th>needs</th><th>min</th><th>state</th></tr>
<tr><td>results</td><td>nothing</td><td>10</td><td>done</td></tr>
<tr><td>players</td><td>nothing</td><td>20</td><td>done</td></tr>
<tr><td>clean</td><td>results</td><td>15</td><td>done</td></tr>
<tr><td>archive</td><td>results</td><td>5</td><td>done</td></tr>
<tr><td>ranking</td><td>clean, players</td><td>30</td><td>failed</td></tr>
<tr><td>page</td><td>ranking</td><td>5</td><td>waits</td></tr>
<tr><td>mail</td><td>page</td><td>1</td><td>waits</td></tr></table>
<p>With such notes, one rule is enough: <b>start every task that waits and has everything it needs.</b> At 1:00 these are <code>results</code> and <code>players</code>. At 1:40 there is none: <code>page</code> waits, but it has no new ranking. So no mail goes out with an old one.</p>
<p>(On Airflow's screen, "done" is green and "failed" is red. Tasks that wait behind a failed one are called <code>upstream_failed</code>.)</p>`],
["4. Clear it, and let the rule go on", `<p>Airflow can try a failed task again by itself, a few minutes later. That helps if a website was down for a moment. Here only your correction helps. After it, you <b>clear</b> the failed task and those behind it. That means: their state is "waits" again.</p>
<p>The rule does the rest. <code>ranking</code> has everything it needs, so it runs. After that <code>page</code> has everything, and then <code>mail</code>. That is 36 minutes of work instead of 86, and nothing was forgotten.</p>
<p>(A trap: Airflow can remember which version of the program a night has used. Then choose the newest version when you clear. Otherwise the old one runs again, with the old mistake.)</p>`],
["5. The mistake that nobody saw", `<p>In the morning there is worse news. <code>clean</code> was green, but it had dropped every match with extra time. You correct it. Now <code>clean</code> has to run again, and so does everything that used its result, directly or through another task. Those tasks were green too, but they worked with wrong numbers.</p>
<table class="trace"><tr><th>case</th><th>runs again</th><th>min</th></tr>
<tr><td>start all again</td><td>all 7</td><td>86</td></tr>
<tr><td>ranking failed</td><td>ranking, page, mail</td><td>36</td></tr>
<tr><td>clean was wrong</td><td>clean, ranking, page, mail</td><td>51</td></tr></table>
<p><code>results</code>, <code>players</code> and <code>archive</code> never saw the wrong numbers, so they stay as they are. The rule for a person: draw an arrow from each task to those that need it, and follow the arrows from the mistake to the end. Airflow does that for you if you clear <code>clean</code> with the option "Downstream".</p>`],
["6. The code", `<pre><code class="py">needs = {"results": [], "players": [], "clean": ["results"],
         "archive": ["results"], "ranking": ["clean", "players"],
         "page": ["ranking"], "mail": ["page"]}

def run(done, broken=()):
    log, failed = [], set()
    while True:
        ready = [t for t in needs if t not in (done | failed)
                 and all(n in done for n in needs[t])]
        if not ready:
            return log
        for t in ready:
            log.append(t)
            if t in broken:
                failed.add(t)
            else:
                done.add(t)

def clear(done, task):
    done.discard(task)
    for t in needs:
        if task in needs[t] and t in done:
            clear(done, t)               # and everything behind it

done = set()
night = run(done, broken={"ranking"})
repair = run(done)                       # the program is corrected
clear(done, "clean")                     # this one is corrected too
morning = run(done)
morning  # -&gt; ['clean', 'ranking', 'page', 'mail']</code></pre>
<p>The set <code>done</code> is all that <code>run</code> knows about the past. That's why <code>repair</code> is only <code>['ranking', 'page', 'mail']</code>. A new call also forgets what has failed, so <code>ranking</code> needs no <code>clear</code> here. A real orchestrator can run the ready tasks at the same time, on several workers.</p>`],
["7. The price, and what to test", `<p>Looking through all tasks and arrows takes hardly any time. The price is something else. The states need a safe place: Airflow keeps them in a database. And <b>every task must be able to run twice</b>. For <code>page</code> that is easy, because the new page replaces the old one. <code>mail</code> is different: in the morning, people get a second mail. So it should say "corrected".</p>
<p>Test a night in which <code>results</code> fails: only <code>players</code> may still run. Test two errors in one night. And test a mail task that dies right after sending, before its state is written down. Airflow doesn't know that the mail is out, so the next try sends it again.</p>`]]},
faq:[
["When is cron enough?", `<p>When a job needs no other job, and when it's no problem to repeat it by hand: for example, deleting old files. Cron knows only the time. It doesn't know if the job before has finished, if last night went wrong, or how to run last Tuesday again. As soon as you need that, you begin to build your own orchestrator out of small scripts. Then it's better to take one that exists.</p>`],
["Why can't the second task find the file that the first one has written?", `<p>It may run on another machine. The tasks of a DAG can run on different workers, and each worker usually has its own disk. A Python variable doesn't get across either. So write the result to a place that all of them can reach, such as object storage or the warehouse, and hand over only its address, with XCom. On your laptop it often works by accident, because everything runs on one machine there.</p>`],
["Retry, clear, catchup, backfill: what is what?", `<p>A <b>retry</b> comes by itself, if you have allowed some: the same task of the same run, a few minutes later. You <b>clear</b> a task by hand, and it runs again, even weeks later. <b>Catchup</b>, if it is switched on, makes up for all the runs since the start date that never happened. A <b>backfill</b> is started on purpose for a stretch of the past, such as "all of May, with the new rule". With all four, a task can run later than planned. So it must use the date of its run, not today's date.</p>`],
["Why shouldn't a database query stand in the DAG file, outside a task?", `<p>Airflow reads this file again and again, to see if the plan has changed. Everything outside a task runs each time, even when nothing is due. So such a query goes to your database all day long. And if it is slow, new and changed DAGs show up late. Put it into a task. Then it runs only when the task runs.</p>`],
["Do I need Airflow if I have dbt?", `<p>Not if SQL inside the warehouse is all you do. dbt knows which model needs which other one, and builds them in that order. It only needs a clock: the hosted version has one, and if you install dbt yourself, cron can start it. Airflow pays off when the chain goes beyond the warehouse: load the data, run dbt, send the export. Then dbt is one step in your DAG. It starts when the data is there, not at a fixed time.</p>`]],
myth:[
["If all tasks are green, the numbers are right", `Green only means that no task stopped with an error. A query that finds 0 rows is green too. So add tasks that look at the result: are there about as many rows as yesterday, and is every order there only once? If not, that task should fail, so that nothing behind it runs.`],
["Tasks run in the order in which they stand in the file", `Only the arrows count, such as <code>clean &gt;&gt; ranking</code>. If no arrows lead from one task to another, these two can run in any order, or at the same time. If you forget an arrow, it may work for weeks by luck, and break in the night when one task is slow.`],
["If last night's run failed, tonight's run waits for it", `By default it doesn't. Each run stands alone, and tonight's starts as planned. That is fine if a run needs only its own day. But a task that adds to yesterday's total now builds on a gap. For such a task, set <code>depends_on_past</code>. Then it starts only if the same task went well in the run before.`],
["Airflow starts a task exactly on time", `Not to the second. A task that is ready still has to be noticed by the scheduler and find a free worker. On a busy night that can take minutes. For a nightly report this doesn't matter. If something has to react within a second, use a queue or a stream processor.`]]});
