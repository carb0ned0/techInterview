// ==== hld.blob ====
MORE({id:"hld.blob",
wk:{t:"The same photos, with 36 servers or with one",
h:`<p>A photo site gets 100 new photos a second, each of 4 MB, and every photo is opened 10 times. One app server has a network line of 1 Gbit a second: it can take in 125 MB a second, and send out just as much. (The numbers are made up.)</p>
<p>Where do the photos go, and how many app servers do you need?</p>`,
steps:[
["1. The obvious way: the photo goes into the database", `<p>The phone sends the photo to an app server. The server puts it into the database, in a column next to the title. When somebody opens the photo, it comes back the same way. Everything is in one place, and with ten photos it works perfectly.</p>
<p>If you want to see what's wrong with it, don't look at the code. Look at how much it carries.</p>`],
["2. What to carry along: the megabytes through one server", `<p>Follow one photo. An upload comes in from the phone and goes out to the database. A view comes in from the database and goes out to the visitor.</p>
<table class="trace"><tr><th>one photo</th><th>MB in</th><th>MB out</th></tr>
<tr><td>1 upload</td><td>4</td><td>4</td></tr><tr><td>10 views</td><td>40</td><td>40</td></tr>
<tr><td>together</td><td>44</td><td>44</td></tr></table>
<p>With 100 photos a second, that's 4,400 MB in and 4,400 MB out, every second. One server manages 125. So you need <b>36 servers</b>, and they do nothing with the photos. They only carry them from one door to the other.</p>
<p>The database gets 400 MB a second. That's about 35 TB a day, and all of it goes into the replicas and the backups as well.</p>`],
["3. The first half: where do the bytes live?", `<p>Put the photos into object storage. The database keeps only the facts: owner, title, size, and the name of the photo in the storage. That's about 500 bytes for each photo. Now the database grows by 4 GB a day, and the backup is quick again.</p>
<p>Many people stop here. But the photos still travel the same way: phone, app server, storage. So the app servers carry as much as before, and you still need 36.</p>`],
["4. The second half: which way do they go?", `<p>What does your server really have to decide? Only whether this person may upload a photo, or see this one. It doesn't need the photo for that. So it checks the person, writes or reads the row, and answers with a <b>pre-signed URL</b>. That's a link, and the whole answer is only about 1 KB. With this link, the phone talks to the storage directly.</p>`],
["5. Trace the three designs", `<table class="trace"><tr><th>design</th><th>app servers</th><th>database grows a day</th></tr>
<tr><td>photo in the database</td><td>36</td><td>34.6 TB</td></tr>
<tr><td>storage behind the server</td><td>36</td><td><b>4.3 GB</b></td></tr>
<tr><td>straight to the storage</td><td><b>1</b></td><td>4.3 GB</td></tr></table>
<p>Each half of the idea repairs one column. That's why you need both. (One server could do the work. Take two anyway, in case one of them breaks.)</p>`],
["6. The code", `<pre><code class="py">from math import ceil

PHOTOS = 100     # new ones a second
VIEWS = 10       # of each photo
LINE = 125       # MB a second, one server

def servers(mb_per_request):
    requests = PHOTOS * (1 + VIEWS)
    return ceil(requests * mb_per_request / LINE)

servers(4), servers(0.001)  # -&gt; (36, 1)</code></pre>
<p>In both cases 1,100 requests a second reach your servers. The only difference is what each of them carries: a photo, or a link to a photo.</p>`],
["7. The price, and the cases to test", `<p>Your server doesn't see the photo any more, and now two systems have to agree with each other. So test this:</p>
<ul><li><b>The phone gives up in the middle.</b> Write the row first, with the state "pending". Then what's left over is a row, and you can find and delete it. The other way round, a photo is left over that nobody knows about, and you pay for it for ever.</li>
<li><b>Something tiny.</b> For a note of 200 bytes, the direct way takes two trips: get a link, then upload. Put the note into the database.</li>
<li><b>One photo that everybody opens.</b> Put a CDN in front of the storage.</li></ul>`]]},
faq:[
["How can a lost piece of a file come back, if nobody has a copy of it?", `<p>Write down three numbers and their sum: 7, 2, 9 and 18. If one of them gets lost, you can work it out: 18 − 7 − 9 = 2. Erasure coding does this with the pieces of a file, and with more than one check piece. Take 10 pieces and 4 check pieces on 14 disks: any 4 of the disks may break. Three whole copies survive only the loss of two, and need more than twice the space.</p>`],
["What's the difference between object storage and a disk?", `<p>A disk usually belongs to one machine, and a program can change a few bytes in the middle of a file. A database needs exactly that. Object storage is a service that any machine can reach over the network. You store and delete whole objects. You can read just a part of one, but to change it, you normally replace all of it. In return it costs less, it practically never gets full, and your files don't depend on one machine.</p>`],
["What happens to the parts if a multipart upload is never finished?", `<p>They stay in the storage, and you pay for them, although you don't see a finished file. Many stores have a lifecycle rule for that: delete unfinished uploads after a few days. Switch it on before the first big upload. Something is left over in your database too: a row that says "pending" for ever. Let a job delete such rows after a day.</p>`],
["If my server never sees the file, how do I check it?", `<p>Before and after. Before: the link is good for one name only, and in some stores you can fix the type and the largest size as well. After: the storage reports that a file has arrived, and a worker looks at it. Is it really a picture? Is there a virus in it? Until then the row says "pending", and nobody else can open the file. Never trust the ending of a file name.</p>`],
["How long should a pre-signed URL be valid?", `<p>As short as you can make it without annoying people: often a few minutes. Usually it's enough if the request <b>starts</b> in time, so a slow download isn't cut off in the middle. If a page with private photos stays open for hours, let it ask your server for new links. And for a long upload in parts, hand out the links when they are needed.</p>`]],
myth:[
["A bucket has folders", `Usually it only has names. <code>2026/may/cat.jpg</code> is one long name with slashes in it, and a "folder" is everything that begins with the same letters. So to rename a folder, every single object has to be copied to its new name, and the old one deleted.`],
["With eleven nines, I don't need a backup", `That number is about broken hardware. If your own program deletes the wrong photos, the storage deletes them, and very reliably. Switch on versioning, so that old versions are kept, or store a copy in a second account.`],
["Only the person who got the link can use it", `Anybody who has the link can use it, until the time is up. It's like a key, and not like an ID card. So keep the time short, and don't write such links into your logs.`],
["Storage is cheap, so photos cost next to nothing", `Keeping them is cheap. But with many providers, you also pay for the data that leaves the cloud. A photo that is kept for a month and opened 10,000 times costs far more to send than to keep. Smaller versions of the photo and a CDN help here. A cheaper storage class doesn't.`]]});
// ==== hld.ratelimit ====
MORE({id:"hld.ratelimit",
wk:{t:"How big must the bucket be, so that it never stops a normal visitor?",
h:`<p>You run a recipe app and want to limit each user with a token bucket. The limit must never hit people who use the app normally. But it must stop a script that has gone wild. This is a normal visit (the numbers are made up):</p>
<ul><li>second 0: the start page opens, 8 requests at once</li><li>seconds 4, 6 and 8: a quick look into three recipes, 4 requests each</li><li>second 30: back to the start page, 8 requests</li></ul>
<p>Which numbers do you choose for the bucket?</p>`,
steps:[
["1. The obvious way: a number that sounds big enough", `<p>"60 requests a minute is plenty", somebody says, "that's one a second." And it's true, the visit needs only 28 requests in half a minute. So you build a bucket with room for 1 token, and add one token a second.</p>
<p>Then the start page opens. 8 requests arrive in the same moment. One gets the token, 7 are refused, and the page appears without its pictures. The average was fine. But requests don't come evenly, they come in <b>bursts</b>. That's why a token bucket has two numbers:</p>
<ul><li><b>rate</b>: how many tokens are added each second. That's the average.</li><li><b>capacity</b>: how many tokens fit in. That's what can be used at once.</li></ul>`],
["2. What to carry along: how many tokens are missing", `<p>Keep the rate of 1 token a second. How big must the capacity be? Let the normal visit run once without refusing anything, and carry one number along: how many tokens are <b>missing</b> from a full bucket.</p>
<ul><li>Each request takes one out: one more is missing.</li><li>Each second puts one in: one less is missing. But it's never less than 0, because full is full.</li></ul>
<p>The largest number that is ever missing is the capacity you need. If the bucket were smaller, it would be empty at that moment, and a normal visitor would be refused.</p>`],
["3. Trace it", `<table class="trace"><tr><th>second</th><th>requests</th><th>missing before</th><th>missing after</th></tr>
<tr><td>0</td><td>8</td><td>0</td><td>8</td></tr><tr><td>4</td><td>4</td><td>4</td><td>8</td></tr>
<tr><td>6</td><td>4</td><td>6</td><td>10</td></tr><tr><td>8</td><td>4</td><td>8</td><td><b>12</b></td></tr>
<tr><td>30</td><td>8</td><td>0</td><td>8</td></tr></table>
<p>The largest number is 12, so the capacity must be 12. And look where the worst moment is: not at the start page, which sends the most requests at once. It's at the third recipe, because the bucket had no time to fill up in between.</p>`],
["4. The code", `<pre><code class="py">def capacity(visit, rate):
    missing = most = last = 0
    for second, requests in visit:
        new = (second - last) * rate
        missing = max(0, missing - new) + requests
        most = max(most, missing)
        last = second
    return most

visit = [(0, 8), (4, 4), (6, 4), (8, 4), (30, 8)]
capacity(visit, 1), capacity(visit, 2)  # -&gt; (12, 8)</code></pre>
<p>One pass through the visit, and three numbers to remember. With 2 tokens a second, a smaller bucket is enough.</p>`],
["5. Which pair is the best?", `<table class="trace"><tr><th>rate</th><th>capacity</th><th>full again after</th><th>a wild script gets</th></tr>
<tr><td>0.5</td><td>16</td><td>32 s</td><td>46</td></tr><tr><td>1</td><td>12</td><td>12 s</td><td>72</td></tr>
<tr><td>2</td><td>8</td><td>4 s</td><td>128</td></tr></table>
<p>The last column shows what a script gets that asks without a pause for one minute. First it empties the bucket, then it gets each new token. Even with 5,000 requests a second, it doesn't get more.</p>
<p>All three rows let the normal visit through. A slow rate is stricter with the script. But then an empty bucket also needs longer to fill up, and people who come back soon may be refused. The middle row is a good start.</p>`],
["6. The cases to test", `<ul><li><b>Two tabs at once.</b> Two start pages are 16 requests in one moment, and 12 tokens aren't enough. So take about twice what you've worked out. With 24, the script gets 84 in its first minute instead of 72. That's a low price.</li>
<li><b>Real people.</b> One invented visit isn't enough. Take thousands of real visits from your logs, work out the capacity for each, and choose one that is enough for nearly all of them.</li>
<li><b>An empty bucket.</b> At 1 token a second, it makes sense to come back after 1 second. So that's what you write into <code>Retry-After</code>.</li>
<li><b>A customer that is a program.</b> A partner who loads 500 recipes every night doesn't behave like a visitor. Give them a limit of their own.</li></ul>`]]},
faq:[
["If the token bucket is the usual answer, what is the leaky bucket for?", `<p>For whatever can't stand bursts. A token bucket lets a burst through at once, as long as there are tokens. That's friendly to the people and programs that call you. But say you call a partner's old system, and it breaks if more than 5 requests come in one second. Put a leaky bucket in front of it: the requests wait in a line and are let out one by one, always at the same pace. The price is the waiting. And when the line is full, the next request is refused here too.</p>`],
["Do refused requests count too?", `<p>You decide, and it makes a big difference. Normally they don't: a refused request takes no token, so whoever waits a moment gets in again. If they do count, somebody who keeps hammering stays locked out until they really stop. That's right when somebody is guessing passwords. For a customer whose program has a small mistake, it's very hard.</p>`],
["My program gets a 429. What should it do?", `<p>Wait as long as <code>Retry-After</code> says. If this header is missing, wait 1 second, then 2, 4 and 8, and add a small random time, so that not all clients come back in the same moment. Never ask again at once, in a loop. And look for the reason: perhaps one request can fetch 100 things, and you don't need 100 requests that fetch one each.</p>`],
["What do I count if people aren't logged in?", `<p>Usually the IP address. But an office, a school or a mobile network can put hundreds of people behind one address, so set this limit higher. With IPv6 it's the other way round: one home has a huge number of addresses. So count by the first half of the address (the /64), not by the whole. And at the login, count per account as well, because one account can be attacked from many addresses.</p>`],
["Is this the same as refusing requests when the server is full?", `<p>No, that's called load shedding, and you need both. A rate limiter looks at <b>you</b>: you ask too much, even if the server has nothing else to do. Load shedding looks at <b>the server</b>: it's full, so it refuses something, whoever asks. A thousand clients can all stay below their limits and still be too much together. The first one usually answers 429, the second one 503.</p>`]],
myth:[
["The button in my app works only once a second, so my server needs no limiter", `That helps when somebody clicks too fast. But a script doesn't press buttons. It sends its requests straight to your server, as often as it likes, and never opens your app. A rule that protects the server has to be checked on the server.`],
["The more exact the counting, the better", `Whether a client gets 100 requests through or 103 makes no difference to your database. So an estimate with two numbers per client is usually enough. Keep the exact list of times for small limits where each one counts, such as five password tries.`],
["Only bad people reach the limit", `Often it's your best customers, because they use your API the most. So send the number of requests that are left with each answer, and offer a higher limit before they need it. A limit that comes as a surprise feels like a breakdown.`],
["All limits together must not be more than my server can do", `Then everybody would get very little, although only a few are active at the same time. Choose the limit by what a normal user needs. And add one limit for all users together, for the moment when too many of them come at once.`]]});
// ==== hld.url ====
MORE({id:"hld.url",
wk:{t:"Two addresses, one code: what does your shortener do?",
h:`<p>Your link shortener makes each code from the address itself. A hash function turns any text into a long, mixed-up number, here written with 16 signs: 0 to 9 and a to f. The first 6 signs are the code, for example <code>9e107d</code>. So there are 16⁶ = 16,777,216 codes. People make 1,000 new links a day (a made-up number).</p>
<p>After a week, somebody clicks on the link of a pizzeria and lands on a page about tyres. Two addresses have got the same code. That's called a <b>collision</b>. What do you change?</p>`,
steps:[
["1. The obvious way: store it and hope", `<p>The first version works out the code and stores the address under it. It never looks whether the code is taken. That seems safe: after a week, 7,000 links use only 0.04% of all codes.</p>
<p>But 0.04% is the risk for <b>one</b> more link. Each of the 7,000 had a risk of its own, because it could hit any of the links before it. All these small risks add up: after a week, the chance that it has happened somewhere is 77%. That's the <b>birthday effect</b>: among only 23 people, it's already more likely than not that two have the same birthday. And when it happens here, the second address overwrites the first. Nobody gets an error message, only the wrong page.</p>`],
["2. Are longer codes the answer?", `<p>Write the hash with 62 signs (0 to 9, a to z, A to Z), and make the codes longer. Then there are far more of them. The column 16⁶ is the shortener after a week. The other two are for 7 and 12 signs, and for the 6 billion links that this lesson plans for.</p>
<table class="trace"><tr><th>codes</th><th>16⁶</th><th>62⁷</th><th>62¹²</th></tr>
<tr><td>links</td><td>7,000</td><td>6 billion</td><td>6 billion</td></tr>
<tr><td>next one taken</td><td>1 in 2,397</td><td>1 in 587</td><td>1 in 538 billion</td></tr>
<tr><td>taken in all</td><td>1.5</td><td>5.1 million</td><td>0.006</td></tr></table>
<p>The last row says how many links find their code taken, on average, until all are stored. Only with 12 signs could you stop thinking about it, and nobody wants to type 12. But look at the row above: for one single link, a taken code is rare. So don't try to avoid collisions. <b>Notice them, and repair them at once.</b></p>`],
["3. What to carry along: who has the code?", `<p>When a code is taken, the question is who has it:</p>
<ul><li><b>The same address.</b> Somebody has shortened it before. The link exists already, and this code is the answer.</li>
<li><b>Another address.</b> That's a collision, and you need another code.</li></ul>
<p>Where does another code come from? The same text always has the same hash. So put the number of the try in front of the address. First hash <code>1 /map</code>. If that code is taken, hash <code>2 /map</code>. Only one sign is different, but the whole hash is a new one. And the way can be found again: next time, /map takes the same steps and comes to its own code.</p>`],
["4. Trace it", `<p>Here the codes have only 2 signs, so that a collision comes soon. The shortener is asked five times: for /menu, /bike, /menu again, /map, and /map again. Each row is one try. The owner is the address that has the code already.</p>
<table class="trace"><tr><th>address</th><th>try</th><th>code</th><th>owner</th><th>then</th></tr>
<tr><td>/menu</td><td>1</td><td>34</td><td>none</td><td>store</td></tr>
<tr><td>/bike</td><td>1</td><td>74</td><td>none</td><td>store</td></tr>
<tr><td>/menu</td><td>1</td><td>34</td><td>/menu</td><td>done</td></tr>
<tr><td>/map</td><td>1</td><td>74</td><td><b>/bike</b></td><td>next try</td></tr>
<tr><td>/map</td><td>2</td><td>d3</td><td>none</td><td>store</td></tr>
<tr><td>/map</td><td>1</td><td>74</td><td><b>/bike</b></td><td>next try</td></tr>
<tr><td>/map</td><td>2</td><td>d3</td><td>/map</td><td>done</td></tr></table>
<p>/map needs two tries, because /bike was there first. When somebody asks for /map again, the same two tries lead to <code>d3</code>. So an address gets its old code back, and no address overwrites another.</p>`],
["5. The code", `<pre><code class="py">from hashlib import md5

def code(address, n):        # n: which try is it?
    text = f"{n} {address}"
    return md5(text.encode()).hexdigest()[:2]

def shorten(links, address):
    for n in range(1, 6):
        c = code(address, n)
        owner = links.setdefault(c, address)
        if owner == address:
            return c
    raise RuntimeError("five codes taken")

links = {}
asked = ["/menu", "/bike", "/menu", "/map", "/map"]
[shorten(links, a) for a in asked]  # -&gt; ['34', '74', '34', 'd3', 'd3']</code></pre>
<p><code>setdefault</code> stores the address if the code is free. Either way, it tells you who has the code now. If that's your address, you are done, whether it's new or was there before.</p>`],
["6. Look and store in one step", `<p>Why not ask first "is it free?", and store afterwards? If only one request runs at a time, that works. With two servers, this can happen: server 1 asks for <code>74</code>, and it's free. A moment later, server 2 asks for <code>74</code>, and it's still free. Both store their address, and the second one overwrites the first. There it is again, the wrong page.</p>
<p>So make the code the <b>primary key</b>: then it can be in the table only once. And give the database one order that does both: "store this row, but only if the code is free". In PostgreSQL and SQLite, that's <code>INSERT … ON CONFLICT DO NOTHING</code>. If nothing was stored, read who has the code. In the program above, <code>setdefault</code> does this job.</p>`],
["7. What it costs, and the cases to test", `<p>Nearly every link is done after one try. Even at the end, with 7 signs and 6 billion links, only 1 in 587 needs a second one. The other way is the counter from this lesson: number the links, and write the number in base62. Then two links never get the same code, and there's nothing to repair. The price: the codes come in order, so anybody can guess the next one.</p>
<ul><li><b>A collision, on purpose.</b> With 7 signs you'll hardly ever see one in a test. So let the test use codes with 2 signs, as in the table above.</li>
<li><b>Two ways to write one address.</b> <code>/menu</code> and <code>/menu/</code> often show the same page. But for the hash they are two addresses, so they get two codes. Decide whether that's fine.</li>
<li><b>A link that has ended.</b> Mark its row, but don't delete it. Otherwise the code is free again, somebody else gets it, and old posters lead to a strange page.</li>
<li><b>Five taken codes in a row.</b> With 7 signs, that isn't bad luck, it's a bug. Stop, and raise an alarm.</li></ul>`]]},
faq:[
["Why base62 and not base64?", `<p>Base64 has two more signs, + and /, and both can be misread in a web address: a / starts a new part, and a + can turn into a space. There's a variant that uses - and _ instead, and it works. But with 7 characters it only gives you 4.4 trillion codes instead of 3.5 trillion. And you can't see an underscore when the link is underlined. So letters and digits are the simple choice.</p>`],
["Should the same address always get the same code?", `<p>Both ways are right, but choose one. With a hash of the address, as in the example, it happens by itself. With a counter, each request gets a new number, unless you also keep an index that finds the address. One code for all saves some space, but then everybody shares the same click numbers. With a new code each time, each person gets numbers of their own. If your customers pay for click numbers, that's what they want.</p>`],
["What does \"shuffle the ID with a reversible permutation\" mean?", `<p>It's a rule that mixes up the order of the numbers: each number gets one result, and no two get the same. So there's also a way back. For example: multiply by a fixed number, divide by how many codes there are, and keep the remainder. Try it with ten codes: take 0 to 9 times 3 and keep the last digit. You get 0, 3, 6, 9, 2, 5, 8, 1, 4, 7: all ten, in a new order. (Times 4 fails: 0 and 5 both give 0.) This only stops a quick look. Whoever makes two links in a row can work out your number. For more, encrypt the ID with a secret key.</p>`],
["What if a server crashes in the middle of its range of numbers?", `<p>Then the rest of the range is never used, and that's fine. After the restart, the server fetches a new range. With 3.5 trillion codes you could lose a million numbers a day for thousands of years. The opposite must never happen: two servers with the same range. So the coordinator first writes down that a range is taken, and only then hands it out.</p>`],
["Which signs should I leave out of the codes?", `<p>If people type the code from a poster, leave out what looks alike: 0 and O, and 1, l and I. You can leave out the vowels too: then a code rarely becomes a rude word by accident. Without vowels and look-alikes, 49 signs are left. With 7 characters, that still makes 678 billion codes.</p>`]],
myth:[
["The long address is packed into the short code", `The code is only a number, and nobody can work out the address from it. The address is in the database. If this table is lost, all short links are dead, on every poster and in every old email. So it needs good backups.`],
["Nobody finds my short link if I don't share it", `A program can try out codes all day long, and if they are running numbers, it only has to count. So a short link hides nothing. If the page behind it is private, that page has to ask who you are.`],
["If one link goes viral, I add more cache servers", `The code decides which cache server keeps the link, so all clicks on one code go to the same server. For this link, the new ones have nothing to do. Keep the few hottest codes in the memory of each app server for some seconds, or let a CDN answer them.`],
["As soon as a link is stored, it works everywhere", `The first click may ask a replica that doesn't have the new row yet, and it answers 404. So put each new link into the cache at the moment you create it. That gives the replicas time to catch up.`]]});
