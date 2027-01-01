// ==== lld.oop ====
MORE({id:"lld.oop",
wk:{t:"A day trip: which batteries must be charged first?",
h:`<p>The trip takes 6 hours, and three things in your bag need power:</p>
<table><tr><th>Device</th><th>Battery</th><th>It uses per hour</th></tr>
<tr><td>camera</td><td>90 percent</td><td>12 percent</td></tr>
<tr><td>speaker</td><td>50 percent</td><td>10 percent</td></tr>
<tr><td>phone</td><td>50 percent</td><td>10 percent. From 20 percent down it saves power and uses only half of that.</td></tr></table>
<p>Which of them won't last for 6 hours?</p>`,
steps:[
["1. The obvious way: dicts and an if", `<p>One dict for each device, and one function that knows how to calculate. At half the use, each percent lasts twice as long, so the phone's last 20 percent count double:</p>
<pre><code class="py">bag = [{"kind": "camera", "level": 90, "per_hour": 12},
       {"kind": "speaker", "level": 500, "per_hour": 10},
       {"kind": "phone", "level": 50, "per_hour": 10}]

def hours_left(d):
    level = d["level"]
    if d["kind"] == "phone":
        level += min(level, 20)    # the last 20 count double
    return level / d["per_hour"]

[d["kind"] for d in bag if hours_left(d) &lt; 6]  # -&gt; []</code></pre>
<p>The right answer is the speaker: 50 percent at 10 per hour is 5 hours. But somebody typed 500 instead of 50. So the list is empty, nobody charges anything, and after 5 hours the music stops. Python never complained.</p>
<p>The second problem: this function knows the rules of all devices. Each new rule means that you open it again, and also every other function with the same <code>if</code>.</p>`],
["2. The number and its rule belong together", `<p>A battery level isn't just any number. It lies between 0 and 100. A dict can't know that, but a class can: it keeps the number, and every change goes through one method that checks it first. Then the 500 is refused at the moment when somebody types it. You don't find out in the middle of the trip.</p>
<p>That is <b>encapsulation</b>: the data and its rules live in one place, and the rest of the program changes the data only through the methods.</p>`],
["3. Another number, or another rule?", `<p>Does every device need a class of its own? Look at what is different:</p>
<table><tr><th>Devices</th><th>What is different</th><th>So you write</th></tr>
<tr><td>camera, speaker</td><td>only the numbers</td><td>two objects of one class</td></tr>
<tr><td>phone</td><td>the way to calculate</td><td>a class of its own</td></tr></table>
<p>A different number is data, and it goes into the object. A different <b>rule</b> is a reason for a new class. The phone is a device like the others in everything else. So it <b>inherits</b> all of that from <code>Device</code>, and brings only its own calculation.</p>`],
["4. The code", `<pre><code class="py">class Device:
    def __init__(self, name, level, per_hour):
        self.name, self.per_hour = name, per_hour
        self.charge_to(level)

    def charge_to(self, level):
        if not 0 &lt;= level &lt;= 100:
            raise ValueError("a battery has 0 to 100 percent")
        self._level = level

    def hours_left(self):
        return self._level / self.per_hour

    def lasts(self, hours):
        return self.hours_left() &gt;= hours

class Phone(Device):
    def hours_left(self):
        low = min(self._level, 20)    # the last 20 count double
        return (self._level + low) / self.per_hour

bag = [Device("camera", 90, 12), Device("speaker", 50, 10),
       Phone("phone", 50, 10)]
[d.name for d in bag if not d.lasts(6)]  # -&gt; ['speaker']</code></pre>
<p>The last line doesn't ask what kind of device it has. It asks one question, <code>lasts(6)</code>, and doesn't see how the answer is found. That is <b>abstraction</b>: a simple question in front, the details behind it.</p>`],
["5. Trace it: who answers?", `<p>"Whose rule?" says in which class Python finds <code>hours_left</code>:</p>
<table class="trace"><tr><th>device</th><th>whose rule?</th><th>hours</th><th>enough?</th></tr>
<tr><td>camera</td><td>Device</td><td>7.5</td><td>yes</td></tr>
<tr><td>speaker</td><td>Device</td><td>5.0</td><td>no</td></tr>
<tr><td>phone</td><td>Phone</td><td>7.0</td><td>yes</td></tr></table>
<p>The speaker and the phone have the same numbers and get different answers. How? All three use the same <code>lasts</code>, which is written only once, in <code>Device</code>. But when you ask the phone, <code>self</code> is the phone. So <code>self.hours_left()</code> finds the phone's own version.</p>
<p>The call is always the same, and each object answers in its own way. That is <b>polymorphism</b>.</p>`],
["6. A new kind comes along", `<p>You buy a drone. It must keep 30 percent for the way home, so only the rest counts. That is a new rule, and so a new class: <code>class Drone(Device)</code>, with its own <code>hours_left</code> that returns <code>max(0, self._level - 30) / self.per_hour</code>.</p>
<p>You put the drone into the bag. What else has to change? Nothing. <code>Device</code>, <code>Phone</code> and the last line stay as they are. In the first version you'd have added a branch to a function that already worked for all the others, and one slip there could break it for them too.</p>`],
["7. Cost, and the cases to test", `<p>The classes don't make the program faster. They also take about twice as many lines as the dicts. What you get for it: one place to look for each rule, and an error that comes at once, in the line with the mistake.</p>
<p>Test 0 and 100 (allowed), −1 and 101 (refused, and the old level stays). Test a phone with 20 percent and one with 10, where every percent counts double. Decide what "exactly 6 hours" means: <code>&gt;=</code> says that it's enough.</p>
<p>One hole is left. A device with <code>per_hour</code> 0 ends in a ZeroDivisionError, far away from the line with the mistake. You know by now where that check belongs: in <code>Device</code>, at the place where the number comes in.</p>`]]},
faq:[
["Should I turn every <code>if</code> on a kind into classes?", `<p>No. With two kinds, checked in one place, and no third in sight, the <code>if</code> is shorter and everybody can read it. Change it when the same chain stands in a second place, or when new kinds keep coming. From then on, every copy of the chain is one more place that somebody forgets.</p>`],
["Do I need an abstract base class, if Python takes any object with the right method?", `<p>Python doesn't need it, but people do. It says in one place what every kind must be able to do. And if a subclass forgets a method, you get the error as soon as you create an object, not much later, when somebody calls the method. For two small classes in one file you can leave it out.</p>`],
["Is an abstract class the same as an interface?", `<p>Not quite. An interface is a promise: these methods exist. An abstract class can also bring data and a constructor (<code>__init__</code>) for its subclasses. In Java, a class can promise many interfaces, but has only one parent class. Python has no word of its own for interfaces: people use an <code>ABC</code>, or a <code>Protocol</code>, which a class fulfils just by having the methods.</p>`],
["Should I write one underscore or two?", `<p>One. <code>_level</code> tells other programmers: this is the inside, please use the methods. With two, Python also changes the name: in a class <code>Device</code>, <code>__level</code> is stored as <code>_Device__level</code>. That stops a subclass from overwriting it by accident. It isn't a lock, because the longer name still works from everywhere.</p>`],
["I added <code>@property</code>, and now <code>self.level = level</code> fails. Why?", `<p>Because <code>level</code> can now only be read, also inside the class. A property without a setter refuses every assignment, with an AttributeError. So keep the value under another name: write <code>self._level = level</code> in <code>__init__</code>, and let the property return <code>self._level</code>.</p>`]],
myth:[
["Encapsulation means that nobody may see the data", `Asking is fine: everybody may know how full the battery is. But nobody outside changes the number directly, because then no rule is checked. And nobody outside needs to know how it is stored. So you can change that later, and the rest of the program doesn't notice.`],
["Polymorphism needs a common parent class", `Not in Python. <code>len()</code> works with a list, a string and a dict, and none of them is a kind of another. Each has its own <code>__len__</code>, and that's enough. In the same way, a loop that calls <code>x.pay()</code> takes any object that has a method <code>pay</code>.`],
["If I override a method, the parent's version is gone", `It is only hidden. <code>super().hours_left()</code> still runs it. So you don't have to copy the parent's code into the child: call it, and add what is different.`],
["A good class uses all four pillars", `Most classes need two: encapsulation, which keeps the data together with its rules, and abstraction, a few simple methods for everybody else. Inheritance and polymorphism begin to pay when a thing comes in several kinds. If there is only one kind, a parent class is one more place to look, and nothing else.`]]});
// ==== lld.solid ====
MORE({id:"lld.solid",
wk:{t:"A freezer alarm that you can test without melting the ice cream",
h:`<p>An ice cream shop has a freezer with a thermometer, which is read every 10 minutes. After three readings in a row that are warmer than −15 °C, the owner gets a text message. One warm reading alone means nothing: somebody has opened the door. Today's readings: <code>[-18, -12, -17, -14, -11, -9, -8, -18]</code>. When does the message go out?</p>`,
steps:[
["1. The obvious way: one class does it all", `<pre><code class="py">class UsbSensor:              # stands for the real thermometer
    def read(self):
        return -18

class SmsService:             # stands for the real phone service
    def send(self, text):
        print("sent:", text)

class FreezerAlarm:
    def __init__(self):
        self.sensor = UsbSensor()
        self.sms = SmsService()
        self.warm = 0

    def check(self):
        if self.sensor.read() &gt; -15:
            self.warm += 1
        else:
            self.warm = 0
        if self.warm == 3:
            self.sms.send("The freezer is too warm")

alarm = FreezerAlarm()
alarm.check()
alarm.warm  # -&gt; 0</code></pre>
<p>It runs. But does the message go out at the right moment, and only once? The class builds its own thermometer. So to try it out, you'd have to let the ice cream melt, and every try would send a real message.</p>`],
["2. Who could ask for a change?", `<p>Make a list of wishes that are likely to come:</p>
<table><tr><th>The wish</th><th>It is about</th></tr>
<tr><td>a new thermometer</td><td>reading</td></tr>
<tr><td>warn after 2 readings, not 3</td><td>deciding</td></tr>
<tr><td>an email, not a text message</td><td>telling</td></tr></table>
<p>Three wishes that have nothing to do with each other. And for each of them you have to open the same class, <code>FreezerAlarm</code>. Whoever adds the email can break the counting. So this class has three jobs: read, decide and tell. <b>Single responsibility</b> asks for one reason to change in each class.</p>`],
["3. One job each, and the parts come from outside", `<pre><code class="py">class Alarm:
    def __init__(self, sensor, messenger, limit=-15, patience=3):
        self.sensor, self.messenger = sensor, messenger
        self.limit, self.patience = limit, patience
        self.warm = 0         # warm readings in a row

    def check(self):
        if self.sensor.read() &gt; self.limit:
            self.warm += 1
        else:
            self.warm = 0
        if self.warm == self.patience:
            self.messenger.send("The freezer is too warm")

class FakeSensor:             # plays back a list
    def __init__(self, readings):
        self.readings = iter(readings)
    def read(self):
        return next(self.readings)

class FakeMessenger:          # only writes down what it should send
    def __init__(self):
        self.sent = []
    def send(self, text):
        self.sent.append(text)

today = [-18, -12, -17, -14, -11, -9, -8, -18]
messenger = FakeMessenger()
alarm = Alarm(FakeSensor(today), messenger)
for _ in today:
    alarm.check()
messenger.sent  # -&gt; ['The freezer is too warm']</code></pre>
<p><code>Alarm</code> only decides. It relies on two methods, <code>read()</code> and <code>send(text)</code>, and not on a certain product. That is <b>dependency inversion</b>. And it gets both parts handed in from outside (dependency injection): in the shop the real ones, in a test the fakes.</p>`],
["4. Trace the test", `<table class="trace"><tr><th>reading</th><th>warm?</th><th>in a row</th><th>message?</th></tr>
<tr><td>-18</td><td>no</td><td>0</td><td>no</td></tr>
<tr><td>-12</td><td>yes</td><td>1</td><td>no</td></tr>
<tr><td>-17</td><td>no</td><td>0</td><td>no</td></tr>
<tr><td>-14</td><td>yes</td><td>1</td><td>no</td></tr>
<tr><td>-11</td><td>yes</td><td>2</td><td>no</td></tr>
<tr><td>-9</td><td>yes</td><td>3</td><td>yes</td></tr>
<tr><td>-8</td><td>yes</td><td>4</td><td>no</td></tr>
<tr><td>-18</td><td>no</td><td>0</td><td>no</td></tr></table>
<p>The open door (−12) changes nothing, because the next cold reading sets the count back to 0. The message goes out at −9, the third warm reading in a row. The fourth one sends nothing more, because the rule says <code>==</code>. With <code>&gt;=</code> the owner would get another one every 10 minutes, for as long as it stays warm. Such a small sign is what you want to test, and now you can.</p>`],
["5. The owner also wants a bell", `<pre><code class="py">class Both:
    def __init__(self, *messengers):
        self.messengers = messengers
    def send(self, text):
        for m in self.messengers:
            m.send(text)

class Fake:                   # stands for the phone or the bell
    def __init__(self):
        self.sent = []
    def send(self, text):
        self.sent.append(text)

phone, bell = Fake(), Fake()
Both(phone, bell).send("too warm")
phone.sent, bell.sent  # -&gt; (['too warm'], ['too warm'])</code></pre>
<p><code>Both</code> has a <code>send(text)</code>, so for the alarm it is a messenger like any other. You write new classes, and you change one old line: the one that puts the parts together at the start. <code>Alarm</code> stays closed, so what you have tested stays tested. That is <b>open/closed</b>.</p>`],
["6. Which thermometer fits?", `<p>In all four cases it is −18 °C in the freezer, and all four thermometers have a method <code>read()</code>. This is what happens when the alarm reads each of them three times:</p>
<table class="trace"><tr><th>thermometer</th><th>read() returns</th><th>the alarm</th></tr>
<tr><td>a number in °C</td><td>-18</td><td>stays quiet</td></tr>
<tr><td>a text</td><td>"-18"</td><td>TypeError</td></tr>
<tr><td>battery empty</td><td>None</td><td>TypeError</td></tr>
<tr><td>Fahrenheit</td><td>-0.4</td><td>sends a message</td></tr></table>
<p>Only the first one keeps the promise: a number, in degrees Celsius. The last one is the worst, because nothing crashes. It just warns the owner although the ice is fine. <b>Liskov substitution</b> says: whatever takes the place of a part, a subclass for example, must keep the same promises. The right method name isn't enough.</p>
<p>And don't ask for more than you need. If the promise also said <code>calibrate()</code>, every simple thermometer and every fake would need that method, although the alarm never calls it. Small promises: that is <b>interface segregation</b>.</p>`],
["7. What it costs, and what to test", `<p>Instead of one class you now have several small ones, and a line that puts them together. That's more to read. It pays here, because the thermometer and the phone service will change one day, and because no test should need warm ice cream. For a script that you run once, the first version is fine.</p>
<p>Test a reading of exactly −15 (still cold), a freezer that stays warm all day (one message, not a hundred), and three warm readings, a cold one, and three warm ones again (two messages).</p>`]]},
faq:[
["What is the difference between dependency inversion and dependency injection?", `<p>Inversion is the goal: your important code relies on a small promise such as <code>read()</code>, not on one product. Injection is a way to get there: somebody hands the part in, usually through <code>__init__</code>. You can have injection without inversion. If your code works only with a <code>PostgresDB</code>, it still depends on that product, even if you hand it in.</p>`],
["If every class gets its parts from outside, who creates them?", `<p>One place at the start of the program, often a function called <code>main</code>. It creates the real thermometer and the real phone service, and plugs them into the alarm. All the other code uses what it was given. So when a part is replaced, you know which line to change. A test has its own small start, with fakes.</p>`],
["How do I see whether a class has one job or two?", `<p>Say in one sentence what it does. If you need an "and", look closer. Then ask who could want a change. If one comes from the people who do the accounts, and another from the people who design the letters, there are two jobs in it. Counting methods doesn't help: a class with ten methods can have a single job.</p>`],
["What may a subclass change without breaking Liskov?", `<p>It may accept more than its parent, and promise more. It must not demand more, or deliver less. Say the parent takes any whole number and always returns a list. A child that also takes text is fine. A child that refuses negative numbers, or sometimes returns None, breaks code that worked before.</p>`],
["Do I have to recite the five principles in an interview?", `<p>Know them, because some interviewers ask. More often the question comes in another form: "What if we add a second payment provider?" or "How would you test this?" Then point at your own design. Say which class is new, which ones stay as they are, and what you hand in from outside. That shows more than five definitions.</p>`]],
myth:[
["Open/closed means that finished code may never be edited", `A mistake is repaired where it is. The principle is about wishes that keep coming: if there's a new way to send an alarm every year, it should be a new class, not one more edit in an old one. Where nothing new is expected, a plain <code>if</code> is fine.`],
["Dependency inversion means that the database now calls my code", `The calls go in the same direction as before: your code calls the database. What turns round is who has to fit. Your code says which methods it needs, and the class for the database has to offer them.`],
["Dependency injection needs a framework", `Usually it is just an argument in <code>__init__</code>: <code>Alarm(sensor, messenger)</code>. A framework can help when a big program has hundreds of parts to put together. Often one function that creates the parts and hands them over is enough.`],
["SOLID is only about classes", `The ideas work for functions too. A function that calls <code>datetime.now()</code> inside can give another result tomorrow, so it's hard to test. Let the caller hand in the time, and a test can pick any day it likes.`]]});
// ==== lld.uml ====
MORE({id:"lld.uml",
wk:{t:"A group chat: what is left when somebody leaves?",
h:`<p>You design a chat app. In the group "Trip", Ana writes "When?", Ben answers "At 9", and Noor writes "OK". Then three things happen: Ben leaves the group. Ben deletes his account. In the end, the whole group is deleted. After each step: who is still there, and what can the others still read?</p>`,
steps:[
["1. The obvious way: start typing", `<p>A person writes messages. So a person has messages, or not?</p>
<pre><code class="py">class Person:
    def __init__(self, name):
        self.name = name
        self.messages = []    # "a person has messages"

ana, ben, noor = Person("Ana"), Person("Ben"), Person("Noor")
ana.messages.append("When?")
ben.messages.append("At 9")
noor.messages.append("OK")

group = [ana, ben, noor]
group.remove(ben)             # Ben leaves the group
[m for p in group for m in p.messages]  # -&gt; ['When?', 'OK']</code></pre>
<p>Ben has left, and his answer has gone with him. Now Ana and Noor don't know when to meet. Nobody ever decided that it should be like this. It follows from one line that was typed without a thought.</p>`],
["2. Two questions about each pair", `<p>Before you type, go through the pairs. Does the one <b>live on</b> without the other? And <b>how many</b> can there be?</p>
<table><tr><th>Pair</th><th>Does it live on?</th><th>How many?</th></tr>
<tr><td>group and message</td><td>No. Without its group, a message has no place.</td><td>A message is in 1 group. A group has any number of messages.</td></tr>
<tr><td>group and member</td><td>Yes. People exist without this group.</td><td>At least 1 member. A person can be in many groups.</td></tr>
<tr><td>message and author</td><td>Yes. The message stays when its author goes.</td><td>1 author, or perhaps none?</td></tr></table>
<p>The last cell is a real decision. If every message must have an author, then Ben's messages have to go together with his account, or a stand-in such as "deleted user" takes his place. If "none" is allowed, they can stay as they are, and the code must cope with a message without an author. You choose: 0 or 1.</p>`],
["3. Draw it", `<pre class="plain">Group   1 ◆──── *    Message
Group   * ◇──── 1..* Person
Message * ───── 0..1 Person</pre>
<p>The filled diamond (<b>composition</b>) says: the messages belong to the group and end with it. The hollow diamond (<b>aggregation</b>) says: the members are only on its list. The plain line (<b>association</b>) says: a message knows its author.</p>
<p>The numbers are the <b>multiplicities</b>. Each one stands next to the class that it counts. <code>*</code> means any number, also none. So the last line reads: a message has 0 or 1 author, and a person has written any number of messages.</p>`],
["4. From the lines to the code", `<pre><code class="py">class Person:
    def __init__(self, name):
        self.name = name

class Message:
    def __init__(self, author, text):
        self.author, self.text = author, text

class Group:
    def __init__(self, members):
        self.members = list(members)    # handed in: hollow diamond
        self.messages = []              # made here: filled diamond

    def write(self, person, text):
        if person not in self.members:
            raise ValueError("only members can write")
        self.messages.append(Message(person, text))

    def leave(self, person):
        self.members.remove(person)

    def forget(self, person):           # the account is deleted
        if person in self.members:
            self.leave(person)
        for m in self.messages:
            if m.author is person:
                m.author = None         # allowed: 0..1

    def chat(self):
        return [(m.author.name if m.author else "?", m.text)
                for m in self.messages]

ana, ben, noor = Person("Ana"), Person("Ben"), Person("Noor")
trip = Group([ana, ben, noor])
trip.write(ana, "When?")
trip.write(ben, "At 9")
trip.write(noor, "OK")
trip.leave(ben)
trip.forget(ben)
trip.chat()  # -&gt; [('Ana', 'When?'), ('?', 'At 9'), ('Noor', 'OK')]</code></pre>
<p>Every line of the drawing is a line here. And the <code>0..1</code> is the reason for the <code>if m.author</code>: without the drawing, you'd have met that None for the first time in a crash.</p>`],
["5. Trace it", `<table class="trace"><tr><th>what happens</th><th>people</th><th>members</th><th>texts by</th></tr>
<tr><td>start</td><td>Ana, Ben, Noor</td><td>Ana, Ben, Noor</td><td>Ana, Ben, Noor</td></tr>
<tr><td>Ben leaves</td><td>Ana, Ben, Noor</td><td>Ana, Noor</td><td>Ana, Ben, Noor</td></tr>
<tr><td>Ben's account goes</td><td>Ana, Noor</td><td>Ana, Noor</td><td>Ana, ?, Noor</td></tr>
<tr><td>the group goes</td><td>Ana, Noor</td><td>-</td><td>-</td></tr></table>
<p>Each step tests one line of the drawing. Ben leaves: he is only taken off a list (hollow diamond). His account goes: the messages stay, without a name (0 or 1). The group goes: the messages end with it (filled diamond), and Ana and Noor are still there.</p>`],
["6. What it costs, and what the numbers still ask", `<p>The drawing has three lines, and on paper a change costs nothing. Once the app is in use, the same change means new code, and all the chats that are already stored have to be changed too.</p>
<p>Read the numbers once more, and you find the next cases to test. <code>1..*</code> says that a group has at least one member. So what should happen when the last one leaves? The code above keeps an empty group that nobody can open any more. <code>*</code> at the group's end says that Ben can be in many groups. So when his account goes, <code>forget</code> has to run in all the groups that he is in, and also in those that he has left. They are easy to miss: he isn't on their lists any more, but his messages are still there.</p>`]]},
faq:[
["Association or aggregation: how do I choose?", `<p>If you hesitate, draw a plain line with numbers. The hollow diamond only adds "this is a whole with its parts", and even the UML standard leaves its exact meaning open. The filled diamond is the one that matters, because it says what has to go when the whole goes.</p>`],
["At which end of the line does the number stand?", `<p>Next to the class that it counts. In <code>Order 1 ── 1..* Item</code>, start at one order and walk along the line. At the other end you read how many items it has. Then start at one item and walk back: it belongs to one order. Two numbers, two sentences. Say both aloud, and you will hear when one is wrong.</p>`],
["Why does the triangle point to the parent class?", `<p>Because an arrow goes from the class that knows to the class that is known. In <code>class Car(Vehicle)</code>, the car names its parent. The parent doesn't name its children, and new ones may come tomorrow. The dashed arrow follows the same rule: from the class that uses something to the class that is used.</p>`],
["Should both classes know each other?", `<p>Only if both need it. If a group has a list of its members, and each person has a list of their groups, then every change must be made twice, and one day somebody forgets the second one. Start with the side that is asked more often. If you need both, let one single method change both lists.</p>`],
["How do these lines become tables in a database?", `<p>Many at one end only (<code>*</code> or <code>1..*</code>): the table at that end gets a column with the id of the other one. So each message stores the id of its group. If the other end says 1, this column must be filled (<code>NOT NULL</code>). If it says 0..1, it may be empty. Many at both ends: a table of its own stores the pairs, such as who is in which group. And the filled diamond becomes <code>ON DELETE CASCADE</code>: delete a group, and the database deletes its messages too.</p>`]],
myth:[
["A class that holds a list of others owns them", `In the code both diamonds look the same: <code>self.members</code> and <code>self.messages</code> are two lists. What counts is where the parts come from and who else needs them. Handed in from outside, they live on. Made inside and given to nobody else, they end with the whole.`],
["A customer has orders, so that is composition", `Not by itself. When a customer closes the account, the shop still needs the old orders, for example for its taxes. We say "has" for many things. So don't listen for the word. Ask what happens on the day when the whole is deleted.`],
["The filled diamond stands at the part", `It stands at the whole, the side that owns. <code>Group ◆── Message</code> reads: the group owns its messages. Think of the diamond as a hand that holds something: the hand belongs to the owner.`],
["The diagram must be finished before the first line of code", `It is a sketch to think with. Settle early who owns what and how many there are, because that is hard to change later. The rest may change as soon as the code teaches you something.`]]});
// ==== lld.composition ====
MORE({id:"lld.composition",
wk:{t:"The hall lamp, and the cat that wakes everybody at night",
h:`<p>A lamp in the hall should go on when it is dark <b>and</b> somebody moves. After a week there is a new wish: from 23:00 to 6:00 it must stay off, because the cat walks around at night. Four moments of a day, with the light from 0 (dark) to 100 (bright):</p>
<table><tr><th>Hour</th><th>Light</th><th>Who moves?</th></tr>
<tr><td>8</td><td>90</td><td>Noor goes to school</td></tr>
<tr><td>19</td><td>10</td><td>nobody</td></tr>
<tr><td>20</td><td>10</td><td>Noor comes home</td></tr>
<tr><td>3</td><td>0</td><td>the cat</td></tr></table>
<p>When is the lamp on, before and after the new wish?</p>`,
steps:[
["1. The obvious way: a class for each kind of lamp", `<p>The lamp for both conditions gets two parents, so nothing is written twice:</p>
<pre><code class="py">class DarkLamp:
    def is_on(self, now):
        return now["light"] &lt; 20

class MotionLamp:
    def is_on(self, now):
        return now["moves"]

class DarkMotionLamp(DarkLamp, MotionLamp):
    def is_on(self, now):
        return (DarkLamp.is_on(self, now)
                and MotionLamp.is_on(self, now))

evening = {"hour": 20, "light": 10, "moves": True}
DarkMotionLamp().is_on(evening)  # -&gt; True</code></pre>
<p>It works. But every <b>combination</b> that somebody wants is a class of its own. With a third condition there can be seven: three alone, three pairs, and all three together. And the lamp in the hall stays a <code>DarkMotionLamp</code>. When the new wish comes, you throw this object away and make one of another class.</p>`],
["2. Is a, or has a?", `<p>Say it aloud. "This lamp <i>is a</i> dark-motion-hours lamp" sounds strange. "This lamp <i>has a</i> light sensor, a motion sensor and a clock" sounds right. And what you have, you can add or exchange.</p>
<p>So each condition becomes a small object of its own. All of them answer the same question, <code>ok(now)</code>, with yes or no. The lamp holds a list of these parts. It asks them, and it is on if none of them says no.</p>`],
["3. The code", `<pre><code class="py">class Dark:
    def ok(self, now):
        return now["light"] &lt; 20

class Motion:
    def ok(self, now):
        return now["moves"]

class Hours:
    def __init__(self, start, end):
        self.start, self.end = start, end
    def ok(self, now):
        return self.start &lt;= now["hour"] &lt; self.end

class Lamp:
    def __init__(self, *checks):
        self._checks = list(checks)
    def add(self, check):
        self._checks.append(check)
    def is_on(self, now):
        return all(c.ok(now) for c in self._checks)

hall = Lamp(Dark(), Motion())
night = {"hour": 3, "light": 0, "moves": True}
before = hall.is_on(night)    # the cat turns the light on
hall.add(Hours(6, 23))        # one more part, the same lamp
before, hall.is_on(night)  # -&gt; (True, False)</code></pre>
<p><code>is_on</code> knows nothing about light or hours. It passes the question on to its parts. That is called <b>delegation</b>. And look at the last three lines: they change a lamp that already hangs in the hall.</p>`],
["4. Trace the first week", `<table class="trace"><tr><th>hour</th><th>Dark</th><th>Motion</th><th>lamp</th></tr>
<tr><td>8</td><td>no</td><td>-</td><td>off</td></tr>
<tr><td>19</td><td>yes</td><td>no</td><td>off</td></tr>
<tr><td>20</td><td>yes</td><td>yes</td><td>on</td></tr>
<tr><td>3</td><td>yes</td><td>yes</td><td>on</td></tr></table>
<p>The lamp asks one part after the other, and <code>all</code> stops at the first no. A dash means: not asked any more. The last row is the cat. Both parts say yes, and everybody is awake.</p>`],
["5. One more part, the same lamp", `<table class="trace"><tr><th>hour</th><th>Dark</th><th>Motion</th><th>Hours</th><th>lamp</th></tr>
<tr><td>8</td><td>no</td><td>-</td><td>-</td><td>off</td></tr>
<tr><td>19</td><td>yes</td><td>no</td><td>-</td><td>off</td></tr>
<tr><td>20</td><td>yes</td><td>yes</td><td>yes</td><td>on</td></tr>
<tr><td>3</td><td>yes</td><td>yes</td><td>no</td><td>off</td></tr></table>
<p>At 3:00 <code>Hours(6, 23)</code> says no, and the other moments end as before. Nobody had to open <code>Lamp</code>, <code>Dark</code> or <code>Motion</code>. And you can test <code>Hours</code> alone, without a lamp and without a cat.</p>`],
["6. Count the classes", `<p>This is what you need if every combination must be possible:</p>
<table class="trace"><tr><th>conditions</th><th>a class for each combination</th><th>parts and one Lamp</th></tr>
<tr><td>1</td><td>1</td><td>2</td></tr>
<tr><td>2</td><td>3</td><td>3</td></tr>
<tr><td>3</td><td>7</td><td>4</td></tr>
<tr><td>4</td><td>15</td><td>5</td></tr>
<tr><td>5</td><td>31</td><td>6</td></tr></table>
<p>With two conditions there is no difference. From then on, each new condition costs one class on the right. In the middle the number doubles, and one more comes on top.</p>`],
["7. What it costs, and what to test", `<p>To see what this lamp does, you have to look into its parts. That is one step more than before. And a part knows only what it is given, so each of them gets <code>now</code>. For a lamp with one fixed condition, one class is enough.</p>
<p>Test a lamp without any parts: <code>all</code> of nothing is true, so it is on day and night. Is that what you want? And test <code>Hours(18, 6)</code>. When the start comes after the end, <code>start &lt;= hour &lt; end</code> is never true, so the lamp stays off all night. The mistake sits in one small class. Repair it there, and it is repaired for every lamp.</p>`]]},
faq:[
["Why is <code>class Stack(list)</code> a bad idea? It works.", `<p>The stack also inherits everything else that a list can do. Anybody can call <code>s.insert(0, x)</code> or <code>s.sort()</code>, and then it isn't a stack any more. Keep the list inside, as <code>self._items</code>, and offer only <code>push</code> and <code>pop</code>. Then you can even exchange the list for something else later, and no caller notices.</p>`],
["Do I have to pass on every call by hand?", `<p>Only the ones that your callers need. Each is one line, such as <code>def start(self): return self.engine.start()</code>. That is the price of composition. If you notice that you pass on nearly every method of a part, stop and think. Perhaps your callers should get the part itself, or your object is a kind of that thing.</p>`],
["How does a part get at the data of the whole?", `<p>Hand it over with the call, as the lamp does with <code>now</code>. Then the part can be tested alone, and it fits into other objects too. If you give it the whole object, it soon uses ten of its attributes, and nobody can separate the two any more. Do that only when the part really needs that much.</p>`],
["Is this the same composition as the filled diamond in a class diagram?", `<p>Not quite. In a diagram, composition means that the part ends together with the whole. In "composition over inheritance" the word is wider: an object holds other objects and lets them work, whoever has made them. A part that was handed in gets a hollow diamond or a plain line in the drawing, and it is still composition in this sense.</p>`],
["Composition, dependency injection, Strategy: aren't they the same?", `<p>They are three views of one line of code. Composition: the object holds a part and lets it work. Dependency injection: the part is handed in, not made inside. Strategy: the part is one of several ways to do a job, and the caller chooses. <code>Robot(Fly(), Claw())</code> is all three at once.</p>`]],
myth:[
["A member is a customer, so Member must inherit from Customer", `The sentence is only the first test. The second one: will it be true for the whole life of the object? Somebody joins the club today and leaves it next year, but an object normally keeps the class it was made from. So give the customer a part that can come and go: <code>customer.membership</code>.`],
["Only things with real parts can be composed, like a car with its engine", `A part can also be a rule or a way to do something. A lamp has a condition, an order has a discount rule, a figure in a game has a way to move. In programs, these are often the parts that you want to exchange.`],
["A mixin is composition, because you plug in a small piece", `It is inheritance. The methods of a mixin become part of the class when you write it. There is no slot where one single object could get other ones later. And if two mixins have a method with the same name, one of them hides the other.`],
["I have to choose: either inheritance or composition", `They work well together. The parts often share a small parent class that says which method each part must have, and the whole object holds the parts. The advice is only about where to look first when you want to reuse behaviour.`]]});
// ==== lld.creational ====
MORE({id:"lld.creational",
wk:{t:"A game level, drawn as text, becomes objects",
h:`<p>The designer of a game draws the levels in a text file. <code>#</code> is a wall, <code>C</code> a coin, <code>M</code> a monster, and a dot is empty floor:</p>
<pre class="plain">#C.#
#.M#</pre>
<p>Turn the drawing into objects that know their place. And be ready: next week the designer wants doors.</p>`,
steps:[
["1. The obvious way: an if for each sign", `<p>Go through the drawing sign by sign, and decide with an <code>if</code>. The designer was quick and has already drawn a door, <code>D</code>, into the wall on the right:</p>
<pre><code class="py">class Thing:
    def __init__(self, x, y):
        self.x, self.y = x, y

class Wall(Thing): pass
class Coin(Thing): pass
class Monster(Thing): pass

def load(level):
    things = []
    for y, line in enumerate(level):
        for x, sign in enumerate(line):
            if sign == "#":
                things.append(Wall(x, y))
            elif sign == "C":
                things.append(Coin(x, y))
            elif sign == "M":
                things.append(Monster(x, y))
    return things

len(load(["#C.#", "#.MD"]))  # -&gt; 5</code></pre>
<p>There should be 6 things. The chain doesn't know the sign D and says nothing. So there is a hole in the wall, and the player walks out of the level.</p>
<p>And this is only the first of three such chains. The function that saves a level needs one too, and so does the editor that shows the designer all the signs.</p>`],
["2. Why you can't write Coin(1, 0) here", `<p>Usually you write the name of the class into your code. Here you can't. The class depends on the <b>data</b>, and nobody knows it before the program reads the sign. It's the same when a file says "circle" or a setting says "sms".</p>
<p>This is the moment for a <b>factory</b>: one function that takes the sign and gives back an object of the right class. And "which sign belongs to which class" is a table. In Python, a table like that is a dict. People call it a <b>registry</b>.</p>`],
["3. The code", `<pre><code class="py">class Thing:
    def __init__(self, x, y):
        self.x, self.y = x, y

class Wall(Thing): pass
class Coin(Thing): pass
class Monster(Thing): pass

SIGNS = {"#": Wall, "C": Coin, "M": Monster}    # the registry

def make(sign, x, y):                           # the factory
    if sign not in SIGNS:
        raise ValueError(f"unknown sign {sign} at {x}, {y}")
    return SIGNS[sign](x, y)

def load(level):
    things = []
    for y, line in enumerate(level):
        for x, sign in enumerate(line):
            if sign != ".":
                things.append(make(sign, x, y))
    return things

things = load(["#C.#", "#.M#"])
"".join(type(t).__name__[0] for t in things)  # -&gt; 'WCWWMW'</code></pre>
<p>The dict holds the classes themselves, not their names. So <code>SIGNS["C"]</code> is the class <code>Coin</code>, and <code>SIGNS["C"](1, 0)</code> does the same as <code>Coin(1, 0)</code>. The result shows the first letter of each class: wall, coin, wall, wall, monster, wall.</p>`],
["4. Trace it", `<table class="trace"><tr><th>sign</th><th>x</th><th>y</th><th>class from the dict</th><th>things so far</th></tr>
<tr><td>#</td><td>0</td><td>0</td><td>Wall</td><td>1</td></tr>
<tr><td>C</td><td>1</td><td>0</td><td>Coin</td><td>2</td></tr>
<tr><td>.</td><td>2</td><td>0</td><td>-</td><td>2</td></tr>
<tr><td>#</td><td>3</td><td>0</td><td>Wall</td><td>3</td></tr>
<tr><td>#</td><td>0</td><td>1</td><td>Wall</td><td>4</td></tr>
<tr><td>.</td><td>1</td><td>1</td><td>-</td><td>4</td></tr>
<tr><td>M</td><td>2</td><td>1</td><td>Monster</td><td>5</td></tr>
<tr><td>#</td><td>3</td><td>1</td><td>Wall</td><td>6</td></tr></table>
<p>x counts from the left and y from the top, both from 0. <code>load</code> never sees the names Wall, Coin or Monster. It knows signs and places, and it gets things. That is what "the caller doesn't know the class" means.</p>`],
["5. Now the doors", `<p>You write <code>class Door(Thing)</code> and one more entry in the dict: <code>"D": Door</code>. That's all. <code>make</code> and <code>load</code> stay as they are.</p>
<p>The function that saves a level needs the same table in the other direction: <code>{cls: sign for sign, cls in SIGNS.items()}</code>. So you enter the door once, and loading and saving both know it. An if-chain can't be turned round like that.</p>
<p>And if the designer is quicker than you again? Then <code>make</code> stops with "unknown sign D at 3, 1". You learn it on your own screen, before any player finds a hole in the wall.</p>`],
["6. What it costs, and what to test", `<p>Reading the code takes one more step: from the sign to the table, and from there to the class. With three signs in one single place, the <code>if</code> is just as good, as long as a last <code>else</code> reports what it doesn't know. The factory pays when several places need the same choice, or when the list keeps growing.</p>
<p>Test an unknown sign, an empty level, and a line with nothing but dots. The best test goes in a circle: load a level, save it, and compare the result with the drawing. It also shows what is easy to forget. The dots are in no object, so the function that saves must be told how wide and how high the level is.</p>`]]},
faq:[
["Isn't a factory just an <code>if</code> that I have moved somewhere else?", `<p>The choice is still there, that's true. But it is made in one place instead of seven. And with a dict it isn't an <code>if</code> any more, it's a table. You can print a table, check it, and let other files add to it. You can't do that with a chain.</p>`],
["When are keyword arguments enough, and when do I need a builder?", `<p>If you know all the values at one moment, take keyword arguments with defaults: <code>Monster(2, 1, speed=3)</code>. A builder helps when the object grows in several steps: in a loop, after a few <code>if</code>s, or in two different functions. It collects the pieces, and <code>build()</code> checks the whole thing at the end.</p>`],
["Factory, factory method, abstract factory: what is what?", `<p>Ask who picks the class. In a <b>simple factory</b>, the input does: the sign <code>C</code> gives a coin. In a <b>factory method</b>, the subclass does: <code>IceLevel</code> and <code>FireLevel</code> each have their own <code>make_monster()</code>, and the rest of the level is the same. With an <b>abstract factory</b>, you pick once for a whole set of things that have to match, like the button and the menu of one theme. People often just say "factory", so ask which one they mean.</p>`],
["Why does my builder say <code>'NoneType' object has no attribute 'limit'</code>?", `<p>The method just before <code>limit</code> forgot its <code>return self</code>. A function without <code>return</code> gives back None, and the next call in the chain is made on that None. The error shows up at <code>limit</code>, but the mistake sits one call earlier. Only <code>build()</code> returns something else: the finished object.</p>`],
["An object at module level is global too. Why is it better than a Singleton class?", `<p>It is just as global, so the same warning holds. But the class stays a normal class. A test can make a second <code>Config()</code> with other values, and a Singleton class forbids exactly that. Better still: create the object once at the start, and hand it to everybody who needs it.</p>`]],
myth:[
["I need only one object, so I need a Singleton", `If you need one, make one. A Singleton says something much stronger: there can never be a second one. The score of a game is a good example. One is enough, until two people want to play, or a test wants to begin at zero.`],
["In a Singleton with <code>__new__</code>, <code>__init__</code> runs only once", `It runs at every <code>Config()</code>, even when <code>__new__</code> gives back the old object. If <code>__init__</code> says <code>self.values = {}</code>, then everybody who asks for the settings empties them for all the others.`],
["<code>copy.copy(template)</code> gives me an independent object", `The object is new, but the lists inside it are shared. Add a page to the copy, and the template has it too. For a prototype you usually want <code>copy.deepcopy</code>, which also copies what is inside.`],
["A factory has to be a class called SomethingFactory", `In Python a function is enough, or a dict from names to classes. A class is worth it when the factory has to remember something, for example the address of the server that each new object will talk to.`]]});
// ==== lld.strategy ====
MORE({id:"lld.strategy",
wk:{t:"13 matchsticks: computer players that you can swap",
h:`<p>A game for two: 13 matchsticks lie on the table. In turn, each player takes 1, 2 or 3 of them. Whoever takes the last stick wins. The computer should be able to play in three ways: <i>careful</i> always takes 1, <i>greedy</i> takes as many as it can, and <i>clever</i> has a plan, which step 4 explains. Clever begins, against greedy. Who wins?</p>`,
steps:[
["1. The obvious way: an if in the middle of the game", `<pre><code class="py">def play(pile, first, second):
    turn = 0
    while True:
        level = (first, second)[turn]
        if level == "careful":
            n = 1
        elif level == "greedy":
            n = min(3, pile)
        elif level == "clever":
            n = pile % 4 or 1
        pile -= n
        if pile == 0:
            return level
        turn = 1 - turn

play(13, "clever", "greedy")  # -&gt; 'clever'</code></pre>
<p>The answer is right. But the rules of the game and the tricks of the players are mixed up in one loop. For each new idea you open the loop that all the players depend on. And you can't try out one player alone, you always have to play a whole game.</p>
<p>Now write "gredy" by mistake for the second player. No branch fits, so <code>n</code> keeps its value from the turn before. The computer quietly copies the other player, and nobody gets an error.</p>`],
["2. What stays the same, and what changes?", `<p>Taking turns, counting the sticks, knowing who has won: that is the same in every game. Only one question gets different answers: with this many sticks on the table, <b>how many do you take?</b></p>
<p>So each way to play becomes a function of its own. The agreement is short: it gets the number of sticks, and it gives back how many to take. Whoever keeps to this can play. That is the whole <b>Strategy</b> pattern: the players are the strategies, and the game that uses them is called the <b>context</b>.</p>`],
["3. The code", `<pre><code class="py">def careful(pile):
    return 1

def greedy(pile):
    return min(3, pile)

def clever(pile):
    return pile % 4 or 1      # leave 12, 8, 4 or 0

def play(pile, first, second):
    now, other = first, second
    while True:
        n = now(pile)
        if not 1 &lt;= n &lt;= min(3, pile):
            raise ValueError(f"{now.__name__} can't take {n}")
        pile -= n
        if pile == 0:
            return now.__name__
        now, other = other, now

play(13, clever, greedy)  # -&gt; 'clever'</code></pre>
<p>Look at the last line: <code>clever</code> and <code>greedy</code> have no brackets. You hand in the function itself, not its result, and <code>play</code> calls it when it needs an answer.</p>
<p>The ideas are with the players now, and the rules are with the game. It checks every answer, so nobody can take 5, whoever wrote that player.</p>`],
["4. Trace it", `<table class="trace"><tr><th>sticks</th><th>whose turn</th><th>takes</th><th>left</th></tr>
<tr><td>13</td><td>clever</td><td>1</td><td>12</td></tr>
<tr><td>12</td><td>greedy</td><td>3</td><td>9</td></tr>
<tr><td>9</td><td>clever</td><td>1</td><td>8</td></tr>
<tr><td>8</td><td>greedy</td><td>3</td><td>5</td></tr>
<tr><td>5</td><td>clever</td><td>1</td><td>4</td></tr>
<tr><td>4</td><td>greedy</td><td>3</td><td>1</td></tr>
<tr><td>1</td><td>clever</td><td>1</td><td>0</td></tr></table>
<p>After each of clever's turns, 12, 8, 4 or 0 sticks are left. That is the plan: whatever the other one takes, clever takes just enough to make it 4 together. So each round takes 4 sticks away, and the last one is clever's. If clever finds 12, 8 or 4 on the table, the plan can't work. Then <code>pile % 4</code> is 0, and <code>or 1</code> takes one stick and waits for a mistake.</p>`],
["5. A new player, made from two old ones", `<p>A medium level is missing. <code>sleepy</code> takes 1 until 8 sticks are left. Then it wakes up and plays like clever:</p>
<pre><code class="py">def careful(pile):
    return 1

def clever(pile):
    return pile % 4 or 1

def sleepy(pile):
    return clever(pile) if pile &lt;= 8 else careful(pile)

[sleepy(pile) for pile in (13, 11, 7, 3)]  # -&gt; [1, 1, 3, 3]</code></pre>
<p>You can try it out without a game, as the last line does. And <code>play</code> stays as it is. Even a person can join: a function that returns <code>int(input())</code> keeps to the same agreement.</p>`],
["6. Everybody against everybody", `<p>All the players are called in the same way, so two short loops let them all play against each other. Each of them plays six games: against the three others, once as the first player and once as the second. This is how many they win:</p>
<table class="trace"><tr><th>player</th><th>as first</th><th>as second</th><th>of 6</th></tr>
<tr><td>careful</td><td>1</td><td>0</td><td>1</td></tr>
<tr><td>greedy</td><td>1</td><td>0</td><td>1</td></tr>
<tr><td>sleepy</td><td>2</td><td>2</td><td>4</td></tr>
<tr><td>clever</td><td>3</td><td>3</td><td>6</td></tr></table>
<p>Clever wins every game, and sleepy loses only to clever. So you have a good order for the levels, and you found it without a change to the game. But try other numbers before you trust it: with 15 sticks, greedy wins more games than sleepy.</p>`],
["7. What it costs, and what to test", `<p>Whoever reads <code>play</code> sees <code>now(pile)</code>, and has to look somewhere else to learn what happens there. With two ways that never change, an <code>if</code> is easier to read.</p>
<p>The choice itself doesn't disappear. Make it once, where the user picks a level, with a dict such as <code>{"easy": careful, "hard": clever}</code>. A wrong word then gives a KeyError at once.</p>
<p>Test each player alone: <code>clever(6)</code> must be 2, and <code>greedy(2)</code> must be 2, not 3. Then test the game with a player that breaks the rules, such as <code>lambda pile: 5</code>. It must be refused.</p>`]]},
faq:[
["What if one strategy needs more information than the others?", `<p>All of them have to be called in the same way, so you can't add an argument for just one. There are two ways out. Give the value to this strategy when you make it, such as <code>surge(factor=2)</code>. Or hand every strategy one object that holds everything, such as the whole order, and each takes what it needs.</p>`],
["My strategy has a setting, such as 10 or 20 percent. Do I need a class?", `<p>Not for a single value, because a function can make a function: <code>def percent(p): return lambda total: total * p / 100</code>. You write the rule once, and <code>percent(10)</code> and <code>percent(20)</code> are both ready to hand in. A class reads better when there are several settings, several methods, or something to remember between two calls.</p>`],
["What is the difference between a strategy and a factory?", `<p>A factory <b>makes</b> an object. A strategy <b>does</b> a job in one of several ways. They often work together: a factory turns the word "clever" from the settings into the right strategy. From then on the game uses it, and doesn't know where it came from.</p>`],
["May a strategy remember something between two calls?", `<p>Yes. Then make it an object with its own attributes, for example a player that counts how often the other one took 3, and hand in its method: <code>play(13, clever, player.take)</code>. But give each game a new object. If two games share one, they also share its memory, and each disturbs the other. A plain function without memory can be shared by everybody.</p>`],
["What if the caller doesn't care which strategy is used?", `<p>Offer a default: <code>def ship_cost(kg, how=standard)</code>. Then simple callers don't have to think about it, and the others can still choose. <code>sorted</code> does the same: without a <code>key</code>, it compares the items themselves.</p>`]],
myth:[
["Strategies that can be swapped must all give the same result", `They must be called in the same way and give the same <i>kind</i> of answer. The answer itself may differ. Two ways to sort numbers give the same list, and one is faster. Two price rules give two prices. Both are Strategy.`],
["Strategy is just another word for polymorphism", `Polymorphism is the tool: one call, and each object answers in its own way. Strategy is one use of it: a step is taken out of a job and handed in as a part. A circle that works out its own area is polymorphism without Strategy, because nobody picks the formula for it.`],
["If the strategy changes while the program runs, it must be the State pattern", `What counts is who changes it. You switch the computer player from easy to hard in the middle of a game: that is still Strategy, because the change comes from outside. With State, the object moves on by itself.`],
["Every option should become a strategy", `If only a number is different, keep it a number. "10 percent off" and "20 percent off" are one rule with two values. A strategy is worth it when the <i>way</i> to the answer is different, such as "10 percent off" and "the cheapest item is free".`]]});
// ==== lld.decorator ====
MORE({id:"lld.decorator",
wk:{t:"Sign it, then cut it: two wrappers around a text message",
h:`<p>Mia coaches a football team and informs the parents by text message. Her phone service takes at most 20 characters at a time and refuses anything longer. (Real ones take more. This way, the example stays short.) She has two wishes: her name at the end, and long texts cut into parts that fit. Some messages need one of the two, some need both. Today she writes <code>Training is at 6, not at 5</code>. What do the parents get?</p>`,
steps:[
["1. The obvious way: a class for each mix", `<pre><code class="py">import textwrap

class Phone:
    def __init__(self):
        self.sent = []
    def send(self, text):
        if len(text) &gt; 20:
            raise ValueError("too long: " + text)
        self.sent.append(text)

class SignedPhone(Phone):
    def send(self, text):
        super().send(text + " - Mia")

class SplitPhone(Phone):
    def send(self, text):
        for part in textwrap.wrap(text, 20):
            super().send(part)

class SignedSplitPhone(Phone):
    def send(self, text):
        for part in textwrap.wrap(text + " - Mia", 20):
            super().send(part)

phone = SignedSplitPhone()
phone.send("Training is at 6, not at 5")
phone.sent  # -&gt; ['Training is at 6,', 'not at 5 - Mia']</code></pre>
<p>(<code>textwrap.wrap</code> cuts a text between words, into lines of at most 20 characters.) It works. But the third class says again what the first two say. With a third wish, it would be seven classes, one for each mix. And if the club uses a second phone service as well, you need them all once more for that one.</p>`],
["2. What do the wishes have in common?", `<p>Each wish is a small job <b>around</b> <code>send</code>. Change the text, then send it. Or cut it, then send each part. Neither of them needs to know how the sending works.</p>
<p>So make each wish an object of its own. It has a method <code>send(text)</code>, just like the phone. And it carries one thing along: <b>the next object that can send</b>. We call it <code>inner</code>.</p>
<p>Is <code>inner</code> the phone, or is it another wish? The object doesn't know, and it never asks. That is why you can put them into each other.</p>`],
["3. The code", `<pre><code class="py">import textwrap

class Phone:                  # stands for the real service
    def __init__(self):
        self.sent = []
    def send(self, text):
        if len(text) &gt; 20:
            raise ValueError("too long: " + text)
        self.sent.append(text)

class Signed:
    def __init__(self, inner, name):
        self.inner, self.name = inner, name
    def send(self, text):
        self.inner.send(f"{text} - {self.name}")

class Split:
    def __init__(self, inner, size):
        self.inner, self.size = inner, size
    def send(self, text):
        for part in textwrap.wrap(text, self.size):
            self.inner.send(part)

phone = Phone()
sender = Signed(Split(phone, 20), "Mia")
sender.send("Training is at 6, not at 5")
phone.sent  # -&gt; ['Training is at 6,', 'not at 5 - Mia']</code></pre>
<p>Read <code>Signed(Split(phone, 20), "Mia")</code> from the inside out: the phone, Split around it, and Signed around both. For a message that needs only the name, take <code>Signed(phone, "Mia")</code>. <code>Phone</code> stays as it was, and nobody inherits from it.</p>`],
["4. Trace it", `<p>Each row is one call of <code>send</code>, in the order in which they happen:</p>
<table class="trace"><tr><th>object</th><th>gets this text</th><th>characters</th></tr>
<tr><td>Signed</td><td>Training is at 6, not at 5</td><td>26</td></tr>
<tr><td>Split</td><td>Training is at 6, not at 5 - Mia</td><td>32</td></tr>
<tr><td>Phone</td><td>Training is at 6,</td><td>17</td></tr>
<tr><td>Phone</td><td>not at 5 - Mia</td><td>14</td></tr></table>
<p>The outer layer gets the call first. It adds the name and passes on 32 characters. Split makes two calls out of one, and both texts fit.</p>`],
["5. The same two, the other way round", `<p>Now somebody writes <code>Split(Signed(phone, "Mia"), 20)</code>. The classes are the same, and each of them does its job.</p>
<table class="trace"><tr><th>object</th><th>gets this text</th><th>characters</th></tr>
<tr><td>Split</td><td>Training is at 6, not at 5</td><td>26</td></tr>
<tr><td>Signed</td><td>Training is at 6,</td><td>17</td></tr>
<tr><td>Phone</td><td>Training is at 6, - Mia</td><td>23: too long</td></tr></table>
<p>The part fitted when Split made it. Then Signed made it longer, and the phone refuses it. The error also ends the loop in Split, so the second part is never tried. The parents get nothing.</p>
<p>So ask what each wrapper <b>promises</b>. Split promises that no text is too long. A wrapper that changes the text afterwards can break this promise. That is why Split has to sit right next to the phone.</p>
<p>Or does Mia want her name under <i>each</i> part? Then this order is the right one, but Split must leave room for the name. With 14 in place of 20, the parents get <code>Training is at - Mia</code> and <code>6, not at 5 - Mia</code>. The order is not a detail. It decides what the stack does.</p>`],
["6. A third wish is a third class", `<p>Sometimes Mia presses the button twice, and everybody gets the message twice.</p>
<pre><code class="py">class NoRepeat:
    def __init__(self, inner):
        self.inner, self.last = inner, None
    def send(self, text):
        if text == self.last:
            return
        self.inner.send(text)
        self.last = text

class FakePhone:              # only writes down what it gets
    def __init__(self):
        self.sent = []
    def send(self, text):
        self.sent.append(text)

fake = FakePhone()
sender = NoRepeat(fake)
for text in ["6, not 5", "6, not 5", "Bring water"]:
    sender.send(text)
fake.sent  # -&gt; ['6, not 5', 'Bring water']</code></pre>
<p>No old class was opened. And you see that a wrapper may also <b>not</b> pass a call on. A cache does the same when it knows the answer already.</p>
<p>Where does it go? On the outside: <code>NoRepeat(Signed(Split(phone, 20), "Mia"))</code>. Right next to the phone, it would see part 1, part 2, part 1, part 2. No two neighbours are the same, so everything would still go out twice.</p>`],
["7. What it costs, and what to test", `<p>Each layer adds a method call or two. Next to sending a message, that is nothing. The real price is paid by whoever reads the code: <code>sender.send(text)</code> doesn't show what will happen. So build the stack in one place, where everybody can find it.</p>
<p>Test each wrapper alone, around a fake phone as in step 6. Then test the whole stack with a text of exactly 20 characters, which no longer fits with the name. Test an empty text: the parents get a message with nothing but a name. Do you want that? And test a long link. A word of more than 20 characters has to be cut in the middle, and then nobody can open the link.</p>`]]},
faq:[
["Is Python's <code>@decorator</code> the same thing as the Decorator pattern?", `<p>The idea is the same, the moment is different. With <code>@log</code> you wrap a function where it is written, and from then on everybody gets the wrapped one. With the pattern, you wrap one object while the program runs: this client gets a cache, and the one next to it doesn't. An object usually has several methods, too, and its wrapper has to offer them all. If an interviewer says "decorator", ask which of the two is meant.</p>`],
["My object has twenty methods. Do I have to pass on all of them by hand?", `<p>Only once. Write a base class that passes every method on to <code>self.inner</code>. Each wrapper inherits from it and changes only what it needs. In Python, one method can catch all the rest: <code>def __getattr__(self, name): return getattr(self.inner, name)</code>. Python calls it for every name that the wrapper doesn't have. Special methods are the exception: <code>len(wrapper)</code> fails until you write <code>__len__</code> yourself.</p>`],
["What happens if the object inside calls one of its own methods?", `<p>The wrapper doesn't notice. Say a client has <code>get_all(ids)</code>, and it calls <code>self.get(i)</code> for each one. <code>self</code> is the client, not the wrapper around it. So your cache is never asked, and every call goes over the network. A wrapper sees only what comes in from outside. If that hurts, give the wrapper a <code>get_all</code> of its own, which uses its own <code>get</code>.</p>`],
["My cache layer has a <code>clear()</code>. How do I reach it under the other layers?", `<p>Keep a name for it while you build the stack: first <code>cache = Cached(client)</code>, then <code>api = Logged(cache)</code>. The program works with <code>api</code>, and whoever has to empty the cache gets <code>cache</code>. Don't dig for it with <code>api.inner</code>. That breaks as soon as somebody adds a layer or changes the order.</p>`],
["When should I leave this pattern out?", `<p>Ask whether anybody needs the object <i>without</i> the extra. If every message is always signed, write the name into the class, and you have one thing less to understand. Wrappers are worth it when one caller needs the cache and another one doesn't, when the extras come in different mixes, or when you can't change the class because it belongs to a library.</p>`]],
myth:[
["A decorator has to inherit from the class that it wraps", `It needs the same methods, not the same parent. (In Java, both usually implement one interface.) Inheriting from the real class can even be risky. If you forget to pass on <code>save</code>, the wrapper runs the <code>save</code> that it has inherited, on data of its own. There may be no error at all, and the object inside never hears of it.`],
["Once the object is wrapped, everybody gets the new behaviour", `Only those who hold the wrapper. Whoever still has the old object calls it directly, past the cache and past the log. So wrap it in the place where it is made, and hand out nothing but the finished stack.`],
["The layers do their work one after the other", `They are nested. The outer layer is still in the middle of its work while the inner one runs. So a timer outside a retry measures all the tries together, with the waiting in between. Inside the retry, it measures each try alone.`],
["The class inside isn't touched, so nothing can break", `Its callers still get something new. A cache can hand out yesterday's price. A retry around a payment can charge somebody twice: the first try went through, and only the answer got lost. So test the whole stack, not just the new layer.`]]});
// ==== lld.state ====
MORE({id:"lld.state",
wk:{t:"The alarm is off, and 20 seconds later the siren starts",
h:`<p>A home alarm has a sensor on the front door and a keypad in the hall. When the door opens, 30 seconds start to run. If the right code is typed in that time, the alarm is off. If not, the siren starts. Tonight you come home, open the door and type the code after 10 seconds. The alarm says "off". 20 seconds later the siren starts. How can that happen, and how do you build an alarm that can't do it?</p>`,
steps:[
["1. The obvious way: three flags", `<p>The program in this alarm keeps three notes, each of them yes or no. <code>armed</code>: the alarm is on and watches the door. <code>waiting</code>: the 30 seconds are running. <code>ringing</code>: you hear the siren.</p>
<pre><code class="py">class Alarm:
    def __init__(self):
        self.armed = True         # it watches the door
        self.waiting = False      # the 30 seconds are running
        self.ringing = False
    def door(self):               # the door opens
        if self.armed:
            self.waiting = True
    def code(self):               # the right code is typed
        self.armed = not self.armed
        self.ringing = False
    def time_up(self):            # the 30 seconds are over
        if self.waiting:
            self.ringing = True

home = Alarm()
home.door()
home.code()
home.time_up()
home.armed, home.ringing  # -&gt; (False, True)</code></pre>
<table class="trace"><tr><th>event</th><th>armed</th><th>waiting</th><th>ringing</th></tr>
<tr><td>door</td><td>yes</td><td>yes</td><td>no</td></tr>
<tr><td>code</td><td>no</td><td>yes</td><td>no</td></tr>
<tr><td>time_up</td><td>no</td><td>yes</td><td>yes</td></tr></table>
<p>Look at the second row. The alarm is off, and it is still waiting for the code. <code>code()</code> should have cleared <code>waiting</code> too, and nobody thought of it.</p>`],
["2. One word instead of three notes", `<p>Three flags can be mixed in 2 × 2 × 2 = 8 ways. Only four of them make sense: off, on, waiting for the code, ringing. The other four are nonsense, and tonight the alarm was in two of them.</p>
<p>You could repair <code>code()</code>. But with every new event, somebody has to think of all the flags again.</p>
<p>So carry along one single thing: a word that says where the alarm is right now. That is its <b>state</b>. "Off, but still waiting" can't happen any more, because there is no way to write it down.</p>`],
["3. Fill in every box", `<p>Now make a grid. On the left is where the alarm is, at the top is what happens, and in the box is where it goes. This is the <b>transition table</b>. (<code>time</code> means that the 30 seconds are over.)</p>
<table><tr><th>state</th><th>code</th><th>door</th><th>time</th></tr>
<tr><td>off</td><td>on</td><td>off</td><td>off</td></tr>
<tr><td>on</td><td>off</td><td>waiting</td><td>on</td></tr>
<tr><td>waiting</td><td>off</td><td>waiting</td><td>ringing</td></tr>
<tr><td>ringing</td><td>off</td><td>ringing</td><td>ringing</td></tr></table>
<p>Four states and three events make 12 boxes, and each box is a question. What if the door opens while the siren is on? Many answers are boring: the state stays the same. Write them down too, because then you know that you haven't forgotten one.</p>
<p>The box in the first row on the right is the one that was missing tonight. The time is up, but the alarm is off already. So it stays off.</p>`],
["4. The code", `<pre><code class="py">NEXT = {
    "off":     {"code": "on", "door": "off", "time": "off"},
    "on":      {"code": "off", "door": "waiting", "time": "on"},
    "waiting": {"code": "off", "door": "waiting", "time": "ringing"},
    "ringing": {"code": "off", "door": "ringing", "time": "ringing"},
}

class Alarm:
    def __init__(self, state="off"):
        self.state = state
    def handle(self, event):
        self.state = NEXT[self.state][event]
        return self.state

home = Alarm("on")
evening = ["door", "code", "time"]
[home.handle(e) for e in evening]  # -&gt; ['waiting', 'off', 'off']</code></pre>
<p>The same evening, and no siren. All the rules are in the table, and there is no <code>if</code>. An event that the table doesn't know, such as <code>"dor"</code>, gives a KeyError, and the state stays as it was.</p>
<p>In the lesson's first example, the keys are pairs, such as <code>("placed", "pay")</code>. That is the same kind of table, written in another way.</p>`],
["5. How did you get out this morning?", `<p>Before you sell this alarm, walk through a whole day with your finger on the grid. The last column shows what we want:</p>
<table class="trace"><tr><th>what happens</th><th>4 states</th><th>5 states</th></tr>
<tr><td>you type the code</td><td>on</td><td>leaving</td></tr>
<tr><td>you go out</td><td>waiting</td><td>leaving</td></tr>
<tr><td>time is up</td><td>ringing</td><td>on</td></tr>
<tr><td>you come home</td><td>ringing</td><td>waiting</td></tr>
<tr><td>you type the code</td><td>off</td><td>off</td></tr></table>
<p>With four states, the siren starts while you are on your way to the bus. For the alarm, going out and coming home are the same event: the door opens. When the same event in the same state has to mean two different things, there is usually a <b>state missing</b>.</p>
<p>Here it is <code>leaving</code>: the code leads back to off, the door changes nothing, and when the time is up, the alarm is on. In the program, that is one new row and one changed box: the code now leads from off to leaving.</p>`],
["6. What has to be done on the way", `<p>A table only says where to go. The clock and the siren need somebody who turns them on and off. Tie that to the <b>state</b> that you enter, not to the event:</p>
<pre><code class="py">NEXT = {
    "off":     {"code": "leaving", "door": "off", "time": "off"},
    "leaving": {"code": "off", "door": "leaving", "time": "on"},
    "on":      {"code": "off", "door": "waiting", "time": "on"},
    "waiting": {"code": "off", "door": "waiting", "time": "ringing"},
    "ringing": {"code": "off", "door": "ringing", "time": "ringing"},
}
ENTER = {"off": "all off", "leaving": "start clock", "on": "watch",
         "waiting": "start clock", "ringing": "siren"}

class Alarm:
    def __init__(self, state="off"):
        self.state, self.done = state, []
    def handle(self, event):
        new = NEXT[self.state][event]
        if new != self.state:
            self.state = new
            self.done.append(ENTER[new])

home = Alarm("on")
for event in ["door", "door", "time", "code"]:
    home.handle(event)
home.done  # -&gt; ['start clock', 'siren', 'all off']</code></pre>
<p>Whoever gets to off turns everything off. No event can forget it any more. And look at the <code>if</code>: a burglar opens the door twice, but the clock starts only once. If it started again each time, it would be enough to move the door every 20 seconds, and there would never be a siren.</p>
<p>Not all work fits this rule. If somebody cancels an order, the money goes back only if the order was paid before. Such work belongs to one single box of the grid, not to the state "cancelled".</p>`],
["7. What it costs, and what to test", `<p>An event costs two or three lookups in a dict, so O(1). The real price is the grid: ten states and ten events make 100 boxes. With flags, the same 100 questions are there too, only nobody shows them to you.</p>
<p>Test each box: a loop can go through all 15. Then test whole stories: a normal day, a burglar, and somebody who types the code and changes their mind.</p>
<p>And test this one: you come home, type the code, and type it again at once because you have to leave again. The clock from the door is still running. If "all off" doesn't stop it, it ends your 30 seconds too early.</p>`]]},
faq:[
["A snack machine takes one coin, then two, then three. Is each amount a state of its own?", `<p>You could do it like that, but every higher price would need more states. Keep two things apart. The state says what may happen now, for example "waiting for money". The amount is only a number, so it gets a field of its own. The two meet in a <b>guard</b>, a condition for one step: the event "choose" leads on only if the amount is at least the price. Wrong codes at the home alarm work the same way: count them, and let the guard ask if this is the third one.</p>`],
["Should an event that isn't allowed raise an error, or do I ignore it?", `<p>Ask who sent it. Somebody who wants to cancel a parcel that has arrived needs an answer, so raise an error with a clear sentence. A door sensor or a late timer can't do anything with an error. Ignore its event, and write it into the log. One thing is the same in both cases: check first, and leave the state as it was.</p>`],
["The message \"paid\" arrives twice for one order. Is that an error?", `<p>Often it isn't. A payment service that gets no answer can't know whether its message arrived, so it usually sends the message again. If you reply with an error, it may go on and on. So reply "yes, done" and change nothing: no second parcel, no second email. But compare the number of the payment first. Two <i>different</i> payments for one order are a real problem, and a person should look at it.</p>`],
["An order has a payment and a delivery. Is that one state machine or two?", `<p>If each of them moves on without the other, make it two. With one machine, you need a state for every pair: paid and packed, paid and sent, paid back and sent. Three states of payment and four of delivery make up to 12. With two fields you have 3 + 4 = 7, in two small tables. Then write down the rules that connect them, for example: nothing is sent before the payment is "paid".</p>`],
["Who decides which state comes next: the object or the state itself?", `<p>Both ways are common. With a table, the object looks it up, and you see all the moves in one place. With a class for each state, the state itself usually names the next one. That helps when the answer needs a calculation, such as "after the third wrong code". The price is that the whole picture is spread over many classes. So draw it, and keep the drawing next to the code. (In Strategy, neither of them decides: somebody outside picks.)</p>`]],
myth:[
["After 24 hours without a payment, the order cancels itself", `A state machine only moves when an event comes in, and time alone doesn't send one. Something has to do that: a timer, or a job that looks for old orders every few minutes. Without it, the order stays "new" for ever.`],
["The state tells you what has happened before", `It only says where the object is now. A cancelled order may have been paid before, or not. If that matters later, for example because the money has to go back, keep a history, or make two states out of the one.`],
["Once you have a state field, yes/no flags are forbidden", `A flag is fine if it has nothing to do with the state. "Gift wrap" can be yes or no for any order, new or sent. Flags become a trap when two of them can contradict each other, or when the code has to ask them what is allowed next.`],
["Everything that has a status needs a state machine", `If nothing depends on it, it is just a label. You can mark a photo "holiday" or "family", and change that at any time. A table is worth it when the state decides what may happen next.`]]});
