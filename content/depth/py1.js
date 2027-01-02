// ==== py.start ====
MORE({id:"py.start",
wk:{t:"Swimming with friends: what does each one pay?",
h:`<p>Four friends go swimming. A ticket costs 4 pounds, and together they rent one big locker for 6 pounds. What does each one pay? Next week they will ask again, with other numbers.</p>`,
steps:[
["1. First without a computer", `<p>Do it by hand, and notice every step. Four tickets: 4 × 4 = 16 pounds. With the locker: 16 + 6 = 22 pounds. Shared by four: 22 ÷ 4 = 5.50 pounds each. These three steps are already the program. What is left is to write them down so exactly that nobody has to guess.</p>`],
["2. The quick way, and what is wrong with it", `<p>You can use Python like a calculator: <code>print((4 * 4 + 6) / 4)</code> shows 5.5, and that's right. Now a fifth friend joins. Which 4 do you change? Two of them mean friends, one means pounds, and nothing in the line tells you which. In a week, you won't remember it yourself.</p>`],
["3. Give every number a name", `<pre><code class="py">friends = 4
ticket = 4
locker = 6
total = friends * ticket + locker
each = total / friends
each  # -&gt; 5.5</code></pre><p>Now a fifth friend is one change, in one place. A line can use a name only after an earlier line has given it a value, so the order matters: <code>each</code> needs <code>total</code>, and <code>total</code> needs the first three.</p>`],
["4. Trace it", `<table class="trace"><tr><th>line</th><th>Python works out</th><th>and remembers</th></tr>
<tr><td>1</td><td>4</td><td>friends = 4</td></tr><tr><td>2</td><td>4</td><td>ticket = 4</td></tr><tr><td>3</td><td>6</td><td>locker = 6</td></tr>
<tr><td>4</td><td>4 * 4 + 6</td><td>total = 22</td></tr><tr><td>5</td><td>22 / 4</td><td>each = 5.5</td></tr></table>
<p>In every line, Python starts on the right of the <code>=</code>. It puts the value in the place of each name, calculates, and gives the result the name on the left.</p>`],
["5. The code: a function that hands the answer back", `<pre><code class="py">def price_each(friends, ticket, locker):
    total = friends * ticket + locker
    return total / friends

price_each(5, 4, 6)  # -&gt; 5.2</code></pre><p>The three things that can change stand in the brackets after <code>def price_each</code>. A call fills them in the same order: friends is 5, ticket is 4, locker is 6. <code>return</code> hands 5.2 back to the line that asked, and that line can go on with it. If you pay for a friend as well, write <code>price_each(5, 4, 6) * 2</code>. If the function only printed 5.2, there would be nothing to double.</p>`],
["6. Make a mistake on purpose, and read the error", `<p>Forget the locker: <code>price_each(5, 4)</code>. Python stops with an error: <code>TypeError: price_each() missing 1 required positional argument: 'locker'</code>.</p><p>Before the first colon stands the kind of error, and after it what is wrong. An argument is a value that you put in the brackets of a call, and "positional" means that its place decides which name gets it. Here the third one, for <code>locker</code>, is missing.</p><p>Where is the mistake? The editor on this page adds the number of the line at the end. On your own computer, Python writes several lines. The last one is the message above, so begin there. The lines before it tell you where: the file, and the number of the line with the call.</p>`],
["7. Cost, and the cases to test", `<p>The function takes the same few steps for 5 friends or for 5,000. The short way to write that is O(1). For tests, choose numbers that you can check in your head. One friend alone pays everything, so <code>price_each(1, 4, 6)</code> has to be 10.0. Without a locker, everybody pays just the ticket: <code>price_each(4, 4, 0)</code> gives 4.0. With 0 friends, Python stops with a <code>ZeroDivisionError</code>. In an interview, ask what the answer should be then.</p>`]]},
faq:[
["Why does <code>None</code> appear under my text?", `<p>Because two things are printed. In <code>print(greet("Ana"))</code>, the function runs first. If it prints the text itself and has no <code>return</code>, it gives back <code>None</code>, and the outer <code>print</code> shows that on the next line. So decide who does the printing. Let the function <code>return</code> the text, and print it outside: that's what interview tasks want. Or call <code>greet("Ana")</code> without a <code>print</code> around it.</p>`],
["Is it ever right to print the answer instead of returning it?", `<p>Yes, when the task says so. On some test sites your program reads its input as text and has to print the answer. There, everything you print counts as your answer, so one forgotten <code>print</code> from your search for a mistake makes it wrong. Look at what you're given. A function to fill in usually means <code>return</code>. An empty file, and a text about "input" and "output", usually means <code>print</code>.</p>`],
["Why do the spaces at the start of a line matter so much?", `<p>They say which lines belong together. Everything that is moved in below a <code>def</code> is the body of the function, and the next line that isn't moved in is outside it. Later in the line, Python is less strict: <code>x=2</code> and <code>x = 2</code> do the same. You only need a space between two words, as in <code>return total</code>. (Inside quotes, every space is part of the text.) Use 4 spaces for each level. In a Python file, most code editors write them when you press Tab. Don't mix real tab characters with spaces, because Python may stop with a <code>TabError</code>.</p>`],
["The error names a line that looks fine. Where is my mistake?", `<p>The line number says where Python noticed the problem, not always where you made it. Say a function forgets its <code>return</code>, and ten lines later you add 5 to its result. Python stops at the later line, with a <code>TypeError</code> about <code>NoneType</code>: that is the type of <code>None</code>. The line is fine, but the value isn't. So follow the value back and ask: which line made it?</p>`],
["How much Python do I need for an interview?", `<p>For coding questions, a small part of the language: names, <code>if</code>, loops, functions, lists, dictionaries, sets, strings and sorting. This chapter teaches all of them. Understanding them is the quick part. But in the interview you also have to think and talk (<a href="#c-method.framework">the 6-step method</a> shows how), so you should be able to write them without looking anything up. Practise that: one or two small functions every day, from memory.</p>`]],
myth:[
["No error message means that the program is right", `It only means that Python could carry out the lines it came to. <code>4 + 6 / 2</code> runs without a complaint and gives 7.0, but the average of 4 and 6 is 5: the brackets are missing. Try your program with numbers for which you already know the answer.`],
["Capital letters make no difference", `<code>Total</code> and <code>total</code> are two different names, and <code>Print("hi")</code> stops with a <code>NameError</code>. Take care on a phone: its keyboard likes to start a line with a capital letter.`],
["You have to be good at maths to learn programming", `Most programs need plus, minus, times, divide and "which one is bigger?". What you need more is patience: to write down exact steps, and to check what they really do. Some fields do use more maths, such as 3D graphics and machine learning.`]]});
// ==== py.vars ====
MORE({id:"py.vars",
wk:{t:"Ticket 35: which row, and which seat?",
h:`<p>In a cinema, every row has 8 seats. The tickets are numbered from 1: along the first row, then along the second, and so on. You have ticket 35. In which row do you sit, and on which seat?</p>`,
steps:[
["1. The slow way first", `<p>Take away a full row, again and again: 35, 27, 19, 11, 3. You could do that 4 times, so 4 rows are full before yours. You sit in row 5, on seat 3. That's right. But for ticket 3,500 you would subtract more than 400 times. What you do here is a division: how often does 8 fit into the number, and what is left?</p>`],
["2. The first idea, and where it breaks", `<p><code>35 // 8</code> is 4: the full rows. <code>35 % 8</code> is 3: what is left. So the row would be <code>35 // 8 + 1</code>, and the seat <code>35 % 8</code>. For ticket 35 that works. Now try ticket 8, the last seat of the first row: <code>8 // 8 + 1</code> is 2, and <code>8 % 8</code> is 0. Row 2, seat 0? There is no seat 0.</p>`],
["3. Count the tickets before yours", `<p>What is left after dividing by 8 can be 0 to 7. The seats are 1 to 8. The two don't fit together. So ask a question whose answer starts at 0: <b>how many tickets come before mine?</b> For ticket 8 that's 7, and for ticket 35 it's 34. Give this number a name, <code>before</code>, and divide it. Add 1 only at the very end, because people count seats from 1.</p>`],
["4. Trace it", `<table class="trace"><tr><th>ticket</th><th>before</th><th>// 8</th><th>% 8</th><th>row</th><th>seat</th></tr>
<tr><td>1</td><td>0</td><td>0</td><td>0</td><td>1</td><td>1</td></tr><tr><td>8</td><td>7</td><td>0</td><td>7</td><td>1</td><td>8</td></tr>
<tr><td>9</td><td>8</td><td>1</td><td>0</td><td>2</td><td>1</td></tr><tr><td>35</td><td>34</td><td>4</td><td>2</td><td>5</td><td>3</td></tr></table>
<p>The columns <code>// 8</code> and <code>% 8</code> show what the two operators make of <code>before</code>. Compare tickets 8 and 9: <code>before</code> goes from 7 to 8, so one more row is full, and the seats start again at 1.</p>`],
["5. The code", `<pre><code class="py">def find_seat(ticket, width):
    before = ticket - 1
    row = before // width + 1
    seat = before % width + 1
    return row, seat

find_seat(35, 8)  # -&gt; (5, 3)</code></pre><p>With the name <code>width</code> in the place of 8, the function works for every cinema in which all rows are equally long. Use <code>//</code> and not <code>/</code>: <code>34 / 8</code> is 4.25, and no row has such a number. <code>return row, seat</code> hands back two values at once, as a pair.</p>`],
["6. Go back, as a test", `<p>From the row and the seat you can work out the ticket: 4 full rows of 8, plus 3. That is <code>(5 - 1) * 8 + 3</code>, which is 35, the number you started with. You can try this with any ticket, and you don't need to know the right seat beforehand.</p><p>But this test alone isn't enough. Row 2, seat 0, the wrong answer from step 2, leads back to its ticket too: <code>(2 - 1) * 8 + 0</code> is 8. So check one more thing: the seat must lie between 1 and 8. For every ticket, only one pair of row and seat passes both checks.</p>`],
["7. Cost, and where you meet it again", `<p>A few small calculations, whatever the number on the ticket: O(1). The slow way needs one round for each full row. Test ticket 1, the last seat of a row and the first seat of the next row, because mistakes hide at the borders. In interviews you need the same two operators for a grid that is stored as one long list. There everything starts at 0, so cell number <code>i</code> is in row <code>i // columns</code> and column <code>i % columns</code>.</p>`]]},
faq:[
["How can <code>x = x + 1</code> be right? Nothing is equal to itself plus one.", `<p>In maths, <code>=</code> says that two things are equal. In Python it is an order: work out the right side, then let the name on the left point at the result. If x is 5, the right side gives 6, and from then on x means 6. To <i>ask</i> whether two values are equal, write two signs: <code>x == 6</code>.</p>`],
["How do I turn text into a number, and back?", `<p><code>int("42")</code> gives the whole number 42, <code>float("3.5")</code> gives a decimal number, and <code>str(42)</code> gives the text <code>"42"</code>. You need this often: what somebody types in, or what you read from a text file, arrives as text, even if it looks like a number. If Python can't read the text as a number, it stops with a <code>ValueError</code>. That happens with <code>int("3.5")</code> too: use <code>float</code> there.</p>`],
["May I call a variable <code>sum</code> or <code>list</code>?", `<p>Python lets you, but you lose something. <code>sum</code> is a name that points at a function which comes with Python. After <code>sum = 0</code> it points at 0, and the next <code>sum([1, 2])</code> stops with the error "'int' object is not callable". The same goes for <code>list</code>, <code>max</code>, <code>min</code>, <code>str</code> and <code>len</code>. Names like <code>total</code>, <code>items</code> and <code>best</code> are safe, and they say more.</p>`],
["How do I round up instead of down?", `<p>45 children go by bus, and a bus has 20 seats. <code>45 // 20</code> is 2, and five children stay behind. Add 19 first, one less than the seats in a bus: <code>(45 + 19) // 20</code> is 3. With exactly 40 children it is still 2, because 59 isn't enough for a third bus. As a rule for whole numbers: <code>(a + b - 1) // b</code>, with b above 0. <code>math.ceil(45 / 20)</code> gives 3 as well, but <code>/</code> makes a float, so it can be wrong for very large numbers.</p>`],
["What is <code>%</code> good for, except for even and odd?", `<p>For everything that goes round in a circle. After Sunday comes Monday again. Number the days from 0 (Monday) to 6 (Sunday). A Friday is day 4, and 100 days later it is day <code>(4 + 100) % 7</code>, which is 6: a Sunday. The remainder never leaves the circle. Later you can use it to walk round a list again and again: <code>a[i % len(a)]</code>.</p>`]],
myth:[
["<code>None</code> means the same as 0", `0 is a number: the team scored no goals. <code>None</code> says that there is no number yet: the match hasn't started. So <code>0 + 1</code> is 1, but <code>None + 1</code> stops with a <code>TypeError</code>. To test for it, write <code>x is None</code>.`],
["<code>int(a / b)</code> and <code>a // b</code> are the same", `Below zero they can differ. <code>int(-7 / 2)</code> is −3, because <code>int</code> cuts off the decimals. <code>-7 // 2</code> is −4, because <code>//</code> rounds down. If a task says "round towards zero", it wants the first one. They can also differ for very large numbers, because <code>/</code> makes a float, and that keeps only about 16 digits.`],
["<code>round(2.5)</code> gives 3", `It gives 2. A number that lies exactly in the middle goes to the even neighbour: <code>round(2.5)</code> is 2, and <code>round(3.5)</code> is 4. So halves go up about as often as down, and a long sum of rounded numbers usually doesn't drift upwards.`],
["<code>2 ^ 3</code> is 2 to the power of 3", `In Python, a power is written with two stars: <code>2 ** 3</code> is 8. The sign <code>^</code> has another job: it compares the binary digits of two whole numbers. So <code>2 ^ 3</code> gives 1, and no error tells you that you asked for something else.`]]});
// ==== py.control ====
MORE({id:"py.control",
wk:{t:"Rock, paper, scissors: who wins?",
h:`<p>Two players each show a sign. Rock beats scissors, scissors beat paper, and paper beats rock. Write a function that answers <code>"first"</code>, <code>"second"</code> or <code>"draw"</code>. Our game: the first player shows <code>"paper"</code>, the second shows <code>"rock"</code>.</p>`,
steps:[
["1. The slow way first", `<p>Each player has 3 signs, so there are 3 × 3 = 9 different games. You could write one <code>if</code> for each of them: rock and rock is a draw, rock and paper means "second", and so on. That works. But in nine lines that look almost the same, a mistake hides well. And a game with 5 signs would need 25 lines.</p>`],
["2. Put together what has the same answer", `<p>Look at the answers, not at the games. Three games are a draw, and one question finds them all: are the two signs equal? In three games the first player wins. In the last three the second player wins. So you need one check for the draw and three for the first player. For the second player you need none: every game that is left is theirs.</p>`],
["3. What each line already knows", `<p>Carry along <b>what the lines above have ruled out</b>. When Python gets to the second condition, the two signs are different, or it would have stopped before. When it gets to <code>else</code>, the game isn't a draw, and the first player hasn't won. Only one answer is left, so <code>else</code> needs no condition.</p>`],
["4. Trace it", `<table class="trace"><tr><th>a</th><th>b</th><th>checks</th><th>answer</th></tr>
<tr><td>rock</td><td>rock</td><td>1</td><td>draw</td></tr><tr><td>rock</td><td>scissors</td><td>2</td><td>first</td></tr>
<tr><td>paper</td><td>rock</td><td>4</td><td>first</td></tr><tr><td>rock</td><td>paper</td><td>4</td><td>second</td></tr></table>
<p>The third column says how many conditions Python checks. Our game, paper against rock, meets three that are false, and stops at the fourth. For rock against paper all four are false, so <code>else</code> answers.</p>`],
["5. The code", `<pre><code class="py">def winner(a, b):
    if a == b:
        return "draw"
    elif a == "rock" and b == "scissors":
        return "first"
    elif a == "scissors" and b == "paper":
        return "first"
    elif a == "paper" and b == "rock":
        return "first"
    else:
        return "second"

winner("paper", "rock")  # -&gt; 'first'</code></pre><p>Nine games, five branches. The three in the middle give the same answer, so you can also join their conditions with <code>or</code>. Later, when you know dictionaries, a small table of "who beats whom" can replace all three.</p>`],
["6. What <code>else</code> catches as well", `<p>Somebody types <code>winner("rok", "paper")</code>. No condition is true, so the answer is "second", although nobody has won. <code>else</code> doesn't mean "the other case". It means <b>everything else</b>, and typing mistakes are part of that. So check the input before the chain, with a guard clause: <code>if a not in ("rock", "paper", "scissors"): return "unknown sign"</code>. Do the same for <code>b</code>.</p>`],
["7. Cost, and the cases to test", `<p>A few checks at most, for every game: O(1). There are only nine possible games, so test all nine. You can rarely test everything, but when you can, do it. Then try what shouldn't happen: a typing mistake, <code>"Rock"</code> with a capital letter, an empty text. In an interview, ask what the function should do with those.</p>`]]},
faq:[
["My condition is never true, although both values look the same. Why?", `<p>Look at them with <code>repr</code>: <code>print(repr(a), repr(b))</code> shows quotes and spaces that <code>print(a, b)</code> hides. Often one value is text and the other a number. <code>"5" == 5</code> is False, and no error warns you. What somebody types in, or what you read from a text file, arrives as text, so turn it into a number first: <code>int(answer) == 5</code>. A space at the end makes a difference too, and so does a capital letter: <code>"Yes" == "yes"</code> is False.</p>`],
["Where would Python put the brackets in <code>a or b and c</code>?", `<p>Round the <code>and</code>: <code>a or (b and c)</code>. It is the stronger of the two, like × next to +. So <code>member or child and sunday</code> means: members always get in, children only on Sundays. With <code>(member or child) and sunday</code>, members would have to come on a Sunday too. <code>not</code> is stronger than both. Write the brackets even where Python doesn't need them. Then nobody has to remember the rule.</p>`],
["Do I always need an <code>else</code>?", `<p>No. Without one, nothing happens when no condition is true, and the program goes on below. That's right for "take off 10% if there is a voucher". But a function that has to give an answer must have an answer for every case. If it has only <code>if</code> and <code>elif</code>, and none of them fits, it ends without a <code>return</code>, and the caller gets <code>None</code>.</p>`],
["When do I put an <code>if</code> inside an <code>if</code>?", `<p>When both questions need an answer of their own. Is the shop open today? If not, say so. If it is, is it open at this hour? If you only want to know whether both are true, <code>and</code> says it in one line: <code>if open_today and hour &gt;= 9:</code>. More than two levels are hard to read. Then deal with the special cases first, and <code>return</code> early.</p>`],
["When is the form with <code>if</code> and <code>else</code> in one line a good idea?", `<p>When you only choose between two short values: <code>price = 8 if age &lt; 18 else 12</code>. It reads like a sentence, and <code>price</code> gets a value in every case. The <code>else</code> is required here: without it, Python stops with a <code>SyntaxError</code>. When the two branches do different things, or when you would need two of these in one line, write a normal <code>if</code> on several lines.</p>`]],
myth:[
["To give back True or False, I need an <code>if</code>", `A comparison is True or False already. Instead of an <code>if age &gt;= 18:</code> with <code>return True</code>, and an <code>else:</code> with <code>return False</code>, write <code>return age &gt;= 18</code>. In the same way, if <code>done</code> is True or False, <code>if done:</code> is enough. You don't need <code>== True</code>.`],
["<code>x != 1 or x != 2</code> means \"neither 1 nor 2\"", `It is true for every x, because no number is 1 and 2 at the same time. "Neither, nor" needs <code>and</code>: <code>x != 1 and x != 2</code>. It's harder to get wrong like this: <code>x not in (1, 2)</code>.`],
["<code>\"10\"</code> is bigger than <code>\"9\"</code>", `The number 10 is bigger than 9. But in quotes both are text, and Python compares text one character at a time. "1" comes before "9", so <code>"10" &lt; "9"</code> is True. Turn both into numbers first: <code>int("10") &gt; int("9")</code>.`]]});
// ==== py.loops ====
MORE({id:"py.loops",
wk:{t:"A ferry with 20 metres of space: how many cars get on?",
h:`<p>Cars wait in one line for a ferry. They are <code>[5, 4, 6, 7, 4]</code> metres long, gaps included, and the ferry has one lane of 20 metres. They drive on in this order until the next car doesn't fit. How many cars get on?</p>`,
steps:[
["1. The slow way first", `<p>Ask again for every car. Does the first one fit? Do the first two fit? The first three? For three cars you add 5 + 4 + 6, for four cars 5 + 4 + 6 + 7. You start from the beginning each time, although you knew the sum of the first three already. With 1,000 cars that all fit, that makes about half a million additions.</p>`],
["2. What to carry along", `<p>Take two numbers with you from round to round: <code>used</code>, the metres that are taken, and <code>count</code>, the cars on board. Both start at 0 <b>before</b> the loop. If you set them to 0 inside it, they start again with every car.</p>`],
["3. What happens in one round", `<p>First ask: does this car still fit? It doesn't if <code>used + car &gt; 20</code>. Then <code>break</code> ends the loop, because the cars stand in one line and nobody can overtake. If the car fits, <code>used</code> grows by its length and <code>count</code> by 1. The order matters: if you add first and ask afterwards, the car that is too long is counted already, and you get 4.</p>`],
["4. Trace it", `<table class="trace"><tr><th>car</th><th>used + car</th><th>fits?</th><th>used</th><th>count</th></tr>
<tr><td>5</td><td>5</td><td>yes</td><td>5</td><td>1</td></tr><tr><td>4</td><td>9</td><td>yes</td><td>9</td><td>2</td></tr>
<tr><td>6</td><td>15</td><td>yes</td><td>15</td><td>3</td></tr><tr><td>7</td><td>22</td><td>no</td><td>15</td><td>3</td></tr></table>
<p>One row is one round, and the last two columns show <code>used</code> and <code>count</code> after it. There are five cars but only four rows: after <code>break</code>, the last car is never looked at. The answer is 3.</p>`],
["5. The code", `<pre><code class="py">def cars_on_ferry(cars, lane):
    used, count = 0, 0
    for car in cars:
        if used + car &gt; lane:
            break
        used += car
        count += 1
    return count

cars_on_ferry([5, 4, 6, 7, 4], 20)  # -&gt; 3</code></pre><p>Look where <code>return</code> stands: in line with <code>for</code>, so it runs after the loop. Moved in by one level, it would end the function in the very first round, with the answer 1.</p>`],
["6. One word changes the answer", `<p>Write <code>continue</code> in the place of <code>break</code>. Now only this round ends. The car with 7 metres stays behind, but the loop goes on, and the last car gets on: 5 + 4 + 6 + 4 = 19 metres, so 4 cars. For parcels, where you may leave one out and take the next, that can be right. For cars in one line it's wrong. Python can't know what you mean, so read the task again: does "too big" mean stop, or skip?</p>`],
["7. Cost, and the cases to test", `<p>Every car is looked at once at most, and you remember two numbers: O(n) time, O(1) extra space. Test no cars at all (0), a first car that is too long (0), and a line in which everybody fits: then the loop ends by itself, without <code>break</code>. And test the border: <code>[5, 5, 10]</code> fills the lane exactly, and all three get on, because the condition says <code>&gt;</code> and not <code>&gt;=</code>.</p>`]]},
faq:[
["Why does <code>range(5)</code> stop at 4?", `<p>The number in <code>range(5)</code> says where to stop, and it is never included. That looks odd, but it helps you. 0, 1, 2, 3 and 4 are five numbers, so <code>range(5)</code> gives five rounds. The positions in a list of five items are also 0 to 4, so <code>range(len(a))</code> never goes too far. And parts fit together: after <code>range(0, 5)</code> you go on with <code>range(5, 9)</code>, and no number is missing or comes twice.</p>`],
["Should I loop over the items or over their positions?", `<p>Over the items, if you only need the values: <code>for x in nums</code>. If you need the position too, for example to change an item: <code>for i, x in enumerate(nums)</code>. If you compare neighbours, the positions are enough: <code>for i in range(len(nums) - 1)</code>, and inside the loop <code>nums[i]</code> and <code>nums[i + 1]</code>. This range ends one earlier, because the last item has no neighbour after it.</p>`],
["My program never stops. What do I do?", `<p>In a terminal, press Ctrl+C. The editor on this page stops it for you after a while. The usual reason is a <code>while</code> loop whose condition never becomes false. Go through a few rounds by hand, and write down the values from the condition. If they stay the same, the line that should change them is missing, stands outside the loop, or a <code>continue</code> jumps over it. If they change but jump past the goal, look at the comparison: from 0 in steps of 3, <code>while i != 10</code> sees 9, 12, 15 and never ends. With <code>i &lt; 10</code> it ends.</p>`],
["Does <code>break</code> end both loops when one is inside the other?", `<p>No, only the loop it stands in. If you search a grid row by row, <code>break</code> ends the row, and the outer loop goes on with the next one. The cleanest way out of both is a function of its own: <code>return</code> ends all its loops at once.</p>`],
["What does the <code>_</code> in <code>for _ in range(3)</code> mean?", `<p>It's a normal name, like <code>i</code>. By custom it tells the reader: I don't need this number, I only want three rounds. <code>for i in range(3)</code> does the same.</p>`]],
myth:[
["<code>x = x * 2</code> in a loop doubles the items of the list", `<code>x</code> is only a name for the current item. The line lets this name point at a new number, and the list keeps the old one. To change the list, write to a position, <code>nums[i] = nums[i] * 2</code>, or build a new list.`],
["A <code>while</code> loop stops as soon as its condition is false", `It looks at the condition only at the top, before each round. If <code>n</code> becomes 0 in the middle of <code>while n &gt; 0:</code>, the rest of that round still runs, now with 0. So change <code>n</code> at the end of the round, or check again before you divide by it.`],
["<code>i += 1</code> inside a <code>for</code> loop skips a round", `<code>range</code> hands out its next number, whatever you did to <code>i</code>. In some other languages you can skip a round like this, but not in Python. To jump, use a step, as in <code>range(0, n, 2)</code>, or a <code>while</code> loop, where you change <code>i</code> yourself.`],
["After the loop, its variable is gone", `It stays, with its last value. After <code>for i in range(5)</code>, <code>i</code> is 4. But if the list was empty, there was no round, so nothing gave the variable a value, and using it stops with a <code>NameError</code>.`]]});
// ==== py.functions ====
MORE({id:"py.functions",
wk:{t:"The same headphones in three shops: where do you pay least?",
h:`<p>Shop A wants 48 pounds, plus a fee of 5 for shipping. Shop B wants 52, plus 6. Shop C wants 46, plus 8. In A and B shipping is free from 50 pounds, in C only from 100. Where do you pay least?</p>`,
steps:[
["1. The slow way first", `<p>Write the calculation for shop A, copy it twice, and change the numbers:</p><pre><code class="py">a = 48
if a &lt; 50:
    a = a + 5
b = 52
if b &lt; 50:
    b = b + 6
c = 46
if c &lt; 50:
    c = c + 8
[a, b, c]  # -&gt; [53, 52, 54]</code></pre><p>The three results are right, and still there is a mistake. In shop C, shipping is free only from 100 pounds, but the copied block says 50. At 46 pounds nobody notices. At 60 pounds you would get 60, not 68. Copies go wrong quietly.</p>`],
["2. What is the same, and what is different?", `<p>Lay the three blocks next to each other. What is <b>the same</b> becomes the body of the function: compare the price with a limit, and add the fee if the price is below it. What is <b>different</b> becomes the parameters: the price, the fee and the limit. Whenever you have copied something, you can find the parameters in this way.</p>`],
["3. The code", `<pre><code class="py">def add_shipping(price, fee, limit=50):
    if price &gt;= limit:
        return price
    return price + fee

a = add_shipping(48, 5)
b = add_shipping(52, 6)
c = add_shipping(46, 8, limit=100)
min(a, b, c)  # -&gt; 52</code></pre><p>Two of the three shops have the limit 50, so that's the default. Only the call for shop C passes its own, by name, so that everybody can see what the 100 means. There is no <code>else</code>: if the price is high enough, <code>return</code> ends the function, and its last line is never reached.</p>`],
["4. Trace it", `<table class="trace"><tr><th>shop</th><th>price</th><th>fee</th><th>limit</th><th>returns</th></tr>
<tr><td>A</td><td>48</td><td>5</td><td>50</td><td>53</td></tr><tr><td>B</td><td>52</td><td>6</td><td>50</td><td>52</td></tr><tr><td>C</td><td>46</td><td>8</td><td>100</td><td>54</td></tr></table>
<p>Every row is one call, with its own <code>price</code>, <code>fee</code> and <code>limit</code>. When the call is over, these names are gone, and the next call makes new ones. So nothing from shop A can get into the sum for shop B. You pay least in shop B, the one with the highest price.</p>`],
["5. Go on with the result", `<p>The function hands its number back, so <code>min</code> can compare all three. If it only printed them, <code>a</code>, <code>b</code> and <code>c</code> would be <code>None</code>, and <code>min</code> would stop with a <code>TypeError</code>. A function that returns its result is a part that you can build with.</p>`],
["6. Cost, and the cases to test", `<p>Each call makes one comparison and at most one addition: O(1). And now there is one place to test, not three. Try the border: "free from 50" means that 50 is free, so <code>add_shipping(50, 5)</code> has to be 50. <code>add_shipping(49, 5)</code> is 54, so you pay more for 49 pounds than for 50. That looks like a mistake, but the rule says so. If the rule changes one day, you change one line, and it's right for all shops.</p>`]]},
faq:[
["Why does the parameter with a default stand at the end?", `<p>Try <code>def add_shipping(limit=50, price, fee)</code>, and Python stops with a <code>SyntaxError</code> before anything runs. The reason: a call fills the parameters from left to right. In <code>add_shipping(48, 5)</code>, the 48 would land in <code>limit</code>, the 5 in <code>price</code>, and nothing would be left for <code>fee</code>. So first come the ones that every call has to fill, then the ones you may leave out. Only after a <code>*</code> is the order free, because there every value is passed by name.</p>`],
["On practice sites I see <code>def f(self, nums: List[int]) -&gt; int</code>. What is all that?", `<p><code>nums: List[int]</code> is a type hint: nums should be a list of whole numbers. <code>-&gt; int</code> says that a whole number comes back. Hints help readers and tools, but Python doesn't check them when the program runs. <code>self</code> is there because the function stands inside a class. Leave the line as it is, don't count <code>self</code> as an input, and write your code below it.</p>`],
["May I write more than one function in an interview?", `<p>Yes, and it helps you. When a step of your plan has a name, such as "is this row valid?", call <code>is_valid(row)</code> in the main function and write it below. That works, because Python looks for <code>is_valid</code> only when the main function runs. Tell the interviewer: "I'll write this helper in a moment." That way, the whole idea is there early, and you can test the small part alone.</p>`],
["When do I use <code>lambda</code>, and when <code>def</code>?", `<p><code>lambda</code> is for a tiny function that you need only once, in the middle of a line: <code>sorted(words, key=lambda w: w[-1])</code> sorts words by their last letter. It can hold one expression and nothing else. If you need a second line, or want to use the function again, take <code>def</code>. <code>f = lambda x: x * 2</code> works, but <code>def f(x)</code> is easier to read, and error messages then show its name.</p>`],
["How can a function change a number outside?", `<p>Let it hand back the new number, and store it where you call: <code>score = add_points(score, 5)</code>. With <code>global score</code> inside the function it works too. But then nobody can see from the call that the score changes, and one test can disturb the next. So pass in what the function needs, and return what it found out.</p>`]],
myth:[
["To use a name from outside, a function needs <code>global</code>", `Only to give that name a new value. Reading works without it: a function may use a <code>LIMIT = 50</code> from the top of the file. It can even add to a list from outside, with <code>log.append(x)</code>, because that changes the list, not the name. So a function without <code>global</code> can still change things outside.`],
["<code>if is_ready:</code> calls the function <code>is_ready</code>", `Without brackets it's only the name, and nothing runs. A function counts as true, so this <code>if</code> is always taken, and no error warns you. Write <code>if is_ready():</code>.`],
["My variable must have the same name as the parameter", `A call passes the value, not the name. <code>add_shipping(cost, 5)</code> works, and inside the function the value is called <code>price</code>. What counts is the place in the brackets: the first value goes to the first parameter. Or you write the parameter's name in the call, as in <code>fee=5</code>.`],
["A function may have only one <code>return</code>", `It can have as many as you like: the first one that is reached ends the function. An early <code>return</code> for special cases keeps the main part short. But if the function has to give an answer, every way through it needs a <code>return</code>. Where one is missing, the caller gets <code>None</code>.`]]});
// ==== py.lists ====
MORE({id:"py.lists",
wk:{t:"A new high score: which place, and who drops off the list?",
h:`<p>A game shows its five best scores, the highest first: <code>top = [95, 80, 72, 60, 41]</code>. Somebody has just scored 70. Put the new score in its place, and keep only five.</p>`,
steps:[
["1. The slow way first", `<p>Add the new score, sort everything, and keep the first five: <code>sorted(top + [70], reverse=True)[:5]</code>. That's right, it's one line, and for five scores it's good enough. But look at the work, and think of a long list. It copies the scores three times, and it sorts six of them, although five are in order already.</p>`],
["2. What you know already", `<p>The list is in order, and only one score is new. So you need only one thing: <b>the first place with a lower score</b>. Everything before it stays where it is. Start with <code>i = 0</code>, and go on while the score at <code>i</code> is at least as high as the new one.</p>`],
["3. Trace the search", `<table class="trace"><tr><th>i</th><th>top[i]</th><th>at least 70?</th></tr>
<tr><td>0</td><td>95</td><td>yes</td></tr><tr><td>1</td><td>80</td><td>yes</td></tr><tr><td>2</td><td>72</td><td>yes</td></tr><tr><td>3</td><td>60</td><td>no: stop</td></tr></table>
<p>70 belongs at position 3. You never look at the 41: the list is in order, so nothing behind the 60 can be higher than 60.</p>`],
["4. Make room, then cut", `<p><code>top.insert(3, 70)</code> puts 70 at position 3. The scores that stood there and behind it move one place to the right: <code>[95, 80, 72, 70, 60, 41]</code>. Now there are six. <code>top.pop()</code> takes off the last one: <code>[95, 80, 72, 70, 60]</code>. For that, nothing has to move, because nothing stands behind the last place.</p>`],
["5. The code", `<pre><code class="py">def add_score(top, new):
    i = 0
    while i &lt; len(top) and top[i] &gt;= new:
        i += 1
    top.insert(i, new)
    if len(top) &gt; 5:
        top.pop()
    return top

add_score([95, 80, 72, 60, 41], 70)  # -&gt; [95, 80, 72, 70, 60]</code></pre><p>In the <code>while</code> line, <code>i &lt; len(top)</code> has to come first. For a very low score, <code>i</code> goes up to 5, but the last position is 4, and <code>top[5]</code> would stop with an <code>IndexError</code>. The first part is false by then, so Python never looks at the second. <code>insert</code> at position 5 is allowed: it adds the score at the end.</p>`],
["6. The same list, or a new one?", `<p><code>insert</code> and <code>pop</code> change the list itself. After <code>before = top</code> there is still only one list, so <code>before</code> shows the new score as well. If you want to compare old and new, copy first: <code>before = top[:]</code>. And if each score comes with a name, make each entry a tuple, such as <code>(70, "Ana")</code>. An entry never changes, so a tuple fits. The table does change, so it stays a list.</p>`],
["7. Cost, and the cases to test", `<p>Try the borders with the list from the start: a new best score, one that is too low, and one that is there already.</p><table class="trace"><tr><th>new</th><th>i</th><th>drops off</th><th>top afterwards</th></tr>
<tr><td>99</td><td>0</td><td>41</td><td>99 95 80 72 60</td></tr><tr><td>10</td><td>5</td><td>10</td><td>95 80 72 60 41</td></tr><tr><td>80</td><td>2</td><td>41</td><td>95 80 80 72 60</td></tr></table>
<p>Because of <code>&gt;=</code>, the new 80 goes below the old one: who came first stays ahead. Test an empty list too. With n scores, you look at n places at most, and <code>insert</code> moves n scores at most: O(n) time, and no second list. A quicker search wouldn't change that, because the moving stays.</p>`]]},
faq:[
["Why does counting start at 0?", `<p>An index says how many items stand <b>before</b> this one. Nothing stands before the first, so its index is 0. That makes slices simple: <code>a[:3]</code> gives three items, <code>a[3:]</code> gives the rest, and nothing is missing or comes twice. The price is that the last index is <code>len(a) - 1</code>. For the last item, <code>a[-1]</code> is easier.</p>`],
["<code>append</code>, <code>extend</code> or <code>+</code>: which one do I need?", `<p>Begin with <code>a = [1]</code> each time. <code>a.append([2, 3])</code> adds one item, the whole list: <code>[1, [2, 3]]</code>. <code>a.extend([2, 3])</code> adds the items one by one: <code>[1, 2, 3]</code>. <code>a + [2, 3]</code> puts the same three items in a new list, and <code>a</code> stays as it was. So take <code>append</code> for one item, <code>extend</code> for many, and <code>+</code> for a new list.</p>`],
["<code>remove</code>, <code>pop</code> or <code>del</code>: what is the difference?", `<p><code>a.remove(5)</code> takes a <b>value</b>. It deletes the first 5 that it finds, and stops with a <code>ValueError</code> if there is none. <code>a.pop(2)</code> and <code>del a[2]</code> take a <b>position</b>, and <code>pop</code> also hands you the item. Each of them closes the gap, so all items behind it move. Only at the end is there nothing to move: <code>a.pop()</code>.</p>`],
["How do I copy a grid, so that the old one stays as it is?", `<p><code>grid[:]</code> isn't enough. It copies the outer list, but inside are still the same rows, so a change in a row shows in both. Copy every row: <code>[row[:] for row in grid]</code>. If the lists go deeper than two levels, use <code>deepcopy(grid)</code> from the module <code>copy</code>. For a plain list of numbers or texts, <code>a[:]</code> is all you need.</p>`],
["Can one list hold numbers and text together?", `<p>Yes, <code>[3, "three", None]</code> is fine for Python. But a loop does the same thing with every item, so in most programs all items of a list are of one kind. If a city and its temperature belong together, make them a tuple, and make a list of these tuples: <code>[("Oslo", 4), ("Rome", 17)]</code>.</p>`]],
myth:[
["<code>a.index(x)</code> tells me where I am in the loop", `It searches from the front for the first x. In <code>[5, 8, 5]</code> it says 0 for the last 5 as well. And each search may have to go through the whole list, so the loop becomes O(n²). Write <code>for i, x in enumerate(a)</code>, and you have the position without a search.`],
["<code>a += [4]</code> is only a shorter way to write <code>a = a + [4]</code>", `Afterwards <code>a</code> has the same items either way. But <code>+=</code> adds to the list itself, so every other name for this list shows the 4 too. <code>a = a + [4]</code> copies everything into a new list, and the old one stays as it was. In a long loop, all that copying gets slow.`],
["<code>(5)</code> is a tuple with one item", `Here the brackets only group, as in maths: <code>(5)</code> is the number 5. The comma makes the tuple: <code>(5,)</code>.`],
["A wrong index always stops with an error", `Only if it is too far out. An index below 0 counts from the end. So with <code>i = 0</code>, <code>a[i - 1]</code> is <code>a[-1]</code>: you get the last item, and no error warns you. If you compare each item with the one before it, start at <code>i = 1</code>.`]]});
// ==== py.dicts ====
MORE({id:"py.dicts",
wk:{t:"Two beeps at the gate: how long did each visitor skate?",
h:`<p>At an ice rink, every visitor has a card. It beeps at the gate when you go onto the ice, and again when you leave. The log keeps a name and a minute for each beep: Mia 5, Raj 10, Mia 35, Zoe 40, Raj 50, Mia 60, Zoe 70, Mia 80. How many minutes did each visitor skate?</p>`,
steps:[
["1. The slow way first", `<p>Take one visitor at a time. For Mia, go through the whole log and write down her minutes: 5, 35, 60, 80. The first two belong together, and so do the last two: 30 + 20 = 50 minutes. Then do the same for Raj, and for Zoe. That's right, but you read the whole log once for each visitor: 3 × 8 = 24 looks. With 1,000 visitors and 2,000 beeps, it would be 2 million.</p>`],
["2. What do you need to know at each beep?", `<p>Now read the log only once, from the start, and stop at "Raj 50". To work out his time you need one thing: <b>is Raj on the ice, and since when?</b> You have a name and want to know something about it. That's a job for a dict. Call it <code>since</code>. It holds everybody who is on the ice right now: the key is the name, and the value is the minute in which this person went onto the ice. At this moment it is <code>{"Raj": 10, "Zoe": 40}</code>.</p><p>A set could only say who is on the ice. Here you need the minute too.</p>`],
["3. In or out?", `<p>The log doesn't say whether somebody comes or goes, but <code>since</code> knows. If the name isn't in it, this visitor comes onto the ice: store the minute. If the name is in it, this visitor leaves: take the stored minute out, subtract it from the minute of this beep, and add the result to their total.</p><p><code>since.pop(name)</code> does two things: it gives you the value, and it removes the key. You need both. Mia comes back at minute 60. If her name were still in <code>since</code>, the program would think that she is leaving.</p>`],
["4. Trace it", `<table class="trace"><tr><th>beep</th><th>means</th><th>since</th><th>total</th></tr>
<tr><td>Mia 5</td><td>in</td><td>{Mia: 5}</td><td>{}</td></tr><tr><td>Raj 10</td><td>in</td><td>{Mia: 5, Raj: 10}</td><td>{}</td></tr>
<tr><td>Mia 35</td><td>out: 30</td><td>{Raj: 10}</td><td>{Mia: 30}</td></tr><tr><td>Zoe 40</td><td>in</td><td>{Raj: 10, Zoe: 40}</td><td>{Mia: 30}</td></tr>
<tr><td>Raj 50</td><td>out: 40</td><td>{Zoe: 40}</td><td>{Mia: 30, Raj: 40}</td></tr><tr><td>Mia 60</td><td>in</td><td>{Zoe: 40, Mia: 60}</td><td>{Mia: 30, Raj: 40}</td></tr>
<tr><td>Zoe 70</td><td>out: 30</td><td>{Mia: 60}</td><td>{Mia: 30, Raj: 40, Zoe: 30}</td></tr><tr><td>Mia 80</td><td>out: 20</td><td>{}</td><td>{Mia: 50, Raj: 40, Zoe: 30}</td></tr></table>
<p>The last two columns show the two dicts after the beep. <code>since</code> grows and shrinks, because it only holds the people on the ice. <code>total</code> only grows. In the last row, Mia's second visit is added to the 30 minutes that she had already.</p>`],
["5. The code", `<pre><code class="py">log = [("Mia", 5), ("Raj", 10), ("Mia", 35), ("Zoe", 40),
       ("Raj", 50), ("Mia", 60), ("Zoe", 70), ("Mia", 80)]

def skating_time(log):
    since, total = {}, {}
    for name, minute in log:
        if name in since:
            stay = minute - since.pop(name)
            total[name] = total.get(name, 0) + stay
        else:
            since[name] = minute
    return total

skating_time(log)  # -&gt; {'Mia': 50, 'Raj': 40, 'Zoe': 30}</code></pre><p>When somebody leaves for the first time, <code>total</code> has no entry for them yet. That's what the 0 in <code>total.get(name, 0)</code> is for.</p>`],
["6. What is left over", `<p>Cut off the last beep, "Mia 80". The program doesn't crash, but Mia gets only 30 minutes, and at the end <code>since</code> is still <code>{"Mia": 60}</code>. A key that is left over is a first beep without a second one: Mia is still on the ice, or she left without using her card. A good program returns <code>since</code> too, so that somebody can check. The same idea finds the car that is still in the car park, and the library book that never came back.</p>`],
["7. Cost, and the cases to test", `<p>For each beep there are a few steps with the two dicts, and each of them is O(1) on average. So n beeps cost O(n): with 2,000 beeps that's 2,000 rounds, not 2 million looks. The extra memory is one entry for each person on the ice, and one total for each visitor. Test an empty log: the answer is <code>{}</code>. Then test a visitor who comes twice, one who never leaves, and one who turns round in the same minute (0 minutes). And ask: what if two visitors are called Mia? A key must stand for one person only. So a real program would take the number of the card, not the name.</p>`]]},
faq:[
["I can see the key in the dict, and still I get a <code>KeyError</code>. Why?", `<p>Look closely at its type. <code>7</code> and <code>"7"</code> are two different keys: the first is a number, the second is text. What you read from a text file or with <code>input()</code> is text, so <code>ages[7]</code> fails if the key is <code>"7"</code>. A capital letter or a space at the end makes a different key too. <code>print(list(ages))</code> shows every key with its quotes and spaces, so you can see what is really there.</p>`],
["Which key has the highest value, and what if two are equal?", `<p><code>max(votes, key=votes.get)</code> goes through the keys and compares them by their values. If two are equal, you get only one: the one that was added first. To get them all, find the highest value first: <code>top = max(votes.values())</code>. Then go through the dict once more, and keep every name for which <code>votes[name] == top</code>. Don't write <code>max(votes)</code>. That compares the keys themselves, so with names you get the last one in the alphabet.</p>`],
["How do I remove repeats, but keep the order?", `<p><code>list(dict.fromkeys(names))</code>. It makes a dict whose keys are the names. A key exists only once, so the repeats are gone, and a dict keeps its keys in the order in which they were added. <code>list(set(names))</code> removes repeats as well, but a set has no order. The names can come out mixed up, and differently each time you start the program.</p>`],
["Is it worth building a set if I ask only once?", `<p>No. To build it, Python has to go through the whole list, and that's no less work than one search with <code>x in nums</code>. The set pays when you ask often. Take 1,000 questions about a list of 1,000 numbers. With the list, that's up to a million comparisons. With a set, it's 1,000 steps to build it, and then about one step for each question.</p>`],
["May I change values while I loop over a dict?", `<p>Yes, as long as the keys stay the same: <code>for name in prices: prices[name] += 1</code> is fine. Only adding or deleting keys stops the loop with a <code>RuntimeError</code>. But write to the dict, not to the loop variable. In <code>for name, price in prices.items(): price += 1</code>, only the name <code>price</code> gets a new number, and the dict stays as it was.</p>`]],
myth:[
["A dict finds a value as fast as a key", `Only the key leads straight to its place. <code>7 in votes.values()</code> goes through the values one by one, like a list: O(n). And <code>7 in votes</code> looks only at the keys. If you often search by value, build a second dict in which the values are the keys.`],
["<code>if x in set(nums)</code> is fast, because a set is fast", `The question is fast, but <code>set(nums)</code> goes through all the numbers to build the set. Inside a loop, that happens again in every round, and you are back at O(n²). Build the set once, before the loop, and give it a name.`],
["A set sorts its items", `With small numbers it can look like that: <code>{3, 1, 2}</code> is printed as <code>{1, 2, 3}</code>. But <code>{10, 1, 8}</code> is printed as <code>{8, 1, 10}</code>. A set has no order that you can rely on. If you need one, write <code>sorted(s)</code>: that gives you a sorted list.`],
["Reading from a <code>defaultdict</code> never changes it", `Take <code>groups = defaultdict(list)</code>. If the key is missing, <code>groups["Zoe"]</code> creates it, with an empty list as its value. So a quick look adds an entry that nobody wanted. To check without adding anything, write <code>"Zoe" in groups</code> or <code>groups.get("Zoe")</code>.`]]});
// ==== py.strings ====
MORE({id:"py.strings",
wk:{t:"A phone number on the screen: hide all but the last three digits",
h:`<p>You log in, and the site says that it has sent a code to <code>***-*1 50</code>. The number is stored exactly as somebody typed it: <code>"555-01 50"</code>. Write a function that hides every digit except the last three. The dash and the space stay where they are.</p>`,
steps:[
["1. The obvious way first", `<p>Take the last three characters with a slice, and put a star for everything before them: <code>"*" * (len(text) - 3) + text[-3:]</code>. The result is <code>"****** 50"</code>. Two things are wrong. The dash is gone, because it became a star too. And you can read only two digits, because the space is one of the last three characters. The task counts digits, but a slice counts characters.</p>`],
["2. The next idea, and why it fails too", `<p><code>text.replace("5", "*")</code> gives <code>"***-01 *0"</code>. It hides every 5, also the one near the end that should stay. <code>replace</code> looks only at the character, not at its place. But here the place decides: the first 5 has to go, the last one has to stay. So go through the text yourself, one character at a time.</p>`],
["3. What to carry along", `<p>Count the digits first: there are 7. Three stay, so the first 4 have to go. Carry this number with you. Call it <code>hide</code>: how many digits still have to be hidden. For every character ask: <b>is it a digit, and is <code>hide</code> above 0?</b> If both are true, a star goes into the new text, and <code>hide</code> goes down by 1. If not, the character itself goes in.</p>`],
["4. Trace it", `<table class="trace"><tr><th>ch</th><th>hide</th><th>goes in</th><th>new text so far</th></tr>
<tr><td>"5"</td><td>4</td><td>"*"</td><td>"*"</td></tr><tr><td>"5"</td><td>3</td><td>"*"</td><td>"**"</td></tr><tr><td>"5"</td><td>2</td><td>"*"</td><td>"***"</td></tr>
<tr><td>"-"</td><td>1</td><td>"-"</td><td>"***-"</td></tr><tr><td>"0"</td><td>1</td><td>"*"</td><td>"***-*"</td></tr><tr><td>"1"</td><td>0</td><td>"1"</td><td>"***-*1"</td></tr>
<tr><td>" "</td><td>0</td><td>" "</td><td>"***-*1 "</td></tr><tr><td>"5"</td><td>0</td><td>"5"</td><td>"***-*1 5"</td></tr><tr><td>"0"</td><td>0</td><td>"0"</td><td>"***-*1 50"</td></tr></table>
<p>The second column shows <code>hide</code> before the character is looked at. The dash isn't a digit, so <code>hide</code> stays 1. After the first 0, all four are hidden. From there on, everything goes in as it is.</p>`],
["5. The code", `<pre><code class="py">def hide_digits(text, keep=3):
    digits = 0
    for ch in text:
        if ch.isdigit():
            digits += 1
    hide = digits - keep
    parts = []
    for ch in text:
        if ch.isdigit() and hide &gt; 0:
            parts.append("*")
            hide -= 1
        else:
            parts.append(ch)
    return "".join(parts)

hide_digits("555-01 50")  # -&gt; '***-*1 50'</code></pre><p>Why the list? <code>text[0] = "*"</code> stops with a <code>TypeError</code>, because a string can't be changed. A list can grow. So the pieces of the new text go into a list, and at the end <code>join</code> makes one string of them.</p>`],
["6. Cost, and the cases to test", `<p>You go through the text once to count and once to build, and <code>join</code> goes through the pieces once: O(n) time. The list needs O(n) extra space. Test an empty text, one without any digits (nothing changes), and a number with brackets or a plus sign. Then try <code>"12"</code>. Here <code>hide</code> is <code>-1</code>, so nothing is hidden, and everybody can read the whole number. The code did what you wrote, but is it what the site wants? In an interview, ask: "What should happen if there are only three digits or fewer?"</p>`]]},
faq:[
["Why is it <code>\", \".join(words)</code> and not <code>words.join(\", \")</code>?", `<p>Because <code>join</code> doesn't only work with lists. It also takes a tuple, a set, or anything else that you can loop over. So there is one <code>join</code> for all of them, and it belongs to the text that goes in between. Read it like this: "put a comma between these words". Every piece has to be a string. With numbers, write <code>", ".join([str(n) for n in nums])</code>, or Python stops with a <code>TypeError</code>.</p>`],
["How do I split a word into its letters?", `<p><code>list("cat")</code> gives <code>['c', 'a', 't']</code>. <code>"cat".split("")</code> looks right, but it stops with a <code>ValueError</code>, because <code>split</code> needs something to cut at. Often you don't need the list: <code>for ch in "cat"</code> goes through the letters as they are. You need it when you want to change letters. Then change the list, and make a string of it again with <code>"".join(letters)</code>.</p>`],
["Why does <code>s[10]</code> stop with an error, but <code>s[5:10]</code> doesn't?", `<p><code>s[10]</code> asks for one character: the one at place 10. If it isn't there, Python stops with an <code>IndexError</code>. A slice asks for what lies between two places, and that may be less than you expect: <code>"cat"[1:10]</code> is <code>"at"</code>, and <code>"cat"[5:10]</code> is an empty string. That's handy when you want at most 20 characters of a title: <code>title[:20]</code>. But it can hide a mistake too: a wrong slice gives you too little text, and no error.</p>`],
["I see <code>\\n</code> in my text. What is that?", `<p>It's <b>one</b> character: the end of a line. You can't see it on the screen, so in code it's written with a backslash and an n. <code>print("a\\nb")</code> shows two lines, and <code>len("a\\nb")</code> is 3. The two signs <code>\\n</code> appear when Python shows a string in quotes, for example inside a list. Lines that you read from a file usually end with this character. <code>line.strip()</code> removes it, together with the spaces at both ends.</p>`],
["Does <code>len(s)</code> count what I see on the screen?", `<p>For plain letters, digits and spaces, yes. But <code>len</code> counts the characters that are stored, and some signs on the screen are made of several. An é can be stored as one character, or as an e and an accent, which makes two. The French flag in a chat message is one picture, but two characters. So when a task is about names or messages from all over the world, ask which characters can appear. In many interview tasks it's only a to z.</p>`]],
myth:[
["<code>\"report.txt\".strip(\".txt\")</code> cuts off the ending", `<code>strip</code> doesn't look for a word. From both ends, it removes single characters as long as each one is a dot, a t or an x. So the last t of "report" goes too, and you get <code>"repor"</code>. Write <code>name.removesuffix(".txt")</code>, which exists since Python 3.9.`],
["<code>if s.find(\"cat\"):</code> asks whether \"cat\" is in the text", `<code>find</code> gives you a position. If the text begins with "cat", that's 0, and 0 counts as false. If "cat" isn't there at all, it's -1, and that counts as true. So in both cases you get the wrong answer. For yes or no, write <code>if "cat" in s:</code>.`],
["Single quotes are for one letter, double quotes are for text", `Some languages do it that way. In Python, <code>'cat'</code> and <code>"cat"</code> are the same string, and one letter is a string of length 1. So use the quotes that don't appear in your text: <code>"It's late"</code>.`],
["A text made with an f-string changes along with its variables", `The text is finished as soon as the line has run. After <code>msg = f"Score: {score}"</code>, a new value for <code>score</code> doesn't change <code>msg</code>. If you want the new score in it, run the line again.`]]});
