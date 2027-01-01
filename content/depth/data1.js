// ==== data.intro ====
MORE({id:"data.intro",
wk:{t:"How long do people climb? The first number is wrong",
h:`<p>A climbing hall wants to know how long a visit lasts on average. The machine at the door has written this list on one day: the number of the visit, the card, and the time between in and out, in minutes.</p>
<table><tr><th>visit</th><th>card</th><th>time</th></tr>
<tr><td>31</td><td>A</td><td>60</td></tr>
<tr><td>32</td><td>B</td><td>75</td></tr>
<tr><td>33</td><td>C</td><td>0</td></tr>
<tr><td>34</td><td>A</td><td>45</td></tr>
<tr><td>35</td><td>D</td><td>90</td></tr>
<tr><td>35</td><td>D</td><td>90</td></tr>
<tr><td>36</td><td>E</td><td>0</td></tr>
<tr><td>37</td><td>F</td><td>120</td></tr></table>`,
steps:[
["1. The obvious way: take the average", `<p>Add up the times and divide by the number of rows: 480 / 8 = 60 minutes. An hour. That sounds right, so the number goes into the report.</p>
<p>But an average hides the rows behind it. It can't tell you "one of my rows is here twice", or "two of my times were never measured". So look at the rows first. This first look has a name: <b>profiling</b>.</p>`],
["2. The first question: what is one row?", `<p>One row should be one visit. So the visit number has to be different in every row. A column like that is called the <b>key</b>.</p>
<p>The card number isn't a key. A person may come in the morning and again in the evening. Then the card is there twice, and nothing is wrong. So you can't judge a repeated value before you know what a row stands for.</p>`],
["3. What to carry along", `<p>Walk down each column once, and carry four things along: how many cells are <b>filled</b>, how many <b>different</b> values you have seen, the <b>lowest</b> and the <b>highest</b>. For the different values you need a set, which keeps each value only once. For each of the others, one value is enough.</p>
<p>They find different mistakes. "Filled" finds gaps, "different" finds doubles (duplicates), and the two ends find values that can't be true. In an interview, call them the non-null count (null means an empty cell), the distinct count, the minimum and the maximum.</p>`],
["4. Trace it", `<p>This is the walk down two of the columns. "Different" belongs to the visits, and "lowest" to the times:</p>
<table class="trace"><tr><th>row</th><th>visit</th><th>different</th><th>time</th><th>lowest</th></tr>
<tr><td>1</td><td>31</td><td>1</td><td>60</td><td>60</td></tr>
<tr><td>2</td><td>32</td><td>2</td><td>75</td><td>60</td></tr>
<tr><td>3</td><td>33</td><td>3</td><td>0</td><td>0</td></tr>
<tr><td>4</td><td>34</td><td>4</td><td>45</td><td>0</td></tr>
<tr><td>5</td><td>35</td><td>5</td><td>90</td><td>0</td></tr>
<tr><td>6</td><td>35</td><td>5</td><td>90</td><td>0</td></tr>
<tr><td>7</td><td>36</td><td>6</td><td>0</td><td>0</td></tr>
<tr><td>8</td><td>37</td><td>7</td><td>120</td><td>0</td></tr></table>
<p>Look at row 6: visit 35 comes a second time. You have seen 6 rows by now, but only 5 different visits. And since row 3, the lowest time is 0.</p>`],
["5. Read the finished profile", `<table class="trace"><tr><th></th><th>visit</th><th>card</th><th>time</th></tr>
<tr><td>filled</td><td>8</td><td>8</td><td>8</td></tr>
<tr><td>different</td><td>7</td><td>6</td><td>6</td></tr>
<tr><td>lowest</td><td>31</td><td>A</td><td>0</td></tr>
<tr><td>highest</td><td>37</td><td>F</td><td>120</td></tr></table>
<ul><li><b>visit:</b> 8 cells, but only 7 different numbers. The key repeats, so one visit counts twice.</li>
<li><b>card:</b> 6 different cards in 8 rows. One extra row is the doubled visit. The other is card A: its owner came twice, and that is allowed.</li>
<li><b>time:</b> no cell is empty, so the column looks complete. But nobody climbs for 0 minutes.</li></ul>
<p>Don't guess what a strange value means. Ask the people at the hall. They say: the machine writes 0 when somebody leaves without showing the card. And when the network is slow, it sends a visit a second time.</p>`],
["6. The code, with both repairs", `<pre><code class="py">def profile(rows, col):
    cells = [r[col] for r in rows if r[col] is not None]
    return len(cells), len(set(cells)), min(cells), max(cells)

def average(rows):
    seen, times = set(), []
    for r in rows:
        if r["visit"] in seen:
            continue                 # the machine sent it twice
        seen.add(r["visit"])
        if r["time"] &gt; 0:            # 0 means: nobody knows
            times.append(r["time"])
    return sum(times) / len(times)

data = [(31, "A", 60), (32, "B", 75), (33, "C", 0), (34, "A", 45),
        (35, "D", 90), (35, "D", 90), (36, "E", 0), (37, "F", 120)]
rows = [dict(zip(("visit", "card", "time"), d)) for d in data]

print(profile(rows, "visit"))        # (8, 7, 31, 37)
average(rows)  # -&gt; 78.0</code></pre>
<p>Five visits have a known time: 390 / 5 = <b>78 minutes</b>, not 60. When you give the answer, say what you left out: 2 of the 7 visits have no time. If those two stayed much longer than the others, even 78 is too low.</p>`],
["7. Who repairs what, the cost, and the cases to test", `<p>Even this small list needs several jobs. The <b>data engineer</b> makes sure that each visit is loaded once, and that "unknown" arrives as an empty cell, not as 0. The <b>analytics engineer</b> builds the clean table of visits, with a test that the key is unique. The <b>analyst</b> answers the question. And with enough clean days, the <b>data scientist</b> can predict how full the hall will be next Saturday.</p>
<p>The cost is a few walks down each column: O(n) for n rows. The set can grow to n entries.</p>
<p>Test an empty list: it has no smallest value, and the average would divide by 0. Test a visit that is there twice with two different times. The code keeps the first one, but is that the right one? Ask again.</p>`]]},
faq:[
["Which of these jobs fits me, and what do I learn first?", `<p>Start with SQL, because people in all of these jobs use it. Then follow what you enjoy. Finding answers and explaining them to people: analyst. Building things that run every night without you: data engineer. Testing ideas with statistics: data scientist. In a job advert, read the tasks and not only the title. What one company calls a data engineer, another calls an analytics engineer.</p>`],
["Why don't the analysts just ask the app's own database?", `<p>A question like "sales per month, for three years" can read millions of rows, and the customers may have to wait while it runs. The app's tables are made for single orders, and often they keep only the state of today: last month's price is gone. And payments and adverts are often in other systems. So the data is copied to a place that is made for big questions. In a small company, a plain copy of the database can be enough for a long time.</p>`],
["Is a data engineer a programmer?", `<p>Yes. The daily work is code, often Python and SQL, with tests, reviews and version control, as in other software teams. What differs is how things break. When a shop's page fails, somebody sees an error. When a pipeline loads only half of the orders, it may still end with "success", and only the number is wrong. So data engineers test the data too, not only the program.</p>`],
["What does \"reverse ETL\" mean?", `<p>ETL stands for extract, transform, load: data is taken out of a company's tools, put into shape and loaded into the warehouse. Reverse ETL copies finished results the other way, back into those tools. An example: the warehouse knows which customers haven't ordered for 90 days. Every morning, this list is sent to the e-mail tool. The people there can use it without writing SQL.</p>`]],
myth:[
["With enough data, the mistakes cancel out", `Only mistakes that go both ways can cancel out, sometimes too high and sometimes too low. If a machine writes 0 for every fourth visit, the average is too low with 8 rows, and it is still too low with 8 million. More rows only make the wrong number look more certain.`],
["Bad data can be cleaned later", `You can remove a double or repair a date format. But what nobody wrote down, no cleaning can bring back. If the app doesn't record why customers cancel, no later step can find out. So good data people talk to the team that builds the app before the feature goes live.`],
["Data scientists build models most of the day", `Often the larger part of the work comes before the model: finding the data, learning what each column means, cleaning it, and agreeing on what to predict. A simple model on good data often beats a clever one on bad data.`]]});
// ==== data.pandas ====
MORE({id:"data.pandas",
wk:{t:"Was it a good day? Compare each shop with itself",
h:`<p>A bakery has two shops, one in the park and one in the town centre. The table says how many loaves each of them sold per day. Which days were <b>good days</b>, above the average of that shop?</p>
<table><tr><th>day</th><th>shop</th><th>sold</th></tr>
<tr><td>Mon</td><td>Park</td><td>40</td></tr>
<tr><td>Mon</td><td>Town</td><td>210</td></tr>
<tr><td>Tue</td><td>Park</td><td>52</td></tr>
<tr><td>Tue</td><td>Town</td><td>180</td></tr>
<tr><td>Wed</td><td>Park</td><td>46</td></tr>
<tr><td>Wed</td><td>Town</td><td>240</td></tr>
<tr><td>Thu</td><td>Park</td><td>62</td></tr>
<tr><td>Thu</td><td>Town</td><td>170</td></tr></table>`,
steps:[
["1. The obvious way: one average for everything", `<p>The eight numbers add up to 1,000 loaves, and 1,000 / 8 = 125. Now pick the days above 125. You get all four days in town, and none in the park.</p>
<p>That doesn't answer the question. It only says that the shop in town is bigger. In the park, 62 loaves is the best day of all, and here it counts as a bad one.</p>`],
["2. The right question, the slow way", `<p>So compare each shop with itself. Take a row, go through the whole table, and work out the average of that shop. Then take the next row and do it all again.</p>
<p>For 8 rows you look at 8 × 8 = 64 rows. For 10,000 rows it's 100 million. And most of the work is done again and again: you work out the average of the park four times, and it is 50 each time.</p>`],
["3. What to carry along", `<p>Go through the table once. For each shop, carry two numbers along: the <b>sum</b> so far and the <b>count</b> so far.</p>
<table class="trace"><tr><th>shop</th><th>sold</th><th>sum</th><th>count</th></tr>
<tr><td>Park</td><td>40</td><td>40</td><td>1</td></tr>
<tr><td>Town</td><td>210</td><td>210</td><td>1</td></tr>
<tr><td>Park</td><td>52</td><td>92</td><td>2</td></tr>
<tr><td>Town</td><td>180</td><td>390</td><td>2</td></tr>
<tr><td>Park</td><td>46</td><td>138</td><td>3</td></tr>
<tr><td>Town</td><td>240</td><td>630</td><td>3</td></tr>
<tr><td>Park</td><td>62</td><td>200</td><td>4</td></tr>
<tr><td>Town</td><td>170</td><td>800</td><td>4</td></tr></table>
<p>Now divide. The park has 200 / 4 = 50, and the town has 800 / 4 = 200. Eight rows have become two, one for each shop. In pandas, this is <b>agg</b>.</p>`],
["4. Give the average back to every row", `<p>The question is about days, so you need all eight rows again. Next to every row, write the average of <b>its</b> shop. In pandas, this is <b>transform</b>. Then compare the two columns. That gives a column of True and False: the <b>mask</b>.</p>
<table class="trace"><tr><th>day</th><th>shop</th><th>sold</th><th>average</th><th>mask</th></tr>
<tr><td>Mon</td><td>Park</td><td>40</td><td>50</td><td>False</td></tr>
<tr><td>Mon</td><td>Town</td><td>210</td><td>200</td><td>True</td></tr>
<tr><td>Tue</td><td>Park</td><td>52</td><td>50</td><td>True</td></tr>
<tr><td>Tue</td><td>Town</td><td>180</td><td>200</td><td>False</td></tr>
<tr><td>Wed</td><td>Park</td><td>46</td><td>50</td><td>False</td></tr>
<tr><td>Wed</td><td>Town</td><td>240</td><td>200</td><td>True</td></tr>
<tr><td>Thu</td><td>Park</td><td>62</td><td>50</td><td>True</td></tr>
<tr><td>Thu</td><td>Town</td><td>170</td><td>200</td><td>False</td></tr></table>
<p>Keep the rows with True. 52 loaves were a good day for the park, and 180 were a bad one for the town.</p>`],
["5. The code, in plain Python", `<pre><code class="py">def good_days(rows):
    total, count = {}, {}                    # one entry per shop
    for day, shop, sold in rows:
        total[shop] = total.get(shop, 0) + sold
        count[shop] = count.get(shop, 0) + 1
    average = [total[r[1]] / count[r[1]] for r in rows]  # per row
    mask = [r[2] &gt; a for r, a in zip(rows, average)]
    return [r for r, keep in zip(rows, mask) if keep]

sales = [("Mon", "Park", 40), ("Mon", "Town", 210),
         ("Tue", "Park", 52), ("Tue", "Town", 180),
         ("Wed", "Park", 46), ("Wed", "Town", 240),
         ("Thu", "Park", 62), ("Thu", "Town", 170)]

[sold for _, _, sold in good_days(sales)]  # -&gt; [210, 52, 240, 62]</code></pre>`],
["6. The same in pandas", `<p>When the table is a DataFrame <code>df</code>, two lines are enough:</p>
<pre><code>average = df.groupby("shop")["sold"].transform("mean")
df[df["sold"] &gt; average]</code></pre>
<p>Read them as orders for whole columns. Line 1: "Next to every row, write the average of its shop." Line 2: "Compare the two columns, and keep the rows with True." There is no <code>for</code>. A loop still runs, but inside pandas, in compiled code, and that is many times faster than a loop in Python.</p>
<p>What if you take <code>agg</code> instead of <code>transform</code>? Then you have 2 averages for 8 rows, and pandas refuses to compare them. If you know SQL: <code>agg</code> is GROUP BY, and <code>transform</code> is a window function, <code>AVG(sold) OVER (PARTITION BY shop)</code>.</p>`],
["7. Cost, and the cases to test", `<p>The slow way looks at n × n rows. This way goes through the n rows a few times, however many shops there are: O(n).</p>
<ul><li><b>A shop with one day.</b> Its average is that day itself, and nothing is above it. So the shop has no good day.</li>
<li><b>A missing number.</b> pandas leaves it out of the average, and the row isn't picked. So a day without a number looks like a bad day. Count the gaps first: <code>df["sold"].isna().sum()</code>.</li>
<li><b>"Park" and "park".</b> For the computer, these are two shops. Clean the names before you group.</li></ul>`]]},
faq:[
["When do I use <code>.loc</code>, and when <code>.iloc</code>?", `<p><code>.loc</code> asks for the label of a row, and <code>.iloc</code> for its position. In a fresh table both start at 0, so they look the same. After a filter or a sort they don't: the rows keep their old labels. One more trap, in a fresh table: <code>df.loc[0:3]</code> gives four rows, because it includes the label 3. <code>df.iloc[0:3]</code> gives three. It stops before 3, like other slices in Python.</p>`],
["Why do I get an error when I join two conditions with <code>and</code>?", `<p><code>and</code> needs one True or one False. A mask has one for every row, so pandas can't say whether "the mask" is true, and raises a ValueError. Use <code>&amp;</code> for "and", <code>|</code> for "or" and <code>~</code> for "not". Put brackets around each condition: <code>df[(df["sold"] &gt; 50) &amp; (df["day"] == "Mon")]</code>.</p>`],
["Why did my whole numbers turn into 17.0?", `<p>Usually because a cell is missing. pandas marks the gap with NaN, a special value that belongs to the type for decimal numbers (float). The usual type for whole numbers can't hold it, so the whole column becomes decimal. This happens when a file has gaps, or after a left merge when a row finds no partner. The type <code>"Int64"</code>, with a capital I, can hold whole numbers and gaps. Read long ids as text: as decimals they can lose their last digits.</p>`],
["SQL or pandas: when do I use which?", `<p>SQL, when the data is already in a database. Filter and group there, and fetch only the small result. pandas for what comes next: files from other people, cleaning, trying things out, statistics, charts. A slow mistake: you fetch all 50 million sales of a year, and add them up per month in pandas. The database could have sent you twelve rows.</p>`]],
myth:[
["<code>df.sort_values(\"price\")</code> sorts my table", `It gives you a new, sorted table and leaves <code>df</code> as it was. Most methods work like this, also <code>dropna</code>, <code>rename</code> and <code>drop</code>. Keep the result: <code>df = df.sort_values("price")</code>.`],
["Two columns are added from top to bottom, row by row", `pandas matches the labels of the rows, not their places. Inside one table that makes no difference. But add a Series with the labels 0, 1, 2 to one with 1, 2, 3. You get four rows, and those for 0 and 3 are empty (NaN), because they found no partner.`],
["The groups add up to the whole table", `A <code>groupby</code> leaves out the rows with an empty key, and gives no warning. Compare the sum of the groups with the sum of the table. With <code>groupby("shop", dropna=False)</code>, the rows without a shop get a group of their own.`],
["Vectorised code runs on all cores of the computer", `Mostly it runs on one. It is fast because the loop runs in compiled code, over numbers that lie side by side in memory. Tools such as Polars, DuckDB or Spark can share one query between several cores.`]]});
// ==== data.stats ====
MORE({id:"data.stats",
wk:{t:"Eight of ten right: taste or luck?",
h:`<p>Kim says that tap water and bottled water taste different. You test it with ten glasses. For each glass you toss a coin to choose the water, and Kim doesn't see it. Kim gets <b>8 of 10</b> right. Can Kim really taste it, or was it luck?</p>`,
steps:[
["1. The obvious way: 8 is more than 5", `<p>Somebody who only guesses gets about half of the glasses right, and Kim got 80%. So Kim can taste it?</p>
<p>Not so fast. A guesser doesn't get exactly 5 every time. Toss a coin ten times: today it's 6 heads, tomorrow 3. More than a third of all guessers get 6 or more. So "more than 5" shows very little. The real question is: <b>how often does pure luck do as well as Kim?</b></p>`],
["2. Suppose it was luck", `<p>Suppose for a moment that Kim tastes no difference and guesses every glass. This is called the <b>null hypothesis</b>. It seems odd to start with something that you may not believe. But for a guesser you can work out every chance exactly.</p>
<p>Each glass is right or wrong, like heads or tails. Ten glasses make 2¹⁰ = 1,024 different rows of right and wrong, and for a guesser they are all equally likely. So the chance is a matter of counting: <b>how many of these rows have 8 or more right?</b></p>`],
["3. What to carry along", `<p>The slow way is to write down all 1,024 rows and to count. For 20 glasses it would be more than a million.</p>
<p>Go from glass to glass instead, and carry along <b>in how many ways</b> you can reach each score. How can you stand at 3 right after a glass? Either you had 2, and this one was right. Or you had 3, and this one was wrong. So add the two numbers from the line before.</p>`],
["4. Trace it", `<table class="trace"><tr><th>glasses</th><th>ways to get 0, 1, 2 … right</th></tr>
<tr><td>1</td><td>1 1</td></tr>
<tr><td>2</td><td>1 2 1</td></tr>
<tr><td>3</td><td>1 3 3 1</td></tr>
<tr><td>4</td><td>1 4 6 4 1</td></tr>
<tr><td>5</td><td>1 5 10 10 5 1</td></tr>
<tr><td>6</td><td>1 6 15 20 15 6 1</td></tr>
<tr><td>7</td><td>1 7 21 35 35 21 7 1</td></tr>
<tr><td>8</td><td>1 8 28 56 70 56 28 8 1</td></tr>
<tr><td>9</td><td>1 9 36 84 126 126 84 36 9 1</td></tr>
<tr><td>10</td><td>1 10 45 120 210 252 210 120 45 10 1</td></tr></table>
<p>Check one number: after 4 glasses, there are 4 ways to have 3 right. Line 3 has 3 ways for 2 right and 1 way for 3 right, and 3 + 1 = 4.</p>
<p>Now read the last line from its end: 1 way to get all ten right, 10 ways for nine, 45 for eight. Add them up as you go:</p>
<table class="trace"><tr><th>right</th><th>ways</th><th>added up</th><th>of 1,024</th></tr>
<tr><td>10</td><td>1</td><td>1</td><td>0.1%</td></tr>
<tr><td>9</td><td>10</td><td>11</td><td>1.1%</td></tr>
<tr><td>8</td><td>45</td><td>56</td><td>5.5%</td></tr>
<tr><td>7</td><td>120</td><td>176</td><td>17.2%</td></tr></table>`],
["5. Read the answer", `<p>A guesser gets 8 or more right in 56 of 1,024 cases. That's 5.5%, and it is the <b>p-value</b>. About one guesser in 18 does as well as Kim.</p>
<p>Is that rare enough? Many people draw the line at 5%, and they draw it <b>before</b> the test. Then 8 of 10 just misses it, and 9 of 10 would have passed. But a miss doesn't show that Kim tastes no difference. It only means that these ten glasses can't decide it.</p>`],
["6. The code", `<pre><code class="py">def luck(right, glasses):
    ways = [1]                    # no glass yet: one way to have 0
    for _ in range(glasses):
        wrong_now = ways + [0]    # the score stays
        right_now = [0] + ways    # the score goes up by one
        ways = [a + b for a, b in zip(wrong_now, right_now)]
    return sum(ways[right:]) / 2 ** glasses

luck(8, 10)  # -&gt; 0.0546875</code></pre>`],
["7. More glasses, the cost, and the cases to test", `<p>What if Kim goes on like this, with 8 right out of every 10?</p>
<table class="trace"><tr><th>glasses</th><th>right</th><th>a guesser does it</th></tr>
<tr><td>5</td><td>4</td><td>18.75%</td></tr>
<tr><td>10</td><td>8</td><td>5.47%</td></tr>
<tr><td>20</td><td>16</td><td>0.59%</td></tr>
<tr><td>40</td><td>32</td><td>0.01%</td></tr></table>
<p>It is 80% each time, but luck gets there more and more rarely. So decide how many glasses you need before you pour the first one.</p>
<p><b>Cost:</b> about n²/2 additions for n glasses, not 2ⁿ rows.</p>
<p><b>Test:</b> "0 or more right" must give 1, because everybody gets that far. And what about 2 of 10? Somebody who is wrong that often may well taste a difference, and only mix up the names. If that would count for you too, add both ends: 2 × 5.47 = 10.94%. This is called a two-sided test.</p>`]]},
faq:[
["Why is the line at 5%, of all numbers?", `<p>It's a habit, not a law of nature. 5% is the share of false alarms (type I errors) that you accept when there is nothing to find. Data with 4.9% and data with 5.1% say nearly the same, so don't read one as "true" and the other as "false". Fix the line before the test. And take a stricter one where a false alarm is expensive.</p>`],
["Does a bigger country need a bigger sample?", `<p>Hardly. What counts is how many people you ask, not what share of the country they are. Ask 1,000 people, drawn at random, and a share such as "52% say yes" is usually right to within about 3 points, in a city and in a large country. For half the error, you need four times as many people. And "at random" matters more than the number: a million volunteers can be further off.</p>`],
["Standard deviation or standard error: what's the difference?", `<p>The standard deviation is about single values: some parcels take 2 days, others 6. The standard error is about the average of your sample: how far is it, typically, from the true average? With more parcels, the standard error shrinks. The standard deviation doesn't, because the parcels stay as different as they are. For an average: standard error = standard deviation / √n.</p>`],
["Suppose Kim from the example really can taste it. Will the test find out?", `<p>Not for sure. Say Kim gets 80% right in the long run. To pass the 5% line with ten glasses, you need 9 right, and Kim manages that in only 38% of such tests. This chance is the <b>power</b> of the test. With 20 glasses you need 15 right, and Kim manages that in 80%. So a test that is too small mostly misses what is really there.</p>`],
["What is regression to the mean?", `<p>An extreme result is usually part luck. Measure again, and the luck is a different one, so the next result is mostly closer to the average. Of this month's ten worst shops, most will probably look better next month, even if nobody helps them. A training course for just these ten seems to work, whatever it teaches. Compare them with equally weak shops that had no course.</p>`]],
myth:[
["\"Not significant\" means that there is no effect", `It means that this sample can't tell. A small sample can miss even a large effect. Look at the confidence interval: one from −1% to +9% leaves room for "nothing", but also for a big success.`],
["95% of the values lie inside the 95% confidence interval", `The interval is about the average, not about single values. The average height in a school may lie between 160 and 162 cm, and yet most pupils are shorter or taller than that. With more pupils the interval gets narrower, but the pupils don't become more alike.`],
["The median is always better than the mean", `It is better for "what is typical?". For a total, you need the mean: mean × number = total. In a game where 1 of 100 players pays, the median player spends 0. The game still earns money, and only the mean shows it.`]]});
// ==== data.abtest ====
MORE({id:"data.abtest",
wk:{t:"Two identical buttons, and one of them wins",
h:`<p>A shop tests button A against button B. For each customer, a coin decides which one appears. What nobody has noticed: <b>the two buttons are exactly the same.</b></p>
<p>Every day, 100 customers buy something. Every evening the team looks at the numbers. As soon as one button is clearly ahead, the team stops and announces the winner. After five days the test ends in any case. How often does the team announce a winner that doesn't exist?</p>`,
steps:[
["1. The obvious thought: 5%", `<p>"Clearly ahead" means: further than luck gets in 95 of 100 cases. So a false winner should come up in about 5 of 100 tests, and looking at the numbers costs nothing.</p>
<p>That is right for <b>one</b> look. But this team looks every evening, and each evening luck gets a new chance. And the rule isn't fair: one lucky evening ends the test, but a normal evening doesn't. So the lucky moments get caught, and the others are forgotten.</p>`],
["2. Turn the test into a walk", `<p>The coin makes the groups about equally big, so you can compare the buyers directly. Count the <b>lead</b>: buyers with B minus buyers with A. It starts at 0. Every buyer moves it by one, up for B and down for A, and with identical buttons that is a coin toss. So the lead wanders about, with no reason at all.</p>
<p>How far does it get? After n buyers, its typical distance from 0 (the standard deviation) is √n. So at that moment, the lead is at most 1.96 × √n away from 0 in about 95 of 100 cases. That distance is the line. After 100 buyers it is 19.6, so a lead of 20 counts as "clearly ahead".</p>`],
["3. What to carry along", `<p>You could invent 10,000 such tests with a random generator and count the false winners. That works, but each time the answer is a little different.</p>
<p>You can also get it exactly. For every possible lead, carry along <b>the chance that the test stands there and is still running</b>. With each buyer, half of this chance moves one up, and half moves one down. In the evening, take out everything beyond the line: these tests have stopped with a winner. Add up what you take out.</p>`],
["4. Trace it", `<p>"Lead" is the smallest lead that stops the test. "Today" is the share of all tests that stop on this evening.</p>
<table class="trace"><tr><th>day</th><th>buyers</th><th>lead</th><th>today</th><th>so far</th></tr>
<tr><td>1</td><td>100</td><td>20</td><td>5.7%</td><td>5.7%</td></tr>
<tr><td>2</td><td>200</td><td>28</td><td>3.6%</td><td>9.3%</td></tr>
<tr><td>3</td><td>300</td><td>34</td><td>2.7%</td><td>12.0%</td></tr>
<tr><td>4</td><td>400</td><td>40</td><td>1.8%</td><td>13.8%</td></tr>
<tr><td>5</td><td>500</td><td>44</td><td>1.7%</td><td>15.5%</td></tr></table>
<p>15.5% of the tests announce a winner. That is three times as many as planned, and each of these winners is wrong. With 28 evenings it would be 28.6%.</p>
<p>(Why 5.7% on day 1, and not 5%? After 100 buyers the lead is an even number, so the line can't cut off exactly 5%.)</p>`],
["5. What if they had waited?", `<p>Of 1,000 such tests, about 155 announce a winner. Let these run on to day 5, only on paper. In about 100 of them, the lead is back inside the line by then. So about two of three false winners would have disappeared all by themselves.</p>
<p>This is the story from the start of the lesson: a winner after three days, and a month later nothing is left of it. Looking isn't the mistake. <b>Stopping at a lucky moment</b> is.</p>`],
["6. The code", `<pre><code class="py">def false_winners(days, line=1.96, per_day=100):
    running, stopped = {0: 1.0}, 0.0      # lead -&gt; chance
    for n in range(1, days * per_day + 1):
        after = {}
        for lead, chance in running.items():
            for new in (lead - 1, lead + 1):
                after[new] = after.get(new, 0) + chance / 2
        running = after
        if n % per_day == 0:              # evening: look
            for lead in list(running):
                if abs(lead) &gt; line * n ** 0.5:
                    stopped += running.pop(lead)
    return stopped

round(false_winners(5), 3)  # -&gt; 0.155</code></pre>`],
["7. What helps, the cost, and the cases to test", `<ul><li><b>Decide once, at the planned end.</b> One decision on day 5 gives a false winner in 5.4% of the tests.</li>
<li><b>Decide often, with a stricter line.</b> <code>false_winners(5, 2.41)</code> gives 4.7% for all five evenings together. This is the idea behind sequential tests. The price: a button that really is better needs a bigger lead, too.</li></ul>
<p><b>Cost:</b> after n buyers there are up to n + 1 leads, so the work grows with n². <b>Test</b> one single day: it must come out near 5%. And test the shop's own tools in the same way, with two identical versions. That is called an A/A test. If it finds a winner far more often than in 5% of the cases, something is wrong with the splitting, the counting or the rule.</p>`]]},
faq:[
["Why can't I just ignore a sample ratio mismatch?", `<p>Because the missing users usually aren't a random part of the group. Suppose the new page crashes on old phones, and these people are never counted. People with old phones buy less in this shop. Without them, the new page seems to sell better, although it has only lost customers. You can't repair that with a factor, because you don't know who is missing. Find the cause, repair it, and start again.</p>`],
["What do I do when nothing is significant?", `<p>Look at the confidence interval. If it is narrow and close to 0, the change makes hardly any difference: keep the simpler version. If it is wide, the test was too small to say anything. Then plan a new one with more users, or try a bolder change. Don't let the old test run on "until it is significant". That is peeking again.</p>`],
["My site has 500 visitors a week. Can I test at all?", `<p>Big changes, yes. Small ones, hardly. To see a step from 5% to 6% buyers, you need about 8,100 users in each group. With 500 a week that takes more than 32 weeks. So test only bold changes, or measure an earlier step that more people reach, such as "put into the basket". And talk to your users: a few conversations often show you what a small test can't.</p>`],
["Can one user be in several tests at the same time?", `<p>Yes. In big companies that is normal. Each test makes its own random groups, so the people with the new search are spread evenly over both groups of the checkout test. Then the search helps or hurts both groups alike. Keep two tests apart when their changes get in each other's way, such as the colour of a text and the colour of its background.</p>`],
["Should I start with 50/50 at once?", `<p>Often you start with a few per cent, to see whether something breaks. Then you go to 50/50, because with the same number of users, two equal groups usually give the most exact comparison. Keep the two phases apart when you count. If the share changes in the middle, adding up all the days can give a wrong result: that is Simpson's paradox.</p>`]],
myth:[
["Random groups are equal groups", `They are equal on average, not in every single test. By luck, one group can get a few more big spenders. The p-value and the confidence interval allow for exactly this luck. With more users, the groups become more and more alike.`],
["The lift that I measured is the lift that I will get", `If a test has only just crossed the line, luck has often helped it over. So winners tend to shrink after the launch. Plan with the lower part of the confidence interval, not with the best number.`],
["An A/B test tells me why people like the new version", `It tells you which version did better, and by about how much. The reason stays open, above all when ten things have changed at once. To find out why, watch people use it, ask them, or test the parts one by one.`]]});
// ==== data.metrics ====
MORE({id:"data.metrics",
wk:{t:"Which app is healthier? The total picks the wrong one",
h:`<p>Two apps, Quiz and Walk, have paid for adverts for four weeks. These are their active users per week. From week 5 on, neither has money for adverts, and no new users come. Which app would you rather own?</p>
<table><tr><th>week</th><th>Quiz</th><th>Walk</th></tr>
<tr><td>1</td><td>100</td><td>150</td></tr>
<tr><td>2</td><td>220</td><td>240</td></tr>
<tr><td>3</td><td>350</td><td>315</td></tr>
<tr><td>4</td><td>480</td><td>390</td></tr></table>`,
steps:[
["1. The obvious way: look at the total", `<p>In week 4, Quiz has 480 active users and Walk has 390. Quiz also grows faster. So Quiz wins?</p>
<p>The total doesn't say who these people are. It adds up the new ones and those who came back. So you can't see whether anybody stays.</p>`],
["2. What to carry along: one group, week by week", `<p>Take all the people who joined in the same week, a <b>cohort</b>, and follow them. Here are the two groups that joined in week 1. How many of them are active later?</p>
<table class="trace"><tr><th>weeks later</th><th>Quiz</th><th>share</th><th>Walk</th><th>share</th></tr>
<tr><td>0</td><td>100</td><td>100%</td><td>150</td><td>100%</td></tr>
<tr><td>1</td><td>20</td><td>20%</td><td>90</td><td>60%</td></tr>
<tr><td>2</td><td>10</td><td>10%</td><td>75</td><td>50%</td></tr>
<tr><td>3</td><td>0</td><td>0%</td><td>75</td><td>50%</td></tr></table>
<p>The totals looked alike, but these two columns don't. After three weeks, nobody from the first group uses Quiz any more. In Walk the curve gets flat: half of the people stay.</p>`],
["3. Take a week's total apart", `<p>Suppose that the later groups behave like the first one. Then every total has two parts: the people who are <b>new</b>, and the people who come <b>back</b> from the groups before.</p>
<p>Take Quiz in week 4. 400 people are new. Of the 300 from week 3, 20% come back, and of the 200 from week 2, 10%. That makes 60 + 20 = 80. From week 1, nobody comes. Together: 480, just as in the table above.</p>`],
["4. Trace it, and stop the adverts", `<table class="trace"><tr><th>week</th><th>Quiz new</th><th>Quiz back</th><th>Walk new</th><th>Walk back</th></tr>
<tr><td>1</td><td>100</td><td>0</td><td>150</td><td>0</td></tr>
<tr><td>2</td><td>200</td><td>20</td><td>150</td><td>90</td></tr>
<tr><td>3</td><td>300</td><td>50</td><td>150</td><td>165</td></tr>
<tr><td>4</td><td>400</td><td>80</td><td>150</td><td>240</td></tr>
<tr><td>5</td><td>0</td><td>110</td><td>0</td><td>315</td></tr>
<tr><td>6</td><td>0</td><td>40</td><td>0</td><td>300</td></tr>
<tr><td>7</td><td>0</td><td>0</td><td>0</td><td>300</td></tr></table>
<p>Quiz had the bigger total because it bought more and more new people. In week 5 that stops, and by week 7 nobody is left. Walk loses some people too, but then it stays at 300, without one new user.</p>`],
["5. The code", `<pre><code class="py">def active(new, keep, week):
    people = 0
    for joined, size in enumerate(new, start=1):
        age = week - joined
        if age &gt;= 0:                  # this group has joined already
            people += size * keep[min(age, len(keep) - 1)]
    return people // 100              # keep is in per cent

quiz = [100, 200, 300, 400], [100, 20, 10, 0]
walk = [150, 150, 150, 150], [100, 60, 50]       # stays at 50

active(*quiz, 7), active(*walk, 7)  # -&gt; (0, 300)</code></pre>`],
["6. What does a user who stays cost?", `<p>Suppose that adverts cost $2 for each new user. Quiz has paid $2,000 for 1,000 people, and none of them is left. Walk has paid $1,200 for 600 people, and 300 are left. That is $4 for each user who stays.</p>
<p>So the price of a new user (CAC) is only half of the story. Quiz could buy its users for half the money, and three weeks later it would still have nobody.</p>`],
["7. Cost, and the cases to test", `<p>The sum itself is quick. The expensive part comes before it: finding out from all the events who was active in which week, and counting each person once.</p>
<ul><li><b>Groups that are too young.</b> In week 4, the people who joined in week 4 have no "3 weeks later" yet. Leave the cell empty. With a 0, the app looks worse than it is.</li>
<li><b>Later groups that behave differently.</b> Compare the groups at the same age. If newer groups stay longer, the app is getting better, and the total won't tell you.</li>
<li><b>A curve that only seems flat.</b> Two equal values in a row prove little. Look again after some more weeks.</li></ul>`]]},
faq:[
["North Star, KPI, guardrail: what's the difference?", `<p>A KPI is any number that a team watches because it matters. The North Star is the one that stands for the value that customers get. A guardrail is a number that must not get worse while you work on another one. One number can have different roles. For the team that makes the app faster, loading time is the goal. For the team that adds videos, it's a guardrail.</p>`],
["Is a stickiness of 20% good or bad?", `<p>It depends on how often people need the product. DAU/MAU = 20% means that the average monthly user comes on about 6 of 30 days. For a chat app that is low. For an app with recipes or bank accounts it can be fine. Compare it with your own past and with similar products, not with a number from another world.</p>`],
["Are retention and churn the same thing, seen from two sides?", `<p>For the same group and the same time, yes: 90% stay, 10% leave. But check what is counted, customers or money. Suppose 100 customers pay the same. 10 of them leave, and the other 90 now pay a fifth more. Then you have lost 10% of the customers, and still the group brings in 108% of the old money. This second number is called net revenue retention.</p>`],
["How long do I have to wait before I can judge retention?", `<p>A few rounds of normal use. People open a chat app every day, a recipe app every week and a travel app perhaps twice a year. After two weeks you can say something about the chat app, but next to nothing about the travel app. For slow products, look for an early sign: what did the people who stayed do in their first days?</p>`],
["Does \"user\" mean a person?", `<p>Mostly it means an account or a device. Somebody with a phone and a laptop who doesn't sign in counts twice. A family with one account counts once. So when the app begins to ask everybody to sign in, the number of "users" can fall although nobody has left. Decide what you count, and write it down.</p>`]],
myth:[
["If the number goes up, it's good news", `Time in the app also rises when people can't find what they are looking for. And the number of complaints falls when the contact form is broken. For each number, ask: what else could move it?`],
["The biggest drop in the funnel is the biggest problem", `It's a good place to start looking. But many who leave there may only have wanted to look around. Make one step better by a tenth. If the other steps stay as they are, the end grows by a tenth, whichever step it was. So search where people want to go on and can't: an error, a long form, a missing way to pay.`],
["40% were active this month, so 60% have left for good", `They weren't active in this month, and that is all you know. Some will come back: growth accounting calls them resurrected. Decide after how long without a visit you call a user lost, and choose a time that fits the product.`]]});
// ==== data.etl ====
MORE({id:"data.etl",
wk:{t:"Seven parcels, five rows: where are the other two?",
h:`<p>Drivers scan each parcel at the door. In some houses the scanner has no network, and the scan is sent later. Every hour, a job copies the new scans into a table in the data warehouse. By 11:00, seven parcels have been scanned, but the table has only five rows. No job has failed.</p>
<table><tr><th>parcel</th><th>scanned</th><th>arrived</th></tr>
<tr><td>A</td><td>8:10</td><td>8:10</td></tr>
<tr><td>B</td><td>8:40</td><td>8:40</td></tr>
<tr><td>C</td><td>9:15</td><td>9:15</td></tr>
<tr><td>D</td><td>8:30</td><td>9:20</td></tr>
<tr><td>E</td><td>9:40</td><td>9:40</td></tr>
<tr><td>F</td><td>9:35</td><td>10:10</td></tr>
<tr><td>G</td><td>10:30</td><td>10:30</td></tr></table>`,
steps:[
["1. The obvious way: copy everything, every hour", `<p>Empty the table each hour, and copy all scans again. Then nothing is missing, and nothing is there twice.</p>
<p>With few rows this is a good solution, because it is so simple. But after a year, each run reads millions of old scans to find a handful of new ones. That takes long, and it slows down the database that the scanners need.</p>`],
["2. Read only what is new", `<p>Remember how far you have come: the latest scan time that you have loaded. This is the <b>watermark</b>. The next run takes only scans with a later time. The column "after" shows from where each run reads:</p>
<table class="trace"><tr><th>run</th><th>after</th><th>reads</th><th>rows</th></tr>
<tr><td>9:00</td><td>0:00</td><td>A B</td><td>2</td></tr>
<tr><td>10:00</td><td>8:40</td><td>C E</td><td>4</td></tr>
<tr><td>11:00</td><td>9:40</td><td>G</td><td>5</td></tr></table>
<p>That is fast, but D and F are missing. D was scanned at 8:30 and arrived at 9:20. At 10:00, the watermark was already at 8:40. So D looked old, and it will look old in every later run, too.</p>`],
["3. Go back a little", `<p>The watermark seems to say: "I have seen everything up to 8:40." But it only knows the scans that had <b>arrived</b>. So don't trust it completely. Start each run one hour before the watermark. This hour is the <b>overlap</b>.</p>
<p>Now a run reads some scans a second time. If it just added them, the table would have 11 rows for 7 parcels. So write with an <b>upsert</b>: if the parcel is already there, replace its row. Then it doesn't matter how often the same scan comes.</p>`],
["4. Trace it again", `<p>Now "after" is the watermark minus one hour:</p>
<table class="trace"><tr><th>run</th><th>after</th><th>reads</th><th>rows</th></tr>
<tr><td>9:00</td><td>0:00</td><td>A B</td><td>2</td></tr>
<tr><td>10:00</td><td>7:40</td><td>A B C D E</td><td>5</td></tr>
<tr><td>11:00</td><td>8:40</td><td>C E F G</td><td>7</td></tr></table>
<p>At 10:00, the watermark is 8:40, so the run starts at 7:40. It reads A and B again, which changes nothing, and it finds D. At 11:00 it finds F. All seven parcels are there, each of them once.</p>`],
["5. The code", `<pre><code class="py">def t(clock):                       # "8:10" -&gt; 490 minutes
    hours, minutes = clock.split(":")
    return int(hours) * 60 + int(minutes)

def load(scans, runs, overlap):
    table, mark = {}, 0
    for now in runs:
        new = [(parcel, t(scanned)) for parcel, scanned, came in scans
               if t(came) &lt;= t(now) and t(scanned) &gt; mark - overlap]
        for parcel, scanned in new:
            table[parcel] = scanned         # upsert: one row per key
            mark = max(mark, scanned)
    return len(table)

scans = [("A", "8:10", "8:10"), ("B", "8:40", "8:40"),
         ("C", "9:15", "9:15"), ("D", "8:30", "9:20"),
         ("E", "9:40", "9:40"), ("F", "9:35", "10:10"),
         ("G", "10:30", "10:30")]
runs = ["9:00", "10:00", "11:00"]

load(scans, runs, 0), load(scans, runs, 60)  # -&gt; (5, 7)</code></pre>`],
["6. How long must the overlap be?", `<p>At least as long as the longest delay. In this list, D was the slowest: it came 50 minutes late, so one hour is enough. A scan that comes three hours late can still be missed. So measure the delays, and at night read the last days once more and replace them.</p>
<p>A better clock helps even more. If the source also notes when a scan <b>arrived</b>, use that time for the watermark. Then D has 9:20, and the run at 10:00 takes it. Keep a small overlap even so: in a database, a slow transaction can become visible after one with a later time.</p>`],
["7. Cost, and the cases to test", `<p>The three runs read 2 + 5 + 4 = 11 scans. Copying everything would be 2 + 5 + 7 = 14. That's hardly a difference, but after a year this job still reads about two hours of scans per run, and the other one reads the whole year.</p>
<ul><li><b>The same run twice.</b> Start the 11:00 run again: the table must stay as it is.</li>
<li><b>An hour without any scan.</b> The watermark must stay where it was.</li>
<li><b>A corrected scan.</b> If one parcel comes in two versions, the newer one must win, even if the older one arrives last. Here the code isn't ready yet: it takes what comes last.</li></ul>`]]},
faq:[
["Is it a problem for privacy that ELT keeps all raw data?", `<p>It can be, and that is one reason why ETL is still used. Names, card numbers or health data are removed or masked on the way, so that they never reach the warehouse. If you do load raw personal data, limit who can see it, and give it an end date. When a person asks you to delete their data, you have to find it in the raw tables, too.</p>`],
["Overwrite a whole partition, or upsert by key?", `<p>Overwrite when a run produces a complete piece, such as all orders of one day. It's simple, and a row that has disappeared at the source disappears here, too. Upsert when single rows change here and there, such as the status of an order. You send only the rows that have changed. But it needs a real key, and it doesn't notice deleted rows by itself.</p>`],
["Is this the same watermark as in stream processing?", `<p>Not quite. Here it is a bookmark: "I have read up to this time." In stream processing it is an estimate: "I don't expect anything older than this any more." With that, the system can close a time window and give out the result. Both have the same enemy, data that comes late.</p>`],
["Batch or streaming: how do I decide?", `<p>Ask what somebody will do with the number in the next few minutes. If the answer is "nothing", a run every hour or every night is enough. Batch is usually cheaper, easier to test, and easy to repeat after a mistake. A fraud check or a warning about a machine can't wait: that is work for streaming. Many companies have both.</p>`],
["dbt, Airflow, Fivetran: who does what?", `<p>Fivetran and Airbyte do the E and the L: they copy data from many sources into the warehouse. dbt does the T: it runs your SQL inside the warehouse, in the right order, and it can test the results. It doesn't fetch data from the sources. Airflow and Dagster are the timetable. They start each step when the one before it has finished, and they can retry what has failed.</p>`]],
myth:[
["A good pipeline touches every row exactly once", `After a crash, it is often unclear whether the last rows got through. So good pipelines are allowed to send them twice, and they make sure that the second time changes nothing. The result looks as if each row had come once.`],
["Retries make every pipeline reliable", `They help when the cause goes away by itself, such as a short network problem. A renamed column fails at the tenth try just as at the first, and the alarm only comes later. Give up after a few tries, and call somebody.`],
["If the job runs every hour, the data is at most one hour old", `Add the time that the job needs. One run takes what is there at 10:00, and is done at 10:20. The next one is done at 11:20. So at 11:19, even the newest row is at least 79 minutes old. Data that arrives late comes on top.`],
["With ELT, nobody has to think about the data first", `The thinking only moves to a later step. If nobody writes down where a raw table comes from, what a column means and who looks after it, you get a store full of boxes without labels.`]]});
// ==== data.quality ====
MORE({id:"data.quality",
wk:{t:"320 orders: a quiet Sunday or a broken Monday?",
h:`<p>Every night, an online shop copies the orders of the day into the data warehouse. On Sunday that was 320 rows, and on Monday it was 320 again. Both times, the job reported "success". Is there a problem? This is how many rows came in the four weeks before:</p>
<table><tr><th>day</th><th>rows in the last four weeks</th></tr>
<tr><td>Mon</td><td>1010 990 1040 1000</td></tr>
<tr><td>Tue</td><td>980 1020 1000 990</td></tr>
<tr><td>Wed</td><td>1030 1000 970 1010</td></tr>
<tr><td>Thu</td><td>990 1010 1020 980</td></tr>
<tr><td>Fri</td><td>1050 1030 1060 1040</td></tr>
<tr><td>Sat</td><td>640 610 660 630</td></tr>
<tr><td>Sun</td><td>300 330 290 310</td></tr></table>`,
steps:[
["1. The obvious way: one fixed line", `<p>"Ring if there are fewer than 500 rows." That catches the Monday. But it also rings this Sunday, last Sunday and every Sunday to come. After a few weeks nobody reads the message any more. And then it is about a Monday, and nobody reads that one either.</p>
<p>So move the line down to 250? Now it is quiet on Sundays, and on the broken Monday too.</p>`],
["2. Let the data draw the line", `<p>The standard deviation says how far the numbers usually lie from their average. A common rule is: ring when a day is more than 3 standard deviations away. Over the 28 days, the average is 857 and the standard deviation is about 260. So the lower line is at 857 − 3 × 260 = 77 rows.</p>
<p>Monday's 320 rows are far above that, and nothing rings. The rule is good for numbers that are much the same every day. Here the weekends make the spread so large that nearly everything counts as normal.</p>`],
["3. What to carry along", `<p>Compare a Monday with Mondays. For each weekday, carry the last four numbers along, and take their <b>median</b> as the usual value. Why not the average? If one of the four Mondays was a holiday, the median hardly moves.</p>
<p>Then divide the new number by the usual one. Ring if this <b>share</b> is under 50% or over 200%.</p>`],
["4. Trace it", `<table class="trace"><tr><th>day</th><th>rows</th><th>usual</th><th>share</th><th>result</th></tr>
<tr><td>Fri</td><td>1070</td><td>1045</td><td>102%</td><td>ok</td></tr>
<tr><td>Sat</td><td>620</td><td>635</td><td>98%</td><td>ok</td></tr>
<tr><td>Sun</td><td>320</td><td>305</td><td>105%</td><td>ok</td></tr>
<tr><td>Mon</td><td>320</td><td>1005</td><td>32%</td><td>alarm</td></tr></table>
<p>The same 320 rows are normal for a Sunday, but they are only a third of a Monday. Now somebody looks, and finds the reason: the orders come in three files, and only one of them was there when the job began.</p>`],
["5. The code", `<pre><code class="py">from statistics import median

def check(past, day, rows):
    last = past.get(day, [])[-4:]
    if len(last) &lt; 4:
        return "unknown"            # too few numbers to judge
    share = rows / median(last)
    return "ok" if 0.5 &lt;= share &lt;= 2 else "alarm"

past = {"Mon": [1010, 990, 1040, 1000],
        "Sun": [300, 330, 290, 310]}

check(past, "Sun", 320), check(past, "Mon", 320)  # -&gt; ('ok', 'alarm')</code></pre>`],
["6. What happens when it rings?", `<p>The check runs <b>before</b> the new rows are published. So the dashboard keeps showing the days up to Sunday, with a note that Monday is late. That is better than a Monday on which two thirds of the sales seem to be lost.</p>
<p>The message goes to the person who looks after the table, and it says what this person needs early in the morning: which table, which day, "320 rows, usually about 1,005". When all three files are there, the job runs again.</p>`],
["7. Cost, and the cases to test", `<p>The check only counts the rows of the new day, so it is cheap.</p>
<ul><li><b>No rows at all.</b> The share is 0%, and it must ring.</li>
<li><b>A holiday.</b> If a Monday is a holiday and few people order, it rings too, although nothing is broken. Give the check a list of the holidays.</li>
<li><b>A day that is usually empty.</b> If a shop takes no orders on Sundays, the usual value is 0, and the division fails. Decide what the answer should be.</li>
<li><b>A table that is new.</b> With fewer than four numbers the answer is "unknown". It must not be "ok".</li>
<li><b>A broken day in the memory.</b> Don't add this Monday's 320 to the past Mondays. Otherwise the check learns that broken is normal.</li>
<li><b>A slow loss.</b> If a little more goes missing every week, the usual value sinks with it, and nothing rings. For that, compare the count with the source.</li></ul>`]]},
faq:[
["What's the difference between a data test and a unit test?", `<p>A unit test checks your code before the release, with a few invented rows. A data test checks the real rows, every time new ones arrive. Your code can be right and the data still wrong, because somebody else has changed something. And the data can look fine today while the code has a mistake that shows only in a leap year. So you need both.</p>`],
["What do I do with the rows in the quarantine?", `<p>Somebody has to look at them. Otherwise quarantine is only a slower way of throwing data away. Count the rows by reason, every day: 500 rows with one reason are usually one mistake. Get it repaired where it was made, and run these rows through the pipeline again. Agree on a day after which old rows are deleted.</p>`],
["Can a table have too many tests?", `<p>Yes. If tests ring and nobody has to do anything, people learn to ignore them, and then they miss the alarm that counts. Ask for each test: who does what when it fails? If there is no answer, make it a warning in a weekly list, or delete it. Five tests that people trust are better than fifty that they don't.</p>`],
["Why should another team agree to a data contract?", `<p>At first it is only work for them. But they learn who uses their data, and they hear before a release that a change would break something, not afterwards from an angry finance team. It helps to keep it small: only the tables that matter, only the columns that somebody reads, and a check that runs by itself in their build.</p>`]],
myth:[
["Every empty cell is a mistake", `It depends on the row. An order that hasn't been sent yet has no sending date, and that is right. So test the rule behind it: if the status is "sent", there must be a date. A plain "not null" would ring for every new order.`],
["<code>SELECT DISTINCT</code> repairs doubled rows", `It removes only rows that are equal in every column you ask for. Two versions of one order both stay. Two real sales that look the same become one. And if a join has made the duplicates, DISTINCT hides the wrong join. Find the step where they arise.`],
["If the totals match, the data is right", `A missing order and a doubled one can cancel out. Compare more than one number: the rows, the different keys, and the totals for each day and each shop. Then a mistake has fewer places to hide.`],
["The goal is data without any mistakes", `The goal is data that is good enough for what people do with it. For a trend, 1% of missing clicks hardly matters. On an invoice, one wrong row is too much. So set the limits for each use, together with the people who use the data.`]]});
// ==== data.warehouse ====
MORE({id:"data.warehouse",
wk:{t:"The report says 124, and that was never true",
h:`<p>Three shops sell ice cream. In the data lake, each shop has one file with yesterday's sales in euros: north 40, south 30, west 50. A report adds up all the files in the folder: 120.</p>
<p>Now somebody notices that 10% tax is missing. So a program, the job, writes the files again: north 44, south 33, west 55. While it works, people open the report. Which numbers do they see?</p>`,
steps:[
["1. The obvious way: replace one file after the other", `<p>The job overwrites the first file, then the second, then the third. The report knows nothing about that. It reads whatever is in the folder:</p>
<table class="trace"><tr><th>time</th><th>north</th><th>south</th><th>west</th><th>report</th></tr>
<tr><td>1:00</td><td>40</td><td>30</td><td>50</td><td>120</td></tr>
<tr><td>1:01</td><td>44</td><td>30</td><td>50</td><td>124</td></tr>
<tr><td>1:02</td><td>44</td><td>33</td><td>50</td><td>127</td></tr>
<tr><td>1:03</td><td>44</td><td>33</td><td>55</td><td>132</td></tr></table>
<p>120 is the total without tax, and 132 is the total with tax. But <b>124 and 127 mix the two, and they were never true</b>. Nobody gets an error, because the report did find a number. And if the job breaks down at 1:01, the 124 stays.</p>`],
["2. A second try: new files next to the old ones", `<p>Maybe overwriting is the mistake. So the job gives its files new names: <code>north-2</code>, <code>south-2</code>, <code>west-2</code>. When all three are there, it deletes the old ones.</p>
<p>That is worse. The report adds up everything in the folder. If somebody opens it just before the old files are deleted, it counts both sets: 120 + 132 = <b>252</b>.</p>
<p>So overwriting wasn't the real problem. The real problem is that the report asks the folder, and <b>a folder can't say which files belong together</b>.</p>`],
["3. What to carry along: a list of the files that count", `<p>Then write it down. A small extra file, the list, names the files that count. And there are three rules:</p>
<ul><li>No file is ever changed. A change writes new files with new names.</li>
<li>The report looks for the newest list first, and reads only the files on it.</li>
<li>The job writes its own list at the very end. That is one single step: the new list is there, or it isn't.</li></ul>`],
["4. Trace it", `<table class="trace"><tr><th>time</th><th>the job</th><th>files</th><th>list</th><th>report</th></tr>
<tr><td>1:00</td><td>starts</td><td>3</td><td>1</td><td>120</td></tr>
<tr><td>1:01</td><td>north-2</td><td>4</td><td>1</td><td>120</td></tr>
<tr><td>1:02</td><td>south-2</td><td>5</td><td>1</td><td>120</td></tr>
<tr><td>1:03</td><td>west-2</td><td>6</td><td>1</td><td>120</td></tr>
<tr><td>1:04</td><td>new list</td><td>6</td><td>2</td><td>132</td></tr></table>
<p>At 1:03 there are six files in the folder, old and new, and still nothing is counted twice. The report can give only two answers: the one before and the one after. If the job breaks down at 1:02, no list names its two new files, so nobody reads them. The report stays at 120, and somebody can clean up later.</p>`],
["5. The code", `<pre><code class="py">files = {"north-1": 40, "south-1": 30, "west-1": 50}
lists = [["north-1", "south-1", "west-1"]]

def report(number=-1):               # -1 means the newest list
    return sum(files[name] for name in lists[number])

def replace_all(new):
    for name, amount in new.items():
        files[name] = amount         # a new file, nothing overwritten
        seen.append(report())        # somebody opens the report
    lists.append(list(new))          # the one step that counts
    seen.append(report())

seen = [report()]                    # what people read
replace_all({"north-2": 44, "south-2": 33, "west-2": 55})
seen, report(0)  # -&gt; ([120, 120, 120, 120, 132], 120)</code></pre>
<p>Look at the last number. <code>report(0)</code> reads list 1, because Python counts from 0. That list is still there, and so are its files. So you can ask: "what did the report say before the change?" This is called <b>time travel</b>. It needs no extra code, because nothing old was overwritten.</p>`],
["6. Two jobs at the same time", `<p>Job A and job B both start from list 1. A is ready first and writes list 2. Now B wants to write list 2 as well, but there already is one. So B has to look at what A did:</p>
<ul><li>B used none of the files that A replaced: then B puts its change on top of A's list and writes list 3.</li>
<li>B used at least one of them: then B's numbers may be out of date, and it has to work them out again.</li></ul>
<p>Neither job had to wait while the other one was working. But without this check, B's list would replace A's list, and A's change would be gone without a sign.</p>`],
["7. The real names, the cost, and what to test", `<p>In Iceberg, each list belongs to a <b>snapshot</b>: the table as it was at one moment. Delta Lake keeps a log: each version says which files were added and which were taken out, and the list follows from that. Both are <b>open table formats</b>, and a data lake that uses one is a <b>lakehouse</b>. The list can say more, for example the first and the last date in each file. Then a query can leave out files without opening them.</p>
<p>The cost: even if one number changes, its whole file is usually written again, and there is a new list. (A file that stays as it is isn't copied. The new list names it again.) So collect small changes, and don't write each one alone. The old files need space until a clean-up removes them. After that, you can't travel back to them.</p>
<p>Test a job that breaks down just before the last step. Test a report that starts before the switch and ends after it: it must keep its first list. And test a shop that closes: the new list leaves its file out.</p>`]]},
faq:[
["Can't an index on the production database fix the slow report?", `<p>An index helps when you want a few rows out of many, for example all orders of one customer. A report over two years wants millions of rows. Then it's quicker to read the whole table than to jump back and forth with an index. An index that holds all the columns of the report can help. But the next report needs another one, and each index makes it a bit slower to save a new order.</p>`],
["Can the warehouse be the database of my app as well?", `<p>Usually not. An app asks for small things, often many times a second, and each answer should be there within milliseconds. A warehouse is built for a few big questions at a time. For each one it makes a plan and shares out the work among its machines, and changing a single row is slow. If your app needs results from the warehouse, such as "products you may like", copy them into a normal database. This is called reverse ETL.</p>`],
["What does clustering do that partitioning doesn't?", `<p>Partitioning cuts the table into separate parts, for example one for each day. Clustering cuts nothing. It sorts the rows, so that equal values lie close together, and the engine notes the smallest and the largest value of each block. Both let a query skip what it doesn't need. But a column with a million customers would make a million tiny parts. Sorted by customer, it's still one table, only in a useful order.</p>`],
["How do you delete one person from files that never change?", `<p>You write new files without that person, and a new list. Many engines can do it in two steps: first a small note, "row 17 of this file no longer counts", and later a clean-up that writes the file again. But the old files still hold the data until the old versions are removed. So if you have promised to delete it within a month, this clean-up must run in time as well.</p>`],
["When does a company need a warehouse at all?", `<p>There is no fixed size. Look for signs: reports slow down the app, data from several systems has to be put together, or somebody asks how things were a year ago and the app's database has forgotten. Before that, a second copy of the app's database that is only read (a read replica) is often enough. So is DuckDB, a small column store that runs even on a laptop.</p>`]],
myth:[
["LIMIT 10 makes a query on a huge table cheap", `It makes the answer short. The reading is another matter. If you pay BigQuery for the data that it reads, a table without clustering costs the same with <code>LIMIT 10</code> as without it. Name the few columns you need, and filter by the partition column. For a quick look at some rows, BigQuery has a free preview.`],
["Iceberg is a database", `It's a set of rules for files: how the data, the lists and the changes are written down. By itself it stores nothing and works nothing out. You also need a place for the files, a catalog that knows the newest list, and an engine such as Spark or Trino that answers the questions.`],
["The copy in the warehouse is also our backup", `It's often hours old, it has been changed on the way, and some things are left out on purpose, such as passwords. And if the app deletes something by mistake, the next load may delete the copy too. You couldn't start the shop again from it. Keep real backups as well.`],
["When nobody asks anything, a cloud warehouse costs nothing", `The stored data still costs money. And where you start the computing part yourself, you pay for as long as it runs, even if it only waits. So let it switch itself off after a few quiet minutes.`]]});
