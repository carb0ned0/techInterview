// ==== ml.boosting ====
MORE({id:"ml.boosting",
wk:{t:"How long do you wait for a table? Small trees add it up",
h:`<p>One evening, a small restaurant wrote down how many minutes its guests had to wait for a table. The hours are <code>[17, 18, 19, 20, 21, 22]</code>, the waits <code>[0, 16, 40, 32, 20, 12]</code>. How long will guests wait tomorrow? Use only small trees that ask a single question, such as "is it later than 17 h?".</p>`,
steps:[
["1. The obvious way: one big tree", `<p>Let one tree go on asking until every hour has a leaf of its own. Then all six numbers are exactly right. But at 19 h, a group of twelve had come in without booking. That was chance, and the tree has learned it as if it were a rule. For the next evening it says 40 minutes again, and the real wait is 28.</p>
<p>The other extreme is one number for all hours: the average, 20 minutes. Chance can't fool it, but it knows nothing about the hours.</p>`],
["2. Small steps, and what to carry along", `<p>Start with the average and make it better bit by bit. Carry along <b>one guess for each hour</b>. The <b>gap</b> is what is still missing: the real wait minus the guess. (The official name is residual.)</p>
<p>Now the main idea: the next tree doesn't learn the waiting times. <b>It learns the gaps.</b> Then half of what it says is added to the guesses. This half is the <b>learning rate</b>. Real models usually take smaller steps, often 0.1 or less.</p>`],
["3. The first tree", `<p>At the start every guess is 20, so the gap at 17 h is 0 − 20 = −20, and at 19 h it's 40 − 20 = 20.</p>
<p>A tree with one question cuts the evening in two. For each side it says the average gap of that side. It tries all five cuts and keeps the one whose answers are closest to the gaps. To measure that, take the difference between gap and answer for each hour, square it, and add up all six. The cut after 17 h leaves 544, the one after 18 h leaves 592, and the others leave more than 900. The smallest number wins.</p>
<table class="trace"><tr><th>hour</th><th>wait</th><th>gap</th><th>tree</th><th>guess</th></tr>
<tr><td>17</td><td>0</td><td>−20</td><td>−20</td><td>10</td></tr>
<tr><td>18</td><td>16</td><td>−4</td><td>4</td><td>22</td></tr>
<tr><td>19</td><td>40</td><td>20</td><td>4</td><td>22</td></tr>
<tr><td>20</td><td>32</td><td>12</td><td>4</td><td>22</td></tr>
<tr><td>21</td><td>20</td><td>0</td><td>4</td><td>22</td></tr>
<tr><td>22</td><td>12</td><td>−8</td><td>4</td><td>22</td></tr></table>
<p>After 17 h, the gaps −4, 20, 12, 0 and −8 have the average 4. Half of that is 2, so the guess goes from 20 to 22. At 17 h it goes from 20 to 10.</p>`],
["4. The next trees learn the new gaps", `<p>At 17 h the gap is now 0 − 10 = −10, and at 19 h it's 40 − 22 = 18. With these new gaps, another cut is the best one. "Left" is what the tree says up to the cut, "right" is what it says after it:</p>
<table class="trace"><tr><th>tree</th><th>cut after</th><th>left</th><th>right</th></tr>
<tr><td>1</td><td>17 h</td><td>−20</td><td>4</td></tr>
<tr><td>2</td><td>18 h</td><td>−8</td><td>4</td></tr>
<tr><td>3</td><td>20 h</td><td>4</td><td>−8</td></tr></table>
<p>And these are the guesses after each tree:</p>
<table class="trace"><tr><th>hour</th><th>wait</th><th>tree 1</th><th>tree 2</th><th>tree 3</th></tr>
<tr><td>17</td><td>0</td><td>10</td><td>6</td><td>8</td></tr>
<tr><td>18</td><td>16</td><td>22</td><td>18</td><td>20</td></tr>
<tr><td>19</td><td>40</td><td>22</td><td>24</td><td>26</td></tr>
<tr><td>20</td><td>32</td><td>22</td><td>24</td><td>26</td></tr>
<tr><td>21</td><td>20</td><td>22</td><td>24</td><td>20</td></tr>
<tr><td>22</td><td>12</td><td>22</td><td>24</td><td>20</td></tr></table>
<p>Each tree knows only one cut. But their sum goes up, up again and then down, like the real evening. None of them could do that alone.</p>`],
["5. The code", `<pre><code class="py">from statistics import fmean

def best_cut(xs, gaps):
    options = []
    for cut in sorted(set(xs))[:-1]:
        left = [g for x, g in zip(xs, gaps) if x &lt;= cut]
        right = [g for x, g in zip(xs, gaps) if x &gt; cut]
        l, r = fmean(left), fmean(right)
        squares = (sum((g - l) ** 2 for g in left)
                   + sum((g - r) ** 2 for g in right))
        options.append((squares, cut, l, r))
    return min(options)[1:]

def boost(xs, ys, trees, rate=0.5):
    guess = [fmean(ys)] * len(xs)
    for _ in range(trees):
        gaps = [y - g for y, g in zip(ys, guess)]
        cut, l, r = best_cut(xs, gaps)
        guess = [g + rate * (l if x &lt;= cut else r)
                 for x, g in zip(xs, guess)]
    return guess

hours = [17, 18, 19, 20, 21, 22]
waits = [0, 16, 40, 32, 20, 12]
boost(hours, waits, 3)  # -&gt; [8.0, 20.0, 26.0, 26.0, 20.0, 20.0]</code></pre>
<p>Keep the average and the trees: that is the whole model. Each tree is just a cut and two numbers. For a new hour, start with the average and add half of what each tree says.</p>`],
["6. When to stop", `<p>The next evening the waits are <code>[4, 20, 28, 28, 24, 16]</code>. The trees have never seen these numbers. By how many minutes are the guesses wrong, on average?</p>
<table class="trace"><tr><th>trees</th><th>first evening</th><th>next evening</th></tr>
<tr><td>0</td><td>10.7</td><td>6.7</td></tr>
<tr><td>1</td><td>9.3</td><td>4.7</td></tr>
<tr><td>3</td><td>6.7</td><td>2.7</td></tr>
<tr><td>5</td><td>5.0</td><td>1.2</td></tr>
<tr><td>8</td><td>3.3</td><td>2.1</td></tr>
<tr><td>20</td><td>1.0</td><td>4.3</td></tr>
<tr><td>60</td><td>0.0</td><td>5.3</td></tr></table>
<p>For the first evening, the average miss shrinks to almost 0. For the next one it shrinks until tree 5. From there on it grows, apart from tiny dips. The later trees learn what was special about the first evening, above all the group of twelve. So keep the first five trees. That is <b>early stopping</b>. They are wrong by 1.2 minutes on the next evening, the big tree from step 1 by 5.3.</p>`],
["7. Cost, and the cases to test", `<p>For every cut, this code adds up all n numbers again: O(n²) for each tree. If the rows are sorted, you can move the cut row by row and only correct the two sums. Then such a small tree costs O(n) for each column. Libraries often put the values into bins as well, so that there are fewer cuts to try.</p>
<ul><li><b>The same wait at every hour.</b> All gaps are 0, so every tree says 0.</li>
<li><b>A rate of 1.</b> After three trees, the guess for 17 h is a wait of −4 minutes. Big steps go too far.</li>
<li><b>Only one hour in the data.</b> Nothing can be cut, and <code>min</code> fails on an empty list. Then the average is the answer.</li></ul>`]]},
faq:[
["The sum is a number. How does boosting answer yes or no?", `<p>The trees add up a score. Each one moves it up or down. At the end, the sigmoid function turns it into a probability: a score of 0 means 50%, a score of 2 means 88%. The gap is then the real answer, 1 or 0, minus the probability. Say a customer did cancel, and the model said 30%. Then the next tree gets 1 − 0.3 = 0.7 as its target.</p>`],
["Why small trees here, but deep ones in a random forest?", `<p>In a forest each tree has to give a whole answer, so it needs many questions. The average then evens out the mistakes of the single trees. In boosting, a tree only adds a correction. A deep one would learn almost everything at once, even what was only chance. But one question is often too little: such trees can't learn that "young" and "lives far away" only matter together. With three levels, each answer can depend on up to three features at once.</p>`],
["What does XGBoost do that this example doesn't?", `<p>The idea is the same, but it's more careful and much faster. A leaf doesn't say the plain average. With squared error, it says the sum of its gaps divided by (number of rows + λ). With λ = 1, the default, a single row with a gap of 10 counts as 5, and a hundred such rows as 9.9. So a few odd rows have less power. XGBoost also uses how curved the loss is, deals with missing values, and looks for cuts on all processor cores.</p>`],
["Do I have to fill in missing values first?", `<p>With XGBoost, LightGBM and CatBoost, usually not. In the first two, every cut also learns on which side the rows without a value fit better. So a missing value can even help, for example when it means "has never ordered". But find out why a value is missing. If it was missing in the training data for another reason than today, the model has learned the wrong thing.</p>`],
["The error on new data goes up once. Do I stop at once?", `<p>No, it often jumps a little from tree to tree. Wait until there has been no new best value for, say, 50 trees, and then go back to the best point. This waiting time is called patience, in XGBoost <code>early_stopping_rounds</code>. With a smaller learning rate, wait longer. And don't report the error on these rows as your result. They helped to choose the number of trees, so measure on rows that nobody has used yet.</p>`]],
myth:[
["At a rate of 0.1, the gap is closed after ten steps", `Each tree takes away 10% of what is <b>left</b>, so the steps get smaller and smaller. Even if every tree finds the gap of a row exactly, 35% of it is left after 10 trees. It takes 44 trees to get below 1%.`],
["Each new tree looks only at the rows that went wrong", `It looks at all rows, or at a random part of them. A row that already fits has a gap near 0. That is a target too: it tells the tree to leave this row alone. Giving the wrong rows more weight is the idea of AdaBoost, an older method.`],
["The trees are trained with gradient descent, like a neural network", `Nothing inside a tree is moved step by step along a gradient. The gradient only says in which direction each guess should go, and the next tree learns that. With squared error, this direction is the gap itself. The trees still find their cuts by trying them out.`],
["Trees that wait for each other can't use many processor cores", `One tree does have to wait for the one before. But inside a tree, many cuts in many columns have to be tried, and the cores can share this work. That's how XGBoost and LightGBM use them.`]]});
// ==== ml.pca ====
MORE({id:"ml.pca",
wk:{t:"Legs and arms, but only one number on the label",
h:`<p>A shop sells pyjamas, and the label has room for a single number: the size. But a pyjama has to fit both legs and arms. Five people were measured, in cm. Legs: <code>[71, 74, 80, 86, 89]</code>. Arms: <code>[52, 58, 60, 62, 68]</code>. Which one number says the most about both?</p>`,
steps:[
["1. The obvious way: leave one of them out", `<p>Print only the leg length, and give every pyjama the average arm, 60 cm. For the first person, the sleeves are 8 cm too long. For the last one, they are 8 cm too short.</p>
<p>But look at the numbers again: people with longer legs have longer arms too. The two columns say almost the same thing. So one number could be enough, if it's made from both.</p>`],
["2. What to carry along: distances from the middle", `<p>First subtract the averages, 80 and 60. Now each person is a point around the middle. The first one is at (−9, −8), the last one at (9, 8).</p>
<p>How different are these people? Square all the distances from the average and add them up: 234 for the legs, 136 for the arms, 370 together. Call this the <b>spread</b>. The one number should keep as much of it as it can. (Divide it by the number of people, or by one less, and you get the variance.)</p>`],
["3. An arrow turns two numbers into one", `<p>Draw the five points on paper, and an arrow through the middle. Every point throws a shadow straight onto the arrow, at a right angle. The place where the shadow falls is its one number. For an arrow that goes 0.8 to the right and 0.6 up, that is <code>0.8·legs + 0.6·arms</code>, both measured from the middle. (0.8² + 0.6² = 1, so this arrow has the length 1. A longer one would only make all numbers bigger.)</p>
<p>Now turn the arrow. At 0° it points along the legs, at 90° along the arms. How much spread do the shadows keep?</p>
<table class="trace"><tr><th>arrow</th><th>kept</th><th>share</th></tr>
<tr><td>0°</td><td>234</td><td>63%</td></tr>
<tr><td>20°</td><td>331</td><td>89%</td></tr>
<tr><td>37°</td><td>360</td><td>97%</td></tr>
<tr><td>60°</td><td>306</td><td>83%</td></tr>
<tr><td>90°</td><td>136</td><td>37%</td></tr>
<tr><td>127°</td><td>10</td><td>3%</td></tr></table>
<p>The best arrow is at about 37°, and that is the one with 0.8 and 0.6. It's called the <b>first principal component</b>. Its share is the explained-variance ratio.</p>`],
["4. From two numbers to one, and back", `<p>Now everybody gets a size. For the first person: 0.8 · (−9) + 0.6 · (−8) = −12. To get back, start at the averages and go 12 steps against the arrow: 80 − 12 · 0.8 = 70.4 cm for the legs, and 60 − 12 · 0.6 = 52.8 cm for the arms.</p>
<table class="trace"><tr><th>legs</th><th>arms</th><th>size</th><th>back</th></tr>
<tr><td>71</td><td>52</td><td>−12</td><td>70.4, 52.8</td></tr>
<tr><td>74</td><td>58</td><td>−6</td><td>75.2, 56.4</td></tr>
<tr><td>80</td><td>60</td><td>0</td><td>80, 60</td></tr>
<tr><td>86</td><td>62</td><td>6</td><td>84.8, 63.6</td></tr>
<tr><td>89</td><td>68</td><td>12</td><td>89.6, 67.2</td></tr></table>
<p>One number on the label, and no leg or arm is more than 2 cm off. That's good enough for pyjamas.</p>`],
["5. The code", `<pre><code class="py">from math import cos, radians, sin

def centre(xs):
    middle = sum(xs) / len(xs)
    return [x - middle for x in xs]

def spread(xs, ys, angle):
    right, up = cos(radians(angle)), sin(radians(angle))
    return sum((right * x + up * y) ** 2 for x, y in zip(xs, ys))

def best_arrow(xs, ys):
    xs, ys = centre(xs), centre(ys)
    total = sum(x * x for x in xs) + sum(y * y for y in ys)
    angle = max(range(180), key=lambda a: spread(xs, ys, a))
    return angle, round(spread(xs, ys, angle) / total, 3)

legs = [71, 74, 80, 86, 89]
arms = [52, 58, 60, 62, 68]
best_arrow(legs, arms)  # -&gt; (37, 0.973)</code></pre>
<p>180 directions are enough: after half a turn, the arrow lies on the same line again.</p>`],
["6. The widest shadow is also the smallest loss", `<p>For each person, three lines make a triangle with a right angle: from the middle to the point, from the middle to the shadow, and from the shadow to the point. So Pythagoras tells you what happens to the squares:</p>
<table class="trace"><tr><th>person</th><th>all</th><th>kept</th><th>lost</th></tr>
<tr><td>1</td><td>145</td><td>144</td><td>1</td></tr>
<tr><td>2</td><td>40</td><td>36</td><td>4</td></tr>
<tr><td>3</td><td>0</td><td>0</td><td>0</td></tr>
<tr><td>4</td><td>40</td><td>36</td><td>4</td></tr>
<tr><td>5</td><td>145</td><td>144</td><td>1</td></tr>
<tr><td>sum</td><td>370</td><td>360</td><td>10</td></tr></table>
<p>"All" stays the same, however you turn the arrow. So the arrow that keeps the most is also the one that loses the least. That's why books explain PCA in two ways: "the direction with the most variance" and "the line that is closest to all points". It's the same line.</p>`],
["7. How programs find it, and the cases to test", `<p>With two columns you can try all directions. With 20,000 genes you can't. But there is a way to recognise the best arrow. Write the sums into a small table: [[234, 168], [168, 136]], where 168 is the sum of legs times arms. (Divided in the same way, it's the covariance matrix.) Multiply it by the arrow (0.8, 0.6), and you get (288, 216). That's the same direction, 360 times as long. So the arrow is an <b>eigenvector</b> of this table, and its eigenvalue, 360, is the spread it keeps. Programs can look for such arrows. With n rows and d columns, that costs about n·d² + d³. If there are more columns than rows, as with the genes, the SVD of the data finds the same arrows for about n²·d.</p>
<ul><li><b>Legs in mm, arms in cm.</b> The people are the same, but now the best arrow is at 4°, almost only legs. If the units differ, standardise first.</li>
<li><b>All points on one line.</b> The share must be 100%.</li>
<li><b>Five people with the same lengths.</b> The spread is 0, and the code divides by zero.</li></ul>`]]},
faq:[
["Isn't this the same as the regression line?", `<p>No, though both draw a line through the points. Regression wants to guess one column from the other. So it only looks at how far each point is above or below the line. PCA has nothing to guess. It takes the shortest way to the line and treats all columns alike. For the pyjamas, the regression line rises by 0.72 cm for each cm of leg, the PCA line by 0.75. Swap legs and arms, and regression gives another line, PCA the same one.</p>`],
["Should I standardise every time?", `<p>If the columns have different units, yes. If they share a unit, and more spread really means more information, better not. Think of small pictures of handwritten digits. The pixels at the edge are almost always white, and only a speck of dust changes them. After standardising, this dust counts as much as the pen strokes in the middle. If you aren't sure, try both.</p>`],
["My plot is a mirror image of my colleague's. Who is wrong?", `<p>Nobody. An arrow and its opposite lie on the same line: (0.8, 0.6) and (−0.8, −0.6) keep the same spread. Which one you get can depend on the program and its version. The distances between the points are the same in both plots. So don't read anything into plus or minus. To compare two runs, fix a rule, for example: the largest weight must be positive.</p>`],
["300 patients, 20,000 genes: how many components are there?", `<p>At most 299 that have any spread. Two points always lie on one line, three on a flat sheet, and 300 points need at most 299 directions. So the limit is the number of columns or the number of rows minus one, whichever is smaller. If you keep all 299, you have lost nothing about these 300 patients, and a model gets 299 numbers for each instead of 20,000.</p>`],
["What does a component mean? Can I give it a name?", `<p>Look at its weights, one for each column. The first arrow of the pyjamas is (0.8, 0.6). Both columns count, with the same sign, so you could call it "size". The second one, at a right angle, is (−0.6, 0.8). It's high for people whose arms are long for their legs: call it "proportion". With thousands of genes, every component is a mix of them all, and a name is often only a guess.</p>`]],
myth:[
["With 10 components, I only have to measure 10 things", `Every component is a mix of all the columns. To work out the 10 numbers for a new patient, you still have to measure all 20,000 genes. If you want to measure less, choose some of the columns instead. That's called feature selection.`],
["Components are uncorrelated, so they are independent", `PCA only removes relations that follow a straight line. Take points on a circle: left-right and up-down have a correlation of 0. But if a point is all the way to the right, you know exactly how high it is. So one still tells you about the other.`],
["PCA smooths out strange points", `One of them can take over, because distances are squared. Type 800 cm instead of 80 for one person's legs. Then the first component points along the legs, and its share is more than 99%, just because of this one mistake. So look for such points before you start.`],
["PCA finds the groups in my data", `It looks for spread and knows nothing about groups. If two groups differ in a direction with little spread, they lie on top of each other in the picture. If you see groups there, that's a good hint. If you see none, that proves nothing.`]]});
// ==== ml.recsys ====
MORE({id:"ml.recsys",
wk:{t:"A multiplication table with holes: guess the missing ratings",
h:`<p>Four people have rated films, from −2 (awful) to 2 (great). A question mark means "not seen yet". The data is invented:</p>
<table class="trace"><tr><th></th><th>Space</th><th>Moon</th><th>Kiss</th><th>Roses</th></tr>
<tr><td>Ana</td><td>2</td><td>2</td><td>−2</td><td>?</td></tr>
<tr><td>Ben</td><td>−2</td><td>?</td><td>2</td><td>1</td></tr>
<tr><td>Kim</td><td>?</td><td>1</td><td>−1</td><td>−1</td></tr>
<tr><td>Sam</td><td>−1</td><td>−1</td><td>?</td><td>1</td></tr></table>
<p>The films are called Space War, Moon Base, First Kiss and Red Roses. You can guess what they are about. The computer can't: it sees only the numbers. Should it show Space War to Kim?</p>`,
steps:[
["1. The obvious way: the film's average", `<p>Space War got 2, −2 and −1. That's −0.33 on average, so better not. But look at Kim's row: a plus for the other space film, and a minus for both love stories. Kim seems to like exactly what Space War offers.</p>
<p>The average says what everybody thinks. It says nothing about Kim.</p>`],
["2. What to carry along: a number for each person and film", `<p>Suppose that every person has a hidden number, every film has one too, and a rating is <b>person × film</b>. Then the ratings are a multiplication table, and somebody has rubbed out a few fields. You can fill them in again as soon as you know the number of the row and the number of the column.</p>
<p>The numbers may be negative, and minus times minus makes plus. So people with a minus like the films with a minus. That's how a single number can say on which side somebody stands.</p>
<p>So carry along 4 numbers for the people and 4 for the films.</p>`],
["3. If you knew one side, the other would be easy", `<p>Say you knew the films' numbers. Which number fits Ana best? The one that comes closest to her ratings when you multiply it by the films' numbers. There is a formula for it. Take only the films she has seen: add up film × rating, and divide by the sum of film × film. (It's the slope of the best line through zero.)</p>
<p>If you knew the people's numbers, you would get the films' numbers in the same way. At the start you know neither. So begin with a guess: Space War gets 1, the other films get 0. Then work out the people, then the films, then the people again. The method is called <b>alternating least squares</b>.</p>`],
["4. Trace it", `<p>Round 1, people: only Space War counts, because the other films are at 0. So Ana gets 2, Ben −2 and Sam −1. Kim hasn't seen it and stays at 0 for now.</p>
<p>Round 1, films: Moon Base has ratings from Ana, Kim and Sam. 2 · 2 + 0 · 1 + (−1) · (−1) = 5, and 2² + 0² + (−1)² = 5. That makes 5 / 5 = 1.</p>
<table class="trace"><tr><th></th><th>round 1</th><th>round 2</th><th>round 3</th></tr>
<tr><td>Ana</td><td>2.00</td><td>2.00</td><td>2.02</td></tr>
<tr><td>Ben</td><td>−2.00</td><td>−1.95</td><td>−1.91</td></tr>
<tr><td>Kim</td><td>0.00</td><td>1.10</td><td>1.11</td></tr>
<tr><td>Sam</td><td>−1.00</td><td>−1.10</td><td>−1.11</td></tr>
<tr><td>Space</td><td>1.00</td><td>1.00</td><td>1.00</td></tr>
<tr><td>Moon</td><td>1.00</td><td>0.97</td><td>0.96</td></tr>
<tr><td>Kiss</td><td>−1.00</td><td>−1.00</td><td>−1.00</td></tr>
<tr><td>Roses</td><td>−0.60</td><td>−0.67</td><td>−0.68</td></tr></table>
<p>In round 2, Kim gets a number from the other three films. After round 3, hardly anything changes.</p>`],
["5. The code", `<pre><code class="py">N = None
ratings = [[ 2,  2, -2,  N],  # Ana
           [-2,  N,  2,  1],  # Ben
           [ N,  1, -1, -1],  # Kim
           [-1, -1,  N,  1]]  # Sam

def fit(known, row):
    pairs = [(x, r) for x, r in zip(known, row) if r is not None]
    return (sum(x * r for x, r in pairs)
            / (sum(x * x for x, _ in pairs) or 1))

def learn(ratings, rounds):
    films = [1] + [0] * (len(ratings[0]) - 1)
    for _ in range(rounds):
        people = [fit(films, row) for row in ratings]
        films = [fit(people, column) for column in zip(*ratings)]
    return people, films

people, films = learn(ratings, 10)
round(people[2] * films[0], 1)  # -&gt; 1.1</code></pre>
<p>The last line is Kim (row 2) times Space War (column 0). <code>zip(*ratings)</code> turns the table, so that you go through it by columns. And <code>or 1</code> avoids a division by zero when nothing is known yet.</p>`],
["6. Fill the holes", `<p>Now multiply each person by each film. The bold numbers were the holes:</p>
<table class="trace"><tr><th></th><th>Space</th><th>Moon</th><th>Kiss</th><th>Roses</th></tr>
<tr><td>Ana</td><td>2.0</td><td>1.9</td><td>−2.0</td><td><b>−1.4</b></td></tr>
<tr><td>Ben</td><td>−1.9</td><td><b>−1.8</b></td><td>1.9</td><td>1.3</td></tr>
<tr><td>Kim</td><td><b>1.1</b></td><td>1.1</td><td>−1.1</td><td>−0.8</td></tr>
<tr><td>Sam</td><td>−1.1</td><td>−1.1</td><td><b>1.1</b></td><td>0.8</td></tr></table>
<p>Kim gets 1.1 for Space War, so show it. And no known rating is off by more than 0.3.</p>
<p>Look at the films' numbers once more: the space films have a plus, the love stories a minus. Nobody told the program about genres. It found them because the same people like the same films. And the big table has become two short lists that you multiply. That's why the method is called <b>matrix factorisation</b>.</p>`],
["7. The real size, and the cases to test", `<p>With 20 million customers and 5 million products, the table has 100 trillion fields, and nearly all are empty. But a round only looks at the known ratings, and at each of them twice. Every row is a small task of its own, so many computers can share the work. And real systems don't give everybody one number, but 64, for example. Then a rating is a dot product, and there is room for many kinds of taste.</p>
<ul><li><b>A new person without ratings.</b> The number is 0, and so is every guess. That's the cold start.</li>
<li><b>Stars from 1 to 5.</b> Without a minus, nobody can stand on the other side. Add 3 to every rating here, and Kim's guess for Space War is only 2.1. So subtract the average of all ratings first, and add it again at the end: then it's 4.2.</li>
<li><b>All films start at 0.</b> Then nothing ever changes. So programs start with random numbers.</li>
<li><b>Unlucky random numbers.</b> In a test with 200 random starts, 26 went wrong: one guess ran away, further with every round. After 300 rounds it was above 1,800 or below −1,800, on a scale from −2 to 2. Add 0.5 to the bottom of the fraction, and all 200 end well. This keeps the numbers small, and it's called regularisation.</li></ul>`]]},
faq:[
["My shop has only clicks and purchases, no stars. Does it still work?", `<p>Yes, that's the usual case. A purchase is a strong yes, a click a weak one. The difficult part is the no: people who didn't buy a book may dislike it, or they never saw it. So training takes real purchases as yes, and random products as "probably no". For one person most random products really are of no interest, so this works well. Also write down what you have shown. "Seen and skipped" says more than "never seen".</p>`],
["User-based or item-based: which one do shops prefer, and why?", `<p>Usually item-based. A large shop often has more customers than products, so there are fewer pairs of products to compare. And these pairs change slowly: who buys a tent needs a sleeping bag, this year and next year. A customer's list changes with every purchase. So the shop can work out similar products at night and only look them up during the day. It can also give a reason: "because you bought a tent".</p>`],
["What is the difference between recall@k and NDCG@k?", `<p>Both look at the first k places. Recall@k asks what share of the good items is among them. The order doesn't matter. NDCG@k also asks where they are: the higher up, the better. Say there are two good items. Once they are in places 1 and 2, once in places 9 and 10. Recall@10 is 100% both times, but NDCG@10 falls from 1 to 0.36. So recall suits the first stage, NDCG the ranking.</p>`],
["I bought a washing machine. Why do I now see ten more of them?", `<p>The model has learned that people who look at one washing machine look at others too. That was right until you bought one. It doesn't know that one is enough for years, while coffee runs out every month. The shop has to tell it: with a feature, such as "how often do people buy this again?", or with a rule in the last step, the re-ranking.</p>`],
["Can't I just ask a large language model?", `<p>It can help. It understands descriptions, so it can place a new product next to similar ones, or put a short list of 20 in order. But on its own it knows neither what your customers bought last week nor what is in stock, and millions of products don't fit into a prompt. It's also slow and expensive for every page view. So today it's mostly a helper inside the pipeline, not a replacement for it.</p>`]],
myth:[
["The better it guesses the stars, the better the recommendations", `You see ten films, not ten thousand. If film number 4,000 is guessed half a star too low, nobody notices. What counts is which films come first. So measure the list, with recall@k or NDCG@k, and not the average error over all films.`],
["Dot product and cosine similarity give the same list", `That's only certain if all the items' vectors have the same length. The dot product also rewards long vectors, and popular items often get long ones. So with the dot product you tend to see more bestsellers, and with cosine more rare items.`],
["A bestseller list isn't a real recommender", `It's the first one to beat, and for new customers that is surprisingly hard. If your model doesn't do better than "what most people buy", it isn't worth its cost. So build the bestseller list first and compare everything with it.`],
["A recommender has to know my age and where I live", `What you have done usually says more than who you are. Two people of the same age in the same street can have opposite tastes. Five films that you liked say a lot. Age and place mostly help at the start, when nothing else is known.`]]});
// ==== ml.rl ====
MORE({id:"ml.rl",
wk:{t:"A crumb now or a cheese later: how the news travels back",
h:`<p>A mouse lives in a corridor with five rooms. It starts in room 1 and goes left or right, one room at a time. When it eats, the run is over. (In the books, a run is called an episode.)</p>
<table class="trace"><tr><th>room</th><th>0</th><th>1</th><th>2</th><th>3</th><th>4</th></tr>
<tr><td></td><td>crumb</td><td>start</td><td></td><td></td><td>cheese</td></tr>
<tr><td>points</td><td>1</td><td></td><td></td><td></td><td>10</td></tr></table>
<p>The crumb brings 1 point, the cheese 10. The mouse knows nothing about this. How does it find out that it should go right?</p>`,
steps:[
["1. The obvious way: do again what worked", `<p>In its first run the mouse goes left, finds the crumb and gets 1 point. That worked, so it goes left again, and again. After ten runs it has 10 points. With the cheese it would have 100, but it never finds out that there is one.</p>
<p>Then try every route and keep the best? Here that's easy. But take a maze with 20 crossings, one after the other, and two doors at each. That makes more than a million routes.</p>`],
["2. What to carry along: a note at every door", `<p>Don't keep whole routes. In each room, hang a note at <b>each door</b>. It says: "Go through here, then do your best, and you will get about so many points." The maze with a million routes needs only 40 notes.</p>
<p>Such a number is called a <b>Q-value</b>. At the start, all notes say 0. In each room, the mouse takes the door with the best note. But now and then it takes another one, just to see what is there. That's called <b>exploring</b>.</p>`],
["3. What to write on the note", `<p>Once the mouse has gone through a door, it knows two things: the points it got, and what the notes in the new room say. Now it writes a new note for the door it has just used:</p>
<p><code>points + 0.9 · best note in the new room</code></p>
<p>If the run is over, there is no new room. Then it writes only the points. The 0.9 is the discount γ: what comes one step later counts 10% less.</p>`],
["4. Trace it", `<p>In run 1 the mouse goes left. In the next three runs, it explores to the right. The table shows the notes after each run. "2 →" is the note in room 2 at the door to the right. (2 ← and 3 ← are left out. The mouse never goes back, so they stay at 0.)</p>
<table class="trace"><tr><th>run</th><th>route</th><th>1 ←</th><th>1 →</th><th>2 →</th><th>3 →</th></tr>
<tr><td>1</td><td>←</td><td>1</td><td>0</td><td>0</td><td>0</td></tr>
<tr><td>2</td><td>→→→</td><td>1</td><td>0</td><td>0</td><td>10</td></tr>
<tr><td>3</td><td>→→→</td><td>1</td><td>0</td><td>9</td><td>10</td></tr>
<tr><td>4</td><td>→→→</td><td>1</td><td>8.1</td><td>9</td><td>10</td></tr></table>
<p>After run 2, only the last door knows about the cheese. In run 3 the mouse comes from room 2 into room 3 and sees a 10 there. So the door it has just used gets 0.9 · 10 = 9. In run 4 the news reaches room 1: 0.9 · 9 = 8.1. That's more than 1. From now on, the mouse goes right by itself.</p>
<p>So the news travels back one room per run. That's how an early step gets its share of a late reward.</p>`],
["5. The code", `<pre><code class="py">FOOD = {0: 1, 4: 10}    # room: points

def learn(runs, gamma=0.9):
    note = {(room, door): 0 for room in (1, 2, 3) for door in "LR"}
    for doors in runs:
        room = 1
        for door in doors:
            new = room + (1 if door == "R" else -1)
            if new in FOOD:    # the run is over
                note[room, door] = FOOD[new]
            else:              # no points on the way
                best = max(note[new, "L"], note[new, "R"])
                note[room, door] = gamma * best
            room = new
    return note

note = learn(["L", "RRR", "RRR", "RRR"])
[note[1, "L"], round(note[1, "R"], 2)]  # -&gt; [1, 8.1]</code></pre>
<p>Here the routes are given, so that you can follow them. A real agent chooses its doors itself: mostly the best note, sometimes a random door.</p>`],
["6. How patient is the mouse?", `<p>The same four runs with other values of γ, and the two notes in room 1:</p>
<table class="trace"><tr><th>γ</th><th>left</th><th>right</th><th>it goes</th></tr>
<tr><td>0.9</td><td>1</td><td>8.1</td><td>right</td></tr>
<tr><td>0.5</td><td>1</td><td>2.5</td><td>right</td></tr>
<tr><td>0.3</td><td>1</td><td>0.9</td><td>left</td></tr></table>
<p>With 0.3, the cheese counts less than the crumb, because it comes two steps later: 10 · 0.3 · 0.3 = 0.9. So γ is not a detail. It's a part of what you ask the program to do.</p>`],
["7. Cost, and the cases to test", `<p>Each step changes a single note, and you store one number for each room and door. In chess there are far too many positions for that. There, a neural network can take the place of the notes: it looks at a position and estimates its value.</p>
<ul><li><b>Chance.</b> If there is cheese only on some days, one run says little. Then don't replace the old note. Move it a part of the way, for example 10%. That's the learning rate α.</li>
<li><b>All notes start at 10 instead of 0.</b> Now the crumb is a disappointment, so the mouse tries the other door by itself. It eats the crumb only once. All other runs end with the cheese, without a single random step. This is called an optimistic start.</li>
<li><b>A crumb of 9 points.</b> Then left is better: 9 is more than 8.1. The nearest big reward can be the right one.</li></ul>`]]},
faq:[
["A reward is a label too, isn't it? What's the difference?", `<p>A label says what the right answer would have been. A reward only says how good your own answer was. If you get 3 points, you don't know whether another move would have brought 10. And there is a second difference: what you see depends on what you do. A program that always turns left never gets any examples from the right. In supervised learning, the examples are there from the start.</p>`],
["Reward, return, value: which is which?", `<p>The reward is what you get for one step. The return is everything that comes from now on in one run, and later points count less. The value is the return that you can expect. In the example, the step from room 1 to room 2 has a reward of 0. But its value is 8.1, because the cheese follows two steps later. So a good move can bring nothing right now, or even cost something.</p>`],
["How do I choose γ?", `<p>Ask how many steps ahead the program has to look. A rule of thumb is 1 / (1 − γ): about 10 steps with 0.9, about 100 with 0.99. With 0.9, a reward that comes 50 steps later counts only 0.5%, so it's almost invisible. But closer to 1 isn't always better. Then each value depends on a long future, and learning gets slower and less steady. So choose it high enough that the program can see the goal, and not much higher.</p>`],
["Q-learning or policy gradient: when do I use which?", `<p>With a few separate actions, such as left and right, Q-learning fits well: it compares their values and takes the best. But a robot arm can turn by any angle, and nobody can compare endlessly many values. There, a policy gradient method lets the network choose the action directly. It also fits when the best plan is a mixture. In rock, paper, scissors, whoever always plays the same is easy to beat.</p>`],
["Why does it need so many tries?", `<p>It starts with nothing, and each run only teaches it something about the route it took. In a test, 1,000 simulated mice learned the corridor from the example, each with a random door one time in ten. About half of them needed more than 400 runs until they went to the cheese by themselves, although it's only three steps away. What helps: a simulation, where runs are cheap, some good examples to start from, or small points on the way. Choose those with care, or the program collects them and forgets the goal.</p>`]],
myth:[
["The same bonus for every step changes nothing", `In a task that can end, it can change everything. Give the mouse 2 points for each step. Now its best plan is to walk up and down between two rooms for ever and leave the cheese alone. Multiplying all rewards by 10 is different: that leaves the best plan as it is.`],
["A chatbot learns from my thumbs-up right away", `Usually nothing in the model changes while you chat. Such feedback may be collected and used later, when a new version is trained. Within one chat, it can react to what you write, because the chat so far is part of its input. The next chat starts without it, unless the app saves something.`],
["When it has learned enough, exploring is a waste", `Only if the world stays as it is. Prices, tastes and opponents change. A program that never tries anything else doesn't notice when a better way opens up. In such a world, keep a small share of random tries.`],
["The agent has to know how its world works", `Q-learning doesn't need that. It only sees: I was here, did this, got so many points, and now I'm there. This is called model-free. Methods that do have a model of the world, or learn one, can plan ahead and often need fewer tries. But if the model is wrong, so is the plan.`]]});
// ==== ml.mlsd ====
MORE({id:"ml.mlsd",
wk:{t:"Time for three more checks: which posts should a person look at?",
h:`<p>On a small social network, a model gives each new post a score from 0 to 1: how likely is it that the post is harmful? A second forecast says how many people will see it today. One person checks posts, and there is time for three more. Which three?</p>
<table class="trace"><tr><th>post</th><th>score</th><th>views</th></tr>
<tr><td>A</td><td>0.98</td><td>200</td></tr>
<tr><td>B</td><td>0.90</td><td>50</td></tr>
<tr><td>C</td><td>0.80</td><td>1,000</td></tr>
<tr><td>D</td><td>0.60</td><td>9,000</td></tr>
<tr><td>E</td><td>0.30</td><td>20,000</td></tr>
<tr><td>F</td><td>0.10</td><td>30,000</td></tr>
<tr><td>G</td><td>0.01</td><td>90,000</td></tr></table>`,
steps:[
["1. The obvious way: the highest scores first", `<p>Take A, B and C. The model is quite sure about them, so the person will find a lot of harmful posts.</p>
<p>But look at the views. All three together get only 1,250. And the person mostly confirms what the model knows already. Meanwhile, D and E reach thousands of people, and nobody checks them.</p>`],
["2. What to carry along: go back to the goal", `<p>What is the goal? Not "find many harmful posts", but "few people see something harmful". So count <b>harmful views</b>.</p>
<p>Post D brings 9,000 harmful views or none, and nobody knows which. With a chance of 0.60, that is 0.60 · 9,000 = 5,400 on average. So for each post, carry along one number: <b>score · views</b>. Call it the harm.</p>`],
["3. Trace it", `<p>The same posts, with the most harm at the top:</p>
<table class="trace"><tr><th>post</th><th>score · views</th><th>harm</th></tr>
<tr><td>E</td><td>0.30 · 20,000</td><td>6,000</td></tr>
<tr><td>D</td><td>0.60 · 9,000</td><td>5,400</td></tr>
<tr><td>F</td><td>0.10 · 30,000</td><td>3,000</td></tr>
<tr><td>G</td><td>0.01 · 90,000</td><td>900</td></tr>
<tr><td>C</td><td>0.80 · 1,000</td><td>800</td></tr>
<tr><td>A</td><td>0.98 · 200</td><td>196</td></tr>
<tr><td>B</td><td>0.90 · 50</td><td>45</td></tr></table>
<p>Check E, D and F in time, and you prevent 14,400 harmful views on average. With A, B and C it would be 1,041. The same three checks, and almost 14 times the effect.</p>
<p>F is a surprise: it's probably harmless. But if it isn't, 30,000 people see it. That's worth a look. The views alone don't work either: G has the most, and it's almost certainly fine.</p>`],
["4. What happens to the others?", `<p>A score isn't a decision. The team has to say what follows from it. For example:</p>
<ul><li><b>From 0.95: remove</b>, without a person. The team wants at most 5 of 100 such removals to be wrong. That's where the 0.95 comes from.</li>
<li><b>Time left: check</b>, the most harm first.</li>
<li><b>No time left, but at least 0.5: show less.</b> Fewer people see the post until somebody has looked at it.</li>
<li><b>Everything else: leave.</b></li></ul>
<p>Go through the posts in the order of step 3. "Left" is the number of checks that are left after this post:</p>
<table class="trace"><tr><th>post</th><th>score</th><th>left</th><th>action</th></tr>
<tr><td>E</td><td>0.30</td><td>2</td><td>check</td></tr>
<tr><td>D</td><td>0.60</td><td>1</td><td>check</td></tr>
<tr><td>F</td><td>0.10</td><td>0</td><td>check</td></tr>
<tr><td>G</td><td>0.01</td><td>0</td><td>leave</td></tr>
<tr><td>C</td><td>0.80</td><td>0</td><td>show less</td></tr>
<tr><td>A</td><td>0.98</td><td>0</td><td>remove</td></tr>
<tr><td>B</td><td>0.90</td><td>0</td><td>show less</td></tr></table>
<p>B stays online today, although it's harmful with a chance of 90%. But only 50 people would see it, and now even fewer do.</p>`],
["5. The code", `<pre><code class="py">POSTS = {"A": (0.98, 200), "B": (0.90, 50), "C": (0.80, 1000),
         "D": (0.60, 9000), "E": (0.30, 20000),
         "F": (0.10, 30000), "G": (0.01, 90000)}

def plan(posts, checks, sure=0.95, doubt=0.5):
    todo = {"remove": [], "check": [], "show less": [], "leave": []}
    def harm(post):
        score, views = posts[post]
        return score * views
    for post in sorted(posts, key=harm, reverse=True):
        score = posts[post][0]
        if score &gt;= sure:
            action = "remove"
        elif checks &gt; 0:
            action, checks = "check", checks - 1
        elif score &gt;= doubt:
            action = "show less"
        else:
            action = "leave"
        todo[action].append(post)
    return todo

plan(POSTS, 3)["check"]  # -&gt; ['E', 'D', 'F']</code></pre>
<p>The model isn't in here, only its scores. You can swap it for a better one, and these lines stay the same. But check the two limits again: another model may give the same posts quite different scores.</p>`],
["6. The same at real size", `<p>Why not let people check everything that the model marks (flags) as harmful? Take the 500 million posts a day from the start of the lesson. Say 1 in 1,000 is harmful. The model finds 90% of these, and it flags only 1% of the good posts by mistake. That sounds excellent.</p>
<table class="trace"><tr><th>posts</th><th>a day</th><th>flagged</th></tr>
<tr><td>harmful</td><td>500,000</td><td>450,000</td></tr>
<tr><td>good</td><td>499,500,000</td><td>4,995,000</td></tr>
<tr><td>all</td><td>500,000,000</td><td>5,445,000</td></tr></table>
<p>About 11 of 12 flagged posts are fine, because there are so many more good posts. And if one person checks 400 a day, you need more than 13,000 people. So you need both: an order, and limits.</p>
<p>The table also shows where to improve the model. With half as many false alarms, almost half of this work is gone.</p>`],
["7. Cost, and the cases to test", `<p>Sorting n posts takes O(n log n) steps, and that's cheap. What costs is people's time. Test these cases:</p>
<ul><li><b>The score isn't honest.</b> 0.6 must mean that about 6 of 10 such posts are harmful. That's called calibration. Without it, the harm is wrong too. So compare the scores with posts that people have judged.</li>
<li><b>Nobody knows the views yet.</b> A new post has none. Estimate them from the number of followers, and calculate again when the post begins to spread.</li>
<li><b>Not all harm is alike.</b> A threat against one person can't wait until it has many views. Such posts need a queue of their own. That's for people to decide, not for the model.</li>
<li><b>What nobody looks at.</b> If you only check the top of the list, you hardly learn what the model misses. Keep a few checks for posts picked at random.</li>
<li><b>A removed post was fine.</b> The author needs a way to object. Then a person looks at it, and the answer is a new label for the next training.</li></ul>`]]},
faq:[
["How do I divide the time in the interview?", `<p>Much as in other system design interviews. With 45 minutes, for example: 10 for the goal, the numbers and the metrics, 15 for a small but complete version from the data to the decision, 15 for the hardest parts, and 5 to sum up. Say this plan at the start. Before you go deeper, ask which part interests the interviewer most. So you won't be stuck in the model when the time is over.</p>`],
["There are no labels yet. Where do I get them?", `<p>Usually from several places. People label a few thousand examples with clear, written rules. Let two people judge the same posts: if they often disagree, make the rules clearer. Users give signals too, such as reports. These are cheap, but some people report whatever they don't like. And a large language model can suggest labels for people to check. In the interview, say what is wrong with each source.</p>`],
["Shadow, canary, A/B test: what's the difference?", `<p>They answer different questions, usually in this order. Shadow: the new model runs along, but nobody gets its answers. Is it fast enough, and how often does it disagree with the old one? Canary: a small share of the users really gets it. Does anything break? A/B test: two groups, for as long as planned. Is it better for the users? The first two look for damage. The last one looks for a benefit.</p>`],
["Can't I just use a large language model for this?", `<p>To start with, often yes. You need no training data of your own, and it copes with many kinds of text. But work out the numbers: 500 million posts a day are about 5,800 per second, and each call costs time and money. So let a small model look at everything, and send only the doubtful posts on to the large one. The rest of the design stays the same: goal, test set, limits, monitoring.</p>`],
["What if I know nothing about the field?", `<p>Ask. Nobody knows every field, and good questions are a part of the task. Three of them nearly always help. How is it done today, without a model? That gives you the baseline. Who uses the result, and what do they do with it? And which mistake is worse: a false alarm or a miss? Then say aloud what you assume, so that the interviewer can correct you early.</p>`]],
myth:[
["No drift alarm, so the model is still good", `Such an alarm compares today's inputs with those from the training. But sometimes the inputs look the same and their meaning changes: a harmless word becomes an insult. Then the alarm stays silent. You need fresh labels to see it. So let people judge a random sample every day, big enough to hold some harmful posts too.`],
["It's right in 94% of the cases, so it works for everyone", `Suppose 95% of the posts are in one language, and there it's right in 96% of the cases. In a second language it's only 60%. Together that is still about 94%. So measure the groups one by one. A big group can hide a small one.`],
["With a person at the end, the system is safe", `People who see a score tend to follow it, above all after hours of the same work. Then they only confirm the model. So give them enough time, hide the score for some of the posts, and count how often they decide against it.`],
["When the model is live, the old rules can go", `Keep a few. A rule can stop a new trick on the same day, long before a new model is trained. You can explain it in one sentence. And it can take over when the model fails or answers too late.`]]});
