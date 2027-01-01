// ==== pydeep.async ====
MORE({id:"pydeep.async",
wk:{t:"A start page that needs four answers: from 7 seconds to 4",
h:`<p>The start page of an app shows your friends' photos and the weather. For that, it has to ask other computers four times: who the user is (1 second), who the user's friends are (1), what photos they have (2), and what the weather is like (3). The seconds are invented. How soon can the page be ready?</p>`,
steps:[
["1. The obvious way: one after the other", `<pre><code class="py">import asyncio

SECOND = 0.01  # quicker to try
ANSWERS = {"user": "Ana", "friends of Ana": "Ben and Cho",
           "photos of Ben and Cho": "2 photos", "weather": "sunny"}

async def get(what, seconds):
    await asyncio.sleep(seconds * SECOND)
    return ANSWERS[what]

async def page():
    user = await get("user", 1)
    friends = await get("friends of " + user, 1)
    photos = await get("photos of " + friends, 2)
    weather = await get("weather", 3)
    return [photos, weather]

asyncio.run(page())  # -&gt; ['2 photos', 'sunny']</code></pre>
<p><code>get</code> stands in for a request. In this program a second is only a hundredth of a second long, so you can try it without waiting.</p>
<p>The page is right, but it takes 1 + 1 + 2 + 3 = 7 seconds. There is an <code>await</code> at every request, and still nothing overlaps. <code>await</code> means "I go on when this answer is here". Meanwhile the loop could run something else, but there is nothing else: nobody has asked for the weather yet.</p>`],
["2. What needs what?", `<p>Look at what goes into each call. The question for the friends contains the user. The question for the photos contains the friends. The question for the weather contains nothing from the others. So there are two <b>chains</b>:</p>
<ul><li>user → friends → photos</li><li>weather</li></ul>
<p>Inside a chain nothing can overlap, because you can't ask a question before you know it. But two chains don't need each other, so they can run side by side. The page can never be faster than its longest chain: 1 + 1 + 2 = 4 seconds. That is the goal.</p>`],
["3. A first try: gather stage by stage", `<p>The plan sounds good. First ask for everything that can start now: <code>await asyncio.gather(get("user", 1), get("weather", 3))</code>. Then ask for the friends, and then for the photos.</p>
<p>This takes 3 + 1 + 2 = 6 seconds, only one less than before. <code>gather</code> comes back when <b>all</b> its answers are there. After 1 second the user is known, but for 2 more seconds nobody asks for the friends. They have to wait for a weather report that they don't need.</p>`],
["4. One coroutine for each chain", `<pre><code class="py">import asyncio

SECOND = 0.01  # quicker to try
ANSWERS = {"user": "Ana", "friends of Ana": "Ben and Cho",
           "photos of Ben and Cho": "2 photos", "weather": "sunny"}

async def get(what, seconds):
    await asyncio.sleep(seconds * SECOND)
    return ANSWERS[what]

async def people():
    user = await get("user", 1)
    friends = await get("friends of " + user, 1)
    return await get("photos of " + friends, 2)

async def page():
    return await asyncio.gather(people(), get("weather", 3))

asyncio.run(page())  # -&gt; ['2 photos', 'sunny']</code></pre>
<p>What has to happen in order now stands in one function, <code>people</code>. <code>gather</code> starts both chains, and each goes on as soon as its own answer is there.</p>`],
["5. The three versions side by side", `<table class="trace"><tr><th>how</th><th>people</th><th>weather</th><th>total</th></tr>
<tr><td>one by one</td><td>UFPP...</td><td>....WWW</td><td>7</td></tr>
<tr><td>by stage</td><td>U..FPP</td><td>WWW...</td><td>6</td></tr>
<tr><td>by chain</td><td>UFPP</td><td>WWW.</td><td>4</td></tr></table>
<p>One letter is one second in which a request is open: U for the user, F for the friends, P for the photos, W for the weather. A dot is a second without one. The two dots between U and F are the seconds that the second version gives away.</p>`],
["6. What the event loop does", `<p>The last version again, now from the side of the loop:</p>
<table class="trace"><tr><th>second</th><th>what runs</th><th>still open</th></tr>
<tr><td>0</td><td>asks for user and weather</td><td>user, weather</td></tr>
<tr><td>1</td><td>got user, asks for friends</td><td>weather, friends</td></tr>
<tr><td>2</td><td>got friends, asks for photos</td><td>weather, photos</td></tr>
<tr><td>3</td><td>got weather</td><td>photos</td></tr>
<tr><td>4</td><td>got photos</td><td>none</td></tr></table>
<p>Each row is one short moment of work. An answer arrives, and the coroutine that waited for it runs on to its next <code>await</code>. Between the rows nothing runs at all: the loop sleeps until the next answer comes. That is why one thread is enough, for two chains or for thousands.</p>`],
["7. Cost, and the cases to test", `<p>All three versions send the same four requests. The other computers have just as much to do as before, only the waiting overlaps. So first find the chains, and then look at the longest one: making any other part faster doesn't help.</p>
<p>Test a slow weather service. With 10 seconds instead of 3, the page needs 10, although the photos are there after 4. So give this one call a limit, in a coroutine of its own: <code>asyncio.wait_for(get("weather", 10), 5 * SECOND)</code>. Catch the <code>asyncio.TimeoutError</code> right there, and the page is ready after 5 seconds, without the weather.</p>
<p>Why not catch it around <code>gather</code>? Because <code>gather</code> hands on the first error, and then the page gets nothing, not even the photos. Test that, too: let one of the four requests fail.</p>`]]},
faq:[
["<code>await</code>, <code>gather</code> or <code>create_task</code>: which one do I take?", `<p>Write <code>await f()</code> if you can't go on without the answer. Take <code>gather(f(), g())</code> if you want several answers and need them all before you go on. Take <code>create_task(f())</code> if your own code has something else to do in the meantime. It puts <code>f</code> in the queue and comes back at once. The task doesn't start there and then, but when your own code next has to wait. You get its result later, with <code>await task</code>.</p>`],
["What happens to the others when one call in <code>gather</code> fails?", `<p>You get the error at once. The others run on, but nobody collects their answers. With <code>return_exceptions=True</code>, <code>gather</code> waits for all of them and puts the errors into the list of results, so you can look at each one. A <code>TaskGroup</code> (Python 3.11 or newer) does something else again: at the first error it cancels all the others, so no work goes on unseen.</p>`],
["I started a task, and it never finished. Why?", `<p>Probably your program was done first. When the main coroutine returns, <code>asyncio.run</code> cancels every task that is still running. So <code>await</code> the task before the end. And always keep it in a variable or a set. The loop alone doesn't keep it alive, so Python may throw away a task that nobody else holds, even in the middle of its work.</p>`],
["Can I call an async function from normal code?", `<p>Yes, at the top of the program: <code>asyncio.run(main())</code> starts a loop, runs <code>main</code> to its end and gives you the result. Inside an <code>async def</code>, write <code>await</code>. A second <code>asyncio.run</code> there raises a RuntimeError, because a loop is running already. The same happens in a Jupyter notebook, but there you can write <code>await main()</code> straight into a cell.</p>`],
["If there is only one thread, who receives the answers while it is busy?", `<p>The operating system. It collects what arrives, for all connections, whatever your program is doing. When the loop has time, it asks: "Which connections have something for me?" Then it wakes the coroutines that wait for them. So an answer from a website or a database doesn't get lost while a task is computing. It only lies there a little longer.</p>`]],
myth:[
["<code>await</code> makes any function wait politely", `The function itself must be written for it. <code>await requests.get(url)</code> first blocks everything until the page is there, and then raises a TypeError. Use an async library, or <code>await asyncio.to_thread(requests.get, url)</code>.`],
["My <code>for</code> loop has an <code>await</code>, so the others get their turn", `Only if something really waits there. If <code>check(x)</code> just computes, <code>await check(x)</code> runs straight through, and a million rounds of it hold up every other task. An <code>await asyncio.sleep(0)</code> now and then lets the others in.`],
["<code>asyncio.timeout(1)</code> stops everything that takes too long", `It can only stop a task that waits at an <code>await</code>. A long calculation or <code>time.sleep(10)</code> runs to its end first, because the loop gets no chance to step in.`],
["asyncio has no race conditions", `Between two <code>await</code>s no other task can come in. But what you read before an <code>await</code> may be out of date after it, because other tasks ran meanwhile. Read it again, or hold an <code>asyncio.Lock</code>.`]]});
// ==== pydeep.typing ====
MORE({id:"pydeep.typing",
wk:{t:"A café bill: find the crash before the first guest does",
h:`<p>A café keeps its prices in a dict: <code>{"tea": 3, "cake": 4}</code>. A function works out what an order costs: two cakes make 8. It has a mistake in it. Can you find it without waiting for the wrong guest?</p>`,
steps:[
["1. The obvious way: try it out", `<pre><code class="py">menu = {"tea": 3, "cake": 4}

def cost(menu, name, count):
    price = menu.get(name)
    return price * count

cost(menu, "cake", 2)  # -&gt; 8</code></pre>
<p>You try it with cake and with tea, and both are right. A week later, a guest wants two cups of cocoa, which isn't on the menu. Then <code>get</code> gives <code>None</code>, Python can't work out <code>None * 2</code>, and the program stops with a TypeError.</p>
<p>Trying out only shows what happens with the values that you thought of.</p>`],
["2. Write down what goes in and what comes out", `<p>So add hints to the first line. In the menu, the keys are text and the values are whole numbers. The name is text, the count is a whole number, and a whole number comes back:</p>
<p><code>def cost(menu: dict[str, int], name: str, count: int) -&gt; int:</code></p>
<p>For Python nothing changes, and cocoa still stops the program. But a type checker, such as mypy, now has something to start from. It doesn't run your function. It goes through it line by line and asks one question: <b>what kinds of value can be in this name here?</b></p>`],
["3. Trace the checker", `<table class="trace"><tr><th>line</th><th>price can be</th><th>result</th></tr>
<tr><td>price = menu.get(name)</td><td>int or None</td><td>fine</td></tr>
<tr><td>return price * count</td><td>int or None</td><td>error: None * int</td></tr></table>
<p>How does it know about the <code>None</code>? A checker brings along hints for Python's own functions. For a dict with whole numbers as values, they say that <code>get</code> gives an <code>int</code> or <code>None</code>. In the next line it goes through both: <code>int * int</code> works, <code>None * int</code> doesn't. So it reports that line, and nobody had to think of cocoa.</p>`],
["4. Repair it, and trace again", `<p>What should happen with a name that isn't on the menu? No tool can decide that for you. Say you want an error that names the missing thing:</p>
<table class="trace"><tr><th>line</th><th>price can be</th></tr>
<tr><td>price = menu.get(name)</td><td>int or None</td></tr>
<tr><td>if price is None:</td><td>int or None</td></tr>
<tr><td>raise ValueError(name)</td><td>None</td></tr>
<tr><td>return price * count</td><td>int</td></tr></table>
<p>The <code>if</code> sorts the values. Inside it, <code>price</code> can only be <code>None</code>, and this way ends at the <code>raise</code>. So whoever reaches the last line has an <code>int</code>. Checkers call this <b>narrowing</b>. Now there is nothing left to report.</p>`],
["5. The code, with a small class for the order", `<pre><code class="py">from dataclasses import dataclass

@dataclass
class Order:
    name: str
    count: int = 1

def cost(menu: dict[str, int], order: Order) -&gt; int:
    price = menu.get(order.name)
    if price is None:
        raise ValueError(order.name)
    return price * order.count

cost({"tea": 3, "cake": 4}, Order("cake", 2))  # -&gt; 8</code></pre>
<p>Two cakes still cost 8. But why a class for two values? Because the checker knows its fields. If you write <code>order.cuont</code>, it reports that an <code>Order</code> has no such field. In a dict, <code>order["cuont"]</code> would look fine to it, and the program would stop later with a KeyError. And <code>@dataclass</code> keeps the class short: inside it, you write only the two lines with the hints.</p>`],
["6. What it can't see, and the cases to test", `<p>A checker knows <b>kinds</b> of values, not the values. It has nothing against <code>Order("cake", -2)</code>, or against <code>price + order.count</code>, because these are all whole numbers. It also accepts <code>menu[order.name]</code>, although that raises a KeyError for cocoa. So you still need tests: a name on the menu, a name that isn't, and a count of 0. And decide what a count of -2 should do.</p>
<p>The cost: a few words in the first line of each function, and a check that you run after every change. You won't notice any difference in how fast the program runs. But if nobody runs the checker, the hints are only comments, and comments can be wrong for years.</p>`]]},
faq:[
["mypy says \"Success\", but my code is clearly wrong. Why?", `<p>Often because the function has no hints. mypy skips the inside of such functions, unless you ask for more with <code>--strict</code>. So write <code>-&gt; None</code> even for a function that takes nothing and returns nothing: then it is checked. The other reason is <code>Any</code>. With a value of this type everything is allowed, and <code>json.loads</code> returns one.</p>`],
["Where should I write hints? Everywhere?", `<p>At every function: what goes in and what comes out. That is where people and tools need them. Most names inside a function need none, because the checker works them out: after <code>n = len(words)</code> it knows that <code>n</code> is an <code>int</code>. An empty list is different: <code>found: list[str] = []</code> tells it what will go in.</p>`],
["<code>List[int]</code> or <code>list[int]</code>? <code>Optional[int]</code> or <code>int | None</code>?", `<p>Both pairs mean the same to a checker. <code>list[int]</code> works since Python 3.9, and <code>int | None</code> since 3.10. Before that, you had to import <code>List</code> and <code>Optional</code> from <code>typing</code>, so you still meet them in older code. Write the new form, unless your program has to run on an old version.</p>`],
["Dataclass, NamedTuple or dict: which one do I take?", `<p>A dict, if you only learn the keys while the program runs, such as the words of a text. A dataclass, if you know the fields when you write the code. A <code>NamedTuple</code> is a tuple whose places have names: it can't be changed, and you can unpack it with <code>x, y = point</code>. That doesn't work with a dataclass.</p>`],
["Why does <code>next: Node | None</code> inside <code>class Node</code> raise a NameError?", `<p>Because Python works out the hint while it is still building the class, and there is no <code>Node</code> yet. Put the hint in quotes: <code>next: "Node | None" = None</code>. A checker reads it just the same. From Python 3.14 on, a hint is worked out only when somebody asks for it, so there it works without the quotes.</p>`]],
myth:[
["<code>tuple[int]</code> is a tuple with any number of whole numbers", `<code>list[int]</code> works like that. But a hint for a tuple names each place: <code>tuple[int]</code> has exactly one, and a point on a map is <code>tuple[int, int]</code>. For any length, write <code>tuple[int, ...]</code>, with three dots.`],
["Type hints make Python faster", `The usual Python doesn't use them when it runs your code. They save time in another place: you find mistakes earlier, and your editor can suggest the right names.`],
["Hints only help when the whole program has them", `You can add them one function at a time. What comes back from a function without hints counts as <code>Any</code> for mypy, so it says nothing about it. Begin with new functions, and with those where a mistake would be expensive.`],
["Nothing in a frozen dataclass can change", `<code>frozen=True</code> only stops you from putting something new into a field. A list in a field can still grow: <code>basket.items.append("tea")</code> works. And an object with a list inside can't be a dict key, because a list has no hash. Use a tuple instead.`]]});
// ==== pydeep.pytest ====
MORE({id:"pydeep.pytest",
wk:{t:"The sign says \"open\", but the door is locked",
h:`<p>A library is open from 9:00 until 18:00. A screen at the door says <code>open</code> or <code>closed</code>, and a small function decides which. How do you test a function whose answer depends on the time of day?</p>`,
steps:[
["1. The obvious way: test it as it is", `<pre><code class="py">from datetime import datetime

def sign():
    hour = datetime.now().hour
    is_open = 9 &lt;= hour &lt;= 18
    return "open" if is_open else "closed"

sign() in ("open", "closed")  # -&gt; True</code></pre>
<p>What can a test say about this function? <code>assert sign() == "open"</code> passes at noon and fails at midnight, although nobody has changed the code. The check in the last line passes at any time of day. But it would also pass for a sign that always says <code>open</code>.</p>
<p>So the first test tells you what time it is, and the second tells you nothing.</p>`],
["2. Let the time come in from outside", `<p>The function does two jobs: it looks at the clock, and it decides. Only the second job has a rule, so only that needs many tests. Take the clock out, and hand the hour in: <code>def sign(hour)</code>.</p>
<p>The program now calls <code>sign(datetime.now().hour)</code>. A test calls <code>sign(18)</code>, also at ten in the morning, and nobody has to wait for the evening.</p>`],
["3. Which hours are worth a test?", `<p>Mistakes sit where a rule changes. This one changes twice, at 9 and at 18. So take the last hour before each change and the first one after it: 8 and 9, 17 and 18. Add the two ends of the day, 0 and 23.</p>
<p>Next to each hour, write down what the sign should say. Take that from the rule, not from the code. If you run the code and copy its answers, you copy its mistakes, too.</p>`],
["4. Trace it", `<table class="trace"><tr><th>hour</th><th>should say</th><th>says</th><th>test</th></tr>
<tr><td>0</td><td>closed</td><td>closed</td><td>passed</td></tr><tr><td>8</td><td>closed</td><td>closed</td><td>passed</td></tr>
<tr><td>9</td><td>open</td><td>open</td><td>passed</td></tr><tr><td>17</td><td>open</td><td>open</td><td>passed</td></tr>
<tr><td>18</td><td>closed</td><td>open</td><td>failed</td></tr><tr><td>23</td><td>closed</td><td>closed</td><td>passed</td></tr></table>
<p>From 18:00 to 18:59 the sign sends people to a locked door. The code says <code>hour &lt;= 18</code>, but the last open hour is 17. A test at 12 o'clock, the first one that comes to mind, would have passed.</p>`],
["5. The code, with its tests", `<pre><code class="py">def sign(hour):
    is_open = 9 &lt;= hour &lt; 18
    return "open" if is_open else "closed"

CASES = [(0, "closed"), (8, "closed"), (9, "open"),
         (17, "open"), (18, "closed"), (23, "closed")]

def test_sign(hour, expected):
    assert sign(hour) == expected

def failing(cases):
    bad = []
    for case in cases:
        try:
            test_sign(*case)
        except AssertionError:
            bad.append(case)
    return bad

failing(CASES)  # -&gt; []</code></pre>
<p><code>failing</code> does in small what pytest does: it runs the test once for each row, and remembers the rows where the <code>assert</code> fails. With pytest you don't write it. Put your code into a file called <code>test_sign.py</code>, write the test as below, and type <code>pytest</code> on the command line:</p>
<pre><code>import pytest

@pytest.mark.parametrize("hour, expected", CASES)
def test_sign(hour, expected):
    assert sign(hour) == expected</code></pre>
<p>Each row then counts as a test of its own, and if one fails, pytest shows you both values.</p>`],
["6. And the line with the clock?", `<pre><code class="py">from datetime import datetime

def sign(hour):
    is_open = 9 &lt;= hour &lt; 18
    return "open" if is_open else "closed"

def door(clock=datetime.now):
    return sign(clock().hour)

door(lambda: datetime(2030, 5, 1, 18, 30))  # -&gt; 'closed'</code></pre>
<p>What is left has no rule in it. To test it all the same, hand in a <b>fake clock</b>: a function that always gives the time that you want. Here it is always 18:30, so the answer must be <code>closed</code>. The real program calls <code>door()</code> and gets the real clock.</p>
<p>Look at <code>clock=datetime.now</code>, without brackets. This hands over the clock itself. A default such as <code>now=datetime.now()</code>, with brackets, is worked out only once, when Python reads the <code>def</code> line. Then the sign would never change while the program runs.</p>`],
["7. Cost, and the next change", `<p>Six tests are done in a moment, and they give the same answer at any time of day. That is why you can run them after every change.</p>
<p>Next month the library stays open until 20:00? First change the table: 18 becomes <code>open</code>, and there are two new rows, 19 with <code>open</code> and 20 with <code>closed</code>. Run it and see it fail. Then change the code until every row passes. Also decide what <code>sign(24)</code> should do. If it should raise a ValueError, that is one more promise, and <code>pytest.raises</code> tests it.</p>`]]},
faq:[
["My test passes alone, but fails when all the tests run. Why?", `<p>Because another test has left something behind: a global list that is no longer empty, a file, a changed setting. Every test should start fresh. Let a fixture build a new object for each test. For files, <code>tmp_path</code> gives each test an empty folder of its own. For settings, use <code>monkeypatch</code>, which takes its changes back after the test.</p>`],
["How do I test a function that prints its result?", `<p>It is best to let it return the text, and to print it outside. Then you can write <code>assert bill(3) == "3 teas: 9"</code>. If you can't change the function, let your test ask for pytest's <code>capsys</code>. After the call, <code>capsys.readouterr().out</code> holds everything that was printed, with a <code>\\n</code> at the end of each line.</p>`],
["How do I compare decimal numbers in a test?", `<p>Not with <code>==</code>, because <code>0.1 + 0.2</code> gives 0.30000000000000004. Write <code>assert total == pytest.approx(0.3)</code>, which allows a very small difference. With money, it is better to count in whole cents. Then <code>==</code> is right again.</p>`],
["Do I write the test before the code or after it?", `<p>Both work. If you write it first, you have to decide what the function should do before you think about how. For a bug, always write the test first, and see it fail. Then repair the code, and see it pass. If the test has never failed, you can't know that it would notice this bug at all.</p>`],
["Stub, fake, mock: what is the difference?", `<p>All of them stand in for something real. A stub gives prepared answers. A fake really works, but in a simpler way, such as a dict instead of a database. A mock also remembers how it was called, so you can check that <code>charge</code> was called exactly once. Many people say "mock" for all three. What matters is that your test needs no network, no real clock and nobody else's computer.</p>`]],
myth:[
["100% coverage means that everything is tested", `Coverage only counts which lines have run. It doesn't know if a test looked at their results, or if the difficult values were among them. In the example above, one test at 12 o'clock already runs both lines of <code>sign(hour)</code>. That is 100%, and still it can't find the mistake at 18:00.`],
["If a test fails, the code is wrong", `It only means that the test and the code don't agree. Perhaps the rule has changed, and the test still wants the old one. Find out which of the two is right. And never change a test only to make it pass.`],
["I can work out the expected value with the same formula", `Then both sides make the same mistake, and the test passes. Work out one example by hand, and write down the number: <code>assert price(3) == 30</code>.`],
["The more tests, the better", `Tests for 10, 11, 12, 13 and 14 o'clock all ask the same question. They find nothing new, and when the rule changes, you may have to change every one of them. One test for each rule and two at each border tell you more.`]]});
// ==== pydeep.memory ====
MORE({id:"pydeep.memory",
wk:{t:"The undo button that ate all the memory",
h:`<p>A drawing app keeps the old pictures, so that you can undo a stroke. A picture has 1,000 × 1,000 points with 4 bytes each, so it takes 4 MB. After an afternoon of drawing, the app has filled the whole memory. Python cleans up by itself, doesn't it? So what went wrong?</p>`,
steps:[
["1. The obvious way: keep every picture", `<pre><code class="py">class Picture:
    def __init__(self, strokes):
        self.strokes = strokes

def paint(strokes, old):
    now = Picture(0)
    for n in range(strokes):
        # keep it for undo
        old.append(now)
        now = Picture(n + 1)
    return len(old)

paint(500, [])  # -&gt; 500</code></pre>
<p><code>now</code> is the picture on the screen. (To keep the example short, a picture only remembers how many strokes it has.) At each stroke of the pen, the app puts it into the list <code>old</code> and makes a new one.</p>
<p>It works, and at first nobody notices anything. But after 500 strokes there are 500 old pictures and the one on the screen: 501 × 4 MB = 2,004 MB.</p>`],
["2. Follow the first picture", `<p>CPython, the usual Python, frees an object as soon as its count of holders is zero. So count who holds picture 0:</p>
<table class="trace"><tr><th>line</th><th>held by</th><th>count</th></tr>
<tr><td>now = Picture(0)</td><td>now</td><td>1</td></tr>
<tr><td>old.append(now)</td><td>now, old</td><td>2</td></tr>
<tr><td>now = Picture(1)</td><td>old</td><td>1</td></tr>
<tr><td>499 more strokes</td><td>old</td><td>1</td></tr></table>
<p>The count never gets to zero, because the list still holds the picture. For Python it isn't rubbish: somebody could press undo 500 times and get back to it. It can't know that nobody ever will. That is also why <code>gc.collect()</code> doesn't help here. It only frees what the program can no longer reach.</p>`],
["3. Give the list an end", `<p>How many steps back does anybody need? Let's say 20. A <code>deque(maxlen=20)</code> works like a list with room for 20 things. When it is full, the next <code>append</code> pushes out the oldest one. To see it work, here is one with room for three:</p>
<table class="trace"><tr><th>stroke</th><th>in old</th><th>freed</th></tr>
<tr><td>1</td><td>0</td><td>none</td></tr><tr><td>2</td><td>0 1</td><td>none</td></tr><tr><td>3</td><td>0 1 2</td><td>none</td></tr>
<tr><td>4</td><td>1 2 3</td><td>0</td></tr><tr><td>5</td><td>2 3 4</td><td>1</td></tr><tr><td>6</td><td>3 4 5</td><td>2</td></tr></table>
<p>Stroke 4 needs a place, so picture 0 falls out. Nothing else holds it. Its count goes from 1 to 0, and Python frees it at that moment. Nobody had to write <code>del</code>.</p>`],
["4. The code, with both versions", `<pre><code class="py">import weakref
from collections import deque

class Picture:
    alive = weakref.WeakSet()

    def __init__(self, strokes):
        self.strokes = strokes
        Picture.alive.add(self)

def paint(strokes, old):
    now = Picture(0)
    for n in range(strokes):
        old.append(now)
        now = Picture(n + 1)
    return len(Picture.alive)

paint(500, []), paint(500, deque(maxlen=20))  # -&gt; (501, 21)</code></pre>
<p>A <code>WeakSet</code> knows the pictures but doesn't hold them: its references don't count. So its length says how many pictures are still alive. With the list, all 501 are. With the deque there are 21: twenty for undo, and one on the screen. That is 84 MB, after 500 strokes and after 5,000.</p>
<p>Did you notice what happens between the two calls? When the first one is over, nobody holds its list any more. The list is freed, and all its pictures go with it.</p>`],
["5. The same leak, better hidden", `<p>Now somebody wants to show what the last stroke has changed. So each picture also keeps the one before it: <code>self.before = before</code>. The deque still has its limit. Count the living pictures again:</p>
<table class="trace"><tr><th>version</th><th>100 strokes</th><th>500 strokes</th></tr>
<tr><td>list</td><td>101</td><td>501</td></tr><tr><td>deque</td><td>21</td><td>21</td></tr><tr><td>deque and before</td><td>101</td><td>501</td></tr><tr><td>link cut</td><td>21</td><td>21</td></tr></table>
<p>In the third row, the leak is back. The newest picture holds the one before it, that one holds the one before, and so on down to picture 0. A limit for the list is no use if there is another way to the old pictures. So don't ask "Where did I store it?". Ask <b>"Who can still get to it?"</b></p>
<p>The last row shows the cure. After every <code>append</code>, the oldest picture in the deque lets go of the one before it: <code>old[0].before = None</code>. Then no way leads to the older ones any more, and Python frees them.</p>`],
["6. Cost, and how to find this in a big program", `<p>In the first version the memory grows with every stroke: O(n). With the limit it stays at 21 pictures: O(1). The price is that undo ends after 20 steps. If that isn't enough, store only what each stroke has changed, instead of whole pictures.</p>
<p>In a big program, measure before you guess. Take two snapshots with <code>tracemalloc</code>, some minutes apart, and compare them. That shows which line made the memory that has been added. Then look for whatever still holds those objects. As a test, count the living objects after 100 and after 1,000 rounds. The number must stop growing.</p>`]]},
faq:[
["Is it a cycle, or does something still hold my objects? How do I find out?", `<p>Count the living ones, with a <code>WeakSet</code> as in the example. Then call <code>gc.collect()</code> and count again. If there are fewer now, some of them only held each other. If the number stays the same, they aren't rubbish. Something in your program still leads to them: a list, a cache, or a variable that lives too long. While you search, <code>gc.get_referrers(x)</code> shows you objects that refer to <code>x</code>.</p>`],
["My function is over. Are its variables freed?", `<p>The names are gone, and with them every object that only they were holding. An object lives on if somebody keeps what you returned, if you have put it into a list outside, or if an inner function that still exists uses it. A generator that is paused keeps all its variables, too, until it has finished or is thrown away.</p>`],
["Does it ever help to write <code>del big</code>?", `<p>Yes, in a loop with big things. In <code>data = load(path)</code>, Python first loads the new file, and only then does <code>data</code> let go of the old one. So for a while both are in memory. A <code>del data</code> at the end of each round avoids that. At the end of a function you don't need it, because the names vanish anyway.</p>`],
["<code>sys.getsizeof</code> says that my huge list is tiny. Why?", `<p>It only measures the list itself: a short header, and 8 bytes for each reference. What the references lead to isn't included. A list with one text of 10 million letters in it counts as less than 100 bytes. Add up the contents yourself, or let <code>tracemalloc</code> measure how much memory a part of your program takes.</p>`],
["Why does <code>sys.getrefcount(None)</code> give such a huge number?", `<p>Because <code>None</code> is used everywhere and must never be freed. Since Python 3.12, such objects have one fixed number instead of a real count. Small whole numbers and <code>True</code> belong to them, too. For an object that you have made yourself, you get a real count. But it is often one higher than you expect, because <code>getrefcount</code> itself holds the object during the call.</p>`]],
myth:[
["A reference cycle is a memory leak", `It is only cleaned up later. The collector finds such groups by itself, without your help. It matters when the objects are very big, because they stay in memory until then.`],
["<code>gc.disable()</code> stops Python from freeing memory", `It only switches off the search for cycles. The counting goes on, and most objects are still freed as soon as nobody holds them. Some programs do this to avoid short pauses. Cycles then stay in memory until somebody calls <code>gc.collect()</code>.`],
["A whole number takes 4 or 8 bytes", `In C, yes. In Python every number is an object with a count and a type: 28 bytes for a small one in the usual 64-bit version, and 8 more for each place in a list that refers to it. For millions of numbers, take <code>array</code> or NumPy, which store them side by side.`],
["<code>x = None</code> frees the memory, <code>del x</code> only removes the name", `For the object, both are the same: one holder less. It is freed if that was the last one. Only the name is different: after <code>del x</code> it is gone, and after <code>x = None</code> it refers to <code>None</code>.`]]});
// ==== pydeep.bytecode ====
MORE({id:"pydeep.bytecode",
wk:{t:"Why does this treasure hunt end after one box?",
h:`<p>In every box lies a note with the number of the next box: <code>[2, 0, 3, 1]</code>. You start at box 0. Take the note out, go to the box that it names, and stop when you come to an empty box. In which order do you visit the boxes? By hand: box 0 sends you to 2, box 2 to 3, box 3 to 1, and box 1 back to 0. So the answer is <code>[0, 2, 3, 1]</code>.</p>`,
steps:[
["1. The obvious way: one clever line", `<pre><code class="py">def hunt(box, i):
    way = []
    while box[i] is not None:
        way.append(i)
        i, box[i] = box[i], None
    return way

hunt([2, 0, 3, 1], 0)  # -&gt; [0]</code></pre>
<p>The last line of the loop reads well: go to the box on the note, and leave this one empty. Python accepts it and shows no error. But the hunt is over after a single box. So what does this line really do?</p>`],
["2. Don't guess: look at the bytecode", `<p><code>dis.dis(hunt)</code> prints the small instructions that Python has made out of the function. In Python 3.12, our line has nine. (Other versions use slightly different ones, but they do the work in the same order.) They pass values on through a <b>stack</b>, a pile where you add and take away only at the top:</p>
<ul><li><code>LOAD_FAST</code> and <code>LOAD_CONST</code> put a value on top.</li>
<li><code>BINARY_SUBSCR</code> takes a place and a list, and puts back what lies in that place.</li>
<li><code>SWAP 2</code> exchanges the top two.</li>
<li><code>STORE_FAST</code> takes the top value and gives it to a name.</li>
<li><code>STORE_SUBSCR</code> takes a place, a list and a value, and writes the value into the list.</li></ul>`],
["3. Trace the stack", `<table class="trace"><tr><th>step</th><th>instruction</th><th>stack</th><th>i</th></tr>
<tr><td>1</td><td>LOAD_FAST box</td><td>box</td><td>0</td></tr>
<tr><td>2</td><td>LOAD_FAST i</td><td>box, 0</td><td>0</td></tr>
<tr><td>3</td><td>BINARY_SUBSCR</td><td>2</td><td>0</td></tr>
<tr><td>4</td><td>LOAD_CONST None</td><td>2, None</td><td>0</td></tr>
<tr><td>5</td><td>SWAP 2</td><td>None, 2</td><td>0</td></tr>
<tr><td>6</td><td>STORE_FAST i</td><td>None</td><td>2</td></tr>
<tr><td>7</td><td>LOAD_FAST box</td><td>None, box</td><td>2</td></tr>
<tr><td>8</td><td>LOAD_FAST i</td><td>None, box, 2</td><td>2</td></tr>
<tr><td>9</td><td>STORE_SUBSCR</td><td>empty</td><td>2</td></tr></table>
<p>The top of the stack is on the right. In step 6, <code>i</code> gets its new value, 2. Only then, in step 8, does Python look up <code>i</code> to see which box it should empty. So it empties box 2, the one you want to go to, and box 0 keeps its note. In the next round box 2 is empty, and the hunt is over.</p>`],
["4. The rule behind it", `<p>The bytecode has shown you a rule of the language, and it holds in every version. <b>First, Python works out the whole right side. Then it fills the targets on the left, one after the other, from left to right.</b> A target such as <code>box[i]</code> is only looked up when its turn comes.</p>
<p>That is why <code>a, b = b, a</code> is safe. Both old values are on the stack before the first name changes, and neither target needs the other. In our line, the second target needs the first.</p>`],
["5. The code", `<pre><code class="py">def hunt(box, i):
    way = []
    while box[i] is not None:
        way.append(i)
        note = box[i]
        box[i] = None
        i = note
    return way

hunt([2, 0, 3, 1], 0)  # -&gt; [0, 2, 3, 1]</code></pre>
<table class="trace"><tr><th>round</th><th>i</th><th>note</th><th>boxes after</th></tr>
<tr><td>1</td><td>0</td><td>2</td><td>_ 0 3 1</td></tr><tr><td>2</td><td>2</td><td>3</td><td>_ 0 _ 1</td></tr>
<tr><td>3</td><td>3</td><td>1</td><td>_ 0 _ _</td></tr><tr><td>4</td><td>1</td><td>0</td><td>_ _ _ _</td></tr></table>
<p>An empty box is shown as <code>_</code>. Now each round empties the box where you are, and the way is <code>[0, 2, 3, 1]</code>, as by hand. <code>box[i], i = None, box[i]</code> would be right as well, because there the box comes first. But then everybody who reads it has to know the rule. With one more name, nobody has to think about it.</p>`],
["6. Cost, and where you meet this again", `<p>Every box is emptied once, so n boxes on the way take O(n) steps. The three lines have ten instructions instead of nine, and nobody will ever notice that.</p>
<p>Some interview problems ask you to put each number in its own place, and one line seems enough: <code>nums[i], nums[nums[i] - 1] = nums[nums[i] - 1], nums[i]</code>. It has the same trap. For <code>[3, 1, 2]</code> and i = 0 it gives <code>[2, 3, 2]</code>, and the 1 is lost. The first target changes <code>nums[i]</code>, and the second one reads it again. So work out the place first: <code>j = nums[i] - 1</code>. Then swap <code>nums[i]</code> and <code>nums[j]</code>.</p>
<p>Test a box that names itself, <code>[0]</code>, a start in the middle, and boxes that don't all lie on the way: in <code>[1, 0, 3, 2]</code>, a start at 0 visits only two.</p>`]]},
faq:[
["So is Python compiled or interpreted?", `<p>Both. CPython, the usual Python, first compiles your file to bytecode. Then its virtual machine interprets the bytecode, step by step. And the two words describe the program that runs your code, not the language: PyPy runs the same Python code, but turns busy loops into machine code while they run.</p>`],
["What is the difference between bytecode and machine code?", `<p>Machine code is made for one kind of processor, which carries it out itself. Bytecode is made for a program, the virtual machine, and that needs many machine steps for each instruction. This costs time. In return, the same bytecode works on different kinds of computers, as long as they have the same version of Python.</p>`],
["Where is the <code>.pyc</code> file of my script?", `<p>There is none. Python saves the bytecode only for modules that you <b>import</b>, in the folder <code>__pycache__</code>. The file that you start yourself is compiled again every time. For a small script, that takes next to no time. If a big one is slow to start, move most of its code into a module, and import that.</p>`],
["Why is <code>sum(nums)</code> faster than my own loop?", `<p>In your loop, the virtual machine has to carry out several instructions for every number: get the next one, store it, load two values, add them, store the result, jump back. <code>sum(nums)</code> is a single call. The loop inside it is written in C and was compiled to machine code. So it pays to know the built-in functions.</p>`],
["How do I read what <code>dis</code> prints?", `<p>Each row is one instruction. From left to right you see the line in your file (only where a new one begins), the name of the instruction, and often a number. If there are brackets, they say what the number stands for. <code>LOAD_FAST 1 (i)</code> means: put local variable number 1 on the stack, which is <code>i</code>. Up to Python 3.12, there is one more number in front of the name, the place of the instruction in the bytecode. And newer versions often join two instructions into one, so your list may be shorter than the one above.</p>`]],
myth:[
["A <code>.pyc</code> file hides my source code", `Names and texts can be read in it with any editor, passwords too, and there are tools that turn bytecode back into Python. Besides, the file only works with the version of Python that made it.`],
["Comments and long names make a program slower", `Comments don't get into the bytecode at all. And a local variable is only a number there: place 0, place 1. So take the name that explains itself.`],
["I should write 86400, because <code>60 * 60 * 24</code> costs time", `The compiler works that out once, before the program runs. In the bytecode there is only the 86400. So write the form that people understand.`],
["Fewer lines mean less work", `<code>[f(x) for x in nums if f(x) &gt; 10]</code> is one line, but it calls <code>f</code> twice for each item that it keeps. A loop with <code>y = f(x)</code> has more lines, and calls it once.`]]});
