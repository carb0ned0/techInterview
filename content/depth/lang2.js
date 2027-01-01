// ==== lang.jvm ====
MORE({id:"lang.jvm",
wk:{t:"The map shows Kim's number, but it can't find Kim",
h:`<p>A sports club gives out shirts with numbers. The program keeps them in a <code>HashMap</code>, from player to number. A player has a name and a team, because two teams can both have a Kim. In autumn, Kim moves up from team U14 to U16, and the program changes the team. From then on, <code>shirts.get(kim)</code> returns <code>null</code>. But if you print the map, there it is: <code>Kim U16=7</code>. How can that be?</p>`,
steps:[
["1. The obvious way: change the team", `<pre><code>Player kim = new Player("Kim", "U14");
shirts.put(kim, 7);
shirts.get(kim);     // 7

kim.team = "U16";
shirts.get(kim);     // null
shirts.size();       // Kim still counts</code></pre>
<p>It is the same object all the time. And <code>Player</code> has both methods, <code>equals</code> and <code>hashCode</code>, and both use the name and the team. So the contract is kept, and still the map can't find Kim. To see why, you have to know where it looks.</p>`],
["2. Where does a HashMap look?", `<p>A plain list of pairs would have found Kim. It compares with every entry, one after the other, and with 100,000 players that is slow. A HashMap looks in <b>one place</b> only. It has numbered buckets, 16 at first, and works out the right one from the key:</p>
<ol><li><code>hashCode()</code> makes a number out of the key. Here, that is 31 × the hash of the name + the hash of the team.</li><li>The map mixes the upper half of its bits into the lower half.</li><li>The last 4 bits are the number of the bucket, 0 to 15.</li></ol>
<p>Only inside this bucket does it compare the keys. This is what happens for three players:</p>
<table class="trace"><tr><th>put</th><th>hash</th><th>bucket</th></tr>
<tr><td>Kim U14</td><td>2421865</td><td>13</td></tr><tr><td>Ben U14</td><td>2149933</td><td>13</td></tr><tr><td>Lea U16</td><td>2447442</td><td>7</td></tr></table>
<p>Kim and Ben share bucket 13. That is normal. Inside the bucket, the map compares the whole hash codes first, and these two differ. Only if they are the same does it ask <code>equals</code>.</p>`],
["3. Trace the search", `<p>Every row is about Kim. In the second one, the program changes the team.</p>
<table class="trace"><tr><th>step</th><th>hash</th><th>bucket</th><th>gets</th></tr>
<tr><td>get U14</td><td>2421865</td><td>13</td><td>7</td></tr><tr><td>now U16</td><td>2421867</td><td>-</td><td>-</td></tr>
<tr><td>get U16</td><td>2421867</td><td>15</td><td>null</td></tr><tr><td>get U14</td><td>2421865</td><td>13</td><td>null</td></tr></table>
<p>With the new team, Kim has a new hash code. But nobody tells the map, so the entry stays in bucket 13. The next search goes to bucket 15, and that one is empty.</p>
<p>What about the last row, a search with a new <code>Player("Kim", "U14")</code>? It goes to the right bucket and meets the entry. But now <code>equals</code> says no, because the player in there belongs to U16. So now no key finds this entry, neither the old one nor the new one. You only see it when you go through the whole map.</p>`],
["4. What has to stay the same?", `<p>Everything that <code>hashCode</code> and <code>equals</code> use, as long as the key is in the map. There are three ways to make sure of that:</p>
<ul><li><b>Take it out first.</b> Remove Kim, change the team, put Kim back. That works, but whoever changes a player has to know every map and every set that Kim is in.</li>
<li><b>A key that can't change.</b> With <code>record Player(String name, String team)</code>, the line <code>kim.team = "U16"</code> doesn't even compile. A new team needs a new object.</li>
<li><b>A key that doesn't need to change.</b> Give every member a number, and use that as the key. It stays the same when Kim changes the team, or even the name. This is usually the best way.</li></ul>`],
["5. The code, as a small model", `<p>This is Java's method in Python, only smaller: for example, the map doesn't grow, and <code>put</code> doesn't replace an old number. Like the real one, it keeps the hash code in the entry, and compares that first.</p>
<pre><code class="py">def java_hash(text):  # as String.hashCode() does it
    h = 0
    for ch in text:
        h = (31 * h + ord(ch)) % 2**32
    return h

class Player:
    def __init__(self, name, team):
        self.name, self.team = name, team

    def hash_code(self):
        h = 31 * java_hash(self.name) + java_hash(self.team)
        return h % 2**32

    def equals(self, other):
        return (self.name, self.team) == (other.name, other.team)

class HashMap:
    def __init__(self):
        self.buckets = [[] for _ in range(16)]

    def bucket(self, h):
        return self.buckets[(h ^ (h &gt;&gt; 16)) % 16]

    def put(self, key, value):
        h = key.hash_code()
        self.bucket(h).append((h, key, value))

    def get(self, key):
        h = key.hash_code()
        for old_h, old_key, value in self.bucket(h):
            if old_h == h and old_key.equals(key):
                return value

shirts, kim = HashMap(), Player("Kim", "U14")
shirts.put(kim, 7)
before = shirts.get(kim)
kim.team = "U16"
after = shirts.get(kim)
old_key = shirts.get(Player("Kim", "U14"))

before, after, old_key  # -&gt; (7, None, None)</code></pre>`],
["6. The same trap elsewhere", `<p>A Java <code>HashSet</code> is a HashMap inside, so <code>contains(kim)</code> goes wrong in the same way. Python's dicts and sets work like this, too. That is why a list can't be a key there: it could change. An object of your own class can be a key. If its <code>__hash__</code> uses the name and the team, it can get lost like Kim. With <code>@dataclass(frozen=True)</code>, Python writes this method for you, and nobody can change the object by accident.</p>`],
["7. Cost, and the cases to test", `<p>A search takes one hash code and a look into one bucket: O(1) on average, however many players there are. When a map is more than three quarters full, it doubles its buckets, so that they stay short.</p>
<ul><li><b>Two keys in one bucket.</b> Kim and Ben must both be found.</li>
<li><b>An equal key that is another object.</b> <code>shirts.get(new Player("Lea", "U16"))</code> must find Lea's number. If somebody forgets <code>hashCode</code>, it doesn't.</li>
<li><b>Put Kim in again after the change</b>, without taking the old entry out. Now the same player is in the map twice, and <code>size()</code> is wrong.</li></ul>`]]},
faq:[
["Can a method change the object that I hand over?", `<p>Yes, the object, but not your variable. Java hands over everything by value, and for an object, this value is a <b>reference</b>. So the method gets a copy of the reference, and both lead to the same object. <code>p.team = "U16"</code> changes your object. <code>p = new Player("Ben", "U14")</code> only points the method's own copy at another object, and you don't notice anything. It is like handing over a pointer in C.</p>`],
["Why does <code>==</code> sometimes work for texts, and sometimes not?", `<p>For objects, <code>==</code> asks: is it the same object? It doesn't look at the content. Two equal texts in your source code share one object, so <code>==</code> happens to be true. A text that a user has typed is a new object, and <code>==</code> is false. <code>Integer</code> has the same trap: 127 and 127 are the same object, 128 and 128 normally aren't. So the bug passes the test with small numbers. Compare with <code>equals</code>.</p>`],
["My container has 2 GB, and so does the heap. Why is it killed?", `<p>Because the heap isn't everything. The JVM also needs memory for its classes, for the stacks of its threads, for the machine code from the JIT, and for the collector itself. Together that is more than 2 GB, and the system stops the container. So give the heap only a part of it, for example with <code>-XX:MaxRAMPercentage=75.0</code>. Then watch how much the whole process takes, not only the heap.</p>`],
["How do I spare my users the slow first minute?", `<p>Let the new server run before it gets visitors. Send it typical requests until the busy methods are compiled. Only then give it real traffic, a little at first. You can also shorten the start itself: with class data sharing (CDS), the JVM reads its classes from a prepared file. If a program has to be fast from the first moment, as with many small cloud functions, compile it in advance with GraalVM.</p>`],
["Do I still need a thread pool with virtual threads?", `<p>Not to save threads. A virtual thread costs little, so start a new one for each task and let it end afterwards. But a pool often had a second job: with 20 threads, never more than 20 tasks used the database at once. That limit is gone now, so set it yourself, with a <code>Semaphore</code>. And for long calculations, virtual threads bring nothing. What counts there is the number of processor cores.</p>`]],
myth:[
["JavaScript is a small version of Java", `They share a part of the name and some of the syntax, such as the curly brackets. JavaScript got its name in 1995, when Java was new and much talked about. Java checks the types when it compiles, and runs on the JVM. JavaScript finds out about types only while it runs, in a browser or in Node.js.`],
["An object in a <code>final</code> variable can't change", `Only the variable is fixed. After <code>final List&lt;String&gt; names = new ArrayList&lt;&gt;()</code>, you can't put another list into <code>names</code>, but <code>names.add("Kim")</code> still works. If the content has to stay as it is, use <code>List.copyOf(names)</code>, which refuses every change.`],
["<code>volatile</code> makes a counter safe for several threads", `It makes sure that each thread sees the newest value. But <code>count++</code> is three steps: read, add 1, write. Two threads can both read 5, and both write 6. Then one of the two is lost. Take an <code>AtomicInteger</code>, or a lock around all three steps.`],
["A <code>.class</code> file runs on every JVM", `Only if the JVM is new enough. Compile with Java 21, and a JVM 17 refuses the file with an <code>UnsupportedClassVersionError</code>. The other way round, it normally works: a new JVM still runs old files. If your code has to run on an older one, compile with <code>javac --release 17</code>.`]]});
// ==== lang.rust ====
MORE({id:"lang.rust",
wk:{t:"Three ways out of one function: who frees the message?",
h:`<p>A messenger app gets an encrypted message, a block of raw bytes on the heap. The function <code>receive</code> decrypts it, and the readable text gets a block of its own. If the key is wrong, that fails. If the text is spam, it is thrown away. Otherwise it goes into the inbox and stays there. Who gives the two blocks back, and when?</p>`,
steps:[
["1. The obvious way: free by hand", `<pre><code>int receive(char *raw, int size,
            struct List *inbox) {
    char *text = decrypt(raw, size);
    if (!text) {  // wrong key
        free(raw);
        return -1;
    }
    if (is_spam(text)) {
        free(text);
        free(raw);
        return 0;
    }
    add(inbox, text);  // keeps it
    free(raw);
    return 0;
}</code></pre>
<p>This is C, and it is right. But the function has three ways out, and you have to think about each of them. Forget <code>free(raw)</code> after the wrong key, and some memory is lost with every such message. Add a <code>free(text)</code> at the end, "to be safe", and the inbox leads to memory that is gone. A C compiler normally says nothing in either case.</p>`],
["2. The same function in Rust", `<pre><code>fn receive(raw: Vec&lt;u8&gt;, inbox: &amp;mut Vec&lt;String&gt;)
    -&gt; Result&lt;(), Error&gt; {
    let text = decrypt(&amp;raw)?;
    if is_spam(&amp;text) {
        return Ok(());
    }
    inbox.push(text);
    Ok(())
}</code></pre>
<p>Here are the three ways out again. The <code>?</code> leaves the function at once if <code>decrypt</code> has failed, and hands on the error. The <code>return</code> is for spam. The third one is the end. (<code>Vec&lt;u8&gt;</code> is a list of bytes. <code>Ok(())</code> means: done, and there was no error.) You don't see a single <code>free</code>, and still every block is freed in time. How does the compiler know where?</p>`],
["3. What to carry along: who owns something?", `<p>The compiler goes through the function without running it. On the way, it keeps a list of the variables that own something:</p>
<ul><li>A new value puts its variable on the list. <code>raw</code> is on it from the start: its type has no <code>&amp;</code>, so the caller has given it away for good.</li>
<li><code>&amp;raw</code> and <code>&amp;text</code> only lend. The list stays as it is.</li>
<li><code>inbox.push(text)</code> gives the text away for good. Now the inbox owns it, so <code>text</code> comes off the list. This is a <b>move</b>.</li>
<li>At every way out, the compiler adds code that frees what is on the list, the newest first. In Rust, this is called <b>drop</b>.</li></ul>`],
["4. Trace the list", `<table class="trace"><tr><th>line</th><th>list</th><th>frees</th></tr>
<tr><td>start</td><td>raw</td><td>-</td></tr><tr><td>? leaves</td><td>raw</td><td>raw</td></tr>
<tr><td>let text</td><td>raw text</td><td>-</td></tr><tr><td>return</td><td>raw text</td><td>text raw</td></tr>
<tr><td>push(text)</td><td>raw</td><td>-</td></tr><tr><td>the end</td><td>raw</td><td>raw</td></tr></table>
<p>These are exactly the places where the good C version has its <code>free</code>. But here, nobody had to find them. And if somebody adds a fourth way out next year, it gets the right ones as well.</p>`],
["5. The code", `<p>The list answers a second question, too: may this line still use the text? If the name isn't on the list any more, the text has moved, and that is a mistake.</p>
<pre><code class="py">def check(function):
    owned, frees = [], []
    for what, name in function:
        if what == "new":
            owned.append(name)
        elif what == "out":
            frees.append(" ".join(reversed(owned)))
        elif name not in owned:
            return f"error: {name} has moved"
        elif what == "move":
            owned.remove(name)
    return frees

receive = [
    ("new", "raw"), ("lend", "raw"), ("out", "?"),
    ("new", "text"), ("lend", "text"), ("out", "return"),
    ("move", "text"), ("out", "the end"),
]
good = check(receive)

# somebody prints the text after the push
bad = check(receive[:-1] + [("lend", "text")])

good, bad  # -&gt; (['raw', 'text raw', 'raw'], 'error: text has moved')</code></pre>
<p>One walk through the lines, and no message has ever been received.</p>`],
["6. And who frees the inbox?", `<p>Not <code>receive</code>. It has only borrowed the inbox: that is what <code>&amp;mut</code> says. That is why the inbox isn't on its list. It belongs to a variable somewhere else, say in <code>main</code>. So the owners form a tree: this variable owns the inbox, and the inbox owns the texts. When the scope of the variable ends, the inbox goes, and so do all the texts in it. If you take out one message and don't keep it, only this text is freed.</p>`],
["7. Cost, and the cases to test", `<p>While the program runs, nothing has to be searched for. It frees the same blocks as the good C version. The price is that the owner must be clear at every line. If several parts need the same text, and you can't say which one is finished last, take <code>Rc</code> or <code>Arc</code>. They count their owners while the program runs.</p>
<ul><li><b>Moved in one branch only</b>, as in <code>if important { inbox.push(text); }</code>. Is <code>text</code> still on the list after that? It depends on the message. So the program keeps a small note while it runs, and looks at it at the end. (No later line may use <code>text</code>, whatever the note says.)</li>
<li><b>Moved in a loop.</b> In the second round, the text has already gone. The compiler refuses this.</li>
<li><b>A panic in the middle.</b> Normally, Rust then goes through the list as well, and frees everything on its way out.</li></ul>`]]},
faq:[
["What is the difference between <code>String</code> and <code>&amp;str</code>?", `<p>A <code>String</code> owns its text. The text lies on the heap, it can grow, and it is freed with its owner. A <code>&amp;str</code> only looks at a text that belongs to somebody else: it is an address and a length. It can look at a whole <code>String</code>, at a part of one, or at a text from your source code. So a function that only reads should take <code>&amp;str</code>: then it works with all of them. If you want to keep the text, for example in a struct, take a <code>String</code>.</p>`],
["Why may I still use <code>a</code> after <code>let b = a</code> if it's a number, but not if it's a <code>String</code>?", `<p>Because a number leaves nothing to clear away. All its bytes are in the variable itself, so a copy is complete, and both can live on. A <code>String</code> doesn't hold the text itself, but its address on the heap. If <code>a</code> and <code>b</code> both kept this address, both would free the same block. So the text moves to <code>b</code>. Types that are copied like a number are called <code>Copy</code>: for example <code>i32</code>, <code>bool</code>, <code>char</code> and shared references.</p>`],
["What does <code>'a</code> mean, and do I have to write it everywhere?", `<p>It is a name for a stretch of the program: how long a reference may be used. Mostly the compiler works that out alone. It needs your help, for example, when a function gets two references and returns one of them, such as the longer of two texts. To which of the two does the result belong? <code>fn longer&lt;'a&gt;(x: &amp;'a str, y: &amp;'a str) -&gt; &amp;'a str</code> says: use it only while both are there. This makes nothing live longer. It only describes how things are.</p>`],
["Is it bad style to use <code>clone()</code>?", `<p>No. It makes a real second copy, and for a short text now and then, nobody will notice. Often it saves you from a complicated solution. It hurts with big data, or in a loop that runs a million times. Then borrow with <code>&amp;</code>, or move the value. One exception is good to know: <code>clone()</code> on an <code>Rc</code> or <code>Arc</code> doesn't copy the data. It only counts one more owner.</p>`],
["When is Rust the wrong choice?", `<p>When you don't need what it is good at. It pays off where speed matters or memory is short, where pauses hurt, or where a mistake opens a security hole: in browsers, databases and small devices. The price is your time: you have to learn the rules, compiling takes longer, and the first version is ready later. A normal web service mostly waits for its database. There, Go, Java or Python is often the better choice.</p>`]],
myth:[
["If it compiles, it can't crash", `In normal code, the compiler proves that memory is used correctly. It doesn't prove that your list has an item number 10. <code>v[10]</code> on a list with 3 items leads to a panic, and so does <code>unwrap()</code> on <code>None</code>. That stops the thread, and in the main thread the whole program, but without broken memory. With <code>v.get(10)</code>, you get an <code>Option</code> and can deal with it.`],
["<code>unsafe</code> switches the borrow checker off", `It only allows a few more things, such as following a raw pointer or calling a C function. References are checked in there as strictly as before. The word means: I have checked something here that the compiler can't. So keep these blocks small, and write down why they are right.`],
["<code>let b = a</code> copies the whole text", `For a <code>String</code>, only three numbers are copied: the address, the length, and how much room there is. That is 24 bytes on a 64-bit computer, for five letters and for five million. The text itself stays where it is. You only get a second text if you ask for one, for example with <code>clone()</code>.`],
["Ownership is only about memory", `It works for everything that has to be given back. When the owner's scope ends, a file is closed, and a lock is opened for the next thread. In Python you need <code>with</code> for that, and in Go <code>defer</code>. In Rust it happens by itself, on every way out.`]]});
// ==== lang.wasm ====
MORE({id:"lang.wasm",
wk:{t:"How do you hand a text to a function that only takes numbers?",
h:`<p>The website of a school hides phone numbers in messages: every digit becomes a star. The function for that, <code>hide</code>, was written in C years ago, and now it runs as Wasm. The message is <code>Zoë 4711</code>. How does this text get into the module, and how does it come out again?</p>`,
steps:[
["1. The obvious way: just call it", `<pre><code>hide("Zoë 4711");</code></pre>
<p>There is no error, and nothing happens. <code>hide</code> takes two whole numbers with 32 bits, of the type <code>i32</code>. So JavaScript tries to make a number out of the text. That gives <code>NaN</code>, "not a number", and as an <code>i32</code> this becomes 0. The second number is missing, and that gives 0 as well. The text never arrives.</p>
<p>In its basic form, Wasm only knows numbers: whole ones, and ones with a decimal point. It has no type for a text.</p>`],
["2. Meet in the memory", `<p>There is one place that both sides can reach: the memory of the module, its <b>linear memory</b>. The module sees a long row of bytes, and the page sees an array of bytes. So put the text there, and hand over two numbers: <b>where</b> it begins, and <b>how many bytes</b> it has. C does it in the same way, with a pointer and a length.</p>
<pre><code>const data = new TextEncoder().encode(text);
const at = malloc(data.length);
new Uint8Array(memory.buffer).set(data, at);

hide(at, data.length);

const view = new Uint8Array(
    memory.buffer, at, data.length);
const result = new TextDecoder().decode(view);
free(at);</code></pre>
<p><code>memory</code>, <code>malloc</code> and <code>free</code> come from the module, too: it <b>exports</b> them, just like <code>hide</code>. The page asks for room, copies the text there, and calls <code>hide</code>. Then it reads the same bytes again and makes a text out of them.</p>`],
["3. Trace the memory", `<p>The <code>TextEncoder</code> writes UTF-8. There, the letters A to Z, the digits and the space take one byte each, and the ë takes two. Let's say that <code>malloc</code> has returned 1024:</p>
<table class="trace"><tr><th>address</th><th>character</th><th>before</th><th>after</th></tr>
<tr><td>1024</td><td>Z</td><td>90</td><td>90</td></tr><tr><td>1025</td><td>o</td><td>111</td><td>111</td></tr>
<tr><td>1026</td><td>ë, 1 of 2</td><td>195</td><td>195</td></tr><tr><td>1027</td><td>ë, 2 of 2</td><td>171</td><td>171</td></tr>
<tr><td>1028</td><td>space</td><td>32</td><td>32</td></tr><tr><td>1029</td><td>4</td><td>52</td><td>42</td></tr>
<tr><td>1030</td><td>7</td><td>55</td><td>42</td></tr><tr><td>1031</td><td>1</td><td>49</td><td>42</td></tr><tr><td>1032</td><td>1</td><td>49</td><td>42</td></tr></table>
<p>The digits 0 to 9 have the numbers 48 to 57, and 42 is the star. All other bytes stay as they are, also the two halves of the ë. So the page reads <code>Zoë ****</code>.</p>`],
["4. The mistake: letters aren't bytes", `<p>How many bytes does the text have? <code>text.length</code> says 8, one for each character. But in memory there are 9. With <code>hide(at, text.length)</code>, the function stops one byte too early, and the page shows <code>Zoë ***1</code>. The last digit of the number is still there.</p>
<p>With "Anna 4711", everything is fine, because each of its characters takes one byte. So this mistake easily gets through the tests. Count after the encoding: <code>data.length</code>.</p>`],
["5. The code, as a small model", `<p>Here is the same thing in Python. <code>hide</code> sees nothing but bytes, and <code>page</code> does the copying.</p>
<pre><code class="py">memory = bytearray(65_536)  # of the module

def hide(at, size):         # inside the module
    for i in range(at, at + size):
        if 48 &lt;= memory[i] &lt;= 57:
            memory[i] = 42

def page(text, size=None):  # outside
    data = text.encode("utf-8")
    at, end = 1024, 1024 + len(data)
    memory[at:end] = data
    hide(at, len(data) if size is None else size)
    return memory[at:end].decode("utf-8")

text = "Zoë 4711"
right = page(text)
wrong = page(text, size=len(text))

right, wrong  # -&gt; ('Zoë ****', 'Zoë ***1')</code></pre>`],
["6. Who writes all this?", `<p>Usually a tool: <code>wasm-bindgen</code> for Rust, <code>Emscripten</code> for C and C++. It makes a JavaScript file next to the module, the <b>glue code</b>, and there you can hand over a text after all. But it helps to know what goes on in there, because two mistakes come up again and again:</p>
<ul><li><b>The memory has grown.</b> When the module gets more memory, the old array in JavaScript is suddenly empty. So make a new <code>Uint8Array</code> after each call.</li>
<li><b>Nobody frees the text.</b> The garbage collector of JavaScript doesn't look into the memory of the module. What you have got from <code>malloc</code>, you have to give back.</li></ul>`],
["7. Cost, and the cases to test", `<p>The text is copied on the way in and on the way out: O(n). For one message, you won't notice that. But in a million calls with three letters each, nearly all the time goes into copying and calling. So hand over many messages at once.</p>
<ul><li><b>A digit at the end, and an ë or a smiley before it.</b> Without such a test, the mistake from step 4 is easy to miss. (Most smileys take 4 bytes, and <code>length</code> says 2.)</li>
<li><b>An empty text.</b> Nothing may change.</li>
<li><b>A wrong length.</b> If the memory has 65,536 bytes, <code>hide(65530, 10)</code> would run past its end. Wasm stops that with an error, a <b>trap</b>. But if the function only runs into the next text in the same memory, Wasm says nothing.</li></ul>`]]},
faq:[
["Java has had bytecode for a long time. What is different about Wasm?", `<p>The idea is the same: one format for all computers, and a virtual machine that turns it into machine code. The difference is what the format knows. Java bytecode knows classes, objects and a garbage collector. Wasm began with only numbers and a row of bytes, like a real processor. That is why C and Rust fit in so well. (Newer versions can handle objects, too.) And a Java program may normally open your files, while a Wasm module starts without any rights.</p>`],
["In which language do I write a Wasm module?", `<p>In a normal one. Its compiler then makes the module, and hardly anybody writes Wasm by hand. C, C++ and Rust give small files, because they need little besides your own code. Go, C# and Python bring more along: a garbage collector, for example, or a whole interpreter. That makes the file bigger, and the first visit slower. For a single fast function on a web page, people often take Rust or C.</p>`],
["Will Wasm replace Docker containers?", `<p>Not in general. A container packs a whole program with its files, and there it can do nearly everything that a normal program can. But each image is built for one kind of processor. A Wasm module is usually smaller, starts faster and doesn't care about the processor. But it can do less: it only has the functions that its host gives it, and many libraries don't work there yet. So plugins and small functions suit Wasm, and whole services usually stay in containers.</p>`],
["Can a Wasm module use several processor cores?", `<p>Yes, but not by itself. Every thread needs a Web Worker of its own, and all of them share one memory. Browsers only allow this if the server sends special headers with the page, which shut it off from other sites. Without them, you can still start a copy of the module in each worker, but every copy has a memory of its own. And if a module calculates on the main thread for a long time, the page doesn't react to clicks, just as with JavaScript. So put long work into a worker.</p>`]],
myth:[
["Wasm is always much faster than JavaScript", `Browsers compile JavaScript to machine code, too, while it runs. For a short calculation, both are often close. The strength of Wasm is an even speed: the types are fixed in advance, so the browser has less to guess. But every call from outside costs a little, and copying data costs more. So measure before you rewrite something.`],
["In a <code>.wasm</code> file, my code and my keys are hidden", `Everybody who opens the page can download the file. Tools turn it back into readable instructions, and texts in it, such as a password, can be found without much effort. What has to stay secret belongs on your server.`],
["In the sandbox, a bug in a C library does no harm", `The sandbox protects the computer and the rest of the page. Inside the module, the old danger is still there: a text that is too long still overwrites what lies next to it. Then the module gives wrong results, and the page believes them. So keep such libraries up to date, too.`],
["A <code>.wasm</code> file runs everywhere", `The instructions do, if the browser or runtime is new enough. But a module also needs the functions that it imports. If it was made for a web page, it asks for help from its own JavaScript file, and a server runtime such as Wasmtime doesn't have that. WASI exists so that modules and runtimes agree on one set of functions.`]]});
