// ==== py.comprehension ====
MORE({id:"py.comprehension",
wk:{t:"Which plants need water today?",
h:`<p>You look after a friend's plants. <code>("fern", 4, 3)</code> means: the fern got water 4 days ago, and it needs some every 3 days. The other plants are <code>("cactus", 9, 14)</code>, <code>("ivy", 2, 5)</code>, <code>("mint", 1, 1)</code> and <code>("basil", 3, 2)</code>. Which plants need water today?</p>`,
steps:[
["1. The obvious way first", `<p>Go through the list, and delete every plant that can wait. What is left needs water.</p><pre><code class="py">plants = [("fern", 4, 3), ("cactus", 9, 14), ("ivy", 2, 5),
          ("mint", 1, 1), ("basil", 3, 2)]

for plant in plants:
    name, days, every = plant
    if days &lt; every:
        plants.remove(plant)

len(plants)  # -&gt; 4</code></pre><p>Four are left: fern, ivy, mint and basil. But the ivy got water 2 days ago, and it needs some only every 5 days. It can wait, and still it's in the list. Why?</p>`],
["2. What went wrong", `<table class="trace"><tr><th>place</th><th>plant</th><th>can wait?</th><th>list afterwards</th></tr>
<tr><td>0</td><td>fern</td><td>no</td><td>fern cactus ivy mint basil</td></tr><tr><td>1</td><td>cactus</td><td>yes</td><td>fern ivy mint basil</td></tr>
<tr><td>2</td><td>mint</td><td>no</td><td>fern ivy mint basil</td></tr><tr><td>3</td><td>basil</td><td>no</td><td>fern ivy mint basil</td></tr></table>
<p>The ivy is missing in the second column. When the cactus goes, the ivy moves up to place 1. But the loop has finished with place 1 and goes on with place 2, so nobody ever looks at the ivy. Don't delete from a list while you go through it.</p>`],
["3. Turn the question round", `<p>Leave <code>plants</code> as it is, and <b>build a new list of what you want to have</b>. With a loop, you start with an empty list, go through the plants, check each one, and append its name. Every loop of this kind answers three questions:</p><ul><li>What goes into the new list? The <code>name</code>.</li><li>Where does it come from? <code>for name, days, every in plants</code>.</li><li>Which ones count? <code>if days &gt;= every</code>.</li></ul><p>Write the three answers in this order between square brackets, and you have the comprehension.</p>`],
["4. The code", `<pre><code class="py">plants = [("fern", 4, 3), ("cactus", 9, 14), ("ivy", 2, 5),
          ("mint", 1, 1), ("basil", 3, 2)]

def needs_water(plants):
    return [name for name, days, every in plants if days &gt;= every]

needs_water(plants)  # -&gt; ['fern', 'mint', 'basil']</code></pre><p>There is no empty list at the start and no <code>append</code>. The square brackets already say: this will be a list.</p>`],
["5. Trace it", `<table class="trace"><tr><th>name</th><th>days &gt;= every</th><th>keep?</th><th>new list</th></tr>
<tr><td>fern</td><td>4 &gt;= 3</td><td>yes</td><td>fern</td></tr><tr><td>cactus</td><td>9 &gt;= 14</td><td>no</td><td>fern</td></tr>
<tr><td>ivy</td><td>2 &gt;= 5</td><td>no</td><td>fern</td></tr><tr><td>mint</td><td>1 &gt;= 1</td><td>yes</td><td>fern mint</td></tr>
<tr><td>basil</td><td>3 &gt;= 2</td><td>yes</td><td>fern mint basil</td></tr></table>
<p>This time the ivy has its turn, because <code>plants</code> doesn't change. Look at the order too. You write the front part first, but Python works it out last: it takes a plant, checks the <code>if</code>, and only then goes to the front. That's why <code>[10 / x for x in nums if x != 0]</code> never divides by 0.</p>`],
["6. Another question, another form", `<p>How many days can each plant still wait? Now no plant may be missing. A filter would drop some of them, so there is no <code>if</code> at the end. Only the front part changes: <code>every - days</code>. For the fern that gives -1, because it's a day late, and <code>max</code> makes a 0 of it. And because each number belongs to a name, make a dict: curly brackets, and <code>name:</code> before the value.</p><pre><code class="py">plants = [("fern", 4, 3), ("cactus", 9, 14), ("ivy", 2, 5),
          ("mint", 1, 1), ("basil", 3, 2)]
wait = {name: max(0, every - days) for name, days, every in plants}

wait  # -&gt; {'fern': 0, 'cactus': 5, 'ivy': 3, 'mint': 0, 'basil': 0}</code></pre><p>If you only want to know whether there is anything to do today, you need no list at all: <code>any(days &gt;= every for name, days, every in plants)</code>. It stops at the first plant that needs water, and here that's the fern.</p>`],
["7. Cost, and the cases to test", `<p>Each plant is looked at once: O(n) time, and O(n) space for the new list. A loop with <code>append</code> does the same work. The first way was not only wrong but also slower: each <code>remove</code> searches from the front and then moves the rest, so all of them together can cost O(n²). Test an empty list, and a day on which no plant needs water: both give <code>[]</code>. And test a plant that is due exactly today, like the mint. With <code>&gt;</code> in the place of <code>&gt;=</code>, it would stay dry.</p>`]]},
faq:[
["Is a comprehension faster than a loop?", `<p>Usually a bit, because Python doesn't have to call <code>append</code> in every round. But the number of rounds is the same. Both are O(n): with ten times as many items, both take about ten times as long. So if a program is much too slow, a comprehension won't save it. What helps then is a better idea, for example a dict in the place of a search. Choose the form that is easier to read.</p>`],
["How do I write <code>elif</code> in a comprehension?", `<p>There is no <code>elif</code>. You can put one choice after another: <code>"cold" if t &lt; 10 else "mild" if t &lt; 20 else "hot"</code>. Python tests them from left to right. But with three or more, the line is hard to read. Then write a small function <code>feels(t)</code> with a normal <code>if</code>, <code>elif</code> and <code>else</code>, and call it: <code>[feels(t) for t in temps]</code>. You can also test that function alone.</p>`],
["What do I get if no item passes the filter?", `<p>An empty list. That's not an error, and it isn't <code>None</code>. But look at what you do with it next. <code>sum</code> of nothing is 0, and <code>any</code> is False. <code>all</code> is True, because there is no item that breaks the rule. <code>max</code> and <code>min</code> have no answer and stop with a <code>ValueError</code>, so tell them what to give you then: <code>max((x for x in nums if x &lt; 0), default=0)</code>.</p>`],
["I print it and see <code>&lt;generator object …&gt;</code>. Where are my values?", `<p>You wrote round brackets, and they don't make a tuple here. <code>(x * 2 for x in nums)</code> is a generator expression: it knows how to work out the values, but it hasn't started yet. Give it to something that asks for them: <code>list(…)</code> or <code>tuple(…)</code> to have them all, <code>sum(…)</code> for one number. If you wanted a list anyway, write square brackets.</p>`],
["Does the <code>x</code> in a comprehension overwrite my own <code>x</code>?", `<p>No. After <code>x = 5</code> and <code>[x for x in range(3)]</code>, your <code>x</code> is still 5. The name inside belongs only to the comprehension. A normal loop is different: <code>for x in range(3):</code> uses your <code>x</code>, and afterwards it's 2. Choose another name anyway. Two things with the same name confuse everybody who reads the code.</p>`]],
myth:[
["<code>[x * 2 for x in nums]</code> doubles the numbers in <code>nums</code>", `It builds a new list and leaves <code>nums</code> as it was. If you don't give the new list a name, it's gone. Some tasks say "change the list in place". Then write <code>nums[:] = [x * 2 for x in nums]</code>. It puts the new values into the old list, so the caller sees them too.`],
["From a string I get a string, from a dict I get a dict", `The brackets decide what comes out, not what goes in. <code>[ch for ch in "hello" if ch != "l"]</code> is the list <code>['h', 'e', 'o']</code>. If you want text again, put <code>"".join(…)</code> around it. And from a dict, <code>[k for k in d]</code> makes a list of its keys.`],
["Without the square brackets, it always needs less memory", `Only if the values are used one at a time, as in <code>sum</code>, <code>any</code> or <code>max</code>. <code>sorted</code> can't put the values in order before it has them all, so it makes a list of them. <code>join</code> makes one too. With a million values, a million are in memory either way.`]]});
// ==== py.errors ====
MORE({id:"py.errors",
wk:{t:"How cold is it? A program that handles every answer",
h:`<p>A weather diary asks every morning: "How many degrees is it outside?" People type whatever they like: first <code>"minus 3"</code>, then nothing at all, then <code>"-3"</code>. The program should ask again until it gets a whole number, and then hand it back.</p>`,
steps:[
["1. The obvious way first", `<p>Look at the text before you turn it into a number: <code>if text.isdigit():</code>, and only then <code>int(text)</code>. "12" gets through, and "cold" doesn't. So far, so good. Then winter comes, and it's 3 degrees below zero. <code>"-3".isdigit()</code> is False, because a minus sign isn't a digit. The program refuses the right answer.</p>`],
["2. Check first, or try?", `<p>Compare what the check says with what <code>int</code> can really read:</p><table class="trace"><tr><th>text</th><th>isdigit()</th><th>int()</th></tr>
<tr><td>"12"</td><td>True</td><td>12</td></tr><tr><td>"-3"</td><td>False</td><td>-3</td></tr><tr><td>" 5 "</td><td>False</td><td>5</td></tr>
<tr><td>"²"</td><td>True</td><td>ValueError</td></tr><tr><td>""</td><td>False</td><td>ValueError</td></tr><tr><td>"cold"</td><td>False</td><td>ValueError</td></tr></table>
<p>For three of the six texts, the check is wrong. You could improve it: allow a minus sign, cut off the spaces, and so on. But nobody knows better than <code>int</code> what <code>int</code> can read. So don't guess. <b>Let it try, and say what should happen if it can't.</b></p>`],
["3. Which error, and what then?", `<p>Which error do you expect? Type <code>int("cold")</code> once, and the last line of the traceback tells you: <code>ValueError</code>. And what can you do about it? Here you can ask again. A wrong answer should cost one round, not the whole program, so the <code>try</code> stands inside the loop. Put only the line into it that can fail. If more lines stand there, you may catch a <code>ValueError</code> from one of them, and ask for a new number although the number was fine.</p>`],
["4. The code", `<pre><code class="py">def read_degrees(answers):
    for text in answers:
        try:
            degrees = int(text)
        except ValueError:
            print("Please type a whole number, like -3.")
        else:
            return degrees
    raise ValueError(f"no number in {len(answers)} answers")

read_degrees(["minus 3", "", "-3"])  # -&gt; -3</code></pre><p>The list stands for what people type, one answer after the other. In a real program, <code>input()</code> would take its place. Python gets to the <code>raise</code> line only if none of the answers was a number.</p>`],
["5. Trace it", `<table class="trace"><tr><th>text</th><th>int(text)</th><th>which block runs</th></tr>
<tr><td>"minus 3"</td><td>ValueError</td><td>except: ask again</td></tr><tr><td>""</td><td>ValueError</td><td>except: ask again</td></tr>
<tr><td>"-3"</td><td>-3</td><td>else: return -3</td></tr></table>
<p>Two errors happen, and the program goes on, because both are of the kind that you named. In the third round nothing goes wrong, so <code>else</code> runs, and the function is finished.</p>`],
["6. If no answer is a number", `<p>With <code>["cold", "very cold"]</code> the loop ends, and there is no result. You could give back 0. But 0 degrees is a real temperature: the diary would get a wrong entry, and nobody would notice. So the function raises an error of its own, with a message that helps. If nobody catches it, the program stops, and the end of the traceback looks like this:</p><pre><code>  File "diary.py", line 9, in read_degrees
    raise ValueError(f"no number in {len(answers)} answers")
ValueError: no number in 2 answers</code></pre><p>Read it from the bottom: what happened, then the line that raised the error, then the number of this line and the name of the function. Above that stands the call that led there.</p>`],
["7. Cost, and the cases to test", `<p>Each answer is tried once: O(n) for n answers. Test a good first answer, an empty one, one with spaces around it, and a list without any number. Then try <code>"12.5"</code>. <code>int</code> reads only whole numbers from a text, so this is a <code>ValueError</code> too. If you want to allow it, use <code>float</code>. But <code>"12,5"</code>, the way people write it in many countries, is too much for <code>float</code> as well. So ask first which answers should count.</p>`]]},
faq:[
["Can one <code>except</code> catch two kinds of errors?", `<p>Yes, with brackets: <code>except (ValueError, KeyError):</code>. Use that if you do the same thing for both. If not, write two <code>except</code> blocks, one below the other. As with <code>elif</code>, Python takes the first one that fits, and only that one. So the special kind must stand above the general one. A missing file raises a <code>FileNotFoundError</code>, and that's a kind of <code>OSError</code>. If <code>except OSError</code> comes first, a block for the missing file below it never runs.</p>`],
["Why can't I catch a <code>SyntaxError</code> in my own file?", `<p>Because nothing has run yet. Python reads the whole file first. If a colon or a bracket is missing, it can't make sense of the file and doesn't even start, so your <code>try</code> never begins. Other errors happen while the program runs, at the line that can't do its work. That's why a program with a misspelt name in line 90 may run well up to line 89.</p>`],
["The traceback is long, and most of it isn't my code. Where do I look?", `<p>Read the last line first: what went wrong? Then go up until you find the name of <b>your own</b> file. There your code called something from a library, and the lines below belong to that library. Most of the time the library is fine, but it got a value that it can't use. So print the values from your line just before it, and see which one is a surprise.</p>`],
["What is the <code>e</code> in <code>except ValueError as e</code>?", `<p>The error itself, as an object. <code>print(e)</code> shows only its message, without the type. For a <code>KeyError</code> that's just the missing key, so you see <code>'b'</code> and wonder what it means. <code>print(repr(e))</code> shows both: <code>KeyError('b')</code>. The name <code>e</code> exists only inside the <code>except</code> block. If you need the message later, store it: <code>problem = str(e)</code>.</p>`],
["Does <code>try</code> make my program slower?", `<p>Hardly, as long as nothing goes wrong. Only an exception that really happens takes longer than a simple <code>if</code>. You notice that when it happens in millions of rounds. So <code>try</code> is right for what goes wrong now and then. For what is normal, for example a 0 in every second row that you don't want to divide by, use an <code>if</code>.</p>`]],
myth:[
["After the <code>except</code>, the <code>try</code> block goes on where it stopped", `The rest of the <code>try</code> block is skipped. Python runs the <code>except</code> block and goes on below the whole statement. That's why a <code>try</code> around a loop ends the loop at the first error, while a <code>try</code> inside the loop ends only one round.`],
["An exception means that there is a mistake in my code", `It can also be something that you can't prevent: a file is gone, the network is down, somebody types a word where a number should be. A good program expects that. A real mistake in your code, such as a <code>NameError</code>, shouldn't be caught. Repair it.`],
["I don't need <code>finally</code>: I can write the line below the <code>try</code>", `That line is skipped if the error isn't caught, or if the <code>try</code> block ends with a <code>return</code>. <code>finally</code> runs in both cases. So it's the place for things that must happen anyway, such as closing a connection.`],
["An error has to be caught in the function in which it happens", `If nobody catches it there, it goes up to the function that made the call, then to the one above, and so on. Often that's better. In the example above, <code>read_degrees</code> knows that no answer was a number. But only the program that called it knows what to do then: ask again in an hour, or leave this day empty.`]]});
// ==== py.files ====
MORE({id:"py.files",
wk:{t:"A game that still knows your best score tomorrow",
h:`<p>Three rounds of a quiz are played. Ana gets 90 points, then Ben gets 120, then Ana gets 70. The game should keep the best score of each player, and it should still know them after a restart.</p>`,
steps:[
["1. The obvious way first", `<p>Keep the scores in a dict: <code>scores = {"Ana": 90}</code>. That works until you close the game. The dict lives in the memory of the running program, and when the program ends, it's gone. What should still be there tomorrow has to go into a file. JSON is a good form for it: <code>json.dump</code> writes a dict into a file as text, and <code>json.load</code> makes a dict of it again.</p>`],
["2. Two quick ways that go wrong", `<p>After each round, you could write only the new score. Here is what the file holds after two rounds, once opened with <code>"w"</code>, and once with <code>"a"</code>:</p><table class="trace"><tr><th>round</th><th>with "w"</th><th>with "a"</th></tr>
<tr><td>Ana 90</td><td>{"Ana": 90}</td><td>{"Ana": 90}</td></tr><tr><td>Ben 120</td><td>{"Ben": 120}</td><td>{"Ana": 90}{"Ben": 120}</td></tr></table>
<p>With <code>"w"</code>, Ana is gone, because the file was emptied before Ben was written. With <code>"a"</code>, both are there. But now two JSON texts stand one behind the other, and <code>json.load</code> expects only one. It stops with a <code>JSONDecodeError</code>.</p>`],
["3. Read, change, write", `<p>In a dict you can change one value. In a file, the characters stand side by side, and if a 90 becomes a 120, there is no room for the third digit. So make three moves: <b>read everything into a dict, change the dict, write everything back</b>. Now <code>"w"</code> is right. The old text may go, because you have all of it in the dict.</p><p>What about the very first round? There is no file yet, so opening it to read raises a <code>FileNotFoundError</code>. Here that isn't a problem. It only means that nobody has played yet, so start with an empty dict.</p>`],
["4. The code", `<pre><code class="py">import json
from pathlib import Path
from tempfile import mkdtemp

path = Path(mkdtemp()) / "scores.json"

def save_score(path, name, points):
    try:
        with open(path, encoding="utf-8") as f:
            scores = json.load(f)
    except FileNotFoundError:
        scores = {}
    scores[name] = max(points, scores.get(name, 0))
    with open(path, "w", encoding="utf-8") as f:
        json.dump(scores, f)

save_score(path, "Ana", 90)
save_score(path, "Ben", 120)
save_score(path, "Ana", 70)
path.read_text(encoding="utf-8")  # -&gt; '{"Ana": 90, "Ben": 120}'</code></pre><p><code>mkdtemp</code> makes a new, empty folder, so the example starts without a file. In your own game, <code>path</code> is just the name of your file, such as <code>"scores.json"</code>. Look at the two <code>with</code> blocks: they stand one below the other, not one inside the other. The file is closed after reading, before it's opened again to write.</p>`],
["5. Trace it", `<table class="trace"><tr><th>round</th><th>read from the file</th><th>written back</th></tr>
<tr><td>Ana 90</td><td>no file, so {}</td><td>{"Ana": 90}</td></tr><tr><td>Ben 120</td><td>{"Ana": 90}</td><td>{"Ana": 90, "Ben": 120}</td></tr>
<tr><td>Ana 70</td><td>{"Ana": 90, "Ben": 120}</td><td>{"Ana": 90, "Ben": 120}</td></tr></table>
<p>Each call begins with what the last call left in the file, not with something that the program still remembers. So it also works if you close the game between two rounds. In the last row nothing changes, because 70 is less than Ana's 90, and <code>max</code> keeps the higher one.</p>`],
["6. What if the program stops halfway?", `<p>Opening with <code>"w"</code> empties the file at once. If the program crashes before <code>json.dump</code> is done, the old scores are gone, and the new ones aren't complete. That's why careful programs write everything to a second file in the same folder first, and close it. Then this file takes the place of the old one: <code>os.replace("scores.tmp", "scores.json")</code>. The move is a single step. Whoever opens <code>scores.json</code> gets the old file or the new one, never half of one.</p>`],
["7. Cost, and the cases to test", `<p>Every round reads and writes the whole file, so with n players it costs O(n), even if only one number changes. For a game that's fine. With a million players you would take a database, which changes only the place that has to change. Test the first round without a file, a new player, a better score and a worse one. Then test a damaged file: <code>json.load</code> stops with an error, and that's good. If you caught this one too and started with <code>{}</code>, you would write over scores that somebody could still rescue.</p>`]]},
faq:[
["Python says <code>FileNotFoundError</code>, but the file is there. Why?", `<p>A plain name such as <code>"data.txt"</code> means: in the folder in which the program was started. That's not always the folder of your script. <code>print(Path.cwd())</code> shows you where Python looks. To look next to the script, write <code>Path(__file__).parent / "data.txt"</code>. Check the name too. Windows often hides the ending, so a file that looks like <code>data.txt</code> can really be called <code>data.txt.txt</code>.</p>`],
["I wrote something, but the file is still empty. Why?", `<p>Probably it's still open. What you write is collected first, and the last part goes into the file only when you close it. A <code>with</code> block does that at its end, so look at the file after it. Without <code>with</code>, you have to call <code>f.close()</code> yourself, and that's easy to forget. Does another program have to see each line at once, as in a log? Then call <code>f.flush()</code> after every line.</p>`],
["Why does the second <code>f.read()</code> give me an empty text?", `<p>An open file has a place where you are, like a bookmark. <code>read()</code> goes from there to the end, and the bookmark stays at the end. So there is nothing left for the second call. The same happens with a second <code>for line in f</code>. Read once, and keep the result: <code>text = f.read()</code>. Or go back to the start with <code>f.seek(0)</code>.</p>`],
["Where do the empty lines between my lines come from?", `<p>On the screen: each line from the file brings its own line break, and <code>print</code> adds another one. Write <code>print(line, end="")</code>, or take the break off first with <code>line.rstrip("\\n")</code>. In a CSV file that you write on Windows: open it with <code>newline=""</code>. The <code>csv</code> module writes the line breaks itself. Without this setting, Python on Windows changes them, and there is an empty line after every row.</p>`],
["When do I take JSON, when CSV, and when plain text?", `<p>CSV, when every entry has the same columns. It opens in any spreadsheet program, but everything in it is text. JSON, when things lie inside each other, such as an order with a list of items. It also remembers what is a number and what is text. Plain text, when people read it, or when you only ever add lines at the end, as in a log. And if several programs change the data at the same time, take a database.</p>`]],
myth:[
["<code>str(my_dict)</code> gives me JSON", `It looks almost the same, but Python writes <code>'single quotes'</code>, <code>True</code> and <code>None</code>. JSON wants double quotes, <code>true</code> and <code>null</code>. So another program can't read it, and <code>json.loads</code> can't either. Use <code>json.dumps(my_dict)</code>.`],
["A dict comes back from JSON exactly as I saved it", `Not always. In JSON, a key is always text, so <code>{7: "Ana"}</code> comes back as <code>{"7": "Ana"}</code>, and <code>d[7]</code> gives a <code>KeyError</code>. Turn the keys into numbers again: <code>{int(k): v for k, v in d.items()}</code>.`],
["The ending <code>.csv</code> makes a file a table", `The ending is only a part of the name. It tells people and programs what to expect, but it changes nothing inside. If you rename a photo to <code>photo.csv</code>, it's still a photo. What counts is how the text in the file is built.`]]});
// ==== py.modules ====
MORE({id:"py.modules",
wk:{t:"Your birthday on a Saturday: in which year is the next one?",
h:`<p>Say your birthday is on 14 May. In 2026 that's a Thursday. You want a big party, so it should be a Saturday. In which year is it a Saturday for the first time?</p>`,
steps:[
["1. The obvious way first", `<p>A year has 365 days: 52 weeks and 1 day. So every year, your birthday moves on by one weekday. After Thursday in 2026 comes Friday in 2027, and then Saturday in 2028. It sounds right, but it's wrong. 2028 is a leap year with a 29 February, so this time your birthday moves on by <b>two</b> days. 14 May 2028 is a Sunday.</p>`],
["2. Repair it, or borrow it?", `<p>You could repair the rule: two days in a leap year. But which years are leap years? Every fourth one, but not 2100, although 2000 was one. And a birthday in January moves by two days a year later, because it comes before the 29 February. Every such rule is a place for a new mistake. Everybody needs dates, so somebody has surely written all this down already. Look in the standard library first. The module is called <code>datetime</code>.</p>`],
["3. Get to know the tool", `<p>Before you use something from a module, find out what goes in and what comes out. <code>date(2028, 5, 14)</code> makes a date: year, month, day, in this order. <code>help(date.weekday)</code> tells you what <code>weekday()</code> gives back: <b>Monday is 0, Sunday is 6</b>. So Saturday is 5. If you guess 6, the program runs without any error, and your party is on a Sunday.</p>`],
["4. The code", `<pre><code class="py">from datetime import date

def next_saturday(day, month, year):
    while date(year, month, day).weekday() != 5:
        year += 1
    return year

next_saturday(14, 5, 2026)  # -&gt; 2033</code></pre><p>The first line takes one name out of the module, and you can use it as if it were your own. The loop asks for each year: is it a Saturday? If not, it goes on to the next year. Your code has no rule about leap years at all. <code>date</code> knows them.</p>`],
["5. Trace it", `<table class="trace"><tr><th>year</th><th>weekday()</th><th>14 May is a</th></tr>
<tr><td>2026</td><td>3</td><td>Thursday</td></tr><tr><td>2027</td><td>4</td><td>Friday</td></tr><tr><td>2028</td><td>6</td><td>Sunday</td></tr><tr><td>2029</td><td>0</td><td>Monday</td></tr>
<tr><td>2030</td><td>1</td><td>Tuesday</td></tr><tr><td>2031</td><td>2</td><td>Wednesday</td></tr><tr><td>2032</td><td>4</td><td>Friday</td></tr><tr><td>2033</td><td>5</td><td>Saturday</td></tr></table>
<p>In 2028 and in 2032, the number moves on by two: those are the leap years. The first of these jumps goes right over Saturday. That's why you have to wait until 2033, five years longer than the simple rule promised.</p>`],
["6. What does the tool do inside?", `<p>An interviewer may ask how <code>weekday()</code> works. It doesn't go through the years. A date can be written as one number, the days counted from 1 January of the year 1: <code>date(2028, 5, 14).toordinal()</code> is 740481. Weekdays repeat every 7 days, so only the remainder after dividing by 7 matters. <code>740481 % 7</code> is 0, and that means Sunday, because day 1 was a Monday. So it's a short calculation, however far away the year is.</p>`],
["7. Cost, and the cases to test", `<p>Each year costs O(1), and you never have to look at more than 12 years. Test a start year that fits already: 2033 has to give 2033. Then test somebody who was born on 29 February. <code>date(2027, 2, 29)</code> stops with a <code>ValueError</code>, because there is no such day. Do they celebrate on 28 February or on 1 March? No module can know that, so ask. A module knows the calendar. What your program should do with it is your decision.</p>`]]},
faq:[
["How do I use a function from another file of mine?", `<p>Save that file in the same folder, for example as <code>birthdays.py</code>. In the other file, write <code>from birthdays import next_saturday</code>, without the <code>.py</code>. Then call the function as if it stood right there. Are there also lines in <code>birthdays.py</code> that try the function out? Put them under <code>if __name__ == "__main__":</code>, or they run whenever somebody imports the file.</p>`],
["Module, package, library: what is what?", `<p>A module is one file with Python code. A package is a folder with several modules in it. Library is a loose word for any collection of code that others can use, big or small. One thing is confusing: what you install with pip is called a package too, even if it's only a single file. So when somebody says "package", ask yourself if they mean the folder or the thing to install.</p>`],
["Why does <code>datetime.now()</code> fail after <code>import datetime</code>?", `<p>Because two things have the same name. In the module <code>datetime</code> there is a class that is also called <code>datetime</code>. After <code>import datetime</code>, the name means the module, so you have to write <code>datetime.datetime.now()</code>. After <code>from datetime import datetime</code>, it means the class, and <code>datetime.now()</code> works. The error "module has no attribute" often tells you just this: the name isn't what you think it is.</p>`],
["May I import things in a coding interview?", `<p>Usually yes. <code>Counter</code>, <code>deque</code> and <code>heapq</code> are normal tools, and it's good to know them. Say what the tool does and what it costs. But if the tool <b>is</b> the task, as in "write a heap", you have to build it yourself. If you aren't sure, ask: "May I use heapq here?" You don't have to know every function by heart. Say what you need, and ask if you may look up the details.</p>`],
["Where do the imports go?", `<p>At the top of the file. There, everybody sees at once what the file needs. And if a module is missing, you find out when the program starts, not an hour later. An <code>import</code> inside a function works too. It runs when the function is called. Keep that for special cases, for example when two files need each other, or when a big module is needed only rarely.</p>`]],
myth:[
["<code>from math import sqrt</code> loads only this one function", `Python loads the whole module either way. The difference is only the name that you get: <code>sqrt</code>, or <code>math</code> with everything behind the dot. So take the form that is easier to read. The program doesn't start any faster.`],
["One import at the start is enough for all my files", `Each file has its own names. If <code>helpers.py</code> uses <code>math.sqrt</code>, it needs its own <code>import math</code>, even if the file that you start has one already. Nothing is wasted: Python loads the module only once, and both files use the same one.`],
["Python starts at <code>if __name__ == \"__main__\":</code>", `In some languages, a program begins at a function called main. Python begins at line 1 and goes from top to bottom. This line is a normal <code>if</code>. It's true only in the file that you started, so the block below it is skipped on import.`],
["<code>random</code> is good enough to make a password", `Its numbers only look random. They come from a formula, and whoever has seen enough of them can work out the next ones. For a game that's fine. For passwords and secret links, use the module <code>secrets</code>, for example <code>secrets.choice(letters)</code>.`]]});
// ==== py.venv ====
MORE({id:"py.venv",
wk:{t:"You ask for two packages: how many do you get?",
h:`<p>Your project needs two packages: <code>maps</code> and <code>charts</code>. But packages use other packages too. This dictionary says which ones. (The names are only examples: don't install them.) What ends up in your environment?</p><pre><code class="py">needs = {
    "maps": ["images", "net"],
    "charts": ["images", "fonts"],
    "images": [],
    "net": ["certs"],
    "fonts": [],
    "certs": [],
}</code></pre>`,
steps:[
["1. The slow way first", `<p>Suppose pip installed only the two packages that you named. You start the program and read: <code>No module named 'images'</code>. You install <code>images</code> and start again: <code>No module named 'net'</code>. And so on. Each start shows you only one missing package, because Python stops at the first error. And some packages are imported only when somebody presses a certain button. Then the last error turns up weeks later.</p>`],
["2. Read the lists instead", `<p>That's why pip doesn't work like that. Every package brings a list of what it needs, and pip reads these lists before it installs anything. One look isn't enough, though: <code>maps</code> needs <code>net</code>, and <code>net</code> has a list of its own, with <code>certs</code> on it. So carry two things along: what you have <b>found</b>, and what is still <b>to do</b>. Take a name from "to do". If you've found it before, skip it. If it's new, write it down, and put everything that it needs under "to do".</p>`],
["3. Trace it", `<p>At the start, <code>maps</code> and <code>charts</code> are under "to do". Each time, take the <b>last</b> name there.</p><table class="trace"><tr><th>take</th><th>new?</th><th>it needs</th><th>to do after that</th></tr>
<tr><td>charts</td><td>yes</td><td>images, fonts</td><td>maps, images, fonts</td></tr><tr><td>fonts</td><td>yes</td><td>nothing</td><td>maps, images</td></tr>
<tr><td>images</td><td>yes</td><td>nothing</td><td>maps</td></tr><tr><td>maps</td><td>yes</td><td>images, net</td><td>images, net</td></tr>
<tr><td>net</td><td>yes</td><td>certs</td><td>images, certs</td></tr><tr><td>certs</td><td>yes</td><td>nothing</td><td>images</td></tr>
<tr><td>images</td><td>no</td><td>skip</td><td>nothing</td></tr></table>
<p><code>images</code> comes up twice, once for <code>charts</code> and once for <code>maps</code>, but it goes into the environment only once. You asked for two packages, and you get six.</p>`],
["4. The code", `<pre><code class="py">def everything(wanted, needs):
    todo, found = list(wanted), []
    while todo:
        name = todo.pop()
        if name in found:
            continue
        found.append(name)
        todo.extend(needs[name])
    return found

needs = {
    "maps": ["images", "net"], "charts": ["images", "fonts"],
    "images": [], "net": ["certs"], "fonts": [], "certs": [],
}
len(everything(["maps", "charts"], needs))  # -&gt; 6</code></pre><p><code>list(wanted)</code> makes a copy. The loop takes names off <code>todo</code> until it's empty. Without the copy, it would empty the list that you passed in.</p>`],
["5. What you want, and what you got", `<p>In your own file, write only <code>maps</code> and <code>charts</code>: these are the two that you use. The other four only came along. If the next version of <code>maps</code> works without <code>net</code>, a fresh installation leaves out <code>net</code> and <code>certs</code>, and you don't have to change anything. But if your own code imports <code>images</code> as well, write it down too. A lock file names all six, each with its exact version. So one file says what you want, and the other says what you got.</p>`],
["6. Take one out again", `<p>You don't need <code>charts</code> any more. What can go? Ask the same function: <code>everything(["maps"], needs)</code> finds <code>maps</code>, <code>net</code>, <code>certs</code> and <code>images</code>. So <code>fonts</code> can go too, but <code>images</code> has to stay, because <code>maps</code> needs it. <code>pip uninstall charts</code> doesn't work that out. It removes only <code>charts</code>, and <code>fonts</code> stays behind. The clean way: take <code>charts</code> out of your file, delete <code>.venv</code>, make a new one and install again. You can throw an environment away at any time, because the file brings the packages back. With a lock file, you even get the same versions.</p>`],
["7. Cost, and the cases to test", `<p>Each package is written down once, and each entry in the lists is read once. With hundreds of packages, make <code>found</code> a set, because <code>in</code> has to search a list from the front. Test an empty list: nothing is needed, so nothing is found. Test two packages that need each other: there, only the check for <code>found</code> ends the loop. A name that isn't in <code>needs</code> stops with a <code>KeyError</code>, just as pip stops when it can't find a package.</p><p>One thing is left out here: the versions. Say <code>maps</code> asks for <code>images&gt;=2</code> and <code>charts</code> for <code>images&lt;2</code>. No version of <code>images</code> fits both, and an environment can't hold two. So pip goes back and tries older versions of <code>maps</code> and <code>charts</code>. If none of them fit together, it stops with an error.</p>`]]},
faq:[
["Do I have to activate the environment again every time?", `<p>Only if you want to type just <code>python</code> and <code>pip</code>. <code>activate</code> tells one terminal window which ones you mean, so each new window needs it again. While it's on, the line usually starts with <code>(.venv)</code>, and <code>deactivate</code> switches it off. Many editors do this for you, once you've told them which environment to use. You can also do without it: on macOS and Linux, <code>.venv/bin/python main.py</code> names the right Python directly, and <code>uv run main.py</code> finds the environment of the project by itself.</p>`],
["Can I rename or move my project folder?", `<p>Your code usually doesn't mind, but the environment does. When it's made, its full path is written into several of its files, and after the move they still point to the old place. Don't repair it: delete <code>.venv</code>, make a new one, and install from your file. That's also why you can't give the folder to a friend. The paths would be wrong, and some packages contain parts that work on one operating system only.</p>`],
["What do the three numbers in <code>2.31.0</code> mean?", `<p>In many packages, the last number goes up for a repair, the middle one for something new, and the first one when old code may stop working. That's why people write <code>&gt;=2.31,&lt;3</code>: repairs and new things are welcome, breaking changes aren't. With a 0 in front, as in 0.110, anything may still change. But it's a promise, not a law. A repair can break something too, and some packages count by year instead.</p>`],
["pip says <code>externally-managed-environment</code>. What now?", `<p>Nothing is broken. On many Linux systems, the system's own programs use the global Python too. If you changed a package there, one of them could stop working, so pip refuses. Make an environment, activate it and try again: inside it, pip works as usual. The message also names a way round it, <code>--break-system-packages</code>. The name says what can happen, so leave it alone.</p>`],
["Should I learn pip and venv, or uv?", `<p>Start with <code>pip</code> and <code>venv</code>. They usually come with Python, you'll meet them in most guides, and you see every single step. uv does the same steps faster, and it also writes the lock file for you. Don't mix the two in one project: an environment made by <code>uv venv</code> normally has no pip of its own, so <code>pip install</code> can put the package somewhere else. The ideas are the same in both: one environment per project, a list of what you want, and a record of what you got. In an interview, those ideas count more than the commands.</p>`]],
myth:[
["pip installs into the folder that I'm in", `The folder plays no part. What counts is which pip runs, and that's normally the one of the active environment. If project A's environment is active, and you go to the folder of project B, <code>pip install requests</code> still puts the package into A. <code>python -m pip --version</code> shows you the place. (<code>uv add</code> is different: it looks for the project that you're in.)`],
["After <code>pip install -r requirements.txt</code>, the environment matches the file", `It adds what is missing, and changes versions that don't fit. But a package that isn't in the file stays. So if you forget to write one down, you don't notice: your program runs for you, and fails for everybody else. A fresh environment shows it at once.`],
["What I import has the same name as what I install", `Often, but not always. For <code>import yaml</code> you need <code>pip install pyyaml</code>, and for <code>import PIL</code> it's <code>pip install pillow</code>. The authors choose both names. If you aren't sure, look in the package's guide, and don't guess.`],
["An environment protects my computer from bad packages", `It only keeps packages apart. The code in them runs with your rights: it can read your files and use your network, and some packages run code while they're being installed. So check the name before you install. Some bad packages are called almost the same as a famous one.`]]});
// ==== py.sorting ====
MORE({id:"py.sorting",
wk:{t:"S, M, L, XL: how does Python learn this order?",
h:`<p>A sports club hands out T-shirts, the small sizes first: S, M, L, XL. Each shirt has a name and a size. Sort them.</p><pre><code class="py">shirts = [("Raj", "M"), ("Eva", "XL"), ("Tom", "S"),
          ("Noor", "L"), ("Ida", "S")]</code></pre>`,
steps:[
["1. The obvious way first", `<p>Sort by the second part: <code>sorted(shirts, key=lambda x: x[1])</code>. Python doesn't complain, but the sizes come out as L, M, S, S, XL. That's the order of the alphabet. Python compares letters, and it has no idea that an L is bigger than an S. The right order isn't in your data at all. Only you know it, so you have to tell Python.</p>`],
["2. Size by size", `<p>You could go through the list four times: first pick out every S, then every M, then every L, then every XL. With four sizes, that's quick enough. With 500 kinds of things, you'd go through the list 500 times. And there's a trap: none of the rounds picks out an XXL. That shirt is gone, and there isn't even an error.</p>`],
["3. What could Python compare?", `<p>Numbers. So write the order of the sizes down once, and give each size a number: S is 0, M is 1, L is 2, XL is 3. That's a job for a dictionary. Now the key is a question that every shirt can answer: <b>what number does your size have?</b> Python sorts by these answers. What you get back are the shirts, not the numbers.</p>`],
["4. Trace it", `<table class="trace"><tr><th>name</th><th>size</th><th>key</th><th>place</th></tr>
<tr><td>Raj</td><td>M</td><td>1</td><td>3</td></tr><tr><td>Eva</td><td>XL</td><td>3</td><td>5</td></tr><tr><td>Tom</td><td>S</td><td>0</td><td>1</td></tr>
<tr><td>Noor</td><td>L</td><td>2</td><td>4</td></tr><tr><td>Ida</td><td>S</td><td>0</td><td>2</td></tr></table>
<p>The smallest key gets the first place. Tom's and Ida's shirts both have the key 0. The sort is stable, so these two keep the order they had in the list: Tom before Ida.</p>`],
["5. The code", `<pre><code class="py">SIZES = ["S", "M", "L", "XL"]

def by_size(shirts):
    rank = {size: i for i, size in enumerate(SIZES)}
    return sorted(shirts, key=lambda x: rank[x[1]])

shirts = [("Raj", "M"), ("Eva", "XL"), ("Tom", "S"),
          ("Noor", "L"), ("Ida", "S")]
out = by_size(shirts)
[name for name, size in out]  # -&gt; ['Tom', 'Ida', 'Raj', 'Noor', 'Eva']</code></pre><p>You don't type the numbers yourself: <code>enumerate</code> counts. If the club adds XS one day, write it at the front of <code>SIZES</code>, and all the other numbers go up by one. <code>SIZES.index(x[1])</code> would work as a key too. But it searches the list again for every shirt, and the dictionary finds the number in one step.</p>`],
["6. One more rule", `<p>Should shirts of the same size be sorted by name, from A to Z? Then ask two questions, and give back a tuple: <code>key=lambda x: (rank[x[1]], x[0])</code>. Now Ida comes before Tom. And because a size is a number now, you can turn it round: with <code>-rank[x[1]]</code> as the first part, XL comes first, and within each size, the names still run from A to Z. You can't put a minus in front of the text "XL".</p>`],
["7. Cost, and the cases to test", `<p>Every shirt needs one lookup, and then comes the sort: O(n log n). With so few sizes, even O(n) is possible: one pass, and each shirt goes onto the pile of its size. Test an empty list, and a list in which all sizes are the same. That one has to come back unchanged. Then test an XXL: <code>rank["XXL"]</code> stops with a <code>KeyError</code>. Here that's good news, because an error today is better than somebody without a shirt tomorrow. If unknown sizes should go to the end instead, use <code>rank.get(x[1], len(SIZES))</code>.</p><p>The same idea sorts weekdays, playing cards, or tasks marked "low", "medium" and "high".</p>`]]},
faq:[
["In <code>key=lambda p: p[1]</code>, where does <code>p</code> come from?", `<p>Python fills it in. It goes through the list and calls your small function once for each item, and <code>p</code> is that item. The name is up to you: <code>lambda pair: pair[1]</code> does the same. If there's a function already, hand it over without brackets, as in <code>key=len</code>. With <code>key=len()</code>, you'd call it yourself, on the spot and with nothing in it, and Python would stop with a <code>TypeError</code>.</p>`],
["How do I sort a dictionary by its values?", `<p>Sort its pairs: <code>sorted(d.items(), key=lambda pair: pair[1])</code>. You get a list of tuples, the smallest value first. <code>dict(…)</code> around it makes a dictionary again, and that keeps the new order. Don't let the word "key" confuse you. The keys of the dictionary and the <code>key=</code> of the sort have nothing to do with each other. <code>sorted(d)</code> alone gives you only the dictionary's keys, in order.</p>`],
["After the sort, how do I know where each item stood before?", `<p>Sort the positions, not the values: <code>sorted(range(len(a)), key=lambda i: a[i])</code>. For <code>a = [30, 10, 20]</code> you get <code>[1, 2, 0]</code>. So the smallest value stands at position 1, the next one at position 2, and the biggest at position 0. The list <code>a</code> itself doesn't change. You need this when a task asks for positions, but is easier to solve in sorted order.</p>`],
["If there is <code>key</code>, what is <code>cmp_to_key</code> for?", `<p>A key looks at one item alone. Some rules are easier to say about two, as in the example with the largest number. Does "3" or "30" come first? Put them together both ways: 330 is more than 303, so "3" comes first. You write that as a function that compares two items, and <code>cmp_to_key</code> makes a key out of it. You'll rarely need it. Look for a normal key first: it's shorter, and it usually runs faster.</p>`],
["Why does Émile come after Zoe?", `<p>Python compares letters by their numbers in Unicode. There, A to Z come first, then a to z, and letters with accents come later. <code>key=str.lower</code> takes care of the capitals, but é still comes after z. There's no single right order either: ö comes after z in Swedish, and next to o in German. So a program has to know the language, for example with the module <code>locale</code>. In an interview, it's enough to mention it.</p>`]],
myth:[
["<code>a.reverse()</code> sorts from big to small", `It only turns the list round as it is: <code>[3, 1, 2]</code> becomes <code>[2, 1, 3]</code>. Nothing gets compared. To sort from big to small, write <code>a.sort(reverse=True)</code>.`],
["<code>max(words)</code> finds the longest word", `It finds the last one in the order of the alphabet: <code>max(["elephant", "zoo"])</code> is <code>"zoo"</code>. Without a key, words are compared letter by letter, from the left. For the longest word, write <code>max(words, key=len)</code>.`],
["Once a list is sorted, it stays sorted", `Sorting is something that you do once. The list doesn't remember it, and <code>append</code> puts a new item at the end, wherever it belongs. So sort again afterwards, or use <code>bisect.insort(a, x)</code>, which puts x in the right place.`],
["<code>reverse=True</code> is the same as sorting and then turning round", `For plain numbers you see no difference. With a key you do, as soon as two items have the same key. Take <code>["bb", "aa", "c"]</code> and <code>key=len</code>: <code>reverse=True</code> gives bb, aa, c, so bb and aa keep their order. Sorting and then <code>[::-1]</code> gives aa, bb, c.`]]});
// ==== py.collections ====
MORE({id:"py.collections",
wk:{t:"What is popular right now? Only the last three orders count",
h:`<p>A screen in a school canteen shows the dish that was ordered most often among the <b>last three</b> orders. After every order, it's worked out again. Today's orders are <code>["soup", "soup", "pasta", "pasta", "rice"]</code>. What does the screen show?</p>`,
steps:[
["1. The slow way first", `<p>After every order, take the last three from the list and count them. For three, that's fine. But a big delivery service may want to look at the last 100,000 orders. Then every new order means 100,000 looks. And almost nothing has changed since the last time: one order has come in, and one has dropped out.</p>`],
["2. Say what you need", `<p>Put it in plain words. <b>"How often?"</b> That's a <code>Counter</code>. <b>"The last three"</b>: a new order comes in at one end, and the oldest one leaves at the other. That's a <code>deque</code>. So you take two tools, and each does one job. The deque knows which order leaves next. The Counter knows how often each dish is among the last three.</p>`],
["3. Correct it, don't count again", `<p>When an order comes in, add 1 for its dish. If there are more than three now, take the oldest one from the front, and subtract 1 for that dish. Everything else stays as it was. So it makes no difference whether you look at the last three orders or at the last 100,000: it's one in and one out.</p>`],
["4. Trace it", `<table class="trace"><tr><th>new</th><th>leaves</th><th>counts</th><th>screen</th></tr>
<tr><td>soup</td><td>-</td><td>soup 1</td><td>soup</td></tr><tr><td>soup</td><td>-</td><td>soup 2</td><td>soup</td></tr>
<tr><td>pasta</td><td>-</td><td>soup 2, pasta 1</td><td>soup</td></tr><tr><td>pasta</td><td>soup</td><td>soup 1, pasta 2</td><td>pasta</td></tr>
<tr><td>rice</td><td>soup</td><td>soup 0, pasta 2, rice 1</td><td>pasta</td></tr></table>
<p>From the fourth order on, one drops out each time. That's how pasta overtakes soup, although each of them was ordered twice today.</p>`],
["5. The code", `<pre><code class="py">from collections import Counter, deque

def popular(orders, k):
    last, count, screen = deque(), Counter(), []
    for dish in orders:
        last.append(dish)
        count[dish] += 1
        if len(last) &gt; k:
            count[last.popleft()] -= 1
        screen.append(count.most_common(1)[0][0])
    return screen

orders = ["soup", "soup", "pasta", "pasta", "rice"]
popular(orders, 3)  # -&gt; ['soup', 'soup', 'soup', 'pasta', 'pasta']</code></pre><p><code>most_common(1)</code> gives a list with one pair, such as <code>[("soup", 2)]</code>. The first <code>[0]</code> takes the pair out of the list, the second one takes the dish out of the pair.</p>`],
["6. Three good questions", `<p><b>Is soup gone in the last row?</b> No. It's at 0, but it's still in the Counter. So <code>len(count)</code> is 3, although only two dishes are left. If you want to know how many different ones there are, delete an entry as soon as it reaches 0.</p><p><b>Why not <code>deque(maxlen=3)</code>?</b> It throws out the oldest order by itself, but it doesn't tell you which one that was. Here you have to know, because you subtract it.</p><p><b>Isn't the oldest one just <code>orders[i - 3]</code>?</b> Yes, if you have the whole list. But a real screen gets its orders one by one, all year long. With the deque, you only have to keep the last three.</p>`],
["7. Cost, and the cases to test", `<p>Every order comes in once and leaves at most once, each in one step. <code>most_common(1)</code> looks at every dish once. So n orders and d different dishes cost O(n × d) time, whether you look at the last three or the last 100,000. In memory you keep the last k orders and one number for each dish. With thousands of dishes, <code>most_common</code> would be the next line to improve.</p><p>Test fewer than three orders, and k = 1, where the screen always shows the newest dish. Then test a tie: after <code>["soup", "pasta"]</code>, both are at 1. <code>most_common</code> takes the one that came into the Counter first. The slow way from step 1 starts a new Counter each time, so in a tie it can show another dish. Neither is wrong, as long as nobody has said what should happen in a tie. So ask.</p>`]]},
faq:[
["What goes into the brackets of <code>defaultdict</code>?", `<p>A function that makes the first value for a new key. <code>list</code> makes an empty list, <code>set</code> an empty set, and <code>int</code> makes a 0. You write it without brackets of its own: you only hand it over, and the dict calls it when a key is missing. <code>defaultdict(0)</code> stops with a <code>TypeError</code>, because a number can't be called. For another start value, write a small function: <code>defaultdict(lambda: 100)</code>.</p>`],
["<code>Counter</code> or <code>defaultdict(int)</code>: which one do I take?", `<p>To count things, a <code>Counter</code>. It counts a whole list in one go, it has <code>most_common</code>, and you can subtract one from another. If you ask it for something that it has never seen, it says 0 and stores nothing. A <code>defaultdict(int)</code> says 0 as well, but it also writes down the key. It fits when you add up amounts, for example what each customer has paid: <code>total[name] += price</code>.</p>`],
["Does <code>bisect</code> tell me whether a value is in the list?", `<p>No. It gives you a position in any case: where the value stands, or where it would have to go. So look there afterwards: <code>i = bisect_left(a, x)</code>, and then <code>i &lt; len(a) and a[i] == x</code>. You need the first half, because the place for a very big x is behind the last item. If "is it in there?" is all you ever ask, a <code>set</code> is easier and faster.</p>`],
["What does <code>most_common</code> do when two counts are equal?", `<p>The item that was counted first comes first. For <code>Counter(["b", "a", "a", "b"])</code>, that's b, then a. Many tasks want the order of the alphabet instead. Then sort yourself: <code>sorted(c, key=lambda w: (-c[w], w))</code>. In an interview, ask what should happen with equal counts before you write this line. It's one of the cases that they like to test.</p>`],
["There is also a module called <code>queue</code>. Which one do I need?", `<p>For an algorithm such as BFS, take <code>deque</code>. <code>queue.Queue</code> is made for threads: parts of a program that run side by side and hand work to each other. If it's empty, <code>get()</code> doesn't raise an error. It waits until another thread puts something in. In a program with only one thread, that means forever. It's also slower, because it locks itself at every step.</p>`]],
myth:[
["A Counter is sorted by its counts", `It only looks like that when you print it. A loop over <code>Counter("abb")</code> gives you a first, and then b: the order in which they turned up. If you want the biggest counts first, loop over <code>c.most_common()</code>.`],
["I can add to a heap with <code>append</code>", `Python lets you, because the heap is a normal list. But <code>append</code> leaves the new item at the end. Take the heap <code>[2, 5, 4]</code>: after <code>append(1)</code>, <code>heappop</code> gives you 2, not 1, and there's no error. Use <code>heappush</code>: it brings the new item to its place.`],
["These containers make <code>x in …</code> fast too", `Only the ones that are dicts, such as Counter and defaultdict. On a deque or a heap, Python goes through the items one by one, just as in a list. If you need that question often, keep a set next to it.`],
["One line with such a tool is one step", `<code>Counter(text)</code> reads the whole text: O(n). <code>most_common()</code> without a number sorts all entries. Inside a loop, a line like that can make the whole solution slow. So know the cost of each line, not only its name.`]]});
// ==== py.recursion ====
MORE({id:"py.recursion",
wk:{t:"A building game: how much wood for one table?",
h:`<p>In a building game, you make things out of other things. A table takes 1 top and 4 legs. A top takes 6 boards, a leg takes 1 board, and a board takes 2 pieces of wood. How many pieces of wood do you have to collect for one table?</p>`,
steps:[
["1. The obvious way first", `<p>Take a sheet of paper and write "1 table". Cross it out, and write what it's made of: 1 top, 4 legs. Cross out the top, and write 6 boards. Cross out the legs, and write 4 boards. That makes 10 boards, so 20 pieces of wood. It works. But your list changes all the time, you must keep every amount right, and equal things have to be added up. In a program, that's a lot of bookkeeping for a simple question.</p>`],
["2. The same question, only smaller", `<p>Suppose a friend already knows about the parts: a top takes 12 pieces of wood, a leg takes 2. Then the table is easy: 1 × 12 + 4 × 2 = 20. And how does your friend find the 12? With the same question, asked about the top. So <b>one</b> question is enough for everything: how much wood does this thing take? Make it a function, <code>wood_for(item)</code>. For the parts, it asks itself.</p>`],
["3. Where does it stop?", `<p>The table leads to the top, the top to the board, the board to the wood. Each time, you ask about something simpler. And how much wood does a piece of wood take? You don't have to look that up: 1. That's the <b>base case</b>. If you forget it here, Python looks for a recipe for wood, finds none, and stops with a <code>KeyError</code>.</p>`],
["4. The code", `<pre><code class="py">recipes = {
    "table": {"top": 1, "leg": 4},
    "top": {"board": 6},
    "leg": {"board": 1},
    "board": {"wood": 2},
}

def wood_for(item):
    if item == "wood":
        return 1
    total = 0
    for part, amount in recipes[item].items():
        total += amount * wood_for(part)
    return total

wood_for("table")  # -&gt; 20</code></pre><p>In the loop, the function calls itself. Read that line as "the amount, times what one part takes". Don't follow the call down in your head. Only ask: if the answer for the part is right, is my sum right too?</p>`],
["5. Trace it", `<p>A new row comes each time a call is <b>done</b>. That's why <code>table</code>, which was asked first, stands in the last row.</p><table class="trace"><tr><th>done</th><th>works out</th><th>returns</th><th>still waiting</th></tr>
<tr><td>wood</td><td>base case</td><td>1</td><td>table, top, board</td></tr><tr><td>board</td><td>2 × 1</td><td>2</td><td>table, top</td></tr>
<tr><td>top</td><td>6 × 2</td><td>12</td><td>table</td></tr><tr><td>wood</td><td>base case</td><td>1</td><td>table, leg, board</td></tr>
<tr><td>board</td><td>2 × 1</td><td>2</td><td>table, leg</td></tr><tr><td>leg</td><td>1 × 2</td><td>2</td><td>table</td></tr>
<tr><td>table</td><td>1 × 12 + 4 × 2</td><td>20</td><td>-</td></tr></table>
<p>While <code>wood</code> gives its answer, three calls are waiting for theirs: that's the call stack.</p>`],
["6. The board comes up twice", `<p>Once for the top and once for the legs, and both times the answer is 2. Here that hardly matters. But imagine a bigger game: every thing is made of two different parts, and both of them need the same two parts again. Then the number of calls doubles from level to level. After 20 levels, that's more than a million calls, for only about 40 different things. Write <code>@cache</code> (from <code>functools</code>) above the <code>def</code>, and Python remembers every answer. Then each thing is worked out only once. But then the recipes mustn't change while the program runs: a stored answer wouldn't notice.</p>`],
["7. Cost, and the cases to test", `<p>With the cache, every recipe is read once. So the time grows with the number of recipes and their parts. The call stack grows with the depth: here, four calls are open at most.</p><p>Test <code>wood_for("wood")</code>, which has to be 1. Then write 8 nails into the recipe for the table, and start the program again. Nails have no recipe, so you get a <code>KeyError</code>. If nails take no wood, add a second base case below the first: <code>if item not in recipes: return 0</code>. And what if a board also needs a saw, and the saw needs a board? Then the calls go round in a circle without an end, and Python stops with a <code>RecursionError</code>.</p>`]]},
faq:[
["Inside the <code>def</code>, the function isn't finished yet. How can it call itself there?", `<p><code>def</code> only stores the function. The lines inside don't run at that moment, and Python doesn't look for the names in them yet. It looks for the function only when that line runs, and by then it has been there for a long time. That's also why two functions can call each other, whichever one stands first in the file. Both only have to be there before the first call runs.</p>`],
["I see recursive functions without an <code>if</code>. Where is the base case?", `<p>Often it's hidden in a loop. Say a folder is just a list of the folders in it. Then <code>def count(folder): return 1 + sum(count(f) for f in folder)</code> counts them all. For an empty folder, the loop runs zero times, so nothing is called, and the answer is 1. The smallest input is answered without another call, and that's all a base case is. Ask of every such function: when does it not call itself?</p>`],
["Some solutions call <code>f(i + 1)</code>. Isn't that bigger, not smaller?", `<p>The number gets bigger, but the job gets smaller. Here i is usually a position in a list, and <code>f(i)</code> means "do everything from i to the end". So <code>f(i + 1)</code> has one item less to do. The base case is then <code>if i == len(nums)</code>: nothing is left. Don't ask if the number shrinks. Ask if every call comes closer to the base case.</p>`],
["May I just raise the limit with <code>sys.setrecursionlimit</code>?", `<p>You can, and if your input is only a little too deep, that's fine. But every open call needs memory, and how far you really get depends on your Python version and on the function. In older versions, the program can crash without any error from Python. If the input can be very deep, use a loop with your own stack. In an interview, say how deep the calls go, for example "n levels for n items".</p>`],
["How can I see what my recursion is doing?", `<p>Print each call, and move it to the right by its depth. Add a parameter <code>depth=0</code>, begin with <code>print("  " * depth, item)</code>, and pass on <code>depth + 1</code> when the function calls itself. Now you can see who called whom, and which calls come twice. If the lines wander off to the right without an end, the job isn't getting smaller. Start with a tiny input.</p>`]],
myth:[
["When the base case returns 1, the whole function returns 1", `A <code>return</code> ends only its own call. The value goes to the call that waits for it, and that one goes on working. It's the <code>return</code> of the first call that gives you the final answer.`],
["In <code>fib(n - 1) + fib(n - 2)</code>, both calls run at the same time", `First, <code>fib(n - 1)</code> is worked out, with everything below it. Only then does <code>fib(n - 2)</code> start. So at most n calls are open at once, however many there are in all. That's why the memory is only O(n), although the time is exponential.`],
["With <code>total(nums[1:])</code>, n items take n small steps", `There are n + 1 calls, but each slice also copies the rest of the list. For 900 items, that's about 400,000 copied items, so O(n²). Pass a position along instead: <code>total(nums, i + 1)</code> copies nothing.`],
["To count something, I need a variable outside the function", `Let every call return its own count, and add up what comes back. Then you can test each call alone. With a variable outside, the second run starts with the number that the first one left behind.`]]});
