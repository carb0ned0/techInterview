// ==== ml.linreg ====
MORE({id:"ml.linreg",
wk:{t:"How long until the pizza arrives?",
h:`<p>Five deliveries. The distances in km are <code>[1, 2, 3, 4, 5]</code>, and the minutes from the order to the door are <code>[14, 16, 20, 26, 29]</code>. Find the best line, <code>minutes = w · km + b</code>, and say what w and b mean.</p>`,
steps:[
["1. The obvious way: a ruler through two points", `<p>Lay a ruler on the first and the last point. From 1 km to 5 km the time grows from 14 to 29 minutes: 15 minutes for 4 km, or 3.75 minutes per km.</p>
<p>That is quick, but only two deliveries had a say, and the other three were ignored. If one of these two was unusual, for example because a road was closed, the whole line is wrong.</p>`],
["2. Say what <i>best</i> means", `<p>For each point, the <b>error</b> (also called residual) is the real value minus the value on the line. Square the errors and add them up. The line with the smallest sum is the best one.</p>
<p>The ruler line is 1.75 minutes too high at 2 km, 1.5 too high at 3 km and 0.75 too low at 4 km. Squared and added up, that makes 5.875. This is the number to beat.</p>`],
["3. What to carry along", `<p>The best line always goes through the middle of the cloud: the average distance (3 km) and the average time (21 minutes). So measure each point from this middle: <code>dx</code> to the side, <code>dy</code> up or down.</p>
<p>Now each point votes for a slope: <code>dy / dx</code>. A point far to the side shows the slope more clearly, so its vote counts more. How much more? Turn the line a little around the middle: at twice the distance it moves twice as far, and squared that counts four times. So the weight of a vote is <code>dx·dx</code>. Weight times vote is <code>dx·dx·dy/dx</code>, and that is just <code>dx·dy</code>.</p>
<p>So carry two sums along: all the <code>dx·dy</code>, and all the <code>dx·dx</code>. The first divided by the second is the slope. (A point with <code>dx = 0</code> can't vote, and its weight is 0 anyway.)</p>`],
["4. Trace it", `<table class="trace"><tr><th>km</th><th>time</th><th>dx</th><th>dy</th><th>dx·dy</th><th>dx·dx</th></tr>
<tr><td>1</td><td>14</td><td>−2</td><td>−7</td><td>14</td><td>4</td></tr><tr><td>2</td><td>16</td><td>−1</td><td>−5</td><td>5</td><td>1</td></tr>
<tr><td>3</td><td>20</td><td>0</td><td>−1</td><td>0</td><td>0</td></tr><tr><td>4</td><td>26</td><td>1</td><td>5</td><td>5</td><td>1</td></tr>
<tr><td>5</td><td>29</td><td>2</td><td>8</td><td>16</td><td>4</td></tr><tr><td>sum</td><td></td><td></td><td></td><td>40</td><td>10</td></tr></table>
<p><b>w = 40 / 10 = 4.</b> The line goes through the middle, (3, 21), so <b>b = 21 − 4 · 3 = 9.</b></p>`],
["5. Is it really better? And what does it say?", `<table class="trace"><tr><th>km</th><th>real</th><th>line</th><th>error</th><th>squared</th></tr>
<tr><td>1</td><td>14</td><td>13</td><td>1</td><td>1</td></tr><tr><td>2</td><td>16</td><td>17</td><td>−1</td><td>1</td></tr>
<tr><td>3</td><td>20</td><td>21</td><td>−1</td><td>1</td></tr><tr><td>4</td><td>26</td><td>25</td><td>1</td><td>1</td></tr>
<tr><td>5</td><td>29</td><td>29</td><td>0</td><td>0</td></tr></table>
<p>The squares add up to 4, and the ruler line had 5.875. No other line gets down to 4. Turn it a little around its middle, to a slope of 4.2 or 3.8, and the sum is 4.4.</p>
<p>Now read it: about 9 minutes pass before the rider leaves, and every km costs 4 minutes. For 2.5 km the line says 4 · 2.5 + 9 = 19 minutes.</p>
<p>b is the value at 0 km. Sometimes 0 makes no sense, as with a house of 0 m². Then b only sets the height of the line, and you shouldn't read more into it.</p>`],
["6. The code", `<pre><code class="py">def fit(xs, ys):
    n = len(xs)
    mx, my = sum(xs) / n, sum(ys) / n
    top = bottom = 0
    for x, y in zip(xs, ys):
        dx, dy = x - mx, y - my
        top += dx * dy
        bottom += dx * dx
    w = top / bottom
    return w, my - w * mx

fit([1, 2, 3, 4, 5], [14, 16, 20, 26, 29])  # -&gt; (4.0, 9.0)</code></pre>`],
["7. Cost, and the cases to test", `<p>One pass for the averages and one for the two sums: O(n) time, O(1) extra space.</p>
<ul><li><b>Points exactly on a line.</b> Every error must be 0. With decimals it may be a tiny number instead, because the computer rounds.</li>
<li><b>One strange point.</b> Type 59 instead of 29 for the last delivery: w jumps from 4 to 10, and b falls to −3. The rider would leave before you order. Squares give a far point that much power.</li>
<li><b>The same distance everywhere.</b> Then nobody can say what a km costs: <code>bottom</code> is 0 and the division fails. With decimals it can be worse. For three deliveries of 0.1 km, in 14, 16 and 20 minutes, the program doesn't stop. It says: about 85 minutes per km. Rounding has left a tiny number in <code>bottom</code>.</li></ul>`]]},
faq:[
["How can one more bedroom lower the price of a house?", `<p>Read the number with "while everything else stays the same". It compares two houses of the same size. The one with an extra bedroom has smaller rooms, and buyers may pay less for that. It doesn't say that building a bedroom loses money. And because size and bedrooms grow together, the number is shaky: with other houses in the data it can come out positive.</p>`],
["Why squares? Why not add up the plain misses?", `<p>Plain misses cancel out: one point 5 above the line and one point 5 below add up to 0, although the line misses both. Squares are never negative, and they lead to a short formula. They also make one big miss cost more than several small ones with the same total. That can hurt when a single point is strange. Then try absolute errors, which don't square the misses.</p>`],
["What do I look for in the residuals?", `<p>Draw the error of each point above its x. A cloud without any shape around 0 is good news: the line has caught what a line can catch. A bow, with errors above 0, then below, then above again, is a sign that the real relation is curved. A funnel that opens is a sign that the errors grow with x. For a bow, try x² as an extra feature. For a funnel, try to predict the logarithm of y. With few points, don't trust a shape: the five errors of the pizza example look like a bow too, and that can easily be chance.</p>`],
["When do I have to scale the features?", `<p>It depends on the method. With the formula and no penalty, scaling changes the coefficients but not the predictions. With gradient descent it saves many steps when one feature is in thousands and another below 1. With Ridge and Lasso, do it first: the penalty looks at the size of the coefficients, and that size depends on the units.</p>`],
["What if a feature isn't a number, like the city?", `<p>Make one column for each city, with 1 for "yes" and 0 for "no", and leave one city out. That city is the starting point, and each other coefficient says how much its city differs from it. Don't number the cities 1, 2, 3. The model would believe that city 3 has three times as much of something as city 1.</p>`]],
myth:[
["The biggest coefficient belongs to the most important feature", `Its size depends on the unit. Measure in metres and not in km, and the coefficient gets 1,000 times smaller, while every prediction stays the same. Put the features on one scale before you compare their coefficients.`],
["Linear regression can only draw straight lines", `"Linear" is about the coefficients, not about the shape. Give the model x² as an extra column, and w₁·x + w₂·x² + b draws a curve. It is still a weighted sum, so the same method finds the numbers.`],
["The data must follow a bell curve", `Finding the best line needs no bell curve at all. The bell curve is an assumption about the errors, not about the data. It matters when you calculate how sure you can be about a coefficient, above all with few points.`]]});
// ==== ml.intro ====
MORE({id:"ml.intro",
wk:{t:"How do you pick a sweet melon? Let the notes decide",
h:`<p>You can't taste a melon before you buy it. But everybody has a rule: knock on it, look for a yellow spot, look at the stem. Who is right?</p>
<p>At home you have cut open 12 melons. For each one you wrote down the three clues <b>before</b> the cut, and afterwards whether it was sweet. Here are the first 8. (They are invented, so don't shop by them.)</p>
<table class="trace"><tr><th>no.</th><th>sound</th><th>spot</th><th>stem</th><th>sweet?</th></tr>
<tr><td>1</td><td>hollow</td><td>yellow</td><td>dry</td><td>yes</td></tr><tr><td>2</td><td>hollow</td><td>white</td><td>green</td><td>no</td></tr>
<tr><td>3</td><td>dull</td><td>white</td><td>green</td><td>no</td></tr><tr><td>4</td><td>hollow</td><td>yellow</td><td>green</td><td>yes</td></tr>
<tr><td>5</td><td>dull</td><td>yellow</td><td>dry</td><td>yes</td></tr><tr><td>6</td><td>hollow</td><td>yellow</td><td>green</td><td>no</td></tr>
<tr><td>7</td><td>hollow</td><td>white</td><td>dry</td><td>no</td></tr><tr><td>8</td><td>dull</td><td>white</td><td>green</td><td>no</td></tr></table>`,
steps:[
["1. The obvious way: write the rule yourself", `<p>Your neighbour swears by knocking: "It sounds hollow? Then it's sweet." You type that into a program: <code>if sound == "hollow": buy()</code>.</p>
<p>Now compare it with the notes. It's wrong about melons 2, 5, 6 and 7. That's 4 of 8, no better than tossing a coin. The program did exactly what it was told. The trouble is that somebody had to know the rule first, and the next person at the market has another one.</p>`],
["2. Put four melons into a drawer", `<p>So let the notes decide. But before you study them, put the last 4 into a drawer and don't look. Why? You're going to choose the rule that fits your notes best. So it will look good on those notes, whatever it's worth. Only melons that had no say in the choice can show if it also works for the next one.</p>
<p>The first 8 are your <b>training data</b>. The 4 in the drawer are your <b>test data</b>. The three clues are called <b>features</b>, and the answer, sweet or not, is the <b>label</b>.</p>`],
["3. What to carry along: two counters", `<p>Take one clue, for example the sound, and go through the 8 melons. For "hollow" and for "dull", carry two numbers along: how many were sweet, and how many weren't. Then the rule writes itself: <b>say what was more common</b>. The smaller of the two numbers tells you how often that's wrong.</p>
<p>Do the same with the other clues, and keep the clue with the fewest mistakes. Nobody has to tell the program that yellow is a good sign. If the yellow ones had been bad, the counters would show it, and the rule would be the other way round.</p>`],
["4. Trace it", `<table class="trace"><tr><th>clue</th><th>sweet</th><th>not</th><th>rule</th><th>wrong</th></tr>
<tr><td>hollow</td><td>2</td><td>3</td><td>no</td><td>2</td></tr><tr><td>dull</td><td>1</td><td>2</td><td>no</td><td>1</td></tr>
<tr><td>yellow</td><td>3</td><td>1</td><td>yes</td><td>1</td></tr><tr><td>white</td><td>0</td><td>4</td><td>no</td><td>0</td></tr>
<tr><td>dry</td><td>2</td><td>1</td><td>yes</td><td>1</td></tr><tr><td>green</td><td>1</td><td>4</td><td>no</td><td>1</td></tr></table>
<p>The rule answers the question "is it sweet?". Add up the mistakes for each clue. Sound: 3. Spot: 1. Stem: 2. So the program keeps the spot: <b>yellow means sweet, white means not sweet.</b></p>
<p>Look at the sound again. Hollow or dull, the rule says "no" both times. So it doesn't use the clue at all. And why does the spot still make one mistake? Melons 4 and 6 have the same three clues, but only one of them was sweet. No rule made of these clues can be right about both.</p>`],
["5. Open the drawer", `<p>Now come the 4 melons that had no say. Next to the rule, write down the laziest guess there is: always "no", because 5 of the first 8 weren't sweet. This is your <b>baseline</b>. A rule that does no better hasn't shown that it learned anything.</p>
<table class="trace"><tr><th>no.</th><th>spot</th><th>rule</th><th>really</th><th>lazy</th></tr>
<tr><td>9</td><td>yellow</td><td>yes</td><td>yes</td><td>no</td></tr><tr><td>10</td><td>white</td><td>no</td><td>no</td><td>no</td></tr>
<tr><td>11</td><td>white</td><td>no</td><td>yes</td><td>no</td></tr><tr><td>12</td><td>white</td><td>no</td><td>no</td><td>no</td></tr></table>
<p>The rule is right about 3 of 4, the lazy guess about 2. So the notes seem to have taught the program something. How much? Four melons can't tell you: a single one changes the score by 25 points. A real test needs far more, often hundreds of examples or thousands.</p>`],
["6. The code", `<pre><code class="py"># hollow sound, yellow spot, dry stem, sweet: 1 is yes, 0 is no
melons = [(1, 1, 1, 1), (1, 0, 0, 0), (0, 0, 0, 0), (1, 1, 0, 1),
          (0, 1, 1, 1), (1, 1, 0, 0), (1, 0, 1, 0), (0, 0, 0, 0),
          (0, 1, 0, 1), (1, 0, 1, 0), (1, 0, 0, 1), (0, 0, 1, 0)]
train, test = melons[:8], melons[8:]

def learn(rows):
    best = None
    for clue in range(3):
        count = [[0, 0], [0, 0]]
        for row in rows:
            value, sweet = row[clue], row[3]
            count[value][sweet] += 1
        rule = [int(yes &gt; no) for no, yes in count]
        wrong = min(count[0]) + min(count[1])
        if best is None or wrong &lt; best[0]:
            best = wrong, clue, rule
    return best

wrong, clue, rule = learn(train)
lazy = int(sum(row[3] for row in train) &gt; len(train) / 2)
model_right = sum(rule[row[clue]] == row[3] for row in test)
lazy_right = sum(lazy == row[3] for row in test)

(model_right, lazy_right)  # -&gt; (3, 2)</code></pre>
<p>In <code>learn</code>, nothing says what the clues mean. Give it notes about something else with three yes-or-no clues, and it finds a rule for that.</p>`],
["7. Cost, and the cases to test", `<p>One pass through the notes for each clue: O(n · k) time for n melons and k clues. Each clue has only two values here, so four counters at a time are enough: O(1) extra space. Then ask what happens with these:</p>
<ul><li><b>A colour that isn't in the notes.</b> A new melon has a green spot. The rule only knows yellow and white, so decide what it says then, for example the lazy guess.</li>
<li><b>The number on the sticker.</b> Every melon has its own. "Number 7305 is sweet" makes no mistake in the notes, and it's no help with a new melon. That's learning by heart, and the drawer shows it.</li>
<li><b>The colour inside.</b> It would fit almost perfectly. But you only see it after the cut, when it's too late to choose. This is <b>data leakage</b>, and here the drawer doesn't warn you: the notes in it have that column too. So ask about each clue <b>when</b> you find it out.</li></ul>`]]},
faq:[
["What's the difference between AI, machine learning and deep learning?", `<p>They fit into each other like three boxes. AI is the biggest: programs that do something we would call clever, even if people wrote every rule, as in early chess programs. Machine learning is the part of AI that finds its rules in examples. Deep learning is the part of machine learning that uses neural networks with many layers. The language models behind today's chatbots are in the smallest box, so they are in all three.</p>`],
["Is the model the program, or what the program has learned?", `<p>What it has learned. The learning program can be the same for melons and for emails. What comes out at the end is the model: numbers or rules, for example "look at the spot, yellow means sweet". To use it, you need the model and a few lines that apply it. The examples can usually stay at home.</p>`],
["How big should the training, validation and test parts be?", `<p>60, 20 and 20 percent is a common start, and so is 80, 10 and 10. But look at the number of examples, not only at the share. With a million rows, 1% is 10,000, and that's often enough. With 200 rows, each part gets too small. Then take turns: every part is the validation part once, and you average the scores. That's cross-validation. If you look for something rare, count only that: with 10 frauds in the test set, each one you catch or miss moves the share of caught frauds by 10 points.</p>`],
["Isn't it a waste that the model never learns from the test set?", `<p>At the very end, it may. First measure, and write down the score. Then many teams train once more, in exactly the same way, on all the examples, and use that model. It has seen more, so it's usually at least as good. But nothing is left to measure it with, so the score you report is still the one from the first round.</p>`],
["Is a star rating from 1 to 5 a number or a category?", `<p>You can treat it as either, so ask what a near miss is worth. The right answer is 5 stars. Is 4 a much better guess than 1? Then predict a number: that's regression. A postcode is the opposite case. It looks like a number, but a postcode that is wrong by one isn't "almost right". So it's a category: that's classification.</p>`]],
myth:[
["A model keeps learning while people use it", `Usually it doesn't. The training ends, the model is fixed, and from then on it only gives answers. When the world changes, its answers get worse, until somebody trains it again with new examples.`],
["With enough data, a program can predict anything", `Only if the clues have something to do with the answer. A million tosses of a fair coin don't tell you the next one. More examples help you to tell a real pattern from chance. They can't create a pattern that isn't there.`],
["The more clues you give it, the better it gets", `Every useless clue is one more chance to fit by accident. Toss 300 coins for each of the 8 melons, and call every coin a clue. In about 9 of 10 cases, at least one of these worthless clues fits all 8 melons without a mistake: either heads is always sweet, or tails is.`],
["A model can't be unfair, because it only calculates", `It repeats what it finds in its examples. If people were treated unfairly in the past, the notes show that, and the model learns to go on the same way. Leaving out one column, such as age, is often not enough, because other columns can give it away.`]]});
// ==== ml.linalg ====
MORE({id:"ml.linalg",
wk:{t:"160 bikes at two stations: where do they end up?",
h:`<p>A town lends bikes at two places, the lake and the market. Where a bike stands in the evening depends on where it stood in the morning. These shares are invented:</p>
<table class="trace"><tr><th></th><th>from lake</th><th>from market</th></tr>
<tr><td>to lake</td><td>0.7</td><td>0.2</td></tr><tr><td>to market</td><td>0.3</td><td>0.8</td></tr></table>
<p>So of 10 bikes that start at the lake, 7 end the day there and 3 at the market. Today all 160 bikes are at the lake. How many bikes will each place have in the long run?</p>`,
steps:[
["1. The obvious way: follow every bike", `<p>Let chance decide for each bike: one from the lake is back there in the evening in 7 of 10 cases, one from the market ends up there in 2 of 10. That's 160 decisions a day. After a week you have made 1,120 of them, and you know one possible story. Do it again, and you get other numbers.</p>
<p>But nobody asked where bike 37 is. Two numbers are enough: how many bikes are at the lake, and how many at the market.</p>`],
["2. What to carry along: a list of two numbers", `<p>That list is a <b>vector</b>: <code>[160, 0]</code>. How many bikes are at the lake after one day? 7 in 10 of those from the lake, and 2 in 10 of those from the market: 0.7 · 160 + 0.2 · 0 = 112. You take one row of the table and the list, multiply them pair by pair, and add up. That's a <b>dot product</b>.</p>
<p>The second row gives the market: 0.3 · 160 + 0.8 · 0 = 48. Both rows together are <b>matrix times vector</b>. If a third station opens, the list gets a third number, and then every row needs a third share as its partner. That's why the sizes have to match.</p>`],
["3. Trace it", `<table class="trace"><tr><th>day</th><th>lake</th><th>market</th><th>change</th></tr>
<tr><td>0</td><td>160</td><td>0</td><td></td></tr><tr><td>1</td><td>112</td><td>48</td><td>−48</td></tr>
<tr><td>2</td><td>88</td><td>72</td><td>−24</td></tr><tr><td>3</td><td>76</td><td>84</td><td>−12</td></tr>
<tr><td>4</td><td>70</td><td>90</td><td>−6</td></tr><tr><td>5</td><td>67</td><td>93</td><td>−3</td></tr></table>
<p>The last column is the change at the lake. It's half as big every day. What is still to come is 1.5 + 0.75 + 0.375 and so on, and that adds up to 3. So the lake ends at <b>64 bikes</b>, and the market at <b>96</b>.</p>
<p>(Half a bike? These are averages. On a real day it's a few more or a few fewer, so leave some room.)</p>`],
["4. The list that stays the same", `<p>Take <code>[64, 96]</code> through the table: 0.7 · 64 + 0.2 · 96 = 64, and 0.3 · 64 + 0.8 · 96 = 96. The same list comes out. Every day 19.2 bikes leave the lake on average, and 19.2 arrive.</p>
<p>When all that a matrix does to a list is multiply it by one number, the list is an <b>eigenvector</b> (a list of zeros doesn't count). That number is the <b>eigenvalue</b>, here 1. With 320 bikes the list would be <code>[128, 192]</code>. The size doesn't matter, only the mix: 2 to 3.</p>`],
["5. Why every start ends there", `<p>There is a second list of this kind: <code>[1, −1]</code>. Read it as "one bike too many at the lake, one too few at the market". The rows give 0.7 − 0.2 = 0.5 and 0.3 − 0.8 = −0.5. That's 0.5 · [1, −1], so this eigenvalue is 0.5.</p>
<p>Now split today's list into these two: [160, 0] = [64, 96] + 96 · [1, −1]. The first part stays. The second part is halved every day, and after 10 days less than a tenth of a bike is left of it. Every other start with 160 bikes can be split in the same way. That's why they all end at [64, 96].</p>
<p>It also saves you the loop: after n days, 64 + 96 · 0.5ⁿ bikes are at the lake.</p>`],
["6. The code", `<pre><code class="py">def next_day(M, bikes):
    return [sum(share * n for share, n in zip(row, bikes))
            for row in M]

M = [[0.7, 0.2],  # to the lake
     [0.3, 0.8]]  # to the market
bikes = [160, 0]
for day in range(30):
    bikes = next_day(M, bikes)

[round(n, 3) for n in bikes]  # -&gt; [64.0, 96.0]</code></pre>`],
["7. Cost, and the cases to test", `<p>A day costs 4 multiplications, for 160 bikes and for 160,000. With k stations it's k² a day. Then test:</p>
<ul><li><b>Does each column add up to 1?</b> If not, bikes appear or vanish. With 0.7 and 0.4 in the first column, 160 bikes turn into 176 after one day.</li>
<li><b>A start at [64, 96].</b> Nothing may change, except for tiny rounding errors.</li>
<li><b>All bikes change places every day: [[0, 1], [1, 0]].</b> [160, 0] turns into [0, 160], then back into [160, 0], and it never comes to rest. Here the second eigenvalue is −1, so that part doesn't fade.</li></ul>
<p>You'll meet this again. Deep networks send a signal through many matrices in a row. A part that is halved each time is practically gone after 50 layers. A part that grows by half each time is then more than 600 million times as big. That's one reason why deep networks are hard to train.</p>`]]},
faq:[
["Why do books write W·x, and the code writes X @ W?", `<p>Both do the same sums. In books, one example is usually a column, so the matrix stands in front of it. In code, each example is a row of X, so that many fit into one call, and W stands behind. If you change from one to the other, swap the rows and columns of W (transpose it): for 3 inputs and 2 outputs it's 2 × 3 in the book and 3 × 2 in the code. PyTorch's <code>nn.Linear(3, 2)</code> stores it as in the book, as 2 × 3.</p>`],
["May I swap two matrices, or move the brackets?", `<p>Don't swap them. A·B and B·A usually differ, and often only one of them is possible. You may move the brackets: (A·B)·C and A·(B·C) give the same result, apart from rounding. But the price can be very different. Let A be 1000 × 2, B 2 × 1000 and C 1000 × 1. Starting with A·B takes 3 million multiplications in all, starting with B·C only 4,000.</p>`],
["What does it mean when a dot product is negative or zero?", `<p>Negative: on balance, what is high in one list is negative in the other, so they pull against each other. Zero: they have nothing in common, or what speaks for it and against it cancels out. Say you like sweet and dislike sour: [2, −1]. A drink with [1, 2] gets 2 − 2 = 0. As arrows, two lists with a dot product of 0 stand at a right angle.</p>`],
["Is a tensor more than a matrix?", `<p>In PyTorch and TensorFlow, a tensor is an array with any number of axes. One axis makes a vector, two make a matrix. A colour picture has three (height, width, colour), and a stack of pictures has four. Matrix multiplication then uses the last two axes and is repeated for the others. In physics the word means something stricter, but you don't need that here.</p>`],
["Why can I add b to X·W when their shapes differ?", `<p>That's broadcasting. X·W is (32 × 10) and b has 10 numbers, so b is added to each of the 32 rows. NumPy and PyTorch compare the sizes from the right: they fit if they are equal, or if one of them is 1 or missing. Be careful with a list of 32 numbers minus a (32 × 1) column. You get no error, but a (32 × 32) table, each with each. If you work out the model's error from that, it's wrong.</p>`]],
myth:[
["The length of a vector is how many numbers it has", `In Python, yes: <code>len([3, 4])</code> is 2. In maths, the length is the norm: √(3² + 4²) = 5. How many numbers there are is called the dimension. So "a vector of length 1" usually means that its norm is 1.`],
["A matrix is a table of data", `It can also be an instruction. In X·W, X is data, one row for each example. W says how to make new numbers out of the old ones, and each of its columns makes one output. Both look alike, but training changes W and leaves X as it is.`],
["If two texts have a cosine similarity near 1, they say the same", `Their vectors point in almost the same direction, and often that shows the topic, not the opinion. "The film was great" and "The film was terrible" can lie close together, because both talk about a film.`],
["Every matrix has a direction that it leaves alone", `A quarter turn of a flat picture has none: afterwards every arrow points somewhere else. The matrices in PCA are of a special kind. They are symmetric, a mirror image along the diagonal, and such a matrix always has a full set of eigenvectors at right angles to each other.`]]});
// ==== ml.probability ====
MORE({id:"ml.probability",
wk:{t:"Two weather apps: which one should you trust?",
h:`<p>Every morning, two apps say how likely rain is today. For five days you have written down what they said and what really happened. Which app do you keep? (Both are invented.)</p>
<table class="trace"><tr><th>day</th><th>A says</th><th>B says</th><th>it was</th></tr>
<tr><td>1</td><td>90%</td><td>70%</td><td>rain</td></tr><tr><td>2</td><td>95%</td><td>80%</td><td>rain</td></tr>
<tr><td>3</td><td>5%</td><td>30%</td><td>dry</td></tr><tr><td>4</td><td>95%</td><td>60%</td><td>rain</td></tr>
<tr><td>5</td><td>95%</td><td>60%</td><td>dry</td></tr></table>`,
steps:[
["1. The obvious way: count who was right", `<p>Read everything above 50% as "it will rain". Then A is right on days 1 to 4 and wrong on day 5. So is B. Both get 4 of 5, and you still don't know which one to keep.</p>
<p>Counting throws away <b>how sure</b> they were. On day 5, B said 60%, so it could go either way. A was almost certain of rain, and it stayed dry. That should cost A more.</p>`],
["2. What to carry along: one number for each app", `<p>Ask every day: <b>how big a chance did the app give to what really happened?</b> On a rainy day, that's the number it said. On a dry day, it's the rest: 5% for rain means 95% for dry.</p>
<p>Multiply these chances day after day, and carry the product along. At the end it's the chance that the app gave to exactly these five days. It's called the <b>likelihood</b> of the app. The higher it is, the better the app fits what happened.</p>
<p>(Rainy days often come in a row. You may multiply all the same, because each morning the app already knows the days before.)</p>`],
["3. Trace it", `<table class="trace"><tr><th>day</th><th>A</th><th>so far</th><th>B</th><th>so far</th></tr>
<tr><td>1</td><td>0.9</td><td>0.9</td><td>0.7</td><td>0.7</td></tr><tr><td>2</td><td>0.95</td><td>0.855</td><td>0.8</td><td>0.56</td></tr>
<tr><td>3</td><td>0.95</td><td>0.812</td><td>0.7</td><td>0.392</td></tr><tr><td>4</td><td>0.95</td><td>0.772</td><td>0.6</td><td>0.235</td></tr>
<tr><td>5</td><td>0.05</td><td>0.039</td><td>0.4</td><td>0.094</td></tr></table>
<p>After four days, A is far ahead. Then comes one day on which it was almost sure and wrong, and that costs more than the lead it had. In the end, B's numbers make these five days more than twice as likely as A's do (0.094 to 0.039).</p>
<p>An app that always says 50% would get 0.5⁵ = 0.031. A isn't much better than that.</p>`],
["4. The product gets too small: add logarithms", `<p>With every day, the product shrinks. After some years it's too small for a computer: in Python, <code>0.6 ** 1500</code> is 0.0. Sooner or later both apps have 0, and you can't compare them any more.</p>
<p>The logarithm helps. It turns "multiply" into "add", and a bigger number always has a bigger logarithm, so the order stays the same. For numbers below 1 it's negative. That's why people put a minus in front, and then <b>less is better</b>.</p>
<table class="trace"><tr><th>day</th><th>−ln A</th><th>−ln B</th></tr>
<tr><td>1</td><td>0.105</td><td>0.357</td></tr><tr><td>2</td><td>0.051</td><td>0.223</td></tr>
<tr><td>3</td><td>0.051</td><td>0.357</td></tr><tr><td>4</td><td>0.051</td><td>0.511</td></tr>
<tr><td>5</td><td>2.996</td><td>0.916</td></tr><tr><td>average</td><td>0.651</td><td>0.473</td></tr></table>
<p>This average has two names: <b>log loss</b> and <b>cross-entropy</b>. B wins again. Always saying 50% gives 0.693. (Five days are few. Before you delete A, collect more.)</p>`],
["5. From judging to learning", `<p>Now build your own app. It has one dial and says the same chance of rain every day. Where should the dial stand? Try 1%, 2%, 3% and so on, and keep the setting that gives these five days the highest likelihood. You get 60%, and that makes sense: it rained on 3 of 5 days.</p>
<p>That's <b>maximum likelihood estimation</b>: turn the dial until what really happened becomes as likely as possible. When a classifier is trained with log loss, the same happens with all its weights at once, and the chance it gives depends on the input. "Maximise the likelihood" and "minimise the cross-entropy" are two names for one goal.</p>
<p>Your own app gets a log loss of 0.673, worse than A and B. No wonder: it never looks at the sky.</p>`],
["6. The code", `<pre><code class="py">from math import log

rain = [1, 1, 0, 1, 0]
A = [0.9, 0.95, 0.05, 0.95, 0.95]
B = [0.7, 0.8, 0.3, 0.6, 0.6]

def loss(app):
    total = 0
    for p, r in zip(app, rain):
        gave = p if r else 1 - p  # to what happened
        total -= log(gave)
    return total / len(rain)

dials = [k / 100 for k in range(1, 100)]
best = min(dials, key=lambda p: loss([p] * len(rain)))

[round(loss(A), 3), round(loss(B), 3), best]  # -&gt; [0.651, 0.473, 0.6]</code></pre>`],
["7. Cost, and the cases to test", `<p>One pass through the days for each app: O(n) time and O(1) extra space. Then test:</p>
<ul><li><b>"100% rain", and it stays dry.</b> The app gave a chance of 0 to what happened. The product is 0 from then on, and Python's <code>log(0)</code> raises an error. So programs usually replace 0 by a tiny number.</li>
<li><b>Always sure, always right.</b> The loss is 0. It can't get any lower.</li>
<li><b>Only two days, both with rain.</b> The best dial is then as high as it goes: "it always rains". Maximum likelihood believes its data completely. With so little data, it helps to start from what you knew before, the prior.</li></ul>`]]},
faq:[
["Where does the prior come from?", `<p>Best of all, from counting: how many of last month's emails were spam, how many bags in a million are dangerous. If nobody has counted, take a careful guess, say that it's a guess, and try another one. If the answer hardly changes, the prior doesn't matter much here. The more data you collect, the less it matters anyway, as long as you didn't start at exactly 0 or 1.</p>`],
["Are a probability and odds the same thing?", `<p>No. Say something happens in 1 of 5 cases. The probability compares it with all cases: 1 of 5, or 20%. Odds compare it with the other cases: 1 to 4. To get the odds, divide the chance for it by the chance against it: p / (1 − p). You'll need this soon, because logistic regression calculates with odds.</p>`],
["Is \"independent\" the same as \"they can't both happen\"?", `<p>No, it's nearly the opposite. Two things are independent when one tells you nothing about the other, like your dice and the weather. If they can't both happen, one tells you a lot: today is Monday, so it isn't Tuesday. So two possible things that exclude each other are never independent. Multiplying gives 1/7 · 1/7 for "Monday and Tuesday", but the right answer is 0.</p>`],
["When do I multiply chances, and when do I add them?", `<p>Multiply for "this <b>and</b> that", if the two are independent. Two dice, both a six: 1/6 · 1/6 = 1/36. Add for "this <b>or</b> that", if they can't both happen. One die, a five or a six: 1/6 + 1/6 = 1/3. If both can happen, you've counted that case twice, so take it away once. At least one six with two dice: 1/6 + 1/6 − 1/36 = 11/36.</p>`],
["Which distribution do I need for what?", `<p>Look at what you count or measure. One yes or no: Bernoulli. How many times yes in a fixed number of tries, such as clicks on 200 emails: binomial. How many events in a stretch of time, such as calls in an hour: Poisson. A value that many small influences add up to, such as a measuring error: normal. Take that as a first guess, and compare it with a picture of your data.</p>`]],
myth:[
["A chance of 1% means that it happens once in 100 tries", `On average, yes. But if the tries are independent, it doesn't happen at all in about 37 of 100 such series: 0.99¹⁰⁰ ≈ 0.37. So if a bug shows up in 1% of all runs, 100 runs without it prove little. To see it at least once with 95% certainty, you need about 300 runs.`],
["After five heads in a row, it's time for tails", `The coin doesn't remember anything. If it's fair, the chance is 50% again. And if five heads make you wonder about the coin, then it may be a coin that prefers heads. That speaks for heads, not for tails.`],
["With enough data, everything becomes a bell curve", `More data only shows the true shape more clearly. Incomes stay lopsided, however many you collect. What comes close to a bell curve is the average of many independent values, if you work out such averages again and again.`],
["A 95% confidence interval holds the true value with a chance of 95%", `The 95% describes the method, not your one interval. Repeat the whole study many times, and about 95 of 100 such intervals hold the true value. Yours either does or doesn't, and you can't see which.`]]});
// ==== ml.nn ====
MORE({id:"ml.nn",
wk:{t:"The price list of a car park, worked out by three neurons",
h:`<p>A car park has these prices (invented): the first hour is free, then each hour costs 3, but you never pay more than 12 a day. So 2 hours cost 3, 5 hours cost 12, and 8 hours cost 12 as well. Can a tiny neural network work out the price from the hours?</p>`,
steps:[
["1. The obvious way: one straight line", `<p>A single weighted sum is a straight line: price = w · hours + b. The one that fits 0, 1, 2 and so on up to 8 hours best is 1.8 · hours + 0.13. It takes 1.93 for the free hour, only 9.13 for 5 hours, and 14.53 for 8 hours.</p>
<p>Other values for w and b don't help. The price list has two bends, one after the first hour and one after the fifth. A straight line has none.</p>`],
["2. One neuron, one bend", `<p>A neuron works out a weighted sum. Then its <b>activation</b> decides what gets through. ReLU lets through everything above 0 and turns the rest into 0.</p>
<p>Take the weight 1 and the bias −1, so relu(hours − 1). For half an hour it gives 0, for 3 hours it gives 2. In plain words: the hours after the first one. The bend is where the sum gets to 0, so the bias −1 puts it after 1 hour. The weight says how steep it gets from there.</p>
<p>A second neuron has the bias −5. It counts the hours after the fifth.</p>`],
["3. What to carry along: two numbers", `<p>These two neurons are the <b>hidden layer</b>. For every visit it passes on two numbers, a1 (the hours after the first) and a2 (the hours after the fifth). The last neuron doesn't see the hours at all. It mixes these two: price = 3 · a1 − 3 · a2 + 0.</p>
<p>Why minus? After the fifth hour a1 goes on growing, but the price must not. So a2 takes away exactly what a1 adds. The last neuron has no ReLU. When a network predicts an amount, the last sum is usually the answer.</p>`],
["4. Trace it", `<table class="trace"><tr><th>h</th><th>z1</th><th>a1</th><th>z2</th><th>a2</th><th>price</th></tr>
<tr><td>0</td><td>−1</td><td>0</td><td>−5</td><td>0</td><td>0</td></tr><tr><td>1</td><td>0</td><td>0</td><td>−4</td><td>0</td><td>0</td></tr>
<tr><td>2</td><td>1</td><td>1</td><td>−3</td><td>0</td><td>3</td></tr><tr><td>4</td><td>3</td><td>3</td><td>−1</td><td>0</td><td>9</td></tr>
<tr><td>5</td><td>4</td><td>4</td><td>0</td><td>0</td><td>12</td></tr><tr><td>8</td><td>7</td><td>7</td><td>3</td><td>3</td><td>12</td></tr></table>
<p>h is the hours, z is a neuron's sum, and a is what ReLU lets through. At 8 hours both neurons speak: 3 · 7 − 3 · 3 = 12. All prices are right.</p>
<p>This walk from the input to the answer is called the <b>forward pass</b>.</p>`],
["5. Now leave out ReLU", `<p>Then the price is 3 · (h − 1) − 3 · (h − 5) = 12. The h has gone. The network says 12 for every visit, even for 0 hours. Two layers have become one straight line, and here even a flat one.</p>
<p>The same happens in every network without activations: a weighted sum of weighted sums is only a weighted sum again. The bends come from the activation.</p>`],
["6. The code", `<pre><code class="py">def relu(z):
    return max(0, z)

def price(h):
    a1 = relu(1 * h - 1)  # hidden layer
    a2 = relu(1 * h - 5)
    return 3 * a1 - 3 * a2 + 0  # last neuron

[price(h) for h in (0, 1, 2, 4, 5, 8)]  # -&gt; [0, 0, 3, 9, 12, 12]</code></pre>
<p>Count the numbers that you could change, the <b>parameters</b>. The hidden layer has 2 weights and 2 biases, the last neuron 2 weights and 1 bias. That makes 7.</p>`],
["7. Cost, limits, and where the numbers come from", `<p>A forward pass costs one multiplication for each weight, here 4. The 7 numbers were read off the price list. Usually nobody knows the rule, only examples. Then training starts with random numbers and changes them in small steps until the misses are small. Now test:</p>
<ul><li><b>1.5 hours.</b> The network says 1.5. Many car parks take the full price for each hour that has begun, so their price jumps. ReLU neurons can't jump, they can only climb steeply.</li>
<li><b>−1 hours.</b> It says 0 and doesn't complain. A network has an answer for every number, even for nonsense. So check the input first.</li>
<li><b>A price list with ten bends.</b> With one input, each neuron of a single hidden layer can add one bend. So you need at least ten of them.</li></ul>`]]},
faq:[
["How many layers and neurons should I take?", `<p>Nobody can work that out in advance. Start with what has worked for a similar problem. For a table of data, one or two hidden layers with some dozens of neurons are a common start. Make the network bigger until it fits the training data well. If it's then much worse on the validation data, collect more data, or hold the network back, for example with dropout (random neurons are switched off during training). The validation score decides.</p>`],
["If one hidden layer can do everything, why build a hundred?", `<p>"Can" only means that the right weights exist. It may take a huge number of neurons, and training may not find them. Layers can build on each other. With one input, 10 layers of 2 neurons can draw a zigzag of 1,024 straight pieces. A single hidden layer needs a neuron for every bend, so more than 1,000. In pictures, early layers find edges, and later ones put them together into shapes.</p>`],
["What does a neuron in the middle stand for?", `<p>Usually nothing that has a name. In the car park example you can say it, because the weights were chosen by hand. After training, many neurons react to a mix of things, and one idea is spread over many neurons. In networks for pictures, some of the first ones are easy to read: they look for edges or colours. Finding out what the others do is a field of research, called interpretability.</p>`],
["ReLU has a sharp corner at 0. How can training deal with that?", `<p>Training asks for the slope: how much does the output change if the sum changes a little? Left of 0 the slope is 0, right of 0 it's 1. Exactly at 0 there is no single answer, so the libraries choose one: PyTorch and TensorFlow take 0. It hardly matters, because a sum is rarely exactly 0, and one odd slope among thousands of examples changes almost nothing.</p>`],
["Is a neural network the right choice for a table of data?", `<p>It can be, but it's rarely the first thing to try. On tables with some thousands of rows, boosted trees are often just as good as a network that you train yourself, or better. They also train faster and need less tuning. Networks are ahead where neighbours in the input belong together, as in pictures, sound and text. Compare both on your validation data, next to a simple baseline.</p>`]],
myth:[
["An artificial neuron works like a nerve cell", `The name and the first idea come from there, but not much more. A nerve cell sends pulses, and their timing matters. The neuron in a network multiplies, adds up and bends the result. That fits into one line of code.`],
["The more layers, the better the network", `Not by themselves. In the experiments that led to residual connections, a plain network with 56 layers did worse than one with 20, even on its training data. So it wasn't overfitting. The deeper one was harder to train.`],
["If a network says 98%, it's right in 98 of 100 cases", `Softmax only makes sure that the outputs add up to 1. Networks are often too sure of themselves. And one that reads digits also finds a digit in the photo of a shoe, because "none of these" isn't one of its answers.`],
["A neuron that gives 0 is broken", `With ReLU that's normal: for each input many neurons stay silent, and for the next input it's other ones. Only a neuron that gives 0 for <b>every</b> input is dead. Its slope is 0 as well, so training no longer moves its weights.`]]});
// ==== ml.logreg ====
MORE({id:"ml.logreg",
wk:{t:"When are the croissants sold out? From odds to the S-curve",
h:`<p>A bakery bakes croissants once a day. On 102 days you wrote down when you came and if they were sold out. (The numbers are invented, so that the pattern is easy to see.)</p>
<table class="trace"><tr><th>time</th><th>days</th><th>sold out</th></tr>
<tr><td>9:00</td><td>20</td><td>4</td></tr><tr><td>10:00</td><td>21</td><td>7</td></tr><tr><td>11:00</td><td>20</td><td>10</td></tr>
<tr><td>12:00</td><td>21</td><td>14</td></tr><tr><td>13:00</td><td>20</td><td>16</td></tr></table>
<p>Tomorrow you can't come before 15:00. How likely is it that no croissant is left?</p>`,
steps:[
["1. The obvious way: a straight line", `<p>Work out the shares. At 9:00 they were sold out on 4 of 20 days, that's 20%. At 11:00 it's 50%, at 13:00 it's 80%. That's about 15 points more every hour. So draw the best straight line through the five shares and go on.</p>
<p>For 15:00 it says 111%, and for 7:00 it says −11%. Neither can be a chance. The line doesn't know that there is a wall at 0% and another one at 100%.</p>`],
["2. Count in odds", `<p>Compare the days when they were sold out with the days when they weren't. At 9:00 it's 4 to 16, at 10:00 it's 7 to 14, then 10 to 10, 14 to 7 and 16 to 4. Such a ratio is called the <b>odds</b>. As numbers: 0.25, 0.5, 1, 2, 4.</p>
<p>Now you can see the pattern: <b>every hour doubles the odds</b>. And they can go on like that: 8, 16, 32. Odds have no wall at the top.</p>`],
["3. What to carry along: a score that only adds", `<p>A straight line adds the same amount every hour. Doubling isn't adding, but the logarithm turns it into adding. ln 2 is 0.693, so every hour adds 0.693 to the logarithm of the odds.</p>
<p>This logarithm is the <b>score</b>. Its other names are <b>log-odds</b> and <b>logit</b>. At 11:00 the odds are 1, and ln 1 is 0. So score = 0.693 · (hour − 11). Later than 11:00 it's above 0, earlier it's below. A score may be any number, so there are no walls left. That's why a straight line works here and didn't work before.</p>`],
["4. Trace it, and go back to a chance", `<p>To get the chance, undo both steps. The odds are e<sup>score</sup>. The chance is odds / (1 + odds), because odds of 4 to 1 mean 4 out of 5.</p>
<table class="trace"><tr><th>hour</th><th>score</th><th>odds</th><th>chance</th></tr>
<tr><td>7</td><td>−2.773</td><td>0.0625</td><td>0.059</td></tr><tr><td>9</td><td>−1.386</td><td>0.25</td><td>0.2</td></tr>
<tr><td>11</td><td>0</td><td>1</td><td>0.5</td></tr><tr><td>13</td><td>1.386</td><td>4</td><td>0.8</td></tr>
<tr><td>15</td><td>2.773</td><td>16</td><td>0.941</td></tr></table>
<p>For 9, 11 and 13 you get the shares from your notes again. At 15:00 the chance that nothing is left is <b>94%</b>, if the pattern goes on after 13:00. Your notes end there, so that's an assumption.</p>
<p>Written in one line, both steps are 1 / (1 + e<sup>−score</sup>). That's the <b>sigmoid</b>. So the S-curve isn't there because it looks nice. It's what comes out when you turn log-odds back into a chance.</p>`],
["5. What the weight tells you", `<p>From 11:00 to 13:00 the chance rises by 30 points, from 13:00 to 15:00 only by 14. But the same thing happened both times: two hours, so the odds were multiplied by 4.</p>
<p>So the weight 0.693 doesn't say how many points an hour adds. It says by what the odds are multiplied: e<sup>0.693</sup> ≈ 2.</p>`],
["6. The code", `<pre><code class="py">from math import exp, log

w = log(2)   # every hour doubles the odds
b = -11 * w  # at 11:00 the odds are 1

def chance(hour):
    score = w * hour + b
    odds = exp(score)
    return odds / (1 + odds)

[round(chance(h), 3) for h in (9, 11, 15)]  # -&gt; [0.2, 0.5, 0.941]</code></pre>
<p>Here you can read w and b off, because the pattern is exact. Real notes are hardly ever that tidy. Then training looks for the w and b with the lowest log loss. (Train on these 102 days, without a penalty for big weights, and you end at the same two numbers.)</p>`],
["7. Cost, and the cases to test", `<p>A prediction costs one multiplication for each clue, so O(k) for k clues. Test these:</p>
<ul><li><b>11:00.</b> The score is 0, so the chance must be 0.5. With a threshold of 50%, this is the border between the two answers.</li>
<li><b>A huge score.</b> <code>exp(1000)</code> stops Python with an OverflowError. For scores above 0, use 1 / (1 + exp(−score)). It's the same value, and nothing gets too big.</li>
<li><b>A second batch at 14:00.</b> Then the chance falls again. With the hour as the only clue, the score can only go up or only go down, so the model can't show that. Give it another clue, for example the minutes since the last batch.</li></ul>`]]},
faq:[
["Why is it called regression when it says yes or no?", `<p>Because it predicts a number, with a weighted sum, just as linear regression does. The number is the log-odds, and the sigmoid turns it into a chance. It only becomes a classifier when you add a threshold, such as "from 50% on it's a yes". The name describes how it calculates, not what you use it for.</p>`],
["Is a log loss of 0.3 good?", `<p>That depends on how common the "yes" is. Compare it with a model that ignores all clues and always says the average chance. If half of the cases are a "yes", that model gets 0.693, so 0.3 is much better. If only 1 in 100 is a "yes", it gets 0.056. Then 0.3 is far worse than using no clues at all.</p>`],
["Is there a quick way to read a weight?", `<p>Divide it by 4. That's the most by which one step of this clue can change the chance. With a weight of 0.8 that's 20 points at most, and you only get close to it when the chance is around 50%. Near 0% or 100%, the same step changes much less. For the exact effect use the odds: one step multiplies them by e<sup>w</sup>.</p>`],
["My two classes can be separated perfectly. Why do the weights keep growing?", `<p>Because the loss can always get a little lower. If one line separates all the examples, doubling w and b gives the same line, but chances that are closer to 0% and 100%. So training never arrives, and the model becomes far too sure of itself. A penalty for big weights (regularisation) stops this. The library scikit-learn uses one by default.</p>`],
["When do I need softmax, and when several sigmoids?", `<p>Take softmax when exactly one class is right: is this digit a 3, a 5 or an 8? The classes share the 100% between them. Take one sigmoid for each class when several can be right: a photo can show a dog and a ball. With two classes, softmax is the sigmoid again, applied to the difference between the two scores.</p>`]],
myth:[
["Twice the odds means twice the chance", `Only nearly, and only for rare things: 1% becomes 1.98%. From 50%, twice the odds leads to 67%, and from 90% to 95%. So look twice when a headline is about an "odds ratio" of 2.`],
["A chance of 50% means that the model has no idea", `That depends on where it started. If 1 payment in 1,000 is a fraud, a model without any idea says 0.1%. If it says 50% for this payment, it has found very strong signs.`],
["If the model says 80% and the answer is no, it was wrong", `Of 100 cases with 80%, about 20 should turn out as a "no". One case can't show if the number was right. Collect many cases to which the model gave about 80%, and count how many were a "yes".`],
["Training looks for the fewest wrong answers", `It looks for the lowest log loss, which also counts how sure each answer was. So the model with the lower log loss can even have a few more wrong answers. Why not count the mistakes? They are a bad guide for small steps: change a weight a little, and usually not one answer flips.`]]});
// ==== ml.metrics ====
MORE({id:"ml.metrics",
wk:{t:"The sorting machine is right 85% of the time. May it start work?",
h:`<p>In a recycling plant, a machine looks at each thing on the belt and says what it is: paper (P), glass (G) or a battery (B). A battery among the paper can start a fire. In a test, these 20 things went past (invented):</p>
<pre><code>really   PPGPB GPPGP GBPGP PGBPG
machine  PPGPP GPPGP GPPGP GGBPG</code></pre>
<p>Is the machine good enough?</p>`,
steps:[
["1. The obvious way: count what's right", `<p>Compare the two lines letter by letter. They differ at places 5, 12 and 16. So 17 of 20 are right, an <b>accuracy</b> of 85%. A machine that always says "paper" would get 10 of 20. So 85% sounds good.</p>
<p>But look at the three mistakes. At 16, paper went into the glass: a nuisance. At 5 and 12, batteries went into the paper: perhaps a fire. Accuracy counts all three the same. And because batteries are rare, a machine can lose most of them and still have a nice score.</p>`],
["2. The slow way: one question for each material", `<p>You know precision and recall from yes-or-no questions. So ask three of them. "Is it a battery?" Go through the list and count: 1 found, 2 missed, no false alarm. Then "Is it glass?", from the start again. Then "Is it paper?".</p>
<p>That works, but it takes one pass for each kind of thing. A program that tells 1,000 kinds apart would go through its list 1,000 times. And you still don't see <b>where</b> the lost batteries went.</p>`],
["3. What to carry along: one table", `<p>Make a row for what a thing really is, and a column for what the machine says. Go through the list once. Each thing adds 1 to exactly one box. This is the <b>confusion matrix</b> again, only with more than two classes. (Some books swap rows and columns, so look at the labels first.)</p>
<p>What's right stands on the diagonal. For <b>recall</b>, read a row: of all real batteries, how many are in the right box? For <b>precision</b>, read a column: of all the things it called a battery, how many are one?</p>`],
["4. Trace it", `<p>The rows are what a thing really is, the columns what the machine said. Take the first five: they are PPGPB, and the machine says PPGPP. Three land in row paper, column paper. One lands in row glass, column glass. The fifth lands in row battery, column paper. After all 20 it looks like this:</p>
<table class="trace"><tr><th>really</th><th>paper</th><th>glass</th><th>battery</th></tr>
<tr><td>paper</td><td>9</td><td>1</td><td>0</td></tr><tr><td>glass</td><td>0</td><td>7</td><td>0</td></tr>
<tr><td>battery</td><td>2</td><td>0</td><td>1</td></tr></table>
<p>Along a row you get the recall, down a column the precision:</p>
<table class="trace"><tr><th></th><th>recall</th><th>precision</th></tr>
<tr><td>paper</td><td>9/10 = 90%</td><td>9/11 = 82%</td></tr><tr><td>glass</td><td>7/7 = 100%</td><td>7/8 = 88%</td></tr>
<tr><td>battery</td><td>1/3 = 33%</td><td>1/1 = 100%</td></tr></table>
<p>There's the problem: <b>two of the three batteries end up in the paper</b>. The precision for batteries is perfect, but that's no comfort. The machine said "battery" only once.</p>`],
["5. One number for everything?", `<p>If somebody wants a single number, take the average of the three recalls: (90 + 100 + 33) / 3 = 74%. In this average each <b>material</b> counts the same, however rare it is. That's called a <b>macro average</b>. In the accuracy each <b>thing</b> counts the same, so the common materials decide.</p>
<p>When the first number is clearly below the second, as here with 74% and 85%, the rare classes are doing worse than the common ones. Which one is it? No average can tell you. Look at the table.</p>`],
["6. The code", `<pre><code class="py">from collections import Counter

really = "PPGPBGPPGPGBPGPPGBPG"
said = "PPGPPGPPGPGPPGPGGBPG"

box = Counter(zip(really, said))  # one pass
row, column = Counter(really), Counter(said)

recall = {c: box[c, c] / row[c] for c in row}
precision = {c: box[c, c] / column[c] for c in column}
macro = sum(recall.values()) / len(recall)

result = recall["B"], precision["B"], macro
[round(x, 2) for x in result]  # -&gt; [0.33, 1.0, 0.74]</code></pre>`],
["7. Cost, the cases to test, and the answer", `<p>One pass through n things, and then a look at the boxes: O(n + c²) time for c classes. Test these:</p>
<ul><li><b>The machine never says "battery".</b> The column is empty, and the precision is 0/0. Decide what to show then. The library scikit-learn, for example, writes 0 and warns you.</li>
<li><b>No battery in the test.</b> Now the recall is 0/0. You know nothing about batteries, and the accuracy doesn't mention it.</li>
<li><b>Only 3 batteries.</b> One more or less moves the recall by 33 points. So put far more batteries into the test than the belt usually has. That's fine for the recall. But the precision for batteries then looks better than on the real belt.</li></ul>
<p>And the answer? Not yet. The machine should say "battery" much sooner, even when it's only a little sure. Then somebody has to pick some paper out of the battery box, but that's cheaper than a fire.</p>`]]},
faq:[
["How do I remember which is precision and which is recall?", `<p>On top, both have the hits. Only the number below differs. <b>P</b>recision divides by what you <b>p</b>redicted as a yes, <b>r</b>ecall by what <b>r</b>eally is a yes. So precision looks at your list and asks how much of it is right. Recall looks at the world and asks how much of it you found.</p>`],
["Is a PR-AUC of 0.3 bad?", `<p>That depends on how rare the positives are. A model that only guesses gets about their share: 0.01 if 1 in 100 is positive, 0.5 if it's every second one. So 0.3 is thirty times as good as guessing in the first case, and worse than guessing in the second. For ROC-AUC, guessing gives 0.5 whatever the share is. So don't compare PR-AUC between data sets with different shares.</p>`],
["F1 counts precision and recall the same. What if a miss is worse for me?", `<p>You can set a limit for one and improve the other: "find at least 95% of the cases, with as few false alarms as possible". Or you replace F1 by F-beta. With beta = 2, recall counts more, with beta = 0.5, precision does. For a precision of 0.5 and a recall of 0.9, F1 is 0.64, F2 is 0.78 and F0.5 is 0.55. The limit is easier to explain to other people.</p>`],
["What does an R² of 0.8 tell me?", `<p>It compares your model with one that always says the average. 0.8 means that your squared errors add up to 80% less. 0 means that you're no better than the average. On new data R² can even be negative, and then the average would be the better model. R² doesn't say how many minutes or metres you're off. For that, look at MAE or RMSE.</p>`],
["One model has the better AUC, the other the better accuracy. Which one wins?", `<p>They measure different things. AUC looks at the order of all scores, accuracy at one threshold. Perhaps the first model sorts better, and only its threshold is in the wrong place. So choose the best threshold for each on the validation data, and then compare them with the number that you care about. If you only ever check the top 100, count the hits among the top 100.</p>`]],
myth:[
["Precision and recall always move in opposite directions", `When you raise the threshold, recall can only fall or stay. Precision usually rises, but not at every step: if the item with the highest score is a false alarm, precision ends at 0. And a better model can raise both at once.`],
["A high AUC means that the scores are good probabilities", `AUC only looks at the order. Divide all scores by 10, and the AUC stays the same, although a chance of 90% is now called 9%. If you calculate with the scores, for example with costs, check their calibration too.`],
["An F1 of 0.95 means that the model has learned a lot", `Say 90 of 100 emails are spam, and a model says "spam" every time. Its precision is 0.9 and its recall is 1, so its F1 is 0.947. F1 leaves out the true negatives. So work it out for the rare class, here the good emails: there it's 0.`],
["90% precision means that 10% of the good ones get flagged", `These are shares of different things. Of 100 alarms, 10 are false: that's the 10%. If there are 10,000 good payments, 10 of them were flagged, and that's 0.1%. The first number matters to those who check the alarms, the second one to the customers.`]]});
// ==== ml.overfit ====
MORE({id:"ml.overfit",
wk:{t:"Mia scored 12 points. How many do you expect next time?",
h:`<p>You're the new coach of a basketball team. In your first game, Mia scores 12 points and Ben scores 4. How many points do you expect from Mia in the next game?</p>
<p>Here is what you can't know. On average, Mia scores 10 points and Ben 6. On a good day each of them has 2 more, on a bad day 2 fewer. Both kinds of day are equally common, and Mia's day says nothing about Ben's. (All invented.)</p>`,
steps:[
["1. The obvious way: the same again", `<p>Mia scored 12, so write down 12. For Ben, write 4. That fits your notes perfectly: the <b>training error</b> is 0. But was it a good day, or is she always like that? If you believe every number in your notes, you also believe the luck in them. That's overfitting.</p>
<p>So try the opposite, one number for both: (12 + 4) / 2 = 8. Now luck matters less, because it can cancel out. But Mia is the better player, and your number can't say so. That's underfitting.</p>`],
["2. What to carry along: all the notes you could have got", `<p>There's also a way in the middle. So compare three:</p>
<ul><li><b>same</b>: one number for both players, the average of the notes. This is the simplest model.</li>
<li><b>own</b>: for each player their own number. This is the most flexible model.</li>
<li><b>half</b>: halfway between the two. That's <i>own</i> with a brake.</li></ul>
<p>With your notes they say 8, 12 and 10 for Mia. So <i>half</i> is exactly right. Is it the better way, or was it only lucky? One set of notes can't tell you. So go through <b>all the notes that you could have got</b>. Each of the two has a good or a bad day. That makes four cases, all equally likely.</p>`],
["3. Trace it", `<p>First the points in your notes, then the three guesses for Mia:</p>
<table class="trace"><tr><th>Mia</th><th>Ben</th><th>same</th><th>own</th><th>half</th></tr>
<tr><td>12</td><td>8</td><td>10</td><td>12</td><td>11</td></tr><tr><td>12</td><td>4</td><td>8</td><td>12</td><td>10</td></tr>
<tr><td>8</td><td>8</td><td>8</td><td>8</td><td>8</td></tr><tr><td>8</td><td>4</td><td>6</td><td>8</td><td>7</td></tr></table>
<p>The truth is 10. Now read down the columns. <i>own</i> jumps between 12 and 8, although Mia is the same player in all four rows. <i>same</i> jumps less, but it's too low in three of the four.</p>`],
["4. Measure bias and variance", `<p>The <b>bias</b> is how far the average of a column is from the truth. The <b>variance</b> is how much a column spreads around its own average: take the distances, square them, and work out their mean.</p>
<table class="trace"><tr><th></th><th>same</th><th>own</th><th>half</th></tr>
<tr><td>average</td><td>8</td><td>10</td><td>9</td></tr><tr><td>bias²</td><td>4</td><td>0</td><td>1</td></tr>
<tr><td>variance</td><td>2</td><td>4</td><td>2.5</td></tr><tr><td>sum</td><td>6</td><td>4</td><td>3.5</td></tr></table>
<p>The sum is the mean squared error. Check it for <i>half</i>: the guesses 11, 10, 8 and 7 miss the 10 by 1, 0, 2 and 3. The squares are 1, 0, 4 and 9, and their mean is 3.5.</p>
<p>So <i>half</i> wins, although it's too low on average. Compared with <i>own</i>, it pays 1 in bias² and saves 1.5 in variance. That's the idea of <b>regularisation</b>.</p>`],
["5. What you'd see in real life", `<p>In real life nobody tells you the 10. You only have games. So compare each guess with the game it was made from, and then with the next game. These are the mean squared errors for Mia:</p>
<table class="trace"><tr><th></th><th>same</th><th>own</th><th>half</th></tr>
<tr><td>last game</td><td>6</td><td>0</td><td>1.5</td></tr><tr><td>next game</td><td>10</td><td>8</td><td>7.5</td></tr></table>
<p>The first row is the training error, and it praises <i>own</i>. The second row is the error on new data. It puts <i>half</i> first, just as the truth did.</p>
<p>Each number in the second row is 4 more than the sum in step 4. That's the <b>noise</b>: the next game is a good or a bad day too, so it's 2 away from the average, and 2² = 4. No model can remove this part.</p>`],
["6. The code", `<pre><code class="py">from itertools import product

def judge(pull, mia=10, ben=6, swing=2):
    guesses = []
    for a, b in product((swing, -swing), repeat=2):
        own = mia + a               # Mia in your notes
        same = (own + ben + b) / 2  # the average of both
        guesses.append(own + pull * (same - own))
    middle = sum(guesses) / len(guesses)
    squares = [(g - middle) ** 2 for g in guesses]
    variance = sum(squares) / len(squares)
    return (middle - mia) ** 2, variance

pulls = 1, 0, 0.5  # same, own, half
[judge(p) for p in pulls]  # -&gt; [(4.0, 2.0), (0.0, 4.0), (1.0, 2.5)]</code></pre>
<p><code>pull</code> is the brake: how far each guess is pulled towards the average. In a real model, a number called λ (lambda) has this job: the bigger it is, the stronger the pull. You find a good value by trying some on validation data. Here a third would be even better than a half: the sum is then 3.33.</p>`],
["7. More games, the cost, and the cases to test", `<p>Now take the averages of <b>four</b> games. The bias stays, and the variance falls to a quarter. The sums are 4.5 for <i>same</i>, 1 for <i>own</i> and 1.625 for <i>half</i>. So <i>own</i> wins: the more data you have, the weaker the brake should be.</p>
<p>The program looks at every possible set of notes. With one game each that's 4, with four games each it's 2⁸ = 256. For long notes, draw a few thousand at random. Then test these:</p>
<ul><li><b>Both are equally good</b> (<code>ben=10</code>). Now <i>same</i> wins with 2, against 4 and 2.5.</li>
<li><b>No good or bad days</b> (<code>swing=0</code>). Now <i>own</i> makes no mistake at all. Without noise there's no luck to copy.</li></ul>
<p>So no way is the best everywhere. And Mia? After one game, 10 is a better guess than 12.</p>`]]},
faq:[
["Bias in a model, bias in a neuron, a biased model: is that all the same?", `<p>No, three things share one name. In this lesson, bias is the error that's left on average, because the model's assumptions are wrong or too simple. In a neuron, the bias is a number that's added, the b in w·x + b. And in everyday language, a biased model treats some groups of people unfairly. A flexible model can have a low bias in the first sense and still be very unfair, if it has copied unfair decisions exactly.</p>`],
["My validation error is lower than my training error. Did I make a mistake?", `<p>Not necessarily. Dropout makes the work harder during training, and it's switched off when you validate. The training error is often an average over the whole epoch, but the validation comes at the end of it, when the model is already better. And a small validation set can happen to be easy. So measure both errors again after the training, in the same way. Is the difference still big? Then look at how the data was split.</p>`],
["After 5-fold cross-validation I have five models. Which one do I keep?", `<p>Usually none of them. Cross-validation judges a recipe: this kind of model, with these settings. When you've found the best recipe, train it once more on all the training data and keep that model. Then check it once on the test set. Some people keep all five and average their answers. That can be a little better, but each prediction then costs five times as much.</p>`],
["Can a model underfit and overfit at the same time?", `<p>Yes. Fit a straight line to a few points from a curve. It can't bend, so it misses the pattern: high bias. And with a few other points it would be quite a different line: high variance. You notice it when the training error is high, and the validation error is much higher still. Then one fix isn't enough. The model needs better features or more freedom, and also more data.</p>`],
["How can a huge network learn everything by heart and still be good on new data?", `<p>Nobody can explain that completely yet. A huge network could fit the same data in very many ways. One part of the answer seems to be that the usual training tends to end in one of the smoother ones: it goes through the noisy points and stays calm in between. But that isn't a law. With few examples and a lot of noise, huge networks overfit too. So look at the validation error here as well.</p>`]],
myth:[
["A good model has no gap between the two errors", `A model that gives everybody the same answer has almost no gap, and it's useless. What counts is the error on new data: 3% there is better than 20%, even if the training errors are 0% and 20%. The gap only tells you what to try next.`],
["Cross-validation stops a model from overfitting", `By itself it only measures. It helps because you can then choose the model that overfits less. But the more you try, the more luck is in the winner's score. Take 200 models that only flip coins, and 100 yes-or-no questions: the best of them gets about 64 right. So keep a test set for the end.`],
["The gap between the two errors is the variance", `It's a hint, not a measurement. Variance tells you how much the answers change when the model learns from other examples. To measure it, you'd have to train it on several samples, as in the example with Mia. There, <i>own</i> has a gap of 8 between its two errors (0 and 8), but a variance of 4.`],
["More data always helps against overfitting", `Only if it brings something new. 10,000 pictures from one video are worth little more than a few photos. And if every cow in your data stands on grass, more photos like these don't teach the model what a cow on a beach looks like. So look for new places, days and people.`]]});
