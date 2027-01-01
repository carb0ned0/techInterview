// ==== web.a11y ====
MORE({id:"web.a11y",
wk:{t:"The pool's opening hours: after 163 seconds, or after 4",
h:`<p>A swimming pool has put everything on one long page. Somebody who uses a screen reader wants to know when it opens on Sunday. These are the headings, from top to bottom, and the number of words in the text below each one:</p>
<pre><code>1  City pool              60 words
2    News                140
3      New slide          80
3      Swimming class     90
2    Prices              110
2    Opening hours        40</code></pre>
<p>The number in front is the level: 1 is the title of the page, 2 is a part of it, and 3 is a part of a part. Let the voice read 3 words per second. How long does it take to get to the opening hours?</p>`,
steps:[
["1. The obvious way: listen from the top", `<p>The voice starts at the top and reads one word after the other. When it says "Opening hours", it has read 490 words. That takes 163 seconds, nearly three minutes. Somebody who can see the page needs only a moment. (Many people who use a screen reader every day let it speak much faster, but the number of words stays the same.)</p>
<p>The person who built the page notices nothing. The headings are big, bold and blue, so everything looks right. In the HTML they are only <code>&lt;div class="title"&gt;</code>.</p>`],
["2. Why is it so quick for people who see the page?", `<p>They don't read the whole page either. Their eyes jump from one big line to the next, until the right one comes. A screen reader can do the same. In NVDA, a free one for Windows, the key H jumps to the next heading. On a phone you choose "headings" and swipe.</p>
<p>But it only finds real headings. A <code>&lt;div&gt;</code> is a box without a meaning, however big its letters are. With <code>&lt;h1&gt;</code>, <code>&lt;h2&gt;</code> and <code>&lt;h3&gt;</code> the page can look exactly the same, and H works. So let's count again, and carry two numbers along: <b>how many presses, and how many words so far</b>.</p>`],
["3. Trace it: the key H", `<p>You start at the very top, above the title. Each press goes one heading further:</p>
<table class="trace"><tr><th>press</th><th>the voice says</th><th>words so far</th></tr>
<tr><td>1</td><td>City pool, heading level 1</td><td>5</td></tr>
<tr><td>2</td><td>News, heading level 2</td><td>9</td></tr>
<tr><td>3</td><td>New slide, heading level 3</td><td>14</td></tr>
<tr><td>4</td><td>Swimming class, heading level 3</td><td>19</td></tr>
<tr><td>5</td><td>Prices, heading level 2</td><td>23</td></tr>
<tr><td>6</td><td>Opening hours, heading level 2</td><td>28</td></tr></table>
<p>Six presses and 28 words: about 9 seconds. (The exact words differ a little from one screen reader to another.)</p>`],
["4. The levels save time as well", `<p>The voice says the level too. And in NVDA, the key 2 jumps only to the headings of level 2:</p>
<table class="trace"><tr><th>press</th><th>the voice says</th><th>words so far</th></tr>
<tr><td>1</td><td>News, heading level 2</td><td>4</td></tr>
<tr><td>2</td><td>Prices, heading level 2</td><td>8</td></tr>
<tr><td>3</td><td>Opening hours, heading level 2</td><td>13</td></tr></table>
<p>Three presses and 13 words: about 4 seconds. The slide and the class belong to the news. If you don't want the news, you skip its parts too.</p>
<p>Now you see why the level mustn't depend on the size of the letters. Say that somebody uses <code>&lt;h4&gt;</code> for the opening hours, because it looks nicer. Then the key 2 jumps right past them. Choose the level by the place in the outline, and the size in the CSS.</p>`],
["5. The code", `<pre><code class="py">page = [(1, "City pool", 60), (2, "News", 140),
        (3, "New slide", 80), (3, "Swimming class", 90),
        (2, "Prices", 110), (2, "Opening hours", 40)]

# every word, from the top
def listen(goal):
    heard = 0
    for level, title, below in page:
        heard += len(title.split())
        if title == goal:
            return heard
        heard += below

# from heading to heading
def jump(goal, levels):
    presses = heard = 0
    for level, title, below in page:
        if level in levels:
            presses += 1
            # 3 more for "heading level 2"
            heard += len(title.split()) + 3
            if title == goal:
                return presses, heard

top = listen("Opening hours")
key_h = jump("Opening hours", (1, 2, 3))
key_2 = jump("Opening hours", (2,))
top, key_h, key_2  # -&gt; (490, (6, 28), (3, 13))</code></pre>
<p>Look at <code>below</code>, the words under a heading: <code>listen</code> adds them up, and <code>jump</code> never uses them. That is the whole difference.</p>`],
["6. The repair, and what else people look past", `<p>Write <code>&lt;h2&gt;Prices&lt;/h2&gt;</code> where <code>&lt;div class="title"&gt;Prices&lt;/div&gt;</code> stood, and give the <code>h2</code> the same CSS. Nobody who looks at the page sees a change.</p>
<p>Eyes skip even more. On most sites, the menu at the top is the same on every page, so people look past it. <code>&lt;nav&gt;</code> and <code>&lt;main&gt;</code> let a screen reader jump over it. And people who use the Tab key would have to go through every link of the menu, again and again. A link at the very top, "Skip to the content", saves them that.</p>`],
["7. Cost, and the cases to test", `<p>Listening costs O(n) for n words. Jumping costs one press for each heading on the way. The repair costs almost nothing: the same text in other tags. Check your own page like this:</p>
<ul><li>Read only the headings and their levels, like a table of contents. Can you tell from them where to find something?</li>
<li>Is there a text that only looks like a heading? Or a heading that is none, because somebody wanted big letters?</li>
<li>Does a level get skipped on the way down, for example from 2 to 4? Then people may think that they have missed something.</li>
<li>Turn on a screen reader, close your eyes and find the opening hours.</li></ul>`]]},
faq:[
["I've never used a screen reader. How do I try one?", `<p>You probably have one already. On a Mac, Command and F5 turn VoiceOver on and off (on many keyboards you hold Fn too). On Windows, it's the Windows key, Ctrl and Enter for Narrator. NVDA is free to download. On a phone, look in the settings under Accessibility for VoiceOver (iPhone) or TalkBack (Android). First find out how to turn it off again, because the phone reacts to other gestures while it is on.</p>`],
["<code>&lt;label&gt;</code>, <code>alt</code> or <code>aria-label</code>: where does the name go?", `<p>An input gets a visible <code>&lt;label&gt;</code>. A picture gets an <code>alt</code>. A button with a word in it has its name already. If there is no visible text, as in a button with nothing but an X, write <code>aria-label="Close"</code>. On a normal <code>&lt;div&gt;</code> or a paragraph, an <code>aria-label</code> isn't allowed, and a screen reader may ignore it there.</p>`],
["<code>display: none</code> or <code>aria-hidden</code>: who doesn't see what?", `<p><code>display: none</code> and the attribute <code>hidden</code> take something away for everybody. <code>aria-hidden="true"</code> takes it away only for screen readers, for example an icon next to a word that says the same. Never put it on something that Tab can reach: the focus still lands there, and the voice may say nothing at all. (Newer versions of Chrome ignore the attribute in this case, and warn you in the console.) For the other way round, a text only for screen readers, people use a small CSS class, often called <code>visually-hidden</code>.</p>`],
["What must happen when a dialog opens?", `<p>A dialog is a box over the page that wants an answer, such as "Really delete?". The focus moves into it and stays there while it's open, so that Tab doesn't wander through the page behind it. Escape closes it. Then the focus goes back to the button that opened it. The dialog needs a name too, for example its heading with <code>aria-labelledby</code>. The element <code>&lt;dialog&gt;</code> does most of this for you if you open it with <code>showModal()</code>.</p>`],
["What do A, AA and AAA mean?", `<p>They are the three levels of WCAG, the common rule book. A is the minimum. AA contains all of A and more, for example the contrast of 4.5:1. Laws and contracts usually ask for AA. AAA is stricter still, and even the authors of WCAG don't recommend it as a rule for a whole site, because some content can't meet all of it. So aim for AA everywhere, and take from AAA what is easy for you.</p>`]],
myth:[
["Nobody with a screen reader uses our site: the statistics show none", `They can't show it: a browser doesn't tell the server that a screen reader is running. And people who can't get past the first form often don't come back, so they are missing from your numbers.`],
["One line of script makes any site accessible", `Such add-ons, called overlays, promise a lot. But a script can only guess what your chart says or what your picture is for. Some even get in the way of the screen reader that somebody already uses. Repair the HTML instead.`],
["People who don't see well can zoom in, so I have nothing to do", `Zooming works only if your page takes part. At 200%, is text cut off? Does a fixed menu cover half of the screen? Try it with Ctrl and + (on a Mac, Command and +). And never switch zooming off for phones.`],
["We do accessibility at the end, just before the launch", `By then the pale grey and the buttons made of <code>&lt;div&gt;</code> are in a hundred places. At the start it's cheap: the right element, a label, a look at the contrast. So check each new part as soon as it's built.`]]});
// ==== web.js ====
MORE({id:"web.js",
wk:{t:"You type tea, but the page shows the results for t",
h:`<p>A shop has a search box. With every letter that you type, the page sends a request to the server. You type "tea", so there are three requests. For a single <code>t</code> the server needs the most time, because there are so many results:</p>
<table class="trace"><tr><th>request for</th><th>sent at</th><th>takes</th></tr>
<tr><td>t</td><td>0 ms</td><td>900 ms</td></tr><tr><td>te</td><td>300 ms</td><td>200 ms</td></tr><tr><td>tea</td><td>600 ms</td><td>250 ms</td></tr></table>
<p>Which results are on the screen in the end?</p>`,
steps:[
["1. The obvious way: show every answer", `<pre><code>box.addEventListener("input",
  async () =&gt; {
    const hits = await search(box.value);
    show(hits);
  });</code></pre>
<p>When do the answers come? The one for "te" after 500 ms, the one for "tea" after 850 ms, and the one for "t" only after 900 ms. Each answer replaces the one before. So in the end the box says "tea", and below it you see the results for "t". It stays like that, because no other answer comes.</p>
<p>On your own computer you hardly ever see this. There, each answer takes a few milliseconds, so they come in the order of the requests.</p>`],
["2. There is only one thread. How can this happen?", `<p>No two pieces of your code run at the same time here. But <code>await</code> doesn't stop the page. It pauses only this one call of the function. While the first call waits for its answer, you type the next letter, and the same function starts again.</p>
<p>Now two calls are waiting. Each one goes on when its own answer is there. So the order of the requests doesn't count any more, only the order of the answers. This is called a <b>race condition</b>.</p>`],
["3. What to carry along: a number", `<p>When an answer comes, the call has to know: <b>has there been a newer request in the meantime?</b> So each call takes a number, like people in a waiting room:</p>
<pre><code>let latest = 0;  // for all calls

box.addEventListener("input",
  async () =&gt; {
    const mine = ++latest;  // only mine
    const hits = await search(box.value);
    if (mine === latest) show(hits);
  });</code></pre>
<p><code>latest</code> stands outside the function, so all calls share it. <code>mine</code> is new in each call, and the call still knows it after the pause. If the two numbers differ, there is a newer request, and this answer is thrown away. (<code>++latest</code> adds 1 and gives back the new number.)</p>`],
["4. Trace it", `<table class="trace"><tr><th>ms</th><th>event</th><th>mine</th><th>latest</th><th>shown</th></tr>
<tr><td>0</td><td>ask t</td><td>1</td><td>1</td><td>none</td></tr>
<tr><td>300</td><td>ask te</td><td>2</td><td>2</td><td>none</td></tr>
<tr><td>500</td><td>answer te</td><td>2</td><td>2</td><td>te</td></tr>
<tr><td>600</td><td>ask tea</td><td>3</td><td>3</td><td>te</td></tr>
<tr><td>850</td><td>answer tea</td><td>3</td><td>3</td><td>tea</td></tr>
<tr><td>900</td><td>answer t</td><td>1</td><td>3</td><td>tea</td></tr></table>
<p>The last line decides. The answer for "t" still has the number 1, but the latest request has the number 3. So it is thrown away, and the results for "tea" stay.</p>`],
["5. The code, as a model in Python", `<pre><code class="py">def search_box():
    latest, screen = 0, []  # shared

    def ask(word):
        nonlocal latest
        latest += 1
        mine = latest  # only this call

        def answer():  # after the await
            if mine == latest:
                screen.append(word)
        return answer

    return ask, screen

ask, screen = search_box()
t = ask("t")      #   0 ms
te = ask("te")    # 300 ms
te()              # 500 ms
tea = ask("tea")  # 600 ms
tea()             # 850 ms
t()               # 900 ms: too late
screen  # -&gt; ['te', 'tea']</code></pre>
<p>Each <code>answer</code> is a closure. It remembers its own <code>mine</code>. But when it runs, it sees the newest value of <code>latest</code>, because a closure captures the variable and not its value. In a loop with <code>var</code> this is a trap. Here it is exactly what you need.</p>`],
["6. Two other ideas, and what they do", `<p><b>Ask less often.</b> Wait until no letter has come for, say, 300 ms. This is called debouncing. It saves many requests, so do it. But two requests can still be on their way at the same time, and then you need the number as well.</p>
<p><b>Cancel the old request.</b> With an <code>AbortController</code> you can tell <code>fetch</code> that you don't want the old answer any more. That can save data too. But the call that you cancel ends with an error, an <code>AbortError</code>. You have to catch it and do nothing.</p>`],
["7. Cost, and the cases to test", `<p>The repair costs one number and one comparison for each answer: O(1). To see the mistake on your own computer, let your test server wait two seconds when the text has only one letter. Then test:</p>
<ul><li><b>An old request fails.</b> Its error message mustn't replace the good results. So compare the numbers there too.</li>
<li><b>You delete the text.</b> An empty box needs no request, but it has to take a number. Otherwise a late answer fills the list again.</li></ul>
<p>And look for the pattern in other code: something goes on after an <code>await</code> and writes to a place that all calls share.</p>`]]},
faq:[
["Why does my function run at once, and not when I click?", `<p>Perhaps you wrote <code>button.onclick = save()</code>. The brackets mean "run it now", so the button gets only what <code>save</code> returned. Without them, <code>button.onclick = save</code> hands over the function itself, and the browser calls it later. A function that you hand over like this is called a callback. If it needs a value, wrap it up: <code>() =&gt; save(5)</code>.</p>`],
["What is <code>this</code>, and why does it get lost?", `<p>In a normal function, <code>this</code> is what stands before the dot when you call it. In <code>user.hello()</code> it's <code>user</code>. But <code>setTimeout(user.hello, 100)</code> hands over only the function. It is called later without <code>user</code> and the dot, so <code>this</code> is something else. Write <code>setTimeout(() =&gt; user.hello(), 100)</code>. An arrow function has no <code>this</code> of its own: it takes the one from the code around it.</p>`],
["Why doesn't <code>forEach</code> wait for my <code>await</code>?", `<p><code>forEach</code> calls your function for each item and ignores what comes back. An async function gives back a promise, so nobody waits for it, and the line after the loop runs too early. For one after the other, write <code>for (const x of list) { await save(x); }</code>. For all together, write <code>await Promise.all(list.map(x =&gt; save(x)))</code>.</p>`],
["The server says 404, but my <code>catch</code> doesn't run. Why?", `<p>For <code>fetch</code>, a 404 is an answer like any other. It reports an error only if no answer gets through, for example because there is no network. So you have to look for yourself: <code>if (!response.ok) throw new Error(response.status)</code>. After that, your <code>catch</code> gets both kinds of trouble.</p>`],
["What is the JavaScript for <code>time.sleep(1)</code>?", `<p>A page has none, and for a good reason: it would stop the only thread, and the whole page with it. What you want is that your function goes on later. In an async function, write <code>await new Promise(done =&gt; setTimeout(done, 1000))</code>. The timer calls <code>done</code> after about 1000 ms, that settles the promise, and your function continues. In the meantime, the page can react to clicks.</p>`]],
myth:[
["An <code>async</code> function runs in the background", `It runs on the same single thread as everything else. If it calculates for three seconds, the page is frozen for three seconds. <code>async</code> only helps while a function waits. Do long work in slices, with a <code>setTimeout</code> between them, or in a Web Worker.`],
["What I declare with <code>const</code> can't change", `Only the name is fixed: you can't give it a new value. A list or an object behind the name can still change, so <code>const list = []; list.push(1)</code> works. <code>Object.freeze(list)</code> stops that, but only for the list itself and not for objects inside it.`],
["An empty list counts as false, as in Python", `In JavaScript, <code>[]</code> and <code>{}</code> count as true, like every normal object. So ask <code>if (list.length === 0)</code>. What counts as false is, for example, 0, the empty text, <code>null</code> and <code>NaN</code>.`],
["<code>[10, 9, 1].sort()</code> gives 1, 9, 10", `It gives 1, 10, 9. If you say nothing else, <code>sort</code> compares the values as text, and "10" comes before "9". For numbers, write <code>sort((a, b) =&gt; a - b)</code>. And like <code>list.sort()</code> in Python, it changes the list itself.`]]});
// ==== web.typescript ====
MORE({id:"web.typescript",
wk:{t:"What can the price still be? Follow the type line by line",
h:`<p>A shop shows a price next to each product. In its data, a price is one of three things: a number, a text from an old list, or <code>null</code> if the product isn't for sale. Somebody has written this down as a type:</p>
<pre><code>function label(
    price: number | string | null) {
  return price.toFixed(2);
}</code></pre>
<p><code>toFixed(2)</code> turns the number 5 into "5.00". But TypeScript complains, and the editor puts red lines under <code>price</code> and <code>toFixed</code>. Why? And what is the right way to get rid of them?</p>`,
steps:[
["1. The obvious way: make it quiet", `<p>With the setting <code>strict</code>, there are two messages. One says <code>'price' is possibly 'null'</code>, the other one that a <code>string</code> has no <code>toFixed</code>. So many people write <code>(price as number).toFixed(2)</code>, and the red lines are gone.</p>
<p>But <code>as</code> doesn't change the price. It only tells TypeScript to believe you. When the text "9.99" comes, the page crashes: <code>price.toFixed is not a function</code>. With <code>null</code> it crashes too. Both warnings were right, and now they are switched off in the one place where you needed them.</p>`],
["2. A type is a list of possibilities", `<p>Read the sign <code>|</code> as "or". The price is a number, or a text, or null, and in this line nobody knows which. So TypeScript allows only what works <b>for every possibility on the list</b>. A number has <code>toFixed</code>. A text doesn't, and <code>null</code> has nothing at all.</p>
<p>So make the list shorter. That is what an <code>if</code> can do. Carry one question along from line to line: <b>what can the price still be here?</b> TypeScript does exactly this when it reads your code. It's called <b>narrowing</b>.</p>`],
["3. Ask, and leave early", `<pre><code>function label(
    price: number | string | null) {
  if (price === null)
    return "not for sale";
  if (typeof price === "string")
    return price.trim();
  return price.toFixed(2);
}</code></pre>
<p>If the price is <code>null</code>, the function ends at the first <code>if</code>. So in all the lines after it, the price can't be <code>null</code> any more. After the second <code>if</code>, it can't be a text either. (<code>trim</code> cuts off the spaces at both ends.)</p>`],
["4. Trace it", `<table class="trace"><tr><th>where</th><th>it can still be</th><th>toFixed allowed?</th></tr>
<tr><td>at the start</td><td>number, string, null</td><td>no: string, null</td></tr>
<tr><td>after the first if</td><td>number, string</td><td>no: string</td></tr>
<tr><td>in the second if</td><td>string</td><td>no: string</td></tr>
<tr><td>after the second if</td><td>number</td><td>yes</td></tr></table>
<p>The last column names the ones that have no <code>toFixed</code>. Look at the third line: inside the second <code>if</code>, only the text is left. That's why <code>trim</code> is allowed there, although a number has no <code>trim</code>. At the end only the number is left, and the red lines are gone, without any <code>as</code>.</p>`],
["5. The code: a tiny checker in Python", `<pre><code class="py">HAS = {"number": ["toFixed"], "string": ["trim"], "null": []}

def lacks(left, method):
    return [t for t in left if method not in HAS[t]]

start = ["number", "string", "null"]
# after the first if
a = [t for t in start if t != "null"]
# in the second if
b = [t for t in a if t == "string"]
# after the second if
c = [t for t in a if t != "string"]

red = [lacks(left, "toFixed") for left in (start, a, b, c)]
red  # -&gt; [['string', 'null'], ['string'], ['string'], []]</code></pre>
<p>Each check is a filter on the list. An empty list at the end means: nobody is left who can't do it, so there is no red line. The real checker knows many more types and checks, but it works with the same idea.</p>`],
["6. A shorter check, and a new mistake", `<p>Somebody shortens the first line to <code>if (!price) return "not for sale";</code>. TypeScript has nothing against it: <code>null</code> is off the list, as before. But in JavaScript, 0 counts as false too. So a free sticker, with the price 0, is suddenly "not for sale".</p>
<p>TypeScript looks at <b>what kind of value</b> it is, and not at what you want to say. All the types fit, and the answer is still wrong. So ask exactly what you mean: <code>price === null</code>.</p>`],
["7. Cost, and the cases to test", `<p>All this happens before the program starts. Then the types are taken out. What stays is normal JavaScript with two <code>if</code> lines. So the types themselves cost no time when the page runs. What you should test:</p>
<ul><li><b>Every possibility on the list:</b> <code>5</code> gives "5.00", <code>" 9.99 "</code> gives "9.99", and <code>null</code> gives "not for sale".</li>
<li><b>The special number:</b> <code>0</code> has to give "0.00".</li>
<li><b>Data that breaks the promise.</b> If the server leaves the price out, it is none of the three, and the last line crashes. TypeScript can't warn you, because it never sees the data. So check data from outside when it arrives.</li></ul>`]]},
faq:[
["<code>interface</code> or <code>type</code>: which one do I use?", `<p>For the shape of an object, both do the job. Only <code>type</code> can name other things too, such as <code>type Status = "draft" | "published"</code>. Only an <code>interface</code> can be written twice, and then TypeScript puts the two parts together. Libraries use that, so that you can add something to their types. In your own code, choose one of them for objects and stick to it.</p>`],
["<code>user?.name</code> or <code>user!.name</code>: what's the difference?", `<p>They look alike, but only one of them checks something. <code>user?.name</code> is normal JavaScript: if <code>user</code> is <code>null</code> when the program runs, you get no value, but no crash either. <code>user!.name</code> is only a promise to TypeScript: "it isn't null, believe me". The exclamation mark is taken out before the program runs. If you were wrong, the program crashes.</p>`],
["Do I have to write a type for everything?", `<p>No. In <code>const n = 5</code>, TypeScript sees for itself that it's a number. This is called inference. Write types where values go in and come out: for the parameters of a function and for what it returns. Give an empty list a type too: <code>const names: string[] = []</code>. Without it, TypeScript lets you put in a text and then a number. A type that only repeats what is clear makes the code longer, but not safer.</p>`],
["Why does my program run although TypeScript shows errors?", `<p>Checking and running are two different jobs. To run the program, the types only have to be taken out, and that works in spite of the errors. Many tools do only this part, because it's much faster. So let <code>tsc --noEmit</code> run before new code is accepted: it checks everything and writes no files. Otherwise the errors are only red lines in somebody's editor.</p>`],
["How does TypeScript know the types of a library?", `<p>From files that end in <code>.d.ts</code>. They contain only types and no code. Many libraries bring them along. For many others, you install a second package: its name is <code>@types/</code> and then the name of the library. If there is none, you can describe the few functions that you use yourself. But it's only a description. If it is wrong or out of date, TypeScript believes it anyway.</p>`]],
myth:[
["TypeScript makes the page faster, because the types are known", `In some languages, types do help to make fast code. Here they are taken out before the program runs, and the browser gets normal JavaScript. What gets faster is your work: you find a slip while you type, and not a week later.`],
["If TypeScript shows no error, the code is right", `It checks that the pieces fit together, not that the result is right. If you write <code>price * 0.2</code> instead of <code>price * 1.2</code>, that's a number too, so there is no red line. You still need tests.`],
["A <code>Dollar</code> can't be used where a <code>Euro</code> is asked for", `If both are described as <code>{ amount: number }</code>, it can. TypeScript compares the shape and not the name. Add a field that differs, <code>currency: "EUR"</code> in one and <code>currency: "USD"</code> in the other. Then the mix-up is an error.`],
["Nobody can read a field that is marked <code>private</code>", `TypeScript complains when other code uses it, but only while it checks. In the running program it is a normal field: you see it in the console, and <code>JSON.stringify</code> writes it out. A field that is really closed belongs to JavaScript itself: its name starts with <code>#</code>.`]]});
// ==== web.dom ====
MORE({id:"web.dom",
wk:{t:"One answer opens, and 200 boxes have to move",
h:`<p>A help page has 200 questions, one directly below the other. Each box is 100 px high. When you tap on the first one, it grows to 160 px in half a second, and you see the answer. On your laptop this looks good. On a cheap phone it stutters.</p>
<p>What does the phone have to do in this half second, and how can you make it easier?</p>`,
steps:[
["1. The obvious way: let the height grow", `<pre><code>.box {
  height: 100px;
  overflow: hidden;
  transition: height 0.5s linear;
}
.box.open { height: 160px; }</code></pre>
<p>Your script only adds the class <code>open</code>. The browser does the rest: it changes the height again and again, a little each time. Many phones show 60 new pictures in a second. Such a picture is called a <b>frame</b>. So half a second has 30 frames, and from one frame to the next the box grows by 2 px.</p>
<p>The code is short and correct. What's wrong with it is the work it causes.</p>`],
["2. What one frame costs", `<p>Here are the first four boxes, before and after the first 2 px. The numbers are the upper and the lower edge of each box, in px:</p>
<table class="trace"><tr><th>box</th><th>before</th><th>after</th></tr>
<tr><td>1</td><td>0 to 100</td><td>0 to 102</td></tr>
<tr><td>2</td><td>100 to 200</td><td>102 to 202</td></tr>
<tr><td>3</td><td>200 to 300</td><td>202 to 302</td></tr>
<tr><td>4</td><td>300 to 400</td><td>302 to 402</td></tr></table>
<p>Only the first box grows. But each box starts where the one above it ends, so all of them have to be placed again. With 200 boxes, that's 200 new places for one frame, and 30 · 200 = 6000 until the answer is open. And after each layout, everything on the screen that has moved is painted again. So each frame goes the whole way: layout, paint, composite.</p>`],
["3. Why it stutters", `<p>With 60 frames in a second, the phone has 1000 / 60 ms for each of them. That's about 16.7 ms. Say it needs 20 ms for the whole way. Then the new frame isn't ready in time, and the screen shows the old one again. That's the stutter. Your laptop may need 2 ms for the same work, so you don't notice anything. (Both times are examples.)</p>
<p>So ask: <b>what does the browser have to work out for every frame, and what only once?</b> Here, the end is known from the start. The first box will be 60 px taller, and everything below it will stand 60 px lower.</p>`],
["4. What to carry along: one distance", `<p>Take out the transition. Put boxes 2 to 200 into one element, <code>rest</code>. Then open the first one, <code>box</code>, at once, and let only <code>rest</code> slide. The function <code>place</code> measures how far down <code>rest</code> is on the screen:</p>
<pre><code>const place = () =&gt;
  rest.getBoundingClientRect().top;

const before = place();  // 100
box.classList.add("open");
const after = place();   // 160

const push = "translateY(-"
  + (after - before) + "px)";
rest.animate([
  { transform: push },
  { transform: "none" }
], 500);</code></pre>
<p>As soon as the box has its class, all the boxes stand in their final place. The <code>transform</code> pushes <code>rest</code> back up by 60 px, so it looks as if nothing had happened. Then this push slowly goes back to zero. For the layout, a <code>transform</code> changes nothing. The browser only puts one finished layer a bit lower each time.</p>
<p>Give <code>rest</code> the background colour of the page. Then it covers the answer at first, and uncovers it on its way down.</p>`],
["5. Trace both ways", `<p>Four boxes and four steps are enough to see the difference. First, the height grows:</p>
<table class="trace"><tr><th>frame</th><th>box 2 stands at</th><th>new places</th></tr>
<tr><td>0</td><td>100</td><td>0</td></tr>
<tr><td>1</td><td>115</td><td>4</td></tr>
<tr><td>2</td><td>130</td><td>4</td></tr>
<tr><td>3</td><td>145</td><td>4</td></tr>
<tr><td>4</td><td>160</td><td>4</td></tr></table>
<p>Now the slide. Box 2 gets its final place at once, and only the push changes:</p>
<table class="trace"><tr><th>frame</th><th>place</th><th>push</th><th>seen at</th><th>new places</th></tr>
<tr><td>0</td><td>160</td><td>-60</td><td>100</td><td>4</td></tr>
<tr><td>1</td><td>160</td><td>-45</td><td>115</td><td>0</td></tr>
<tr><td>2</td><td>160</td><td>-30</td><td>130</td><td>0</td></tr>
<tr><td>3</td><td>160</td><td>-15</td><td>145</td><td>0</td></tr>
<tr><td>4</td><td>160</td><td>0</td><td>160</td><td>0</td></tr></table>
<p>Both times you see box 2 at 100, 115, 130, 145 and 160 px. But the first way needs 16 new places, and the second one 4.</p>`],
["6. The code, as a model in Python", `<pre><code class="py">def layout(heights):
    places, top = [], 0
    for h in heights:
        places.append((top, top + h))
        # the next box starts here
        top += h
    return places

def moved(old, new):
    pairs = zip(old, new)
    return sum(a != b for a, b in pairs)

def grow(n, f):
    heights = [100] * n
    count, old = 0, layout(heights)
    for k in range(1, f + 1):
        heights[0] = 100 + 60 * k / f
        new = layout(heights)
        count += moved(old, new)
        old = new
    return count

def slide(n):
    # one layout, then transform
    heights = [100] * n
    old = layout(heights)
    heights[0] = 160
    return moved(old, layout(heights))

grow(200, 30), slide(200)  # -&gt; (6000, 200)</code></pre>
<p><code>grow</code> needs to know the number of frames, f. <code>slide</code> doesn't, and that's the whole point.</p>`],
["7. Cost, and the cases to test", `<p>With n boxes and f frames, the first way costs n · f new places, and the second one only n. This one layout can be slow too. But it comes right after the tap, when nothing is moving yet, and nobody notices 20 ms there. In a test with Chromium, the first way led to 31 layouts. The second one led to 3, and none of them came while the boxes were sliding.</p>
<ul><li><b>Closing.</b> Slide <code>rest</code> up first, and make the box small at the end. The other way round, the answer is gone at once and leaves a hole.</li>
<li><b>A button below the list.</b> It has to be in <code>rest</code> too. Otherwise it jumps.</li>
<li><b>Movement makes some people dizzy.</b> Many devices have a setting against it, and your page can ask for it with <code>prefers-reduced-motion</code>. Then open the box without the slide.</li></ul>
<p>This trick is called FLIP: first, last, invert, play. Note the first place, note the last one, push everything back, let it go. For five boxes you don't need it. So measure on a slow phone before you build it.</p>`]]},
faq:[
["Why does <code>getElementById</code> give me null? The element is in my HTML.", `<p>Your script probably runs too early. The browser reads the HTML from top to bottom and builds the tree as it goes. It runs a plain <code>&lt;script&gt;</code> in the head before it reads on, and at that moment the button further down doesn't exist yet. Write <code>&lt;script defer src="app.js"&gt;</code>, then the script waits for the whole tree. If you still get null, compare the letters: <code>buyButton</code> and <code>buybutton</code> are two different ids.</p>`],
["I write \"Loading\" on the page before a long loop. Why do I never see it?", `<p>The browser shows your changes only when your code takes a break. You write "Loading", the loop runs, you write "Done", and only then comes the next frame. So let one frame pass before the loop starts, in an async function:</p><pre><code>await new Promise(go =&gt;
  requestAnimationFrame(
    () =&gt; setTimeout(go)));</code></pre><p><code>requestAnimationFrame</code> calls its function just before the next frame is drawn, and the timer goes off after it. The rule has a good side too: ten changes in a row cost only one layout, as long as you don't read any sizes in between.</p>`],
["My listener is on the list. Why is <code>event.target</code> not the row?", `<p><code>event.target</code> is the innermost element at that point. Take the row <code>&lt;li&gt;Milk &lt;b&gt;new&lt;/b&gt;&lt;/li&gt;</code>: if you click on "new", the target is the <code>&lt;b&gt;</code>. From there, go up to the row with <code>event.target.closest("li")</code>. If the click hit the edge of the list, you get null, so check that first. The element that has the listener is called <code>event.currentTarget</code>.</p>`],
["Why does \"Inspect\" show something different from my HTML file?", `<p>The file is only the recipe. "Inspect" shows the DOM, the tree as it is at this moment. The browser has closed what you forgot to close, and it has put a <code>&lt;tbody&gt;</code> into your table. Your scripts may have changed the tree too. To see what the server sent, choose "View page source". This helps you to search: if a text is in the DOM but not in the source, a script has added it.</p>`],
["Why <code>requestAnimationFrame</code>, and not <code>setTimeout(step, 16)</code>?", `<p><code>requestAnimationFrame(step)</code> calls <code>step</code> just before the next frame is drawn. If <code>step</code> asks again each time, it runs once for each frame. A timer knows nothing about frames: sometimes two calls fall into one frame and sometimes none, and the movement looks uneven. Don't move by a fixed distance each time, or everything runs twice as fast on a screen with 120 frames in a second. Work it out from the time that <code>step</code> is given. For a simple movement, you need neither: use a CSS transition.</p>`]],
myth:[
["<code>preventDefault()</code> stops the event", `A click, for example, still travels up through all the ancestors. What it stops is the thing that the browser does by itself, such as following the link or sending the form. The journey ends with <code>stopPropagation()</code>, but then the browser still follows the link. So these are two different switches.`],
["With <code>opacity: 0</code>, the button is gone", `It's only invisible. It keeps its space, a click on it still counts, and the Tab key still gets there. So somebody can press "Delete" without knowing it. With <code>visibility: hidden</code>, only the space is left. With <code>display: none</code>, nothing is.`],
["<code>will-change</code> on every element makes the page fast", `With <code>will-change: transform</code>, the browser usually gives each element a layer of its own. In a test with 100 small boxes, Chromium made 4 layers without it and 104 with it. Every layer needs memory and has to be put together with the others. So use it only for what is about to move, and take it away afterwards.`],
["If I move a box with <code>transform</code>, the others make room", `For the layout, the box still stands in its old place. The gap there stays, and in its new place it can cover what is there already. That's exactly why it's cheap: nobody else has to move. If the others are to make room, there's no way around a layout.`]]});
// ==== web.cors ====
MORE({id:"web.cors",
wk:{t:"Blocked by CORS, and soup got the vote anyway",
h:`<p>A school votes on Friday's lunch: pizza or soup. The page is at <code>https://lunch.example</code>. It sends each vote to an API at <code>https://api.lunch.example</code>, and the API counts every <code>POST</code> it gets. For the browser these are two origins. So all answers of the API carry this header: <code>Access-Control-Allow-Origin: https://lunch.example</code>.</p>
<p>Then somebody puts a funny picture on <code>https://prank.example</code>. Whoever opens that page also runs this script:</p>
<pre><code>fetch(
  "https://api.lunch.example",
  {method: "POST", body: "soup"})</code></pre>
<p>You only wanted to see the picture. Did you just vote for soup?</p>`,
steps:[
["1. The obvious answer: no", `<p>The header names <code>lunch.example</code> and nobody else. So the prank page is locked out. The browser seems to agree: its console shows an error, "blocked by CORS policy".</p>
<p>But the count for soup goes up with every visitor of the prank page. Nobody broke in, and the header is spelled correctly. So what does this header really do?</p>`],
["2. Put the events in order", `<ol><li>The script asks the browser to send a vote.</li><li>The browser sends it.</li><li>The API counts it and answers.</li><li>The browser reads the header of the answer. It names another page.</li><li>The script gets an error instead of the answer.</li></ol>
<p>The header is a part of the <b>answer</b>. When the browser can read it, the vote is already counted. The reading is blocked, not the sending.</p>
<p>Why doesn't the browser check before it sends? Because a plain form could send a request like this to any site long before there was CORS. Every server has to expect them. So the browser lets a script do what a form can do. That's a simple request.</p>`],
["3. Two questions to carry along", `<p>Ask two questions about every request, and don't mix them up: <b>did the vote count?</b> And <b>may the page read the answer?</b> The first one is settled when the vote reaches the API. The second one is settled later: the browser looks at the header of the answer and does what the API says there.</p>`],
["4. Trace it", `<p>One pupil votes for soup on the real page. Then two people look at the funny picture.</p>
<table class="trace"><tr><th>page</th><th>counts</th><th>may read</th><th>soup</th></tr>
<tr><td>lunch</td><td>yes</td><td>yes</td><td>1</td></tr>
<tr><td>prank</td><td>yes</td><td>no</td><td>2</td></tr>
<tr><td>prank</td><td>yes</td><td>no</td><td>3</td></tr></table>
<p>One person wanted soup, and the count says 3. The prank page never gets to read an answer. It doesn't need one.</p>`],
["5. Make the browser ask first", `<p>Some requests can't come from a plain form. Before the browser sends one of those to another origin, it asks the server. One of them is a <code>POST</code> with the label <code>Content-Type: application/json</code>. So the API gets a new rule: <b>only votes with this label count.</b></p>
<p>If the prank page now uses the label, the browser first sends an <code>OPTIONS</code> request, the preflight. It asks: "May a page from <code>prank.example</code> send a <code>POST</code> and set the <code>Content-Type</code> itself?" The vote isn't in it. The answer names <code>lunch.example</code>, so the browser stops here, and the vote never leaves.</p>
<table class="trace"><tr><th>page</th><th>label</th><th>asks first</th><th>counts</th><th>may read</th></tr>
<tr><td>lunch</td><td>JSON</td><td>yes: go</td><td>yes</td><td>yes</td></tr>
<tr><td>prank</td><td>JSON</td><td>yes: stop</td><td>not sent</td><td>no</td></tr>
<tr><td>prank</td><td>text</td><td>no</td><td>no: 415</td><td>no</td></tr></table>
<p>In the last row the prank page tries a trick: it sends JSON, but labels it as text. So the browser doesn't ask, and the vote arrives. Now the API has to look at the label itself. Its 415 means "I don't take this kind of data". Soup ends with one vote, the one that somebody wanted.</p>`],
["6. The code", `<pre><code class="py">JSON, TEXT = "application/json", "text/plain"
LUNCH, PRANK = "https://lunch.example", "https://prank.example"
votes = {"pizza": 0, "soup": 0}

def api(method, label=None, meal=None):
    may_read = LUNCH         # Access-Control-Allow-Origin
    if method == "OPTIONS":  # only a question: count nothing
        return 204, may_read
    if label != JSON:        # wrong label: count nothing
        return 415, may_read
    votes[meal] += 1
    return 200, may_read

def browser(page, label, meal):
    if label == JSON:        # a form can't do this: ask first
        status, may_read = api("OPTIONS")
        if may_read != page:
            return "stopped"
    status, may_read = api("POST", label, meal)
    return "answer" if may_read == page else "hidden"

visits = [(LUNCH, JSON), (PRANK, JSON), (PRANK, TEXT)]
seen = [browser(page, label, "soup") for page, label in visits]
seen, votes["soup"]  # -&gt; (['answer', 'stopped', 'hidden'], 1)</code></pre>
<p><code>stopped</code> means that the vote was never sent. <code>hidden</code> means that it was sent, but the page can't read the answer. Take out the two lines about the wrong label, and you have the first API again: then the last visit counts too.</p>`],
["7. The cost, and the cases to test", `<p>The preflight costs one more trip to the API and back before the vote. With <code>Access-Control-Max-Age</code> the browser may remember the answer for a while.</p>
<ul><li><b>The real page.</b> Its votes must still arrive. So the answer to the preflight also needs <code>Access-Control-Allow-Headers: content-type</code>.</li>
<li><b>No label at all.</b> A script can leave it out, and then the browser doesn't ask. The code refuses this vote. An API that takes a missing label for JSON would count it.</li>
<li><b>A vote from <code>curl</code>, with the right label.</b> It counts, because no browser is there to ask first. The rule only keeps other websites from voting through their visitors. Who may vote, and how often, is a job for a login.</li></ul>
<p>The API can also look at the <code>Origin</code> header of each vote and refuse pages that it doesn't know. The browser writes this header, and a script in a page can't change it.</p>`]]},
faq:[
["Can I put two addresses into <code>Access-Control-Allow-Origin</code>?", `<p>No. The header holds one origin or a star. A list doesn't work, and neither does a pattern like <code>https://*.example.com</code>. The browser compares letter by letter, so even a slash at the end is one too many. If several websites may read the answers, keep the list on your server. Is the <code>Origin</code> header of a request on it? Then answer with exactly this one origin, and add <code>Vary: Origin</code> for the caches.</p>`],
["The API allows cookies. Why doesn't my <code>fetch</code> send them?", `<p>Both sides have to agree. For another origin, <code>fetch</code> leaves cookies out until you write <code>fetch(url, {credentials: "include"})</code>. The API then has to answer with <code>Access-Control-Allow-Credentials: true</code> and your exact origin. If the two addresses are different sites, the cookie itself also has to be marked <code>SameSite=None; Secure</code>, and some browsers block it even then.</p>`],
["What does <code>mode: \"no-cors\"</code> do?", `<p>It doesn't switch the check off. It tells the browser: "Send this, I don't need the answer." So the error message is gone, but the data is gone too: your code gets an empty answer with status 0, whatever the API sent. That's only useful if you never have to look inside the answer. If you need the data, the API has to allow your origin.</p>`],
["The API sends the right header. Why do I still get a CORS error?", `<p>Open the network tab and look at the request that failed. Is it the <code>OPTIONS</code> with a 401? Then a login check answers first. The browser asks without cookies and without the <code>Authorization</code> header, so the API has to answer this question without a login. Is it a 500 or a 502? Error pages often come without the header, so the CORS message hides an ordinary bug. Is the header there twice? Perhaps the app and the proxy in front of it both add it, and the browser accepts only one.</p>`],
["Why did it work on my computer, and not online?", `<p>While you develop, a small server on your computer often passes the API calls on. For the browser everything then comes from one origin, so there's nothing to block. Online this helper is missing. Or the API only knows your test address, such as <code>http://localhost:3000</code>. Add the real address to its list, or put page and API behind one address online too.</p>`]],
myth:[
["Without CORS, a page can't use anything from another site", `It can show pictures, play videos and run scripts from other sites. It just can't look inside. If your script draws such a picture on a <code>&lt;canvas&gt;</code> and asks for the colour of one dot, the browser refuses.`],
["<code>app.example.com</code> and <code>api.example.com</code> are one site, so CORS doesn't matter", `One site, yes, because both end in <code>example.com</code>. But two origins, and reading an answer is about the origin: it still needs the header. Cookies are different. <code>SameSite</code> is about the site, so a cookie may travel between the two.`],
["With <code>Access-Control-Max-Age</code> the browser asks once for the whole API", `It remembers the answer for each address separately. <code>/orders/1</code> and <code>/orders/2</code> are two addresses, so it asks twice. Browsers also have an upper limit of their own, however large your number is.`],
["If my page may read the answer, it may read everything in it", `The body, yes. But of the headers only a few, such as <code>Content-Type</code>. You see <code>X-Total-Count</code> in the network tab, and your code gets <code>null</code>? Then the API has to add <code>Access-Control-Expose-Headers: X-Total-Count</code>.`]]});
// ==== web.ssr ====
MORE({id:"web.ssr",
wk:{t:"Seven visitors, two changes: how often do you build the page?",
h:`<p>A bakery shows on its website how many cakes are left. It opens with 3 cakes. One is sold in minute 5, and one in minute 14. Seven people open the page: in the minutes 2, 6, 12, 13, 15, 30 and 31.</p>
<p>Something has to turn "2 cakes left" into a finished page. When should that happen, and how often?</p>`,
steps:[
["1. The obvious way: build it for every visit", `<p>Somebody opens the page. The server asks the database and builds the HTML. That's SSR. With CSR the visitor's browser builds the page, but that's also once for every visit.</p>
<p>The page is always right. But it's built 7 times, and each visitor waits for it. Now look at what was built: once "3 left", three times "2 left", three times "1 left". <b>Seven times the work, for three different pages.</b></p>`],
["2. Build it once, and keep the copy", `<p>Build the page before the shop opens, and give everybody the same copy. That's SSG: one build, and nobody waits. The copy can even lie on servers all over the world, close to the visitors: that's a CDN.</p>
<p>But in minute 31 it still says "3 left". Six of the seven visitors read something wrong. If one of them needs three cakes, the trip was for nothing.</p>`],
["3. What to carry along", `<p>Keep the copy, and <b>remember when it was built</b>. Then you know its age. Choose a limit, here 10 minutes. At every visit do two things:</p>
<ol><li>Hand out the copy at once. Nobody waits.</li><li>Is it older than the limit? Then build a new one, for those who come later.</li></ol>
<p>That's ISR.</p>`],
["4. Trace it", `<p>The table shows the number of cakes that each visitor reads. SSR is always right, so compare the others with it. "Age" is the age of the ISR copy. The first one was built in minute 0. "3 → 2" means: this visitor reads 3, and then a new copy with 2 is built.</p>
<table class="trace"><tr><th>min</th><th>SSR</th><th>SSG</th><th>age</th><th>ISR</th></tr>
<tr><td>2</td><td>3</td><td>3</td><td>2</td><td>3</td></tr>
<tr><td>6</td><td>2</td><td>3</td><td>6</td><td>3</td></tr>
<tr><td>12</td><td>2</td><td>3</td><td>12</td><td>3 → 2</td></tr>
<tr><td>13</td><td>2</td><td>3</td><td>1</td><td>2</td></tr>
<tr><td>15</td><td>1</td><td>3</td><td>3</td><td>2</td></tr>
<tr><td>30</td><td>1</td><td>3</td><td>18</td><td>2 → 1</td></tr>
<tr><td>31</td><td>1</td><td>3</td><td>1</td><td>1</td></tr></table>
<p>Look at minute 30. The limit is 10 minutes, but this visitor gets a copy that is 18 minutes old. Nobody came in between, so nobody started a new build. The limit doesn't promise that the page is never older. It only says when a visit starts a new build.</p>`],
["5. The code", `<pre><code class="py">SALES = [5, 14]
VISITS = [2, 6, 12, 13, 15, 30, 31]
builds = []

def build(minute):            # ask the database, make the page
    builds.append(minute)
    return 3 - sum(sold &lt;= minute for sold in SALES)

def ssr():
    return [build(t) for t in VISITS]

def ssg():
    copy = build(0)
    return [copy for t in VISITS]

def isr(limit):
    copy, born, read = build(0), 0, []
    for t in VISITS:
        read.append(copy)     # hand it out at once
        if t - born &gt; limit:  # too old: a new one for later
            copy, born = build(t), t
    return read

isr(limit=10), builds  # -&gt; ([3, 3, 3, 2, 2, 2, 1], [0, 12, 30])</code></pre>
<p>The three functions differ in one point: where <code>build</code> is called. For every visit, once before the first visit, or now and then. The second list shows the minutes in which ISR built a page.</p>`],
["6. Count, then choose", `<p>There's a fourth way. The bakery knows when a cake is sold. So let the <b>sale</b> start the build, and not a visitor. That's called on-demand revalidation. Here are all four. "Wrong" counts the visitors who read a wrong number. "Busy day" is the number of builds for 10,000 visits, spread evenly over ten hours, still with two sales.</p>
<table class="trace"><tr><th>way</th><th>builds</th><th>wrong</th><th>busy day</th></tr>
<tr><td>SSR</td><td>7</td><td>0</td><td>10,000</td></tr>
<tr><td>SSG</td><td>1</td><td>6</td><td>1</td></tr>
<tr><td>ISR</td><td>3</td><td>4</td><td>60</td></tr>
<tr><td>sale</td><td>3</td><td>0</td><td>3</td></tr></table>
<p>The work of SSR grows with the visits, the work of ISR with the time, and the last way only with the changes. So ask two questions. <b>Is the page the same for everybody?</b> If not, there's no copy to share: take SSR or CSR. <b>Do you hear about it when something changes?</b> Then build at that moment. If you don't, take ISR and choose the limit: a short one costs more builds, a long one gives you older pages. And if the page hardly ever changes, SSG is enough.</p>`],
["7. The cases to test", `<ul><li><b>The page greets you by name.</b> A shared copy would show your name, or your order, to the next visitor. Never keep a shared copy of a personal page.</li>
<li><b>Nobody comes for three hours.</b> With ISR, the next visitor reads a page that's at least three hours old.</li>
<li><b>A hundred visitors in one second,</b> and the copy is too old. Only the first of them may start a build. Otherwise the server does the same work a hundred times.</li>
<li><b>The database is down.</b> If a build fails, keep the old copy. An old page is usually better than an error page.</li></ul>`]]},
faq:[
["If I put a cache in front of SSR, isn't that the same as ISR?", `<p>Nearly. In both cases many visitors share one copy, and it's renewed now and then. But ISR can build its copy before anybody comes, and a cache usually gets it from the first visit. When the time is over, ISR hands out the old copy and builds a new one in the background. Many caches can do that too, if you ask for it with <code>stale-while-revalidate</code>. Otherwise the next visitor has to wait.</p>`],
["Isn't SSR what websites have always done?", `<p>The first half is. Servers have sent finished HTML since the web began. The second half is new: the same components run again in the browser (hydration). So the next click doesn't have to load a whole page. The browser fetches a little data and changes a part of the page. You get a quick first page and quick clicks. The price is that the browser has to download the code of the components.</p>`],
["Can search engines read a page that JavaScript builds?", `<p>Some can. Google also runs the scripts, but in a second step that can come later. If a script fails there, Google sees an empty page. Many other programs read only the HTML, for example most of those that make the small preview of a link in a chat. So a text that people should find or share belongs in the HTML.</p>`],
["Why do I get <code>window is not defined</code>?", `<p>Your component ran on the server, and there is no browser window there. Read <code>window</code> or <code>localStorage</code> only in the browser. In React, that's for example inside <code>useEffect</code>, which never runs on the server. First show something neutral, then the real value. Don't ask "is there a window?" while you build the HTML: the server and the browser would build different pages, and that's a hydration mismatch.</p>`],
["What does streaming change?", `<p>Without it, the server waits for the slowest part, say the reviews, before it sends the page. With streaming it sends what is ready, with a placeholder where the reviews belong. They follow in the same answer as soon as they're there, and take the place of the placeholder. So one slow part no longer holds up the whole page.</p>`]],
myth:[
["With SSR, the visitor always sees something sooner", `Only if the server is quick. Without streaming, it collects all the data first. If that takes three seconds, nothing appears for three seconds. A CSR page could already show its frame in that time. Cache the slow answer, or stream the page.`],
["A static page can't do anything", `"Static" only says how the HTML was made: before the visit. The page can still have a search box, a cart or a map. They run in the browser and can load fresh data.`],
["A component marked <code>\"use client\"</code> runs only in the browser", `In a framework with SSR it usually runs in both places: on the server for the first HTML, then in the browser. The mark only says that its code is sent to the browser too. So be careful with dates and <code>window</code> there as well.`],
["What the page doesn't show stays on the server", `The browser runs the components again, so it needs their data. Many frameworks write it into the page. If you hand such a component a whole customer record and it shows only the name, the rest is still in the page source. Hand over only the fields you show.`]]});
// ==== web.oauth ====
MORE({id:"web.oauth",
wk:{t:"An app wants to see your calendar: password or pass?",
h:`<p>Your team is looking for a day to train together. An app offers help: "Connect your calendar, and I'll find a day when everybody has time." For that it has to read the dates in your calendar, nothing else. Your calendar and your mail belong to the same account. What do you give the app?</p>`,
steps:[
["1. The obvious way: your password", `<p>Give the app your password, and it works: it logs in as you. But now the calendar service can't tell the two of you apart. The app can delete dates, read your mail and change the password.</p>
<p>And how do you stop it? You can only choose a new password, and that also locks out your phone and every other app. <b>Too many rights, no end, and no way to stop one app alone.</b> Those are the three things to repair.</p>`],
["2. A pass that belongs to the app", `<p>The app sends you to the page of the calendar service. You log in there, as always. The service asks: "The team app wants to read your calendar. Allow?" You click "Allow", and it writes a line in its book:</p>
<table><tr><th>pass</th><th>who</th><th>may</th><th>ends</th></tr><tr><td>pass1</td><td>team app</td><td>read dates</td><td>minute 60</td></tr></table>
<p>The app gets the pass, a long random text. That's the access token, and what it allows is its scope. The app never sees your password. (On the way, the browser first brings it a code, and the app swaps the code for the pass. That's the flow from the lesson.)</p>
<p>In OAuth's own words: you are the resource owner, the team app is the client, the login page is the authorization server, and the calendar is the resource server.</p>`],
["3. Three questions at every request", `<p>From now on the app shows its pass with every request. The service opens the book and asks:</p>
<ol><li>Is this pass in the book?</li><li>Does it still have time left?</li><li>Does it allow what the app wants?</li></ol>
<p><b>The first "no" decides.</b> If it's question 1 or 2, the answer is 401: "This pass isn't valid." If it's question 3, the answer is 403: "The pass is valid, but not for this."</p>`],
["4. Trace it", `<p>The app tries four things. The minutes count from your click on "Allow".</p>
<table class="trace"><tr><th>min</th><th>the app wants to</th><th>first "no"</th><th>answer</th></tr>
<tr><td>5</td><td>read dates</td><td>none</td><td>200</td></tr>
<tr><td>6</td><td>add a date</td><td>3: scope</td><td>403</td></tr>
<tr><td>7</td><td>read mail</td><td>3: scope</td><td>403</td></tr>
<tr><td>65</td><td>read dates</td><td>2: time</td><td>401</td></tr></table>
<p>Even if the app is curious, it can't do more than you allowed. And after an hour the pass is worthless. Whoever steals it tomorrow gets nothing.</p>`],
["5. The app needs a new pass, and you change your mind", `<p>Nobody wants to click "Allow" every hour. So together with the pass the app got a second text, the refresh token. It opens nothing itself. The app can only use it to get a new pass.</p>
<p>In minute 70 you've had enough. You open your calendar account and remove the app. The service crosses out everything that belongs to it. Your phone has a pass of its own, pass2, since minute 40.</p>
<table class="trace"><tr><th>min</th><th>who</th><th>wants to</th><th>answer</th></tr>
<tr><td>66</td><td>app</td><td>get a new pass</td><td>pass3</td></tr>
<tr><td>67</td><td>app</td><td>read dates</td><td>200</td></tr>
<tr><td>70</td><td>you</td><td>remove the app</td><td>done</td></tr>
<tr><td>71</td><td>app</td><td>read dates</td><td>401</td></tr>
<tr><td>72</td><td>app</td><td>get a new pass</td><td>refused</td></tr>
<tr><td>73</td><td>phone</td><td>read dates</td><td>200</td></tr></table>
<p>One app is out. Your phone didn't notice anything, and your password is still the same.</p>`],
["6. The code", `<pre><code class="py">import secrets

book = {}                    # pass -&gt; (who, what it may do, end)

def allow(who, may, now):    # you clicked "Allow"
    token = secrets.token_urlsafe(32)  # nobody can guess it
    book[token] = (who, may, now + 60)
    return token

def request(token, needs, now):
    if token not in book:
        return 401
    who, may, end = book[token]
    if now &gt;= end:
        return 401
    return 200 if needs in may else 403

def remove(who):
    for token in list(book):
        if book[token][0] == who:
            del book[token]

app = allow("team app", {"calendar.read"}, now=0)
phone = allow("phone", {"calendar.read"}, now=40)
answers = [request(app, "calendar.read", now=5),
           request(app, "calendar.write", now=6)]
remove("team app")
answers += [request(app, "calendar.read", now=50),
            request(phone, "calendar.read", now=50)]
answers  # -&gt; [200, 403, 401, 200]</code></pre>
<p>Here you remove the app before its hour is over, and its pass stops at once. The refresh token is left out.</p>`],
["7. The cost, and the cases to test", `<p>Every request costs a look in the book. A busy service can sign its passes instead, with who, what and the end written on them. Then the API needs no book. But then it can't see that you removed the app, either: a signed pass works until its time is over. So this time should be short, for example a few minutes.</p>
<ul><li><b>No pass, or an invented one.</b> Both get a 401.</li>
<li><b>Exactly minute 60.</b> Does the pass still work? Decide it, and test it. Here it doesn't, because of <code>now &gt;= end</code>.</li>
<li><b>The app asks for more.</b> If the team app also wants to read your mail, say no. And if you build an app, ask only for what it needs.</li></ul>`]]},
faq:[
["Why does the app first get a code, and not the token?", `<p>This first answer travels through the browser, as a part of the address. Addresses end up in the history and in log files, and on a phone another app might catch them. So only something of little value goes this way. A code works once, for a short time, and only together with the app's PKCE verifier. The app then swaps it for the token in a direct request to the login service.</p>`],
["If there's PKCE, do I still need a client secret?", `<p>If your app has a server of its own, use both. The client secret proves which app is asking. PKCE ties the code to this one login. An app on a phone, or JavaScript in a page, can't keep a client secret: anybody can take the program apart and find it. There, PKCE protects the code without one.</p>`],
["Can I recognise a user by the email address?", `<p>Better not. Use <code>sub</code> from the ID token, together with <code>iss</code>, the service that made the token. This pair stays the same and is never given to somebody else. An email address can change. And in a company, a new colleague may later get the address of somebody who has left, and would then land in the old account.</p>`],
["I logged out. Why can I get back in without a password?", `<p>There are two logins: one in the app, and one at the login service. The button "Log out" often ends only the first. When you click "Sign in with…" again, the app sends you to the login service. It still knows this browser, so it sends you straight back. On a computer that you share, log out there too.</p>`],
["Where does single sign-on (SSO) fit in?", `<p>SSO is the goal: you log in once and can use many apps. OpenID Connect is one way to build it. Every app sends you to the same login page, and this page still knows you from the last app. SAML is an older way to do the same, and many companies use it. OAuth alone isn't a login. It only hands out passes.</p>`]],
myth:[
["An app that doesn't know my password can't do any harm", `The pass is enough. An app that may read your mail can read all of it, even if you use two-factor login. So read what the page asks for before you click "Allow", and remove apps that you no longer use.`],
["With the scope <code>files.delete</code>, the app can delete any file", `Only files that you could delete yourself. A scope limits the app, and it gives nobody new rights. So the API has to check two things: what the token allows, and what this user may do.`],
["An access token is a JWT, so my app can read it", `Some are JWTs, others are only random text, and the service can change that at any time. The access token is meant for the API. To learn who has logged in, your app reads the ID token, which is made for it.`],
["When the user clicks \"Allow\", my app gets every right it asked for", `Some services let people untick single rights. The answer with the token tells you if you got fewer scopes than you asked for. Check that, and let the rest of your app work without the missing one.`]]});
// ==== web.websockets ====
MORE({id:"web.websockets",
wk:{t:"Are you still there? How a server notices a dead line",
h:`<p>Ana, Ben and Kim play an online quiz. Each of them has an open line to the server, a WebSocket connection, and the page shows who is there. Then three things happen:</p>
<ul><li>Second 12: Kim closes the tab.</li><li>Second 17: the battery of Ben's phone dies.</li><li>Second 31 to 45: Ana's train is in a tunnel.</li></ul>
<p>In the end only Ana should be on the list. How does the server find that out?</p>`,
steps:[
["1. The obvious way: wait for the goodbye", `<p>When a line is closed, the server is told. So it takes a name off the list when that happens. For Kim it works: before a browser closes a tab, it says goodbye with a close frame.</p>
<p>But a phone without power says nothing. The server hears nothing from Ben. It also hears nothing from Ana while she thinks about a question. So Ben stays on the list, perhaps for many minutes, and the others wait for his answer. <b>A quiet line and a dead line look the same.</b></p>`],
["2. Ask: are you still there?", `<p>On the phone you would ask: "Are you still there?" The server does the same. Every 10 seconds it sends a tiny frame, a ping. The browser answers with a pong, and your page doesn't have to do anything for it. That's the heartbeat from the lesson.</p>
<p>But one missing answer proves nothing. Ana is only in a tunnel, and her answer comes late. So be patient, but not for ever.</p>`],
["3. What to carry along", `<p>For every line, remember one number: <b>the second of the last sign of life.</b> Before each round of pings, look how long ago that was. More than 25 seconds? Then hang up, and take the name off the list.</p>
<p>Why 25? With a ping every 10 seconds, it forgives one missing answer, but not two in a row.</p>`],
["4. Trace it", `<p>Under each name stands the second of the last sign of life. "Out" means: off the list.</p>
<table class="trace"><tr><th>sec</th><th>what happens</th><th>Ana</th><th>Ben</th><th>Kim</th></tr>
<tr><td>10</td><td>all answer</td><td>10</td><td>10</td><td>10</td></tr>
<tr><td>12</td><td>Kim's goodbye</td><td>10</td><td>10</td><td>out</td></tr>
<tr><td>20</td><td>Ana answers</td><td>20</td><td>10</td><td>out</td></tr>
<tr><td>30</td><td>Ana answers</td><td>30</td><td>10</td><td>out</td></tr>
<tr><td>40</td><td>Ben: silent for 30</td><td>30</td><td>out</td><td>out</td></tr>
<tr><td>46</td><td>Ana answers late</td><td>46</td><td>out</td><td>out</td></tr>
<tr><td>50</td><td>Ana answers</td><td>50</td><td>out</td><td>out</td></tr></table>
<p>Ben's phone died in second 17, and the server knows it in second 40. That's not at once, but it's early enough for a quiz. And Ana stays: in second 40 her last sign is only 10 seconds old.</p>`],
["5. The code", `<pre><code class="py">def watch(events, end, limit=25):
    last, out = {}, {}      # last sign of life; who is out, since when
    for now in range(end + 1):
        if now % 10 == 0:   # before each round of pings
            for name, second in last.items():
                if name not in out and now - second &gt; limit:
                    out[name] = now       # hang up
        for name, what in events.get(now, []):
            if name not in out:           # a closed line stays closed
                last[name] = now
                if what == "goodbye":
                    out[name] = now
    return out

events = {
    0: [("Ana", "hello"), ("Ben", "hello"), ("Kim", "hello")],
    10: [("Ana", "pong"), ("Ben", "pong"), ("Kim", "pong")],
    12: [("Kim", "goodbye")],
    20: [("Ana", "pong")],  # nothing from Ben any more
    30: [("Ana", "pong")],
    46: [("Ana", "pong")],  # late: the tunnel
    50: [("Ana", "pong")],
}
watch(events, end=60)  # -&gt; {'Kim': 12, 'Ben': 40}</code></pre>
<p>The server never learns why Ben is silent. It only knows for how long, and that's enough to decide.</p>`],
["6. How often should you ask?", `<p>Now think of a big site with 120,000 open lines. The limit is always two and a half times the pause between two pings.</p>
<table class="trace"><tr><th>ping every</th><th>Ben is out at</th><th>Ana</th><th>pings a second</th></tr>
<tr><td>2 s</td><td>22</td><td>out at 36</td><td>60,000</td></tr>
<tr><td>10 s</td><td>40</td><td>stays</td><td>12,000</td></tr>
<tr><td>60 s</td><td>180</td><td>stays</td><td>2,000</td></tr></table>
<p>If you ask often, you notice a dead line quickly. But you send many pings, you drain the batteries of phones, and a short tunnel is enough to lose Ana. If you ask rarely, Ben stays on the list for minutes.</p>
<p>There's one more reason not to wait too long. Some proxies between browser and server hang up when a line has been silent for about a minute. A ping keeps them awake.</p>`],
["7. The cases to test", `<ul><li><b>A tunnel that is longer than the limit.</b> The server hangs up, although Ana is still there. That's all right, if her page then opens a new line and asks what it has missed. The browser doesn't do that by itself.</li>
<li><b>A limit that is shorter than the pause.</b> Try <code>limit=5</code>: in second 10 all three are out, although every line is fine.</li>
<li><b>The server loses its power.</b> It can't say goodbye either. Now it's the browser that waits on a dead line. So the page needs the same check in the other direction.</li></ul>`]]},
faq:[
["How do I send a ping from JavaScript in the browser?", `<p>You can't. The browser answers the pings of the server by itself, and your code sees nothing of it. If your page has to notice that the server is gone, send a small message of your own, for example <code>{"type": "ping"}</code>. Do that every 20 seconds, and let the server answer it. If no answer comes, close the line and connect again.</p>`],
["How does the server know who is at the other end?", `<p><code>new WebSocket(url)</code> can't set an <code>Authorization</code> header. If you log in with a cookie, the browser can send it along when the line is opened. Otherwise, open the line and send your token as the first message. Let the server hang up if no valid token comes within a few seconds, and also when the login ends later. Keep the token out of the address, because addresses end up in log files.</p>`],
["Why is a WebSocket message cheaper than a request?", `<p>A short message from the browser has only 6 extra bytes in front of it, and one from the server only 2. An HTTP/1.1 request repeats address, browser name and cookies every time, often several hundred bytes. HTTP/2 makes headers that repeat much smaller, so there the gain is less. The bigger gain stays: the server can speak without being asked.</p>`],
["Is Socket.IO the same as a WebSocket?", `<p>No. It's a library that usually sends its messages over a WebSocket, but in a format of its own. It adds rooms, reconnecting, and another way for networks where WebSockets don't get through. The price is that both sides need the library. A plain <code>new WebSocket()</code> can't talk to a Socket.IO server.</p>`],
["Do I need <code>wss://</code>, or is <code>ws://</code> enough?", `<p>Use <code>wss://</code>. It's encrypted, like <code>https://</code>. A page that was loaded over HTTPS isn't allowed to open an unencrypted line to a server on the internet. And <code>wss://</code> gets through more networks, because a proxy that can't look inside can't stumble over it. While you develop, <code>ws://localhost</code> is fine.</p>`]],
myth:[
["The same-origin policy keeps other websites away from my WebSocket", `It doesn't. A page from any site can open a WebSocket to your server, and there's no preflight. But the browser sends the <code>Origin</code> header along. Check it before you accept the line. Otherwise a strange page may use the login cookie of your visitor.`],
["Once the WebSocket is open, everything should go over it", `Requests bring a lot that you would have to build again: status codes, caching, retries, and an answer that belongs to its question. Load pages and save forms as before. Use the line for news that has to arrive by itself.`],
["A long message can arrive in two halves", `Not with a WebSocket. It may travel in several frames, but your code gets it only when it's complete, and in the order in which it was sent. A plain TCP socket is different: there you have to find the end of each message yourself.`],
["If nothing goes wrong, the line stays open as long as the page", `Lines break every day. The phone changes from Wi-Fi to mobile data, the laptop sleeps, the server gets an update. So connecting again isn't an emergency. It's a normal part of the program.`]]});
