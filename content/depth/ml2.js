// ==== ml.gd ====
MORE({id:"ml.gd",
wk:{t:"How much battery does one hour of film cost?",
h:`<p>Your phone wants to say how long the battery will last while you watch films. It has noted four evenings:</p>
<table class="trace"><tr><th>hours of film</th><th>battery used</th></tr><tr><td>1</td><td>12%</td></tr><tr><td>2</td><td>18%</td></tr><tr><td>3</td><td>28%</td></tr><tr><td>4</td><td>42%</td></tr></table>
<p>Find the number w for which w · hours comes as close as possible to the battery used.</p>`,
steps:[
["1. The slow way: try every number", `<p>Take w = 0, then 0.1, then 0.2 and so on up to 20. Work out each time how wrong it is, and keep the best. That's about 200 tries, and for one number it's fine.</p>
<p>With two numbers, it's already 200 · 200 = 40,000 tries. With ten numbers, the count has 24 digits, and a neural network has millions of numbers. So you need something that tells you which way to go.</p>`],
["2. How wrong is it, and which way is better?", `<p>For each evening, the <b>miss</b> is w · hours minus the battery really used. The <b>loss</b> is the average of the squared misses. With w = 0, the misses are −12, −18, −28 and −42, and the loss is 754.</p>
<p>Now make w a little larger. The guess for an evening grows by that little bit times its hours, so the long evenings react most. And when a miss grows by a little, its square grows by about 2 · miss times as much: from 10² to 10.1² it's 2.01, about 20 times 0.1. So each evening pulls with 2 · miss · hours, and the <b>slope</b> of the loss is the average of these four pulls. With w = 0, that is −150. Negative means: the loss falls when w grows.</p>`],
["3. What to carry along", `<p>Only w. Forget all the numbers that you have tried before. In each round, work out the slope at the place where you are, and take a step against it: <code>w = w - lr * slope</code>. Here, the learning rate lr is 0.04.</p>`],
["4. Trace it: all four evenings in each step", `<table class="trace"><tr><th>step</th><th>w</th><th>loss</th><th>slope</th><th>new w</th></tr>
<tr><td>1</td><td>0</td><td>754</td><td>−150</td><td>6</td></tr><tr><td>2</td><td>6</td><td>124</td><td>−60</td><td>8.4</td></tr>
<tr><td>3</td><td>8.4</td><td>23.2</td><td>−24</td><td>9.36</td></tr><tr><td>4</td><td>9.36</td><td>7.07</td><td>−9.6</td><td>9.74</td></tr></table>
<p>w comes closer and closer to 10: an hour of film costs about <b>10%</b> of the battery. The loss doesn't fall to 0, only to 4. No single number fits all four evenings, and that's normal with real data.</p>`],
["5. Trace it again: one evening in each step", `<p>Now each row is one evening, and "film" stands for its hours.</p>
<table class="trace"><tr><th>film</th><th>guess</th><th>miss</th><th>slope</th><th>new w</th></tr>
<tr><td>1</td><td>0</td><td>−12</td><td>−24</td><td>0.96</td></tr><tr><td>2</td><td>1.92</td><td>−16.1</td><td>−64.3</td><td>3.53</td></tr>
<tr><td>3</td><td>10.6</td><td>−17.4</td><td>−104</td><td>7.71</td></tr><tr><td>4</td><td>30.8</td><td>−11.2</td><td>−89.3</td><td>11.3</td></tr></table>
<p>After one look at each evening (one epoch), w has made four steps and stands at 11.3. Before, the same four evenings made only one step, to 6. So you get more steps for the same reading. That is <b>stochastic</b> gradient descent.</p>
<p>The price: it doesn't come to rest. Each evening pulls towards its own best number, and those are 12, 9, 9.33 and 10.5. A mini-batch is the middle way: a few rows in each step. And a learning rate that falls later on calms it down.</p>`],
["6. The code", `<pre><code class="py">def slope(w, rows):
    pulls = [2 * (w * hours - used) * hours for hours, used in rows]
    return sum(pulls) / len(rows)

def descend(rows, size, lr=0.04, epochs=1):
    w = 0
    for _ in range(epochs):
        for i in range(0, len(rows), size):
            w = w - lr * slope(w, rows[i:i + size])
    return round(w, 2)

evenings = [(1, 12), (2, 18), (3, 28), (4, 42)]
[descend(evenings, n) for n in (4, 2, 1)]  # -&gt; [6.0, 10.08, 11.28]</code></pre>
<p>One epoch each: with all four rows in a step, with two, and with one. With two rows, w ends very close to 10, but that's partly luck: in another order, the same four evenings give 8.26.</p>`],
["7. Cost, and the cases to test", `<p>A step costs as much as the rows it looks at. With a million rows, one full step reads all of them. With batches of 100, the same reading gives 10,000 steps.</p>
<ul><li><b>lr = 0.14 instead of 0.04.</b> Then w goes to 21, −2.1, 23.31 and so on. Each step lands farther from 10 than the one before.</li>
<li><b>Minutes instead of hours.</b> At the start, the slope is 60 times as large, and the right w is 60 times as small. With lr = 0.04, w jumps to 360 and then to −776,880. So scale the columns before you choose a learning rate.</li>
<li><b>An evening with 0 hours.</b> Its slope is 0, whatever w is. So this model can't learn anything from it.</li>
<li><b>Sorted rows, one in each step.</b> Then the longest evening has the last word in every epoch. So shuffle the rows each time.</li></ul>`]]},
faq:[
["Epoch, batch, step: which is which?", `<p>A step is one update of the weights. A batch is the group of rows that one step looks at. An epoch is one pass through all the rows. With 1,000 rows and batches of 50, an epoch has 20 steps. So "trained for 10 epochs" means 200 updates, and each row was used ten times.</p>`],
["Who works out the slope?", `<p>It isn't found by trying. A loss is built from simple steps such as plus, times and squares, and for each of these it's known how the result changes when the input changes a little. For a network with many layers, backpropagation puts these pieces together, and a library does that for you. Gradient descent only uses the result.</p>`],
["Does it always find the best solution?", `<p>That depends on the shape of the loss. For linear and logistic regression, there's only one valley. So with a suitable learning rate, you get as close to the lowest loss as you like. A neural network has many valleys, and nobody can promise you the deepest one. In practice that's rarely the problem: with large networks, different starts often end at a similar loss.</p>`],
["The loss goes up now and then. Is something broken?", `<p>With mini-batches, that's normal. Each step sees only a few rows, and some of them are harder than others. So look at the trend, for example the average over the last hundred steps. If that rises, or if the jumps grow from step to step, try a smaller learning rate first. If the training loss falls and only the validation loss rises, the steps aren't the problem: the model is overfitting.</p>`],
["When do I stop?", `<p>Don't wait for a loss of 0. In real data, the same input often comes with different answers, so some loss is left even for the best model. Watch the validation loss instead. When it hasn't fallen for a few epochs, stop, and take the weights from its best moment (early stopping). A fixed number of epochs is then only the upper limit.</p>`]],
myth:[
["The slope points towards the lowest place", `It only says where it's steepest right here. In a long, narrow valley, that is mostly towards the other wall and hardly along the valley, so the path zigzags. That's why it helps to scale the features, and why momentum helps.`],
["A tiny learning rate is always the safe choice", `It doesn't explode, but it may not arrive either: after 10,000 tiny steps, the loss can still be high. Then it looks as if the model were too simple. Start a bit below the rate at which the loss blows up, and lower it later.`],
["With Adam, I don't have to choose a learning rate", `Adam gives each weight its own step, but the learning rate still sets how long all of them are. If it's ten times too large, training with Adam can fail too. The default of your library is a place to start, not the answer.`],
["More rows in each step are always better, because the slope is more exact", `Each step then costs more, and the gain is small: for half the noise, you need four times as many rows. So many cheap steps often get further than a few exact ones. Very large batches pay off mainly when many chips can share the work.`]]});
// ==== ml.features ====
MORE({id:"ml.features",
wk:{t:"What did the baker know on Monday morning?",
h:`<p>Mia has a stamp card at a bakery. It shows the days on which she came: <code>[2, 3, 5, 9, 12, 22, 24]</code>. Every Monday morning the baker asks: will she come this week? If not, she gets a voucher. The Mondays are the days 8, 15, 22 and 29, and day 29 is today. Turn the card into rows of numbers from which a model can learn the answer.</p>`,
steps:[
["1. The obvious way: count her visits", `<p>Make one row for each Monday, and write into each row how many stamps the card has: 7. That is wrong in two ways.</p>
<ul><li><b>It's the same number in every row.</b> So it can't explain why she comes in one week and stays away in another.</li>
<li><b>It looks into the future.</b> On the morning of day 8, the card had 3 stamps. Two of the other four come from that very week, days 9 and 12. So part of the answer is hidden in the number.</li></ul>
<p>With many customers, such a column looks great in training, because everybody who came in that week has at least one more stamp for it. On a real Monday morning, that stamp doesn't exist yet.</p>`],
["2. Draw a line at Monday morning", `<p>What happened before the line may go into the numbers. What happens after it is the answer, and nothing else.</p>
<p>And which numbers? The days themselves don't help: day 5 never comes again, so there is nothing to learn from it for later. But "three days ago" comes again and again. So measure from the line. <b>How many visits in the last 7 days? How many days since the last visit?</b></p>`],
["3. What to carry along", `<p>The slow way goes through the whole card again for each Monday. But the visits and the Mondays are both in order of time. So let two counters walk along the card, and never back: <code>seen</code> counts the visits before this Monday, and <code>old</code> counts those that are more than 7 days back.</p>
<p>Then <code>seen - old</code> is the number of visits in the last 7 days, and <code>visits[seen - 1]</code> is the last visit.</p>`],
["4. Trace it", `<p>Each row is one Monday morning. <b>week</b> counts the visits in the last 7 days, <b>ago</b> counts the days since the last visit.</p>
<table class="trace"><tr><th>day</th><th>seen − old</th><th>week</th><th>ago</th><th>came?</th></tr>
<tr><td>8</td><td>3 − 0</td><td>3</td><td>3</td><td>yes</td></tr><tr><td>15</td><td>5 − 3</td><td>2</td><td>3</td><td>no</td></tr>
<tr><td>22</td><td>5 − 5</td><td>0</td><td>10</td><td>yes</td></tr><tr><td>29</td><td>7 − 5</td><td>2</td><td>5</td><td>?</td></tr></table>
<p>The model gets <b>week</b> and <b>ago</b>. It learns from the first three rows, because there the answer is known. The last row is today: its numbers are ready, and the answer is what you want to know.</p>
<p>Look at day 22. Mia did come on that day, but in the morning nobody knew it. So this visit counts for the answer and not for the numbers.</p>`],
["5. The code", `<pre><code class="py">def features(visits, mondays):
    rows, seen, old = [], 0, 0
    for day in mondays:
        while seen &lt; len(visits) and visits[seen] &lt; day:
            seen += 1
        while old &lt; seen and visits[old] &lt; day - 7:
            old += 1
        ago = day - visits[seen - 1] if seen else None
        rows.append((seen - old, ago))
    return rows

card = [2, 3, 5, 9, 12, 22, 24]
features(card, [8, 15, 22, 29])  # -&gt; [(3, 3), (2, 3), (0, 10), (2, 5)]</code></pre>`],
["6. One function for the past and for today", `<p>Use this function for the old Mondays and for today. Suppose somebody writes it again for the app, with <code>&lt;=</code> instead of <code>&lt;</code> in the first loop. Then a visit from this very morning counts too. No error appears. The model just gets numbers that mean something else than in training, and its guesses can get worse. That is training-serving skew.</p>`],
["7. Cost, and the cases to test", `<p>Both counters only move forward. So v visits and m Mondays cost O(v + m) and not O(v · m). Both lists must be sorted.</p>
<ul><li><b>A visit exactly 7 days ago</b> counts, and one 8 days ago doesn't.</li>
<li><b>A visit on the Monday itself</b> doesn't count yet. It belongs to the answer.</li>
<li><b>No visit yet.</b> Then there is no "days since", and the code gives <code>None</code>: a missing value. Decide what the model gets to see there, and don't leave it to chance.</li></ul>`]]},
faq:[
["Scale, standardise, normalise: is that all the same?", `<p>Scaling is the general word: you bring columns to a similar size. Standardising is one way: subtract the mean and divide by the standard deviation. Min-max is another: squeeze the values into 0 to 1. "Normalise" is used for both, so ask which one is meant. And <code>Normalizer</code> in scikit-learn does something else again: it changes rows, not columns, so that each row gets the length 1.</p>`],
["When do I take the logarithm, and what about zeros?", `<p>When a few values are far bigger than the rest, as with incomes or clicks. After the log, from 100 to 1,000 is as far as from 1,000 to 10,000, so a few giants no longer decide everything. The log of 0 doesn't exist. For counts, take log(1 + x) instead, in Python <code>math.log1p(x)</code>. If values can be below 0, cap the extremes or put the values into bins.</p>`],
["What if a city turns up that wasn't in the training data?", `<p>That will happen, so decide beforehand. With one-hot encoding, all its columns can stay 0 (in scikit-learn with <code>handle_unknown="ignore"</code>; by default it stops with an error). With target encoding, it gets the overall average. Often it's better to put rare cities into one group called "other" before training. Then a new city goes there too, and the model knows this group already. Count how often it happens: many new values are a sign that it's time to train again.</p>`],
["A neural network finds its own features. Why should I still do this?", `<p>For pictures, sound and text it's largely true: its layers learn what to look for. But no network can know what isn't in its input, for example that tomorrow is a holiday or that the last order was three days ago. In tables, a good ratio or count often helps more than another layer. And scaling and missing values are still your job.</p>`],
["Is it really so bad to scale before I split the data?", `<p>With a million rows, the mean hardly moves, and nobody would notice. With a few rows, it can matter. And with steps that look at the answers, such as target encoding or picking the "best" columns, it matters a lot: even columns of random numbers can then look useful. In a pipeline you don't have to think about which case you have: every step learns from the training rows only.</p>`]],
myth:[
["A column full of digits is a number", `A postcode, a phone number or a customer ID only looks like one. Ask: would the average of two values mean anything? If not, it's only a name. Treat it as a category, or turn it into something useful, such as the distance to the next shop. If nearly every row has a name of its own, leave it out.`],
["New data gets its own mean and standard deviation", `Then the same person would get different numbers, depending on who else is in the file. The model learned what a value of 1.0 means on the training data, so every later row is scaled with the mean and standard deviation from there. With a single new row it couldn't even work: its own standard deviation is 0, and you can't divide by that.`],
["Extra columns do no harm: the model ignores the useless ones", `With few rows, some useless column fits the answers by chance, and the model believes it. Each column also has to be calculated, checked and kept working for as long as the model is in use. Add a few at a time, and keep what improves the validation score.`],
["Outliers are mistakes, so delete them", `Some are, like an age of 999. Others are the most interesting rows you have: a very good customer, or a case of fraud. Find out first which kind it is. Then repair the mistake, cap the value or leave it alone.`]]});
// ==== ml.trees ====
MORE({id:"ml.trees",
wk:{t:"Which songs does Lea skip?",
h:`<p>A music app wants to guess which songs Lea will skip. So far, it has seen her with six songs:</p>
<table class="trace"><tr><th>tempo</th><th>length</th><th>Lea</th></tr><tr><td>80</td><td>3</td><td>skips it</td></tr><tr><td>90</td><td>4</td><td>skips it</td></tr><tr><td>110</td><td>3</td><td>plays it</td></tr><tr><td>120</td><td>4</td><td>plays it</td></tr><tr><td>130</td><td>6</td><td>skips it</td></tr><tr><td>140</td><td>5</td><td>plays it</td></tr></table>
<p>The tempo is in beats per minute, the length in minutes. Grow a decision tree from these six songs.</p>`,
steps:[
["1. The slow way: try every tree", `<p>A question compares one column with a limit, such as "Is the tempo 90 or less?" Six songs allow 8 such questions: 5 about the tempo and 3 about the length, one for each gap between two values. After the first question, each group needs its own next question, and so on. With a hundred songs, there are already more trees than any computer can try.</p>
<p>So a tree doesn't plan ahead. It takes the best question right now, splits the songs, and starts again in each group. That is what <i>greedy</i> means.</p>`],
["2. When is a question good?", `<p>When the two groups behind it are clean: in one, nearly all songs are skipped, in the other, nearly all are played. <b>Gini impurity</b> measures how mixed a group is: start with 1 and subtract the square of each share. For 3 played and 1 skipped, that is 1 − (3/4)² − (1/4)² = 0.375. A clean group has 0, and half and half has 0.5.</p>
<p>A question makes two groups, so take the average of their two numbers. A group with twice as many songs counts twice as much.</p>`],
["3. What to carry along", `<p>Counting all songs again for each limit would be slow. Put them in order of tempo instead, and move the limit up. Each time, just one song changes from the "no" group to the "yes" group. So four counts are enough: played and skipped in the one group, played and skipped in the other. For the length, do the same in order of length. Songs of the same length change sides together, so there's no limit between them.</p>`],
["4. Trace the first question", `<p>In the two groups, 0/2 means: 0 played, 2 skipped.</p>
<table class="trace"><tr><th>question</th><th>yes</th><th>no</th><th>Gini</th></tr>
<tr><td>tempo ≤ 80</td><td>0/1</td><td>3/2</td><td>0.40</td></tr><tr><td>tempo ≤ 90</td><td>0/2</td><td>3/1</td><td>0.25</td></tr>
<tr><td>tempo ≤ 110</td><td>1/2</td><td>2/1</td><td>0.44</td></tr><tr><td>tempo ≤ 120</td><td>2/2</td><td>1/1</td><td>0.50</td></tr>
<tr><td>tempo ≤ 130</td><td>2/3</td><td>1/0</td><td>0.40</td></tr><tr><td>length ≤ 3</td><td>1/1</td><td>2/2</td><td>0.50</td></tr>
<tr><td>length ≤ 4</td><td>2/2</td><td>1/1</td><td>0.50</td></tr><tr><td>length ≤ 5</td><td>3/2</td><td>0/1</td><td>0.40</td></tr></table>
<p>The lowest number wins: <b>tempo ≤ 90</b>, with 0.25. Both songs in its "yes" group were skipped, so there the tree is finished and says "skip".</p>`],
["5. The same again in the mixed group", `<p>Four songs are left: 3 played, 1 skipped.</p>
<table class="trace"><tr><th>question</th><th>yes</th><th>no</th><th>Gini</th></tr>
<tr><td>tempo ≤ 110</td><td>1/0</td><td>2/1</td><td>0.33</td></tr><tr><td>tempo ≤ 120</td><td>2/0</td><td>1/1</td><td>0.25</td></tr>
<tr><td>tempo ≤ 130</td><td>2/1</td><td>1/0</td><td>0.33</td></tr><tr><td>length ≤ 3</td><td>1/0</td><td>2/1</td><td>0.33</td></tr>
<tr><td>length ≤ 4</td><td>2/0</td><td>1/1</td><td>0.25</td></tr><tr><td>length ≤ 5</td><td>3/0</td><td>0/1</td><td>0.00</td></tr></table>
<p><b>length ≤ 5</b> leaves two clean groups, and the tree is ready. Lea skips slow songs, and of the faster ones she skips the long ones.</p>
<p>At the start, this question was a poor one, with 0.40. It became the best only after the slow songs were gone. That's why a tree looks at all questions again in each group.</p>`],
["6. The code", `<pre><code class="py">from collections import Counter

def gini(ends):
    n = sum(ends.values())
    return 1 - sum((k / n) ** 2 for k in ends.values())

def best_question(songs):
    found = []
    for col in ("tempo", "length"):
        songs = sorted(songs, key=lambda s: s[col])
        yes, no = Counter(), Counter(s["end"] for s in songs)
        for i, (s, after) in enumerate(zip(songs, songs[1:]), 1):
            yes[s["end"]] += 1
            no[s["end"]] -= 1
            if s[col] &lt; after[col]:
                mixed = i * gini(yes) + (len(songs) - i) * gini(no)
                found.append((mixed / len(songs), col, s[col]))
    return min(found, default=None)

def grow(songs):
    ends = Counter(s["end"] for s in songs)
    best = best_question(songs)
    if len(ends) == 1 or best is None:
        return ends.most_common(1)[0][0]
    _, col, limit = best
    yes = [s for s in songs if s[col] &lt;= limit]
    no = [s for s in songs if s[col] &gt; limit]
    return col, limit, grow(yes), grow(no)

rows = [(80, 3, "skip"), (90, 4, "skip"), (110, 3, "play"),
        (120, 4, "play"), (130, 6, "skip"), (140, 5, "play")]
songs = [dict(zip(("tempo", "length", "end"), r)) for r in rows]
grow(songs)  # -&gt; ('tempo', 90, 'skip', ('length', 5, 'play', 'skip'))</code></pre>
<p>Read the result like this: question, limit, then the answer for "yes" and the answer for "no".</p>`],
["7. Cost, and the cases to test", `<p>Sorting n songs by one column costs O(n log n), and moving the limit costs O(n). With d columns, each level of the tree costs O(d · n log n).</p>
<ul><li><b>Only skipped songs.</b> No question is needed: the tree is one word.</li>
<li><b>Two songs with the same tempo and length, one skipped, one played.</b> No question can tell them apart. So the tree has to stop there and answer with the majority. In a draw, this code takes the answer that it saw first.</li>
<li><b>A new song: tempo 95, length 3.</b> The data only says that the limit lies between 90 and 110. This code takes 90 and answers "play". scikit-learn takes the middle, 100, and answers "skip".</li>
<li><b>A question for one song.</b> The second question exists because of a single song, and perhaps Lea's phone just rang. That is how a deep tree overfits. So ask for several songs in each group, or let many trees vote.</li></ul>`]]},
faq:[
["Does a tree find the best order of questions?", `<p>Not always. It takes the best question right now and never goes back. Think of a staircase light with two switches, which is on when exactly one of them is up. Each switch alone tells you nothing about the light, so no first question looks good. Only both together give the answer. A tree that stops as soon as a question doesn't help would stop too early here.</p>`],
["Gini or entropy: which one should I take?", `<p>It hardly matters. Both are 0 for a clean group and largest for an even mix, and they usually choose the same or nearly the same question. Gini needs no logarithm, so it's a little quicker. In scikit-learn, it's the default for classification. The size of the leaves and the depth of the tree change far more, so look at those first.</p>`],
["How many trees does a forest need? Can there be too many?", `<p>Add trees until the out-of-bag error stays flat. Often a few hundred are enough. More trees don't make a forest overfit: their average only gets steadier. But each one costs memory, and time for every prediction. A forest can still learn noise, for another reason: its single trees are too deep for noisy data. Then larger leaves help, not fewer trees.</p>`],
["Can I explain what a random forest decided?", `<p>Not by reading it: behind each answer stand hundreds of trees. You can measure which columns count on the whole (permutation importance), or what pushed this one answer up or down (SHAP values). If somebody must be able to follow the rule by hand, as with the rejected loan, take a single small tree, and accept that it's usually right a little less often.</p>`],
["Trees ask yes/no questions. How can they predict a price?", `<p>Each leaf gives the average price of the training rows that ended up in it. And a question is good when the prices within each group lie close together, so the tree lowers the variance instead of Gini. That's why a tree draws stairs, not a slope: all flats in one leaf get the same price. A forest averages many such stairs, so its steps are finer.</p>`]],
myth:[
["The question at the top shows the cause", `It shows what separates the rows best, and that isn't the same. If two columns say nearly the same thing, such as income and rent, a few rows decide which of them comes first. The other may not appear at all, although it matters just as much.`],
["Each tree of a random forest gets its own few columns", `The columns are drawn again for every question, not once for each tree. So a strong column is missing from many questions, and others get their chance. But a tree can still use all the columns, in different places.`],
["With 100 trees, each tree learns from 1% of the rows", `Normally, each tree draws as many rows as there are, and puts each one back after drawing it. So some rows come twice or more, and about a third are missing. With only 1% of the rows, the single trees would usually be much weaker.`],
["A rule that I can read is a rule that I can trust", `You can read what the tree has learned, not whether it's true. A readable rule can rest on five strange cases, or repeat an old injustice in the data. Test it on new rows like any other model. The good thing: in a small tree you can see such a rule, and ask about it.`]]});
// ==== ml.knn ====
MORE({id:"ml.knn",
wk:{t:"How heavy will Toffee be when she's grown up?",
h:`<p>Toffee is a puppy, eight weeks old. She weighs 4,500 grams, and her paws are 5.0 cm wide. An animal shelter measured seven other puppies at the same age, and noted how many kilos each of them weighs today, as a grown dog:</p>
<table class="trace"><tr><th>dog</th><th>grams</th><th>paw</th><th>today</th></tr><tr><td>Kiwi</td><td>3500</td><td>4.6</td><td>24</td></tr><tr><td>Luna</td><td>4500</td><td>3.0</td><td>12</td></tr><tr><td>Balu</td><td>5500</td><td>5.0</td><td>30</td></tr><tr><td>Bella</td><td>2000</td><td>3.0</td><td>9</td></tr><tr><td>Oskar</td><td>4000</td><td>3.6</td><td>17</td></tr><tr><td>Nero</td><td>7000</td><td>5.0</td><td>42</td></tr><tr><td>Paco</td><td>5000</td><td>3.4</td><td>16</td></tr></table>
<p>Predict Toffee's weight as a grown dog from the three most similar puppies (k = 3).</p>`,
steps:[
["1. The obvious way: measure with the raw numbers", `<p>For each dog, take the difference to Toffee in both columns, square them and add them up. Luna: 0 grams and 2 cm, that makes 0 + 4 = 4. Balu: 1,000 grams and 0 cm, that makes 1,000,000.</p>
<p>So Luna, Oskar and Paco are the nearest, and the average of their weights is <b>15 kg</b>. But look at the paws. Toffee has the paws of the big dogs, and these three have small ones. The paws had no say: 2 cm of paw count as much as 2 grams of weight.</p>`],
["2. Give both columns the same say", `<p>Bring each column to the range from 0 to 1: 0 is the smallest of the seven dogs, 1 is the largest. The grams go from 2,000 to 7,000, so Toffee gets (4500 − 2000) / 5000 = 0.5. The paws go from 3.0 to 5.0, so she gets 1.</p>
<p>Now a difference of 1 means the same in both columns: from the smallest to the largest dog. Balu's 1,000 grams are only 0.2 now, and Luna's 2 cm are 1.</p>`],
["3. What to carry along", `<p>You could sort all dogs by distance. But you need only three of them. So walk through the list once and carry the <b>three nearest so far</b>. The farthest of the three is the bar: a dog that isn't nearer than that can be forgotten at once.</p>
<p>And you can leave out the square root. It would change the numbers, but not their order.</p>`],
["4. Trace it", `<p>The column "bar" shows what a dog has to beat when its turn comes.</p>
<table class="trace"><tr><th>dog</th><th>dist²</th><th>bar</th><th>three nearest</th></tr>
<tr><td>Kiwi</td><td>0.08</td><td>none</td><td>Kiwi</td></tr><tr><td>Luna</td><td>1.00</td><td>none</td><td>Kiwi Luna</td></tr>
<tr><td>Balu</td><td>0.04</td><td>none</td><td>Balu Kiwi Luna</td></tr><tr><td>Bella</td><td>1.25</td><td>1.00</td><td>Balu Kiwi Luna</td></tr>
<tr><td>Oskar</td><td>0.50</td><td>1.00</td><td>Balu Kiwi Oskar</td></tr><tr><td>Nero</td><td>0.25</td><td>0.50</td><td>Balu Kiwi Nero</td></tr>
<tr><td>Paco</td><td>0.65</td><td>0.25</td><td>Balu Kiwi Nero</td></tr></table>
<p>While there is a free place, everybody gets in. After that, the bar can only fall. The answer is the average of 30, 24 and 42: <b>32 kg</b>. That's more than twice as much as with the raw numbers.</p>`],
["5. The code", `<pre><code class="py">def scaler(rows):
    low = [min(col) for col in zip(*rows)]
    high = [max(col) for col in zip(*rows)]
    return lambda row: [(v - a) / (b - a)
                        for v, a, b in zip(row, low, high)]

def predict(dogs, new, k):
    scale = scaler([row for row, _ in dogs])
    new, best = scale(new), []
    for row, kilos in dogs:
        dist = sum((a - b) ** 2 for a, b in zip(scale(row), new))
        if len(best) &lt; k or dist &lt; best[-1][0]:
            best = sorted(best + [(dist, kilos)])[:k]
    return sum(kilos for _, kilos in best) / len(best)

dogs = [((3500, 4.6), 24), ((4500, 3.0), 12), ((5500, 5.0), 30),
        ((2000, 3.0), 9), ((4000, 3.6), 17), ((7000, 5.0), 42),
        ((5000, 3.4), 16)]
predict(dogs, (4500, 5.0), 3)  # -&gt; 32.0</code></pre>
<p>For a class instead of a number, such as "big" or "small", let the three vote.</p>`],
["6. Cost, and the cases to test", `<p>For n dogs and d columns, the distances cost O(n · d), again for every new puppy. Keeping the best k costs little while k is small. For a large k, keep them in a heap: O(log k) for each dog that gets in.</p>
<ul><li><b>Fewer than k dogs.</b> Then the average of all of them is the best you have.</li>
<li><b>All paws the same width.</b> Then b − a is 0 and the division fails. Such a column can't tell the dogs apart, so leave it out.</li>
<li><b>A dog from the list.</b> It finds itself, at distance 0. So measure how good the method is with dogs that aren't in the list.</li>
<li><b>A puppy of 12,000 grams.</b> You still get an answer, from three dogs that are all far away. Look at the distances too, not only at the result.</li></ul>`]]},
faq:[
["If k-NN doesn't train, why do I still need a test set?", `<p>Because you still make choices: k, the columns, the scaling, the distance. A row can't judge them while it is in the data, because it finds itself, at distance 0. With k = 1, that gives a perfect score even if the labels are pure chance, as long as no two rows are the same. So choose with rows that you hide from the model (validation), and keep others for the final score (test).</p>`],
["What does the sign ∝ mean, and where has the division gone?", `<p>∝ means "proportional to". Bayes' rule also divides by P(features). But this number is the same for every class, so it can't change which class wins, and you may leave it out. If you want a probability, divide each score by the sum of all scores. With 0.06 for spam and 0.02 for ham, spam gets 0.06 / 0.08 = 75%.</p>`],
["Euclidean distance or cosine: how do I choose?", `<p>Euclidean distance asks how far apart two points are. Take it when the amounts matter, as with grams and centimetres. Cosine only asks whether two vectors point the same way. Take it when the mix matters and not the amount: a short and a long text about the same topic should count as similar. If all vectors have length 1, both give the same order.</p>`],
["5 of my 100 parts are faulty, and k-NN always says \"fine\". Why?", `<p>The fine parts are everywhere, so even next to a faulty one, most neighbours are often fine. And from k = 11 on, the five can't win a vote at all. Take a smaller k, let near neighbours count more, or lower the bar: raise the alarm when 2 of 10 neighbours are faulty. And don't judge by accuracy: "always fine" gets 95%.</p>`],
["Naive Bayes counts words. What does it do with a number like 37.5?", `<p>Counting how often exactly 37.5 came up wouldn't help. So for each class, it learns the mean and the standard deviation of the column, and asks how usual 37.5 is there, using a bell curve. That is Gaussian naive Bayes. If the values don't look like a bell at all, put them into bins and count the bins, as with words.</p>`]],
myth:[
["The k nearest neighbours are near", `k-NN takes the k nearest rows, even if all of them are far away. It doesn't say "I don't know this kind". So look at the distances too. A vector search for an LLM has the same weak point: it normally returns its k pieces of text, whether they fit or not.`],
["With an odd k, there can't be a tie", `That's only true for two classes. With three classes and k = 3, each class can get one vote. Decide beforehand what happens then: for example, the nearest one wins, or near neighbours count more than far ones.`],
["Smoothing means adding exactly 1", `That's Laplace smoothing, but the 1 is a choice. Say there are 50,000 possible words, and a class has only 1,000 words of text. Then adding 1 to each gives nearly all the probability to words that never came up. A smaller number, such as 0.1 or 0.01, is often better (Lidstone smoothing). Choose it with validation data, like k.`]]});
// ==== ml.kmeans ====
MORE({id:"ml.kmeans",
wk:{t:"Three T-shirt sizes for nine children",
h:`<p>A sports club orders T-shirts for nine children. The list is sorted by height, in cm: <code>[116, 120, 121, 138, 141, 144, 160, 162, 170]</code>. The printer makes only three sizes. For which three heights should they be made, so that every child gets a shirt that fits quite well?</p>`,
steps:[
["1. The slow way: try every grouping", `<p>Put the children into three groups in every possible way, make a size for the average of each group, and keep the best. Nine children can be grouped in 3,025 ways, and a computer needs only a moment for that. For 20 children it's more than 580 million ways, and each further child makes the number about three times as large.</p>
<p>(With heights alone, you could keep the list sorted and only choose where to cut it. With a second number, such as the width of the shoulders, that no longer works.)</p>`],
["2. Two easy halves of a hard question", `<p>If you knew the three sizes, the groups would be easy: each child takes the nearest size. If you knew the groups, the sizes would be easy: take the average of each group. You know neither. So guess three sizes, and then improve one half after the other, again and again.</p>
<p>You need a number that says how good the sizes are. For each child, take the distance to its size, square it, and add everything up. That is the <b>inertia</b>, and lower is better. The average is the right size for a group because no other number makes this sum smaller.</p>`],
["3. Trace it: start with the first three children", `<p>The column "children" says how many take each size.</p>
<table class="trace"><tr><th>round</th><th>sizes</th><th>children</th><th>inertia</th></tr>
<tr><td>1</td><td>116 120 121</td><td>1 1 7</td><td>6821</td></tr>
<tr><td>2</td><td>116 120 148</td><td>1 2 6</td><td>990</td></tr>
<tr><td>3</td><td>116 120.5 152.5</td><td>1 2 6</td><td>868</td></tr></table>
<p>In round 1, seven children are nearest to size 121. Their average is 148, so that is the third size in round 2. Now the child of 121 cm changes to size 120, and two of the sizes move once more. In round 3, nobody changes. k-means is finished.</p>
<p>But look at the result: two sizes for the three smallest children, and one for all the others, from 138 to 170 cm.</p>`],
["4. Why doesn't it get out again?", `<p>Each size only sees its own children. Size 120.5 would have to jump to the tall ones, but it isn't the nearest size for any of them, so nothing pulls it there. Every step lowers the inertia or leaves it as it is. So k-means walks down into a valley and stays there, even if there is a much deeper one next to it. That is a <b>local optimum</b>.</p>`],
["5. Start far apart", `<p>The first three in a sorted list are neighbours, and that was the mistake. So take the first child (116), then the one farthest from it (170), then the one farthest from both of these: 144 is 26 cm from the nearer one.</p>
<table class="trace"><tr><th>round</th><th>sizes</th><th>children</th><th>inertia</th></tr>
<tr><td>1</td><td>116 144 170</td><td>3 3 3</td><td>250</td></tr>
<tr><td>2</td><td>119 141 164</td><td>3 3 3</td><td>88</td></tr></table>
<p>The inertia is 88 instead of 868: order shirts for <b>119, 141 and 164 cm</b>.</p>
<p>k-means++ has the same idea, but it draws lots: a far child only has a better chance. So one very tall child isn't always chosen.</p>`],
["6. The code", `<pre><code class="py">def kmeans(kids, sizes):
    while True:
        groups = [[] for _ in sizes]
        for h in kids:
            gaps = [abs(h - s) for s in sizes]
            groups[gaps.index(min(gaps))].append(h)
        new = [sum(g) / len(g) if g else s
               for g, s in zip(groups, sizes)]
        if new == sizes:
            break
        sizes = new
    pairs = [(h, s) for g, s in zip(groups, sizes) for h in g]
    return sum((h - s) ** 2 for h, s in pairs), sizes

def spread(kids, k):
    sizes = [kids[0]]
    while len(sizes) &lt; k:
        far = max(kids, key=lambda h: min(abs(h - s) for s in sizes))
        sizes.append(far)
    return sorted(sizes)

kids = [116, 120, 121, 138, 141, 144, 160, 162, 170]
starts = [kids[:3], spread(kids, 3)]
min(kmeans(kids, s) for s in starts)  # -&gt; (88.0, [119.0, 141.0, 164.0])</code></pre>
<p>The last line runs k-means from both starts and keeps the lower inertia. Libraries can do the same with many random starts.</p>`],
["7. Cost, and the cases to test", `<p>Each round compares every child with every size: O(n · k), times the number of columns. How many rounds it needs depends on the data, but usually it's far fewer than there are points.</p>
<ul><li><b>A size without children.</b> There is no average of nothing. This code leaves the size where it is. You can also move it to a child that is far from its own size.</li>
<li><b>One child of 210 cm.</b> With the far-apart start, this child gets a size of its own, and the nine others have to share two. Look at such values before you start.</li>
<li><b>More sizes than different heights.</b> Then some sizes stay empty, or two are the same.</li>
<li><b>Two columns.</b> Measure the distance in both, and scale them first.</li></ul>`]]},
faq:[
["What does k-means have to do with k-NN?", `<p>Only the letter k and the distances. k-NN needs labels: it asks the k nearest examples and predicts something for a new point. Its k is the number of neighbours. k-means has no labels: it sorts the points themselves into groups, and its k is the number of groups. A quick test: if you know the right answers for old cases, it's a job for a method like k-NN.</p>`],
["A new customer comes tomorrow. Do I have to start again?", `<p>No. Keep the centres, scale the new customer with the same numbers as before, and take the nearest centre. Run k-means again from time to time, because customers change. But then the numbers of the groups can be swapped: group 2 of today may be group 4 next month. Compare the centres before you send group 2 its usual email.</p>`],
["Can I use k-means for colours, cities or yes/no answers?", `<p>Not as they are: there is no average of "red" and "blue". You can turn them into columns of 0 and 1, but then a centre is 30% red and 70% blue, and the distances say little. There is a relative for categories, k-modes: its centre has the most frequent value in each column. For texts and pictures, make embeddings first and cluster those.</p>`],
["Why does the centre move to the mean and not to the median?", `<p>k-means adds up squared distances, and the mean is the place where that sum is smallest. The price: a point far away pulls the centre a long way. If you add up plain distances in each column instead, the median is best, and one strange point hardly moves it (k-medians). k-medoids goes further: its centre is always a real data point.</p>`],
["How many starts do I need?", `<p>Start several times, for example ten, and keep the lowest inertia. If the best result comes back again and again, that's enough. With a large k, you need more. And check what your library does: since version 1.4, <code>KMeans</code> in scikit-learn starts only once unless you say otherwise. With <code>n_init=10</code> it starts ten times.</p>`]],
myth:[
["k-means makes groups with about the same number of points", `No rule asks for that. Each point goes to the nearest centre, so one group can have 5 points and another 5,000. What suits k-means is groups that are about equally wide, because the border between two groups lies halfway between their centres. If you need equal teams, you need a method with that rule built in.`],
["The elbow shows you the right k", `Often the curve just bends gently, and two people see two different elbows. Then compare the silhouette scores, and ask what the groups are for. If the shop can only write three different emails, six groups are no use, however good the curve looks.`],
["Points that fit nowhere are left out", `k-means puts every point into a group, even the strangest one. A point far away pulls a centre towards it, or takes a whole centre for itself. Look for such points before you start, or use DBSCAN, which can mark them as noise.`],
["With an inertia of 5,000, the groups must be bad", `The number alone says nothing. It's in the units of your data, squared: measure in millimetres instead of centimetres, and it is 100 times as large for the same groups. It also grows with the number of points. So compare it only for the same data on the same scale.`]]});
// ==== ml.backprop ====
MORE({id:"ml.backprop",
wk:{t:"8 pancakes guessed, 5 eaten: which weights have to change?",
h:`<p>A tiny network guesses how many pancakes Kim will eat. It sees x1 = 2 hours since lunch and x2 = 1 hour of sport. Its six weights, w1 to w6, are 1, 2, −1, 1, 2 and 3.</p>
<table class="trace"><tr><th>value</th><th>how</th><th>result</th></tr><tr><td>z1</td><td>w1 · x1 + w2 · x2</td><td>4</td></tr><tr><td>z2</td><td>w3 · x1 + w4 · x2</td><td>−1</td></tr><tr><td>h1</td><td>relu(z1)</td><td>4</td></tr><tr><td>h2</td><td>relu(z2)</td><td>0</td></tr><tr><td>guess</td><td>w5 · h1 + w6 · h2</td><td>8</td></tr></table>
<p>relu turns negative numbers into 0. Kim eats 5 pancakes, so the loss is (8 − 5)² = 9. For each weight, find out how the loss changes when the weight grows a little.</p>`,
steps:[
["1. The slow way: nudge one weight at a time", `<p>Make w1 a little larger, 1.01 instead of 1, and run the whole network again. The loss goes from 9 to 9.2416. So it grows about 24 times as much as w1. This number is the <b>gradient</b> of w1.</p>
<p>Then put w1 back, nudge w2, run again, and so on. That's one extra run for each weight. With six weights, that's nothing. With a million weights, it's a million runs before you can take one step.</p>`],
["2. Start at the end instead", `<p>w1 and w2 both act on the loss only through h1. If you nudge them one by one, you find out twice how strongly h1 acts on the loss.</p>
<p>So turn it round. First find out what the guess does to the loss, then what h1 does. After that, w1 and w2 need just one more multiplication each.</p>`],
["3. What to carry along", `<p>On the way forward, keep every value. On the way back, carry one number: how much the loss grows for each 1 that the value here grows. At the loss itself, that's 1. Then multiply at every place:</p>
<ul><li><b>The square:</b> back to the guess, times 2 · (guess − real).</li>
<li><b>w5 · h1:</b> back to w5, times h1. Back to h1, times w5. Each one gets the other as its factor.</li>
<li><b>Plus:</b> the number passes as it is.</li>
<li><b>relu:</b> times 1 if its input was above 0. Otherwise times 0: this way is shut.</li></ul>`],
["4. Trace it: from the loss back to the weights", `<table class="trace"><tr><th>value</th><th>carried</th><th>times</th><th>gradient</th></tr>
<tr><td>guess</td><td>1</td><td>2 · 3</td><td>6</td></tr><tr><td>w5</td><td>6</td><td>h1 = 4</td><td>24</td></tr><tr><td>w6</td><td>6</td><td>h2 = 0</td><td>0</td></tr>
<tr><td>h1</td><td>6</td><td>w5 = 2</td><td>12</td></tr><tr><td>h2</td><td>6</td><td>w6 = 3</td><td>18</td></tr>
<tr><td>z1</td><td>12</td><td>open: 1</td><td>12</td></tr><tr><td>z2</td><td>18</td><td>shut: 0</td><td>0</td></tr>
<tr><td>w1</td><td>12</td><td>x1 = 2</td><td>24</td></tr><tr><td>w2</td><td>12</td><td>x2 = 1</td><td>12</td></tr>
<tr><td>w3</td><td>0</td><td>x1 = 2</td><td>0</td></tr><tr><td>w4</td><td>0</td><td>x2 = 1</td><td>0</td></tr></table>
<p>w1 and w5 push the loss up most, w2 half as much. The other three change nothing this time, because the second relu is shut.</p>
<p>Look at w1 and w2: both start from the same 12, and it was worked out only once. In a large network, thousands of weights share such a number.</p>`],
["5. Use it: one small step", `<p>Now gradient descent takes over. With a learning rate of 0.01, each weight moves against its gradient: w1 from 1 to 0.76, w2 from 2 to 1.88 and w5 from 2 to 1.76. The other three stay.</p>
<p>The new guess is 5.98, and the loss falls from 9 to 0.97. One run forward and one way back were enough for all six weights.</p>`],
["6. The code", `<pre><code class="py">def gradients(w, x, real):
    w1, w2, w3, w4, w5, w6 = w
    x1, x2 = x
    z1 = w1 * x1 + w2 * x2             # forward: keep every value
    z2 = w3 * x1 + w4 * x2
    h1, h2 = max(0, z1), max(0, z2)
    guess = w5 * h1 + w6 * h2

    d = 2 * (guess - real)             # back: start at the loss
    d1 = d * w5 if z1 &gt; 0 else 0
    d2 = d * w6 if z2 &gt; 0 else 0
    return [d1 * x1, d1 * x2, d2 * x1, d2 * x2, d * h1, d * h2]

gradients([1, 2, -1, 1, 2, 3], [2, 1], 5)  # -&gt; [24, 12, 0, 0, 24, 0]</code></pre>
<p>d, d1 and d2 are the numbers that you carry: at the guess, at z1 and at z2.</p>`],
["7. Cost, and the cases to test", `<p>For each multiplication on the way forward, the way back needs at most two: one for the weight's own gradient, and one to pass the number on. So it costs about as much as one or two runs forward, however many weights there are. The price is memory: the values from the way forward have to be kept until the way back has used them.</p>
<ul><li><b>Compare with the slow way.</b> Now it's a good test: a nudge of 0.01 must change the loss by about 0.01 times the gradient.</li>
<li><b>The guess is right</b> (real = 8). All six gradients are 0.</li>
<li><b>The guess is too low</b> (real = 11). The same sizes with the other sign: −24, −12 and −24.</li>
<li><b>Both relus are shut,</b> for example with w1 = −1 and w2 = −2. The guess is 0, that's 5 too low, and still all six gradients are 0. The network learns nothing from this row.</li>
<li><b>A weight changes too early.</b> If you update w5 before you go back to h1, h1 gets 10.56 instead of 12. So first go all the way back, then change the weights.</li></ul>`]]},
faq:[
["Is backpropagation the same as gradient descent?", `<p>No, they share the work. Backpropagation finds the gradients: what does a tiny change of each weight do to the loss? Gradient descent uses them and moves each weight one step. Other optimisers, such as Adam, take the same gradients and only step in another way. In PyTorch you see both parts: <code>loss.backward()</code> finds the gradients, <code>optimizer.step()</code> uses them.</p>`],
["A batch has 100 rows. Are there 100 ways back?", `<p>No, one. The loss of a batch is usually the average over its rows, so its gradient is the average of the rows' gradients. The library sends all the rows through the network together, as one table, forward and back. That also helps where a relu is shut: a weight that gets 0 from one row can still get a push from the others.</p>`],
["Do the inputs get a gradient too?", `<p>You can work it out. x2 goes into z1 and into z2, so you add what comes back from both: 12 · 2 + 0 · 1 = 24. That's what a bit more sport would do to the loss. Training doesn't need this number, because the data stays as it is. But it gives you a hint which pixels of a picture mattered, and attackers use it to find tiny changes that fool a network. If the inputs are learned themselves, like the word vectors of a language model, training needs their gradients as well.</p>`],
["Can a gradient get through an if, or through rounding?", `<p>Through an <code>if</code>, yes: it goes back along the branch that was taken. relu is such an if. Rounding is a staircase: a tiny change of the input usually changes nothing. So the gradient is 0 there, and the weights before it get no push. That's why a network works with smooth numbers during training, such as chances, and picks its final answer only when it's used.</p>`],
["I only want predictions. What can I switch off?", `<p>The way back, and with it the memory for all the values in between. In PyTorch, put the run inside a <code>with torch.no_grad():</code> block. Don't mix that up with <code>model.eval()</code>. That one tells layers such as dropout to behave as they should for predictions, but the library still keeps everything for a way back. To test or use a model, you usually want both.</p>`]],
myth:[
["The gradient shows how important a weight is", `It shows what a tiny change does right now, for these rows. In the example, w3 gets 0 because its relu is shut for Kim's numbers. With other numbers it can matter. And at the lowest point of the loss, every gradient is 0, while the weights do all the work.`],
["The gradient says how far the weight has to move", `It says which way, and how steep it is right here. The learning rate decides how far you go. If each weight in the example moved by its whole gradient, both relus would be shut, and the loss would be 25 instead of 9.`],
["With ReLU, gradients can't vanish any more", `An open ReLU passes the gradient on as it is, and that helps. But in each layer the gradient is also multiplied by the weights, and small weights shrink it too. A shut ReLU passes nothing. So deep networks also need good starting weights, normalisation and residual connections.`],
["The loss falls, so my backward pass is right", `A wrong gradient often still points roughly downhill. Then the loss falls too, perhaps more slowly or not as far, and no error message tells you. So compare your gradients with small nudges before you trust them.`]]});
// ==== ml.cnn ====
MORE({id:"ml.cnn",
wk:{t:"Dot or dash? Two small layers read Morse code",
h:`<p>In Morse code, a dot is one beat of sound and a dash is three. Between them is one beat of silence. Here is a recording, with 1 for sound and 0 for silence:</p>
<p><code>0 1 0 1 1 1 0</code></p>
<p>Where is the dot, and where is the dash? Find a way that also works for long recordings with many letters.</p>`,
steps:[
["1. The obvious way: one filter as long as the letter", `<p>This recording is the letter A: short, long. So build a filter that looks just like it, with the weight 1 where A has sound and −1 where it's silent. Slide it over a recording, and a high number says: here it looks like an A.</p>
<p>But there are 26 letters. You need 26 long filters, and each one has to learn again what a dot is. With photos it's worse: a filter as large as a cat, say 100 × 100 pixels, has 10,000 weights.</p>`],
["2. Begin with the smallest parts", `<p>All letters are made of dots and dashes, and each of these starts and ends. So take three small filters. Each of them sees only 2 beats:</p>
<ul><li><b>start</b> has the weights −1 and 1: silence, then sound.</li>
<li><b>end</b> has the weights 1 and −1: sound, then silence.</li>
<li><b>on</b> has the weights 1 and 1 and a bias of −1: one beat of sound alone isn't enough, it takes two.</li></ul>
<p>relu turns everything below 0 into 0. We choose these weights by hand here. In a real network, training finds them.</p>`],
["3. What to carry along", `<p>Not the sound any more. Only three new rows, one from each filter: where does a sound start, where does it end, and where does it stay on? Such a row is called a <b>feature map</b>.</p>
<p>The second layer looks only at these rows. A <b>dot</b> is a start, and at the next place an end. A <b>dash</b> is a start, and at the next place the sound is still on.</p>`],
["4. Trace it: from beats to dots and dashes", `<table class="trace"><tr><th>place</th><th>beats</th><th>start</th><th>end</th><th>on</th></tr>
<tr><td>0</td><td>0 1</td><td>1</td><td>0</td><td>0</td></tr><tr><td>1</td><td>1 0</td><td>0</td><td>1</td><td>0</td></tr>
<tr><td>2</td><td>0 1</td><td>1</td><td>0</td><td>0</td></tr><tr><td>3</td><td>1 1</td><td>0</td><td>0</td><td>1</td></tr>
<tr><td>4</td><td>1 1</td><td>0</td><td>0</td><td>1</td></tr><tr><td>5</td><td>1 0</td><td>0</td><td>1</td><td>0</td></tr></table>
<p>At each place here, exactly one filter says 1. So the second layer doesn't read beats, it reads words:</p>
<table class="trace"><tr><th>place</th><th>here</th><th>next</th><th>dot</th><th>dash</th></tr>
<tr><td>0</td><td>start</td><td>end</td><td>1</td><td>0</td></tr><tr><td>1</td><td>end</td><td>start</td><td>0</td><td>0</td></tr>
<tr><td>2</td><td>start</td><td>on</td><td>0</td><td>1</td></tr><tr><td>3</td><td>on</td><td>on</td><td>0</td><td>0</td></tr>
<tr><td>4</td><td>on</td><td>end</td><td>0</td><td>0</td></tr></table>
<p>A dot at place 0, a dash at place 2: short, long. That's the A.</p>`],
["5. One more layer, and a wider view", `<p>A third layer can look for whole letters in the rows for dot and dash. For A, that's a dot, two places later a dash, and nothing else close by. All 26 filters use the same two rows, so the network learns only once what a dot is.</p>
<p>Each layer also sees further than the one before. A value in the first layer comes from 2 beats. A value in the second comes from 3, although its filter is only 2 wide. This is the <b>receptive field</b>. In photos it goes the same way: from edges to parts, and from parts to whole things.</p>`],
["6. The code", `<pre><code class="py">def conv(maps, weights, bias):         # one filter, at all places
    width = len(weights[0])
    row = []
    for i in range(len(maps[0]) - width + 1):
        total = bias
        for m, w in zip(maps, weights):
            total += sum(m[i + j] * w[j] for j in range(width))
        row.append(max(0, total))      # relu
    return row

sound = [0, 1, 0, 1, 1, 1, 0]
first = [conv([sound], [[-1, 1]], 0),             # start
         conv([sound], [[1, -1]], 0),             # end
         conv([sound], [[1, 1]], -1)]             # on
dot = conv(first, [[1, 0], [0, 1], [0, 0]], -1)
dash = conv(first, [[1, 0], [0, 0], [0, 1]], -1)
(dot, dash)  # -&gt; ([1, 0, 0, 0, 0], [0, 0, 1, 0, 0])</code></pre>
<p>The filters for dot and dash have three rows of weights, one for each feature map. It's the same with photos: a filter is as deep as the number of maps that come in.</p>`],
["7. Cost, and the cases to test", `<p>In the first layer, each of the 3 filters has 2 weights and a bias: 9 numbers to learn. In the second, each of the 2 filters has 3 · 2 weights and a bias: 14 numbers. That's 23 in all, for a recording of a second or of an hour. Only the work grows with the length, because each filter is used once at every place.</p>
<ul><li><b>Ten beats of silence in front.</b> The same dot and dash are found, ten places later.</li>
<li><b>The recording begins at once with a dash:</b> 1 1 1 0. Without the silence before it, there's no start, so no dash is found. Put a 0 at both ends first. That's <b>padding</b>.</li>
<li><b>Somebody sends at half the speed,</b> so each beat comes twice. Now the network finds two dashes, and that's the letter M. A CNN copes with a shift, but another size is something new for it.</li>
<li><b>Only silence.</b> Every row is 0 everywhere.</li></ul>`]]},
faq:[
["Who tells the filters what to look for?", `<p>Nobody. At the start, their weights are random. Then the network trains on photos with the right answer, and backpropagation says for each weight which way to go. A filter lies at many places, so the gradients from all of them are added up. In the first layer, filters for edges and colours usually come out by themselves, because they help with almost every photo.</p>`],
["Why are most filters only 3 × 3?", `<p>Because small ones can be stacked. Two layers of 3 × 3 see 5 × 5 pixels, three layers see 7 × 7. And they need fewer weights than one filter of 7 × 7. With one map going in and one coming out, that's 3 · 9 = 27 instead of 49. There's also a relu after each layer, so three layers can express more than one. Wider filters exist too, often in the first layer.</p>`],
["Do all my photos need the same size?", `<p>The filters don't mind: on a larger photo, they lie at more places. But a fully connected layer at the end expects a fixed number of inputs. So many networks first take the average of each map (global average pooling): one number per map, whatever the size. In practice you still scale your photos. All photos of a batch need the same size, and a cat much larger or smaller than those in training is something new for the network.</p>`],
["Is it the same convolution as in maths?", `<p>Almost. In maths, the filter is turned round before it slides. Libraries such as PyTorch leave that out, and the exact name for what they do is cross-correlation. For a network it makes no difference: it learns its weights, so it just learns them the other way round. It matters only when you copy a filter from a book or from another library.</p>`],
["Are CNNs only good for photos?", `<p>No. They fit wherever neighbours belong together and the same pattern can turn up at any place: sound, as in the example, heartbeats, weather maps, also text. They don't fit a table of customers. Its columns could stand in any order, so it means nothing that age is next to income.</p>`]],
myth:[
["A CNN recognises a cat in any place, size and direction", `Only the place is built in, and only roughly. For a filter that knows upright ears, an ear lying on its side or one of twice the size looks like something else. The network has to learn that from examples. That's why you turn, crop and zoom the training photos.`],
["Few weights mean little work", `The weights are few, but they are used at every place. A layer of 3 × 3 filters from 64 to 64 maps has only 36,928 numbers. If the maps are 224 × 224, it multiplies about 1.85 billion times for one photo.`],
["The maps get smaller and smaller, so later layers see less", `They see more. One number in a small map comes from a large piece of the photo. What gets lost is the exact place. In return, there are more maps: with a photo of 224 × 224, a ResNet-18 goes from 64 maps of 112 × 112 to 512 maps of 7 × 7.`],
["If it finds the cat, it knows what a cat is", `It knows which patterns came with the word cat in training. If nearly all those cats lie on a sofa, it may have learned the sofa as well. Then an empty sofa can pass as a cat, and a cat on a beach can be missed. So test with photos from other places.`]]});
// ==== ml.rnn ====
MORE({id:"ml.rnn",
wk:{t:"Is the bracket still open? One memory fades, one holds",
h:`<p>A network that writes text has to close every bracket it opens. So after each word it must know: <b>is a bracket still open?</b> Take this text, in eight pieces: <code>( see the map below ) turn left</code>. The right answer is yes for the first five pieces, and no from the <code>)</code> on.</p>
<p>With an <code>if</code>, this is easy to program. But a network isn't given any rules. It has to find its numbers by training. What does it need, so that it can hold on to such a fact?</p>`,
steps:[
["1. The obvious way: look at the last three words", `<p>A normal network has a fixed number of inputs, say three words. When it sees <code>the map below</code>, the bracket is already out of sight, and the network can only guess. Give it ten inputs? Then somebody writes a bracket with eleven words in it.</p>
<p>And there is a second problem. Each place has its own weights. What the network has learned about a bracket in place 1 doesn't help it when the bracket stands in place 2.</p>`],
["2. Carry one number along", `<p>So read one word after the other, and carry a memory <code>h</code> along. Above 0 means "open". Each word comes in as a number x: 1 for <code>(</code>, −1 for <code>)</code>, and −0.2 for all other words. (A real network learns such numbers, many for each word, and they are hardly ever exactly 0.)</p>
<p>The new memory is made from the old memory and the word:</p>
<p><code>h = tanh(0.8·h + x)</code></p>
<p>The function tanh squeezes every number into the range from −1 to 1. The 0.8 is the same for every word, wherever the word stands. This is a recurrent network, as small as it can be.</p>`],
["3. Trace it: the bracket closes by itself", `<table class="trace"><tr><th>word</th><th>x</th><th>h</th><th>open?</th></tr>
<tr><td>(</td><td>1</td><td>0.76</td><td>yes</td></tr>
<tr><td>see</td><td>−0.2</td><td>0.39</td><td>yes</td></tr>
<tr><td>the</td><td>−0.2</td><td>0.11</td><td>yes</td></tr>
<tr><td>map</td><td>−0.2</td><td>−0.11</td><td>no</td></tr>
<tr><td>below</td><td>−0.2</td><td>−0.28</td><td>no</td></tr>
<tr><td>)</td><td>−1</td><td>−0.84</td><td>no</td></tr>
<tr><td>turn</td><td>−0.2</td><td>−0.70</td><td>no</td></tr>
<tr><td>left</td><td>−0.2</td><td>−0.64</td><td>no</td></tr></table>
<p>At <code>map</code> the memory says "closed", although nobody has closed anything. Two things happen at every word: a part of the old memory is lost, and the new word is written on top, whether it matters or not.</p>`],
["4. A gate: first ask whether to write", `<p>Put a <b>gate</b> in front of the memory. It's a small neuron that looks at the word and gives a number between 0 and 1. Call it <code>keep</code>:</p>
<p><code>h = keep·h + (1 − keep)·x</code></p>
<p>At a bracket, keep is almost 0: the old memory goes, the bracket comes in. At any other word, keep is almost 1, and hardly anything changes. (The gate uses the function sigmoid, which turns −5 into 0.007 and 5 into 0.993.)</p>
<table class="trace"><tr><th>word</th><th>keep</th><th>h</th><th>open?</th></tr>
<tr><td>(</td><td>0.007</td><td>0.99</td><td>yes</td></tr>
<tr><td>see</td><td>0.993</td><td>0.99</td><td>yes</td></tr>
<tr><td>the</td><td>0.993</td><td>0.98</td><td>yes</td></tr>
<tr><td>map</td><td>0.993</td><td>0.97</td><td>yes</td></tr>
<tr><td>below</td><td>0.993</td><td>0.96</td><td>yes</td></tr>
<tr><td>)</td><td>0.007</td><td>−0.99</td><td>no</td></tr>
<tr><td>turn</td><td>0.993</td><td>−0.98</td><td>no</td></tr>
<tr><td>left</td><td>0.993</td><td>−0.98</td><td>no</td></tr></table>
<p>Now all eight answers are right. A GRU has such a gate, for keeping and writing together. An LSTM has one gate for keeping (the forget gate), one for writing (the input gate) and one for showing (the output gate). In both, the gates look at the memory too, not only at the word.</p>`],
["5. The code", `<pre><code class="py">from math import exp, tanh

SIGNS = {"(": 1, ")": -1}

def read(words, gate):
    h, seen = 0, ""
    for word in words:
        x = SIGNS.get(word, -0.2)
        if gate:
            z = 5 - 10 * (word in SIGNS)  # -5 at a bracket
            keep = 1 / (1 + exp(-z))      # sigmoid: 0 to 1
            h = keep * h + (1 - keep) * x
        else:
            h = tanh(0.8 * h + x)
        seen += "o" if h &gt; 0 else "."    # o means open
    return seen

text = "( see the map below ) turn left".split()
read(text, False), read(text, True)  # -&gt; ('ooo.....', 'ooooo...')</code></pre>
<p>The numbers 0.8, 5 and 10 were set by hand here. In a real network they are weights, and training finds them.</p>`],
["6. The same factor decides what can be learned", `<p>Say the network is wrong at the end of a long bracket. Training sends this mistake back, word by word, to the place where the <code>(</code> came in. At each word it's multiplied by one factor: how strongly the new memory depends on the old one. In the plain network that is at most 0.8. In the other one it's keep, 0.993. This much arrives:</p>
<table class="trace"><tr><th>words back</th><th>plain, at most</th><th>gate</th></tr>
<tr><td>1</td><td>80%</td><td>99%</td></tr>
<tr><td>5</td><td>33%</td><td>97%</td></tr>
<tr><td>10</td><td>11%</td><td>94%</td></tr>
<tr><td>20</td><td>1.2%</td><td>87%</td></tr>
<tr><td>50</td><td>0.0014%</td><td>71%</td></tr></table>
<p>In the plain network, almost nothing is left after 20 words. So it hardly learns that the bracket was important. This is the <b>vanishing gradient</b>, and the gate helps against both problems at once: forgetting and not learning.</p>`],
["7. Cost, and the cases to test", `<p>Every word costs the same few calculations: O(n) for n words. The memory is one number, however long the text is. But word 8 has to wait for word 7. So a graphics card can't work on all words of a text at once, and training is slow.</p>
<ul><li><b>A very long bracket.</b> With 300 words inside, the network with the gate says "closed" too. Each word still changes the memory by a tiny bit. A gate is not a lock.</li>
<li><b>A bracket inside a bracket.</b> At the first <code>)</code> the memory says "closed", but one is still open. Yes or no isn't enough here: the memory would have to count.</li>
<li><b>No bracket at all.</b> Then the answer must be no at every word.</li></ul>`]]},
faq:[
["An LSTM has a hidden state and a cell state. Why two?", `<p>They have different jobs. The cell state is the store. Gates only take something away or add something, so a fact can lie there for a long time. The hidden state is what the LSTM shows right now, to the next step and to the layer above. The output gate decides what is shown. So a fact can wait in the store, unseen, until a later word needs it. A GRU has only one state, which is both at once.</p>`],
["Why not just use bigger weights, or ReLU?", `<p>Bigger weights can hold a fact. With <code>h = tanh(3·h + 4·x)</code>, the plain network in the example gets all eight answers right. But then h stays close to 1 or −1, where tanh is almost flat. While a bracket is open, only about a sixth of the gradient gets through each word, so training has a hard time finding such weights. ReLU isn't flat above 0, but it has no upper limit. A memory that grows by 10% with each word is 117 times as big after 50 words. The gate in the example avoids both: it multiplies the old memory by a number just below 1.</p>`],
["A chatbot also writes word by word. Is it an RNN?", `<p>Usually not. "Word by word" only says how the text is made: each new word is added to the text, and the network runs again. Transformers do that too. The difference is what they can look at. A Transformer sees every earlier word that fits into its window. An RNN sees only its memory, a summary of fixed size.</p>`],
["What is a bidirectional RNN, and when may I use one?", `<p>Two RNNs read the same text, one from the front and one from the back. For each word, their two memories are put together. So in "the bank of the river", the word "bank" already knows about the river. This only works if the whole text is there, for example when you look for names in an email. With live subtitles, the rest hasn't been said yet. And a network that has to guess the next word would see the answer.</p>`],
["My sentences have different lengths. How do I train on many at once?", `<p>Fill the short ones up with an empty token until all are equally long. That's called padding. A second list, the mask, says which places are real, so that the empty ones don't count in the loss. Take the memory after the last real word, not after the filling. And put sentences of similar length together. Otherwise one long sentence makes all the others in its group longer.</p>`]],
myth:[
["A forget gate of 1 means: forget everything", `It's the other way round. The old memory is multiplied by the gate, so 1 keeps all of it and 0 wipes it out. "Keep gate" would be a better name. And there is one value for each number in the memory, so an LSTM can wipe one and keep the next.`],
["Vanishing gradient means that the network forgets what it has read", `The two are related, but not the same. The memory fades while the network reads. The gradient fades while it learns: a mistake at the end no longer reaches the first words. So the network never finds out that it should have kept them.`],
["Attention was invented for the Transformer", `It began as an add-on for RNNs. Around 2015, translation networks used it to look back at every word of the sentence, and not only at their last memory. The Transformer of 2017 kept the attention and left the RNN out.`],
["An LSTM no longer forgets", `It forgets more slowly. With a forget gate of 0.95, 60% of a value is left after 10 steps, and 8% after 50. And the memory has a fixed size. When it reads a whole book, most of the details have to go, whatever the gates do.`]]});
