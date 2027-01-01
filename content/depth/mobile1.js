// ==== mobile.intro ====
MORE({id:"mobile.intro",
wk:{t:"One codebase for two phones: does it save half the work?",
h:`<p>A swimming pool wants an app for iPhone and Android. The team guesses how many weeks each part takes <b>for one kind of phone</b>. (The numbers are invented. In real life they are guesses too.)</p>
<table><tr><th>part</th><th>weeks</th></tr>
<tr><td>opening times and prices</td><td>2</td></tr><tr><td>booking a course</td><td>4</td></tr>
<tr><td>logging in</td><td>2</td></tr><tr><td>a widget on the home screen: how full is the pool?</td><td>2</td></tr></table>
<p>The team can write two native apps. Or it writes one app with a toolkit for both phones, for example Flutter. How much work does the second way save?</p>`,
steps:[
["1. The obvious answer: half of it", `<p>For one kind of phone, the parts add up to 10 weeks. Two native apps: every part is built twice, so 20 weeks. One codebase: every part is built once, so 10 weeks. That's half the work, and the decision looks easy.</p>
<p>But this sum is right only if <b>every</b> part can be shared. A single part that can't is enough to make it wrong.</p>`],
["2. Which parts can't be shared?", `<p>Flutter fills the window of your app: lists, forms, pictures. What appears <b>outside this window</b> is drawn by the phone, and each kind of phone has its own way to do it.</p>
<p>The widget is such a part: a small field on the home screen that people see without opening the app. (Flutter calls its own building blocks widgets too. That's something else.) So even with Flutter you write this field twice, once in Swift for the iPhone and once in Kotlin for Android.</p>
<p>Then there is a third job. The widget has to get the number of visitors from your shared code, and somebody has to build this connection. Let's say that it takes 1 week.</p>
<p>Let's call such a part <b>special</b>. Which parts are special depends on the toolkit, and it changes from year to year. So look it up for each part before you promise anything.</p>`],
["3. What to carry along: two totals", `<p>Go through the parts once, and add up both ways side by side. A part that takes w weeks for one phone costs:</p>
<ul><li><b>Ordinary part:</b> 2 × w weeks as two native apps, and w weeks if it's shared.</li>
<li><b>Special part:</b> 2 × w weeks as two native apps. With the toolkit it's 2 × w weeks as well, <b>plus 1</b> for the connection.</li></ul>
<p>So each ordinary part is a point for one codebase, and each special part is a point against it.</p>`],
["4. Trace it", `<table class="trace"><tr><th>part</th><th>weeks</th><th>native</th><th>shared</th></tr>
<tr><td>times</td><td>2</td><td>4</td><td>2</td></tr>
<tr><td>course</td><td>4</td><td>12</td><td>6</td></tr>
<tr><td>login</td><td>2</td><td>16</td><td>8</td></tr>
<tr><td>widget, special</td><td>2</td><td>20</td><td>13</td></tr></table>
<p>The last two columns show the totals so far. In the end it's 20 weeks against 13. One codebase is the better plan for the pool, but it saves 7 weeks and not 10.</p>`],
["5. The same 10 weeks, another app", `<p>A running club wants an app too. Most of it happens on the watch, because few people like to run with a phone in their hand. A watch is outside your app's window as well, so this part is special:</p>
<table class="trace"><tr><th>part</th><th>weeks</th><th>native</th><th>shared</th></tr>
<tr><td>my runs</td><td>1</td><td>2</td><td>1</td></tr>
<tr><td>watch, special</td><td>6</td><td>14</td><td>14</td></tr>
<tr><td>widget, special</td><td>3</td><td>20</td><td>21</td></tr></table>
<p>Again it's 10 weeks for one kind of phone, and 20 weeks for two native apps. But now the shared way takes 21. It saves 1 week on the list of runs, but it needs 1 extra week for each of the two connections. The same question, another app, <b>the opposite answer</b>.</p>`],
["6. The code", `<pre><code class="py">def compare(parts, connection=1):
    native = shared = 0
    for name, weeks, special in parts:
        native += 2 * weeks
        if special:
            shared += 2 * weeks + connection
        else:
            shared += weeks
    return native, shared

pool = [("times", 2, False), ("course", 4, False),
        ("login", 2, False), ("widget", 2, True)]
club = [("my runs", 1, False), ("watch", 6, True),
        ("widget", 3, True)]
compare(pool), compare(club)  # -&gt; ((20, 13), (20, 21))</code></pre>`],
["7. The cost, and what the sum can't see", `<p>It's one pass over the parts: O(n). Test it with ordinary parts only: the shared way costs exactly half. With special parts only, it costs more than two native apps. Then change one of your guesses a little. Say that the club's list of runs takes 3 weeks and not 1. Now it's 24 against 23, and the shared way wins. When a small change flips the answer, the weeks can't decide for you.</p>
<p>What does decide then? Things that aren't in the table:</p>
<ul><li><b>The people.</b> Your team knows Swift and Kotlin, but nobody has used Flutter? Add the weeks for learning it.</li>
<li><b>What stays double.</b> There are still two stores, and two kinds of phones to test on.</li>
<li><b>The web.</b> Without the widget, the pool has only ordinary parts. A website can do all of them, on every phone and without a store.</li></ul>
<p>This is a good order for an interview too: first the parts, then the people, and only then the name of a toolkit.</p>`]]},
faq:[
["Do I need a Mac to make an iPhone app?", `<p>Nearly always. Apple's tool for building apps is Xcode, and Xcode runs only on a Mac. Flutter and React Native don't change that: you can write the code on any computer, but the iPhone version is built on a Mac. It doesn't have to be yours: some services do this step for you on their machines. (Small apps can even be built on an iPad, with Swift Playground.) For Android you don't need a special computer, because Android Studio runs on Windows, macOS and Linux. And for a website, any computer will do.</p>`],
["What is a hybrid app?", `<p>A website packed into an app. The app opens a small browser without an address bar, called a web view, and your HTML, CSS and JavaScript run in it. So you can reuse your website and still be in the store. A small native part opens the way to the camera and other things. The app feels as good, or as bad, as the website inside it. React Native is something else: its JavaScript puts real native buttons on the screen. And be careful: Apple's rules ask for more than a repackaged website.</p>`],
["When does everybody have my new version?", `<p>Probably never. Many phones fetch new versions by themselves, but some people have switched that off. And some phones can't have yours: if it needs a newer Android or iOS than the phone can run, the phone keeps the last version that fits. So each time you raise the oldest system that you support, you leave some copies behind until their owners buy a new phone. Find out how many people that is before you do it.</p>`],
["What does Kotlin Multiplatform share, if each phone has its own screens?", `<p>The parts that nobody sees: the rules, the requests to the server, the database. Take the rule "a course can be cancelled until the day before". In two native apps it's written twice, and one day the two don't agree any more. Here it's written and tested once, in Kotlin. On top of it, each phone gets its own screens, in SwiftUI and in Compose. If you want to share the screens as well, there is Compose Multiplatform.</p>`],
["We have no money for an app yet. Can we start with a website?", `<p>Yes, and it's often a good start. People can try your idea without installing anything, and you can improve it every day. Much of it stays useful when the app comes: the server, its API, the design, and above all what you've learned about your users. What you usually write again are the screens. A hybrid app can take those over too, because it shows your website.</p>`]],
myth:[
["Cross-platform apps are slow", `With lists, forms and pictures, hardly anybody notices a difference. An app usually feels slow for reasons that are the same everywhere: huge pictures, a slow server, or heavy work while a finger is scrolling. The difference can matter when an app works hard on every single frame, as in video editing or AR.`],
["With one codebase, I only have to test once", `The same code meets two systems. On Android, going back is part of the system and works in every app. On the iPhone, each app has to offer its own way back. The two ask for permissions in different ways, and their keyboards leave you a different amount of room. So every version needs a look on both, and on real phones.`],
["The store checks whether my app works", `The reviewers check rules: does it crash, does it do what its description says, what happens to people's data, how does it take money? If your app adds up a bill wrongly, they probably won't notice. Finding that is a job for your own tests.`],
["A key that is hidden inside the app stays secret", `Everybody who installs the app has its files, and free tools can take them apart and search them. That works with compiled code too. So don't put a password or a secret key into an app. Keep it on your server, and let the app ask the server.`]]});
// ==== mobile.pwa ====
MORE({id:"mobile.pwa",
wk:{t:"One bar of signal: how long should people wait?",
h:`<p>A small PWA shows the departures at the central station. You're on your way there, and you open it four times. The board on the server changes all the time. This is how long the server's answer takes (invented numbers):</p>
<table><tr><th>when</th><th>where you are</th><th>answer after</th></tr>
<tr><td>8:00</td><td>at home, on the Wi-Fi</td><td>1 second</td></tr>
<tr><td>8:10</td><td>on the bus, one bar of signal</td><td>25 seconds</td></tr>
<tr><td>8:20</td><td>in a tunnel, no signal</td><td>never</td></tr>
<tr><td>8:30</td><td>at the station, on the Wi-Fi</td><td>1 second</td></tr></table>
<p>Which board do you see each time, and how long do you wait for it?</p>`,
steps:[
["1. The obvious way: always ask the server", `<p>That's what a normal website does. At home it's fine. On the bus you look at an empty page for 25 seconds. And in the tunnel you get the browser's error page, although your phone has already shown you this board twice today. Nobody kept it.</p>`],
["2. Keep a copy: network-first", `<p>Now a service worker stands between the page and the network. It asks the server, and it keeps a copy of each answer. If a request <b>fails</b>, it hands out the copy. This strategy is called network-first. The column "board from" says how fresh your board is:</p>
<table class="trace"><tr><th>when</th><th>answer after</th><th>board from</th><th>you wait</th></tr>
<tr><td>8:00</td><td>1 s</td><td>8:00</td><td>1 s</td></tr>
<tr><td>8:10</td><td>25 s</td><td>8:10</td><td>25 s</td></tr>
<tr><td>8:20</td><td>never</td><td>8:10</td><td>0 s</td></tr>
<tr><td>8:30</td><td>1 s</td><td>8:30</td><td>1 s</td></tr></table>
<p>The tunnel is solved. The phone knows that it has no signal, so the request fails at once, and out comes the copy. But look at 8:10. You still wait for 25 seconds, <b>although there is a copy from 8:00</b>. Nothing has failed here. The answer is only slow, and nobody has told the service worker how slow is too slow.</p>`],
["3. What to carry along", `<p>Three things: <b>the copy, the time when it was made, and a limit</b>, for example 3 seconds. With each request, a clock starts. If the server is faster, you see the fresh board. If the clock is faster, you see the copy, and the page writes "as of 8:00" above it.</p>
<p>Don't throw the late answer away. When it arrives at last, it becomes the new copy. The next visit may need it.</p>`],
["4. Trace it", `<table class="trace"><tr><th>when</th><th>answer after</th><th>board from</th><th>you wait</th></tr>
<tr><td>8:00</td><td>1 s</td><td>8:00</td><td>1 s</td></tr>
<tr><td>8:10</td><td>25 s</td><td>8:00</td><td>3 s</td></tr>
<tr><td>8:20</td><td>never</td><td>8:10</td><td>0 s</td></tr>
<tr><td>8:30</td><td>1 s</td><td>8:30</td><td>1 s</td></tr></table>
<p>On the bus you now wait for 3 seconds, and you see a board that is 10 minutes old. In the tunnel you see the board from 8:10, because the late answer was kept. On the whole way you wait for 5 seconds, and not for 27.</p>`],
["5. The code", `<pre><code class="py">def trip(visits, limit):
    copy, seen = None, []
    for now, delay in visits:       # delay None: no signal
        answers = delay is not None
        if answers and (delay &lt;= limit or copy is None):
            seen.append((now, delay))        # the fresh board
        elif copy is None:
            seen.append(("no board", 0))
        else:
            seen.append((copy, limit if answers else 0))
        if answers:
            copy = now              # a late answer is kept too
    return seen

visits = [("8:00", 1), ("8:10", 25), ("8:20", None), ("8:30", 1)]
trip(visits, limit=3)[1:3]  # -&gt; [('8:00', 3), ('8:10', 0)]</code></pre>
<p>The last line shows the bus and the tunnel: which board you see, and how many seconds you wait. (To stay short, the code assumes that a late answer is there before your next visit.) In a real service worker, this is a race between a <code>fetch</code> and a timer. The late answer needs <code>event.waitUntil(…)</code>. With this line, the service worker asks the browser for more time, until the copy is stored.</p>`],
["6. Which limit, and for what?", `<p>With a short limit, people see an old board although a fresh one was on its way. With a long one, they wait. So find out how long your answers normally take, and set the limit a little higher.</p>
<p>Why not show the copy at once, every time, and refresh it in the background? That's stale-while-revalidate. Nobody waits, but even with good Wi-Fi the first thing you see is an old board. For a page with recipes that's fine. Here, you would run for a train that has already left.</p>
<p>The app's own files, its HTML, CSS and JavaScript, need no clock at all. Within one version they never change, so they come from the cache first.</p>`],
["7. The cost, and the cases to test", `<p>Every visit still sends one request. So the limit saves waiting, but it saves no data. Test these cases:</p>
<ul><li><b>One bar, and no copy yet.</b> Now the clock mustn't end the waiting. A slow board is better than none.</li>
<li><b>No signal, and no copy yet</b>, for example because you ask for another station. Show a page of your own that says so. It has to be stored early, when the service worker is installed.</li>
<li><b>A very old copy.</b> Yesterday's board is worse than none. Decide how old a copy may be, and say its age on the page.</li></ul>`]]},
faq:[
["I've published a new version. Why does a reload still show the old one?", `<p>Because the old service worker is still on duty. The new one is ready, but it waits until no page of your site is open any more. And a reload doesn't close the page: the old page stays until the new page has arrived, so there's always one open. Close every tab of the site, or the installed app, and open it again. While you're building the site, tick "Update on reload" in Chrome's developer tools. For your users, show a button that switches to the new version.</p>`],
["Can the stored copies disappear?", `<p>Yes. They are on the device, in a storage that belongs to your website, and they have no expiry date. But when the device runs out of space, the browser may clear it. People can clear it too. And Safari clears the storage of websites that haven't been used for some days, unless they are on the home screen. So treat them as copies. What people write must reach your server as soon as there's a connection.</p>`],
["Where is the install button?", `<p>Every browser does it in its own way. Chrome offers to install a page if its manifest is complete, and it lets your page show a button of its own. On the iPhone, people open the share menu and choose "Add to Home Screen". Many don't know that, so show them how. And choose a good moment: somebody who comes for the third time is interested. Somebody who has just arrived only wants to read.</p>`],
["Browsers have a cache anyway. Why a second one?", `<p>The browser's own cache follows the headers that your server sends, for example <code>Cache-Control</code>, and it may drop a file at any time. So you can't count on it in a tunnel. The cache of the service worker belongs to your code: your code decides what goes in, what comes out, and what is deleted. Careful: one request can pass through both. What the service worker fetches may itself come from the browser's cache, and then you store an old copy without noticing.</p>`],
["Why does a service worker need HTTPS?", `<p>Because it can answer every request of your site as it likes, and it stays on the device after the visit. Think of the Wi-Fi in a café. Without HTTPS, somebody there could swap your script on its way. From then on, a stranger's program would answer for your site on this phone. HTTPS makes sure that the script comes from your server and that nobody has changed it. For your own tests there's an exception: <code>localhost</code> works without it.</p>`]],
myth:[
["When I install a PWA, the whole app is downloaded", `Installing gives you an icon and a window of its own. It doesn't fetch the pages that you haven't opened yet. Offline, you can count only on what the service worker has stored. So test it: install it, switch on flight mode, and open every page.`],
["The service worker is always running", `The browser starts it when there's something to do, for example a request or a push message, and stops it again soon after. Then everything that was in its variables is gone. Keep what you need later in the cache, or in IndexedDB, a small database in the browser.`],
["It doesn't matter in which folder <code>sw.js</code> is", `By default, a service worker looks after its own folder and everything below it. One in <code>/js/sw.js</code> never sees your start page. So nothing works offline, and no error tells you why. Put the file at the top: <code>/sw.js</code>.`],
["What I send without a network is sent later by itself", `A request that fails is lost. Your code has to write it down, for example in IndexedDB, and send it again. Background sync can wake the service worker for that when the network is back. But some browsers can't do this, and Safari is one of them. So try again each time the app opens, too.`]]});
// ==== mobile.ios ====
MORE({id:"mobile.ios",
wk:{t:"A shopping list with a counter that's always right",
h:`<p>You build a shopping list for the iPhone. The top line says how many things you still have to buy. Below it are the things, one row each. Somebody taps five times:</p>
<ol><li>Add milk.</li><li>Add bread.</li><li>Tick the milk: it's in the basket.</li><li>Delete the milk.</li><li>Delete the bread: there's still some at home.</li></ol>
<p>What does the top line say after each tap? And which code makes sure that it's right?</p>`,
steps:[
["1. The obvious way: each button repairs the screen", `<p>There are three buttons, and each one corrects the top line by itself. Add: one more. Tick: one less. Delete: one less. In UIKit, the older toolkit, such a line looks like this: <code>label.text = "2 to buy"</code>. Each of the three rules sounds right. Let's try them.</p>`],
["2. Where it goes wrong", `<table class="trace"><tr><th>tap</th><th>still to buy</th><th>top line</th></tr>
<tr><td>add milk</td><td>1</td><td>1</td></tr>
<tr><td>add bread</td><td>2</td><td>2</td></tr>
<tr><td>tick milk</td><td>1</td><td>1</td></tr>
<tr><td>delete milk</td><td>1</td><td>0</td></tr>
<tr><td>delete bread</td><td>0</td><td>−1</td></tr></table>
<p>The middle column is the truth. After the fourth tap the top line is wrong, and in the end it says that you have to buy −1 things. The milk was taken off twice: once when it was ticked, and once when it was deleted.</p>
<p>You can repair the delete button: "one less, but only if it wasn't ticked". But tomorrow somebody adds "untick" and "delete all", and a second line that counts the ticked things. Every button has to know every line on the screen, and one forgotten case is enough.</p>`],
["3. What to carry along: only the list", `<p>The number isn't new information. If you know the things and their ticks, you can count it at any time. So <b>keep the list, and nothing else</b>. This is the state. Then write one function that turns the state into the whole screen: the top line and all the rows.</p>
<p>The buttons now change only the list. After each change, SwiftUI asks your function again: what should the screen look like? It compares the answer with the one before, and touches only what's different.</p>`],
["4. Trace it", `<table class="trace"><tr><th>tap</th><th>top line</th><th>what changes</th></tr>
<tr><td>add milk</td><td>1 to buy</td><td>top line, milk</td></tr>
<tr><td>add bread</td><td>2 to buy</td><td>top line, bread</td></tr>
<tr><td>tick milk</td><td>1 to buy</td><td>top line, milk</td></tr>
<tr><td>delete milk</td><td>1 to buy</td><td>milk</td></tr>
<tr><td>delete bread</td><td>0 to buy</td><td>top line, bread</td></tr></table>
<p>Look at the fourth tap. The milk was ticked already, so the number stays at 1. SwiftUI removes one row and leaves the top line alone. No button had to know that.</p>`],
["5. The code", `<pre><code class="py">def screen(items):                # the whole screen, from the list
    left = sum(not bought for bought in items.values())
    rows = {name: "x" if bought else "-"
            for name, bought in items.items()}
    return {"top line": f"{left} to buy"} | rows

def changes(old, new):            # what SwiftUI has to touch
    return [k for k in old | new if old.get(k) != new.get(k)]

def run(taps):
    items, shown, log = {}, screen({}), []
    for tap, name in taps:
        if tap == "add":
            items[name] = False   # not bought yet
        elif tap == "tick":
            items[name] = True
        else:
            del items[name]
        new = screen(items)
        log.append((new["top line"], changes(shown, new)))
        shown = new
    return log

taps = [("add", "milk"), ("add", "bread"), ("tick", "milk"),
        ("delete", "milk"), ("delete", "bread")]
run(taps)[3]  # -&gt; ('1 to buy', ['milk'])</code></pre>
<p>The three buttons are the <code>if</code>, the <code>elif</code> and the <code>else</code>. None of them mentions the top line.</p>`],
["6. The same thing in SwiftUI", `<pre><code>struct Item: Identifiable {
  let id = UUID()
  let name: String
  var bought = false
}

struct ShoppingList: View {
  @State private var items: [Item] = []

  var left: Int {
    items.filter { !$0.bought }.count
  }

  var body: some View {
    VStack {
      Text("\\(left) to buy")
      List($items, editActions: .delete) { $item in
        Toggle(item.name, isOn: $item.bought)
      }
      Button("Add milk") {
        items.append(Item(name: "milk"))
      }
    }
  }
}</code></pre>
<p><code>body</code> is the function from step 3. <code>@State</code> marks the list as the state: when it changes, SwiftUI runs <code>body</code> again.</p>
<p>Adding, ticking and deleting all work here. The button adds milk. A switch in each row does the ticking, and the unticking too: <code>$item</code> isn't a copy, it leads to the thing in the list. And <code>editActions</code> (from iOS 16 on) lets people delete a row with a swipe. Now look for a line that changes the text on the screen. There is none.</p>`],
["7. The cost, and the cases to test", `<p>After each tap, all n things are counted and compared again: O(n). For a shopping list that's nothing. But <code>body</code> can run very often, so keep slow work out of it, such as reading a file. Test these cases:</p>
<ul><li><b>An empty list.</b> "0 to buy" is right, but "All done" is nicer. It's one <code>if</code>, in one place.</li>
<li><b>Milk twice.</b> The Python code tells the rows apart by their name, so a second "milk" would replace the first. That's why each <code>Item</code> has an <code>id</code> of its own. By this id, SwiftUI knows which row is which.</li>
<li><b>A tap that changes nothing.</b> In the Python code, tick the milk twice. The second time, the list of changes must be empty.</li></ul>`]]},
faq:[
["<code>if let</code> or <code>guard let</code>: what's the difference?", `<p>Where you can use the value. In <code>if let name = user.name { … }</code>, you have the name only inside the braces. <code>guard let</code> turns it round: if there's no name, leave now. Its <code>else</code> part has to leave, for example with <code>return</code>, and after it you have the name in all the lines that follow. So take <code>guard let</code> at the start of a function, for the things you can't do without. And take <code>if let</code> for something extra, like a photo that may be missing.</p>`],
["<code>@State</code>, <code>@Binding</code>, <code>@Observable</code>: which one do I need?", `<p>Ask who owns the value. <code>@State</code>: this view does, for example "is the menu open?". <code>@Binding</code>: another view owns it, and this one may read and change it, like a switch on a settings page. <code>@Observable</code> isn't for a single value. You write it in front of a class that holds data for a bigger part of the app, such as a shopping cart. Every view that reads from it stays up to date, and the view that creates it keeps it in <code>@State</code>. In older code you'll find <code>ObservableObject</code> and <code>@Published</code> instead: that's the way from before iOS 17.</p>`],
["When is a <code>!</code> all right?", `<p>When a missing value could only be your own mistake, and never something that happens on a normal day. Take an address that you typed into the code yourself: <code>URL(string: "https://example.com")!</code>. If it isn't a valid address, the app crashes the first time you try it, and you repair it. But everything that comes from outside can be missing: an answer from the server, a saved file, something that people type. There, use <code>guard let</code> or <code>??</code>.</p>`],
["<code>weak</code> or <code>unowned</code>?", `<p>Both refer to an object without keeping it alive. The difference shows when that object is gone. A <code>weak</code> reference becomes <code>nil</code>. So it's an optional, and you have to look before you use it. With <code>unowned</code> you promise that this can't happen. If you use it after the object is gone, the app crashes. So take <code>weak</code>, unless you're sure that the other object lives at least as long as this one.</p>`],
["SwiftUI or UIKit: which one should I learn?", `<p>Start with SwiftUI: it needs less code, so you see results sooner. Then learn to read UIKit. Many apps are older than SwiftUI, and their screens are built from view controllers that change labels and buttons by hand. The two work together: a UIKit app can show a SwiftUI screen, and the other way round. So old apps can move over one screen at a time, and that may well be your first job. In an interview, ask which of the two the team uses.</p>`]],
myth:[
["Every closure needs <code>[weak self]</code>", `Only if the object keeps the closure, in a property or through something that it owns, such as a timer. Then the two hold each other, and neither is freed. A closure that runs once and is then thrown away may hold the object: it lets go when it has finished. And the closures that you give to <code>map</code> or <code>filter</code> are gone as soon as the call is over.`],
["Structs are slow, because they are copied all the time", `Most structs are small, and copying a few numbers costs next to nothing. Arrays, dictionaries and strings can be big, so here Swift waits: the copies share their memory until one of them is changed. Only then are the elements really copied. This is called copy-on-write.`],
["After an <code>await</code>, my code runs in the background", `<code>await</code> only says: "I may have to pause here, so let others go on". It doesn't choose where the work is done. Code that belongs to the main actor is back on the main actor after the pause. So a long calculation there still freezes the screen. Give it to another actor, and <code>await</code> the result.`],
["ARC is a garbage collector", `A garbage collector like the one in Java looks for unused objects from time to time. ARC never looks for anything. It counts the strong references to each object, and at zero the object is freed at once. That's easy to predict, but it has a price: two objects that hold each other never get to zero.`]]});
// ==== mobile.android ====
MORE({id:"mobile.android",
wk:{t:"You type cat, but the list shows the matches for c",
h:`<p>An Android app has a search field. After each letter it asks the server for matching words. You type "c", "ca", "cat". The shorter the text, the more words match, and the longer the answer takes (invented numbers, in milliseconds):</p>
<table><tr><th>you type</th><th>at</th><th>the answer takes</th></tr>
<tr><td>c</td><td>0</td><td>1000</td></tr><tr><td>ca</td><td>200</td><td>600</td></tr><tr><td>cat</td><td>400</td><td>200</td></tr></table>
<p>Which words does the list show in the end?</p>`,
steps:[
["1. The obvious way: every letter starts a search", `<p>The screen tells the ViewModel about each new text. The ViewModel starts a coroutine, which asks the server, waits for the answer and puts the words into the state. The list shows the state. You typed "cat" last, so you expect the words for "cat".</p>`],
["2. Where it goes wrong", `<table class="trace"><tr><th>time</th><th>what happens</th><th>still waiting</th><th>list</th></tr>
<tr><td>0</td><td>type c</td><td>c</td><td>empty</td></tr>
<tr><td>200</td><td>type ca</td><td>c, ca</td><td>empty</td></tr>
<tr><td>400</td><td>type cat</td><td>c, ca, cat</td><td>empty</td></tr>
<tr><td>600</td><td>answer cat</td><td>c, ca</td><td>cat</td></tr>
<tr><td>800</td><td>answer ca</td><td>c</td><td>ca</td></tr>
<tr><td>1000</td><td>answer c</td><td>none</td><td>c</td></tr></table>
<p>At 600 the right list is there. Then it's replaced twice, and in the end you look at the words for "c". <b>The last answer isn't the answer to the last question.</b> This is called a race condition. At your desk, where the server is close and fast, you may never see it.</p>`],
["3. What to carry along: the running job", `<p>Who needs the words for "c", once you've typed "ca"? Nobody. So the ViewModel remembers one thing: <b>the job that is still running</b>. When a new letter comes, it cancels this job and starts a new one. A cancelled coroutine stops at the place where it's waiting, so it never gets to the line that changes the list. (The function that it waits for has to allow this. <code>delay</code> and the usual network libraries do.)</p>`],
["4. Trace it", `<table class="trace"><tr><th>time</th><th>what happens</th><th>still waiting</th><th>list</th></tr>
<tr><td>0</td><td>type c</td><td>c</td><td>empty</td></tr>
<tr><td>200</td><td>type ca</td><td>ca</td><td>empty</td></tr>
<tr><td>400</td><td>type cat</td><td>cat</td><td>empty</td></tr>
<tr><td>600</td><td>answer cat</td><td>none</td><td>cat</td></tr></table>
<p>Now there's never more than one job. The right words come at 600, and nothing replaces them any more.</p>`],
["5. Ask less: wait a moment first", `<p>The server still gets three requests, and two of them are for nothing. So let each job begin with a pause of 300 ms, and only then ask. If the next letter comes during the pause, the job is cancelled before it has sent anything. This is called debouncing.</p>
<p>Here are the three ways side by side. The last column is the time at which these words appear:</p>
<table class="trace"><tr><th>way</th><th>requests</th><th>list in the end</th><th>since</th></tr>
<tr><td>every letter</td><td>3</td><td>c</td><td>1000</td></tr>
<tr><td>cancel</td><td>3</td><td>cat</td><td>600</td></tr>
<tr><td>pause and cancel</td><td>1</td><td>cat</td><td>900</td></tr></table>
<p>Now it's one request and not three. The price: the words come 300 ms later.</p>`],
["6. The code", `<pre><code class="py">def search(typed, cancel, pause=0):
    requests, shown = 0, []
    ends = [at for at, _, _ in typed[1:]] + [float("inf")]
    for (at, text, takes), end in zip(typed, ends):
        if not cancel:
            end = float("inf")        # nobody stops this job
        if at + pause &lt; end:          # it still runs: ask
            requests += 1
        if at + pause + takes &lt; end:  # it still runs: show
            shown.append((at + pause + takes, text))
    return requests, max(shown)       # the last one stays

typed = [(0, "c", 1000), (200, "ca", 600), (400, "cat", 200)]
search(typed, cancel=True, pause=300)  # -&gt; (1, (900, 'cat'))</code></pre>
<p>With <code>cancel</code>, a job ends when the next letter comes. This is the same thing in Kotlin, inside the ViewModel:</p>
<pre><code>private var job: Job? = null

fun onTextChange(text: String) {
  job?.cancel()
  job = viewModelScope.launch {
    delay(300)
    _words.value = repository.find(text)
  }
}</code></pre>
<p><code>_words</code> is the state that the list shows, and <code>find</code> is the function that asks the server. If the texts come as a Flow, <code>debounce</code> and <code>mapLatest</code> do all this for you.</p>`],
["7. The cost, and the cases to test", `<p>Each letter costs one small job, and each stop in your typing costs one request. A longer pause saves more requests, but the app feels slower. Test these cases:</p>
<ul><li><b>A slow typist</b>, who needs more than 300 ms for each letter. Now every letter sends a request, and the pause saves nothing. The cancelling still keeps the list right.</li>
<li><b>An empty field.</b> You delete the text. The code above would now ask the server for an empty text, and until the answer comes, old words stand below an empty field. Better: cancel the job and empty the list at once.</li>
<li><b>Leaving the screen.</b> The job belongs to <code>viewModelScope</code>, so it's cancelled when the ViewModel is cleared. In <code>GlobalScope</code> it would go on, although nobody is looking.</li></ul>`]]},
faq:[
["<code>remember</code>, <code>rememberSaveable</code> or ViewModel: where does my state belong?", `<p>Ask how long it has to live. <code>remember</code> keeps a value as long as this piece of the screen is shown. It's gone when you turn the phone. <code>rememberSaveable</code> survives the turn, and it also survives when Android closes the app in the background. It's made for small things, such as the text in a field. The ViewModel holds the data of the whole screen, and the code that loads and changes it. And what must never be lost goes into a database.</p>`],
["What is left for the activity to do?", `<p>It's the front door. When somebody taps your icon, Android starts an activity and gives it a window. In <code>onCreate</code> the activity calls <code>setContent { … }</code>, and from then on your composables fill the window. Android also tells the activity when the user leaves and comes back, and it hands over links that open your app. Many new apps have only one activity and change the screens inside it.</p>`],
["<code>launch</code> or <code>async</code>: which one do I take?", `<p><code>launch</code> starts work and gives you no result: load this into the state, save that. <code>async</code> gives you a ticket for a result, and with <code>await()</code> you swap the ticket for the result itself. That pays off when two things can happen at the same time. Start both with <code>async</code>, then wait for both. If each takes a second, you wait for about one second and not for two. For a single request you don't need it: in a coroutine, you call a <code>suspend</code> function like any other.</p>`],
["<code>minSdk</code>, <code>targetSdk</code>, <code>compileSdk</code>: what's the difference?", `<p><code>minSdk</code> is the oldest Android that can install your app. <code>compileSdk</code> is the version whose functions you can use in your code. (Older phones don't have the newest ones, so your code has to ask for the version first.) <code>targetSdk</code> is a promise: "I've tested my app with the rules of this version". New rules, for example about work in the background, often count only for apps that have made this promise. But you can't wait for ever: Google Play asks for a recent <code>targetSdk</code>, and raises the bar every year.</p>`],
["Do I have to learn Java as well?", `<p>Not to start with. Compose works only with Kotlin, and most new Android code is written in it. But many older apps contain a lot of Java. The two get along well: in the same app, Kotlin can call Java code, and the other way round. So teams don't rewrite everything. They write the next file in Kotlin and leave the old ones alone. If you want to work on an older app, learn to read Java. Writing it can wait.</p>`]],
myth:[
["If I lock the app to portrait, my screen is never rebuilt", `Turning the phone is only one reason for a new activity. Another language, dark mode or a new window size do the same. On tablets and unfolded phones, Android 16 and later usually ignore the lock, if your app targets one of these versions and isn't a game. And when Android closes your app in the background, the lock doesn't help at all.`],
["A coroutine is a thread", `A coroutine is a piece of work that can pause. While it waits for the network, its thread does something else. So a few threads are enough for thousands of coroutines. That works only if they really pause: <code>delay()</code> lets the thread go, <code>Thread.sleep()</code> blocks it.`],
["With Kotlin, there are no more null crashes", `There are far fewer, because the compiler checks for you. But <code>!!</code> switches this check off, and then a null crashes the app. A <code>lateinit</code> variable crashes it too, if you read it before it has a value. And a value from Java code can be null without a warning, if nobody has marked it there.`],
["<code>val</code> means that the value can't change", `<code>val</code> only says that the name always stands for the same object. The object itself may change: after <code>val words = mutableListOf("cat")</code> you can still add a second word. If the content mustn't change either, take a type that has no way to change it: <code>List</code> instead of <code>MutableList</code>, and data classes with only <code>val</code> inside.`]]});
// ==== mobile.lifecycle ====
MORE({id:"mobile.lifecycle",
wk:{t:"100 seconds of upload, and you never stay that long",
h:`<p>Your video needs 100 seconds to get to the server. But nobody sits there and waits for that. You open the app three times today (invented numbers):</p>
<table><tr><th>visit</th><th>the app is open for</th></tr>
<tr><td>1</td><td>40 seconds</td></tr><tr><td>2</td><td>25 seconds</td></tr><tr><td>3</td><td>50 seconds</td></tr></table>
<p>Between the visits, the system pauses the app, and it may also end it to free memory. Will the video arrive?</p>`,
steps:[
["1. The obvious way: send it in one go", `<p>The app sends the whole video in one request. When you leave, the app is paused soon after, and the connection breaks. At the next visit it starts from the beginning. So it sends for 40 seconds, then for 25, then for 50. That's 115 seconds of sending, more than the video needs, and the server still has no video.</p>
<p>More visits don't help. Only one single visit of 100 seconds would.</p>`],
["2. Cut the video into pieces", `<p>Make 10 pieces. Each of them takes 10 seconds to send. After every piece, the server answers "got it". If you leave now, the piece that is on its way is lost, but the ones before it are safe. So an interruption costs you 10 seconds at most, and never the whole upload.</p>`],
["3. What to carry along: one number, on the disk", `<p>At the next visit, the app has to know where to go on. One number is enough: <b>how many pieces the server has</b>. In a variable, it would be gone as soon as the system ends the app. So it belongs on the disk, in a file or a small database.</p>
<p>When do you write it? <b>After the "got it", never before.</b> If the app is ended between the two, it sends the last piece once more. That does no harm, if the pieces are numbered and the server recognises them. If you write it too early, the app may believe that a piece has arrived when it hasn't. Then the video has a hole.</p>`],
["4. Trace it", `<table class="trace"><tr><th>visit</th><th>open for</th><th>pieces before</th><th>pieces after</th><th>lost</th></tr>
<tr><td>1</td><td>40 s</td><td>0</td><td>4</td><td>0 s</td></tr>
<tr><td>2</td><td>25 s</td><td>4</td><td>6</td><td>5 s</td></tr>
<tr><td>3</td><td>50 s</td><td>6</td><td>10</td><td>0 s</td></tr></table>
<p>25 seconds are enough for two pieces. The third one was half-way when you left, so 5 seconds were lost. In the last visit, the app needs only 40 of the 50 seconds. The video has arrived.</p>`],
["5. The code", `<pre><code class="py">def visit(disk, seconds, pieces, piece=10):
    """The app is open for some seconds. Then it may be ended."""
    while disk["done"] &lt; pieces and seconds &gt;= piece:
        seconds -= piece       # send a piece, wait for "got it"
        disk["done"] += 1      # only now write it down
    return disk["done"]        # a half-sent piece is lost

disk = {"done": 0}             # outlives every visit
[visit(disk, s, pieces=10) for s in (40, 25, 50)]  # -&gt; [4, 6, 10]</code></pre>
<p><code>disk</code> is made outside the function, because it has to outlive the visits. Everything inside the function is gone when the app is ended.</p>`],
["6. How big should a piece be?", `<p>The same three visits, with pieces of different sizes. How much of the video is on the server after each visit?</p>
<table class="trace"><tr><th>piece</th><th>visit 1</th><th>visit 2</th><th>visit 3</th></tr>
<tr><td>100 s</td><td>0%</td><td>0%</td><td>0%</td></tr>
<tr><td>50 s</td><td>0%</td><td>0%</td><td>50%</td></tr>
<tr><td>20 s</td><td>40%</td><td>60%</td><td>100%</td></tr>
<tr><td>10 s</td><td>40%</td><td>60%</td><td>100%</td></tr>
<tr><td>5 s</td><td>40%</td><td>65%</td><td>100%</td></tr></table>
<p>The first row is the obvious way: one piece of 100 seconds. A piece that is longer than every visit never arrives. Smaller pieces lose less, but each piece is a request of its own, and thousands of tiny ones cost time and battery. So make the pieces much shorter than a normal visit, but not tiny.</p>`],
["7. Better still: let the system send", `<p>Now the upload is safe, but it moves only while the app is open. So give the work to the system. On the iPhone, you hand the pieces to a background <code>URLSession</code>, as files, and the system sends them. On Android, WorkManager starts your sending code, even when the app isn't open. Then the upload goes on while you answer your messages.</p>
<p>The number on the disk stays, because the app can still be ended. What does all this cost? One small number, and after each interruption at most one piece that is sent again. Test these cases:</p>
<ul><li><b>The app is ended in the middle of a piece.</b> After the next start it must go on with this piece, and not with the first.</li>
<li><b>A visit that is shorter than one piece.</b> Nothing new arrives, but the pieces from before are still there.</li>
<li><b>The number is gone</b>, for example because the app was installed again. So ask the server first: which pieces do you have?</li></ul>`]]},
faq:[
["How do I test that my app survives being ended?", `<p>Don't swipe it away. That means "I'm finished with it", so the system throws the saved state away too. On Android, go to the home screen first. Then run <code>adb shell am kill</code> with the name of your app's package, and come back through the list of recent apps. On the iPhone, go to the home screen, press Stop in Xcode, and start the app again. Is your text still there? Are you on the same screen? Try this on every screen where people type something.</p>`],
["What should I save, and where?", `<p>Ask where it comes from. A list from the server can be loaded again. So save only what you need to ask for it, such as the id of the open article. What the user has made is precious: write it into a file or a database while they type, not only when they leave. The small store that the system offers, such as <code>SavedStateHandle</code> on Android, is for little things: the open tab, the scroll position, a search text. A whole list doesn't belong in there.</p>`],
["How can a music app go on playing in the background?", `<p>It has asked for it in advance. On the iPhone, the app declares that it plays audio in the background. On Android, it starts a foreground service, which has to show a notification. So the system knows why the app goes on, and the user can see it and stop it. This is meant for things that people notice and want, such as music, navigation or a phone call. An app that uses it only to stay awake breaks the rules of the stores.</p>`],
["Can I run a job every five minutes in the background?", `<p>Not with the tools for background jobs. With WorkManager, 15 minutes is the shortest interval for a repeated job, and the system may start it later than that to save battery. On the iPhone, you can only say "not before this time". When the job really runs depends on the battery, and on how often people use the app. If new data has to arrive quickly, let your server send a push notification.</p>`],
["What does \"inactive\" mean on the iPhone?", `<p>The app is still on the screen, but it gets no touches. This happens for a moment when somebody pulls down the notifications or opens the app switcher. It's a good time to pause a game, but too early for a big clean-up: a second later, the app may be active again. The user has really left when <code>scenePhase</code> changes to <code>.background</code>. Android has two similar steps: <code>onPause</code> and <code>onStop</code>.</p>`]],
myth:[
["Closing all my apps saves battery", `A paused app uses no processor time. It only waits in memory, and from there it opens quickly. If you swipe it away, the phone has to load it from the beginning next time, and that costs more. So close an app only when it no longer reacts. On the iPhone, swiping an app away also cancels its background uploads.`],
["I see my app in the app switcher, so it's still running", `What you see there is a picture that the system took when you left. The app behind it may have been ended long ago. If you tap it, it starts from the beginning, and yet it should look as if nothing had happened. That's what you save the state for.`],
["My upload runs on a background thread, so it goes on", `The word "background" has two meanings here. A background thread keeps the screen smooth while your app is running. But when the system pauses the app, it pauses all its threads. Work that has to go on after the user leaves must be given to the system.`],
["Guaranteed work starts at once", `WorkManager promises that a job will run, even if the phone is restarted in the meantime. It doesn't promise when. The job waits for its conditions, such as Wi-Fi, and for a good moment. If somebody is waiting for the result, do the work right away, while the app is open.`]]});
// ==== mobile.push ====
MORE({id:"mobile.push",
wk:{t:"Six times \"sent\": who has seen it?",
h:`<p>A choir starts earlier tonight: at 18:00, not at 19:00. At 13:00 the app's server sends a push to six singers. The news is urgent, so the push gets high priority. After 18:00 the news is useless, so the push also gets a time limit (TTL) of 5 hours. The server's log says "sent" six times. This is how the six phones are at 13:00:</p>
<table><tr><th>phone of</th><th>at 13:00</th></tr>
<tr><td>Ana</td><td>on the table, screen off</td></tr>
<tr><td>Ben</td><td>he deleted the app weeks ago</td></tr>
<tr><td>Cleo</td><td>on a plane, offline until 21:00</td></tr>
<tr><td>Dan</td><td>notifications are off for this app</td></tr>
<tr><td>Eva</td><td>the app is open on the screen</td></tr>
<tr><td>Finn</td><td>in a tunnel, back in 10 minutes</td></tr></table>
<p>Who sees the message in time?</p>`,
steps:[
["1. The obvious answer: all six", `<p>The log says "sent" six times, so six people know. But who writes this line? Your own server, at the moment when the push leaves. After that, the push has to get past four more places. Each one can stop it, and your server isn't there to see it.</p>`],
["2. What to ask at every place", `<p>Follow the push on its way. Ask two questions everywhere: <b>what can stop it here, and does anybody tell my server?</b></p>
<table><tr><th>place</th><th>what can stop it</th><th>server told?</th></tr>
<tr><td>the push service looks up the token</td><td>the app was deleted</td><td>yes, an error</td></tr>
<tr><td>the push service waits for the phone</td><td>the TTL is over</td><td>no</td></tr>
<tr><td>the settings on the phone</td><td>notifications are off</td><td>no</td></tr>
<tr><td>the app, if it's open</td><td>its code does nothing</td><td>no</td></tr></table>
<p>The push service is APNs or FCM. It answers your server right after the first place. What happens later isn't in the answer. Both services have statistics about it, but you have to look them up yourself.</p>`],
["3. Trace the six phones", `<table class="trace"><tr><th>phone</th><th>the server hears</th><th>on the screen</th></tr>
<tr><td>Ana</td><td>accepted</td><td>banner at once</td></tr>
<tr><td>Ben</td><td>unregistered</td><td>nothing</td></tr>
<tr><td>Cleo</td><td>accepted</td><td>nothing</td></tr>
<tr><td>Dan</td><td>accepted</td><td>nothing</td></tr>
<tr><td>Eva</td><td>accepted</td><td>the app decides</td></tr>
<tr><td>Finn</td><td>accepted</td><td>banner after 10 min</td></tr></table>
<p>Look at the middle column. Five answers are the same, but only two phones have shown a banner. In these answers, Cleo and Dan look exactly like Ana.</p>
<p>And Ben? Last week there was a push too, and even for Ben the answer was "accepted". But that push found no app on his phone, so the push service marked his token as dead. Today, your server gets the error for the first time.</p>`],
["4. The code", `<pre><code class="py">def journey(installed, away, allowed, app_open, ttl=300):
    # what the server hears, what is on the screen
    if not installed:
        return "unregistered", "nothing"
    if away &gt; ttl or not allowed:
        return "accepted", "nothing"
    if app_open:
        return "accepted", "the app decides"
    return "accepted", "banner"

phones = {  # installed, minutes offline, allowed, app open
    "Ana": (True, 0, True, False),
    "Ben": (False, 0, True, False),
    "Cleo": (True, 480, True, False),
    "Dan": (True, 0, False, False),
    "Eva": (True, 0, True, True),
    "Finn": (True, 10, True, False)}

ends = [journey(*phone) for phone in phones.values()]
accepted = sum(heard == "accepted" for heard, seen in ends)
shown = sum(seen == "banner" for heard, seen in ends)
accepted, shown  # -&gt; (5, 2)</code></pre>
<p>So one push has three numbers: 6 sent, 5 accepted, 2 shown. If somebody tells you that "the push works", ask which number they mean. The best one is a fourth: how many people have opened it. Your app has to report that one.</p>`],
["5. What can you do for each of them?", `<ul><li><b>Ben:</b> delete his token. Of all the problems here, his is the only one that your server hears about. So read every answer.</li>
<li><b>Cleo:</b> leave the TTL as it is. At 21:00, a banner about 18:00 would only confuse her.</li>
<li><b>Dan:</b> his app can see that notifications are off. Let it tell your server the next time it's open. Then you know that Dan needs an email.</li>
<li><b>Eva:</b> write code for this case. The app can show a line at the top, or load the times again.</li></ul>`],
["6. And where is the news itself?", `<p>On your server. The app asks for the times whenever somebody opens it. So Dan sees 18:00 as soon as he looks, although no banner ever came.</p>
<p>An app that takes the new time only from the push would go on showing 19:00 to Dan and to Cleo. That's the reason for the rule: <b>a push says "look again", and the server has the truth</b>.</p>`],
["7. The cost, and the cases to test", `<p>Your server normally makes one request for each token, so n phones cost O(n). Somebody with a phone and a tablet has two tokens.</p>
<p>Test with a real phone: the app closed, the app in the background, and the app open on the screen. Then try flight mode for a few minutes, and notifications switched off. Compare two things each time: what does the log say, and what does the screen show?</p>`]]},
faq:[
["If a push is only a hint, why can I read the whole message in it?", `<p>The text is there for you, not for the app. You want to read it on the locked screen, without opening anything. The app doesn't rely on it: when you open the app, it still asks the server. So if the push gets lost, only the buzz is missing. One more thing: the text passes through Apple's or Google's servers. That's why some apps send it encrypted, and a small piece of the app decrypts it on the phone before it's shown.</p>`],
["The user said no to notifications. Can my app ask again?", `<p>On an iPhone, no: the system asks only once. After that, the user has to change the answer in the settings. Android stops asking after the second no. So many apps show a screen of their own first: "Shall we tell you when your parcel is there?" The real question appears only after a yes. A no on your own screen costs nothing: you can ask again another day.</p>`],
["In my test the push came at once. Why do my users wait for minutes?", `<p>Often their phones are asleep. Yours was awake, because you were looking at it. A phone that lies still for a while, with the screen off and no charger, goes to sleep. Then pushes with normal priority are held back until the phone wakes up for a moment. A high-priority push can wake it. So test with a sleeping phone too. If an Android phone is connected to your computer, <code>adb shell dumpsys deviceidle force-idle</code> sends it to sleep at once. With <code>unforce</code> in place of <code>force-idle</code>, it wakes up.</p>`],
["Pushes work while I develop, but not in the version from the store. Why?", `<p>Apple runs two push servers: one for testing, one for real apps. A token works with only one of them. An app that you start from Xcode normally gets a token for the test server. The app from the store gets one for the real server, and so does a TestFlight version. If you send a token to the wrong one, the answer is <code>BadDeviceToken</code>. So store with each token which server it belongs to. If you send through FCM, its library finds that out by itself.</p>`],
["Visible or silent: which kind of push do I need?", `<p>Ask who has to act. If a person should see something, send a visible push: the phone shows it by itself, even if your app isn't running. If the app should do some work, such as loading new articles, send a silent one. But the phone decides whether it wakes your app for that, and when. An iPhone doesn't, if the user has closed the app by hand. So nothing important may depend on a silent push.</p>`]],
myth:[
["A device token stands for a user", `It stands for one install of one app, and it doesn't know who is logged in. Ana logs out on a shared tablet, and Ben logs in: the token can stay the same. If your server still links it to Ana, Ben sees her messages on the locked screen. So cut the link when somebody logs out.`],
["High priority for every push makes my app better", `Each of these pushes can wake a sleeping phone, and that costs battery. Google's service keeps an eye on it: if your urgent pushes often show nothing to the user, it can treat them as normal ones. Then the really urgent one has to wait too. High priority is for news that people should see at once, like a chat message or a login code, not for silent work.`],
["When somebody deletes the app, my server is told", `Nobody calls your server. The push service usually notices it when it tries to deliver something, and your server learns it from the answer to a later push. So dead tokens in your database are normal. Read the answers, and delete the tokens that they name.`],
["If I send with Firebase, I don't need Apple for iPhones", `FCM has no line of its own to an iPhone: it passes your push on to APNs. So you still need a key from Apple. And Apple's rules about size, permission and silent pushes count as before.`]]});
// ==== mobile.rn ====
MORE({id:"mobile.rn",
wk:{t:"The menu gets stuck on its way in: who was busy?",
h:`<p>You tap on the menu button of a bus app. The menu slides in from the left, 240 px in 96 ms. Many phones show 60 pictures (frames) a second, so there's a new one every 16.7 ms. Let's calculate with 16. Then the menu has to move 40 px from each frame to the next. (Real menus take a little longer. A short one keeps the table small.)</p>
<p>But 20 ms after the start, the app begins to sort 3,000 bus stops by their distance. That takes 50 ms. What do you see?</p>`,
steps:[
["1. The obvious way: JavaScript moves the menu", `<p>A bit of your code runs for every frame. It looks at the clock, works out where the menu should be, and puts it there. In a small test that looks fine. With the bus stops, the menu stops near the edge, and then it jumps.</p>
<p>The first idea is to make the sorting faster. That helps, but only until somebody has a slower phone or a longer list. So don't ask how long it takes. Ask <b>who has to do it</b>.</p>`],
["2. Two workers", `<p>A thread is a worker that does one thing after the other. In a React Native app, two of them matter most:</p>
<ul><li><b>The JS thread</b> runs your code: React, your answers to taps, calculations, and here the sorting too.</li>
<li><b>The UI thread</b> runs native code. It draws every frame, and it feels your finger.</li></ul>
<p>While the JS thread sorts, it can't say where the menu should be. The UI thread doesn't wait for it. It draws the next frame with the last position that it knows.</p>`],
["3. What to hand over: the plan, not the position", `<p>A position is out of date after 16 ms. So don't send positions. Send the whole plan, once, at the start: <b>from 0 to 240, in 96 ms, beginning now</b>. With this plan, the UI thread can work out each position by itself:</p>
<p><code>position = 240 × time ÷ 96</code></p>
<p>From now on, it needs nobody. JavaScript may sort as long as it likes.</p>`],
["4. Trace both", `<table class="trace"><tr><th>ms</th><th>JS thread</th><th>JS moves it</th><th>UI moves it</th></tr>
<tr><td>0</td><td>free</td><td>0</td><td>0</td></tr><tr><td>16</td><td>free</td><td>40</td><td>40</td></tr>
<tr><td>32</td><td>sorts</td><td>40</td><td>80</td></tr><tr><td>48</td><td>sorts</td><td>40</td><td>120</td></tr>
<tr><td>64</td><td>sorts</td><td>40</td><td>160</td></tr><tr><td>80</td><td>free</td><td>200</td><td>200</td></tr>
<tr><td>96</td><td>free</td><td>240</td><td>240</td></tr></table>
<p>In the third column, four frames in a row show the menu at 40. Then it jumps 160 px at once: that's the stutter. In the last column, each step is 40 px. The sorting takes as long as before, but now you can't see it.</p>`],
["5. The code", `<pre><code class="py">WIDTH, TIME = 240, 96             # px, ms

def slide(mover, busy, frame=16):
    start, end = busy
    seen, x = [], 0
    for t in range(0, TIME + 1, frame):
        js_is_free = not start &lt;= t &lt; end
        if mover == "UI" or js_is_free:
            x = WIDTH * t // TIME
        seen.append(x)            # drawn in any case
    return seen

slide("JS", busy=(20, 70))  # -&gt; [0, 40, 40, 40, 40, 200, 240]</code></pre>
<p>The last line of the loop is the important one. A frame is drawn even if nobody has moved the menu.</p>`],
["6. In the app it's one line, and one problem stays", `<pre><code>Animated.timing(x, {
  toValue: 240,
  duration: 96,
  // the same speed all the way:
  easing: Easing.linear,
  // the UI thread does it:
  useNativeDriver: true
}).start();</code></pre>
<p>Here <code>x</code> is an <code>Animated.Value</code> that starts at 0. The menu is an <code>Animated.View</code>. It waits just outside the left edge, and its style follows <code>x</code>: <code>transform: [{translateX: x}]</code>. Without the line for <code>easing</code>, it would start and stop gently, and the steps wouldn't be equal.</p>
<p>Animated comes with React Native. Many apps use a library called Reanimated, which runs its animations on the UI thread too.</p>
<p>The menu is smooth now. But tap on a bus stop at 30 ms, and nothing happens before 70 ms, because a tap needs your code. So move the big job as well: sort before the menu opens, or when it has arrived.</p>`],
["7. The cost, and the cases to test", `<p>How many frames get lost? Divide the busy time by the length of a frame: 50 ÷ 16, so about 3. With 120 frames a second, a frame has only about 8 ms, and the same sorting costs about 6 frames.</p>
<p>Test the code with a short job: <code>busy=(20, 30)</code> gives the same list as no job at all, because the job is over before the next frame. Then test a job near the end: with <code>busy=(80, 130)</code> the list ends at 160, so a real menu would arrive too late.</p>
<p>While you develop, the performance monitor in the developer menu shows the frame rate of both threads. For the last word, take a release build, because the development version is much slower. And try it on a cheap phone, not only on your own.</p>`]]},
faq:[
["Why does my list scroll smoothly but show white gaps?", `<p>Two workers again. The UI thread scrolls, and it waits for nobody. But the new rows have to be made by JavaScript. If you scroll faster than it can make them, there's empty space for a moment. So make each row cheaper: fewer parts, smaller pictures, no render without a reason. Or let the list prepare more rows ahead with <code>windowSize</code>. That costs memory.</p>`],
["Should I start with Expo or with plain React Native?", `<p>With Expo, in most cases. React Native's own documentation advises a framework for new apps, and it names Expo. You get tools, modules for the camera, files and much more, and builds in the cloud, so you can build the iPhone version without a Mac. And if you need native code of your own one day, you can add it. Without a framework you're freer, but you put all these parts together yourself. That makes sense for apps with unusual needs.</p>`],
["Can I use any package from npm?", `<p>No, it depends on what the package needs. One that only calculates, with dates or text for example, usually works. One that needs a browser (<code>document</code>) or Node.js (<code>fs</code>, for files) doesn't, because your app runs in neither. A third kind brings native code for iPhone and Android. It works too, but you have to build the app again: an update over the air isn't enough. The React Native Directory lists packages that were made for React Native.</p>`],
["Do I still have to write <code>useMemo</code> and <code>useCallback</code>?", `<p>Less and less. The React Compiler can do this work while your app is built. A new project from Expo's default template has it switched on, older projects often don't, so check yours. Without it, one new object or function in the props is enough, and <code>React.memo</code> renders the row again. In both cases it helps to know the reason. No tool can save a render when the data really is new each time.</p>`],
["Why do my boxes stand below each other, and not side by side?", `<p>Because the main direction of a <code>View</code> is <code>column</code>. On the web, Flexbox starts with <code>row</code>. Write <code>flexDirection: "row"</code>, and the boxes stand side by side. Two more things surprise web developers. A <code>View</code> doesn't pass a text colour or a font on to the texts inside, so many teams make a text component of their own. And sizes have no unit: you write <code>16</code>, not <code>16px</code>.</p>`]],
myth:[
["My JavaScript gets translated into Swift and Kotlin", `It doesn't. An engine in your app, Hermes, runs it on the phone. When the app is built, your code is only turned into a compact form called bytecode. The views and modules that it calls are native code. That's why an update over the air can replace your JavaScript, but not the native parts.`],
["With the New Architecture, nothing can stutter any more", `It made the way between JavaScript and native code much shorter. But JavaScript is still one worker. If it sorts for 50 ms, it can't call anybody during that time, however fast a call is.`],
["A <code>FlatList</code> is fast wherever I put it", `Inside a <code>ScrollView</code> that scrolls the same way, it can lose its window and make every row at once. React Native shows an error about it while you develop. Put what stands above the list into its <code>ListHeaderComponent</code>, and let the list do the scrolling.`],
["If it works on my iPhone, it works on Android", `The JavaScript is the same, but the parts below it aren't. The keyboard, the back button, shadows, fonts and permissions behave differently. So try every screen on both, and on a cheap Android phone too.`]]});
// ==== mobile.flutter ====
MORE({id:"mobile.flutter",
wk:{t:"width: 100, and the box still fills the screen",
h:`<p>Your first Flutter app is one red box, 100 wide and 100 high. The phone's screen is 360 wide and 640 high.</p>
<pre><code>runApp(Container(
  width: 100, height: 100,
  color: Colors.red));</code></pre>
<p>You start the app, and <b>the whole screen is red</b>. You change 100 to 50, and nothing happens. Why? And how do you get a small box?</p>`,
steps:[
["1. The obvious way: try other numbers", `<p>On a web page, <code>width: 100px</code> is usually an order. So you try 50, then 200. Then you put the box into a second box that is 100 wide. The screen stays red each time.</p>
<p>Numbers can't help here. In Flutter, <code>width</code> isn't an order. It's a wish, and somebody else has the last word.</p>`],
["2. Who has the last word?", `<p>The parent. It gives each child a range: at least this wide, at most that wide. This range is called the <b>constraints</b>. The child picks its width inside the range. If its wish lies outside, it gets the nearest end.</p>
<p>The parent of your box is the screen, and the screen says: from 360 to 360. That's a range with only one number in it. So 50, 100 and 200 all become 360. The height becomes 640 in the same way.</p>`],
["3. Change the range, not the wish", `<p>A child can't overrule its parent. So put somebody between the screen and the box who passes on a wider range. <code>Center</code> does that. It fills the screen itself, and tells its child: anything from 0 up to my own width is fine. Let's also leave 20 px free around the box, with <code>Padding</code>:</p>
<pre><code>Center(
  child: Padding(
    padding: EdgeInsets.all(20),
    child: Container(
      width: 100, height: 100,
      color: Colors.red)))</code></pre>`],
["4. Trace the width", `<table class="trace"><tr><th>from</th><th>to</th><th>says</th></tr>
<tr><td>screen</td><td>Center</td><td>from 360 to 360</td></tr>
<tr><td>Center</td><td>Padding</td><td>from 0 to 360</td></tr>
<tr><td>Padding</td><td>box</td><td>from 0 to 320</td></tr>
<tr><td>box</td><td>Padding</td><td>I'm 100</td></tr>
<tr><td>Padding</td><td>Center</td><td>I'm 140</td></tr>
<tr><td>Center</td><td>screen</td><td>I'm 360</td></tr></table>
<p>First the ranges go down, then the sizes come back up. <code>Padding</code> takes away 2 × 20 on the way down, and adds it again on the way up.</p>
<p>In the end, each parent decides where its child goes. <code>Center</code> is 360 wide and its child 140, so it leaves (360 − 140) ÷ 2 = 110 on each side.</p>`],
["5. The code", `<pre><code class="py">def fit(wish, low, high):
    return max(low, min(wish, high))

class Box:
    def __init__(self, wish):
        self.wish = wish
    def layout(self, low, high):
        return [fit(self.wish, low, high)]

class Padding:
    def __init__(self, side, child):
        self.both, self.child = 2 * side, child
    def layout(self, low, high):
        inner = self.child.layout(max(0, low - self.both),
                                  max(0, high - self.both))
        return [fit(inner[0] + self.both, low, high)] + inner

class Center:
    def __init__(self, child):
        self.child = child
    def layout(self, low, high):
        return [high] + self.child.layout(0, high)

Box(100).layout(360, 360)            # [360]: all red
app = Center(Padding(20, Box(100)))
app.layout(360, 360)  # -&gt; [360, 140, 100]</code></pre>
<p><code>fit</code> is the rule from step 2: the wish, but never outside the range. Now look at <code>layout</code>. The range comes in as arguments: constraints go down. The result is a list of widths, from the outside to the inside: sizes go up. The third part of the rule, "the parent sets the position", isn't in this small model.</p>`],
["6. The same rule explains a famous error", `<p>You put a <code>ListView</code> into a <code>Column</code>, and Flutter complains about "unbounded height". Why? A <code>Column</code> tells its children: be as high as you like, from 0 to infinity. For a text that's fine, because a text has a height of its own. A list takes all that it can get. All of infinity? Nobody can draw that.</p>
<p>Again, change the range: put <code>Expanded</code> around the list. Then the column works out how much space is left, say 500, and tells the list: from 500 to 500.</p>`],
["7. The cost, and the cases to test", `<p>Normally each widget is asked once and answers once, so n widgets cost O(n), however deep the tree is. The price for that speed: a child can't come back and ask for a little more. (<code>IntrinsicHeight</code> does an extra round, so keep it out of long lists.)</p>
<p>Test a wish that is too big: <code>Box(500)</code> gets 320, without any error. Test a tiny screen of 30 px: the padding wants 40 and gets 30, and the box gets 0. And turn the phone: at 640 px the box is still 100 wide, and only the space beside it grows.</p>`]]},
faq:[
["Widgets can't change. So where is my counter kept?", `<p>In the <code>State</code> object. The widget is only a description: Flutter throws it away and makes a new one again and again. The <code>State</code> belongs to the element, the part that stays at this place in the tree. If the new widget has the same type as the old one (and the same key, if there is one), the element keeps its <code>State</code> and only takes over the new description. That's why your counter still says 5 after its parent was rebuilt.</p>`],
["What is this <code>context</code> that every build method gets?", `<p>It's your widget's place in the tree. With it, a widget can look upwards: <code>Theme.of(context)</code> means "the nearest theme above me". That explains a common error too. If your own build method makes the <code>Scaffold</code>, then <code>Scaffold.of(context)</code> doesn't find it, because it isn't above your place but below it. Ask from further down: wrap that part in a <code>Builder</code>, which has a context of its own.</p>`],
["When do I need a key?", `<p>When children of the same type can move or disappear, and each one remembers something. Without keys, Flutter matches old and new children by their place. Say that the first of three rows is ticked, and you delete this row. The tick stays at the first place, so now the wrong row has it. With <code>key: ValueKey(item.id)</code> in each row, the memory belongs to the item and moves with it.</p>`],
["Why doesn't hot reload show my change?", `<p>Hot reload brings the new code into the running app, keeps the state, and runs the build methods again. Code that runs only once doesn't run again: <code>main()</code>, <code>initState()</code>, the first value of a global variable. So your change is there, but nobody has used it yet. Take a hot restart: the app begins from the start, and its state is gone. If you have changed Swift or Kotlin code, you have to stop the app and build it again.</p>`],
["If Flutter paints everything itself, how does it reach the camera?", `<p>Painting is one thing, using the phone is another. For the camera, Bluetooth or the battery, your app has to call the phone's own functions. One way is a platform channel: Dart sends a message to a small piece of Swift or Kotlin code in the same app, and gets an answer. With newer tools, Dart can also call such functions directly. Mostly you don't write any of this yourself, because a plugin from pub.dev has it built in. If there's no plugin for your case, somebody in the team has to write this part, and should know Swift and Kotlin.</p>`]],
myth:[
["A <code>StatelessWidget</code> never changes on the screen", `Its parent can give it new values at any time, and then it's built again with them. Stateless only means that it remembers nothing itself. A price in a list can change every second and still be stateless.`],
["If I write <code>async</code>, heavy work doesn't block the screen", `<code>async</code> helps while your app waits, for a server for example. But a calculation still runs on the same thread, and the screen stands still until it's done. Give it to another isolate with <code>Isolate.run()</code>. In a browser there are no isolates, so cut the work into small pieces there.`],
["A deep tree of widgets makes the app slow", `Layout visits each widget once, so one more level costs little. Many small widgets are often better than a big one, because <code>setState</code> in a small one rebuilds less. What does cost time is heavy work in <code>build</code>, and long lists that build rows nobody sees.`],
["Flutter runs on the web, so it's good for every website", `It paints web pages as well, so a search engine finds hardly any normal text in them. For an app in the browser, such as an editor, that's fine. For a blog, or for pages that people should find by searching, take normal HTML. Flutter's own documentation says so too.`]]});
