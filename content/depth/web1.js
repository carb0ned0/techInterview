// ==== web.css ====
MORE({id:"web.css",
wk:{t:"One price tag, four rules: what does it look like?",
h:`<p>A shop page has <code>&lt;p class="price sale"&gt;</code> inside <code>&lt;div id="shop"&gt;</code>. Four rules match this price. They stand in the file in this order:</p>
<pre><code>p { color: black;
    font-size: 16px }
#shop .price { color: green }
.price { color: blue;
         font-size: 20px;
         padding: 4px }
.sale { font-size: 28px }</code></pre>
<p>Which colour, letter size and padding does the price get?</p>`,
steps:[
["1. Two quick answers, both wrong", `<p><b>"The last rule wins."</b> Read from top to bottom and let each rule overwrite the one before: that gives blue, 28px and 4px. The colour is wrong, because a later rule can't beat a stronger one.</p>
<p><b>"The strongest rule wins."</b> That is <code>#shop .price</code>, so the price is green. But this rule says nothing about size or padding, and the weaker rules still count there.</p>
<p>So don't ask "which rule wins?". A pair like <code>color: green</code> is called a declaration. Ask <b>for each property</b>: which declaration wins?</p>`],
["2. Give each rule its weight", `<p>Count the ids, the classes and the element names in the selector. That is its specificity:</p>
<table class="trace"><tr><th>selector</th><th>ids</th><th>classes</th><th>elements</th></tr>
<tr><td>p</td><td>0</td><td>0</td><td>1</td></tr><tr><td>#shop .price</td><td>1</td><td>1</td><td>0</td></tr>
<tr><td>.price</td><td>0</td><td>1</td><td>0</td></tr><tr><td>.sale</td><td>0</td><td>1</td><td>0</td></tr></table>
<p>Compare two weights from left to right. The first number that differs decides.</p>`],
["3. What to carry along", `<p>Go through the declarations once, from top to bottom. For each property remember two things: <b>the best value so far, and its weight</b>. A new declaration takes over when its weight is <b>higher or equal</b>. The "or equal" is the rule about order: between equals, the later one wins.</p>`],
["4. Trace it", `<table class="trace"><tr><th>declaration</th><th>weight</th><th>to beat</th><th>result</th></tr>
<tr><td>color: black</td><td>0,0,1</td><td>none</td><td>black</td></tr><tr><td>font-size: 16px</td><td>0,0,1</td><td>none</td><td>16px</td></tr>
<tr><td>color: green</td><td>1,1,0</td><td>0,0,1</td><td>green</td></tr><tr><td>color: blue</td><td>0,1,0</td><td>1,1,0</td><td>stays green</td></tr>
<tr><td>font-size: 20px</td><td>0,1,0</td><td>0,0,1</td><td>20px</td></tr><tr><td>padding: 4px</td><td>0,1,0</td><td>none</td><td>4px</td></tr>
<tr><td>font-size: 28px</td><td>0,1,0</td><td>0,1,0</td><td>tie: 28px</td></tr></table>
<p>The price is green, 28px big, with 4px of padding. Three different rules decided one property each. The rule <code>.price</code> lost the colour and the size, and still gave the padding.</p>`],
["5. The code", `<pre><code class="py">def winners(declarations):
    best = {}
    for weight, prop, value in declarations:
        if prop not in best or weight &gt;= best[prop][0]:
            best[prop] = (weight, value)
    return {prop: value for prop, (_, value) in best.items()}

found = winners([
    ((0, 0, 1), "color", "black"),     # p
    ((0, 0, 1), "font-size", "16px"),
    ((1, 1, 0), "color", "green"),     # #shop .price
    ((0, 1, 0), "color", "blue"),      # .price
    ((0, 1, 0), "font-size", "20px"),
    ((0, 1, 0), "padding", "4px"),
    ((0, 1, 0), "font-size", "28px"),  # .sale
])
list(found.values())  # -&gt; ['green', '28px', '4px']</code></pre>
<p>Python compares tuples from left to right, exactly as CSS compares weights.</p>`],
["6. Cost, and the cases to test", `<p>There is one comparison for each declaration, so n declarations cost O(n). Test three cases:</p>
<ul><li><b>A tie.</b> Swap the rules <code>.price</code> and <code>.sale</code>: now 20px comes last, and the size is 20px.</li>
<li><b><code>!important</code>.</b> It is compared before the weight. With <code>color: blue !important</code> the price is blue, although the other rule has an id.</li>
<li><b>No declaration at all.</b> Nobody sets the font family here. Fonts and text colour are inherited, so the price takes the font of its parent. Padding isn't inherited: without a declaration it would be 0.</li></ul>`]]},
faq:[
["Padding or margin: which one do I want?", `<p>Ask on which side of the border the space should be. Padding is inside: the background colour fills it, and a click there is a click on the element. Use it to give a button more room around its text. Margin is outside: it is always see-through, and it keeps the neighbours away.</p>`],
["Why does my link ignore the colour I gave its parent?", `<p>A colour is only inherited when no rule sets it on the element itself. The browser has a built-in rule that colours links, so the link never asks its parent, however strong the parent's selector is. Write a rule that matches the link: <code>.menu a { color: inherit }</code> says "take the parent's colour".</p>`],
["What does mobile-first look like in the code?", `<p>The normal rules, outside any media query, describe the small screen: often a single column. Below them you add what changes when there is more room, for example <code>@media (min-width: 700px) { .page { display: grid } }</code>. The other way round, you build the wide page first and then have to undo it for the phone.</p>`],
["Why won't my flex item get narrower than its text?", `<p>By default a flex item in a row has <code>min-width: auto</code>. That means: don't shrink below what is inside, for example the longest word. <code>flex-shrink</code> can't go below this limit. Set <code>min-width: 0</code> on the item and it can shrink further. Then decide what happens to a word that doesn't fit: <code>overflow-wrap: anywhere</code> breaks it.</p>`],
["How do I find out why my rule does nothing?", `<p>Right-click the element and choose Inspect. The browser lists the rules that match, the strongest first. Your line is crossed out? Another one beat it: look further up, or for an <code>!important</code>. Your rule isn't in the list? Then the selector doesn't match, the file wasn't loaded, or the rule sits in a media query that isn't true right now. A warning sign next to the line means that the property or the value isn't valid.</p>`]],
myth:[
["In <code>class=\"price sale\"</code> the last class wins", `The order of the names in the HTML means nothing. If both classes set the same property with the same weight, the rule that comes later in the CSS wins.`],
["A rule inside <code>@media</code> is stronger than one outside", `The media query only says when the rule counts. It adds no weight. If the same selector sets the same property again further down, outside the media query, that later rule wins on every screen. So put media queries below the normal rules.`],
["1px is one dot on the screen", `A CSS pixel is a unit of length. On many phones one CSS pixel is 2 or 3 dots wide, so that text isn't tiny. That is also why a photo needs more dots than its width in px to look sharp there.`]]});
// ==== web.rest ====
MORE({id:"web.rest",
wk:{t:"Six dogs, twelve lists, one address",
h:`<p>An animal shelter puts its dogs on a website. You build the API. Somebody who has a cat asks: "Which small dogs like cats? The youngest first, please, and two on a page."</p>
<table><tr><th>name</th><th>size</th><th>age</th><th>likes cats</th></tr>
<tr><td>Bo</td><td>big</td><td>2</td><td>yes</td></tr><tr><td>Kim</td><td>small</td><td>9</td><td>no</td></tr>
<tr><td>Max</td><td>small</td><td>4</td><td>yes</td></tr><tr><td>Nala</td><td>big</td><td>1</td><td>no</td></tr>
<tr><td>Otto</td><td>small</td><td>1</td><td>yes</td></tr><tr><td>Rita</td><td>small</td><td>3</td><td>yes</td></tr></table>
<p>Which address (URL) do you offer for this list? And for all the other lists that people will ask for?</p>`,
steps:[
["1. The obvious way: one address for each list", `<p>You write <code>/getSmallDogs</code>, and next week <code>/getSmallDogsByAge</code>. Both work. But every new wish needs a new address, and somebody has to write it, test it and explain it.</p>
<p>And the wishes multiply. Small, big or both: 3 ways. Must like cats, or it doesn't matter: 2 ways. Sorted by name or by age: 2 ways. That's 3 × 2 × 2 = 12 lists already. Add one more question, "must like children, or it doesn't matter?", and it's 24.</p>`],
["2. One thing, one address", `<p>What are all these lists about? Dogs. So the dogs get one address, <code>/dogs</code>. What you want to see of them comes after the question mark. This part is called the query, and each name in it is a query parameter:</p>
<pre><code>GET /dogs?size=small&amp;cats=yes
         &amp;sort=age&amp;limit=2</code></pre>
<p>(It's one line, broken here so that it fits.) There are three kinds of wishes in it. <code>size</code> and <code>cats</code> <b>choose</b> dogs, <code>sort</code> puts them in <b>order</b>, and <code>limit</code> says <b>how many</b> you want at once. A new question is now one more parameter, and not twice as many addresses.</p>
<p>The method is GET, because looking at dogs changes nothing. So a cache may keep the answer, for as long as you allow. And the whole wish stands in the address: you can save it, or send it to a friend.</p>`],
["3. What to carry along", `<p><b>A list of dogs that gets shorter.</b> Each part of the query takes the list and hands on a list. The server always works in the same order, however the parts stand in the address: <b>first choose, then sort, then cut</b>. (In an interview, say: filter, sort, paginate.) Why does the cut come last? The trace shows it.</p>`],
["4. Trace it", `<table class="trace"><tr><th>part</th><th>job</th><th>dogs that are left</th></tr>
<tr><td>/dogs</td><td>start</td><td>Bo, Kim, Max, Nala, Otto, Rita</td></tr>
<tr><td>size=small</td><td>choose</td><td>Kim, Max, Otto, Rita</td></tr>
<tr><td>cats=yes</td><td>choose</td><td>Max, Otto, Rita</td></tr>
<tr><td>sort=age</td><td>sort</td><td>Otto, Rita, Max</td></tr>
<tr><td>limit=2</td><td>cut</td><td>Otto, Rita</td></tr></table>
<p>The page shows Otto and Rita. Max comes on the next page, and a cursor says where that page starts. Now the same wish, but the cut comes first:</p>
<table class="trace"><tr><th>part</th><th>job</th><th>dogs that are left</th></tr>
<tr><td>/dogs</td><td>start</td><td>Bo, Kim, Max, Nala, Otto, Rita</td></tr>
<tr><td>limit=2</td><td>cut</td><td>Bo, Kim</td></tr>
<tr><td>size=small</td><td>choose</td><td>Kim</td></tr>
<tr><td>cats=yes</td><td>choose</td><td>nobody</td></tr></table>
<p>An empty page, although three dogs would fit. This happens in real apps: the app gets one page from the server, and then chooses from this page by itself. So whoever cuts the pages has to choose and sort first, and that's the server.</p>`],
["5. The code", `<pre><code class="py">from urllib.parse import parse_qsl

DOGS = [
    {"name": "Bo", "size": "big", "age": 2, "cats": "yes"},
    {"name": "Kim", "size": "small", "age": 9, "cats": "no"},
    {"name": "Max", "size": "small", "age": 4, "cats": "yes"},
    {"name": "Nala", "size": "big", "age": 1, "cats": "no"},
    {"name": "Otto", "size": "small", "age": 1, "cats": "yes"},
    {"name": "Rita", "size": "small", "age": 3, "cats": "yes"},
]

def get_dogs(query):
    want = dict(parse_qsl(query))
    order = want.pop("sort", "name")
    limit = int(want.pop("limit", 20))
    if order not in ("name", "age"):
        return 400, "can't sort by " + order
    found = DOGS
    for name, value in want.items():      # choose
        if name not in ("size", "cats"):
            return 400, "don't know " + name
        found = [d for d in found if d[name] == value]
    by = lambda d: (d[order], d["name"])
    found = sorted(found, key=by)         # sort
    page = found[:min(limit, 100)]        # cut
    return 200, [d["name"] for d in page]

wish = "size=small&amp;cats=yes&amp;sort=age&amp;limit=2"
get_dogs(wish)  # -&gt; (200, ['Otto', 'Rita'])</code></pre>
<p><code>parse_qsl</code> takes the query apart into pairs such as <code>("size", "small")</code>. <code>pop</code> takes <code>sort</code> and <code>limit</code> out, so only the choosing parts are left for the loop.</p>`],
["6. The cost, and the cases to test", `<p>Each part that chooses goes through the list once: O(n). Sorting the m dogs that are left costs O(m log m). With six dogs, nobody notices. With a million, the database needs a good index for the lists that people really ask for. So every parameter that you allow costs something: offer what somebody needs, not everything.</p>
<ul><li><b>Nothing fits.</b> When Otto, Rita and Max have found a home, the answer is 200 with an empty list. The address <code>/dogs</code> still exists, so a 404 would be wrong.</li>
<li><b>A typo.</b> Somebody writes <code>sise=small</code>. If the server ignores it, the page shows big dogs too, and nobody knows why. A 400 that names the wrong word helps. The check is also a protection: in a real server, such a name becomes a part of the database query, and only names that you know may get there.</li>
<li><b>The same age.</b> If two dogs are 3 years old and only the age counts, their order can change between two requests. Then one dog is on both pages, and another on none. That's why the code sorts by age and then by name. If names can repeat as well, sort by the id last.</li>
<li><b>Odd limits.</b> For <code>limit=1000000</code> the code stops at 100. But <code>limit=two</code> still makes it crash, and <code>limit=-1</code> gives a silly answer. A real server has to answer both with a 400.</li></ul>`]]},
faq:[
["What do I do with an action like \"cancel\" or \"send again\"?", `<p>First look for the thing behind it. Cancelling changes the state of an order: <code>PATCH /orders/7</code> with <code>{"status": "cancelled"}</code>. Sending a mail again creates a delivery: <code>POST /mails/7/deliveries</code>. If this sounds forced, many well-known APIs make an exception and use <code>POST /orders/7/cancel</code>. That's fine too: the address still says which order, and it's a POST, so no program sends it just to have a look. Only a GET would be wrong here.</p>`],
["How deep may I nest addresses?", `<p>Two names are usually enough. <code>/projects/3/tasks</code> answers "which tasks does this project have?". But one single task gets a short address, <code>/tasks/7</code>. Then a link to it still works after the task has moved to another project. With <code>/projects/3/tasks/7/comments/12</code>, every program has to know the whole chain. A rule of thumb: a list stands below its owner, a single thing stands on its own.</p>`],
["Who makes the idempotency key, and when?", `<p>The app does, once for each order and not once for each request. Usually it's a long random value, for example a UUID. A good moment is when the page with the "Buy" button opens: then even a double click sends the same key twice, and makes only one order. Every retry uses it again. If the app made a new key for each try, the server would see two different orders, and the key would be useless. The server stores the key together with its answer for some time, for example a day.</p>`],
["Is there a standard that says what REST is?", `<p>For HTTP, yes. For REST, no: it's a style, first described in a doctoral thesis in 2000. That's why two good APIs can look different. One puts the version in the address, the other in a header. Strict REST even wants links in every answer that say what you can do next. This idea is called HATEOAS. Most APIs that call themselves REST leave it out, apart from a link to the next page.</p>`],
["What is an OpenAPI file good for?", `<p>It describes your API in a form that programs can read: each address, each field, each possible answer. Tools turn it into a page where people can read about the API and try it out, and into ready-made code for calling it from many programming languages. A test can also compare it with the real server, so that the description stays true. Some frameworks, such as FastAPI, make this file from your code.</p>`]],
myth:[
["Our list is short, so it doesn't need pages", `Today it has 30 entries, in two years perhaps 30,000. If you add pages only then, old apps take the first page for the whole list. So build in a limit and a "next page" from the first day, even if there's only one page.`],
["POST is for creating, PUT is for changing", `PUT can create things too. The question is who chooses the address. With <code>POST /songs</code> the server does, for example <code>/songs/5</code>. With <code>PUT /settings/ana</code> the client does, and if nothing is there yet, it can be created. That's why a PUT may be sent twice: the same content ends up at the same address.`],
["With <code>/v2</code> I can leave the old version behind", `Many people don't update their apps, so <code>/v1</code> still gets requests. Both versions have to run side by side, often for years, and a bug may need two repairs. One more optional field is cheaper than a new version.`],
["Every table in the database gets an address", `A resource is something the client works with, not the way you store it. <code>/orders/7</code> can be put together from four tables. If the API copies your tables, every change in the database can break an app. And some tables are nobody else's business.`]]});
// ==== web.graphql ====
MORE({id:"web.graphql",
wk:{t:"Which room is next? Four trips, or one",
h:`<p>A school app has a screen with only three things on it: <b>Art, Studio 2, Ms Sato</b>. That's Ida's next lesson, its room and its teacher. The data is in five places, and each place knows only the number of the next one:</p>
<table><tr><th>address</th><th>what's there</th></tr>
<tr><td>/pupils/7</td><td>Ida, class 3, bus 40</td></tr>
<tr><td>/classes/3</td><td>8b, next lesson 88, 24 pupils</td></tr>
<tr><td>/lessons/88</td><td>Art, room 12, teacher 5</td></tr>
<tr><td>/rooms/12</td><td>Studio 2, floor 1, 20 seats</td></tr>
<tr><td>/teachers/5</td><td>Ms Sato, phone 5550, red car</td></tr></table>
<p>Ida is on the bus. A round trip, from her phone to the server and back, needs 150 ms. To look something up in its database, the server needs 2 ms. (Both numbers are made up.) How long does she look at an empty screen?</p>`,
steps:[
["1. The obvious way: one thing after the other", `<p>The phone knows only one number: Ida is pupil 7. So it asks for <code>/pupils/7</code> and learns that she's in class 3. Now it can ask for <code>/classes/3</code>, and so on. It can't ask for everything at once, because it doesn't know the numbers yet. Only the room and the teacher go together.</p>
<table class="trace"><tr><th>step</th><th>the phone asks for</th><th>it learns</th><th>ms</th></tr>
<tr><td>1</td><td>/pupils/7</td><td>class 3</td><td>152</td></tr>
<tr><td>2</td><td>/classes/3</td><td>lesson 88</td><td>304</td></tr>
<tr><td>3</td><td>/lessons/88</td><td>Art, room 12, teacher 5</td><td>456</td></tr>
<tr><td>4</td><td>/rooms/12, /teachers/5</td><td>Studio 2, Ms Sato</td><td>608</td></tr></table>
<p>You can feel 608 ms. And 15 fields have travelled for the 3 on the screen. Even the teacher's phone number is now on Ida's phone, although no screen shows it.</p>`],
["2. What to carry along: the steps, and how far each one goes", `<p>Every step needs the answer before it, so the four steps can't happen at the same time. One step costs 150 ms for the way and 2 ms for the work. So a faster database hardly helps Ida. <b>What counts is how many steps go all the way to the phone.</b></p>
<p>The server could do the same steps, and its way to the database is short. Somebody only has to tell it the whole wish at once.</p>`],
["3. The whole wish on one slip", `<p>That's a GraphQL query. Read it from the outside to the inside: pupil 7, her class, its next lesson.</p>
<pre><code>{
  pupil(id: 7) {
    class {
      nextLesson {
        subject
        room { name }
        teacher { name }
      }
    }
  }
}</code></pre>
<p>The numbers 3, 88, 12 and 5 aren't in it. The phone doesn't know them, and it doesn't have to. The answer is JSON in the same shape, with these three values and nothing else.</p>`],
["4. Trace what the server does", `<p>Behind every field stands a function, its resolver. The resolvers ask the database the same five questions as before.</p>
<table class="trace"><tr><th>ms</th><th>field</th><th>known now</th></tr>
<tr><td>75</td><td>(query arrives)</td><td>pupil 7</td></tr>
<tr><td>77</td><td>pupil</td><td>class 3</td></tr>
<tr><td>79</td><td>class</td><td>lesson 88</td></tr>
<tr><td>81</td><td>nextLesson</td><td>Art, room 12, teacher 5</td></tr>
<tr><td>83</td><td>room, teacher</td><td>Studio 2, Ms Sato</td></tr>
<tr><td>158</td><td>(answer arrives)</td><td>all three, on the phone</td></tr></table>
<p>Count the questions to the database: five before, five now. GraphQL hasn't taken away any work. <b>It has moved the steps to a place where the way is short.</b> The phone waits for one round trip only.</p>`],
["5. The server in code", `<p>A real query is a text. Here it's a dict, so that the program stays short. Look at the line with <code>if inner</code>: a link means one more question. (This program asks one after the other. A real server can ask for the room and the teacher at the same time, as in the table.)</p>
<pre><code class="py">DB = {
    "pupil": {7: {"name": "Ida", "class": 3, "bus": 40}},
    "class": {3: {"name": "8b", "nextLesson": 88, "size": 24}},
    "nextLesson": {
        88: {"subject": "Art", "room": 12, "teacher": 5}},
    "room": {12: {"name": "Studio 2", "floor": 1, "seats": 20}},
    "teacher": {
        5: {"name": "Ms Sato", "phone": 5550, "car": "red"}},
}

def resolve(kind, number, query):
    row = DB[kind][number]            # one question: 2 ms
    answer = {}
    for field, inner in query.items():
        if inner:                     # a link: go on from there
            answer[field] = resolve(field, row[field], inner)
        else:
            answer[field] = row[field]
    return answer

query = {"class": {"nextLesson": {
    "subject": None,
    "room": {"name": None},
    "teacher": {"name": None}}}}
lesson = resolve("pupil", 7, query)["class"]["nextLesson"]
lesson["subject"], lesson["room"]  # -&gt; ('Art', {'name': 'Studio 2'})</code></pre>`],
["6. When is it worth it?", `<pre><code class="py">def wait(way, steps, trip, near=2):   # in ms
    if way == "REST":
        return steps * (trip + near)  # each step: all the way
    return trip + steps * near        # once, then next door

wait("REST", 4, 150), wait("GraphQL", 4, 150)  # -&gt; (608, 158)</code></pre>
<p>Now change the numbers. A trip of 150 ms is a phone, a trip of 1 ms is another server in the same building:</p>
<table class="trace"><tr><th>trip</th><th>steps</th><th>REST</th><th>GraphQL</th></tr>
<tr><td>150</td><td>4</td><td>608</td><td>158</td></tr>
<tr><td>150</td><td>1</td><td>152</td><td>152</td></tr>
<tr><td>1</td><td>4</td><td>12</td><td>9</td></tr></table>
<p>If one address has everything, there's nothing to gain. And a server next door hardly notices the difference. GraphQL pays off when the way is long <b>and</b> the data is several steps apart.</p>`],
["7. The price, and the cases to test", `<ul><li><b>There's a simpler answer too.</b> A single REST address for this screen, <code>/pupils/7/next-lesson</code>, also needs only one trip. For one app with a few screens, take that. (A small server that offers nothing but such addresses for one app is called a backend for frontend.) With three apps and forty screens, every new wish would mean work on the server. With GraphQL, the app changes its query.</li>
<li><b>The second visit.</b> The room and the teacher are the same as yesterday. With REST, the phone may still have these answers in its cache. A GraphQL query usually travels as a POST, and most HTTP caches keep only the answers to a GET.</li>
<li><b>A list.</b> Now the screen shows all 8 lessons of the day. Then the resolvers for room and teacher run 8 times each: 3 + 8 + 8 = 19 questions instead of 5. That's the N+1 problem of this lesson. Collect the numbers first and ask once for each kind, and it's 5 again.</li></ul>`]]},
faq:[
["Is GraphQL a database, or a kind of SQL?", `<p>Neither. It's a language for wishes that an app sends to a server, and it knows nothing about tables. Behind the fields stand functions. You write them, and they can ask any database, call another service or work something out. You don't need a graph database either. "Graph" only means that things are linked: a user has posts, and a post has an author.</p>`],
["Can everybody now ask for every field, even for a salary?", `<p>They can ask for everything in the schema, and your code decides what they get. With REST, many teams check at the address. Here there's only one address, and a field can be reached in many ways: through the user, through the team, through the author of a post. So put the check where the data is loaded, not at the door. Then it works for every way in. And what nobody may see doesn't belong in the schema.</p>`],
["How do I change something? A query only reads.", `<p>With a mutation. It looks like a query, but it starts with the word <code>mutation</code>: <code>mutation { addComment(post: 7, text: "Nice!") { id text } }</code>. The part in the inner braces says what you want to get back, so you can show the new comment without asking again. One more difference: the fields of a query may be worked out at the same time. Several changes in one mutation run one after the other, in the order you wrote them.</p>`],
["What does RPC mean, and how is it different from REST?", `<p>Remote procedure call: you call a function, but it runs on another computer. In your code it looks like <code>prices.get(7)</code>. REST is about things and their addresses, RPC is about functions and their names. gRPC is one kind of RPC. The danger: the call looks so normal that you forget the network. It can take long, or fail halfway. So give every call a deadline, and plan for the day when no answer comes.</p>`],
["Every request goes to <code>/graphql</code>. How do I find the slow one?", `<p>Not by the address: in the log, they all look like <code>POST /graphql</code>, and often all have a 200. So give each query a name, such as <code>query NextLesson { … }</code>, and measure by this name. Measure the resolvers too, because one slow field can hold up the whole answer. And count the entries in the <code>errors</code> list, because the status code usually doesn't show them.</p>`]],
myth:[
["GraphQL has no <code>/v2</code>, so nothing can break", `If you remove or rename a field, every query that asks for it fails. But there's an advantage: the server can see which fields are still asked for. So mark the old one as deprecated, wait until nobody uses it, and only then remove it.`],
["The app asks for two fields, so the database reads only two", `Only the answer is small. A resolver often loads the whole row and throws the rest away. GraphQL saves data on the way to the phone. What happens between server and database depends on how you write the resolvers.`],
["If I switch off introspection, my API is safe", `Introspection lets anybody ask for the whole schema. Without it, people can still guess names, and many servers even answer a typo with "Did you mean …?". Or they find the names in your app, which usually carries its queries along. What protects you is a check in the resolvers, and a limit on what one query may cost.`],
["With gRPC, my services get fast", `Small messages help when there are very many calls. But if a call waits 50 ms for a database, the format changes almost nothing. First measure where the time goes. Often the bigger gain is the shared <code>.proto</code> file: both sides know exactly what they send each other.`]]});
// ==== web.react ====
MORE({id:"web.react",
wk:{t:"The title says Snow, the list says Sun",
h:`<p>You build a music player. The screen shows four songs: Rain, Sun, Snow and Wind. The current one is marked. Below the list there's its title, what comes next, and two buttons: one says Play or Pause, the other one says Next.</p>
<p>Four things can happen: a tap on a song, a press on Next, a press on Play or Pause, and the end of a song. How do you make sure that the whole screen is right afterwards?</p>`,
steps:[
["1. The obvious way: each event changes the screen by hand", `<p>After a tap on a song, your code marks its row, changes the title, changes "next up" and sets the button to Pause. The code for Next does nearly the same. Weeks later, somebody writes the code for "a song ends", and forgets the mark in the list.</p>
<table class="trace"><tr><th>event</th><th>title</th><th>marked in the list</th></tr>
<tr><td>tap on Rain</td><td>Rain</td><td>Rain</td></tr><tr><td>press Next</td><td>Sun</td><td>Sun</td></tr>
<tr><td>Sun ends</td><td>Snow</td><td><b>Sun</b></td></tr></table>
<p>Perhaps you've seen this in a real app. Each event has to know every place that it changes: the mark, the title, "next up", the button. Nothing warns you when one is missing. And if a fifth place comes along, you have to go through all four events again.</p>`],
["2. What to carry along: only what you can't work out", `<p>Go through the screen and ask each time: <b>can I work this out from something else?</b></p>
<ul><li>The mark, the title and "next up": yes, if I know which song it is.</li><li>The word on the button: yes, if I know whether the music is on.</li></ul>
<p>So two values are enough. <code>now</code> is the place of the song in the list, counted from 0. <code>playing</code> is yes or no. These two are the <b>state</b>. Everything on the screen is worked out from them and the list of songs.</p>`],
["3. One function for the whole screen", `<p>Now write one function that takes the state and returns the screen. An event doesn't touch the screen any more. It only changes the state. In React it looks like this (without the list, to keep it short):</p>
<pre><code>function Player({ songs }) {
  const [now, setNow] = useState(0);
  const [playing, setPlaying] = useState(false);
  const next = songs[now + 1];  // worked out
  return (
    &lt;section&gt;
      &lt;h2&gt;{songs[now].name}&lt;/h2&gt;
      &lt;p&gt;Next: {next ? next.name : "the end"}&lt;/p&gt;
      &lt;button onClick={() =&gt; setPlaying(!playing)}&gt;
        {playing ? "Pause" : "Play"}
      &lt;/button&gt;
      &lt;button disabled={!next}
              onClick={() =&gt; setNow(now + 1)}&gt;
        Next
      &lt;/button&gt;
    &lt;/section&gt;
  );
}</code></pre>
<p>A press on a button calls <code>setPlaying</code> or <code>setNow</code>. That tells React about the new state, and React runs <code>Player</code> again.</p>`],
["4. Isn't that slow? Trace it", `<p>The function describes the whole screen every time. But that's only a description, not the page itself. React compares it with the last one, and changes the page only where the two differ. Let's watch 7 pieces: four rows, the title, "next up" and the button that says Play or Pause. At the start, <code>now</code> is 0 and the music is off.</p>
<table class="trace"><tr><th>event</th><th>now</th><th>playing</th><th>pieces that change</th></tr>
<tr><td>tap on Rain</td><td>0</td><td>yes</td><td>button</td></tr>
<tr><td>press Next</td><td>1</td><td>yes</td><td>row Rain, row Sun, title, next up</td></tr>
<tr><td>Sun ends</td><td>2</td><td>yes</td><td>row Sun, row Snow, title, next up</td></tr>
<tr><td>press Pause</td><td>2</td><td>no</td><td>button</td></tr></table>
<p>Nobody can forget the mark in the list any more, because nobody has to think of it. And with 1,000 songs, a press on Next would still change only 4 pieces.</p>`],
["5. The code", `<pre><code class="py">SONGS = ["Rain", "Sun", "Snow", "Wind"]

def screen(now, playing):             # UI = f(state)
    pieces = {}
    for i, song in enumerate(SONGS):
        mark = "&gt; " if i == now else ""
        pieces["row " + song] = mark + song
    pieces["title"] = SONGS[now]
    later = SONGS[now + 1:]
    pieces["next up"] = later[0] if later else "the end"
    pieces["button"] = "Pause" if playing else "Play"
    return pieces

def changed(old, new):
    return [name for name in new if new[name] != old[name]]

old = screen(1, True)                 # Sun is playing
new = screen(2, True)                 # Sun has ended
changed(old, new)  # -&gt; ['row Sun', 'row Snow', 'title', 'next up']</code></pre>
<p><code>screen</code> is the part that you write: your component. <code>changed</code> is the part that React does for you, the reconciliation. The real one compares trees of elements, and in lists it uses the keys.</p>`],
["6. The cost, and the cases to test", `<p>Each event runs the whole function and compares all the pieces, so n songs cost O(n). But this happens in memory, and that's quick. Changing the page is the expensive part, and it stays small. Only very long lists need help: draw just the rows that are in view.</p>
<ul><li><b>The last song ends.</b> Then <code>now</code> would be 4. There is no fifth song, so <code>SONGS[now]</code> crashes. Should the player stop, or start again? Write this rule once, in a function that sets <code>now</code>, and use it for Next and for the end of a song.</li>
<li><b>Somebody deletes Rain while Snow is playing.</b> Snow moves up from place 2 to place 1, but <code>now</code> is still 2. Suddenly Wind is marked. So a real player stores the id of the song, not its place in the list.</li>
<li><b>Nothing new.</b> A tap on the song that's already playing gives the same state. Then no piece of the page may change.</li></ul>`]]},
faq:[
["I call <code>setCount(count + 1)</code> twice. Why does it add only one?", `<p>During one run of the component, <code>count</code> is a fixed value. If it's 0, both lines say "make it 1". The setter doesn't change the variable, it asks React for a new run with a new value. If one update builds on another, hand over a function: <code>setCount(c =&gt; c + 1)</code>. React works through these functions one by one, and each gets the result of the one before: first 1, then 2.</p>`],
["What's the difference between props and state?", `<p>Props come from outside: the parent hands them over, and the component may only read them. State belongs to the component itself, which changes it with the setter. The state of one component is often a prop of another: the list knows which song is playing, and tells each row. If two components need the same value, keep it in the nearest parent they share, and hand it down to both.</p>`],
["What is JSX? HTML inside JavaScript?", `<p>It looks like HTML, but before it reaches the browser, a tool turns it into normal function calls. <code>&lt;p&gt;Hi&lt;/p&gt;</code> becomes a call that returns a small object: "a p with the text Hi". That's the description that React compares. It also explains the rules that look odd: any JavaScript expression can stand in the braces, and it's <code>className</code>, because <code>class</code> already means something in JavaScript.</p>`],
["Why does my effect run twice while I develop?", `<p>That's Strict Mode, and many new projects have it switched on. During development, React runs the effect of a new component, cleans it up, and runs it again straight away. It wants to show you a missing cleanup: if your effect opens a connection and never closes it, you now have two. In the finished app, the extra run doesn't happen. So leave Strict Mode on, and return a function from the effect that cleans up.</p>`],
["Why is my state gone when I reload the page?", `<p>State lives in the memory of the open page, and a reload starts the page from zero. So ask for each value where it should survive. A filter or a page number belongs in the address: then a link to it works for others too. A small setting, such as dark mode, can go into <code>localStorage</code>. What really matters, such as an order, belongs on the server. The state is then only a copy for the screen.</p>`]],
myth:[
["A component runs again only when its props change", `It also runs again when its own state changes, when a context that it reads changes, and normally every time its parent runs. That's rarely a problem: a run only makes a new description. The page changes only where the description is different.`],
["The virtual DOM makes React faster than changing the page by hand", `Changing exactly the right piece by hand is less work. React first has to find that piece, by comparing. What you gain is that you don't have to know which piece it is, and it's fast enough for most pages. Svelte and Solid do it without a virtual DOM.`],
["All state belongs in one big store", `Most state is needed in one corner only: an open menu, the text in a field. Keep it there. If everything is in one store, every component depends on it, and you can't use any of them without it. Share only what several parts really need.`],
["<code>useMemo</code> everywhere makes the app faster", `Each one costs something too: React keeps the old value, and compares the dependencies in every run. Measure first, and use it where something is really slow. The React Compiler can add such shortcuts by itself when the app is built.`]]});
// ==== web.fastapi ====
MORE({id:"web.fastapi",
wk:{t:"Three times \"not found\", and then nobody gets an answer",
h:`<p>A school library has an API: <code>GET /books/4</code> gives the title of book 4. It's slow to open a connection to the database. So the program keeps three of them ready, and each request borrows one and gives it back. This is called a <b>pool</b>.</p>
<p>On Monday at ten, the API stops. Nobody gets an answer any more, although the database has nothing to do. The log shows no crash, only a few 404s: somebody asked for books that don't exist. What happened?</p>`,
steps:[
["1. The obvious way: borrow, use, give back", `<pre><code>@app.get("/books/{book_id}")
def get_book(book_id: int):
    db = pool.get()
    book = db.find(book_id)
    if book is None:
        raise HTTPException(404)
    pool.put(db)
    return book</code></pre>
<p>It reads like the plan, and every test with a real book passes. But look at the <code>raise</code>. It leaves the function at once, so the line <code>pool.put(db)</code> never runs. After each 404, one connection is missing.</p>`],
["2. Trace it: something leaks", `<table class="trace"><tr><th>request</th><th>answer</th><th>free after it</th></tr>
<tr><td>book 4</td><td>200</td><td>3</td></tr><tr><td>book 99</td><td>404</td><td>2</td></tr>
<tr><td>book 7</td><td>200</td><td>2</td></tr><tr><td>book 98</td><td>404</td><td>1</td></tr>
<tr><td>book 99</td><td>404</td><td>0</td></tr><tr><td>book 4</td><td>none, it waits</td><td>0</td></tr></table>
<p>The last request asks for a real book and gets nothing. <code>pool.get()</code> waits for a connection that nobody will bring back. Each waiting request also keeps a thread busy, and there are only so many threads. So in the end, other <code>def</code> endpoints stop answering too, even those that need no database.</p>
<p>A bug like this is called a leak. A little gets lost each time, and the trouble comes much later, for somebody who did nothing wrong.</p>`],
["3. What to carry along: the duty to give it back", `<p>There are three ways out of this function: the answer, the 404, and a crash that nobody expected. <b>Each of them must give the connection back.</b> Python has a word for that: what stands under <code>finally</code> runs on every way out.</p>
<p>So you could write <code>try</code> and <code>finally</code> into every endpoint. But when there are 30 of them, somebody forgets it in the next one. It's better to write it once, in a place that all of them use.</p>`],
["4. Write it once: a dependency with yield", `<pre><code>def get_db():
    db = pool.get()
    try:
        yield db
    finally:
        pool.put(db)

@app.get("/books/{book_id}")
def get_book(book_id: int, db=Depends(get_db)):
    book = db.find(book_id)
    if book is None:
        raise HTTPException(404)
    return book</code></pre>
<p><code>yield</code> is a pause. FastAPI runs <code>get_db</code> up to this line and hands the connection to your endpoint. When the endpoint is done, with an answer or with an error, <code>get_db</code> goes on and clears up. The endpoint only says what it needs: <code>db=Depends(get_db)</code>. Giving it back isn't its job any more, so it can't forget it.</p>`],
["5. Trace one 404 again", `<table class="trace"><tr><th>who</th><th>does what</th><th>free</th></tr>
<tr><td>get_db</td><td>borrows a connection, then pauses</td><td>2</td></tr>
<tr><td>get_book</td><td>looks for book 99: not there</td><td>2</td></tr>
<tr><td>get_book</td><td>raises the 404 and is done</td><td>2</td></tr>
<tr><td>get_db</td><td>goes on and gives it back</td><td>3</td></tr></table>
<p>The person who asked still gets the 404. But on its way out, the error passes <code>get_db</code>, and there the connection goes back into the pool. After the same six requests, three connections are free, and the last request gets its 200.</p>`],
["6. The code", `<pre><code class="py">from contextlib import contextmanager
from queue import Queue

BOOKS = {4: "Red Boat", 7: "Night Train"}
pool = Queue()
for name in ("a", "b", "c"):          # three connections
    pool.put(name)

class HTTPException(Exception):
    pass

def get_db():
    db = pool.get()
    try:
        yield db                      # now the endpoint works
    finally:
        pool.put(db)                  # on every way out

def get_book(book_id, db):            # your endpoint
    if book_id not in BOOKS:
        raise HTTPException(404)
    return BOOKS[book_id]

def handle(book_id):                  # FastAPI's part
    try:
        with contextmanager(get_db)() as db:
            return 200, get_book(book_id, db)
    except HTTPException as error:
        return error.args[0], None

codes = [handle(b)[0] for b in (4, 99, 7, 98, 99, 4)]
codes, pool.qsize()  # -&gt; ([200, 404, 200, 404, 404, 200], 3)</code></pre>
<p>FastAPI does it in the same way: it makes a <code>with</code> block out of your function with <code>yield</code>.</p>`],
["7. The cost, and the cases to test", `<p>A request keeps its connection until it's finished. So with three connections, only three requests can use the database at the same time, and the fourth has to wait a moment. That's fine if nobody keeps one for long. Don't call a slow service somewhere else while you hold a connection.</p>
<ul><li><b>Test the way out that goes wrong.</b> Ask for a missing book as often as there are connections, and then for a real one. A test that only asks for real books never finds this bug.</li>
<li><b>Test the crash too.</b> Let <code>find</code> raise an error. The client gets a 500, and afterwards three connections must be free.</li>
<li><b>Think of everything you borrow.</b> Files and locks leak in the same way. In normal Python code, <code>with</code> is the short form of <code>try</code> and <code>finally</code>.</li></ul>`]]},
faq:[
["Why do I need uvicorn too? Isn't FastAPI the server?", `<p>No. FastAPI decides what your program answers. uvicorn is the server: it listens at the port, reads the bytes that arrive and turns them into requests. The two talk through a fixed interface called ASGI, so you can take another server without changing your code. <code>uvicorn main:app</code> tells the server where your app is: in <code>main.py</code>, under the name <code>app</code>. The command <code>fastapi dev</code> starts uvicorn for you.</p>`],
["How does FastAPI know where a value comes from?", `<p>From its name and its type. If the name stands in the path, as in <code>/items/{item_id}</code>, the value comes from the path. If not, and the type is simple, such as <code>int</code> or <code>str</code>, it comes from the query. If the type is a Pydantic model, it comes from the body. That explains a strange error: with <code>itemid</code> in the function and <code>item_id</code> in the path, you get a 422, because FastAPI now looks for <code>itemid</code> in the query.</p>`],
["Newer code says <code>Annotated[...]</code>. What is that?", `<p>The same thing, written in a newer way. <code>db: Annotated[Session, Depends(get_db)]</code> says two things about <code>db</code>: what it is, for you and your editor, and where it comes from, for FastAPI. In the older way, <code>Depends</code> stands in the place of the default value. Both work. The FastAPI docs recommend the newer one, because the function then stays a normal function that you can also call yourself.</p>`],
["Why two models for one thing, such as <code>UserIn</code> and <code>UserOut</code>?", `<p>Because what comes in isn't what may go out. A new user sends a password, and that must never come back. The answer has an id and a date, and a client must not be able to choose those. With <code>response_model=UserOut</code>, only the fields of <code>UserOut</code> leave the server, even if your function returns the whole row from the database. And if somebody adds a column with the salary next year, it stays inside.</p>`],
["How do I test an endpoint without the real database?", `<p>Swap the dependency. Write a function <code>fake_db</code> that returns a fake connection, and in the test set <code>app.dependency_overrides[get_db] = fake_db</code>. Now every endpoint gets the fake one, without a change in its code. That works because an endpoint with <code>Depends</code> doesn't fetch the connection itself: you decide in one place what it gets. Take the override out again after the test, or the next test gets the fake too.</p>`]],
myth:[
["<code>async def</code> makes my endpoint faster", `One request takes just as long as before. <code>async</code> only lets the server look after others while this one waits at an <code>await</code>. If your endpoint calculates instead of waiting, it even does harm: the other requests of this worker get no turn until it's done.`],
["FastAPI checks the input, so what arrives is safe", `It checks the form that you have described: a number is a number, a text isn't longer than you allow. It can't know that order 7 belongs to somebody else, or that your hotel is closed in May. Such rules are your job, in the endpoint or in a dependency.`],
["Type hints stop wrong values in Python", `Python itself ignores them while the program runs: you can call <code>def f(x: int)</code> with a text, and nobody complains. FastAPI reads the hints and checks, but only at the door, for requests. Between your own functions nobody checks.`],
["A dependency runs once, when the program starts", `Normally it runs for every request, and only once within it, even if several parts need it. So don't create anything expensive there. The pool is made when the program starts, and the dependency only borrows from it. (Since FastAPI 0.166, <code>scope="lifespan"</code> can make it run once, when the app starts.)`]]});
// ==== web.auth ====
MORE({id:"web.auth",
wk:{t:"A stolen phone: how long can the thief see the photos?",
h:`<p>At 10:00, Mia's phone is stolen. It isn't locked, and she is logged in to the photo app. At 10:05 she sits down at her laptop and presses "Log out on all devices".</p>
<p>How long can the thief still look at her photos? That depends on how the server knows who is logged in.</p>`,
steps:[
["1. The obvious way: a token that's valid for a month", `<p>At the login, the server wrote a token: "This is Mia, valid for 30 days". Then it signed it. The app sends the token along with every request. The server checks the signature and the date, and that's all. It needs no list and no database for that.</p>
<p>Now Mia presses the button. What can the server do? It has no list where it could cross something out. And the token on the stolen phone is fine: the signature is right, and the 30 days aren't over. So the thief stays in, perhaps for weeks.</p>`],
["2. The other way: a list on the server", `<p>With a session, the app gets only a long random number. The server keeps a list, the session store: this number belongs to Mia. It looks into the list for every request. The button deletes all of Mia's lines, and at the next request the thief is out.</p>
<p>The price: one look into the list for each request. And if you have ten servers, all of them need the same list.</p>`],
["3. The middle: a token for 15 minutes", `<p>Now the app gets two things. The <b>access token</b> is valid for 15 minutes, and the server checks only its signature and the time. The <b>refresh token</b> is in the list. The app needs it only when the access token has run out, to get a new one.</p>
<p>So here is what to carry along when you compare the three ways: <b>when does the server look into its list the next time?</b> Logging out only changes the list. It takes effect when somebody looks.</p>`],
["4. Trace it", `<p>The phone got its last access token at 9:58, so that one is good until 10:13. The thief opens the app again and again:</p>
<table class="trace"><tr><th>time</th><th>30 days</th><th>session</th><th>15 minutes</th></tr>
<tr><td>10:04</td><td>in</td><td>in</td><td>in</td></tr>
<tr><td>10:07</td><td>in</td><td><b>out</b></td><td>in</td></tr>
<tr><td>10:12</td><td>in</td><td>out</td><td>in</td></tr>
<tr><td>10:14</td><td>in</td><td>out</td><td><b>out</b></td></tr>
<tr><td>next day</td><td>in</td><td>out</td><td>out</td></tr></table>
<p>At 10:14 the short token has run out. The app sends the refresh token, the server looks into its list and finds nothing. So with a session the button works at once, and with short tokens after 15 minutes at the latest. With the long token it doesn't work at all.</p>`],
["5. What does it cost? The code", `<p>Say the app sends a request every 2 minutes, 8 hours a day. How often does the server have to look into its list?</p>
<pre><code class="py">def looks(life, gap=2, day=8 * 60):   # all in minutes
    count, good_until = 0, 0
    for now in range(0, day, gap):
        if now &gt;= good_until:         # run out: ask the list
            count += 1
            good_until = now + life
    return count

[looks(life) for life in (0, 5, 15, 60)]  # -&gt; [240, 80, 30, 8]</code></pre>
<p>A life of 0 minutes means that the server believes nothing without its list. That's a session.</p>`],
["6. One number decides", `<table class="trace"><tr><th>good for</th><th>looks a day</th><th>thief stays in</th></tr>
<tr><td>0 min (session)</td><td>240</td><td>0 min</td></tr>
<tr><td>5 min</td><td>80</td><td>up to 5 min</td></tr>
<tr><td>15 min</td><td>30</td><td>up to 15 min</td></tr>
<tr><td>60 min</td><td>8</td><td>up to 60 min</td></tr>
<tr><td>30 days</td><td>1 in 30 days</td><td>up to 30 days</td></tr></table>
<p>So sessions and tokens aren't two different worlds. You choose one number: how long does the server trust a token without looking? The longer, the less work it has, and the longer a thief stays in. With 15 minutes, 7 out of 8 looks are saved here, and the damage stays small.</p>`],
["7. The cases to test, and which way to choose", `<ul><li><b>The minutes in between.</b> At 10:12 the thief is still in. That's no bug: it's the price of not looking. So for big steps, such as a new email address or a payment, ask for the password again.</li>
<li><b>Nobody presses the button.</b> The refresh token is on the stolen phone too, so the thief gets a new access token every 15 minutes, until Mia notices. That's why many apps show you a list of your devices, and why a login should end after a fixed time, however often it's used.</li>
<li><b>The list can't be reached.</b> With sessions, nobody gets in. With short tokens, everybody can go on until theirs runs out.</li></ul>
<p>For one website with its own server, take sessions: a look into the list is cheap, and logging out works at once. Short tokens pay off when many services have to know who is asking.</p>`]]},
faq:[
["Cookie or <code>Authorization</code> header: what's the difference?", `<p>Who adds it. The browser adds a cookie by itself when it sends a request to your site. That can include requests which another site has triggered. An attack that uses this is called CSRF, and the cookie setting <code>SameSite</code> stops most of it. A header with a token is added only by your own code, so another site can't use your login in this way. But then your code must be able to read the token, and so can any script that an attacker gets into your page. For a website, take the cookie. For a phone app or another server, take the header.</p>`],
["Authentication and authorisation: isn't that the same?", `<p>No. Authentication asks: who are you? That's the login. Authorisation asks: may you do this? A valid session or token answers only the first question. When Ben is logged in and opens <code>/invoices/7</code>, the server still has to check that invoice 7 is his. This second check is often forgotten, and then every user can read every invoice. If the first check fails, the answer is a 401, if the second fails, a 403.</p>`],
["HS256 or RS256: which signature do I need?", `<p>Ask who has to check the token. HS256 uses one secret for signing and for checking, so everybody who can check a token could also make one. For a single server that's fine. RS256 uses two keys. Only the login server has the private one and can sign. All others get the public one, and with that they can only check. Take it when several services or other companies read your tokens. ES256 works in the same way, with shorter signatures.</p>`],
["How long should a login last?", `<p>Ask what a stranger could do with it. A bank logs you out after a few minutes without a click. A photo app can keep you logged in for months, if you can see your devices and log them out. It helps to have two limits: one for doing nothing, and one that counts from the login and can't be extended. The access token is another matter. It lives for minutes, and nobody notices when the app renews it.</p>`],
["What if somebody steals the key that signs the tokens?", `<p>Then they can write a perfect token for any user, and you can't tell it from a real one. Change the key at once. That ends all old tokens, the real ones too, and people may have to log in again. So never put the key into your code or your Git repository. If you change keys regularly, let the server accept both the old and the new one for a while. The header of a JWT has a field for this, <code>kid</code>: it says which key was used.</p>`]],
myth:[
["If I delete the cookie, I'm logged out", `Only in this browser. The server still has the session, and somebody who has copied the number can go on using it. A real logout deletes the session on the server too.`],
["JWTs are newer, so they are safer than sessions", `They solve another problem: many servers can check a token without asking a common list. The price is that you can't take it back. For one website with its own server, a session is simpler, and logging out works at once.`],
["With HttpOnly, a script on my page can do no harm", `It can't read the cookie. But it runs in your page, so it can send requests, and the browser adds the cookie to them. HttpOnly prevents the theft of the cookie, not the misuse of the login. You still have to keep an attacker's scripts out.`],
["The user's number is good enough as a session id", `Then anybody can try 1, 2, 3 and be somebody else. A session id must be long and random, so that nobody can guess it, for example <code>secrets.token_urlsafe(32)</code>. And every login must get a new one: otherwise somebody who knew the number before the login is logged in too.`]]});
// ==== web.how ====
MORE({id:"web.how",
wk:{t:"You and Kim are in the same online shop. Whose cart is it?",
h:`<p>The address <code>shop.example.com/cart</code> is the same for everybody, but each visitor wants to see their own cart. You and Kim use the shop at the same time. The server gets six requests, one after the other:</p>
<ol><li>Your laptop puts a lamp into the cart.</li><li>Kim's laptop puts a mug into the cart.</li><li>Your laptop adds a book.</li><li>Kim's laptop opens the cart.</li><li>Your laptop opens the cart.</li><li>Your phone opens the cart.</li></ol>
<p>What does each of you see? And how can the server know whose cart it has to show?</p>`,
steps:[
["1. The obvious way: one list on the server", `<p>You write the back end. It has a list called <code>cart</code>. A POST request puts something in, and a GET request shows what is in it. You try it out on your own computer, and everything works.</p>
<p>Then Kim opens the cart (request 4) and sees a lamp, a mug and a book. All visitors talk to the same server, so they all share the same list. You didn't notice it, because in your test you were the only visitor.</p>`],
["2. Doesn't the server see who is asking?", `<p>Look at what arrives. Your request says <code>GET /cart</code>, and so does Kim's. Every request stands alone, and nothing in it says "it's me again". This is what people mean when they call HTTP <b>stateless</b>.</p>
<p>The server also sees the IP address that a request comes from. But an address isn't a name. At home or at school, many devices often share one address on the internet. And your phone gets another one when it changes from the Wi-Fi to the mobile network.</p>`],
["3. What to carry along: a number", `<p>So the server gives each new visitor a number, like the ticket in a cloakroom. It sends the number along with its first response:</p>
<pre><code>HTTP/1.1 201 Created
Set-Cookie: visitor=1</code></pre>
<p>The browser keeps it and puts it into its next requests to this shop, without being told again:</p>
<pre><code>GET /cart HTTP/1.1
Host: shop.example.com
Cookie: visitor=1</code></pre>
<p>A small text that the browser keeps like this is called a <b>cookie</b>. Now both sides have a job: <b>the browser keeps the number, and the server keeps the cart</b>. So a request doesn't bring the cart, only the number.</p>`],
["4. Trace it", `<table class="trace"><tr><th>request</th><th>cookie</th><th>cart</th><th>what is in it</th></tr>
<tr><td>laptop: POST lamp</td><td>none</td><td>new: 1</td><td>lamp</td></tr>
<tr><td>Kim: POST mug</td><td>none</td><td>new: 2</td><td>mug</td></tr>
<tr><td>laptop: POST book</td><td>1</td><td>1</td><td>lamp, book</td></tr>
<tr><td>Kim: GET</td><td>2</td><td>2</td><td>mug</td></tr>
<tr><td>laptop: GET</td><td>1</td><td>1</td><td>lamp, book</td></tr>
<tr><td>phone: GET</td><td>none</td><td>new: 3</td><td>nothing</td></tr></table>
<p>The first two requests bring no cookie. For the server these are two strangers, and each one gets a new number. From then on, each number leads to its own cart, and Kim sees only the mug.</p>`],
["5. The code", `<pre><code class="py">from itertools import count

# the server keeps these
numbers, carts = count(1), {}

def server(number, add):
    if number not in carts:  # a stranger
        number = next(numbers)
        carts[number] = []
    if add:
        carts[number].append(add)
    return number, list(carts[number])

# the browsers keep these
cookies, shown = {}, []
for who, add in [("laptop", "lamp"), ("Kim", "mug"),
                 ("laptop", "book"), ("Kim", None),
                 ("laptop", None), ("phone", None)]:
    cookies[who], cart = server(cookies.get(who), add)
    shown.append(cart)
shown[3:]  # -&gt; [['mug'], ['lamp', 'book'], []]</code></pre>
<p>Look at what <code>server</code> receives: a number, and perhaps a thing to add. It never learns the names <code>laptop</code> and <code>Kim</code>. Those exist only in the part that plays the browsers. And <code>list(…)</code> makes a copy, because an answer that has been sent doesn't change any more.</p>`],
["6. Why is the cart on your phone empty?", `<p>The cookie is in the browser of your laptop. Your phone has never been here, so it brings no number and gets a new one. <b>The number belongs to a browser, not to a person.</b></p>
<p>That's one reason why shops have a login. If you log in on both devices, the server can note that the numbers 1 and 3 belong to the same account. Then it can show you the same cart on both.</p>`],
["7. Cost, and the cases to test", `<p>Finding a cart costs one look into a dict: O(1), however many visitors there are. But every new visitor leaves an entry behind, so n visitors need O(n) memory. Delete old carts after some time.</p>
<ul><li><b>A number that the server doesn't know</b>, for example because the cart was deleted. It must start a new cart, and not crash.</li>
<li><b>A changed number.</b> Kim can edit the cookie and send 1 instead of 2. Then Kim sees your cart. So a real shop doesn't count 1, 2, 3. It uses a long random text that nobody can guess, for example from <code>secrets.token_urlsafe()</code>.</li>
<li><b>A second server.</b> If each server has its own <code>carts</code>, your things are there one moment and gone the next. Keep the carts in a database that both servers ask.</li></ul>`]]},
faq:[
["Can my own laptop be a server?", `<p>Yes. A server is first of all a program that waits for requests. The computer that it runs on is called a server too. Try it: go to a folder with a web page in it, run <code>python -m http.server --bind 127.0.0.1</code> and open <code>http://localhost:8000</code>. The name localhost means "this same computer". So don't send this link to a friend: there, it points to your friend's own computer.</p>`],
["Why does my picture show on my computer, but not on the website?", `<p>Look at the address in the HTML. <code>C:\\pictures\\cat.jpg</code> is a place on your own disk, and nobody else has your disk. Write an address on the server, such as <code>img/cat.jpg</code>, and upload the picture too. Check the capital letters as well: on many servers, <code>Cat.JPG</code> and <code>cat.jpg</code> are two different files. If the developer tools show a 404, the server has found nothing at exactly this address.</p>`],
["What's the difference between a page and an API?", `<p>Who reads the answer. For a page, the server sends HTML, and the browser turns it into something for people. An API sends only the data, usually as JSON: <code>{"items": 2, "total": 45}</code>. That's for a program: the JavaScript in the page, an app on a phone, or another server. Both travel over HTTP, and the same back end often does both.</p>`],
["Can the server send me something without being asked?", `<p>Not in plain HTTP: the browser asks, the server answers, and then there is silence. So a page that shows new messages by itself needs a trick. It can ask again every few seconds. Or it opens a connection that stays open, so that the server can say something at any time. That's what server-sent events and WebSockets are for.</p>`],
["How does my own page get onto the web?", `<p>You need a computer that is always on and that others can reach. You can rent space on one: that's called hosting. If your site is made of finished files, a host for files is enough. If a program has to run for each request, the host must be able to run it. And you need a name. Many hosts lend you one under their own domain. Or you register a domain of your own, and a DNS entry says at which address the computer is.</p>`]],
myth:[
["What the page doesn't show, nobody can see", `Whatever the server has sent can be read with a few clicks: comments in the HTML, hidden fields, a password in the JavaScript. So send only what this visitor may know, and keep secrets on the server.`],
["If I delete my cookies, the shop forgets me", `You delete only the number in your own browser. What the server has stored stays there: the old cart, your orders, your address. Your next visit looks like the visit of a stranger. But when you log in, the shop knows again which data is yours.`],
["The server knows that I'm still reading its page", `It knows only that it has sent the page. You can switch off the Wi-Fi and read on. The server hears from you again only when your browser sends something new: because you click, or because a script in the page does it by itself.`],
["A static site can't react to anything", `Static means that the server sends finished files, the same ones to everybody. One of these files can be JavaScript, and that runs in the browser. It can open a menu, work something out, or fetch new data from an API.`]]});
// ==== web.html ====
MORE({id:"web.html",
wk:{t:"Five fields on the form, but only three values arrive",
h:`<p>Two children want to go on a school trip. Somebody opens this form:</p>
<pre><code>&lt;form action="/trip" method="post"&gt;
  &lt;label for="who"&gt;Name&lt;/label&gt;
  &lt;input id="who" name="kids"&gt;
  &lt;label for="tel"&gt;Phone&lt;/label&gt;
  &lt;input id="tel" type="tel"&gt;
  &lt;label&gt;&lt;input type="checkbox"
    name="vegan"&gt; Vegan food&lt;/label&gt;
  &lt;label&gt;&lt;input type="checkbox"
    name="bus"&gt; By bus&lt;/label&gt;
  &lt;label for="day"&gt;Day&lt;/label&gt;
  &lt;select id="day" name="day"&gt;
    &lt;option value="fri"&gt;Friday&lt;/option&gt;
    &lt;option value="sat"&gt;Saturday&lt;/option&gt;
  &lt;/select&gt;
  &lt;button&gt;Sign up&lt;/button&gt;
&lt;/form&gt;</code></pre>
<p>They type <code>Kim &amp; Lee</code> and <code>555 0134</code>, leave the first box empty, tick the second one, choose Saturday and press the button. What exactly does the server get?</p>`,
steps:[
["1. The obvious answer: everything that I can see", `<p>There are five fields on the screen, so you expect five values. The program on the server reads one after the other, and at the phone number it stops with an error: there is no such value.</p>
<p>Now many people look for the mistake in the server program. But the number never got there: the browser didn't send it. The screen can't tell you why, because with and without the mistake the form looks exactly the same. You have to read the HTML as the browser reads it.</p>`],
["2. Three questions for each field", `<p>When the button is pressed, the browser goes through the form from top to bottom. The labels don't matter to it now. For each field it asks:</p>
<ol><li><b>Does it have a <code>name</code>?</b> If not, it is left out.</li>
<li><b>Is it switched off</b>, with <code>disabled</code>? Then it is left out.</li>
<li><b>Is it a box that isn't ticked?</b> Then it is left out.</li></ol>
<p>In this form, each field that is left gives a pair: its name and its value. That is what you carry along: <b>a list of pairs</b>.</p>`],
["3. Trace it", `<table class="trace"><tr><th>field</th><th>name</th><th>sent?</th><th>pair</th></tr>
<tr><td>Name</td><td>kids</td><td>yes</td><td>kids: Kim &amp; Lee</td></tr>
<tr><td>Phone</td><td>none</td><td>no, it has no name</td><td>none</td></tr>
<tr><td>Vegan food</td><td>vegan</td><td>no, it isn't ticked</td><td>none</td></tr>
<tr><td>By bus</td><td>bus</td><td>yes</td><td>bus: on</td></tr>
<tr><td>Day</td><td>day</td><td>yes</td><td>day: sat</td></tr></table>
<p>Three pairs are left. The bus box gives <code>on</code>, because that is what a browser sends for a ticked box without a <code>value</code>. And the day is <code>sat</code>, the <code>value</code> of the option. The word Saturday is only for people.</p>`],
["4. Three pairs become one text", `<p>The browser writes <code>=</code> inside a pair and <code>&amp;</code> between two pairs. But somebody has typed an <code>&amp;</code> as well, and the server would think that a new pair starts there. So a typed <code>&amp;</code> is written as <code>%26</code>, and a space as <code>+</code>. This is the request, with only the headers that matter here:</p>
<pre><code>POST /trip HTTP/1.1
Host: school.example.com
Content-Type: application/x-www-form-urlencoded
Content-Length: 31

kids=Kim+%26+Lee&amp;bus=on&amp;day=sat</code></pre>
<p>The <code>Content-Type</code> tells the server how to read the text. The server turns the signs back, and its program sees <code>Kim &amp; Lee</code> again.</p>`],
["5. The code", `<pre><code class="py">from urllib.parse import urlencode

def form_body(fields):
    pairs = []
    for f in fields:
        if "name" not in f or f.get("disabled"):
            continue
        if f["type"] == "checkbox" and not f["ticked"]:
            continue
        pairs.append((f["name"], f.get("value", "on")))
    return urlencode(pairs)

trip = [
    {"type": "text", "name": "kids", "value": "Kim &amp; Lee"},
    {"type": "tel", "value": "555 0134"},
    {"type": "checkbox", "name": "vegan", "ticked": False},
    {"type": "checkbox", "name": "bus", "ticked": True},
    {"type": "select", "name": "day", "value": "sat"},
]
form_body(trip)  # -&gt; 'kids=Kim+%26+Lee&amp;bus=on&amp;day=sat'</code></pre>
<p>The two lines with <code>if</code> are the three questions from step 2. <code>urlencode</code> does step 4.</p>`],
["6. The repair", `<p>Give the phone field a name: <code>&lt;input id="tel" name="phone" type="tel"&gt;</code>. It had an <code>id</code> already, but the id stays in the browser. It is there for the label, for CSS and for scripts. The <code>name</code> is the word under which the server finds the value.</p>
<p>The vegan box is fine as it is. But the person who writes the server program has to know: <b>an empty box doesn't send "no", it sends nothing</b>. So the program shouldn't ask what the value is. It should ask if there is one.</p>`],
["7. Cost, and the cases to test", `<p>The browser looks at each field once, so n fields cost O(n). Test these cases:</p>
<ul><li><b>An empty text field.</b> It is sent, as <code>kids=</code> with nothing after it. So an empty text and an empty box behave differently.</li>
<li><b>Several boxes with the same name</b>, for example two days with <code>name="day"</code>. Each ticked one sends its own pair: <code>day=fri&amp;day=sat</code>. The server has to expect a list.</li>
<li><b>Two buttons</b>, such as Save and Delete. Give both the same name and different values. Only the button that was pressed is sent.</li></ul>`]]},
faq:[
["<code>id</code>, <code>class</code> and <code>name</code>: what's the difference?", `<p>An <code>id</code> marks one single element of the page: a label points to it, a script finds it, and a link such as <code>#prices</code> jumps to it. A <code>class</code> marks a group, for example all prices, so that CSS can style them alike. The <code>name</code> of a form field is the word under which its value goes to the server. A field often has two of them: an id for its label, and a name for the server.</p>`],
["Why does the page reload when I click my button?", `<p>Because it is inside a form. There, a <code>&lt;button&gt;</code> sends the form unless you say something else, and the browser loads the server's answer as a new page. Should the button only run some JavaScript? Write <code>&lt;button type="button"&gt;</code>. Should the form be sent, but without a new page? Then a script has to handle the <code>submit</code> event, stop the normal sending with <code>event.preventDefault()</code>, and send the data with <code>fetch</code>.</p>`],
["<code>&lt;section&gt;</code>, <code>&lt;article&gt;</code> or <code>&lt;div&gt;</code>: which one do I use?", `<p>Ask what the piece is. Could it stand alone in another place, like a news story, a product or a comment? That's an <code>&lt;article&gt;</code>. Is it a part of the page with a heading of its own? That's a <code>&lt;section&gt;</code>. Do you only need a box, to place or colour something? Then a <code>&lt;div&gt;</code> is right. A div isn't a mistake. It only says nothing about what is in it.</p>`],
["Do I have to write <code>&lt;br /&gt;</code> with a slash?", `<p>No. <code>&lt;br&gt;</code> is enough, and in an HTML tag the slash does nothing. That's why <code>&lt;div /&gt;</code> is a trap: the browser ignores the slash, the div stays open, and whatever follows lands inside it. React code is different. It's written in JSX, which looks like HTML but has stricter rules, and there <code>&lt;br&gt;</code> without the slash is an error.</p>`],
["Why does my page show <code>Ã©</code> where I wrote <code>é</code>?", `<p>Your editor has saved the text as UTF-8, and there <code>é</code> takes two bytes. The browser has used another table, in which each byte is a letter of its own. Tell it the right one: put <code>&lt;meta charset="utf-8"&gt;</code> at the top of the <code>head</code>. Is it there already? Then look at the <code>Content-Type</code> header of the response. If the server names another table there, the header wins.</p>`]],
myth:[
["The page shows the spaces and empty lines that I type", `However many spaces and line breaks you type, the browser normally shows one space. For a new paragraph write <code>&lt;p&gt;</code>, for a new line <code>&lt;br&gt;</code>, and for more distance use CSS. <code>&lt;pre&gt;</code> keeps the text as you typed it.`],
["Tables are old-fashioned, so I shouldn't use <code>&lt;table&gt;</code>", `For data in rows and columns, such as a timetable, a table is exactly right: a screen reader can say which row and which column a cell belongs to. What's old-fashioned is a table that only puts pictures and menus side by side. That's a job for CSS.`],
["I can leave out <code>&lt;!DOCTYPE html&gt;</code>, the page works without it", `It shows, but by other rules. Without this first line, browsers behave like very old ones, so that very old pages still look right. This is called quirks mode, and some sizes come out differently in it. The line costs nothing, so always write it.`],
["With <code>required</code> and <code>type=\"email\"</code>, the server gets only good data", `These checks help honest people to find a typing mistake. But they run in the browser, and anybody can send a request without your form. And an address can have the right shape and still not exist. So the server has to check again.`]]});
