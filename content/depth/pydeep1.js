// ==== pydeep.names ====
MORE({id:"pydeep.names",
wk:{t:"Everybody passes a card to the right, and three cards vanish",
h:`<p>Four friends sit in a row. Each holds one card: <code>cards = ["A", "B", "C", "D"]</code>. At a signal, everybody passes their card to the right, and the last card goes round to the first seat. So A B C D must become D A B C.</p>`,
steps:[
["1. The obvious way", `<p>Each seat needs the card that the seat before it <i>had</i>. So keep the old list first, then read from it:</p>
<pre><code class="py">cards = ["A", "B", "C", "D"]
old = cards
for i in range(4):
    cards[i] = old[i - 1]

cards  # -&gt; ['D', 'D', 'D', 'D']</code></pre>
<p>Seat 0 is right: <code>old[-1]</code> is the last card, the D. But now everybody has a D, and A, B and C are gone.</p>`],
["2. Count the lists, not the names", `<p>How many lists has this program made? One. Only the square brackets in the first line make a list. <code>old = cards</code> makes no list: it gives the one list a second name.</p>
<p>So when the loop writes the D into <code>cards[0]</code>, <code>old[0]</code> is a D from that moment on. Seat 1 asks for the old card of seat 0 and gets the D. Seat 2 then gets it from seat 1, and so on.</p>`],
["3. What stands on the left of the = sign?", `<p>This one question tells you what a line does:</p>
<ul><li><b>Only a name</b>, as in <code>old = cards</code>: from now on the name points at that object. No object changes.</li>
<li><b>A place in an object</b>, as in <code>cards[i] = …</code>: the object changes, and the change shows through every name that points at it.</li></ul>
<p>The loop changes the list, and you still need to know how it was before. So <code>old</code> needs a list of its own: <code>old = cards[:]</code>. The slice makes a new list with the same four cards in it.</p>
<p>The cards themselves aren't copied. Both lists point at the same four letters. That is safe, because nobody can change a letter. The loop only puts other letters into the places.</p>`],
["4. Trace both versions", `<p>First with <code>old = cards</code>. The last two columns are always equal, because they show one list:</p>
<table class="trace"><tr><th>i</th><th>old[i - 1]</th><th>cards after</th><th>old after</th></tr>
<tr><td>0</td><td>D</td><td>D B C D</td><td>D B C D</td></tr>
<tr><td>1</td><td>D</td><td>D D C D</td><td>D D C D</td></tr>
<tr><td>2</td><td>D</td><td>D D D D</td><td>D D D D</td></tr>
<tr><td>3</td><td>D</td><td>D D D D</td><td>D D D D</td></tr></table>
<p>Now with <code>old = cards[:]</code>. Here <code>old</code> stands still, so every seat finds the right card:</p>
<table class="trace"><tr><th>i</th><th>old[i - 1]</th><th>cards after</th><th>old after</th></tr>
<tr><td>0</td><td>D</td><td>D B C D</td><td>A B C D</td></tr>
<tr><td>1</td><td>A</td><td>D A C D</td><td>A B C D</td></tr>
<tr><td>2</td><td>B</td><td>D A B D</td><td>A B C D</td></tr>
<tr><td>3</td><td>C</td><td>D A B C</td><td>A B C D</td></tr></table>`],
["5. The code", `<pre><code class="py">def pass_on(cards):
    old = cards[:]
    for i in range(len(cards)):
        cards[i] = old[i - 1]

row = ["A", "B", "C", "D"]
pass_on(row)
row  # -&gt; ['D', 'A', 'B', 'C']</code></pre>
<p>The function returns nothing, and <code>row</code> has changed all the same. Inside the function, <code>cards</code> is one more name for the list outside. If the caller still needs the old order, leave that list alone and return a new one: <code>[cards[i - 1] for i in range(len(cards))]</code>.</p>`],
["6. One card in your hand is enough", `<p>The copy costs one extra place for every card. A single extra name is enough: at each seat, put down the card you hold and pick up the one that lay there. One line can do both, because Python reads the two values on the right before it writes anything.</p>
<pre><code class="py">def pass_on(cards):
    held = cards[-1]
    for i in range(len(cards)):
        cards[i], held = held, cards[i]

row = ["A", "B", "C", "D"]
pass_on(row)
row  # -&gt; ['D', 'A', 'B', 'C']</code></pre>
<table class="trace"><tr><th>seat</th><th>put down</th><th>pick up</th><th>cards after</th></tr>
<tr><td>0</td><td>D</td><td>A</td><td>D B C D</td></tr>
<tr><td>1</td><td>A</td><td>B</td><td>D A C D</td></tr>
<tr><td>2</td><td>B</td><td>C</td><td>D A B D</td></tr>
<tr><td>3</td><td>C</td><td>D</td><td>D A B C</td></tr></table>
<p>Why does <code>held</code> keep the old card, when <code>old = cards</code> didn't keep the old list? <code>held</code> points at the card, not at the seat. The seat gets another card, and the one in your hand stays what it is.</p>`],
["7. Cost, and the cases to test", `<p>Both versions visit every seat once: O(n) time. The copy takes O(n) extra space, the held card only O(1). Python has a short form too: <code>cards.insert(0, cards.pop())</code> takes the last card out and puts it in front. All the others move one place, so that is O(n) as well.</p>
<p>Test an empty list: the version with the copy does nothing, but <code>cards[-1]</code> in the other one raises an IndexError. Test a single card. And look at the list you passed in after the call: has it changed, and was it meant to?</p>`]]},
faq:[
["Why does <code>b += [3]</code> change <code>a</code>, but <code>b = b + [3]</code> doesn't?", `<p>Say <code>a</code> and <code>b</code> are two names for one list. <code>b + [3]</code> builds a new list, and <code>=</code> points <code>b</code> at it. So <code>a</code> keeps the old one. <code>b += [3]</code> lets the list grow in place, as <code>extend</code> does, so both names show the 3. With numbers, text and tuples there is no such difference: they can't change, so <code>+=</code> has to make a new object too.</p>`],
["My function sorts correctly, but the list outside stays the same. Why?", `<p>You probably wrote <code>nums = sorted(nums)</code>. That makes a new list and points your local name at it. The caller's name still points at the old one. If a task says "in place", change the list you were given: <code>nums.sort()</code>, or <code>nums[:] = …</code>, which puts new items into the same list. Otherwise return the new list and let the caller use it.</p>`],
["Should I use <code>deepcopy</code> everywhere, to be safe?", `<p>No. It visits everything inside, so with a lot of data it costs a lot of time and memory. And some things can't be copied: for an open file or a lock it raises a TypeError. Copy as deep as you change. If you only replace items, <code>a[:]</code> is enough. If you change the rows of a grid, copy the rows: <code>[row[:] for row in grid]</code>.</p>`],
["When is <code>is</code> the right question?", `<p>For <code>None</code>: <code>if x is None</code>. There is only one <code>None</code>, so "is it that very object?" is what you want to know. Also when you check whether two names share one list. For numbers and text use <code>==</code>. There <code>is</code> sometimes says True by luck, because Python keeps some small numbers and short texts only once and uses them everywhere. That saves memory, but the language doesn't promise it.</p>`]],
myth:[
["A tuple protects everything inside it", `You can't put another object into a tuple. But a list inside it is still a list: with <code>t = (1, [2])</code>, the line <code>t[1].append(3)</code> works. That's also why this tuple can't be a dict key.`],
["<code>del a</code> deletes the list", `It removes the name <code>a</code>. If another name, or a place in some dict or list, still points at the list, the list lives on. An object is freed only when nothing in the program can reach it any more.`],
["In <code>for x in a</code>, the line <code>x = x * 2</code> changes the list", `<code>x</code> is only a name for the current item, and <code>=</code> points it at a new number. The list keeps its old items. Write <code>a[i] = …</code>, or build a new list: <code>[x * 2 for x in a]</code>.`],
["Passing a huge list to a function is slow", `The function gets one more name for the same list. That is one small step, for three items or three million. What copies is a slice: a recursion that calls <code>f(a[1:])</code> copies about n²/2 items in total. Pass the position instead.`]]});
// ==== pydeep.oop ====
MORE({id:"pydeep.oop",
wk:{t:"Quiz night: a score that always adds up",
h:`<p>Two teams play a quiz. After each round somebody types in the points, a number from 0 to 10. The screen always shows each team's total. Tonight's input: 7 for the reds, 9 for the blues, 8 for the reds. Then somebody types 80 for the blues, instead of 8.</p>`,
steps:[
["1. The obvious way: a dict", `<p>Keep each team in a dict, with its rounds and its total. Any line of the program can change them:</p>
<pre><code class="py">blues = {"rounds": [9], "total": 9}
blues["rounds"].append(80)

sum(blues["rounds"]), blues["total"]  # -&gt; (89, 9)</code></pre>
<p>One line, two mistakes: it lets the 80 in, and it forgets the total. Python reports nothing. The screen says 9, the rounds add up to 89, and later nobody knows which line did it.</p>`],
["2. Write down the rules", `<p>A team is more than its data. Two rules belong to it:</p>
<ul><li>A round has 0 to 10 points.</li><li>The total is always the sum of the rounds.</li></ul>
<p>A class keeps the data and the rules in one place. The first rule goes into the one method that adds a round. For the second, the safest way is this: <b>don't store the total at all</b>. Work it out from the rounds whenever somebody asks. A value that isn't stored can't be out of date.</p>`],
["3. The code", `<pre><code class="py">class Team:
    MAX = 10

    def __init__(self, name):
        self.name = name
        self._rounds = []

    def add_round(self, points):
        if not 0 &lt;= points &lt;= self.MAX:
            raise ValueError(f"only 0 to {self.MAX} points")
        self._rounds.append(points)

    @property
    def total(self):
        return sum(self._rounds)

reds, blues = Team("Reds"), Team("Blues")
reds.add_round(7)
blues.add_round(9)
reds.add_round(8)
reds.total, blues.total  # -&gt; (15, 9)</code></pre>
<p><code>@property</code> lets you write <code>reds.total</code> without brackets, as if it were stored. The underscore in <code>_rounds</code> tells other programmers: leave this alone, use the method.</p>`],
["4. Trace it: who is self?", `<p><code>reds.add_round(7)</code> is short for <code>Team.add_round(reds, 7)</code>. So in this call, <code>self</code> is the object <code>reds</code>. There is only one method, and each call tells it whose rounds to use:</p>
<table class="trace"><tr><th>self</th><th>typed</th><th>ok?</th><th>_rounds</th><th>total</th></tr>
<tr><td>reds</td><td>7</td><td>yes</td><td>[7]</td><td>7</td></tr>
<tr><td>blues</td><td>9</td><td>yes</td><td>[9]</td><td>9</td></tr>
<tr><td>reds</td><td>8</td><td>yes</td><td>[7, 8]</td><td>15</td></tr>
<tr><td>blues</td><td>80</td><td>no</td><td>[9]</td><td>9</td></tr></table>
<p>The 80 never gets into the list. And the ValueError appears at once, in the call that brought the wrong number, not an hour later on the screen.</p>`],
["5. What is in the object, what is in the class?", `<table class="trace"><tr><th>name</th><th>in the object reds?</th><th>in the class Team?</th></tr>
<tr><td>name</td><td>yes</td><td>no</td></tr>
<tr><td>_rounds</td><td>yes</td><td>no</td></tr>
<tr><td>MAX</td><td>no</td><td>yes</td></tr>
<tr><td>add_round</td><td>no</td><td>yes</td></tr>
<tr><td>total</td><td>no</td><td>yes</td></tr></table>
<p>An object carries only its own data. Everything else is found in the class, where it exists once for all teams.</p>
<p>That's why <code>self._rounds = []</code> stands inside <code>__init__</code>, which runs for every new team. If <code>_rounds = []</code> stood next to <code>MAX</code>, there would be one list for all of them. For <code>MAX</code> that is right: one limit for everybody.</p>`],
["6. A new kind of team", `<p>Children's teams may get up to 12 points a round. The old class stays as it is. You only write what is different: <code>class JuniorTeam(Team): MAX = 12</code>.</p>
<p>The rest is inherited. Python looks for a name in the object, then in its class, then in the parent class. So for a junior team <code>self.MAX</code> is 12, and <code>add_round</code> is still the one from <code>Team</code>. If that method said <code>10</code> instead of <code>self.MAX</code>, the new limit would have no effect.</p>
<p>(A property such as <code>total</code> is an exception to this order: for it, the class comes before the object.)</p>`],
["7. Cost, and the cases to test", `<p>Reading <code>total</code> adds up all the rounds: O(k) for k rounds. With ten rounds nobody notices. If somebody read it a million times, you could store a running total after all, and change it in <code>add_round</code>, the one place where rounds come in. The callers would still write <code>reds.total</code> and notice nothing. This freedom is what a property gives you.</p>
<p>Test 0 and 10 (allowed), −1 and 11 (refused), that a refused round changes nothing, and that two teams never share their rounds.</p>`]]},
faq:[
["When is a dict enough, and when do I need a class?", `<p>A dict is fine for data that only passes through, like one row of a file. Write a class when the data has rules ("never below 0"), or when several of your functions take the same dict as their first argument. If you only want fields with names, without rules, use a dataclass: it writes <code>__init__</code> for you.</p>`],
["Why do I have to write <code>self.</code> every time?", `<p>Because a name without <code>self.</code> has nothing to do with the object. <code>rounds = []</code> inside <code>__init__</code> makes a local variable, which is gone as soon as <code>__init__</code> ends. <code>self.rounds = []</code> is stored in the object and stays there. In some languages you may leave this out. In Python you say it, and every reader sees at once what belongs to the object.</p>`],
["Should I write <code>get_name()</code> and <code>set_name()</code>, as in Java?", `<p>No. Start with a plain attribute: <code>team.name</code>. If it needs a rule later, turn it into a property with a setter. The callers still write <code>team.name</code>, so nothing else has to change. In Java, going from a field to a method means changing every caller. That's why people there write the methods from the start.</p>`],
["What happens if I forget <code>super().__init__()</code>?", `<p>If your subclass has an <code>__init__</code> of its own, the parent's doesn't run by itself. The attributes that the parent sets are missing, and you find out late: an AttributeError in some method that needs one of them. If the subclass has no <code>__init__</code>, Python uses the parent's, and all is well.</p>`]],
myth:[
["<code>__init__</code> creates the object", `When <code>__init__</code> runs, the object is already there: it comes in as <code>self</code>. <code>__init__</code> only fills it. Python makes the object one step earlier, in <code>__new__</code>, which you almost never write yourself.`],
["Each object gets its own copy of a class attribute", `Nothing is copied. If a name isn't in the object, Python looks it up in the class, every time. Set <code>Team.MAX = 20</code> while the program runs, and every team sees 20 from then on, unless the object itself or its subclass has a <code>MAX</code> of its own.`],
["Python tells me when I misspell an attribute", `Only when you read it. <code>acct.balence = 5</code> gives no error: it makes a new attribute, and the real balance stays as it was. A type checker finds this. So does <code>__slots__</code>, a fixed list of the attribute names that a class allows.`],
["Good Python code puts everything into classes", `A class with only <code>__init__</code> and one other method often does the job of a single function. Then write the function. A class pays off when several methods work on the same data, and the data changes over time.`]]});
// ==== pydeep.dunder ====
MORE({id:"pydeep.dunder",
wk:{t:"Three phones, one album: an object that acts like a list",
h:`<p>After a trip, three friends each have a folder with photos: <code>phones = [["cake", "dog"], ["boat"], ["snow", "hat"]]</code>. Make one album out of them. <code>len(album)</code>, <code>album[3]</code>, <code>"hat" in album</code> and <code>for photo in album</code> must work as if it were one list.</p>`,
steps:[
["1. The obvious way: glue the lists together", `<pre><code class="py">phones = [["cake", "dog"], ["boat"], ["snow", "hat"]]
album = phones[0] + phones[1] + phones[2]
phones[1].append("tree")

"tree" in album  # -&gt; False</code></pre>
<p><code>+</code> builds a new list out of the photos that are there at that moment. One that comes later isn't in it. And 10,000 photos need 10,000 extra places. Better: an album that keeps no photos of its own, and looks into the folders each time somebody asks.</p>`],
["2. Which questions does Python ask?", `<p>Python doesn't know your album. <code>len(album)</code> runs the method <code>album.__len__()</code>, and <code>album[3]</code> runs <code>album.__getitem__(3)</code>. These names are fixed. A method called <code>size</code> or <code>get</code> would never be found.</p>
<p>So the album has to answer two questions: <b>how many are you?</b> and <b>what is at place i?</b> That is enough for <code>for</code> and <code>in</code> as well. If a class offers nothing better, Python asks for place 0, then 1, then 2, and so on.</p>`],
["3. What is at place 3?", `<p>Go from folder to folder. If i is smaller than the number of photos in this folder, the photo is here. If not, subtract that number and go on:</p>
<table class="trace"><tr><th>folder</th><th>i</th><th>photos</th><th>here?</th></tr>
<tr><td>cake, dog</td><td>3</td><td>2</td><td>no, 3 − 2 = 1</td></tr>
<tr><td>boat</td><td>1</td><td>1</td><td>no, 1 − 1 = 0</td></tr>
<tr><td>snow, hat</td><td>0</td><td>2</td><td>yes: snow</td></tr></table>`],
["4. The code", `<pre><code class="py">class Album:
    def __init__(self, folders):
        self.folders = folders

    def __len__(self):
        return sum(len(f) for f in self.folders)

    def __getitem__(self, i):
        if not 0 &lt;= i &lt; len(self):
            raise IndexError(f"no photo at place {i}")
        for f in self.folders:
            if i &lt; len(f):
                return f[i]
            i -= len(f)

phones = [["cake", "dog"], ["boat"], ["snow", "hat"]]
album = Album(phones)
phones[1].append("tree")
len(album), album[3], "hat" in album  # -&gt; (6, 'tree', True)</code></pre>
<p>The tree was added after the album was made, and still it is there. The album only knows where the folders are.</p>`],
["5. Listen to Python asking", `<p>Let both methods write down when Python calls them. (<code>__getitem__</code> itself also asks for <code>len(self)</code>. Those calls are left out here.) With the five photos from the start:</p>
<table class="trace"><tr><th>you write</th><th>Python calls</th><th>place</th></tr>
<tr><td>len(album)</td><td>__len__</td><td></td></tr>
<tr><td>album[3]</td><td>__getitem__</td><td>3</td></tr>
<tr><td>"boat" in album</td><td>__getitem__</td><td>0 to 2</td></tr>
<tr><td>for photo in album</td><td>__getitem__</td><td>0 to 5</td></tr></table>
<p><code>in</code> stops as soon as it has found the boat, at place 2. The loop gets five photos, from place 0 to place 4. Then it asks once more, for place 5. The IndexError is the answer it is waiting for: no more photos. Without it, the method would give back <code>None</code> for every further place, and the loop would never end.</p>`],
["6. Cost, and the cases to test", `<p>To find one photo, the album goes through its f folders: O(f). A loop over n photos asks n + 1 times, so it takes O(n · f). With three phones nobody notices. With a thousand, add the method <code>__iter__</code>, which hands out the photos folder by folder. Python prefers it for <code>for</code> and <code>in</code>, and then a loop looks at every photo once.</p>
<p>Test an empty folder in the middle, no folders at all, the first photo, the last one, and the place after the last. And test <code>album[-1]</code>: a list gives you its last item, this album raises an IndexError. That is better than a wrong photo. To allow it, add <code>len(self)</code> to a negative i first.</p>`]]},
faq:[
["Should I call <code>x.__len__()</code> myself?", `<p>No, write <code>len(x)</code>. These methods are there for Python to call. <code>len(x)</code> also checks the answer: a length of −1 or 2.5 gives an error. The usual exception is a subclass that calls its parent's version, as in <code>super().__init__(name)</code>.</p>`],
["Which of these methods should I write first?", `<p><code>__repr__</code>, because you will read it in every debug print and every failed test. Then <code>__eq__</code> and <code>__hash__</code>, if two objects with the same values should count as the same. <code>__lt__</code>, if there is a natural order. <code>__len__</code> and <code>__getitem__</code>, if the object holds things. Leave out <code>+</code> if a reader can't guess what it would mean. A dataclass writes <code>__init__</code>, <code>__repr__</code> and <code>__eq__</code> for you.</p>`],
["<code>NotImplemented</code> or <code>NotImplementedError</code>?", `<p>Two different things. <code>NotImplemented</code> is a value that an operator method <i>returns</i>. It means: I can't handle this type, ask the other object. <code>NotImplementedError</code> is an exception that you <i>raise</i>, for example in a method of a parent class that every subclass has to write itself. If you return the second one by mistake, <code>a + b</code> gives you an exception class as its result, without any error.</p>`],
["I wrote <code>__eq__</code> and <code>__lt__</code>. Do <code>!=</code>, <code>&gt;</code> and <code>&lt;=</code> work too?", `<p><code>!=</code> does: Python turns the answer of <code>__eq__</code> around. <code>a &gt; b</code> works between two objects of your class, because Python then asks <code>b &lt; a</code>. <code>&lt;=</code> and <code>&gt;=</code> don't. Write them, or put <code>@total_ordering</code> from <code>functools</code> on the class: it builds them from the two you have. <code>sorted()</code> and <code>heapq</code> only need <code>__lt__</code>.</p>`],
["What arrives in <code>__getitem__</code> when I write <code>a[1:3]</code>?", `<p>One object: <code>slice(1, 3, None)</code>, which holds start, stop and step. A list knows what to do with it, and your own class has to know it too. Often there is a short way: if your data is in a list, write <code>return self.items[i]</code>. Then the list takes care of numbers, negative numbers and slices.</p>`]],
myth:[
["<code>obj.__len__ = …</code> gives one object a length", `For its own syntax, Python looks in the class, not in the object. If you set <code>__len__</code> on a single object, <code>len(obj)</code> still fails. Write the method in the class.`],
["<code>del x</code> calls <code>__del__</code>", `<code>del x</code> only removes a name. <code>__del__</code> runs when the object itself is freed. That can be much later, and at the end of the program it may not happen at all. To close a file or a connection, use <code>with</code>.`],
["Two objects with the same hash are equal", `There are more possible values than hashes, so different objects can share one. In CPython, the usual Python, <code>hash(-1)</code> and <code>hash(-2)</code> are the same. The hash only says where to look. Then the dict compares with <code>==</code>.`],
["<code>+=</code> only works if I write <code>__iadd__</code>", `Without <code>__iadd__</code>, Python uses <code>__add__</code> and points the name at the result, which is a new object. Write <code>__iadd__</code> only if the object should change in place, as a list does.`]]});
// ==== pydeep.decorators ====
MORE({id:"pydeep.decorators",
wk:{t:"A doorbell that rings at most once every ten seconds",
h:`<p>A child presses the doorbell again and again: at second 0, 4, 9, 12 and 22. The bell should ring at most once every ten seconds. Write this rule so that other functions can use it too, for example a camera that takes a photo at most once a minute.</p>`,
steps:[
["1. The obvious way: the rule inside the function", `<pre><code class="py">import time

last = None

def ring():
    global last
    now = time.monotonic()
    if last is not None and now - last &lt; 10:
        return None
    last = now
    return "ding"

ring(), ring()  # -&gt; ('ding', None)</code></pre>
<p>It works: the second press comes too soon. (<code>time.monotonic()</code> is a clock that counts seconds and never goes back.) But the rule takes more lines than the bell. The camera needs the same lines again, and a second global variable with another name.</p>`],
["2. Separate the rule from the work", `<p>The work is to ring. The rule is: <b>remember when I last said yes, and say no if that was less than ten seconds ago.</b> To follow it, you need two things:</p>
<ul><li>The work. A function is a value, so you can hand it over like a number.</li><li>A memory: one number, <code>last</code>, that is still there at the next press.</li></ul>
<p>An inner function can have both. It can use the variables of the function around it, even after that one has ended. Such an inner function is called a closure.</p>`],
["3. The wrapper", `<pre><code class="py">import time

def limited(fn):
    last = None
    def wrapper():
        nonlocal last
        now = time.monotonic()
        if last is not None and now - last &lt; 10:
            return None
        last = now
        return fn()
    return wrapper

@limited
def ring():
    return "ding"

ring(), ring()  # -&gt; ('ding', None)</code></pre>
<p><code>@limited</code> means <code>ring = limited(ring)</code>. Python runs <code>limited</code> once. It makes the variable <code>last</code> and gives back the <code>wrapper</code>. From then on the name <code>ring</code> leads to the wrapper, and the wrapper keeps the old function as <code>fn</code>. The line with <code>nonlocal</code> is needed because the wrapper gives <code>last</code> a new value.</p>`],
["4. Trace the five presses", `<table class="trace"><tr><th>second</th><th>last</th><th>gap</th><th>rings?</th><th>last after</th></tr>
<tr><td>0</td><td>None</td><td></td><td>yes</td><td>0</td></tr>
<tr><td>4</td><td>0</td><td>4</td><td>no</td><td>0</td></tr>
<tr><td>9</td><td>0</td><td>9</td><td>no</td><td>0</td></tr>
<tr><td>12</td><td>0</td><td>12</td><td>yes</td><td>12</td></tr>
<tr><td>22</td><td>12</td><td>10</td><td>yes</td><td>22</td></tr></table>
<p>At second 9 the gap is 9, not 5, because it is measured from the last <i>ring</i>. A press that was refused doesn't count. If it did, a child who presses every five seconds would never hear the bell again.</p>
<p>At second 22 the gap is exactly 10. The bell may ring, because 10 isn't less than 10.</p>`],
["5. The seconds become a setting", `<p>The camera needs 60 instead of 10. But a decorator takes only one thing, the function. So put one more function around it, which takes the settings and gives back the decorator. That is where the third level comes from.</p>
<pre><code class="py">import functools, time

def at_most_every(seconds, clock=time.monotonic):
    def decorator(fn):
        last = None
        @functools.wraps(fn)
        def wrapper(*args, **kwargs):
            nonlocal last
            now = clock()
            if last is not None and now - last &lt; seconds:
                return None
            last = now
            return fn(*args, **kwargs)
        return wrapper
    return decorator

presses = iter([0, 4, 9, 12, 22])

@at_most_every(10, clock=lambda: next(presses))
def ring():
    return "ding"

[ring() for _ in range(5)]  # -&gt; ['ding', None, None, 'ding', 'ding']</code></pre>
<p>The clock is a setting too. The program uses the real one. A test hands in a clock that reads from a list, so that it doesn't have to wait. And <code>*args, **kwargs</code> pass on whatever the function needs.</p>`],
["6. Cost, and the cases to test", `<p>Each call costs a little more: the wrapper runs, looks at the clock and compares two numbers. That is O(1). The memory is one number for each decorated function.</p>
<p>Test the first call, a gap of exactly ten seconds, and a function with arguments. Then decorate two functions and call both. Each <code>@</code> line runs <code>decorator</code> once and makes a new <code>last</code>, so the camera never has to wait for the bell.</p>
<p>Ask what a refused call should do. Here it gives back <code>None</code>, but an error can be better, or waiting. And if several threads call the function, two of them can read the old <code>last</code> at the same time and both ring. Then the check needs a lock.</p>`]]},
faq:[
["How can <code>last</code> still exist when the outer function has ended?", `<p>Because the wrapper still points at it. Python frees a thing when nothing points at it any more, and the wrapper needs <code>last</code>, so it stays as long as the wrapper does. No other function can change it by accident, which makes it safer than a global variable. You can even look at it: <code>ring.__closure__</code> holds all the variables that the wrapper keeps.</p>`],
["My wrapper fills a dict and works without <code>nonlocal</code>. Why?", `<p>Because <code>cache[key] = value</code> doesn't give the <i>name</i> <code>cache</code> a new value. It changes the dict that the name points at. You need <code>nonlocal</code> only when the inner function gives the name itself a new value, as in <code>name = …</code> or <code>name += …</code>. Reading a variable, filling a dict and appending to a list all work without it.</p>`],
["When does a decorator need brackets?", `<p>When it takes settings first: <code>@at_most_every(10)</code>. When it takes the function itself, it has none: <code>@functools.cache</code>. If you forget them, you get a strange error later. The function lands in <code>seconds</code>, and <code>ring()</code> says: missing 1 required positional argument: 'fn'. A few decorators, such as <code>@dataclass</code>, work both ways.</p>`],
["Can I use my decorator on a method?", `<p>Yes. The object arrives as the first item of <code>*args</code>, and the wrapper passes it on. But the decorator runs only once, when the class is made. So all objects of the class share one <code>last</code>: if one door has just rung, the door next to it stays silent. If every object needs a memory of its own, keep it in the object, for example as <code>self.last</code>.</p>`],
["How do I test the function without its wrapper?", `<p>If the decorator uses <code>functools.wraps</code>, the original is still there as <code>ring.__wrapped__</code>, and <code>ring.__wrapped__()</code> rings every time. Or use two names: write <code>def ring_now()</code> without a decorator, and below it <code>ring = at_most_every(10)(ring_now)</code>. This is what the <code>@</code> line does, written out.</p>`]],
myth:[
["A closure keeps a copy of the value", `It keeps the variable itself. If the value changes later, the inner function sees the new one. That explains the trap with functions made in a loop: they all look at the same <code>i</code>, and after the loop it has its last value.`],
["<code>@functools.cache</code> makes every function faster", `It helps only if the same arguments come again, and it is right only if the result depends on nothing else. A cached function that reads the time or a file keeps giving you its first answer. And this cache has no limit: it grows with every new argument.`],
["A decorator always puts a wrapper around", `It can give back whatever it likes. A route decorator in a web framework usually writes the function into a table and returns it unchanged. <code>@dataclass</code> takes a class and adds methods to it.`],
["I can only decorate functions that I wrote myself", `The <code>@</code> line needs a <code>def</code> or a class below it. But a decorator is an ordinary function, so you can call it: <code>root = functools.cache(math.sqrt)</code> wraps a function from the standard library, and <code>math.sqrt</code> itself stays as it is.`]]});
// ==== pydeep.generators ====
MORE({id:"pydeep.generators",
wk:{t:"Find one bad review without downloading them all",
h:`<p>A shop hands out its reviews in pages of three. <code>fetch(1)</code> gives you the first page as a list, <code>fetch(2)</code> the second, and after the last page you get an empty list. Every call is a request over the internet, and that takes time. Here are the three pages: <code>["good", "great", "fine"]</code>, <code>["ok", "broken", "nice"]</code> and <code>["super", "good"]</code>. Does any review say "broken"?</p>`,
steps:[
["1. The obvious way: get everything, then look", `<pre><code class="py">PAGES = {1: ["good", "great", "fine"],
         2: ["ok", "broken", "nice"],
         3: ["super", "good"]}
requests = []

def fetch(page):
    requests.append(page)
    return PAGES.get(page, [])

def reviews():
    found, page = [], 1
    while True:
        batch = fetch(page)
        if not batch:
            return found
        found += batch
        page += 1

"broken" in reviews(), requests  # -&gt; (True, [1, 2, 3, 4])</code></pre>
<p>Four requests, and only then the first comparison. With 1,000 pages there would be 1,001 requests and all the reviews in memory, although the word is already on page 2.</p>`],
["2. Two jobs that should stay apart", `<p>You could put the test into the loop and stop at the first "broken". That saves requests. But then the function answers only this one question. For "how many reviews say good?" you would write the turning of the pages again.</p>
<p>Better: one part knows how to turn pages, and the other part knows what it is looking for. The first part hands over <b>one review, and then waits</b> until the other part asks for the next one.</p>`],
["3. What must it remember while it waits?", `<p>Three things: the number of the page, the reviews on it, and the place in that list. A normal function forgets all of this when it returns.</p>
<p>With <code>yield</code> a function doesn't return, it <b>pauses</b>. It hands over one value, stops in the middle of its loops, and keeps all its variables. When somebody asks for the next value, it goes on from exactly this line.</p>`],
["4. The code", `<pre><code class="py">PAGES = {1: ["good", "great", "fine"],
         2: ["ok", "broken", "nice"],
         3: ["super", "good"]}
requests = []

def fetch(page):
    requests.append(page)
    return PAGES.get(page, [])

def reviews():
    page = 1
    while True:
        batch = fetch(page)
        if not batch:
            return
        for r in batch:
            yield r
        page += 1

"broken" in reviews(), requests  # -&gt; (True, [1, 2])</code></pre>
<p>Only two requests. <code>in</code> asks for one review after the other and stops at the first match, which is the fifth review. Page 3 would be fetched for the seventh, and nobody asks for that one. (Instead of the inner loop you can write <code>yield from batch</code>.)</p>`],
["5. Trace it", `<table class="trace"><tr><th>ask</th><th>review</th><th>page</th><th>place</th><th>calls</th></tr>
<tr><td>1</td><td>good</td><td>1</td><td>0</td><td>1</td></tr>
<tr><td>2</td><td>great</td><td>1</td><td>1</td><td>1</td></tr>
<tr><td>3</td><td>fine</td><td>1</td><td>2</td><td>1</td></tr>
<tr><td>4</td><td>ok</td><td>2</td><td>0</td><td>2</td></tr>
<tr><td>5</td><td>broken</td><td>2</td><td>1</td><td>2</td></tr></table>
<p>Page and place are what the paused function remembers. The last column counts the calls of <code>fetch</code> so far. After the first call, there is a new one only when a page is used up and somebody asks for more.</p>`],
["6. Cost, and the cases to test", `<p>The number of requests now depends on where the word is. If no review says "broken", you still need all four. In memory there is one page at a time, not the whole shop.</p>
<p>Test the word on the first page, on the last page and nowhere. Test a shop without reviews: one request, an empty page, and the loop is over.</p>
<p>And know the price: a generator is used up after one pass. The next call of <code>reviews()</code> starts at page 1 again, with new requests. If you need the reviews several times, keep them in a list.</p>`]]},
faq:[
["Iterable, iterator, generator: what is what?", `<p>An <b>iterable</b> is a thing you can loop over, such as a list. An <b>iterator</b> goes through it once: it remembers its place and only moves forward. Every loop over a list gets a new iterator, so you can loop again and again. A <b>generator</b> is an iterator that you write as a function with <code>yield</code>. It is its own iterator, so after one pass it is used up.</p>`],
["How do I know if a generator has anything in it?", `<p>Not with <code>if g:</code>, because that is always true, even for an empty one. And <code>len(g)</code> is an error. You only find out by asking for a value: <code>first = next(g, None)</code> gives you the first one, or <code>None</code> if there is nothing. That value has now left the generator, so use it before you loop over the rest.</p>`],
["Why does the error come so late?", `<p>Because calling the function runs none of its lines. <code>rows = parse("typo.csv")</code> looks fine. The file is opened at the first <code>next()</code>, perhaps in another part of the program, and there you get the FileNotFoundError. If you want to know at once, check the input in a normal function that then returns the generator.</p>`],
["What happens to an open file if I leave the loop early?", `<p>The generator stays paused, with the file open. When it is thrown away, or when you call <code>g.close()</code>, Python ends it at the <code>yield</code> where it stands. <code>with</code> and <code>finally</code> still do their work, so the file is closed. A normal line after that <code>yield</code> doesn't run. So put tidying up into <code>with</code> or <code>finally</code>.</p>`],
["How do I skip the first line of a file?", `<p>Take it out before the loop: <code>header = next(f)</code>, then <code>for line in f:</code>. An open file is an iterator and remembers its place, so the loop goes on where <code>next</code> stopped. A generator works in the same way. A list doesn't have this memory: <code>next([1, 2])</code> is an error. Make an iterator first, with <code>it = iter([1, 2])</code>.</p>`]],
myth:[
["A generator is always faster than a list", `Not for each item: waking up a paused function takes time too. For a short list that you read to the end, a list is often a little faster. You win memory, you get the first result at once, and you save the work for items that nobody asks for.`],
["<code>range(10)</code> is a generator", `It is lazy too, but it is a sequence: <code>len(range(10))</code> and <code>range(10)[3]</code> work, and you can loop over it as often as you like. <code>next(range(10))</code> is an error. A generator has no length and no places, and it allows only one pass.`],
["<code>(x * x for x in nums)</code> makes a tuple", `Round brackets around a <code>for</code> make a generator expression, which has worked out nothing yet. If you want a tuple, say so: <code>tuple(x * x for x in nums)</code>.`],
["<code>sorted(stream)</code> is lazy as well", `It can't be. The smallest value might come last, so <code>sorted</code> first reads everything into a list. If you only need the ten largest values, <code>heapq.nlargest(10, stream)</code> keeps just ten of them in memory.`]]});
// ==== pydeep.context ====
MORE({id:"pydeep.context",
wk:{t:"Tic-tac-toe: try a move, and always take it back",
h:`<p>It is X's turn. Is there a move that wins at once? The board is a list of nine cells, numbered from 0 to 8, row by row. A dot is a free cell: <code>board = list("OX..X.O..")</code>.</p>
<pre><code>O X .
. X .
O . .</code></pre>
<p>Return the number of the winning cell. Afterwards the board must look as before, because asking a question isn't a move.</p>`,
steps:[
["1. The obvious way: put the X there and look", `<pre><code class="py">LINES = [(0, 1, 2), (3, 4, 5), (6, 7, 8), (0, 3, 6),
         (1, 4, 7), (2, 5, 8), (0, 4, 8), (2, 4, 6)]

def wins(board, who):
    return any(all(board[i] == who for i in line)
               for line in LINES)

def winning_move(board, who):
    for i in range(9):
        if board[i] == ".":
            board[i] = who
            if wins(board, who):
                return i
            board[i] = "."

board = list("OX..X.O..")
winning_move(board, "X"), "".join(board)  # -&gt; (7, 'OX..X.OX.')</code></pre>
<p>The 7 is right. But look at the board: there is a third X on it. The <code>return</code> jumped over the line that takes the X back. You only asked a question, and the function made a move.</p>`],
["2. Count the ways out", `<p>Between "put the X there" and "take it back" there are three ways to leave: going on to the last line, the <code>return</code>, and an error in <code>wins</code>. You could store the answer, take the X back, and only then return. That is fine until <code>wins</code> raises an error, or until somebody adds one more way out and doesn't think of the X.</p>
<p>What you really want to say is: <b>however I leave this part, take the X back.</b> That is what <code>with</code> is for.</p>`],
["3. A way in and a way out", `<pre><code class="py">from contextlib import contextmanager

LINES = [(0, 1, 2), (3, 4, 5), (6, 7, 8), (0, 3, 6),
         (1, 4, 7), (2, 5, 8), (0, 4, 8), (2, 4, 6)]

def wins(board, who):
    return any(all(board[i] == who for i in line)
               for line in LINES)

@contextmanager
def trying(board, i, who):
    board[i] = who
    try:
        yield
    finally:
        board[i] = "."

def winning_move(board, who):
    for i in range(9):
        if board[i] == ".":
            with trying(board, i, who):
                if wins(board, who):
                    return i

board = list("OX..X.O..")
winning_move(board, "X"), "".join(board)  # -&gt; (7, 'OX..X.O..')</code></pre>
<p>Read <code>trying</code> in three parts. What stands before <code>yield</code> happens on the way in: the X is placed. At <code>yield</code> the function pauses, and the block of the <code>with</code> runs. What stands in <code>finally</code> happens on the way out, whichever way that is.</p>`],
["4. Trace it", `<table class="trace"><tr><th>i</th><th>board in the block</th><th>wins?</th><th>board after</th></tr>
<tr><td>2</td><td>OXX<br>.X.<br>O..</td><td>no</td><td>OX.<br>.X.<br>O..</td></tr>
<tr><td>3</td><td>OX.<br>XX.<br>O..</td><td>no</td><td>OX.<br>.X.<br>O..</td></tr>
<tr><td>5</td><td>OX.<br>.XX<br>O..</td><td>no</td><td>OX.<br>.X.<br>O..</td></tr>
<tr><td>7</td><td>OX.<br>.X.<br>OX.</td><td>yes</td><td>OX.<br>.X.<br>O..</td></tr></table>
<p>The last column always shows the board from the start, also in the last row, where the <code>return</code> leaves the block. Python works out the value first: 7. Then <code>trying</code> goes on after its <code>yield</code>, and <code>finally</code> takes the X back. Only then does the caller get the 7.</p>`],
["5. Cost, and the cases to test", `<p>Each <code>with</code> costs a few extra function calls. With nine cells nobody notices. A program that tries millions of moves, for sudoku or chess, is faster with <code>try</code> and <code>finally</code> written straight into the loop. They do the same.</p>
<p>Test a winning move in the first free cell, in the last one, and none at all: then the function returns <code>None</code>. Test a full board. And after every test, compare the board with a copy from before. This has to be <code>before = board[:]</code>. With <code>before = board</code>, both names point at one list, and the test can never fail.</p>`]]},
faq:[
["Is <code>with</code> different from <code>try</code> and <code>finally</code>?", `<p>It does the same, but somebody has written it already, in one place. With <code>try</code> and <code>finally</code>, everyone who opens a file has to think of the second half. With <code>with</code>, the second half belongs to the object and can't be forgotten. For something you do only once, <code>try</code> and <code>finally</code> are fine. When the same pair turns up again, write a context manager.</p>`],
["Why can I still see <code>f</code> after the block?", `<p>Because <code>with</code> doesn't make a new scope. Only the file is closed, the name stays. If you call <code>f.read()</code> after the block, you get the error "I/O operation on closed file". In Python a function has names of its own, but a <code>with</code>, an <code>if</code> or a <code>for</code> doesn't. So you can use a result from inside the block after it.</p>`],
["What if the way in goes wrong?", `<p>If <code>__enter__</code> raises an error, the block doesn't run, and neither does <code>__exit__</code>. That makes sense: nothing was opened, so there is nothing to close. But if your <code>__enter__</code> does two things and the second one fails, nobody tidies up the first. It has to do that itself, before it passes the error on.</p>`],
["My <code>@contextmanager</code> hides errors. Why?", `<p>An error in the block comes up inside your function, at the <code>yield</code>. If you catch it there with <code>except</code> and do nothing more, Python takes it as dealt with, and the program goes on after the block. So an <code>except</code> that only writes a line into a log must end with <code>raise</code>. If you only write <code>finally</code>, the error goes on by itself.</p>`],
["Can one <code>with</code> open two files?", `<p>Yes, with a comma: <code>with open("in.txt") as f, open("out.txt", "w") as g:</code>. They are closed in reverse order, first <code>g</code>, then <code>f</code>. If the second one can't be opened, the first is still closed. From Python 3.10 on, you may put round brackets around the list and give each file its own line.</p>`]],
myth:[
["<code>with</code> catches the errors in its block", `It only tidies up. After that the error goes on, and if there is no <code>except</code> anywhere, your program stops as usual. Only an <code>__exit__</code> that returns True holds an error back, and few do that.`],
["Python closes files by itself, so I don't need <code>with</code>", `CPython, the usual Python, often closes a file as soon as nothing points at it. But nobody promises when. Until then your last lines may still wait in the buffer, and the file counts as open. <code>with</code> closes it at a place that you can see.`],
["<code>with open(path, \"w\")</code> keeps my old file safe", `It only closes the file. Opening with <code>"w"</code> empties it at once. If an error comes before the new text is complete, the old text is gone. Write to a second file, and at the end put it in the place of the first with <code>os.replace</code>.`],
["I can use a context manager again and again", `That depends on the object. A lock works as often as you like. What a function with <code>@contextmanager</code> gives you works only once, because there is a used-up generator inside. Call the function again for each <code>with</code>.`]]});
// ==== pydeep.gil ====
MORE({id:"pydeep.gil",
wk:{t:"Eight web pages: how many threads help?",
h:`<p>A program reads eight web pages. For each page it waits 3 seconds for the reply, and then works on it for 1 second in pure Python. How long does it take with 1, 2, 4 and 8 threads? (The numbers are invented. Real pages are usually faster, and switching between threads costs a little extra.)</p>`,
steps:[
["1. The slow way first: one after the other", `<p>One thread needs 8 × (3 + 1) = 32 seconds. In 24 of them the program does nothing but wait. So take eight threads, and everything is done after 4 seconds?</p>
<p>No. That would only be true if the computing could overlap as well.</p>`],
["2. Two kinds of seconds", `<ul><li><b>Waiting for a reply.</b> A thread that waits lets go of the GIL. So any number of threads can wait at the same time.</li>
<li><b>Computing in Python.</b> This needs the GIL, and there is only one. So these seconds add up, however many threads you have.</li></ul>
<p>This gives you a limit before you write any code. The first reply comes after 3 seconds. Then there are 8 seconds of computing, and none of them can overlap: <b>3 + 8 = 11 seconds</b>. No number of threads can beat that.</p>`],
["3. Four replies at once: who computes?", `<p>Say you take four threads. After 3 seconds all four replies are there, and all four threads want to compute. Python doesn't let one of them finish first. It hands the GIL on every few milliseconds. So each thread gets a quarter of the time, and its 1 second of work takes 4 seconds. All four are done at nearly the same moment, and ask for the next four pages.</p>
<p>So you can count in <b>rounds</b>. In a round, every thread takes one page. The waiting counts <b>once for the whole round</b>, the computing counts <b>once for every page</b>.</p>`],
["4. Trace it, round by round", `<p>One letter is one second. In a <code>w</code> all the threads wait. In a <code>C</code> the GIL is busy, and the threads take turns. After each gap a new round begins.</p>
<table class="trace"><tr><th>threads</th><th>second by second</th><th>w</th><th>total</th></tr>
<tr><td>1</td><td>wwwC wwwC wwwC wwwC wwwC wwwC wwwC wwwC</td><td>24</td><td>32</td></tr>
<tr><td>2</td><td>wwwCC wwwCC wwwCC wwwCC</td><td>12</td><td>20</td></tr>
<tr><td>4</td><td>wwwCCCC wwwCCCC</td><td>6</td><td>14</td></tr>
<tr><td>8</td><td>wwwCCCCCCCC</td><td>3</td><td>11</td></tr></table>
<p>Every row has eight <code>C</code>: eight pages need eight seconds of computing, whoever does it. Only the waiting shrinks.</p>
<p>This is the slowest case. Real threads don't stay together so exactly: now and then one computes while others still wait, and that saves time. So four threads need something between 11 and 14 seconds.</p>`],
["5. The code", `<pre><code class="py">def total_time(pages, threads, wait=3, work=1):
    total = 0
    while pages &gt; 0:
        # pages in this round
        now = min(threads, pages)
        # waiting overlaps
        total += wait
        # computing takes turns
        total += now * work
        pages -= now
    return total

[total_time(8, t) for t in (1, 2, 4, 8)]  # -&gt; [32, 20, 14, 11]</code></pre>
<p>Without the GIL, and with eight free cores, the computing would overlap too. Then <code>work</code> would count only once in each round, and eight threads would be done after 3 + 1 = 4 seconds.</p>`],
["6. How many threads are enough?", `<p>Rounds are the slowest case: while all the threads wait together, nobody computes. Now the best case. Each of four threads finishes its page in one go, and so they get out of step. A dot means: the reply is there, but another thread has the GIL.</p>
<table class="trace"><tr><th>thread</th><th>second by second</th><th>done after</th></tr>
<tr><td>1</td><td>wwwCwwwC</td><td>8</td></tr>
<tr><td>2</td><td>www.CwwwC</td><td>9</td></tr>
<tr><td>3</td><td>www..CwwwC</td><td>10</td></tr>
<tr><td>4</td><td>www...CwwwC</td><td>11</td></tr></table>
<p>From the fourth second on, one of them always computes. So four threads are done after 11 seconds, as fast as eight. While one thread waits its 3 seconds, three others can compute for 1 second each: <b>enough threads = (waiting + computing) / computing</b>, here (3 + 1) / 1 = 4. Real threads lie between the two cases. So take a few more, and measure.</p>
<p>The same 4 is also the limit of the speedup. One thread on its own computes for 1 second out of every 4, and computing never overlaps. So even with a thousand threads and a million pages, it is never more than 4 times as fast. That is Amdahl's law with p = 3/4: the part that can't overlap decides.</p>
<p>To get further, compute less for each page, or use a library that does this part in C and lets go of the GIL. Or start a second process, because it has a GIL of its own. For the eight pages, two processes with four threads each need 3 + 4 = 7 seconds, if two cores are free.</p>`],
["7. Cost, and the cases to test", `<p>The loop runs once for each round, so O(pages / threads) times.</p>
<p>Test the two ends. Without waiting, <code>total_time(8, 8, wait=0)</code> gives 8 seconds, the same as with one thread: threads don't help pure computing. Without computing, <code>work=0</code>, eight threads need 3 seconds instead of 24. And test a number that doesn't fit: with three threads the last round has only two pages, so it takes 6 + 6 + 5 = 17 seconds.</p>
<p>Real programs lie between the two ends. So measure first how much of the time is waiting.</p>`]]},
faq:[
["How do I find out if my program waits or computes?", `<p>Put two clocks around it. <code>time.perf_counter()</code> measures the time that passes, <code>time.process_time()</code> only the time in which the processor worked for you. If ten seconds pass and the processor worked for one of them, your program waits: threads or asyncio help. If the two are nearly the same, it computes: take processes. Do this on a computer that has nothing else to do.</p>`],
["Why not always take processes, then?", `<p>Because they cost more. Every process has a memory of its own and takes time to start. What you send to it is packed into bytes, copied and unpacked again, and so is the answer. For many small jobs this can take longer than the work itself. Processes pay off when each job computes for a long time and needs little data.</p>`],
["Does asyncio get around the GIL?", `<p>No, and it doesn't need to. It runs everything in one thread, and only the waiting overlaps: while one task waits for its reply, another one goes on. That makes it good for thousands of connections. But one long calculation holds up all the tasks. So for computing you still take processes.</p>`],
["When does a thread let go of the GIL?", `<p>When it waits: for the network, a disk, a lock or <code>time.sleep()</code>. When it computes in Python, it has to hand the GIL over if another thread wants it, normally after about 5 milliseconds. One long step in C can be different: while <code>sort()</code> works on a huge list of numbers, no other thread gets a turn.</p>`],
["How do I know if my Python has a GIL?", `<p>The usual Python has one. The free-threaded build is a program of its own, usually with a t at the end of its name, such as <code>python3.15t</code>. Some installers put both on your computer, but you have to start that one yourself. To be sure, ask: from Python 3.13 on, <code>sys._is_gil_enabled()</code> says True or False. Ask after all the imports, because a package with C code that isn't ready for the free-threaded build can switch the GIL on again when it is imported.</p>`]],
myth:[
["Threads are useless in Python", `Only for computing in pure Python. Most programs wait a lot: for websites, disks, databases. If ten replies take one second each, ten threads have all of them after about one second. One thread needs ten.`],
["<code>time.sleep()</code> in one thread stops the whole program", `A sleeping thread lets go of the GIL, and the others carry on. In asyncio it is different: everything runs in one thread there, so <code>time.sleep()</code> does stop all the tasks. Use <code>await asyncio.sleep()</code>.`],
["Without the GIL, every program gets faster", `A program with one thread usually gets a little slower, because Python then has to protect every object separately. Only programs that compute in several threads gain something. And they need locks just as much as before.`],
["The GIL is a rule of the Python language", `It is a part of CPython, the Python that most people install. Some others, such as Jython, never had one. So don't write code that is only right because of the GIL. Without it, the same code can break.`]]});
// ==== pydeep.threads ====
MORE({id:"pydeep.threads",
wk:{t:"Two people want the same user name: who gets it?",
h:`<p>A website keeps its users in a dict: the user name is the key, the person is the value. Ana and Ben ask for the name <code>sunny</code> at the same moment, and each request runs in a thread of its own. Exactly one of them may get the name.</p>`,
steps:[
["1. The obvious way: look, then write", `<pre><code class="py">users = {}

def sign_up(name, person):
    if name in users:  # look
        return False
    users[name] = person  # write
    return True

[sign_up("sunny", "Ana"), sign_up("sunny", "Ben")]  # -&gt; [True, False]</code></pre>
<p>One after the other, this works: Ana gets the name, Ben hears no. Each line is right, too. But Python doesn't promise that a thread can run both lines without a break. What if the other thread comes in between the look and the write?</p>`],
["2. Trace the unlucky order", `<table class="trace"><tr><th>step</th><th>Ana</th><th>Ben</th><th>users</th></tr>
<tr><td>1</td><td>looks: free</td><td></td><td>{}</td></tr><tr><td>2</td><td></td><td>looks: free</td><td>{}</td></tr>
<tr><td>3</td><td>writes</td><td></td><td>{sunny: Ana}</td></tr><tr><td>4</td><td></td><td>writes</td><td>{sunny: Ben}</td></tr></table>
<p>Each column shows what that person's thread does. Both have seen "free", so both hear yes. Worse, Ben has taken Ana's place in the dict, and no error appears anywhere. When Ben's thread looked, the name really was free. When it wrote, that was no longer true. This is a <b>race condition</b>: the result depends on who comes when.</p>
<p>Two steps of Ana's and two of Ben's can be mixed in 6 ways, and in 4 of them both hear yes. With these two short lines, a test will hardly ever show it. But a real program does more in the gap: it makes a page for the new user, or asks another service. Then two visitors at the same moment are enough.</p>`],
["3. Which lines belong together?", `<p>"It's free" is worth something only as long as nobody else can write. So the look and the write must happen as <b>one piece</b>, and nobody may come in between. That is what a lock is for: one thread at a time can hold it, and all others wait until it is given back.</p>
<p>Two mistakes are common here. If you lock <b>only the write</b>, the two writes go neatly one after the other, and both people still hear yes, because the looking was over before. And if you make the lock <b>inside the function</b>, every call has a new lock of its own, and nobody ever waits.</p>`],
["4. Trace it again, with the lock", `<table class="trace"><tr><th>step</th><th>Ana</th><th>Ben</th><th>users</th></tr>
<tr><td>1</td><td>takes the lock</td><td></td><td>{}</td></tr><tr><td>2</td><td></td><td>has to wait</td><td>{}</td></tr>
<tr><td>3</td><td>looks: free</td><td></td><td>{}</td></tr><tr><td>4</td><td>writes</td><td></td><td>{sunny: Ana}</td></tr>
<tr><td>5</td><td>lets go</td><td></td><td>{sunny: Ana}</td></tr><tr><td>6</td><td></td><td>takes the lock</td><td>{sunny: Ana}</td></tr>
<tr><td>7</td><td></td><td>looks: taken</td><td>{sunny: Ana}</td></tr><tr><td>8</td><td></td><td>lets go</td><td>{sunny: Ana}</td></tr></table>
<p>Ben's thread comes just as early as before. But now it has to wait, and when it looks, it sees what Ana's thread has written. Ana hears yes, and Ben hears no.</p>`],
["5. The code", `<pre><code class="py">from concurrent.futures import ThreadPoolExecutor
from threading import Lock

users = {}
# one lock for all threads
lock = Lock()

def sign_up(name, person):
    with lock:  # one piece
        if name in users:
            return False
        users[name] = person
        return True

def rush(name, people):
    with ThreadPoolExecutor(people) as pool:
        futures = [pool.submit(sign_up, name, i) for i in range(people)]
    return sum(f.result() for f in futures)

rush("sunny", 50)  # -&gt; 1</code></pre>
<p>Fifty people ask at once, and one of them hears yes. (<code>True</code> counts as 1, so <code>sum</code> counts the yes answers.) <i>Who</i> it is can change from run to run. The lock only makes sure that it is never two. And <code>with</code> gives the lock back on every way out: after a <code>return</code>, and after an error.</p>`],
["6. The same bug in the other two models", `<ul><li><b>asyncio</b> runs all its tasks in one thread and switches only at an <code>await</code>. The first version has none between the look and the write, so there it is right without a lock. But ask another service in between, with <code>await</code>, and the bug is back. Then ask the service first and look afterwards, or use an <code>asyncio.Lock</code>.</li>
<li><b>Processes</b> have a dict each, and a lock each. Both say yes, and neither hears of the other. One place has to decide for all of them, such as a database in which the name must be unique. Big websites work like this, because they run on many computers.</li></ul>
<p>So the question is always the same: who can come in between, and where?</p>`],
["7. Cost, and the cases to test", `<p>Taking a lock is cheap. Waiting for it isn't, because the lines under a lock run one thread at a time. Say each new user gets an email, and sending it takes 0.2 seconds (an invented number). With the email inside the lock, the last of fifty new users is done only after 50 × 0.2 = 10 seconds. With the email after the lock, the sending overlaps, and everybody is done after about 0.2 seconds. So put into the lock what belongs together, and nothing slow.</p>
<p>Test the same name many times at once: exactly one yes. Then different names at once: only yes. And look at the bug with your own eyes: take the lock away, put <code>time.sleep(0.1)</code> into the gap, and it goes wrong nearly every time.</p>`]]},
faq:[
["I added 1 in four threads and lost nothing. Do I still need a lock?", `<p>Yes. While a thread computes, newer versions of the usual Python let another one in only at certain points, such as a function call or the next round of a loop. A bare <code>x += 1</code> has no such point in the middle, so your test passes. Write <code>x = x + int(1)</code>, give each thread a million rounds, and the same test can lose hundreds of thousands of additions. That it works without the call is luck, not a promise: in a Python without the GIL, even the bare line can lose some.</p>`],
["A job in my pool failed, and I saw no error. Where is it?", `<p>In the future that <code>submit</code> gave you. The pool catches the error and keeps it until you call <code>result()</code>, which raises it again. If you never ask, you never hear of it. So call <code>result()</code> on every future, or loop over <code>pool.map</code>, which raises the error when you reach that result. A plain <code>Thread</code> is different: it prints the error, and the rest of the program goes on.</p>`],
["How do I stop a thread that takes too long?", `<p>Not from outside. <code>future.result(timeout=5)</code> only ends your waiting, and the thread works on. It has to stop by itself: let it look at a <code>threading.Event</code> now and then, or give the slow call a time limit of its own, as most network libraries allow. A process can be ended from outside with <code>terminate()</code>, and an asyncio task can be cancelled while it waits at an <code>await</code>.</p>`],
["How many workers should a pool get?", `<p>For computing: as many processes as the computer has cores. More of them only take turns. For waiting: many more threads than cores are fine, because a waiting thread needs no core. There the limit is often the other side, such as a website that blocks you or a database that allows only so many connections. Start with ten, measure, double, and stop when it no longer gets faster.</p>`],
["Why do processes need <code>if __name__ == \"__main__\":</code>?", `<p>On Windows and macOS, and on Linux since Python 3.14, a new process starts empty and imports your file to find the function. Without that line, the import would also run the part that starts processes, and every new process would try to start more. Python stops that with an error. The line means: only in the program that I started myself.</p>`]],
myth:[
["A lock protects a variable", `It only stops threads that take the same lock. A line somewhere else that changes the dict without <code>with lock:</code> walks right past it. So decide which lock belongs to which data, and take it everywhere.`],
["A dict is safe between threads, so I need no lock", `A single step is safe: two threads that both do <code>d[k] = v</code> can't break the dict. But if you look first and then act on what you saw, another thread can come in between. Python can't know that your two lines belong together.`],
["A short <code>time.sleep()</code> repairs a race", `It makes the bad order rarer. Then one day the computer is busy, a thread comes late, and the bug is back, when nobody can repeat it. Wait for the thing itself: with <code>join()</code>, <code>result()</code> or an <code>Event</code>.`],
["asyncio is faster than threads", `With twenty requests, both are done when the slowest reply is there. The difference comes with thousands of them: each thread needs memory of its own, and the system has to switch between them, while a waiting coroutine costs very little.`]]});
