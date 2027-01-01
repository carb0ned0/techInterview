// ==== lld.adapter ====
MORE({id:"lld.adapter",
wk:{t:"The night bus leaves at 25:10: an adapter for a second bus company",
h:`<p>A screen at the station shows how many minutes you have to wait for the next bus. It asks the program of the city buses: <code>next_bus("Station", now)</code>. The time <code>now</code> is counted in minutes since midnight.</p>
<p>A second company joins, the night line, and its program is different. There, the station is stop number 17, and <code>timetable(17)</code> gives you one text: <code>"23:10 24:05 25:10"</code>. For them, the hours go on after midnight, so 25:10 is ten past one.</p>
<p>It is ten to midnight: 23 × 60 + 50 = 1430. How long do you wait for the night bus?</p>`,
steps:[
["1. The obvious way: an <code>if</code> in the screen", `<pre><code class="py">class CityBus:                # the screen was built for this one
    TIMES = {"Station": [1410, 1438]}
    def next_bus(self, stop, now):
        waits = [t - now for t in self.TIMES[stop] if t &gt;= now]
        return min(waits, default=None)

class NightLine:              # new, and you can't change it
    TIMES = {17: "23:10 24:05 25:10"}
    def timetable(self, number):
        return self.TIMES[number]

def screen(bus, stop, now):
    if isinstance(bus, NightLine):
        waits = []
        for t in bus.timetable({"Station": 17}[stop]).split():
            h, m = t.split(":")
            waits.append(int(h) * 60 + int(m) - now)
        wait = min([w for w in waits if w &gt;= 0], default=None)
    else:
        wait = bus.next_bus(stop, now)
    return "no bus" if wait is None else f"{wait} min"

buses = CityBus(), NightLine()
[screen(b, "Station", 1430) for b in buses]  # -&gt; ['8 min', '15 min']</code></pre>
<p>It works. But the app, the website and the voice at the bus stop ask for the next bus too. Each of them needs the same <code>if</code>. When the night line changes something, you have to find them all.</p>`],
["2. Who should speak which language?", `<p>Write down what is different:</p>
<table><tr><th></th><th>the screen</th><th>the night line</th></tr>
<tr><td>question</td><td>next_bus</td><td>timetable</td></tr>
<tr><td>stop</td><td>"Station"</td><td>17</td></tr>
<tr><td>time</td><td>1430</td><td>"23:50"</td></tr>
<tr><td>answer</td><td>minutes to wait</td><td>all times of the night</td></tr>
<tr><td>no more bus</td><td>None</td><td>find out yourself</td></tr></table>
<p>The screen already asks a good question, and so do the others. So this is your <b>target interface</b>, and it stays. The night line's program is the <b>adaptee</b>. Between them goes a small class that speaks both languages: the <b>adapter</b>. To the outside it has the method that the screen knows. Inside, it carries one thing along: the program that it translates for.</p>`],
["3. The code", `<pre><code class="py">class NightLine:              # their program: you can't change it
    TIMES = {17: "23:10 24:05 25:10"}
    def timetable(self, number):
        return self.TIMES[number]

class NightLineAdapter:
    NUMBERS = {"Station": 17}
    def __init__(self, program):
        self.program = program
    def next_bus(self, stop, now):
        times = self.program.timetable(self.NUMBERS[stop])
        for t in times.split():
            h, m = t.split(":")
            wait = int(h) * 60 + int(m) - now
            if wait &gt;= 0:
                return wait
        return None

def screen(bus, stop, now):   # as short as on the first day
    wait = bus.next_bus(stop, now)
    return "no bus" if wait is None else f"{wait} min"

night = NightLineAdapter(NightLine())
screen(night, "Station", 1430)  # -&gt; '15 min'</code></pre>
<p>The screen doesn't know that there is a night line. The app, the website and the voice don't know it either. All of them get <code>night</code> and ask the question that they have always asked.</p>`],
["4. Trace it at ten to midnight", `<table class="trace"><tr><th>their time</th><th>in minutes</th><th>minus 1430</th><th>take it?</th></tr>
<tr><td>23:10</td><td>1390</td><td>-40</td><td>no, gone</td></tr>
<tr><td>24:05</td><td>1445</td><td>15</td><td>yes</td></tr></table>
<p>The loop stops there and never looks at 25:10. And now you see why the night line writes 24:05 and not 0:05. In one night the numbers only go up, so a simple minus works, even across midnight. Real timetable files for buses and trains are often written like this.</p>`],
["5. Twenty past midnight", `<p>Check a few other clock times before you hang the screen up:</p>
<table class="trace"><tr><th>clock</th><th>now</th><th>step 3 says</th><th>should be</th></tr>
<tr><td>23:50</td><td>1430</td><td>15</td><td>15</td></tr>
<tr><td>0:20</td><td>20</td><td>1370</td><td>50</td></tr>
<tr><td>1:20</td><td>80</td><td>1310</td><td>None</td></tr></table>
<p>At 0:20 the screen promises a bus in 1370 minutes. That is nearly 23 hours, and nothing has crashed. At 1:20 the last bus of this night has gone, so the answer should be None.</p>
<p>Both sides count minutes, but they don't mean the same thing. For the screen, a new day has begun. For the night line it is still last night, and 0:20 is 24:20. One translation is missing:</p>
<pre><code class="py">def night_time(now):          # before 4 o'clock it is still last night
    return now + 24 * 60 if now &lt; 4 * 60 else now

[night_time(t) for t in (1430, 20, 80)]  # -&gt; [1430, 1460, 1520]</code></pre>
<p>Make <code>now = night_time(now)</code> the first line of <code>next_bus</code>. And don't guess the 4: ask the night line when its day ends. An adapter has to translate the <b>meaning</b>, not only the names.</p>`],
["6. One question for both: a facade", `<p>People at the station don't care which company comes first. They want one answer:</p>
<pre><code class="py">class Departures:
    def __init__(self, **companies):
        self.companies = companies
    def first(self, stop, now):
        waits = [(bus.next_bus(stop, now), name)
                 for name, bus in self.companies.items()]
        return min((w for w in waits if w[0] is not None),
                   default=None)

class FakeBus:                # a test needs no real timetable
    def __init__(self, wait):
        self.wait = wait
    def next_bus(self, stop, now):
        return self.wait

board = Departures(city=FakeBus(None), night=FakeBus(15))
board.first("Station", 1430)  # -&gt; (15, 'night')</code></pre>
<p>This is a <b>facade</b>: one simple question in front of several programs. It can be so short because all the companies answer in the same way, and that is the work of the adapter. So the two go well together. The adapter makes <i>one</i> part fit. The facade saves you from knowing <i>all</i> the parts.</p>`],
["7. What it costs, and what to test", `<p>You pay with one more class and one more call. In return, when the night line changes something, you open only one file. But an adapter can only translate what is there. If the screen should show delays, and the night line doesn't know them, no adapter can invent them. Then your own question needs an answer for "I don't know".</p>
<p>Test ten to midnight, twenty past midnight, the minute in which a bus leaves (0), and the time after the last bus (None). And test a stop where no night bus goes. <code>NUMBERS[stop]</code> raises a KeyError there, and the screen isn't ready for that. It expects None.</p>`]]},
faq:[
["What doesn't belong in an adapter?", `<p>Decisions. An adapter translates names, units, answers and errors, and nothing else. If it also says "above 500, ask the customer again", this rule holds for one provider only, and the next adapter forgets it. A rule that holds for every provider belongs in your own code, in front of the adapter. To check, ask yourself: if I swap this adapter for another one, are all my rules still there?</p>`],
["Do I need an adapter around every library that I use?", `<p>No. It is worth it where the library leads out of your program, or where you may change it one day: payments, text messages, maps, file storage. These are also the places where you want a fake in your tests. Around <code>json</code> or <code>math</code> you don't need one. They hardly ever change, and a test can use the real thing.</p>`],
["How do I test an adapter when the other side isn't mine?", `<p>Save a few real answers from the provider, and errors too. A fake library plays them back, so you can test each translation quickly. But a fake can't tell you that the provider has changed something. So let a few tests run against the real thing, for example once a night. Many payment companies offer a test system for this, where no real money moves.</p>`],
["Two providers can do different things. What should my interface look like?", `<p>Begin with what your program needs, not with what they offer. Say you need to take money and to give it back. If one of them can't give back only a part, its adapter must be able to say so clearly: with an error of your own, or with a method such as <code>can_refund_part()</code>. Don't collect every feature of every provider. If you do, each adapter has to promise things that it can't do.</p>`],
["Should my adapter inherit from the library's class, or hold an object of it?", `<p>In nearly every case, hold it. In books you find both: a <i>class adapter</i> inherits, an <i>object adapter</i> keeps the other object inside. If you inherit, your adapter also gets every method of that class. Sooner or later somebody calls one of them, and your code depends on the library again. An adapter that holds the object shows only your own methods, and you can hand it a fake.</p>`]],
myth:[
["When two interfaces don't fit, I write an adapter", `Only if you can't change either of them, or shouldn't. If both belong to you and nobody else uses them, rename the method, and you are done. An adapter between two of your own classes often only hides a mess that you could tidy up.`],
["With an adapter, I can swap any provider and nobody notices", `Only if both work alike. Say the old one tells you at once if a payment went through, and the new one sends you a message a minute later. An adapter can hide names and units, but not the waiting. Your own code has to learn a new answer: "not decided yet".`],
["A call to a facade either works, or it doesn't", `Behind that one method there are several steps. The card has been charged, and then the program of the parcel service doesn't answer. The facade has to know what to do now: give the money back, try again later, or say exactly how far it got.`]]});
// ==== lld.proxy ====
MORE({id:"lld.proxy",
wk:{t:"A chat full of stickers: how many pictures must be loaded?",
h:`<p>In a group chat, people send stickers: cat, sun, cat, dog, cat, cat, sun, cat. That makes 8 messages, and the phone shows 4 of them at a time, beginning with the last ones. A picture has to be downloaded before it can be drawn, and that takes a moment. How many downloads are needed when you open the chat? And how many when you scroll up to the first message?</p>`,
steps:[
["1. The obvious way: load everything first", `<pre><code class="py">LOADED = []

class Picture:
    def __init__(self, name):
        LOADED.append(name)   # stands for a slow download
        self.name = name
    def draw(self):
        return f"({self.name})"

chat = ["cat", "sun", "cat", "dog", "cat", "cat", "sun", "cat"]
messages = [Picture(name) for name in chat]
screen = [m.draw() for m in messages[-4:]]
screen, len(LOADED)  # -&gt; (['(cat)', '(cat)', '(sun)', '(cat)'], 8)</code></pre>
<p>You see four stickers, and you have waited for eight. In a chat with 1,000 messages, you would wait for 1,000. And who scrolls up that far?</p>`],
["2. A stand-in that knows only the name", `<p>What does a message need when the chat opens? Something that has a method <code>draw()</code>. It doesn't need the picture itself until somebody looks at it.</p>
<p>So put a stand-in there. It carries two things along: the <b>name</b>, and the <b>real picture</b>, as soon as there is one. At the beginning, that second place is empty. When <code>draw()</code> is called for the first time, the stand-in loads the picture, keeps it, and lets it draw.</p>
<p>This is a <b>virtual proxy</b>. The real picture is its <b>subject</b>.</p>`],
["3. The code", `<pre><code class="py">LOADED = []

class Picture:
    def __init__(self, name):
        LOADED.append(name)   # stands for a slow download
        self.name = name
    def draw(self):
        return f"({self.name})"

class Sticker:                # the proxy: draw() too, but no picture
    def __init__(self, name):
        self.name, self.real = name, None
    def draw(self):
        if self.real is None:
            self.real = Picture(self.name)
        return self.real.draw()

chat = ["cat", "sun", "cat", "dog", "cat", "cat", "sun", "cat"]
messages = [Sticker(name) for name in chat]
at_start = len(LOADED)
screen = [m.draw() for m in messages[-4:]]
at_start, LOADED  # -&gt; (0, ['cat', 'cat', 'sun', 'cat'])</code></pre>
<p>The line that makes the screen is the same as before. It calls <code>draw()</code>, and it can't tell whether a picture or a stand-in answers. The chat opens at once, and you load only what you see.</p>
<p>But look at the list. The same cat has come over the network three times.</p>`],
["4. What is the same, and what is different?", `<table><tr><th>different in each message</th><th>the same for every cat</th></tr>
<tr><td>who sent it</td><td>the name</td></tr>
<tr><td>where it is on the screen</td><td>the picture</td></tr>
<tr><td>how big it is drawn</td><td></td></tr></table>
<p>The left side is called <b>extrinsic</b> state. It stays with the message. The right side is <b>intrinsic</b> state. It is the same for every cat and it never changes, so it only has to exist once. An object that is shared like this is a <b>flyweight</b>.</p>
<p>So nobody may write <code>Sticker("cat")</code> any more, because that would make a new cat each time. Everybody asks a small factory, and it hands out the one cat that is already there.</p>`],
["5. One cat for all", `<pre><code class="py">LOADED = []

class Picture:
    def __init__(self, name):
        LOADED.append(name)
        self.name = name
    def draw(self, who):
        return f"{who}: ({self.name})"

class Sticker:
    def __init__(self, name):
        self.name, self.real = name, None
    def draw(self, who):
        if self.real is None:
            self.real = Picture(self.name)
        return self.real.draw(who)

STICKERS = {}

def sticker(name):            # one object for each name
    if name not in STICKERS:
        STICKERS[name] = Sticker(name)
    return STICKERS[name]

chat = [("Ben", "cat"), ("Ana", "cat"), ("Cem", "sun"), ("Ben", "cat")]
messages = [(who, sticker(name)) for who, name in chat]
screen = [s.draw(who) for who, s in messages]
screen[:2], LOADED  # -&gt; (['Ben: (cat)', 'Ana: (cat)'], ['cat', 'sun'])</code></pre>
<p>Ben's cat and Ana's cat are the same object. The sticker doesn't know who has sent it. The message knows, and hands it over with each call.</p>`],
["6. Scroll up, and count the downloads", `<p>The two columns on the right show how many pictures have been downloaded so far:</p>
<table class="trace"><tr><th>what you do</th><th>new on the screen</th><th>lazy</th><th>lazy and shared</th></tr>
<tr><td>open the chat</td><td>nothing</td><td>0</td><td>0</td></tr>
<tr><td>see the end</td><td>cat cat sun cat</td><td>4</td><td>2</td></tr>
<tr><td>scroll up</td><td>cat dog</td><td>6</td><td>3</td></tr>
<tr><td>scroll up</td><td>cat sun</td><td>8</td><td>3</td></tr></table>
<p>With the first way, there would be an 8 in every row. The lazy way gets there too, as soon as you have seen everything. It only saves what nobody looks at. Sharing is different: three stickers, three downloads, however long the chat is.</p>`],
["7. What it costs, and what to test", `<p>An example: 1,000 messages, 20 different stickers, 300 KB for a picture. If you have seen them all, that is 300 MB in memory without sharing, and 6 MB with it. You pay with one more object in the middle, and with a short wait at the first look. Without a network, the error now comes while you scroll. So the stand-in needs something else to draw then, such as a grey box.</p>
<p>Test that opening the chat loads nothing. Test that drawing a sticker twice loads it once, and that <code>sticker("cat") is sticker("cat")</code>.</p>
<p>Then the trap: Ana wants her cat to be bigger. If you write the size into the sticker, everybody's cat grows. The size belongs to the message.</p>`]]},
faq:[
["What comes first, the permission check or the cache?", `<p>The check. The proxy that protects stands outside, and the cache behind it. The other way round, this can happen: Ana may read a secret document, and the cache keeps it. A minute later, Ben asks for the same one. The cache knows the answer and hands it out, and nobody has asked whether Ben may see it. If each user gets a different answer, the user also has to be part of the key in the cache.</p>`],
["My page shows 50 orders and sends 51 queries to the database. Why?", `<p>Behind <code>order.customer</code> there is often something like a lazy proxy. One query fetches the 50 orders. Then your loop touches the customer of each order, and each proxy fetches its own one: 50 more. This is called the N+1 problem. Every single proxy does its job well, but it can't see the others. Tell the library to load the customers together with the orders, in one query or two.</p>`],
["Is a proxy server the same thing as the Proxy pattern?", `<p>It is the same idea, one size bigger. The pattern is about two objects in one program. A proxy server stands between computers. It takes a request, may check it or answer it from a cache, and passes on the rest. In an interview about classes, "proxy" means the pattern. In an interview about systems, it means the server.</p>`],
["Flyweight, cache, object pool: what is the difference?", `<p>A <b>cache</b> saves time. It may throw an entry away and fetch it again later. A <b>flyweight</b> saves memory. Many objects use the same part at the same moment, so it must not change. A <b>pool</b> lends things out, such as database connections: to one user at a time, and then they come back. All three keep objects in a dict or a list. What differs is who uses them, and when.</p>`],
["How do I find out what can go into a flyweight?", `<p>Go through the fields, and ask of each one: is it the same for all objects of this kind, and will it stay the same? The name and the picture: yes, share them. Place, size, owner: no, they stay outside and are handed in. What if there are green oaks and red oaks? Then the colour becomes part of the key: one shared object for the green oak, and one for the red.</p>`]],
myth:[
["Lazy loading makes a program faster", `It makes the <b>start</b> faster. If you look at all 300 pages in the end, the work is the same, and now you wait a little at every new page. If you know what comes next, load it while the user still reads the page before.`],
["Behind a protection proxy, the object is safe", `Only from those who go through the proxy. Whoever holds the real object calls it directly, and in Python everybody can write <code>proxy._real</code>. The pattern helps honest code not to forget the check. Against attackers, the check has to run where they can't get around it: on the server.`],
["A remote proxy makes another computer as easy to use as an object", `It only looks like it. A call over the network can be slow, it can fail, and the work can be done although you never get the answer. So plan for a timeout and for errors. And ask for 100 values in one call, not in 100.`],
["As soon as two objects are equal, a flyweight is worth it", `It needs <b>many</b> objects and a <b>big</b> shared part, like a million trees with one model. For a hundred small objects, the factory and the extra arguments cost more than they save. Measure the memory first.`]]});
// ==== lld.command ====
MORE({id:"lld.command",
wk:{t:"Brighter, and back again: where did the cloud go?",
h:`<p>For a program, a black-and-white photo is a long list of numbers: one for each point, from 0 (black) to 255 (white). Here are three points. They show a tree, a cloud and the bright sky: <code>[40, 230, 250]</code>.</p>
<p>You press "Brighter", and 30 is added to each point. That is too much, so you press "Undo". What does the photo look like now? And how do you build the button so that the old photo really comes back?</p>`,
steps:[
["1. The obvious way: do the opposite", `<pre><code class="py">def brighter(points, by):
    return [max(0, min(255, p + by)) for p in points]

photo = [40, 230, 250]
photo = brighter(photo, 30)
photo = brighter(photo, -30)  # undo: take the 30 away again
photo  # -&gt; [40, 225, 225]</code></pre>
<p>(<code>min</code> and <code>max</code> keep each number between 0 and 255.) The tree is back. But the cloud and the sky now have the same number, so they are the same grey. The cloud is gone.</p>`],
["2. Why no calculation brings it back", `<p>230 + 30 is 260, and 250 + 30 is 280. But nothing is brighter than white, so both become 255. From then on, nobody can tell which one was the cloud.</p>
<p>So don't calculate the old photo. <b>Write it down before you change it.</b> Where do you keep this note? It belongs to one single press of the button. So make an object for each press. It knows which photo it works on and what to do, and it carries along the note for the way back.</p>
<p>Such an object is called a <b>command</b>. The photo that it changes is its <b>receiver</b>.</p>`],
["3. The code", `<pre><code class="py">class Photo:
    def __init__(self, points):
        self.points = points

class Brighter:
    def __init__(self, photo, by):
        self.photo, self.by = photo, by
    def execute(self):
        self.old = self.photo.points      # the note
        self.photo.points = [min(255, p + self.by) for p in self.old]
    def undo(self):
        self.photo.points = self.old

photo = Photo([40, 230, 250])
press = Brighter(photo, 30)
press.execute()
bright = photo.points
press.undo()
bright, photo.points  # -&gt; ([70, 255, 255], [40, 230, 250])</code></pre>
<table class="trace"><tr><th></th><th>minus 30</th><th>with a note</th></tr>
<tr><td>start</td><td>40 230 250</td><td>40 230 250</td></tr>
<tr><td>+30</td><td>70 255 255</td><td>70 255 255</td></tr>
<tr><td>undo</td><td>40 225 225</td><td>40 230 250</td></tr></table>
<p>Compare the last row. On the right, the cloud and the sky are two different points again.</p>`],
["4. Does every action need a note?", `<table><tr><th>action</th><th>what it notes</th><th>the way back</th></tr>
<tr><td>flip left and right</td><td>nothing</td><td>flip again</td></tr>
<tr><td>brighter</td><td>the old points</td><td>put them back</td></tr>
<tr><td>cut off an edge</td><td>the piece that is cut off</td><td>add it again</td></tr>
<tr><td>draw a line</td><td>the points under the line</td><td>put them back</td></tr></table>
<p>Ask of each action: is everything still there afterwards, only in another place? Then doing the opposite is enough. Or does something get lost? Then the command has to save it.</p>
<p>And it has to do so in <code>execute()</code>, at the last moment. When you create the command, it is too early. Other actions can still change the photo before this one runs.</p>`],
["5. Two stacks for undo and redo", `<pre><code class="py">class Photo:
    def __init__(self, points):
        self.points = points

class Brighter:
    def __init__(self, photo, by):
        self.photo, self.by = photo, by
    def execute(self):
        self.old = self.photo.points
        self.photo.points = [min(255, p + self.by) for p in self.old]
    def undo(self):
        self.photo.points = self.old

class Flip:
    def __init__(self, photo):
        self.photo = photo
    def execute(self):
        self.photo.points = self.photo.points[::-1]
    def undo(self):
        self.execute()

class History:
    def __init__(self):
        self.done, self.undone = [], []
    def run(self, command):
        command.execute()
        self.done.append(command)
        self.undone.clear()
    def undo(self):
        command = self.done.pop()
        command.undo()
        self.undone.append(command)
    def redo(self):
        command = self.undone.pop()
        command.execute()
        self.done.append(command)

photo, history = Photo([40, 230, 250]), History()
history.run(Brighter(photo, 30))
history.run(Flip(photo))
history.undo()
history.undo()
photo.points  # -&gt; [40, 230, 250]</code></pre>
<p>In this pattern, <code>History</code> is the <b>invoker</b>: it runs the commands and keeps them. It knows nothing about photos. It only needs <code>execute()</code> and <code>undo()</code>, so it also works for the actions that you add later.</p>`],
["6. Trace a minute of work", `<p>B stands for Brighter (+30) and F for Flip. The top of each stack is on the right:</p>
<table class="trace"><tr><th>press</th><th>photo</th><th>done</th><th>undone</th></tr>
<tr><td>+30</td><td>70 255 255</td><td>B</td><td>-</td></tr>
<tr><td>flip</td><td>255 255 70</td><td>B F</td><td>-</td></tr>
<tr><td>undo</td><td>70 255 255</td><td>B</td><td>F</td></tr>
<tr><td>undo</td><td>40 230 250</td><td>-</td><td>F B</td></tr>
<tr><td>redo</td><td>70 255 255</td><td>B</td><td>F</td></tr>
<tr><td>+30</td><td>100 255 255</td><td>B B</td><td>-</td></tr></table>
<p>After two undos, the photo is exactly as it was at the start. That is why redo may call <code>execute()</code> once more: it finds the same photo as the first time. The last row is a new action. The F was still waiting for a redo, but now the photo has gone another way. So it is thrown away.</p>`],
["7. What it costs, and what to test", `<p>A colour photo from a phone can have 12 million points with three numbers each, one byte per number. If every action keeps the whole old photo, that is 36 MB per action, and 1.8 GB for 50 of them. There are three ways out:</p>
<ul><li>Keep only the last 20 actions.</li><li>Note only what gets lost. Here, that is the points that hit 255.</li><li>Keep the first photo and the list of commands. To undo, start from the first photo and run all but the last one again. That takes almost no memory, but it takes time.</li></ul>
<p>Test undo when nothing has been done: <code>pop()</code> on an empty list raises an IndexError. Test undo, redo, undo: the photo must be the same both times.</p>
<p>And here is a trap: if <code>execute()</code> changes the list itself, point by point, then <code>old</code> is still that same list. The note changes too, and undo brings back nothing.</p>`]]},
faq:[
["Isn't a function enough? Why do I need a class for each action?", `<p>If you only want to run something later, a function is enough. In Python you can put it into a list or behind a button: <code>jobs.append(lambda: light.on())</code>. An object is worth it when the action must be able to do more than run: undo itself, show its name in a menu, or be saved in a file. A function can't tell you how to take it back.</p>`],
["How do I undo something that is already out in the world, like an email?", `<p>You can't. There are two ways to deal with that. Wait: the program says "sent", but it holds the mail back for a few seconds, and undo throws it away in that time. Or do something that makes up for it: a second mail with a correction, or a refund for a payment. This isn't a real undo, because both actions stay in the books. So for such actions, ask before you run them.</p>`],
["What is the difference between Command and Memento?", `<p>A <b>memento</b> is a saved copy of the state, like a saved game. A <b>command</b> is a note about one change. With mementos, undo is easy: put the old copy back. But a copy of everything can be big. A command can be small, but each kind needs an undo of its own, and each of these can be wrong. Many programs mix the two: a command keeps a little memento of just the part that it changes, or there is a full copy after every hundred commands.</p>`],
["Do the handlers of a chain have to know each other? Can't I use a loop?", `<p>They don't have to, and a loop is fine. In Python, a list and a loop are often easier to read: ask one handler after the other, and stop at the first one that has an answer. The idea stays the same. Links from one handler to the next are useful when a handler wants to do something <i>before and after</i> all the others, such as measure how long they take together.</p>`],
["Is web middleware a chain or a decorator?", `<p>A bit of both. It is built like decorators: each layer holds the next one, and all of them are called in the same way. It is used like a chain: each layer can answer the request itself, for example with "please log in", and then the ones behind it never see it. In an interview, say "Chain of Responsibility", and explain that each layer may stop the request.</p>`]],
myth:[
["The rules belong in the command, because it does the work", `A command may do the work itself, as <code>Brighter</code> does. But a rule that must hold for everybody belongs to the receiver. If only the command <code>PayOut</code> checks whether there is enough money, and not the account itself, then everybody who works with the account in another way gets around the check.`],
["In a chain, each handler checks for itself, so the order doesn't matter", `The first one that says yes wins. If the manager, who may approve up to 1,000, stands before the clerk, who may approve up to 100, the clerk never gets anything to do. So put the special and the small ones first, and the general one last.`],
["A command in a queue is run exactly once", `If the computer that works on it breaks down before it can say "done", many queues give the command to another one. So it can run twice. Give it a number, and save this number in the same step as the result. The second run finds the number and stops, so nobody pays twice.`],
["Undo and redo always need two stacks", `One list and a number work too. The number says how many commands of the list count right now. Undo makes it smaller, redo makes it bigger, and a new command first cuts off everything behind it. It is the same idea in another form, so choose the one that you can explain.`]]});
// ==== lld.template ====
MORE({id:"lld.template",
wk:{t:"A trainer for sums and one for words: why does the dog never come back?",
h:`<p>Noor writes a small trainer for her brother. It gives him sums: small calculations such as 7 x 8. A week later, he wants the same for Spanish words, so she makes a second one. Then she has an idea: after a wrong answer, the card goes to the end of the line and comes back later, until all the cards are right. In the end, the program says how many tries he needed. How do you build the two trainers without writing everything twice?</p>`,
steps:[
["1. The obvious way: copy it and change two lines", `<pre><code class="py">from collections import deque

def train_sums(cards, answers):
    queue, tries = deque(cards), 0
    while queue:
        a, b = queue.popleft()
        tries += 1
        if next(answers) != str(a * b):
            queue.append((a, b))      # wrong: ask it again later
    return tries

def train_words(cards, answers):      # copied before the idea
    tries = 0
    for word, right in cards:
        tries += 1
        if next(answers).lower() != right:
            print("wrong")
    return tries

sums = train_sums([(7, 8)], iter(["54", "56"]))
words = train_words([("dog", "perro")], iter(["pero"]))
sums, words  # -&gt; (2, 1)</code></pre>
<p>(<code>answers</code> stands for what he types.) 7 x 8 was wrong, so it came back: two tries. The dog was wrong too, but it never came back. Noor made the copy first and had the idea with the queue later. Then she put it into only one of the two programs.</p>`],
["2. What is the same, and what is different?", `<table><tr><th>step</th><th>sums</th><th>words</th></tr>
<tr><td>take a card</td><td>same</td><td>same</td></tr>
<tr><td>ask</td><td>7 x 8 = ?</td><td>dog in Spanish?</td></tr>
<tr><td>is it right?</td><td>compare the number</td><td>a capital letter is fine too</td></tr>
<tr><td>wrong: to the end</td><td>same</td><td>same</td></tr>
<tr><td>say goodbye</td><td>plain</td><td>in Spanish</td></tr></table>
<p>There are three kinds of steps. Some are the same for all, so write them once, in a base class. Some are different, and no trainer works without them. These are gaps that every child <b>must</b> fill: the <b>abstract steps</b>. For the goodbye there is a plain version that is good enough for all, and a child <b>may</b> bring its own. That is a <b>hook</b>.</p>`],
["3. The code", `<pre><code class="py">from abc import ABC, abstractmethod
from collections import deque

class Trainer(ABC):
    def train(self, cards, answers):  # the template method
        queue, tries = deque(cards), 0
        while queue:
            card = queue.popleft()
            print(self.question(card))
            tries += 1
            if not self.is_right(card, next(answers)):
                queue.append(card)
        return self.goodbye(tries)
    @abstractmethod
    def question(self, card): ...
    @abstractmethod
    def is_right(self, card, answer): ...
    def goodbye(self, tries):         # the hook
        return f"done after {tries} tries"

class Sums(Trainer):
    def question(self, card):
        return f"{card[0]} x {card[1]} = ?"
    def is_right(self, card, answer):
        return answer == str(card[0] * card[1])

class Words(Trainer):
    def question(self, card):
        return f"{card[0]} in Spanish?"
    def is_right(self, card, answer):
        return answer.strip().lower() == card[1]
    def goodbye(self, tries):
        return f"¡Muy bien! {tries} tries"

cards = [(3, 4), (7, 8), (6, 9)]
typed = iter(["12", "54", "54", "56"])
Sums().train(cards, typed)  # -&gt; 'done after 4 tries'</code></pre>
<p>The order is in <code>train</code>, once. The children only know their own cards.</p>`],
["4. Trace the sums", `<p>He types 12, 54, 54 and 56:</p>
<table class="trace"><tr><th>asked</th><th>typed</th><th>right?</th><th>still waiting</th></tr>
<tr><td>3 x 4</td><td>12</td><td>yes</td><td>7 x 8, 6 x 9</td></tr>
<tr><td>7 x 8</td><td>54</td><td>no</td><td>6 x 9, 7 x 8</td></tr>
<tr><td>6 x 9</td><td>54</td><td>yes</td><td>7 x 8</td></tr>
<tr><td>7 x 8</td><td>56</td><td>yes</td><td>-</td></tr></table>
<p>Four tries for three cards: one for each, and one more because 7 x 8 was wrong and went to the end of the line. This rule belongs to <code>Trainer</code>, so the words have it too. Now the dog comes back.</p>`],
["5. Whose code is running?", `<p><code>train</code> calls three methods. The table shows in which class Python finds them:</p>
<table class="trace"><tr><th>train() calls</th><th>for Sums</th><th>for Words</th></tr>
<tr><td>question</td><td>Sums</td><td>Words</td></tr>
<tr><td>is_right</td><td>Sums</td><td>Words</td></tr>
<tr><td>goodbye</td><td>Trainer</td><td>Words</td></tr></table>
<p><code>train</code> is in the base class. But <code>self</code> is the object that you made, a <code>Sums</code> or a <code>Words</code>. For each call, Python looks into the class of this object first, and then into the base class. <code>Sums</code> has no <code>goodbye</code>, so it gets the plain one.</p>
<p>The child never decides when it is asked. It only has its answers ready, and is called when it is needed. That is the <b>Hollywood principle</b>: don't call us, we'll call you.</p>`],
["6. A new wish: give a hint", `<p>After a wrong answer, a hint would help: "It begins with p." For 7 x 8, nobody has a good idea. How do you add this step?</p>
<p>As an <b>abstract step</b>, it would break every trainer that exists. Python would refuse to make a <code>Sums</code> object until <code>Sums</code> has a <code>hint</code> as well.</p>
<p>As a <b>hook</b>, it breaks nothing. In <code>train</code>, after a wrong answer, you add <code>print(self.hint(card))</code>. In <code>Trainer</code>, the default says "Not yet. This card will come back." Only <code>Words</code> brings its own: <code>return "It begins with " + card[1][0]</code>.</p>
<p>So if others already use your base class, add new steps as hooks.</p>`],
["7. What it costs, and what to test", `<p>If you read only <code>Words</code>, you see three small methods and don't know when they run. You have to read the base class too. And the pattern works best when only one thing varies. If you want sums and words, each typed or with four answers to choose from, that is four classes. Then hand in the parts as objects: Strategy.</p>
<p>Test the base class once, with a very simple child: no cards at all, and a card that is wrong twice. Test the steps of each child alone: <code>Words().is_right(("cat", "gato"), " Gato")</code> must be true.</p>
<p>And what about somebody who never finds out what 7 x 8 is? <code>train</code> would go on for ever. Put a limit there, and every trainer has it at once.</p>`]]},
faq:[
["Do I have to call <code>super()</code> when I fill in a hook?", `<p>If the default does nothing: no. But look at the classes in between. Say a class <code>DatabaseTest</code> opens a database in <code>setUp</code>, and your test inherits from it. If you write your own <code>setUp</code>, it replaces that one, and the database stays closed. So call <code>super().setUp()</code> first. A good base class avoids this trap: it does the fixed work in the template method and leaves the hook empty.</p>`],
["Isn't this just an abstract class?", `<p>An abstract class is the tool, and this pattern is one way to use it. What makes it a template method is the <b>finished</b> method that calls the unfinished ones. If a class has only abstract methods, it is an interface. It says what each child must be able to do, but not in which order things happen.</p>`],
["Is <code>sorted(words, key=len)</code> a template method?", `<p>The idea is the same. The way to sort is fixed, one step is yours, and <code>sorted</code> calls it when it needs it. But you hand in a function and don't inherit from anything, so by its form it is Strategy. For one or two gaps, that is usually shorter in Python. A base class is worth it when there are several gaps that belong together.</p>`],
["How do I test a base class if I can't create an object of it?", `<p>Write a tiny child inside the test, with the simplest steps that work: <code>question</code> returns "?", and <code>is_right</code> compares with "yes". Then test what belongs to the base class: the order, the empty list, the card that comes back. The real children don't have to repeat these tests. They only test their own steps.</p>`],
["My new variant needs the steps in another order. What now?", `<p>Then it isn't the same algorithm. Don't press it into the base class with a switch such as <code>if self.footer_first</code>. After three such switches, nobody can read the order any more. If only one step is extra, add a hook in that place. If the order itself is different, write a second sequence, and move the steps that both of them use into small functions.</p>`]],
myth:[
["The more hooks a base class has, the better", `Each hook is a promise: when it is called, and what is ready by then. As soon as somebody relies on it, you can't move it any more. So add a hook when a real child needs it, not because one might need it some day.`],
["A repair in the base class is good for all the children", `It reaches all of them, and so does a mistake. If you call <code>before_save</code> earlier than before, every child still runs, but one of them now changes rows that nobody has checked. So when you change the parent, run the tests of all the children.`],
["<code>@abstractmethod</code> makes sure that the step is right", `It only makes sure that the child has something with this name. A step with the wrong arguments, or one that returns None, is accepted. You find it when you run each child through the whole template once, in a test.`],
["Two classes with the same steps should get a common base class", `Only if they have the same reason to change. An invoice and a party invitation both have a header, some lines and a footer. But a new tax rule changes only one of them. If they hang on one parent, a change for one can break the other.`]]});
// ==== lld.composite ====
MORE({id:"lld.composite",
wk:{t:"A school project is 75% done. Why does the rest take all weekend?",
h:`<p>For school, you build a model of a volcano and make a poster. Your plan has groups inside groups:</p>
<pre><code>volcano
  poster
    photos   1 hour   done
    text     1 hour   done
  model
    clay     1 hour   done
    mountain
      build  7 hours
      paint  2 hours</code></pre>
<p>On Friday you have worked for 3 hours, and your app says: 75% done. If 3 hours are 75%, only one hour is left, you think. On Sunday evening you are still building. What did the app get wrong? And how can it tell you what to do next?</p>`,
steps:[
["1. The obvious way: a loop for each level", `<pre><code class="py">plan = [
    [("photos", 1, True), ("text", 1, True)],
    [("clay", 1, True), [("build", 7, False), ("paint", 2, False)]],
]

def hours_left(plan):
    left = 0
    for group in plan:
        for part in group:
            if isinstance(part, list):    # a group in a group
                for name, hours, done in part:
                    left += 0 if done else hours
            else:
                name, hours, done = part
                left += 0 if done else hours
    return left

hours_left(plan)  # -&gt; 9</code></pre>
<p>9 hours are left, and that is right. But this function is made for a plan of exactly this depth. Split "build" into "frame" and "plaster", and it crashes until you write one more loop. And the next question, "What can I do now?", needs all these loops again.</p>`],
["2. The same question for everybody", `<p>There are only two kinds of things in the plan. A <b>task</b> knows the answer itself. It is a leaf. A <b>group</b> only knows its parts. It is a composite.</p>
<p>So give both of them the same method. A task answers. A group asks each of its parts and puts the answers together. Is a part a task, or is it another group? That doesn't matter, because both can answer.</p>
<p>The question runs down to the tasks by itself, and the answers come back up. So you don't need a loop for each level.</p>`],
["3. First try: everybody answers in percent", `<pre><code class="py">class Task:
    def __init__(self, name, hours, done=False):
        self.name, self.hours, self.done = name, hours, done
    def percent(self):
        return 100 if self.done else 0

class Group:
    def __init__(self, name, *parts):
        self.name, self.parts = name, parts
    def percent(self):
        answers = [p.percent() for p in self.parts]
        return sum(answers) / len(answers)

volcano = Group("volcano",
    Group("poster", Task("photos", 1, True), Task("text", 1, True)),
    Group("model", Task("clay", 1, True),
        Group("mountain", Task("build", 7), Task("paint", 2))))
volcano.percent()  # -&gt; 75.0</code></pre>
<p>There is one loop for all levels, and nobody has to check a type. It works at every depth. But 75% is exactly what the app said on Friday, and it can't be right: 3 hours are done, and 9 are left.</p>`],
["4. Follow the answers on their way up", `<p>Each row is one answer. A group comes after its parts, because it has to wait for them. The last column shows what the percentage hides.</p>
<table class="trace"><tr><th>who answers</th><th>percent</th><th>hours done</th></tr>
<tr><td>photos</td><td>100</td><td>1 of 1</td></tr>
<tr><td>text</td><td>100</td><td>1 of 1</td></tr>
<tr><td>poster</td><td>100</td><td>2 of 2</td></tr>
<tr><td>clay</td><td>100</td><td>1 of 1</td></tr>
<tr><td>build</td><td>0</td><td>0 of 7</td></tr>
<tr><td>paint</td><td>0</td><td>0 of 2</td></tr>
<tr><td>mountain</td><td>0</td><td>0 of 9</td></tr>
<tr><td>model</td><td>50</td><td>1 of 10</td></tr>
<tr><td>volcano</td><td>75</td><td>3 of 12</td></tr></table>
<p>Look at the model. The clay is one hour of work, and the mountain is nine. But in the average, both count the same: (100 + 0) / 2 = 50. A percentage doesn't say how big a thing is, so the group above can't know it either.</p>
<p>The hours are honest: 3 of 12, and that is 25%. So think about what a part tells the group above it. It must be something that you can <b>add</b>. Only the app divides, once, at the very end.</p>`],
["5. Answers that add up", `<pre><code class="py">class Task:
    def __init__(self, name, hours, done=False):
        self.name, self.hours, self.done = name, hours, done
    def progress(self):
        return (self.hours if self.done else 0), self.hours
    def open_tasks(self):
        if not self.done:
            yield self.name

class Group:
    def __init__(self, name, *parts):
        self.name, self.parts = name, parts
    def progress(self):
        answers = [p.progress() for p in self.parts]
        return (sum(done for done, _ in answers),
                sum(hours for _, hours in answers))
    def open_tasks(self):
        for p in self.parts:
            yield from p.open_tasks()

volcano = Group("volcano",
    Group("poster", Task("photos", 1, True), Task("text", 1, True)),
    Group("model", Task("clay", 1, True),
        Group("mountain", Task("build", 7), Task("paint", 2))))
volcano.progress(), next(volcano.open_tasks())  # -&gt; ((3, 12), 'build')</code></pre>
<p>Now the app can show "3 of 12 hours" on Friday. And it can say what comes next: build.</p>`],
["6. How it finds the next task", `<p><code>open_tasks()</code> gives you an <b>iterator</b> over the tree. It is a generator, so it goes on only when somebody asks for one more name. <code>next(…)</code> asks for just one:</p>
<table class="trace"><tr><th>it looks at</th><th>done?</th><th>it hands out</th></tr>
<tr><td>photos</td><td>yes</td><td>-</td></tr>
<tr><td>text</td><td>yes</td><td>-</td></tr>
<tr><td>clay</td><td>yes</td><td>-</td></tr>
<tr><td>build</td><td>no</td><td>build</td></tr></table>
<p>Then it stops. Nobody has looked at "paint". In a plan with a thousand tasks, that can save a lot of work. And if you want them all, write <code>for name in volcano.open_tasks()</code>. The caller sees a plain row of names, and doesn't have to know about groups.</p>`],
["7. What it costs, and what to test", `<p><code>progress()</code> asks every task and every group once: O(n). <code>next(…)</code> can stop much earlier. While it walks, it only remembers the way from the top to the place where it is.</p>
<p>What to test:</p>
<ul><li>A single task without any group. It must answer just like a whole plan.</li>
<li>An empty group. <code>progress()</code> gives (0, 0), and then the app must not divide. Decide what it shows.</li>
<li>A plan where everything is done. <code>next(…)</code> finds nothing and raises StopIteration. With <code>next(…, None)</code>, you get None instead.</li>
<li>The mistake from Friday: one small task that is done, next to a big one that isn't.</li></ul>`]]},
faq:[
["What if the same thing is in two groups?", `<p>Then it isn't a tree any more, and a sum counts it twice. Sometimes that is right: a song that is in two playlists plays twice if you listen to both. Sometimes it is wrong: a file that you can reach in two ways fills its space on the disk only once. In that case, keep a set of what you have counted, and skip it the second time. And one <code>parent</code> field isn't enough any more.</p>`],
["Is every tree a Composite?", `<p>No. A binary search tree is a data structure. All its nodes are of the same kind, and they are there to find a value fast. Composite is about things that <i>contain</i> other things: folders, menus, groups of tasks. Each part makes sense by itself, and you can ask it by itself. Ask one group in a project plan, and it answers just like the whole plan.</p>`],
["What should an empty group answer?", `<p>The value that changes nothing when the group above puts the answers together. For a sum, that is 0. "Are all of them done?" is true for an empty group, and "Is any of them late?" is false. Python's <code>sum</code>, <code>all</code> and <code>any</code> work like this already. But an empty group has no largest thing, so <code>max</code> raises an error. Give it a <code>default</code>, and decide what the group above does with it.</p>`],
["May I change the tree while I walk through it?", `<p>Better not. The generator is still in the middle of the children when you change them. If you take one out of a list, the next one can be skipped, and nobody tells you. With a dict, you get an error: "dictionary changed size during iteration". So note what you want to change, finish the walk, and change it then. Or walk through a copy: <code>for node in list(root)</code>.</p>`],
["A decorator also holds an object with the same methods. What is the difference?", `<p>A decorator holds <b>one</b> object, does a little extra, and passes the call on. A composite holds <b>many</b>, asks them all, and puts the answers together. If you draw them, decorators are a chain, and a composite is a tree. They fit together well. From outside, both look like a simple part, so you can put a decorator around a whole folder.</p>`]],
myth:[
["With Composite, <code>isinstance</code> is forbidden", `A program that draws the tree may ask if something is a folder, because only a folder gets an arrow to open it. It gets bad when every <i>calculation</i> asks for the type again. If you write the same check for the third time, make it a method that both of them have.`],
["Every tree needs a class for leaves and a class for groups", `For one question about simple data, such as the sum of a nested list, one short function that calls itself is enough. The classes are worth it when there are several questions, several kinds of parts, or parts with rules of their own.`],
["The root is something special", `It is just the part that nobody has put into another one yet. You can ask every part like the whole: the size of one subfolder, the price of one box. And tomorrow the root can go into a bigger box, without any change in the code.`],
["<code>size()</code> is only one call, so asking every folder for it is cheap", `Each of these calls walks through everything below. A file with ten folders above it is then counted ten times. Work out all the sums in one walk, from the bottom to the top, and keep them.`]]});
// ==== lld.splitwise ====
MORE({id:"lld.splitwise",
wk:{t:"Seven debts among five friends: 100 goes round, 35 is enough",
h:`<p>Five friends keep slips of paper in a jar. Each slip says who owes money to whom, and how much:</p>
<table><tr><th>Who owes</th><th>To whom</th><th>How much</th></tr>
<tr><td>Eva</td><td>Gil</td><td>10</td></tr>
<tr><td>Gil</td><td>Ivo</td><td>10</td></tr>
<tr><td>Ivo</td><td>Eva</td><td>10</td></tr>
<tr><td>Kim</td><td>Gil</td><td>10</td></tr>
<tr><td>Lea</td><td>Gil</td><td>25</td></tr>
<tr><td>Gil</td><td>Eva</td><td>20</td></tr>
<tr><td>Ivo</td><td>Lea</td><td>15</td></tr></table>
<p>Today they want to settle everything, with few payments. Who pays whom?</p>`,
steps:[
["1. The obvious way: pay back slip by slip", `<p>Seven slips, seven payments, and 100 changes hands. That is correct. But look at the first three slips. Eva gives 10 to Gil, Gil gives 10 to Ivo, and Ivo gives 10 to Eva. Three payments, and everybody has as much as before.</p>
<p>A program that stores "who owes whom" has the same trouble. It can end up with a number for every pair: 10 for five people, 190 for twenty. And no single pair shows that the money only goes round in a circle.</p>`],
["2. What to carry along: one number per person", `<p>What does Eva care about? Not who gives her the money, only that she gets as much as she should. So forget the pairs. Everybody has <b>one number</b>, and it starts at 0. For each slip, the one who owes goes down by the amount, and the one who gets the money goes up by it.</p>
<p>One goes down and one goes up, by the same amount. So all the numbers together make 0 after every slip. That is a test you get for free: if the sum isn't 0, the program has a mistake.</p>`],
["3. Trace it", `<p>The arrow shows which way the money has to go.</p>
<table class="trace"><tr><th>slip</th><th>Eva</th><th>Gil</th><th>Ivo</th><th>Kim</th><th>Lea</th></tr>
<tr><td>Eva → Gil 10</td><td>−10</td><td>+10</td><td>0</td><td>0</td><td>0</td></tr>
<tr><td>Gil → Ivo 10</td><td>−10</td><td>0</td><td>+10</td><td>0</td><td>0</td></tr>
<tr><td>Ivo → Eva 10</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td></tr>
<tr><td>Kim → Gil 10</td><td>0</td><td>+10</td><td>0</td><td>−10</td><td>0</td></tr>
<tr><td>Lea → Gil 25</td><td>0</td><td>+35</td><td>0</td><td>−10</td><td>−25</td></tr>
<tr><td>Gil → Eva 20</td><td>+20</td><td>+15</td><td>0</td><td>−10</td><td>−25</td></tr>
<tr><td>Ivo → Lea 15</td><td>+20</td><td>+15</td><td>−15</td><td>−10</td><td>−10</td></tr></table>
<p>After the third slip everybody is at 0: the circle has disappeared by itself. At the end Eva should get 20 and Gil 15. So only 35 has to change hands, not 100.</p>`],
["4. From numbers to payments", `<p>Now the rule from the lesson: whoever is lowest pays whoever is highest. The amount is the smaller of the two numbers, without the signs. So nobody goes past 0.</p>
<table class="trace"><tr><th>paid</th><th>Eva</th><th>Gil</th><th>Ivo</th><th>Kim</th><th>Lea</th></tr>
<tr><td>Ivo → Eva 15</td><td>+5</td><td>+15</td><td>0</td><td>−10</td><td>−10</td></tr>
<tr><td>Kim → Gil 10</td><td>+5</td><td>+5</td><td>0</td><td>0</td><td>−10</td></tr>
<tr><td>Lea → Eva 5</td><td>0</td><td>+5</td><td>0</td><td>0</td><td>−5</td></tr>
<tr><td>Lea → Gil 5</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td></tr></table>
<p>Each payment brings at least one person to 0, and the last one always brings two. That is why four payments are enough for five people, whatever is in the jar.</p>`],
["5. The code", `<pre><code class="py">def net(slips):
    bal = {}
    for debtor, creditor, amount in slips:
        bal[debtor] = bal.get(debtor, 0) - amount
        bal[creditor] = bal.get(creditor, 0) + amount
    return bal

def settle(bal):
    bal, payments = dict(bal), []
    while any(bal.values()):
        low = min(bal, key=bal.get)
        high = max(bal, key=bal.get)
        amount = min(-bal[low], bal[high])
        bal[low] += amount
        bal[high] -= amount
        payments.append((low, high, amount))
    return payments

jar = [("Eva", "Gil", 10), ("Gil", "Ivo", 10), ("Ivo", "Eva", 10),
       ("Kim", "Gil", 10), ("Lea", "Gil", 25), ("Gil", "Eva", 20),
       ("Ivo", "Lea", 15)]
paid = settle(net(jar))
len(paid), sum(amount for _, _, amount in paid)  # -&gt; (4, 35)</code></pre>
<p>Where do the bills come in? A bill is a few slips at once. Eva pays 30 for herself, Kim and Lea: Kim owes Eva 10, and Lea owes Eva 10. So each split type (equal, exact, percent) only has to make the slips. When a new type comes, neither of the two functions changes.</p>`],
["6. Are three payments enough?", `<p>Yes. Look at the last row of the first table: Gil has +15 and Ivo has −15. One payment finishes both. Then Kim and Lea pay Eva 10 each. Our rule missed that, because it looks for the biggest numbers, not for numbers that fit together.</p>
<p>Behind this is a general rule. Divide the people into as many groups as you can, so that each group adds up to 0. Then every group needs one payment less than it has people. Here the groups are Gil and Ivo (1 payment), and Eva, Kim and Lea (2 payments). More groups, fewer payments.</p>
<p>But nobody knows a way to find the most groups that is fast for every jar. You would have to try out combinations, and soon there are far too many. The lesson calls such a problem "NP-hard". So take the quick rule, and accept that it sometimes makes a payment too many.</p>`],
["7. Cost, and the cases to test", `<p>Each slip changes two numbers, so n slips cost O(n). To settle p people, there are at most p − 1 rounds, and each looks at all the numbers: O(p²). For a group of friends that is nothing. For thousands of people, use the two heaps from the lesson.</p>
<p>Test an empty jar and a circle: both need no payment. Test two slips in opposite directions between the same two people: only the difference is paid.</p>
<p>And see what floats do. Eva owes Gil 0.1, Eva owes Ivo 0.2, Gil owes Eva 0.3. All debts are paid, but Eva stays a tiny bit below 0, far less than a cent. <code>any</code> sees that this isn't 0. But nobody is above 0 any more, so each new payment is 0, and the loop never ends. With 10, 20 and 30 whole cents, one payment settles everything.</p>`]]},
faq:[
["How do I record that somebody has paid back the money?", `<p>As one more entry. Kim gives Eva 10: Kim's number goes up by 10, and Eva's goes down by 10. It is as if Kim had paid a bill of 10 that only Eva used. So the balances need no new rule. Still, mark the entry as a payment. Then the app can show it differently, and it doesn't count as money that the group has spent.</p>`],
["How do I correct a bill from last week?", `<p>Keep the shares of each bill, not only its total. To take a bill back, add the same amounts with the opposite sign. Then enter the right bill. With whole cents, every number is then exactly what it would be without the wrong bill. With floats a tiny rest can stay, and the app tells somebody that they still owe 0.00.</p>`],
["How do I split by percent without losing a cent?", `<p>Round every share down, count the cents that are missing, and hand them out one by one. Begin with the person who lost most by the rounding. Take 10.01 at 50, 25 and 25 percent. Rounded down, that is 5.00, 2.50 and 2.50, so one cent is missing. The first person lost half a cent, the others a quarter. So the first one pays 5.01.</p>`],
["I'm in two groups with the same friend. One balance or two?", `<p>Two: one number for each person <b>in each group</b>. If you mix them, settling up after the holiday suddenly involves people from your flat. For an overview, the app can add up your numbers from all the groups. Adding them later is easy. Taking a mixed number apart again isn't.</p>`],
["Should I store the balances, or work them out from the bills?", `<p>The list of bills is the truth, and the balances follow from it. With a few hundred bills you can add them up each time, and nothing can get out of step. If that becomes too slow, store the balances too, but change them in the same database transaction as the bill: both are saved, or neither. Otherwise a crash in between can leave a bill that the balances know nothing about.</p>`]],
myth:[
["I only ever pay people I shared a bill with", `Not when the debts are simplified. Your number says how much you pay, not to whom. So you may send money to somebody you never had a bill with. When everything is settled, each of you has exactly as much money as without it. Some people still don't like it, so let each group switch it off.`],
["The one who pays is always one of those who share the bill", `You can buy tickets for two friends and stay at home yourself. Then you get the whole amount back, because you have no share in it. So an expense needs two separate fields: who paid, and who takes part.`],
["With <code>Decimal</code> there is no leftover cent", `<code>Decimal</code> holds 0.10 exactly. But 10.00 divided by 3 is 3.333…, without an end, and nobody can pay a third of a cent. You still have to round to whole cents, and to decide who pays the cent that is left over.`],
["Somebody who is at 0 can be deleted", `Their own number is 0, but the numbers of the others come from the same bills. Delete those bills too, and the others get wrong balances. Mark the person as inactive, and keep the bills.`]]});
// ==== lld.movie ====
MORE({id:"lld.movie",
wk:{t:"Two servers and one seat that both want: the row count decides",
h:`<p>A cinema sells tickets through two web servers. Both use the same database. In the same second, Mia asks the first server for seats F7 and F8, and Leo asks the second one for F8 and F9. Each of them wants both seats or none. A hold lasts 5 minutes. At minute 6, nobody has paid yet, and Zoe asks for F8 and F9 too.</p>
<p>Who gets what?</p>`,
steps:[
["1. The obvious way: look first, then write", `<p>Each server reads the two seats. If they are free, it writes a name on them. For one customer after the other, that works. But two servers don't wait for each other. In the table, a dash means that the seat is free:</p>
<table class="trace"><tr><th>who</th><th>does</th><th>F7</th><th>F8</th><th>F9</th></tr>
<tr><td>Mia</td><td>looks: free</td><td>-</td><td>-</td><td>-</td></tr>
<tr><td>Leo</td><td>looks: free</td><td>-</td><td>-</td><td>-</td></tr>
<tr><td>Mia</td><td>writes</td><td>Mia</td><td>Mia</td><td>-</td></tr>
<tr><td>Leo</td><td>writes</td><td>Mia</td><td>Leo</td><td>Leo</td></tr></table>
<p>Both looked before anybody wrote. So Mia's phone says "yours" for F8, and Leo's phone says the same. In the database there is only Leo, because whoever writes last wins.</p>
<p>A <code>Lock</code> in the program doesn't help here. Each server has its own, and knows nothing about the other one.</p>`],
["2. Put the question into the change", `<p>Don't ask first and write later. Send one statement that does both:</p>
<pre><code>UPDATE show_seat
SET status = 'held',
    holder = 'Leo', until = 5
WHERE seat IN ('F8', 'F9')
  AND status != 'booked'
  AND until &lt;= 0</code></pre>
<p>It says: of these two seats, change each one that is free <b>now</b>. Free means: not booked, and no hold is still running. The 0 in the last line is the time now: minute 0. If nobody has ever held a seat, its <code>until</code> is 0.</p>
<p>The database lets only one statement at a time change a row. If Mia's statement comes first, Leo's has to wait. When its turn comes, F8 isn't free any more.</p>`],
["3. What to carry along: how many rows have changed", `<p>After an update, the database tells you how many rows it has changed. This number is the answer. Two of two: both seats are yours. One of two: somebody has the other seat. Then take your change back with <code>rollback</code>, so the free seat stays free for others.</p>
<p>So the program never asks "is it free?". It tries, and then it counts.</p>`],
["4. Trace it", `<p>The first column is the minute. "Mia 5" means: held for Mia until minute 5. "Zoe ✓" means: sold to Zoe.</p>
<table class="trace"><tr><th>at</th><th>what</th><th>rows</th><th>F7</th><th>F8</th><th>F9</th></tr>
<tr><td>0</td><td>Mia holds F7 F8</td><td>2</td><td>Mia 5</td><td>Mia 5</td><td>-</td></tr>
<tr><td>0</td><td>Leo holds F8 F9</td><td>1</td><td>Mia 5</td><td>Mia 5</td><td>-</td></tr>
<tr><td>6</td><td>Zoe holds F8 F9</td><td>2</td><td>Mia 5</td><td>Zoe 11</td><td>Zoe 11</td></tr>
<tr><td>7</td><td>Mia pays F7 F8</td><td>0</td><td>Mia 5</td><td>Zoe 11</td><td>Zoe 11</td></tr>
<tr><td>8</td><td>Zoe pays F8 F9</td><td>2</td><td>Mia 5</td><td>Zoe ✓</td><td>Zoe ✓</td></tr></table>
<p>Leo's update changed one row, F9, and one isn't two. So it was taken back, and he holds nothing. At minute 6, Mia's name is still on F8, but her time is over. That is enough: Zoe's update writes over it. Nobody had to clean up first.</p>`],
["5. The code", `<pre><code class="py">import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE show_seat (seat, status, holder, until)")
for s in ("F7", "F8", "F9"):
    db.execute("INSERT INTO show_seat VALUES (?, 'free', '', 0)", [s])
db.commit()

def change(sql, values, seats):
    if db.execute(sql, values).rowcount == len(seats):
        db.commit()
        return True
    db.rollback()               # not all of them: take it back
    return False

def hold(who, seats, now):
    marks = ", ".join("?" * len(seats))      # "?, ?" for two seats
    return change(f"""UPDATE show_seat
        SET status = 'held', holder = ?, until = ?
        WHERE seat IN ({marks})
        AND status != 'booked' AND until &lt;= ?""",
        [who, now + 5, *seats, now], seats)

def pay(who, seats, now):
    marks = ", ".join("?" * len(seats))
    return change(f"""UPDATE show_seat SET status = 'booked'
        WHERE seat IN ({marks})
        AND status = 'held' AND holder = ? AND until &gt; ?""",
        [*seats, who, now], seats)

got = [hold("Mia", ["F7", "F8"], 0), hold("Leo", ["F8", "F9"], 0),
       hold("Zoe", ["F8", "F9"], 6), pay("Mia", ["F7", "F8"], 7),
       pay("Zoe", ["F8", "F9"], 8)]
got  # -&gt; [True, False, True, False, True]</code></pre>
<p><code>pay</code> uses the same trick. It books only seats that are held, by this person, with time left. Mia's try at minute 7 changes no row. So the seats aren't hers any more, and her card must not be charged.</p>`],
["6. Cost, and the cases to test", `<p>A hold is one statement, and it touches only the rows of the chosen seats. Nothing runs in the background. A real table has a column for the show as well, and the key is show and seat together. Then F8 at 6 o'clock and F8 at 9 o'clock are two rows.</p>
<p>Test the edge: at minute 5 exactly, is Mia's hold over? Here it is. <code>hold</code> asks for <code>until &lt;= now</code>, and <code>pay</code> for <code>until &gt; now</code>. In each minute, only one of the two can be true. With <code>&gt;=</code> in <code>pay</code>, both would be true at minute 5, and nobody could say whose seat it is.</p>
<p>And test with two real connections that ask at the same moment, some hundred times. If the program looks first and writes later, F8 is given away twice in some of the runs. With one update, that never happens.</p>`]]},
faq:[
["Why not keep a database lock on the seat while the customer pays?", `<p>A lock is made for milliseconds, and a customer needs minutes. The lock belongs to an open transaction. So every customer would keep a connection busy, and everybody who wants that row would have to wait. A hold is only data: a name and a time in the row. You need the lock just for the short moment when this data is written.</p>`],
["Which clock decides whether a hold has run out?", `<p>One clock for everybody, best the one of the database, with <code>now()</code> inside the statement. The clocks of two servers never agree exactly. If one is ten seconds fast, it gives away seats that are still held. The countdown on the customer's phone is only there to inform them. Let it end a little earlier than the real hold.</p>`],
["What comes first: taking the money or booking the seats?", `<p>First check the hold. If little time is left, make it longer, so that it doesn't run out during the payment. Then take the money, and then book, again only if the hold is still theirs. If that last step fails, give the money back. With cards there is often a better way: the bank first only reserves the amount (authorise), you book the seats, and then you collect the money (capture).</p>`],
["Does a booking already exist before somebody has paid?", `<p>In a good design, yes. Create the <code>Booking</code> together with the hold, with the status "waiting for payment". Then the payment has a booking number to refer to. If the customer presses Pay twice, both requests carry the same number. So the program can see that they belong together, and takes the money only once. If the hold runs out, the status becomes "expired".</p>`],
["Do I need a row for every seat of every show?", `<p>No, but it is the simple way. Ten screens with 200 seats and 5 shows a day are 10,000 rows a day, and a database takes that easily. Or you write a row only when somebody takes a seat. Then "no row" means free, and a unique key on show and seat makes sure that only one insert can win. A hold that has run out is written over.</p>`]],
myth:[
["If the seat map shows a seat as free, I can have it", `The map is a picture from a moment ago. Since then, somebody else may have pressed the same seat. Only the answer to your hold counts. So "sorry, just taken" is a normal case for the page, not an error: it says so and draws the map again.`],
["With a unique key on the sold tickets, I don't need holds", `The key allows only one ticket for each show and seat. So no seat is sold twice, and you should have it. But it says no at the very end, when somebody has already typed in their card number. The hold says no at the beginning. The key is the last guard behind it.`],
["With only one machine, a lock in the program is enough", `Only if there is a single process on it. Web servers often start several, to use all the cores of the machine. Each process has its own memory, so it has its own lock too. What they share is the database, and that is where the check belongs.`],
["Booked is the last status of a seat", `People cancel, and sometimes a whole show doesn't take place. Then the seat becomes free again. The booking itself stays, with the status "cancelled", because the refund belongs to it. So keep the two apart: a seat that is free or not, and a booking that has a history.`]]});
// ==== lld.hotel ====
MORE({id:"lld.hotel",
wk:{t:"Two rooms, four guests: why you get your room number so late",
h:`<p>A guest house has two double rooms, 101 and 102. Four guests ask for a room, in this order:</p>
<table><tr><th>Guest</th><th>Arrives</th><th>Leaves</th><th>Nights</th></tr>
<tr><td>Ida</td><td>Mon</td><td>Wed</td><td>Mon, Tue</td></tr>
<tr><td>Ben</td><td>Thu</td><td>Sat</td><td>Thu, Fri</td></tr>
<tr><td>Ola</td><td>Tue</td><td>Thu</td><td>Tue, Wed</td></tr>
<tr><td>Sam</td><td>Wed</td><td>Fri</td><td>Wed, Thu</td></tr></table>
<p>Is there a room for all four?</p>`,
steps:[
["1. The obvious way: give everybody a room at once", `<p>Each guest gets the first room that is free on all of their nights, and the number goes into the booking. Ida gets 101. Ben comes after she has left, so he gets 101 too. Ola needs Tuesday, when 101 is taken, so she gets 102:</p>
<table class="trace"><tr><th>room</th><th>Mon</th><th>Tue</th><th>Wed</th><th>Thu</th><th>Fri</th></tr>
<tr><td>101</td><td>Ida</td><td>Ida</td><td>-</td><td>Ben</td><td>Ben</td></tr>
<tr><td>102</td><td>-</td><td>Ola</td><td>Ola</td><td>-</td><td>-</td></tr></table>
<p>Now Sam asks for Wednesday and Thursday. On Wednesday 101 is free, and on Thursday 102. No room is free on both nights, so Sam is sent away. And yet, on each of these two nights, one room stays empty.</p>`],
["2. What to carry along: one number for each night", `<p>Sam doesn't want 101 or 102. Sam wants <b>a</b> double room for two nights. So don't promise a number. Promise a room, and decide later which one.</p>
<p>Then you only have to remember how many rooms are taken on each night. For every guest you ask one question: is that number still below 2, on <b>each</b> of their nights? If yes, add 1 to each. If no, change nothing.</p>`],
["3. Trace it", `<p>The numbers after each guest:</p>
<table class="trace"><tr><th>guest</th><th>Mon</th><th>Tue</th><th>Wed</th><th>Thu</th><th>Fri</th></tr>
<tr><td>Ida</td><td>1</td><td>1</td><td>0</td><td>0</td><td>0</td></tr>
<tr><td>Ben</td><td>1</td><td>1</td><td>0</td><td>1</td><td>1</td></tr>
<tr><td>Ola</td><td>1</td><td>2</td><td>1</td><td>1</td><td>1</td></tr>
<tr><td>Sam</td><td>1</td><td>2</td><td>2</td><td>2</td><td>1</td></tr></table>
<p>When Sam asks, Wednesday and Thursday both say 1. So the answer is yes, and all four are in.</p>`],
["4. Is that promise safe?", `<p>You said yes four times and never looked at a room. Could it happen that Sam has to move to another room after the first night? No, if you give out the rooms <b>in the order in which the guests arrive</b>.</p>
<p>Sam arrives on Wednesday. At most two guests sleep here that night, and Sam is one of them. So at most one room is in use by somebody else, and the other one is empty. Sam takes it and keeps it, because whoever arrives later chooses from the rooms that are empty then.</p>
<p>The same is true for 5 rooms or for 500. If no night has more guests than rooms, nobody ever has to change rooms.</p>`],
["5. The code", `<pre><code class="py">MON, TUE, WED, THU, FRI, SAT = range(6)

class Hotel:
    def __init__(self, rooms):
        self.rooms = rooms
        self.taken = [0] * 7           # one number for each night
        self.stays = []

    def book(self, guest, arrive, leave):
        nights = range(arrive, leave)  # the last day isn't in it
        if any(self.taken[n] == len(self.rooms) for n in nights):
            return False
        for n in nights:
            self.taken[n] += 1
        self.stays.append((arrive, leave, guest))
        return True

    def give_rooms(self):
        free_from, plan = dict.fromkeys(self.rooms, MON), {}
        for arrive, leave, guest in sorted(self.stays):
            room = next(r for r in self.rooms if free_from[r] &lt;= arrive)
            free_from[room] = leave
            plan[guest] = room
        return plan

h = Hotel([101, 102])
h.book("Ida", MON, WED)
h.book("Ben", THU, SAT)
h.book("Ola", TUE, THU)
h.book("Sam", WED, FRI)
h.give_rooms()  # -&gt; {'Ida': 101, 'Ola': 102, 'Sam': 101, 'Ben': 102}</code></pre>
<p><code>book</code> looks only at numbers, and <code>give_rooms</code> only at rooms. The first runs when somebody books, the second when the guests come.</p>`],
["6. The plan at the end", `<table class="trace"><tr><th>room</th><th>Mon</th><th>Tue</th><th>Wed</th><th>Thu</th><th>Fri</th></tr>
<tr><td>101</td><td>Ida</td><td>Ida</td><td>Sam</td><td>Sam</td><td>-</td></tr>
<tr><td>102</td><td>-</td><td>Ola</td><td>Ola</td><td>Ben</td><td>Ben</td></tr></table>
<p>Compare it with the first plan. Ben is in 102 now, not in 101, and that makes space for Sam. Ben will never know. If you had promised him 101, he couldn't move.</p>`],
["7. Cost, and the cases to test", `<p>A booking looks at one number for each night. For two weeks that makes 14 numbers, whether the hotel has ten reservations or ten thousand. Giving out the rooms costs one sort, and then a look at the rooms for each guest.</p>
<p>Test a house with one room, where one guest leaves on Wednesday and the next one arrives on Wednesday: both must fit. Test a stay with one full night in the middle: the answer is no, and no number may have changed.</p>
<p>And test a stay from Tuesday to Tuesday. Our code says True, because <code>any</code> of nothing is false. So there would be a booking without a night. Refuse it in the first line of <code>book</code>.</p>`]]},
faq:[
["What if a guest wants exactly room 101?", `<p>Then this stay gets its room at once, and nobody may move it any more. The number for each night is no longer enough: you also have to check that the others still fit around the fixed stay. Many fixed rooms bring back the gaps from the example above. So hotels often note it as a wish, or take extra money for the promise.</p>`],
["A guest books from another time zone. Which date counts?", `<p>The date at the hotel. A night is a day in the hotel's calendar, so store arrival and departure as plain dates, without a time of day. If you store "10 March, 0:00" as a moment in time, a program in another time zone may show it as the 9th. Rules such as "free until 48 hours before" follow the clock at the hotel too.</p>`],
["A guest leaves two nights early. What changes?", `<p>Two separate things. First the nights: they go back on sale, so the number of each goes down by 1. Then the money: the cancellation rule decides whether these nights still have to be paid. Keep the two apart in the code. The room can be sold again, even if the first guest has to pay for it.</p>`],
["How far ahead do I need a row for each night?", `<p>As far as you sell, for example one year. A small job adds one more day every night. If a guest asks for a night that has no row yet, nothing may be promised. The comparison "changed rows = nights" takes care of that: the missing row doesn't change, the count is too small, and the booking is rolled back.</p>`],
["The hotel sells on several websites. Who gets the last room?", `<p>It works best if all of them ask one system, and only that system counts. But some travel sites keep a copy of their own, and a copy can be a few minutes late. Then the hotel can give each site a few rooms, and no site can sell more than its share. The price for that: one site may be sold out while another still has rooms.</p>`]],
myth:[
["Overbooking and double booking are the same", `A double booking is an accident: two requests saw the last room, and both took it. Overbooking is a decision: the hotel sells a few rooms more than it has, because some guests never come. The first is a mistake in the program. The second is a number in the settings.`],
["A free room is a room that is ready", `Free means: nobody has booked it for tonight. Ready means: it is clean and checked. At 11 in the morning a room can be free for tonight and still be full of used towels. So housekeeping has a status of its own. It says when a guest may go in, not whether the night may be sold.`],
["The reservation is the stay", `A reservation is a promise, often made weeks before. The stay begins at check-in, with a real room, and it can end earlier or later than planned. Some reservations never become a stay. So give the reservation a status, and fill in the room only when the guest arrives.`],
["<code>BETWEEN</code> with both dates gives the nights of a stay", `In SQL, <code>BETWEEN</code> includes both ends. For a stay from 10 to 14 March it finds five dates, but the guest sleeps there only four nights. The night of the 14th would be blocked, and a guest who arrives that day may be turned away. Write <code>night &gt;= arrive AND night &lt; leave</code> instead.`]]});
