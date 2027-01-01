// ==== py.classes ====
MORE({id:"py.classes",
wk:{t:"Two books at once: where are you in each?",
h:`<p>You read two books at the same time: "Sea" has 120 pages, "Fox" has 40. In a small program, you type in how many pages you've read: on Monday 30 in Sea, on Tuesday 25 in Fox, on Wednesday 25 more in Fox, and on Thursday 20 more in Sea. On which page are you in each book, and how many pages are left? Nobody can read past the last page, so a number that is too big only takes you to the end.</p>`,
steps:[
["1. A variable for every number", `<p>Four numbers, four names: <code>sea_page</code>, <code>sea_last</code>, <code>fox_page</code> and <code>fox_last</code>. Then Monday is <code>sea_page += 30</code>. This works until Wednesday: <code>fox_page += 25</code> says that you're on page 50 of a book with 40 pages, and you get no error. So every line like this has to check the last page, and one day somebody forgets it. A third book needs two more names, and its own copy of every line.</p>`],
["2. A function helps only halfway", `<p>Write the rule once, in a function: <code>read(page, last, n)</code> returns <code>min(page + n, last)</code>. That's better. But you still have to hand over the right numbers, and put the result back into the right variable. On Tuesday, somebody writes <code>fox_page = read(sea_page, fox_last, 25)</code>. One wrong word, and Fox starts from page 30, where you are in Sea. The result is 40 instead of 25, and again there's no error.</p>`],
["3. Three questions about one book", `<p>What belongs to one book should be one thing: its numbers and its rule. A dict could hold the numbers. A class holds both. Ask three questions:</p><ul><li><b>What does it have to remember?</b> Its title, its last page, and the page you're on. These become attributes.</li><li><b>What can happen to it?</b> You read some pages. That becomes a method, and the rule about the last page goes in there.</li><li><b>What can be worked out from the rest?</b> The pages that are left. That becomes a property. If you stored this number too, every change of the page would have to change it as well. Forget that once, and the two numbers no longer fit together.</li></ul>`],
["4. Trace it", `<table class="trace"><tr><th>call</th><th>self</th><th>page</th><th>left</th></tr>
<tr><td>sea.read(30)</td><td>Sea</td><td>0 → 30</td><td>90</td></tr><tr><td>fox.read(25)</td><td>Fox</td><td>0 → 25</td><td>15</td></tr>
<tr><td>fox.read(25)</td><td>Fox</td><td>25 → 40</td><td>0</td></tr><tr><td>sea.read(20)</td><td>Sea</td><td>30 → 50</td><td>70</td></tr></table>
<p>All four rows run the same method. What changes is <code>self</code>: the book in front of the dot. In the third row, Fox stops at 40, although 25 + 25 is 50. And in the last row, Sea goes on from page 30: what happened to Fox changed nothing there.</p>`],
["5. The code", `<pre><code class="py">class Book:
    def __init__(self, title, last):
        self.title = title
        self.last = last
        self.page = 0

    def read(self, n):
        if n &lt; 0:
            raise ValueError("n must be 0 or more")
        self.page = min(self.page + n, self.last)

    @property
    def pages_left(self):
        return self.last - self.page

    def __repr__(self):
        return f"{self.title}: {self.page} of {self.last}"

sea = Book("Sea", 120)
fox = Book("Fox", 40)
sea.read(30)
fox.read(25)
fox.read(25)
sea.read(20)
[sea, fox, fox.pages_left]  # -&gt; [Sea: 50 of 120, Fox: 40 of 40, 0]</code></pre><p>After the start, <code>self.page</code> changes in one place only: in <code>read</code>. So the rule holds, as long as everybody uses <code>read</code>. And one line is enough for any number of books: <code>sum(b.pages_left for b in [sea, fox])</code> gives 70.</p>`],
["6. Cost, and the cases to test", `<p><code>read</code> changes one number, so it's O(1): it takes the same short time in a thick book and in a thin one. The price is in the lines: a class needs more of them than two variables. For one book on one evening, that isn't worth it. With a second book, or a second place in the program that changes the page, it is.</p><p>Test the last page exactly, one page more, and <code>read(0)</code>, which must change nothing. A negative number has to give an error, or you could end up on page −5. And test with <b>two</b> books: read in one, then look at the other. This finds data that all objects share by mistake.</p>`]]},
faq:[
["<code>self.owner = owner</code> looks like the same thing twice. Why?", `<p>They're two different things with the same name. On the right is the parameter, a normal variable that's gone when <code>__init__</code> ends. On the left is the attribute, which is stored in the object and stays. The names don't have to match: with a parameter <code>name</code>, you'd write <code>self.owner = name</code>. People use one word for both, because then there's only one to remember.</p>`],
["How do I know whether to write brackets after the dot?", `<p>Ask: is it a value or an action? An attribute or a property is a value, so there are no brackets: <code>fox.pages_left</code>. A method is an action and needs them, even when there's nothing to put in. If you write <code>fox.pages_left()</code>, Python reads the number, tries to call it, and stops with <code>'int' object is not callable</code>. The other mistake is quieter: a method without brackets isn't run, and that line gives no error.</p>`],
["Two accounts have the same values. Why does <code>==</code> say <code>False</code>?", `<p>Python doesn't know what "equal" means for your class. So it only checks whether both are the very same object. If equal values should count, add a method <code>__eq__</code> that compares them, or use <code>@dataclass</code>, which writes it for you. It's similar with sorting. If <code>books</code> is a list of your own objects, <code>sorted(books)</code> stops with a <code>TypeError</code>: Python can't know which one comes first. Tell it with a key: <code>sorted(books, key=lambda b: b.pages_left)</code>.</p>`],
["An interview task gives me a class with empty methods. Where do I start?", `<p>With one question: what must be remembered from one call to the next? That goes into <code>self</code>, in <code>__init__</code>. The tests make an object and then call its methods many times, and a local variable would be gone after the first call. Don't put a list outside the class or into the class body either. If the tests make a second object, it finds the data of the first one in there. Then write the method that puts data in, and try it before you write the others.</p>`],
["What do the underscores in <code>__init__</code> mean?", `<p>They say: Python calls this method itself, at a certain moment. <code>Account("Ana")</code> runs <code>__init__</code>, and <code>print(acc)</code> uses <code>__repr__</code> (or <code>__str__</code>, if there is one). You write these methods, but you rarely call them, except in <code>super().__init__(…)</code>. Python knows them by their exact names. If you type <code>__int__</code> by mistake, <code>Account("Ana")</code> stops with <code>Account() takes no arguments</code>. When you see that, check the spelling first.</p>`]],
myth:[
["Every attribute needs a parameter in <code>__init__</code>", `Only what you have to say when you create the object. What starts the same for all of them, you set without a parameter: <code>self.page = 0</code> or <code>self.history = []</code>. Fewer parameters leave less to get wrong: nobody can start a book on page 900.`],
["Inside the class, a method can be called by its name alone", `<code>deposit(5)</code> gives a <code>NameError</code>, even if <code>deposit</code> stands right above it. Python looks for a function outside the class, and there is none. Write <code>self.deposit(5)</code>. That also says whose balance should change.`],
["A <code>Savings</code> object has an <code>Account</code> object inside it", `There's only one object. <code>super().__init__(owner, balance)</code> makes no second one: it runs the parent's setup on the same <code>self</code>. So <code>owner</code>, <code>balance</code> and <code>rate</code> are side by side in it, and you read all three in the same way: <code>s.owner</code>, <code>s.balance</code>, <code>s.rate</code>.`],
["Reading a property costs nothing, as with an attribute", `Its method runs each time you read it. One subtraction is nothing. But if a property adds up a list of n items, and you read it n times in a loop, that's O(n²). If nothing changes in between, read it once before the loop and keep the result. If the work is big, make it a method: the brackets warn the reader.`]]});
