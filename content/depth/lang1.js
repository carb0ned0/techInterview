// ==== lang.interpreter ====
MORE({id:"lang.interpreter",
wk:{t:"One price rule, many parcels: read it every time, or once?",
h:`<p>A parcel service keeps its price rule as a line of text, so that the office can change it without a programmer: <code>times 2, plus 5, minus 1</code>. In words: 2 euros per kilo, 5 euros for the trip, and 1 euro off for paying online. Three parcels weigh 3, 1 and 4 kilos. What does each of them cost, and how often does the program have to read the rule?</p>`,
steps:[
["1. The obvious way: read a step, do it", `<p>Take the first parcel, 3 kilos. Read the first step, "times 2". Look up what "times" means, turn the text "2" into a number, and calculate: 6. Then read the next step. After three steps you have the price: 10 euros. For the next parcel, start again at the beginning of the rule.</p>
<p>A program that works like this is an <b>interpreter</b>. It needs no preparation. And if the office changes the rule at noon, the next parcel already gets the new price.</p>`],
["2. Count the reading", `<table class="trace"><tr><th>kilos</th><th>it reads</th><th>so far</th><th>new?</th></tr>
<tr><td>3</td><td>times 2</td><td>6</td><td>yes</td></tr><tr><td>3</td><td>plus 5</td><td>11</td><td>yes</td></tr><tr><td>3</td><td>minus 1</td><td>10</td><td>yes</td></tr>
<tr><td>1</td><td>times 2</td><td>2</td><td>no</td></tr><tr><td>1</td><td>plus 5</td><td>7</td><td>no</td></tr><tr><td>1</td><td>minus 1</td><td>6</td><td>no</td></tr>
<tr><td>4</td><td>times 2</td><td>8</td><td>no</td></tr><tr><td>4</td><td>plus 5</td><td>13</td><td>no</td></tr><tr><td>4</td><td>minus 1</td><td>12</td><td>no</td></tr></table>
<p>The prices are right: 10, 6 and 12 euros. But only the first three readings told the program something new. The other six found out the same things again. And reading is the slow part: cut the text into pieces, look up a word, turn a text into a number. The calculation itself is one small step.</p>`],
["3. What changes, and what stays?", `<p>The weight is different for every parcel. The <b>meaning of the rule</b> is the same for all of them. So split the work. Go through the rule <b>once</b>, before the first parcel comes, and write down what each step means:</p>
<table class="trace"><tr><th>it reads</th><th>it writes down</th></tr>
<tr><td>times 2</td><td>mul 2</td></tr><tr><td>plus 5</td><td>add 5</td></tr><tr><td>minus 1</td><td>sub 1</td></tr></table>
<p><code>mul</code>, <code>add</code> and <code>sub</code> are ready-made functions from Python's module <code>operator</code>. All they do is calculate, so nothing is left to look up or to convert. This part is a <b>compiler</b>: it turns a program into another form that is quicker to run. It hasn't calculated a single price yet.</p>`],
["4. Run the translated rule", `<table class="trace"><tr><th>kilos</th><th>mul 2</th><th>add 5</th><th>sub 1</th></tr>
<tr><td>3</td><td>6</td><td>11</td><td>10</td></tr><tr><td>1</td><td>2</td><td>7</td><td>6</td></tr><tr><td>4</td><td>8</td><td>13</td><td>12</td></tr></table>
<p>These are the same nine calculations, with the same prices at the end. But nobody looked at the text again. That makes 3 readings, not 9.</p>`],
["5. The code, both ways", `<pre><code class="py">from operator import add, mul, sub

MEANING = {"times": mul, "plus": add, "minus": sub}
readings = []

def read(step):  # the slow part
    readings.append(step)  # to count
    word, n = step.split()
    return MEANING[word], int(n)

def interpret(rule, value):
    for step in rule.split(", "):
        do, n = read(step)
        value = do(value, n)
    return value

def translate(rule):
    steps = [read(step) for step in rule.split(", ")]
    def run(value):
        for do, n in steps:
            value = do(value, n)
        return value
    return run

rule, parcels = "times 2, plus 5, minus 1", [3, 1, 4]
first = [interpret(rule, kg) for kg in parcels], len(readings)

readings.clear()
price = translate(rule)
second = [price(kg) for kg in parcels], len(readings)

first, second  # -&gt; (([10, 6, 12], 9), ([10, 6, 12], 3))</code></pre>
<p>Both versions use the same <code>read</code>. The only difference is <b>when</b> they call it: for every parcel, or once before all of them. <code>translate</code> gives back a new function, and that function no longer needs the text.</p>`],
["6. When is it worth it?", `<p>For n parcels and a rule with k steps, the interpreter reads n · k steps and the compiler only k. With 1,000 parcels that is 3,000 against 3. With a single parcel it is 3 against 3, so you gain nothing. Translating pays off when the same steps run again and again.</p>
<p>How far do real languages go? Our translated rule is still a list, and <code>run</code> goes through it step by step. CPython does the same with your program, and its list is called bytecode. A C compiler goes further: it writes instructions that the processor carries out itself, so no <code>run</code> is needed in between. A typical JIT begins with the list, and goes further only for the parts that run often.</p>`],
["7. The cases to test", `<ul><li><b>A typing mistake in the last step</b>, such as <code>mnius 1</code>. The interpreter has already done two calculations when it gets there. The compiler stops before the first parcel.</li>
<li><b>The office changes the rule at noon.</b> The interpreter reads the new text for the next parcel. The translated rule doesn't notice anything until you translate again.</li>
<li><b>An empty text.</b> <code>split</code> then gives one empty step, and both versions crash. Decide what an empty rule should mean.</li></ul>`]]},
faq:[
["The processor only understands machine code. So who runs my Python script?", `<p>The interpreter does. CPython is a program itself. Its core is written in C and compiled for your kind of computer. The processor runs that program, and your script is its data, as a song is data for a music player. That is why a script needs Python on the computer, while a program that was compiled to machine code needs no interpreter.</p>`],
["I changed my file while the program was running. Why does nothing happen?", `<p>Because Python isn't reading your file any more. At the start it compiled the whole file to bytecode, and since then it works with that. Stop the program and start it again. Some web tools watch your files and restart the program for you. Then it only looks as if the change had gone in by itself.</p>`],
["If Python is slow, why is it used for AI and big data?", `<p>Because the heavy work isn't done in Python. You tell a library such as NumPy to add up ten million numbers. That is a single call, and the loop behind it is compiled C code. It gets slow when you write that loop yourself and Python has to handle every number.</p>`],
["TypeScript turns into JavaScript, not into machine code. Is that a compiler?", `<p>Yes. A compiler translates a program from one language into another, and the result doesn't have to be machine code. <code>javac</code> makes bytecode out of Java, and <code>tsc</code> makes JavaScript out of TypeScript. When the result is again a language that people write themselves, many call the tool a <b>transpiler</b>.</p>`],
["Can I give my script to somebody who has no Python?", `<p>Yes. A tool such as PyInstaller packs your script, the packages it needs and a Python interpreter together. But inside, the same interpreter does the same work, so the program doesn't get faster. It does get big, and you have to pack it once for each operating system.</p>`]],
myth:[
["An interpreter turns my program into machine code, line by line", `It makes no machine code out of your program. It reads an instruction and does the work with its own code, which was ready before your program started. Only a JIT writes new machine code for your program while it runs.`],
["A slow program must be rewritten in a compiled language", `First measure where the time goes. If your program mostly waits for a database or for the network, it would wait just as long in C. And a better algorithm often gains more than a faster language.`],
["My Python script runs on every computer", `Only where a suitable version of Python and the same packages are installed. Some packages, such as NumPy, contain machine code, so each kind of system needs its own build of them. Your script is portable, but the things it needs may not be.`],
["The same bytecode runs everywhere", `It needs the right virtual machine. Bytecode from Python 3.9 doesn't run in Python 3.12, because the instructions are different. Java promises more: a new JVM still runs class files that are many years old.`]]});
// ==== lang.compiler ====
MORE({id:"lang.compiler",
wk:{t:"A photo search that understands \"and\" and \"or\"",
h:`<p>In a photo app, every photo has tags:</p>
<table><tr><th>photo</th><th>tags</th></tr><tr><td>1</td><td>beach, ball</td></tr><tr><td>2</td><td>snow</td></tr><tr><td>3</td><td>snow, dog</td></tr><tr><td>4</td><td>beach</td></tr></table>
<p>You type <code>beach or snow and dog</code> into the search box. Which photos should come up? This line is a tiny program, and it goes through the same first stages as a big one.</p>`,
steps:[
["1. The obvious way: from left to right", `<p>Take one word after the other, and keep a list of the photos that fit so far:</p>
<table class="trace"><tr><th>it reads</th><th>photos</th></tr>
<tr><td>beach</td><td>1 4</td></tr><tr><td>or snow</td><td>1 2 3 4</td></tr><tr><td>and dog</td><td>3</td></tr></table>
<p>Only photo 3 is left. Where are the beach photos? In SQL, in Python and in most other languages, <code>and</code> holds its neighbours more tightly than <code>or</code>, as × does compared with +. This is called <b>precedence</b>, and our search box keeps to it. So the line means: all beach photos, and also the snow photos with a dog. That is 1, 3 and 4. Going from left to right is the same mistake that turns <code>2 + 3 * 4</code> into 20.</p>`],
["2. First cut, then build a tree", `<p>So don't look for photos while you are still reading. First find out what belongs together. The <b>lexer</b> cuts the text into tokens, and here every word is one token. Then the <b>parser</b> builds a tree out of them:</p>
<pre><code>      or
     /  \\
beach    and
        /   \\
     snow   dog</code></pre>
<p>Now the order is in the shape. The <code>and</code> hangs below the <code>or</code>, so it has to be answered first. Whoever gets this tree no longer needs a rule about what comes first.</p>`],
["3. One function for each strength", `<p>How do you build this tree in one pass? Write one function for each strength:</p>
<ul><li><code>both</code> takes care of <code>and</code>. It takes one tag. As long as an <code>and</code> follows, it takes the next tag, too. When something else comes, it hands back its finished piece.</li>
<li><code>either</code> takes care of <code>or</code>. It never takes a tag itself. It asks <code>both</code> for a piece. As long as an <code>or</code> follows, it asks for one more.</li></ul>
<p>So every <code>and</code> is finished before <code>either</code> goes on. All they have to carry along is the place in the text: which token comes next?</p>`],
["4. Trace the parser", `<table class="trace"><tr><th>token</th><th>who takes it</th><th>piece in hand</th></tr>
<tr><td>beach</td><td>both</td><td>beach</td></tr><tr><td>or</td><td>either</td><td>beach or …</td></tr>
<tr><td>snow</td><td>both</td><td>snow</td></tr><tr><td>and</td><td>both</td><td>snow and …</td></tr>
<tr><td>dog</td><td>both</td><td>(snow and dog)</td></tr><tr><td>the end</td><td>either</td><td>(beach or (snow and dog))</td></tr></table>
<p>The third row is the important one. <code>either</code> is waiting for a piece, and <code>both</code> has taken <code>snow</code>. But <code>both</code> doesn't hand over <code>snow</code> yet, because it sees an <code>and</code> coming. That is how <code>and</code> gets its neighbours first. (The brackets only show what belongs together.)</p>`],
["5. From the tree to the photos", `<p>Now go through the tree from the bottom up. The app keeps a list for each tag. <code>and</code> keeps what is in both lists, <code>or</code> puts two lists together:</p>
<table class="trace"><tr><th>piece</th><th>photos</th></tr>
<tr><td>beach</td><td>1 4</td></tr><tr><td>snow</td><td>2 3</td></tr><tr><td>dog</td><td>3</td></tr>
<tr><td>(snow and dog)</td><td>3</td></tr><tr><td>(beach or (snow and dog))</td><td>1 3 4</td></tr></table>
<p>We carry out the tree at once, as an interpreter does. A compiler would write these five rows down as instructions, for somebody else to carry out later.</p>`],
["6. The code", `<pre><code class="py">PHOTOS = {"beach": {1, 4}, "snow": {2, 3}, "dog": {3}}

def parse(text):
    tokens = text.split()[::-1]  # pop() takes the next one

    def comes(word):
        return tokens and tokens[-1] == word

    def either():
        piece = both()
        while comes("or"):
            tokens.pop()
            piece = ("or", piece, both())
        return piece

    def both():
        piece = tokens.pop()
        while comes("and"):
            tokens.pop()
            piece = ("and", piece, tokens.pop())
        return piece

    return either()

def find(tree):
    if isinstance(tree, str):
        return PHOTOS[tree]
    word, left, right = tree
    if word == "or":
        return find(left) | find(right)
    return find(left) &amp; find(right)

sorted(find(parse("beach or snow and dog")))  # -&gt; [1, 3, 4]</code></pre>
<p>Put + in place of <code>or</code>, × in place of <code>and</code>, and numbers in place of tags. Then you have the core of the calculator that interviewers like to ask for.</p>`],
["7. Cost, and the cases to test", `<p>The parser takes every token once: O(n) for n tokens. Now type something wrong, and see which stage finds it:</p>
<ul><li><code>beach or</code>: the parser. It wants one more tag, and the text is over.</li>
<li><code>baech</code>: not the parser, because a tag may stand there. Only looking it up shows that nobody has used this tag.</li>
<li><code>snow dog</code>: nobody, and that is a fault in our code. It hands back <code>snow</code> and never looks at the rest. A real parser checks at the end that no token is left over.</li></ul>
<p>And brackets? The lexer has to cut them off as tokens of their own. When <code>both</code> wants a tag and meets a "(", it calls <code>either</code> for the inside, and then takes the ")".</p>`]]},
faq:[
["Does an interpreter need a lexer and a parser too?", `<p>Yes, if it starts from your text. Before you can carry out a text, you have to understand it, so the first half is the same. The ways part after the tree: a compiler writes a translation, and an interpreter does what the tree says. CPython does a bit of both. It translates the tree into bytecode, and then it carries out the bytecode.</p>`],
["Why does the error point to a line where everything is right?", `<p>The parser reads from front to back and stops at the first token that can't stand there. Forget a closing bracket in line 2, and line 3 still counts as the inside, until something comes that doesn't fit there. So look at the line before as well. For brackets, Python has got better: since version 3.10 it shows you the one that was never closed.</p>`],
["The compiler is happy, but the linker says that a function is missing. How can that be?", `<p>A C compiler looks at one file at a time. Your code said that there is a function <code>area</code> somewhere, and that was enough. The linker joins the pieces, and now none of them has it. Usually a file or a library is missing in the build command, or the name is spelt in two ways. The line that calls <code>area</code> is usually fine.</p>`],
["Why isn't the optimiser always switched on?", `<p>It takes time, and while you are writing, you compile again and again. The result is also harder to debug. Lines have moved, small functions have been merged into others, and some variables no longer exist, so the debugger can't show them. That is why people work with a quick build and give an optimised one to the users. With GCC, that is <code>-O0</code> and, for example, <code>-O2</code>.</p>`],
["Who compiled the first compiler?", `<p>Nobody: the first ones were written by hand in machine code or assembly language. Today, the first compiler for a new language is usually written in another language. Later, many teams write a new one in the language itself and compile it with the old one. From then on, each version compiles the next. This is called <b>bootstrapping</b>.</p>`]],
myth:[
["If it compiles, it is correct", `The compiler checks that the text is allowed and that the types fit. It can't know what you wanted. <code>price - tax</code> compiles just as well as <code>price + tax</code>. A test shows you the difference.`],
["A compiler translates line by line", `It works on whole functions and often on whole files. One line can become many instructions, two lines can change places, and a line can vanish because nobody needs its result. Only the outcome has to stay the same.`],
["The optimiser turns a slow algorithm into a fast one", `It makes the single steps cheaper, and it may even replace a very simple loop by a formula. But it hardly ever finds a better method. Code that compares each name with all the others still does that afterwards, so O(n²) stays O(n²). Choosing a better method is your job.`],
["A clever regular expression can replace the parser", `For cutting out tokens it is the right tool. But a normal regular expression can't keep count of open brackets, so it can't handle brackets inside brackets at any depth. For that you need a stack, or functions that call each other.`]]});
// ==== lang.typing ====
MORE({id:"lang.typing",
wk:{t:"Find the type mistake without running the program",
h:`<p>A school works out how many people can sit in a room, and makes a label for its door:</p>
<pre><code>rows = 3
seats = 12
total = rows * seats
room = "A7"
label = room + total</code></pre>
<p>One line mixes a text and a number. You see it at once. But how can a tool find it, without running anything?</p>`,
steps:[
["1. The obvious way: run it and wait", `<p>In Python, the last line stops the program with a TypeError. So running it finds the mistake. But now put this line inside <code>if exam:</code>, because the door only gets a label on exam days. You try the program on a normal day, and all is well. On the day of the first exam it crashes.</p>
<p>Running only tests the lines that run, and only with the values that you have tried.</p>`],
["2. What to carry along: types, not values", `<p>To find the mistake, you don't have to know that the total is 36. It is enough to know that it is a <b>number</b>. So go through the lines once, from top to bottom, and note only the type of each name. If the right side is a value, you can see its type. If it is a calculation, you need a few rules: what may be mixed, and what comes out?</p>
<table><tr><th>left</th><th>sign</th><th>right</th><th>result</th></tr>
<tr><td>int</td><td>*</td><td>int</td><td>int</td></tr><tr><td>int</td><td>+</td><td>int</td><td>int</td></tr><tr><td>str</td><td>+</td><td>str</td><td>str</td></tr></table>
<p><code>int</code> is a whole number, and <code>str</code> is a text. A mixture that isn't in the table is a mistake.</p>`],
["3. Trace the check", `<table class="trace"><tr><th>name</th><th>right side</th><th>its type</th></tr>
<tr><td>rows</td><td>3</td><td>int</td></tr><tr><td>seats</td><td>12</td><td>int</td></tr><tr><td>total</td><td>int * int</td><td>int</td></tr>
<tr><td>room</td><td>"A7"</td><td>str</td></tr><tr><td>label</td><td>str + int</td><td>no rule</td></tr></table>
<p>There it is. And nobody has multiplied 3 by 12. The check doesn't need the values. So it can go through all the lines <b>before the program starts</b>, also those inside an <code>if</code>. That is <b>static</b> typing. Python asks the same question, but only <b>when a line runs</b>, with the values in its hands. That is <b>dynamic</b> typing.</p>`],
["4. One more rule, another language", `<p>Now add one row to the rules: <code>str + int</code> gives <code>str</code>. In words: turn the number into a text, without asking. Suddenly the last line is fine, and the label is "A736". JavaScript works like that.</p>
<p>So there is a second question: how many mixtures are in the table? With few, the language is <b>strong</b>: it refuses most mixtures. With many, it is <b>weak</b>: it usually finds something to do, even if you made a mistake.</p>`],
["5. The code", `<pre><code class="py">STRICT = {
    ("int", "*", "int"): "int",
    ("int", "+", "int"): "int",
    ("str", "+", "str"): "str",
}
LOOSE = STRICT | {("str", "+", "int"): "str"}

program = [
    ("rows", 3),
    ("seats", 12),
    ("total", "rows", "*", "seats"),
    ("room", "A7"),
    ("label", "room", "+", "total"),
]

def check(program, rules):
    types = {}
    for name, *right in program:
        if len(right) == 1:  # a value
            types[name] = type(right[0]).__name__
            continue
        a, sign, b = right   # a calculation
        mix = (types[a], sign, types[b])
        if mix not in rules:
            return f"{name}: {' '.join(mix)}"
        types[name] = rules[mix]
    return "fine"

strict = check(program, STRICT)
loose = check(program, LOOSE)

strict, loose  # -&gt; ('label: str + int', 'fine')</code></pre>
<p>It is the same function both times. Only the table of rules is different.</p>`],
["6. Two questions, four languages", `<p>What do real languages do with <code>"A7" + 36</code>? "Early" means before the program starts, and "late" means when the line runs.</p>
<table><tr><th>language</th><th>checks</th><th>answer</th></tr>
<tr><td>Go</td><td>early</td><td>refused</td></tr><tr><td>C</td><td>early</td><td>accepted: nonsense</td></tr>
<tr><td>Python</td><td>late</td><td>refused</td></tr><tr><td>JavaScript</td><td>late</td><td>accepted: "A736"</td></tr></table>
<p>All four combinations exist, so neither question answers the other. C is a surprise for many. It takes the place in memory where the text begins, and goes 36 places further. The compiler lets that through, at most with a warning.</p>`],
["7. Cost, and the cases to test", `<p>The check looks at every line once: O(n) for n lines, even if the program itself would run for hours.</p>
<ul><li><b>Two mistakes in one program.</b> Our check stops at the first one. A real one goes on. It treats <code>label</code> as "type unknown", so that one mistake doesn't lead to ten messages.</li>
<li><b>A name that was never set.</b> Our code crashes with a KeyError. A real check says that it doesn't know the name.</li>
<li><b>A wrong sum with the right types.</b> <code>rows + seats</code> passes, and the total is wrong. A check that only knows <code>int</code> can't see that.</li></ul>`]]},
faq:[
["Python turns <code>1 + 2.5</code> into 3.5. Isn't that a silent conversion?", `<p>Yes, a small one. Python turns the 1 into 1.0, because that is what people expect of numbers. "Strong" doesn't mean that nothing is ever converted. It means that there are only a few such rules, and that Python doesn't guess: it won't take a text for a number. So think of a scale from strict to loose, not of a switch.</p>`],
["Java counts as strong. Why does <code>\"5\" + 2</code> give \"52\" there?", `<p>Because Java has a special rule for the plus sign: if one side is a text, the other side is turned into text. That is handy for messages such as <code>"Page " + 7</code>. But Java doesn't turn a text into a number by itself: <code>"5" * 2</code> and <code>int n = "5";</code> don't even compile. One exception doesn't make a language weak.</p>`],
["Python compiles my file first. Why doesn't it find type mistakes then?", `<p>Because it checks the form, not the types. A name can hold anything, so for <code>a + b</code> the compiler can't know whether two numbers or two texts will come. It writes an instruction that means "add whatever is there", and the question is left for the moment when that runs. If you want an earlier answer, write type hints and use a checker such as mypy.</p>`],
["Is duck typing the same as structural typing?", `<p>The idea is the same: what counts is what an object can do, not what it is called. The difference is when you find out. With duck typing, Python calls <code>thing.speak()</code> while the program runs, and only then sees whether there is such a method. With structural typing, a compiler or a checker compares the methods before the program starts.</p>`],
["Are programs in statically typed languages faster?", `<p>Often, and the types are one of the reasons. If the compiler knows that both sides are whole numbers, it writes a single instruction for the addition. A dynamic language has to look at both values each time and then choose the right way to add. A JIT saves much of this work, because it watches which types turn up. Python's type hints don't help here: CPython doesn't use them for speed.</p>`]],
myth:[
["Dynamic languages have no types", `Every value has one, and Python knows it exactly: <code>type(5)</code> is <code>int</code>. It is the name that has no fixed type. If Python didn't know the types of the values, it couldn't refuse <code>"5" + 2</code>.`],
["Strong typing means that a variable keeps its type", `That is static typing. Python is strong, and still <code>x = 5</code> and then <code>x = "five"</code> is allowed. Strong is about mixing two values in one operation, not about what a name may hold.`],
["With static typing, a wrong type can't turn up while the program runs", `The compiler only sees your code. Data from outside, such as the answer of a server, comes later. If you tell TypeScript that it is a number, it believes you. If it is the text "5" after all, <code>count + 1</code> gives "51". So check such data when it comes in.`],
["Everybody means the same by strong and weak", `There is no exact definition. Some people say strong and mean static, others mean that the memory is safe. So in an interview, say what you mean: does the language convert values without being asked?`]]});
// ==== lang.paradigms ====
MORE({id:"lang.paradigms",
wk:{t:"The ticket test that fails every evening",
h:`<p>A swimming pool sells tickets: 4 euros for visitors under 16, and 8 euros for everybody else. From 18:00 on, every ticket costs half. The program also adds up the <b>takings</b>: all the money that comes in that day. There is one test: "a ticket for a 40-year-old costs 8 euros". In the morning it passes. In the evening it fails, although nobody has touched the code. Why?</p>`,
steps:[
["1. The obvious way: one function does it all", `<pre><code>takings = 0

def sell(age):
    global takings
    price = 4 if age &lt; 16 else 8
    if datetime.now().hour &gt;= 18:
        price = price // 2
    takings += price
    print("Ticket:", price)</code></pre>
<p>It is short, and it is right. But at 19:00 <code>sell(40)</code> says 4, and the test expects 8. And in the morning you can't test the evening price without faking the clock. Besides, every test adds money to <code>takings</code> that nobody has paid.</p>`],
["2. Look for what is hidden", `<p>The function seems to have one input, the age. Go through it line by line and ask two questions. What does this line use that isn't an argument? What does it change that isn't the result?</p>
<table><tr><th>line</th><th>uses</th><th>changes</th></tr>
<tr><td>full price</td><td>the age</td><td>nothing</td></tr><tr><td>half price?</td><td><b>the clock</b></td><td>nothing</td></tr>
<tr><td>add it up</td><td><b>the old takings</b></td><td><b>the takings</b></td></tr><tr><td>print it</td><td>the price</td><td><b>the screen</b></td></tr></table>
<p>So the clock is a second input, only a hidden one. That is why the same call gives two answers. A function with nothing hidden, neither in what it uses nor in what it changes, is a <b>pure</b> function.</p>`],
["3. Give every line the place that suits it", `<ul><li><b>Calculating</b> needs only its inputs. So hand over the hour as well: <code>price(age, hour)</code> is a pure function. This is the functional style.</li>
<li><b>Remembering</b> goes on all day, and there is a rule: the takings grow only when a ticket is sold. So an object keeps them. This is the object-oriented style.</li>
<li><b>Dealing with the outside world</b>, here the clock and the screen, stays in one small procedure at the edge. This is the procedural style.</li></ul>
<p>So you don't have to choose one style for the whole program. You choose one for each job.</p>`],
["4. The code", `<pre><code class="py">from datetime import datetime

def price(age, hour):  # calculates
    full = 4 if age &lt; 16 else 8
    return full // 2 if hour &gt;= 18 else full

class Desk:  # remembers
    def __init__(self):
        self.takings = 0

    def sell(self, age, hour):
        cost = price(age, hour)
        self.takings += cost
        return cost

def serve(desk, age):  # clock and screen
    hour = datetime.now().hour
    print("Ticket:", desk.sell(age, hour))

desk = Desk()
visitors = [(12, 10), (40, 17), (40, 18), (12, 19)]
sold = [desk.sell(age, hour) for age, hour in visitors]

sold, desk.takings  # -&gt; ([4, 8, 4, 2], 18)</code></pre>
<p>Only <code>serve</code> still looks at the clock. It has so little in it that there is hardly anything to get wrong.</p>`],
["5. Trace a whole day in one second", `<table class="trace"><tr><th>age</th><th>hour</th><th>price</th><th>takings</th></tr>
<tr><td>12</td><td>10</td><td>4</td><td>4</td></tr><tr><td>40</td><td>17</td><td>8</td><td>12</td></tr>
<tr><td>40</td><td>18</td><td>4</td><td>16</td></tr><tr><td>12</td><td>19</td><td>2</td><td>18</td></tr></table>
<p>This table comes out the same at ten in the morning and at midnight, because the hour is now an argument like any other. And if you make a new <code>Desk</code> for each test, no test can spoil the takings of another one.</p>`],
["6. The price of it, and the cases to test", `<p>The new version is longer, and every call needs one more argument. For a script that you run once, leave it as it was. The work pays off when you want to test something, or need it in a second place: the website can now show a price without selling a ticket.</p>
<p>Test both sides of each border: 15 and 16 years, 17 and 18 o'clock. Call <code>price</code> twice with the same values, and expect the same answer. Then sell one ticket, and check that the takings have grown by exactly its price.</p>
<p>And the declarative style? It comes in with a database. <code>SELECT SUM(price) FROM tickets WHERE hour &gt;= 18</code> says what you want to know, and leaves the way to the database.</p>`]]},
faq:[
["May a pure function change a list that it has made itself?", `<p>Yes. What counts is what others can see. A function may start with an empty list, fill it with <code>append</code> and return it. The same input still gives the same list, and nothing outside has changed. But don't touch a list that somebody has handed to you. If you need it in another form, make a copy first.</p>`],
["Is a function still pure if it uses a constant from outside?", `<p>Yes, as long as nobody ever changes the constant. With <code>TAX = 0.2</code> at the top of the file, <code>price * (1 + TAX)</code> always gives the same result for the same price. But if some other part of the program sets <code>TAX</code> to a new value, the same price suddenly gives another result. A value that can change belongs in the arguments.</p>`],
["<code>map</code> and <code>filter</code>, or a list comprehension?", `<p>In Python, many people prefer the comprehension: <code>[p / 2 for p in prices if p &gt; 20]</code>. <code>map</code> is short when the function already exists, as in <code>map(str.strip, lines)</code>. Watch out for one trap: <code>map</code> and <code>filter</code> give you values that you can go through only once. If you need them twice, write <code>list(map(…))</code>.</p>`],
["Which style should I use in a coding interview?", `<p>For an algorithm, mostly plain functions. Write a class when something lives on between two calls, as in a cache or a game. In a round about object-oriented design, for example a parking lot, classes are expected. In both, put each calculation into a small pure function: you can go through it out loud with one example. And be ready to say why you chose your style.</p>`]],
myth:[
["Side effects are bad", `Without them, nobody would notice that your program exists: no text on the screen, no saved file, no payment. The aim isn't to have none. Keep them in a few places where everybody can see them, and the rest stays easy to test.`],
["Object-oriented means inheritance", `The core is an object that keeps its own data and checks every change. Many good classes don't use inheritance at all. A deep family tree of classes often makes a program harder to change.`],
["If data can't be changed, everything has to be copied each time", `Not if the data is built for it. The new version can share everything that stays the same with the old one, because nobody will change it. In a balanced tree with a million entries, one new entry needs only about 20 new nodes. A Python tuple isn't built like that: to change one item, you have to build a whole new tuple.`],
["Functional code means <code>map</code>, <code>filter</code> and <code>lambda</code>", `Those are only tools. A <code>lambda</code> that appends to a list outside isn't functional at all. The question is a different one: does the result depend only on the input, and does everything else stay as it was?`]]});
// ==== lang.memory ====
MORE({id:"lang.memory",
wk:{t:"200 songs and 1,000 MB of memory: does it fit?",
h:`<p>With a voice message, you see a small picture of the sound. A music app draws such a picture for each of your 200 songs. For that it has to open the song, and an open song takes 40 MB in memory. The finished picture takes 1 MB. The app may use 1,000 MB. (These are example numbers.) Does it work?</p>`,
steps:[
["1. The obvious way: open them all, then draw", `<pre><code>def all_at_once(count):
    songs = [load(n) for n in range(count)]
    return [draw(song) for song in songs]</code></pre>
<p>First, all the songs are opened. That takes 200 × 40 = 8,000 MB. But with the 26th song the app is over its 1,000 MB, and it is stopped.</p>
<p>Would a bigger stack help? No. In the frame of <code>all_at_once</code> there are only references, such as <code>songs</code>, of a few bytes each. The songs themselves lie on the heap.</p>`],
["2. What has to be there at the same time?", `<p>To draw one picture, you need one song. The other 199 only wait and take up room. So don't ask how much the program opens in total. Ask how much is there at the same moment, at the highest point. This is called the <b>peak</b>.</p>
<p>It depends on when things go. Something on the heap may go as soon as no reference leads to it any more. But here the list <code>songs</code> leads to every song, until the whole function is over.</p>`],
["3. Let the stack do the clearing", `<p>So give each song a call of its own:</p>
<pre><code>def picture_of(n):
    song = load(n)
    picture = draw(song)
    return picture</code></pre>
<p>Now <code>song</code> is a name in the frame of this call. When the call returns, its frame goes, because the stack clears itself. With it goes the only reference to the song. Nobody can use these 40 MB any more, so they can be freed. The picture is different: it is handed back, and the list of the caller leads to it. So it stays.</p>`],
["4. Trace two songs", `<table class="trace"><tr><th>line</th><th>in the frame</th><th>heap, MB</th></tr>
<tr><td>load(1)</td><td>song</td><td>40</td></tr><tr><td>draw(song)</td><td>song, picture</td><td>41</td></tr><tr><td>return</td><td>no frame</td><td>1</td></tr>
<tr><td>load(2)</td><td>song</td><td>41</td></tr><tr><td>draw(song)</td><td>song, picture</td><td>42</td></tr><tr><td>return</td><td>no frame</td><td>2</td></tr></table>
<p>With each song, the heap goes up by 40 and down again. Only the pictures stay. So the highest point comes with the last song: 200 pictures and one song. That is 240 MB, and it fits.</p>`],
["5. The code, with a real measurement", `<pre><code class="py">import tracemalloc
MB = 1_000_000

def load(n):
    return bytes(40 * MB)  # stands for a song

def draw(song):
    return bytes(1 * MB)   # stands for its picture

def all_at_once(count):
    songs = [load(n) for n in range(count)]
    return [draw(song) for song in songs]

def picture_of(n):
    song = load(n)
    picture = draw(song)
    return picture

def one_by_one(count):
    return [picture_of(n) for n in range(count)]

def peak(job, count):
    tracemalloc.start()
    job(count)
    highest = tracemalloc.get_traced_memory()[1]
    tracemalloc.stop()
    return round(highest / MB)

peak(all_at_once, 10), peak(one_by_one, 10)  # -&gt; (410, 50)</code></pre>
<p>The module <code>tracemalloc</code> counts the memory that Python gets for its objects. These are the peaks for ten songs. For 200, they are 8,200 and 240.</p>`],
["6. Who frees the song, and when?", `<p>The frame has let go of the song. What happens next depends on the language:</p>
<table><tr><th>language</th><th>who frees it</th><th>when</th></tr>
<tr><td>C</td><td>you, with <code>free</code></td><td>where you write it</td></tr><tr><td>Rust</td><td>code that the compiler adds</td><td>at the end of the function</td></tr>
<tr><td>CPython</td><td>the count of references</td><td>at the end of the function</td></tr><tr><td>Java</td><td>the collector</td><td>in one of its next rounds</td></tr></table>
<p>So in C, <code>picture_of</code> needs one more line before the <code>return</code>. Without it, you are back at 8,200 MB, although all the frames are gone. In Java, some old songs may still lie there when the next one is opened. So the peak can be higher than 240 MB, but the collector runs before the memory is full.</p>`],
["7. Cost, and the cases to test", `<p>Both versions open each song once, so the work is the same. What changes is the peak. With n songs, it was 41n MB, and now it is n + 40 MB.</p>
<ul><li><b>A list that keeps the songs.</b> Somebody adds <code>recent.append(song)</code>, so that a song starts faster the second time. The frames still go, but this list leads to every song, and you are back at 8,200 MB. Keep the last five, not all of them.</li>
<li><b>One long recording.</b> If a song of 4 minutes takes 40 MB, a concert of 3 hours takes 1,800. Then one at a time isn't enough. Read it in pieces.</li>
<li><b>No songs at all.</b> The result is an empty list.</li></ul>`]]},
faq:[
["Is the heap a slower kind of memory?", `<p>No, both lie in the same main memory. What usually takes longer on the heap is getting room and giving it back. In C, for example, a free place that is big enough has to be found each time. On the stack, only one number moves. Reading can be slower too, but for another reason. The top of the stack is used all the time, so it is usually in the processor's cache. Objects on the heap often lie far apart, and then the processor has to wait for them.</p>`],
["Are my local variables safe when several threads run?", `<p>The variables normally are. Each thread has a stack of its own, so each call has its own <code>count</code>. But a variable can hold a reference, and the object behind it lies on the heap, which all threads share. If two threads have a reference to the same list, both change the same list. Then you need a lock, or a copy for each thread.</p>`],
["In C, how do I know whether I have to free what a function gives me?", `<p>Only from its description. C has no rule for it, so people have agreed on one: each piece of memory has an <b>owner</b>, and the owner frees it. <code>strdup</code> gives you a new copy of a text, and freeing it is your job. <code>getenv</code> only shows you a text that isn't yours, so you mustn't free it. If nobody frees it, that's a leak. If two do, that's a double free. Rust has turned this agreement into a rule that the compiler checks.</p>`],
["What does \"memory-safe\" mean?", `<p>In a memory-safe language, ordinary code can't use memory that isn't meant for it: no object that has been freed, and nothing behind the end of a list. Python and Java see to that while the program runs, and Rust does most of it when it compiles. In C and C++ it is up to you, and attackers look for such mistakes. A leak is something else. It wastes memory, but nobody reads or writes in the wrong place.</p>`],
["Do I decide where my data goes, or does the language?", `<p>In C, you do. A normal local variable stands in the frame, and <code>malloc</code> gets you room on the heap. Rust is similar, with <code>Box</code> and <code>Vec</code> for the heap. In Go, the compiler decides: what may have to outlive its call goes on the heap. In Python, you don't choose: a frame only holds references, never the objects themselves. You decide how many objects you make, and how long you hold on to them.</p>`]],
myth:[
["A stack overflow means that the recursion never ends", `Often, but not always. A correct recursion fails too, if the input is deeper than you expected. In C, one huge array in a local variable is enough. So look for a missing base case first. Then ask how deep your data can be.`],
["Handing a big list to a function copies it into the new frame", `In Python, Java and JavaScript, only the reference goes into the frame. It is as small for a million items as for three. The list stays where it is, on the heap. That is also why the function can change the caller's list.`],
["Memory that has been freed is empty", `In C, <code>free</code> only says that the block may be used again. The old content often stays there until something else is written over it. So reading it afterwards can go well for weeks, and then suddenly give nonsense. A password in it may still be there, too.`],
["No garbage collector means that you free memory by hand", `Not in Rust or Swift. Rust's compiler knows where the owner of a value goes out of scope, and puts the freeing there. Swift's compiler adds code that counts the references. You don't write <code>malloc</code> or <code>free</code>, but in Rust you do have to learn the rules about owning and borrowing.`]]});
// ==== lang.gc ====
MORE({id:"lang.gc",
wk:{t:"1,000 chat messages: how often does the collector look at the first one?",
h:`<p>A chat program handles one message after the other. For each one it makes four new objects: the raw data from the network, the cleaned-up text, a pop-up window, and an entry for the list <code>history</code>. A moment later, the first three are rubbish. The entry stays. Let's say that the collector runs after every message. After 1,000 messages, how many times has it looked at the entry of message 1?</p>`,
steps:[
["1. The obvious way: look at everything", `<p>After each message comes one round. The collector starts at the root, the variable <code>history</code>. It follows all the references and marks what it meets. Then it frees everything without a mark:</p>
<table class="trace"><tr><th>round</th><th>looks at</th><th>frees</th><th>so far</th></tr>
<tr><td>1</td><td>2</td><td>3</td><td>2</td></tr><tr><td>2</td><td>3</td><td>3</td><td>5</td></tr><tr><td>3</td><td>4</td><td>3</td><td>9</td></tr>
<tr><td>4</td><td>5</td><td>3</td><td>14</td></tr><tr><td>5</td><td>6</td><td>3</td><td>20</td></tr></table>
<p>In round 1, the collector looks at the list and at one entry. "So far" counts all the looks. Each round frees three objects. But each round looks at one more object than the round before, because the history grows. After 1,000 messages that makes 501,500 looks, and 1,000 of them were at the entry of message 1.</p>`],
["2. What does it find out again and again?", `<p>That message 1 is still there. It was there after message 2 and after message 3, and still the collector asks each time. But an object in this program is either gone after a moment, or it stays for a long time. Many programs are like that: most objects die young. This is called the <b>generational hypothesis</b>. And what has survived one round will probably survive the next one, too.</p>
<p>So look where the rubbish is: among the new objects.</p>`],
["3. Two groups, and a note", `<p>Sort the objects into two groups. New ones are <b>young</b>. What has survived a round is <b>old</b>. (Many real collectors wait for a few rounds.) A quick round looks only at the young ones and skips the old ones.</p>
<p>But there is a trap. The entry of message 2 is young, and what leads to it? Only <code>history</code>, and that is old. If the quick round skips <code>history</code>, it doesn't see this reference. So it frees the entry, although the chat still needs it.</p>
<p>That is why the program leaves a note each time it puts a reference into an old object: "this one leads to entry 2". This small extra step is called a <b>write barrier</b>, and the language adds it for you. A quick round starts at the roots and at the notes.</p>`],
["4. Trace the quick rounds", `<table class="trace"><tr><th>round</th><th>note</th><th>looks at</th><th>frees</th><th>old</th></tr>
<tr><td>1</td><td>entry 1</td><td>1</td><td>3</td><td>2</td></tr><tr><td>2</td><td>entry 2</td><td>1</td><td>3</td><td>3</td></tr><tr><td>3</td><td>entry 3</td><td>1</td><td>3</td><td>4</td></tr>
<tr><td>4</td><td>entry 4</td><td>1</td><td>3</td><td>5</td></tr><tr><td>5</td><td>entry 5</td><td>1</td><td>3</td><td>6</td></tr></table>
<p>"Old" is the number of old objects: the list and its entries. Now there is one look for each message, however long the history is. After 1,000 messages that makes 1,000 looks, not 501,500. And the collector has looked at the entry of message 1 only once, when it was young.</p>`],
["5. The code, both ways", `<pre><code class="py">from collections import Counter

def mark(heap, start, skip=()):
    seen, todo = set(), list(start)
    while todo:
        name = todo.pop()
        if name not in seen and name not in skip:
            seen.add(name)
            todo += heap[name]
    return seen

def chat(messages, quick):
    heap, roots, old = {"history": []}, ["history"], {"history"}
    looked = Counter()
    for n in range(1, messages + 1):
        young = {f"{kind} {n}" for kind in
                 ("data", "text", "popup", "entry")}
        heap |= {name: [] for name in young}
        heap["history"].append(f"entry {n}")
        notes = [f"entry {n}"]  # an old object has changed
        if quick:
            alive = mark(heap, roots + notes, skip=old)
            dead = young - alive
            old |= alive
        else:
            alive = mark(heap, roots)
            dead = heap.keys() - alive
        looked.update(alive)
        for name in dead:
            del heap[name]
    return looked["entry 1"], sum(looked.values()), len(heap)

chat(5, False), chat(5, True)  # -&gt; ((5, 20, 6), (1, 5, 6))</code></pre>
<p>The three numbers are the looks at entry 1, all the looks, and the objects that are left at the end. For 1,000 messages you get (1000, 501500, 1001) and (1, 1000, 1001). So both ways keep the same 1,001 objects.</p>`],
["6. Why a full round is still needed", `<p>One day somebody deletes half of the history. These entries are old, and a quick round never asks about old ones. So now and then, the collector has to look at everything after all: a <b>full round</b>. With millions of living objects, that takes much longer than a quick one. Long pauses, as in the opening problem, often come from such a round. That is why many modern collectors do most of this work while the program goes on.</p>`],
["7. Cost, and the cases to test", `<p>For n messages, full rounds need about n²/2 looks, and quick ones need n. The price is the extra step each time a reference is stored, and old rubbish that lies around until the next full round.</p>
<ul><li><b>A note is missing.</b> Then the collector frees an entry that is still in use. That is the worst mistake it can make. So check after each round that everything the roots lead to is still there.</li>
<li><b>Nothing dies young.</b> A program loads a huge word list and keeps every word. Then every quick round finds only survivors, and all its work frees nothing.</li>
<li><b>Fewer rounds.</b> A real collector doesn't run after every message. It waits until the room for young objects is full. By then, more of them have had time to die.</li></ul>`]]},
faq:[
["When does the collector run?", `<p>Usually not at fixed times, but when many new objects have been made. In Java, a quick round starts when the area for young objects is full. CPython frees most objects at once, because it counts the references. It only looks for cycles when enough new objects have come together. So a program that makes fewer objects also has fewer rounds.</p>`],
["Does the collector clear the stack, too?", `<p>No, the stack clears itself: when a call returns, its frame is gone. The collector only reads the stack, because many of the roots are there: the variables of the functions that are still running. So a function that runs for hours, such as the main loop of a server, can hold a big object for hours with one forgotten variable.</p>`],
["How can I remember an object without keeping it alive?", `<p>With a <b>weak reference</b>. It leads to the object, but the collector doesn't count it. When nothing else leads there, the object goes, and the weak reference leads to nothing. That is useful for a cache of pictures: as long as a page shows a picture, the cache can find it. After that, the cache alone doesn't keep it in memory. In Python, the module for this is <code>weakref</code>.</p>`],
["Should I reuse objects instead of making new ones?", `<p>Usually not. Small objects that die young cost a generational collector very little. Objects that you keep for later grow old, and every full round has to look at them. Reusing pays off when a new one is expensive to make: a thread, a database connection, a big buffer. Games do it as well, because there you can see even a short pause.</p>`],
["There are collectors with hardly any pauses. Why doesn't everybody use them?", `<p>Because you pay in another way. While such a collector works, your program goes on changing references. So it needs small extra steps when it reads or stores one, and the collector needs processor time and spare memory of its own. For a shop or a game, short pauses are worth that. A program that calculates all night doesn't mind a pause. What counts there is how soon the whole work is done.</p>`]],
myth:[
["An object is gone as soon as nobody can reach it", `Only where references are counted, as in CPython, and only if there is no cycle. A tracing collector finds it later, in one of its next rounds. Until then, it takes up room that nobody can use. That is why the memory of a Java program often goes up slowly and then drops in one step.`],
["Reference counting never causes a pause", `Let go of the last reference to a huge structure, and everything that only it led to is freed at that moment. With millions of objects, you can notice that. The advantage is a different one: it happens at a line you know, where the last reference goes.`],
["More memory makes the pauses shorter", `It makes them rarer. How long a full round takes depends mostly on how many objects are alive. If you use the new room to keep more of them, the pauses even get longer. To make them shorter, keep less, or take a collector that works while the program runs.`],
["A program with a garbage collector is always slower than one without", `Making objects can even be cheaper: often only a pointer moves, while <code>malloc</code> has to find a free place. The work of the collector comes later. With enough spare memory it has to run less often, and then the difference can be small.`]]});
// ==== lang.c ====
MORE({id:"lang.c",
wk:{t:"Half-time: two scores change places, but the first try does nothing",
h:`<p>In a sports hall, the scoreboard shows the goals of the team on the left and of the team on the right. After half-time the teams change sides, so the two numbers have to change places, too. In C, they are <code>int left = 3, right = 1;</code>, and a function <code>swap</code> should do it. How does a function get at variables that aren't its own?</p>`,
steps:[
["1. The obvious way: hand over the two numbers", `<pre><code>void swap(int a, int b) {
    int old = a;
    a = b;
    b = old;
}

swap(left, right);</code></pre>
<p>Why <code>old</code>? Because <code>a = b</code> overwrites <code>a</code>, so its value has to be kept somewhere first. These three lines are right, and the compiler has nothing to complain about. But after half-time, the board still shows 3:1.</p>`],
["2. Look into the memory", `<p>Think of every variable as a place in memory. Let's say that <code>left</code> is at address 40. An <code>int</code> takes 4 bytes on nearly all computers, so <code>right</code> could be at 44. The call makes two <b>new</b> places, for <code>a</code> and <code>b</code>, and copies the values into them. (A dash means: this variable doesn't exist at that moment.)</p>
<table class="trace"><tr><th>line</th><th>left</th><th>right</th><th>a</th><th>b</th><th>old</th></tr>
<tr><td>the call</td><td>3</td><td>1</td><td>3</td><td>1</td><td>-</td></tr><tr><td>old = a</td><td>3</td><td>1</td><td>3</td><td>1</td><td>3</td></tr>
<tr><td>a = b</td><td>3</td><td>1</td><td>1</td><td>1</td><td>3</td></tr><tr><td>b = old</td><td>3</td><td>1</td><td>1</td><td>3</td><td>3</td></tr>
<tr><td>return</td><td>3</td><td>1</td><td>-</td><td>-</td><td>-</td></tr></table>
<p><code>swap</code> has done its work, but only on its own copies. When it returns, they are gone. C hands over every argument in this way, as a copy. This is called <b>pass by value</b>.</p>`],
["3. Hand over the address instead", `<p>The function has to know <b>where</b> <code>left</code> is, not what is in it. <code>&amp;left</code> gives you that: the address of <code>left</code>, here 40.</p>
<pre><code>void swap(int *a, int *b) {
    int old = *a;
    *a = *b;
    *b = old;
}

swap(&amp;left, &amp;right);</code></pre>
<p>The star has two jobs here. In the first line, <code>int *a</code> says what <code>a</code> <b>is</b>: the address of an int. In the other lines, <code>*a</code> says what to <b>do</b>: go to this address, and read or write there. This is called <b>dereferencing</b>.</p>`],
["4. Trace the second version", `<table class="trace"><tr><th>line</th><th>left</th><th>right</th><th>a</th><th>b</th><th>old</th></tr>
<tr><td>the call</td><td>3</td><td>1</td><td>40</td><td>44</td><td>-</td></tr><tr><td>old = *a</td><td>3</td><td>1</td><td>40</td><td>44</td><td>3</td></tr>
<tr><td>*a = *b</td><td>1</td><td>1</td><td>40</td><td>44</td><td>3</td></tr><tr><td>*b = old</td><td>1</td><td>3</td><td>40</td><td>44</td><td>3</td></tr>
<tr><td>return</td><td>1</td><td>3</td><td>-</td><td>-</td><td>-</td></tr></table>
<p>The call still makes copies: <code>a</code> and <code>b</code> are new places again. But this time, addresses are copied, and a copy of an address leads to the same place. So the function reaches <code>left</code> and <code>right</code> themselves, and the board shows 1:3.</p>`],
["5. The code, as a small model", `<p>In Python, you can't ask for the address of a variable. So this model keeps the memory in a dict, from address to value. <code>A</code> and <code>B</code> are the places of the two parameters. For <code>*a</code>, the model has to look twice: what is in <code>a</code>? And what is at that address?</p>
<pre><code class="py">LEFT, RIGHT, A, B = 40, 44, 80, 88

def swap_values(memory):     # int a, int b
    old = memory[A]
    memory[A] = memory[B]
    memory[B] = old

def swap_places(memory):     # int *a, int *b
    old = memory[memory[A]]  # old = *a
    memory[memory[A]] = memory[memory[B]]
    memory[memory[B]] = old

def half_time(swap, first, second):
    memory = {LEFT: 3, RIGHT: 1}
    memory[A] = first        # the call copies
    memory[B] = second
    swap(memory)
    return memory[LEFT], memory[RIGHT]

try_1 = half_time(swap_values, 3, 1)
try_2 = half_time(swap_places, LEFT, RIGHT)

try_1, try_2  # -&gt; ((3, 1), (1, 3))</code></pre>`],
["6. Where you meet this again", `<ul><li><b>Input.</b> <code>scanf("%d", &amp;age)</code> puts a number into your variable. For that, it needs the address of <code>age</code>.</li>
<li><b>Two results.</b> A C function returns one value. If it should find the coldest and the warmest day, it can write both to addresses that you give it.</li>
<li><b>Big things.</b> Hand over a struct of 1,000 bytes, and 1,000 bytes are copied. Its address has only 8 on a 64-bit computer. If the function should only look and not change anything, write <code>const</code>, as in <code>const struct Map *m</code>. Then the compiler makes sure of that.</li></ul>`],
["7. Cost, and the cases to test", `<p>Every <code>*</code> means one more look into memory. For two numbers you won't notice that: it is O(1).</p>
<ul><li><b>The same place twice.</b> <code>swap(&amp;left, &amp;left)</code> must leave the number as it is, and with <code>old</code> it does. A well-known trick saves the extra variable: <code>*a = *a + *b; *b = *a - *b; *a = *a - *b;</code>. In this case, it turns the 3 into a 0.</li>
<li><b>No address.</b> <code>swap(&amp;left, NULL)</code> stops the program on most systems. So decide who checks for it: the function, or whoever calls it.</li>
<li><b>A forgotten &amp;.</b> With the second version, <code>swap(left, right)</code> hands over 3 and 1 as if they were addresses. The compiler complains, so take its message seriously.</li></ul>`]]},
faq:[
["Why can a function change my array, although I didn't write <code>&amp;</code>?", `<p>Because C only copies an address here, not the whole array. In a call, the name of an array stands for the address of its first element. So in <code>void clear(int a[], int n)</code>, <code>a</code> is a pointer, and <code>a[0] = 0</code> changes your array. The address doesn't say how long the array is, so you hand over <code>n</code> as well. If the function should only read, write <code>const int a[]</code>. Then the compiler refuses a line such as <code>a[0] = 0</code>.</p>`],
["Does Python have pointers?", `<p>In normal code, none that you can calculate with. (The module <code>ctypes</code> in this lesson's example is an exception: it is made for working with C.) But in CPython, every name holds the address of an object, and that explains a lot. After <code>b = a</code>, both names lead to the same list, so <code>b.append(5)</code> changes what you see through <code>a</code>. The typical C mistakes can't happen in normal code: Python checks every index, and an object stays as long as something leads to it.</p>`],
["How does <code>free</code> know how big the block is?", `<p><code>malloc</code> has made a note of it. On Linux, for example, the size is usually kept right in front of the block, and <code>free</code> looks there. Two things follow from that. You may only give <code>free</code> the exact address that came from <code>malloc</code>, not <code>p + 1</code>. And if you write past the end of a block, you can destroy the note of the next one. Then the program often stops in a later <code>free</code>, although the mistake is somewhere else.</p>`],
["What is a pointer to a pointer good for?", `<p>For a function that has to change a pointer. To change your <code>left</code>, a function needs the address of <code>left</code>. If your variable is a pointer, it needs the address of the pointer. An example from Linux and macOS is <code>getline(&amp;line, &amp;size, file)</code>, which reads a line of any length. If your block is too small, it gets a bigger one, and writes the address of the new block into your <code>line</code>.</p>`],
["Why does <code>char *s = \"hi\"; s[0] = 'H';</code> crash, but not with <code>char s[]</code>?", `<p>With <code>char s[] = \"hi\"</code>, you get an array of your own, and the text is copied into it. You may change it. With <code>char *s = \"hi\"</code>, you only get the address of a text that belongs to the program itself, and you mustn't change that one. On most systems, it lies in memory that can only be read, so the program is stopped. If you write <code>const char *s</code>, the compiler already finds the mistake.</p>`]],
myth:[
["A new variable starts at 0", `Not inside a function. There it can hold anything, often what was left in its place, until you give it a value. A block from <code>malloc</code> isn't cleared either, but one from <code>calloc</code> is. Variables outside all functions do start at 0, and so do those with <code>static</code>.`],
["<code>sizeof</code> tells me how long a text is", `It tells you how much room the variable takes. For <code>char name[16] = \"Ada\"</code> that is 16. For a <code>char *</code> it is 8 on a 64-bit computer, whatever the text is. The length is 3, and <code>strlen</code> finds it by counting up to the zero byte.`],
["Memory that I forget to free is lost until the computer restarts", `Only until the program ends. Then a normal operating system takes all of its memory back. So a small leak hardly matters in a tool that runs for a second. In a server that runs for months, it adds up.`],
["An <code>int</code> has 4 bytes, and a <code>long</code> has 8", `C only says how big they must be at least. An <code>int</code> has 4 bytes on nearly all of today's computers. But a <code>long</code> has 8 on 64-bit Linux and 4 on 64-bit Windows. If the size matters, as in a file or a network message, write <code>int32_t</code> or <code>int64_t</code>.`]]});
// ==== lang.go ====
MORE({id:"lang.go",
wk:{t:"Three weather servers, one answer: where do the other two go?",
h:`<p>A website shows whether it will rain. It gets the forecast from a company with three servers: north, south and east. All three know the same, but each of them is slow now and then. Today, they need 900, 40 and 70 ms for an answer. (These are example numbers.) How does every visitor get the forecast quickly?</p>`,
steps:[
["1. The obvious way: ask one server", `<p>The website asks the north server. On most days that is fine. But today north is busy, and every visitor waits for 900 ms. Tomorrow it may be another one, so you can't pick the best server in advance.</p>
<p>What you can do is ask all three at once, and take the first answer.</p>`],
["2. One goroutine for each question", `<pre><code>func forecast(servers []string) string {
    answers := make(chan string)
    for _, s := range servers {
        go send(s, answers)
    }
    return &lt;-answers
}

func send(server string, answers chan string) {
    answers &lt;- ask(server)
}</code></pre>
<p><code>ask</code> sends the question to one server and waits for its answer. The word <code>go</code> starts <code>send</code> and doesn't wait for it, so all three questions are on their way at the same time. <code>&lt;-answers</code> waits until one value comes through the channel. So <code>forecast</code> returns after 40 ms, not after 900. The test is green, and the new version goes live.</p>`],
["3. Where are the other two?", `<p>A few hours later, the website runs out of memory. Look at the channel: <code>make(chan string)</code> makes one without any room, an <b>unbuffered</b> one. So a send has to wait until somebody receives. Follow the three goroutines:</p>
<table class="trace"><tr><th>ms</th><th>server</th><th>forecast</th><th>send</th></tr>
<tr><td>40</td><td>south</td><td>waits</td><td>done</td></tr><tr><td>70</td><td>east</td><td>gone</td><td>stuck</td></tr><tr><td>900</td><td>north</td><td>gone</td><td>stuck</td></tr></table>
<p>After 40 ms, <code>forecast</code> has returned, and nobody else reads from this channel. So east and north wait at their send for ever. This is a <b>goroutine leak</b>. The garbage collector doesn't help, because a goroutine that waits counts as still in use. Each one keeps at least 2 KB. With 100 visitors a second, 720,000 goroutines are stuck after an hour, and they hold at least 1.4 GB.</p>`],
["4. Give every answer a place", `<p>Change one line: <code>answers := make(chan string, len(servers))</code>. Now the channel is <b>buffered</b>: it has room for three values. A send only has to wait when the channel is full, and with three answers that can't happen:</p>
<table class="trace"><tr><th>ms</th><th>server</th><th>forecast</th><th>send</th><th>kept</th></tr>
<tr><td>40</td><td>south</td><td>waits</td><td>done</td><td>0</td></tr><tr><td>70</td><td>east</td><td>gone</td><td>done</td><td>1</td></tr><tr><td>900</td><td>north</td><td>gone</td><td>done</td><td>2</td></tr></table>
<p>"Kept" is the number of answers that lie in the channel. Every goroutine gets rid of its answer and ends. After that, nothing leads to the channel any more. So the garbage collector clears it away, together with the two answers in it.</p>`],
["5. The rule as a small model", `<p>This Python model goes through the answers in the order in which they come. For each one, it asks what a Go channel would ask: is somebody waiting for it? If not, is there room?</p>
<pre><code class="py">def forecast(times, room):
    waiting, stored = True, 0
    answer, stuck = None, []
    for ms, server in sorted(times):
        if waiting:           # somebody receives
            answer, waiting = server, False
        elif stored &lt; room:   # there is a place
            stored += 1
        else:                 # it waits for ever
            stuck.append(server)
    return answer, stuck

times = [(900, "north"), (40, "south"), (70, "east")]
tight = forecast(times, room=0)
roomy = forecast(times, room=3)

tight, roomy  # -&gt; (('south', ['east', 'north']), ('south', []))</code></pre>
<p>The visitor gets the same answer both times. That is why nobody noticed the leak: it isn't in the result.</p>`],
["6. And if no server answers?", `<p>Then <code>&lt;-answers</code> waits, and so does the visitor. <code>select</code> waits for several channels at once and goes on with the first one that has something. One of them can be a clock:</p>
<pre><code>select {
case a := &lt;-answers:
    return a
case &lt;-time.After(300 * time.Millisecond):
    return "no forecast right now"
}</code></pre>
<p>After 300 ms, the visitor gets an honest message. Now the room in the channel matters even more: all three answers may come too late, and each of them needs a place.</p>`],
["7. The price, and the cases to test", `<p>The servers get three questions for each visitor, and two answers are thrown away. If that is too much work, ask the second server only when the first one hasn't answered after, say, 50 ms. And give <code>ask</code> a <code>context</code>. With it, you can tell the others to stop as soon as you have an answer.</p>
<ul><li><b>The first answer is an error.</b> A broken server often fails at once, so it would win. <code>ask</code> has to report errors, too, and <code>forecast</code> waits for the first good answer, or until all three have failed.</li>
<li><b>An empty list of servers.</b> Nobody sends anything. Without the clock, <code>forecast</code> waits for ever. (Go only reports a deadlock when every goroutine is stuck, and on a server that isn't the case.)</li>
<li><b>A leak.</b> Call the function 100 times, wait for a second, and compare <code>runtime.NumGoroutine()</code> with the number before.</li></ul>`]]},
faq:[
["Should I use a channel or a mutex?", `<p>Ask what happens to the data. If it moves on, from the one who makes it to the one who needs it, take a channel: jobs, results, a signal to stop. If it stays in one place, and many want to read or change it, a <code>sync.Mutex</code> is often simpler: a cache, a counter, a list of users. Good Go programs use both. "Share memory by communicating" is advice, and locks aren't forbidden.</p>`],
["How many goroutines should I start?", `<p>That depends on what they do. If they calculate, more of them than you have processor cores won't make it faster: they only take turns. If they wait, thousands are fine for Go. But the other side has a limit, too. A database that allows 50 connections can't answer 10,000 questions at once. So start a fixed number of workers, for example 50, and let them take the jobs from a channel.</p>`],
["Why do I suddenly get zeros from my channel?", `<p>Because it has been closed. A receive from a closed, empty channel doesn't wait. It returns the zero value of its type at once: 0, an empty text or <code>nil</code>. To tell this 0 from a real one, take the second value, too: <code>v, ok := &lt;-ch</code>. If <code>ok</code> is false, the channel is closed and empty. A loop with <code>range</code> notices this by itself, and ends.</p>`],
["What is the line <code>i := i</code> in older Go code good for?", `<p>It makes a copy of the loop variable. Before Go 1.22, a <code>for</code> loop had one <code>i</code> for all its rounds. Goroutines that were started in the loop all looked at this one, and mostly only after the loop had ended. So they often all saw the same number. Since Go 1.22, every round has an <code>i</code> of its own, if the file <code>go.mod</code> asks for version 1.22 or later. Then you no longer need this line.</p>`],
["Go has no classes. Is it object-oriented?", `<p>In part. A <code>struct</code> holds the data, and you can give it methods. If the name of a field begins with a small letter, only its own package can use it. What Go doesn't have is inheritance. You put one struct into another instead, and use its methods: this is called <b>embedding</b>. Interfaces let you use different types in the same place. So in a design interview, talk about structs, interfaces and composition.</p>`]],
myth:[
["If one goroutine crashes, the others go on", `A panic that nobody catches ends the whole program, with all its goroutines. And <code>recover</code> only works in the goroutine that has panicked. Go's web server does this for your handlers. But a goroutine that a handler starts has to do it for itself.`],
["With channels, there can't be a data race", `A channel hands over a value. If this is a slice, a map or a pointer, both sides lead to the same data afterwards. If the sender goes on changing it while the receiver reads it, that is a data race, and the compiler says nothing. So don't touch what you have sent. Tests with <code>go test -race</code> can find such places.`],
["Every channel has to be closed, like a file", `Closing is a message: nothing more will come. A <code>range</code> loop needs this message, or it waits for ever. If nobody is waiting for it, leave the channel open. The garbage collector clears it away when nothing leads to it any more.`],
["An error that holds a nil pointer is <code>nil</code>", `An <code>error</code> is an interface, and an interface is a pair: a type and a value. If a function returns an <code>error</code>, and you write <code>var p *MyError</code> and <code>return p</code>, the type is filled in. So <code>err != nil</code> is true, although the pointer in it is nil. If there was no error, write <code>return nil</code>.`]]});
